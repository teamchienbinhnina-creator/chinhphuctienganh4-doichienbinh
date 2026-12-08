import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, MapPin, Plane, Volume2, XCircle } from 'lucide-react';
import { HOLIDAY_MISSIONS, HOLIDAY_PLACES } from '../data/simulationQuestions';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

export const HolidayAdventureSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = HOLIDAY_MISSIONS[missionIdx];

  const [selectedVerb, setSelectedVerb] = useState<'was' | 'were' | null>(null);
  const [selectedPrep, setSelectedPrep] = useState<'on' | 'at' | 'in' | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [result, setResult] = useState<{
    isCorrect: boolean;
    verbOk: boolean;
    prepOk: boolean;
    placeOk: boolean;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const selectedPlace = HOLIDAY_PLACES.find((p) => p.id === selectedPlaceId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-6]$/.test(e.key)) {
        const place = HOLIDAY_PLACES[Number(e.key) - 1];
        if (place) {
          e.preventDefault();
          soundService.playClick();
          setSelectedPlaceId(place.id);
          setResult(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const switchMission = (nextIdx: number) => {
    const wrapped = (nextIdx + HOLIDAY_MISSIONS.length) % HOLIDAY_MISSIONS.length;
    setMissionIdx(wrapped);
    setSelectedVerb(null);
    setSelectedPrep(null);
    setSelectedPlaceId(null);
    setResult(null);
    soundService.playClick();
  };

  const handleCheck = () => {
    if (!selectedVerb || !selectedPrep || !selectedPlaceId) return;
    const verbOk = selectedVerb === mission.correctVerb;
    const prepOk = selectedPrep === mission.correctPrep;
    const placeOk = selectedPlaceId === mission.targetPlaceId;
    const isCorrect = verbOk && prepOk && placeOk;

    setResult({ isCorrect, verbOk, prepOk, placeOk });

    recordQuestionResult({
      question: mission.questionRecord,
      isCorrect,
      studentDisplay: `${mission.subjectEn} ${selectedVerb} ${selectedPrep} ${selectedPlace?.labelEn || ''}`,
      correctDisplay: mission.fullSentenceEn,
      sessionKey: 'sim-holiday-adventure',
    });

    if (isCorrect) {
      soundService.playCorrect();
      soundService.speakEnglish(mission.fullSentenceEn);
      setSolvedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
    } else {
      soundService.playWrong();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#0284C7]">
            UNIT 10 · HOLIDAY ADVENTURE · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Luyện chia đúng động từ quá khứ <em>was / were</em>, chọn đúng giới từ <em>on / at / in</em> và định vị đúng địa điểm du lịch trên bản đồ kỳ nghỉ hè.
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Đã hoàn thành {solvedIds.length} / {HOLIDAY_MISSIONS.length} bưu thiếp
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive 3D Cartoon Adventure Map */}
        <div className="lg:col-span-7 space-y-3">
          <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-1">
            <div className="text-xs font-extrabold text-[#0284C7]">
              Bưu thiếp du lịch #{missionIdx + 1} / {HOLIDAY_MISSIONS.length}
            </div>
            <div className="text-lg font-display font-extrabold text-slate-900">
              {mission.clueVi}
            </div>
          </div>

          <div className="relative rounded-3xl overflow-hidden border-2 border-sky-300 bg-gradient-to-br from-sky-200 via-cyan-100 to-emerald-100 p-3 min-h-[280px] sm:min-h-[320px]">
            {/* Illustrated Cartoon World & Nature Map SVG */}
            <svg viewBox="0 0 600 320" className="w-full h-full block" aria-hidden="true">
              {/* Ocean background */}
              <rect width="600" height="320" rx="18" fill="#7DD3FC" />
              {/* Soft island landmasses */}
              <path
                d="M40 70 Q130 25 220 75 Q260 130 200 175 Q110 210 55 150 Z"
                fill="#86EFAC"
                stroke="#22C55E"
                strokeWidth="3"
              />
              <path
                d="M240 60 Q320 35 375 95 Q360 155 280 150 Q220 130 240 60 Z"
                fill="#4ADE80"
                stroke="#16A34A"
                strokeWidth="3"
              />
              <path
                d="M65 185 Q145 170 215 215 Q195 275 105 265 Q50 245 65 185 Z"
                fill="#FDE68A"
                stroke="#F59E0B"
                strokeWidth="3"
              />
              <path
                d="M390 45 Q490 35 555 90 Q540 150 445 140 Q375 110 390 45 Z"
                fill="#C4B5FD"
                stroke="#7C3AED"
                strokeWidth="3"
              />
              <path
                d="M285 185 Q370 175 410 235 Q365 285 290 265 Z"
                fill="#FBCFE8"
                stroke="#EC4899"
                strokeWidth="3"
              />
              <path
                d="M425 185 Q515 175 565 245 Q520 295 435 275 Z"
                fill="#FED7AA"
                stroke="#F97316"
                strokeWidth="3"
              />
              {/* Dotted travel route arcs */}
              <path
                d="M135 215 Q260 120 440 85"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeDasharray="7 7"
              />
              <path
                d="M295 110 Q380 185 480 230"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeDasharray="7 7"
              />
            </svg>

            {/* Interactive Map Destination Pins */}
            {HOLIDAY_PLACES.map((place, idx) => {
              const active = selectedPlaceId === place.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedPlaceId(place.id);
                    setResult(null);
                  }}
                  style={{ left: `${place.mapX}%`, top: `${place.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-2xl border-2 font-display font-extrabold text-[11px] sm:text-sm flex items-center gap-1 shadow-md transition-transform cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white border-amber-400 scale-110 z-20'
                      : 'bg-white text-slate-900 border-slate-300 hover:scale-105 z-10'
                  }`}
                >
                  <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ color: active ? '#FBBF24' : place.color }} />
                  <span>
                    {idx + 1}. {place.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile & keyboard-friendly destination selector grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {HOLIDAY_PLACES.map((place, idx) => {
              const active = selectedPlaceId === place.id;
              return (
                <button
                  key={`btn-${place.id}`}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedPlaceId(place.id);
                    setResult(null);
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 border-amber-400 text-white'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-sky-300'
                  }`}
                >
                  <div className="text-xs font-extrabold truncate">
                    {idx + 1}. {place.labelEn}
                  </div>
                  <div className={`text-[11px] font-semibold truncate ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                    {place.labelVi}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Sentence Builder Control Deck */}
        <div className="lg:col-span-5 space-y-4">
          {/* Live Sentence Preview */}
          <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 space-y-3">
            <div className="text-xs font-extrabold text-slate-500">CÂU BƯU THIẾP ĐANG GHÉP</div>
            <div className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-relaxed flex flex-wrap items-center gap-1.5">
              <span>{mission.subjectEn}</span>
              <span
                className={`px-2.5 py-0.5 rounded-xl border-2 ${
                  result
                    ? result.verbOk
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : 'bg-rose-100 border-rose-500 text-rose-900'
                    : 'bg-purple-50 border-purple-300 text-[#7C3AED]'
                }`}
              >
                {selectedVerb || 'was/were'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-xl border-2 ${
                  result
                    ? result.prepOk
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : 'bg-rose-100 border-rose-500 text-rose-900'
                    : 'bg-sky-50 border-sky-300 text-[#0284C7]'
                }`}
              >
                {selectedPrep || 'on/at/in'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-xl border-2 ${
                  result
                    ? result.placeOk
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                      : 'bg-rose-100 border-rose-500 text-rose-900'
                    : 'bg-amber-50 border-amber-300 text-amber-800'
                }`}
              >
                {selectedPlace?.labelEn || 'địa điểm'}
              </span>
              <span>{mission.timeExprEn}.</span>
            </div>
          </div>

          {/* Step 1: was / were */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600">
              1. Chọn động từ quá khứ cho chủ ngữ “{mission.subjectEn}”:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['was', 'were'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedVerb(v);
                    setResult(null);
                  }}
                  className={`py-3 rounded-2xl font-display font-extrabold text-lg border-2 cursor-pointer ${
                    selectedVerb === v
                      ? 'bg-[#7C3AED] border-[#5B21B6] text-white shadow-[0_3px_0_#4C1D95]'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-purple-400'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: on / at / in */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600">
              2. Chọn giới từ chỉ địa điểm đúng (on / at / in):
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['on', 'at', 'in'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSelectedPrep(p);
                    setResult(null);
                  }}
                  className={`py-3 rounded-2xl font-display font-extrabold text-lg border-2 cursor-pointer ${
                    selectedPrep === p
                      ? 'bg-[#0284C7] border-[#0369A1] text-white shadow-[0_3px_0_#075985]'
                      : 'bg-white border-slate-200 text-slate-800 hover:border-sky-400'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              disabled={!selectedVerb || !selectedPrep || !selectedPlaceId}
              onClick={handleCheck}
              className="btn-3d btn-3d-green flex-1 py-2.5 text-sm whitespace-nowrap"
            >
              <Plane className="w-4 h-4" />
              Gửi bưu thiếp & Kiểm tra
            </button>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => switchMission(missionIdx - 1)}
                className="btn-3d btn-3d-surface px-3 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => switchMission(missionIdx + 1)}
                className="btn-3d btn-3d-sky px-3.5 py-2 text-xs whitespace-nowrap"
              >
                Bưu thiếp tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {result && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-2 ${
                result.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display font-extrabold text-sm sm:text-base flex items-center gap-2">
                  {result.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Tuyệt vời! {mission.fullSentenceEn}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>Hãy chỉnh lại các ô viền đỏ rồi gửi lại ngay nhé!</span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(mission.fullSentenceEn)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe câu chuẩn
                </button>
              </div>
              <p className="text-xs font-semibold">{mission.explanationVi}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
