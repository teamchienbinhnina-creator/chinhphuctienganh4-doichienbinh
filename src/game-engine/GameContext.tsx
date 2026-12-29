import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActivePracticeSession,
  AppSettings,
  AvatarId,
  AvatarLoadout,
  PetId,
  PlayerProgressData,
  QuestionItem,
} from '../types/curriculum';
import {
  createDefaultProgress,
  getTodayKey,
  loadProgressFromStorage,
  loadSettings,
  saveProgressToStorage,
  saveSettings,
} from '../services/storageService';
import {
  fetchStudentCloudProgress,
  reconcileLocalAndCloudProgress,
  registerBeforeSignOutProgressFlush,
  saveStudentCloudProgress,
} from '../services/studentProgressService';
import { emailToStudentKey } from '../services/firebase';
import {
  markStudentProgressCloudFresh,
  readStudentProgressFreshnessAsync,
} from '../services/studentCacheService';
import { isQuotaCircuitBreakerActive, trackCacheHit } from '../services/quotaTrackerService';
import { useAdmin } from './AdminContext';
import { soundService } from '../services/soundService';
import { getApprovedQuestionsByPart } from '../data/officialQuestions';
import { getMockExamQuestions } from '../data/mockExams';
import {
  ACHIEVEMENT_CATALOG,
  INVENTORY_CATALOG,
  NONE_ITEM_BY_CATEGORY,
  type AchievementDef,
  type InventoryCategory,
  evaluateNewlyUnlockedAchievements,
} from '../data/gamificationCatalog';

export interface XpToastItem {
  id: string;
  amount: number;
  gold?: number;
  gems?: number;
  label: string;
}

export interface LevelUpInfo {
  oldLevel: number;
  newLevel: number;
  titleVi: string;
  bonusGold: number;
  bonusGems: number;
}

export function getLevelInfo(xp: number): {
  level: number;
  titleVi: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  let level = 1;
  let remaining = Math.max(0, xp);
  let required = 100;
  while (remaining >= required && level < 50) {
    remaining -= required;
    level += 1;
    required = 100 + (level - 1) * 30;
  }

  const titles = [
    'Tân Binh Chiến Binh',
    'Nhà Thám Hiểm Đảo Bay',
    'Người Săn Từ Vựng',
    'Hiệp Sĩ Ngữ Pháp',
    'Bậc Thầy Thời Gian',
    'Thủ Lĩnh Đảo Tri Thức',
    'Huyền Thoại Global Success',
  ];
  const titleVi = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];

  return {
    level,
    titleVi,
    currentLevelXp: remaining,
    nextLevelXp: required,
    progressPercent: Math.min(100, Math.round((remaining / required) * 100)),
  };
}

export type CloudSyncState = 'guest' | 'idle' | 'syncing' | 'synced' | 'offline';

