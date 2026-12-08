import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { useGame } from '../game-engine/GameContext';

export const LevelUpModal: React.FC = () => {
  const { levelUpInfo, dismissLevelUp } = useGame();
  if (!levelUpInfo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-w-md w-full quest-card p-7 text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#FBBF24] to-[#FB923C] text-white flex items-center justify-center mx-auto shadow-lg">
          <Star className="w-11 h-11 fill-white" />
        </div>
        <div className="space-y-1">
          <div className="text-sm font-extrabold text-[#7C3AED] flex items-center justify-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            CHÚC MỪNG LÊN CẤP!
          </div>
          <h2 className="text-4xl font-display font-extrabold text-slate-900">
            Level {levelUpInfo.newLevel}
          </h2>
          <p className="text-lg font-bold text-[#0284C7]">{levelUpInfo.titleVi}</p>
        </div>
        <p className="text-sm text-slate-600 font-medium">
          Bạn đang tiến bộ tuyệt vời trên hành trình chinh phục Tiếng Anh 4 Global Success!
        </p>
        <button
          type="button"
          onClick={dismissLevelUp}
          className="btn-3d btn-3d-purple w-full py-3 text-lg"
        >
          Tiếp tục phiêu lưu!
        </button>
      </div>
    </div>
  );
};
