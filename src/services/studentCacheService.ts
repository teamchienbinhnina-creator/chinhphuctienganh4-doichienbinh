import {
  DEFAULT_SITE_CONFIG,
  sanitizeUnitHeyzineLinks,
  type AdminQuestionRecord,
  type SiteConfigData,
  type StudentAccount,
} from '../types/admin';
import type {
  DailyQuotaSnapshot,
  StudentSessionQuotaRecord,
} from './quotaTrackerService';

const SITE_CONFIG_STORAGE_KEY = 'eq4_site_config_cache_v5';
const QUESTION_BUNDLE_CACHE_KEY = 'eq4_question_bundle_cache_v1';
const LOGIN_HEARTBEAT_CACHE_KEY = 'eq4_login_heartbeat_v1';
const ADMIN_QUESTIONS_SESSION_KEY = 'eq4_admin_questions_session_v1';
const ADMIN_STUDENTS_STORAGE_KEY = 'eq4_admin_students_cache_v2';
const PUBLISHED_BUNDLE_HASHES_KEY = 'eq4_published_bundle_hashes_v1';
const ADMIN_QUOTA_HISTORY_KEY = 'eq4_admin_quota_history_v1';
const ADMIN_QUOTA_SESSIONS_KEY_PREFIX = 'eq4_admin_quota_sessions_v1_';
const ADMIN_ROLE_CACHE_KEY = 'eq4_admin_role_cache_v1';
const STUDENT_RECORD_CACHE_KEY = 'eq4_student_record_cache_v1';
const STUDENT_PROGRESS_FRESH_KEY = 'eq4_student_progress_fresh_v1';

// Persistent IndexedDB store for large payloads (question bundles & full admin questions)
// Solves the 5MB localStorage/sessionStorage QuotaExceededError that caused 0% cache hits
// and massive repeated Firestore Enterprise 4-KiB Read Unit spikes!
const IDB_CACHE_DB_NAME = 'eq_cloud_cache_v1';
const IDB_CACHE_STORE_NAME = 'blobs';
const IDB_KEY_QUESTION_BUNDLE = 'question_bundle_v1';
const IDB_KEY_ADMIN_QUESTIONS = 'admin_questions_v1';
const IDB_KEY_SITE_CONFIG = 'site_config_v1';
const IDB_KEY_STUDENT_RECORD = 'student_record_v1';
const IDB_KEY_PROGRESS_FRESH = 'student_progress_fresh_v1';
const IDB_KEY_CLOUD_SYNC_META_PREFIX = 'cloud_sync_meta_v1:';

interface CachedSiteConfig {
  config: SiteConfigData;
  cachedAtMs: number;
}

export interface CachedQuestionBundle {
  contentVersion: number;
  bundleChunkCount: number;
  questions: AdminQuestionRecord[];
  chunkItems?: Record<number, AdminQuestionRecord[]>;
  chunkHashes?: string[];
  cachedAtMs: number;
}

interface CachedHeartbeat {
  email: string;
  deviceId: string;
  writtenAtMs: number;
}

interface CachedAdminQuestions {
  questions: AdminQuestionRecord[];
  cachedAtMs: number;
}

interface CachedAdminStudents {
  students: StudentAccount[];
  cachedAtMs: number;
}

export interface PublishedBundleHashState {
  schemaVersion?: string;
  contentVersion: number;
  visibleHash: string;
  chunkHashes: Record<number, string>;
}

interface CachedQuotaHistory {
  rows: DailyQuotaSnapshot[];
  cachedAtMs: number;
}

// In-memory fast caches (instant 0ms reads during active session)
let memorySiteConfigCache: CachedSiteConfig | null = null;
let memoryQuestionBundleCache: CachedQuestionBundle | null = null;
let memoryAdminQuestionsCache: CachedAdminQuestions | null = null;
let memoryAdminStudentsCache: CachedAdminStudents | null = null;
let memoryQuotaHistoryCache: CachedQuotaHistory | null = null;

