import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Edit3,
  GitCompareArrows,
  Grid2x2Check,
  Headphones,
  Image as ImageIcon,
  Languages,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  Play,
  Puzzle,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Type,
  X,
} from 'lucide-react';
import type { AppRoute, QuestionAttempt, QuestionItem } from '../types/curriculum';
import { getLiveReviewOfficialQuestions } from '../data/officialQuestions';
import {
  getLiveExtendedQuestionsForGrade,
  getLiveOfficialQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { getUnitDisplayLabel } from '../data/workbookBank';
import {
  computeCategoryMastery,
  computeTimedMinutes,
  isUnitInSemester,
  SKILL_CATEGORIES,
  SKILL_GROUP_TABS,
  type DifficultyFilter,
  type MasteryTier,
  type SemesterFilter,
  type SkillCategoryDef,
  type SkillCategoryStats,
  type SkillGroupId,
  type SkillIconKey,
  type SkillPracticeMode,
  type SkillSortMode,
} from '../data/skillTrainingCatalog';
import { ALL_G4_UNIT_IDS, ALL_G5_UNIT_IDS } from '../types/admin';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { getGradeSrsSummary } from '../services/spacedRepetitionService';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
import { ResumeSessionsBanner } from '../components/ResumeSessionsBanner';
import { soundService } from '../services/soundService';

interface SkillTrainingPageProps {
  onNavigate: (route: AppRoute) => void;
}

type SourceBankFilter = 'ALL' | 'OFFICIAL' | 'EXTENDED';
type SessionLimit = 10 | 15 | 'all';

function renderSkillIcon(iconKey: SkillIconKey, className = 'w-5 h-5 text-white'): React.ReactNode {
  switch (iconKey) {
    case 'headphones':
      return <Headphones className={className} />;
    case 'check-square':
      return <CheckSquare className={className} />;
    case 'list-checks':
      return <ListChecks className={className} />;
    case 'puzzle':
      return <Puzzle className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'type':
      return <Type className={className} />;
    case 'languages':
      return <Languages className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'git-compare':
      return <GitCompareArrows className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'edit':
      return <Edit3 className={className} />;
    case 'grid':
      return <Grid2x2Check className={className} />;
    case 'be-verb':
      return <Layers className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

function getTierVisual(tier: MasteryTier): {
  textClass: string;
  barClass: string;
  dotClass: string;
} {
  switch (tier) {
    case 'master':
      return {
        textClass: 'text-emerald-700',
        barClass: 'bg-emerald-500',
        dotClass: 'bg-emerald-500',
      };
    case 'proficient':
      return {
        textClass: 'text-[#0F766E]',
        barClass: 'bg-teal-500',
        dotClass: 'bg-teal-500',
      };
    case 'growing':
      return {
        textClass: 'text-[#0284C7]',
        barClass: 'bg-[#0284C7]',
        dotClass: 'bg-[#0284C7]',
      };
    case 'weak':
      return {
        textClass: 'text-rose-700',
        barClass: 'bg-rose-500',
        dotClass: 'bg-rose-500',
      };
    default:
      return {
        textClass: 'text-slate-500',
        barClass: 'bg-slate-300',
        dotClass: 'bg-slate-300',
      };
  }
}

export const SkillTrainingPage: React.FC<SkillTrainingPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible, isGuestMode } = useAdmin();
  const { activeGrade } = useGrade();

  const isGrade5 = activeGrade === 5;
  const canUseOfficialBank = isFeatureVisible('official-review');
  const canUseExtendedBank = isFeatureVisible('extended-practice');
  const canUseBothBanks = canUseOfficialBank && canUseExtendedBank;
  const canUseMistakes = isFeatureVisible('mistakes');

  const visibleUnits = useMemo(
    () => getUnitsForGrade(activeGrade).filter((u) => isUnitVisible(u.id)),
    [activeGrade, isUnitVisible],
  );
  const gradeUnitIds = isGrade5 ? ALL_G5_UNIT_IDS : ALL_G4_UNIT_IDS;
  const visibleAllUnitIds = useMemo(
    () => gradeUnitIds.filter((id) => isUnitVisible(id)),
    [gradeUnitIds, isUnitVisible],
  );

  const [sourceBank, setSourceBank] = useState<SourceBankFilter>(() => {
    if (canUseBothBanks) return 'ALL';
    if (canUseOfficialBank) return 'OFFICIAL';
    return 'EXTENDED';
  });
  const [semesterFilter, setSemesterFilter] = useState<SemesterFilter>('all');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [groupFilter, setGroupFilter] = useState<SkillGroupId>('all');
  const [sessionLimit, setSessionLimit] = useState<SessionLimit>(10);
  const [practiceMode, setPracticeMode] = useState<SkillPracticeMode>('practice');
  const [sortMode, setSortMode] = useState<SkillSortMode>('default');
  const [activeTipCategory, setActiveTipCategory] = useState<SkillCategoryDef | null>(null);
  const [lockedBankPromptTitle, setLockedBankPromptTitle] = useState<string | null>(null);

  // Sync sourceBank when feature permissions change
  useEffect(() => {
    if (sourceBank === 'ALL' && !canUseBothBanks) {
      setSourceBank(canUseOfficialBank ? 'OFFICIAL' : 'EXTENDED');
    } else if (sourceBank === 'OFFICIAL' && !canUseOfficialBank && canUseExtendedBank) {
      setSourceBank('EXTENDED');
    } else if (sourceBank === 'EXTENDED' && !canUseExtendedBank && canUseOfficialBank) {
      setSourceBank('OFFICIAL');
    }
  }, [sourceBank, canUseBothBanks, canUseOfficialBank, canUseExtendedBank]);

  // Reset unit filter if grade, semester, or admin visibility makes current unit invalid
  useEffect(() => {
    if (unitFilter === 'all') return;
    const existsInGrade = visibleAllUnitIds.includes(unitFilter);
    const fitsSemester = isUnitInSemester(unitFilter, semesterFilter);
    if (!existsInGrade || !fitsSemester || !isUnitVisible(unitFilter)) {
      setUnitFilter('all');
    }
  }, [unitFilter, semesterFilter, visibleAllUnitIds, isUnitVisible]);

  // Close strategy tip modal on Escape key
  useEffect(() => {
    if (!activeTipCategory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTipCategory(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTipCategory]);

  const liveApprovedOfficial = useMemo(() => {
    void overlayVersion;
    return getLiveOfficialQuestionsForGrade(activeGrade).filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  const liveReviewOfficial = useMemo(() => {
    void overlayVersion;
    return isGrade5
      ? []
      : getLiveReviewOfficialQuestions().filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, isGrade5, isUnitVisible]);

  const liveApprovedExtended = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade).filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  // Deduplicated combined bank for ALL mode (Official + Extended)
  const liveCombinedApproved = useMemo(() => {
    const seen = new Set<string>();
    const combined: QuestionItem[] = [];
    for (const q of liveApprovedOfficial) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        combined.push(q);
      }
    }
    for (const q of liveApprovedExtended) {
      if (!seen.has(q.id)) {
        seen.add(q.id);
        combined.push(q);
      }
    }
    return combined;
  }, [liveApprovedOfficial, liveApprovedExtended]);

  // Personal mastery, accuracy, unresolved mistakes & SRS due lookups (0 extra Firestore calls)
  const { correctIdSet, attemptsByQuestionId } = useMemo(() => {
    const correctSet = new Set<string>();
    const attemptMap = new Map<string, QuestionAttempt[]>();
    for (const attempt of progress.attemptsHistory) {
      if (attempt.isCorrect) correctSet.add(attempt.questionId);
      const list = attemptMap.get(attempt.questionId);
      if (list) list.push(attempt);
      else attemptMap.set(attempt.questionId, [attempt]);
    }
    return { correctIdSet: correctSet, attemptsByQuestionId: attemptMap };
  }, [progress.attemptsHistory]);

  const unresolvedMistakeSet = useMemo(() => {
    const set = new Set<string>();
    for (const m of Object.values(progress.mistakes)) {
      if (!m.resolved) set.add(m.questionId);
    }
    return set;
  }, [progress.mistakes]);

  const dueSrsIdSet = useMemo(() => {
    const summary = getGradeSrsSummary(progress.mistakes, activeGrade, isUnitVisible);
    return new Set(summary.dueNow.map((e) => e.record.questionId));
  }, [progress.mistakes, activeGrade, isUnitVisible]);

  // Filter helper by semester + unit + difficulty
  const matchesFilters = useMemo(() => {
    return (q: QuestionItem, ignoreUnit = false): boolean => {
      if (!isUnitInSemester(q.unitId, semesterFilter)) return false;
      if (!ignoreUnit && unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    };
  }, [semesterFilter, unitFilter, difficultyFilter]);

  const activePrimaryPool = useMemo(() => {
    if (sourceBank === 'ALL') return liveCombinedApproved;
    if (sourceBank === 'EXTENDED') return liveApprovedExtended;
    return liveApprovedOfficial;
  }, [sourceBank, liveCombinedApproved, liveApprovedExtended, liveApprovedOfficial]);

  const visibleCategories = useMemo(() => {
    if (sourceBank === 'ALL') {
      return SKILL_CATEGORIES.filter((c) => !c.includeReview || (!isGrade5 && canUseOfficialBank));
    }
    if (sourceBank === 'OFFICIAL') {
      return SKILL_CATEGORIES.filter((c) => !c.extendedOnly || isGrade5);
    }
    return SKILL_CATEGORIES.filter(
      (c) => !c.includeReview && (isGrade5 || c.id !== 'image-tasks'),
    );
  }, [sourceBank, isGrade5, canUseOfficialBank]);

  const categoryStats = useMemo(() => {
    const map: Record<string, SkillCategoryStats> = {};
    for (const cat of visibleCategories) {
      const pool = cat.includeReview ? liveReviewOfficial : activePrimaryPool;
      const ids = pool
        .filter((q) => cat.types.includes(q.questionType) && matchesFilters(q))
        .map((q) => q.id);

      map[cat.id] = computeCategoryMastery(
        ids,
        attemptsByQuestionId,
        correctIdSet,
        unresolvedMistakeSet,
        dueSrsIdSet,
      );
    }
    return map;
  }, [
    visibleCategories,
    liveReviewOfficial,
    activePrimaryPool,
    matchesFilters,
    attemptsByQuestionId,
    correctIdSet,
    unresolvedMistakeSet,
    dueSrsIdSet,
  ]);

  // Unit counts within current source + semester + difficulty (for clean 1-line Unit dropdown)
  const { unitDropdownOptions, totalFilteredBySemesterAndDifficulty } = useMemo(() => {
    const pool =
      sourceBank === 'EXTENDED'
        ? liveApprovedExtended
        : sourceBank === 'OFFICIAL'
          ? [...liveApprovedOfficial, ...liveReviewOfficial]
          : [...liveCombinedApproved, ...liveReviewOfficial];

    const counts: Record<string, number> = {};
    let total = 0;
    for (const q of pool) {
      if (!matchesFilters(q, true)) continue;
      counts[q.unitId] = (counts[q.unitId] || 0) + 1;
      total += 1;
    }

    const unitMetaMap = new Map(visibleUnits.map((u) => [u.id, u]));
    const candidateIds =
      sourceBank === 'OFFICIAL'
        ? visibleUnits.map((u) => u.id)
        : visibleAllUnitIds;

    const options = candidateIds
      .filter((uid) => isUnitInSemester(uid, semesterFilter))
      .map((uid) => {
        const meta = unitMetaMap.get(uid);
        const label = meta
          ? `Unit ${meta.number}: ${meta.title}`
          : getUnitDisplayLabel(uid);
        return {
          id: uid,
          label,
          count: counts[uid] || 0,
        };
      });

    return {
      unitDropdownOptions: options,
      totalFilteredBySemesterAndDifficulty: total,
    };
  }, [
    sourceBank,
    liveApprovedExtended,
    liveApprovedOfficial,
    liveReviewOfficial,
    liveCombinedApproved,
    matchesFilters,
    visibleUnits,
    visibleAllUnitIds,
    semesterFilter,
  ]);

  const categoriesWithMistakesCount = useMemo(
    () =>
      visibleCategories.filter(
        (c) => (categoryStats[c.id]?.mistakeIds.length || 0) > 0,
      ).length,
    [visibleCategories, categoryStats],
  );

  const filteredByGroup = useMemo(() => {
    const list = visibleCategories.filter((cat) => {
      const stats = categoryStats[cat.id];
      if (!stats || stats.totalCount === 0) return false;
      if (groupFilter === 'all') return true;
      if (groupFilter === 'mistakes') return stats.mistakeIds.length > 0;
      return cat.group === groupFilter;
    });

    if (sortMode === 'weakest') {
      return [...list].sort(
        (a, b) =>
          (categoryStats[b.id]?.priorityScore ?? 0) -
          (categoryStats[a.id]?.priorityScore ?? 0),
      );
    }
    if (sortMode === 'mistakes') {
      return [...list].sort(
        (a, b) =>
          (categoryStats[b.id]?.mistakeIds.length ?? 0) -
            (categoryStats[a.id]?.mistakeIds.length ?? 0) ||
          (categoryStats[b.id]?.priorityScore ?? 0) -
            (categoryStats[a.id]?.priorityScore ?? 0),
      );
    }
    return list;
  }, [visibleCategories, categoryStats, groupFilter, sortMode]);

  const primaryCategories = useMemo(
    () => filteredByGroup.filter((c) => !c.includeReview),
    [filteredByGroup],
  );

  const selfReviewCategories = useMemo(
    () => filteredByGroup.filter((c) => c.includeReview),
    [filteredByGroup],
  );

  // Smart #1 Weakest / Priority Recommendation across active primary categories
  const recommendedTarget = useMemo(() => {
    const candidates = visibleCategories
      .filter((cat) => !cat.includeReview && (categoryStats[cat.id]?.totalCount || 0) > 0)
      .map((cat) => ({ cat, stats: categoryStats[cat.id] }));

    if (candidates.length === 0) return null;

    const sorted = [...candidates].sort((a, b) => {
      const diff = b.stats.priorityScore - a.stats.priorityScore;
      if (Math.abs(diff) > 0.5) return diff;
      return b.stats.totalCount - a.stats.totalCount;
    });

    const top = sorted[0];
    const isRealWeakSpot =
      top.stats.mistakeIds.length > 0 ||
      top.stats.dueSrsIds.length > 0 ||
      (top.stats.accuracyPct !== null && top.stats.accuracyPct < 85);

    return {
      ...top,
      isRealWeakSpot,
    };
  }, [visibleCategories, categoryStats]);

  const combinedFilteredQuestionIds = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const cat of primaryCategories) {
      for (const id of categoryStats[cat.id]?.ids || []) {
        if (!seen.has(id)) {
          seen.add(id);
          ids.push(id);
        }
      }
    }
    return ids;
  }, [primaryCategories, categoryStats]);

  // Select smart subset prioritizing overdue SRS, unresolved mistakes, then unanswered questions
  const pickQuestionIds = (ids: string[], allowShuffle: boolean): string[] => {
    if (sessionLimit === 'all' || ids.length <= sessionLimit) return ids;
    if (!allowShuffle) {
      return ids.slice(0, sessionLimit);
    }
    const dueSrs: string[] = [];
    const mistakes: string[] = [];
    const unanswered: string[] = [];
    const mastered: string[] = [];

    for (const id of ids) {
      if (dueSrsIdSet.has(id)) dueSrs.push(id);
      else if (unresolvedMistakeSet.has(id)) mistakes.push(id);
      else if (!correctIdSet.has(id)) unanswered.push(id);
      else mastered.push(id);
    }

    const shuffleArr = (arr: string[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    return [
      ...shuffleArr(dueSrs),
      ...shuffleArr(mistakes),
      ...shuffleArr(unanswered),
      ...shuffleArr(mastered),
    ].slice(0, sessionLimit);
  };

  const describeActiveScope = (): string => {
    const parts: string[] = [];
    if (sourceBank === 'ALL') parts.push('Tất cả nguồn');
    else if (sourceBank === 'OFFICIAL') parts.push(isGrade5 ? 'Ôn tập Lớp 5' : 'Đề cương HK1');
    else parts.push(`Mở rộng SGK Lớp ${activeGrade}`);

    if (unitFilter !== 'all') {
      const meta = visibleUnits.find((u) => u.id === unitFilter);
      parts.push(meta ? `Unit ${meta.number}` : getUnitDisplayLabel(unitFilter));
    } else if (semesterFilter === 'hk1') {
      parts.push('HK1 (U1–10)');
    } else if (semesterFilter === 'hk2') {
      parts.push('HK2 (U11–20)');
    }

    if (difficultyFilter !== 'all') {
      parts.push(`Mức ${difficultyFilter}`);
    }
    return parts.join(' · ');
  };

  const launchCategory = (
    cat: SkillCategoryDef,
    options?: {
      customIds?: string[];
      isMistakeDrill?: boolean;
      forceTimed?: boolean;
    },
  ) => {
    const stats = categoryStats[cat.id];
    const baseIds = options?.customIds || stats?.ids || [];
    if (baseIds.length === 0) return;

    const isMistakeDrill = Boolean(options?.isMistakeDrill);
    const isTimed = !isMistakeDrill && (options?.forceTimed ?? practiceMode === 'timed');
    const chosenIds = isMistakeDrill ? baseIds : pickQuestionIds(baseIds, cat.allowShuffle);
    const timeLimitMinutes = isTimed
      ? computeTimedMinutes(chosenIds.length, cat.recommendedMinutesPer10)
      : undefined;

    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `skill-${sourceBank.toLowerCase()}-${cat.id}-${semesterFilter}-${unitFilter}-d${difficultyFilter}-${isMistakeDrill ? 'mistakes' : isTimed ? 'timed' : sessionLimit}`,
      title: isMistakeDrill
        ? `Sửa câu sai: ${cat.titleVi}`
        : isTimed
          ? `Thử thách bấm giờ: ${cat.titleVi}`
          : `Luyện dạng: ${cat.titleVi}`,
      subtitle: isMistakeDrill
        ? 'Làm đúng lại các câu sai để nhận +5 XP mỗi câu và ghi nhớ lâu!'
        : isTimed
          ? `Giới hạn ${timeLimitMinutes} phút · ${describeActiveScope()}`
          : `${cat.titleVi} · ${describeActiveScope()}`,
      sourceMode: isMistakeDrill ? 'MISTAKES' : sourceBank === 'EXTENDED' ? 'EXTENDED' : 'SKILL',
      questionIds: chosenIds,
      forceRestart: true,
      shuffleQuestions: isMistakeDrill ? true : cat.allowShuffle,
      examMode: isTimed,
      timeLimitMinutes,
      returnTo: 'skill-training',
    });
  };

  const launchCombinedMix = () => {
    if (combinedFilteredQuestionIds.length === 0) return;
    const chosen = pickQuestionIds(combinedFilteredQuestionIds, true);
    const isTimed = practiceMode === 'timed';
    const timeLimitMinutes = isTimed ? computeTimedMinutes(chosen.length, 8) : undefined;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `skill-mix-${sourceBank.toLowerCase()}-${semesterFilter}-${unitFilter}-d${difficultyFilter}-${isTimed ? 'timed' : sessionLimit}`,
      title: isTimed
        ? `Thử thách tổng hợp (${chosen.length} câu)`
        : `Luyện tổng hợp (${chosen.length} câu)`,
      subtitle: isTimed
        ? `Giới hạn ${timeLimitMinutes} phút · ${describeActiveScope()}`
        : `Trộn các dạng bài phù hợp · ${describeActiveScope()}`,
      sourceMode: sourceBank === 'EXTENDED' ? 'EXTENDED' : 'SKILL',
      questionIds: chosen,
      forceRestart: true,
      shuffleQuestions: true,
      examMode: isTimed,
      timeLimitMinutes,
      returnTo: 'skill-training',
    });
  };

  const activeAccentBg =
    sourceBank === 'EXTENDED'
      ? 'bg-[#7C3AED]'
      : isGrade5
        ? 'bg-[#0F766E]'
        : 'bg-[#0284C7]';

  const activeBtnClass =
    practiceMode === 'timed'
      ? 'btn-3d-orange'
      : sourceBank === 'EXTENDED'
        ? 'btn-3d-purple'
        : isGrade5
          ? 'btn-3d-green'
          : 'btn-3d-sky';

  const hasActiveFilters =
    semesterFilter !== 'all' ||
    unitFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    groupFilter !== 'all';

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Header + Unified Source Switcher (ALL / OFFICIAL / EXTENDED) */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className={`text-sm font-bold hover:underline inline-flex items-center gap-1 cursor-pointer ${
              isGrade5 ? 'text-[#0F766E]' : 'text-[#0284C7]'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Luyện theo dạng bài · Lớp {activeGrade}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            Gộp nguồn câu hỏi, lọc nhanh theo học kỳ, Unit và độ khó — kèm mẹo làm bài và chế độ bấm giờ thử thách.
          </p>
        </div>

        {/* Source Bank Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-2xl border-2 border-slate-200">
          {canUseBothBanks && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSourceBank('ALL');
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                sourceBank === 'ALL'
                  ? isGrade5
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#0F1E3F] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Tất cả ({liveCombinedApproved.length})
            </button>
          )}
          {(canUseOfficialBank || isGuestMode) && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                if (!canUseOfficialBank) {
                  setLockedBankPromptTitle(
                    isGrade5 ? 'Ôn Thi & Đề Kiểm Tra Lớp 5' : 'Ôn Đề Cương HK1 (25 Phần)',
                  );
                  return;
                }
                setSourceBank('OFFICIAL');
                if (unitFilter === 'review') setUnitFilter('all');
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1.5 tabular-nums ${
                sourceBank === 'OFFICIAL' && canUseOfficialBank
                  ? isGrade5
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#0284C7] text-white'
                  : !canUseOfficialBank
                    ? 'text-slate-500 bg-slate-50 hover:bg-sky-50'
                    : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {!canUseOfficialBank && <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
              {isGrade5 ? 'Ôn tập Lớp 5' : 'Đề cương'} ({liveApprovedOfficial.length})
            </button>
          )}
          {(canUseExtendedBank || isGuestMode) && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                if (!canUseExtendedBank) {
                  setLockedBankPromptTitle('Luyện Đề Mở Rộng (SGK)');
                  return;
                }
                setSourceBank('EXTENDED');
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1.5 tabular-nums ${
                sourceBank === 'EXTENDED' && canUseExtendedBank
                  ? 'bg-[#7C3AED] text-white'
                  : !canUseExtendedBank
                    ? 'text-slate-500 bg-slate-50 hover:bg-sky-50'
                    : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {!canUseExtendedBank && <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
              Mở rộng SGK ({liveApprovedExtended.length})
            </button>
          )}
        </div>
      </div>

      {(canUseOfficialBank || canUseExtendedBank) && (
        <ResumeSessionsBanner
          sourceModes={['SKILL']}
          returnTo="skill-training"
          onNavigate={onNavigate}
        />
      )}

      {!canUseOfficialBank && !canUseExtendedBank ? (
        <div className="quest-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-display font-extrabold text-slate-900">
            Nguồn câu hỏi Luyện theo dạng bài đang khóa với chế độ hiện tại
          </h2>
          <p className="text-sm font-semibold text-slate-600 max-w-lg mx-auto">
            {isGuestMode
              ? isGrade5
                ? 'Cả nguồn Ôn tập Lớp 5 và Mở rộng SGK đang dành riêng cho Thành viên. Em có thể đăng ký thành viên hoặc quay lại Trang chủ học các khu vực đang mở nhé!'
                : 'Cả nguồn Đề cương HK1 và Mở rộng SGK đang dành riêng cho Thành viên. Em có thể đăng ký thành viên hoặc quay lại Trang chủ học các khu vực đang mở nhé!'
              : isGrade5
                ? 'Admin Đội Chiến binh hiện đang tạm ẩn các nguồn câu hỏi Ôn tập Lớp 5 và Mở rộng SGK.'
                : 'Admin Đội Chiến binh hiện đang tạm ẩn các nguồn câu hỏi Đề cương và Mở rộng SGK.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {isGuestMode && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setLockedBankPromptTitle('Nguồn đề Luyện theo Dạng bài');
                }}
                className="btn-3d btn-3d-sky px-4 py-2 text-sm"
              >
                Xem quyền Thành viên
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="btn-3d btn-3d-surface px-4 py-2 text-sm"
            >
              Quay lại Trang chủ
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Smart Priority / Weakest Skill Recommendation Banner */}
          {recommendedTarget && (
            <section
              aria-label="Đề xuất dạng bài ưu tiên"
              className={`rounded-2xl border-2 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 transition-colors ${
                recommendedTarget.isRealWeakSpot
                  ? 'bg-gradient-to-r from-rose-50/90 via-amber-50/60 to-white border-rose-200/90'
                  : isGrade5
                    ? 'bg-gradient-to-r from-teal-50/90 via-emerald-50/50 to-white border-[#B9E2DA]'
                    : 'bg-gradient-to-r from-sky-50/95 via-indigo-50/45 to-white border-sky-200/90'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${recommendedTarget.cat.accent} flex items-center justify-center shadow-sm shrink-0 mt-0.5`}
                >
                  {renderSkillIcon(recommendedTarget.cat.iconKey)}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-extrabold">
                    <span
                      className={`inline-flex items-center gap-1 ${
                        recommendedTarget.isRealWeakSpot
                          ? 'text-rose-700'
                          : isGrade5
                            ? 'text-[#0F766E]'
                            : 'text-[#0284C7]'
                      }`}
                    >
                      {recommendedTarget.isRealWeakSpot ? (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Target className="w-3.5 h-3.5 shrink-0" />
                      )}
                      {recommendedTarget.isRealWeakSpot
                        ? 'Đề xuất khắc phục dạng yếu nhất'
                        : 'Đề xuất luyện khởi động ngay'}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      •
                    </span>
                    <span className="text-slate-700 tabular-nums">
                      {recommendedTarget.stats.accuracyPct !== null
                        ? `Độ chính xác ${recommendedTarget.stats.accuracyPct}%`
                        : 'Chưa có lượt luyện'}
                      {recommendedTarget.stats.mistakeIds.length > 0
                        ? ` · ${recommendedTarget.stats.mistakeIds.length} câu sai chờ ôn`
                        : ` · Mức: ${recommendedTarget.stats.tierLabelVi}`}
                    </span>
                  </div>

                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900 leading-tight">
                    {recommendedTarget.cat.titleVi}
                  </h2>

                  <p className="text-xs font-semibold text-slate-600 leading-snug line-clamp-2">
                    <strong className="text-slate-800">Mẹo nhanh:</strong>{' '}
                    {recommendedTarget.cat.tipsVi[0]}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const useMistakes =
                      canUseMistakes && recommendedTarget.stats.mistakeIds.length >= 3;
                    launchCategory(recommendedTarget.cat, {
                      customIds: useMistakes ? recommendedTarget.stats.mistakeIds : undefined,
                      isMistakeDrill: useMistakes,
                      forceTimed: false,
                    });
                  }}
                  className={`btn-3d px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap flex-1 sm:flex-none ${
                    recommendedTarget.isRealWeakSpot
                      ? 'btn-3d-orange'
                      : isGrade5
                        ? 'btn-3d-green'
                        : 'btn-3d-sky'
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  {recommendedTarget.isRealWeakSpot ? 'Luyện sửa yếu ngay' : 'Luyện ngay'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    launchCategory(recommendedTarget.cat, {
                      forceTimed: true,
                    })
                  }
                  className="min-h-[38px] px-3 py-2 rounded-xl border-2 border-amber-300 bg-white hover:bg-amber-50 text-amber-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors tabular-nums"
                  title="Làm bài thử thách bấm giờ cho dạng này"
                >
                  <Timer className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Bấm giờ ·{' '}
                    {computeTimedMinutes(
                      sessionLimit === 'all'
                        ? recommendedTarget.stats.totalCount
                        : Math.min(recommendedTarget.stats.totalCount, sessionLimit),
                      recommendedTarget.cat.recommendedMinutesPer10,
                    )}
                    p
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setActiveTipCategory(recommendedTarget.cat);
                  }}
                  className="min-h-[38px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Mẹo</span>
                </button>
              </div>
            </section>
          )}

          {/* Compact Multi-Facet Filter Deck (Zero 20-button mobile bloat!) */}
          <div className="bg-white p-3 sm:p-3.5 rounded-2xl border-2 border-slate-200 space-y-2.5">
            {/* Row 1: Skill Group Tabs + Practice Mode Toggle (Normal vs Timed Challenge) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1">
                {SKILL_GROUP_TABS.map((tab) => {
                  const active = groupFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setGroupFilter(tab.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                        active
                          ? `${activeAccentBg} text-white`
                          : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
                {categoriesWithMistakesCount > 0 && canUseMistakes && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setGroupFilter('mistakes');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                      groupFilter === 'mistakes'
                        ? 'bg-rose-600 text-white'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                    }`}
                  >
                    Có câu sai ({categoriesWithMistakesCount})
                  </button>
                )}
              </div>

              {/* Practice Mode Switcher: Normal vs Timed Challenge */}
              <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setPracticeMode('practice');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                    practiceMode === 'practice'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Play className="w-3 h-3" />
                  Luyện thường
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setPracticeMode('timed');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1 ${
                    practiceMode === 'timed'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'text-slate-600 hover:text-amber-700'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5" />
                  Thử thách bấm giờ
                </button>
              </div>
            </div>

            {/* Row 2: Semester (HK1/HK2) + Compact 1-Line Unit Dropdown + Difficulty */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center pb-2.5 border-b border-slate-100">
              {/* Semester Picker */}
              <div className="md:col-span-4 flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                  Học kỳ:
                </span>
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 flex-1">
                  {(
                    [
                      { value: 'all', label: 'Cả năm' },
                      { value: 'hk1', label: 'HK1 (U1–10)' },
                      { value: 'hk2', label: 'HK2 (U11–20)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSemesterFilter(opt.value);
                      }}
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                        semesterFilter === opt.value
                          ? `${activeAccentBg} text-white shadow-xs`
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Compact 1-Line Unit Dropdown (Mobile & Tablet friendly!) */}
              <div className="md:col-span-4 flex items-center gap-1.5">
                <label
                  htmlFor="skill-unit-select"
                  className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0"
                >
                  Bài học:
                </label>
                <div className="relative flex-1 min-w-0">
                  <select
                    id="skill-unit-select"
                    value={unitFilter}
                    onChange={(e) => {
                      soundService.playClick();
                      setUnitFilter(e.target.value);
                    }}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:border-[#0284C7] focus:outline-none pl-3 pr-8 py-1.5 text-xs font-extrabold text-slate-800 cursor-pointer truncate tabular-nums"
                  >
                    <option value="all">
                      {semesterFilter === 'hk1'
                        ? `Tất cả Unit HK1 (${totalFilteredBySemesterAndDifficulty} câu)`
                        : semesterFilter === 'hk2'
                          ? `Tất cả Unit HK2 (${totalFilteredBySemesterAndDifficulty} câu)`
                          : `Tất cả Unit Lớp ${activeGrade} (${totalFilteredBySemesterAndDifficulty} câu)`}
                    </option>
                    {unitDropdownOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} ({opt.count} câu)
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              {/* Difficulty Filter */}
              <div className="md:col-span-4 flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap shrink-0">
                  Độ khó:
                </span>
                <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100 flex-1">
                  {(
                    [
                      { value: 'all', label: 'Tất cả' },
                      { value: 1, label: 'Dễ' },
                      { value: 2, label: 'Vừa' },
                      { value: 3, label: 'Khó' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setDifficultyFilter(opt.value);
                      }}
                      className={`flex-1 px-2 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                        difficultyFilter === opt.value
                          ? 'bg-amber-400 text-amber-950 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 3: Session Length + Sort + Quick Combined Mix Launch */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                {/* Session Length */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                    Số câu / lượt:
                  </span>
                  <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-slate-100">
                    {(
                      [
                        { value: 10, label: '10 câu' },
                        { value: 15, label: '15 câu' },
                        { value: 'all', label: 'Tất cả' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSessionLimit(opt.value);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                          sessionLimit === opt.value
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort Mode */}
                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <select
                    aria-label="Sắp xếp dạng bài"
                    value={sortMode}
                    onChange={(e) => {
                      soundService.playClick();
                      setSortMode(e.target.value as SkillSortMode);
                    }}
                    className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-white px-2.5 py-1 text-xs font-extrabold text-slate-700 cursor-pointer focus:outline-none focus:border-[#0284C7]"
                  >
                    <option value="default">Sắp xếp: Mặc định</option>
                    <option value="weakest">Ưu tiên dạng yếu nhất</option>
                    <option value="mistakes">Nhiều câu sai nhất</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-600">
                <span className="tabular-nums">
                  <strong className="text-slate-900">
                    {primaryCategories.length + selfReviewCategories.length}
                  </strong>{' '}
                  dạng ·{' '}
                  <strong className="text-slate-900">{combinedFilteredQuestionIds.length}</strong> câu
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setSemesterFilter('all');
                      setUnitFilter('all');
                      setDifficultyFilter('all');
                      setGroupFilter('all');
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                  >
                    Xóa lọc
                  </button>
                )}

                {combinedFilteredQuestionIds.length > 0 && (
                  <button
                    type="button"
                    onClick={launchCombinedMix}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer whitespace-nowrap transition-opacity hover:opacity-95 inline-flex items-center gap-1.5 tabular-nums ${
                      practiceMode === 'timed' ? 'bg-amber-500' : activeAccentBg
                    }`}
                  >
                    {practiceMode === 'timed' ? (
                      <Timer className="w-3.5 h-3.5" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {practiceMode === 'timed'
                      ? `Thi tổng hợp (${Math.min(combinedFilteredQuestionIds.length, sessionLimit === 'all' ? combinedFilteredQuestionIds.length : sessionLimit)} câu)`
                      : `Luyện tổng hợp (${Math.min(combinedFilteredQuestionIds.length, sessionLimit === 'all' ? combinedFilteredQuestionIds.length : sessionLimit)} câu)`}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Timed Mode Context Strip */}
          {practiceMode === 'timed' && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
              <div className="inline-flex items-center gap-2">
                <Timer className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Đang bật <strong>Chế độ Thử thách bấm giờ</strong>: đồng hồ đếm ngược như thi thật, nộp bài mới xem đáp án và nhận bảng phân tích kỹ năng yếu.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setPracticeMode('practice');
                }}
                className="text-amber-800 hover:underline font-extrabold cursor-pointer whitespace-nowrap"
              >
                Về Luyện thường
              </button>
            </div>
          )}

          {/* Empty Filter State */}
          {primaryCategories.length === 0 && selfReviewCategories.length === 0 ? (
            <div className="quest-card p-8 text-center space-y-2.5">
              <div className="text-base font-extrabold text-slate-800">
                Chưa có dạng bài nào khớp bộ lọc hiện tại
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-500">
                Thử chuyển độ khó về “Tất cả”, mở lại cả năm hoặc chọn nguồn “Tất cả” để xem đầy đủ câu hỏi.
              </p>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setGroupFilter('all');
                  setSemesterFilter('all');
                  setUnitFilter('all');
                  setDifficultyFilter('all');
                }}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm"
              >
                Xem tất cả dạng bài
              </button>
            </div>
          ) : (
            <>
              {/* Primary Auto-Graded Skill Cards Grid */}
              {primaryCategories.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                  {primaryCategories.map((cat) => {
                    const stats = categoryStats[cat.id];
                    const ids = stats?.ids || [];
                    const mistakeIds = stats?.mistakeIds || [];
                    const dueSrsIds = stats?.dueSrsIds || [];
                    const launchCount =
                      sessionLimit === 'all' ? ids.length : Math.min(ids.length, sessionLimit);
                    const timedMinutes = computeTimedMinutes(
                      launchCount,
                      cat.recommendedMinutesPer10,
                    );
                    const tierVisual = getTierVisual(stats.tier);
                    const isWeakCard = stats.tier === 'weak';

                    return (
                      <div
                        key={cat.id}
                        className={`quest-card p-4 flex flex-col justify-between gap-3 ${
                          isWeakCard ? 'border-rose-200/90' : ''
                        }`}
                      >
                        <div className="space-y-2">
                          {/* Icon + Mastery Tier Status */}
                          <div className="flex items-start justify-between gap-2">
                            <div
                              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.accent} flex items-center justify-center shadow-sm shrink-0`}
                            >
                              {renderSkillIcon(cat.iconKey)}
                            </div>

                            <div className="text-right min-w-0 space-y-0.5">
                              <div
                                className={`text-xs font-extrabold inline-flex items-center justify-end gap-1 ${tierVisual.textClass}`}
                              >
                                {stats.tier === 'master' ? (
                                  <Award className="w-3.5 h-3.5 shrink-0" />
                                ) : stats.tier === 'proficient' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                ) : stats.tier === 'weak' ? (
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                ) : stats.tier === 'growing' ? (
                                  <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                ) : null}
                                <span>{stats.tierLabelVi}</span>
                              </div>

                              {!isGrade5 && sourceBank === 'OFFICIAL' && cat.officialPartsVi && (
                                <div className="text-[11px] font-bold text-slate-500 truncate">
                                  {cat.officialPartsVi}
                                </div>
                              )}
                            </div>
                          </div>

                          <h2 className="text-base font-display font-extrabold text-slate-900 leading-snug">
                            {cat.titleVi}
                          </h2>
                          <p className="text-xs font-medium text-slate-600 leading-relaxed line-clamp-2">
                            {cat.descriptionVi}
                          </p>

                          {/* Detailed Mastery Metrics: Accuracy + Coverage + Mistakes */}
                          <div className="pt-1 space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
                              <span
                                className={
                                  stats.accuracyPct === null
                                    ? 'text-slate-500'
                                    : stats.accuracyPct >= 80
                                      ? 'text-emerald-700 font-extrabold'
                                      : stats.accuracyPct >= 65
                                        ? 'text-[#0284C7] font-extrabold'
                                        : 'text-rose-700 font-extrabold'
                                }
                              >
                                {stats.accuracyPct !== null
                                  ? `Chính xác ${stats.accuracyPct}%`
                                  : 'Chưa có lượt làm'}
                              </span>
                              <span className="text-slate-600">
                                Đúng {stats.uniqueCorrectCount}/{stats.totalCount} câu
                              </span>
                            </div>

                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${tierVisual.barClass}`}
                                style={{ width: `${stats.coveragePct}%` }}
                              />
                            </div>

                            {mistakeIds.length > 0 && canUseMistakes && (
                              <button
                                type="button"
                                onClick={() =>
                                  launchCategory(cat, {
                                    customIds: mistakeIds,
                                    isMistakeDrill: true,
                                  })
                                }
                                className="text-xs font-extrabold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer tabular-nums"
                              >
                                <RotateCcw className="w-3 h-3 shrink-0" />
                                <span>
                                  Ôn {mistakeIds.length} câu sai
                                  {dueSrsIds.length > 0 ? ` · ${dueSrsIds.length} đến hạn` : ''}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Card Footer: Primary Launch + Strategy Tip Trigger */}
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => launchCategory(cat)}
                            className={`btn-3d flex-1 py-2 text-xs sm:text-sm tabular-nums ${activeBtnClass}`}
                          >
                            {practiceMode === 'timed' ? (
                              <>
                                <Timer className="w-3.5 h-3.5" />
                                <span>
                                  Thi {launchCount} câu · {timedMinutes}p
                                </span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                <span>
                                  {launchCount < ids.length
                                    ? `Luyện ${launchCount}/${ids.length} câu`
                                    : `Luyện ngay (${ids.length} câu)`}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              soundService.playClick();
                              setActiveTipCategory(cat);
                            }}
                            title={`Xem mẹo làm bài: ${cat.titleVi}`}
                            aria-label={`Xem mẹo làm bài cho dạng ${cat.titleVi}`}
                            className="min-h-[38px] px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-700 hover:text-amber-900 text-xs font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer shrink-0 transition-colors"
                          >
                            <Lightbulb className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>Mẹo</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Dedicated 2-Column Strip for Self-Review Official Parts (Grade 4 HK1) */}
              {selfReviewCategories.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-xs font-extrabold text-amber-800">
                    Dạng tự đối chiếu · Đề cương HK1 (luyện tập tự kiểm tra, không trừ điểm)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selfReviewCategories.map((cat) => {
                      const ids = categoryStats[cat.id]?.ids || [];
                      return (
                        <div
                          key={cat.id}
                          className="rounded-2xl bg-amber-50/60 border border-amber-200/90 p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.accent} flex items-center justify-center shadow-sm shrink-0`}
                            >
                              {renderSkillIcon(cat.iconKey)}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-amber-800">
                                {cat.officialPartsVi}
                              </div>
                              <h3 className="text-sm sm:text-base font-display font-extrabold text-slate-900 truncate">
                                {cat.titleVi}
                              </h3>
                              <p className="text-xs font-medium text-slate-600 line-clamp-1">
                                {cat.descriptionVi}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setActiveTipCategory(cat);
                              }}
                              aria-label={`Xem mẹo làm bài cho dạng ${cat.titleVi}`}
                              className="min-h-[36px] px-2.5 py-2 rounded-xl border border-amber-200 bg-white hover:bg-amber-100/70 text-amber-900 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                              <span>Mẹo</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => launchCategory(cat, { forceTimed: false })}
                              className="btn-3d btn-3d-orange px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
                            >
                              <Play className="w-3.5 h-3.5" />
                              {cat.id === 'image-numbering-review'
                                ? 'Mở 16 tranh'
                                : `Luyện (${ids.length} câu)`}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Primary-School Strategy Tips Modal */}
      {activeTipCategory && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="skill-tip-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveTipCategory(null);
          }}
        >
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${activeTipCategory.accent} flex items-center justify-center shadow-sm shrink-0`}
                >
                  {renderSkillIcon(activeTipCategory.iconKey)}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-amber-300 inline-flex items-center gap-1">
                    <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                    Mẹo làm bài chuẩn tiểu học · Lớp {activeGrade}
                  </div>
                  <h3
                    id="skill-tip-modal-title"
                    className="font-display text-base sm:text-lg font-extrabold leading-tight truncate"
                  >
                    {activeTipCategory.titleVi}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTipCategory(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                aria-label="Đóng mẹo làm bài"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: 3 Bite-Sized Rules + Quick Example */}
            <div className="p-5 space-y-4">
              <ol className="space-y-2.5">
                {activeTipCategory.tipsVi.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm font-semibold text-slate-700 leading-relaxed"
                  >
                    <span className="w-6 h-6 rounded-lg bg-sky-100 text-[#0284C7] font-display font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ol>

              <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-amber-950 leading-relaxed">
                {activeTipCategory.exampleCueVi}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTipCategory(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  Đóng
                </button>
                {(categoryStats[activeTipCategory.id]?.totalCount || 0) > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const target = activeTipCategory;
                        setActiveTipCategory(null);
                        launchCategory(target, { forceTimed: false });
                      }}
                      className="btn-3d btn-3d-sky px-3.5 py-2 text-xs sm:text-sm"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Luyện thường ngay
                    </button>
                    {!activeTipCategory.includeReview && (
                      <button
                        type="button"
                        onClick={() => {
                          const target = activeTipCategory;
                          setActiveTipCategory(null);
                          launchCategory(target, { forceTimed: true });
                        }}
                        className="btn-3d btn-3d-orange px-3.5 py-2 text-xs sm:text-sm"
                      >
                        <Timer className="w-3.5 h-3.5" />
                        Thử thách bấm giờ
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {lockedBankPromptTitle && (
        <GuestLockedFeatureModal
          featureTitle={lockedBankPromptTitle}
          onClose={() => setLockedBankPromptTitle(null)}
        />
      )}
    </div>
  );
};
