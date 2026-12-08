import React from 'react';
import { Award, Coins, Gem, Sparkles, Trophy } from 'lucide-react';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import type { AppRoute } from '../types/curriculum';

interface AchievementUnlockModalProps {
  onNavigate: (route: AppRoute) => void;
}

export const AchievementUnlockModal: React.FC<AchievementUnlockModalProps> = ({ onNavigate }) => {
  const { unlockedBadgeModal, dismissUnlockedBadge, claimAchievement, progress } = useGame();

  if (!unlockedBadgeModal) return null;

  const alreadyClaimed = progress.claimedAchievementIds.includes(unlockedBadgeModal.id);

  const handleClaimNow = () => {
    claimAchievement(unlockedBadgeModal.id);
    dismissUnlockedBadge();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievement-unlock-title"
    >
      <div className="max-w-md w-full quest-card p-6 sm:p-7 text-center space-y-5 animate-badge-pop">
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-lg text-white"
          style={{ backgroundColor: unlockedBadgeModal.color }}
        >
          <Award className="w-11 h-11" />
        </div>

        <div className="space-y-1">
          <div className="text-xs font-extrabold text-[#EA580C] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            MỞ KHÓA HUY HIỆU MỚI!
          </div>
          <h2
            id="achievement-unlock-title"
            className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900"
          >
            {unlockedBadgeModal.titleVi}
          </h2>
          <p className="text-xs font-bold text-slate-500">{unlockedBadgeModal.titleEn}</p>
        </div>

        <p className="text-sm font-semibold text-slate-700 leading-relaxed">
          {unlockedBadgeModal.descriptionVi}
        </p>

        <div className="p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 flex items-center justify-center gap-4 text-sm font-extrabold tabular-nums">
          <span className="text-[#0284C7]">+{unlockedBadgeModal.xp} XP</span>
          <span className="flex items-center gap-1 text-amber-600">
            <Coins className="w-4 h-4 text-amber-500" />+{unlockedBadgeModal.gold}
          </span>
          <span className="flex items-center gap-1 text-purple-600">
            <Gem className="w-4 h-4 text-purple-500" />+{unlockedBadgeModal.gems}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {!alreadyClaimed ? (
            <button
              type="button"
              onClick={handleClaimNow}
              className="btn-3d btn-3d-green flex-1 py-3 text-sm whitespace-nowrap"
            >
              Nhận thưởng ngay!
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                dismissUnlockedBadge();
              }}
              className="btn-3d btn-3d-sky flex-1 py-3 text-sm whitespace-nowrap"
            >
              Đóng
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              dismissUnlockedBadge();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="btn-3d btn-3d-surface px-4 py-3 text-sm whitespace-nowrap"
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            Đại sảnh
          </button>
        </div>
      </div>
    </div>
  );
};
