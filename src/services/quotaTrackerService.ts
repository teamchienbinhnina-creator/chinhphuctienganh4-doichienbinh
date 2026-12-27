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

/**
 * Granular functional groups measured directly on the browser (0 Firestore cost)
 * to pinpoint abnormal read/write consumption immediately.
 */
export type BrowserOpGroup =
  | 'siteConfig'
  | 'authRole'
  | 'studentSession'
  | 'bundleSync'
  | 'studentProgress'
  | 'adminQuestions'
  | 'adminStudents'
  | 'quotaTelemetry';

export interface BrowserOpGroupMeta {
  id: BrowserOpGroup;
  labelVi: string;
  collectionHint: string;
  cacheable: boolean;
  maxReadWarnPerSession: number;
  maxWriteWarnPerSession: number;
}

export const BROWSER_OP_GROUPS: BrowserOpGroupMeta[] = [
  {
    id: 'siteConfig',
    labelVi: 'Cấu hình hệ thống',
    collectionHint: 'siteConfig/global',
    cacheable: true,
    maxReadWarnPerSession: 12,
    maxWriteWarnPerSession: 20,
  },
  {
    id: 'authRole',
    labelVi: 'Xác thực & Kiểm tra quyền',
    collectionHint: 'admins / kết nối',
    cacheable: true,
    maxReadWarnPerSession: 10,
    maxWriteWarnPerSession: 10,
  },
  {
    id: 'studentSession',
    labelVi: 'Phiên học & Khóa 1 máy',
    collectionHint: 'students/{key}',
    cacheable: true,
    maxReadWarnPerSession: 25,
    maxWriteWarnPerSession: 30,
  },
  {
    id: 'bundleSync',
    labelVi: 'Gói câu hỏi xuất bản',
    collectionHint: 'publishedBundles',
    cacheable: true,
    maxReadWarnPerSession: 150,
    maxWriteWarnPerSession: 300,
  },
  {
    id: 'studentProgress',
    labelVi: 'Đồng bộ tiến độ HS',
    collectionHint: 'studentProgress',
    cacheable: true,
    maxReadWarnPerSession: 40,
    maxWriteWarnPerSession: 120,
  },
  {
    id: 'adminQuestions',
    labelVi: 'Ngân hàng câu hỏi Admin',
    collectionHint: 'adminQuestions',
    cacheable: true,
    maxReadWarnPerSession: 250,
    maxWriteWarnPerSession: 200,
  },
  {
    id: 'adminStudents',
    labelVi: 'Quản lý danh sách HS',
    collectionHint: 'students (Admin)',
    cacheable: true,
    maxReadWarnPerSession: 200,
    maxWriteWarnPerSession: 120,
  },
  {
    id: 'quotaTelemetry',
    labelVi: 'Ghi nhận hạn mức Cloud',
    collectionHint: 'quotaStats',
    cacheable: false,
    maxReadWarnPerSession: 25,
    maxWriteWarnPerSession: 20,
  },
];

export type BrowserLogKind = 'READ' | 'WRITE' | 'READ_WRITE' | 'CACHE_HIT';

export interface BrowserProfilerEvent {
  id: string;
  atMs: number;
  kind: BrowserLogKind;
  group: BrowserOpGroup;
  op: string;
  target: string;
  readUnits: number;
  writeUnits: number;
  bytes: number;
  anomalyReason?: string;
}

export interface BrowserGroupSummary {
  group: BrowserOpGroup;
  labelVi: string;
  collectionHint: string;
  cacheable: boolean;
  cloudCalls: number;
  cacheHits: number;
  readUnits: number;
  writeUnits: number;
  bytes: number;
  cacheHitRatePct: number | null;
  lastAtMs: number | null;
  recentCalls60s: number;
  status: 'normal' | 'warning' | 'anomaly';
  anomalyReasons: string[];
}

export interface BrowserProfilerAnomaly {
  group: BrowserOpGroup;
  labelVi: string;
  severity: 'warning' | 'anomaly';
  reasonVi: string;
  actionVi: string;
}

