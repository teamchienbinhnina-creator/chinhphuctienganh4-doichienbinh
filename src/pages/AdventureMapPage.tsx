import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Compass,
  Gamepad2,
  Play,
  Sparkles,
  Swords,
  Volume2,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { UNITS_DATA } from '../data/units';
import { getApprovedQuestionsByUnit } from '../data/officialQuestions';
import { getExtendedQuestionsByUnit } from '../data/extendedQuestions';
import { BOSSES_CATALOG, getBossForUnit } from '../games/gamePool';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { IslandPortalArt, type PortalIslandVariant } from '../components/IslandPortalArt';

interface AdventureMapPageProps {
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

const UNIT_ISLAND_ART: Record<string, PortalIslandVariant> = {
  'unit-1': 'adventure-map',
  'unit-2': 'official-review',
  'unit-3': 'adventure-map',
  'unit-4': 'mini-games',
  'unit-5': 'mini-games',
  'unit-6': 'extended-practice',
  'unit-7': 'interactive-lab',
  'unit-8': 'extended-practice',
  'unit-9': 'boss-battle',
  'unit-10': 'adventure-map',
};

// Coordinates for 10 floating islands across a 1000x520 sky map SVG
const ISLAND_COORDS: Array<{ x: number; y: number }> = [
  { x: 110, y: 120 }, // Unit 1: Friendship Island
  { x: 295, y: 85 },  // Unit 2: Time Town
  { x: 495, y: 125 }, // Unit 3: Week Village
  { x: 700, y: 85 },  // Unit 4: Birthday Kingdom
  { x: 880, y: 145 }, // Unit 5: Talent Mountain
  { x: 865, y: 345 }, // Unit 6: School City
  { x: 675, y: 405 }, // Unit 7: Timetable Station
  { x: 485, y: 340 }, // Unit 8: Dream Academy
  { x: 290, y: 405 }, // Unit 9: Sports Arena
  { x: 115, y: 335 }, // Unit 10: Holiday Paradise
];

export const AdventureMapPage: React.FC<AdventureMapPageProps> = ({
  initialUnitId,
  onNavigate,
}) => {
  const { progress } = useGame();
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId || 'unit-1');

  const selectedUnit = useMemo(
    () => UNITS_DATA.find((u) => u.id === selectedUnitId) || UNITS_DATA[0],
    [selectedUnitId]
  );

  const unitQuestions = useMemo(
    () => getApprovedQuestionsByUnit(selectedUnit.id),
    [selectedUnit.id]
  );

  const unitExtendedQuestions = useMemo(
    () => getExtendedQuestionsByUnit(selectedUnit.id),
    [selectedUnit.id]
  );

  const unitStatsByUnitId = useMemo(() => {
    const map: Record<string, { total: number; mastered: number }> = {};
    UNITS_DATA.forEach((u) => {
      const qs = [...getApprovedQuestionsByUnit(u.id), ...getExtendedQuestionsByUnit(u.id)];
      const masteredSet = new Set(
        progress.attemptsHistory
          .filter((a) => a.unitId === u.id && a.isCorrect)
          .map((a) => a.questionId)
      );
      map[u.id] = { total: qs.length, mastered: masteredSet.size };
    });
    return map;
  }, [progress.attemptsHistory]);

  const unitBossId = getBossForUnit(selectedUnit.id);
  const unitBossMeta =
    BOSSES_CATALOG.find((b) => b.id === unitBossId) || BOSSES_CATALOG[0];

