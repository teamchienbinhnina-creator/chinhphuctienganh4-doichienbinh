import React from 'react';
import { Coins, Compass, Gem, Home, Volume2, VolumeX } from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { AvatarBadge } from './AvatarPetArt';
import { soundService } from '../services/soundService';

interface HeaderHUDProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({ route, onNavigate }) => {
  const { progress, settings, updateSettings, xpToasts } = useGame();
  const lvl = getLevelInfo(progress.xp);

  const navItems: Array<{ label: string; target: AppRoute; match: AppRoute['page'] }> = [
    { label: 'Trang chủ', target: { page: 'hub' }, match: 'hub' },
    { label: 'Đề cương 25 Part', target: { page: 'official-review' }, match: 'official-review' },
    { label: 'Mở rộng SGK', target: { page: 'extended-practice' }, match: 'extended-practice' },
    { label: '10 Mô phỏng', target: { page: 'interactive-lab' }, match: 'interactive-lab' },
    { label: 'Báo cáo', target: { page: 'reports' }, match: 'reports' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-sky-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Zone 1: Brand & Avatar quick link */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38BDF8] to-[#7C3AED] text-white flex items-center justify-center shadow-[0_3px_0_#5B21B6] group-hover:scale-105 transition-transform">
              <Compass className="w-6 h-6" />
            </div>
            <div className="leading-none">
              <span className="font-display font-extrabold text-lg sm:text-xl text-slate-900 block whitespace-nowrap">
                English Quest 4
              </span>
              <span className="text-[11px] font-bold text-[#0284C7] hidden sm:block whitespace-nowrap">
                Đội Chiến Binh
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Clean single-line desktop navigation */}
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

        {/* Zone 3: Compact Game HUD (Avatar, Level + XP, Gold, Gems, Sound, Home) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Avatar + Level & XP bar */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="flex items-center gap-2 pr-2 sm:pr-3 py-1 rounded-2xl hover:bg-sky-50 transition-colors cursor-pointer"
            title={`${lvl.titleVi} — Nhấn để tùy chỉnh Avatar & Pet`}
          >
            <AvatarBadge avatarId={progress.avatarId} color={progress.avatarColor} size={38} />
            <div className="hidden sm:block text-left">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800 whitespace-nowrap">
                <span>Lv.{lvl.level}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="text-slate-500 max-w-[115px] truncate">{lvl.titleVi}</span>
              </div>
              <div className="w-24 h-2 rounded-full bg-slate-200 overflow-hidden mt-1">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#7C3AED] transition-all duration-300"
                  style={{ width: `${lvl.progressPercent}%` }}
                />
              </div>
            </div>
          </button>

          {/* Gold & Gems tabular counters */}
          <div className="hidden md:flex items-center gap-3 text-sm font-extrabold tabular-nums">
            <span className="flex items-center gap-1 text-amber-600" title="Vàng tích lũy từ học tập">
              <Coins className="w-4 h-4 text-amber-500" />
              {progress.gold}
            </span>
            <span className="flex items-center gap-1 text-purple-600" title="Ngọc hoàn thành nhiệm vụ">
              <Gem className="w-4 h-4 text-purple-500" />
              {progress.gems}
            </span>
          </div>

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

      {/* Floating XP Toasts */}
      <div className="fixed top-20 right-4 z-50 pointer-events-none flex flex-col gap-2">
        {xpToasts.map((t) => (
          <div
            key={t.id}
            className="animate-xp-pop px-4 py-2 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#38BDF8] text-white font-display font-extrabold text-sm shadow-lg"
          >
            +{t.amount} XP {t.label ? `· ${t.label}` : ''}
          </div>
        ))}
      </div>
    </header>
  );
};