export interface BrowserProfilerReport {
  startedAtMs: number;
  totalCloudCalls: number;
  totalCacheHits: number;
  cacheHitRatePct: number | null;
  totalReadUnits: number;
  totalWriteUnits: number;
  totalBytes: number;
  groups: BrowserGroupSummary[];
  anomalies: BrowserProfilerAnomaly[];
  events: BrowserProfilerEvent[];
}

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
const FLUSH_INTERVAL_MS = 15 * 60 * 1000; // Flush at most once per 15 min (+ random jitter) -> supports 300+ concurrent students with 0 hot-doc contention
const FLUSH_JITTER_MAX_MS = 120 * 1000; // Spread simultaneous student flushes over 2 minutes
const MIN_LEAVE_FLUSH_COOLDOWN_MS = 15 * 60 * 1000; // Prevent simultaneous end-of-class pagehide bursts on quotaStats/{dateKey}
const LARGE_BATCH_EARLY_FLUSH_UNITS = 80; // Flush quickly if a large batch (e.g. Admin reload) occurred so reloads don't lose telemetry
const PENDING_QUOTA_STORAGE_KEY = 'eq4_pending_quota_delta_v2';
const LAST_FLUSH_TS_STORAGE_KEY = 'eq4_last_quota_flush_ts_v2';
const BROWSER_PROFILER_STORAGE_KEY = 'eq4_browser_fs_profiler_v1';
const MAX_PROFILER_EVENTS = 150;

interface StoredBrowserProfilerState {
  startedAtMs: number;
  events: BrowserProfilerEvent[];
  counters: Record<
    BrowserOpGroup,
    {
      cloudCalls: number;
      cacheHits: number;
      readUnits: number;
      writeUnits: number;
      bytes: number;
      lastAtMs: number | null;
    }
  >;
}

let pendingDelta: PendingQuotaDelta | null = null;
let flushTimer: number | null = null;
let flushing = false;
let listenersBound = false;
let hydratedFromStorage = false;
let profilerState: StoredBrowserProfilerState | null = null;
const profilerSubscribers = new Set<() => void>();

function createEmptyProfilerState(nowMs = Date.now()): StoredBrowserProfilerState {
  const counters = {} as StoredBrowserProfilerState['counters'];
  for (const meta of BROWSER_OP_GROUPS) {
    counters[meta.id] = {
      cloudCalls: 0,
      cacheHits: 0,
      readUnits: 0,
      writeUnits: 0,
      bytes: 0,
      lastAtMs: null,
    };
  }
  return {
    startedAtMs: nowMs,
    events: [],
    counters,
  };
}

function loadProfilerState(): StoredBrowserProfilerState {
  if (profilerState) return profilerState;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(BROWSER_PROFILER_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredBrowserProfilerState>;
        const base = createEmptyProfilerState(
          typeof parsed.startedAtMs === 'number' ? parsed.startedAtMs : Date.now()
        );
        if (parsed.counters && typeof parsed.counters === 'object') {
          for (const meta of BROWSER_OP_GROUPS) {
            const c = parsed.counters[meta.id];
            if (c) {
              base.counters[meta.id] = {
                cloudCalls: Math.max(0, Math.floor(Number(c.cloudCalls) || 0)),
                cacheHits: Math.max(0, Math.floor(Number(c.cacheHits) || 0)),
                readUnits: Math.max(0, Math.floor(Number(c.readUnits) || 0)),
                writeUnits: Math.max(0, Math.floor(Number(c.writeUnits) || 0)),
                bytes: Math.max(0, Math.floor(Number(c.bytes) || 0)),
                lastAtMs: typeof c.lastAtMs === 'number' ? c.lastAtMs : null,
              };
            }
          }
        }
        if (Array.isArray(parsed.events)) {
          base.events = parsed.events.slice(0, MAX_PROFILER_EVENTS);
        }
        profilerState = base;
        return profilerState;
      }
    } catch {
      // Ignore storage parse error
    }
  }
  profilerState = createEmptyProfilerState();
  return profilerState;
}

function persistProfilerState(): void {
  if (!profilerState || typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BROWSER_PROFILER_STORAGE_KEY, JSON.stringify(profilerState));
  } catch {
    // Ignore storage quota error
  }
  profilerSubscribers.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore listener error
    }
  });
}