  const pathPoints = ISLAND_COORDS.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-scene-enter">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Thế giới
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900 mt-1">
            Bản đồ 10 Hòn Đảo Tri Thức
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">
            Chọn bất kỳ hòn đảo nào từ Unit 1 đến Unit 10 để học Từ vựng, luyện Đề cương, chơi Mini Game hoặc khiêu chiến Boss.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'mini-games', unitId: selectedUnit.id });
            }}
            className="btn-3d btn-3d-orange px-4 py-2 text-sm"
          >
            <Gamepad2 className="w-4 h-4" />
            8 Mini Games
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'boss-battle', bossId: unitBossId, unitId: selectedUnit.id });
            }}
            className="btn-3d btn-3d-purple px-4 py-2 text-sm"
          >
            <Swords className="w-4 h-4" />
            Đấu Trường Boss
          </button>
        </div>
      </div>

      {/* Interactive Fantasy Floating Islands Map */}
      <div className="rounded-3xl overflow-hidden border-2 border-sky-300 shadow-[0_8px_0_#BAE6FD] bg-gradient-to-b from-[#0EA5E9] via-[#7DD3FC] to-[#E0F2FE] p-3 sm:p-5">
        <div className="relative w-full overflow-x-auto">
          <svg
            viewBox="0 0 1000 500"
            className="w-full min-w-[680px] h-auto select-none"
            role="img"
            aria-label="Bản đồ 10 đảo bay Unit 1 đến Unit 10"
          >
            <defs>
              <radialGradient id="sunGlowMap" cx="85%" cy="15%" r="32%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#FDE047" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="skyPathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#FBBF24" />
              </linearGradient>
              <linearGradient id="waterfallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.15" />
              </linearGradient>
              <filter id="islandShadow" x="-15%" y="-15%" width="130%" height="140%">
                <feDropShadow dx="0" dy="8" stdDeviation="4" floodColor="#0369A1" floodOpacity="0.22" />
              </filter>
            </defs>

            {/* Warm Sunlight Horizon Glow */}
            <rect x="0" y="0" width="1000" height="500" fill="url(#sunGlowMap)" />
            <circle cx="910" cy="48" r="28" fill="#FEF08A" opacity="0.9" />

            {/* Soft decorative clouds */}
            <g className="animate-float-cloud" opacity="0.88">
              <ellipse cx="180" cy="48" rx="52" ry="18" fill="#FFFFFF" />
              <ellipse cx="210" cy="42" rx="34" ry="15" fill="#FFFFFF" />
              <ellipse cx="590" cy="52" rx="60" ry="19" fill="#FFFFFF" />
              <ellipse cx="630" cy="44" rx="38" ry="15" fill="#FFFFFF" />
              <ellipse cx="830" cy="240" rx="48" ry="16" fill="#FFFFFF" />
              <ellipse cx="260" cy="245" rx="58" ry="18" fill="#FFFFFF" />
              <ellipse cx="520" cy="462" rx="55" ry="16" fill="#FFFFFF" />
            </g>

            {/* Glowing golden dotted sky-bridge connecting islands 1 -> 10 */}
            <polyline
              points={pathPoints}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="12"
              strokeOpacity="0.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={pathPoints}
              fill="none"
              stroke="url(#skyPathGrad)"
              strokeWidth="7"
              strokeDasharray="14 10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* 10 Floating Island Nodes */}
            {UNITS_DATA.map((unit, idx) => {
              const coord = ISLAND_COORDS[idx];
              const isSelected = unit.id === selectedUnit.id;
              const stats = unitStatsByUnitId[unit.id] || { total: 0, mastered: 0 };
              const stars =
                stats.mastered >= 12 ? 3 : stats.mastered >= 6 ? 2 : stats.mastered >= 2 ? 1 : 0;
              const done = stars >= 2;

              return (
                <g
                  key={unit.id}
                  transform={`translate(${coord.x}, ${coord.y})`}
                  onClick={() => {
                    soundService.playClick();
                    setSelectedUnitId(unit.id);
                  }}
                  className="cursor-pointer group"
                  filter="url(#islandShadow)"
                >
                  {/* Selection halo */}
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r="58"
                      fill="#FFFFFF"
                      fillOpacity="0.35"
                      stroke="#FBBF24"
                      strokeWidth="4.5"
                    />
                  )}

                  {/* Decorative sky waterfall on alternating islands */}
                  {idx % 2 === 1 && (
                    <rect
                      x="14"
                      y="10"
                      width="10"
                      height="36"
                      rx="5"
                      fill="url(#waterfallGrad)"
                    />
                  )}

                  {/* Floating rock underside with 3D facet shading */}
                  <polygon points="-44,10 44,10 22,40 -18,38" fill="#92400E" />
                  <polygon points="-34,12 18,12 8,36 -14,34" fill="#B45309" />
                  <polygon points="18,12 42,10 22,40 8,36" fill="#78350F" opacity="0.55" />

                  {/* Grassy island cap */}
                  <ellipse
                    cx="0"
                    cy="6"
                    rx="48"
                    ry="21"
                    fill={done ? '#22C55E' : '#4ADE80'}
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                  {/* Mini cartoon tree accent */}
                  <circle cx="-30" cy="-4" r="7" fill="#16A34A" />
                  <circle cx="31" cy="-3" r="6" fill="#15803D" />

                  {/* Unit landmark badge */}
                  <circle
                    cx="0"
                    cy="-12"
                    r="23"
                    fill={unit.accentColor}
                    stroke="#FFFFFF"
                    strokeWidth="3.5"
                  />
                  <text
                    x="0"
                    y="-6"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="17"
                    fontWeight="800"
                    fontFamily="Baloo 2, sans-serif"
                  >
                    U{unit.number}
                  </text>

                  {/* 3-Star mastery indicator above badge */}
                  <text
                    x="0"
                    y="-40"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="900"
                    fill={stars > 0 ? '#FBBF24' : '#FFFFFF'}
                    stroke="#0F172A"
                    strokeWidth="0.6"
                  >
                    {'★'.repeat(stars)}
                    {'☆'.repeat(3 - stars)}
                  </text>

                  {/* Island name pillplate */}
                  <rect
                    x="-70"
                    y="38"
                    width="140"
                    height="26"
                    rx="11"
                    fill={isSelected ? '#0F172A' : '#FFFFFF'}
                    stroke={isSelected ? '#FBBF24' : '#CBD5E1'}
                    strokeWidth="2"
                  />
                  <text
                    x="0"
                    y="55"
                    textAnchor="middle"
                    fill={isSelected ? '#FFFFFF' : '#0F172A'}
                    fontSize="11.5"
                    fontWeight="800"
                    fontFamily="Nunito, sans-serif"
                  >
                    {unit.islandName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile/Quick Unit Selector Strip */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
          {UNITS_DATA.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setSelectedUnitId(u.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                u.id === selectedUnit.id
                  ? 'bg-slate-900 text-amber-300'
                  : 'bg-white/90 text-slate-700 hover:bg-white'
              }`}
            >
              Unit {u.number}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Island Detail Mission Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 portal-card overflow-hidden">
          {/* Scenic 3D Floating Island Banner for Selected Unit */}
          <div className="relative h-52 sm:h-56 w-full bg-[#1D78D8] overflow-hidden">
            <IslandPortalArt variant={UNIT_ISLAND_ART[selectedUnit.id] || 'adventure-map'} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09142B]/95 via-[#09142B]/45 to-transparent" />
            <div className="absolute inset-x-5 bottom-4 flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#FDE047]">
                  Unit {selectedUnit.number} · {selectedUnit.islandThemeVi}
                </div>
                <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight drop-shadow-sm">
                  {selectedUnit.islandName} — {selectedUnit.title}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-200 mt-0.5 line-clamp-2 max-w-xl">
                  {selectedUnit.summaryVi}
                </p>
              </div>
              <div className="text-right tabular-nums shrink-0">
                <div className="text-[11px] font-bold text-sky-200">Đề cương · Mở rộng</div>
                <div className="text-lg font-display font-extrabold text-white">
                  {unitQuestions.length} · {unitExtendedQuestions.length} câu
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
          {/* Island Missions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'vocab-grammar', unitId: selectedUnit.id });
              }}
              className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-200 hover:border-[#0284C7] text-left space-y-1.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-[#0284C7]" />
                  Từ vựng, Phát âm & Ngữ pháp
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-xs font-semibold text-slate-600">
                {selectedUnit.vocabulary.length} từ có IPA SGK · {selectedUnit.phonics?.length || 0} âm Phonics · {selectedUnit.grammar.length} cấu trúc ngữ pháp
              </p>
            </button>

            <button
              type="button"
              disabled={unitQuestions.length === 0}
              onClick={() => {
                soundService.playClick();
                onNavigate({
                  page: 'practice',
                  sessionKey: `unit-${selectedUnit.number}-official`,
                  title: `Unit ${selectedUnit.number}: ${selectedUnit.islandName}`,
                  subtitle: `Câu hỏi Đề cương chính thức thuộc ${selectedUnit.title}`,
                  sourceMode: 'UNIT',
                  questionIds: unitQuestions.map((q) => q.id),
                  forceRestart: false,
                  returnTo: 'adventure-map',
                });
              }}
              className={`p-4 rounded-2xl border-2 text-left space-y-1.5 transition-all ${
                unitQuestions.length > 0
                  ? 'bg-emerald-50 border-emerald-300 hover:border-emerald-500 cursor-pointer'
                  : 'bg-slate-50 border-slate-200 opacity-75 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Play className="w-5 h-5 text-emerald-600" />
                  Đề cương chính thức
                </span>
                <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
                  {unitQuestions.length} câu
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-600">
                {unitQuestions.length > 0
                  ? 'Luyện ngay các câu hỏi chính thức đã trích xuất từ Đề cương thuộc Unit này.'
                  : 'Unit này thuộc bảng Part 22 tự đối chiếu trong Đề cương. Hãy luyện bộ Mở rộng SGK ngay bên cạnh!'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({
                  page: 'practice',
                  sessionKey: `ext-unit-${selectedUnit.id}`,
                  title: `Mở rộng SGK Unit ${selectedUnit.number}: ${selectedUnit.title}`,
                  subtitle: 'Ngân hàng SGK Global Success 4 · Phonics, Bài đọc & Level 1–3',
                  sourceMode: 'EXTENDED',
                  questionIds: unitExtendedQuestions.map((q) => q.id),
                  forceRestart: false,
                  returnTo: 'adventure-map',
                });
              }}
              className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-300 hover:border-[#7C3AED] text-left space-y-1.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#7C3AED]" />
                  Luyện mở rộng (SGK)
                </span>
                <span className="text-xs font-extrabold text-[#7C3AED] tabular-nums">
                  {unitExtendedQuestions.length} câu
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Phonics Lesson 3, bài đọc hiểu SGK, ghép từ, sửa lỗi và dịch câu từ Level 1 đến Level 3.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({
                  page: 'boss-battle',
                  bossId: unitBossId,
                  unitId: selectedUnit.id,
                });
              }}
              className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 hover:border-orange-500 text-left space-y-1.5 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Swords className="w-5 h-5 text-orange-600" />
                  Đấu Boss: {unitBossMeta.nameEn}
                </span>
                <span className="text-xs font-extrabold text-orange-700">+200 XP</span>
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Khiêu chiến {unitBossMeta.nameVi} ({unitBossMeta.hp} HP) để săn huy hiệu và mở đường tới Final Boss!
              </p>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'mini-games', unitId: selectedUnit.id });
            }}
            className="w-full p-3.5 rounded-2xl bg-sky-50/80 border-2 border-sky-200 hover:border-sky-400 flex items-center justify-between gap-3 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Gamepad2 className="w-5 h-5 text-sky-600 shrink-0" />
              <div className="text-left">
                <div className="font-display font-extrabold text-sm text-slate-900">
                  Chơi Mini Game riêng cho Unit {selectedUnit.number}
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  Rabbit Harvest, Racing, Treasure Hunt, Space, Balloon Pop, Word Puzzle, Memory Cards...
                </div>
              </div>
            </div>
            <span className="text-xs font-extrabold text-sky-700 shrink-0">Mở ngay →</span>
          </button>
          </div>
        </div>

        {/* Right: Quick Vocabulary Preview with click-to-pronounce */}
        <div className="lg:col-span-5 quest-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#7C3AED]" />
              Từ vựng trọng tâm Unit {selectedUnit.number}
            </h3>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'vocab-grammar', unitId: selectedUnit.id });
              }}
              className="text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
            >
              Mở sổ đầy đủ →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {selectedUnit.vocabulary.slice(0, 8).map((v) => (
              <button
                key={v.word}
                type="button"
                onClick={() => soundService.speakEnglish(v.word)}
                className="p-3 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                title="Nhấn để nghe phát âm"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 truncate">{v.word}</div>
                  <div className="text-xs font-semibold text-slate-500 truncate">{v.meaningVi}</div>
                </div>
                <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
