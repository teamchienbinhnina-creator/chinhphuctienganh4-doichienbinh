import React from 'react';
import { Coins, Gem, Sparkles, Star } from 'lucide-react';
import { useGame } from '../game-engine/GameContext';
import { AvatarBadge, PetBadge } from './AvatarPetArt';
import { soundService } from '../services/soundService';

export const LevelUpModal: React.FC = () => {
  const { progress, levelUpInfo, dismissLevelUp } = useGame();
  if (!levelUpInfo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-up-title"
    >
      <div className="max-w-md w-full quest-card p-6 sm:p-7 text-center space-y-5 animate-badge-pop">
        <div className="flex items-center justify-center gap-4">
          <AvatarBadge
            avatarId={progress.avatarId}
            color={progress.avatarColor}
            loadout={progress.avatarLoadout}
            size={84}
            animated
          />
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            size={74}
            mood="celebrate"
          />
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-extrabold text-[#7C3AED] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            CHÚC MỪNG THĂNG CẤP ĐỘI CHIẾN BINH!
          </div>
          <h2 id="level-up-title" className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Level {levelUpInfo.oldLevel} → Level {levelUpInfo.newLevel}
          </h2>
          <p className="text-lg font-display font-bold text-[#0284C7]">{levelUpInfo.titleVi}</p>
        </div>

        {(levelUpInfo.bonusGold > 0 || levelUpInfo.bonusGems > 0) && (
          <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-200 space-y-1.5">
            <div className="text-xs font-extrabold text-amber-800">QUÀ THĂNG CẤP ĐÃ CỘNG VÀO TÚI ĐỒ</div>
            <div className="flex items-center justify-center gap-5 font-display font-extrabold text-lg tabular-nums">
              {levelUpInfo.bonusGold > 0 && (
                <span className="flex items-center gap-1.5 text-amber-700">
                  <Coins className="w-5 h-5 text-amber-500" />+{levelUpInfo.bonusGold} Vàng
                </span>
              )}
              {levelUpInfo.bonusGems > 0 && (
                <span className="flex items-center gap-1.5 text-purple-700">
                  <Gem className="w-5 h-5 text-purple-500" />+{levelUpInfo.bonusGems} Ngọc
                </span>
              )}
            </div>
          </div>
        )}

        <p className="text-sm text-slate-600 font-semibold leading-relaxed">
          Bạn có thể dùng Vàng tích lũy từ học tập để mở khóa mũ, kính và trang phục mới cho nhân vật & thú cưng!
        </p>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            dismissLevelUp();
          }}
          className="btn-3d btn-3d-purple w-full py-3 text-base"
        >
          <Star className="w-5 h-5 fill-white" />
          Tiếp tục hành trình!
        </button>
      </div>
    </div>
  );
};
