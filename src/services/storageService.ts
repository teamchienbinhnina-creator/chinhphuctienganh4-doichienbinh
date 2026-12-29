import type { AppSettings, AvatarId, PetId, PlayerProgressData } from '../types/curriculum';
import {
  AVATAR_IDS,
  DEFAULT_AVATAR_LOADOUT,
  INVENTORY_CATALOG,
  PET_IDS,
  STARTER_ITEM_IDS,
  evaluateNewlyUnlockedAchievements,
} from '../data/gamificationCatalog';

export const CURRENT_SCHEMA_VERSION = 2;
const SETTINGS_KEY = 'english_quest_4_settings_v1';
const LEGACY_FALLBACK_PROGRESS_KEY = 'english_quest_4_progress_fallback_v1';
const SCOPED_FALLBACK_PREFIX = 'english_quest_4_progress_v2:';
const LEGACY_CLAIMED_BY_KEY = 'english_quest_4_legacy_claimed_by_v1';
const IDB_NAME = 'english_quest_4_db';
const IDB_VERSION = 1;
const STORE_NAME = 'player_state';
const LEGACY_RECORD_KEY = 'main_profile';

export function normalizeProfileKey(profileKey?: string | null): string {
  const cleaned = (profileKey || '').trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '_');
  return cleaned || 'guest';
}

function getScopedIdbKey(profileKey?: string | null): string {
  return `profile:${normalizeProfileKey(profileKey)}`;
}

function getScopedFallbackKey(profileKey?: string | null): string {
  return `${SCOPED_FALLBACK_PREFIX}${normalizeProfileKey(profileKey)}`;
}

export function hasMeaningfulProgress(data: PlayerProgressData | null | undefined): boolean {
  if (!data) return false;
  return (
    data.xp > 0 ||
    data.level > 1 ||
    data.attemptsHistory.length > 0 ||
    Object.keys(data.partProgress || {}).length > 0 ||
    Object.keys(data.mistakes || {}).length > 0 ||
    data.completedUnitIds.length > 0 ||
    data.unlockedAchievementIds.length > 0 ||
    data.awardedEventIds.length > 0 ||
    (data.dailyQuest?.answeredToday ?? 0) > 0
  );
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  reducedMotion: false,
  voiceAccent: 'en-GB',
  speechRate: 0.92,
  fontScale: 'large',
  eyeComfort: false,
};

export function createDefaultProgress(): PlayerProgressData {
  const today = getTodayKey();
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    xp: 0,
    level: 1,
    gold: 50,
    gems: 5,
    streak: 0,
    bestCombo: 0,
    dailyStreakDays: 1,
    lastActiveDateKey: today,
    avatarId: 'explorer-boy',
    avatarColor: '#38BDF8',
    avatarLoadout: { ...DEFAULT_AVATAR_LOADOUT },
    petId: 'baby-dragon',
    petAccessoryId: 'pet-acc-none',
    ownedItemIds: [...STARTER_ITEM_IDS],
    unlockedAchievementIds: [],
    claimedAchievementIds: [],
    completedUnitIds: [],
    awardedEventIds: [],
    partProgress: {},
    attemptsHistory: [],
    mistakes: {},
    activeSessions: {},
    dailyQuest: {
      dateKey: today,
      answeredToday: 0,
      correctToday: 0,
      simulationsToday: 0,
      mistakesFixedToday: 0,
      claimedIds: [],
    },
    updatedAt: Date.now(),
  };
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const fontScale =
      parsed.fontScale === 'normal' || parsed.fontScale === 'large' || parsed.fontScale === 'xlarge'
        ? parsed.fontScale
        : DEFAULT_SETTINGS.fontScale;
    return {
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      soundVolume:
        typeof parsed.soundVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.soundVolume))
          : DEFAULT_SETTINGS.soundVolume,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : DEFAULT_SETTINGS.reducedMotion,
      voiceAccent: parsed.voiceAccent === 'en-US' ? 'en-US' : 'en-GB',
      speechRate:
        typeof parsed.speechRate === 'number'
          ? Math.max(0.7, Math.min(1.2, parsed.speechRate))
          : DEFAULT_SETTINGS.speechRate,
      fontScale,
      eyeComfort:
        typeof parsed.eyeComfort === 'boolean'
          ? parsed.eyeComfort
          : DEFAULT_SETTINGS.eyeComfort,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

let cachedProgressDbPromise: Promise<IDBDatabase | null> | null = null;

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  if (cachedProgressDbPromise) return cachedProgressDbPromise;

  cachedProgressDbPromise = new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onclose = () => {
          cachedProgressDbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        cachedProgressDbPromise = null;
        resolve(null);
      };
      request.onblocked = () => resolve(null);
    } catch {
      cachedProgressDbPromise = null;
      resolve(null);
    }
  });
  return cachedProgressDbPromise;
}