function inferDefaultBrowserGroup(category: QuotaOperationCategory): BrowserOpGroup {
  switch (category) {
    case 'studentAuth':
      return 'authRole';
    case 'studentSession':
      return 'studentSession';
    case 'studentProgress':
      return 'studentProgress';
    case 'bundleSync':
      return 'bundleSync';
    case 'adminOps':
    default:
      return 'adminQuestions';
  }
}

export function subscribeBrowserProfiler(listener: () => void): () => void {
  profilerSubscribers.add(listener);
  return () => {
    profilerSubscribers.delete(listener);
  };
}

export function resetBrowserProfiler(): void {
  profilerState = createEmptyProfilerState(Date.now());
  persistProfilerState();
}

export function trackCacheHit(
  group: BrowserOpGroup,
  target: string,
  sourceLabel = 'Cache'
): void {
  const state = loadProfilerState();
  const now = Date.now();
  const bucket = state.counters[group];
  if (bucket) {
    bucket.cacheHits += 1;
    bucket.lastAtMs = now;
  }
  const ev: BrowserProfilerEvent = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    atMs: now,
    kind: 'CACHE_HIT',
    group,
    op: sourceLabel,
    target: target.slice(0, 120),
    readUnits: 0,
    writeUnits: 0,
    bytes: 0,
  };
  state.events = [ev, ...state.events].slice(0, MAX_PROFILER_EVENTS);
  persistProfilerState();
}

function recordBrowserCloudEvent(params: {
  group: BrowserOpGroup;
  op: string;
  target: string;
  readUnits: number;
  writeUnits: number;
  bytes: number;
}): void {
  const state = loadProfilerState();
  const now = Date.now();
  const bucket = state.counters[params.group];
  if (bucket) {
    bucket.cloudCalls += 1;
    bucket.readUnits += params.readUnits;
    bucket.writeUnits += params.writeUnits;
    bucket.bytes += params.bytes;
    bucket.lastAtMs = now;
  }

  let anomalyReason: string | undefined;
  if (params.readUnits >= 50) {
    anomalyReason = `Đọc lớn bất thường (${params.readUnits} Read Units/lần)`;
  } else if (params.writeUnits >= 40) {
    anomalyReason = `Ghi lớn bất thường (${params.writeUnits} Write Units/lần)`;
  } else {
    const recentSameGroup = state.events.filter(
      (e) => e.kind !== 'CACHE_HIT' && e.group === params.group && now - e.atMs <= 60_000
    ).length;
    if (recentSameGroup >= 4) {
      anomalyReason = `Gọi lặp nhanh (${recentSameGroup + 1} lần/phút)`;
    }
  }

  const kind: BrowserLogKind =
    params.readUnits > 0 && params.writeUnits > 0
      ? 'READ_WRITE'
      : params.writeUnits > 0
        ? 'WRITE'
        : 'READ';

  const ev: BrowserProfilerEvent = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    atMs: now,
    kind,
    group: params.group,
    op: params.op.slice(0, 48),
    target: params.target.slice(0, 120),
    readUnits: params.readUnits,
    writeUnits: params.writeUnits,
    bytes: params.bytes,
    anomalyReason,
  };
  state.events = [ev, ...state.events].slice(0, MAX_PROFILER_EVENTS);
  persistProfilerState();
}

