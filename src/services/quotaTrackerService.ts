import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Firebase Firestore Enterprise Edition — Spark (Free) Daily Caps
 * Reset daily at 00:00 Pacific Time (America/Los_Angeles = 14:00 or 15:00 Vietnam time).
 */
export const FIRESTORE_FREE_TIER_LIMITS = {
  readUnitsPerDay: 50_000, // 4 KiB per read unit
  writeUnitsPerDay: 40_000, // 1 KiB per write unit (deletes also count)
  realtimeUnitsPerDay: 50_000, // 4 KiB per realtime push unit
  readUnitBytes: 4096,
  writeUnitBytes: 1024,
  realtimeUnitBytes: 4096,
} as const;

export type QuotaOperationCategory =
  | 'studentAuth'
  | 'studentSession'
  | 'studentProgress'
  | 'bundleSync'
  | 'adminOps';

export interface DailyQuotaSnapshot {
  dateKey: string; // Pacific YYYY-MM-DD
  readUnits: number;
  writeUnits: number;
  realtimeUnits: number;
  studentAuthReads: number;
  studentSessionOps: number;
  studentProgressOps: number;
  bundleReads: number;
  adminOps: number;
  syncFlushCount: number;
  updatedAtMs?: number;
}

interface PendingQuotaDelta {
  dateKey: string;
  readUnits: number;
  writeUnits: number;
  realtimeUnits: number;
  studentAuthReads: number;
  studentSessionOps: number;
  studentProgressOps: number;
  bundleReads: number;
  adminOps: number;
}

const MAX_DELTA_PER_FLUSH = 4000;
const FLUSH_INTERVAL_MS = 10 * 60 * 1000; // Flush at most once per 10 min -> slashes hot-doc contention & rule reads!
const MIN_LEAVE_FLUSH_COOLDOWN_MS = 10 * 60 * 1000; // Prevent visibilitychange spam on mobile tab switches
const LARGE_BATCH_EARLY_FLUSH_UNITS = 60; // Flush quickly if a large batch (e.g. Admin reload) occurred so reloads don't lose telemetry
const PENDING_QUOTA_STORAGE_KEY = 'eq4_pending_quota_delta_v2';
const LAST_FLUSH_TS_STORAGE_KEY = 'eq4_last_quota_flush_ts_v2';

let pendingDelta: PendingQuotaDelta | null = null;
let flushTimer: number | null = null;
let flushing = false;
let listenersBound = false;
let hydratedFromStorage = false;

/**
 * Returns YYYY-MM-DD in America/Los_Angeles (exact Firebase daily quota reset timezone).
 */
export function getPacificDateKey(nowMs = Date.now()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date(nowMs));
    const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
    const m = parts.find((p) => p.type === 'month')?.value ?? '01';
    const d = parts.find((p) => p.type === 'day')?.value ?? '01';
    return `${y}-${m}-${d}`;
  } catch {
    // Safe UTC-8 fallback
    const d = new Date(nowMs - 8 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }
}

/**
 * Computes time remaining until the next 00:00 America/Los_Angeles quota reset
 * and its equivalent local time in Vietnam (Asia/Ho_Chi_Minh).
 */
export function getNextQuotaResetInfo(nowMs = Date.now()): {
  pacificDateKey: string;
  hoursRemaining: number;
  minutesRemaining: number;
  resetTimeVietnamLabel: string;
} {
  const pacificDateKey = getPacificDateKey(nowMs);
  // Find exact timestamp where Pacific date flips to tomorrow (binary search over next 25h)
  let low = nowMs;
  let high = nowMs + 25 * 60 * 60 * 1000;
  for (let i = 0; i < 18; i += 1) {
    const mid = Math.floor((low + high) / 2);
    if (getPacificDateKey(mid) === pacificDateKey) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const diffMs = Math.max(0, high - nowMs);
  const totalMinutes = Math.ceil(diffMs / 60_000);
  const hoursRemaining = Math.floor(totalMinutes / 60);
  const minutesRemaining = totalMinutes % 60;

  let resetTimeVietnamLabel = '14:00 (giờ VN)';
  try {
    const vnTime = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(high + 30_000));
    resetTimeVietnamLabel = `${vnTime} (giờ VN)`;
  } catch {
    // fallback
  }

  return {
    pacificDateKey,
    hoursRemaining,
    minutesRemaining,
    resetTimeVietnamLabel,
  };
}