async function readIdbRecord(db: IDBDatabase, key: string): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const VALID_ITEM_ID_SET = new Set(INVENTORY_CATALOG.map((item) => item.id));

/**
 * Lossless schema migration pipeline (v0/v1 -> v2).
 * Never wipes student data on app upgrade; backfills new Phase 5 fields safely.
 */
export function migrateProgressDataWithReport(raw: unknown): {
  data: PlayerProgressData;
  sourceVersion: number;
  migrated: boolean;
} {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') {
    return { data: base, sourceVersion: 0, migrated: false };
  }
  const obj = raw as Partial<PlayerProgressData>;
  const sourceVersion = typeof obj.schemaVersion === 'number' ? obj.schemaVersion : 1;

  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  const dailyQuest =
    obj.dailyQuest && obj.dailyQuest.dateKey === today
      ? {
          dateKey: today,
          answeredToday: Math.max(0, Number(obj.dailyQuest.answeredToday) || 0),
          correctToday: Math.max(0, Number(obj.dailyQuest.correctToday) || 0),
          simulationsToday: Math.max(0, Number(obj.dailyQuest.simulationsToday) || 0),
          mistakesFixedToday: Math.max(0, Number(obj.dailyQuest.mistakesFixedToday) || 0),
          claimedIds: Array.isArray(obj.dailyQuest.claimedIds)
            ? Array.from(new Set(obj.dailyQuest.claimedIds.filter((x): x is string => typeof x === 'string')))
            : [],
        }
      : {
          dateKey: today,
          answeredToday: 0,
          correctToday: 0,
          simulationsToday: 0,
          mistakesFixedToday: 0,
          claimedIds: [],
        };

  // Compute daily study streak across days seamlessly
  const prevLastActive = typeof obj.lastActiveDateKey === 'string' ? obj.lastActiveDateKey : today;
  const prevStreakDays =
    typeof obj.dailyStreakDays === 'number' && obj.dailyStreakDays >= 1 ? obj.dailyStreakDays : 1;
  let dailyStreakDays = prevStreakDays;
  if (prevLastActive === yesterday) {
    dailyStreakDays = prevStreakDays + 1;
  } else if (prevLastActive !== today) {
    dailyStreakDays = 1;
  }

  const avatarId: AvatarId =
    obj.avatarId && AVATAR_IDS.includes(obj.avatarId) ? obj.avatarId : base.avatarId;
  const petId: PetId = obj.petId && PET_IDS.includes(obj.petId) ? obj.petId : base.petId;

  const ownedSet = new Set<string>(STARTER_ITEM_IDS);
  if (Array.isArray(obj.ownedItemIds)) {
    obj.ownedItemIds.forEach((id) => {
      if (typeof id === 'string' && VALID_ITEM_ID_SET.has(id)) {
        ownedSet.add(id);
      }
    });
  }

  const rawLoadout = obj.avatarLoadout || DEFAULT_AVATAR_LOADOUT;
  const avatarLoadout = {
    outfitId: ownedSet.has(rawLoadout.outfitId) ? rawLoadout.outfitId : DEFAULT_AVATAR_LOADOUT.outfitId,
    hatId: ownedSet.has(rawLoadout.hatId) ? rawLoadout.hatId : DEFAULT_AVATAR_LOADOUT.hatId,
    glassesId: ownedSet.has(rawLoadout.glassesId) ? rawLoadout.glassesId : DEFAULT_AVATAR_LOADOUT.glassesId,
    accessoryId: ownedSet.has(rawLoadout.accessoryId)
      ? rawLoadout.accessoryId
      : DEFAULT_AVATAR_LOADOUT.accessoryId,
  };

  const petAccessoryId =
    typeof obj.petAccessoryId === 'string' && ownedSet.has(obj.petAccessoryId)
      ? obj.petAccessoryId
      : 'pet-acc-none';

  const migratedData: PlayerProgressData = {
    ...base,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? Math.floor(obj.xp) : 0,
    level: typeof obj.level === 'number' && obj.level >= 1 ? Math.floor(obj.level) : 1,
    gold: typeof obj.gold === 'number' && obj.gold >= 0 ? Math.floor(obj.gold) : 50,
    gems: typeof obj.gems === 'number' && obj.gems >= 0 ? Math.floor(obj.gems) : 5,
    streak: typeof obj.streak === 'number' && obj.streak >= 0 ? Math.floor(obj.streak) : 0,
    bestCombo: typeof obj.bestCombo === 'number' && obj.bestCombo >= 0 ? Math.floor(obj.bestCombo) : 0,
    dailyStreakDays,
    lastActiveDateKey: today,
    avatarId,
    avatarColor: typeof obj.avatarColor === 'string' && obj.avatarColor ? obj.avatarColor : base.avatarColor,
    avatarLoadout,
    petId,
    petAccessoryId,
    ownedItemIds: Array.from(ownedSet),
    unlockedAchievementIds: Array.isArray(obj.unlockedAchievementIds)
      ? Array.from(new Set(obj.unlockedAchievementIds.filter((x): x is string => typeof x === 'string')))
      : [],
    claimedAchievementIds: Array.isArray(obj.claimedAchievementIds)
      ? Array.from(new Set(obj.claimedAchievementIds.filter((x): x is string => typeof x === 'string')))
      : [],
    completedUnitIds: Array.isArray(obj.completedUnitIds)
      ? Array.from(new Set(obj.completedUnitIds.filter((x): x is string => typeof x === 'string')))
      : [],
    awardedEventIds: Array.isArray(obj.awardedEventIds)
      ? Array.from(new Set(obj.awardedEventIds.filter((x): x is string => typeof x === 'string')))
      : [],
    partProgress: obj.partProgress && typeof obj.partProgress === 'object' ? obj.partProgress : {},
    attemptsHistory: Array.isArray(obj.attemptsHistory) ? obj.attemptsHistory : [],
    mistakes: obj.mistakes && typeof obj.mistakes === 'object' ? obj.mistakes : {},
    activeSessions: obj.activeSessions && typeof obj.activeSessions === 'object' ? obj.activeSessions : {},
    dailyQuest,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };

  // Backfill any achievements already earned by prior Phase 1-4 learning history
  const retroactive = evaluateNewlyUnlockedAchievements(migratedData);
  if (retroactive.length > 0) {
    migratedData.unlockedAchievementIds = Array.from(
      new Set([...migratedData.unlockedAchievementIds, ...retroactive.map((a) => a.id)])
    );
  }

  return {
    data: migratedData,
    sourceVersion,
    migrated: sourceVersion < CURRENT_SCHEMA_VERSION,
  };
}

