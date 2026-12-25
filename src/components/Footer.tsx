import React from 'react';
import { useGrade } from '../game-engine/GradeContext';

export const Footer: React.FC = () => {
  const { activeGrade } = useGrade();
  const isGrade5 = activeGrade === 5;

  return (
    <footer
      className={`mt-14 border-t bg-white/95 transition-colors ${
        isGrade5 ? 'border-[#CBE5DF]' : 'border-slate-200'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-700 font-semibold">
        <div>
          <span className="font-display font-bold text-slate-900">
            TIẾNG ANH LỚP {activeGrade}
          </span>
          <span aria-hidden="true" className="mx-2 text-slate-400">
            ·
          </span>
          <span>Global Success – Lớp {activeGrade} (HK1 &amp; HK2 · 2026–2027)</span>
          <span aria-hidden="true" className="mx-2 text-slate-400">
            ·
          </span>
          <span>ĐỘI CHIẾN BINH</span>
        </div>
        <div className={`font-bold ${isGrade5 ? 'text-[#0F766E]' : 'text-[#0369A1]'}`}>
          Created by FB Sương Bạch
        </div>
      </div>
    </footer>
  );
};
