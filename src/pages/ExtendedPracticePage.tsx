import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Filter,
  Headphones,
  Layers,
  Lock,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { AppRoute, DifficultyLevel } from '../types/curriculum';
import {
  EXTENDED_BANK_STATUS,
  getSimilarExtendedQuestions,
  selectExtendedSessionQuestions,
} from '../data/extendedQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import { UNITS_DATA } from '../data/units';
import { GRADE_5_UNITS } from '../data/grade5Units';
import { GRADE_5_PASSAGES } from '../data/grade5Passages';
import {
  G5_WORKBOOK_UNIT_MAP,
  G5_WORKBOOK_UNITS,
  getUnitDisplayLabel,
  getUnitShortLabel,
  WORKBOOK_PART_LABELS,
  WORKBOOK_UNIT_MAP,
  WORKBOOK_UNITS,
  type WorkbookPartKey,
  type WorkbookSemester,
} from '../data/workbookBank';
import { getLiveExtendedQuestionsForGrade } from '../data/gradeRegistry';
import { ALL_G4_UNIT_IDS, ALL_G5_UNIT_IDS } from '../types/admin';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';

interface ExtendedPracticePageProps {
  initialUnitId?: string;
  initialDifficulty?: DifficultyLevel;
  onNavigate: (route: AppRoute) => void;
}

type PracticeTabId = 'quick' | 'units' | 'custom';

type UnifiedSkillId =
  | 'all'
  | 'listening'
  | 'phonics'
  | 'vocab-spelling'
  | 'grammar'
  | 'reading'
  | 'order-matching'
  | 'clock'
  | 'error-translation';

type MasteryFilterId =
  | 'all'
  | 'unseen'
  | 'mistake'
  | 'not-mastered'
  | 'learning'
  | 'mastered';

type SessionSizeOption = 10 | 20 | 30 | 'all';

// Mutually exclusive, 100%-coverage unified skill & question-type categories (eliminates cross-filter 0-result traps)
const UNIFIED_SKILL_OPTIONS: Array<{ id: UnifiedSkillId; label: string; skills: string[] }> = [
  { id: 'all', label: 'Tất cả kỹ năng', skills: [] },
  { id: 'listening', label: 'Luyện Nghe', skills: ['listening'] },
  { id: 'phonics', label: 'Ngữ âm (Phonetics)', skills: ['phonics'] },
  { id: 'vocab-spelling', label: 'Từ vựng & Ghép chữ', skills: ['vocabulary', 'spelling'] },
  { id: 'grammar', label: 'Ngữ pháp & Dạng từ', skills: ['grammar', 'word-form', 'word-bank'] },
  { id: 'reading', label: 'Đọc hiểu', skills: ['reading'] },
  { id: 'order-matching', label: 'Viết, Sắp xếp & Nối cặp', skills: ['sentence-order', 'matching'] },
  { id: 'clock', label: 'Đọc & Kéo đồng hồ', skills: ['clock', 'time-clock'] },
  { id: 'error-translation', label: 'Sửa lỗi & Dịch câu', skills: ['error-correction', 'translation'] },
];

const WORKBOOK_PART_ORDER: WorkbookPartKey[] = [
  'phonetics',
  'vocabulary',
  'grammar',
  'reading',
  'writing',
  'review',
];

const DIFFICULTY_OPTIONS: Array<{ id: 'all' | DifficultyLevel; label: string; sub: string }> = [
  { id: 'all', label: 'Tất cả', sub: 'Mức 1 – 3' },
  { id: 1, label: 'Mức 1 · Cơ bản', sub: 'Nhận biết' },
  { id: 2, label: 'Mức 2 · Vận dụng', sub: 'Câu & đọc hiểu' },
  { id: 3, label: 'Mức 3 · Nâng cao', sub: 'Sửa lỗi & viết' },
];

const MASTERY_OPTIONS: Array<{ id: MasteryFilterId; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'unseen', label: 'Chưa làm' },
  { id: 'mistake', label: 'Đang sai' },
  { id: 'not-mastered', label: '0 đúng' },
  { id: 'learning', label: '1 đúng' },
  { id: 'mastered', label: '≥2 đúng' },
];

const SESSION_SIZE_OPTIONS: Array<{ value: SessionSizeOption; label: string }> = [
  { value: 10, label: '10 câu' },
  { value: 20, label: '20 câu' },
  { value: 30, label: '30 câu' },
  { value: 'all', label: 'Tất cả' },
];