export function migrateProgressData(raw: unknown): PlayerProgressData {
  return migrateProgressDataWithReport(raw).data;
}

export async function loadProgressFromStorage(profileKey?: string | null): Promise<{
  data: PlayerProgressData;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}> {
  const normalizedKey = normalizeProfileKey(profileKey);
  const scopedIdbKey = getScopedIdbKey(normalizedKey);
  const scopedFallbackKey = getScopedFallbackKey(normalizedKey);
  const db = await openDatabase();

  // 1. Try account-scoped IndexedDB record first
  if (db) {
    try {
      const value = await readIdbRecord(db, scopedIdbKey);
      if (value) {
        const { data, migrated } = migrateProgressDataWithReport(value);
        if (migrated) {
          void saveProgressToStorage(data, normalizedKey);
        }
        return { data, storageEngine: 'IndexedDB' };
      }
    } catch {
      // Fallback below
    }
  }

  // 2. Try account-scoped localStorage fallback
  try {
    const fallback = localStorage.getItem(scopedFallbackKey);
    if (fallback) {
      const { data, migrated } = migrateProgressDataWithReport(JSON.parse(fallback));
      if (migrated) {
        void saveProgressToStorage(data, normalizedKey);
      }
      return {
        data,
        storageEngine: db ? 'IndexedDB' : 'LocalStorage',
      };
    }
  } catch {
    // Continue to safe one-time legacy check
  }

  // 3. Safe one-time legacy migration (so existing single learner keeps old progress,
  //    while a second sibling logging in later NEVER inherits the first sibling's legacy record)
  try {
    const alreadyClaimedBy = localStorage.getItem(LEGACY_CLAIMED_BY_KEY);
    const canClaimLegacy =
      normalizedKey !== 'guest' && (!alreadyClaimedBy || alreadyClaimedBy === normalizedKey);

    if (canClaimLegacy) {
      let legacyRaw: unknown = null;
      if (db) {
        try {
          legacyRaw = await readIdbRecord(db, LEGACY_RECORD_KEY);
        } catch {
          legacyRaw = null;
        }
      }
      if (!legacyRaw) {
        const legacyStr = localStorage.getItem(LEGACY_FALLBACK_PROGRESS_KEY);
        if (legacyStr) {
          legacyRaw = JSON.parse(legacyStr);
        }
      }
      if (legacyRaw) {
        const { data } = migrateProgressDataWithReport(legacyRaw);
        if (hasMeaningfulProgress(data)) {
          localStorage.setItem(LEGACY_CLAIMED_BY_KEY, normalizedKey);
          void saveProgressToStorage(data, normalizedKey);
          return {
            data,
            storageEngine: db ? 'IndexedDB' : 'LocalStorage',
          };
        }
      }
    }
  } catch {
    // Ignore legacy migration errors
  }

  return {
    data: createDefaultProgress(),
    storageEngine: db ? 'IndexedDB' : 'LocalStorage',
  };
}

