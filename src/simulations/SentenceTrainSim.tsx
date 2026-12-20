import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, TrainFront, Undo2, Volume2, XCircle } from 'lucide-react';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import { ALL_20_UNITS } from '../data/hk2Units';
import { gradeQuestion } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';
import { ensureShuffledWordTokens } from '../utils/deterministicShuffle';

export const SentenceTrainSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const allWordReorder = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedExtendedQuestions().filter(
      (q) =>
        isUnitVisible(q.unitId) &&
        q.questionType === 'WordReorder' &&
        (q.wordTokens?.length || 0) > 0
    );
  }, [overlayVersion, isUnitVisible]);

  const pool = useMemo(() => {
    return unitFilter === 'all'
      ? allWordReorder
      : allWordReorder.filter((q) => q.unitId === unitFilter);
  }, [allWordReorder, unitFilter]);

  const [index, setIndex] = useState(0);
  const currentQ = pool[index] || pool[0];

  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  useEffect(() => {
    setIndex(0);
    setSelectedIndices([]);
    setFeedback(null);
  }, [unitFilter]);

  const tokens = useMemo(
    () =>
      currentQ
        ? ensureShuffledWordTokens(currentQ.id, currentQ.wordTokens || [], currentQ.acceptedAnswers)
        : [],
    [currentQ]
  );

  const toggleToken = (tokenIdx: number) => {
    if (!currentQ) return;
    soundService.playClick();
    if (feedback && !feedback.isCorrect) setFeedback(null);
    if (selectedIndices.includes(tokenIdx)) {
      setSelectedIndices((prev) => prev.filter((i) => i !== tokenIdx));
    } else {
      setSelectedIndices((prev) => [...prev, tokenIdx]);
    }
  };

  const handleUndo = () => {
    if (selectedIndices.length === 0) return;
    soundService.playClick();
    if (feedback && !feedback.isCorrect) setFeedback(null);
    setSelectedIndices((prev) => prev.slice(0, -1));
  };

  const handleCheck = () => {
    if (!currentQ || selectedIndices.length === 0) return;
    const builtTokens = selectedIndices.map((i) => ({ id: String(i), word: tokens[i] }));
    const res = gradeQuestion(currentQ, builtTokens);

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
      sessionKey: 'sim-sentence-train',
    });

    if (res.isCorrect) {
      soundService.playCorrect();
      soundService.speakEnglish(res.correctDisplay);
      setSolvedIds((prev) => (prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]));
    } else {
      soundService.playWrong();
    }
  };

  // Keyboard support: 1..9 (0 for #10) selects carriage, Backspace pops last, Escape resets, Enter checks/advances
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQ || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'Enter') {
        if (feedback?.isCorrect) {
          e.preventDefault();
          goTo(index + 1);
          return;
        }
        if (selectedIndices.length === tokens.length) {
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
        handleUndo();
      } else if (/^[0-9]$/.test(e.key)) {
        const num = e.key === '0' ? 9 : Number(e.key) - 1;
        if (num >= 0 && num < tokens.length && !selectedIndices.includes(num)) {
          e.preventDefault();
          toggleToken(num);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const goTo = (nextIdx: number) => {
    if (pool.length === 0) return;
    const wrapped = (nextIdx + pool.length) % pool.length;
    setIndex(wrapped);
    setSelectedIndices([]);
    setFeedback(null);
    soundService.playClick();
  };

  // Drag & Drop support for carriages
  const handleDropOnTrack = (e: React.DragEvent) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain');
    const idx = Number(raw);
    if (!Number.isNaN(idx) && idx >= 0 && idx < tokens.length && !selectedIndices.includes(idx)) {
      toggleToken(idx);
    }
  };

  return (
    <div className="space-y-5">
      {/* Learning Objective & Unit Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#7C3AED]">
            SENTENCE TRAIN · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Nối đúng thứ tự các toa tàu từ vựng để tạo câu Tiếng Anh chuẩn ngữ pháp (hỗ trợ kéo thả, chạm và phím số 1–9, Backspace, Enter).
          </p>
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          aria-label="Lọc câu theo Unit"
          className="px-3 py-2 rounded-xl border-2 border-slate-200 text-xs font-extrabold text-slate-700 bg-white"
        >
          <option value="all">Tất cả Unit ({allWordReorder.length} câu)</option>
          {ALL_20_UNITS.filter((u) => isUnitVisible(u.id)).map((u) => (
            <option key={u.id} value={u.id}>
              Unit {u.number}: {u.title}
            </option>
          ))}
        </select>
      </div>

      {currentQ && (
        <div className="space-y-5">
          {/* Mission prompt header */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-500 tabular-nums">
            <span>
              Chuyến tàu {index + 1} / {pool.length} · Đã ghép đúng {solvedIds.length} câu
            </span>
            <span className="text-[#7C3AED]">Level {currentQ.difficulty}</span>
          </div>

          <div className="text-base sm:text-lg font-display font-extrabold text-slate-900">
            {currentQ.instruction}
          </div>

          {/* 3D Cartoon Train Track Stage */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropOnTrack}
            className="p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 border-2 border-sky-200 space-y-4 overflow-x-auto"
          >
            <div className="flex items-center gap-2.5 min-h-[76px] flex-wrap">
              {/* Cartoon 3D Locomotive SVG */}
              <div
                className={`shrink-0 transition-transform duration-300 ${
                  feedback?.isCorrect ? 'translate-x-2' : ''
                }`}
                aria-hidden="true"
              >
                <svg width="78" height="62" viewBox="0 0 78 62" fill="none">
                  <rect x="8" y="20" width="54" height="28" rx="8" fill="#7C3AED" stroke="#4C1D95" strokeWidth="3" />
                  <rect x="44" y="8" width="22" height="22" rx="5" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
                  <rect x="14" y="10" width="12" height="12" rx="3" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
                  <circle cx="22" cy="50" r="8" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
                  <circle cx="52" cy="50" r="8" fill="#FBBF24" stroke="#0F172A" strokeWidth="3" />
                  <circle cx="22" cy="50" r="2.5" fill="#0F172A" />
                  <circle cx="52" cy="50" r="2.5" fill="#0F172A" />
                  <rect x="50" y="13" width="10" height="10" rx="2" fill="#E0F2FE" />
                </svg>
              </div>

              {/* Coupled Carriages */}
              {selectedIndices.length === 0 ? (
                <div className="px-4 py-3 rounded-2xl border-2 border-dashed border-sky-400 bg-white/70 text-sm font-bold text-slate-500">
                  Kéo thả hoặc nhấn vào các toa từ bên dưới để nối vào đoàn tàu...
                </div>
              ) : (
                selectedIndices.map((tokenIdx, pos) => (
                  <button
                    key={`${tokenIdx}-${pos}`}
                    type="button"
                    onClick={() => toggleToken(tokenIdx)}
                    title="Nhấn để tháo toa này ra"
                    className={`relative px-4 py-2.5 rounded-2xl font-display font-extrabold text-base border-2 shadow-[0_4px_0_rgba(15,23,42,0.18)] cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 whitespace-nowrap ${
                      feedback?.isCorrect
                        ? 'bg-emerald-500 border-emerald-700 text-white'
                        : feedback && !feedback.isCorrect
                          ? 'bg-amber-100 border-amber-500 text-amber-950'
                          : 'bg-white border-[#7C3AED] text-slate-900'
                    }`}
                  >
                    <span className="text-xs font-bold opacity-75 mr-1.5">{pos + 1}</span>
                    {tokens[tokenIdx]}
                  </button>
                ))
              )}
            </div>

            {/* Rail Track Visual */}
            <div className="h-3 rounded-full bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 border border-amber-900/40 relative overflow-hidden">
              <div
                className="w-full h-full opacity-40"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, transparent, transparent 14px, #FEF3C7 14px, #FEF3C7 20px)',
                }}
              />
            </div>
          </div>

          {/* Available Carriages Yard */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">
              Kho toa tàu từ vựng (nhấn số 1–{tokens.length} hoặc kéo thả):
            </div>
            <div className="flex flex-wrap gap-2.5">
              {tokens.map((tok, idx) => {
                const used = selectedIndices.includes(idx);
                return (
                  <button
                    key={`${tok}-${idx}`}
                    type="button"
                    draggable={!used}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(idx))}
                    disabled={used}
                    onClick={() => toggleToken(idx)}
                    className={`min-h-[44px] px-4 py-2 rounded-2xl font-display font-extrabold text-base border-2 transition-all whitespace-nowrap ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-500 opacity-55 cursor-default'
                        : 'bg-white border-sky-300 text-slate-900 shadow-[0_4px_0_#BAE6FD] hover:border-[#0284C7] hover:-translate-y-0.5 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <span className="text-xs font-bold text-[#0369A1] mr-1.5">{idx + 1}.</span>
                    {tok}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={handleUndo}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <Undo2 className="w-4 h-4" />
                Lùi 1 toa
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
                Gỡ toa
              </button>
              <button
                type="button"
                disabled={selectedIndices.length < tokens.length}
                onClick={handleCheck}
                className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
              >
                <TrainFront className="w-4 h-4" />
                Khởi hành & Kiểm tra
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
                Tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Feedback */}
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
                      <span>Đoàn tàu ghép câu chính xác!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span>Thứ tự vài toa chưa khớp — chạm vào toa để tháo và ghép lại ngay!</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(feedback.correctDisplay)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe câu chuẩn
                </button>
              </div>
              <div className="text-xs font-bold">
                Đáp án chuẩn: <span className="text-emerald-700">{feedback.correctDisplay}</span>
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