interface GameContextValue {
  progress: PlayerProgressData;
  settings: AppSettings;
  storageEngine: 'IndexedDB' | 'LocalStorage';
  isReady: boolean;
  cloudSyncState: CloudSyncState;
  lastCloudSyncedAtMs: number | null;
  lastSyncError: string | null;
  activeSyncEmail: string | null;
  syncNowToCloud: () => Promise<boolean>;
  requestImmediateCloudSync: () => void;
  xpToasts: XpToastItem[];
  levelUpInfo: LevelUpInfo | null;
  dismissLevelUp: () => void;
  unlockedBadgeModal: AchievementDef | null;
  dismissUnlockedBadge: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateAvatarAndPet: (patch: {
    avatarId?: AvatarId;
    avatarColor?: string;
    avatarLoadout?: Partial<AvatarLoadout>;
    petId?: PetId;
    petAccessoryId?: string;
  }) => void;
  unlockInventoryItem: (itemId: string) => { ok: boolean; reasonVi?: string };
  equipInventoryItem: (itemId: string) => boolean;
  unequipInventoryCategory: (category: InventoryCategory) => void;
  unequipAllEquipment: () => void;
  recordQuestionResult: (params: {
    question: QuestionItem;
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
    sessionKey: string;
  }) => { xpAwarded: number; goldAwarded: number };
  awardBonusOnce: (eventId: string, xp: number, gold: number, label: string, gems?: number) => boolean;
  saveActiveSession: (session: ActivePracticeSession) => void;
  clearActiveSession: (sessionKey: string) => void;
  finalizePartAttempt: (partNumber: number, correctIds: string[], wrongIds: string[]) => void;
  claimDailyQuest: (questId: string, xp: number, gold: number, gems: number) => boolean;
  claimAchievement: (achievementId: string) => boolean;
  importFullProgress: (imported: PlayerProgressData, importedSettings?: Partial<AppSettings>) => void;
  resetAllProgress: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

const CLOUD_SYNC_BATCH_DELAY_MS = 300_000; // 5-min coalescing while answering/playing (slashes Write Units ~5x; local IndexedDB still saves instantly in <5ms, and exits/sign-out flush immediately)
const CLOUD_SYNC_IMMEDIATE_DELAY_MS = 4_000; // 4s coalescing window for quiz completions & first cloud doc creation
const CLOUD_SYNC_MIN_IMMEDIATE_GAP_MS = 90_000; // 90s minimum spacing between immediate flushes to prevent burst writes
const VISIBILITY_FLUSH_MIN_GAP_MS = 120_000; // 2-min cooldown on tab-switch flushes (pagehide & signOut still always flush!)
const CLOUD_SYNC_RETRY_DELAY_MS = 90_000; // 90s backoff when a transient write fails

function getCloudSyncSignature(p: PlayerProgressData): string {
  const partValues = Object.values(p.partProgress || {});
  const partCount = partValues.length;
  let totalPartAttempts = 0;
  let totalPartStars = 0;
  let completedPartsCount = 0;
  for (const part of partValues) {
    totalPartAttempts += part.attemptsCount || 0;
    totalPartStars += part.stars || 0;
    if (part.status === 'COMPLETED') completedPartsCount += 1;
  }
  const mistakeValues = Object.values(p.mistakes || {});
  const mistakeCount = mistakeValues.length;
  const resolvedMistakesCount = mistakeValues.filter((m) => m.resolved).length;
  const attemptsCount = Array.isArray(p.attemptsHistory) ? p.attemptsHistory.length : 0;
  const latestAttemptAt = attemptsCount > 0 ? p.attemptsHistory[0]?.attemptedAt || 0 : 0;
  return [
    p.xp,
    p.level,
    p.gold,
    p.gems,
    p.streak,
    p.bestCombo,
    p.dailyStreakDays,
    p.avatarId,
    p.avatarColor,
    p.petId,
    p.petAccessoryId,
    p.avatarLoadout?.outfitId,
    p.avatarLoadout?.hatId,
    p.avatarLoadout?.glassesId,
    p.avatarLoadout?.accessoryId,
    p.ownedItemIds.length,
    p.unlockedAchievementIds.length,
    p.claimedAchievementIds.length,
    p.completedUnitIds.length,
    p.awardedEventIds.length,
    partCount,
    totalPartAttempts,
    totalPartStars,
    completedPartsCount,
    mistakeCount,
    resolvedMistakesCount,
    attemptsCount,
    latestAttemptAt,
    p.dailyQuest?.dateKey,
    p.dailyQuest?.answeredToday,
    p.dailyQuest?.correctToday,
    p.dailyQuest?.simulationsToday,
    p.dailyQuest?.mistakesFixedToday,
    p.dailyQuest?.claimedIds?.length ?? 0,
  ].join('|');
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, accessGateState, siteConfig } = useAdmin();
  const [progress, setProgress] = useState<PlayerProgressData>(() => createDefaultProgress());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [storageEngine, setStorageEngine] = useState<'IndexedDB' | 'LocalStorage'>('IndexedDB');
  const [isReady, setIsReady] = useState(false);
  const [cloudSyncState, setCloudSyncState] = useState<CloudSyncState>('guest');
  const [lastCloudSyncedAtMs, setLastCloudSyncedAtMs] = useState<number | null>(null);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [xpToasts, setXpToasts] = useState<XpToastItem[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<LevelUpInfo | null>(null);
  const [badgeQueue, setBadgeQueue] = useState<AchievementDef[]>([]);

  const signedInEmail = user?.email && user.emailVerified ? user.email.toLowerCase() : null;
  const signedInUid = user?.email && user.emailVerified ? user.uid : null;
  const activeProfileKey = useMemo(
    () => (signedInEmail ? emailToStudentKey(signedInEmail) : 'guest'),
    [signedInEmail]
  );
  const canSyncCloud = Boolean(
    authReady &&
      signedInEmail &&
      signedInUid &&
      (accessGateState === 'APPROVED' ||
        accessGateState === 'ADMIN' ||
        accessGateState === 'OPEN' ||
        (!siteConfig.requireStudentLogin && accessGateState === 'GUEST'))
  );

  // Refs for synchronous anti-duplicate checks and Free-Tier debounced cloud flushes
  const progressRef = useRef<PlayerProgressData>(progress);
  progressRef.current = progress;
  const activeProfileKeyRef = useRef<string>(activeProfileKey);
  activeProfileKeyRef.current = activeProfileKey;
  const cloudAuthRef = useRef<{ email: string | null; uid: string | null; enabled: boolean }>({
    email: signedInEmail,
    uid: signedInUid,
    enabled: canSyncCloud,
  });
  cloudAuthRef.current = {
    email: signedInEmail,
    uid: signedInUid,
    enabled: canSyncCloud,
  };
  const dirtyForCloudRef = useRef(false);
  const hasCloudDocRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const syncInFlightRef = useRef(false);
  const pendingResyncRef = useRef(false);
  const lastCloudSignatureRef = useRef<string>('');
  const lastCloudWriteAtRef = useRef<number>(0);

  useEffect(() => {
    soundService.updateSettings(settings);
    const root = document.documentElement;
    root.classList.toggle('reduced-motion', Boolean(settings.reducedMotion));
    root.classList.toggle('eye-comfort', Boolean(settings.eyeComfort));
    root.classList.remove('font-scale-normal', 'font-scale-large', 'font-scale-xlarge');
    const scale = settings.fontScale || 'large';
    root.classList.add(`font-scale-${scale}`);
  }, [settings]);

  const flushCloudProgress = useCallback(async (force = false): Promise<boolean> => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }

    const { email, uid, enabled } = cloudAuthRef.current;
    if (!enabled || !email || !uid) return false;
    if (!force && isQuotaCircuitBreakerActive()) return false;
    if (!force && !dirtyForCloudRef.current) return true;
    if (syncInFlightRef.current) {
      // Queue another pass as soon as the current upload finishes so no update is ever dropped
      pendingResyncRef.current = true;
      return false;
    }

    const snapshot = progressRef.current;
    const sig = getCloudSyncSignature(snapshot);
    if (!force && hasCloudDocRef.current && sig === lastCloudSignatureRef.current) {
      dirtyForCloudRef.current = false;
      return true;
    }

    syncInFlightRef.current = true;
    pendingResyncRef.current = false;
    setCloudSyncState('syncing');
    let shouldScheduleFollowUp = false;
    let shouldScheduleRetry = false;
    try {
      const res = await saveStudentCloudProgress(email, uid, snapshot, {
        knownExists: hasCloudDocRef.current,
        force,
      });
      if (res.ok) {
        hasCloudDocRef.current = true;
        lastCloudSignatureRef.current = sig;
        lastCloudWriteAtRef.current = Date.now();
        markStudentProgressCloudFresh(email, true);
        setLastSyncError(null);
        // Only clear dirty flag if no newer local mutation happened during upload
        if (progressRef.current.updatedAt === snapshot.updatedAt) {
          dirtyForCloudRef.current = false;
        } else {
          dirtyForCloudRef.current = true;
          shouldScheduleFollowUp = true;
        }
        setLastCloudSyncedAtMs(res.syncedAtMs ?? Date.now());
        setCloudSyncState('synced');
        return true;
      }
      dirtyForCloudRef.current = true;
      setLastSyncError(res.errorMessage || null);
      setCloudSyncState('offline');
      // Only auto-retry transient errors (never retry permission-denied, unauthenticated, or resource-exhausted)
      if (
        res.errorCode !== 'permission-denied' &&
        res.errorCode !== 'unauthenticated' &&
        res.errorCode !== 'resource-exhausted'
      ) {
        shouldScheduleRetry = true;
      }
      return false;
    } finally {
      syncInFlightRef.current = false;
      if (pendingResyncRef.current || shouldScheduleFollowUp) {
        pendingResyncRef.current = false;
        if (syncTimerRef.current === null && cloudAuthRef.current.enabled && !isQuotaCircuitBreakerActive()) {
          const followUpDelay = Math.max(CLOUD_SYNC_IMMEDIATE_DELAY_MS, CLOUD_SYNC_MIN_IMMEDIATE_GAP_MS);
          syncTimerRef.current = window.setTimeout(() => {
            syncTimerRef.current = null;
            void flushCloudProgress(false);
          }, followUpDelay);
        }
      } else if (
        shouldScheduleRetry &&
        syncTimerRef.current === null &&
        cloudAuthRef.current.enabled &&
        !isQuotaCircuitBreakerActive()
      ) {
        syncTimerRef.current = window.setTimeout(() => {
          syncTimerRef.current = null;
          void flushCloudProgress(false);
        }, CLOUD_SYNC_RETRY_DELAY_MS);
      }
    }
  }, []);

  const scheduleCloudSync = useCallback(
    (mode: 'immediate' | 'batched' | 'local-only') => {
      if (mode === 'local-only') return;
      if (!cloudAuthRef.current.enabled) return;

      dirtyForCloudRef.current = true;
      // If no Cloud doc exists yet for this student, promote first write to immediate (2.5s)
      const effectiveMode = !hasCloudDocRef.current ? 'immediate' : mode;
      let delay =
        effectiveMode === 'immediate' ? CLOUD_SYNC_IMMEDIATE_DELAY_MS : CLOUD_SYNC_BATCH_DELAY_MS;
      if (effectiveMode === 'immediate' && hasCloudDocRef.current && lastCloudWriteAtRef.current > 0) {
        const sinceLastWrite = Date.now() - lastCloudWriteAtRef.current;
        if (sinceLastWrite < CLOUD_SYNC_MIN_IMMEDIATE_GAP_MS) {
          delay = Math.max(delay, CLOUD_SYNC_MIN_IMMEDIATE_GAP_MS - sinceLastWrite);
        }
      }

      if (syncInFlightRef.current) {
        pendingResyncRef.current = true;
        return;
      }

      if (syncTimerRef.current !== null) {
        if (effectiveMode === 'batched') {
          // Keep existing scheduled timer (could already be a faster immediate flush)
          return;
        }
        window.clearTimeout(syncTimerRef.current);
      }

      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null;
        void flushCloudProgress(false);
      }, delay);
    },
    [flushCloudProgress]
  );

  // Load account-scoped local progress & reconcile with Firestore cloud progress on login/account switch
  useEffect(() => {
    if (!authReady) return;
    let active = true;

    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    dirtyForCloudRef.current = false;
    hasCloudDocRef.current = false;
    pendingResyncRef.current = false;
    setLastSyncError(null);
    setIsReady(false);
    setLastCloudSyncedAtMs(null);

    void (async () => {
      const { data: localData, storageEngine: engine } = await loadProgressFromStorage(
        activeProfileKey
      );
      if (!active) return;

      progressRef.current = localData;
      setProgress(localData);
      setStorageEngine(engine);

      if (!canSyncCloud || !signedInEmail || !signedInUid) {
        setCloudSyncState(signedInEmail ? 'idle' : 'guest');
        setIsReady(true);
        return;
      }

      // Free-Tier Same-Device Reload Cache (IndexedDB + localStorage): if this exact device synced
      // this account within 45 min, skip redundant Cloud getDoc on F5 reload (0 Read Units!).
      // A 2nd device has no local freshness token and always fetches fresh Cloud progress immediately.
      const localFresh = await readStudentProgressFreshnessAsync(signedInEmail);
      if (!active) return;
      if (localFresh) {
        hasCloudDocRef.current = localFresh.hasCloudDoc;
        lastCloudSignatureRef.current = getCloudSyncSignature(localData);
        setLastCloudSyncedAtMs(localFresh.syncedAtMs);
        setCloudSyncState(localFresh.hasCloudDoc ? 'synced' : 'idle');
        trackCacheHit('studentProgress', `studentProgress/${activeProfileKey}`, 'IndexedDB-45m');
        setIsReady(true);
        return;
      }

      setCloudSyncState('syncing');
      const cloudRes = await fetchStudentCloudProgress(signedInEmail);
      if (!active) return;

      if (!cloudRes.ok) {
        setCloudSyncState('offline');
        setIsReady(true);
        return;
      }

      hasCloudDocRef.current = cloudRes.data !== null;

      const { resolved, shouldPushToCloud, usedCloud } = reconcileLocalAndCloudProgress(
        localData,
        cloudRes.data
      );

      progressRef.current = resolved;
      setProgress(resolved);

      if (usedCloud) {
        void saveProgressToStorage(resolved, activeProfileKey);
      }

      if (shouldPushToCloud) {
        const pushRes = await saveStudentCloudProgress(signedInEmail, signedInUid, resolved);
        if (!active) return;
        if (pushRes.ok) {
          hasCloudDocRef.current = true;
          lastCloudSignatureRef.current = getCloudSyncSignature(resolved);
          lastCloudWriteAtRef.current = Date.now();
          markStudentProgressCloudFresh(signedInEmail, true);
          setLastSyncError(null);
          setLastCloudSyncedAtMs(pushRes.syncedAtMs ?? Date.now());
          setCloudSyncState('synced');
        } else {
          dirtyForCloudRef.current = true;
          setLastSyncError(pushRes.errorMessage || null);
          setCloudSyncState('offline');
        }
      } else if (cloudRes.data) {
        lastCloudSignatureRef.current = getCloudSyncSignature(resolved);
        markStudentProgressCloudFresh(signedInEmail, true);
        setLastCloudSyncedAtMs(cloudRes.cloudUpdatedAtMs ?? Date.now());
        setCloudSyncState('synced');
      } else {
        // Brand-new account with zero progress yet: ready to create cloud doc on first answer
        lastCloudSignatureRef.current = '';
        markStudentProgressCloudFresh(signedInEmail, false);
        setLastCloudSyncedAtMs(null);
        setCloudSyncState('idle');
      }

      setIsReady(true);
    })();

    return () => {
      active = false;
    };
  }, [authReady, activeProfileKey, canSyncCloud, signedInEmail, signedInUid]);

  // Flush any pending local progress to Firestore when student switches away from tab, closes browser, returns online, or signs out
  useEffect(() => {
    if (!canSyncCloud) {
      registerBeforeSignOutProgressFlush(null);
      return;
    }

    registerBeforeSignOutProgressFlush(() => flushCloudProgress(false));

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && dirtyForCloudRef.current) {
        // Guard against rapid tab-switching bursts while still syncing promptly after 2 min of activity
        const sinceLastWrite = Date.now() - lastCloudWriteAtRef.current;
        if (!hasCloudDocRef.current || sinceLastWrite >= VISIBILITY_FLUSH_MIN_GAP_MS) {
          void flushCloudProgress(false);
        }
      }
    };
    const handlePageHide = () => {
      if (dirtyForCloudRef.current) {
        void flushCloudProgress(false);
      }
    };
    const handleOnline = () => {
      if (dirtyForCloudRef.current && !isQuotaCircuitBreakerActive()) {
        void flushCloudProgress(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('online', handleOnline);
    return () => {
      registerBeforeSignOutProgressFlush(null);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('online', handleOnline);
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [canSyncCloud, flushCloudProgress]);

  const syncNowToCloud = useCallback(async (): Promise<boolean> => {
    return flushCloudProgress(true);
  }, [flushCloudProgress]);

  const requestImmediateCloudSync = useCallback(() => {
    if (!cloudAuthRef.current.enabled) return;
    if (dirtyForCloudRef.current || !hasCloudDocRef.current) {
      scheduleCloudSync('immediate');
    }
  }, [scheduleCloudSync]);

  const pushXpToast = useCallback((amount: number, label: string, gold?: number, gems?: number) => {
    if (amount <= 0 && !gold && !gems) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setXpToasts((prev) => [...prev.slice(-3), { id, amount, gold, gems, label }]);
    setTimeout(() => {
      setXpToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1700);
  }, []);

  /**
   * Applies a pure state transition, checks for Level Up & newly unlocked Achievements,
   * persists atomically to account-scoped IndexedDB/localStorage, and schedules Free-Tier cloud sync.
   */
  const commitProgress = useCallback(
    (
      updater: (prev: PlayerProgressData) => PlayerProgressData,
      syncMode: 'immediate' | 'batched' | 'local-only' = 'batched'
    ) => {
      const prev = progressRef.current;
      let next = updater(prev);
      if (next === prev) return;

      // Evaluate Level Up bonus (deduplicated per level!)
      const oldLvl = getLevelInfo(prev.xp).level;
      const newLvlInfo = getLevelInfo(next.xp);
      next = { ...next, level: newLvlInfo.level, updatedAt: Date.now() };

      if (newLvlInfo.level > oldLvl) {
        let totalBonusGold = 0;
        let totalBonusGems = 0;
        const awardedSet = new Set(next.awardedEventIds);
        for (let lv = oldLvl + 1; lv <= newLvlInfo.level; lv++) {
          const lvEvent = `level-up:${lv}`;
          if (!awardedSet.has(lvEvent)) {
            awardedSet.add(lvEvent);
            totalBonusGold += 30;
            totalBonusGems += 2;
          }
        }
        next = {
          ...next,
          gold: next.gold + totalBonusGold,
          gems: next.gems + totalBonusGems,
          awardedEventIds: Array.from(awardedSet),
        };
        soundService.playLevelUp();
        setLevelUpInfo({
          oldLevel: oldLvl,
          newLevel: newLvlInfo.level,
          titleVi: newLvlInfo.titleVi,
          bonusGold: totalBonusGold,
          bonusGems: totalBonusGems,
        });
      }

      // Evaluate newly unlocked Achievements automatically
      const newlyUnlocked = evaluateNewlyUnlockedAchievements(next);
      if (newlyUnlocked.length > 0) {
        next = {
          ...next,
          unlockedAchievementIds: Array.from(
            new Set([...next.unlockedAchievementIds, ...newlyUnlocked.map((a) => a.id)])
          ),
        };
        soundService.playComplete();
        setBadgeQueue((q) => {
          const existingIds = new Set(q.map((item) => item.id));
          const uniqueNew = newlyUnlocked.filter((a) => !existingIds.has(a.id));
          return [...q, ...uniqueNew];
        });
      }

      progressRef.current = next;
      setProgress(next);
      void saveProgressToStorage(next, activeProfileKeyRef.current);
      scheduleCloudSync(syncMode);
    },
    [scheduleCloudSync]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      soundService.updateSettings(next);
      return next;
    });
  }, []);

  const updateAvatarAndPet = useCallback(
    (patch: {
      avatarId?: AvatarId;
      avatarColor?: string;
      avatarLoadout?: Partial<AvatarLoadout>;
      petId?: PetId;
      petAccessoryId?: string;
    }) => {
      commitProgress((prev) => ({
        ...prev,
        avatarId: patch.avatarId ?? prev.avatarId,
        avatarColor: patch.avatarColor ?? prev.avatarColor,
        avatarLoadout: patch.avatarLoadout
          ? { ...prev.avatarLoadout, ...patch.avatarLoadout }
          : prev.avatarLoadout,
        petId: patch.petId ?? prev.petId,
        petAccessoryId: patch.petAccessoryId ?? prev.petAccessoryId,
      }));
    },
    [commitProgress]
  );

  const equipInventoryItem = useCallback(
    (itemId: string): boolean => {
      const prev = progressRef.current;
      const item = INVENTORY_CATALOG.find((i) => i.id === itemId);
      if (!item || !prev.ownedItemIds.includes(itemId)) return false;

      commitProgress((curr) => {
        if (item.category === 'petAccessory') {
          return { ...curr, petAccessoryId: itemId };
        }
        const loadoutKey: keyof AvatarLoadout =
          item.category === 'outfit'
            ? 'outfitId'
            : item.category === 'hat'
              ? 'hatId'
              : item.category === 'glasses'
                ? 'glassesId'
                : 'accessoryId';
        return {
          ...curr,
          avatarLoadout: {
            ...curr.avatarLoadout,
            [loadoutKey]: itemId,
          },
        };
      });
      return true;
    },
    [commitProgress]
  );

  const unequipInventoryCategory = useCallback(
    (category: InventoryCategory) => {
      const noneId = NONE_ITEM_BY_CATEGORY[category];
      commitProgress((curr) => {
        if (category === 'petAccessory') {
          return { ...curr, petAccessoryId: noneId };
        }
        const loadoutKey: keyof AvatarLoadout =
          category === 'outfit'
            ? 'outfitId'
            : category === 'hat'
              ? 'hatId'
              : category === 'glasses'
                ? 'glassesId'
                : 'accessoryId';
        return {
          ...curr,
          avatarLoadout: {
            ...curr.avatarLoadout,
            [loadoutKey]: noneId,
          },
        };
      });
    },
    [commitProgress]
  );

  const unequipAllEquipment = useCallback(() => {
    commitProgress((curr) => ({
      ...curr,
      avatarLoadout: {
        outfitId: NONE_ITEM_BY_CATEGORY.outfit,
        hatId: NONE_ITEM_BY_CATEGORY.hat,
        glassesId: NONE_ITEM_BY_CATEGORY.glasses,
        accessoryId: NONE_ITEM_BY_CATEGORY.accessory,
      },
      petAccessoryId: NONE_ITEM_BY_CATEGORY.petAccessory,
    }));
  }, [commitProgress]);

  const unlockInventoryItem = useCallback(
    (itemId: string): { ok: boolean; reasonVi?: string } => {
      const prev = progressRef.current;
      const item = INVENTORY_CATALOG.find((i) => i.id === itemId);
      if (!item) return { ok: false, reasonVi: 'Không tìm thấy vật phẩm.' };
      if (prev.ownedItemIds.includes(itemId)) {
        equipInventoryItem(itemId);
        return { ok: true };
      }
      if (prev.gold < item.costGold) {
        return {
          ok: false,
          reasonVi: `Cần thêm ${item.costGold - prev.gold} Vàng từ luyện tập để mở khóa vật phẩm này.`,
        };
      }

      const buyEventId = `buy:${itemId}`;
      commitProgress((curr) => {
        if (curr.ownedItemIds.includes(itemId) || curr.gold < item.costGold) return curr;
        const nextOwned = [...curr.ownedItemIds, itemId];
        const nextEvents = curr.awardedEventIds.includes(buyEventId)
          ? curr.awardedEventIds
          : [...curr.awardedEventIds, buyEventId];

        if (item.category === 'petAccessory') {
          return {
            ...curr,
            gold: curr.gold - item.costGold,
            ownedItemIds: nextOwned,
            petAccessoryId: itemId,
            awardedEventIds: nextEvents,
          };
        }
        const loadoutKey: keyof AvatarLoadout =
          item.category === 'outfit'
            ? 'outfitId'
            : item.category === 'hat'
              ? 'hatId'
              : item.category === 'glasses'
                ? 'glassesId'
                : 'accessoryId';
        return {
          ...curr,
          gold: curr.gold - item.costGold,
          ownedItemIds: nextOwned,
          avatarLoadout: {
            ...curr.avatarLoadout,
            [loadoutKey]: itemId,
          },
          awardedEventIds: nextEvents,
        };
      }, 'batched');

      soundService.playComplete();
      return { ok: true };
    },
    [commitProgress, equipInventoryItem]
  );

  const awardBonusOnce = useCallback(
    (eventId: string, xp: number, gold: number, label: string, gems = 0): boolean => {
      const prev = progressRef.current;
      if (prev.awardedEventIds.includes(eventId)) return false;

      commitProgress((curr) => {
        if (curr.awardedEventIds.includes(eventId)) return curr;
        const today = getTodayKey();
        const dq =
          curr.dailyQuest.dateKey === today
            ? curr.dailyQuest
            : {
                dateKey: today,
                answeredToday: 0,
                correctToday: 0,
                simulationsToday: 0,
                mistakesFixedToday: 0,
                claimedIds: [],
              };
        const isSimEvent = eventId.startsWith('sim-');
        return {
          ...curr,
          xp: curr.xp + xp,
          gold: curr.gold + gold,
          gems: curr.gems + gems,
          awardedEventIds: [...curr.awardedEventIds, eventId],
          dailyQuest: isSimEvent
            ? { ...dq, simulationsToday: dq.simulationsToday + 1 }
            : dq,
        };
      }, 'batched');

      pushXpToast(xp, label, gold, gems);
      return true;
    },
    [commitProgress, pushXpToast]
  );

  const recordQuestionResult = useCallback(
    (params: {
      question: QuestionItem;
      isCorrect: boolean;
      studentDisplay: string;
      correctDisplay: string;
      sessionKey: string;
    }) => {
      const { question, isCorrect, studentDisplay, correctDisplay, sessionKey } = params;
      const prev = progressRef.current;
      const now = Date.now();
      const today = getTodayKey();
      const isSimulation = sessionKey.startsWith('sim-') || question.id.startsWith('sim-');

      let xpAwarded = 0;
      let goldAwarded = 0;
      let gemsAwarded = 0;
      let bonusLabel = isCorrect ? 'Chính xác!' : '';

      const existingMistake = prev.mistakes[question.id];
      const baseEventId = `q:${sessionKey}:${question.id}`;
      const fixEventId = `fix:${question.id}:${today}`;
      const nextAwardedEvents = [...prev.awardedEventIds];
      const nextMistakes = { ...prev.mistakes };
      let fixedMistakeNow = false;

      if (isCorrect) {
        if (!nextAwardedEvents.includes(baseEventId)) {
          const baseXp = question.difficulty >= 3 ? 20 : 10;
          xpAwarded += baseXp;
          goldAwarded += question.difficulty >= 3 ? 8 : 5;
          nextAwardedEvents.push(baseEventId);
        }

        if (existingMistake && !existingMistake.resolved) {
          fixedMistakeNow = true;
          nextMistakes[question.id] = {
            ...existingMistake,
            resolved: true,
            resolvedAt: now,
            lastPracticedAt: now,
            lastStudentAnswer: studentDisplay,
          };
          if (!nextAwardedEvents.includes(fixEventId)) {
            xpAwarded += 5;
            goldAwarded += 4;
            nextAwardedEvents.push(fixEventId);
            bonusLabel = 'Sửa đúng câu sai!';
          }
        }
      } else {
        // Record mistake without ever deducting XP
        nextMistakes[question.id] = {
          questionId: question.id,
          partNumber: question.originalPart,
          unitId: question.unitId,
          questionType: question.questionType,
          lastStudentAnswer: studentDisplay,
          correctAnswerDisplay: correctDisplay,
          mistakeCount: (existingMistake?.mistakeCount || 0) + 1,
          lastPracticedAt: now,
          resolved: false,
        };
      }

      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const nextBestCombo = Math.max(prev.bestCombo, nextStreak);
      if (isCorrect && nextStreak > 0 && nextStreak % 5 === 0) {
        const comboEventId = `combo:${sessionKey}:${nextStreak}:${question.id}`;
        if (!nextAwardedEvents.includes(comboEventId)) {
          xpAwarded += 20;
          goldAwarded += 10;
          gemsAwarded += 1;
          nextAwardedEvents.push(comboEventId);
          bonusLabel = `Combo x${nextStreak}!`;
        }
      }

      // Check Unit completion milestone (+100 XP once per Unit 1-20)
      const attemptRecord = {
        questionId: question.id,
        sourceType: question.sourceType,
        partNumber: question.originalPart,
        unitId: question.unitId,
        questionType: question.questionType,
        isCorrect,
        studentAnswerDisplay: studentDisplay,
        correctAnswerDisplay: correctDisplay,
        attemptedAt: now,
      };
      const nextAttemptsHistory = [attemptRecord, ...prev.attemptsHistory].slice(0, 500);
      const nextCompletedUnitIds = [...(prev.completedUnitIds || [])];

      if (isCorrect && /^(g5-)?unit-([1-9]|1[0-9]|20)$/.test(question.unitId)) {
        const unitEventId = `unit-complete:${question.unitId}`;
        if (!nextAwardedEvents.includes(unitEventId)) {
          const uniqueCorrectInUnit = new Set(
            nextAttemptsHistory
              .filter((a) => a.unitId === question.unitId && a.isCorrect)
              .map((a) => a.questionId)
          ).size;
          const requiredCount = question.unitId.startsWith('g5-') ? 2 : 8;
          if (uniqueCorrectInUnit >= requiredCount) {
            nextAwardedEvents.push(unitEventId);
            if (!nextCompletedUnitIds.includes(question.unitId)) {
              nextCompletedUnitIds.push(question.unitId);
            }
            xpAwarded += 100;
            goldAwarded += 50;
            gemsAwarded += 3;
            bonusLabel = `Hoàn thành ${question.unitId.replace(/^g5-/, 'L5 ').toUpperCase()}!`;
          }
        }
      }

      // Update PartProgress incrementally for Official Outline
      const nextPartProgress = { ...prev.partProgress };
      if (question.sourceType === 'OFFICIAL_OUTLINE' && question.originalPart > 0) {
        const pNum = question.originalPart;
        const prevPart = nextPartProgress[pNum] || {
          partNumber: pNum,
          attemptsCount: 0,
          bestScorePercent: 0,
          answeredIds: [],
          correctIds: [],
          wrongIds: [],
          stars: 0 as 0 | 1 | 2 | 3,
          status: 'IN_PROGRESS' as const,
          lastPracticedAt: now,
        };

        const answeredSet = new Set(prevPart.answeredIds);
        answeredSet.add(question.id);
        const correctSet = new Set(prevPart.correctIds);
        const wrongSet = new Set(prevPart.wrongIds);

        if (isCorrect) {
          correctSet.add(question.id);
          wrongSet.delete(question.id);
        } else {
          wrongSet.add(question.id);
          correctSet.delete(question.id);
        }

        const totalImported =
          pNum >= 101
            ? getMockExamQuestions(pNum).length || 25
            : getApprovedQuestionsByPart(pNum).length || 1;
        const percent = Math.round((correctSet.size / totalImported) * 100);
        const stars: 0 | 1 | 2 | 3 =
          answeredSet.size >= totalImported
            ? percent >= 90
              ? 3
              : percent >= 70
                ? 2
                : percent >= 40
                  ? 1
                  : 0
            : prevPart.stars;

        nextPartProgress[pNum] = {
          ...prevPart,
          answeredIds: Array.from(answeredSet),
          correctIds: Array.from(correctSet),
          wrongIds: Array.from(wrongSet),
          bestScorePercent: Math.max(prevPart.bestScorePercent, percent),
          stars: Math.max(prevPart.stars, stars) as 0 | 1 | 2 | 3,
          status: answeredSet.size >= totalImported ? 'COMPLETED' : 'IN_PROGRESS',
          lastPracticedAt: now,
        };
      }

      commitProgress((curr) => {
        const dq =
          curr.dailyQuest.dateKey === today
            ? curr.dailyQuest
            : {
                dateKey: today,
                answeredToday: 0,
                correctToday: 0,
                simulationsToday: 0,
                mistakesFixedToday: 0,
                claimedIds: [],
              };

        return {
          ...curr,
          xp: curr.xp + xpAwarded,
          gold: curr.gold + goldAwarded,
          gems: curr.gems + gemsAwarded,
          streak: nextStreak,
          bestCombo: nextBestCombo,
          completedUnitIds: nextCompletedUnitIds,
          awardedEventIds: nextAwardedEvents,
          partProgress: nextPartProgress,
          mistakes: nextMistakes,
          attemptsHistory: nextAttemptsHistory,
          dailyQuest: {
            ...dq,
            answeredToday: dq.answeredToday + 1,
            correctToday: dq.correctToday + (isCorrect ? 1 : 0),
            simulationsToday: dq.simulationsToday + (isSimulation ? 1 : 0),
            mistakesFixedToday: dq.mistakesFixedToday + (fixedMistakeNow ? 1 : 0),
          },
        };
      });

      if (xpAwarded > 0 || goldAwarded > 0) {
        pushXpToast(xpAwarded, bonusLabel, goldAwarded, gemsAwarded);
      }

      return { xpAwarded, goldAwarded };
    },
    [commitProgress, pushXpToast]
  );

  const finalizePartAttempt = useCallback(
    (partNumber: number, correctIds: string[], wrongIds: string[]) => {
      const total = Math.max(1, correctIds.length + wrongIds.length);
      const scorePercent = Math.round((correctIds.length / total) * 100);
      const stars: 0 | 1 | 2 | 3 =
        scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : scorePercent >= 40 ? 1 : 0;

      commitProgress((prev) => {
        const existing = prev.partProgress[partNumber];
        const nextPart = {
          partNumber,
          attemptsCount: (existing?.attemptsCount || 0) + 1,
          bestScorePercent: Math.max(existing?.bestScorePercent || 0, scorePercent),
          answeredIds: Array.from(
            new Set([...(existing?.answeredIds || []), ...correctIds, ...wrongIds])
          ),
          correctIds: Array.from(new Set(correctIds)),
          wrongIds: Array.from(new Set(wrongIds)),
          stars: Math.max(existing?.stars || 0, stars) as 0 | 1 | 2 | 3,
          status: 'COMPLETED' as const,
          lastPracticedAt: Date.now(),
        };
        return {
          ...prev,
          partProgress: {
            ...prev.partProgress,
            [partNumber]: nextPart,
          },
        };
      }, 'immediate');

      awardBonusOnce(
        `part-complete:${partNumber}`,
        partNumber >= 101 ? 80 : 50,
        partNumber >= 101 ? 40 : 25,
        partNumber >= 101 ? `Hoàn thành Mã đề ${partNumber}!` : `Hoàn thành Part ${partNumber}!`,
        stars === 3 ? 2 : 1
      );
    },
    [awardBonusOnce, commitProgress]
  );

  const saveActiveSession = useCallback(
    (session: ActivePracticeSession) => {
      commitProgress((prev) => ({
        ...prev,
        activeSessions: {
          ...prev.activeSessions,
          [session.sessionKey]: { ...session, updatedAt: Date.now() },
        },
      }), 'local-only');
    },
    [commitProgress]
  );

  const clearActiveSession = useCallback(
    (sessionKey: string) => {
      commitProgress((prev) => {
        if (!prev.activeSessions[sessionKey]) return prev;
        const nextSessions = { ...prev.activeSessions };
        delete nextSessions[sessionKey];
        return { ...prev, activeSessions: nextSessions };
      }, 'local-only');
    },
    [commitProgress]
  );

  const claimDailyQuest = useCallback(
    (questId: string, xp: number, gold: number, gems: number): boolean => {
      const prev = progressRef.current;
      const today = getTodayKey();
      const dqEventId = `dq:${today}:${questId}`;
      if (prev.dailyQuest.dateKey === today && prev.dailyQuest.claimedIds.includes(questId)) {
        return false;
      }
      if (prev.awardedEventIds.includes(dqEventId)) {
        return false;
      }

      commitProgress((curr) => {
        const dq =
          curr.dailyQuest.dateKey === today
            ? curr.dailyQuest
            : {
                dateKey: today,
                answeredToday: 0,
                correctToday: 0,
                simulationsToday: 0,
                mistakesFixedToday: 0,
                claimedIds: [],
              };
        if (dq.claimedIds.includes(questId) || curr.awardedEventIds.includes(dqEventId)) {
          return curr;
        }
        return {
          ...curr,
          xp: curr.xp + xp,
          gold: curr.gold + gold,
          gems: curr.gems + gems,
          awardedEventIds: [...curr.awardedEventIds, dqEventId],
          dailyQuest: {
            ...dq,
            claimedIds: [...dq.claimedIds, questId],
          },
        };
      }, 'batched');

      soundService.playComplete();
      pushXpToast(xp, 'Hoàn thành Nhiệm Vụ Ngày!', gold, gems);
      return true;
    },
    [commitProgress, pushXpToast]
  );

  const claimAchievement = useCallback(
    (achievementId: string): boolean => {
      const prev = progressRef.current;
      const ach = ACHIEVEMENT_CATALOG.find((a) => a.id === achievementId);
      if (!ach) return false;
      const claimEventId = `ach-claim:${achievementId}`;
      if (
        prev.claimedAchievementIds.includes(achievementId) ||
        prev.awardedEventIds.includes(claimEventId)
      ) {
        return false;
      }
      if (ach.getProgress(prev) < ach.target) return false;

      commitProgress((curr) => {
        if (
          curr.claimedAchievementIds.includes(achievementId) ||
          curr.awardedEventIds.includes(claimEventId)
        ) {
          return curr;
        }
        return {
          ...curr,
          xp: curr.xp + ach.xp,
          gold: curr.gold + ach.gold,
          gems: curr.gems + ach.gems,
          unlockedAchievementIds: Array.from(new Set([...curr.unlockedAchievementIds, achievementId])),
          claimedAchievementIds: [...curr.claimedAchievementIds, achievementId],
          awardedEventIds: [...curr.awardedEventIds, claimEventId],
        };
      }, 'batched');

      soundService.playComplete();
      pushXpToast(ach.xp, `Huy hiệu: ${ach.titleVi}`, ach.gold, ach.gems);
      return true;
    },
    [commitProgress, pushXpToast]
  );

  const importFullProgress = useCallback(
    (imported: PlayerProgressData, importedSettings?: Partial<AppSettings>) => {
      const stamped: PlayerProgressData = { ...imported, updatedAt: Date.now() };
      progressRef.current = stamped;
      setProgress(stamped);
      void saveProgressToStorage(stamped, activeProfileKeyRef.current);
      scheduleCloudSync('immediate');
      if (importedSettings) {
        setSettings((prev) => {
          const merged = { ...prev, ...importedSettings };
          saveSettings(merged);
          soundService.updateSettings(merged);
          return merged;
        });
      }
    },
    [scheduleCloudSync]
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    progressRef.current = fresh;
    setProgress(fresh);
    setBadgeQueue([]);
    setLevelUpInfo(null);
    void saveProgressToStorage(fresh, activeProfileKeyRef.current);
    scheduleCloudSync('immediate');
  }, [scheduleCloudSync]);

  const dismissUnlockedBadge = useCallback(() => {
    setBadgeQueue((prev) => prev.slice(1));
  }, []);

  const unlockedBadgeModal = badgeQueue[0] || null;

  const value = useMemo<GameContextValue>(
    () => ({
      progress,
      settings,
      storageEngine,
      isReady,
      cloudSyncState,
      lastCloudSyncedAtMs,
      lastSyncError,
      activeSyncEmail: canSyncCloud ? signedInEmail : null,
      syncNowToCloud,
      requestImmediateCloudSync,
      xpToasts,
      levelUpInfo,
      dismissLevelUp: () => setLevelUpInfo(null),
      unlockedBadgeModal,
      dismissUnlockedBadge,
      updateSettings,
      updateAvatarAndPet,
      unlockInventoryItem,
      equipInventoryItem,
      unequipInventoryCategory,
      unequipAllEquipment,
      recordQuestionResult,
      awardBonusOnce,
      saveActiveSession,
      clearActiveSession,
      finalizePartAttempt,
      claimDailyQuest,
      claimAchievement,
      importFullProgress,
      resetAllProgress,
    }),
    [
      awardBonusOnce,
      canSyncCloud,
      claimAchievement,
      claimDailyQuest,
      clearActiveSession,
      cloudSyncState,
      dismissUnlockedBadge,
      equipInventoryItem,
      finalizePartAttempt,
      importFullProgress,
      isReady,
      lastCloudSyncedAtMs,
      lastSyncError,
      levelUpInfo,
      progress,
      recordQuestionResult,
      requestImmediateCloudSync,
      resetAllProgress,
      saveActiveSession,
      settings,
      signedInEmail,
      storageEngine,
      syncNowToCloud,
      unequipAllEquipment,
      unequipInventoryCategory,
      unlockInventoryItem,
      unlockedBadgeModal,
      updateAvatarAndPet,
      updateSettings,
      xpToasts,
    ]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