export async function saveProgressToStorage(
  data: PlayerProgressData,
  profileKey?: string | null
): Promise<void> {
  const normalizedKey = normalizeProfileKey(profileKey);
  const scopedIdbKey = getScopedIdbKey(normalizedKey);
  const scopedFallbackKey = getScopedFallbackKey(normalizedKey);

  const payload: PlayerProgressData = {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: typeof data.updatedAt === 'number' && data.updatedAt > 0 ? data.updatedAt : Date.now(),
  };

  const db = await openDatabase();
  let savedToIdb = false;
  if (db) {
    savedToIdb = await new Promise<boolean>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(payload, scopedIdbKey);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  // Keep localStorage clean (<512 KiB) once IndexedDB succeeded so large histories never
  // trigger 5MB localStorage QuotaExceededError and evict Firestore metadata caches.
  try {
    const serialized = JSON.stringify(payload);
    if (!savedToIdb || serialized.length <= 512_000) {
      localStorage.setItem(scopedFallbackKey, serialized);
    } else {
      localStorage.removeItem(scopedFallbackKey);
    }
  } catch {
    // Ignore localStorage fallback failure when IndexedDB already persisted losslessly
  }
}

export interface ImportedProgressValidation {
  ok: boolean;
  data?: PlayerProgressData;
  settings?: Partial<AppSettings>;
  sourceVersion?: number;
  migrated?: boolean;
  summaryVi?: string;
  errorVi?: string;
}

export function validateImportedProgressJson(rawText: string): ImportedProgressValidation {
  try {
    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, errorVi: 'File JSON không đúng định dạng đối tượng dữ liệu.' };
    }
    if (parsed.appId !== 'ENGLISH_QUEST_4_GS1') {
      return {
        ok: false,
        errorVi: 'File không phải bản sao lưu hợp lệ của English Quest 4 (thiếu mã appId).',
      };
    }
    if (!parsed.progress || typeof parsed.progress !== 'object') {
      return { ok: false, errorVi: 'File sao lưu thiếu trường progress.' };
    }
    const progressObj = parsed.progress as Record<string, unknown>;
    if (typeof progressObj.schemaVersion !== 'number' || typeof progressObj.xp !== 'number') {
      return {
        ok: false,
        errorVi: 'Cấu trúc dữ liệu tiến độ không hợp lệ (thiếu schemaVersion hoặc xp).',
      };
    }
    if (progressObj.schemaVersion > CURRENT_SCHEMA_VERSION) {
      return {
        ok: false,
        errorVi: `File sao lưu thuộc phiên bản mới hơn (v${progressObj.schemaVersion}). Vui lòng cập nhật ứng dụng trước khi nhập.`,
      };
    }

    const { data, sourceVersion, migrated } = migrateProgressDataWithReport(progressObj);
    const partsDone = Object.values(data.partProgress).filter((p) => p.status === 'COMPLETED').length;
    const summaryVi = `Level ${data.level} · ${data.xp} XP · ${data.gold} Vàng · ${partsDone}/25 Part · ${data.unlockedAchievementIds.length} huy hiệu${
      migrated ? ` (đã tự động nâng cấp schema v${sourceVersion} → v${CURRENT_SCHEMA_VERSION})` : ''
    }`;

    return {
      ok: true,
      data,
      settings:
        parsed.settings && typeof parsed.settings === 'object'
          ? (parsed.settings as Partial<AppSettings>)
          : undefined,
      sourceVersion,
      migrated,
      summaryVi,
    };
  } catch {
    return { ok: false, errorVi: 'Không thể đọc file JSON. Vui lòng kiểm tra lại định dạng file.' };
  }
}

export function buildExportBackupPayload(progress: PlayerProgressData, settings: AppSettings): string {
  return JSON.stringify(
    {
      appId: 'ENGLISH_QUEST_4_GS1',
      exportedAt: new Date().toISOString(),
      schemaVersion: CURRENT_SCHEMA_VERSION,
      settings,
      progress,
    },
    null,
    2
  );
}