export const SITE_CONFIG_TTL_MS = 120 * 60 * 1000; // 2 hours persistent cache across tabs/PWA reopens
export const LOGIN_HEARTBEAT_INTERVAL_MS = 12 * 60 * 60 * 1000; // Write lastLoginAt at most once per 12h
export const ADMIN_QUESTIONS_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours IndexedDB cache (Admin edits keep it live; 0 reads on reload/new tab)
export const ADMIN_STUDENTS_TTL_MS = 60 * 60 * 1000; // 60 minutes persistent cache (in-place updates keep it live)
export const ADMIN_QUOTA_HISTORY_TTL_MS = 10 * 60 * 1000; // 10 minutes quota monitor tab cache (explicit Refresh bypasses)
export const ADMIN_ROLE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours per-UID role cache (0 reads on reload)
export const STUDENT_RECORD_TTL_MS = 15 * 60 * 1000; // 15 minutes same-device reload cache (aligned with 18m/25m single-session guard)
export const STUDENT_PROGRESS_FRESH_TTL_MS = 45 * 60 * 1000; // 45 minutes same-device reload cache (2nd device always fetches fresh)

// ==================== INDEXEDDB BLOB HELPERS ====================

let idbOpenPromise: Promise<IDBDatabase | null> | null = null;

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (idbOpenPromise) return idbOpenPromise;

  idbOpenPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_CACHE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_CACHE_STORE_NAME)) {
          db.createObjectStore(IDB_CACHE_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        idbOpenPromise = null;
        resolve(null);
      };
      req.onblocked = () => resolve(null);
    } catch {
      idbOpenPromise = null;
      resolve(null);
    }
  });
  return idbOpenPromise;
}