export function getBrowserProfilerReport(): BrowserProfilerReport {
  const state = loadProfilerState();
  const now = Date.now();
  let totalCloudCalls = 0;
  let totalCacheHits = 0;
  let totalReadUnits = 0;
  let totalWriteUnits = 0;
  let totalBytes = 0;

  const anomalies: BrowserProfilerAnomaly[] = [];
  const groups: BrowserGroupSummary[] = BROWSER_OP_GROUPS.map((meta) => {
    const c = state.counters[meta.id];
    totalCloudCalls += c.cloudCalls;
    totalCacheHits += c.cacheHits;
    totalReadUnits += c.readUnits;
    totalWriteUnits += c.writeUnits;
    totalBytes += c.bytes;

    const totalReqs = c.cloudCalls + c.cacheHits;
    const cacheHitRatePct =
      meta.cacheable && totalReqs > 0 ? Math.round((c.cacheHits / totalReqs) * 100) : null;

    const recentCalls60s = state.events.filter(
      (e) => e.kind !== 'CACHE_HIT' && e.group === meta.id && now - e.atMs <= 60_000
    ).length;

    const reasons: string[] = [];
    let severity: 'normal' | 'warning' | 'anomaly' = 'normal';

    if (recentCalls60s >= 5) {
      severity = 'anomaly';
      const msg = `Gọi Cloud lặp nhanh: ${recentCalls60s} lần trong 60 giây gần nhất.`;
      reasons.push(msg);
      anomalies.push({
        group: meta.id,
        labelVi: meta.labelVi,
        severity: 'anomaly',
        reasonVi: msg,
        actionVi: 'Kiểm tra thao tác vừa thực hiện hoặc kiểm tra xem có bị lặp tải lại trang/tab không.',
      });
    }

    if (c.readUnits >= meta.maxReadWarnPerSession) {
      const isHigh = c.readUnits >= meta.maxReadWarnPerSession * 2;
      severity = isHigh ? 'anomaly' : severity === 'anomaly' ? 'anomaly' : 'warning';
      const msg = `Tiêu thụ Đọc cao trong phiên này (${c.readUnits.toLocaleString('vi-VN')} Read Units).`;
      reasons.push(msg);
      anomalies.push({
        group: meta.id,
        labelVi: meta.labelVi,
        severity: isHigh ? 'anomaly' : 'warning',
        reasonVi: msg,
        actionVi:
          meta.id === 'adminQuestions' || meta.id === 'adminStudents'
            ? 'Hạn chế bấm tải lại toàn bộ danh sách liên tục; tận dụng cache 30–120 phút.'
            : 'Kiểm tra dung lượng gói câu hỏi (hạn chế ảnh base64 nặng) hoặc kiểm tra xem cache trình duyệt có bị xóa không.',
      });
    }

    if (c.writeUnits >= meta.maxWriteWarnPerSession) {
      const isHigh = c.writeUnits >= meta.maxWriteWarnPerSession * 2;
      severity = isHigh ? 'anomaly' : severity === 'anomaly' ? 'anomaly' : 'warning';
      const msg = `Tiêu thụ Ghi cao trong phiên này (${c.writeUnits.toLocaleString('vi-VN')} Write Units).`;
      reasons.push(msg);
      anomalies.push({
        group: meta.id,
        labelVi: meta.labelVi,
        severity: isHigh ? 'anomaly' : 'warning',
        reasonVi: msg,
        actionVi:
          meta.id === 'studentProgress'
            ? 'Tiến độ đã được gom mỗi 3 phút — tránh bấm nút "Đồng bộ ngay" liên tục nhiều lần.'
            : 'Gom các chỉnh sửa câu hỏi rồi đồng bộ gói 1 lần duy nhất thay vì xuất bản rời rạc.',
      });
    }

    if (meta.cacheable && totalReqs >= 4 && cacheHitRatePct !== null && cacheHitRatePct < 40) {
      if (severity === 'normal') severity = 'warning';
      const msg = `Tỷ lệ trúng Cache thấp (${cacheHitRatePct}% trên ${totalReqs} lượt).`;
      reasons.push(msg);
      anomalies.push({
        group: meta.id,
        labelVi: meta.labelVi,
        severity: 'warning',
        reasonVi: msg,
        actionVi:
          'Kiểm tra trình duyệt có đang bật chế độ Ẩn danh (chặn IndexedDB) hoặc vừa bấm làm mới cưỡng bức hay không.',
      });
    }

    return {
      group: meta.id,
      labelVi: meta.labelVi,
      collectionHint: meta.collectionHint,
      cacheable: meta.cacheable,
      cloudCalls: c.cloudCalls,
      cacheHits: c.cacheHits,
      readUnits: c.readUnits,
      writeUnits: c.writeUnits,
      bytes: c.bytes,
      cacheHitRatePct,
      lastAtMs: c.lastAtMs,
      recentCalls60s,
      status: severity,
      anomalyReasons: reasons,
    };
  });

  const totalRequests = totalCloudCalls + totalCacheHits;
  return {
    startedAtMs: state.startedAtMs,
    totalCloudCalls,
    totalCacheHits,
    cacheHitRatePct: totalRequests > 0 ? Math.round((totalCacheHits / totalRequests) * 100) : null,
    totalReadUnits,
    totalWriteUnits,
    totalBytes,
    groups,
    anomalies,
    events: state.events,
  };
}

