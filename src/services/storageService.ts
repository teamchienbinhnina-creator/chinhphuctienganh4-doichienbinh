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
const FALLBACK_PROGRESS_KEY = 'english_quest_4_progress_fallback_v1';
const IDB_NAME = 'english_quest_4_db';
const IDB_VERSION = 1;
const STORE_NAME = 'player_state';
const RECORD_KEY = 'main_profile';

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

function openDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      resolve(null);
      return;
    }
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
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

export async function loadProgressFromStorage(): Promise<{
  data: PlayerProgressData;
  storageEngine: 'IndexedDB' | 'LocalStorage';
}> {
  const db = await openDatabase();
  if (db) {
    try {
      const value = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(RECORD_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (value) {
        const { data, migrated } = migrateProgressDataWithReport(value);
        if (migrated) {
          void saveProgressToStorage(data);
        }
        return { data, storageEngine: 'IndexedDB' };
      }
    } catch {
      // Fallback below
    }
  }

  try {
    const fallback = localStorage.getItem(FALLBACK_PROGRESS_KEY);
    if (fallback) {
      const { data, migrated } = migrateProgressDataWithReport(JSON.parse(fallback));
      if (migrated) {
        void saveProgressToStorage(data);
      }
      return {
        data,
        storageEngine: db ? 'IndexedDB' : 'LocalStorage',
      };
    }
  } catch {
    // Return default
  }

  return {
    data: createDefaultProgress(),
    storageEngine: db ? 'IndexedDB' : 'LocalStorage',
  };
}

export async function saveProgressToStorage(data: PlayerProgressData): Promise<void> {
  const payload: PlayerProgressData = {
    ...data,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(FALLBACK_PROGRESS_KEY, JSON.stringify(payload));
  } catch {
    // Ignore localStorage fallback failure
  }

  const db = await openDatabase();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        store.put(payload, RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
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
