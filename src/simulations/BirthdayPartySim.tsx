import React, { useEffect, useState } from 'react';
import { Cake, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { PARTY_MENU_ITEMS, PARTY_ORDER_MISSIONS } from '../data/simulationQuestions';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

const PartyItemIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'chips':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M9 19h24l-3 16H12L9 19z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <rect x="13" y="8" width="4" height="12" rx="1.5" fill="#FBBF24" />
          <rect x="19" y="6" width="4" height="14" rx="1.5" fill="#F59E0B" />
          <rect x="25" y="9" width="4" height="11" rx="1.5" fill="#FBBF24" />
        </svg>
      );
    case 'grapes':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M21 6c2 0 5 2 5 4" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="16" cy="16" r="5" fill="#7C3AED" />
          <circle cx="25" cy="16" r="5" fill="#9333EA" />
          <circle cx="14" cy="24" r="5" fill="#6D28D9" />
          <circle cx="22" cy="24" r="5" fill="#7C3AED" />
          <circle cx="28" cy="24" r="4.5" fill="#A855F7" />
          <circle cx="20" cy="32" r="5" fill="#5B21B6" />
        </svg>
      );
    case 'jam':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <rect x="11" y="13" width="20" height="23" rx="6" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
          <rect x="10" y="9" width="22" height="5" rx="2" fill="#FDE047" stroke="#A16207" strokeWidth="2" />
          <rect x="14" y="20" width="14" height="8" rx="2" fill="#FFF1F2" />
        </svg>
      );
    case 'cake':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <rect x="8" y="21" width="26" height="14" rx="4" fill="#FDA4AF" stroke="#BE123C" strokeWidth="2" />
          <path d="M8 24c4 3 8-3 13 0s9-3 13 0" stroke="#FFF1F2" strokeWidth="3" fill="none" />
          <rect x="19" y="10" width="4" height="11" rx="1" fill="#38BDF8" />
          <path d="M21 5c2 2 2 4 0 5-2-1-2-3 0-5z" fill="#F59E0B" />
        </svg>
      );
    case 'water':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M12 10h18l-2 25H14l-2-25z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
          <path d="M13 20h16l-1.5 14h-13L13 20z" fill="#38BDF8" />
        </svg>
      );
    case 'juice':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M12 12h18l-2 23H14l-2-23z" fill="#FED7AA" stroke="#C2410C" strokeWidth="2" />
          <path d="M13 19h16l-1.5 15h-13L13 19z" fill="#F97316" />
          <line x1="25" y1="6" x2="21" y2="20" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'lemonade':
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M12 12h18l-2 23H14l-2-23z" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="2" />
          <path d="M13 18h16l-1.5 16h-13L13 18z" fill="#FACC15" />
          <circle cx="29" cy="13" r="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true">
          <path d="M13 14l8-6 8 6v21H13V14z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
          <rect x="13" y="21" width="16" height="8" fill="#BAE6FD" />
        </svg>
      );
  }
};

