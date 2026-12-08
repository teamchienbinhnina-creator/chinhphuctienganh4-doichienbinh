import React, { useState } from 'react';
import { Building2, CheckCircle2, ChevronLeft, ChevronRight, Minus, Plus, Volume2, XCircle } from 'lucide-react';
import { SCHOOL_MISSIONS, type SchoolLocationId } from '../data/simulationQuestions';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

const LOCATIONS: Array<{ id: SchoolLocationId; labelEn: string; labelVi: string }> = [
  { id: 'mountains', labelEn: 'in the mountains', labelVi: 'Vùng núi' },
  { id: 'village', labelEn: 'in the village', labelVi: 'Làng quê' },
  { id: 'town', labelEn: 'in the town', labelVi: 'Thị trấn' },
  { id: 'city', labelEn: 'in the city', labelVi: 'Thành phố' },
];

export const BuildYourSchoolSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const [missionIdx, setMissionIdx] = useState(0);
  const mission = SCHOOL_MISSIONS[missionIdx];

  const [location, setLocation] = useState<SchoolLocationId>('mountains');
  const [counts, setCounts] = useState({
    buildings: 1,
    computerRooms: 1,
    gardens: 1,
    playgrounds: 1,
  });
  const [grammarAnswer, setGrammarAnswer] = useState<string>('');
  const [result, setResult] = useState<{
    isCorrect: boolean;
    checks: {
      location: boolean;
      buildings: boolean;
      computerRooms: boolean;
      gardens: boolean;
      playgrounds: boolean;
      grammar: boolean;
    };
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const switchMission = (nextIdx: number) => {
    const wrapped = (nextIdx + SCHOOL_MISSIONS.length) % SCHOOL_MISSIONS.length;
    setMissionIdx(wrapped);
    setLocation('mountains');
    setCounts({ buildings: 1, computerRooms: 1, gardens: 1, playgrounds: 1 });
    setGrammarAnswer('');
    setResult(null);
    soundService.playClick();
  };

  const adjustCount = (key: keyof typeof counts, delta: number, max: number) => {
    soundService.playClick();
    setResult(null);
    setCounts((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(max, prev[key] + delta)),
    }));
  };

  const handleCheck = () => {
    const checks = {
      location: location === mission.targetLocation,
      buildings: counts.buildings === mission.targetCounts.buildings,
      computerRooms: counts.computerRooms === mission.targetCounts.computerRooms,
      gardens: counts.gardens === mission.targetCounts.gardens,
      playgrounds: counts.playgrounds === mission.targetCounts.playgrounds,
      grammar: grammarAnswer === mission.correctGrammarChoice,
    };

    const allOk = Object.values(checks).every(Boolean);
    setResult({ isCorrect: allOk, checks });

    recordQuestionResult({
      question: mission.questionRecord,
      isCorrect: allOk,
      studentDisplay: `${location} · ${counts.buildings}B/${counts.computerRooms}CR/${counts.gardens}G/${counts.playgrounds}P · ${grammarAnswer || '—'}`,
      correctDisplay: `${mission.targetLocation} · ${mission.targetCounts.buildings}B/${mission.targetCounts.computerRooms}CR/${mission.targetCounts.gardens}G/${mission.targetCounts.playgrounds}P · ${mission.correctGrammarChoice}`,
      sessionKey: 'sim-build-your-school',
    });

    if (allOk) {
      soundService.playCorrect();
      soundService.speakEnglish(mission.descriptionEn);
      setSolvedIds((prev) => (prev.includes(mission.id) ? prev : [...prev, mission.id]));
    } else {
      soundService.playWrong();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-emerald-700">
            UNIT 6 · BUILD YOUR SCHOOL · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Đọc mô tả trường học Tiếng Anh, dựng đúng vị trí & số lượng cơ sở vật chất trên bản đồ 3D rồi chia đúng số ít / số nhiều (<em>There is / There are</em>).
          </p>
        </div>
        <div className="text-xs font-extrabold text-slate-600 tabular-nums">
          Hoàn thành {solvedIds.length} / {SCHOOL_MISSIONS.length} ngôi trường
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live 3D Cartoon Campus SVG Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-emerald-800">
              <span>{mission.titleVi}</span>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(mission.descriptionEn)}
                className="inline-flex items-center gap-1 text-[#0284C7] hover:underline cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Nghe mô tả
              </button>
            </div>
            <p className="text-base font-display font-extrabold text-slate-900 leading-snug">
              “{mission.descriptionEn}”
            </p>
          </div>

          <div className="rounded-3xl overflow-hidden border-2 border-sky-200 bg-sky-100 shadow-sm">
            <svg viewBox="0 0 540 270" className="w-full h-auto block" role="img" aria-label="Bản đồ trường học đang xây dựng">
              {/* Sky */}
              <rect x="0" y="0" width="540" height="145" fill="#BAE6FD" />
              <circle cx="485" cy="42" r="22" fill="#FDE047" />

              {/* Dynamic Backdrop based on selected location */}
              {location === 'mountains' && (
                <g>
                  <polygon points="0,145 95,42 195,145" fill="#4ADE80" />
                  <polygon points="130,145 250,28 370,145" fill="#22C55E" />
                  <polygon points="320,145 435,52 540,145" fill="#16A34A" />
                </g>
              )}
              {location === 'city' && (
                <g fill="#94A3B8">
                  <rect x="20" y="45" width="44" height="100" rx="4" />
                  <rect x="75" y="25" width="52" height="120" rx="4" fill="#64748B" />
                  <rect x="140" y="60" width="40" height="85" rx="4" />
                  <rect x="370" y="38" width="50" height="107" rx="4" fill="#64748B" />
                  <rect x="435" y="55" width="46" height="90" rx="4" />
                </g>
              )}
              {location === 'village' && (
                <g>
                  <ellipse cx="140" cy="145" rx="160" ry="34" fill="#86EFAC" />
                  <ellipse cx="420" cy="145" rx="160" ry="34" fill="#4ADE80" />
                  <rect x="45" y="96" width="38" height="28" fill="#FEF3C7" />
                  <polygon points="40,96 64,74 88,96" fill="#EF4444" />
                  <rect x="440" y="102" width="36" height="26" fill="#FEF3C7" />
                  <polygon points="435,102 458,82 481,102" fill="#F97316" />
                </g>
              )}
              {location === 'town' && (
                <g>
                  <rect x="30" y="88" width="54" height="57" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
                  <rect x="96" y="76" width="56" height="69" rx="4" fill="#FED7AA" stroke="#EA580C" strokeWidth="2" />
                  <rect x="390" y="82" width="60" height="63" rx="4" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2" />
                </g>
              )}

              {/* Campus Ground */}
              <rect x="0" y="140" width="540" height="130" fill="#BBF7D0" />
              <rect x="20" y="150" width="500" height="106" rx="18" fill="#ECFDF5" stroke="#34D399" strokeWidth="3" />

              {/* Rendered Buildings (up to 3) */}
              {Array.from({ length: counts.buildings }).map((_, i) => {
                const bx = 42 + i * 74;
                return (
                  <g key={`b-${i}`}>
                    <rect x={bx} y="92" width="60" height="74" rx="8" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
                    <polygon points={`${bx - 4},94 ${bx + 30},70 ${bx + 64},94`} fill="#EF4444" />
                    <rect x={bx + 10} y="106" width="14" height="14" rx="2" fill="#E0F2FE" />
                    <rect x={bx + 36} y="106" width="14" height="14" rx="2" fill="#E0F2FE" />
                    <rect x={bx + 23} y="136" width="14" height="30" rx="2" fill="#FEF3C7" />
                  </g>
                );
              })}

              {/* Rendered Computer Rooms (up to 2) */}
              {Array.from({ length: counts.computerRooms }).map((_, i) => {
                const cx = 290 + i * 108;
                return (
                  <g key={`cr-${i}`}>
                    <rect x={cx} y="108" width="94" height="58" rx="10" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
                    <rect x={cx + 12} y="120" width="28" height="20" rx="3" fill="#0F172A" stroke="#E0F2FE" strokeWidth="2" />
                    <rect x={cx + 52} y="120" width="28" height="20" rx="3" fill="#0F172A" stroke="#E0F2FE" strokeWidth="2" />
                    <text x={cx + 47} y="156" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800">
                      IT ROOM
                    </text>
                  </g>
                );
              })}

              {/* Rendered Gardens (up to 3) */}
              {Array.from({ length: counts.gardens }).map((_, i) => {
                const gx = 42 + i * 80;
                return (
                  <g key={`g-${i}`}>
                    <rect x={gx} y="188" width="68" height="52" rx="12" fill="#4ADE80" stroke="#15803D" strokeWidth="2" />
                    <circle cx={gx + 18} cy="208" r="8" fill="#16A34A" />
                    <circle cx={gx + 48} cy="206" r="6" fill="#F43F5E" />
                    <circle cx={gx + 34} cy="224" r="6" fill="#FACC15" />
                  </g>
                );
              })}

              {/* Rendered Playgrounds (up to 2) */}
              {Array.from({ length: counts.playgrounds }).map((_, i) => {
                const px = 296 + i * 106;
                return (
                  <g key={`p-${i}`}>
                    <rect x={px} y="184" width="96" height="56" rx="12" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                    <rect x={px + 8} y="192" width="80" height="40" rx="6" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
                    <circle cx={px + 48} cy="212" r="7" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Architect Controls & Singular/Plural Check */}
        <div className="lg:col-span-5 space-y-4">
          {/* Location Picker */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600 flex items-center justify-between">
              <span>1. Chọn vị trí trường học (Where is it?):</span>
              {result && (
                <span className={result.checks.location ? 'text-emerald-600' : 'text-rose-600'}>
                  {result.checks.location ? '✓ Đúng vị trí' : '✗ Chưa đúng vị trí'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setLocation(loc.id);
                    setResult(null);
                  }}
                  className={`px-3 py-2.5 rounded-xl border-2 text-left cursor-pointer ${
                    location === loc.id
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <div className="text-xs font-extrabold">{loc.labelEn}</div>
                  <div className="text-[11px] font-semibold opacity-80">{loc.labelVi}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Facility Counters */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-600">
              2. Xây đúng số lượng cơ sở vật chất:
            </div>
            {(
              [
                { key: 'buildings', label: 'Buildings (Tòa nhà)', max: 3 },
                { key: 'computerRooms', label: 'Computer rooms (Phòng máy)', max: 2 },
                { key: 'gardens', label: 'Gardens (Khu vườn)', max: 3 },
                { key: 'playgrounds', label: 'Playgrounds (Sân chơi)', max: 2 },
              ] as const
            ).map((item) => {
              const ok = result?.checks[item.key];
              return (
                <div
                  key={item.key}
                  className={`px-3.5 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${
                    ok === true
                      ? 'bg-emerald-50 border-emerald-300'
                      : ok === false
                        ? 'bg-rose-50 border-rose-300'
                        : 'bg-white border-slate-200'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-bold text-slate-800">{item.label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjustCount(item.key, -1, item.max)}
                      aria-label={`Giảm ${item.label}`}
                      className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4 text-slate-700" />
                    </button>
                    <span className="w-6 text-center font-display font-extrabold text-lg text-[#0284C7] tabular-nums">
                      {counts[item.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustCount(item.key, 1, item.max)}
                      aria-label={`Tăng ${item.label}`}
                      className="w-9 h-9 rounded-xl bg-sky-100 hover:bg-sky-200 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-[#0284C7]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Singular / Plural Grammar Choice */}
          <div className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 space-y-2.5">
            <div className="text-xs font-extrabold text-[#0284C7]">
              3. Hoàn thành câu ngữ pháp (Số ít / Số nhiều):
            </div>
            <div className="text-sm font-bold text-slate-900">
              {mission.grammarSentenceBefore}
              <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-300 text-[#0284C7] font-extrabold">
                {grammarAnswer || '___'}
              </span>
              {mission.grammarSentenceAfter}
            </div>
            <div className="flex flex-wrap gap-2">
              {mission.grammarChoices.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setGrammarAnswer(ch);
                    setResult(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border-2 cursor-pointer whitespace-nowrap ${
                    grammarAnswer === ch
                      ? 'bg-[#0284C7] border-[#0369A1] text-white'
                      : 'bg-white border-sky-200 text-slate-700 hover:border-[#0284C7]'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          {/* Check & Navigate */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={!grammarAnswer}
              onClick={handleCheck}
              className="btn-3d btn-3d-green flex-1 py-2.5 text-sm whitespace-nowrap"
            >
              <Building2 className="w-4 h-4" />
              Nghiệm thu trường học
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
                Bản thiết kế tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {result && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-1.5 ${
                result.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="font-display font-extrabold text-sm flex items-center gap-2">
                {result.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Xuất sắc! Ngôi trường đúng y hệt bản thiết kế và chuẩn ngữ pháp!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    <span>Vài mục đánh dấu đỏ chưa khớp mô tả — chỉnh lại trực tiếp rồi nghiệm thu tiếp nhé!</span>
                  </>
                )}
              </div>
              <p className="text-xs font-semibold">{mission.explanationVi}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