export function formatBrowserProfilerReportText(report: BrowserProfilerReport): string {
  const startStr = new Date(report.startedAtMs).toLocaleString('vi-VN');
  const lines: string[] = [
    `=== BÁO CÁO ĐO ĐỌC/GHI FIRESTORE TRÊN TRÌNH DUYỆT ===`,
    `Bắt đầu đo: ${startStr}`,
    `Gọi Cloud: ${report.totalCloudCalls} | Trúng Cache: ${report.totalCacheHits} (${report.cacheHitRatePct ?? 0}%)`,
    `Tổng Read Units: ${report.totalReadUnits} | Tổng Write Units: ${report.totalWriteUnits} | Dung lượng: ~${Math.round(report.totalBytes / 1024)} KiB`,
    ``,
    `--- CHI TIẾT THEO NHÓM CHỨC NĂNG ---`,
    ...report.groups
      .filter((g) => g.cloudCalls > 0 || g.cacheHits > 0)
      .map(
        (g) =>
          `• ${g.labelVi} (${g.collectionHint}): Cloud=${g.cloudCalls}, Cache=${g.cacheHits}, Read=${g.readUnits}u, Write=${g.writeUnits}u, ~${Math.round(g.bytes / 1024)} KiB [${g.status.toUpperCase()}]`
      ),
  ];
  if (report.anomalies.length > 0) {
    lines.push(``, `--- CẢNH BÁO BẤT THƯỜNG (${report.anomalies.length}) ---`);
    report.anomalies.forEach((a) => {
      lines.push(`! [${a.labelVi}] ${a.reasonVi} -> ${a.actionVi}`);
    });
  } else {
    lines.push(``, `Trạng thái: AN TOÀN (chưa phát hiện điểm tiêu thụ bất thường).`);
  }
  return lines.join('\n');
}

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
  group?: BrowserOpGroup;
  op?: string;
  target?: string;
  bytes?: number;
}): void {
  const r = Math.max(0, Math.floor(params.readUnits || 0));
  const w = Math.max(0, Math.floor(params.writeUnits || 0));
  const rt = Math.max(0, Math.floor(params.realtimeUnits || 0));
  if (r === 0 && w === 0 && rt === 0) return;

  // Record granular browser-local diagnostic telemetry (0 Firestore cost!)
  const resolvedGroup = params.group ?? inferDefaultBrowserGroup(params.category);
  const estBytes =
    typeof params.bytes === 'number' && params.bytes > 0
      ? Math.round(params.bytes)
      : r * 2048 + w * 1024;
  recordBrowserCloudEvent({
    group: resolvedGroup,
    op: params.op || (w > 0 ? 'write' : 'read'),
    target: params.target || resolvedGroup,
    readUnits: r,
    writeUnits: w,
    bytes: estBytes,
  });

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
    const jitterMs = Math.floor(Math.random() * FLUSH_JITTER_MAX_MS);
    const targetDelay = shouldFlushSoon ? 8_000 : FLUSH_INTERVAL_MS + jitterMs;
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
    recordBrowserCloudEvent({
      group: 'quotaTelemetry',
      op: 'updateDoc',
      target: `quotaStats/${chunk.dateKey}`,
      readUnits: 1,
      writeUnits: 1,
      bytes: 512,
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
      group: 'quotaTelemetry',
      op: 'getDocs',
      target: `quotaStats (limit ${safeLimit})`,
      bytes: Math.max(1, list.length) * 512,
    });

    return list.sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  } catch (err) {
    console.warn('Could not load daily quota history:', err);
    return [];
  }
}
