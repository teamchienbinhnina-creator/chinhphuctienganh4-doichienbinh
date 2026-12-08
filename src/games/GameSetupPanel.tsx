import React from 'react';
import { BookOpen, CheckCircle2, Gamepad2, Play, Sparkles, Target } from 'lucide-react';
import type { DifficultyLevel } from '../types/curriculum';
import { UNITS_DATA } from '../data/units';
import { GAME_SKILL_OPTIONS, type GameFilterConfig, type GameSkillFilter } from './gamePool';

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
  startButtonLabel = 'Bắt đầu chơi ngay!',
  onStart,
  onBack,
}) => {
  const difficultyOptions: Array<{ value: 'all' | DifficultyLevel; label: string }> = [
    { value: 'all', label: 'Tất cả độ khó' },
    { value: 1, label: 'Level 1 · Cơ bản' },
    { value: 2, label: 'Level 2 · Thông hiểu' },
    { value: 3, label: 'Level 3 · Vận dụng' },
  ];

  return (
    <div className="space-y-5 animate-scene-enter">
      {/* Top Hero Banner */}
      <div
        className="quest-card p-5 sm:p-6 relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${accentColor}16 0%, #FFFFFF 55%, #F8FAFC 100%)`,
          borderColor: `${accentColor}55`,
        }}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {artSlot}
            <div>
              <p
                className="text-xs font-extrabold uppercase tracking-wider"
                style={{ color: accentColor }}
              >
                {titleEn}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {titleVi}
              </h2>
              <p className="text-sm font-semibold text-slate-600 mt-1">{taglineVi}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="btn-3d btn-3d-surface px-4 py-2 text-sm shrink-0"
          >
            ← Quay lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Filter Selection */}
        <div className="lg:col-span-7 quest-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-sky-600" />
              Chọn nội dung học trước khi chơi
            </h3>
            <span className="text-xs font-extrabold px-3 py-1 rounded-xl bg-sky-50 text-sky-700 border border-sky-200">
              {availableCountLabel}
            </span>
          </div>

          {/* Unit Picker */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              1. Chọn Unit (SGK Tiếng Anh 4 HK1)
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onChangeFilter({ ...filter, unitId: 'all' })}
                className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                  filter.unitId === 'all'
                    ? 'bg-sky-500 text-white border-sky-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                Tất cả Unit 1–10
              </button>
              {UNITS_DATA.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onChangeFilter({ ...filter, unitId: u.id })}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
                    filter.unitId === u.id
                      ? 'text-white shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                  }`}
                  style={
                    filter.unitId === u.id
                      ? { backgroundColor: u.accentColor, borderColor: u.accentColor }
                      : undefined
                  }
                >
                  Unit {u.number}
                </button>
              ))}
            </div>
          </div>

          {/* Skill / Question Type Picker */}
          {showSkillFilter && (
            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                2. Chọn dạng bài / kỹ năng
              </label>
              <div className="flex flex-wrap gap-2">
                {GAME_SKILL_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeFilter({ ...filter, skill: opt.id as GameSkillFilter })
                    }
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all cursor-pointer ${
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
          <div className="space-y-2">
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              {showSkillFilter ? '3.' : '2.'} Chọn độ khó
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {difficultyOptions.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => onChangeFilter({ ...filter, difficulty: opt.value })}
                  className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border-2 transition-all cursor-pointer ${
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

          <div className="pt-2">
            <button
              type="button"
              onClick={onStart}
              className="btn-3d btn-3d-green w-full py-3.5 text-lg"
            >
              <Play className="w-5 h-5 fill-current" />
              {startButtonLabel}
            </button>
          </div>
        </div>

        {/* Right: Rules, Objective & Instructions */}
        <div className="lg:col-span-5 quest-card p-5 sm:p-6 space-y-4 bg-slate-50/70">
          <div className="space-y-1.5">
            <h4 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" />
              Mục tiêu chiến thắng
            </h4>
            <p className="text-sm font-bold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
              {objectiveVi}
            </p>
          </div>

          <div className="space-y-1.5">
            <h4 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-sky-600" />
              Hướng dẫn cách chơi
            </h4>
            <p className="text-sm font-semibold text-slate-700 leading-relaxed">
              {instructionsVi}
            </p>
            {controlsVi && (
              <p className="text-xs font-extrabold text-slate-500">
                Điều khiển: <span className="text-slate-800">{controlsVi}</span>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <h4 className="font-display text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              Luật chơi
            </h4>
            <ul className="space-y-2">
              {rulesVi.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm font-semibold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
