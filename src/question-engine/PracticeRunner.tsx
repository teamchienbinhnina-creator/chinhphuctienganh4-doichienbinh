import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Flame,
  Grid2x2,
  Info,
  Keyboard,
  Lightbulb,
  Lock,
  Maximize2,
  MessageSquareWarning,
  Minimize2,
  PanelRightOpen,
  RotateCcw,
  Send,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Trash2,
  Trophy,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { getQuestionGrade, type ActivePracticeSession, type PetMood, type QuestionItem } from '../types/curriculum';
import {
  QUESTION_REPORT_REASON_LABELS,
  type QuestionReportReason,
} from '../types/admin';
import { OFFICIAL_EXAMPLES } from '../data/officialQuestions';
import { getSimilarExtendedQuestions } from '../data/extendedQuestions';
import { getAnyPassageById, getAnyQuestionById } from '../data/questionLookup';
import { formatUnitLabel } from '../data/gradeRegistry';
import { getMockExamMeta } from '../data/mockExams';
import { gradeQuestion, hasValidAnswer, shuffleArray, type GradeResult } from './grading';
import { QuestionRenderer, renderFormattedText, stripFormattingTags } from './QuestionRenderer';
import { buildTieredQuestionHints } from './questionHints';
import { getNormalizedQuestionPrompt } from './englishPromptNormalizer';
import { resolveIllustrationSrc } from './QuestionIllustration';
import { SmartAnswerDiff, computeSmartAnswerDiff } from './SmartAnswerDiff';
import {
  InteractivePassagePanel,
  type SavedTrickyWord,
} from './InteractivePassagePanel';
import { QuestionMapPanel, ShortNumberedProgressStrip } from './QuestionMapSidebar';
import { REPLAY_AUDIO_EVENT } from './ListeningAudioBar';
import { preloadImageUrls } from '../components/SmartLazyImage';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import {
  buildSessionZaloSummary,
  copyTextToClipboard,
} from '../services/dailyStudyPlanService';
import {
  getSkillDomainForQuestion,
  recordSrsReviewOutcome,
  SKILL_DOMAIN_CATALOG,
  type SkillDomainId,
} from '../services/spacedRepetitionService';
import { submitQuestionReport } from '../services/adminFirestoreService';
import { soundService } from '../services/soundService';
import { questionOverlayStore } from '../services/questionOverlayStore';
import { ClockSVG } from './ClockSVG';
import { PetBadge } from '../components/AvatarPetArt';

function formatCountdownMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const PRACTICE_UI_PREFS_KEY = 'eq_practice_ui_prefs_v1';
const TRICKY_WORDS_STORAGE_KEY = 'eq_saved_tricky_words_v1';

interface PracticeLocalPrefs {
  autoAdvanceOnCorrect: boolean;
  sidebarCollapsed: boolean;
}

function loadPracticeLocalPrefs(): PracticeLocalPrefs {
  try {
    const raw = window.localStorage.getItem(PRACTICE_UI_PREFS_KEY);
    if (!raw) return { autoAdvanceOnCorrect: false, sidebarCollapsed: false };
    const parsed = JSON.parse(raw) as Partial<PracticeLocalPrefs>;
    return {
      autoAdvanceOnCorrect: Boolean(parsed.autoAdvanceOnCorrect),
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
    };
  } catch {
    return { autoAdvanceOnCorrect: false, sidebarCollapsed: false };
  }
}

