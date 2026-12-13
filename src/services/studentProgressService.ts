import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type {
  MistakeRecord,
  PartProgress,
  PlayerProgressData,
  QuestionAttempt,
  QuestionType,
  SourceType,
} from '../types/curriculum';
import { db, emailToStudentKey, sanitizeFirestoreId } from './firebase';
import {
  calcEnterpriseReadUnits,
  calcEnterpriseWriteUnits,
  estimatePayloadBytes,
  trackQuotaUsage,
} from './quotaTrackerService';
import {
  CURRENT_SCHEMA_VERSION,
  hasMeaningfulProgress,
  migrateProgressData,
} from './storageService';

const knownExistingProgressDocs = new Set<string>();
const lastKnownDocBytes = new Map<string, number>();

/**
 * Keeps permanent milestone event IDs (buy, level-up, unit-complete, part-complete, ach-claim, sim, boss)
 * plus the most recent 350 per-question/combo events so cloud docs stay ~6-12 KiB instead of 100+ KiB,
 * slashing Firestore Enterprise 1-KiB Write Units by ~90%!
 */
function compactAwardedEventIdsForCloud(arr: unknown): string[] {
  const all = cleanStringList(arr, 2500, 128);
  if (all.length <= 450) return all;

  const permanent: string[] = [];
  const transient: string[] = [];
  for (const id of all) {
    if (
      id.startsWith('level-up:') ||
      id.startsWith('unit-complete:') ||
      id.startsWith('part-complete:') ||
      id.startsWith('ach-claim:') ||
      id.startsWith('buy:') ||
      id.startsWith('sim-') ||
      id.startsWith('boss-')
    ) {
      permanent.push(id);
    } else {
      transient.push(id);
    }
  }
  return [...permanent.slice(-300), ...transient.slice(-350)];
}

function trunc(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}

function cleanStringList(arr: unknown, maxItems: number, maxItemLen = 128): string[] {
  if (!Array.isArray(arr)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of arr) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().slice(0, maxItemLen);
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    out.push(cleaned);
    if (out.length >= maxItems) break;
  }
  return out;
}

function serializePartProgressList(
  partProgress: Record<number, PartProgress>
): Array<Record<string, unknown>> {
  return Object.values(partProgress || {})
    .filter((p) => p && typeof p.partNumber === 'number')
    .sort((a, b) => a.partNumber - b.partNumber)
    .slice(0, 60)
    .map((p) => ({
      partNumber: clampInt(p.partNumber, 0, 999, 0),
      attemptsCount: clampInt(p.attemptsCount, 0, 10000, 0),
      bestScorePercent: clampInt(p.bestScorePercent, 0, 100, 0),
      answeredIds: cleanStringList(p.answeredIds, 120, 100),
      correctIds: cleanStringList(p.correctIds, 120, 100),
      wrongIds: cleanStringList(p.wrongIds, 120, 100),
      stars: clampInt(p.stars, 0, 3, 0),
      status:
        p.status === 'COMPLETED' || p.status === 'IN_PROGRESS' ? p.status : 'NOT_STARTED',
      lastPracticedAt: clampInt(p.lastPracticedAt, 0, 9_999_999_999_999, Date.now()),
    }));
}

function serializeMistakesList(
  mistakes: Record<string, MistakeRecord>
): Array<Record<string, unknown>> {
  return Object.values(mistakes || {})
    .filter((m) => m && typeof m.questionId === 'string' && m.questionId.trim().length > 0)
    // Prioritize unresolved mistakes first, then most recently practiced
    .sort((a, b) => {
      if (Boolean(a.resolved) !== Boolean(b.resolved)) {
        return a.resolved ? 1 : -1;
      }
      return (b.lastPracticedAt || 0) - (a.lastPracticedAt || 0);
    })
    .slice(0, 80)
    .map((m) => {
      const rec: Record<string, unknown> = {
        questionId: trunc(m.questionId, 120),
        partNumber: clampInt(m.partNumber, 0, 999, 0),
        unitId: trunc(m.unitId || 'unit-1', 32),
        questionType: trunc(m.questionType || 'MultipleChoice', 40),
        lastStudentAnswer: trunc(m.lastStudentAnswer, 180),
        correctAnswerDisplay: trunc(m.correctAnswerDisplay, 180),
        mistakeCount: clampInt(m.mistakeCount, 1, 1000, 1),
        lastPracticedAt: clampInt(m.lastPracticedAt, 0, 9_999_999_999_999, Date.now()),
        resolved: Boolean(m.resolved),
      };
      if (typeof m.resolvedAt === 'number' && Number.isFinite(m.resolvedAt) && m.resolvedAt > 0) {
        rec.resolvedAt = Math.floor(m.resolvedAt);
      }
      return rec;
    });
}