export const BirthdayPartySim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = PARTY_ORDER_MISSIONS[missionIdx];

  const [trayIds, setTrayIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    messageVi: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    soundService.playClick();
    setFeedback(null);
    setTrayIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const switchMission = (nextIdx: number) => {
    const wrapped = (nextIdx + PARTY_ORDER_MISSIONS.length) % PARTY_ORDER_MISSIONS.length;
    setMissionIdx(wrapped);
    setTrayIds([]);
    setFeedback(null);
    soundService.playClick();
  };

  const handleServe = () => {
    const sortedChosen = [...trayIds].sort();
    const sortedTarget = [...mission.targetItemIds].sort();
    const isCorrect =
      sortedChosen.length === sortedTarget.length &&
      sortedChosen.every((id, i) => id === sortedTarget[i]);

    const chosenNames = trayIds
      .map((id) => PARTY_MENU_ITEMS.find((p) => p.id === id)?.labelEn || id)
      .join(', ');
    const targetNames = mission.targetItemIds
      .map((id) => PARTY_MENU_ITEMS.find((p) => p.id === id)?.labelEn || id)
      .join(', ');

    recordQuestionResult({
      question: mission.questionRecord,
      isCorrect,
      studentDisplay: chosenNames || '(trống)',
      correctDisplay: targetNames,
      sessionKey: 'sim-birthday-party',
    });

    if (isCorrect) {
      soundService.playCorrect();
      soundService.speakEnglish(`Here are some ${targetNames}. Enjoy the party!`);
      setSolvedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
      setFeedback({
        isCorrect: true,
        messageVi: `Hoàn hảo! ${mission.guestName} rất vui với món bạn mang lên: ${targetNames}.`,
      });
    } else {
      soundService.playWrong();
      const missing = mission.targetItemIds
        .filter((id) => !trayIds.includes(id))
        .map((id) => PARTY_MENU_ITEMS.find((p) => p.id === id)?.labelEn);
      const extra = trayIds
        .filter((id) => !mission.targetItemIds.includes(id))
        .map((id) => PARTY_MENU_ITEMS.find((p) => p.id === id)?.labelEn);

      const hints: string[] = [];
      if (missing.length > 0) hints.push(`Thiếu: ${missing.join(', ')}`);
      if (extra.length > 0) hints.push(`Thừa: ${extra.join(', ')}`);

      setFeedback({
        isCorrect: false,
        messageVi: `Chưa khớp đơn gọi món (${hints.join(' · ')}). Bạn có thể thêm/bớt ngay trên bàn tiệc!`,
      });
    }
  };

  // Keyboard 1-8 toggles items, Enter serves
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-8]$/.test(e.key)) {
        const item = PARTY_MENU_ITEMS[Number(e.key) - 1];
        if (item) {
          e.preventDefault();
          toggleItem(item.id);
        }
      } else if (e.key === 'Enter' && trayIds.length > 0) {
        e.preventDefault();
        handleServe();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-pink-600">
            UNIT 4 · BIRTHDAY PARTY · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Nghe và đọc câu gọi đồ ăn, thức uống mẫu <em>I want some...</em> rồi bày đúng món lên bàn tiệc sinh nhật (chuột, chạm hoặc phím số 1–8, Enter).
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Đã phục vụ {solvedIds.length} / {PARTY_ORDER_MISSIONS.length} khách
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Party Table Visual Stage */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-pink-50 via-amber-50/40 to-white border-2 border-pink-200 space-y-4">
          {/* Guest Speech Bubble */}
          <div className="p-4 rounded-2xl bg-white border-2 border-pink-200 space-y-2 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-pink-600">
              <span>
                Khách #{missionIdx + 1}: {mission.guestName} (Sinh nhật tháng {mission.birthdayMonth})
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(mission.dialoguePromptEn, 1)}
                  className="inline-flex items-center gap-1 text-[#0284C7] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe chuẩn
                </button>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(mission.dialoguePromptEn, 0.78)}
                  className="inline-flex items-center gap-1 text-[#7C3AED] hover:underline cursor-pointer"
                >
                  Nghe chậm
                </button>
              </div>
            </div>
            <div className="text-lg font-display font-extrabold text-slate-900">
              “{mission.dialoguePromptEn}”
            </div>
          </div>

          {/* 3D Cartoon Party Table Surface */}
          <div className="relative rounded-3xl bg-gradient-to-b from-rose-200 to-rose-300 border-2 border-rose-400 p-5 min-h-[180px] flex flex-col items-center justify-center gap-3 shadow-[0_6px_0_#FDA4AF]">
            <div className="text-xs font-extrabold text-rose-900">
              Bàn tiệc đang bày ({trayIds.length} món — nhấn vào món để bỏ xuống)
            </div>
            {trayIds.length === 0 ? (
              <div className="px-4 py-6 rounded-2xl border-2 border-dashed border-rose-400 bg-white/60 text-sm font-bold text-rose-800 text-center">
                Bàn tiệc đang trống. Hãy chọn đồ ăn và thức uống bên phải!
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {trayIds.map((id) => {
                  const item = PARTY_MENU_ITEMS.find((p) => p.id === id);
                  if (!item) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => toggleItem(id)}
                      className="px-3.5 py-2.5 rounded-2xl bg-white border-2 border-rose-300 shadow-sm flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
                    >
                      <PartyItemIcon id={id} />
                      <span className="text-xs font-extrabold text-slate-900">{item.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Food & Drink Serving Tray */}
        <div className="lg:col-span-6 space-y-4">
          <div className="text-xs font-extrabold text-slate-500">
            Thực đơn bữa tiệc (nhấn chọn hoặc bấm phím 1–8):
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PARTY_MENU_ITEMS.map((item, idx) => {
              const selected = trayIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-center transition-all cursor-pointer ${
                    selected
                      ? 'bg-pink-50 border-pink-500 shadow-[0_4px_0_#F472B6] -translate-y-0.5'
                      : 'bg-white border-slate-200 hover:border-pink-300'
                  }`}
                >
                  <div className="w-full flex items-center justify-between text-[10px] font-extrabold text-slate-400">
                    <span>{idx + 1}</span>
                    <span>{item.kind === 'food' ? 'Đồ ăn' : 'Thức uống'}</span>
                  </div>
                  <PartyItemIcon id={item.id} />
                  <div className="text-xs font-extrabold text-slate-900">{item.labelEn}</div>
                  <div className="text-[11px] font-semibold text-slate-500">{item.labelVi}</div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={trayIds.length === 0}
                onClick={handleServe}
                className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
              >
                <Cake className="w-4 h-4" />
                Phục vụ bàn tiệc
              </button>
              <button
                type="button"
                disabled={trayIds.length === 0}
                onClick={() => {
                  soundService.playClick();
                  setTrayIds([]);
                  setFeedback(null);
                }}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Dọn khay
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchMission(missionIdx - 1)}
                className="btn-3d btn-3d-surface px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Khách trước
              </button>
              <button
                type="button"
                onClick={() => switchMission(missionIdx + 1)}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
              >
                Khách tiếp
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
              <div className="font-display font-extrabold text-sm sm:text-base flex items-center gap-2">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span>{feedback.messageVi}</span>
              </div>
              <p className="text-xs font-semibold">{mission.explanationVi}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
