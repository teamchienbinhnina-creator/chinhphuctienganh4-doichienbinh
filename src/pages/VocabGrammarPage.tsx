import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Lock,
  LogIn,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { AppRoute, GrammarFormulaLine, VocabItem } from '../types/curriculum';
import {
  EXAM_GRAMMAR_CHECKLIST,
  STARTER_UNIT_DATA,
  type ExamGrammarChecklistItem,
} from '../data/units';
import { ALL_20_UNITS } from '../data/hk2Units';
import { VocabIllustration } from '../components/VocabIllustration';
import { VocabPracticeLab } from '../components/VocabPracticeLab';
import {
  GuestLockedFeatureModal,
  MEMBER_REGISTER_FORM_URL,
} from '../components/GuestLockedFeatureModal';
import { useAdmin } from '../game-engine/AdminContext';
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

/** Highlights target phonics letters inside the SGK example word (e.g. Americ[a], Austral[ia]) */
function renderHighlightedPhonicsWord(word: string, letters: string): React.ReactNode {
  const lowerWord = word.toLowerCase();
  const lowerLetters = letters.toLowerCase();
  // Most SGK phonics targets appear at the end or start; match last occurrence if suffix, else first
  const idx = lowerWord.endsWith(lowerLetters)
    ? lowerWord.length - lowerLetters.length
    : lowerWord.indexOf(lowerLetters);
  if (idx < 0) return word;
  return (
    <>
      {word.slice(0, idx)}
      <span className="text-[#7C3AED] underline decoration-2 underline-offset-4">
        {word.slice(idx, idx + letters.length)}
      </span>
      {word.slice(idx + letters.length)}
    </>
  );
}

const CHECKLIST_ACCENT_STYLES: Record<
  ExamGrammarChecklistItem['accent'],
  { numBg: string; numText: string; keyText: string; labelText: string }
> = {
  sky: { numBg: 'bg-sky-100', numText: 'text-sky-700', keyText: 'text-[#0284C7]', labelText: 'text-sky-900' },
  purple: { numBg: 'bg-purple-100', numText: 'text-purple-700', keyText: 'text-[#6D28D9]', labelText: 'text-purple-950' },
  emerald: { numBg: 'bg-emerald-100', numText: 'text-emerald-700', keyText: 'text-emerald-700', labelText: 'text-emerald-950' },
  indigo: { numBg: 'bg-indigo-100', numText: 'text-indigo-700', keyText: 'text-indigo-700', labelText: 'text-indigo-950' },
  amber: { numBg: 'bg-amber-100', numText: 'text-amber-800', keyText: 'text-amber-700', labelText: 'text-amber-950' },
  rose: { numBg: 'bg-rose-100', numText: 'text-rose-700', keyText: 'text-rose-700', labelText: 'text-rose-950' },
  teal: { numBg: 'bg-teal-100', numText: 'text-teal-700', keyText: 'text-teal-700', labelText: 'text-teal-950' },
};

const FORMULA_ROLE_STYLES: Record<
  GrammarFormulaLine['role'],
  { rowBg: string; labelText: string; formulaText: string }
> = {
  question: {
    rowBg: 'bg-purple-50/80',
    labelText: 'text-[#6D28D9]',
    formulaText: 'text-[#4C1D95]',
  },
  answer: {
    rowBg: 'bg-sky-50/80',
    labelText: 'text-[#0369A1]',
    formulaText: 'text-slate-900',
  },
  yes: {
    rowBg: 'bg-emerald-50/80',
    labelText: 'text-emerald-700',
    formulaText: 'text-emerald-950',
  },
  no: {
    rowBg: 'bg-rose-50/80',
    labelText: 'text-rose-700',
    formulaText: 'text-rose-950',
  },
  statement: {
    rowBg: 'bg-indigo-50/80',
    labelText: 'text-indigo-700',
    formulaText: 'text-indigo-950',
  },
  note: {
    rowBg: 'bg-amber-50/80',
    labelText: 'text-amber-800',
    formulaText: 'text-amber-950',
  },
};

