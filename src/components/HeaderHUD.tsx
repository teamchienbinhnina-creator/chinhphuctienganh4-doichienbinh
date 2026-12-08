import React, { useMemo } from 'react';
import {
  BarChart3,
  Flame,
  Settings,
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

  // Clean, intuitive Vietnamese navigation inspired by the attached royal-navy header
  const navItems: Array<{ label: string; target: AppRoute; matches: AppRoute['page'][] }> = [
    { label: 'Thế giới', target: { page: 'hub' }, matches: ['hub', 'adventure-map'] },
    { label: 'Đề cương', target: { page: 'official-review' }, matches: ['official-review'] },
    { label: 'Mở rộng', target: { page: 'extended-practice' }, matches: ['extended-practice', 'skill-training', 'vocab-grammar'] },
    { label: 'Thực hành', target: { page: 'interactive-lab' }, matches: ['interactive-lab'] },
    { label: 'Trò chơi', target: { page: 'mini-games' }, matches: ['mini-games'] },
    { label: 'Vinh danh', target: { page: 'hall-of-fame' }, matches: ['hall-of-fame'] },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0F1E3F]/98 backdrop-blur-md border-b border-white/10 shadow-[0_4px_18px_rgba(15,23,42,0.18)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Brand Crest */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] border-2 border-[#FBBF24] text-[#FDE047] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5 fill-[#FBBF24]/25" />
          </div>
          <span className="font-display font-extrabold text-lg sm:text-xl text-white tracking-tight whitespace-nowrap">
            English Quest 4
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation with golden active indicator */}
        <nav className="hidden lg:flex items-center gap-6 h-full text-sm font-bold">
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
                  active ? 'text-[#FCD34D]' : 'text-slate-200 hover:text-white'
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

        {/* Zone 3: Sleek Dark-Glass HUD & Golden CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Player Profile Pill */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 transition-colors cursor-pointer"
            title={`${lvl.titleVi} (${lvl.currentLevelXp}/${lvl.nextLevelXp} XP) — Mở Xưởng Nhân vật & Thú cưng`}
          >
            <AvatarBadge
              avatarId={progress.avatarId}
              color={progress.avatarColor}
              loadout={progress.avatarLoadout}
              size={30}
            />
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-extrabold whitespace-nowrap tabular-nums">
              <span className="text-white max-w-[78px] truncate">Chiến binh</span>
              <span className="text-[#38BDF8]">Lv.{lvl.level}</span>
            </div>
          </button>

          {/* Active Combo indicator */}
          {progress.streak >= 2 && (
            <div
              className="hidden md:flex items-center gap-1 px-2.5 h-9 rounded-xl bg-orange-500/20 border border-orange-400/40 text-xs font-extrabold text-orange-300 tabular-nums whitespace-nowrap"
              title={`Chuỗi đúng liên tiếp: ${progress.streak} câu!`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
              x{progress.streak}
            </div>
          )}

          {/* Stars Counter Pill */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="relative h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 flex items-center gap-1.5 text-xs font-extrabold text-white tabular-nums transition-colors cursor-pointer whitespace-nowrap"
            title="Sao vinh quang & Huy hiệu cá nhân"
            aria-label="Mở Đại sảnh vinh danh"
          >
            <Star className="w-4 h-4 text-[#FBBF24] fill-[#FBBF24]" />
            <span>{totalStars}</span>
            {unclaimedBadgesCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </button>

          {/* Learning Report Icon */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'reports' });
            }}
            className={`hidden sm:flex w-9 h-9 rounded-xl items-center justify-center border transition-colors cursor-pointer ${
              route.page === 'reports'
                ? 'bg-[#2563EB] border-sky-400 text-white'
                : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/15 hover:text-white'
            }`}
            aria-label="Báo cáo học tập"
            title="Báo cáo học tập"
          >
            <BarChart3 className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
              settings.soundEnabled
                ? 'bg-white/10 border-white/15 text-sky-300 hover:bg-white/15'
                : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
            }`}
            aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            title={settings.soundEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          {/* Settings Icon */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'settings' });
            }}
            className={`hidden sm:flex w-9 h-9 rounded-xl items-center justify-center border transition-colors cursor-pointer ${
              route.page === 'settings'
                ? 'bg-[#2563EB] border-sky-400 text-white'
                : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/15 hover:text-white'
            }`}
            aria-label="Cài đặt & Sao lưu"
            title="Cài đặt & Sao lưu tiến độ"
          >
            <Settings className="w-4 h-4" />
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
            className="h-9 px-3.5 rounded-xl bg-gradient-to-b from-[#FDE047] to-[#F59E0B] hover:from-[#FEF08A] hover:to-[#F59E0B] text-slate-900 font-display font-extrabold text-xs sm:text-sm shadow-[0_3px_0_#B45309] active:translate-y-0.5 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span className="hidden md:inline">
              {route.page === 'boss-battle' ? 'Ôn Đề cương' : 'Đấu Boss ngay'}
            </span>
            <span className="md:hidden">Boss</span>
          </button>
        </div>
      </div>

      {/* Floating XP / Gold / Gem Fly-to-HUD Toasts */}
      <div className="fixed top-20 right-4 z-50 pointer-events-none flex flex-col gap-2">
        {xpToasts.map((t) => (
          <div
            key={t.id}
            className="animate-xp-pop px-4 py-2 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-display font-extrabold text-sm shadow-lg flex items-center gap-2 tabular-nums"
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