function savePracticeLocalPrefs(prefs: PracticeLocalPrefs): void {
  try {
    window.localStorage.setItem(PRACTICE_UI_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

function loadSavedTrickyWords(): SavedTrickyWord[] {
  try {
    const raw = window.localStorage.getItem(TRICKY_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedTrickyWord =>
          Boolean(item && typeof item.word === 'string' && typeof item.meaningVi === 'string')
      )
      .slice(0, 120);
  } catch {
    return [];
  }
}

function saveTrickyWordsToStorage(words: SavedTrickyWord[]): void {
  try {
    window.localStorage.setItem(TRICKY_WORDS_STORAGE_KEY, JSON.stringify(words.slice(0, 120)));
  } catch {
    // Ignore storage errors
  }
}

interface PracticeRunnerProps {
  sessionKey: string;
  title: string;
  subtitle: string;
  sourceMode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED';
  partNumber?: number;
  questionIds: string[];
  forceRestart?: boolean;
  shuffleQuestions?: boolean;
  examMode?: boolean;
  timeLimitMinutes?: number;
  focusMode?: boolean;
  onToggleFocusMode?: () => void;
  onExit: () => void;
  onStartMistakesOnly?: (wrongIds: string[]) => void;
  onStartSimilarExtended?: (similarIds: string[], label: string) => void;
}

export const PracticeRunner: React.FC<PracticeRunnerProps> = ({
  sessionKey,
  title,
  subtitle,
  sourceMode,
  partNumber,
  questionIds,
  forceRestart = false,
  shuffleQuestions = false,
  examMode = false,
  timeLimitMinutes,
  focusMode = false,
  onToggleFocusMode,
  onExit,
  onStartMistakesOnly,
  onStartSimilarExtended,
}) => {
  const {
    progress,
    settings,
    updateSettings,
    recordQuestionResult,
    saveActiveSession,
    clearActiveSession,
    finalizePartAttempt,
    requestImmediateCloudSync,
  } = useGame();
  const { isUnitVisible, isFeatureVisible, isGuestMode, user, currentStudent } = useAdmin();
  const { activeGrade } = useGrade();

  const [session, setSession] = useState<ActivePracticeSession>(() => {
    const isAllowedQuestion = (id: string) => {
      if (questionOverlayStore.isHidden(id)) return false;
      const q = getAnyQuestionById(id);
      return Boolean(q && isUnitVisible(q.unitId));
    };

    const isDraftCompatible = (q: QuestionItem | undefined, draft: unknown): boolean => {
      if (!q || draft === undefined || draft === null) return false;
      switch (q.questionType) {
        case 'ColumnSort':
        case 'Matching':
        case 'MultipleBlanks':
        case 'FillMissingLetters':
        case 'ImageNumbering':
        case 'ListeningNumbering':
        case 'ClockSetting':
        case 'ErrorCorrection':
          return typeof draft === 'object' && !Array.isArray(draft);
        case 'WordReorder':
        case 'LetterReorder':
        case 'WordHighlight':
          return Array.isArray(draft);
        default:
          return typeof draft === 'string';
      }
    };

    const buildOptionOrders = (ids: string[], existing: Record<string, string[]> = {}) => {
      const next: Record<string, string[]> = { ...existing };
      ids.forEach((qid) => {
        if (next[qid]) return;
        const q = getAnyQuestionById(qid);
        if (
          q?.options &&
          q.options.length > 1 &&
          q.originalPart < 101 &&
          q.questionType !== 'ReadingTrueFalse' &&
          q.questionType !== 'TrueFalse'
        ) {
          next[qid] = shuffleArray(q.options.map((o) => o.id));
        }
      });
      return next;
    };

    const activeIds = questionIds.filter(isAllowedQuestion);
    const activeSet = new Set(activeIds);

    const saved = !forceRestart ? progress.activeSessions[sessionKey] : undefined;
    if (saved && saved.questionOrder.length > 0) {
      const keptOrder = saved.questionOrder.filter((id) => activeSet.has(id));
      const keptSet = new Set(keptOrder);
      const newlyAddedIds = activeIds.filter((id) => !keptSet.has(id));

      // Filter drafts and checked results so deleted/hidden questions or type-changed questions never corrupt resumed state
      const cleanedDrafts: Record<string, unknown> = {};
      const cleanedChecked: ActivePracticeSession['checkedResults'] = {};
      for (const id of keptOrder) {
        const q = getAnyQuestionById(id);
        const draft = saved.draftAnswers?.[id];
        if (isDraftCompatible(q, draft)) {
          cleanedDrafts[id] = draft;
          if (saved.checkedResults?.[id]) {
            cleanedChecked[id] = saved.checkedResults[id];
          }
        }
      }

      const checkedCountSaved = Object.keys(cleanedChecked).length;
      const orderMatchesActive =
        keptOrder.length === activeIds.length &&
        keptOrder.every((id, idx) => id === activeIds[idx]);

      // If student hasn't submitted any answers in this saved session yet and the bank changed (new questions or updated order),
      // start fresh with the latest bank order so newly added questions appear right away.
      const shouldStartFreshForUpdatedBank =
        !shuffleQuestions &&
        checkedCountSaved === 0 &&
        (newlyAddedIds.length > 0 || !orderMatchesActive);

      if (keptOrder.length > 0 && !shouldStartFreshForUpdatedBank) {
        const mergedOrder =
          newlyAddedIds.length > 0
            ? [...keptOrder, ...(shuffleQuestions ? shuffleArray(newlyAddedIds) : newlyAddedIds)]
            : keptOrder;

        const cleanedOptionOrders: Record<string, string[]> = {};
        for (const id of keptOrder) {
          const q = getAnyQuestionById(id);
          const existingOrder = saved.optionOrders?.[id];
          if (
            q?.options &&
            existingOrder &&
            existingOrder.length === q.options.length &&
            q.options.every((o) => existingOrder.includes(o.id))
          ) {
            cleanedOptionOrders[id] = existingOrder;
          }
        }

        const safeIndex = Math.min(Math.max(0, saved.currentIndex), mergedOrder.length - 1);
        const isTimed = Boolean(examMode || saved.examMode);
        const effectiveMinutes =
          timeLimitMinutes ?? saved.timeLimitMinutes ?? Math.max(15, Math.ceil(mergedOrder.length * 1.4));
        return {
          ...saved,
          title,
          questionOrder: mergedOrder,
          optionOrders: buildOptionOrders(mergedOrder, cleanedOptionOrders),
          currentIndex: safeIndex,
          draftAnswers: cleanedDrafts,
          checkedResults: cleanedChecked,
          examMode: isTimed,
          timeLimitMinutes: isTimed ? effectiveMinutes : undefined,
          examDeadlineAt: isTimed
            ? saved.examDeadlineAt || Date.now() + effectiveMinutes * 60 * 1000
            : undefined,
          flaggedIds: saved.flaggedIds || [],
          updatedAt: Date.now(),
        };
      }
    }

    const orderedIds = shuffleQuestions ? shuffleArray(activeIds) : [...activeIds];
    const optionOrders = buildOptionOrders(orderedIds);
    const now = Date.now();
    const effectiveMinutes =
      timeLimitMinutes ?? Math.max(15, Math.ceil(orderedIds.length * 1.4));

    return {
      sessionKey,
      title,
      sourceMode,
      partNumber,
      questionOrder: orderedIds,
      optionOrders,
      currentIndex: 0,
      draftAnswers: {},
      checkedResults: {},
      startedAt: now,
      updatedAt: now,
      examMode: Boolean(examMode),
      timeLimitMinutes: examMode ? effectiveMinutes : undefined,
      examDeadlineAt: examMode ? now + effectiveMinutes * 60 * 1000 : undefined,
      flaggedIds: [],
    };
  });

  const isExamMode = Boolean(session.examMode);
  const [showSummary, setShowSummary] = useState(false);
  const [showWrongReview, setShowWrongReview] = useState(false);
  const [copiedSessionZalo, setCopiedSessionZalo] = useState(false);
  const [mobilePassageOpen, setMobilePassageOpen] = useState(true);
  const [showQuestionJump, setShowQuestionJump] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [examAutoSubmitted, setExamAutoSubmitted] = useState(false);
  const [elapsedSecondsAtSubmit, setElapsedSecondsAtSubmit] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!session.examMode || !session.examDeadlineAt) return 0;
    return Math.max(0, Math.ceil((session.examDeadlineAt - Date.now()) / 1000));
  });
  const [petMood, setPetMood] = useState<PetMood>('idle');
  const [hintStageByQId, setHintStageByQId] = useState<Record<string, number>>({});
  const [retryAttemptsByQId, setRetryAttemptsByQId] = useState<
    Record<string, { firstResult: GradeResult; firstDraft: unknown }>
  >({});
  const [fixedOnRetryQIds, setFixedOnRetryQIds] = useState<Record<string, boolean>>({});
  const [sessionStreak, setSessionStreak] = useState(0);
  const [comboBanner, setComboBanner] = useState<string | null>(null);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);
  const [reportPanelOpen, setReportPanelOpen] = useState(false);
  const [reportReason, setReportReason] = useState<QuestionReportReason>('WRONG_ANSWER');
  const [reportNote, setReportNote] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportedQIds, setReportedQIds] = useState<Record<string, boolean>>({});
  const [passageHighlightsById, setPassageHighlightsById] = useState<Record<string, number[]>>({});
  const [summaryReviewFilter, setSummaryReviewFilter] = useState<'all' | 'wrong' | 'flagged' | 'correct'>('wrong');
  const [practicePrefs, setPracticePrefs] = useState<PracticeLocalPrefs>(() => loadPracticeLocalPrefs());
  const [showDisplayPopover, setShowDisplayPopover] = useState(false);
  const [manualEliminatedByQId, setManualEliminatedByQId] = useState<Record<string, string[]>>({});
  const [savedTrickyWords, setSavedTrickyWords] = useState<SavedTrickyWord[]>(() => loadSavedTrickyWords());
  const [sessionSavedWordKeys, setSessionSavedWordKeys] = useState<string[]>([]);
  const [autoAdvancePending, setAutoAdvancePending] = useState(false);
  const examSubmittedRef = useRef(false);
  const comboTimerRef = useRef<number | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const handleNextRef = useRef<() => void>(() => {});

  const activeFontScale: 'normal' | 'large' | 'xlarge' = settings.fontScale || 'large';
  const warmPaper = Boolean(settings.eyeComfort);

  const updatePracticePrefs = useCallback((patch: Partial<PracticeLocalPrefs>) => {
    setPracticePrefs((prev) => {
      const next = { ...prev, ...patch };
      savePracticeLocalPrefs(next);
      return next;
    });
  }, []);

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setAutoAdvancePending(false);
  }, []);

  const savedWordKeys = useMemo(
    () => new Set(savedTrickyWords.map((w) => w.word.trim().toLowerCase())),
    [savedTrickyWords]
  );

  const handleToggleSaveWord = useCallback((entry: SavedTrickyWord) => {
    const cleanWord = entry.word.trim();
    if (!cleanWord) return;
    const key = cleanWord.toLowerCase();
    setSavedTrickyWords((prev) => {
      const exists = prev.some((w) => w.word.trim().toLowerCase() === key);
      const next = exists
        ? prev.filter((w) => w.word.trim().toLowerCase() !== key)
        : [{ ...entry, word: cleanWord }, ...prev].slice(0, 120);
      saveTrickyWordsToStorage(next);
      return next;
    });
    setSessionSavedWordKeys((prev) => {
      if (prev.includes(key)) {
        return prev.filter((k) => k !== key);
      }
      return [key, ...prev];
    });
  }, []);

  // Stop active English speech, cancel auto-advance, & close inline report form whenever question changes, summary opens, or student exits
  useEffect(() => {
    soundService.stopSpeaking();
    clearAutoAdvanceTimer();
    setReportPanelOpen(false);
    setReportError(null);
    return () => {
      soundService.stopSpeaking();
    };
  }, [session.currentIndex, showSummary, clearAutoAdvanceTimer]);

  useEffect(() => {
    return () => {
      if (comboTimerRef.current) {
        window.clearTimeout(comboTimerRef.current);
      }
      if (autoAdvanceTimerRef.current) {
        window.clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  // Persist session changes to IndexedDB so reload preserves order, optionOrder, drafts, and exam deadline
  useEffect(() => {
    if (!showSummary && session.questionOrder.length > 0) {
      saveActiveSession(session);
    }
  }, [session, showSummary, saveActiveSession]);

  const partExamples = useMemo(() => {
    if (!partNumber) return [];
    return OFFICIAL_EXAMPLES.filter((ex) => ex.originalPart === partNumber);
  }, [partNumber]);

  const currentQId = session.questionOrder[session.currentIndex];
  const currentQuestion: QuestionItem | undefined = currentQId
    ? getAnyQuestionById(currentQId)
    : undefined;

  const currentPassage = currentQuestion?.passageId
    ? getAnyPassageById(currentQuestion.passageId)
    : undefined;

  // Smart lookahead: gently preload ONLY the next question's illustration(s) during idle time
  // so clicking "Câu tiếp theo" feels instant while keeping initial page load lightweight.
  useEffect(() => {
    if (showSummary) return;
    const nextQId = session.questionOrder[session.currentIndex + 1];
    if (!nextQId) return;
    const nextQuestion = getAnyQuestionById(nextQId);
    if (!nextQuestion) return;

    const candidateUrls: Array<string | null> = [];
    if (nextQuestion.imageAssets?.length) {
      for (const imgId of nextQuestion.imageAssets) {
        candidateUrls.push(resolveIllustrationSrc(imgId));
      }
    }
    if (nextQuestion.options?.length) {
      for (const opt of nextQuestion.options) {
        if (opt.imageAsset) {
          candidateUrls.push(resolveIllustrationSrc(opt.imageAsset));
        }
      }
    }
    if (nextQuestion.matchingPairs?.length) {
      for (const pair of nextQuestion.matchingPairs) {
        if (pair.leftImageAsset) candidateUrls.push(resolveIllustrationSrc(pair.leftImageAsset));
        if (pair.rightImageAsset) candidateUrls.push(resolveIllustrationSrc(pair.rightImageAsset));
      }
    }

    return preloadImageUrls(candidateUrls);
  }, [session.currentIndex, session.questionOrder, showSummary]);

  const currentDraft = currentQId ? session.draftAnswers[currentQId] : undefined;
  const currentResult = currentQId ? session.checkedResults[currentQId] : undefined;

  const totalCount = session.questionOrder.length;
  const checkedCount = Object.keys(session.checkedResults).length;
  const correctCount = Object.values(session.checkedResults).filter((r) => r.isCorrect).length;
  const flaggedSet = useMemo(() => new Set(session.flaggedIds || []), [session.flaggedIds]);
  const answeredDraftCount = useMemo(() => {
    return session.questionOrder.reduce((acc, qid) => {
      const q = getAnyQuestionById(qid);
      if (!q) return acc;
      return hasValidAnswer(q, session.draftAnswers[qid]) ? acc + 1 : acc;
    }, 0);
  }, [session.questionOrder, session.draftAnswers]);

  const isReviewOnlySession = useMemo(
    () => session.questionOrder.every((id) => getAnyQuestionById(id)?.reviewStatus === 'NEEDS_REVIEW'),
    [session.questionOrder]
  );

  const currentHintStage = !isExamMode && currentQId ? hintStageByQId[currentQId] || 0 : 0;
  const currentRetryEntry = !isExamMode && currentQId ? retryAttemptsByQId[currentQId] : undefined;
  const isFixedOnRetry = Boolean(!isExamMode && currentQId && fixedOnRetryQIds[currentQId]);
  const currentHints = useMemo(() => {
    if (!currentQuestion || isExamMode) return null;
    return buildTieredQuestionHints(currentQuestion, session.optionOrders[currentQuestion.id]);
  }, [currentQuestion, isExamMode, session.optionOrders]);

  const activeEliminatedOptionIds = useMemo(() => {
    if (!currentHints || isExamMode || currentResult) return [];
    if (currentHintStage >= 2) return currentHints.eliminatedOptionIdsStage2;
    if (currentHintStage >= 1) return currentHints.eliminatedOptionIdsStage1;
    return [];
  }, [currentHints, isExamMode, currentResult, currentHintStage]);

  const isSameChoiceOnRetry = Boolean(
    currentRetryEntry &&
      typeof currentRetryEntry.firstDraft === 'string' &&
      typeof currentDraft === 'string' &&
      currentQuestion?.options &&
      currentQuestion.options.length > 0 &&
      currentDraft === currentRetryEntry.firstDraft
  );

  const canCheck = currentQuestion
    ? !currentResult && hasValidAnswer(currentQuestion, currentDraft) && !isSameChoiceOnRetry
    : false;

  const triggerComboBanner = (nextStreak: number) => {
    const milestoneMap: Record<number, string> = {
      3: 'Chuỗi 3 câu đúng liên tiếp! Khởi động siêu mượt!',
      5: 'Combo x5! Chiến binh đang vào phom cực đỉnh!',
      8: 'Combo x8! Phản xạ tiếng Anh quá xuất sắc!',
      10: 'Combo x10! Đẳng cấp Đội Chiến Binh!',
      15: 'Combo x15! Chuỗi bất bại ấn tượng!',
      20: 'Combo x20! Huyền thoại chinh phục!',
    };
    const msg = milestoneMap[nextStreak];
    if (!msg) return;
    setComboBanner(msg);
    if (comboTimerRef.current) {
      window.clearTimeout(comboTimerRef.current);
    }
    comboTimerRef.current = window.setTimeout(() => {
      setComboBanner(null);
    }, 3400);
  };

  const handleOpenNextHint = () => {
    if (isExamMode || !currentQId || !currentHints || currentResult) return;
    const nextStage = Math.min(currentHints.maxStages, currentHintStage + 1);
    if (nextStage === currentHintStage) return;
    soundService.playClick();
    setHintStageByQId((prev) => ({ ...prev, [currentQId]: nextStage }));
    // If 50/50 just eliminated the student's currently picked draft option, clear it cleanly
    const nextElim =
      nextStage >= 2 ? currentHints.eliminatedOptionIdsStage2 : currentHints.eliminatedOptionIdsStage1;
    if (
      nextElim.length > 0 &&
      typeof currentDraft === 'string' &&
      nextElim.includes(currentDraft)
    ) {
      setSession((prev) => ({
        ...prev,
        draftAnswers: {
          ...prev.draftAnswers,
          [currentQId]: '',
        },
        updatedAt: Date.now(),
      }));
    }
  };

  const handleGiveUpRetry = () => {
    if (isExamMode || !currentQId || !currentRetryEntry || currentResult) return;
    soundService.playClick();
    setPetMood('encourage');
    setSession((prev) => ({
      ...prev,
      checkedResults: {
        ...prev.checkedResults,
        [currentQId]: currentRetryEntry.firstResult,
      },
      updatedAt: Date.now(),
    }));
  };

  const handleSubmitQuestionReport = async () => {
    if (!currentQuestion || !currentQId) return;
    if (!user || !user.emailVerified) {
      setReportError('Chỉ thành viên đã đăng nhập & xác thực mới gửi được báo câu lỗi cho Admin.');
      return;
    }
    setReportSubmitting(true);
    setReportError(null);
    try {
      const promptObj = getNormalizedQuestionPrompt(currentQuestion);
      const preview = stripFormattingTags(
        promptObj.questionTextEn || currentQuestion.questionText || promptObj.instructionEn
      ).slice(0, 240);
      await submitQuestionReport({
        questionId: currentQuestion.id,
        grade: getQuestionGrade(currentQuestion),
        unitId: currentQuestion.unitId,
        questionType: currentQuestion.questionType,
        questionPreview: preview,
        sessionTitle: title,
        reason: reportReason,
        note: reportNote,
        reporterName: currentStudent?.fullName || user.displayName || user.email || 'Thành viên',
      });
      soundService.playCorrect();
      setReportedQIds((prev) => ({ ...prev, [currentQId]: true }));
      setReportNote('');
      setReportPanelOpen(false);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Không thể gửi báo lỗi lúc này. Vui lòng thử lại sau.'
      );
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleToggleFlag = () => {
    if (!currentQId) return;
    soundService.playClick();
    setSession((prev) => {
      const prevFlags = prev.flaggedIds || [];
      const exists = prevFlags.includes(currentQId);
      return {
        ...prev,
        flaggedIds: exists
          ? prevFlags.filter((id) => id !== currentQId)
          : [...prevFlags, currentQId],
        updatedAt: Date.now(),
      };
    });
  };

  const handleDraftChange = (val: unknown) => {
    if (!currentQId || (!isExamMode && currentResult)) return;
    setSession((prev) => ({
      ...prev,
      draftAnswers: {
        ...prev.draftAnswers,
        [currentQId]: val,
      },
      updatedAt: Date.now(),
    }));
  };

  const handleToggleManualEliminate = (optionId: string) => {
    if (!currentQId || (!isExamMode && currentResult)) return;
    soundService.playClick();
    let becameEliminated = false;
    setManualEliminatedByQId((prev) => {
      const existing = prev[currentQId] || [];
      if (existing.includes(optionId)) {
        return { ...prev, [currentQId]: existing.filter((id) => id !== optionId) };
      }
      becameEliminated = true;
      return { ...prev, [currentQId]: [...existing, optionId] };
    });
    if (becameEliminated && typeof currentDraft === 'string' && currentDraft === optionId) {
      setSession((prev) => ({
        ...prev,
        draftAnswers: {
          ...prev.draftAnswers,
          [currentQId]: '',
        },
        updatedAt: Date.now(),
      }));
    }
  };

  const handleCheck = () => {
    if (isExamMode) return;
    if (!currentQuestion || !currentQId || !canCheck) return;
    const result = gradeQuestion(currentQuestion, currentDraft);
    const isSecondTry = Boolean(retryAttemptsByQId[currentQId]);

    // Practice-only Retry-to-Fix step on 1st wrong attempt (STRICTLY disabled in Exam mode)
    if (!isSecondTry && !result.isCorrect && !result.isSelfReview) {
      soundService.playWrong();
      setPetMood('encourage');
      setSessionStreak(0);
      setComboBanner(null);

      // Record honest 1st-attempt result immediately so mastery & Mistake Notebook stay accurate (never double-recorded)
      if (currentQuestion.reviewStatus === 'APPROVED') {
        recordQuestionResult({
          question: currentQuestion,
          isCorrect: false,
          studentDisplay: result.studentDisplay,
          correctDisplay: result.correctDisplay,
          sessionKey: `${session.sessionKey}:${session.startedAt}`,
        });
        recordSrsReviewOutcome(currentQuestion.id, false);
      }

      setRetryAttemptsByQId((prev) => ({
        ...prev,
        [currentQId]: { firstResult: result, firstDraft: currentDraft },
      }));
      return;
    }

    if (result.isCorrect) {
      soundService.playCorrect();
      if (isSecondTry) {
        setFixedOnRetryQIds((prev) => ({ ...prev, [currentQId]: true }));
        setPetMood('happy');
      } else {
        const nextStreak = sessionStreak + 1;
        setSessionStreak(nextStreak);
        triggerComboBanner(nextStreak);
        const willHitCombo = nextStreak >= 3 && (nextStreak % 5 === 0 || nextStreak === 3);
        setPetMood(willHitCombo ? 'celebrate' : 'happy');
      }
    } else if (result.isSelfReview) {
      soundService.playClick();
      setPetMood('idle');
    } else {
      soundService.playWrong();
      setPetMood('encourage');
      setSessionStreak(0);
      setComboBanner(null);
    }

    // Only record official mastery & mistake notebook on 1st attempt (2nd attempt already recorded on 1st wrong try)
    if (!isSecondTry && currentQuestion.reviewStatus === 'APPROVED') {
      recordQuestionResult({
        question: currentQuestion,
        isCorrect: result.isCorrect,
        studentDisplay: result.studentDisplay,
        correctDisplay: result.correctDisplay,
        sessionKey: `${session.sessionKey}:${session.startedAt}`,
      });
      if (!result.isCorrect || Boolean(progress.mistakes[currentQuestion.id])) {
        recordSrsReviewOutcome(currentQuestion.id, result.isCorrect);
      }
    }

    setSession((prev) => ({
      ...prev,
      checkedResults: {
        ...prev.checkedResults,
        [currentQId]: result,
      },
      updatedAt: Date.now(),
    }));

    // Optional Practice-Mode Auto-Advance on Correct (always cancelable inline)
    if (!isExamMode && result.isCorrect && practicePrefs.autoAdvanceOnCorrect) {
      clearAutoAdvanceTimer();
      setAutoAdvancePending(true);
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        autoAdvanceTimerRef.current = null;
        setAutoAdvancePending(false);
        handleNextRef.current();
      }, 1350);
    }
  };

  const handleSubmitFullExam = useCallback(
    (autoSubmitted = false) => {
      if (examSubmittedRef.current) return;
      examSubmittedRef.current = true;
      setShowSubmitConfirm(false);
      setExamAutoSubmitted(autoSubmitted);
      setElapsedSecondsAtSubmit(Math.max(1, Math.round((Date.now() - session.startedAt) / 1000)));

      const batchResults: ActivePracticeSession['checkedResults'] = {};
      const correctIds: string[] = [];
      const wrongIds: string[] = [];

      for (const qid of session.questionOrder) {
        const q = getAnyQuestionById(qid);
        if (!q) continue;
        const draft = session.draftAnswers[qid];
        const hasAns = hasValidAnswer(q, draft);
        const res = hasAns
          ? gradeQuestion(q, draft)
          : {
              ...gradeQuestion(q, draft),
              isCorrect: false,
              scoreRatio: 0,
              studentDisplay: '(Chưa trả lời)',
            };
        batchResults[qid] = res;

        if (res.isCorrect) {
          correctIds.push(qid);
        } else {
          wrongIds.push(qid);
        }

        if (q.reviewStatus === 'APPROVED') {
          recordQuestionResult({
            question: q,
            isCorrect: res.isCorrect,
            studentDisplay: res.studentDisplay,
            correctDisplay: res.correctDisplay,
            sessionKey: `${session.sessionKey}:${session.startedAt}`,
          });
          if (!res.isCorrect || Boolean(progress.mistakes[q.id])) {
            recordSrsReviewOutcome(q.id, res.isCorrect);
          }
        }
      }

      setSession((prev) => ({
        ...prev,
        checkedResults: batchResults,
        updatedAt: Date.now(),
      }));

      if (partNumber && !isReviewOnlySession) {
        finalizePartAttempt(partNumber, correctIds, wrongIds);
      } else {
        requestImmediateCloudSync();
      }
      clearActiveSession(session.sessionKey);
      soundService.playComplete();
      setShowWrongReview(true);
      setSummaryReviewFilter(wrongIds.length > 0 ? 'wrong' : 'all');
      setShowSummary(true);
    },
    [
      session.startedAt,
      session.questionOrder,
      session.draftAnswers,
      session.sessionKey,
      progress.mistakes,
      partNumber,
      isReviewOnlySession,
      recordQuestionResult,
      finalizePartAttempt,
      requestImmediateCloudSync,
      clearActiveSession,
    ]
  );

  // Live 1-second exam countdown timer (auto-submits cleanly at 00:00)
  useEffect(() => {
    if (!isExamMode || showSummary || !session.examDeadlineAt) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((session.examDeadlineAt! - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left <= 0 && !examSubmittedRef.current) {
        handleSubmitFullExam(true);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isExamMode, showSummary, session.examDeadlineAt, handleSubmitFullExam]);

  const handleNext = () => {
    clearAutoAdvanceTimer();
    soundService.playClick();
    setPetMood('idle');
    if (session.currentIndex < totalCount - 1) {
      setSession((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else if (isExamMode) {
      setShowSubmitConfirm(true);
    } else {
      const correctIds = session.questionOrder.filter((id) => session.checkedResults[id]?.isCorrect);
      const wrongIds = session.questionOrder.filter(
        (id) => session.checkedResults[id] && !session.checkedResults[id].isCorrect
      );
      setElapsedSecondsAtSubmit(Math.max(1, Math.round((Date.now() - session.startedAt) / 1000)));
      if (partNumber && !isReviewOnlySession) {
        finalizePartAttempt(partNumber, correctIds, wrongIds);
      } else {
        requestImmediateCloudSync();
      }
      clearActiveSession(session.sessionKey);
      soundService.playComplete();
      setShowSummary(true);
    }
  };
  handleNextRef.current = handleNext;

  const handlePrev = () => {
    if (session.currentIndex > 0) {
      clearAutoAdvanceTimer();
      soundService.playClick();
      setPetMood('idle');
      setSession((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  const handleJumpToIndex = (idx: number) => {
    clearAutoAdvanceTimer();
    soundService.playClick();
    setPetMood('idle');
    setSession((prev) => ({ ...prev, currentIndex: idx }));
    setShowQuestionJump(false);
  };

  // Global fast desktop keyboard shortcuts (completed: R replay audio, H hint, F flag, G jump grid, ←/→ navigate, Enter check/next, ? help)
  useEffect(() => {
    if (showSummary || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isTypingField = Boolean(
        target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'SELECT' ||
            target.isContentEditable)
      );

      if (e.key === 'Escape') {
        if (
          showShortcutHelp ||
          showDisplayPopover ||
          reportPanelOpen ||
          showQuestionJump ||
          showSubmitConfirm
        ) {
          e.preventDefault();
          setShowShortcutHelp(false);
          setShowDisplayPopover(false);
          setReportPanelOpen(false);
          setShowQuestionJump(false);
          setShowSubmitConfirm(false);
        }
        return;
      }

      if (isTypingField) {
        if (e.key === 'Enter' && !isExamMode && currentResult) {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      const upper = e.key.toUpperCase();

      // ? opens/closes shortcut legend
      if (e.key === '?') {
        e.preventDefault();
        setShowShortcutHelp((v) => !v);
        return;
      }

      // G toggles question map (desktop right sidebar when no passage, otherwise slide-over drawer)
      if (upper === 'G' && (isExamMode || totalCount > 15)) {
        e.preventDefault();
        soundService.playClick();
        if (!currentPassage && typeof window !== 'undefined' && window.innerWidth >= 1024) {
          updatePracticePrefs({ sidebarCollapsed: !practicePrefs.sidebarCollapsed });
        } else {
          setShowQuestionJump((v) => !v);
        }
        return;
      }

      // R replays audio: first let ListeningAudioBar handle real .mp3/.wav or listening script,
      // then fall back to TTS for non-listening questions with speakable prompt text.
      if (upper === 'R' && !currentQuestion.disableSpeaker) {
        const replayEv = new CustomEvent<{ handled: boolean }>(REPLAY_AUDIO_EVENT, {
          detail: { handled: false },
        });
        window.dispatchEvent(replayEv);
        if (replayEv.detail.handled) {
          e.preventDefault();
          return;
        }
        const promptForTts = getNormalizedQuestionPrompt(currentQuestion);
        const speakable = currentQuestion.audioScript || promptForTts.ttsText;
        if (speakable) {
          e.preventDefault();
          soundService.speakEnglish(speakable, 1);
          return;
        }
      }

      // F toggles Flag in Exam mode
      if (upper === 'F' && isExamMode) {
        e.preventDefault();
        handleToggleFlag();
        return;
      }

      // H reveals next tiered hint in Practice mode
      if (upper === 'H' && !isExamMode && !currentResult && currentHints && currentHintStage < currentHints.maxStages) {
        e.preventDefault();
        handleOpenNextHint();
        return;
      }

      const isClockSettingActive = currentQuestion.questionType === 'ClockSetting' && !currentResult;

      if (isExamMode) {
        if (!isClockSettingActive) {
          if (e.key === 'ArrowRight' && session.currentIndex < totalCount - 1) {
            e.preventDefault();
            handleNext();
          } else if (e.key === 'ArrowLeft' && session.currentIndex > 0) {
            e.preventDefault();
            handlePrev();
          }
        }
        if (e.key === 'Enter' && session.currentIndex < totalCount - 1) {
          e.preventDefault();
          handleNext();
        }
        return;
      }

      if (e.key === 'Enter') {
        if (currentResult) {
          e.preventDefault();
          handleNext();
          return;
        }
        if (canCheck) {
          e.preventDefault();
          handleCheck();
        }
      } else if (!isClockSettingActive) {
        if (e.key === 'ArrowRight' && session.currentIndex < totalCount - 1) {
          e.preventDefault();
          handleNext();
        } else if (e.key === 'ArrowLeft' && session.currentIndex > 0) {
          e.preventDefault();
          handlePrev();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleRestartFresh = (withShuffle: boolean) => {
    soundService.playClick();
    examSubmittedRef.current = false;
    const activeIds = questionIds.filter(
      (id) => !questionOverlayStore.isHidden(id) && Boolean(getAnyQuestionById(id))
    );
    const orderedIds = withShuffle ? shuffleArray(activeIds) : [...activeIds];
    const optionOrders: Record<string, string[]> = {};
    orderedIds.forEach((qid) => {
      const q = getAnyQuestionById(qid);
      if (
        q?.options &&
        q.options.length > 1 &&
        q.originalPart < 101 &&
        q.questionType !== 'ReadingTrueFalse' &&
        q.questionType !== 'TrueFalse'
      ) {
        optionOrders[qid] = shuffleArray(q.options.map((o) => o.id));
      }
    });
    const now = Date.now();
    const effectiveMinutes =
      timeLimitMinutes ?? session.timeLimitMinutes ?? Math.max(15, Math.ceil(orderedIds.length * 1.4));
    setSession({
      sessionKey,
      title,
      sourceMode,
      partNumber,
      questionOrder: orderedIds,
      optionOrders,
      currentIndex: 0,
      draftAnswers: {},
      checkedResults: {},
      startedAt: now,
      updatedAt: now,
      examMode: isExamMode,
      timeLimitMinutes: isExamMode ? effectiveMinutes : undefined,
      examDeadlineAt: isExamMode ? now + effectiveMinutes * 60 * 1000 : undefined,
      flaggedIds: [],
    });
    setRemainingSeconds(isExamMode ? effectiveMinutes * 60 : 0);
    setShowSummary(false);
    setShowWrongReview(false);
    setShowSubmitConfirm(false);
    setExamAutoSubmitted(false);
    setElapsedSecondsAtSubmit(null);
    setHintStageByQId({});
    setRetryAttemptsByQId({});
    setFixedOnRetryQIds({});
    setManualEliminatedByQId({});
    setPassageHighlightsById({});
    setSessionSavedWordKeys([]);
    clearAutoAdvanceTimer();
    setSummaryReviewFilter('wrong');
    setSessionStreak(0);
    setComboBanner(null);
    setPetMood('idle');
  };

  if (totalCount === 0 || !currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto quest-card p-8 text-center space-y-4">
        <h2 className="text-2xl font-display font-bold text-slate-900">Chưa có câu hỏi khả dụng</h2>
        <p className="text-slate-600">
          Không tìm thấy câu hỏi nào cho bộ luyện tập này. Vui lòng quay lại và chọn một Part khác.
        </p>
        <button type="button" onClick={onExit} className="btn-3d btn-3d-sky px-6 py-3">
          Quay lại
        </button>
      </div>
    );
  }

  // ===================== SUMMARY CELEBRATION SCREEN =====================
  if (showSummary) {
    const scorePercent = Math.round((correctCount / totalCount) * 100);
    const scoreTenScale = ((correctCount / Math.max(1, totalCount)) * 10).toFixed(1);
    const showTenPointScale = isExamMode || Boolean(partNumber && partNumber >= 101);
    const stars = scorePercent >= 90 ? 3 : scorePercent >= 70 ? 2 : scorePercent >= 40 ? 1 : 0;
    const wrongIds = session.questionOrder.filter((id) => !session.checkedResults[id]?.isCorrect);
    const wrongQuestions = wrongIds
      .map((id) => getAnyQuestionById(id))
      .filter((q): q is QuestionItem => Boolean(q));
    const similarExtended =
      !isReviewOnlySession && wrongQuestions.length > 0
        ? getSimilarExtendedQuestions(wrongQuestions, session.questionOrder, 10)
            .filter((q) => isUnitVisible(q.unitId))
            .slice(0, 5)
        : [];
    const canOpenMistakes = isFeatureVisible('mistakes');
    const canOpenExtended = isFeatureVisible('extended-practice');

    // Compute Weak-Skill Diagnostic Breakdown across the 6 pedagogical skill domains
    const skillMap = new Map<
      SkillDomainId,
      { total: number; correct: number; wrongIds: string[] }
    >();
    for (const qid of session.questionOrder) {
      const q = getAnyQuestionById(qid);
      if (!q) continue;
      const domain = getSkillDomainForQuestion(q);
      const entry = skillMap.get(domain) || { total: 0, correct: 0, wrongIds: [] };
      entry.total += 1;
      if (session.checkedResults[qid]?.isCorrect) {
        entry.correct += 1;
      } else {
        entry.wrongIds.push(qid);
      }
      skillMap.set(domain, entry);
    }

    const skillDiagnostics = Array.from(skillMap.entries())
      .map(([domainId, stat]) => {
        const meta = SKILL_DOMAIN_CATALOG[domainId];
        const pct = Math.round((stat.correct / Math.max(1, stat.total)) * 100);
        const statusLabel = pct < 65 ? 'Cần củng cố' : pct < 85 ? 'Khá' : 'Vững';
        return {
          domainId,
          meta,
          total: stat.total,
          correct: stat.correct,
          wrongIds: stat.wrongIds,
          pct,
          statusLabel,
        };
      })
      .sort((a, b) => a.pct - b.pct);

    const weakestSkill = skillDiagnostics.find((s) => s.pct < 80 && s.wrongIds.length > 0);
    const showDiagnostics = !isReviewOnlySession && (isExamMode || skillDiagnostics.length >= 2);

    return (
      <div className="max-w-3xl mx-auto quest-card p-5 sm:p-7 space-y-5 text-center">
        <div className="flex items-center justify-center gap-4">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-amber-100 text-amber-500">
            <Trophy className="w-9 h-9 sm:w-11 sm:h-11" />
          </div>
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            size={72}
            mood={scorePercent >= 70 ? 'celebrate' : 'encourage'}
          />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {isReviewOnlySession
              ? 'Hoàn thành phiên tự đối chiếu!'
              : isExamMode
                ? 'Phiếu Chấm Điểm Phòng Thi Thử'
                : 'Hoàn thành chặng luyện tập!'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">{title}</p>
          {examAutoSubmitted && (
            <p className="text-xs sm:text-sm font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 inline-block mt-1">
              Hết giờ làm bài · Hệ thống đã tự động nộp bài và chấm điểm.
            </p>
          )}
        </div>

        {isReviewOnlySession ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-base text-amber-900 font-semibold leading-relaxed">
            Phiên này thuộc nhóm <strong>tự đối chiếu</strong> (do đề gốc có lưu ý về hình/ngữ cảnh) nên hệ thống hiển thị đáp án tham khảo và không làm ảnh hưởng đến điểm chuẩn hay Sổ tay câu sai của em.
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3">
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                className={`w-10 h-10 sm:w-11 sm:h-11 ${
                  n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
                }`}
              />
            ))}
          </div>
        )}

        <div className={`grid gap-2.5 sm:gap-3.5 ${elapsedSecondsAtSubmit ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-[#0284C7] tabular-nums">
              {showTenPointScale ? `${scoreTenScale}/10` : `${scorePercent}%`}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
              {showTenPointScale ? 'Điểm thang 10' : 'Tỷ lệ đúng'}
            </div>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-emerald-600 tabular-nums">
              {correctCount}/{totalCount}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">Trả lời đúng</div>
          </div>
          <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-rose-600 tabular-nums">
              {wrongIds.length}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">Cần xem lại</div>
          </div>
          {elapsedSecondsAtSubmit !== null && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-2xl sm:text-3xl font-display font-extrabold text-slate-800 tabular-nums">
                {formatCountdownMMSS(elapsedSecondsAtSubmit)}
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">Thời gian làm</div>
            </div>
          )}
        </div>

        {/* WEAK-SKILL DIAGNOSTIC BREAKDOWN */}
        {showDiagnostics && skillDiagnostics.length > 0 && (
          <div className="text-left rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-display text-base sm:text-lg font-extrabold text-slate-900">
                <BarChart3 className="w-5 h-5 text-[#0284C7] shrink-0" />
                <span>Phân tích kỹ năng chi tiết</span>
              </div>
              <span className="text-xs font-bold text-slate-500">
                Xếp từ kỹ năng cần chú ý nhất
              </span>
            </div>

            <div className="space-y-2.5">
              {skillDiagnostics.map((skill) => {
                const isWeak = skill.pct < 65;
                const isMedium = skill.pct >= 65 && skill.pct < 85;
                return (
                  <div key={skill.domainId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                      <span className="text-slate-800 truncate">{skill.meta.labelVi}</span>
                      <div className="flex items-center gap-2 shrink-0 tabular-nums">
                        <span
                          className={
                            isWeak
                              ? 'text-rose-600 font-extrabold'
                              : isMedium
                                ? 'text-amber-700 font-extrabold'
                                : 'text-emerald-700 font-extrabold'
                          }
                        >
                          {skill.statusLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-slate-700">
                          {skill.correct}/{skill.total} ({skill.pct}%)
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isWeak
                            ? 'bg-rose-500'
                            : isMedium
                              ? 'bg-amber-400'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.max(4, skill.pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {weakestSkill && (
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                    Gợi ý cải thiện kỹ năng yếu nhất: {weakestSkill.meta.labelVi} ({weakestSkill.pct}%)
                  </div>
                  <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                    {weakestSkill.meta.tipVi}
                  </p>
                </div>
                {onStartMistakesOnly && (canOpenMistakes || isGuestMode) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onStartMistakesOnly(weakestSkill.wrongIds);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Target className="w-4 h-4 shrink-0" />
                    <span>Luyện {weakestSkill.wrongIds.length} câu {weakestSkill.meta.shortLabelVi}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed">
          {isReviewOnlySession
            ? 'Em có thể làm lại bất kỳ lúc nào để ghi nhớ kiến thức ngữ pháp và từ vựng của phần này.'
            : wrongIds.length > 0
              ? 'Các câu làm sai đã được lưu vào Sổ tay câu sai và xếp lịch ôn theo chu kỳ. Sửa lại ngay giúp em nhớ lâu gấp đôi!'
              : 'Xuất sắc! Em đã vượt qua toàn bộ câu hỏi một cách hoàn hảo!'}
        </p>

        {/* Prominent, Friendly Instant Mistake Review Nudge */}
        {!isReviewOnlySession &&
          wrongIds.length > 0 &&
          onStartMistakesOnly &&
          (canOpenMistakes || isGuestMode) && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 sm:p-5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="space-y-1 min-w-0">
                <div className="font-display text-base sm:text-lg font-extrabold text-amber-950">
                  Ôn ngay {wrongIds.length} câu vừa làm sai (~
                  {Math.max(1, Math.ceil(wrongIds.length * 0.5))} phút)
                </div>
                <p className="text-xs sm:text-sm font-semibold text-amber-900/90 leading-snug">
                  Sửa đúng ngay khi vừa xem giải thích để xóa lỗi sai và nhận lại +5 XP mỗi câu!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onStartMistakesOnly(wrongIds);
                }}
                className={
                  canOpenMistakes
                    ? 'min-h-[48px] w-full sm:w-auto px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0'
                    : 'min-h-[48px] w-full sm:w-auto px-5 py-3 rounded-xl bg-white border-2 border-slate-200 hover:border-sky-300 text-slate-700 font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0'
                }
              >
                {canOpenMistakes ? (
                  <RotateCcw className="w-4 h-4 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>Ôn ngay {wrongIds.length} câu sai</span>
              </button>
            </div>
          )}

        {!isReviewOnlySession && (() => {
          const allSummaryEntries = session.questionOrder
            .map((qid, idx) => {
              const q = getAnyQuestionById(qid);
              if (!q) return null;
              const res = session.checkedResults[qid];
              const isCorrect = Boolean(res?.isCorrect);
              const isFlagged = flaggedSet.has(qid);
              return { qid, idx, q, res, isCorrect, isFlagged };
            })
            .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

          const flaggedEntries = allSummaryEntries.filter((e) => e.isFlagged);
          const correctEntries = allSummaryEntries.filter((e) => e.isCorrect);
          const wrongEntries = allSummaryEntries.filter((e) => !e.isCorrect);
          const wrongAndFlaggedIds = Array.from(
            new Set([...wrongIds, ...flaggedEntries.map((e) => e.qid)])
          );
          const showCombinedPracticeBtn =
            flaggedEntries.length > 0 &&
            wrongAndFlaggedIds.length > wrongIds.length &&
            onStartMistakesOnly &&
            (canOpenMistakes || isGuestMode);

          const activeFilter =
            summaryReviewFilter === 'flagged' && flaggedEntries.length === 0
              ? 'all'
              : summaryReviewFilter === 'wrong' && wrongEntries.length === 0
                ? 'all'
                : summaryReviewFilter;

          const filteredEntries =
            activeFilter === 'wrong'
              ? wrongEntries
              : activeFilter === 'flagged'
                ? flaggedEntries
                : activeFilter === 'correct'
                  ? correctEntries
                  : allSummaryEntries;

          return (
            <div className="space-y-3 text-left">
              {showCombinedPracticeBtn && (
                <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-xs sm:text-sm font-bold text-indigo-950">
                    Em có <strong className="text-amber-700">{flaggedEntries.length} câu đã đánh dấu xem lại</strong> trong lúc thi. Muốn luyện lại cả câu sai lẫn câu phân vân không?
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onStartMistakesOnly(wrongAndFlaggedIds);
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Flag className="w-4 h-4 shrink-0" />
                    <span>Ôn {wrongAndFlaggedIds.length} câu sai &amp; đánh dấu</span>
                  </button>
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={showWrongReview}
                  onClick={() => {
                    soundService.playClick();
                    setShowWrongReview((prev) => !prev);
                  }}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-sm sm:text-base font-extrabold text-slate-800 hover:bg-slate-100/80 cursor-pointer transition-colors"
                >
                  <span>
                    {isExamMode
                      ? `Xem lại trọn vẹn bài thi (${totalCount} câu · ${wrongEntries.length} sai)`
                      : `Xem chi tiết đáp án & giải thích (${totalCount} câu)`}
                  </span>
                  {showWrongReview ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>

                {showWrongReview && (
                  <div className="border-t border-slate-200/80 bg-white">
                    {/* Filter Tabs */}
                    <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center gap-1.5">
                      {wrongEntries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSummaryReviewFilter('wrong')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                            activeFilter === 'wrong'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-rose-700 hover:bg-rose-50'
                          }`}
                        >
                          Câu sai ({wrongEntries.length})
                        </button>
                      )}
                      {flaggedEntries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSummaryReviewFilter('flagged')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            activeFilter === 'flagged'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-amber-800 hover:bg-amber-50'
                          }`}
                        >
                          <Flag className="w-3 h-3" />
                          <span>Đã đánh dấu ({flaggedEntries.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSummaryReviewFilter('correct')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                          activeFilter === 'correct'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        Câu đúng ({correctEntries.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSummaryReviewFilter('all')}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                          activeFilter === 'all'
                            ? 'bg-[#0284C7] text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        Tất cả ({allSummaryEntries.length})
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200/80 max-h-[420px] overflow-y-auto">
                      {filteredEntries.map(({ q, idx, res, isCorrect, isFlagged }) => {
                        const hasSmartDiff =
                          Boolean(res && !isCorrect) &&
                          Boolean(
                            computeSmartAnswerDiff(
                              res!.studentDisplay,
                              res!.correctDisplay,
                              q.questionType
                            )
                          );
                        const promptObj = getNormalizedQuestionPrompt(q);
                        return (
                          <div key={q.id} className="p-3.5 sm:p-4 space-y-2 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums ${
                                    isCorrect
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-rose-100 text-rose-700'
                                  }`}
                                >
                                  Câu {idx + 1} · {isCorrect ? 'Đúng' : 'Sai'}
                                </span>
                                {isFlagged && (
                                  <span className="px-2 py-0.5 rounded-lg text-[11px] font-extrabold bg-amber-100 text-amber-900 inline-flex items-center gap-1">
                                    <Flag className="w-3 h-3 fill-amber-500 text-amber-600" />
                                    Đã đánh dấu
                                  </span>
                                )}
                                <span className="text-[11px] font-bold text-slate-500">
                                  {formatUnitLabel(q.unitId)}
                                </span>
                              </div>
                            </div>

                            <div className="font-bold text-slate-900">
                              {renderFormattedText(
                                promptObj.questionTextEn || promptObj.instructionEn
                              )}
                            </div>

                            {res && (
                              isCorrect ? (
                                <div className="text-xs sm:text-sm font-semibold text-emerald-700">
                                  Đáp án của em: <strong>{renderFormattedText(res.studentDisplay)}</strong>
                                </div>
                              ) : hasSmartDiff ? (
                                <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-2.5">
                                  <SmartAnswerDiff
                                    studentDisplay={res.studentDisplay}
                                    correctDisplay={res.correctDisplay}
                                    questionType={q.questionType}
                                    isSelfReview={res.isSelfReview}
                                    compact
                                  />
                                </div>
                              ) : (
                                <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs sm:text-sm font-semibold">
                                  <span className="text-rose-700">
                                    Em chọn: <strong>{renderFormattedText(res.studentDisplay)}</strong>
                                  </span>
                                  <span className="text-emerald-700">
                                    Đáp án đúng: <strong>{renderFormattedText(res.correctDisplay)}</strong>
                                  </span>
                                </div>
                              )
                            )}

                            {q.audioScript && (
                              <div className="rounded-xl bg-sky-50/80 border border-sky-200/80 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                                <div>
                                  <span className="font-extrabold text-[#0284C7]">Lời thoại: </span>
                                  <span className="font-semibold text-slate-700">{q.audioScript}</span>
                                </div>
                                {!q.disableSpeaker && (
                                  <button
                                    type="button"
                                    onClick={() => soundService.speakEnglish(q.audioScript!, 0.9)}
                                    className="w-7 h-7 rounded-lg bg-white border border-sky-200 text-[#0284C7] hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer"
                                    title="Nghe lại lời thoại"
                                    aria-label="Nghe lại lời thoại"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}

                            {q.explanationVi && (
                              <p className="text-xs font-medium text-slate-600 leading-relaxed">
                                {q.grammarPoint && (
                                  <strong className="text-[#0284C7] mr-1">[{q.grammarPoint}]</strong>
                                )}
                                {q.explanationVi}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* Tricky Words Bookmarked During This Session */}
        {(() => {
          const sessionKeySet = new Set(sessionSavedWordKeys);
          const sessionPinnedWords = savedTrickyWords.filter((w) =>
            sessionKeySet.has(w.word.trim().toLowerCase())
          );
          if (sessionPinnedWords.length === 0) return null;
          return (
            <div className="text-left rounded-2xl border border-amber-200 bg-amber-50/70 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display text-base sm:text-lg font-extrabold text-amber-950">
                  <BookmarkCheck className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>Từ khó đã ghim trong buổi học ({sessionPinnedWords.length})</span>
                </div>
                <span className="text-[11px] font-bold text-amber-800">
                  Bấm loa để ôn đọc lại
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {sessionPinnedWords.map((item) => (
                  <div
                    key={item.word.toLowerCase()}
                    className="rounded-xl bg-white border border-amber-200/90 px-3 py-2.5 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                          {item.word}
                        </span>
                        {item.ipa && (
                          <span className="text-xs font-mono text-slate-500">{item.ipa}</span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-700 leading-snug">
                        {item.meaningVi}
                      </p>
                      {item.unitLabel && (
                        <div className="text-[11px] font-bold text-slate-400">{item.unitLabel}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(item.word, 0.9)}
                        className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 text-[#0369A1] hover:bg-sky-100 flex items-center justify-center cursor-pointer"
                        title={`Nghe phát âm "${item.word}"`}
                        aria-label={`Nghe phát âm ${item.word}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          handleToggleSaveWord(item);
                        }}
                        className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        title="Bỏ ghim từ này"
                        aria-label={`Bỏ ghim từ ${item.word}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-2">
          {!isReviewOnlySession && (
            <button
              type="button"
              onClick={async () => {
                soundService.playClick();
                const weakUnitLabels = Array.from(
                  new Set(wrongQuestions.map((wq) => formatUnitLabel(wq.unitId)))
                ).slice(0, 3);
                const text = buildSessionZaloSummary({
                  studentName: currentStudent?.fullName || user?.displayName || 'Chiến binh Đội Chiến binh',
                  className: currentStudent?.className || `Lớp ${activeGrade}`,
                  grade: activeGrade,
                  sessionTitle: title,
                  correctCount,
                  totalCount,
                  wrongCount: wrongIds.length,
                  weakUnitLabels,
                  partNumber,
                });
                const ok = await copyTextToClipboard(text);
                if (ok) {
                  setCopiedSessionZalo(true);
                  window.setTimeout(() => setCopiedSessionZalo(false), 4000);
                }
              }}
              className={`min-h-[48px] px-5 py-3 rounded-2xl font-display font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
                copiedSessionZalo
                  ? 'bg-emerald-600 border-emerald-700 text-white'
                  : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-[#0369A1]'
              }`}
            >
              {copiedSessionZalo ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Đã chép · Dán vào Zalo!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Chép kết quả gửi Zalo</span>
                </>
              )}
            </button>
          )}
          {similarExtended.length > 0 &&
            onStartSimilarExtended &&
            (canOpenExtended || isGuestMode) && (
              <button
                type="button"
                onClick={() =>
                  onStartSimilarExtended(
                    similarExtended.map((q) => q.id),
                    title
                  )
                }
                className={
                  canOpenExtended
                    ? 'btn-3d btn-3d-green min-h-[48px] px-5 py-3 text-sm sm:text-base'
                    : 'min-h-[48px] px-5 py-3 rounded-2xl bg-slate-100 border-2 border-slate-200 hover:border-sky-300 text-slate-600 font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer'
                }
              >
                {canOpenExtended ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                Luyện thêm {similarExtended.length} câu tương tự
              </button>
            )}
          <button
            type="button"
            onClick={() => handleRestartFresh(Boolean(shuffleQuestions))}
            className="btn-3d btn-3d-purple min-h-[48px] px-5 py-3 text-sm sm:text-base"
          >
            <RotateCcw className="w-4 h-4" />
            Luyện lại từ đầu
          </button>
          <button type="button" onClick={onExit} className="btn-3d btn-3d-sky min-h-[48px] px-6 py-3 text-sm sm:text-base">
            Quay về
          </button>
        </div>
      </div>
    );
  }

  const normalizedPrompt = getNormalizedQuestionPrompt(currentQuestion);
  const progressPercent = Math.round(((session.currentIndex + 1) / Math.max(1, totalCount)) * 100);

  const mockMeta =
    currentQuestion.originalPart >= 101 ? getMockExamMeta(currentQuestion.originalPart) : undefined;

  const currentQuestionGrade = getQuestionGrade(currentQuestion);
  const sourceReferenceText =
    currentQuestion.originalPart >= 101
      ? mockMeta?.examPhase === 'midterm'
        ? `Bộ đề ôn Giữa HK2 · ${mockMeta.title} – Câu ${currentQuestion.originalQuestionNumber}/${mockMeta.totalQuestions} (thang 10 điểm)`
        : `Bộ đề kiểm tra ${mockMeta?.semester === 'hk2' ? 'Cuối HK2' : 'Cuối HK1'} · Mã đề ${currentQuestion.originalPart} – Câu ${currentQuestion.originalQuestionNumber}/${mockMeta?.totalQuestions ?? 25}${mockMeta?.structureRows ? ' (thang 10 điểm)' : ' (0.4 điểm/câu)'}`
      : currentQuestion.sourceType === 'OFFICIAL_OUTLINE'
        ? `Đề cương chính thức · Phần ${currentQuestion.originalPart} – Câu ${currentQuestion.originalQuestionNumber} · Trang ${currentQuestion.sourcePage}`
        : currentQuestion.workbookPart
          ? `Bài tập Global Success ${currentQuestionGrade}${currentQuestion.exerciseLabel ? ` · ${currentQuestion.exerciseLabel}` : ''} · Trang ${currentQuestion.sourcePage}`
          : `Luyện mở rộng SGK Global Success ${currentQuestionGrade} · Trang ${currentQuestion.sourcePage}`;

  const difficultyLabel =
    currentQuestion.sourceType !== 'OFFICIAL_OUTLINE' && !currentQuestion.workbookPart
      ? currentQuestion.difficulty === 1
        ? 'Cơ bản'
        : currentQuestion.difficulty === 2
          ? 'Vận dụng'
          : 'Nâng cao'
      : null;

  const isLowTime = isExamMode && remainingSeconds <= 300 && remainingSeconds > 60;
  const isCriticalTime = isExamMode && remainingSeconds <= 60;
  const isCurrentFlagged = currentQId ? flaggedSet.has(currentQId) : false;
  const unansweredExamCount = Math.max(0, totalCount - answeredDraftCount);
  const hasQuestionMap = isExamMode || totalCount > 15;
  const showDesktopSidebar = hasQuestionMap && !currentPassage && !practicePrefs.sidebarCollapsed;

  return (
    <div
      className={`${
        showDesktopSidebar ? 'max-w-7xl' : 'max-w-5xl'
      } mx-auto space-y-3.5 sm:space-y-4 transition-[max-width] duration-200`}
    >
      {/* Compact Top Session Bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onExit}
          className="btn-3d btn-3d-surface min-h-[44px] px-3 sm:px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Thoát</span>
        </button>

        <div className="text-center flex-1 min-w-0">
          <h1 className="text-base sm:text-xl font-display font-extrabold text-slate-900 leading-tight truncate">
            {title}
          </h1>
          <div className="text-xs sm:text-sm text-slate-600 font-bold mt-0.5 tabular-nums flex items-center justify-center gap-1.5 sm:gap-2">
            <span>
              Câu {session.currentIndex + 1}/{totalCount}
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Đã làm {isExamMode ? answeredDraftCount : checkedCount}/{totalCount}
            </span>
            {isExamMode && flaggedSet.size > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-amber-700">Đánh dấu {flaggedSet.size}</span>
              </>
            )}
            {!isExamMode && subtitle && (
              <>
                <span aria-hidden="true" className="hidden sm:inline text-slate-300">
                  ·
                </span>
                <span className="hidden sm:inline truncate max-w-[220px] text-slate-500 font-semibold">
                  {subtitle}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Workspace Comfort Controls (Font scale, Warm paper, Auto-advance) */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowDisplayPopover((v) => !v);
            }}
            aria-expanded={showDisplayPopover}
            title="Chỉnh cỡ chữ, nền giấy dịu mắt & tự chuyển câu"
            className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              showDisplayPopover || warmPaper || practicePrefs.autoAdvanceOnCorrect
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0369A1]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">Hiển thị</span>
          </button>

          {/* Desktop Keyboard Shortcut Help Toggle */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowShortcutHelp((v) => !v);
            }}
            aria-expanded={showShortcutHelp}
            title="Xem phím tắt máy tính (phím ?)"
            className={`hidden sm:inline-flex min-h-[42px] px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold items-center gap-1.5 transition-colors cursor-pointer ${
              showShortcutHelp
                ? 'bg-sky-50 border-[#0284C7] text-[#0369A1]'
                : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0369A1]'
            }`}
          >
            <Keyboard className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">Phím tắt</span>
          </button>

          {/* Focus Mode Toggle (hide/show outer Header & Footer) */}
          {onToggleFocusMode && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onToggleFocusMode();
              }}
              aria-pressed={focusMode}
              title={focusMode ? 'Hiện thanh menu trên & dưới' : 'Bật Chế độ Tập trung (ẩn menu ngoài)'}
              className={`min-h-[42px] px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                focusMode
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-800 hover:bg-indigo-100'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
              }`}
            >
              {focusMode ? (
                <Minimize2 className="w-4 h-4 shrink-0" />
              ) : (
                <Maximize2 className="w-4 h-4 shrink-0" />
              )}
              <span className="hidden xl:inline">{focusMode ? 'Đang tập trung' : 'Tập trung'}</span>
            </button>
          )}

          {isExamMode ? (
            <div
              role="timer"
              aria-live="off"
              className={`min-h-[44px] px-3 sm:px-3.5 py-1.5 rounded-xl border-2 font-display font-extrabold text-sm sm:text-base tabular-nums inline-flex items-center gap-1.5 ${
                isCriticalTime
                  ? 'bg-rose-50 border-rose-400 text-rose-700'
                  : isLowTime
                    ? 'bg-amber-50 border-amber-400 text-amber-800'
                    : 'bg-sky-50 border-sky-200 text-[#0369A1]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatCountdownMMSS(remainingSeconds)}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              {sessionStreak >= 2 && (
                <div
                  title={`Chuỗi ${sessionStreak} câu đúng liên tiếp trong phiên này`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-display font-extrabold text-xs sm:text-sm shadow-sm tabular-nums animate-bounce"
                  style={{ animationIterationCount: 1, animationDuration: '450ms' }}
                >
                  <Flame className="w-4 h-4 fill-yellow-200 text-yellow-100 shrink-0" />
                  <span>x{sessionStreak}</span>
                </div>
              )}
              <PetBadge
                petId={progress.petId}
                petAccessoryId={progress.petAccessoryId}
                size={44}
                mood={petMood}
              />
            </div>
          )}
        </div>
      </div>

      {/* Inline Workspace Comfort Panel (Cỡ chữ, Giấy kem dịu mắt, Tự chuyển câu) */}
      {showDisplayPopover && (
        <div
          className={`rounded-2xl border-2 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 ${
            warmPaper
              ? 'bg-[#FBF7EE] border-[#DFD4BC]'
              : 'bg-white border-sky-200 shadow-xs'
          }`}
        >
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {/* Font scale segmented control */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-600">Cỡ chữ:</span>
              <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
                {(
                  [
                    { id: 'normal', label: 'A− Chuẩn' },
                    { id: 'large', label: 'A Lớn' },
                    { id: 'xlarge', label: 'A+ Rất lớn' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateSettings({ fontScale: opt.id });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                      activeFontScale === opt.id
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Warm eye-comfort paper toggle */}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                updateSettings({ eyeComfort: !warmPaper });
              }}
              aria-pressed={warmPaper}
              className={`min-h-[34px] px-3 py-1 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                warmPaper
                  ? 'bg-amber-100 border-amber-400 text-amber-950'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-300'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full border ${
                  warmPaper ? 'bg-[#E9D8B4] border-amber-600' : 'bg-white border-slate-300'
                }`}
              />
              <span>Nền giấy dịu mắt: {warmPaper ? 'Bật' : 'Tắt'}</span>
            </button>

            {/* Practice-only Auto-advance toggle */}
            {!isExamMode && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  const nextVal = !practicePrefs.autoAdvanceOnCorrect;
                  updatePracticePrefs({ autoAdvanceOnCorrect: nextVal });
                  if (!nextVal) clearAutoAdvanceTimer();
                }}
                aria-pressed={practicePrefs.autoAdvanceOnCorrect}
                className={`min-h-[34px] px-3 py-1 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  practicePrefs.autoAdvanceOnCorrect
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-emerald-300'
                }`}
              >
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Tự chuyển câu khi đúng: {practicePrefs.autoAdvanceOnCorrect ? 'Bật' : 'Tắt'}
                </span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowDisplayPopover(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Đóng bảng tùy chỉnh hiển thị"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Live Combo Milestone Micro-Banner (Practice Mode visual motivation) */}
      {!isExamMode && comboBanner && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border-2 border-amber-300 px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold text-amber-950 shadow-xs">
          <Flame className="w-4 h-4 text-orange-500 fill-amber-400 shrink-0" />
          <span>{comboBanner}</span>
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
        </div>
      )}

      {/* Sleek Inline Desktop Keyboard Shortcut Legend */}
      {showShortcutHelp && (
        <div className="rounded-2xl bg-slate-900 text-slate-100 p-4 shadow-lg border border-slate-700 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-display font-extrabold text-sm text-sky-300">
              <Keyboard className="w-4 h-4" />
              <span>Phím tắt & mẹo thao tác nhanh trên máy tính</span>
            </div>
            <button
              type="button"
              onClick={() => setShowShortcutHelp(false)}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Đóng bảng phím tắt"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-semibold">
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">A–D / 1–4</kbd>
              <span className="text-slate-200">Chọn đáp án</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">Enter</kbd>
              <span className="text-slate-200">{isExamMode ? 'Sang câu tiếp' : 'Kiểm tra / Tiếp'}</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">← / →</kbd>
              <span className="text-slate-200">Chuyển câu</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">R</kbd>
              <span className="text-slate-200">Nghe lại audio</span>
            </div>
            {!isExamMode ? (
              <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-amber-300 font-mono text-[11px]">H</kbd>
                <span className="text-slate-200">Mở gợi ý từng nấc</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-amber-300 font-mono text-[11px]">F</kbd>
                <span className="text-slate-200">Đánh dấu xem lại</span>
              </div>
            )}
            {hasQuestionMap && (
              <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">G</kbd>
                <span className="text-slate-200">Ẩn / mở phiếu câu hỏi</span>
              </div>
            )}
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">Chuột phải</kbd>
              <span className="text-slate-200">Gạch bỏ phương án sai</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/80 rounded-xl px-2.5 py-2">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-700 text-white font-mono text-[11px]">?</kbd>
              <span className="text-slate-200">Ẩn / hiện bảng này</span>
            </div>
          </div>
        </div>
      )}

      {/* Inline Smart Pre-Submit Exam Review Banner (zero window.confirm) */}
      {isExamMode && showSubmitConfirm && (() => {
        const unansweredExamIndices: number[] = [];
        const flaggedExamIndices: number[] = [];
        session.questionOrder.forEach((qid, idx) => {
          const q = getAnyQuestionById(qid);
          if (q && !hasValidAnswer(q, session.draftAnswers[qid])) {
            unansweredExamIndices.push(idx);
          }
          if (flaggedSet.has(qid)) {
            flaggedExamIndices.push(idx);
          }
        });

        const jumpToQuestion = (idx: number) => {
          soundService.playClick();
          setPetMood('idle');
          setSession((prev) => ({ ...prev, currentIndex: idx }));
          setShowSubmitConfirm(false);
        };

        return (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 space-y-3 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-display text-base font-extrabold text-amber-950">
                  Rà soát trước khi nộp bài thi thử
                </div>
                <p className="text-xs sm:text-sm font-semibold text-amber-900">
                  Đã trả lời <strong>{answeredDraftCount}/{totalCount}</strong> câu
                  {unansweredExamCount > 0 ? ` · Còn ${unansweredExamCount} câu chưa làm` : ''}
                  {flaggedSet.size > 0 ? ` · ${flaggedSet.size} câu đánh dấu xem lại` : ''}.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowSubmitConfirm(false);
                  }}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-xs sm:text-sm font-extrabold text-slate-700 hover:bg-amber-100/50 cursor-pointer whitespace-nowrap"
                >
                  Quay lại làm tiếp
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitFullExam(false)}
                  className="btn-3d btn-3d-green min-h-[42px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  Chấm điểm ngay
                </button>
              </div>
            </div>

            {unansweredExamIndices.length === 0 && flaggedExamIndices.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs sm:text-sm font-bold text-emerald-800">
                Tuyệt vời! Em đã trả lời đủ tất cả {totalCount} câu và không còn câu đánh dấu xem lại.
              </div>
            ) : (
              <div className="space-y-2.5 pt-2 border-t border-amber-200/80">
                {unansweredExamIndices.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-extrabold text-rose-700">
                      Câu chưa làm ({unansweredExamIndices.length}) — bấm để nhảy thẳng tới câu:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {unansweredExamIndices.map((idx) => (
                        <button
                          key={`unanswered-${idx}`}
                          type="button"
                          onClick={() => jumpToQuestion(idx)}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border-2 border-rose-300 hover:bg-rose-50 text-rose-700 text-xs font-extrabold tabular-nums cursor-pointer"
                        >
                          Câu {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {flaggedExamIndices.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-extrabold text-amber-900">
                      Câu đã đánh dấu xem lại ({flaggedExamIndices.length}) — bấm để kiểm tra lại:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {flaggedExamIndices.map((idx) => (
                        <button
                          key={`flagged-${idx}`}
                          type="button"
                          onClick={() => jumpToQuestion(idx)}
                          className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border-2 border-amber-400 hover:bg-amber-100 text-amber-900 text-xs font-extrabold inline-flex items-center gap-1 tabular-nums cursor-pointer"
                        >
                          <Flag className="w-3 h-3 fill-amber-500 text-amber-600" />
                          <span>Câu {idx + 1}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })()}

      {/* Adaptive Progress Track & Question Map Trigger */}
      {!hasQuestionMap ? (
        <ShortNumberedProgressStrip
          questionOrder={session.questionOrder}
          currentIndex={session.currentIndex}
          checkedResults={session.checkedResults}
          onSelectIndex={handleJumpToIndex}
        />
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300"
              style={{
                width: `${
                  isExamMode
                    ? Math.round((answeredDraftCount / Math.max(1, totalCount)) * 100)
                    : progressPercent
                }%`,
              }}
            />
          </div>

          {/* Mobile/Tablet or Reading-Passage Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setShowQuestionJump(true);
            }}
            aria-expanded={showQuestionJump}
            className={`${
              !currentPassage ? 'lg:hidden' : ''
            } min-h-[36px] px-3 py-1 rounded-xl bg-white border-2 border-slate-200 text-xs font-extrabold text-[#0369A1] hover:border-sky-300 hover:bg-sky-50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0`}
          >
            <Grid2x2 className="w-3.5 h-3.5" />
            <span>{isExamMode ? 'Phiếu câu hỏi' : 'Danh sách câu'}</span>
          </button>

          {/* Desktop Re-open Sidebar Button when collapsed (and no Reading Passage) */}
          {!currentPassage && practicePrefs.sidebarCollapsed && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                updatePracticePrefs({ sidebarCollapsed: false });
              }}
              title="Hiện cột phiếu câu hỏi bên phải (phím G)"
              className="hidden lg:inline-flex min-h-[36px] px-3 py-1 rounded-xl bg-white border-2 border-slate-200 text-xs font-extrabold text-[#0369A1] hover:border-sky-300 hover:bg-sky-50 items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              <span>Hiện phiếu câu hỏi</span>
            </button>
          )}
        </div>
      )}

      {/* Pre-filled Example banner (Part 4 Clock & Part 19 MSICU => MUSIC, never graded) */}
      {partExamples.length > 0 && session.currentIndex === 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center gap-4">
          {partExamples[0].clockData && (
            <ClockSVG
              hour={partExamples[0].clockData.hour}
              minute={partExamples[0].clockData.minute}
              interactive={false}
              size={96}
            />
          )}
          {partExamples[0].letterTiles && !partExamples[0].clockData && (
            <div className="flex items-center gap-1.5 shrink-0">
              {partExamples[0].letterTiles.map((ch, idx) => (
                <span
                  key={idx}
                  className="w-9 h-9 rounded-lg bg-white border-2 border-amber-300 text-amber-900 font-display font-extrabold text-base flex items-center justify-center"
                >
                  {ch}
                </span>
              ))}
            </div>
          )}
          <div className="space-y-0.5 text-center sm:text-left">
            <div className="text-xs font-extrabold text-amber-800">
              Example (Ví dụ mẫu · Không tính điểm)
            </div>
            <div className="text-base font-display font-bold text-slate-900">
              {partExamples[0].questionText}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{partExamples[0].explanationVi}</p>
          </div>
        </div>
      )}

      {/* Main Workspace: Adaptive 2-Column with Sticky Question Map (Desktop, no passage) OR Reading Split / Single Card */}
      <div className={showDesktopSidebar ? 'flex items-start gap-5' : ''}>
        <div className={showDesktopSidebar ? 'flex-1 min-w-0' : ''}>
          <div className={currentPassage ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : ''}>
            {currentPassage && (
              <InteractivePassagePanel
                passage={currentPassage}
                unitId={currentQuestion.unitId}
                isExamMode={isExamMode}
                mobileOpen={mobilePassageOpen}
                onToggleMobileOpen={() => setMobilePassageOpen((v) => !v)}
                highlightedLineIndices={passageHighlightsById[currentPassage.id] || []}
                onToggleHighlightLine={(lineIndex) => {
                  setPassageHighlightsById((prev) => {
                    const cur = new Set(prev[currentPassage.id] || []);
                    if (cur.has(lineIndex)) cur.delete(lineIndex);
                    else cur.add(lineIndex);
                    return { ...prev, [currentPassage.id]: Array.from(cur) };
                  });
                }}
                onClearHighlights={() => {
                  setPassageHighlightsById((prev) => ({
                    ...prev,
                    [currentPassage.id]: [],
                  }));
                }}
                warmPaper={warmPaper}
                fontScale={activeFontScale}
                savedWordKeys={savedWordKeys}
                onToggleSaveWord={handleToggleSaveWord}
              />
            )}

            <div className={currentPassage ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
              <div
                className={`quest-card p-5 sm:p-6 md:p-7 space-y-5 ${
                  warmPaper ? '!bg-[#FBF7EE] !border-[#E2D7BE]' : ''
                }`}
              >
            {/* Tier 1: Single Clean English Task Instruction Strip + Subtle Admin Report Trigger */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="text-sm sm:text-base font-extrabold text-[#0369A1] leading-snug">
                {normalizedPrompt.instructionEn}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {(difficultyLabel || currentQuestion.reviewStatus === 'NEEDS_REVIEW') && (
                  <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    {difficultyLabel && <span>{difficultyLabel}</span>}
                    {difficultyLabel && currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                      <span aria-hidden="true">·</span>
                    )}
                    {currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                      <span className="text-amber-700">Tự đối chiếu</span>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    clearAutoAdvanceTimer();
                    setReportError(null);
                    setReportPanelOpen((v) => !v);
                  }}
                  title="Báo câu này cần Admin kiểm tra lại (đáp án, chính tả, hình/audio)"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    reportedQIds[currentQId]
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : reportPanelOpen
                        ? 'bg-rose-50 border-rose-300 text-rose-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700'
                  }`}
                >
                  {reportedQIds[currentQId] ? (
                    <>
                      <Check className="w-3.5 h-3.5 shrink-0" />
                      <span>Đã báo Admin</span>
                    </>
                  ) : (
                    <>
                      <MessageSquareWarning className="w-3.5 h-3.5 shrink-0" />
                      <span>Báo câu lỗi</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Inline "Báo câu cần kiểm tra" Panel for Admin Group */}
            {reportPanelOpen && (
              <div className="rounded-2xl bg-rose-50/75 border-2 border-rose-200 p-4 space-y-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-display font-extrabold text-rose-950">
                    <MessageSquareWarning className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Báo câu cần Admin kiểm tra ({currentQuestion.id})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReportPanelOpen(false)}
                    className="p-1 rounded-lg hover:bg-rose-100 text-rose-700 cursor-pointer"
                    aria-label="Đóng khung báo câu lỗi"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {!user || !user.emailVerified ? (
                  <p className="text-xs sm:text-sm font-semibold text-rose-900 bg-white/90 rounded-xl p-3 border border-rose-200">
                    Vui lòng đăng nhập tài khoản Thành viên đã xác thực để gửi câu hỏi này vào hàng chờ kiểm tra của nhóm Admin nhé.
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(Object.keys(QUESTION_REPORT_REASON_LABELS) as QuestionReportReason[]).map(
                        (reasonKey) => (
                          <button
                            key={reasonKey}
                            type="button"
                            onClick={() => setReportReason(reasonKey)}
                            className={`px-3 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold text-left transition-colors cursor-pointer ${
                              reportReason === reasonKey
                                ? 'bg-rose-600 border-rose-700 text-white'
                                : 'bg-white border-rose-200 text-slate-700 hover:border-rose-400'
                            }`}
                          >
                            {QUESTION_REPORT_REASON_LABELS[reasonKey]}
                          </button>
                        )
                      )}
                    </div>

                    <textarea
                      value={reportNote}
                      onChange={(e) => setReportNote(e.target.value.slice(0, 400))}
                      rows={2}
                      placeholder="Ghi chú ngắn cho Admin (không bắt buộc, ví dụ: đáp án B mới đúng vì chủ ngữ số ít)..."
                      className="w-full rounded-xl border-2 border-rose-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-rose-500"
                    />

                    {reportError && (
                      <p className="text-xs font-bold text-rose-700">{reportError}</p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        Báo cáo sẽ hiển thị ngay trong mục Admin → Câu báo cần kiểm tra.
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReportPanelOpen(false)}
                          className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={reportSubmitting}
                          onClick={handleSubmitQuestionReport}
                          className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{reportSubmitting ? 'Đang gửi...' : 'Gửi cho Admin'}</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Tier 2: Question Stem + Interactive Widget */}
            <QuestionRenderer
              question={currentQuestion}
              optionOrder={session.optionOrders[currentQuestion.id]}
              value={currentDraft}
              onChange={handleDraftChange}
              checkedResult={isExamMode ? undefined : currentResult}
              onTriggerCheck={isExamMode ? handleNext : handleCheck}
              eliminatedOptionIds={activeEliminatedOptionIds}
              manualEliminatedOptionIds={currentQId ? manualEliminatedByQId[currentQId] || [] : []}
              onToggleManualEliminate={handleToggleManualEliminate}
              wrongAttemptOptionId={
                !isExamMode && !currentResult && typeof currentRetryEntry?.firstDraft === 'string'
                  ? currentRetryEntry.firstDraft
                  : undefined
              }
              isExamMode={isExamMode}
            />

            {/* Tiered Smart Hints Panel (Practice Mode ONLY — hidden in Exam Mode) */}
            {!isExamMode && !currentResult && currentHints && currentHintStage > 0 && (
              <div className="rounded-2xl bg-violet-50/90 border-2 border-violet-200 p-4 space-y-2.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-extrabold text-violet-900">
                    <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-300 shrink-0" />
                    <span>Gợi ý nấc {currentHintStage}/{currentHints.maxStages}</span>
                  </div>
                  {currentHintStage < currentHints.maxStages && (
                    <button
                      type="button"
                      onClick={handleOpenNextHint}
                      className="px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Gợi ý thêm (2/2)
                    </button>
                  )}
                </div>
                <p className="text-sm font-semibold text-violet-950 leading-relaxed">
                  <strong>Nấc 1:</strong> {currentHints.stage1}
                </p>
                {currentHintStage >= 2 && (
                  <p className="text-sm font-semibold text-violet-950 bg-white/85 rounded-xl p-2.5 border border-violet-200 leading-relaxed">
                    <strong>Nấc 2:</strong> {currentHints.stage2}
                  </p>
                )}
              </div>
            )}

            {/* Practice-Only Retry-to-Fix Banner (1st wrong attempt — STRICTLY disabled in Exam Mode) */}
            {!isExamMode && !currentResult && currentRetryEntry && (
              <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-display font-extrabold text-amber-950">
                    <RotateCcw className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Chưa chính xác rồi! Em thử sửa lại cho đúng nhé</span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-amber-900/90 leading-snug">
                    {isSameChoiceOnRetry
                      ? 'Em hãy chọn một phương án khác rồi bấm "Kiểm tra lại" nhé.'
                      : 'Chỉnh lại câu trả lời của em rồi bấm "Kiểm tra lại", hoặc mở gợi ý nếu vẫn đang bí.'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {currentHints && currentHintStage < currentHints.maxStages && (
                    <button
                      type="button"
                      onClick={handleOpenNextHint}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Lightbulb className="w-4 h-4 shrink-0" />
                      <span>Mở gợi ý ({currentHintStage + 1}/{currentHints.maxStages})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGiveUpRetry}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-amber-300 hover:bg-amber-100/70 text-amber-950 text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap"
                  >
                    Xem đáp án ngay
                  </button>
                </div>
              </div>
            )}

            {/* Tier 3: Post-Check Feedback & Vietnamese Explanation (Hidden during live Timed Exam) */}
            {!isExamMode && currentResult && (
              <div
                className={`p-4 sm:p-5 rounded-2xl border-2 space-y-3 ${
                  currentResult.isCorrect
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : currentResult.isSelfReview
                      ? 'bg-sky-50 border-sky-400 text-slate-900'
                      : 'bg-amber-50 border-amber-400 text-slate-900'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    {currentResult.isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                    ) : currentResult.isSelfReview ? (
                      <AlertTriangle className="w-6 h-6 text-sky-600 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                    )}
                    <span className="text-lg sm:text-xl font-display font-extrabold">
                      {currentResult.isCorrect
                        ? isFixedOnRetry
                          ? 'Tuyệt vời! Em đã tự sửa lại đúng rồi!'
                          : 'Chính xác! Làm tốt lắm!'
                        : currentResult.isSelfReview
                          ? 'Đối chiếu với đáp án tham khảo nhé!'
                          : 'Chưa đúng rồi, cùng xem giải thích nhé!'}
                    </span>
                  </div>
                </div>

                {/* Cancelable Auto-Advance Strip (when Auto-Advance on Correct is enabled) */}
                {autoAdvancePending && (
                  <div className="rounded-xl bg-emerald-100/80 border border-emerald-300 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-emerald-900">
                    <span className="inline-flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Đúng rồi · Tự sang câu tiếp theo...</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        clearAutoAdvanceTimer();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-50 text-emerald-900 cursor-pointer"
                    >
                      Ở lại đọc giải thích
                    </button>
                  </div>
                )}

                {currentResult.selfReviewMessageVi && (
                  <p className="text-sm sm:text-base font-semibold text-sky-900 bg-white/85 p-3 rounded-xl border border-sky-200 leading-relaxed">
                    {currentResult.selfReviewMessageVi}
                  </p>
                )}

                {(!currentResult.isCorrect || currentResult.isSelfReview) && (() => {
                  const hasSmartDiff = Boolean(
                    computeSmartAnswerDiff(
                      currentResult.studentDisplay,
                      currentResult.correctDisplay,
                      currentQuestion.questionType
                    )
                  );
                  return (
                    <div className="text-sm sm:text-base space-y-1 bg-white/90 p-3.5 rounded-xl border border-amber-200">
                      {hasSmartDiff ? (
                        <SmartAnswerDiff
                          studentDisplay={currentResult.studentDisplay}
                          correctDisplay={currentResult.correctDisplay}
                          questionType={currentQuestion.questionType}
                          isSelfReview={currentResult.isSelfReview}
                        />
                      ) : (
                        <>
                          <div>
                            <span className="font-bold text-slate-600">Câu trả lời của em: </span>
                            <span
                              className={`font-bold ${
                                currentResult.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                              }`}
                            >
                              {renderFormattedText(currentResult.studentDisplay)}
                            </span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-600">
                              {currentResult.isSelfReview ? 'Đáp án tham khảo: ' : 'Đáp án đúng: '}
                            </span>
                            <span className="font-extrabold text-emerald-700">
                              {renderFormattedText(currentResult.correctDisplay)}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}

                {currentQuestion.audioScript && (
                  <div className="p-3 rounded-xl bg-white/90 border border-sky-200 flex items-center justify-between gap-3 text-sm sm:text-base">
                    <div>
                      <span className="font-extrabold text-[#0284C7]">Audio script: </span>
                      <span className="font-semibold text-slate-800">
                        {currentQuestion.audioScript}
                      </span>
                    </div>
                    {!currentQuestion.disableSpeaker && (
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(currentQuestion.audioScript!, 0.9)}
                        className="w-9 h-9 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                        title="Nghe lại lời thoại"
                        aria-label="Nghe lại lời thoại"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-start gap-2.5 text-sm sm:text-base font-semibold text-slate-800 pt-0.5 leading-relaxed">
                  <Info className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    {currentQuestion.grammarPoint && (
                      <div className="text-xs sm:text-sm font-extrabold text-[#0284C7]">
                        Chủ điểm: {currentQuestion.grammarPoint}
                      </div>
                    )}
                    <div>{currentQuestion.explanationVi}</div>
                    <div className="text-xs font-medium text-slate-500 pt-1">
                      Nguồn: {sourceReferenceText}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tier 4: Thumb-Zone Friendly Action Bar (Sticky on Mobile, Inline on Tablet/Desktop) */}
            <div className="sticky bottom-0 z-30 -mx-5 sm:mx-0 px-4 sm:px-0 py-2.5 sm:py-0 sm:pt-4 pb-[max(0.65rem,env(safe-area-inset-bottom))] sm:pb-0 bg-white/95 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border-t border-slate-200 sm:border-slate-100 flex items-center justify-between gap-2 sm:gap-3 rounded-b-2xl sm:rounded-none">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={handlePrev}
                className="btn-3d btn-3d-surface min-h-[48px] px-3 sm:px-4 py-2.5 text-sm sm:text-base whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Câu trước</span>
                <span className="sm:hidden">Trước</span>
              </button>

              {isExamMode ? (
                <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                  <button
                    type="button"
                    onClick={handleToggleFlag}
                    aria-pressed={isCurrentFlagged}
                    className={`min-h-[48px] px-3 sm:px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isCurrentFlagged
                        ? 'bg-amber-50 border-amber-400 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300'
                    }`}
                    title="Đánh dấu câu này để xem lại trước khi nộp bài (phím F)"
                  >
                    <Flag className={`w-4 h-4 ${isCurrentFlagged ? 'fill-amber-500 text-amber-600' : ''}`} />
                    <span className="hidden sm:inline">{isCurrentFlagged ? 'Đã đánh dấu' : 'Xem lại'}</span>
                  </button>

                  {session.currentIndex < totalCount - 1 && (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="btn-3d btn-3d-sky min-h-[48px] flex-1 sm:flex-none px-4 sm:px-6 py-2.5 text-sm sm:text-base whitespace-nowrap"
                    >
                      <span>Câu tiếp</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setShowSubmitConfirm(true);
                    }}
                    className={`btn-3d btn-3d-green min-h-[48px] px-4 sm:px-6 py-2.5 text-sm sm:text-base whitespace-nowrap shrink-0 ${
                      session.currentIndex === totalCount - 1 ? 'flex-1 sm:flex-none' : ''
                    }`}
                  >
                    <Send className="w-4 h-4" />
                    <span>Nộp bài</span>
                  </button>
                </div>
              ) : !currentResult ? (
                <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                  {currentHints && (
                    <button
                      type="button"
                      disabled={currentHintStage >= currentHints.maxStages}
                      onClick={handleOpenNextHint}
                      title="Mở gợi ý từng nấc khi đang bí (phím H)"
                      className={`min-h-[48px] px-3 sm:px-4 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        currentHintStage >= currentHints.maxStages
                          ? 'bg-violet-50 border-violet-200 text-violet-400 cursor-default'
                          : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 cursor-pointer'
                      }`}
                    >
                      <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="hidden sm:inline">
                        {currentHintStage === 0
                          ? `Gợi ý (1/${currentHints.maxStages})`
                          : currentHintStage < currentHints.maxStages
                            ? `Gợi ý thêm (${currentHintStage + 1}/${currentHints.maxStages})`
                            : 'Đã hết gợi ý'}
                      </span>
                      <span className="sm:hidden">
                        {currentHintStage < currentHints.maxStages
                          ? `Gợi ý ${currentHintStage + 1}/${currentHints.maxStages}`
                          : 'Hết'}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={!canCheck}
                    onClick={handleCheck}
                    className={
                      canCheck
                        ? 'btn-3d btn-3d-green min-h-[48px] flex-1 sm:flex-none px-5 sm:px-7 py-3 text-base sm:text-lg whitespace-nowrap'
                        : 'min-h-[48px] flex-1 sm:flex-none px-5 sm:px-7 py-3 rounded-2xl bg-slate-100 border-2 border-slate-200 text-slate-400 font-display font-extrabold text-base sm:text-lg whitespace-nowrap cursor-not-allowed'
                    }
                  >
                    {currentRetryEntry ? 'Kiểm tra lại' : 'Kiểm tra đáp án'}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d btn-3d-sky min-h-[48px] flex-1 sm:flex-none px-5 sm:px-7 py-3 text-base sm:text-lg whitespace-nowrap"
                >
                  {session.currentIndex < totalCount - 1 ? 'Câu tiếp theo' : 'Xem tổng kết'}
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Right Column Question Map (Desktop lg+, Exam Mode or >15 questions, automatically hidden on Reading Passage) */}
        {showDesktopSidebar && (
          <aside className="hidden lg:block w-[276px] xl:w-[292px] shrink-0 sticky top-20">
            <QuestionMapPanel
              mode="sidebar"
              questionOrder={session.questionOrder}
              currentIndex={session.currentIndex}
              draftAnswers={session.draftAnswers}
              checkedResults={session.checkedResults}
              flaggedSet={flaggedSet}
              isExamMode={isExamMode}
              remainingSeconds={remainingSeconds}
              onSelectIndex={handleJumpToIndex}
              onSubmitExam={isExamMode ? () => setShowSubmitConfirm(true) : undefined}
              onCollapseOrClose={() => updatePracticePrefs({ sidebarCollapsed: true })}
              warmPaper={warmPaper}
            />
          </aside>
        )}
      </div>

      {/* Slide-over Question Map Drawer (Mobile/Tablet, Reading Passage questions, or Desktop when sidebar collapsed) */}
      {hasQuestionMap && showQuestionJump && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={isExamMode ? 'Phiếu câu hỏi' : 'Danh sách câu hỏi'}
          onClick={() => setShowQuestionJump(false)}
        >
          <div
            className="w-full max-w-[340px] h-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <QuestionMapPanel
              mode="drawer"
              questionOrder={session.questionOrder}
              currentIndex={session.currentIndex}
              draftAnswers={session.draftAnswers}
              checkedResults={session.checkedResults}
              flaggedSet={flaggedSet}
              isExamMode={isExamMode}
              remainingSeconds={remainingSeconds}
              onSelectIndex={handleJumpToIndex}
              onSubmitExam={
                isExamMode
                  ? () => {
                      setShowQuestionJump(false);
                      setShowSubmitConfirm(true);
                    }
                  : undefined
              }
              onCollapseOrClose={() => setShowQuestionJump(false)}
              warmPaper={warmPaper}
            />
          </div>
        </div>
      )}
    </div>
  );
};
