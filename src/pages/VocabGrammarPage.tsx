import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  Lock,
  LogIn,
  MessageSquareText,
  Play,
  RotateCw,
  Search,
  ShieldAlert,
  Shuffle,
  Sparkles,
  Square,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { AppRoute, GrammarFormulaLine, VocabItem } from '../types/curriculum';
import {
  EXAM_GRAMMAR_CHECKLIST,
  type ExamGrammarChecklistItem,
} from '../data/units';
import { G5_EXAM_GRAMMAR_CHECKLIST } from '../data/grade5Units';
import { getStarterUnitForGrade, getUnitsForGrade } from '../data/gradeRegistry';
import { VocabIllustration } from '../components/VocabIllustration';
import { VocabPracticeLab } from '../components/VocabPracticeLab';
import {
  GuestLockedFeatureModal,
  MEMBER_REGISTER_FORM_URL,
} from '../components/GuestLockedFeatureModal';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';

interface VocabGrammarPageProps {
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORY_VI: Record<string, string> = {
  Ability: 'Khả năng',
  Activity: 'Hoạt động',
  Adjective: 'Tính từ',
  Animal: 'Động vật',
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
  Personal: 'Cá nhân & Sức khỏe',
  Place: 'Địa điểm',
  Preposition: 'Giới từ',
  Question: 'Từ để hỏi',
  Routine: 'Sinh hoạt hằng ngày',
  School: 'Trường học',
  Sport: 'Thể thao',
  Subject: 'Môn học',
  Time: 'Thời gian',
  Weather: 'Thời tiết',
};

function getCategoryVi(category: string): string {
  return CATEGORY_VI[category] || category;
}

const CATEGORY_TONES = [
  {
    chipIdle: 'bg-teal-50 border-teal-200 text-teal-900 hover:bg-teal-100/80 hover:border-teal-400',
    chipActive: 'bg-teal-600 border-teal-600 text-white shadow-xs',
    cardBorder: 'border-teal-200/90 hover:border-teal-400',
    labelText: 'text-teal-700',
    exampleBg: 'bg-teal-50/65 border-teal-200/80',
  },
  {
    chipIdle: 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100/80 hover:border-amber-400',
    chipActive: 'bg-amber-500 border-amber-500 text-white shadow-xs',
    cardBorder: 'border-amber-200/90 hover:border-amber-400',
    labelText: 'text-amber-800',
    exampleBg: 'bg-amber-50/70 border-amber-200/80',
  },
  {
    chipIdle: 'bg-violet-50 border-violet-200 text-violet-900 hover:bg-violet-100/80 hover:border-violet-400',
    chipActive: 'bg-violet-600 border-violet-600 text-white shadow-xs',
    cardBorder: 'border-violet-200/90 hover:border-violet-400',
    labelText: 'text-violet-700',
    exampleBg: 'bg-violet-50/65 border-violet-200/80',
  },
  {
    chipIdle: 'bg-rose-50 border-rose-200 text-rose-900 hover:bg-rose-100/80 hover:border-rose-400',
    chipActive: 'bg-rose-600 border-rose-600 text-white shadow-xs',
    cardBorder: 'border-rose-200/90 hover:border-rose-400',
    labelText: 'text-rose-700',
    exampleBg: 'bg-rose-50/65 border-rose-200/80',
  },
] as const;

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
      <span className="text-amber-700 underline decoration-2 decoration-amber-400 underline-offset-4">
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
  const { activeGrade } = useGrade();

  const isHk2Id = (id: string): boolean => {
    const match = /^(?:g5-)?unit-(\d+)$/.exec(id);
    return match ? Number(match[1]) >= 11 : false;
  };