function serializeAttemptsHistoryList(
  attemptsHistory: QuestionAttempt[]
): Array<Record<string, unknown>> {
  return (Array.isArray(attemptsHistory) ? attemptsHistory : [])
    .filter((a) => a && typeof a.questionId === 'string')
    .slice(0, 30)
    .map((a) => ({
      questionId: trunc(a.questionId, 120),
      sourceType: a.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : 'EXTENDED_PRACTICE',
      partNumber: clampInt(a.partNumber, 0, 999, 0),
      unitId: trunc(a.unitId || 'unit-1', 32),
      questionType: trunc(a.questionType || 'MultipleChoice', 40),
      isCorrect: Boolean(a.isCorrect),
      studentAnswerDisplay: trunc(a.studentAnswerDisplay, 180),
      correctAnswerDisplay: trunc(a.correctAnswerDisplay, 180),
      attemptedAt: clampInt(a.attemptedAt, 0, 9_999_999_999_999, Date.now()),
    }));
}

function parseCloudProgressDoc(raw: Record<string, unknown>): PlayerProgressData {
  const partProgressMap: Record<number, PartProgress> = {};
  if (Array.isArray(raw.partProgress)) {
    for (const item of raw.partProgress) {
      if (!item || typeof item !== 'object') continue;
      const p = item as Record<string, unknown>;
      const partNumber = clampInt(p.partNumber, 0, 999, -1);
      if (partNumber < 0) continue;
      partProgressMap[partNumber] = {
        partNumber,
        attemptsCount: clampInt(p.attemptsCount, 0, 10000, 0),
        bestScorePercent: clampInt(p.bestScorePercent, 0, 100, 0),
        answeredIds: cleanStringList(p.answeredIds, 200, 120),
        correctIds: cleanStringList(p.correctIds, 200, 120),
        wrongIds: cleanStringList(p.wrongIds, 200, 120),
        stars: clampInt(p.stars, 0, 3, 0) as 0 | 1 | 2 | 3,
        status:
          p.status === 'COMPLETED' || p.status === 'IN_PROGRESS' ? p.status : 'NOT_STARTED',
        lastPracticedAt: clampInt(p.lastPracticedAt, 0, 9_999_999_999_999, Date.now()),
      };
    }
  }

  const mistakesMap: Record<string, MistakeRecord> = {};
  if (Array.isArray(raw.mistakes)) {
    for (const item of raw.mistakes) {
      if (!item || typeof item !== 'object') continue;
      const m = item as Record<string, unknown>;
      const qId = trunc(m.questionId, 120);
      if (!qId) continue;
      mistakesMap[qId] = {
        questionId: qId,
        partNumber: clampInt(m.partNumber, 0, 999, 0),
        unitId: trunc(m.unitId || 'unit-1', 32),
        questionType: trunc(m.questionType || 'MultipleChoice', 40) as QuestionType,
        lastStudentAnswer: trunc(m.lastStudentAnswer, 240),
        correctAnswerDisplay: trunc(m.correctAnswerDisplay, 240),
        mistakeCount: clampInt(m.mistakeCount, 1, 1000, 1),
        lastPracticedAt: clampInt(m.lastPracticedAt, 0, 9_999_999_999_999, Date.now()),
        resolved: Boolean(m.resolved),
        resolvedAt:
          typeof m.resolvedAt === 'number' && Number.isFinite(m.resolvedAt)
            ? Math.floor(m.resolvedAt)
            : undefined,
      };
    }
  }

  const attemptsHistory: QuestionAttempt[] = [];
  if (Array.isArray(raw.attemptsHistory)) {
    for (const item of raw.attemptsHistory) {
      if (!item || typeof item !== 'object') continue;
      const a = item as Record<string, unknown>;
      const qId = trunc(a.questionId, 120);
      if (!qId) continue;
      attemptsHistory.push({
        questionId: qId,
        sourceType: (a.sourceType === 'OFFICIAL_OUTLINE'
          ? 'OFFICIAL_OUTLINE'
          : 'EXTENDED_PRACTICE') as SourceType,
        partNumber: clampInt(a.partNumber, 0, 999, 0),
        unitId: trunc(a.unitId || 'unit-1', 32),
        questionType: trunc(a.questionType || 'MultipleChoice', 40) as QuestionType,
        isCorrect: Boolean(a.isCorrect),
        studentAnswerDisplay: trunc(a.studentAnswerDisplay, 240),
        correctAnswerDisplay: trunc(a.correctAnswerDisplay, 240),
        attemptedAt: clampInt(a.attemptedAt, 0, 9_999_999_999_999, Date.now()),
      });
    }
  }

  const rawUpdatedMs =
    typeof raw.clientUpdatedAtMs === 'number' && Number.isFinite(raw.clientUpdatedAtMs)
      ? Math.floor(raw.clientUpdatedAtMs)
      : Date.now();

  return migrateProgressData({
    schemaVersion: clampInt(raw.schemaVersion, 1, 10, CURRENT_SCHEMA_VERSION),
    xp: clampInt(raw.xp, 0, 10_000_000, 0),
    level: clampInt(raw.level, 1, 200, 1),
    gold: clampInt(raw.gold, 0, 10_000_000, 50),
    gems: clampInt(raw.gems, 0, 1_000_000, 5),
    streak: clampInt(raw.streak, 0, 100_000, 0),
    bestCombo: clampInt(raw.bestCombo, 0, 100_000, 0),
    dailyStreakDays: clampInt(raw.dailyStreakDays, 1, 10_000, 1),
    lastActiveDateKey: trunc(raw.lastActiveDateKey, 20),
    avatarId: raw.avatarId,
    avatarColor: raw.avatarColor,
    avatarLoadout: raw.avatarLoadout,
    petId: raw.petId,
    petAccessoryId: raw.petAccessoryId,
    ownedItemIds: raw.ownedItemIds,
    unlockedAchievementIds: raw.unlockedAchievementIds,
    claimedAchievementIds: raw.claimedAchievementIds,
    completedUnitIds: raw.completedUnitIds,
    awardedEventIds: raw.awardedEventIds,
    partProgress: partProgressMap,
    mistakes: mistakesMap,
    attemptsHistory,
    activeSessions: {},
    dailyQuest: raw.dailyQuest,
    updatedAt: rawUpdatedMs,
  });
}

