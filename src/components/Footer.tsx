import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-14 border-t border-sky-200 bg-white/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-600 font-semibold">
        <div>
          <span className="font-display font-bold text-slate-900">ENGLISH QUEST 4</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span>Global Success – Semester 1 (2026–2027)</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span>ĐỘI CHIẾN BINH</span>
        </div>
        <div className="text-[#0284C7] font-bold">Created by FB Sương Bạch</div>
      </div>
    </footer>
  );
};
