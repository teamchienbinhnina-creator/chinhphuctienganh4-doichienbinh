import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Mic,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { AppRoute, VocabItem } from '../types/curriculum';
import { EXAM_GRAMMAR_CHECKLIST, UNITS_DATA } from '../data/units';
import { VocabIllustration } from '../components/VocabIllustration';
import { VocabPracticeLab } from '../components/VocabPracticeLab';
import { soundService } from '../services/soundService';

interface VocabGrammarPageProps {
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORY_VI: Record<string, string> = {
  Ability: 'Khả năng',
  Activity: 'Hoạt động',
  Adjective: 'Tính từ',
  City: 'Thành phố',
  Conjunction: 'Từ nối',
  Country: 'Quốc gia',
  Day: 'Thứ trong tuần',
  Drink: 'Đồ uống',
  Event: 'Sự kiện',
  Facility: 'Cơ sở trường học',
  Food: 'Món ăn',
  Job: 'Nghề nghiệp',
  Location: 'Vị trí',
  Modal: 'Động từ khuyết thiếu',
  Month: 'Tháng',
  Nature: 'Thiên nhiên',
  People: 'Con người',
  Place: 'Địa điểm',
  Preposition: 'Giới từ',
  Question: 'Từ để hỏi',
  Routine: 'Sinh hoạt hằng ngày',
  Sport: 'Thể thao',
  Subject: 'Môn học',
  Time: 'Thời gian',
};

function getCategoryVi(category: string): string {
  return CATEGORY_VI[category] || category;
}

export const VocabGrammarPage: React.FC<VocabGrammarPageProps> = ({
  initialUnitId,
  onNavigate,
}) => {
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId || 'unit-1');
  const [tab, setTab] = useState<'vocab' | 'practice' | 'flashcard' | 'phonics' | 'grammar'>('vocab');
  const [searchQuery, setSearchQuery] = useState('');
  const [cardOrder, setCardOrder] = useState<number[]>([]);
  const [cardPos, setCardPos] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const unit = useMemo(
    () => UNITS_DATA.find((u) => u.id === selectedUnitId) || UNITS_DATA[0],
    [selectedUnitId]
  );

  // Sync default card order whenever unit changes
  useEffect(() => {
    setCardOrder(unit.vocabulary.map((_, idx) => idx));
    setCardPos(0);
    setFlipped(false);
  }, [unit]);

  const handleUnitSelect = (id: string) => {
    soundService.playClick();
    setSelectedUnitId(id);
    setSearchQuery('');
  };

