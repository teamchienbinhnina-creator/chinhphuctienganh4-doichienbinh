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
import { soundService } from '../services/soundService';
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

  const [session, setSession] = useState<ActivePracticeSession>(() => {
    const saved = !forceRestart ? progress.activeSessions[sessionKey] : undefined;
    if (saved && saved.questionOrder.length > 0) {
      // Ensure saved IDs still exist in current bank
      const validSavedOrder = saved.questionOrder.filter((id) => Boolean(getAnyQuestionById(id)));
      if (validSavedOrder.length === saved.questionOrder.length) {
        return saved;
      }
    }

    const orderedIds = shuffleQuestions ? shuffleArray(questionIds) : [...questionIds];
    const optionOrders: Record<string, string[]> = {};
    orderedIds.forEach((qid) => {
      const q = getAnyQuestionById(qid);
      if (
        q?.options &&
        q.options.length > 1 &&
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
  const [mobilePassageOpen, setMobilePassageOpen] = useState(true);
  const [petMood, setPetMood] = useState<PetMood>('idle');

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

  const handleRestartFresh = (withShuffle: boolean) => {
    soundService.playClick();
    const orderedIds = withShuffle ? shuffleArray(questionIds) : [...questionIds];
    const optionOrders: Record<string, string[]> = {};
    orderedIds.forEach((qid) => {
      const q = getAnyQuestionById(qid);
      if (
        q?.options &&
        q.options.length > 1 &&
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
        ? getSimilarExtendedQuestions(wrongQuestions, session.questionOrder, 5)
        : [];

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
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 font-semibold">
            Phiên này thuộc nhóm <strong>NEEDS_REVIEW</strong> (có lỗi/thiếu ngữ cảnh ở đề gốc) nên hệ thống hiển thị kết quả tự đối chiếu và không làm sai lệch điểm APPROVED hay Sổ tay câu sai của em.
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

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-[#0284C7] tabular-nums">
              {scorePercent}%
            </div>
            <div className="text-xs font-bold text-slate-600">Tỷ lệ khớp</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-emerald-600 tabular-nums">
              {correctCount}/{totalCount}
            </div>
            <div className="text-xs font-bold text-slate-600">Đạt chuẩn</div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <div className="text-2xl md:text-3xl font-display font-extrabold text-rose-600 tabular-nums">
              {wrongIds.length}
            </div>
            <div className="text-xs font-bold text-slate-600">Cần xem lại</div>
          </div>
        </div>

        <p className="text-sm text-slate-600 font-medium">
          {isReviewOnlySession
            ? 'Em có thể làm lại bất kỳ lúc nào để ghi nhớ kiến thức ngữ pháp và từ vựng của phần này.'
            : wrongIds.length > 0
              ? 'Tất cả câu làm sai đã được tự động lưu vào Sổ tay câu sai để bạn ôn lại bất cứ lúc nào!'
              : 'Xuất sắc! Bạn đã vượt qua toàn bộ câu hỏi một cách hoàn hảo!'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!isReviewOnlySession && wrongIds.length > 0 && onStartMistakesOnly && (
            <button
              type="button"
              onClick={() => onStartMistakesOnly(wrongIds)}
              className="btn-3d btn-3d-orange px-5 py-3 text-base"
            >
              Luyện lại {wrongIds.length} câu sai
            </button>
          )}
          {similarExtended.length > 0 && onStartSimilarExtended && (
            <button
              type="button"
              onClick={() =>
                onStartSimilarExtended(
                  similarExtended.map((q) => q.id),
                  title
                )
              }
              className="btn-3d btn-3d-green px-5 py-3 text-base"
            >
              <Sparkles className="w-4 h-4" />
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
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top session bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="btn-3d btn-3d-surface px-4 py-2 text-sm whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Thoát (tự lưu)
        </button>

        <div className="text-center flex-1 min-w-[200px]">
          <h1 className="text-xl md:text-2xl font-display font-extrabold text-slate-900 leading-tight">
            {title}
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-semibold">
            {subtitle} · Câu {session.currentIndex + 1}/{totalCount} · Đã kiểm tra {checkedCount}/{totalCount}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            size={44}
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
              className={`h-3 flex-1 rounded-full transition-all cursor-pointer ${barCls} ${
                isCurrent ? 'ring-2 ring-offset-1 ring-[#0284C7]' : ''
              }`}
            />
          );
        })}
      </div>

      {/* Pre-filled Example banner (Part 4 Clock & Part 19 MSICU => MUSIC, never graded) */}
      {partExamples.length > 0 && session.currentIndex === 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 flex flex-col sm:flex-row items-center gap-4">
          {partExamples[0].clockData && (
            <ClockSVG
              hour={partExamples[0].clockData.hour}
              minute={partExamples[0].clockData.minute}
              interactive={false}
              size={110}
            />
          )}
          {partExamples[0].letterTiles && !partExamples[0].clockData && (
            <div className="flex items-center gap-1.5 shrink-0">
              {partExamples[0].letterTiles.map((ch, idx) => (
                <span
                  key={idx}
                  className="w-9 h-9 rounded-lg bg-white border-2 border-amber-300 text-amber-900 font-display font-extrabold text-lg flex items-center justify-center"
                >
                  {ch}
                </span>
              ))}
            </div>
          )}
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-xs font-extrabold text-amber-800">
              VÍ DỤ MẪU TRONG ĐỀ GỐC (Không tính điểm)
            </div>
            <div className="text-lg font-display font-bold text-slate-900">
              Câu 1 (mẫu): {partExamples[0].questionText}
            </div>
            <p className="text-sm text-slate-600">{partExamples[0].explanationVi}</p>
          </div>
        </div>
      )}

      {/* Main Content Area: Split View for Reading, Single Card for others */}
      <div className={currentPassage ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : ''}>
        {currentPassage && (
          <div className="lg:col-span-5 quest-card p-5 space-y-3 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#7C3AED] font-display font-bold text-lg">
                <BookOpen className="w-5 h-5" />
                <span>{currentPassage.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(currentPassage.content)}
                  className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center cursor-pointer"
                  title="Nghe đọc đoạn văn"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobilePassageOpen((v) => !v)}
                  className="lg:hidden px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1"
                >
                  {mobilePassageOpen ? 'Thu gọn' : 'Mở bài đọc'}
                  {mobilePassageOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className={`${mobilePassageOpen ? 'block' : 'hidden lg:block'}`}>
              <p className="text-[17px] leading-relaxed text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-200">
                {currentPassage.content}
              </p>
              <p className="text-xs text-slate-400 mt-2">
                {currentPassage.originalPart > 0
                  ? `Nguồn: Đề cương chính thức · Part ${currentPassage.originalPart} · Trang ${currentPassage.sourcePage}`
                  : `Nguồn: Luyện mở rộng SGK Global Success 4 · Trang ${currentPassage.sourcePage}`}
              </p>
            </div>
          </div>
        )}

        <div className={currentPassage ? 'lg:col-span-7 space-y-4' : 'space-y-4'}>
          <div className="quest-card p-5 md:p-7 space-y-5">
            {/* Quiet unboxed metadata line */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500 border-b border-slate-100 pb-3">
              <div>
                {currentQuestion.sourceType === 'OFFICIAL_OUTLINE' ? (
                  <>
                    <span>Đề cương chính thức</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Part {currentQuestion.originalPart} – Câu {currentQuestion.originalQuestionNumber}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Trang {currentQuestion.sourcePage}</span>
                  </>
                ) : (
                  <>
                    <span className="text-[#7C3AED]">Luyện mở rộng SGK</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      Level {currentQuestion.difficulty} (
                      {currentQuestion.difficulty === 1
                        ? 'Foundation'
                        : currentQuestion.difficulty === 2
                          ? 'Practice'
                          : 'Challenge'}
                      )
                    </span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>SGK Trang {currentQuestion.sourcePage}</span>
                  </>
                )}
                {currentQuestion.reviewStatus === 'NEEDS_REVIEW' && (
                  <>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span className="text-amber-700">NEEDS_REVIEW</span>
                  </>
                )}
              </div>
              <span className="text-[#0284C7]">{currentQuestion.grammarPoint}</span>
            </div>

            {/* Instruction */}
            <div className="text-sm md:text-base font-bold text-[#0284C7]">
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
                className={`p-4 md:p-5 rounded-2xl border-2 space-y-2.5 ${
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
                  <span className="text-lg font-display font-extrabold">
                    {currentResult.isCorrect
                      ? 'Chính xác! Làm tốt lắm!'
                      : currentResult.isSelfReview
                        ? 'Đối chiếu với đáp án tham khảo nhé!'
                        : 'Chưa đúng rồi, cùng xem giải thích nhé!'}
                  </span>
                </div>

                {currentResult.selfReviewMessageVi && (
                  <p className="text-sm font-semibold text-sky-900 bg-white/80 p-3 rounded-xl border border-sky-200">
                    {currentResult.selfReviewMessageVi}
                  </p>
                )}

                {(!currentResult.isCorrect || currentResult.isSelfReview) && (
                  <div className="text-sm md:text-base space-y-1 bg-white/80 p-3 rounded-xl border border-amber-200">
                    <div>
                      <span className="font-bold text-slate-600">Câu trả lời của bạn: </span>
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
                  <div className="p-3 rounded-xl bg-white/85 border border-sky-200 flex items-center justify-between gap-3 text-sm">
                    <div>
                      <span className="font-extrabold text-[#0284C7]">Lời thoại bài nghe: </span>
                      <span className="font-semibold text-slate-800">{currentQuestion.audioScript}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(currentQuestion.audioScript!, 0.9)}
                      className="w-9 h-9 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                      title="Nghe lại lời thoại"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-start gap-2 text-sm md:text-base font-semibold text-slate-800 pt-1">
                  <Info className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                  <span>{currentQuestion.explanationVi}</span>
                </div>
              </div>
            )}

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={session.currentIndex === 0}
                onClick={handlePrev}
                className="btn-3d btn-3d-surface px-4 py-2.5 text-base whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                Câu trước
              </button>

              {!currentResult ? (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className="btn-3d btn-3d-green px-7 py-3 text-lg whitespace-nowrap"
                >
                  Kiểm tra đáp án
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-3d btn-3d-sky px-7 py-3 text-lg whitespace-nowrap"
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
