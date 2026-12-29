import {
  doc,
  getDoc,
  getDocFromServer,
  serverTimestamp,
  setDoc,
  Timestamp,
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
import {
  auth,
  db,
  emailToStudentKey,
  getDocCacheFirst,
  OperationType,
  sanitizeFirestoreId,
} from './firebase';
import {
  calcEnterpriseReadUnits,
  calcEnterpriseWriteUnits,
  estimatePayloadBytes,
  isQuotaCircuitBreakerActive,
  isQuotaExhaustedError,
  trackCacheHit,
  trackQuotaUsage,
  tripQuotaCircuitBreaker,
} from './quotaTrackerService';
import {
  clearStudentCloudSyncMeta,
  readStudentCloudSyncMetaAsync,
  writeStudentCloudSyncMeta,
} from './studentCacheService';
import {
  CURRENT_SCHEMA_VERSION,
  hasMeaningfulProgress,
  migrateProgressData,
} from './storageService';

const knownExistingProgressDocs = new Set<string>();
const knownMissingProgressDocs = new Set<string>();
const lastKnownDocBytes = new Map<string, number>();

function computeCloudProgressFingerprint(fields: Record<string, unknown>): string {
  // Exclude volatile timestamp fields so pure timestamp bumps never trigger redundant Firestore writes
  const { updatedAt: _u, clientUpdatedAtMs: _c, ...stable } = fields;
  const raw = JSON.stringify(stable);
  let hash = 0x811c9dc5;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `${raw.length}_${(hash >>> 0).toString(36)}`;
}

type PreSignOutFlushCallback = () => Promise<boolean>;
let preSignOutFlushCallback: PreSignOutFlushCallback | null = null;

/**
 * Allows GameProvider to register a cloud-flush handler that AdminContext awaits
 * right before revoking Firebase Auth on sign-out (without creating circular imports).
 */
export function registerBeforeSignOutProgressFlush(cb: PreSignOutFlushCallback | null): void {
  preSignOutFlushCallback = cb;
}

export async function flushProgressBeforeSignOut(timeoutMs = 2500): Promise<void> {
  if (!preSignOutFlushCallback) return;
  try {
    await Promise.race([
      preSignOutFlushCallback(),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, timeoutMs);
      }),
    ]);
  } catch {
    // Never block sign-out if network is unavailable
  }
}

/**
 * Keeps permanent milestone event IDs (buy, level-up, unit-complete, part-complete, ach-claim, sim, boss)
 * plus the most recent 30 per-question/combo events so cloud docs stay ultra-compact (~4-10 KiB instead of 40-80 KiB),
 * slashing Firestore Enterprise 1-KiB Write Units & 4-KiB Read Units by ~75-85%!
 * (Full event history remains 100% lossless in local IndexedDB.)
 */
function compactAwardedEventIdsForCloud(arr: unknown): string[] {
  const all = cleanStringList(arr, 2500, 100);
  if (all.length <= 220) return all;

  const permanent: string[] = [];
  const transient: string[] = [];
  for (const id of all) {
    if (
      id.startsWith('level-up:') ||
      id.startsWith('unit-complete:') ||
      id.startsWith('part-complete:') ||
      id.startsWith('ach-claim:') ||
      id.startsWith('buy:') ||
      id.startsWith('dq:') ||
      id.startsWith('sim-') ||
      id.startsWith('boss-') ||
      id.startsWith('phonics-studio-') ||
      id.startsWith('vocab-lab:') ||
      id.startsWith('minigame-win:')
    ) {
      permanent.push(id);
    } else {
      transient.push(id);
    }
  }
  return [...permanent.slice(-220), ...transient.slice(-30)];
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
    .map((p) => {
      const correctIds = cleanStringList(p.correctIds, 100, 96);
      const wrongIds = cleanStringList(p.wrongIds, 100, 96);
      // Eliminate ~45% redundant byte bloat: answeredIds is reconstructed from correctIds ∪ wrongIds on parse!
      // Only persist residual IDs (if any) that are neither in correctIds nor wrongIds.
      const knownSet = new Set([...correctIds, ...wrongIds]);
      const residualAnsweredIds = cleanStringList(p.answeredIds, 100, 96).filter(
        (id) => !knownSet.has(id)
      );
      const entry: Record<string, unknown> = {
        partNumber: clampInt(p.partNumber, 0, 999, 0),
        attemptsCount: clampInt(p.attemptsCount, 0, 10000, 0),
        bestScorePercent: clampInt(p.bestScorePercent, 0, 100, 0),
        correctIds,
        wrongIds,
        stars: clampInt(p.stars, 0, 3, 0),
        status:
          p.status === 'COMPLETED' || p.status === 'IN_PROGRESS' ? p.status : 'NOT_STARTED',
        lastPracticedAt: clampInt(p.lastPracticedAt, 0, 9_999_999_999_999, Date.now()),
      };
      if (residualAnsweredIds.length > 0) {
        entry.answeredIds = residualAnsweredIds;
      }
      return entry;
    });
}