  const handleShuffleCards = () => {
    soundService.playClick();
    const indices = unit.vocabulary.map((_, idx) => idx);
    for (let i = indices.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setCardOrder(indices);
    setCardPos(0);
    setFlipped(false);
  };

  const activeOrder =
    cardOrder.length === unit.vocabulary.length
      ? cardOrder
      : unit.vocabulary.map((_, idx) => idx);
  const currentCard: VocabItem | undefined =
    unit.vocabulary[activeOrder[cardPos % Math.max(1, activeOrder.length)]];

  // Keyboard shortcuts in Flashcard tab
  useEffect(() => {
    if (tab !== 'flashcard' || searchQuery.trim()) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        soundService.playClick();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        soundService.playClick();
        setFlipped(false);
        setCardPos((i) => (i + 1) % unit.vocabulary.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundService.playClick();
        setFlipped(false);
        setCardPos((i) => (i - 1 + unit.vocabulary.length) % unit.vocabulary.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, searchQuery, unit.vocabulary.length]);

  // Global vocabulary search across all 10 units
  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{ unitId: string; unitNumber: number; unitTitle: string; vocab: VocabItem }> = [];
    UNITS_DATA.forEach((u) => {
      u.vocabulary.forEach((v) => {
        if (
          v.word.toLowerCase().includes(q) ||
          v.meaningVi.toLowerCase().includes(q) ||
          v.example.toLowerCase().includes(q)
        ) {
          matches.push({
            unitId: u.id,
            unitNumber: u.number,
            unitTitle: u.title,
            vocab: v,
          });
        }
      });
    });
    return matches;
  }, [searchQuery]);

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            Trọn bộ từ vựng kèm hình minh họa sống động, luyện chuyên từ vựng, Phonics và bảng chốt tránh bẫy thi HK1.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Global Vocab Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tra nhanh từ (10 Unit)..."
              aria-label="Tra nhanh từ vựng trong cả 10 Unit"
              className="pl-9 pr-8 py-2 w-56 sm:w-64 rounded-xl bg-white border-2 border-slate-200 focus:border-[#0284C7] focus:outline-none text-xs sm:text-sm font-semibold text-slate-800 placeholder:text-slate-400"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'extended-practice', unitId: unit.id });
            }}
            className="btn-3d btn-3d-purple px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            Luyện Unit {unit.number}
          </button>
        </div>
      </div>

      {/* Compact Single-Row 10-Unit Selector */}
      <div className="bg-white p-1.5 rounded-2xl border-2 border-slate-200 grid grid-cols-5 sm:grid-cols-10 gap-1">
        {UNITS_DATA.map((u) => {
          const active = !isSearching && u.id === unit.id;
          return (
            <button
              key={u.id}
              type="button"
              title={`Unit ${u.number}: ${u.title}`}
              onClick={() => handleUnitSelect(u.id)}
              className={`px-2 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                active
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-700 hover:bg-sky-50'
              }`}
            >
              Unit {u.number}
            </button>
          );
        })}
      </div>

      {/* GLOBAL SEARCH RESULTS MODE */}
      {isSearching ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-700">
            <span>
              Tìm thấy <strong className="text-[#0284C7] tabular-nums">{globalSearchResults.length}</strong> từ khớp với “{searchQuery.trim()}”
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
            >
              Quay lại Unit {unit.number}
            </button>
          </div>

          {globalSearchResults.length === 0 ? (
            <div className="quest-card p-8 text-center space-y-2">
              <div className="text-base font-extrabold text-slate-800">
                Không tìm thấy từ vựng phù hợp trong 10 Unit
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Thử gõ từ ngắn hơn bằng tiếng Anh (VD: maths, beach, Tuesday) hoặc tiếng Việt (VD: biển, nhạc).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {globalSearchResults.map((item) => (
                <div
                  key={`${item.unitId}-${item.vocab.word}`}
                  className="quest-card p-4 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-start gap-3">
                    <VocabIllustration
                      word={item.vocab.word}
                      category={item.vocab.category}
                      className="w-15 h-15 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          handleUnitSelect(item.unitId);
                          setTab('vocab');
                        }}
                        className="text-[11px] font-extrabold text-[#7C3AED] hover:underline cursor-pointer"
                      >
                        Unit {item.unitNumber} · {getCategoryVi(item.vocab.category)}
                      </button>
                      <div className="text-lg font-display font-extrabold text-slate-900 leading-tight truncate">
                        {item.vocab.word}
                      </div>
                      {item.vocab.ipa && (
                        <div className="text-xs font-mono font-semibold text-purple-700">
                          {item.vocab.ipa}
                        </div>
                      )}
                      <div className="text-sm font-bold text-[#0284C7] mt-0.5">
                        {item.vocab.meaningVi}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(item.vocab.word)}
                      className="w-8 h-8 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label={`Nghe phát âm ${item.vocab.word}`}
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 leading-snug">
                      {item.vocab.example}
                    </span>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(item.vocab.example)}
                      className="text-slate-500 hover:text-[#0284C7] shrink-0 cursor-pointer"
                      title="Nghe câu ví dụ"
                      aria-label="Nghe câu ví dụ"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Unit Title + 5-Tab Switcher on one compact row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                Unit {unit.number}: {unit.title}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">{unit.summaryVi}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-2xl border-2 border-slate-200">
              {(
                [
                  { id: 'vocab', label: `Từ vựng (${unit.vocabulary.length})` },
                  { id: 'practice', label: 'Luyện Từ Vựng', highlight: true },
                  { id: 'flashcard', label: 'Flashcard' },
                  { id: 'phonics', label: `Ngữ âm (${unit.phonics?.length || 0})` },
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
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    tab === t.id
                      ? 'bg-[#7C3AED] text-white'
                      : 'highlight' in t && t.highlight
                        ? 'bg-sky-50 text-[#0284C7] hover:bg-sky-100'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {'highlight' in t && t.highlight && <Sparkles className="w-3.5 h-3.5" />}
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* TAB 1: ILLUSTRATED VOCABULARY GRID */}
          {tab === 'vocab' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {unit.vocabulary.map((v) => (
                  <div
                    key={v.word}
                    className="quest-card p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <VocabIllustration
                        word={v.word}
                        category={v.category}
                        className="w-16 h-16 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-slate-500">
                          {getCategoryVi(v.category)}
                        </div>
                        <div className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-tight">
                          {v.word}
                        </div>
                        {v.ipa && (
                          <div className="text-xs font-mono font-semibold text-purple-700 mt-0.5">
                            {v.ipa}
                          </div>
                        )}
                        <div className="text-sm font-bold text-[#0284C7] mt-0.5 leading-snug">
                          {v.meaningVi}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(v.word)}
                        className="w-8 h-8 rounded-xl bg-sky-100 text-[#0284C7] hover:bg-sky-200 flex items-center justify-center shrink-0 cursor-pointer"
                        aria-label={`Nghe phát âm ${v.word}`}
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700 leading-snug">
                        {v.example}
                      </span>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(v.example)}
                        className="text-slate-500 hover:text-[#0284C7] shrink-0 cursor-pointer"
                        title="Nghe câu ví dụ"
                        aria-label="Nghe câu ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Direct Call-to-Action to Vocab Practice Lab */}
              <div className="rounded-2xl bg-gradient-to-r from-sky-50 via-white to-purple-50 border-2 border-sky-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-display font-extrabold text-slate-900 text-base">
                    Đã xem xong {unit.vocabulary.length} từ vựng Unit {unit.number}?
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    Thực hành ngay 3 dạng bài ôn chuyên Từ vựng: Ghép chữ cái, Điền chữ cái và Ghép nối từ – nghĩa!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab('practice');
                  }}
                  className="btn-3d btn-3d-sky px-5 py-2.5 text-sm whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  Vào Luyện Từ Vựng ngay
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: DEDICATED VOCABULARY PRACTICE LAB (Ghép chữ, Điền chữ, Ghép nối) */}
          {tab === 'practice' && <VocabPracticeLab unit={unit} />}

          {/* TAB 3: INTERACTIVE ILLUSTRATED FLASHCARD */}
          {tab === 'flashcard' && currentCard && (
            <div className="max-w-xl mx-auto space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-500">
                <span className="tabular-nums">
                  Thẻ {cardPos + 1} / {unit.vocabulary.length} · Phím Space để lật · ← → đổi thẻ
                </span>
                <button
                  type="button"
                  onClick={handleShuffleCards}
                  className="inline-flex items-center gap-1 text-[#7C3AED] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Trộn thẻ
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setFlipped((f) => !f);
                }}
                className="w-full min-h-[280px] quest-card-interactive p-7 flex flex-col items-center justify-center gap-3 text-center cursor-pointer"
              >
                <VocabIllustration
                  word={currentCard.word}
                  category={currentCard.category}
                  className="w-24 h-24"
                />
                {!flipped ? (
                  <>
                    <span className="text-xs font-extrabold text-[#7C3AED]">
                      {getCategoryVi(currentCard.category)}
                    </span>
                    <div className="text-4xl sm:text-5xl font-display font-extrabold text-slate-900">
                      {currentCard.word}
                    </div>
                    {currentCard.ipa && (
                      <div className="text-base font-mono font-semibold text-purple-700">
                        {currentCard.ipa}
                      </div>
                    )}
                    <span className="text-xs sm:text-sm font-semibold text-slate-500 flex items-center gap-1.5 mt-1">
                      <RotateCw className="w-4 h-4" />
                      Chạm để lật xem nghĩa tiếng Việt
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold text-emerald-600">
                      Nghĩa tiếng Việt & Câu ví dụ
                    </span>
                    <div className="text-3xl sm:text-4xl font-display font-extrabold text-[#0284C7]">
                      {currentCard.meaningVi}
                    </div>
                    <p className="text-base sm:text-lg font-bold text-slate-700">
                      &ldquo;{currentCard.example}&rdquo;
                    </p>
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setFlipped(false);
                    setCardPos((i) => (i - 1 + unit.vocabulary.length) % unit.vocabulary.length);
                  }}
                  className="btn-3d btn-3d-surface px-4 py-2 text-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Thẻ trước
                </button>
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(currentCard.word)}
                  className="btn-3d btn-3d-sky px-4 py-2 text-sm"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe từ
                </button>
                {flipped && (
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(currentCard.example)}
                    className="btn-3d btn-3d-purple px-4 py-2 text-sm"
                  >
                    <Mic className="w-4 h-4" />
                    Nghe câu ví dụ
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setFlipped(false);
                    setCardPos((i) => (i + 1) % unit.vocabulary.length);
                  }}
                  className="btn-3d btn-3d-surface px-4 py-2 text-sm"
                >
                  Thẻ sau
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: PHONICS (SGK LESSON 3) */}
          {tab === 'phonics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(unit.phonics || []).map((p, idx) => (
                <div key={idx} className="quest-card p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#38BDF8] text-white font-display font-extrabold text-xl flex items-center justify-center shadow-sm shrink-0">
                        {p.letters}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-500">
                          SGK Lesson 3 · Trang {p.sgkPage}
                        </div>
                        <div className="text-xl font-display font-extrabold text-slate-900">
                          {p.exampleWord}
                        </div>
                        <div className="text-xs sm:text-sm font-mono font-bold text-purple-700">
                          Âm {p.ipa} · {p.wordIpa}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(p.exampleWord)}
                      className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center shrink-0 cursor-pointer"
                      aria-label={`Nghe phát âm ${p.exampleWord}`}
                      title="Nghe từ mẫu"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold text-[#0284C7] mb-0.5">Câu mẫu SGK</div>
                      <div className="text-sm sm:text-base font-extrabold text-slate-900">
                        {p.sentence}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(p.sentence)}
                      className="btn-3d btn-3d-sky px-3 py-1.5 text-xs shrink-0"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      Nghe câu
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                    {p.noteVi}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: GRAMMAR BOOK + EXAM TRAP CHECKLIST */}
          {tab === 'grammar' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {unit.grammar.map((g, idx) => (
                  <div key={idx} className="quest-card p-5 flex flex-col justify-between gap-3.5">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-display font-extrabold text-slate-900 flex items-center gap-2">
                          <BookOpen className="w-4 h-4 text-[#7C3AED] shrink-0" />
                          <span>
                            {idx + 1}. {g.title}
                          </span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => soundService.speakEnglish(g.exampleEn)}
                          className="btn-3d btn-3d-sky px-3 py-1.5 text-xs shrink-0"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          Nghe ví dụ
                        </button>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 font-display font-bold text-sm sm:text-base text-[#5B21B6]">
                        {g.formula}
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                        <strong>Cách dùng:</strong> {g.usageVi}
                      </p>

                      <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-0.5">
                        <div className="text-sm sm:text-base font-extrabold text-slate-900">
                          {g.exampleEn}
                        </div>
                        <div className="text-xs sm:text-sm font-semibold text-slate-600">
                          {g.exampleVi}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs sm:text-sm font-semibold text-amber-950">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        <strong>Lỗi thường gặp:</strong> {g.commonMistakeVi}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Part II of Outline: Bảng Chốt Ngữ Pháp & Tránh Bẫy Thi HK1 */}
              <div className="rounded-3xl bg-white border-2 border-amber-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
                      Bảng Chốt Ngữ Pháp & Các Lỗi Sai Thường Gặp (Đề cương HK1)
                    </h3>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600">
                      7 quy tắc vàng bắt buộc nắm chắc trước khi làm Bộ 5 Mã Đề Kiểm Tra Học kì 1.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {EXAM_GRAMMAR_CHECKLIST.map((item, idx) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-amber-50/50 border border-amber-200/90 p-4 space-y-1.5"
                    >
                      <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                        {idx + 1}. {item.topicVi}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                        {item.ruleVi}
                      </p>
                      <p className="text-xs font-bold text-amber-900 bg-white/80 rounded-xl px-3 py-2 border border-amber-200/70 leading-relaxed">
                        {item.exampleAndTrapVi}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
