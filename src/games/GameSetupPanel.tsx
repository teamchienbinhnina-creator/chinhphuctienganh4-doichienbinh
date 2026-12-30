import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Gamepad2, Play, Target } from 'lucide-react';
import type { DifficultyLevel } from '../types/curriculum';
import { getUnitsForGrade } from '../data/gradeRegistry';
import { GAME_SKILL_OPTIONS, type GameFilterConfig, type GameSkillFilter } from './gamePool';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';
import { SmartLazyImage } from '../components/SmartLazyImage';

interface GameSetupPanelProps {
  titleVi: string;
  titleEn: string;
  taglineVi: string;
  accentColor: string;
  rulesVi: string[];
  instructionsVi: string;
  objectiveVi: string;
  controlsVi?: string;
  filter: GameFilterConfig;
  onChangeFilter: (next: GameFilterConfig) => void;
  showSkillFilter: boolean;
  availableCountLabel: string;
  artSlot: React.ReactNode;
  bannerImageSrc?: string;
  bannerAlt?: string;
  arenaLabelVi?: string;
  recommendedUnits?: string[];
  startButtonLabel?: string;
  onStart: () => void;
  onBack: () => void;
}

export const GameSetupPanel: React.FC<GameSetupPanelProps> = ({
  titleVi,
  titleEn,
  taglineVi,
  accentColor,
  rulesVi,
  instructionsVi,
  objectiveVi,
  controlsVi,
  filter,
  onChangeFilter,
  showSkillFilter,
  availableCountLabel,
  artSlot,
  bannerImageSrc,
  bannerAlt,
  arenaLabelVi,
  recommendedUnits,
  startButtonLabel = 'Bắt đầu chơi ngay!',
  onStart,
  onBack,
}) => {
  const difficultyOptions: Array<{ value: 'all' | DifficultyLevel; label: string }> = [
    { value: 'all', label: 'Tất cả' },
    { value: 1, label: 'Mức 1 · Dễ' },
    { value: 2, label: 'Mức 2 · Vừa' },
    { value: 3, label: 'Mức 3 · Khó' },
  ];

  const { isUnitVisible } = useAdmin();
  const { activeGrade } = useGrade();
  const visibleUnits = React.useMemo(
    () => getUnitsForGrade(activeGrade).filter((u) => isUnitVisible(u.id)),
    [activeGrade, isUnitVisible]
  );

  const selectedUnitMeta = visibleUnits.find((u) => u.id === filter.unitId);
  const hasBanner = Boolean(bannerImageSrc);
  const recommendedSet = React.useMemo(() => {
    if (!recommendedUnits || recommendedUnits.length === 0 || recommendedUnits.length >= visibleUnits.length) {
      return new Set<string>();
    }
    return new Set(recommendedUnits);
  }, [recommendedUnits, visibleUnits.length]);
  const recommendedSummaryVi = React.useMemo(() => {
    if (recommendedSet.size === 0) return '';
    return visibleUnits.filter((u) => recommendedSet.has(u.id))
      .map((u) => `U${u.number}`)
      .join(', ');
  }, [recommendedSet, visibleUnits]);

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* Compact Header Strip (with optional 3D Arena scenic backdrop) */}
      <div
        className="quest-card p-4 sm:p-5 relative overflow-hidden"
        style={
          hasBanner
            ? { borderColor: `${accentColor}88` }
            : {
                background: `linear-gradient(135deg, ${accentColor}14 0%, #FFFFFF 55%, #F8FAFC 100%)`,
                borderColor: `${accentColor}44`,
              }
        }
      >
        {bannerImageSrc && (
          <>
            <SmartLazyImage
              src={bannerImageSrc}
              alt={bannerAlt || titleVi}
              priority="auto"
              placeholderTone="dark"
              wrapperClassName="absolute inset-0 w-full h-full"
              className="w-full h-full object-cover object-center select-none"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-slate-950/88 via-slate-900/72 to-slate-950/60"
              aria-hidden="true"
            />
          </>
        )}

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {artSlot}
            <div className="min-w-0">
              <div
                className="text-xs font-extrabold truncate"
                style={{ color: hasBanner ? '#FDE68A' : accentColor }}
              >
                {arenaLabelVi ? `${arenaLabelVi} · ${titleEn}` : titleEn}
              </div>
              <h2
                className={`font-display text-xl sm:text-2xl font-extrabold leading-tight truncate ${
                  hasBanner ? 'text-white' : 'text-slate-900'
                }`}
              >
                {titleVi}
              </h2>
              <p
                className={`text-xs sm:text-sm font-semibold mt-0.5 line-clamp-1 ${
                  hasBanner ? 'text-slate-200' : 'text-slate-600'
                }`}
              >
                {taglineVi}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-xs sm:text-sm shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại
          </button>
        </div>
      </div>

      {/* Balanced 1-Screen Two-Column Setup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Compact Filter Controls + Launch CTA */}
        <div className="lg:col-span-7 quest-card p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-sky-600" />
                Chọn nội dung ôn tập
              </h3>
              <span className="text-xs font-extrabold text-[#0284C7] tabular-nums">
                {availableCountLabel}
              </span>
            </div>

            {/* Compact Single-Row Unit Picker */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-600">
                <span>
                  1. Phạm vi Unit
                  {recommendedSummaryVi && (
                    <span className="font-bold text-[#0284C7] ml-1.5 tabular-nums">
                      · Gợi ý: {recommendedSummaryVi}
                    </span>
                  )}
                </span>
                <span className="font-bold text-slate-500 truncate">
                  {selectedUnitMeta
                    ? `Unit ${selectedUnitMeta.number}: ${selectedUnitMeta.title}`
                    : visibleUnits.length === getUnitsForGrade(activeGrade).length
                      ? `Toàn bộ Unit 1–20 (Lớp ${activeGrade})`
                      : `Toàn bộ ${visibleUnits.length} Unit đang mở`}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onChangeFilter({ ...filter, unitId: 'all' });
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
                    filter.unitId === 'all'
                      ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  Tất cả
                </button>
                {visibleUnits.map((u) => {
                  const isRecommended = recommendedSet.has(u.id);
                  const isSelected = filter.unitId === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      title={
                        isRecommended
                          ? `Unit ${u.number}: ${u.title} (Trọng tâm của thử thách này)`
                          : `Unit ${u.number}: ${u.title}`
                      }
                      onClick={() => {
                        soundService.playClick();
                        onChangeFilter({ ...filter, unitId: u.id });
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap tabular-nums ${
                        isSelected
                          ? 'text-white shadow-sm'
                          : isRecommended
                            ? 'bg-sky-50 text-sky-900 border-sky-300 hover:border-sky-500'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: u.accentColor, borderColor: u.accentColor }
                          : undefined
                      }
                    >
                      U{u.number}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skill Picker (when supported) */}
            {showSkillFilter && (
              <div className="space-y-1.5">
                <div className="text-xs font-extrabold text-slate-600">
                  2. Dạng bài / kỹ năng
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {GAME_SKILL_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onChangeFilter({ ...filter, skill: opt.id as GameSkillFilter });
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
                        filter.skill === opt.id
                          ? 'bg-violet-600 text-white border-violet-700 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-violet-300'
                      }`}
                    >
                      {opt.labelVi}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Difficulty Picker */}
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">
                {showSkillFilter ? '3.' : '2.'} Độ khó
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {difficultyOptions.map((opt) => (
                  <button
                    key={String(opt.value)}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onChangeFilter({ ...filter, difficulty: opt.value });
                    }}
                    className={`px-2.5 py-2 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer whitespace-nowrap ${
                      filter.difficulty === opt.value
                        ? 'bg-amber-400 text-amber-950 border-amber-500 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="btn-3d btn-3d-green w-full py-3 text-base"
          >
            <Play className="w-5 h-5 fill-current" />
            {startButtonLabel}
          </button>
        </div>

        {/* Right: Concise Objective & Rules */}
        <div className="lg:col-span-5 quest-card p-4 sm:p-5 bg-slate-50/75 flex flex-col justify-between gap-3.5">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <h4 className="font-display text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-600" />
                Mục tiêu chiến thắng
              </h4>
              <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3 leading-snug">
                {objectiveVi}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-display text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-sky-600" />
                Cách chơi & Luật tính điểm
              </h4>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                {instructionsVi}
              </p>
              <ul className="space-y-1.5 pt-0.5">
                {rulesVi.slice(0, 3).map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-slate-700 leading-snug"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {controlsVi && (
            <div className="pt-2.5 border-t border-slate-200 text-xs font-semibold text-slate-500">
              <strong className="text-slate-700">Thao tác:</strong> {controlsVi}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
