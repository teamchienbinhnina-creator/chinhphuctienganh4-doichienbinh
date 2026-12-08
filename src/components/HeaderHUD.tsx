import React, { useMemo } from 'react';
import {
  Flame,
  Shield,
  Star,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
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

  // Streamlined 5-link navigation bar: spacious, legible, zero overcrowding
  const navItems: Array<{ label: string; target: AppRoute; matches: AppRoute['page'][] }> = [
    { label: 'Trang chủ', target: { page: 'hub' }, matches: ['hub', 'adventure-map'] },
    { label: 'Đề cương', target: { page: 'official-review' }, matches: ['official-review'] },
    {
      label: 'Mở rộng',
      target: { page: 'extended-practice' },
      matches: ['extended-practice', 'skill-training', 'vocab-grammar'],
    },
    {
      label: 'Thực hành & Game',
      target: { page: 'interactive-lab' },
      matches: ['interactive-lab', 'mini-games'],
    },
    {
      label: 'Vinh danh',
      target: { page: 'hall-of-fame' },
      matches: ['hall-of-fame', 'reports'],
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0F1E3F]/98 backdrop-blur-md border-b border-white/10 shadow-[0_4px_18px_rgba(15,23,42,0.18)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4 sm:gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="flex items-center gap-3 text-left cursor-pointer group shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border-2 border-[#FBBF24] text-[#FDE047] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 fill-[#FBBF24]/25" />
          </div>
          <span className="font-display font-extrabold text-xl text-white tracking-tight whitespace-nowrap">
            English Quest 4
          </span>
        </button>

        {/* Zone 2: 5 Clear Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 h-full text-[15px] font-bold">
          {navItems.map((item) => {
            const active = item.matches.includes(route.page);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate(item.target);
                }}
                className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#FCD34D]' : 'text-slate-100 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#FBBF24]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Uncrowded Player Cluster & Primary Golden CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          {/* Player Avatar & Level */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 transition-colors cursor-pointer"
            title={`${lvl.titleVi} — Mở Xưởng Nhân vật & Thú cưng`}
          >
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={34}
            />
            <div className="hidden sm:flex items-center gap-1.5 text-sm font-extrabold whitespace-nowrap tabular-nums">
              <span className="text-white">Lv.{lvl.level}</span>
            </div>
          </button>

          {/* Active Combo Streak (only shown during active streak) */}
          {progress.streak >= 2 && (
            <div
              className="hidden md:flex items-center gap-1 px-3 h-10 rounded-xl bg-orange-500/20 border border-orange-400/40 text-sm font-extrabold text-orange-200 tabular-nums whitespace-nowrap"
              title={`Chuỗi đúng liên tiếp: ${progress.streak} câu`}
            >
              <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
              x{progress.streak}
            </div>
          )}

          {/* Stars Counter */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 flex items-center gap-1.5 text-sm font-extrabold text-white tabular-nums transition-colors cursor-pointer whitespace-nowrap"
            title={
              unclaimedBadgesCount > 0
                ? `Có ${unclaimedBadgesCount} huy hiệu mới sẵn sàng nhận thưởng`
                : 'Sao vinh quang & Đại sảnh vinh danh'
            }
            aria-label="Mở Đại sảnh vinh danh"
          >
            <Star className="w-4 h-4 text-[#FBBF24] fill-[#FBBF24]" />
            <span>{totalStars}</span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
              settings.soundEnabled
                ? 'bg-white/10 border-white/15 text-sky-200 hover:bg-white/16'
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
            }`}
            aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={settings.soundEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>

          {/* Signature Golden Action CTA */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate(
                route.page === 'boss-battle' ? { page: 'official-review' } : { page: 'boss-battle' }
              );
            }}
            className="h-10 px-4 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#F59E0B] text-slate-900 font-display font-extrabold text-sm shadow-[0_3px_0_#B45309] active:translate-y-0.5 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
          >
            <Swords className="w-4 h-4" />
            <span className="hidden md:inline">
              {route.page === 'boss-battle' ? 'Ôn Đề cương' : 'Đấu Boss ngay'}
            </span>
            <span className="md:hidden">Boss</span>
          </button>
        </div>
      </div>

      {/* Floating XP / Gold / Gem Toasts */}
      <div className="fixed top-20 right-4 z-50 pointer-events-none flex flex-col gap-2">
        {xpToasts.map((t) => (
          <div
            key={t.id}
            className="animate-xp-pop px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-display font-extrabold text-base shadow-lg flex items-center gap-2 tabular-nums"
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
