import {
  DEFAULT_SITE_CONFIG,
  sanitizeUnitHeyzineLinks,
  type AdminQuestionRecord,
  type SiteConfigData,
  type StudentAccount,
} from '../types/admin';
import type { DailyQuotaSnapshot } from './quotaTrackerService';

const SITE_CONFIG_SESSION_KEY = 'eq4_site_config_session_v4';
const QUESTION_BUNDLE_CACHE_KEY = 'eq4_question_bundle_cache_v1';
const LOGIN_HEARTBEAT_CACHE_KEY = 'eq4_login_heartbeat_v1';
const ADMIN_QUESTIONS_SESSION_KEY = 'eq4_admin_questions_session_v1';
const ADMIN_STUDENTS_SESSION_KEY = 'eq4_admin_students_session_v1';
const PUBLISHED_BUNDLE_HASHES_KEY = 'eq4_published_bundle_hashes_v1';
const ADMIN_QUOTA_HISTORY_KEY = 'eq4_admin_quota_history_v1';

interface CachedSiteConfig {
  config: SiteConfigData;
  cachedAtMs: number;
}

interface CachedQuestionBundle {
  contentVersion: number;
  bundleChunkCount: number;
  questions: AdminQuestionRecord[];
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
  contentVersion: number;
  visibleHash: string;
  chunkHashes: Record<number, string>;
}

interface CachedQuotaHistory {
  rows: DailyQuotaSnapshot[];
  cachedAtMs: number;
}

// In-memory fallbacks when sessionStorage hits 5MB cap (e.g., many embedded question illustrations)
let memoryAdminQuestionsCache: CachedAdminQuestions | null = null;
let memoryQuotaHistoryCache: CachedQuotaHistory | null = null;

export const SITE_CONFIG_TTL_MS = 15 * 60 * 1000; // 15 minutes session cache (0 reads on quick reloads/navigation)
export const LOGIN_HEARTBEAT_INTERVAL_MS = 12 * 60 * 60 * 1000; // Write lastLoginAt at most once per 12h
export const ADMIN_QUESTIONS_TTL_MS = 30 * 60 * 1000; // 30 minutes Admin session cache
export const ADMIN_STUDENTS_TTL_MS = 10 * 60 * 1000; // 10 minutes Admin students cache
export const ADMIN_QUOTA_HISTORY_TTL_MS = 3 * 60 * 1000; // 3 minutes quota monitor tab cache

export function readCachedSiteConfig(maxAgeMs = SITE_CONFIG_TTL_MS): SiteConfigData | null {
  try {
    const raw = window.sessionStorage.getItem(SITE_CONFIG_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSiteConfig;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !parsed.config) return null;
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    const cfg = parsed.config;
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
    };
  } catch {
    return null;
  }
}

export function writeCachedSiteConfig(config: SiteConfigData): void {
  try {
    const payload: CachedSiteConfig = {
      config,
      cachedAtMs: Date.now(),
    };
    window.sessionStorage.setItem(SITE_CONFIG_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function clearCachedSiteConfig(): void {
  try {
    window.sessionStorage.removeItem(SITE_CONFIG_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function readCachedQuestionBundle(
  expectedVersion: number,
  expectedChunkCount: number
): AdminQuestionRecord[] | null {
  try {
    const raw = window.localStorage.getItem(QUESTION_BUNDLE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedQuestionBundle;
    if (!parsed || !Array.isArray(parsed.questions)) return null;
    if (
      parsed.contentVersion === expectedVersion &&
      parsed.bundleChunkCount === expectedChunkCount
    ) {
      return parsed.questions;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeCachedQuestionBundle(
  contentVersion: number,
  bundleChunkCount: number,
  questions: AdminQuestionRecord[]
): void {
  try {
    const payload: CachedQuestionBundle = {
      contentVersion,
      bundleChunkCount,
      questions,
      cachedAtMs: Date.now(),
    };
    window.localStorage.setItem(QUESTION_BUNDLE_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearCachedQuestionBundle(): void {
  try {
    window.localStorage.removeItem(QUESTION_BUNDLE_CACHE_KEY);
  } catch {
    // Ignore
  }
}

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

export function writeCachedAdminQuestions(questions: AdminQuestionRecord[]): void {
  const payload: CachedAdminQuestions = {
    questions,
    cachedAtMs: Date.now(),
  };
  memoryAdminQuestionsCache = payload;
  try {
    window.sessionStorage.setItem(ADMIN_QUESTIONS_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // If embedded images exceed sessionStorage 5MB limit, memory cache still serves the session
    try {
      window.sessionStorage.removeItem(ADMIN_QUESTIONS_SESSION_KEY);
    } catch {
      // Ignore
    }
  }
}

export function clearCachedAdminQuestions(): void {
  memoryAdminQuestionsCache = null;
  try {
    window.sessionStorage.removeItem(ADMIN_QUESTIONS_SESSION_KEY);
  } catch {
    // Ignore
  }
}

export function readCachedAdminStudents(
  maxAgeMs = ADMIN_STUDENTS_TTL_MS
): StudentAccount[] | null {
  try {
    const raw = window.sessionStorage.getItem(ADMIN_STUDENTS_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedAdminStudents;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !Array.isArray(parsed.students)) {
      return null;
    }
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    return parsed.students;
  } catch {
    return null;
  }
}

export function writeCachedAdminStudents(students: StudentAccount[]): void {
  try {
    const payload: CachedAdminStudents = {
      students,
      cachedAtMs: Date.now(),
    };
    window.sessionStorage.setItem(ADMIN_STUDENTS_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function clearCachedAdminStudents(): void {
  try {
    window.sessionStorage.removeItem(ADMIN_STUDENTS_SESSION_KEY);
  } catch {
    // Ignore
  }
}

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
