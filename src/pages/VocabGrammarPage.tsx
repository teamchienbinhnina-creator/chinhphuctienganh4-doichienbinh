import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Volume2,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { UNITS_DATA } from '../data/units';
import { soundService } from '../services/soundService';

interface VocabGrammarPageProps {
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

export const VocabGrammarPage: React.FC<VocabGrammarPageProps> = ({
  initialUnitId,
  onNavigate,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId || 'unit-1');
  const [tab, setTab] = useState<'vocab' | 'flashcard' | 'grammar'>('vocab');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const unit = useMemo(
    () => UNITS_DATA.find((u) => u.id === selectedUnitId) || UNITS_DATA[0],
    [selectedUnitId]
  );

  const handleUnitSelect = (id: string) => {
    soundService.playClick();
    setSelectedUnitId(id);
    setCardIndex(0);
    setFlipped(false);
  };

  const currentCard = unit.vocabulary[cardIndex % unit.vocabulary.length];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Adventure Hub
        </button>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
          Sổ Tay Từ Vựng & Ngữ Pháp (Unit 1 – 10)
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-semibold">
          Hệ thống đầy đủ từ vựng và mẫu câu chuẩn theo Trang 1–2 Đề cương chính thức Global Success 4 Học kỳ I.
        </p>
      </div>

      {/* Unit selector bar */}
      <div className="bg-white p-2.5 rounded-2xl border-2 border-slate-200 flex flex-wrap gap-1.5">
        {UNITS_DATA.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => handleUnitSelect(u.id)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
              u.id === unit.id
                ? 'bg-[#0284C7] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
            }`}
          >
            Unit {u.number}: {u.title}
          </button>
        ))}
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900">
            Unit {unit.number}: {unit.title} — {unit.islandName}
          </h2>
          <p className="text-sm font-semibold text-slate-600">{unit.summaryVi}</p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border-2 border-slate-200">
          {(
            [
              { id: 'vocab', label: `Từ vựng (${unit.vocabulary.length})` },
              { id: 'flashcard', label: 'Flashcard lật thẻ' },
              { id: 'grammar', label: `Ngữ pháp (${unit.grammar.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setTab(t.id);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-[#7C3AED] text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: VOCABULARY LIST */}
      {tab === 'vocab' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unit.vocabulary.map((v) => (
            <div key={v.word} className="quest-card p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-500">{v.category}</div>
                  <div className="text-2xl font-display font-extrabold text-slate-900">{v.word}</div>
                  <div className="text-base font-bold text-[#0284C7]">{v.meaningVi}</div>
                </div>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(v.word)}
                  className="w-11 h-11 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label={`Nghe phát âm ${v.word}`}
                  title="Nghe phát âm"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-700">{v.example}</span>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(v.example)}
                  className="text-xs font-bold text-slate-500 hover:text-[#0284C7] shrink-0 cursor-pointer"
                  title="Nghe câu ví dụ"
                >
                  Nghe câu
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: INTERACTIVE FLASHCARD */}
      {tab === 'flashcard' && currentCard && (
        <div className="max-w-xl mx-auto space-y-5">
          <div className="text-center text-sm font-bold text-slate-500 tabular-nums">
            Thẻ {cardIndex + 1} / {unit.vocabulary.length} · Nhấn vào thẻ để lật xem nghĩa tiếng Việt
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setFlipped((f) => !f);
            }}
            className="w-full min-h-[260px] quest-card-interactive p-8 flex flex-col items-center justify-center gap-4 text-center cursor-pointer"
          >
            {!flipped ? (
              <>
                <span className="text-xs font-extrabold text-[#7C3AED]">{currentCard.category}</span>
                <div className="text-4xl sm:text-5xl font-display font-extrabold text-slate-900">
                  {currentCard.word}
                </div>
                <span className="text-sm font-semibold text-slate-500 flex items-center gap-1.5">
                  <RotateCw className="w-4 h-4" />
                  Chạm để lật mặt sau
                </span>
              </>
            ) : (
              <>
                <span className="text-xs font-extrabold text-emerald-600">NGHĨA TIẾNG VIỆT & VÍ DỤ</span>
                <div className="text-3xl sm:text-4xl font-display font-extrabold text-[#0284C7]">
                  {currentCard.meaningVi}
                </div>
                <p className="text-lg font-bold text-slate-700">&ldquo;{currentCard.example}&rdquo;</p>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setFlipped(false);
                setCardIndex((i) => (i - 1 + unit.vocabulary.length) % unit.vocabulary.length);
              }}
              className="btn-3d btn-3d-surface px-4 py-2.5 text-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              Thẻ trước
            </button>
            <button
              type="button"
              onClick={() => soundService.speakEnglish(currentCard.word)}
              className="btn-3d btn-3d-sky px-5 py-2.5 text-sm"
            >
              <Volume2 className="w-4 h-4" />
              Phát âm
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setFlipped(false);
                setCardIndex((i) => (i + 1) % unit.vocabulary.length);
              }}
              className="btn-3d btn-3d-surface px-4 py-2.5 text-sm"
            >
              Thẻ sau
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: GRAMMAR BOOK */}
      {tab === 'grammar' && (
        <div className="space-y-4">
          {unit.grammar.map((g, idx) => (
            <div key={idx} className="quest-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#7C3AED]" />
                  {idx + 1}. {g.title}
                </h3>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(g.exampleEn)}
                  className="btn-3d btn-3d-sky px-3.5 py-1.5 text-xs"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe ví dụ
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50 border-2 border-purple-200 font-display font-bold text-lg text-[#5B21B6]">
                {g.formula}
              </div>

              <p className="text-sm sm:text-base font-semibold text-slate-700">
                <strong>Cách dùng:</strong> {g.usageVi}
              </p>

              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
                <div className="text-base font-extrabold text-slate-900">{g.exampleEn}</div>
                <div className="text-sm font-semibold text-slate-600">{g.exampleVi}</div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-sm font-semibold text-amber-950">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Lỗi thường gặp:</strong> {g.commonMistakeVi}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