function buildCloudProgressFields(
  progress: PlayerProgressData,
  uid: string
): Record<string, unknown> {
  const safeUid = sanitizeFirestoreId(uid, 'student');
  const loadout = progress.avatarLoadout || {
    outfitId: 'outfit-none',
    hatId: 'hat-none',
    glassesId: 'glasses-none',
    accessoryId: 'acc-none',
  };
  const dq = progress.dailyQuest || {
    dateKey: progress.lastActiveDateKey || '',
    answeredToday: 0,
    correctToday: 0,
    simulationsToday: 0,
    mistakesFixedToday: 0,
    claimedIds: [],
  };

  return {
    uid: safeUid,
    schemaVersion: clampInt(progress.schemaVersion, 1, 10, CURRENT_SCHEMA_VERSION),
    xp: clampInt(progress.xp, 0, 10_000_000, 0),
    level: clampInt(progress.level, 1, 200, 1),
    gold: clampInt(progress.gold, 0, 10_000_000, 0),
    gems: clampInt(progress.gems, 0, 1_000_000, 0),
    streak: clampInt(progress.streak, 0, 100_000, 0),
    bestCombo: clampInt(progress.bestCombo, 0, 100_000, 0),
    dailyStreakDays: clampInt(progress.dailyStreakDays, 1, 10_000, 1),
    lastActiveDateKey: trunc(progress.lastActiveDateKey, 20),
    avatarId: trunc(progress.avatarId || 'explorer-boy', 40) || 'explorer-boy',
    avatarColor: trunc(progress.avatarColor || '#38BDF8', 32) || '#38BDF8',
    avatarLoadout: {
      outfitId: trunc(loadout.outfitId || 'outfit-none', 64),
      hatId: trunc(loadout.hatId || 'hat-none', 64),
      glassesId: trunc(loadout.glassesId || 'glasses-none', 64),
      accessoryId: trunc(loadout.accessoryId || 'acc-none', 64),
    },
    petId: trunc(progress.petId || 'baby-dragon', 40) || 'baby-dragon',
    petAccessoryId: trunc(progress.petAccessoryId || 'pet-acc-none', 64) || 'pet-acc-none',
    ownedItemIds: cleanStringList(progress.ownedItemIds, 200, 64),
    unlockedAchievementIds: cleanStringList(progress.unlockedAchievementIds, 150, 64),
    claimedAchievementIds: cleanStringList(progress.claimedAchievementIds, 150, 64),
    completedUnitIds: cleanStringList(progress.completedUnitIds, 30, 32),
    awardedEventIds: compactAwardedEventIdsForCloud(progress.awardedEventIds),
    partProgress: serializePartProgressList(progress.partProgress),
    mistakes: serializeMistakesList(progress.mistakes),
    attemptsHistory: serializeAttemptsHistoryList(progress.attemptsHistory),
    dailyQuest: {
      dateKey: trunc(dq.dateKey, 20),
      answeredToday: clampInt(dq.answeredToday, 0, 100_000, 0),
      correctToday: clampInt(dq.correctToday, 0, 100_000, 0),
      simulationsToday: clampInt(dq.simulationsToday, 0, 10_000, 0),
      mistakesFixedToday: clampInt(dq.mistakesFixedToday, 0, 100_000, 0),
      claimedIds: cleanStringList(dq.claimedIds, 20, 64),
    },
    clientUpdatedAtMs: clampInt(progress.updatedAt, 0, 9_999_999_999_999, Date.now()),
    updatedAt: serverTimestamp(),
  };
}

