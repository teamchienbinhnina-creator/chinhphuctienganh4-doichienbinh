import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  ActivePracticeSession,
  AppSettings,
  AvatarId,
  PetId,
  PlayerProgressData,
  QuestionItem,
} from '../types/curriculum';
import {
  createDefaultProgress,
  DEFAULT_SETTINGS,
  getTodayKey,
  loadProgressFromStorage,
  loadSettings,
  saveProgressToStorage,
  saveSettings,
} from '../services/storageService';
import { soundService } from '../services/soundService';
import { getApprovedQuestionsByPart } from '../data/officialQuestions';

export interface XpToastItem {
  id: string;
  amount: number;
  label: string;
}

export function getLevelInfo(xp: number): {
  level: number;
  titleVi: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  // Progressive kid-friendly curve: 100 XP per level initially, gently scaling
  let level = 1;
  let remaining = xp;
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

interface GameContextValue {
  progress: PlayerProgressData;
  settings: AppSettings;
  storageEngine: 'IndexedDB' | 'LocalStorage';
  isReady: boolean;
  xpToasts: XpToastItem[];
  levelUpInfo: { newLevel: number; titleVi: string } | null;
  dismissLevelUp: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateAvatarAndPet: (patch: { avatarId?: AvatarId; avatarColor?: string; petId?: PetId }) => void;
  recordQuestionResult: (params: {
    question: QuestionItem;
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
    sessionKey: string;
  }) => { xpAwarded: number; goldAwarded: number };
  awardBonusOnce: (eventId: string, xp: number, gold: number, label: string) => boolean;
  saveActiveSession: (session: ActivePracticeSession) => void;
  clearActiveSession: (sessionKey: string) => void;
  finalizePartAttempt: (partNumber: number, correctIds: string[], wrongIds: string[]) => void;
  claimDailyQuest: (questId: string, xp: number, gold: number, gems: number) => boolean;
  importFullProgress: (imported: PlayerProgressData) => void;
  resetAllProgress: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<PlayerProgressData>(() => createDefaultProgress());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [storageEngine, setStorageEngine] = useState<'IndexedDB' | 'LocalStorage'>('IndexedDB');
  const [isReady, setIsReady] = useState(false);
  const [xpToasts, setXpToasts] = useState<XpToastItem[]>([]);
  const [levelUpInfo, setLevelUpInfo] = useState<{ newLevel: number; titleVi: string } | null>(null);

  useEffect(() => {
    soundService.updateSettings(settings);
    if (settings.reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [settings]);

  useEffect(() => {
    let active = true;
    loadProgressFromStorage().then(({ data, storageEngine: engine }) => {
      if (!active) return;
      setProgress(data);
      setStorageEngine(engine);
      setIsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const persistProgress = useCallback((updater: (prev: PlayerProgressData) => PlayerProgressData) => {
    setProgress((prev) => {
      const next = updater(prev);
      void saveProgressToStorage(next);
      return next;
    });
  }, []);

  const pushXpToast = useCallback((amount: number, label: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setXpToasts((prev) => [...prev.slice(-3), { id, amount, label }]);
    setTimeout(() => {
      setXpToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1500);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      soundService.updateSettings(next);
      return next;
    });
  }, []);

  const updateAvatarAndPet = useCallback(
    (patch: { avatarId?: AvatarId; avatarColor?: string; petId?: PetId }) => {
      persistProgress((prev) => ({
        ...prev,
        avatarId: patch.avatarId ?? prev.avatarId,
        avatarColor: patch.avatarColor ?? prev.avatarColor,
        petId: patch.petId ?? prev.petId,
      }));
    },
    [persistProgress]
  );

  const awardBonusOnce = useCallback(
    (eventId: string, xp: number, gold: number, label: string): boolean => {
      let awarded = false;
      persistProgress((prev) => {
        if (prev.awardedEventIds.includes(eventId)) {
          return prev;
        }
        awarded = true;
        const oldLvl = getLevelInfo(prev.xp).level;
        const nextXp = prev.xp + xp;
        const newLvlInfo = getLevelInfo(nextXp);
        if (newLvlInfo.level > oldLvl) {
          soundService.playLevelUp();
          setLevelUpInfo({ newLevel: newLvlInfo.level, titleVi: newLvlInfo.titleVi });
        }
        return {
          ...prev,
          xp: nextXp,
          level: newLvlInfo.level,
          gold: prev.gold + gold,
          awardedEventIds: [...prev.awardedEventIds, eventId],
        };
      });
      if (awarded && xp > 0) {
        pushXpToast(xp, label);
      }
      return awarded;
    },
    [persistProgress, pushXpToast]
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
      let xpAwarded = 0;
      let goldAwarded = 0;

      persistProgress((prev) => {
        const now = Date.now();
        const today = getTodayKey();
        const dq =
          prev.dailyQuest.dateKey === today
            ? prev.dailyQuest
            : { dateKey: today, answeredToday: 0, correctToday: 0, claimedIds: [] };

        const existingMistake = prev.mistakes[question.id];
        const nextMistakes = { ...prev.mistakes };

        // Deduplicated XP event key per session+question (prevents double XP on reload or re-click)
        const baseEventId = `q:${sessionKey}:${question.id}`;
        const fixEventId = `fix:${question.id}:${today}`;
        const nextAwardedEvents = [...prev.awardedEventIds];

        if (isCorrect) {
          if (!nextAwardedEvents.includes(baseEventId)) {
            const baseXp = question.difficulty >= 3 ? 20 : 10;
            xpAwarded += baseXp;
            goldAwarded += 5;
            nextAwardedEvents.push(baseEventId);
          }

          if (existingMistake && !existingMistake.resolved) {
            nextMistakes[question.id] = {
              ...existingMistake,
              resolved: true,
              resolvedAt: now,
              lastPracticedAt: now,
              lastStudentAnswer: studentDisplay,
            };
            if (!nextAwardedEvents.includes(fixEventId)) {
              xpAwarded += 5;
              goldAwarded += 3;
              nextAwardedEvents.push(fixEventId);
            }
          }
        } else {
          // Record or increment mistake in Mistake Notebook (never deduct XP!)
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
            nextAwardedEvents.push(comboEventId);
          }
        }

        // Update PartProgress incrementally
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

          const totalImported = getApprovedQuestionsByPart(pNum).length || 1;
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

        const oldLvl = getLevelInfo(prev.xp).level;
        const nextXp = prev.xp + xpAwarded;
        const newLvlInfo = getLevelInfo(nextXp);
        if (newLvlInfo.level > oldLvl) {
          soundService.playLevelUp();
          setLevelUpInfo({ newLevel: newLvlInfo.level, titleVi: newLvlInfo.titleVi });
        }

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

        return {
          ...prev,
          xp: nextXp,
          level: newLvlInfo.level,
          gold: prev.gold + goldAwarded,
          streak: nextStreak,
          bestCombo: nextBestCombo,
          awardedEventIds: nextAwardedEvents,
          partProgress: nextPartProgress,
          mistakes: nextMistakes,
          attemptsHistory: [attemptRecord, ...prev.attemptsHistory].slice(0, 400),
          dailyQuest: {
            ...dq,
            answeredToday: dq.answeredToday + 1,
            correctToday: dq.correctToday + (isCorrect ? 1 : 0),
          },
        };
      });

      if (xpAwarded > 0) {
        pushXpToast(xpAwarded, isCorrect ? 'Chính xác!' : '');
      }

      return { xpAwarded, goldAwarded };
    },
    [persistProgress, pushXpToast]
  );

  const finalizePartAttempt = useCallback(
    (partNumber: number, correctIds: string[], wrongIds: string[]) => {
      const total = Math.max(1, correctIds.length + wrongIds.length);
      const scorePercent = Math.round((correctIds.length / total) * 100);
      const stars: 0 | 1 | 2 | 3 = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : scorePercent >= 40 ? 1 : 0;

      persistProgress((prev) => {
        const existing = prev.partProgress[partNumber];
        const nextPart = {
          partNumber,
          attemptsCount: (existing?.attemptsCount || 0) + 1,
          bestScorePercent: Math.max(existing?.bestScorePercent || 0, scorePercent),
          answeredIds: Array.from(new Set([...(existing?.answeredIds || []), ...correctIds, ...wrongIds])),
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
      });

      awardBonusOnce(`part-complete:${partNumber}`, 50, 25, `Hoàn thành Part ${partNumber}!`);
    },
    [awardBonusOnce, persistProgress]
  );

  const saveActiveSession = useCallback(
    (session: ActivePracticeSession) => {
      persistProgress((prev) => ({
        ...prev,
        activeSessions: {
          ...prev.activeSessions,
          [session.sessionKey]: { ...session, updatedAt: Date.now() },
        },
      }));
    },
    [persistProgress]
  );

  const clearActiveSession = useCallback(
    (sessionKey: string) => {
      persistProgress((prev) => {
        const nextSessions = { ...prev.activeSessions };
        delete nextSessions[sessionKey];
        return { ...prev, activeSessions: nextSessions };
      });
    },
    [persistProgress]
  );

  const claimDailyQuest = useCallback(
    (questId: string, xp: number, gold: number, gems: number): boolean => {
      let claimed = false;
      persistProgress((prev) => {
        const today = getTodayKey();
        const dq =
          prev.dailyQuest.dateKey === today
            ? prev.dailyQuest
            : { dateKey: today, answeredToday: 0, correctToday: 0, claimedIds: [] };
        if (dq.claimedIds.includes(questId)) return prev;
        claimed = true;
        const oldLvl = getLevelInfo(prev.xp).level;
        const nextXp = prev.xp + xp;
        const newLvlInfo = getLevelInfo(nextXp);
        if (newLvlInfo.level > oldLvl) {
          soundService.playLevelUp();
          setLevelUpInfo({ newLevel: newLvlInfo.level, titleVi: newLvlInfo.titleVi });
        }
        return {
          ...prev,
          xp: nextXp,
          level: newLvlInfo.level,
          gold: prev.gold + gold,
          gems: prev.gems + gems,
          dailyQuest: {
            ...dq,
            claimedIds: [...dq.claimedIds, questId],
          },
        };
      });
      if (claimed) {
        soundService.playComplete();
        pushXpToast(xp, 'Hoàn thành Nhiệm Vụ Ngày!');
      }
      return claimed;
    },
    [persistProgress, pushXpToast]
  );

  const importFullProgress = useCallback(
    (imported: PlayerProgressData) => {
      setProgress(imported);
      void saveProgressToStorage(imported);
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    void saveProgressToStorage(fresh);
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      progress,
      settings,
      storageEngine,
      isReady,
      xpToasts,
      levelUpInfo,
      dismissLevelUp: () => setLevelUpInfo(null),
      updateSettings,
      updateAvatarAndPet,
      recordQuestionResult,
      awardBonusOnce,
      saveActiveSession,
      clearActiveSession,
      finalizePartAttempt,
      claimDailyQuest,
      importFullProgress,
      resetAllProgress,
    }),
    [
      awardBonusOnce,
      claimDailyQuest,
      clearActiveSession,
      finalizePartAttempt,
      importFullProgress,
      isReady,
      levelUpInfo,
      progress,
      recordQuestionResult,
      resetAllProgress,
      saveActiveSession,
      settings,
      storageEngine,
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