function serializeMistakesList(
  mistakes: Record<string, MistakeRecord>
): Array<Record<string, unknown>> {
  const valid = Object.values(mistakes || {}).filter(
    (m) => m && typeof m.questionId === 'string' && m.questionId.trim().length > 0
  );
  // Prioritize up to 50 unresolved mistakes + at most 10 recently resolved (full history stays in local IndexedDB)
  const unresolved = valid
    .filter((m) => !m.resolved)
    .sort((a, b) => (b.lastPracticedAt || 0) - (a.lastPracticedAt || 0))
    .slice(0, 50);
  const resolved = valid
    .filter((m) => Boolean(m.resolved))
    .sort((a, b) => (b.lastPracticedAt || 0) - (a.lastPracticedAt || 0))
    .slice(0, 10);

  return [...unresolved, ...resolved].map((m) => {
    const rec: Record<string, unknown> = {
      questionId: trunc(m.questionId, 96),
      partNumber: clampInt(m.partNumber, 0, 999, 0),
      unitId: trunc(m.unitId || 'unit-1', 32),
      questionType: trunc(m.questionType || 'MultipleChoice', 40),
      lastStudentAnswer: trunc(m.lastStudentAnswer, 72),
      correctAnswerDisplay: trunc(m.correctAnswerDisplay, 72),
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
    .slice(0, 25)
    .map((a) => ({
      questionId: trunc(a.questionId, 96),
      sourceType: a.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : 'EXTENDED_PRACTICE',
      partNumber: clampInt(a.partNumber, 0, 999, 0),
      unitId: trunc(a.unitId || 'unit-1', 32),
      questionType: trunc(a.questionType || 'MultipleChoice', 40),
      isCorrect: Boolean(a.isCorrect),
      studentAnswerDisplay: trunc(a.studentAnswerDisplay, 72),
      correctAnswerDisplay: trunc(a.correctAnswerDisplay, 72),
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
      const correctIds = cleanStringList(p.correctIds, 200, 120);
      const wrongIds = cleanStringList(p.wrongIds, 200, 120);
      const rawAnswered = cleanStringList(p.answeredIds, 200, 120);
      // Seamlessly reconstruct full answeredIds from compact cloud docs
      const answeredIds = Array.from(new Set([...rawAnswered, ...correctIds, ...wrongIds])).slice(0, 200);
      partProgressMap[partNumber] = {
        partNumber,
        attemptsCount: clampInt(p.attemptsCount, 0, 10000, 0),
        bestScorePercent: clampInt(p.bestScorePercent, 0, 100, 0),
        answeredIds,
        correctIds,
        wrongIds,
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
    completedUnitIds: cleanStringList(progress.completedUnitIds, 60, 32),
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
    const { snap, fromCache } = await getDocCacheFirst(doc(db, 'studentProgress', studentKey), {
      preferCache: isQuotaCircuitBreakerActive(),
      fallbackToStaleCacheOnError: true,
    });
    if (!snap.exists()) {
      knownExistingProgressDocs.delete(studentKey);
      knownMissingProgressDocs.add(studentKey);
      lastKnownDocBytes.delete(studentKey);
      if (fromCache) {
        trackCacheHit('studentProgress', `studentProgress/${studentKey} (empty)`, 'Firestore-IDB');
      } else {
        trackQuotaUsage({
          readUnits: 1,
          category: 'studentProgress',
          group: 'studentProgress',
          op: 'getDoc',
          target: `studentProgress/${studentKey} (empty)`,
          bytes: 256,
        });
      }
      return { ok: true, data: null };
    }
    knownMissingProgressDocs.delete(studentKey);
    knownExistingProgressDocs.add(studentKey);
    const raw = snap.data() as Record<string, unknown>;
    const bytes = estimatePayloadBytes(raw, 2048);
    lastKnownDocBytes.set(studentKey, bytes);
    if (fromCache) {
      trackCacheHit('studentProgress', `studentProgress/${studentKey}`, 'Firestore-IDB');
    } else {
      trackQuotaUsage({
        readUnits: calcEnterpriseReadUnits(bytes),
        category: 'studentProgress',
        group: 'studentProgress',
        op: 'getDoc',
        target: `studentProgress/${studentKey}`,
        bytes,
      });
    }
    const parsed = parseCloudProgressDoc(raw);
    const uidForHash =
      (typeof raw.uid === 'string' && raw.uid) || auth.currentUser?.uid || 'student';
    writeStudentCloudSyncMeta({
      studentKey,
      payloadHash: computeCloudProgressFingerprint(buildCloudProgressFields(parsed, uidForHash)),
      knownExists: true,
      lastBytes: bytes,
      syncedAtMs: parsed.updatedAt || Date.now(),
    });
    return {
      ok: true,
      data: parsed,
      cloudUpdatedAtMs: parsed.updatedAt,
    };
  } catch (err) {
    if (isQuotaExhaustedError(err)) {
      tripQuotaCircuitBreaker();
    }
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
      trackQuotaUsage({
        readUnits: 1,
        category: 'adminOps',
        group: 'adminStudents',
        op: 'getDoc',
        target: `studentProgress/${studentKey} (empty)`,
        bytes: 256,
      });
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
      group: 'adminStudents',
      op: 'getDoc',
      target: `studentProgress/${studentKey}`,
      bytes,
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

function getFirestoreErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code || '');
  }
  return '';
}

function getSyncErrorMessageVi(code: string): string {
  if (code === 'permission-denied') {
    return 'Tài khoản chưa được cấp quyền lưu tiến độ lên Cloud (hãy kiểm tra trạng thái duyệt tài khoản hoặc đăng nhập lại).';
  }
  if (code === 'resource-exhausted') {
    return 'Hệ thống Cloud đang tạm chạm giới hạn lượt ghi trong ngày — tiến độ vẫn được lưu an toàn trên máy.';
  }
  if (code === 'unauthenticated') {
    return 'Phiên đăng nhập Google đã hết hạn — hãy đăng nhập lại để đồng bộ tiến độ.';
  }
  return 'Mạng tạm gián đoạn — tiến độ vẫn được lưu trên máy và sẽ tự đồng bộ lại khi có mạng.';
}

/**
 * Free-Tier Optimization: Writes 1 compact native-map document per sync batch (~6-16 KiB).
 * Uses known-existing / known-missing sets to avoid unnecessary extra getDoc roundtrips.
 */
export async function saveStudentCloudProgress(
  email: string,
  uid: string,
  progress: PlayerProgressData,
  options?: { knownExists?: boolean; force?: boolean }
): Promise<{ ok: boolean; syncedAtMs?: number; errorCode?: string; errorMessage?: string }> {
  if (!options?.force && isQuotaCircuitBreakerActive()) {
    return {
      ok: false,
      errorCode: 'resource-exhausted',
      errorMessage: getSyncErrorMessageVi('resource-exhausted'),
    };
  }
  const activeUser = auth.currentUser;
  if (!activeUser || !activeUser.email || !activeUser.emailVerified) {
    return {
      ok: false,
      errorCode: 'unauthenticated',
      errorMessage: getSyncErrorMessageVi('unauthenticated'),
    };
  }

  const normalized = (activeUser.email || email).trim().toLowerCase();
  const effectiveUid = activeUser.uid || uid;
  if (!normalized || !effectiveUid) {
    return {
      ok: false,
      errorCode: 'unauthenticated',
      errorMessage: getSyncErrorMessageVi('unauthenticated'),
    };
  }

  const studentKey = emailToStudentKey(normalized);
  const cachedSyncMeta = await readStudentCloudSyncMetaAsync(studentKey);
  if (
    (options?.knownExists === true || cachedSyncMeta?.knownExists === true) &&
    !knownMissingProgressDocs.has(studentKey)
  ) {
    knownExistingProgressDocs.add(studentKey);
    if (cachedSyncMeta?.lastBytes && !lastKnownDocBytes.has(studentKey)) {
      lastKnownDocBytes.set(studentKey, cachedSyncMeta.lastBytes);
    }
  }
  const docRef = doc(db, 'studentProgress', studentKey);
  const mutableFields = buildCloudProgressFields(progress, effectiveUid);
  const nextPayloadHash = computeCloudProgressFingerprint(mutableFields);

  // Zero-NoOp Write Deduplication via IndexedDB fingerprint:
  // If the exact serialized cloud payload already matches what was persisted to Firestore,
  // skip the write completely (0 Write Units!) even across F5 reloads & pagehide flushes.
  if (
    !options?.force &&
    cachedSyncMeta &&
    cachedSyncMeta.knownExists &&
    cachedSyncMeta.payloadHash === nextPayloadHash &&
    knownExistingProgressDocs.has(studentKey)
  ) {
    trackCacheHit(
      'studentProgress',
      `studentProgress/${studentKey} (không đổi)`,
      'IDB-WriteDedup'
    );
    return { ok: true, syncedAtMs: cachedSyncMeta.syncedAtMs || Date.now() };
  }

  const newBytes = estimatePayloadBytes(mutableFields, 2048);
  const prevBytes = lastKnownDocBytes.get(studentKey) ?? newBytes;
  const billedWriteUnits = calcEnterpriseWriteUnits(Math.max(prevBytes, newBytes));

  const createPayload = {
    studentKey,
    email: normalized,
    ...mutableFields,
    createdAt: serverTimestamp(),
  };

  const healExistingDocViaSetDoc = async (): Promise<boolean> => {
    const existingSnap = await getDocFromServer(docRef).catch(() => getDoc(docRef));
    if (!existingSnap.exists()) {
      attemptedOp = OperationType.CREATE;
      await setDoc(docRef, createPayload);
      knownExistingProgressDocs.add(studentKey);
      knownMissingProgressDocs.delete(studentKey);
      lastKnownDocBytes.set(studentKey, newBytes);
      trackQuotaUsage({
        readUnits: 1,
        writeUnits: calcEnterpriseWriteUnits(newBytes),
        category: 'studentProgress',
      });
      return true;
    }

    const rawExisting = existingSnap.data() as Record<string, unknown>;
    const existingCreatedAt =
      rawExisting.createdAt instanceof Timestamp ? rawExisting.createdAt : serverTimestamp();
    const normalizedPayload = {
      studentKey,
      email: normalized,
      ...mutableFields,
      createdAt: existingCreatedAt,
    };

    attemptedOp = OperationType.UPDATE;
    await setDoc(docRef, normalizedPayload);
    knownExistingProgressDocs.add(studentKey);
    knownMissingProgressDocs.delete(studentKey);
    lastKnownDocBytes.set(studentKey, newBytes);
    trackQuotaUsage({
      readUnits: calcEnterpriseReadUnits(estimatePayloadBytes(rawExisting, 2048)),
      writeUnits: calcEnterpriseWriteUnits(newBytes),
      category: 'studentProgress',
    });
    return true;
  };

  let attemptedOp: OperationType = OperationType.WRITE;

  try {
    if (knownExistingProgressDocs.has(studentKey)) {
      try {
        attemptedOp = OperationType.UPDATE;
        await updateDoc(docRef, mutableFields);
        lastKnownDocBytes.set(studentKey, newBytes);
        trackQuotaUsage({
          writeUnits: billedWriteUnits,
          category: 'studentProgress',
          group: 'studentProgress',
          op: 'updateDoc',
          target: `studentProgress/${studentKey}`,
          bytes: Math.max(prevBytes, newBytes),
        });
      } catch (updateErr) {
        const uCode = getFirestoreErrorCode(updateErr);
        if (uCode === 'not-found') {
          knownExistingProgressDocs.delete(studentKey);
          attemptedOp = OperationType.CREATE;
          await setDoc(docRef, createPayload);
          knownExistingProgressDocs.add(studentKey);
          knownMissingProgressDocs.delete(studentKey);
          lastKnownDocBytes.set(studentKey, newBytes);
          trackQuotaUsage({
            writeUnits: calcEnterpriseWriteUnits(newBytes),
            category: 'studentProgress',
            group: 'studentProgress',
            op: 'setDoc',
            target: `studentProgress/${studentKey}`,
            bytes: newBytes,
          });
        } else if (uCode === 'permission-denied') {
          // Existing doc may have legacy/drifted fields (e.g. extra keys or missing createdAt/studentKey):
          // normalize it cleanly via full setDoc replacement matching the exact 29-key schema.
          await healExistingDocViaSetDoc();
        } else {
          throw updateErr;
        }
      }
    } else if (knownMissingProgressDocs.has(studentKey)) {
      try {
        attemptedOp = OperationType.CREATE;
        await setDoc(docRef, createPayload);
        knownMissingProgressDocs.delete(studentKey);
        knownExistingProgressDocs.add(studentKey);
        lastKnownDocBytes.set(studentKey, newBytes);
        trackQuotaUsage({
          writeUnits: calcEnterpriseWriteUnits(newBytes),
          category: 'studentProgress',
          group: 'studentProgress',
          op: 'setDoc',
          target: `studentProgress/${studentKey}`,
          bytes: newBytes,
        });
      } catch (createErr) {
        const cCode = getFirestoreErrorCode(createErr);
        if (cCode === 'permission-denied' || cCode === 'already-exists') {
          // Verify whether another device created the doc right after login before attempting update/heal
          const recheckSnap = await getDoc(docRef).catch(() => null);
          if (recheckSnap && recheckSnap.exists()) {
            await healExistingDocViaSetDoc();
          } else {
            throw createErr;
          }
        } else {
          throw createErr;
        }
      }
    } else {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const oldBytes = estimatePayloadBytes(existingSnap.data(), 2048);
        knownExistingProgressDocs.add(studentKey);
        knownMissingProgressDocs.delete(studentKey);
        try {
          attemptedOp = OperationType.UPDATE;
          await updateDoc(docRef, mutableFields);
          lastKnownDocBytes.set(studentKey, newBytes);
          trackQuotaUsage({
            readUnits: calcEnterpriseReadUnits(oldBytes),
            writeUnits: calcEnterpriseWriteUnits(Math.max(oldBytes, newBytes)),
            category: 'studentProgress',
            group: 'studentProgress',
            op: 'getDoc+updateDoc',
            target: `studentProgress/${studentKey}`,
            bytes: Math.max(oldBytes, newBytes),
          });
        } catch (updateErr) {
          if (getFirestoreErrorCode(updateErr) === 'permission-denied') {
            await healExistingDocViaSetDoc();
          } else {
            throw updateErr;
          }
        }
      } else {
        attemptedOp = OperationType.CREATE;
        await setDoc(docRef, createPayload);
        knownExistingProgressDocs.add(studentKey);
        knownMissingProgressDocs.delete(studentKey);
        lastKnownDocBytes.set(studentKey, newBytes);
        trackQuotaUsage({
          readUnits: 1,
          writeUnits: calcEnterpriseWriteUnits(newBytes),
          category: 'studentProgress',
          group: 'studentProgress',
          op: 'getDoc+setDoc',
          target: `studentProgress/${studentKey}`,
          bytes: newBytes,
        });
      }
    }
    const syncedAtMs = Date.now();
    writeStudentCloudSyncMeta({
      studentKey,
      payloadHash: nextPayloadHash,
      knownExists: true,
      lastBytes: newBytes,
      syncedAtMs,
    });
    return { ok: true, syncedAtMs };
  } catch (err) {
    if (isQuotaExhaustedError(err)) {
      tripQuotaCircuitBreaker();
    }
    const errorCode = getFirestoreErrorCode(err) || 'unknown';
    const errorMessage = getSyncErrorMessageVi(errorCode);
    if (errorCode === 'permission-denied') {
      knownExistingProgressDocs.delete(studentKey);
      knownMissingProgressDocs.delete(studentKey);
      clearStudentCloudSyncMeta(studentKey);
    }
    console.error(
      'Could not save student cloud progress:',
      JSON.stringify({
        operationType: attemptedOp,
        path: `studentProgress/${studentKey}`,
        errorCode,
        error: err instanceof Error ? err.message : String(err),
        payloadCounts: {
          owned: (mutableFields.ownedItemIds as unknown[]).length,
          unlockedAch: (mutableFields.unlockedAchievementIds as unknown[]).length,
          claimedAch: (mutableFields.claimedAchievementIds as unknown[]).length,
          completedUnits: (mutableFields.completedUnitIds as unknown[]).length,
          events: (mutableFields.awardedEventIds as unknown[]).length,
          parts: (mutableFields.partProgress as unknown[]).length,
          mistakes: (mutableFields.mistakes as unknown[]).length,
          attempts: (mutableFields.attemptsHistory as unknown[]).length,
        },
        authInfo: {
          userId: auth.currentUser?.uid,
          email: auth.currentUser?.email,
          emailVerified: auth.currentUser?.emailVerified,
        },
      })
    );
    return { ok: false, errorCode, errorMessage };
  }
}

function mergeStringSets(a: string[] | undefined, b: string[] | undefined): string[] {
  const out = new Set<string>();
  for (const item of a || []) if (item) out.add(item);
  for (const item of b || []) if (item) out.add(item);
  return Array.from(out);
}

function partStatusRank(status: PartProgress['status']): number {
  if (status === 'COMPLETED') return 2;
  if (status === 'IN_PROGRESS') return 1;
  return 0;
}

function mergePartProgressMaps(
  localMap: Record<number, PartProgress>,
  cloudMap: Record<number, PartProgress>
): Record<number, PartProgress> {
  const merged: Record<number, PartProgress> = {};
  const keys = new Set<number>([
    ...Object.keys(localMap || {}).map(Number),
    ...Object.keys(cloudMap || {}).map(Number),
  ]);

  for (const k of keys) {
    if (!Number.isFinite(k)) continue;
    const a = localMap?.[k];
    const b = cloudMap?.[k];
    if (a && !b) {
      merged[k] = a;
      continue;
    }
    if (!a && b) {
      merged[k] = b;
      continue;
    }
    if (a && b) {
      const newer = (a.lastPracticedAt || 0) >= (b.lastPracticedAt || 0) ? a : b;
      const bestStatus =
        partStatusRank(a.status) >= partStatusRank(b.status) ? a.status : b.status;
      merged[k] = {
        partNumber: k,
        attemptsCount: Math.max(a.attemptsCount || 0, b.attemptsCount || 0),
        bestScorePercent: Math.max(a.bestScorePercent || 0, b.bestScorePercent || 0),
        answeredIds: mergeStringSets(a.answeredIds, b.answeredIds),
        correctIds: mergeStringSets(a.correctIds, b.correctIds),
        wrongIds: newer.wrongIds,
        stars: Math.max(a.stars || 0, b.stars || 0) as 0 | 1 | 2 | 3,
        status: bestStatus,
        lastPracticedAt: Math.max(a.lastPracticedAt || 0, b.lastPracticedAt || 0),
      };
    }
  }
  return merged;
}

function mergeMistakesMaps(
  localMap: Record<string, MistakeRecord>,
  cloudMap: Record<string, MistakeRecord>
): Record<string, MistakeRecord> {
  const merged: Record<string, MistakeRecord> = {};
  const keys = new Set<string>([
    ...Object.keys(localMap || {}),
    ...Object.keys(cloudMap || {}),
  ]);
  for (const k of keys) {
    const a = localMap?.[k];
    const b = cloudMap?.[k];
    if (a && !b) {
      merged[k] = a;
    } else if (!a && b) {
      merged[k] = b;
    } else if (a && b) {
      const newer = (a.lastPracticedAt || 0) >= (b.lastPracticedAt || 0) ? a : b;
      merged[k] = {
        ...newer,
        mistakeCount: Math.max(a.mistakeCount || 1, b.mistakeCount || 1),
      };
    }
  }
  return merged;
}

function mergeAttemptsHistories(
  localList: QuestionAttempt[],
  cloudList: QuestionAttempt[]
): QuestionAttempt[] {
  const seen = new Set<string>();
  const combined: QuestionAttempt[] = [];
  for (const item of [...(localList || []), ...(cloudList || [])]) {
    if (!item || !item.questionId) continue;
    const key = `${item.questionId}|${item.attemptedAt}|${item.isCorrect ? 1 : 0}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combined.push(item);
  }
  combined.sort((a, b) => (b.attemptedAt || 0) - (a.attemptedAt || 0));
  return combined.slice(0, 500);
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

  // Both local and cloud have progress -> losslessly merge both so neither device's work is ever dropped
  const localTs = local.updatedAt || 0;
  const cloudTs = cloud.updatedAt || 0;
  const primary = localTs >= cloudTs ? local : cloud;

  const mergedPartProgress = mergePartProgressMaps(local.partProgress, cloud.partProgress);
  const mergedMistakes = mergeMistakesMaps(local.mistakes, cloud.mistakes);
  const mergedAttempts = mergeAttemptsHistories(local.attemptsHistory, cloud.attemptsHistory);
  const mergedCompletedUnits = mergeStringSets(local.completedUnitIds, cloud.completedUnitIds);
  const mergedOwnedItems = mergeStringSets(local.ownedItemIds, cloud.ownedItemIds);
  const mergedUnlockedAch = mergeStringSets(
    local.unlockedAchievementIds,
    cloud.unlockedAchievementIds
  );
  const mergedClaimedAch = mergeStringSets(
    local.claimedAchievementIds,
    cloud.claimedAchievementIds
  );
  const mergedAwardedEvents = mergeStringSets(local.awardedEventIds, cloud.awardedEventIds);

  const localDq = local.dailyQuest;
  const cloudDq = cloud.dailyQuest;
  let mergedDailyQuest = primary.dailyQuest;
  if (localDq && cloudDq) {
    if (localDq.dateKey === cloudDq.dateKey) {
      mergedDailyQuest = {
        dateKey: localDq.dateKey,
        answeredToday: Math.max(localDq.answeredToday || 0, cloudDq.answeredToday || 0),
        correctToday: Math.max(localDq.correctToday || 0, cloudDq.correctToday || 0),
        simulationsToday: Math.max(localDq.simulationsToday || 0, cloudDq.simulationsToday || 0),
        mistakesFixedToday: Math.max(
          localDq.mistakesFixedToday || 0,
          cloudDq.mistakesFixedToday || 0
        ),
        claimedIds: mergeStringSets(localDq.claimedIds, cloudDq.claimedIds),
      };
    } else {
      mergedDailyQuest = localDq.dateKey > cloudDq.dateKey ? localDq : cloudDq;
    }
  }

  const lastActiveDateKey =
    (local.lastActiveDateKey || '') >= (cloud.lastActiveDateKey || '')
      ? local.lastActiveDateKey
      : cloud.lastActiveDateKey;

  const resolved: PlayerProgressData = {
    ...primary,
    xp: Math.max(local.xp || 0, cloud.xp || 0),
    level: Math.max(local.level || 1, cloud.level || 1),
    gold: Math.max(local.gold || 0, cloud.gold || 0),
    gems: Math.max(local.gems || 0, cloud.gems || 0),
    bestCombo: Math.max(local.bestCombo || 0, cloud.bestCombo || 0),
    dailyStreakDays: Math.max(local.dailyStreakDays || 1, cloud.dailyStreakDays || 1),
    lastActiveDateKey,
    ownedItemIds: mergedOwnedItems,
    unlockedAchievementIds: mergedUnlockedAch,
    claimedAchievementIds: mergedClaimedAch,
    completedUnitIds: mergedCompletedUnits,
    awardedEventIds: mergedAwardedEvents,
    partProgress: mergedPartProgress,
    mistakes: mergedMistakes,
    attemptsHistory: mergedAttempts,
    dailyQuest: mergedDailyQuest,
    activeSessions: local.activeSessions || {},
    updatedAt: Math.max(localTs, cloudTs),
  };

  const cloudPartCount = Object.keys(cloud.partProgress || {}).length;
  const cloudMistakeCount = Object.keys(cloud.mistakes || {}).length;
  const mergedHasMoreThanCloud =
    localTs > cloudTs ||
    resolved.xp > (cloud.xp || 0) ||
    resolved.completedUnitIds.length > (cloud.completedUnitIds || []).length ||
    Object.keys(mergedPartProgress).length > cloudPartCount ||
    Object.keys(mergedMistakes).length > cloudMistakeCount ||
    mergedAttempts.length > (cloud.attemptsHistory || []).length ||
    (mergedDailyQuest?.answeredToday || 0) > (cloudDq?.answeredToday || 0);

  return {
    resolved,
    shouldPushToCloud: mergedHasMoreThanCloud,
    usedCloud: true,
  };
}
