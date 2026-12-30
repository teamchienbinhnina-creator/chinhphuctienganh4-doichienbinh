import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  Grid2x2,
  Info,
  Lock,
  RotateCcw,
  Send,
  Share2,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getQuestionGrade, type ActivePracticeSession, type PetMood, type QuestionItem } from '../types/curriculum';
import { OFFICIAL_EXAMPLES } from '../data/officialQuestions';
import { getSimilarExtendedQuestions } from '../data/extendedQuestions';
import { getAnyPassageById, getAnyQuestionById } from '../data/questionLookup';
import { formatUnitLabel } from '../data/gradeRegistry';
import { getMockExamMeta } from '../data/mockExams';
import { gradeQuestion, hasValidAnswer, shuffleArray } from './grading';
import { QuestionRenderer, renderFormattedText } from './QuestionRenderer';
import { getNormalizedQuestionPrompt } from './englishPromptNormalizer';
import { QuestionIllustration, resolveIllustrationSrc } from './QuestionIllustration';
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
  onExit,
  onStartMistakesOnly,
  onStartSimilarExtended,
}) => {
  const {
    progress,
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
  const examSubmittedRef = useRef(false);

  // Stop active English speech whenever question changes, summary opens, or student exits
  useEffect(() => {
    soundService.stopSpeaking();
    return () => {
      soundService.stopSpeaking();
    };
  }, [session.currentIndex, showSummary]);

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

  const canCheck = currentQuestion ? !currentResult && hasValidAnswer(currentQuestion, currentDraft) : false;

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

  const handleCheck = () => {
    if (isExamMode) return;
    if (!currentQuestion || !currentQId || !canCheck) return;
    const result = gradeQuestion(currentQuestion, currentDraft);

    if (result.isCorrect) {
      soundService.playCorrect();
      const willHitCombo = (progress.streak + 1) % 5 === 0;
      setPetMood(willHitCombo ? 'celebrate' : 'happy');
    } else if (result.isSelfReview) {
      soundService.playClick();
      setPetMood('idle');
    } else {
      soundService.playWrong();
      setPetMood('encourage');
    }

    // Only record official mastery & mistake notebook for APPROVED questions
    if (currentQuestion.reviewStatus === 'APPROVED') {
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

  const handlePrev = () => {
    if (session.currentIndex > 0) {
      soundService.playClick();
      setPetMood('idle');
      setSession((prev) => ({ ...prev, currentIndex: prev.currentIndex - 1 }));
    }
  };

  // Global fast keyboard shortcuts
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

      if (isExamMode) {
        if (!isTypingField) {
          if (e.key === 'ArrowRight' && session.currentIndex < totalCount - 1) {
            e.preventDefault();
            handleNext();
          } else if (e.key === 'ArrowLeft' && session.currentIndex > 0) {
            e.preventDefault();
            handlePrev();
          }
        }
        return;
      }

      if (e.key === 'Enter') {
        if (currentResult) {
          e.preventDefault();
          handleNext();
          return;
        }
        if (!isTypingField && canCheck) {
          e.preventDefault();
          handleCheck();
        }
      } else if (!isTypingField && currentResult) {
        if (e.key === 'ArrowRight') {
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

        {!isReviewOnlySession && wrongQuestions.length > 0 && (
          <div className="text-left rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
            <button
              type="button"
              aria-expanded={showWrongReview}
              onClick={() => {
                soundService.playClick();
                setShowWrongReview((prev) => !prev);
              }}
              className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-sm sm:text-base font-extrabold text-slate-800 hover:bg-slate-100/80 cursor-pointer transition-colors"
            >
              <span>Xem nhanh đáp án &amp; giải thích ({wrongQuestions.length} câu sai)</span>
              {showWrongReview ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
            {showWrongReview && (
              <div className="divide-y divide-slate-200/80 border-t border-slate-200/80 bg-white max-h-80 overflow-y-auto">
                {wrongQuestions.map((wq, idx) => {
                  const res = session.checkedResults[wq.id];
                  return (
                    <div key={wq.id} className="p-3.5 space-y-1 text-sm">
                      <div className="font-bold text-slate-900">
                        <span className="text-rose-600 mr-1.5">#{idx + 1}</span>
                        {renderFormattedText(
                          getNormalizedQuestionPrompt(wq).questionTextEn ||
                            getNormalizedQuestionPrompt(wq).instructionEn
                        )}
                      </div>
                      {res && (
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs sm:text-sm font-semibold">
                          <span className="text-rose-700">
                            Em chọn: <strong>{renderFormattedText(res.studentDisplay)}</strong>
                          </span>
                          <span className="text-emerald-700">
                            Đáp án đúng: <strong>{renderFormattedText(res.correctDisplay)}</strong>
                          </span>
                        </div>
                      )}
                      {wq.explanationVi && (
                        <p className="text-xs font-medium text-slate-600 leading-relaxed">
                          {wq.explanationVi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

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

  return (
    <div className="max-w-5xl mx-auto space-y-3.5 sm:space-y-4">
      {/* Compact Top Session Bar */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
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

        <div className="flex items-center gap-2 shrink-0">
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
            <PetBadge
              petId={progress.petId}
              petAccessoryId={progress.petAccessoryId}
              size={44}
              mood={petMood}
            />
          )}
        </div>
      </div>

      {/* Inline Exam Submission Confirmation Banner (zero window.confirm) */}
      {isExamMode && showSubmitConfirm && (
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 text-left">
            <div className="font-display text-base font-extrabold text-amber-950">
              Xác nhận nộp bài thi thử
            </div>
            <p className="text-xs sm:text-sm font-semibold text-amber-900">
              Đã trả lời <strong>{answeredDraftCount}/{totalCount}</strong> câu
              {unansweredExamCount > 0 ? ` (còn ${unansweredExamCount} câu chưa chọn)` : ''}
              {flaggedSet.size > 0 ? ` · ${flaggedSet.size} câu đang đánh dấu xem lại` : ''}.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowSubmitConfirm(false);
                setShowQuestionJump(true);
              }}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-xs sm:text-sm font-extrabold text-slate-700 hover:bg-amber-100/50 cursor-pointer whitespace-nowrap"
            >
              Xem lại phiếu
            </button>
            <button
              type="button"
              onClick={() => handleSubmitFullExam(false)}
              className="btn-3d btn-3d-green min-h-[44px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              Chấm điểm ngay
            </button>
          </div>
        </div>
      )}

      {/* Adaptive Progress Track & Question Map Grid */}
      {!isExamMode && totalCount <= 15 ? (
        <div className="flex items-center gap-1.5">
          {session.questionOrder.map((qid, idx) => {
            const res = session.checkedResults[qid];
            const isCurrent = idx === session.currentIndex;
            let barCls = 'bg-slate-200 hover:bg-slate-300';
            if (res?.isCorrect) barCls = 'bg-emerald-500';
            else if (res?.isSelfReview) barCls = 'bg-amber-400';
            else if (res && !res.isCorrect) barCls = 'bg-rose-400';
            else if (isCurrent) barCls = 'bg-[#38BDF8]';

            return (
              <button
                key={qid}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setPetMood('idle');
                  setSession((prev) => ({ ...prev, currentIndex: idx }));
                }}
                aria-label={`Chuyển đến câu ${idx + 1}`}
                className={`h-2.5 flex-1 rounded-full transition-all cursor-pointer ${barCls} ${
                  isCurrent ? 'ring-2 ring-offset-1 ring-[#0284C7]' : ''
                }`}
              />
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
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
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowQuestionJump((v) => !v);
              }}
              aria-expanded={showQuestionJump}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-extrabold text-[#0284C7] hover:bg-sky-50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <Grid2x2 className="w-3.5 h-3.5" />
              <span>{isExamMode ? 'Phiếu câu hỏi' : 'Danh sách câu'}</span>
              {showQuestionJump ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          {showQuestionJump && (
            <div className="p-3 sm:p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2.5">
              {isExamMode && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500">
                  <span>Ô xanh: Đã trả lời</span>
                  <span>·</span>
                  <span className="text-amber-700">Viền cam: Đánh dấu xem lại</span>
                  <span>·</span>
                  <span>Ô trắng: Chưa làm</span>
                </div>
              )}
              <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-12 gap-1.5">
                {session.questionOrder.map((qid, idx) => {
                  const q = getAnyQuestionById(qid);
                  const res = session.checkedResults[qid];
                  const answered = Boolean(q && hasValidAnswer(q, session.draftAnswers[qid]));
                  const flagged = flaggedSet.has(qid);
                  const isCurrent = idx === session.currentIndex;

                  let cls = 'bg-slate-50 text-slate-700 hover:bg-sky-50 border-slate-200';
                  if (!isExamMode) {
                    if (res?.isCorrect) cls = 'bg-emerald-500 text-white border-emerald-600';
                    else if (res?.isSelfReview) cls = 'bg-amber-400 text-amber-950 border-amber-500';
                    else if (res && !res.isCorrect) cls = 'bg-rose-500 text-white border-rose-600';
                    else if (isCurrent) cls = 'bg-[#0284C7] text-white border-[#0369A1]';
                  } else {
                    if (answered) cls = 'bg-[#0284C7] text-white border-[#0369A1]';
                    if (flagged) cls = answered
                      ? 'bg-[#0284C7] text-white border-amber-400 ring-2 ring-amber-400'
                      : 'bg-amber-50 text-amber-900 border-amber-400';
                  }

                  return (
                    <button
                      key={qid}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setPetMood('idle');
                        setSession((prev) => ({ ...prev, currentIndex: idx }));
                        setShowQuestionJump(false);
                      }}
                      className={`min-h-[40px] rounded-xl border-2 text-xs font-extrabold tabular-nums transition-colors cursor-pointer flex items-center justify-center ${cls} ${
                        isCurrent ? 'ring-2 ring-offset-1 ring-slate-900' : ''
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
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

      {/* Main Content Area: Split View for Reading, Single Card for others */}
      <div className={currentPassage ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : ''}>
        {currentPassage && (
          <div className="lg:col-span-5 quest-card p-5 space-y-3 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#7C3AED] font-display font-extrabold text-lg">
                <BookOpen className="w-5 h-5 shrink-0" />
                <span>{currentPassage.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobilePassageOpen((v) => !v)}
                  className="lg:hidden px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  {mobilePassageOpen ? 'Thu gọn' : 'Mở bài đọc'}
                  {mobilePassageOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
            <div className={`${mobilePassageOpen ? 'block' : 'hidden lg:block'} space-y-3`}>
              {currentPassage.imageAsset && (
                <div
                  className={
                    currentPassage.imageAsset.startsWith('wb-scene-') ||
                    currentPassage.imageAsset.includes('-map') ||
                    currentPassage.imageAsset.includes('wb-adv-scene-')
                      ? 'w-full rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-1.5 shadow-sm'
                      : 'w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-1.5 shadow-sm'
                  }
                >
                  <QuestionIllustration
                    imageId={currentPassage.imageAsset}
                    alt={currentPassage.title}
                    zoomable
                    className={
                      currentPassage.imageAsset.startsWith('wb-scene-') ||
                      currentPassage.imageAsset.includes('-map') ||
                      currentPassage.imageAsset.includes('wb-adv-scene-')
                        ? 'w-full'
                        : 'w-full h-44 sm:h-48'
                    }
                  />
                </div>
              )}
              {currentPassage.content.trim().length > 0 && (
                <p className="text-[17px] sm:text-[18px] leading-[1.8] text-slate-900 font-medium bg-[#FFFDF7] p-4 rounded-xl border border-amber-200/80 whitespace-pre-line">
                  {renderFormattedText(currentPassage.content)}
                </p>
              )}
            </div>
          </div>
        )}

        <div className={currentPassage ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
          <div className="quest-card p-5 sm:p-6 md:p-7 space-y-5">
            {/* Tier 1: Single Clean English Task Instruction Strip */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="text-sm sm:text-base font-extrabold text-[#0369A1] leading-snug">
                {normalizedPrompt.instructionEn}
              </div>
              {(difficultyLabel || currentQuestion.reviewStatus === 'NEEDS_REVIEW') && (
                <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5 shrink-0">
                  {difficultyLabel && <span>{difficultyLabel}</span>}
                  {difficultyLabel && currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                    <span aria-hidden="true">·</span>
                  )}
                  {currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                    <span className="text-amber-700">Tự đối chiếu</span>
                  )}
                </div>
              )}
            </div>

            {/* Tier 2: Question Stem + Interactive Widget */}
            <QuestionRenderer
              question={currentQuestion}
              optionOrder={session.optionOrders[currentQuestion.id]}
              value={currentDraft}
              onChange={handleDraftChange}
              checkedResult={isExamMode ? undefined : currentResult}
              onTriggerCheck={isExamMode ? handleNext : handleCheck}
            />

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
                      ? 'Chính xác! Làm tốt lắm!'
                      : currentResult.isSelfReview
                        ? 'Đối chiếu với đáp án tham khảo nhé!'
                        : 'Chưa đúng rồi, cùng xem giải thích nhé!'}
                  </span>
                </div>

                {currentResult.selfReviewMessageVi && (
                  <p className="text-sm sm:text-base font-semibold text-sky-900 bg-white/85 p-3 rounded-xl border border-sky-200 leading-relaxed">
                    {currentResult.selfReviewMessageVi}
                  </p>
                )}

                {(!currentResult.isCorrect || currentResult.isSelfReview) && (
                  <div className="text-sm sm:text-base space-y-1 bg-white/85 p-3.5 rounded-xl border border-amber-200">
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
                  </div>
                )}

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
                    title="Đánh dấu câu này để xem lại trước khi nộp bài"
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
                  Kiểm tra đáp án
                </button>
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
  );
};