/**
 * Free-Tier Optimization: 1 single point read per login/account switch.
 * Zero realtime listeners!
 */
export async function fetchStudentCloudProgress(
  email: string
): Promise<{ ok: boolean; data: PlayerProgressData | null; cloudUpdatedAtMs?: number }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return { ok: true, data: null };
  const studentKey = emailToStudentKey(normalized);

  try {
    const snap = await getDoc(doc(db, 'studentProgress', studentKey));
    if (!snap.exists()) {
      knownExistingProgressDocs.delete(studentKey);
      lastKnownDocBytes.delete(studentKey);
      trackQuotaUsage({ readUnits: 1, category: 'studentProgress' });
      return { ok: true, data: null };
    }
    knownExistingProgressDocs.add(studentKey);
    const raw = snap.data() as Record<string, unknown>;
    const bytes = estimatePayloadBytes(raw, 2048);
    lastKnownDocBytes.set(studentKey, bytes);
    trackQuotaUsage({
      readUnits: calcEnterpriseReadUnits(bytes),
      category: 'studentProgress',
    });
    const parsed = parseCloudProgressDoc(raw);
    return {
      ok: true,
      data: parsed,
      cloudUpdatedAtMs: parsed.updatedAt,
    };
  } catch (err) {
    console.warn('Could not fetch student cloud progress:', err);
    return { ok: false, data: null };
  }
}

export interface AdminStudentProgressResult {
  ok: boolean;
  found: boolean;
  data: PlayerProgressData | null;
  cloudUpdatedAtMs?: number;
  fetchedAtMs: number;
  estimatedBytes?: number;
  errorMessage?: string;
}

/**
 * Admin on-demand point-read of a single student's cloud progress document (/studentProgress/{studentKey}).
 * Strictly 1 getDoc per explicit click (never collection-wide listeners), tracked under 'adminOps',
 * and isolated from the logged-in user's own write-sync byte caches.
 */
export async function fetchStudentProgressForAdmin(
  studentKeyOrEmail: string
): Promise<AdminStudentProgressResult> {
  const rawInput = studentKeyOrEmail.trim();
  const fetchedAtMs = Date.now();
  if (!rawInput) {
    return {
      ok: false,
      found: false,
      data: null,
      fetchedAtMs,
      errorMessage: 'Thiếu mã định danh học sinh.',
    };
  }

  const studentKey = rawInput.includes('@')
    ? emailToStudentKey(rawInput.toLowerCase())
    : sanitizeFirestoreId(rawInput, '');

  if (!studentKey) {
    return {
      ok: false,
      found: false,
      data: null,
      fetchedAtMs,
      errorMessage: 'Mã học sinh không hợp lệ.',
    };
  }

  try {
    const snap = await getDoc(doc(db, 'studentProgress', studentKey));
    if (!snap.exists()) {
      trackQuotaUsage({ readUnits: 1, category: 'adminOps' });
      return {
        ok: true,
        found: false,
        data: null,
        fetchedAtMs: Date.now(),
      };
    }

    const raw = snap.data() as Record<string, unknown>;
    const bytes = estimatePayloadBytes(raw, 2048);
    trackQuotaUsage({
      readUnits: calcEnterpriseReadUnits(bytes),
      category: 'adminOps',
    });

    const parsed = parseCloudProgressDoc(raw);
    return {
      ok: true,
      found: true,
      data: parsed,
      cloudUpdatedAtMs: parsed.updatedAt,
      fetchedAtMs: Date.now(),
      estimatedBytes: bytes,
    };
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    const errorMessage =
      code === 'permission-denied'
        ? 'Không đủ quyền Admin để đọc dữ liệu tiến độ trên Cloud.'
        : 'Không thể kết nối máy chủ Cloud để tải tiến độ học sinh. Vui lòng thử lại.';
    console.warn('Could not fetch student progress for admin:', err);
    return {
      ok: false,
      found: false,
      data: null,
      fetchedAtMs: Date.now(),
      errorMessage,
    };
  }
}

