import type { AdminQuestionRecord, SiteConfigData } from '../types/admin';

const SITE_CONFIG_SESSION_KEY = 'eq4_site_config_session_v1';
const QUESTION_BUNDLE_CACHE_KEY = 'eq4_question_bundle_cache_v1';
const LOGIN_HEARTBEAT_CACHE_KEY = 'eq4_login_heartbeat_v1';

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

export const SITE_CONFIG_TTL_MS = 15 * 60 * 1000; // 15 minutes session cache (0 reads on quick reloads/navigation)
export const LOGIN_HEARTBEAT_INTERVAL_MS = 12 * 60 * 60 * 1000; // Write lastLoginAt at most once per 12h

export function readCachedSiteConfig(maxAgeMs = SITE_CONFIG_TTL_MS): SiteConfigData | null {
  try {
    const raw = window.sessionStorage.getItem(SITE_CONFIG_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedSiteConfig;
    if (!parsed || typeof parsed.cachedAtMs !== 'number' || !parsed.config) return null;
    if (Date.now() - parsed.cachedAtMs > maxAgeMs) return null;
    return parsed.config;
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
