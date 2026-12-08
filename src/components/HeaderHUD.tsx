import React, { useMemo } from 'react';
import { Coins, Compass, Flame, Gem, Home, Star, Trophy, Volume2, VolumeX } from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import {
  ACHIEVEMENT_CATALOG,
  getTotalOfficialStars,
} from '../data/gamificationCatalog';
import { AvatarBadge } from './AvatarPetArt';
import { soundService } from '../services/soundService';

interface HeaderHUDProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({ route, onNavigate }) => {
  const { progress, settings, updateSettings, xpToasts } = useGame();
  const lvl = getLevelInfo(progress.xp);

  const totalStars = useMemo(() => getTotalOfficialStars(progress), [progress]);
  const unclaimedBadgesCount = useMemo(
    () =>
      ACHIEVEMENT_CATALOG.filter(
        (ach) =>
          ach.getProgress(progress) >= ach.target &&
          !progress.claimedAchievementIds.includes(ach.id)
      ).length,
    [progress]
  );

  const navItems: Array<{ label: string; target: AppRoute; match: AppRoute['page'] }> = [
    { label: 'Trang chủ', target: { page: 'hub' }, match: 'hub' },
    { label: 'Đề cương', target: { page: 'official-review' }, match: 'official-review' },
    { label: 'Mở rộng', target: { page: 'extended-practice' }, match: 'extended-practice' },
    { label: 'Mô phỏng', target: { page: 'interactive-lab' }, match: 'interactive-lab' },
    { label: 'Mini Games', target: { page: 'mini-games' }, match: 'mini-games' },
    { label: 'Boss Battle', target: { page: 'boss-battle' }, match: 'boss-battle' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-sky-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#7C3AED] text-white flex items-center justify-center shadow-[0_3px_0_#5B21B6] group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6" />
          </div>
          <span className="font-display font-extrabold text-lg sm:text-xl text-slate-900 whitespace-nowrap">
            English Quest 4
          </span>
        </button>

        {/* Zone 2: 5 clean single-line desktop nav links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-bold text-slate-600">
          {navItems.map((item) => {
            const active = route.page === item.match;
            return (
              <button
                key={item.match}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate(item.target);
                }}
                className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0284C7] border-[#0284C7]'
                    : 'border-transparent hover:text-slate-900 hover:border-sky-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Professional Game HUD */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Customized Chibi Avatar + Level & XP bar */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="flex items-center gap-2 pr-2 sm:pr-2.5 py-0.5 rounded-2xl hover:bg-sky-50 transition-colors cursor-pointer"
            title={`${lvl.titleVi} (${lvl.currentLevelXp}/${lvl.nextLevelXp} XP) — Nhấn để tùy chỉnh Nhân vật, Pet & Túi đồ`}
          >
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={38}
            />
            <div className="hidden sm:block text-left">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 whitespace-nowrap tabular-nums">
                <span>Lv.{lvl.level}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-slate-500 max-w-[105px] truncate">{lvl.titleVi}</span>
              </div>
              <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#7C3AED] to-[#FB923C] transition-all duration-300"
                  style={{ width: `${lvl.progressPercent}%` }}
                />
              </div>
            </div>
          </button>

          {/* Active Combo Counter (shown when streak >= 2) */}
          {progress.streak >= 2 && (
            <div
              className="hidden sm:flex items-center gap-1 text-xs font-extrabold text-orange-600 tabular-nums whitespace-nowrap"
              title={`Combo hiện tại: ${progress.streak} câu đúng liên tiếp!`}
            >
              <Flame className="w-4 h-4 text-orange-500 fill-orange-400" />
              x{progress.streak}
            </div>
          )}

          {/* Stars / Hall of Fame quick button */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className={`relative h-10 px-2.5 rounded-xl border-2 flex items-center gap-1.5 text-xs font-extrabold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
              route.page === 'hall-of-fame'
                ? 'bg-amber-100 border-amber-400 text-amber-900'
                : 'bg-amber-50/70 border-amber-200 text-amber-800 hover:bg-amber-100'
            }`}
            title="Đại sảnh vinh danh cá nhân & Huy hiệu"
            aria-label="Mở Đại sảnh vinh danh"
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span className="hidden md:inline-flex items-center gap-0.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              {totalStars}
            </span>
            {unclaimedBadgesCount > 0 && (
              <span className="text-[11px] font-extrabold text-emerald-700">
                +{unclaimedBadgesCount}
              </span>
            )}
          </button>

          {/* Gold & Gems tabular counters */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="hidden xl:flex items-center gap-2.5 text-sm font-extrabold tabular-nums px-2 py-1 rounded-xl hover:bg-slate-50 cursor-pointer"
            title="Vàng & Ngọc từ học tập — Nhấn để mở Túi đồ & Cửa hàng phụ kiện"
          >
            <span className="flex items-center gap-1 text-amber-600">
              <Coins className="w-4 h-4 text-amber-500" />
              {progress.gold}
            </span>
            <span className="flex items-center gap-1 text-purple-600">
              <Gem className="w-4 h-4 text-purple-500" />
              {progress.gems}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-colors cursor-pointer ${
              settings.soundEnabled
                ? 'bg-sky-50 border-sky-200 text-[#0284C7] hover:bg-sky-100'
                : 'bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200'
            }`}
            aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={settings.soundEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
          >
            {settings.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          {/* Home button */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="w-10 h-10 rounded-xl bg-[#38BDF8] text-white hover:bg-[#0284C7] flex items-center justify-center shadow-[0_3px_0_#0369A1] active:translate-y-0.5 transition-all cursor-pointer"
            aria-label="Về trang chủ"
            title="Về Adventure Hub"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Floating XP / Gold / Gem Fly-to-HUD Toasts */}
      <div className="fixed top-20 right-4 z-50 pointer-events-none flex flex-col gap-2">
        {xpToasts.map((t) => (
          <div
            key={t.id}
            className="animate-xp-pop px-4 py-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#0284C7] text-white font-display font-extrabold text-sm shadow-lg flex items-center gap-2 tabular-nums"
          >
            {t.amount > 0 && <span>+{t.amount} XP</span>}
            {t.gold && t.gold > 0 ? <span className="text-amber-300">+{t.gold} Vàng</span> : null}
            {t.gems && t.gems > 0 ? <span className="text-pink-200">+{t.gems} Ngọc</span> : null}
            {t.label ? <span className="opacity-95">· {t.label}</span> : null}
          </div>
        ))}
      </div>
    </header>
  );
};