async function idbGet<T>(key: string): Promise<T | null> {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise<T | null>((resolve) => {
    try {
      const tx = db.transaction(IDB_CACHE_STORE_NAME, 'readonly');
      const req = tx.objectStore(IDB_CACHE_STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openCacheDb();
  if (!db) return false;
  return new Promise<boolean>((resolve) => {
    try {
      const tx = db.transaction(IDB_CACHE_STORE_NAME, 'readwrite');
      tx.objectStore(IDB_CACHE_STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
      tx.onabort = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openCacheDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_CACHE_STORE_NAME, 'readwrite');
      tx.objectStore(IDB_CACHE_STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

// ==================== SITE CONFIG (LOCALSTORAGE + MEMORY, 30 MIN TTL) ====================

function normalizeCachedSiteConfig(cfg: SiteConfigData): SiteConfigData {
  return {
    ...DEFAULT_SITE_CONFIG,
    ...cfg,
    hiddenFeatures: Array.isArray(cfg.hiddenFeatures)
      ? cfg.hiddenFeatures
      : [...DEFAULT_SITE_CONFIG.hiddenFeatures],
    hiddenUnitIds: Array.isArray(cfg.hiddenUnitIds)
      ? cfg.hiddenUnitIds
      : [...DEFAULT_SITE_CONFIG.hiddenUnitIds],
    hiddenQuestionIds: Array.isArray(cfg.hiddenQuestionIds)
      ? cfg.hiddenQuestionIds
      : [...DEFAULT_SITE_CONFIG.hiddenQuestionIds],
    deletedQuestionIds: Array.isArray(cfg.deletedQuestionIds)
      ? cfg.deletedQuestionIds
      : [...DEFAULT_SITE_CONFIG.deletedQuestionIds],
    hiddenMiniGameIds: Array.isArray(cfg.hiddenMiniGameIds)
      ? cfg.hiddenMiniGameIds
      : [...DEFAULT_SITE_CONFIG.hiddenMiniGameIds],
    hiddenBossIds: Array.isArray(cfg.hiddenBossIds)
      ? cfg.hiddenBossIds
      : [...DEFAULT_SITE_CONFIG.hiddenBossIds],
    hiddenVocabUnitIds: Array.isArray(cfg.hiddenVocabUnitIds)
      ? cfg.hiddenVocabUnitIds
      : [...DEFAULT_SITE_CONFIG.hiddenVocabUnitIds],
    guestAccessEnabled: Boolean(cfg.guestAccessEnabled),
    guestAllowedFeatures: Array.isArray(cfg.guestAllowedFeatures)
      ? cfg.guestAllowedFeatures
      : [...DEFAULT_SITE_CONFIG.guestAllowedFeatures],
    guestAllowedUnitIds: Array.isArray(cfg.guestAllowedUnitIds)
      ? cfg.guestAllowedUnitIds
      : [...DEFAULT_SITE_CONFIG.guestAllowedUnitIds],
    guestAllowedMiniGameIds: Array.isArray(cfg.guestAllowedMiniGameIds)
      ? cfg.guestAllowedMiniGameIds
      : [...DEFAULT_SITE_CONFIG.guestAllowedMiniGameIds],
    guestAllowedVocabUnitIds: Array.isArray(cfg.guestAllowedVocabUnitIds)
      ? cfg.guestAllowedVocabUnitIds
      : [...DEFAULT_SITE_CONFIG.guestAllowedVocabUnitIds],
    unitHeyzineLinks: sanitizeUnitHeyzineLinks(cfg.unitHeyzineLinks),
    bundleChunkHashes: Array.isArray(cfg.bundleChunkHashes)
      ? cfg.bundleChunkHashes.filter((h): h is string => typeof h === 'string' && h.length > 0).slice(0, 20)
      : undefined,
  };
}

export function readCachedSiteConfig(maxAgeMs = SITE_CONFIG_TTL_MS): SiteConfigData | null {
  if (memorySiteConfigCache && Date.now() - memorySiteConfigCache.cachedAtMs <= maxAgeMs) {
    return normalizeCachedSiteConfig(memorySiteConfigCache.config);
  }
  try {
    const raw =
      window.localStorage.getItem(SITE_CONFIG_STORAGE_KEY) ||
      window.sessionStorage.getItem(SITE_CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSiteConfig;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !parsed.config) return null;
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memorySiteConfigCache = parsed;
    return normalizeCachedSiteConfig(parsed.config);
  } catch {
    return null;
  }
}

export function writeCachedSiteConfig(config: SiteConfigData): void {
  const payload: CachedSiteConfig = {
    config,
    cachedAtMs: Date.now(),
  };
  memorySiteConfigCache = payload;
  void idbSet(IDB_KEY_SITE_CONFIG, payload);
  try {
    window.localStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    try {
      window.sessionStorage.setItem(SITE_CONFIG_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
}

export async function readCachedSiteConfigAsync(
  maxAgeMs = SITE_CONFIG_TTL_MS
): Promise<SiteConfigData | null> {
  const syncHit = readCachedSiteConfig(maxAgeMs);
  if (syncHit !== null) return syncHit;

  const idbHit = await idbGet<CachedSiteConfig>(IDB_KEY_SITE_CONFIG);
  if (idbHit && typeof idbHit.cachedAtMs === 'number' && idbHit.config) {
    if (Date.now() - idbHit.cachedAtMs <= maxAgeMs) {
      memorySiteConfigCache = idbHit;
      return normalizeCachedSiteConfig(idbHit.config);
    }
  }
  return null;
}

export function clearCachedSiteConfig(): void {
  memorySiteConfigCache = null;
  void idbDelete(IDB_KEY_SITE_CONFIG);
  try {
    window.localStorage.removeItem(SITE_CONFIG_STORAGE_KEY);
    window.sessionStorage.removeItem(SITE_CONFIG_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

// ==================== QUESTION BUNDLE (INDEXEDDB + MEMORY + LOCALSTORAGE FALLBACK) ====================

export function readCachedQuestionBundle(
  expectedVersion: number,
  expectedChunkCount: number
): AdminQuestionRecord[] | null {
  if (
    memoryQuestionBundleCache &&
    memoryQuestionBundleCache.contentVersion === expectedVersion &&
    memoryQuestionBundleCache.bundleChunkCount === expectedChunkCount
  ) {
    return memoryQuestionBundleCache.questions;
  }
  try {
    const raw = window.localStorage.getItem(QUESTION_BUNDLE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedQuestionBundle;
    if (!parsed || !Array.isArray(parsed.questions)) return null;
    if (
      parsed.contentVersion === expectedVersion &&
      parsed.bundleChunkCount === expectedChunkCount
    ) {
      memoryQuestionBundleCache = parsed;
      return parsed.questions;
    }
    return null;
  } catch {
    return null;
  }
}

export async function readCachedQuestionBundleMetaAsync(): Promise<CachedQuestionBundle | null> {
  if (memoryQuestionBundleCache && Array.isArray(memoryQuestionBundleCache.questions)) {
    return memoryQuestionBundleCache;
  }
  const idbHit = await idbGet<CachedQuestionBundle>(IDB_KEY_QUESTION_BUNDLE);
  if (idbHit && Array.isArray(idbHit.questions)) {
    memoryQuestionBundleCache = idbHit;
    return idbHit;
  }
  try {
    const raw = window.localStorage.getItem(QUESTION_BUNDLE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedQuestionBundle;
    if (parsed && Array.isArray(parsed.questions)) {
      memoryQuestionBundleCache = parsed;
      return parsed;
    }
  } catch {
    // Ignore
  }
  return null;
}

export async function readCachedQuestionBundleAsync(
  expectedVersion: number,
  expectedChunkCount: number
): Promise<AdminQuestionRecord[] | null> {
  const syncHit = readCachedQuestionBundle(expectedVersion, expectedChunkCount);
  if (syncHit !== null) return syncHit;

  const idbHit = await idbGet<CachedQuestionBundle>(IDB_KEY_QUESTION_BUNDLE);
  if (
    idbHit &&
    Array.isArray(idbHit.questions) &&
    idbHit.contentVersion === expectedVersion &&
    idbHit.bundleChunkCount === expectedChunkCount
  ) {
    memoryQuestionBundleCache = idbHit;
    return idbHit.questions;
  }
  return null;
}

export function writeCachedQuestionBundle(
  contentVersion: number,
  bundleChunkCount: number,
  questions: AdminQuestionRecord[],
  chunkMeta?: {
    chunkItems?: Record<number, AdminQuestionRecord[]>;
    chunkHashes?: string[];
  }
): void {
  const payload: CachedQuestionBundle = {
    contentVersion,
    bundleChunkCount,
    questions,
    chunkItems: chunkMeta?.chunkItems,
    chunkHashes: chunkMeta?.chunkHashes,
    cachedAtMs: Date.now(),
  };
  memoryQuestionBundleCache = payload;

  // Always persist in IndexedDB (handles 100+ MB with zero 5MB localStorage eviction!)
  void idbSet(IDB_KEY_QUESTION_BUNDLE, payload);

  // Also mirror small payloads (<1.5MB) in localStorage for instant sync hit; remove stale big ones
  try {
    const compactMirror: CachedQuestionBundle = {
      contentVersion,
      bundleChunkCount,
      questions,
      chunkHashes: chunkMeta?.chunkHashes,
      cachedAtMs: payload.cachedAtMs,
    };
    const json = JSON.stringify(compactMirror);
    if (json.length <= 1_500_000) {
      window.localStorage.setItem(QUESTION_BUNDLE_CACHE_KEY, json);
    } else {
      window.localStorage.removeItem(QUESTION_BUNDLE_CACHE_KEY);
    }
  } catch {
    try {
      window.localStorage.removeItem(QUESTION_BUNDLE_CACHE_KEY);
    } catch {
      // Ignore
    }
  }
}

export function clearCachedQuestionBundle(): void {
  memoryQuestionBundleCache = null;
  void idbDelete(IDB_KEY_QUESTION_BUNDLE);
  try {
    window.localStorage.removeItem(QUESTION_BUNDLE_CACHE_KEY);
  } catch {
    // Ignore
  }
}

// ==================== ADMIN QUESTIONS (INDEXEDDB + MEMORY, 2-HOUR TTL) ====================

export function readCachedAdminQuestions(
  maxAgeMs = ADMIN_QUESTIONS_TTL_MS
): AdminQuestionRecord[] | null {
  if (
    memoryAdminQuestionsCache &&
    Date.now() - memoryAdminQuestionsCache.cachedAtMs <= maxAgeMs
  ) {
    return memoryAdminQuestionsCache.questions;
  }
  try {
    const raw = window.sessionStorage.getItem(ADMIN_QUESTIONS_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedAdminQuestions;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !Array.isArray(parsed.questions)) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memoryAdminQuestionsCache = parsed;
    return parsed.questions;
  } catch {
    return null;
  }
}

export async function readCachedAdminQuestionsAsync(
  maxAgeMs = ADMIN_QUESTIONS_TTL_MS
): Promise<AdminQuestionRecord[] | null> {
  const syncHit = readCachedAdminQuestions(maxAgeMs);
  if (syncHit !== null) return syncHit;

  const idbHit = await idbGet<CachedAdminQuestions>(IDB_KEY_ADMIN_QUESTIONS);
  if (
    idbHit &&
    typeof idbHit.cachedAtMs === 'number' &&
    Array.isArray(idbHit.questions) &&
    Date.now() - idbHit.cachedAtMs <= maxAgeMs
  ) {
    memoryAdminQuestionsCache = idbHit;
    return idbHit.questions;
  }
  return null;
}

export function writeCachedAdminQuestions(questions: AdminQuestionRecord[]): void {
  const payload: CachedAdminQuestions = {
    questions,
    cachedAtMs: Date.now(),
  };
  memoryAdminQuestionsCache = payload;

  // Persist in IndexedDB so Admin iframe reloads & new tabs hit 0 Firestore reads!
  void idbSet(IDB_KEY_ADMIN_QUESTIONS, payload);

  try {
    const json = JSON.stringify(payload);
    if (json.length <= 1_500_000) {
      window.sessionStorage.setItem(ADMIN_QUESTIONS_SESSION_KEY, json);
    } else {
      window.sessionStorage.removeItem(ADMIN_QUESTIONS_SESSION_KEY);
    }
  } catch {
    try {
      window.sessionStorage.removeItem(ADMIN_QUESTIONS_SESSION_KEY);
    } catch {
      // Ignore
    }
  }
}

export function clearCachedAdminQuestions(): void {
  memoryAdminQuestionsCache = null;
  void idbDelete(IDB_KEY_ADMIN_QUESTIONS);
  try {
    window.sessionStorage.removeItem(ADMIN_QUESTIONS_SESSION_KEY);
  } catch {
    // Ignore
  }
}

// ==================== ADMIN STUDENTS (LOCALSTORAGE + MEMORY, 30 MIN TTL) ====================

export function readCachedAdminStudents(
  maxAgeMs = ADMIN_STUDENTS_TTL_MS
): StudentAccount[] | null {
  if (memoryAdminStudentsCache && Date.now() - memoryAdminStudentsCache.cachedAtMs <= maxAgeMs) {
    return memoryAdminStudentsCache.students;
  }
  try {
    const raw =
      window.localStorage.getItem(ADMIN_STUDENTS_STORAGE_KEY) ||
      window.sessionStorage.getItem(ADMIN_STUDENTS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedAdminStudents;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !Array.isArray(parsed.students)) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memoryAdminStudentsCache = parsed;
    return parsed.students;
  } catch {
    return null;
  }
}

export function writeCachedAdminStudents(students: StudentAccount[]): void {
  const payload: CachedAdminStudents = {
    students,
    cachedAtMs: Date.now(),
  };
  memoryAdminStudentsCache = payload;
  try {
    window.localStorage.setItem(ADMIN_STUDENTS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    try {
      window.sessionStorage.setItem(ADMIN_STUDENTS_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
}

export function clearCachedAdminStudents(): void {
  memoryAdminStudentsCache = null;
  try {
    window.localStorage.removeItem(ADMIN_STUDENTS_STORAGE_KEY);
    window.sessionStorage.removeItem(ADMIN_STUDENTS_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

// ==================== PUBLISHED BUNDLE HASHES ====================

export function readPublishedBundleHashes(): PublishedBundleHashState | null {
  try {
    const raw = window.localStorage.getItem(PUBLISHED_BUNDLE_HASHES_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublishedBundleHashState;
    if (!parsed || typeof parsed.visibleHash !== 'string' || !parsed.chunkHashes) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writePublishedBundleHashes(state: PublishedBundleHashState): void {
  try {
    window.localStorage.setItem(PUBLISHED_BUNDLE_HASHES_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

export function clearPublishedBundleHashes(): void {
  try {
    window.localStorage.removeItem(PUBLISHED_BUNDLE_HASHES_KEY);
  } catch {
    // Ignore
  }
}

// ==================== ADMIN QUOTA HISTORY ====================

export function readCachedQuotaHistory(
  maxAgeMs = ADMIN_QUOTA_HISTORY_TTL_MS
): DailyQuotaSnapshot[] | null {
  if (memoryQuotaHistoryCache && Date.now() - memoryQuotaHistoryCache.cachedAtMs <= maxAgeMs) {
    return memoryQuotaHistoryCache.rows;
  }
  try {
    const raw = window.sessionStorage.getItem(ADMIN_QUOTA_HISTORY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedQuotaHistory;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !Array.isArray(parsed.rows)) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memoryQuotaHistoryCache = parsed;
    return parsed.rows;
  } catch {
    return null;
  }
}

export function writeCachedQuotaHistory(rows: DailyQuotaSnapshot[]): void {
  const payload: CachedQuotaHistory = { rows, cachedAtMs: Date.now() };
  memoryQuotaHistoryCache = payload;
  try {
    window.sessionStorage.setItem(ADMIN_QUOTA_HISTORY_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

interface CachedQuotaSessions {
  rows: StudentSessionQuotaRecord[];
  cachedAtMs: number;
}

const memoryQuotaSessionsCache = new Map<string, CachedQuotaSessions>();

export function readCachedQuotaSessions(
  dateKey: string,
  maxAgeMs = ADMIN_QUOTA_HISTORY_TTL_MS
): StudentSessionQuotaRecord[] | null {
  if (!dateKey) return null;
  const mem = memoryQuotaSessionsCache.get(dateKey);
  if (mem && Date.now() - mem.cachedAtMs <= maxAgeMs) {
    return mem.rows;
  }
  try {
    const raw = window.sessionStorage.getItem(`${ADMIN_QUOTA_SESSIONS_KEY_PREFIX}${dateKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedQuotaSessions;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !Array.isArray(parsed.rows)) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memoryQuotaSessionsCache.set(dateKey, parsed);
    return parsed.rows;
  } catch {
    return null;
  }
}

export function writeCachedQuotaSessions(
  dateKey: string,
  rows: StudentSessionQuotaRecord[]
): void {
  if (!dateKey) return;
  const payload: CachedQuotaSessions = { rows, cachedAtMs: Date.now() };
  memoryQuotaSessionsCache.set(dateKey, payload);
  try {
    window.sessionStorage.setItem(
      `${ADMIN_QUOTA_SESSIONS_KEY_PREFIX}${dateKey}`,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore
  }
}

// ==================== LOGIN HEARTBEAT ====================

export function shouldSkipLoginHeartbeat(
  email: string,
  deviceId: string,
  lastLoginAtMs?: number
): boolean {
  const now = Date.now();
  if (typeof lastLoginAtMs === 'number' && now - lastLoginAtMs < LOGIN_HEARTBEAT_INTERVAL_MS) {
    return true;
  }
  try {
    const raw = window.localStorage.getItem(LOGIN_HEARTBEAT_CACHE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as CachedHeartbeat;
    if (
      parsed.email === email.toLowerCase() &&
      parsed.deviceId === deviceId &&
      now - parsed.writtenAtMs < LOGIN_HEARTBEAT_INTERVAL_MS
    ) {
      return true;
    }
  } catch {
    // Ignore
  }
  return false;
}

export function markLoginHeartbeatWritten(email: string, deviceId: string): void {
  try {
    const payload: CachedHeartbeat = {
      email: email.toLowerCase(),
      deviceId,
      writtenAtMs: Date.now(),
    };
    window.localStorage.setItem(LOGIN_HEARTBEAT_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

// ==================== ADMIN ROLE CHECK (6H PER-UID CACHE) ====================

interface CachedAdminRole {
  uid: string;
  isAdmin: boolean;
  cachedAtMs: number;
}

export function readCachedAdminRole(
  uid: string,
  maxAgeMs = ADMIN_ROLE_TTL_MS
): boolean | null {
  if (!uid) return null;
  try {
    const raw = window.localStorage.getItem(ADMIN_ROLE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedAdminRole;
    if (!parsed || parsed.uid !== uid || typeof parsed.cachedAtMs !== 'number') return null;
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    return Boolean(parsed.isAdmin);
  } catch {
    return null;
  }
}

export function writeCachedAdminRole(uid: string, isAdmin: boolean): void {
  if (!uid) return;
  try {
    const payload: CachedAdminRole = { uid, isAdmin, cachedAtMs: Date.now() };
    window.localStorage.setItem(ADMIN_ROLE_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

export function clearCachedAdminRole(): void {
  try {
    window.localStorage.removeItem(ADMIN_ROLE_CACHE_KEY);
  } catch {
    // Ignore
  }
}

// ==================== STUDENT RECORD (15-MIN SAME-DEVICE RELOAD CACHE, LOCALSTORAGE + INDEXEDDB) ====================

interface CachedStudentRecord {
  email: string;
  deviceId: string;
  student: StudentAccount;
  cachedAtMs: number;
}

let memoryStudentRecordCache: CachedStudentRecord | null = null;

export function readCachedStudentRecord(
  email: string,
  deviceId: string,
  maxAgeMs = STUDENT_RECORD_TTL_MS
): StudentAccount | null {
  const norm = email.trim().toLowerCase();
  if (!norm || !deviceId) return null;
  if (
    memoryStudentRecordCache &&
    memoryStudentRecordCache.email === norm &&
    memoryStudentRecordCache.deviceId === deviceId &&
    Date.now() - memoryStudentRecordCache.cachedAtMs <= maxAgeMs
  ) {
    return memoryStudentRecordCache.student;
  }
  try {
    const raw = window.localStorage.getItem(STUDENT_RECORD_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedStudentRecord;
    if (
      !parsed ||
      parsed.email !== norm ||
      parsed.deviceId !== deviceId ||
      !parsed.student ||
      typeof parsed.cachedAtMs !== 'number'
    ) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    memoryStudentRecordCache = parsed;
    return parsed.student;
  } catch {
    return null;
  }
}

export async function readCachedStudentRecordAsync(
  email: string,
  deviceId: string,
  maxAgeMs = STUDENT_RECORD_TTL_MS
): Promise<StudentAccount | null> {
  const syncHit = readCachedStudentRecord(email, deviceId, maxAgeMs);
  if (syncHit !== null) return syncHit;

  const norm = email.trim().toLowerCase();
  if (!norm || !deviceId) return null;
  const idbHit = await idbGet<CachedStudentRecord>(IDB_KEY_STUDENT_RECORD);
  if (
    idbHit &&
    idbHit.email === norm &&
    idbHit.deviceId === deviceId &&
    idbHit.student &&
    typeof idbHit.cachedAtMs === 'number' &&
    Date.now() - idbHit.cachedAtMs <= maxAgeMs
  ) {
    memoryStudentRecordCache = idbHit;
    return idbHit.student;
  }
  return null;
}

export function writeCachedStudentRecord(
  email: string,
  deviceId: string,
  student: StudentAccount
): void {
  const norm = email.trim().toLowerCase();
  if (!norm || !deviceId) return;
  const payload: CachedStudentRecord = {
    email: norm,
    deviceId,
    student,
    cachedAtMs: Date.now(),
  };
  memoryStudentRecordCache = payload;
  void idbSet(IDB_KEY_STUDENT_RECORD, payload);
  try {
    window.localStorage.setItem(STUDENT_RECORD_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

export function clearCachedStudentRecord(): void {
  memoryStudentRecordCache = null;
  void idbDelete(IDB_KEY_STUDENT_RECORD);
  try {
    window.localStorage.removeItem(STUDENT_RECORD_CACHE_KEY);
  } catch {
    // Ignore
  }
}

// ==================== STUDENT PROGRESS CLOUD FRESHNESS (45-MIN SAME-DEVICE CACHE, LOCALSTORAGE + INDEXEDDB) ====================

interface CachedProgressFreshness {
  email: string;
  syncedAtMs: number;
  hasCloudDoc: boolean;
}

let memoryProgressFreshCache: CachedProgressFreshness | null = null;

export function readStudentProgressFreshness(
  email: string,
  maxAgeMs = STUDENT_PROGRESS_FRESH_TTL_MS
): CachedProgressFreshness | null {
  const norm = email.trim().toLowerCase();
  if (!norm) return null;
  if (
    memoryProgressFreshCache &&
    memoryProgressFreshCache.email === norm &&
    Date.now() - memoryProgressFreshCache.syncedAtMs <= maxAgeMs
  ) {
    return memoryProgressFreshCache;
  }
  try {
    const raw = window.localStorage.getItem(STUDENT_PROGRESS_FRESH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedProgressFreshness;
    if (!parsed || parsed.email !== norm || typeof parsed.syncedAtMs !== 'number') return null;
    if (Date.now() - parsed.syncedAtMs > maxAgeMs) return null;
    memoryProgressFreshCache = parsed;
    return parsed;
  } catch {
    return null;
  }
}

export async function readStudentProgressFreshnessAsync(
  email: string,
  maxAgeMs = STUDENT_PROGRESS_FRESH_TTL_MS
): Promise<CachedProgressFreshness | null> {
  const syncHit = readStudentProgressFreshness(email, maxAgeMs);
  if (syncHit !== null) return syncHit;

  const norm = email.trim().toLowerCase();
  if (!norm) return null;
  const idbHit = await idbGet<CachedProgressFreshness>(IDB_KEY_PROGRESS_FRESH);
  if (
    idbHit &&
    idbHit.email === norm &&
    typeof idbHit.syncedAtMs === 'number' &&
    Date.now() - idbHit.syncedAtMs <= maxAgeMs
  ) {
    memoryProgressFreshCache = idbHit;
    return idbHit;
  }
  return null;
}

export function markStudentProgressCloudFresh(email: string, hasCloudDoc: boolean): void {
  const norm = email.trim().toLowerCase();
  if (!norm) return;
  const payload: CachedProgressFreshness = {
    email: norm,
    syncedAtMs: Date.now(),
    hasCloudDoc,
  };
  memoryProgressFreshCache = payload;
  void idbSet(IDB_KEY_PROGRESS_FRESH, payload);
  try {
    window.localStorage.setItem(STUDENT_PROGRESS_FRESH_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
}

export function clearStudentProgressFreshness(): void {
  memoryProgressFreshCache = null;
  void idbDelete(IDB_KEY_PROGRESS_FRESH);
  try {
    window.localStorage.removeItem(STUDENT_PROGRESS_FRESH_KEY);
  } catch {
    // Ignore
  }
}

// ==================== PERSISTENT CLOUD SYNC FINGERPRINT (INDEXEDDB WRITE-DEDUP & ZERO PRE-WRITE READ) ====================

export interface StudentCloudSyncMeta {
  studentKey: string;
  payloadHash: string;
  knownExists: boolean;
  lastBytes: number;
  syncedAtMs: number;
}

const memoryCloudSyncMeta = new Map<string, StudentCloudSyncMeta>();

export async function readStudentCloudSyncMetaAsync(
  studentKey: string
): Promise<StudentCloudSyncMeta | null> {
  if (!studentKey) return null;
  const mem = memoryCloudSyncMeta.get(studentKey);
  if (mem) return mem;

  const idbHit = await idbGet<StudentCloudSyncMeta>(
    `${IDB_KEY_CLOUD_SYNC_META_PREFIX}${studentKey}`
  );
  if (idbHit && idbHit.studentKey === studentKey && typeof idbHit.payloadHash === 'string') {
    memoryCloudSyncMeta.set(studentKey, idbHit);
    return idbHit;
  }
  return null;
}

export function writeStudentCloudSyncMeta(meta: StudentCloudSyncMeta): void {
  if (!meta.studentKey) return;
  memoryCloudSyncMeta.set(meta.studentKey, meta);
  void idbSet(`${IDB_KEY_CLOUD_SYNC_META_PREFIX}${meta.studentKey}`, meta);
}

export function clearStudentCloudSyncMeta(studentKey: string): void {
  if (!studentKey) return;
  memoryCloudSyncMeta.delete(studentKey);
  void idbDelete(`${IDB_KEY_CLOUD_SYNC_META_PREFIX}${studentKey}`);
}
