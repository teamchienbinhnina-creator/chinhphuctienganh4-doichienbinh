import type { AppSettings, PlayerProgressData } from '../types/curriculum';

export const CURRENT_SCHEMA_VERSION = 1;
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

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  reducedMotion: false,
  voiceAccent: 'en-GB',
  speechRate: 0.92,
};

export function createDefaultProgress(): PlayerProgressData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    xp: 0,
    level: 1,
    gold: 50,
    gems: 5,
    streak: 0,
    bestCombo: 0,
    avatarId: 'explorer-boy',
    avatarColor: '#38BDF8',
    petId: 'baby-dragon',
    awardedEventIds: [],
    partProgress: {},
    attemptsHistory: [],
    mistakes: {},
    activeSessions: {},
    dailyQuest: {
      dateKey: getTodayKey(),
      answeredToday: 0,
      correctToday: 0,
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
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      soundVolume: typeof parsed.soundVolume === 'number' ? Math.max(0, Math.min(1, parsed.soundVolume)) : DEFAULT_SETTINGS.soundVolume,
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
      voiceAccent: parsed.voiceAccent === 'en-US' ? 'en-US' : 'en-GB',
      speechRate: typeof parsed.speechRate === 'number' ? Math.max(0.7, Math.min(1.2, parsed.speechRate)) : DEFAULT_SETTINGS.speechRate,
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

export function migrateProgressData(raw: unknown): PlayerProgressData {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<PlayerProgressData>;

  const today = getTodayKey();
  const dailyQuest =
    obj.dailyQuest && obj.dailyQuest.dateKey === today
      ? {
          dateKey: today,
          answeredToday: Number(obj.dailyQuest.answeredToday) || 0,
          correctToday: Number(obj.dailyQuest.correctToday) || 0,
          claimedIds: Array.isArray(obj.dailyQuest.claimedIds) ? obj.dailyQuest.claimedIds : [],
        }
      : {
          dateKey: today,
          answeredToday: 0,
          correctToday: 0,
          claimedIds: [],
        };

  return {
    ...base,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? obj.xp : 0,
    level: typeof obj.level === 'number' && obj.level >= 1 ? obj.level : 1,
    gold: typeof obj.gold === 'number' && obj.gold >= 0 ? obj.gold : 50,
    gems: typeof obj.gems === 'number' && obj.gems >= 0 ? obj.gems : 5,
    streak: typeof obj.streak === 'number' && obj.streak >= 0 ? obj.streak : 0,
    bestCombo: typeof obj.bestCombo === 'number' && obj.bestCombo >= 0 ? obj.bestCombo : 0,
    avatarId: obj.avatarId || base.avatarId,
    avatarColor: obj.avatarColor || base.avatarColor,
    petId: obj.petId || base.petId,
    awardedEventIds: Array.isArray(obj.awardedEventIds) ? obj.awardedEventIds : [],
    partProgress: obj.partProgress && typeof obj.partProgress === 'object' ? obj.partProgress : {},
    attemptsHistory: Array.isArray(obj.attemptsHistory) ? obj.attemptsHistory : [],
    mistakes: obj.mistakes && typeof obj.mistakes === 'object' ? obj.mistakes : {},
    activeSessions: obj.activeSessions && typeof obj.activeSessions === 'object' ? obj.activeSessions : {},
    dailyQuest,
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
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
        return { data: migrateProgressData(value), storageEngine: 'IndexedDB' };
      }
    } catch {
      // Fallback below
    }
  }

  try {
    const fallback = localStorage.getItem(FALLBACK_PROGRESS_KEY);
    if (fallback) {
      return {
        data: migrateProgressData(JSON.parse(fallback)),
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

export function validateImportedProgressJson(rawText: string): {
  ok: boolean;
  data?: PlayerProgressData;
  errorVi?: string;
} {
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
    const progress = parsed.progress as Record<string, unknown>;
    if (typeof progress.schemaVersion !== 'number' || typeof progress.xp !== 'number') {
      return {
        ok: false,
        errorVi: 'Cấu trúc dữ liệu tiến độ không hợp lệ (thiếu schemaVersion hoặc xp).',
      };
    }
    return {
      ok: true,
      data: migrateProgressData(progress),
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
