import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Search, Trash2, Volume2, XCircle } from 'lucide-react';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import { gradeQuestion } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';

export const GrammarDetectiveSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();

  const cases = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedExtendedQuestions().filter(
      (q) =>
        isUnitVisible(q.unitId) &&
        q.questionType === 'ErrorCorrection' &&
        Boolean(q.errorCorrection)
    );
  }, [overlayVersion, isUnitVisible]);

  const [index, setIndex] = useState(0);
  const currentQ = cases[index] || cases[0];
  const [selectedTokenIdx, setSelectedTokenIdx] = useState<number | null>(null);
  const [replacement, setReplacement] = useState('');
  const [deleteMode, setDeleteMode] = useState(false);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const tokens = currentQ?.errorCorrection?.sentenceTokens || [];

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + cases.length) % cases.length;
    setIndex(wrapped);
    setSelectedTokenIdx(null);
    setReplacement('');
    setDeleteMode(false);
    setFeedback(null);
    soundService.playClick();
  };

  // Keyboard navigation across tokens (ArrowLeft/Right, 1-9), Delete to mark redundant word, Enter to check/advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const isInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === 'Enter' && feedback?.isCorrect) {
        e.preventDefault();
        goTo(index + 1);
        return;
      }
      if (isInput || tokens.length === 0) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelectedTokenIdx((prev) => {
          let next = prev === null ? 0 : (prev + 1) % tokens.length;
          let tries = 0;
          while (/^[.,?!]$/.test(tokens[next]) && tries < tokens.length) {
            next = (next + 1) % tokens.length;
            tries++;
          }
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelectedTokenIdx((prev) => {
          let next = prev === null ? tokens.length - 1 : (prev - 1 + tokens.length) % tokens.length;
          let tries = 0;
          while (/^[.,?!]$/.test(tokens[next]) && tries < tokens.length) {
            next = (next - 1 + tokens.length) % tokens.length;
            tries++;
          }
          return next;
        });
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < tokens.length && !/^[.,?!]$/.test(tokens[idx])) {
          e.preventDefault();
          soundService.playClick();
          setSelectedTokenIdx(idx);
          setFeedback(null);
        }
      } else if (e.key === 'Delete' && selectedTokenIdx !== null) {
        e.preventDefault();
        soundService.playClick();
        setDeleteMode((prev) => {
          if (!prev) setReplacement('');
          return !prev;
        });
        setFeedback(null);
      } else if (e.key === 'Enter' && selectedTokenIdx !== null && (deleteMode || replacement.trim())) {
        e.preventDefault();
        handleCheck();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleCheck = () => {
    if (!currentQ || selectedTokenIdx === null) return;
    const res = gradeQuestion(currentQ, {
      selectedTokenIndex: selectedTokenIdx,
      replacement: deleteMode ? '' : replacement,
      markDelete: deleteMode,
    });

    setFeedback({
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
    });

    recordQuestionResult({
      question: currentQ,
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
      sessionKey: 'sim-grammar-detective',
    });

    if (res.isCorrect) {
      soundService.playCorrect();
      if (currentQ.errorCorrection?.correctedSentence) {
        soundService.speakEnglish(currentQ.errorCorrection.correctedSentence);
      }
      setSolvedIds((prev) => (prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]));
    } else {
      soundService.playWrong();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-rose-600">
            GRAMMAR DETECTIVE · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Soi kính lúp phát hiện đúng 1 từ sai ngữ pháp trong câu (do/does, is/are, was/were, in/on/at, a/an, số nhiều) rồi sửa lại hoặc xóa từ thừa.
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Đã phá {solvedIds.length} / {cases.length} hồ sơ lỗi
        </div>
      </div>

      {currentQ && currentQ.errorCorrection && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-500">
            <span>
              Hồ sơ #{index + 1} / {cases.length}
            </span>
            <span className="text-rose-600">Level {currentQ.difficulty}</span>
          </div>

          <div className="text-base font-bold text-slate-800">{currentQ.instruction}</div>

          {/* Detective Magnifying Board */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-rose-50 via-white to-amber-50 border-2 border-rose-200 space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-rose-700">
              <Search className="w-4 h-4" />
              <span>Chạm hoặc dùng phím mũi tên ← / → để soi từ nghi vấn:</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {tokens.map((tok, idx) => {
                const isPunct = /^[.,?!]$/.test(tok);
                const selected = selectedTokenIdx === idx;
                return (
                  <button
                    key={`${tok}-${idx}`}
                    type="button"
                    disabled={isPunct}
                    onClick={() => {
                      soundService.playClick();
                      setSelectedTokenIdx(idx);
                      setFeedback(null);
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-2xl font-display font-extrabold text-lg sm:text-xl border-2 transition-all ${
                      isPunct
                        ? 'border-transparent bg-transparent text-slate-700 px-1 cursor-default'
                        : selected
                          ? 'bg-rose-600 border-rose-800 text-white shadow-[0_4px_0_#881337] -translate-y-0.5 cursor-pointer'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-rose-400 hover:bg-rose-50 cursor-pointer'
                    }`}
                  >
                    {tok}
                  </button>
                );
              })}
            </div>

            {selectedTokenIdx !== null && (
              <div className="pt-3 border-t border-rose-200/80 space-y-3">
                <div className="text-sm font-bold text-slate-800">
                  Từ đang soi:{' '}
                  <span className="text-rose-600 font-display text-lg">"{tokens[selectedTokenIdx]}"</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    disabled={deleteMode}
                    value={replacement}
                    onChange={(e) => {
                      setReplacement(e.target.value);
                      if (feedback && !feedback.isCorrect) setFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (deleteMode || replacement.trim())) handleCheck();
                    }}
                    placeholder="Gõ từ thay thế đúng..."
                    className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border-2 border-rose-300 focus:border-rose-600 focus:outline-none text-base font-bold text-slate-900 bg-white disabled:bg-slate-100"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setDeleteMode((prev) => !prev);
                      if (!deleteMode) setReplacement('');
                      setFeedback(null);
                    }}
                    className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                      deleteMode
                        ? 'bg-amber-500 border-amber-700 text-white'
                        : 'bg-white border-slate-300 text-slate-700 hover:border-amber-500'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    {deleteMode ? 'Đang chọn: Xóa từ thừa' : 'Xóa từ thừa'}
                  </button>

                  <button
                    type="button"
                    disabled={!deleteMode && !replacement.trim()}
                    onClick={handleCheck}
                    className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
                  >
                    Phá án & Kiểm tra
                  </button>
                </div>
              </div>
            )}
          </div>

          {feedback && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-2 ${
                feedback.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-display font-extrabold text-base">
                  {feedback.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Phá án thành công! Câu đúng: {currentQ.errorCorrection.correctedSentence}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span>Chưa trúng manh mối — bạn có thể chọn lại từ khác hoặc sửa tiếp!</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(currentQ.errorCorrection!.correctedSentence)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe câu đúng
                </button>
              </div>
              {currentQ.grammarPoint && (
                <p className="text-xs font-bold opacity-80">Chủ điểm: {currentQ.grammarPoint}</p>
              )}
              <p className="text-xs font-semibold">{currentQ.explanationVi}</p>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Hồ sơ trước
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="btn-3d btn-3d-sky px-5 py-2 text-xs whitespace-nowrap"
            >
              Hồ sơ tiếp theo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