const GRAMMAR_NUM_STYLES = [
  { bg: 'bg-purple-100', text: 'text-[#6D28D9]' },
  { bg: 'bg-sky-100', text: 'text-[#0284C7]' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { bg: 'bg-amber-100', text: 'text-amber-800' },
];

/** Highlights bracketed slots like [V nguyên mẫu] or [tháng] in distinct color for Grade 4 learners */
function renderFormulaTokens(text: string): React.ReactNode {
  const parts = text.split(/(\[[^\]]+\])/g);
  return parts.map((part, i) =>
    part.startsWith('[') && part.endsWith(']') ? (
      <span
        key={i}
        className="text-[#0284C7] font-extrabold underline decoration-sky-300 decoration-2 underline-offset-4"
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export const VocabGrammarPage: React.FC<VocabGrammarPageProps> = ({
  initialUnitId,
  onNavigate,
}) => {
  const {
    isVocabUnitVisible,
    isUnitVisible,
    isFeatureVisible,
    isGuestMode,
    user,
    siteConfig,
    signInWithGoogle,
    exitGuestMode,
  } = useAdmin();

  const isHk2Id = (id: string): boolean => {
    const match = /^unit-(\d+)$/.exec(id);
    return match ? Number(match[1]) >= 11 : false;
  };

  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId || 'unit-1');
  const [semester, setSemester] = useState<'hk1' | 'hk2'>(() =>
    initialUnitId && isHk2Id(initialUnitId) ? 'hk2' : 'hk1'
  );
  const [lockedUnitNotice, setLockedUnitNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<'vocab' | 'flashcard' | 'practice' | 'phonics' | 'grammar'>('vocab');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cardOrder, setCardOrder] = useState<number[]>([]);
  const [cardPos, setCardPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showExamChecklist, setShowExamChecklist] = useState(false);

  const allCatalogUnits = useMemo(() => [STARTER_UNIT_DATA, ...ALL_20_UNITS], []);

  const allStudyUnits = useMemo(
    () => allCatalogUnits.filter((u) => isVocabUnitVisible(u.id)),
    [allCatalogUnits, isVocabUnitVisible]
  );

  const railUnits = useMemo(() => {
    if (!isGuestMode) return allStudyUnits;
    const hiddenForMembers = Array.isArray(siteConfig.hiddenVocabUnitIds)
      ? siteConfig.hiddenVocabUnitIds
      : [];
    return allCatalogUnits.filter((u) => !hiddenForMembers.includes(u.id));
  }, [isGuestMode, allStudyUnits, allCatalogUnits, siteConfig.hiddenVocabUnitIds]);

  const hk1RailUnits = useMemo(() => railUnits.filter((u) => !isHk2Id(u.id)), [railUnits]);
  const hk2RailUnits = useMemo(() => railUnits.filter((u) => isHk2Id(u.id)), [railUnits]);
  const activeSemesterRailUnits = semester === 'hk2' ? hk2RailUnits : hk1RailUnits;

  // Sync incoming initialUnitId route prop (e.g. from AdventureMapPage Bước 1)
  useEffect(() => {
    if (!initialUnitId) return;
    if (isVocabUnitVisible(initialUnitId)) {
      setSelectedUnitId(initialUnitId);
      setSemester(isHk2Id(initialUnitId) ? 'hk2' : 'hk1');
    }
  }, [initialUnitId, isVocabUnitVisible]);

  useEffect(() => {
    if (allStudyUnits.length === 0) return;
    if (!allStudyUnits.some((u) => u.id === selectedUnitId)) {
      const firstRegular = allStudyUnits.find((u) => u.id !== 'starter') ?? allStudyUnits[0];
      if (firstRegular) {
        setSelectedUnitId(firstRegular.id);
        setSemester(isHk2Id(firstRegular.id) ? 'hk2' : 'hk1');
      }
    }
  }, [allStudyUnits, selectedUnitId]);

  const unit = useMemo(
    () =>
      allStudyUnits.find((u) => u.id === selectedUnitId) ||
      allStudyUnits.find((u) => u.id !== 'starter') ||
      allStudyUnits[0] ||
      STARTER_UNIT_DATA,
    [allStudyUnits, selectedUnitId]
  );

  const isStarter = unit.id === 'starter';
  const isHk2Unit = isHk2Id(unit.id);
  const unitShortLabel = isStarter ? 'Starter' : `Unit ${unit.number}`;
  const unitHeading = isStarter
    ? 'Starter · Khởi động đầu năm (SGK trang 7–9)'
    : `Unit ${unit.number}: ${unit.title}`;

  const unitCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const v of unit.vocabulary) {
      if (!seen.has(v.category)) {
        seen.add(v.category);
        list.push(v.category);
      }
    }
    return list;
  }, [unit]);

  const filteredVocab = useMemo(() => {
    if (activeCategory === 'all') return unit.vocabulary;
    return unit.vocabulary.filter((v) => v.category === activeCategory);
  }, [unit.vocabulary, activeCategory]);

  // Reset per-unit view state cleanly when unit changes
  useEffect(() => {
    setCardOrder(unit.vocabulary.map((_, idx) => idx));
    setCardPos(0);
    setFlipped(false);
    setActiveCategory('all');
    if ((unit.phonics?.length || 0) === 0 && tab === 'phonics') {
      setTab('vocab');
    }
  }, [unit, tab]);

  const handleUnitSelect = (id: string) => {
    soundService.playClick();
    if (!isVocabUnitVisible(id)) {
      const target = allCatalogUnits.find((u) => u.id === id);
      const label = target
        ? target.id === 'starter'
          ? 'Starter'
          : `Unit ${target.number}: ${target.title}`
        : id;
      setLockedUnitNotice(label);
      return;
    }
    setLockedUnitNotice(null);
    setSelectedUnitId(id);
    setSemester(isHk2Id(id) ? 'hk2' : 'hk1');
    setSearchQuery('');
  };

  const handleSemesterSwitch = (nextSem: 'hk1' | 'hk2') => {
    soundService.playClick();
    setSemester(nextSem);
    const candidates = nextSem === 'hk2' ? hk2RailUnits : hk1RailUnits;
    const firstOpen = candidates.find((u) => u.id !== 'starter' && isVocabUnitVisible(u.id)) ??
      candidates.find((u) => isVocabUnitVisible(u.id));
    if (firstOpen) {
      setSelectedUnitId(firstOpen.id);
      setSearchQuery('');
    }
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

  // Global vocabulary search across Starter + all 10 units (deduplicated)
  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches: Array<{ unitId: string; unitLabel: string; vocab: VocabItem }> = [];
    const seen = new Set<string>();
    allStudyUnits.forEach((u) => {
      u.vocabulary.forEach((v) => {
        const dedupeKey = v.word.trim().toLowerCase();
        if (seen.has(dedupeKey)) return;
        if (
          v.word.toLowerCase().includes(q) ||
          v.meaningVi.toLowerCase().includes(q) ||
          v.example.toLowerCase().includes(q)
        ) {
          seen.add(dedupeKey);
          matches.push({
            unitId: u.id,
            unitLabel: u.id === 'starter' ? 'Starter' : `Unit ${u.number}`,
            vocab: v,
          });
        }
      });
    });
    return matches;
  }, [allStudyUnits, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;
  const hasPhonics = (unit.phonics?.length || 0) > 0;

  if (allStudyUnits.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-8 space-y-4">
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

        <div className="quest-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-[#0284C7] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
            {isGuestMode
              ? 'Nội dung Sổ Tay Từ Vựng dành cho Thành viên đã đăng ký'
              : 'Các Unit Sổ Tay Từ Vựng đang tạm đóng theo lịch học của Admin'}
          </h1>
          <p className="text-sm font-semibold text-slate-600">
            {isGuestMode
              ? 'Hãy đăng nhập tài khoản học sinh để mở khóa toàn bộ Từ vựng, Flashcard, Ngữ âm & Ngữ pháp của Starter và 20 Unit.'
              : 'Em hãy quay lại Trang chủ để học các phần đang mở nhé!'}
          </p>
          {isGuestMode && (
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href={MEMBER_REGISTER_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-3d btn-3d-emerald px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <span>Đăng ký Thành viên</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    exitGuestMode();
                  } else {
                    void signInWithGoogle();
                  }
                }}
                className="btn-3d btn-3d-blue px-5 py-2.5 text-sm inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>{user ? 'Xem trạng thái tài khoản' : 'Đăng nhập Thành viên'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* 1. CLEAN SINGLE-ROW PAGE HEADER (Back + Title on left, Global Search on right) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-xs sm:text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
            Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp
          </h1>
        </div>

        {/* Global Quick Search */}
        <div className="relative w-full sm:w-72 shrink-0">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tra nhanh từ (trong các bài đang mở)..."
            aria-label="Tra nhanh từ vựng trong các bài đang mở"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border border-slate-200 shadow-xs focus:border-[#0284C7] focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-500"
          />
          {isSearching && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* 2. UNIFIED STUDY NAVIGATION DECK (Semester Switcher + Unit Strip + Active Unit Context + Logical Study Tabs) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Semester Switcher Row (HK1: Starter & Unit 1–10 | HK2: Unit 11–20) */}
        {hk1RailUnits.length > 0 && hk2RailUnits.length > 0 && (
          <div className="px-3 py-2 bg-white border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Chọn học kỳ"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={semester === 'hk1'}
                onClick={() => handleSemesterSwitch('hk1')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  semester === 'hk1'
                    ? 'bg-white text-[#0284C7] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Học kỳ I · Starter &amp; Unit 1–10
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={semester === 'hk2'}
                onClick={() => handleSemesterSwitch('hk2')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  semester === 'hk2'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isGuestMode && !hk2RailUnits.some((u) => isVocabUnitVisible(u.id)) && (
                  <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                )}
                <span>Học kỳ II · Unit 11–20</span>
              </button>
            </div>
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {semester === 'hk2'
                ? 'Tiếng Anh 4 Global Success · Tập 2'
                : 'Tiếng Anh 4 Global Success · Tập 1'}
            </span>
          </div>
        )}

        {/* Unit Strip: HK1 (Starter + Unit 1..10) or HK2 (Unit 11..20) */}
        <div className="p-2 bg-slate-50/80 border-b border-slate-200/80 overflow-x-auto">
          <div
            className={`flex gap-1 min-w-max lg:min-w-0 lg:grid ${
              semester === 'hk2' ? 'lg:grid-cols-10' : 'lg:grid-cols-11'
            }`}
          >
            {activeSemesterRailUnits.map((u) => {
              const lockedForGuest = isGuestMode && !isVocabUnitVisible(u.id);
              const active = !isSearching && !lockedForGuest && u.id === unit.id;
              const label = u.id === 'starter' ? 'Starter' : `Unit ${u.number}`;
              return (
                <button
                  key={u.id}
                  type="button"
                  title={
                    lockedForGuest
                      ? `${label} — Dành riêng cho Thành viên đã đăng ký`
                      : u.id === 'starter'
                        ? u.title
                        : `Unit ${u.number}: ${u.title}`
                  }
                  onClick={() => handleUnitSelect(u.id)}
                  className={`px-3 lg:px-1.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap tabular-nums text-center inline-flex items-center justify-center gap-1 ${
                    active
                      ? semester === 'hk2'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-[#0284C7] text-white shadow-xs'
                      : lockedForGuest
                        ? 'text-slate-400 bg-slate-100/70 hover:bg-slate-200/70 hover:text-slate-600'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  {lockedForGuest && <Lock className="w-3 h-3 shrink-0" />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Guest Member-Only Unit Lock Modal */}
        {isGuestMode && lockedUnitNotice && (
          <GuestLockedFeatureModal
            featureTitle={`Sổ Tay Từ Vựng · ${lockedUnitNotice}`}
            onClose={() => setLockedUnitNotice(null)}
          />
        )}

        {/* Bottom rail (hidden while searching): Unit summary + Logical 5-tab bar */}
        {!isSearching && (
          <div className="px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
                  {unitHeading}
                </h2>
                {isFeatureVisible('extended-practice') &&
                  isUnitVisible(isStarter ? 'unit-1' : unit.id) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({ page: 'extended-practice', unitId: isStarter ? 'unit-1' : unit.id });
                      }}
                      className="text-xs font-extrabold text-[#7C3AED] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      {isStarter
                        ? 'Làm bài tập HK1'
                        : `Làm bài tập Unit ${unit.number}${isHk2Unit ? ' (HK2)' : ''}`}
                    </button>
                  )}
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">{unit.summaryVi}</p>
            </div>

            {/* Clean Segmented Tabs: Vocabulary Track (Từ vựng · Flashcard · Luyện tập) | Phonics & Grammar */}
            <div
              role="tablist"
              aria-label="Khu vực học trong bài"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 rounded-xl shrink-0"
            >
              {(
                [
                  { id: 'vocab', label: `Từ vựng (${unit.vocabulary.length})` },
                  { id: 'flashcard', label: 'Flashcard' },
                  { id: 'practice', label: 'Luyện Từ Vựng', accent: true },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab(t.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
                    tab === t.id
                      ? 'bg-[#0284C7] text-white shadow-xs'
                      : 'accent' in t && t.accent
                        ? 'text-[#0284C7] hover:bg-white/80'
                        : 'text-slate-700 hover:bg-white/80'
                  }`}
                >
                  {'accent' in t && t.accent && <Sparkles className="w-3.5 h-3.5" />}
                  {t.label}
                </button>
              ))}

              <span className="hidden sm:inline-block w-px h-5 bg-slate-300 mx-0.5" aria-hidden="true" />

              {hasPhonics && (
                <button
                  role="tab"
                  aria-selected={tab === 'phonics'}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab('phonics');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    tab === 'phonics'
                      ? 'bg-[#7C3AED] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-white/80'
                  }`}
                >
                  Ngữ âm ({unit.phonics?.length || 0})
                </button>
              )}

              <button
                role="tab"
                aria-selected={tab === 'grammar'}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab('grammar');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'grammar'
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white/80'
                }`}
              >
                Ngữ pháp ({unit.grammar.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. GLOBAL SEARCH RESULTS MODE */}
      {isSearching ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-700">
            <span>
              Tìm thấy <strong className="text-[#0284C7] tabular-nums">{globalSearchResults.length}</strong> từ khớp với “{searchQuery.trim()}”
            </span>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
            >
              Quay lại {unitShortLabel}
            </button>
          </div>

          {globalSearchResults.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
              <div className="text-base font-extrabold text-slate-800">
                Không tìm thấy từ vựng phù hợp trong các bài đang mở
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Thử gõ từ ngắn hơn bằng tiếng Anh (VD: maths, beach, nurse, sunny) hoặc tiếng Việt (VD: biển, y tá, nắng).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {globalSearchResults.map((item) => (
                <article
                  key={`${item.unitId}-${item.vocab.word}`}
                  className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 shadow-xs hover:border-sky-300 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(item.vocab.word)}
                      className="shrink-0 cursor-pointer rounded-2xl focus-visible:outline-2"
                      aria-label={`Nghe phát âm ${item.vocab.word}`}
                      title="Chạm để nghe phát âm"
                    >
                      <VocabIllustration
                        word={item.vocab.word}
                        category={item.vocab.category}
                        className="w-16 h-16"
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          handleUnitSelect(item.unitId);
                          setTab('vocab');
                        }}
                        className="text-xs font-bold text-[#7C3AED] hover:underline cursor-pointer block text-left"
                      >
                        {item.unitLabel} · {getCategoryVi(item.vocab.category)}
                      </button>
                      <div className="text-lg font-display font-extrabold text-slate-900 leading-snug">
                        {item.vocab.word}
                      </div>
                      {item.vocab.ipa && (
                        <div className="text-xs font-mono font-medium text-slate-500">
                          {item.vocab.ipa}
                        </div>
                      )}
                      <div className="text-base font-bold text-[#0369A1] pt-0.5 leading-snug">
                        {item.vocab.meaningVi}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(item.vocab.word)}
                      className="w-9 h-9 rounded-xl bg-sky-50 text-[#0284C7] hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      aria-label={`Nghe phát âm ${item.vocab.word}`}
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-700 leading-relaxed">
                      {item.vocab.example}
                    </span>
                    <button
                      type="button"
                      onClick={() => soundService.speakEnglish(item.vocab.example)}
                      className="w-8 h-8 rounded-lg text-slate-500 hover:text-[#0284C7] hover:bg-sky-50 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      title="Nghe câu ví dụ"
                      aria-label="Nghe câu ví dụ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* TAB 1: ILLUSTRATED VOCABULARY GRID (Spacious 3-Column Layout + Category Filter) */}
          {tab === 'vocab' && (
            <div className="space-y-4">
              {/* Smart Category Filter Bar (only shown when a unit has 2+ groups) */}
              {unitCategories.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setActiveCategory('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeCategory === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Tất cả ({unit.vocabulary.length})
                  </button>
                  {unitCategories.map((cat) => {
                    const count = unit.vocabulary.filter((v) => v.category === cat).length;
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setActiveCategory(cat);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {getCategoryVi(cat)} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Spacious 3-Column Vocabulary Cards (No Card-inside-Card Nesting) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVocab.map((v) => (
                  <article
                    key={v.word}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 flex flex-col justify-between gap-3 shadow-xs hover:border-sky-300 transition-colors"
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(v.word)}
                        className="shrink-0 cursor-pointer rounded-2xl"
                        aria-label={`Nghe phát âm ${v.word}`}
                        title="Chạm hình để nghe phát âm"
                      >
                        <VocabIllustration
                          word={v.word}
                          category={v.category}
                          className="w-16 h-16"
                        />
                      </button>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-xs font-bold text-slate-600">
                          {getCategoryVi(v.category)}
                        </div>
                        <div className="text-lg font-display font-extrabold text-slate-900 leading-snug">
                          {v.word}
                        </div>
                        {v.ipa && (
                          <div className="text-sm font-mono font-medium text-slate-600">
                            {v.ipa}
                          </div>
                        )}
                        <div className="text-base font-bold text-[#0369A1] pt-0.5 leading-snug">
                          {v.meaningVi}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(v.word)}
                        className="w-9 h-9 rounded-xl bg-sky-50 text-[#0284C7] hover:bg-sky-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        aria-label={`Nghe phát âm ${v.word}`}
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-700 leading-relaxed">
                        {v.example}
                      </span>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(v.example)}
                        className="w-8 h-8 rounded-lg text-slate-500 hover:text-[#0284C7] hover:bg-sky-50 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        title="Nghe câu ví dụ"
                        aria-label="Nghe câu ví dụ"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Clean Next-Step Strip (Guided Learning Progression) */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-display font-extrabold text-slate-900 text-base">
                    Bước tiếp theo sau khi xem {unit.vocabulary.length} từ {unitShortLabel}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-600">
                    Lật Flashcard để nhớ nhanh mặt chữ, rồi vào Luyện Từ Vựng (Ghép chữ, Điền chữ, Ghép nối).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setTab('flashcard');
                    }}
                    className="btn-3d btn-3d-surface px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <Layers className="w-4 h-4" />
                    Ôn Flashcard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setTab('practice');
                    }}
                    className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" />
                    Luyện Từ Vựng
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE ILLUSTRATED FLASHCARD */}
          {tab === 'flashcard' && currentCard && (
            <div className="max-w-xl mx-auto space-y-4 py-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600">
                <span className="tabular-nums">
                  Thẻ {cardPos + 1} / {unit.vocabulary.length}
                  <span className="hidden sm:inline text-slate-600 font-semibold">
                    {' '}· Space lật thẻ · ← → chuyển thẻ
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleShuffleCards}
                  className="inline-flex items-center gap-1.5 text-[#0284C7] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Trộn ngẫu nhiên
                </button>
              </div>

              {/* Progress thin bar */}
              <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0284C7] transition-all duration-200"
                  style={{ width: `${((cardPos + 1) / Math.max(1, unit.vocabulary.length)) * 100}%` }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setFlipped((f) => !f);
                }}
                className="w-full min-h-[290px] quest-card-interactive p-7 flex flex-col items-center justify-center gap-3 text-center cursor-pointer"
              >
                <VocabIllustration
                  word={currentCard.word}
                  category={currentCard.category}
                  className="w-24 h-24"
                />
                {!flipped ? (
                  <>
                    <span className="text-xs font-bold text-slate-500">
                      {getCategoryVi(currentCard.category)}
                    </span>
                    <div className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
                      {currentCard.word}
                    </div>
                    {currentCard.ipa && (
                      <div className="text-sm sm:text-base font-mono font-medium text-slate-500">
                        {currentCard.ipa}
                      </div>
                    )}
                    <span className="text-xs font-semibold text-[#0284C7] flex items-center gap-1.5 mt-2">
                      <RotateCw className="w-3.5 h-3.5" />
                      Chạm thẻ để xem nghĩa & câu ví dụ
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold text-emerald-700">
                      Nghĩa tiếng Việt & Câu ví dụ
                    </span>
                    <div className="text-2xl sm:text-3xl font-display font-extrabold text-[#0284C7]">
                      {currentCard.meaningVi}
                    </div>
                    <p className="text-sm sm:text-base font-semibold text-slate-700 max-w-md leading-relaxed">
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
                    <Volume2 className="w-4 h-4" />
                    Nghe ví dụ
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

          {/* TAB 3: DEDICATED VOCABULARY PRACTICE LAB (Ghép chữ, Điền chữ, Ghép nối) */}
          {tab === 'practice' && <VocabPracticeLab unit={unit} />}

          {/* TAB 4: PHONICS (SGK LESSON 3) */}
          {tab === 'phonics' && hasPhonics && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(unit.phonics || []).map((p, idx) => (
                  <article
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-xl bg-purple-50 border border-purple-200 text-[#7C3AED] font-display font-extrabold text-xl flex items-center justify-center shrink-0">
                          {p.letters}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-slate-500">
                            SGK Lesson 3 · Trang {p.sgkPage}
                          </div>
                          <div className="text-2xl font-display font-extrabold text-slate-900 leading-tight">
                            {renderHighlightedPhonicsWord(p.exampleWord, p.letters)}
                          </div>
                          <div className="text-xs sm:text-sm font-mono font-semibold text-[#7C3AED] mt-0.5">
                            Âm {p.ipa} · {p.wordIpa}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(p.exampleWord)}
                        className="w-10 h-10 rounded-xl bg-purple-50 text-[#7C3AED] hover:bg-purple-100 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                        aria-label={`Nghe phát âm ${p.exampleWord}`}
                        title="Nghe từ mẫu"
                      >
                        <Volume2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-[#0369A1]">Câu mẫu SGK</div>
                        <div className="text-base font-bold text-slate-900">
                          {p.sentence}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(p.sentence)}
                        className="px-3 py-2 rounded-xl bg-sky-50 text-[#0284C7] hover:bg-sky-100 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                      >
                        <Volume2 className="w-4 h-4" />
                        Nghe câu
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                      <strong className="text-slate-800">Mẹo đọc chuẩn:</strong> {p.noteVi}
                    </p>
                  </article>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab('grammar');
                  }}
                  className="text-xs sm:text-sm font-extrabold text-[#7C3AED] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Chuyển sang Ngữ pháp {unitShortLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: GRAMMAR BOOK + COLLAPSIBLE HK1 EXAM CHECKLIST */}
          {tab === 'grammar' && (
            <div className="space-y-6">
              {/* Unit Grammar Sheets: Full-width spacious layout, line-by-line formulas, paired Q&A dialogues, larger Grade 4 typography */}
              <div className="space-y-5">
                {unit.grammar.map((g, idx) => {
                  const numTone = GRAMMAR_NUM_STYLES[idx % GRAMMAR_NUM_STYLES.length];
                  const formulaLines: GrammarFormulaLine[] =
                    g.formulaLines && g.formulaLines.length > 0
                      ? g.formulaLines
                      : g.formula.split(/\s*·\s*/).map((part) => ({
                          role: 'statement',
                          label: 'Mẫu câu',
                          text: part,
                        }));
                  const usagePoints =
                    g.usagePoints && g.usagePoints.length > 0 ? g.usagePoints : [g.usageVi];
                  const allSpeakText =
                    g.examples && g.examples.length > 0
                      ? g.examples.map((ex) => ex.speakText).join(' ')
                      : g.exampleEn;

                  return (
                    <article
                      key={idx}
                      className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden"
                    >
                      {/* Card Header */}
                      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl ${numTone.bg} ${numTone.text} font-display font-extrabold text-base flex items-center justify-center shrink-0 tabular-nums`}
                          >
                            {idx + 1}
                          </span>
                          <h3 className="text-lg sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
                            {g.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => soundService.speakEnglish(allSpeakText)}
                          className="px-4 py-2 rounded-xl bg-sky-50 text-[#0284C7] hover:bg-sky-100 text-sm font-extrabold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" />
                          Nghe tất cả ví dụ
                        </button>
                      </div>

                      {/* Main 2-Column Split: Left = Formula + Usage | Right = Line-by-line Examples */}
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        {/* Left Column: Formula lines + Usage points */}
                        <div className="lg:col-span-6 p-5 sm:p-6 lg:border-r lg:border-slate-100 space-y-5">
                          {/* Section A: Separated Formula Rows */}
                          <div className="space-y-2.5">
                            <div className="text-sm font-extrabold text-[#6D28D9]">
                              Công thức cần nhớ
                            </div>
                            <div className="space-y-2">
                              {formulaLines.map((line, fIdx) => {
                                const style = FORMULA_ROLE_STYLES[line.role];
                                return (
                                  <div
                                    key={fIdx}
                                    className={`${style.rowBg} rounded-xl px-4 py-3 space-y-1`}
                                  >
                                    <div className={`text-xs sm:text-sm font-extrabold ${style.labelText}`}>
                                      {line.label}:
                                    </div>
                                    <div
                                      className={`font-display font-extrabold text-lg sm:text-xl ${style.formulaText} leading-snug`}
                                    >
                                      {renderFormulaTokens(line.text)}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* Section B: Line-by-line Usage Points */}
                          <div className="space-y-2.5 pt-2 border-t border-slate-100">
                            <div className="text-sm font-extrabold text-slate-800">
                              Cách dùng dễ hiểu
                            </div>
                            <ul className="space-y-2.5">
                              {usagePoints.map((point, uIdx) => (
                                <li
                                  key={uIdx}
                                  className="flex items-start gap-2.5 text-[15px] sm:text-base font-semibold text-slate-700 leading-relaxed"
                                >
                                  <span className="font-display font-extrabold text-[#0284C7] shrink-0 tabular-nums">
                                    {uIdx + 1}.
                                  </span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {/* Right Column: Paired English–Vietnamese Dialogues / Sentences */}
                        <div className="lg:col-span-6 p-5 sm:p-6 bg-slate-50/40 border-t lg:border-t-0 border-slate-100 space-y-3">
                          <div className="text-sm font-extrabold text-[#0284C7]">
                            Ví dụ minh họa
                          </div>

                          {g.examples && g.examples.length > 0 ? (
                            <div className="divide-y divide-slate-200/75">
                              {g.examples.map((ex, eIdx) => (
                                <div
                                  key={eIdx}
                                  className="py-4 first:pt-1 last:pb-0 flex items-start justify-between gap-3"
                                >
                                  {ex.kind === 'qa' ? (
                                    <div className="min-w-0 flex-1 space-y-3">
                                      {/* Question Line */}
                                      <div className="space-y-0.5">
                                        <div className="flex items-baseline gap-2.5">
                                          <span className="text-xs sm:text-sm font-extrabold text-[#6D28D9] shrink-0 w-10">
                                            Hỏi:
                                          </span>
                                          <span className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                                            {ex.questionEn}
                                          </span>
                                        </div>
                                        {ex.questionVi && (
                                          <div className="pl-[50px] text-sm sm:text-[15px] font-semibold text-slate-500 leading-snug">
                                            {ex.questionVi}
                                          </div>
                                        )}
                                      </div>

                                      {/* Answer Line */}
                                      <div className="space-y-0.5">
                                        <div className="flex items-baseline gap-2.5">
                                          <span className="text-xs sm:text-sm font-extrabold text-emerald-700 shrink-0 w-10">
                                            Đáp:
                                          </span>
                                          <span className="text-base sm:text-lg font-extrabold text-[#0284C7] leading-snug">
                                            {ex.answerEn}
                                          </span>
                                        </div>
                                        {ex.answerVi && (
                                          <div className="pl-[50px] text-sm sm:text-[15px] font-semibold text-slate-500 leading-snug">
                                            {ex.answerVi}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <div className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                                        {ex.sentenceEn}
                                      </div>
                                      {ex.sentenceVi && (
                                        <div className="text-sm sm:text-[15px] font-semibold text-slate-500 leading-snug">
                                          {ex.sentenceVi}
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => soundService.speakEnglish(ex.speakText)}
                                    className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#0284C7] hover:bg-sky-50 hover:border-sky-300 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                                    title="Nghe ví dụ này"
                                    aria-label={`Nghe ví dụ ${ex.speakText}`}
                                  >
                                    <Volume2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                                {g.exampleEn}
                              </div>
                              <div className="text-sm sm:text-[15px] font-semibold text-slate-500 leading-relaxed">
                                {g.exampleVi}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom Band: Distinct Wrong vs. Right Trap Comparison */}
                      <div className="px-5 sm:px-6 py-4 bg-amber-50/45 border-t border-amber-200/75 space-y-2">
                        <div className="text-sm font-extrabold text-amber-900">
                          Tránh lỗi sai thường gặp
                        </div>
                        {g.mistakeDetail ? (
                          <div className="space-y-2 text-[15px] sm:text-base leading-relaxed">
                            {g.mistakeDetail.wrongEn && (
                              <div className="flex items-start gap-2.5 text-rose-700 font-bold">
                                <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                                <span>
                                  <strong className="font-extrabold">Hay viết sai:</strong>{' '}
                                  <span className="line-through decoration-2 decoration-rose-400">
                                    {g.mistakeDetail.wrongEn}
                                  </span>
                                </span>
                              </div>
                            )}
                            {g.mistakeDetail.rightEn && (
                              <div className="flex items-start gap-2.5 text-emerald-800 font-extrabold">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>
                                  <strong>Viết đúng:</strong> {g.mistakeDetail.rightEn}
                                </span>
                              </div>
                            )}
                            <div className="flex items-start gap-2.5 text-amber-950 font-semibold">
                              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                              <span>
                                <strong className="font-extrabold text-amber-900">Ghi nhớ:</strong>{' '}
                                {g.mistakeDetail.noteVi}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-2.5 text-[15px] sm:text-base font-semibold text-amber-950 leading-relaxed">
                            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                            <span>{g.commonMistakeVi}</span>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Collapsible HK1 Exam Grammar Checklist (Structured line-by-line typography & color coding) */}
              <div className="bg-white rounded-2xl border border-amber-200/90 shadow-xs overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowExamChecklist((open) => !open);
                  }}
                  aria-expanded={showExamChecklist}
                  className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-amber-50/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                      <ShieldAlert className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                        Bảng Chốt 7 Quy Tắc Vàng Tránh Bẫy Ngữ Pháp Lớp 4 (Dùng chung cả 20 Unit)
                      </div>
                      <p className="text-sm font-semibold text-slate-600 truncate">
                        To be (hiện tại & quá khứ), do/does, can/can’t, How many/much, giới từ at/on/in, Wh-questions…
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-800 shrink-0 whitespace-nowrap">
                    {showExamChecklist ? 'Thu gọn' : 'Xem 7 quy tắc'}
                    {showExamChecklist ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {showExamChecklist && (
                  <div className="p-4 sm:p-5 bg-slate-50/60 border-t border-amber-200/80 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {EXAM_GRAMMAR_CHECKLIST.map((item, idx) => {
                      const tone = CHECKLIST_ACCENT_STYLES[item.accent];
                      const isFullWidth =
                        idx === EXAM_GRAMMAR_CHECKLIST.length - 1 && EXAM_GRAMMAR_CHECKLIST.length % 2 === 1;
                      return (
                        <article
                          key={item.id}
                          className={`bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4 ${
                            isFullWidth ? 'lg:col-span-2' : ''
                          }`}
                        >
                          {/* Card Header */}
                          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                            <span
                              className={`w-9 h-9 rounded-xl ${tone.numBg} ${tone.numText} font-display font-extrabold text-base flex items-center justify-center shrink-0 tabular-nums`}
                            >
                              {idx + 1}
                            </span>
                            <h4 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-snug">
                              {item.topicVi}
                            </h4>
                          </div>

                          {/* Body: split 2 columns nicely on the full-width 7th card */}
                          <div className={`grid gap-5 ${isFullWidth ? 'grid-cols-1 lg:grid-cols-2 lg:gap-6' : 'grid-cols-1'}`}>
                            {/* Zone A: Line-separated Rules */}
                            <div className="space-y-3">
                              <div className="text-sm font-extrabold text-slate-600">
                                Quy tắc cần nhớ
                              </div>
                              <ul className="space-y-3">
                                {item.rules.map((r, rIdx) => (
                                  <li
                                    key={rIdx}
                                    className="text-[15px] sm:text-base leading-relaxed pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-1"
                                  >
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                      <span className={`font-extrabold ${tone.labelText}`}>
                                        {r.label}:
                                      </span>
                                      {r.keyEn && (
                                        <span className={`font-display font-extrabold text-base sm:text-lg ${tone.keyText}`}>
                                          {r.keyEn}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-sm sm:text-[15px] font-semibold text-slate-600">
                                      {r.detailVi}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Zone B: Separated Example Sentences (1 sentence per line + audio) */}
                            <div className={`space-y-3 ${isFullWidth ? '' : 'pt-3.5 border-t border-slate-100'}`}>
                              <div className="text-sm font-extrabold text-emerald-700">
                                {isFullWidth ? 'Nhóm từ bổ trợ hay gặp' : 'Ví dụ mẫu (mỗi câu 1 dòng)'}
                              </div>
                              <ul className="space-y-2.5">
                                {item.examples.map((ex, eIdx) => (
                                  <li
                                    key={eIdx}
                                    className="flex items-start justify-between gap-2.5 text-[15px] sm:text-base leading-snug"
                                  >
                                    <div className="flex items-start gap-2.5 min-w-0">
                                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                      <div className="min-w-0 space-y-0.5">
                                        <div className="font-extrabold text-slate-900">
                                          {ex.en}
                                        </div>
                                        {ex.vi && (
                                          <div className="text-sm font-semibold text-slate-500">
                                            {ex.vi}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    {ex.speakText && (
                                      <button
                                        type="button"
                                        onClick={() => soundService.speakEnglish(ex.speakText!)}
                                        className="w-8 h-8 rounded-lg text-slate-600 hover:text-[#0284C7] hover:bg-sky-50 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                                        title="Nghe câu ví dụ"
                                        aria-label={`Nghe câu ví dụ ${ex.en}`}
                                      >
                                        <Volume2 className="w-4 h-4" />
                                      </button>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* Zone C: High-contrast Right vs. Wrong Trap Callout */}
                          {(item.trapWrongVi || item.trapRightVi || item.trapNoteVi) && (
                            <div className="pt-3.5 border-t border-amber-100 space-y-2 text-sm sm:text-[15px] leading-relaxed">
                              {item.trapWrongVi && (
                                <div className="flex items-start gap-2 text-rose-700 font-bold">
                                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="font-extrabold">Hay viết sai:</strong>{' '}
                                    <span className="line-through decoration-2 decoration-rose-400">
                                      {item.trapWrongVi}
                                    </span>
                                  </span>
                                </div>
                              )}
                              {item.trapRightVi && (
                                <div className="flex items-start gap-2 text-emerald-800 font-extrabold">
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                                  <span>
                                    <strong>Viết đúng:</strong> {item.trapRightVi}
                                  </span>
                                </div>
                              )}
                              {item.trapNoteVi && (
                                <div className="flex items-start gap-2 text-amber-950 font-semibold">
                                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="font-extrabold text-amber-900">Mẹo phân biệt nhanh:</strong>{' '}
                                    {item.trapNoteVi}
                                  </span>
                                </div>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
