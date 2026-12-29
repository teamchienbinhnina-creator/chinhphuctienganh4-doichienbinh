import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  CACHE_SIZE_UNLIMITED,
  doc,
  getDoc,
  getDocFromCache,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  persistentLocalCache,
  persistentMultipleTabManager,
  persistentSingleTabManager,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const BOOTSTRAP_ADMIN_EMAIL = 'teamchienbinh.nina@gmail.com';

const app = initializeApp(firebaseConfig);

export type FirestoreSdkCacheMode =
  | 'persistent-multi-tab'
  | 'persistent-single-tab'
  | 'memory-fallback'
  | 'default';
let activeFirestoreSdkCacheMode: FirestoreSdkCacheMode = 'default';

export function getFirestoreSdkCacheMode(): FirestoreSdkCacheMode {
  return activeFirestoreSdkCacheMode;
}

export function isFirestoreIndexedDbEnabled(): boolean {
  return (
    activeFirestoreSdkCacheMode === 'persistent-multi-tab' ||
    activeFirestoreSdkCacheMode === 'persistent-single-tab'
  );
}

// Pass firestoreDatabaseId explicitly per Firebase Enterprise provisioning config,
// enable 3-tier IndexedDB local caching (multi-tab -> single-tab -> memory) so Safari/iOS WebView/iframe
// devices still keep persistent IndexedDB caching even when WebLocks/BroadcastChannel are unavailable,
// and enable auto-detect long-polling so students on restricted Wi-Fi/4G never hit "client is offline".
function createFirestoreInstance(): Firestore {
  try {
    const instance = initializeFirestore(
      app,
      {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
          cacheSizeBytes: CACHE_SIZE_UNLIMITED,
        }),
      },
      firebaseConfig.firestoreDatabaseId
    );
    activeFirestoreSdkCacheMode = 'persistent-multi-tab';
    return instance;
  } catch {
    try {
      const singleTabInstance = initializeFirestore(
        app,
        {
          experimentalAutoDetectLongPolling: true,
          localCache: persistentLocalCache({
            tabManager: persistentSingleTabManager({ forceOwnership: true }),
            cacheSizeBytes: CACHE_SIZE_UNLIMITED,
          }),
        },
        firebaseConfig.firestoreDatabaseId
      );
      activeFirestoreSdkCacheMode = 'persistent-single-tab';
      return singleTabInstance;
    } catch {
      try {
        const memInstance = initializeFirestore(
          app,
          {
            experimentalAutoDetectLongPolling: true,
            localCache: memoryLocalCache(),
          },
          firebaseConfig.firestoreDatabaseId
        );
        activeFirestoreSdkCacheMode = 'memory-fallback';
        return memInstance;
      } catch {
        activeFirestoreSdkCacheMode = 'default';
        return getFirestore(app, firebaseConfig.firestoreDatabaseId);
      }
    }
  }
}

export const db = createFirestoreInstance();

export interface CacheFirstDocOptions<T extends DocumentData = DocumentData> {
  /** Try Firestore SDK IndexedDB cache (getDocFromCache) before hitting the network (default: true). */
  preferCache?: boolean;
  /** Optional validator to accept a cached snapshot (e.g. matching contentVersion). */
  isValidCached?: (snap: DocumentSnapshot<T>) => boolean;
  /** Return stale IndexedDB snapshot if the server call fails (offline / quota exceeded) (default: true). */
  fallbackToStaleCacheOnError?: boolean;
  /** Skip server fetch entirely and return cached snapshot (if any) when true (e.g. quota circuit breaker). */
  cacheOnly?: boolean;
}

export interface CacheFirstDocResult<T extends DocumentData = DocumentData> {
  snap: DocumentSnapshot<T>;
  fromCache: boolean;
  staleFallback: boolean;
}

/**
 * Cache-First Firestore Document Reader backed by SDK IndexedDB persistence (`getDocFromCache`):
 * - Standard `getDoc()` in Firebase JS SDK v10+ always queries the server first when online,
 *   burning billable Read Units even if an up-to-date copy already lives in IndexedDB!
 * - `getDocCacheFirst()` checks IndexedDB first (`0 Read Units`, <5ms), validates freshness via
 *   `isValidCached`, and only hits the server on miss/stale — while falling back to stale IndexedDB
 *   on offline/quota errors so learners never lose access.
 */