export function estimatePayloadBytes(value: unknown, fallbackBytes = 512): number {
  if (value === null || value === undefined) return fallbackBytes;
  try {
    const json = JSON.stringify(value);
    if (!json) return fallbackBytes;
    // Approximate UTF-8 byte length + Firestore Enterprise protobuf/index overhead (~192B)
    return Math.max(192, Math.round(json.length * 1.2) + 192);
  } catch {
    return fallbackBytes;
  }
}

export function calcEnterpriseReadUnits(bytes: number): number {
  return Math.max(1, Math.ceil(Math.max(1, bytes) / FIRESTORE_FREE_TIER_LIMITS.readUnitBytes));
}

export function calcEnterpriseWriteUnits(bytes: number): number {
  return Math.max(1, Math.ceil(Math.max(1, bytes) / FIRESTORE_FREE_TIER_LIMITS.writeUnitBytes));
}

export function calcEnterpriseRealtimeUnits(bytes: number): number {
  return Math.max(1, Math.ceil(Math.max(1, bytes) / FIRESTORE_FREE_TIER_LIMITS.realtimeUnitBytes));
}

function createEmptyDelta(dateKey: string): PendingQuotaDelta {
  return {
    dateKey,
    readUnits: 0,
    writeUnits: 0,
    realtimeUnits: 0,
    studentAuthReads: 0,
    studentSessionOps: 0,
    studentProgressOps: 0,
    bundleReads: 0,
    adminOps: 0,
  };
}

function hasPendingWork(delta: PendingQuotaDelta | null): boolean {
  if (!delta) return false;
  return delta.readUnits > 0 || delta.writeUnits > 0 || delta.realtimeUnits > 0;
}

function getPendingTotalUnits(delta: PendingQuotaDelta | null): number {
  if (!delta) return 0;
  return delta.readUnits + delta.writeUnits + delta.realtimeUnits;
}

function clampDeltaVal(n: number): number {
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(MAX_DELTA_PER_FLUSH, Math.floor(n));
}

function persistPendingDeltaToStorage(delta: PendingQuotaDelta | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!delta || !hasPendingWork(delta)) {
      window.localStorage.removeItem(PENDING_QUOTA_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(PENDING_QUOTA_STORAGE_KEY, JSON.stringify(delta));
  } catch {
    // Ignore storage errors
  }
}

function hydratePendingDeltaFromStorage(): void {
  if (hydratedFromStorage || typeof window === 'undefined') return;
  hydratedFromStorage = true;
  try {
    const raw = window.localStorage.getItem(PENDING_QUOTA_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<PendingQuotaDelta>;
    const todayKey = getPacificDateKey();
    if (!parsed || parsed.dateKey !== todayKey) {
      window.localStorage.removeItem(PENDING_QUOTA_STORAGE_KEY);
      return;
    }
    pendingDelta = {
      dateKey: todayKey,
      readUnits: clampDeltaVal(Number(parsed.readUnits || 0)),
      writeUnits: clampDeltaVal(Number(parsed.writeUnits || 0)),
      realtimeUnits: clampDeltaVal(Number(parsed.realtimeUnits || 0)),
      studentAuthReads: clampDeltaVal(Number(parsed.studentAuthReads || 0)),
      studentSessionOps: clampDeltaVal(Number(parsed.studentSessionOps || 0)),
      studentProgressOps: clampDeltaVal(Number(parsed.studentProgressOps || 0)),
      bundleReads: clampDeltaVal(Number(parsed.bundleReads || 0)),
      adminOps: clampDeltaVal(Number(parsed.adminOps || 0)),
    };
  } catch {
    // Ignore
  }
}

function getLastFlushTimestampMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(LAST_FLUSH_TS_STORAGE_KEY);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function markLastFlushTimestampMs(ts = Date.now()): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LAST_FLUSH_TS_STORAGE_KEY, String(ts));
  } catch {
    // Ignore
  }
}

function bindLifecycleFlushListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  const flushOnLeave = () => {
    if (!hasPendingWork(pendingDelta)) return;
    // Always persist locally so reloads/iframe refreshes never lose buffered metrics!
    persistPendingDeltaToStorage(pendingDelta);

    // Enforce cooldown to prevent hot-document contention on quotaStats/{dateKey}
    const elapsedSinceFlush = Date.now() - getLastFlushTimestampMs();
    const totalPending = getPendingTotalUnits(pendingDelta);
    if (elapsedSinceFlush < MIN_LEAVE_FLUSH_COOLDOWN_MS && totalPending < LARGE_BATCH_EARLY_FLUSH_UNITS) {
      return;
    }
    void flushQuotaStatsNow();
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushOnLeave();
    }
  });
  window.addEventListener('pagehide', flushOnLeave);
}

/**
 * Records estimated Firestore Enterprise units in memory + localStorage and schedules a single batched flush
 * (at most 1 tiny 1-KiB write per 10 minutes per active user). Survives page/iframe reloads!
 */
export function trackQuotaUsage(params: {
  readUnits?: number;
  writeUnits?: number;
  realtimeUnits?: number;
  category: QuotaOperationCategory;
}): void {
  const r = Math.max(0, Math.floor(params.readUnits || 0));
  const w = Math.max(0, Math.floor(params.writeUnits || 0));
  const rt = Math.max(0, Math.floor(params.realtimeUnits || 0));
  if (r === 0 && w === 0 && rt === 0) return;

  hydratePendingDeltaFromStorage();
  bindLifecycleFlushListeners();

  const todayKey = getPacificDateKey();
  if (!pendingDelta || pendingDelta.dateKey !== todayKey) {
    pendingDelta = createEmptyDelta(todayKey);
  }

  pendingDelta.readUnits += r;
  pendingDelta.writeUnits += w;
  pendingDelta.realtimeUnits += rt;

  const totalUnits = r + w + rt;
  switch (params.category) {
    case 'studentAuth':
      pendingDelta.studentAuthReads += totalUnits;
      break;
    case 'studentSession':
      pendingDelta.studentSessionOps += totalUnits;
      break;
    case 'studentProgress':
      pendingDelta.studentProgressOps += totalUnits;
      break;
    case 'bundleSync':
      pendingDelta.bundleReads += totalUnits;
      break;
    case 'adminOps':
      pendingDelta.adminOps += totalUnits;
      break;
  }

  persistPendingDeltaToStorage(pendingDelta);

  if (typeof window !== 'undefined') {
    const shouldFlushSoon = getPendingTotalUnits(pendingDelta) >= LARGE_BATCH_EARLY_FLUSH_UNITS;
    const targetDelay = shouldFlushSoon ? 8_000 : FLUSH_INTERVAL_MS;
    if (flushTimer === null) {
      flushTimer = window.setTimeout(() => {
        flushTimer = null;
        void flushQuotaStatsNow();
      }, targetDelay);
    }
  }
}

export function getLocalPendingQuotaDelta(): PendingQuotaDelta {
  hydratePendingDeltaFromStorage();
  const todayKey = getPacificDateKey();
  if (!pendingDelta || pendingDelta.dateKey !== todayKey) {
    return createEmptyDelta(todayKey);
  }
  return { ...pendingDelta };
}

/**
 * Flushes accumulated local quota delta to `/quotaStats/{pacificDateKey}` using atomic increment().
 * Silently skips if user is unauthenticated or not verified (never blocks learning!).
 */