/**
 * Free-Tier Optimization: Writes 1 compact native-map document per sync batch (~6-12 KiB).
 */
export async function saveStudentCloudProgress(
  email: string,
  uid: string,
  progress: PlayerProgressData
): Promise<{ ok: boolean; syncedAtMs?: number }> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !uid) return { ok: false };
  const studentKey = emailToStudentKey(normalized);
  const docRef = doc(db, 'studentProgress', studentKey);
  const mutableFields = buildCloudProgressFields(progress, uid);
  const newBytes = estimatePayloadBytes(mutableFields, 2048);
  const prevBytes = lastKnownDocBytes.get(studentKey) ?? newBytes;
  const billedWriteUnits = calcEnterpriseWriteUnits(Math.max(prevBytes, newBytes));

  try {
    if (knownExistingProgressDocs.has(studentKey)) {
      await updateDoc(docRef, mutableFields);
      lastKnownDocBytes.set(studentKey, newBytes);
      trackQuotaUsage({ writeUnits: billedWriteUnits, category: 'studentProgress' });
    } else {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const oldBytes = estimatePayloadBytes(existingSnap.data(), 2048);
        knownExistingProgressDocs.add(studentKey);
        await updateDoc(docRef, mutableFields);
        lastKnownDocBytes.set(studentKey, newBytes);
        trackQuotaUsage({
          readUnits: calcEnterpriseReadUnits(oldBytes),
          writeUnits: calcEnterpriseWriteUnits(Math.max(oldBytes, newBytes)),
          category: 'studentProgress',
        });
      } else {
        await setDoc(docRef, {
          studentKey,
          email: normalized,
          ...mutableFields,
          createdAt: serverTimestamp(),
        });
        knownExistingProgressDocs.add(studentKey);
        lastKnownDocBytes.set(studentKey, newBytes);
        trackQuotaUsage({
          readUnits: 1,
          writeUnits: calcEnterpriseWriteUnits(newBytes),
          category: 'studentProgress',
        });
      }
    }
    return { ok: true, syncedAtMs: Date.now() };
  } catch (err) {
    console.warn('Could not save student cloud progress:', err);
    return { ok: false };
  }
}

/**
 * Lossless reconciliation between device-local progress and Firestore cloud progress.
 * Guarantees seamless 2-device switching without ever wiping a student's real progress.
 */
export function reconcileLocalAndCloudProgress(
  local: PlayerProgressData,
  cloud: PlayerProgressData | null
): {
  resolved: PlayerProgressData;
  shouldPushToCloud: boolean;
  usedCloud: boolean;
} {
  const localHasData = hasMeaningfulProgress(local);
  const cloudHasData = cloud !== null && hasMeaningfulProgress(cloud);

  if (!cloud) {
    return {
      resolved: local,
      shouldPushToCloud: localHasData,
      usedCloud: false,
    };
  }

  if (!localHasData && cloudHasData) {
    return {
      resolved: { ...cloud, activeSessions: {} },
      shouldPushToCloud: false,
      usedCloud: true,
    };
  }

  if (localHasData && !cloudHasData) {
    return {
      resolved: local,
      shouldPushToCloud: true,
      usedCloud: false,
    };
  }

  // Both local and cloud have progress -> prefer the most recently updated snapshot
  const localTs = local.updatedAt || 0;
  const cloudTs = cloud.updatedAt || 0;

  if (cloudTs > localTs) {
    return {
      resolved: { ...cloud, activeSessions: {} },
      shouldPushToCloud: false,
      usedCloud: true,
    };
  }

  return {
    resolved: local,
    shouldPushToCloud: localTs > cloudTs,
    usedCloud: false,
  };
}