  const defaultUnitId = activeGrade === 5 ? 'g5-unit-1' : 'unit-1';
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId || defaultUnitId);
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
  const [activeSpokenKey, setActiveSpokenKey] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const playAllTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const stopVocabAudio = useCallback(() => {
    if (playAllTimerRef.current !== null) {
      window.clearTimeout(playAllTimerRef.current);
      playAllTimerRef.current = null;
    }
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setIsPlayingAll(false);
    setActiveSpokenKey(null);
    soundService.stopSpeaking();
  }, []);

  const speakHighlighted = useCallback((key: string, text: string) => {
    if (playAllTimerRef.current !== null) {
      window.clearTimeout(playAllTimerRef.current);
      playAllTimerRef.current = null;
    }
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = null;
    }
    setIsPlayingAll(false);
    setActiveSpokenKey(key);
    soundService.speakEnglish(text);
    highlightTimerRef.current = window.setTimeout(() => {
      setActiveSpokenKey((prev) => (prev === key ? null : prev));
      highlightTimerRef.current = null;
    }, 2000);
  }, []);

  const handleTogglePlayAll = useCallback(
    (words: string[]) => {
      if (isPlayingAll) {
        stopVocabAudio();
        return;
      }
      if (words.length === 0) return;
      if (playAllTimerRef.current !== null) {
        window.clearTimeout(playAllTimerRef.current);
        playAllTimerRef.current = null;
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
        highlightTimerRef.current = null;
      }
      setIsPlayingAll(true);
      const speakAt = (idx: number) => {
        if (idx >= words.length) {
          setIsPlayingAll(false);
          setActiveSpokenKey(null);
          playAllTimerRef.current = null;
          return;
        }
        const word = words[idx];
        setActiveSpokenKey(`word-${word}`);
        soundService.speakEnglish(word);
        playAllTimerRef.current = window.setTimeout(() => {
          speakAt(idx + 1);
        }, 1500);
      };
      speakAt(0);
    },
    [isPlayingAll, stopVocabAudio]
  );

  useEffect(() => {
    stopVocabAudio();
  }, [selectedUnitId, tab, activeCategory, searchQuery, stopVocabAudio]);

  useEffect(() => {
    return () => {
      stopVocabAudio();
    };
  }, [stopVocabAudio]);

  const starterUnitForGrade = useMemo(() => getStarterUnitForGrade(activeGrade), [activeGrade]);
  const allCatalogUnits = useMemo(
    () => [starterUnitForGrade, ...getUnitsForGrade(activeGrade)],
    [starterUnitForGrade, activeGrade]
  );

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
      const firstRegular =
        allStudyUnits.find((u) => u.id !== starterUnitForGrade.id) ?? allStudyUnits[0];
      if (firstRegular) {
        setSelectedUnitId(firstRegular.id);
        setSemester(isHk2Id(firstRegular.id) ? 'hk2' : 'hk1');
      }
    }
  }, [allStudyUnits, selectedUnitId, starterUnitForGrade.id]);

  const unit = useMemo(
    () =>
      allStudyUnits.find((u) => u.id === selectedUnitId) ||
      allStudyUnits.find((u) => u.id !== starterUnitForGrade.id) ||
      allStudyUnits[0] ||
      starterUnitForGrade,
    [allStudyUnits, selectedUnitId, starterUnitForGrade]
  );

  const isStarter = unit.id === 'starter' || unit.id === 'g5-starter';
  const isHk2Unit = isHk2Id(unit.id);
  const unitShortLabel = isStarter ? 'Starter' : `Unit ${unit.number}`;
  const unitHeading = isStarter
    ? activeGrade === 5
      ? 'Starter Lớp 5 · Khởi động đầu năm (Global Success 5)'
      : 'Starter · Khởi động đầu năm (SGK trang 7–9)'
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
        ? target.id === 'starter' || target.id === 'g5-starter'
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
    const firstOpen =
      candidates.find((u) => u.id !== starterUnitForGrade.id && isVocabUnitVisible(u.id)) ??
      candidates.find((u) => isVocabUnitVisible(u.id));
    if (firstOpen) {
      setSelectedUnitId(firstOpen.id);
      setSearchQuery('');
    }
  };

  const handleStepSemesterUnit = (delta: -1 | 1) => {
    const openUnits = activeSemesterRailUnits.filter((u) => isVocabUnitVisible(u.id));
    if (openUnits.length <= 1) return;
    const currentIdx = openUnits.findIndex((u) => u.id === unit.id);
    if (currentIdx < 0) return;
    const nextUnit = openUnits[(currentIdx + delta + openUnits.length) % openUnits.length];
    if (nextUnit) {
      handleUnitSelect(nextUnit.id);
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
            unitLabel: u.id === 'starter' || u.id === 'g5-starter' ? 'Starter' : `Unit ${u.number}`,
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
      {/* 1. CLEAN SINGLE-ROW PAGE HEADER (Back + Icon + Title on left, Roomy Quick Search on right) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1.5">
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
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#0284C7] text-white flex items-center justify-center shrink-0 shadow-xs">
              <BookMarked className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
              Sổ Tay Từ Vựng, Ngữ Âm &amp; Ngữ Pháp
            </h1>
          </div>
        </div>

        {/* Global Quick Search — Roomy width with concise non-truncating placeholder */}
        <div className="relative w-full sm:w-80 lg:w-96 shrink-0">
          <Search className="w-4 h-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tra nhanh từ tiếng Anh / tiếng Việt..."
            aria-label="Tra nhanh từ vựng tiếng Anh hoặc tiếng Việt"
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white border-2 border-slate-200 shadow-xs focus:border-[#0284C7] focus:outline-none text-sm font-semibold text-slate-800 placeholder:text-slate-500 transition-colors"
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

      {/* 2. UNIFIED STUDY NAVIGATION DECK (Semester Switcher + Framed Unit Strip + Unit Context + 5 Distinct Color-Coded Feature Zones) */}
      <div className="bg-white rounded-2xl border-2 border-slate-200/90 shadow-xs overflow-hidden">
        {/* Row 1: Semester Switcher + Prev/Next Unit Quick Stepper */}
        {hk1RailUnits.length > 0 && hk2RailUnits.length > 0 && (
          <div className="px-3.5 py-2.5 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5">
            <div
              role="tablist"
              aria-label="Chọn học kỳ"
              className="inline-flex items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs"
            >
              <button
                type="button"
                role="tab"
                aria-selected={semester === 'hk1'}
                onClick={() => handleSemesterSwitch('hk1')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  semester === 'hk1'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-sky-50 hover:text-[#0284C7]'
                }`}
              >
                Học kỳ I · Starter &amp; Unit 1–10
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={semester === 'hk2'}
                onClick={() => handleSemesterSwitch('hk2')}
                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                  semester === 'hk2'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                }`}
              >
                {isGuestMode && !hk2RailUnits.some((u) => isVocabUnitVisible(u.id)) && (
                  <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                )}
                <span>Học kỳ II · Unit 11–20</span>
              </button>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <span className="text-xs font-bold text-slate-500 hidden md:inline">
                {semester === 'hk2'
                  ? `Tiếng Anh ${activeGrade} Global Success · Tập 2`
                  : `Tiếng Anh ${activeGrade} Global Success · Tập 1`}
              </span>
              {!isSearching && (
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStepSemesterUnit(-1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                    title="Chuyển sang Unit trước"
                    aria-label="Chuyển sang Unit trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepSemesterUnit(1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:border-[#0284C7] hover:text-[#0284C7] text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                    title="Chuyển sang Unit tiếp theo"
                    aria-label="Chuyển sang Unit tiếp theo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Row 2: Crisp Framed Unit Strip */}
        <div className="p-2.5 bg-slate-50/40 border-b border-slate-200/80 overflow-x-auto">
          <div
            className={`flex gap-1.5 min-w-max lg:min-w-0 lg:grid ${
              semester === 'hk2' ? 'lg:grid-cols-10' : 'lg:grid-cols-11'
            }`}
          >
            {activeSemesterRailUnits.map((u) => {
              const lockedForGuest = isGuestMode && !isVocabUnitVisible(u.id);
              const active = !isSearching && !lockedForGuest && u.id === unit.id;
              const isSt = u.id === 'starter' || u.id === 'g5-starter';
              const label = isSt ? 'Starter' : `Unit ${u.number}`;
              return (
                <button
                  key={u.id}
                  type="button"
                  title={
                    lockedForGuest
                      ? `${label} — Dành riêng cho Thành viên đã đăng ký`
                      : isSt
                        ? u.title
                        : `Unit ${u.number}: ${u.title}`
                  }
                  onClick={() => handleUnitSelect(u.id)}
                  className={`px-3 lg:px-1.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap tabular-nums text-center inline-flex items-center justify-center gap-1 border ${
                    active
                      ? semester === 'hk2'
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                        : 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                      : lockedForGuest
                        ? 'text-slate-400 bg-slate-100/80 border-slate-200/70 hover:bg-slate-200/70 hover:text-slate-600'
                        : semester === 'hk2'
                          ? 'bg-white border-slate-200/90 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-900'
                          : 'bg-white border-slate-200/90 text-slate-700 hover:border-sky-400 hover:bg-sky-50/50 hover:text-[#0284C7]'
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

        {/* Row 3 & 4 (hidden while searching): Active Unit Title + Prominent Practice Button + 5 Distinct Color-Coded Study Tabs */}
        {!isSearching && (
          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-tight">
                  {unitHeading}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                  {unit.summaryVi}
                </p>
              </div>

              {isFeatureVisible('extended-practice') &&
                isUnitVisible(isStarter ? defaultUnitId : unit.id) && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onNavigate({
                        page: 'extended-practice',
                        unitId: isStarter ? starterUnitForGrade.id : unit.id,
                      });
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-xs shrink-0 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                    <span>
                      {isStarter
                        ? 'Làm bài tập Starter'
                        : `Làm bài tập Unit ${unit.number}${isHk2Unit ? ' (HK2)' : ''}`}
                    </span>
                  </button>
                )}
            </div>

            {/* 5 Distinct Color-Coded Study Zone Tabs (Sky · Violet · Emerald · Amber · Indigo) */}
            <div
              role="tablist"
              aria-label="Khu vực học trong bài"
              className={`grid grid-cols-2 sm:grid-cols-3 gap-2.5 ${
                hasPhonics ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
              }`}
            >
              {/* 1. Từ vựng (SKY) */}
              <button
                role="tab"
                aria-selected={tab === 'vocab'}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab('vocab');
                }}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  tab === 'vocab'
                    ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-sm'
                    : 'bg-sky-50/85 border-sky-200 text-sky-950 hover:border-sky-400 hover:bg-sky-100/70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tab === 'vocab' ? 'bg-white/20 text-white' : 'bg-[#0284C7] text-white shadow-xs'
                  }`}
                >
                  <BookOpen className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm leading-tight whitespace-nowrap">
                    Từ vựng ({unit.vocabulary.length})
                  </div>
                  <div
                    className={`text-[11px] font-bold truncate mt-0.5 ${
                      tab === 'vocab' ? 'text-sky-100' : 'text-sky-700'
                    }`}
                  >
                    Hình minh họa &amp; âm
                  </div>
                </div>
              </button>

              {/* 2. Flashcard (VIOLET) */}
              <button
                role="tab"
                aria-selected={tab === 'flashcard'}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab('flashcard');
                }}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  tab === 'flashcard'
                    ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                    : 'bg-violet-50/85 border-violet-200 text-violet-950 hover:border-violet-400 hover:bg-violet-100/70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tab === 'flashcard'
                      ? 'bg-white/20 text-white'
                      : 'bg-violet-600 text-white shadow-xs'
                  }`}
                >
                  <Layers className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm leading-tight whitespace-nowrap">
                    Flashcard
                  </div>
                  <div
                    className={`text-[11px] font-bold truncate mt-0.5 ${
                      tab === 'flashcard' ? 'text-violet-100' : 'text-violet-700'
                    }`}
                  >
                    Lật thẻ nhớ nhanh
                  </div>
                </div>
              </button>

              {/* 3. Luyện Từ Vựng (EMERALD) */}
              <button
                role="tab"
                aria-selected={tab === 'practice'}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab('practice');
                }}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  tab === 'practice'
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                    : 'bg-emerald-50/85 border-emerald-200 text-emerald-950 hover:border-emerald-400 hover:bg-emerald-100/70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tab === 'practice'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-600 text-white shadow-xs'
                  }`}
                >
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm leading-tight whitespace-nowrap">
                    Luyện Từ Vựng
                  </div>
                  <div
                    className={`text-[11px] font-bold truncate mt-0.5 ${
                      tab === 'practice' ? 'text-emerald-100' : 'text-emerald-700'
                    }`}
                  >
                    Ghép chữ &amp; Điền từ
                  </div>
                </div>
              </button>

              {/* 4. Ngữ âm (AMBER — when unit has phonics) */}
              {hasPhonics && (
                <button
                  role="tab"
                  aria-selected={tab === 'phonics'}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab('phonics');
                  }}
                  className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                    tab === 'phonics'
                      ? 'bg-amber-500 border-amber-500 text-white shadow-sm'
                      : 'bg-amber-50/90 border-amber-200 text-amber-950 hover:border-amber-400 hover:bg-amber-100/75'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      tab === 'phonics'
                        ? 'bg-white/20 text-white'
                        : 'bg-amber-500 text-white shadow-xs'
                    }`}
                  >
                    <AudioWaveform className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-extrabold text-sm leading-tight whitespace-nowrap">
                      Ngữ âm ({unit.phonics?.length || 0})
                    </div>
                    <div
                      className={`text-[11px] font-bold truncate mt-0.5 ${
                        tab === 'phonics' ? 'text-amber-50' : 'text-amber-800'
                      }`}
                    >
                      Âm chuẩn &amp; Câu mẫu
                    </div>
                  </div>
                </button>
              )}

              {/* 5. Ngữ pháp (INDIGO) */}
              <button
                role="tab"
                aria-selected={tab === 'grammar'}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setTab('grammar');
                }}
                className={`p-3 rounded-2xl border-2 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  tab === 'grammar'
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                    : 'bg-indigo-50/85 border-indigo-200 text-indigo-950 hover:border-indigo-400 hover:bg-indigo-100/70'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    tab === 'grammar'
                      ? 'bg-white/20 text-white'
                      : 'bg-indigo-600 text-white shadow-xs'
                  }`}
                >
                  <MessageSquareText className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm leading-tight whitespace-nowrap">
                    Ngữ pháp ({unit.grammar.length})
                  </div>
                  <div
                    className={`text-[11px] font-bold truncate mt-0.5 ${
                      tab === 'grammar' ? 'text-indigo-100' : 'text-indigo-700'
                    }`}
                  >
                    Mẫu câu &amp; Tránh bẫy
                  </div>
                </div>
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
              className="text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
            >
              Quay lại {unitShortLabel}
            </button>
          </div>

          {globalSearchResults.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-slate-200 p-10 text-center space-y-2">
              <div className="text-base font-extrabold text-slate-800">
                Không tìm thấy từ vựng phù hợp trong các bài đang mở
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Thử gõ từ ngắn hơn bằng tiếng Anh (VD: maths, beach, nurse, sunny) hoặc tiếng Việt (VD: biển, y tá, nắng).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {globalSearchResults.map((item) => {
                const wordKey = `search-word-${item.unitId}-${item.vocab.word}`;
                const exampleKey = `search-ex-${item.unitId}-${item.vocab.word}`;
                const isCardActive =
                  activeSpokenKey === wordKey || activeSpokenKey === exampleKey;
                return (
                  <article
                    key={`${item.unitId}-${item.vocab.word}`}
                    className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 transition-all shadow-xs ${
                      isCardActive
                        ? 'border-[#0284C7] ring-2 ring-sky-200 bg-sky-50/35'
                        : 'border-sky-200/90 hover:border-sky-400'
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => speakHighlighted(wordKey, item.vocab.word)}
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
                          className="text-xs font-extrabold text-indigo-700 hover:underline cursor-pointer block text-left"
                        >
                          {item.unitLabel} · {getCategoryVi(item.vocab.category)}
                        </button>
                        <div className="text-lg font-display font-extrabold text-slate-900 leading-snug">
                          {item.vocab.word}
                        </div>
                        {item.vocab.ipa && (
                          <div className="text-xs font-mono font-semibold text-slate-600">
                            {item.vocab.ipa}
                          </div>
                        )}
                        <div className="text-base font-extrabold text-[#0369A1] pt-0.5 leading-snug">
                          {item.vocab.meaningVi}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakHighlighted(wordKey, item.vocab.word)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-all shadow-xs ${
                          activeSpokenKey === wordKey
                            ? 'bg-amber-400 text-slate-950 scale-105'
                            : 'bg-[#0284C7] hover:bg-sky-700 text-white'
                        }`}
                        aria-label={`Nghe phát âm ${item.vocab.word}`}
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-4.5 h-4.5" />
                      </button>
                    </div>

                    <div className="rounded-xl bg-sky-50/75 border border-sky-200/80 px-3 py-2.5 flex items-center justify-between gap-2.5">
                      <span className="text-sm font-semibold text-slate-800 leading-snug">
                        {item.vocab.example}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakHighlighted(exampleKey, item.vocab.example)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                          activeSpokenKey === exampleKey
                            ? 'bg-amber-400 border-amber-500 text-slate-950'
                            : 'bg-white border-sky-300 text-[#0284C7] hover:bg-[#0284C7] hover:text-white'
                        }`}
                        title="Nghe câu ví dụ"
                        aria-label={`Nghe câu ví dụ: ${item.vocab.example}`}
                      >
                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Nghe câu</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* TAB 1: ILLUSTRATED VOCABULARY GRID (Color-Coded Categories + Play All + High-Contrast Audio Controls) */}
          {tab === 'vocab' && (
            <div className="space-y-4">
              {/* Smart Category Filter Bar + Play All Sequential Reader */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {unitCategories.length > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setActiveCategory('all');
                        }}
                        className={`px-3.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                          activeCategory === 'all'
                            ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                            : 'bg-sky-50/70 border-sky-200 text-sky-900 hover:bg-sky-100/80'
                        }`}
                      >
                        Tất cả ({unit.vocabulary.length})
                      </button>
                      {unitCategories.map((cat, cIdx) => {
                        const count = unit.vocabulary.filter((v) => v.category === cat).length;
                        const active = activeCategory === cat;
                        const tone = CATEGORY_TONES[cIdx % CATEGORY_TONES.length];
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              setActiveCategory(cat);
                            }}
                            className={`px-3.5 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                              active ? tone.chipActive : tone.chipIdle
                            }`}
                          >
                            {getCategoryVi(cat)} ({count})
                          </button>
                        );
                      })}
                    </>
                  ) : (
                    <div className="text-sm font-extrabold text-[#0369A1]">
                      Danh sách {filteredVocab.length} từ vựng trọng tâm · Bấm loa để nghe từ hoặc câu ví dụ
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleTogglePlayAll(filteredVocab.map((v) => v.word))}
                  className={`min-h-[38px] px-4 py-1.5 rounded-xl font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors ${
                    isPlayingAll
                      ? 'bg-rose-600 hover:bg-rose-700 text-white'
                      : 'bg-[#0284C7] hover:bg-sky-700 text-white'
                  }`}
                >
                  {isPlayingAll ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Dừng đọc</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 shrink-0" />
                      <span>Nghe tất cả ({filteredVocab.length} từ)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Spacious 3-Column Vocabulary Cards with Distinct Category Accents & Clickable Sentence Audio */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVocab.map((v) => {
                  const catIdx = Math.max(0, unitCategories.indexOf(v.category));
                  const tone = CATEGORY_TONES[catIdx % CATEGORY_TONES.length];
                  const wordKey = `word-${v.word}`;
                  const exampleKey = `ex-${v.word}`;
                  const isWordSpeaking = activeSpokenKey === wordKey;
                  const isExampleSpeaking = activeSpokenKey === exampleKey;
                  const isCardSpeaking = isWordSpeaking || isExampleSpeaking;

                  return (
                    <article
                      key={v.word}
                      className={`bg-white rounded-2xl border-2 p-4 flex flex-col justify-between gap-3.5 shadow-xs transition-all ${
                        isCardSpeaking
                          ? 'border-[#0284C7] ring-2 ring-sky-200 bg-sky-50/35'
                          : tone.cardBorder
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <button
                          type="button"
                          onClick={() => speakHighlighted(wordKey, v.word)}
                          className="shrink-0 cursor-pointer rounded-2xl hover:scale-[1.03] transition-transform"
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
                          <div className={`text-xs font-extrabold ${tone.labelText}`}>
                            {getCategoryVi(v.category)}
                          </div>
                          <div className="text-lg font-display font-extrabold text-slate-900 leading-snug">
                            {v.word}
                          </div>
                          {v.ipa && (
                            <div className="text-sm font-mono font-semibold text-slate-600">
                              {v.ipa}
                            </div>
                          )}
                          <div className="text-base font-extrabold text-[#0369A1] pt-0.5 leading-snug">
                            {v.meaningVi}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHighlighted(wordKey, v.word)}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-all shadow-xs ${
                            isWordSpeaking
                              ? 'bg-amber-400 text-slate-950 scale-105'
                              : 'bg-[#0284C7] hover:bg-sky-700 text-white'
                          }`}
                          aria-label={`Nghe phát âm ${v.word}`}
                          title="Nghe phát âm từ"
                        >
                          <Volume2 className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <div
                        className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2.5 transition-colors ${tone.exampleBg}`}
                      >
                        <span className="text-sm font-semibold text-slate-800 leading-snug">
                          {v.example}
                        </span>
                        <button
                          type="button"
                          onClick={() => speakHighlighted(exampleKey, v.example)}
                          className={`px-2.5 py-1.5 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                            isExampleSpeaking
                              ? 'bg-amber-400 border-amber-500 text-slate-950'
                              : 'bg-white border-sky-300 text-[#0284C7] hover:bg-[#0284C7] hover:text-white'
                          }`}
                          title="Nghe câu ví dụ"
                          aria-label={`Nghe câu ví dụ: ${v.example}`}
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Nghe câu</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Clean Next-Step Strip with Synchronized Zone Colors (Violet Flashcard · Emerald Practice) */}
              <div className="bg-white rounded-2xl border-2 border-slate-200/90 p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                <div className="space-y-0.5">
                  <div className="font-display font-extrabold text-slate-900 text-base">
                    Bước tiếp theo sau khi xem {unit.vocabulary.length} từ {unitShortLabel}
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    Lật Flashcard để nhớ nhanh mặt chữ, rồi vào Luyện Từ Vựng (Ghép chữ, Điền chữ, Ghép nối).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setTab('flashcard');
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
                  >
                    <Layers className="w-4 h-4 shrink-0" />
                    <span>Ôn Flashcard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setTab('practice');
                    }}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Luyện Từ Vựng</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INTERACTIVE ILLUSTRATED FLASHCARD (VIOLET THEME) */}
          {tab === 'flashcard' && currentCard && (
            <div className="max-w-xl mx-auto space-y-4 py-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600">
                <span className="tabular-nums text-violet-900 font-extrabold">
                  Thẻ {cardPos + 1} / {unit.vocabulary.length}
                  <span className="hidden sm:inline text-slate-600 font-semibold">
                    {' '}· Space lật thẻ · ← → chuyển thẻ
                  </span>
                </span>
                <button
                  type="button"
                  onClick={handleShuffleCards}
                  className="inline-flex items-center gap-1.5 text-violet-700 hover:underline cursor-pointer whitespace-nowrap font-extrabold"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Trộn ngẫu nhiên
                </button>
              </div>

              {/* Progress bar (Violet) */}
              <div className="h-2 w-full bg-violet-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-600 transition-all duration-200 rounded-full"
                  style={{ width: `${((cardPos + 1) / Math.max(1, unit.vocabulary.length)) * 100}%` }}
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setFlipped((f) => !f);
                }}
                className={`w-full min-h-[296px] rounded-3xl border-2 p-7 flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-all shadow-sm ${
                  flipped
                    ? 'bg-emerald-50/75 border-emerald-300 hover:border-emerald-500'
                    : 'bg-white border-violet-200 hover:border-violet-500'
                }`}
              >
                <VocabIllustration
                  word={currentCard.word}
                  category={currentCard.category}
                  className="w-24 h-24"
                />
                {!flipped ? (
                  <>
                    <span className="text-xs font-extrabold text-violet-700">
                      {getCategoryVi(currentCard.category)}
                    </span>
                    <div className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
                      {currentCard.word}
                    </div>
                    {currentCard.ipa && (
                      <div className="text-sm sm:text-base font-mono font-semibold text-violet-700">
                        {currentCard.ipa}
                      </div>
                    )}
                    <span className="text-xs font-bold text-violet-700 flex items-center gap-1.5 mt-2">
                      <RotateCw className="w-3.5 h-3.5" />
                      Chạm thẻ để xem nghĩa &amp; câu ví dụ
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-extrabold text-emerald-700">
                      Nghĩa tiếng Việt &amp; Câu ví dụ
                    </span>
                    <div className="text-2xl sm:text-3xl font-display font-extrabold text-emerald-900">
                      {currentCard.meaningVi}
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-700 max-w-md leading-relaxed">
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

          {/* TAB 3: DEDICATED VOCABULARY PRACTICE LAB (EMERALD THEME) */}
          {tab === 'practice' && <VocabPracticeLab unit={unit} />}

          {/* TAB 4: PHONICS (SGK LESSON 3 — AMBER THEME) */}
          {tab === 'phonics' && hasPhonics && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(unit.phonics || []).map((p, idx) => {
                  const phWordKey = `ph-word-${idx}`;
                  const phSentKey = `ph-sent-${idx}`;
                  return (
                    <article
                      key={idx}
                      className="bg-white rounded-2xl border-2 border-amber-200/95 p-5 shadow-xs flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="min-w-[56px] px-3 h-14 rounded-2xl bg-amber-500 text-white font-display font-extrabold text-xl flex items-center justify-center shrink-0 shadow-xs">
                            {p.letters}
                          </div>
                          <div>
                            <div className="text-xs font-extrabold text-amber-800">
                              SGK Lesson 3 · Trang {p.sgkPage}
                            </div>
                            <div className="text-2xl font-display font-extrabold text-slate-900 leading-tight">
                              {renderHighlightedPhonicsWord(p.exampleWord, p.letters)}
                            </div>
                            <div className="text-xs sm:text-sm font-mono font-bold text-amber-800 mt-0.5">
                              Âm {p.ipa} · {p.wordIpa}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHighlighted(phWordKey, p.exampleWord)}
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition-all shadow-xs ${
                            activeSpokenKey === phWordKey
                              ? 'bg-slate-900 text-amber-300 scale-105'
                              : 'bg-amber-500 hover:bg-amber-600 text-white'
                          }`}
                          aria-label={`Nghe phát âm ${p.exampleWord}`}
                          title="Nghe từ mẫu"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="rounded-xl bg-amber-50/75 border border-amber-200/90 px-3.5 py-3 flex items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-extrabold text-amber-800">Câu mẫu SGK</div>
                          <div className="text-base font-bold text-slate-900">{p.sentence}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => speakHighlighted(phSentKey, p.sentence)}
                          className={`px-3 py-2 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${
                            activeSpokenKey === phSentKey
                              ? 'bg-slate-900 border-slate-900 text-amber-300'
                              : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-500 hover:text-white'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" />
                          Nghe câu
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed pt-2 border-t border-amber-100">
                        <strong className="text-amber-900">Mẹo đọc chuẩn:</strong> {p.noteVi}
                      </p>
                    </article>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTab('grammar');
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
                >
                  <span>Chuyển sang Ngữ pháp {unitShortLabel}</span>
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
                      className="bg-white rounded-2xl border-2 border-indigo-200/90 shadow-xs overflow-hidden"
                    >
                      {/* Card Header (Indigo synchronized) */}
                      <div className="px-5 sm:px-6 py-4 bg-indigo-50/55 border-b border-indigo-200/75 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-9 h-9 rounded-xl ${numTone.bg} ${numTone.text} font-display font-extrabold text-base flex items-center justify-center shrink-0 tabular-nums`}
                          >
                            {idx + 1}
                          </span>
                          <h3 className="text-lg sm:text-2xl font-display font-extrabold text-indigo-950 leading-snug">
                            {g.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => soundService.speakEnglish(allSpeakText)}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold inline-flex items-center gap-2 shrink-0 cursor-pointer transition-colors whitespace-nowrap shadow-xs"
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
                        {activeGrade === 5
                          ? `Bảng Chốt ${G5_EXAM_GRAMMAR_CHECKLIST.length} Quy Tắc Vàng Tránh Bẫy Ngữ Pháp Lớp 5 (Dùng chung cả 20 Unit)`
                          : 'Bảng Chốt 7 Quy Tắc Vàng Tránh Bẫy Ngữ Pháp Lớp 4 (Dùng chung cả 20 Unit)'}
                      </div>
                      <p className="text-sm font-semibold text-slate-600 truncate">
                        {activeGrade === 5
                          ? 'Địa chỉ & quốc tịch, like + V-ing, would like to, sở hữu cách, Quá khứ đơn, Will / Be going to, should, trạng từ, How often / How far…'
                          : 'To be (hiện tại & quá khứ), do/does, can/can’t, How many/much, giới từ at/on/in, Wh-questions…'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-extrabold text-amber-800 shrink-0 whitespace-nowrap">
                    {showExamChecklist
                      ? 'Thu gọn'
                      : `Xem ${activeGrade === 5 ? G5_EXAM_GRAMMAR_CHECKLIST.length : EXAM_GRAMMAR_CHECKLIST.length} quy tắc`}
                    {showExamChecklist ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </button>

                {showExamChecklist && (
                  <div className="p-4 sm:p-5 bg-slate-50/60 border-t border-amber-200/80 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {(activeGrade === 5 ? G5_EXAM_GRAMMAR_CHECKLIST : EXAM_GRAMMAR_CHECKLIST).map((item, idx, arr) => {
                      const tone = CHECKLIST_ACCENT_STYLES[item.accent];
                      const isFullWidth = idx === arr.length - 1 && arr.length % 2 === 1;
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