export async function getDocCacheFirst<T extends DocumentData = DocumentData>(
  ref: DocumentReference<T>,
  options?: CacheFirstDocOptions<T>
): Promise<CacheFirstDocResult<T>> {
  const preferCache = options?.preferCache ?? true;
  const fallbackToStale = options?.fallbackToStaleCacheOnError ?? true;
  const cacheOnly = options?.cacheOnly ?? false;

  let cachedSnap: DocumentSnapshot<T> | null = null;

  if (preferCache || cacheOnly || fallbackToStale) {
    try {
      const snap = await getDocFromCache(ref);
      cachedSnap = snap;
      if (cacheOnly) {
        return { snap, fromCache: true, staleFallback: false };
      }
      if (preferCache && snap.exists()) {
        const valid = options?.isValidCached ? options.isValidCached(snap) : true;
        if (valid) {
          return { snap, fromCache: true, staleFallback: false };
        }
      }
    } catch {
      // Cache miss in IndexedDB (expected on first load) -> proceed to server
      if (cacheOnly) {
        throw new Error('Document not available in local IndexedDB cache.');
      }
    }
  }

  try {
    const serverSnap = await getDoc(ref);
    return {
      snap: serverSnap,
      fromCache: Boolean(serverSnap.metadata?.fromCache),
      staleFallback: false,
    };
  } catch (err) {
    if (fallbackToStale && cachedSnap && cachedSnap.exists()) {
      return {
        snap: cachedSnap,
        fromCache: true,
        staleFallback: true,
      };
    }
    throw err;
  }
}
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.send'];
export const gmailAdminProvider = new GoogleAuthProvider();
GMAIL_SCOPES.forEach((scope) => gmailAdminProvider.addScope(scope));
gmailAdminProvider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;
let cachedGmailTokenExpiresAt = 0;

export function setCachedGmailAccessToken(token: string | null, ttlMs = 50 * 60 * 1000): void {
  cachedGmailAccessToken = token;
  cachedGmailTokenExpiresAt = token ? Date.now() + ttlMs : 0;
}

export function getCachedGmailAccessToken(): string | null {
  if (!cachedGmailAccessToken) return null;
  if (Date.now() >= cachedGmailTokenExpiresAt) {
    cachedGmailAccessToken = null;
    cachedGmailTokenExpiresAt = 0;
    return null;
  }
  return cachedGmailAccessToken;
}

export function clearCachedGmailAccessToken(): void {
  cachedGmailAccessToken = null;
  cachedGmailTokenExpiresAt = 0;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const FIRESTORE_CONN_CHECKED_KEY = 'eq4_firestore_conn_checked_v2';
const FIRESTORE_CONN_TTL_MS = 6 * 60 * 60 * 1000;

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    if (typeof window !== 'undefined') {
      const rawTs = window.localStorage.getItem(FIRESTORE_CONN_CHECKED_KEY);
      const lastChecked = rawTs ? Number(rawTs) : 0;
      if (Number.isFinite(lastChecked) && Date.now() - lastChecked < FIRESTORE_CONN_TTL_MS) {
        return true;
      }
    }
    await getDocFromServer(doc(db, 'siteConfig', 'global'));
    try {
      window.localStorage.setItem(FIRESTORE_CONN_CHECKED_KEY, String(Date.now()));
    } catch {
      // Ignore storage error
    }
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (client is offline).');
      return false;
    }
    return true;
  }
}

/**
 * Converts a normalized email address into a safe Firestore document ID
 * matching ^[a-zA-Z0-9_\-]+$ (max 128 chars).
 */
export function emailToStudentKey(email: string): string {
  const normalized = email.trim().toLowerCase();
  const safe = normalized
    .replace(/@/g, '_at_')
    .replace(/\./g, '_dot_')
    .replace(/[^a-z0-9_\-]/g, '_');
  return safe.slice(0, 120) || 'student_unknown';
}

export function sanitizeFirestoreId(raw: string, fallbackPrefix = 'q'): string {
  const cleaned = raw
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 120);
  if (cleaned.length > 0) return cleaned;
  return `${fallbackPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
