import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Sparkles, Undo2, Volume2, XCircle } from 'lucide-react';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import { gradeQuestion } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';
import { ensureShuffledLetterTiles } from '../utils/deterministicShuffle';

export const WordBuilderSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();

  const pool = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedExtendedQuestions().filter(
      (q) =>
        isUnitVisible(q.unitId) &&
        q.questionType === 'LetterReorder' &&
        (q.letterTiles?.length || 0) > 0
    );
  }, [overlayVersion, isUnitVisible]);

  const [index, setIndex] = useState(0);
  const currentQ = pool[index] || pool[0];
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const tiles = useMemo(
    () =>
      currentQ
        ? ensureShuffledLetterTiles(currentQ.id, currentQ.letterTiles || [], currentQ.acceptedAnswers)
        : [],
    [currentQ]
  );

  const toggleTile = (tileIdx: number) => {
    soundService.playClick();
    if (feedback && !feedback.isCorrect) setFeedback(null);
    if (selectedIndices.includes(tileIdx)) {
      setSelectedIndices((prev) => prev.filter((i) => i !== tileIdx));
    } else {
      setSelectedIndices((prev) => [...prev, tileIdx]);
    }
  };

  const handleCheck = () => {
    if (!currentQ || selectedIndices.length === 0) return;
    const built = selectedIndices.map((i) => ({ id: String(i), char: tiles[i] }));
    const res = gradeQuestion(currentQ, built);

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
      sessionKey: 'sim-word-builder',
    });

    if (res.isCorrect) {
      soundService.playCorrect();
      soundService.speakEnglish(res.correctDisplay);
      setSolvedIds((prev) => (prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]));
    } else {
      soundService.playWrong();
    }
  };

  // Full physical keyboard typing: A-Z picks next unused matching tile, Backspace removes last, Escape resets, Enter checks/advances
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQ || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        if (feedback?.isCorrect) {
          e.preventDefault();
          goTo(index + 1);
          return;
        }
        if (selectedIndices.length === tiles.length) {
          e.preventDefault();
          handleCheck();
        }
        return;
      }
      if (e.key === 'Escape' && selectedIndices.length > 0) {
        e.preventDefault();
        soundService.playClick();
        setSelectedIndices([]);
        setFeedback(null);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        if (selectedIndices.length > 0) {
          setSelectedIndices((prev) => prev.slice(0, -1));
          if (feedback && !feedback.isCorrect) setFeedback(null);
        }
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        const upper = e.key.toUpperCase();
        const found = tiles.findIndex((ch, i) => ch.toUpperCase() === upper && !selectedIndices.includes(i));
        if (found !== -1) {
          e.preventDefault();
          toggleTile(found);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const goTo = (nextIdx: number) => {
    const wrapped = (nextIdx + pool.length) % pool.length;
    setIndex(wrapped);
    setSelectedIndices([]);
    setFeedback(null);
    soundService.playClick();
  };

  const handleDropSlot = (e: React.DragEvent) => {
    e.preventDefault();
    const idx = Number(e.dataTransfer.getData('text/plain'));
    if (!Number.isNaN(idx) && idx >= 0 && idx < tiles.length && !selectedIndices.includes(idx)) {
      toggleTile(idx);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#EA580C]">
            WORD BUILDER · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Luyện chính tả chuẩn các từ vựng trọng tâm SGK Global Success (quốc gia, tháng, môn học, cơ sở vật chất, thành phố). Hỗ trợ kéo thả, chạm và gõ phím A–Z.
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Đã ghép đúng {solvedIds.length} / {pool.length} từ
        </div>
      </div>

      {currentQ && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-extrabold text-slate-500">
                Từ số {index + 1} / {pool.length} · Level {currentQ.difficulty}
              </div>
              <div className="text-xl font-display font-extrabold text-slate-900 mt-0.5">
                {currentQ.questionText}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (currentQ.acceptedAnswers?.[0]) {
                  soundService.speakEnglish(currentQ.acceptedAnswers[0], 0.85);
                }
              }}
              className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Nghe gợi ý phát âm
            </button>
          </div>

          {/* Slot Board */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropSlot}
            className="p-6 rounded-3xl bg-sky-50/70 border-2 border-sky-200 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 min-h-[108px]"
          >
            {tiles.map((_, slotIdx) => {
              const tileIdx = selectedIndices[slotIdx];
              const letter = tileIdx !== undefined ? tiles[tileIdx] : '';
              return (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={tileIdx === undefined}
                  onClick={() => tileIdx !== undefined && toggleTile(tileIdx)}
                  className={`w-14 h-15 sm:w-16 sm:h-16 rounded-2xl font-letter font-bold text-[30px] sm:text-[34px] leading-none flex items-center justify-center border-2 transition-all ${
                    letter
                      ? feedback?.isCorrect
                        ? 'bg-emerald-500 border-emerald-700 text-white shadow-[0_4px_0_#15803D]'
                        : feedback && !feedback.isCorrect
                          ? 'bg-rose-100 border-rose-400 text-rose-900 shadow-[0_4px_0_#FDA4AF] cursor-pointer'
                          : 'bg-[#0284C7] border-[#0369A1] text-white shadow-[0_4px_0_#0369A1] cursor-pointer hover:-translate-y-0.5'
                      : 'bg-white/90 border-dashed border-sky-300 text-[#0284C7]'
                  }`}
                >
                  {letter ? letter : <span className="font-sans text-sm font-bold">{slotIdx + 1}</span>}
                </button>
              );
            })}
          </div>

          {/* Letter Blocks Tray */}
          <div className="space-y-2.5">
            <div className="text-sm font-bold text-slate-600 text-center">
              Nhấn, kéo thả hoặc gõ chữ cái trên bàn phím để xếp vào khung:
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-wrap items-center justify-center gap-3">
              {tiles.map((ch, idx) => {
                const used = selectedIndices.includes(idx);
                return (
                  <button
                    key={`${ch}-${idx}`}
                    type="button"
                    draggable={!used}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(idx))}
                    disabled={used}
                    onClick={() => toggleTile(idx)}
                    className={`w-14 h-15 sm:w-16 sm:h-16 rounded-2xl font-letter font-bold text-[30px] sm:text-[34px] leading-none flex items-center justify-center border-2 transition-all ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                        : 'bg-white border-slate-300 text-slate-900 shadow-[0_4px_0_#CBD5E1] hover:border-[#0284C7] hover:bg-sky-50 hover:-translate-y-0.5 cursor-grab'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={() => {
                  soundService.playClick();
                  setSelectedIndices((prev) => prev.slice(0, -1));
                  if (feedback && !feedback.isCorrect) setFeedback(null);
                }}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <Undo2 className="w-4 h-4" />
                Xóa 1 chữ
              </button>
              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={() => {
                  soundService.playClick();
                  setSelectedIndices([]);
                  setFeedback(null);
                }}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Xếp lại
              </button>
              <button
                type="button"
                disabled={selectedIndices.length < tiles.length}
                onClick={handleCheck}
                className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Kiểm tra chính tả
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                className="btn-3d btn-3d-surface px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Trước
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
              >
                Từ tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {feedback && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                feedback.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-extrabold text-base">
                {feedback.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Tuyệt vời! Bạn viết đúng chính tả từ {feedback.correctDisplay}!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>Chưa khớp thứ tự chữ — chạm vào ô chữ sai để chỉnh lại ngay!</span>
                  </>
                )}
              </div>
              {currentQ.grammarPoint && (
                <p className="text-xs font-bold opacity-80">Chủ điểm: {currentQ.grammarPoint}</p>
              )}
              <p className="text-xs font-semibold">{currentQ.explanationVi}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