export const ExtendedPracticePage: React.FC<ExtendedPracticePageProps> = ({
  initialUnitId,
  initialDifficulty,
  onNavigate,
}) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible, isVocabUnitVisible, isGuestMode } =
    useAdmin();
  const { activeGrade } = useGrade();

  const gradeUnitIds = activeGrade === 5 ? ALL_G5_UNIT_IDS : ALL_G4_UNIT_IDS;

  const visibleAllUnitIds = useMemo(
    () => gradeUnitIds.filter((id) => isUnitVisible(id)),
    [gradeUnitIds, isUnitVisible]
  );

  const liveExtendedQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade).filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  // Default to Tab 1 (Luyện nhanh); if deep-linked with difficulty/unit, open the matching tab cleanly
  const [activeTab, setActiveTab] = useState<PracticeTabId>(() => {
    if (initialDifficulty) return 'custom';
    if (initialUnitId) return 'units';
    return 'quick';
  });

  const [sessionSize, setSessionSize] = useState<SessionSizeOption>(10);
  const [quickMasteryTier, setQuickMasteryTier] = useState<'not-mastered' | 'learning' | 'mastered'>(
    'not-mastered'
  );

  // Tab 2 (Units & Reviews across HK1 & HK2) selected unit + part filter state
  const [semesterTab, setSemesterTab] = useState<WorkbookSemester>(() => {
    if (
      initialUnitId &&
      (WORKBOOK_UNIT_MAP[initialUnitId]?.semester === 'hk2' ||
        G5_WORKBOOK_UNIT_MAP[initialUnitId]?.semester === 'hk2')
    ) {
      return 'hk2';
    }
    return 'hk1';
  });
  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || (activeGrade === 5 ? 'g5-unit-1' : 'unit-1')
  );
  const [selectedWorkbookPart, setSelectedWorkbookPart] = useState<'all' | WorkbookPartKey>('all');
  const unitDetailRef = useRef<HTMLDivElement | null>(null);

  // Tab 3 (Custom builder) filter state
  const [unitFilter, setUnitFilter] = useState<string>(initialUnitId || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>(
    initialDifficulty || 'all'
  );
  const [skillFilter, setSkillFilter] = useState<UnifiedSkillId>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilterId>('all');
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(() => Boolean(initialDifficulty));

  useEffect(() => {
    const isCurrentValid = gradeUnitIds.includes(selectedUnitId);
    if (!isCurrentValid) {
      setSelectedUnitId(activeGrade === 5 ? 'g5-unit-1' : 'unit-1');
      setSelectedWorkbookPart('all');
      setSemesterTab('hk1');
    }
    if (unitFilter !== 'all' && !gradeUnitIds.includes(unitFilter)) {
      setUnitFilter('all');
    }
  }, [activeGrade, gradeUnitIds, selectedUnitId, unitFilter]);

  // Per-question attempt & mastery statistics (EXTENDED_PRACTICE only)
  const masteryStats = useMemo(() => {
    const seen = new Set<string>();
    const correctCount: Record<string, number> = {};
    const unresolvedMistakes = new Set<string>();

    progress.attemptsHistory.forEach((a) => {
      if (a.sourceType === 'EXTENDED_PRACTICE') {
        seen.add(a.questionId);
        if (a.isCorrect) {
          correctCount[a.questionId] = (correctCount[a.questionId] || 0) + 1;
        }
      }
    });

    const extendedIdSet = new Set(liveExtendedQuestions.map((q) => q.id));
    Object.values(progress.mistakes).forEach((m) => {
      if (!m.resolved && extendedIdSet.has(m.questionId)) {
        unresolvedMistakes.add(m.questionId);
      }
    });

    const unseenQuestions = liveExtendedQuestions.filter((q) => !seen.has(q.id));
    const mistakeQuestions = liveExtendedQuestions.filter((q) =>
      unresolvedMistakes.has(q.id)
    );
    const notMasteredQuestions = liveExtendedQuestions.filter(
      (q) => (correctCount[q.id] || 0) === 0 || unresolvedMistakes.has(q.id)
    );
    const learningQuestions = liveExtendedQuestions.filter(
      (q) => (correctCount[q.id] || 0) === 1 && !unresolvedMistakes.has(q.id)
    );
    const masteredStrongQuestions = liveExtendedQuestions.filter(
      (q) => (correctCount[q.id] || 0) >= 2 && !unresolvedMistakes.has(q.id)
    );
    const answeredCorrectOnceOrMore = liveExtendedQuestions.filter(
      (q) => (correctCount[q.id] || 0) >= 1
    );
    const listeningQuestions = liveExtendedQuestions.filter(
      (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
    );

    return {
      seen,
      correctCount,
      unresolvedMistakes,
      unseenQuestions,
      mistakeQuestions,
      notMasteredQuestions,
      learningQuestions,
      masteredStrongQuestions,
      answeredCorrectOnceOrMore,
      listeningQuestions,
    };
  }, [progress.attemptsHistory, progress.mistakes, liveExtendedQuestions]);

  const overallPercent = Math.round(
    (masteryStats.answeredCorrectOnceOrMore.length /
      Math.max(1, liveExtendedQuestions.length)) *
      100
  );

  // Filtered pool for Tab 3 (Custom builder)
  const filteredQuestions = useMemo(() => {
    const skillDef = UNIFIED_SKILL_OPTIONS.find((s) => s.id === skillFilter);

    return liveExtendedQuestions.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (skillDef && skillDef.skills.length > 0) {
        const normSkill = (q.skillId || '').replace(/^g5-/i, '');
        if (skillDef.id === 'phonics') {
          if (
            normSkill !== 'phonics' &&
            normSkill !== 'phonetics' &&
            q.workbookPart !== 'phonetics'
          ) {
            return false;
          }
        } else if (skillDef.id === 'listening') {
          if (
            normSkill !== 'listening' &&
            q.questionType !== 'ListeningChoice' &&
            q.questionType !== 'ListeningDictation'
          ) {
            return false;
          }
        } else if (skillDef.id === 'vocab-spelling') {
          const isVocabSpell =
            skillDef.skills.includes(normSkill) ||
            normSkill === 'image-completion' ||
            normSkill === 'picture-tf' ||
            normSkill === 'vocab-grammar' ||
            q.workbookPart === 'vocabulary' ||
            q.questionType === 'LetterReorder' ||
            q.questionType === 'FillMissingLetters' ||
            q.questionType === 'ImageCompletion';
          if (q.workbookPart === 'phonetics' || !isVocabSpell) return false;
        } else if (skillDef.id === 'grammar') {
          const isGrammar =
            skillDef.skills.includes(normSkill) ||
            normSkill === 'past-simple' ||
            normSkill === 'future-will' ||
            normSkill === 'future-going-to' ||
            normSkill === 'vocab-grammar' ||
            q.workbookPart === 'grammar' ||
            q.questionType === 'FillBlank' ||
            q.questionType === 'WordForm' ||
            q.questionType === 'WordBankCompletion';
          if (!isGrammar) return false;
        } else if (skillDef.id === 'reading') {
          const isReading =
            normSkill === 'reading' ||
            q.workbookPart === 'reading' ||
            q.questionType === 'ReadingComprehension' ||
            q.questionType === 'ReadingTrueFalse' ||
            Boolean(q.passageId);
          if (!isReading) return false;
        } else if (skillDef.id === 'order-matching') {
          const isOrderMatch =
            skillDef.skills.includes(normSkill) ||
            normSkill === 'word-order' ||
            normSkill === 'column-sort' ||
            q.questionType === 'WordReorder' ||
            q.questionType === 'Matching' ||
            q.questionType === 'ColumnSort';
          if (!isOrderMatch) return false;
        } else if (skillDef.id === 'error-translation') {
          const isErrTrans =
            skillDef.skills.includes(normSkill) ||
            q.questionType === 'ErrorCorrection' ||
            q.questionType === 'Translation';
          if (!isErrTrans) return false;
        } else if (!skillDef.skills.includes(normSkill)) {
          return false;
        }
      }

      const cCount = masteryStats.correctCount[q.id] || 0;
      const isMistake = masteryStats.unresolvedMistakes.has(q.id);

      if (masteryFilter === 'unseen' && masteryStats.seen.has(q.id)) return false;
      if (masteryFilter === 'mistake' && !isMistake) return false;
      if (masteryFilter === 'not-mastered' && cCount > 0 && !isMistake) return false;
      if (masteryFilter === 'learning' && (cCount !== 1 || isMistake)) return false;
      if (masteryFilter === 'mastered' && (cCount < 2 || isMistake)) return false;

      return true;
    });
  }, [unitFilter, difficultyFilter, skillFilter, masteryFilter, masteryStats, liveExtendedQuestions]);

  const plannedCount =
    sessionSize === 'all'
      ? filteredQuestions.length
      : Math.min(sessionSize, filteredQuestions.length);

  const hasActiveCustomFilter =
    unitFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    skillFilter !== 'all' ||
    masteryFilter !== 'all';

  // Adaptive non-forcing recommendation based on unresolved mistakes (strictly scoped to active grade & visible units)
  const adaptiveRecommendation = useMemo(() => {
    const gradeUnitSet = new Set(gradeUnitIds);
    const unresolvedMistakeQuestions = Object.values(progress.mistakes)
      .filter((m) => !m.resolved)
      .map((m) => getAnyQuestionById(m.questionId))
      .filter((q): q is NonNullable<typeof q> =>
        Boolean(q && gradeUnitSet.has(q.unitId) && isUnitVisible(q.unitId))
      );

    if (unresolvedMistakeQuestions.length === 0) return null;

    const alreadyStrongSet = new Set(masteryStats.masteredStrongQuestions.map((q) => q.id));
    const mistakeIdSet = new Set(unresolvedMistakeQuestions.map((q) => q.id));

    let similar: typeof liveExtendedQuestions;
    if (activeGrade === 5) {
      const targetUnits = new Set(unresolvedMistakeQuestions.map((q) => q.unitId));
      const targetTypes = new Set(unresolvedMistakeQuestions.map((q) => q.questionType));
      similar = liveExtendedQuestions
        .filter((q) => !alreadyStrongSet.has(q.id) && !mistakeIdSet.has(q.id))
        .filter((q) => targetUnits.has(q.unitId) || targetTypes.has(q.questionType))
        .slice(0, 5);
    } else {
      similar = getSimilarExtendedQuestions(
        unresolvedMistakeQuestions,
        Array.from(alreadyStrongSet),
        10
      )
        .filter((q) => isUnitVisible(q.unitId))
        .slice(0, 5);
    }
    if (similar.length === 0) return null;

    const unitNames = Array.from(
      new Set(unresolvedMistakeQuestions.map((q) => getUnitShortLabel(q.unitId)))
    ).slice(0, 3);

    return {
      questions: similar,
      unitSummary: unitNames.join(', '),
    };
  }, [
    progress.mistakes,
    masteryStats.masteredStrongQuestions,
    isUnitVisible,
    activeGrade,
    gradeUnitIds,
    liveExtendedQuestions,
  ]);

  // All Unit & Review entries across HK1 & HK2 for Tab 2
  const allUnitCards = useMemo(() => {
    const activeWorkbookUnits = activeGrade === 5 ? G5_WORKBOOK_UNITS : WORKBOOK_UNITS;
    const activeSgkUnits = activeGrade === 5 ? GRADE_5_UNITS : UNITS_DATA;

    const hk1Workbook = activeWorkbookUnits
      .filter((w) => w.semester === 'hk1')
      .map((w) => {
        const sgk = activeSgkUnits.find((u) => u.id === w.id);
        return {
          id: w.id,
          shortLabel: w.code,
          label: w.code,
          title: w.titleEn,
          subtitle: `${w.titleVi} · ${w.pageRange}`,
          accent: w.accentColor,
          semester: 'hk1' as WorkbookSemester,
          isReview: Boolean(w.isReview),
          hasVocabUnit: w.id === 'starter' || w.id === 'g5-starter' || Boolean(sgk),
        };
      });

    const hk1SgkReview = {
      id: 'review',
      shortLabel: 'Review SGK',
      label: 'Review 1 & 2 (SGK)',
      title: 'Tổng ôn SGK Tập 1',
      subtitle: 'SGK tr. 40–43 & 74–77',
      accent: '#7C3AED',
      semester: 'hk1' as WorkbookSemester,
      isReview: true,
      hasVocabUnit: false,
    };

    const hk2Workbook = activeWorkbookUnits
      .filter((w) => w.semester === 'hk2')
      .map((w) => ({
        id: w.id,
        shortLabel: w.code,
        label: w.code,
        title: w.titleEn,
        subtitle: `${w.titleVi} · ${w.pageRange}`,
        accent: w.accentColor,
        semester: 'hk2' as WorkbookSemester,
        isReview: Boolean(w.isReview),
        hasVocabUnit: !w.isReview,
      }));

    const items =
      activeGrade === 5
        ? [...hk1Workbook, ...hk2Workbook]
        : [...hk1Workbook, hk1SgkReview, ...hk2Workbook];

    return items
      .filter((item) => isUnitVisible(item.id))
      .map((item) => {
        const qs = liveExtendedQuestions.filter((q) => q.unitId === item.id);
        const correctOnceCount = qs.filter((q) => (masteryStats.correctCount[q.id] || 0) >= 1).length;
        const mistakeCount = qs.filter((q) => masteryStats.unresolvedMistakes.has(q.id)).length;
        const listeningCount = qs.filter(
          (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
        ).length;
        const hasSession = Boolean(progress.activeSessions[`ext-unit-${item.id}`]);
        const pct = qs.length > 0 ? Math.round((correctOnceCount / qs.length) * 100) : 0;

        const partCounts: Partial<Record<WorkbookPartKey, number>> = {};
        for (const q of qs) {
          if (q.workbookPart) {
            partCounts[q.workbookPart] = (partCounts[q.workbookPart] || 0) + 1;
          }
        }

        return {
          ...item,
          questions: qs,
          correctOnceCount,
          mistakeCount,
          listeningCount,
          hasSession,
          pct,
          partCounts,
        };
      })
      .filter((item) => item.questions.length > 0);
  }, [
    activeGrade,
    masteryStats.correctCount,
    masteryStats.unresolvedMistakes,
    progress.activeSessions,
    liveExtendedQuestions,
    isUnitVisible,
  ]);

  const hk1Cards = useMemo(() => allUnitCards.filter((c) => c.semester === 'hk1'), [allUnitCards]);
  const hk2Cards = useMemo(() => allUnitCards.filter((c) => c.semester === 'hk2'), [allUnitCards]);

  const activeSemester: WorkbookSemester =
    semesterTab === 'hk2' && hk2Cards.length > 0
      ? 'hk2'
      : hk1Cards.length > 0
        ? 'hk1'
        : 'hk2';

  const unitCards = activeSemester === 'hk2' ? hk2Cards : hk1Cards;

  const selectedUnitIndex = Math.max(
    0,
    unitCards.findIndex((u) => u.id === selectedUnitId)
  );
  const selectedUnit = unitCards[selectedUnitIndex] || unitCards[0];

  const availablePartsForSelected = useMemo(() => {
    if (!selectedUnit) return [];
    return WORKBOOK_PART_ORDER.filter((part) => (selectedUnit.partCounts[part] || 0) > 0);
  }, [selectedUnit]);

  const effectiveSelectedPart: 'all' | WorkbookPartKey =
    selectedWorkbookPart !== 'all' && availablePartsForSelected.includes(selectedWorkbookPart)
      ? selectedWorkbookPart
      : 'all';

  const selectedUnitActiveQuestions = useMemo(() => {
    if (!selectedUnit) return [];
    if (effectiveSelectedPart === 'all') return selectedUnit.questions;
    return selectedUnit.questions.filter((q) => q.workbookPart === effectiveSelectedPart);
  }, [selectedUnit, effectiveSelectedPart]);

  const handleSelectUnit = (id: string, scrollOnMobile = false) => {
    soundService.playClick();
    setSelectedUnitId(id);
    setSelectedWorkbookPart('all');
    if (scrollOnMobile && window.innerWidth < 1024) {
      setTimeout(() => {
        unitDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  };

  const launchPool = (
    pool: typeof liveExtendedQuestions,
    options: {
      sessionKey: string;
      title: string;
      subtitle: string;
      limit: SessionSizeOption;
      shuffle: boolean;
      forceRestart?: boolean;
    }
  ) => {
    const picked = selectExtendedSessionQuestions(pool, options.limit, options.shuffle);
    if (picked.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: options.sessionKey,
      title: options.title,
      subtitle: `${options.subtitle} · ${picked.length} câu`,
      sourceMode: 'EXTENDED',
      questionIds: picked.map((q) => q.id),
      forceRestart: options.forceRestart ?? true,
      shuffleQuestions: false,
      returnTo: 'extended-practice',
    });
  };

  const startFilteredSession = () => {
    if (filteredQuestions.length === 0) return;
    launchPool(filteredQuestions, {
      sessionKey: `ext-filter-${unitFilter}-${difficultyFilter}-${skillFilter}-${masteryFilter}-${sessionSize}-${Date.now()}`,
      title:
        unitFilter === 'all'
          ? `Luyện mở rộng Tiếng Anh ${activeGrade} Global Success`
          : `Luyện mở rộng: ${getUnitDisplayLabel(unitFilter)}`,
      subtitle: `Ngân hàng SGK & Bài tập Global Success ${activeGrade}`,
      limit: sessionSize,
      shuffle: shuffleEnabled,
      forceRestart: true,
    });
  };

  const quickMasteryPool =
    quickMasteryTier === 'not-mastered'
      ? masteryStats.notMasteredQuestions
      : quickMasteryTier === 'learning'
        ? masteryStats.learningQuestions
        : masteryStats.masteredStrongQuestions;

  const quickSizeLabel = sessionSize === 'all' ? 20 : sessionSize;

  const selectedUnitUnseenOrWeak = selectedUnitActiveQuestions.filter(
    (q) => (masteryStats.correctCount[q.id] || 0) === 0
  );
  const selectedUnitQuick10 =
    selectedUnitUnseenOrWeak.length >= 10
      ? selectedUnitUnseenOrWeak
      : selectedUnitActiveQuestions;

  const activeUnitLabel =
    unitFilter === 'all' ? 'Tất cả Unit & Review' : getUnitShortLabel(unitFilter);
  const activeSkillLabel =
    UNIFIED_SKILL_OPTIONS.find((s) => s.id === skillFilter)?.label || 'Tất cả kỹ năng';
  const activeDiffLabel =
    DIFFICULTY_OPTIONS.find((d) => d.id === difficultyFilter)?.label || 'Tất cả';
  const activeMasteryLabel =
    MASTERY_OPTIONS.find((m) => m.id === masteryFilter)?.label || 'Tất cả';

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-scene-enter">
      {/* TOP CARD: Compact Header + Personal Extended Bank Progress */}
      <section className="rounded-3xl bg-white border border-sky-200/90 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
              Ngân Hàng Bài Tập Mở Rộng – {liveExtendedQuestions.length} Câu
            </h1>
            <p className="text-sm font-semibold text-slate-600">
              Trọn bộ SGK &amp; Bài tập Global Success Lớp {activeGrade} (HK1 &amp; HK2: Starter, Unit 1–20, Review 1–4 ·{' '}
              {activeGrade === 5 ? GRADE_5_PASSAGES.length : EXTENDED_BANK_STATUS.totalPassages} bài đọc có hình minh họa màu).
            </p>
          </div>

          {/* Compact Right Metrics */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 lg:pl-6 lg:border-l border-slate-100 shrink-0">
            <div>
              <div className="text-xs font-bold text-slate-500">Đã làm đúng</div>
              <div className="text-lg font-display font-extrabold text-slate-900 tabular-nums">
                {masteryStats.answeredCorrectOnceOrMore.length}/{liveExtendedQuestions.length}{' '}
                <span className="text-xs font-bold text-[#0284C7]">({overallPercent}%)</span>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div>
              <div className="text-xs font-bold text-slate-500">Thành thạo vững</div>
              <div className="text-lg font-display font-extrabold text-emerald-600 tabular-nums">
                {masteryStats.masteredStrongQuestions.length}{' '}
                <span className="text-xs font-bold text-slate-500">câu</span>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div>
              <div className="text-xs font-bold text-slate-500">Câu sai cần sửa</div>
              {masteryStats.mistakeQuestions.length > 0 ? (
                <button
                  type="button"
                  onClick={() =>
                    launchPool(masteryStats.mistakeQuestions, {
                      sessionKey: `ext-mistakes-${Date.now()}`,
                      title: 'Luyện câu sai (Mở rộng SGK)',
                      subtitle: 'Ôn tập các câu cần sửa lỗi',
                      limit: sessionSize,
                      shuffle: true,
                    })
                  }
                  className="text-base sm:text-lg font-display font-extrabold text-rose-600 hover:text-rose-700 underline decoration-rose-300 underline-offset-2 tabular-nums cursor-pointer whitespace-nowrap"
                >
                  {masteryStats.mistakeQuestions.length} câu · Ôn ngay →
                </button>
              ) : (
                <div className="text-lg font-display font-extrabold text-emerald-600 tabular-nums">
                  0 câu
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width Progress Bar */}
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0D9488] via-[#0284C7] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${Math.max(overallPercent > 0 ? 3 : 0, overallPercent)}%` }}
          />
        </div>

        {/* Slim Adaptive Suggestion Strip (only shown when unresolved mistakes exist) */}
        {adaptiveRecommendation && (
          <div className="rounded-2xl bg-purple-50/90 border border-purple-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 min-w-0">
              <Sparkles className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <span className="truncate">
                <strong className="text-[#6D28D9]">Gợi ý củng cố:</strong> Làm thêm{' '}
                {adaptiveRecommendation.questions.length} câu tương tự cho{' '}
                {adaptiveRecommendation.unitSummary} để nắm chắc các câu từng sai.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({
                  page: 'practice',
                  sessionKey: `ext-adaptive-${Date.now()}`,
                  title: `Luyện củng cố: ${adaptiveRecommendation.unitSummary}`,
                  subtitle: `${adaptiveRecommendation.questions.length} câu SGK tương tự các câu cần ôn`,
                  sourceMode: 'EXTENDED',
                  questionIds: adaptiveRecommendation.questions.map((q) => q.id),
                  forceRestart: true,
                  shuffleQuestions: false,
                  returnTo: 'extended-practice',
                });
              }}
              className="btn-3d btn-3d-purple px-3.5 py-1.5 text-xs sm:text-sm whitespace-nowrap shrink-0"
            >
              <Target className="w-3.5 h-3.5" />
              Luyện {adaptiveRecommendation.questions.length} câu gợi ý
            </button>
          </div>
        )}
      </section>

      {/* UNIFIED MODE TABS + SINGLE SHARED SESSION-SIZE BAR */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-sm p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-3">
        {/* 3 Clear Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Chế độ luyện đề mở rộng">
          {(
            [
              {
                id: 'quick',
                label: '1. Luyện nhanh',
                icon: <Zap className="w-4 h-4" />,
              },
              {
                id: 'units',
                label: '2. Theo từng Unit & Review',
                icon: <Compass className="w-4 h-4" />,
              },
              {
                id: 'custom',
                label: '3. Tự tạo đề',
                icon: <Filter className="w-4 h-4" />,
              },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  soundService.playClick();
                  setActiveTab(tab.id);
                }}
                className={`px-4 py-2.5 rounded-xl text-sm font-extrabold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0F1E3F] text-[#FCD34D] shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Single Shared Session Size Selector (used in Quick & Custom modes — zero duplication) */}
        {activeTab !== 'units' && (
          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
            <span className="text-xs font-extrabold text-slate-500 px-2 whitespace-nowrap">
              Số câu / lượt:
            </span>
            {SESSION_SIZE_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSessionSize(opt.value);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  sessionSize === opt.value
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* TAB 1: QUICK PRACTICE MODES (4 Compact Cards in 1 Horizontal Row) */}
      {activeTab === 'quick' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Mode 1: Unseen */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#0284C7]">
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  Câu chưa làm
                </span>
                <span className="tabular-nums">{masteryStats.unseenQuestions.length} câu</span>
              </div>
              <h2 className="font-display font-extrabold text-lg text-slate-900">
                Khám phá câu hỏi mới
              </h2>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Ưu tiên các câu em chưa từng thử qua Starter, Unit 1–20 &amp; Review 1–4.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.unseenQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.unseenQuestions, {
                  sessionKey: `ext-unseen-${quickSizeLabel}-${Date.now()}`,
                  title: 'Luyện câu chưa làm (Mở rộng SGK)',
                  subtitle: 'Ưu tiên câu hỏi mới chưa thử',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-sky w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {masteryStats.unseenQuestions.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? masteryStats.unseenQuestions.length : sessionSize,
                    masteryStats.unseenQuestions.length
                  )} câu mới`
                : 'Đã thử toàn bộ'}
            </button>
          </div>

          {/* Mode 2: Mistakes */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-rose-600">
                <span className="inline-flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  Sửa câu sai
                </span>
                <span className="tabular-nums">{masteryStats.mistakeQuestions.length} câu</span>
              </div>
              <h2 className="font-display font-extrabold text-lg text-slate-900">
                Ôn dứt điểm lỗi sai
              </h2>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Làm lại ngay các câu từng nhầm trong ngân hàng Mở rộng SGK.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.mistakeQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.mistakeQuestions, {
                  sessionKey: `ext-mistakes-${Date.now()}`,
                  title: 'Luyện câu sai (Mở rộng SGK)',
                  subtitle: 'Ôn tập các câu cần sửa lỗi',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-orange w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {masteryStats.mistakeQuestions.length > 0
                ? `Ôn ${Math.min(
                    sessionSize === 'all' ? masteryStats.mistakeQuestions.length : sessionSize,
                    masteryStats.mistakeQuestions.length
                  )} câu sai`
                : 'Chưa có câu sai'}
            </button>
          </div>

          {/* Mode 3: By Mastery Tier */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-700">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  Độ thành thạo
                </span>
                <span className="tabular-nums">{quickMasteryPool.length} câu</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'not-mastered', label: '0 đúng' },
                    { id: 'learning', label: '1 đúng' },
                    { id: 'mastered', label: '≥2 đúng' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setQuickMasteryTier(tier.id);
                    }}
                    className={`px-2 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                      quickMasteryTier === tier.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                {quickMasteryTier === 'not-mastered'
                  ? 'Câu chưa đúng lần nào hoặc đang cần sửa.'
                  : quickMasteryTier === 'learning'
                    ? 'Làm đúng thêm 1 lần để đạt mức thành thạo.'
                    : 'Ôn giữ phong độ các câu đã nắm vững.'}
              </p>
            </div>
            <button
              type="button"
              disabled={quickMasteryPool.length === 0}
              onClick={() =>
                launchPool(quickMasteryPool, {
                  sessionKey: `ext-mastery-${quickMasteryTier}-${Date.now()}`,
                  title:
                    quickMasteryTier === 'not-mastered'
                      ? 'Luyện câu chưa thành thạo (0 lần đúng)'
                      : quickMasteryTier === 'learning'
                        ? 'Củng cố câu mới đúng 1 lần'
                        : 'Giữ phong độ câu đã thành thạo (≥2 lần)',
                  subtitle: 'Luyện theo mức độ thành thạo',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-green w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              {quickMasteryPool.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? quickMasteryPool.length : sessionSize,
                    quickMasteryPool.length
                  )} câu mức này`
                : 'Chưa có câu mức này'}
            </button>
          </div>

          {/* Mode 4: Listening */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#7C3AED]">
                <span className="inline-flex items-center gap-1.5">
                  <Headphones className="w-4 h-4" />
                  Luyện Nghe
                </span>
                <span className="tabular-nums">{masteryStats.listeningQuestions.length} câu</span>
              </div>
              <h2 className="font-display font-extrabold text-lg text-slate-900">
                Nghe hiểu & Chính tả
              </h2>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Nghe giọng chuẩn (tốc độ thường & chậm), chọn đáp án hoặc điền từ.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.listeningQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.listeningQuestions, {
                  sessionKey: `ext-listening-${Date.now()}`,
                  title: 'Luyện Nghe Tiếng Anh (Unit 1–20)',
                  subtitle: 'Nghe hiểu & Nghe chép chính tả (HK1 & HK2)',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-purple w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Headphones className="w-4 h-4" />
              Luyện nghe ({Math.min(
                sessionSize === 'all' ? masteryStats.listeningQuestions.length : sessionSize,
                masteryStats.listeningQuestions.length
              )} câu)
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: COMPACT 2-COLUMN UNIT & REVIEW MASTER–DETAIL BOARD (HK1 & HK2 + Workbook Part Filters) */}
      {activeTab === 'units' && selectedUnit && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 7 Cols: Semester Switcher + Compact Unit Overview Grid */}
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Bài tập phân loại theo Unit &amp; Review
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Chọn Học kỳ và Unit để luyện trọn bộ hoặc tách riêng Ngữ âm, Từ vựng, Ngữ pháp, Đọc, Viết.
                </p>
              </div>
              {hk1Cards.length > 0 && hk2Cards.length > 0 ? (
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSemesterTab('hk1');
                      if (hk1Cards[0]) {
                        setSelectedUnitId(hk1Cards[0].id);
                        setSelectedWorkbookPart('all');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      activeSemester === 'hk1'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    Học kỳ 1 ({hk1Cards.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSemesterTab('hk2');
                      if (hk2Cards[0]) {
                        setSelectedUnitId(hk2Cards[0].id);
                        setSelectedWorkbookPart('all');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      activeSemester === 'hk2'
                        ? 'bg-[#7C3AED] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    Học kỳ 2 ({hk2Cards.length})
                  </button>
                </div>
              ) : (
                <span className="text-xs font-extrabold text-[#7C3AED] tabular-nums whitespace-nowrap">
                  {unitCards.length} chặng
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {unitCards.map((card) => {
                const isSelected = card.id === selectedUnit.id;
                const isDone = card.pct >= 100;

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSelectUnit(card.id, true)}
                    aria-pressed={isSelected}
                    className={`rounded-2xl border p-3 text-left flex flex-col justify-between gap-2 min-h-[92px] transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      isSelected
                        ? 'ring-2 ring-[#0284C7] border-[#0284C7] bg-white shadow-md -translate-y-0.5'
                        : isDone
                          ? 'bg-emerald-50/70 border-emerald-300 hover:border-emerald-400'
                          : card.hasSession
                            ? 'bg-sky-50/70 border-sky-300 hover:border-sky-400'
                            : card.isReview
                              ? 'bg-amber-50/60 border-amber-200 hover:border-amber-400'
                              : 'bg-slate-50/70 border-slate-200 hover:border-sky-300 hover:bg-sky-50/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-display text-sm font-extrabold"
                        style={{ color: isSelected ? '#0284C7' : card.accent }}
                      >
                        {card.shortLabel}
                      </span>
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : card.hasSession ? (
                        <Clock className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      ) : card.mistakeCount > 0 ? (
                        <span className="text-xs font-extrabold text-rose-600 tabular-nums shrink-0">
                          !{card.mistakeCount}
                        </span>
                      ) : null}
                    </div>

                    <div className="text-xs font-bold text-slate-800 leading-tight line-clamp-1">
                      {card.title}
                    </div>

                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${card.pct}%`, backgroundColor: card.accent }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs font-bold text-slate-600 tabular-nums">
                        <span>
                          {card.correctOnceCount}/{card.questions.length}
                        </span>
                        <span>{card.pct}%</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 5 Cols: Selected Unit Action Panel + Workbook Part Selector */}
          <div
            ref={unitDetailRef}
            className="lg:col-span-5 lg:sticky lg:top-[88px] rounded-3xl bg-white border-2 border-sky-200 shadow-sm p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span
                className="text-xs font-extrabold truncate"
                style={{ color: selectedUnit.accent }}
              >
                {selectedUnit.label} · {selectedUnit.subtitle}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={selectedUnitIndex <= 0}
                  onClick={() => handleSelectUnit(unitCards[selectedUnitIndex - 1].id)}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Unit trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-extrabold text-slate-600 tabular-nums px-1.5">
                  {selectedUnitIndex + 1}/{unitCards.length}
                </span>
                <button
                  type="button"
                  disabled={selectedUnitIndex >= unitCards.length - 1}
                  onClick={() => handleSelectUnit(unitCards[selectedUnitIndex + 1].id)}
                  className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Unit tiếp theo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-2xl font-display font-extrabold text-slate-900 leading-snug">
                {selectedUnit.label}: {selectedUnit.title}
              </h3>
              <p className="text-sm font-semibold text-slate-600">
                {selectedUnit.questions.length} câu hỏi chuẩn theo dạng đề
                {selectedUnit.listeningCount > 0 ? ` · ${selectedUnit.listeningCount} câu Nghe` : ''} · Có hình minh họa màu đầy đủ.
              </p>
            </div>

            {/* Workbook Part Filter (Phonetics / Vocabulary / Grammar / Reading / Writing / Review) */}
            {availablePartsForSelected.length > 1 && (
              <div className="space-y-2 pt-1">
                <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">
                  Chọn phần bài tập trong {selectedUnit.shortLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSelectedWorkbookPart('all');
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors tabular-nums ${
                      effectiveSelectedPart === 'all'
                        ? 'bg-[#0F1E3F] text-[#FCD34D]'
                        : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    Tất cả ({selectedUnit.questions.length})
                  </button>
                  {availablePartsForSelected.map((part) => {
                    const active = effectiveSelectedPart === part;
                    const cnt = selectedUnit.partCounts[part] || 0;
                    return (
                      <button
                        key={part}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedWorkbookPart(part);
                        }}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors tabular-nums ${
                          active
                            ? 'bg-[#0284C7] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                        }`}
                      >
                        {WORKBOOK_PART_LABELS[part].labelVi} ({cnt})
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-sm font-bold tabular-nums">
                <span className="text-slate-700">Tiến độ chặng này</span>
                <span className="text-slate-900">
                  Đúng {selectedUnit.correctOnceCount}/{selectedUnit.questions.length} câu ({selectedUnit.pct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${selectedUnit.pct}%`, backgroundColor: selectedUnit.accent }}
                />
              </div>
              {selectedUnit.mistakeCount > 0 && (
                <div className="text-xs font-bold text-rose-600">
                  Có {selectedUnit.mistakeCount} câu đang nằm trong Sổ tay câu sai của chặng này.
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={selectedUnitActiveQuestions.length === 0}
                onClick={() =>
                  launchPool(selectedUnitQuick10, {
                    sessionKey: `ext-unit-10-${selectedUnit.id}-${effectiveSelectedPart}-${Date.now()}`,
                    title:
                      effectiveSelectedPart === 'all'
                        ? `Luyện nhanh 10 câu – ${selectedUnit.label}`
                        : `${selectedUnit.label} · ${WORKBOOK_PART_LABELS[effectiveSelectedPart].labelVi}`,
                    subtitle: `${selectedUnit.title} · Ưu tiên câu chưa đúng`,
                    limit: 10,
                    shuffle: true,
                  })
                }
                className="btn-3d btn-3d-sky w-full py-3 text-base whitespace-nowrap"
              >
                <Zap className="w-5 h-5" />
                Luyện nhanh {Math.min(10, selectedUnitActiveQuestions.length)} câu (ưu tiên câu mới)
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={selectedUnitActiveQuestions.length === 0}
                  onClick={() => {
                    soundService.playClick();
                    const partSuffix =
                      effectiveSelectedPart === 'all' ? '' : `-${effectiveSelectedPart}`;
                    const partTitle =
                      effectiveSelectedPart === 'all'
                        ? `Mở rộng ${selectedUnit.label}: ${selectedUnit.title}`
                        : `${selectedUnit.label} – ${WORKBOOK_PART_LABELS[effectiveSelectedPart].labelVi}`;
                    onNavigate({
                      page: 'practice',
                      sessionKey: `ext-unit-${selectedUnit.id}${partSuffix}`,
                      title: partTitle,
                      subtitle: `Global Success ${activeGrade} · Trọn bộ ${selectedUnitActiveQuestions.length} câu`,
                      sourceMode: 'EXTENDED',
                      questionIds: selectedUnitActiveQuestions.map((q) => q.id),
                      forceRestart: false,
                      shuffleQuestions: false,
                      returnTo: 'extended-practice',
                    });
                  }}
                  className="btn-3d btn-3d-purple flex-1 py-2.5 text-sm whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {effectiveSelectedPart === 'all' && selectedUnit.hasSession
                    ? `Tiếp tục bộ ${selectedUnitActiveQuestions.length} câu`
                    : `Làm trọn ${selectedUnitActiveQuestions.length} câu`}
                </button>

                {selectedUnit.hasVocabUnit &&
                  (isFeatureVisible('vocab-grammar') && isVocabUnitVisible(selectedUnit.id) ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({ page: 'vocab-grammar', unitId: selectedUnit.id });
                      }}
                      className="btn-3d btn-3d-surface px-4 py-2.5 text-sm whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      Từ vựng &amp; Ngữ pháp
                    </button>
                  ) : isGuestMode ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({ page: 'vocab-grammar', unitId: selectedUnit.id });
                      }}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 hover:border-sky-300 text-slate-600 font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Lock className="w-4 h-4 text-amber-600" />
                      Từ vựng &amp; Ngữ pháp
                    </button>
                  ) : null)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: CLEAN 2-COLUMN CUSTOM EXAM BUILDER (No Overlapping Skill/Type Filters) */}
      {activeTab === 'custom' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Cols: 4 Non-Overlapping Filter Groups */}
          <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-5 space-y-5">
            {/* 1. Unit */}
            <div className="space-y-2">
              <div className="text-xs sm:text-sm font-extrabold text-slate-600">
                1. Chọn Unit / Ôn tập
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setUnitFilter('all');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                    unitFilter === 'all'
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  Tất cả
                </button>
                {visibleAllUnitIds.map((uid) => {
                  const isRev = uid.startsWith('review');
                  return (
                    <button
                      key={uid}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setUnitFilter(uid);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                        unitFilter === uid
                          ? isRev
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-[#0284C7] text-white'
                          : isRev
                            ? 'bg-purple-50 text-purple-800 hover:bg-purple-100'
                            : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {getUnitShortLabel(uid)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Unified Skill / Question Type (merged — eliminates 0-result cross-filter bug) */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <div className="text-xs sm:text-sm font-extrabold text-slate-600">
                2. Chọn kỹ năng / dạng bài
              </div>
              <div className="flex flex-wrap gap-1.5">
                {UNIFIED_SKILL_OPTIONS.map((sk) => (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSkillFilter(sk.id);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap ${
                      skillFilter === sk.id
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
                    }`}
                  >
                    {sk.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3 & 4. Advanced Filters (Difficulty + Mastery) collapsed by default for Grade 4 clarity */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setShowAdvancedFilters((prev) => !prev);
                }}
                aria-expanded={showAdvancedFilters}
                className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200 text-left transition-colors cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="text-xs sm:text-sm font-extrabold text-slate-700">
                    Bộ lọc nâng cao (Độ khó &amp; Trạng thái câu hỏi)
                  </span>
                  {(difficultyFilter !== 'all' || masteryFilter !== 'all') && (
                    <span className="px-2 py-0.5 rounded-lg bg-purple-100 text-[#6D28D9] text-xs font-extrabold">
                      {[difficultyFilter !== 'all' ? activeDiffLabel : null, masteryFilter !== 'all' ? activeMasteryLabel : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    showAdvancedFilters ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showAdvancedFilters && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-600">
                      3. Độ khó
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {DIFFICULTY_OPTIONS.map((opt) => (
                        <button
                          key={String(opt.id)}
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setDifficultyFilter(opt.id);
                          }}
                          className={`px-3 py-2 rounded-xl text-left border transition-colors cursor-pointer ${
                            difficultyFilter === opt.id
                              ? 'bg-purple-50 border-[#7C3AED] text-[#5B21B6]'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          <div className="text-xs sm:text-sm font-extrabold truncate">{opt.label}</div>
                          <div className="text-xs font-semibold opacity-85 truncate">{opt.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs sm:text-sm font-extrabold text-slate-600">
                      4. Trạng thái câu hỏi
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {MASTERY_OPTIONS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setMasteryFilter(m.id);
                          }}
                          className={`px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                            masteryFilter === m.id
                              ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 Cols: Sticky Live Summary & Launch Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-[88px] rounded-3xl bg-white border-2 border-sky-200 shadow-sm p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span className="font-display text-lg font-extrabold text-slate-900">
                Đề em vừa chọn
              </span>
              {hasActiveCustomFilter && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setUnitFilter('all');
                    setDifficultyFilter('all');
                    setSkillFilter('all');
                    setMasteryFilter('all');
                  }}
                  className="text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đặt lại
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 text-center space-y-1">
              <div className="text-xs font-bold text-slate-600">Số câu phù hợp trong kho</div>
              <div className="font-display text-3xl font-extrabold text-[#0284C7] tabular-nums">
                {filteredQuestions.length} câu
              </div>
              <div className="text-xs font-bold text-slate-600 tabular-nums">
                {filteredQuestions.length > 0
                  ? `Sẽ luyện ${plannedCount} câu trong lượt này`
                  : 'Hãy đổi bớt điều kiện lọc bên trái'}
              </div>
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">Phạm vi:</span>
                <span className="font-extrabold text-slate-800 truncate">{activeUnitLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">Kỹ năng:</span>
                <span className="font-extrabold text-slate-800 truncate">{activeSkillLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">Độ khó:</span>
                <span className="font-extrabold text-slate-800 truncate">{activeDiffLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">Trạng thái:</span>
                <span className="font-extrabold text-slate-800 truncate">{activeMasteryLabel}</span>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={shuffleEnabled}
                onChange={(e) => setShuffleEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              <Shuffle className="w-4 h-4 text-[#7C3AED] shrink-0" />
              <span>Trộn thứ tự câu (giữ liền bài đọc)</span>
            </label>

            <button
              type="button"
              disabled={filteredQuestions.length === 0}
              onClick={startFilteredSession}
              className="btn-3d btn-3d-green w-full py-3 text-base whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              {filteredQuestions.length > 0
                ? `Bắt đầu luyện (${plannedCount} câu)`
                : 'Không có câu phù hợp'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