export async function flushQuotaStatsNow(force = false): Promise<boolean> {
  hydratePendingDeltaFromStorage();
  if (flushTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (flushing || !hasPendingWork(pendingDelta)) return false;
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;

  if (!force) {
    const elapsed = Date.now() - getLastFlushTimestampMs();
    const totalPending = getPendingTotalUnits(pendingDelta);
    if (elapsed < 60_000 && totalPending < LARGE_BATCH_EARLY_FLUSH_UNITS) {
      return false;
    }
  }

  const snapshot = pendingDelta!;
  const chunk: PendingQuotaDelta = {
    dateKey: snapshot.dateKey,
    readUnits: clampDeltaVal(snapshot.readUnits + 1), // Include 1 rule-level auth check read on quotaStats write
    writeUnits: clampDeltaVal(snapshot.writeUnits) + 1, // Account for this 1-KiB telemetry write itself
    realtimeUnits: clampDeltaVal(snapshot.realtimeUnits),
    studentAuthReads: clampDeltaVal(snapshot.studentAuthReads),
    studentSessionOps: clampDeltaVal(snapshot.studentSessionOps),
    studentProgressOps: clampDeltaVal(snapshot.studentProgressOps),
    bundleReads: clampDeltaVal(snapshot.bundleReads),
    adminOps: clampDeltaVal(snapshot.adminOps),
  };

  // Deduct the chunk optimistically
  pendingDelta = createEmptyDelta(snapshot.dateKey);
  persistPendingDeltaToStorage(null);
  flushing = true;

  const docRef = doc(db, 'quotaStats', chunk.dateKey);
  try {
    await updateDoc(docRef, {
      readUnits: increment(chunk.readUnits),
      writeUnits: increment(chunk.writeUnits),
      realtimeUnits: increment(chunk.realtimeUnits),
      studentAuthReads: increment(chunk.studentAuthReads),
      studentSessionOps: increment(chunk.studentSessionOps),
      studentProgressOps: increment(chunk.studentProgressOps),
      bundleReads: increment(chunk.bundleReads),
      adminOps: increment(chunk.adminOps),
      syncFlushCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    markLastFlushTimestampMs();
    return true;
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const msg = err instanceof Error ? err.message : String(err);

    if (code === 'not-found' || msg.includes('No document to update')) {
      try {
        await setDoc(docRef, {
          dateKey: chunk.dateKey,
          readUnits: chunk.readUnits,
          writeUnits: chunk.writeUnits,
          realtimeUnits: chunk.realtimeUnits,
          studentAuthReads: chunk.studentAuthReads,
          studentSessionOps: chunk.studentSessionOps,
          studentProgressOps: chunk.studentProgressOps,
          bundleReads: chunk.bundleReads,
          adminOps: chunk.adminOps,
          syncFlushCount: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        markLastFlushTimestampMs();
        return true;
      } catch {
        // Silently ignore (e.g., pending student without write access or race condition)
        return false;
      }
    }

    // Do not retry permission-denied or resource-exhausted
    return false;
  } finally {
    flushing = false;
  }
}

function toInt(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
}

function toMillis(ts: unknown): number | undefined {
  if (!ts) return undefined;
  if (typeof ts === 'number') return ts;
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toMillis' in ts &&
    typeof (ts as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return undefined;
}

/**
 * Admin-only one-shot query fetching the last N Pacific days of quota telemetry (max 14 docs).
 * Zero realtime listeners!
 */
export async function fetchDailyQuotaHistory(maxDays = 7): Promise<DailyQuotaSnapshot[]> {
  const safeLimit = Math.max(1, Math.min(14, Math.floor(maxDays)));
  try {
    const q = query(
      collection(db, 'quotaStats'),
      orderBy('dateKey', 'desc'),
      limit(safeLimit)
    );
    const snap = await getDocs(q);
    const list: DailyQuotaSnapshot[] = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      const dateKey = typeof raw.dateKey === 'string' ? raw.dateKey : docSnap.id;
      list.push({
        dateKey,
        readUnits: toInt(raw.readUnits),
        writeUnits: toInt(raw.writeUnits),
        realtimeUnits: toInt(raw.realtimeUnits),
        studentAuthReads: toInt(raw.studentAuthReads),
        studentSessionOps: toInt(raw.studentSessionOps),
        studentProgressOps: toInt(raw.studentProgressOps),
        bundleReads: toInt(raw.bundleReads),
        adminOps: toInt(raw.adminOps),
        syncFlushCount: toInt(raw.syncFlushCount),
        updatedAtMs: toMillis(raw.updatedAt),
      });
    });

    trackQuotaUsage({
      readUnits: Math.max(1, list.length),
      category: 'adminOps',
    });

    return list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (err) {
    console.warn('Could not load daily quota history:', err);
    return [];
  }
}
