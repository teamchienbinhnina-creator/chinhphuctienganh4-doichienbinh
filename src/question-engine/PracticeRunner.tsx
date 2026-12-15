import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { ActivePracticeSession, PetMood, QuestionItem } from '../types/curriculum';
import { OFFICIAL_EXAMPLES } from '../data/officialQuestions';
import { getSimilarExtendedQuestions } from '../data/extendedQuestions';
import { getAnyPassageById, getAnyQuestionById } from '../data/questionLookup';
import { gradeQuestion, hasValidAnswer, shuffleArray } from './grading';
import { QuestionRenderer } from './QuestionRenderer';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';
import { questionOverlayStore } from '../services/questionOverlayStore';
import { ClockSVG } from './ClockSVG';
import { PetBadge } from '../components/AvatarPetArt';

interface PracticeRunnerProps {
  sessionKey: string;
  title: string;
  subtitle: string;
  sourceMode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED';
  partNumber?: number;
  questionIds: string[];
  forceRestart?: boolean;
  shuffleQuestions?: boolean;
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
  } = useGame();
  const { isUnitVisible, isFeatureVisible, isGuestMode } = useAdmin();

  const [session, setSession] = useState<ActivePracticeSession>(() => {
    const isAllowedQuestion = (id: string) => {
      if (questionOverlayStore.isHidden(id)) return false;
      const q = getAnyQuestionById(id);
      return Boolean(q && isUnitVisible(q.unitId));
    };

    const saved = !forceRestart ? progress.activeSessions[sessionKey] : undefined;
    if (saved && saved.questionOrder.length > 0) {
      // Ensure saved IDs still exist in current bank, are not hidden by Admin, and belong to allowed units
      const validSavedOrder = saved.questionOrder.filter(isAllowedQuestion);
      if (validSavedOrder.length === saved.questionOrder.length) {
        return saved;
      }
    }

    const activeIds = questionIds.filter(isAllowedQuestion);
    const orderedIds = shuffleQuestions ? shuffleArray(activeIds) : [...activeIds];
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
      startedAt: Date.now(),
      updatedAt: Date.now(),
    };
  });

  const [showSummary, setShowSummary] = useState(false);
  const [showWrongReview, setShowWrongReview] = useState(false);
  const [mobilePassageOpen, setMobilePassageOpen] = useState(true);
  const [petMood, setPetMood] = useState<PetMood>('idle');

  // Stop active English speech whenever question changes, summary opens, or student exits
  useEffect(() => {
    soundService.stopSpeaking();
    return () => {
      soundService.stopSpeaking();
    };
  }, [session.currentIndex, showSummary]);

  // Persist session changes to IndexedDB so reload preserves order, optionOrder, and drafts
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

  const currentDraft = currentQId ? session.draftAnswers[currentQId] : undefined;
  const currentResult = currentQId ? session.checkedResults[currentQId] : undefined;

  const totalCount = session.questionOrder.length;
  const checkedCount = Object.keys(session.checkedResults).length;
  const correctCount = Object.values(session.checkedResults).filter((r) => r.isCorrect).length;

  const isReviewOnlySession = useMemo(
    () => session.questionOrder.every((id) => getAnyQuestionById(id)?.reviewStatus === 'NEEDS_REVIEW'),
    [session.questionOrder]
  );

  const canCheck = currentQuestion ? !currentResult && hasValidAnswer(currentQuestion, currentDraft) : false;

  const handleDraftChange = (val: unknown) => {
    if (!currentQId || currentResult) return;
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

    // Only record official mastery & mistake notebook for APPROVED questions (never pollute stats with NEEDS_REVIEW items)
    if (currentQuestion.reviewStatus === 'APPROVED') {
      recordQuestionResult({
        question: currentQuestion,
        isCorrect: result.isCorrect,
        studentDisplay: result.studentDisplay,
        correctDisplay: result.correctDisplay,
        sessionKey: `${session.sessionKey}:${session.startedAt}`,
      });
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

  const handleNext = () => {
    soundService.playClick();
    setPetMood('idle');
    if (session.currentIndex < totalCount - 1) {
      setSession((prev) => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    } else {
      const correctIds = session.questionOrder.filter((id) => session.checkedResults[id]?.isCorrect);
      const wrongIds = session.questionOrder.filter(
        (id) => session.checkedResults[id] && !session.checkedResults[id].isCorrect
      );
      if (partNumber && !isReviewOnlySession) {
        finalizePartAttempt(partNumber, correctIds, wrongIds);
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

  // Global fast keyboard shortcuts: Enter to check or advance to next question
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

      if (e.key === 'Enter') {
        // After checking, Enter always moves to next question even if a disabled input held focus
        if (currentResult) {
          e.preventDefault();
          handleNext();
          return;
        }
        // Before checking, if focus is NOT inside a textarea/input (inputs handle Enter directly), check if valid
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
      startedAt: Date.now(),
      updatedAt: Date.now(),
    });
    setShowSummary(false);
    setShowWrongReview(false);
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

    return (
      <div className="max-w-2xl mx-auto quest-card p-6 md:p-8 space-y-6 text-center">
        <div className="flex items-center justify-center gap-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-amber-100 text-amber-500">
            <Trophy className="w-11 h-11" />
          </div>
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            size={76}
            mood={scorePercent >= 70 ? 'celebrate' : 'encourage'}
          />
        </div>

        <div className="space-y-1">
          <h2 className="text-3xl font-display font-extrabold text-slate-900">
            {isReviewOnlySession ? 'Hoàn thành phiên tự đối chiếu!' : 'Hoàn thành chặng luyện tập!'}
          </h2>
          <p className="text-slate-600 font-semibold">{title}</p>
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
                className={`w-11 h-11 ${
                  n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-100'
                }`}
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-3.5">
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-[#0284C7] tabular-nums">
              {partNumber && partNumber >= 101
                ? `${(correctCount * 0.4).toFixed(1)}/10`
                : `${scorePercent}%`}
            </div>
            <div className="text-sm font-bold text-slate-600 mt-0.5">
              {partNumber && partNumber >= 101 ? 'Điểm kiểm tra' : 'Tỷ lệ đúng'}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-emerald-600 tabular-nums">
              {correctCount}/{totalCount}
            </div>
            <div className="text-sm font-bold text-slate-600 mt-0.5">Trả lời đúng</div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-rose-600 tabular-nums">
              {wrongIds.length}
            </div>
            <div className="text-sm font-bold text-slate-600 mt-0.5">Cần xem lại</div>
          </div>
        </div>

        <p className="text-base text-slate-700 font-medium leading-relaxed">
          {isReviewOnlySession
            ? 'Em có thể làm lại bất kỳ lúc nào để ghi nhớ kiến thức ngữ pháp và từ vựng của phần này.'
            : wrongIds.length > 0
              ? 'Tất cả câu làm sai đã được tự động lưu vào Sổ tay câu sai để em ôn lại bất cứ lúc nào!'
              : 'Xuất sắc! Em đã vượt qua toàn bộ câu hỏi một cách hoàn hảo!'}
        </p>

        {!isReviewOnlySession && wrongQuestions.length > 0 && (
          <div className="text-left rounded-2xl border border-amber-200 bg-amber-50/70 overflow-hidden">
            <button
              type="button"
              aria-expanded={showWrongReview}
              onClick={() => {
                soundService.playClick();
                setShowWrongReview((prev) => !prev);
              }}
              className="w-full px-4 py-3 flex items-center justify-between gap-3 text-sm sm:text-base font-extrabold text-amber-950 hover:bg-amber-100/60 cursor-pointer transition-colors"
            >
              <span>Xem nhanh {wrongQuestions.length} câu cần ôn lại ngay</span>
              {showWrongReview ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
            {showWrongReview && (
              <div className="divide-y divide-amber-200/80 border-t border-amber-200/80 bg-white max-h-80 overflow-y-auto">
                {wrongQuestions.map((wq, idx) => {
                  const res = session.checkedResults[wq.id];
                  return (
                    <div key={wq.id} className="p-3.5 space-y-1 text-sm">
                      <div className="font-bold text-slate-900">
                        <span className="text-rose-600 mr-1.5">#{idx + 1}</span>
                        {wq.questionText || wq.instruction}
                      </div>
                      {res && (
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs sm:text-sm font-semibold">
                          <span className="text-rose-700">
                            Em chọn: <strong>{res.studentDisplay}</strong>
                          </span>
                          <span className="text-emerald-700">
                            Đáp án đúng: <strong>{res.correctDisplay}</strong>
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

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!isReviewOnlySession &&
            wrongIds.length > 0 &&
            onStartMistakesOnly &&
            (canOpenMistakes || isGuestMode) && (
              <button
                type="button"
                onClick={() => onStartMistakesOnly(wrongIds)}
                className={
                  canOpenMistakes
                    ? 'btn-3d btn-3d-orange px-5 py-3 text-base'
                    : 'px-5 py-3 rounded-2xl bg-slate-100 border-2 border-slate-200 hover:border-sky-300 text-slate-600 font-extrabold text-base inline-flex items-center gap-2 cursor-pointer'
                }
              >
                {!canOpenMistakes && <Lock className="w-4 h-4 text-amber-600 shrink-0" />}
                Luyện lại {wrongIds.length} câu sai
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
                    ? 'btn-3d btn-3d-green px-5 py-3 text-base'
                    : 'px-5 py-3 rounded-2xl bg-slate-100 border-2 border-slate-200 hover:border-sky-300 text-slate-600 font-extrabold text-base inline-flex items-center gap-2 cursor-pointer'
                }
              >
                {canOpenExtended ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                Luyện thêm {similarExtended.length} câu tương tự (SGK)
              </button>
            )}
          <button
            type="button"
            onClick={() => handleRestartFresh(Boolean(shuffleQuestions))}
            className="btn-3d btn-3d-purple px-5 py-3 text-base"
          >
            <RotateCcw className="w-4 h-4" />
            Luyện lại từ đầu
          </button>
          <button type="button" onClick={onExit} className="btn-3d btn-3d-sky px-6 py-3 text-base">
            Quay về danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top session bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="btn-3d btn-3d-surface px-4 py-2.5 text-sm whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Thoát (tự lưu)
        </button>

        <div className="text-center flex-1 min-w-[200px]">
          <h1 className="text-xl md:text-2xl font-display font-extrabold text-slate-900 leading-tight">
            {title}
          </h1>
          <p className="text-sm text-slate-600 font-semibold mt-0.5 tabular-nums">
            {subtitle} · Câu {session.currentIndex + 1}/{totalCount} · Đã kiểm tra {checkedCount}/{totalCount}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            size={48}
            mood={petMood}
          />
        </div>
      </div>

      {/* Progress track */}
      <div className="flex items-center gap-1.5">
        {session.questionOrder.map((qid, idx) => {
          const res = session.checkedResults[qid];
          const isCurrent = idx === session.currentIndex;
          let barCls = 'bg-slate-200';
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
              className={`h-3.5 flex-1 rounded-full transition-all cursor-pointer ${barCls} ${
                isCurrent ? 'ring-2 ring-offset-1 ring-[#0284C7]' : ''
              }`}
            />
          );
        })}
      </div>

      {/* Pre-filled Example banner (Part 4 Clock & Part 19 MSICU => MUSIC, never graded) */}
      {partExamples.length > 0 && session.currentIndex === 0 && (
        <div className="p-5 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col sm:flex-row items-center gap-4">
          {partExamples[0].clockData && (
            <ClockSVG
              hour={partExamples[0].clockData.hour}
              minute={partExamples[0].clockData.minute}
              interactive={false}
              size={112}
            />
          )}
          {partExamples[0].letterTiles && !partExamples[0].clockData && (
            <div className="flex items-center gap-1.5 shrink-0">
              {partExamples[0].letterTiles.map((ch, idx) => (
                <span
                  key={idx}
                  className="w-10 h-10 rounded-lg bg-white border-2 border-amber-300 text-amber-900 font-display font-extrabold text-lg flex items-center justify-center"
                >
                  {ch}
                </span>
              ))}
            </div>
          )}
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-sm font-extrabold text-amber-800">
              VÍ DỤ MẪU TRONG ĐỀ GỐC (Không tính điểm)
            </div>
            <div className="text-lg font-display font-bold text-slate-900">
              Câu 1 (mẫu): {partExamples[0].questionText}
            </div>
            <p className="text-base text-slate-700 leading-relaxed">{partExamples[0].explanationVi}</p>
          </div>
        </div>
      )}

      {/* Main Content Area: Split View for Reading, Single Card for others */}
      <div className={currentPassage ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' : ''}>
        {currentPassage && (
          <div className="lg:col-span-5 quest-card p-5 sm:p-6 space-y-3.5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#7C3AED] font-display font-extrabold text-xl">
                <BookOpen className="w-5 h-5" />
                <span>{currentPassage.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(currentPassage.content)}
                  className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center cursor-pointer"
                  title="Nghe đọc đoạn văn"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePassageOpen((v) => !v)}
                  className="lg:hidden px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold flex items-center gap-1"
                >
                  {mobilePassageOpen ? 'Thu gọn' : 'Mở bài đọc'}
                  {mobilePassageOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className={`${mobilePassageOpen ? 'block' : 'hidden lg:block'}`}>
              <p className="text-[19px] sm:text-[20px] leading-[1.85] text-slate-900 font-medium bg-[#FFFDF7] p-5 rounded-xl border border-amber-200/80">
                {currentPassage.content}
              </p>
              <p className="text-sm text-slate-500 mt-2.5 font-semibold">
                {currentPassage.originalPart >= 101
                  ? `Nguồn: Bộ đề kiểm tra HK1 theo đề cương · Mã đề ${currentPassage.originalPart}`
                  : currentPassage.originalPart > 0
                    ? `Nguồn: Đề cương chính thức · Phần ${currentPassage.originalPart} · Trang ${currentPassage.sourcePage}`
                    : `Nguồn: Luyện mở rộng SGK Global Success 4 · Trang ${currentPassage.sourcePage}`}
              </p>
            </div>
          </div>
        )}

        <div className={currentPassage ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
          <div className="quest-card p-6 md:p-8 space-y-6">
            {/* Quiet unboxed metadata line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-slate-500 border-b border-slate-100 pb-3.5">
              <div>
                {currentQuestion.originalPart >= 101 ? (
                  <>
                    <span className="text-[#0284C7]">Bộ đề kiểm tra HK1</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Mã đề {currentQuestion.originalPart} – Câu {currentQuestion.originalQuestionNumber}/25</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>0.4 điểm/câu</span>
                  </>
                ) : currentQuestion.sourceType === 'OFFICIAL_OUTLINE' ? (
                  <>
                    <span>Đề cương chính thức</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Phần {currentQuestion.originalPart} – Câu {currentQuestion.originalQuestionNumber}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Trang {currentQuestion.sourcePage}</span>
                  </>
                ) : (
                  <>
                    <span className="text-[#7C3AED]">Luyện mở rộng SGK</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      {currentQuestion.difficulty === 1
                        ? 'Mức Cơ bản'
                        : currentQuestion.difficulty === 2
                          ? 'Mức Vận dụng'
                          : 'Mức Nâng cao'}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>SGK Trang {currentQuestion.sourcePage}</span>
                  </>
                )}
                {currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="text-amber-700">Tự đối chiếu</span>
                  </>
                )}
              </div>
              <span className="text-slate-500 tabular-nums">
                Câu {session.currentIndex + 1}/{totalCount}
              </span>
            </div>

            {/* Instruction */}
            <div className="text-base md:text-lg font-extrabold text-[#0284C7] leading-relaxed">
              {currentQuestion.instruction}
            </div>

            {/* Dedicated Interactive Renderer */}
            <QuestionRenderer
              question={currentQuestion}
              optionOrder={session.optionOrders[currentQuestion.id]}
              value={currentDraft}
              onChange={handleDraftChange}
              checkedResult={currentResult}
              onTriggerCheck={handleCheck}
            />

            {/* Feedback & Explanation (ONLY shown AFTER checking!) */}
            {currentResult && (
              <div
                className={`p-5 md:p-6 rounded-2xl border-2 space-y-3 ${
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
                  <span className="text-xl font-display font-extrabold">
                    {currentResult.isCorrect
                      ? 'Chính xác! Làm tốt lắm!'
                      : currentResult.isSelfReview
                        ? 'Đối chiếu với đáp án tham khảo nhé!'
                        : 'Chưa đúng rồi, cùng xem giải thích nhé!'}
                  </span>
                </div>

                {currentResult.selfReviewMessageVi && (
                  <p className="text-base font-semibold text-sky-900 bg-white/85 p-3.5 rounded-xl border border-sky-200 leading-relaxed">
                    {currentResult.selfReviewMessageVi}
                  </p>
                )}

                {(!currentResult.isCorrect || currentResult.isSelfReview) && (
                  <div className="text-base space-y-1.5 bg-white/85 p-4 rounded-xl border border-amber-200">
                    <div>
                      <span className="font-bold text-slate-600">Câu trả lời của em: </span>
                      <span
                        className={`font-bold ${
                          currentResult.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {currentResult.studentDisplay}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-600">
                        {currentResult.isSelfReview ? 'Đáp án tham khảo: ' : 'Đáp án đúng: '}
                      </span>
                      <span className="font-extrabold text-emerald-700">{currentResult.correctDisplay}</span>
                    </div>
                  </div>
                )}

                {currentQuestion.audioScript && (
                  <div className="p-3.5 rounded-xl bg-white/90 border border-sky-200 flex items-center justify-between gap-3 text-base">
                    <div>
                      <span className="font-extrabold text-[#0284C7]">Lời thoại bài nghe: </span>
                      <span className="font-semibold text-slate-800">{currentQuestion.audioScript}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(currentQuestion.audioScript!, 0.9)}
                      className="w-10 h-10 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                      title="Nghe lại lời thoại"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>
                )}

                <div className="flex items-start gap-2.5 text-base md:text-[17px] font-semibold text-slate-800 pt-1 leading-relaxed">
                  <Info className="w-5 h-5 text-[#0284C7] shrink-0 mt-1" />
                  <div className="space-y-1">
                    {currentQuestion.grammarPoint && (
                      <div className="text-sm font-extrabold text-[#0284C7]">
                        Chủ điểm: {currentQuestion.grammarPoint}
                      </div>
                    )}
                    <div>{currentQuestion.explanationVi}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={handlePrev}
                className="btn-3d btn-3d-surface px-5 py-3 text-base whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Câu trước
              </button>

              {!currentResult ? (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className="btn-3d btn-3d-green px-7 py-3.5 text-lg whitespace-nowrap"
                >
                  Kiểm tra đáp án
                  <span className="hidden sm:inline text-xs font-extrabold opacity-85 ml-1">[Enter]</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d btn-3d-sky px-7 py-3.5 text-lg whitespace-nowrap"
                >
                  {session.currentIndex < totalCount - 1 ? 'Câu tiếp theo' : 'Xem tổng kết'}
                  <span className="hidden sm:inline text-xs font-extrabold opacity-85 ml-1">[Enter]</span>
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
