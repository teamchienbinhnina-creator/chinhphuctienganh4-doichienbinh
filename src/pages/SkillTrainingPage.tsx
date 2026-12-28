import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Clock,
  Edit3,
  GitCompareArrows,
  Grid2x2Check,
  Headphones,
  Image as ImageIcon,
  Languages,
  Layers,
  ListChecks,
  Lock,
  Play,
  Puzzle,
  RotateCcw,
  Sparkles,
  Type,
} from 'lucide-react';
import type { AppRoute, QuestionType } from '../types/curriculum';
import { getLiveReviewOfficialQuestions } from '../data/officialQuestions';
import {
  getLiveExtendedQuestionsForGrade,
  getLiveOfficialQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { getUnitDisplayLabel, getUnitShortLabel } from '../data/workbookBank';
import { ALL_G4_UNIT_IDS, ALL_G5_UNIT_IDS } from '../types/admin';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { GuestLockedFeatureModal } from '../components/GuestLockedFeatureModal';
import { soundService } from '../services/soundService';

interface SkillTrainingPageProps {
  onNavigate: (route: AppRoute) => void;
}

type SkillGroupId = 'all' | 'vocab' | 'grammar' | 'reading-listening' | 'visual-time' | 'mistakes';
type SessionLimit = 10 | 15 | 'all';

interface SkillCategory {
  id: string;
  group: Exclude<SkillGroupId, 'all' | 'mistakes'>;
  titleVi: string;
  officialPartsVi?: string;
  descriptionVi: string;
  types: QuestionType[];
  icon: React.ReactNode;
  accent: string;
  includeReview?: boolean;
  extendedOnly?: boolean;
  allowShuffle: boolean;
}

const SKILL_GROUP_TABS: Array<{ id: Exclude<SkillGroupId, 'mistakes'>; label: string }> = [
  { id: 'all', label: 'Tất cả dạng' },
  { id: 'vocab', label: 'Từ vựng & Chính tả' },
  { id: 'grammar', label: 'Ngữ pháp & Câu' },
  { id: 'reading-listening', label: 'Đọc & Nghe' },
  { id: 'visual-time', label: 'Đồng hồ & Tranh' },
];

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'listening-skills',
    group: 'reading-listening',
    titleVi: 'Luyện Nghe & Chép chính tả',
    descriptionVi: 'Nghe giọng đọc chuẩn (1x / 0.78x) để chọn đáp án hoặc điền cụm từ nghe được.',
    types: ['ListeningChoice', 'ListeningDictation'],
    icon: <Headphones className="w-5 h-5 text-white" />,
    accent: 'from-[#9333EA] to-[#6B21A8]',
    extendedOnly: true,
    allowShuffle: true,
  },
  {
    id: 'multiple-choice',
    group: 'grammar',
    titleVi: 'Trắc nghiệm & Từ khác loại',
    officialPartsVi: 'Phần 7, 9, 25',
    descriptionVi: 'Chọn đáp án đúng theo ngữ cảnh và tìm từ khác nhóm chủ đề.',
    types: ['MultipleChoice', 'MultipleAcceptedChoice'],
    icon: <CheckSquare className="w-5 h-5 text-white" />,
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    allowShuffle: true,
  },
  {
    id: 'word-reorder',
    group: 'grammar',
    titleVi: 'Sắp xếp từ thành câu',
    officialPartsVi: 'Phần 2, 13, 14',
    descriptionVi: 'Ghép các thẻ từ thành câu hỏi và câu trả lời đúng trật tự ngữ pháp.',
    types: ['WordReorder'],
    icon: <ListChecks className="w-5 h-5 text-white" />,
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    allowShuffle: true,
  },
  {
    id: 'letter-reorder',
    group: 'vocab',
    titleVi: 'Ghép chữ cái thành từ',
    officialPartsVi: 'Phần 1, 19',
    descriptionVi: 'Kéo thả hoặc nhấn chọn các chữ cái để viết đúng chính tả từ vựng.',
    types: ['LetterReorder'],
    icon: <Puzzle className="w-5 h-5 text-white" />,
    accent: 'from-[#FB923C] to-[#EA580C]',
    allowShuffle: true,
  },
  {
    id: 'clock-skills',
    group: 'visual-time',
    titleVi: 'Đọc giờ & Kéo kim đồng hồ',
    officialPartsVi: 'Phần 4, 5',
    descriptionVi: 'Xem đồng hồ viết giờ bằng tiếng Anh và kéo xoay kim giờ, kim phút.',
    types: ['ClockReading', 'ClockSetting'],
    icon: <Clock className="w-5 h-5 text-white" />,
    accent: 'from-[#38BDF8] to-[#0284C7]',
    allowShuffle: true,
  },
  {
    id: 'fill-missing',
    group: 'vocab',
    titleVi: 'Điền chữ cái & Điền was/were',
    officialPartsVi: 'Phần 6, 8, 23',
    descriptionVi: 'Điền chữ cái còn thiếu trong từ và chọn was / were theo ngữ cảnh.',
    types: ['FillMissingLetters', 'FillBlank'],
    icon: <Type className="w-5 h-5 text-white" />,
    accent: 'from-[#22C55E] to-[#15803D]',
    allowShuffle: true,
  },
  {
    id: 'translation',
    group: 'grammar',
    titleVi: 'Dịch câu sang Tiếng Anh',
    officialPartsVi: 'Phần 3',
    descriptionVi: 'Tập viết câu tiếng Anh tự nhiên, chấp nhận cả dạng viết tắt chuẩn.',
    types: ['Translation'],
    icon: <Languages className="w-5 h-5 text-white" />,
    accent: 'from-[#EC4899] to-[#BE185D]',
    allowShuffle: true,
  },
  {
    id: 'reading-all',
    group: 'reading-listening',
    titleVi: 'Đọc hiểu & Điền đoạn văn',
    officialPartsVi: 'Phần 11, 16, 17',
    descriptionVi: 'Đọc đoạn văn ngắn để trả lời câu hỏi, điền chỗ trống và chọn Đúng/Sai.',
    types: ['ReadingComprehension', 'ReadingTrueFalse', 'MultipleBlanks'],
    icon: <BookOpen className="w-5 h-5 text-white" />,
    accent: 'from-[#14B8A6] to-[#0F766E]',
    allowShuffle: false,
  },
  {
    id: 'image-tasks',
    group: 'visual-time',
    titleVi: 'Xem tranh điền từ & Đúng/Sai',
    officialPartsVi: 'Phần 10, 24',
    descriptionVi: 'Quan sát tranh minh họa để hoàn thành câu hoặc chọn Đúng (✓) / Sai (×).',
    types: ['ImageCompletion', 'TrueFalse'],
    icon: <ImageIcon className="w-5 h-5 text-white" />,
    accent: 'from-[#06B6D4] to-[#0E7490]',
    allowShuffle: true,
  },
  {
    id: 'wordbank-form',
    group: 'vocab',
    titleVi: 'Điền từ cho sẵn & Chia danh từ',
    officialPartsVi: 'Phần 18, 21',
    descriptionVi: 'Chọn từ trong khung điền vào câu và chia danh từ số ít / số nhiều.',
    types: ['WordBankCompletion', 'WordForm'],
    icon: <Sparkles className="w-5 h-5 text-white" />,
    accent: 'from-[#8B5CF6] to-[#6D28D9]',
    allowShuffle: false,
  },
  {
    id: 'matching',
    group: 'grammar',
    titleVi: 'Đọc và nối cặp câu / hình ảnh',
    officialPartsVi: 'Phần 12 · Mở rộng',
    descriptionVi: 'Nối câu hỏi với câu trả lời hoặc từ vựng với hình ảnh tương ứng, chấm điểm từng cặp.',
    types: ['Matching'],
    icon: <GitCompareArrows className="w-5 h-5 text-white" />,
    accent: 'from-[#F59E0B] to-[#D97706]',
    allowShuffle: false,
  },
  {
    id: 'column-sort-highlight',
    group: 'vocab',
    titleVi: 'Phân loại âm/từ & Nhận diện từ',
    descriptionVi: 'Kéo thả phân loại từ theo nhóm phát âm, trọng âm, chủ điểm và chạm chọn từ trong câu.',
    types: ['ColumnSort', 'WordHighlight'],
    icon: <Layers className="w-5 h-5 text-white" />,
    accent: 'from-[#0D9488] to-[#0F766E]',
    extendedOnly: true,
    allowShuffle: true,
  },
  {
    id: 'error-correction',
    group: 'grammar',
    titleVi: 'Tìm và sửa lỗi sai',
    officialPartsVi: 'Phần 20',
    descriptionVi: 'Chạm vào từ sai trong câu rồi gõ từ đúng hoặc bỏ từ thừa.',
    types: ['ErrorCorrection'],
    icon: <Edit3 className="w-5 h-5 text-white" />,
    accent: 'from-[#F43F5E] to-[#BE123C]',
    allowShuffle: true,
  },
  {
    id: 'image-numbering-review',
    group: 'visual-time',
    titleVi: 'Ghép số vào 16 tranh',
    officialPartsVi: 'Phần 22 · Tự đối chiếu',
    descriptionVi: 'Đánh số thứ tự 1–16 vào 16 bức tranh từ vựng quen thuộc.',
    types: ['ImageNumbering'],
    icon: <Grid2x2Check className="w-5 h-5 text-white" />,
    accent: 'from-[#F97316] to-[#C2410C]',
    includeReview: true,
    allowShuffle: false,
  },
  {
    id: 'part15-self-review',
    group: 'grammar',
    titleVi: 'Điền is / isn’t / are / aren’t',
    officialPartsVi: 'Phần 15 · Tự đối chiếu',
    descriptionVi: 'Luyện chia động từ to be số ít và số nhiều theo tranh minh họa.',
    types: ['MultipleBlanks'],
    icon: <Layers className="w-5 h-5 text-white" />,
    accent: 'from-[#64748B] to-[#334155]',
    includeReview: true,
    allowShuffle: false,
  },
];

export const SkillTrainingPage: React.FC<SkillTrainingPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible, isGuestMode } = useAdmin();
  const { activeGrade } = useGrade();
  const canUseOfficialBank = isFeatureVisible('official-review');
  const canUseExtendedBank = isFeatureVisible('extended-practice');
  const canUseMistakes = isFeatureVisible('mistakes');
  const visibleUnits = useMemo(
    () => getUnitsForGrade(activeGrade).filter((u) => isUnitVisible(u.id)),
    [activeGrade, isUnitVisible]
  );
  const gradeUnitIds = activeGrade === 5 ? ALL_G5_UNIT_IDS : ALL_G4_UNIT_IDS;
  const visibleExtendedUnitIds = useMemo(
    () => gradeUnitIds.filter((id) => isUnitVisible(id)),
    [gradeUnitIds, isUnitVisible]
  );

  const [sourceBank, setSourceBank] = useState<'OFFICIAL' | 'EXTENDED'>(() =>
    !canUseOfficialBank && canUseExtendedBank ? 'EXTENDED' : 'OFFICIAL'
  );
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [groupFilter, setGroupFilter] = useState<SkillGroupId>('all');
  const [sessionLimit, setSessionLimit] = useState<SessionLimit>(10);
  const [lockedBankPromptTitle, setLockedBankPromptTitle] = useState<string | null>(null);

  useEffect(() => {
    if (sourceBank === 'OFFICIAL' && !canUseOfficialBank && canUseExtendedBank) {
      setSourceBank('EXTENDED');
    } else if (sourceBank === 'EXTENDED' && !canUseExtendedBank && canUseOfficialBank) {
      setSourceBank('OFFICIAL');
      if (!visibleUnits.some((u) => u.id === unitFilter)) setUnitFilter('all');
    }
  }, [sourceBank, canUseOfficialBank, canUseExtendedBank, unitFilter, visibleUnits]);

  useEffect(() => {
    if (unitFilter !== 'all' && !isUnitVisible(unitFilter)) {
      setUnitFilter('all');
    }
  }, [unitFilter, isUnitVisible]);

  const liveApprovedOfficial = useMemo(() => {
    void overlayVersion;
    return getLiveOfficialQuestionsForGrade(activeGrade).filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  const liveReviewOfficial = useMemo(() => {
    void overlayVersion;
    return activeGrade === 5
      ? []
      : getLiveReviewOfficialQuestions().filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  const liveApprovedExtended = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade).filter((q) => isUnitVisible(q.unitId));
  }, [overlayVersion, activeGrade, isUnitVisible]);

  // Personal mastery & unresolved mistake lookups
  const correctIdSet = useMemo(() => {
    const set = new Set<string>();
    progress.attemptsHistory.forEach((a) => {
      if (a.isCorrect) set.add(a.questionId);
    });
    return set;
  }, [progress.attemptsHistory]);

  const unresolvedMistakeSet = useMemo(() => {
    const set = new Set<string>();
    Object.values(progress.mistakes).forEach((m) => {
      if (!m.resolved) set.add(m.questionId);
    });
    return set;
  }, [progress.mistakes]);

  const visibleCategories = useMemo(
    () =>
      sourceBank === 'OFFICIAL'
        ? SKILL_CATEGORIES.filter((c) => !c.extendedOnly || activeGrade === 5)
        : SKILL_CATEGORIES.filter(
            (c) => !c.includeReview && (activeGrade === 5 || c.id !== 'image-tasks')
          ),
    [sourceBank, activeGrade]
  );

  const categoryStats = useMemo(() => {
    const map: Record<
      string,
      { ids: string[]; correctCount: number; mistakeIds: string[] }
    > = {};
    visibleCategories.forEach((cat) => {
      const pool =
        sourceBank === 'EXTENDED'
          ? liveApprovedExtended
          : cat.includeReview
            ? liveReviewOfficial
            : liveApprovedOfficial;
      const ids = pool
        .filter(
          (q) =>
            cat.types.includes(q.questionType) &&
            (unitFilter === 'all' || q.unitId === unitFilter)
        )
        .map((q) => q.id);

      let correctCount = 0;
      const mistakeIds: string[] = [];
      ids.forEach((id) => {
        if (correctIdSet.has(id)) correctCount += 1;
        if (unresolvedMistakeSet.has(id)) mistakeIds.push(id);
      });
      map[cat.id] = { ids, correctCount, mistakeIds };
    });
    return map;
  }, [
    unitFilter,
    sourceBank,
    visibleCategories,
    correctIdSet,
    unresolvedMistakeSet,
    liveApprovedExtended,
    liveApprovedOfficial,
    liveReviewOfficial,
  ]);

  const unitCounts = useMemo(() => {
    const pool =
      sourceBank === 'EXTENDED'
        ? liveApprovedExtended
        : [...liveApprovedOfficial, ...liveReviewOfficial];
    const map: Record<string, number> = { all: pool.length };
    pool.forEach((q) => {
      map[q.unitId] = (map[q.unitId] || 0) + 1;
    });
    return map;
  }, [sourceBank, liveApprovedExtended, liveApprovedOfficial, liveReviewOfficial]);

  const categoriesWithMistakesCount = useMemo(
    () =>
      visibleCategories.filter(
        (c) => (categoryStats[c.id]?.mistakeIds.length || 0) > 0
      ).length,
    [visibleCategories, categoryStats]
  );

  const filteredByGroup = useMemo(() => {
    return visibleCategories.filter((cat) => {
      const stats = categoryStats[cat.id];
      if (!stats || stats.ids.length === 0) return false;
      if (groupFilter === 'all') return true;
      if (groupFilter === 'mistakes') return stats.mistakeIds.length > 0;
      return cat.group === groupFilter;
    });
  }, [visibleCategories, categoryStats, groupFilter]);

  const primaryCategories = useMemo(
    () => filteredByGroup.filter((c) => !c.includeReview),
    [filteredByGroup]
  );

  const selfReviewCategories = useMemo(
    () => filteredByGroup.filter((c) => c.includeReview),
    [filteredByGroup]
  );

  const emptyUnitCategories = useMemo(() => {
    if (groupFilter !== 'all') return [];
    return visibleCategories.filter((cat) => (categoryStats[cat.id]?.ids.length || 0) === 0);
  }, [visibleCategories, categoryStats, groupFilter]);

  const selectedUnitMeta = useMemo(
    () => visibleUnits.find((u) => u.id === unitFilter),
    [visibleUnits, unitFilter]
  );

  const combinedUnitQuestionIds = useMemo(() => {
    if (unitFilter === 'all') return [];
    const seen = new Set<string>();
    const ids: string[] = [];
    primaryCategories.forEach((cat) => {
      (categoryStats[cat.id]?.ids || []).forEach((id) => {
        if (!seen.has(id)) {
          seen.add(id);
          ids.push(id);
        }
      });
    });
    return ids;
  }, [primaryCategories, categoryStats, unitFilter]);

  // Select smart subset when sessionLimit < ids.length (prioritize unresolved mistakes & unanswered first)
  const pickQuestionIds = (ids: string[], allowShuffle: boolean): string[] => {
    if (sessionLimit === 'all' || ids.length <= sessionLimit) return ids;
    if (!allowShuffle) {
      // Preserve passage / grouped order for reading & matching tasks
      return ids.slice(0, sessionLimit);
    }
    const mistakes: string[] = [];
    const unanswered: string[] = [];
    const mastered: string[] = [];
    ids.forEach((id) => {
      if (unresolvedMistakeSet.has(id)) mistakes.push(id);
      else if (!correctIdSet.has(id)) unanswered.push(id);
      else mastered.push(id);
    });
    const shuffleArr = (arr: string[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    return [...shuffleArr(mistakes), ...shuffleArr(unanswered), ...shuffleArr(mastered)].slice(
      0,
      sessionLimit
    );
  };

  const launchCategory = (cat: SkillCategory, customIds?: string[], isMistakeDrill = false) => {
    const stats = categoryStats[cat.id];
    const baseIds = customIds || stats?.ids || [];
    if (baseIds.length === 0) return;

    const chosenIds = isMistakeDrill ? baseIds : pickQuestionIds(baseIds, cat.allowShuffle);
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `skill-${sourceBank.toLowerCase()}-${cat.id}-${unitFilter}-${isMistakeDrill ? 'mistakes' : sessionLimit}`,
      title: isMistakeDrill ? `Sửa câu sai: ${cat.titleVi}` : `Luyện dạng: ${cat.titleVi}`,
      subtitle: isMistakeDrill
        ? 'Làm đúng lại các câu sai để nhận +5 XP mỗi câu!'
        : sourceBank === 'OFFICIAL'
          ? activeGrade === 5
            ? `${cat.titleVi} · Chuẩn SGK Tiếng Anh 5 Global Success`
            : `${cat.officialPartsVi || 'Đề cương HK1'} · Nguồn Đề cương chính thức`
          : `${cat.titleVi} · Nguồn Mở rộng SGK Lớp ${activeGrade}`,
      sourceMode: isMistakeDrill ? 'MISTAKES' : sourceBank === 'OFFICIAL' ? 'SKILL' : 'EXTENDED',
      questionIds: chosenIds,
      forceRestart: true,
      shuffleQuestions: isMistakeDrill ? true : cat.allowShuffle,
      returnTo: 'skill-training',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Compact Header + Source Switcher */}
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
            Luyện theo dạng bài
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            Chọn nguồn câu hỏi, nhóm kỹ năng và số câu mỗi lượt để rèn chắc từng dạng bài thi.
          </p>
        </div>

        {/* Source Switcher (strictly respects Official / Extended permissions) */}
        <div className="flex items-center gap-1 p-1 bg-white rounded-2xl border-2 border-slate-200">
          {(canUseOfficialBank || isGuestMode) && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                if (!canUseOfficialBank) {
                  setLockedBankPromptTitle(
                    activeGrade === 5 ? 'Ôn Thi & Đề Kiểm Tra Lớp 5' : 'Ôn Đề Cương HK1 (25 Phần)'
                  );
                  return;
                }
                setSourceBank('OFFICIAL');
                if (unitFilter === 'review') setUnitFilter('all');
                if (groupFilter === 'mistakes') setGroupFilter('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                sourceBank === 'OFFICIAL' && canUseOfficialBank
                  ? 'bg-[#0284C7] text-white'
                  : !canUseOfficialBank
                    ? 'text-slate-500 bg-slate-50 hover:bg-sky-50'
                    : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {!canUseOfficialBank && <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />}
              {activeGrade === 5 ? 'Ôn tập Lớp 5' : 'Đề cương'} ({liveApprovedOfficial.length})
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
                if (groupFilter === 'mistakes') setGroupFilter('all');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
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
              ? activeGrade === 5
                ? 'Cả nguồn Ôn tập Lớp 5 và Mở rộng SGK đang dành riêng cho Thành viên. Em có thể đăng ký thành viên hoặc quay lại Trang chủ học các khu vực đang mở nhé!'
                : 'Cả nguồn Đề cương HK1 và Mở rộng SGK đang dành riêng cho Thành viên. Em có thể đăng ký thành viên hoặc quay lại Trang chủ học các khu vực đang mở nhé!'
              : activeGrade === 5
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

      {/* Unified Compact Control Bar: Row 1 = Skill Group + Session Limit; Row 2 = Unit Filter */}
      <div className="bg-white p-3 rounded-2xl border-2 border-slate-200 space-y-2.5">
        {/* Row 1: Skill Group Tabs + Question Count per Turn */}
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
                      ? sourceBank === 'EXTENDED'
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[#0284C7] text-white'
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

          {/* Session Length Selector */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Số câu / lượt:</span>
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
        </div>

        {/* Row 2: Compact Unit Filter + Quick Unit Launch */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setUnitFilter('all');
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                unitFilter === 'all'
                  ? sourceBank === 'EXTENDED'
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              Tất cả Unit
            </button>
            {sourceBank === 'OFFICIAL'
              ? visibleUnits.map((u) => {
                  const count = unitCounts[u.id] || 0;
                  const active = unitFilter === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      title={`Unit ${u.number}: ${u.title} (${count} câu)`}
                      onClick={() => {
                        soundService.playClick();
                        setUnitFilter(u.id);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                        active
                          ? 'bg-[#0284C7] text-white'
                          : count === 0
                            ? 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                            : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      U{u.number}
                    </button>
                  );
                })
              : visibleExtendedUnitIds.map((uid) => {
                  const count = unitCounts[uid] || 0;
                  const active = unitFilter === uid;
                  const shortText = uid.startsWith('unit-')
                    ? `U${uid.replace('unit-', '')}`
                    : getUnitShortLabel(uid);
                  return (
                    <button
                      key={uid}
                      type="button"
                      title={`${getUnitDisplayLabel(uid)} (${count} câu)`}
                      onClick={() => {
                        soundService.playClick();
                        setUnitFilter(uid);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                        active
                          ? 'bg-[#7C3AED] text-white'
                          : count === 0
                            ? 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                            : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
                      }`}
                    >
                      {shortText}
                    </button>
                  );
                })}
          </div>

          <div className="flex items-center gap-2.5 text-xs font-bold text-slate-600">
            <span className="tabular-nums">
              {selectedUnitMeta
                ? `Unit ${selectedUnitMeta.number}: ${selectedUnitMeta.title} · `
                : unitFilter !== 'all'
                  ? `${getUnitDisplayLabel(unitFilter)} · `
                  : ''}
              <strong className="text-slate-900">
                {primaryCategories.length + selfReviewCategories.length}
              </strong>{' '}
              dạng bài
            </span>
            {combinedUnitQuestionIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const chosen = pickQuestionIds(combinedUnitQuestionIds, true);
                  soundService.playClick();
                  onNavigate({
                    page: 'practice',
                    sessionKey: `skill-unit-all-${sourceBank.toLowerCase()}-${unitFilter}-${sessionLimit}`,
                    title: selectedUnitMeta
                      ? `Luyện tổng hợp Unit ${selectedUnitMeta.number}: ${selectedUnitMeta.title}`
                      : `Luyện tổng hợp ${getUnitDisplayLabel(unitFilter)}`,
                    subtitle:
                      sourceBank === 'OFFICIAL'
                        ? 'Tổng hợp các dạng bài trong Đề cương chính thức'
                        : `Tổng hợp các dạng bài trong Mở rộng & Bài tập Global Success ${activeGrade}`,
                    sourceMode: sourceBank === 'OFFICIAL' ? 'SKILL' : 'EXTENDED',
                    questionIds: chosen,
                    forceRestart: true,
                    shuffleQuestions: true,
                    returnTo: 'skill-training',
                  });
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold text-white cursor-pointer whitespace-nowrap transition-opacity hover:opacity-95 tabular-nums ${
                  sourceBank === 'EXTENDED' ? 'bg-[#7C3AED]' : 'bg-[#0284C7]'
                }`}
              >
                Luyện nhanh ({Math.min(combinedUnitQuestionIds.length, sessionLimit === 'all' ? combinedUnitQuestionIds.length : sessionLimit)} câu)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty filter state */}
      {primaryCategories.length === 0 && selfReviewCategories.length === 0 ? (
        <div className="quest-card p-8 text-center space-y-2.5">
          <div className="text-base font-extrabold text-slate-800">
            Chưa có dạng bài nào khớp bộ lọc hiện tại
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Thử chuyển về “Tất cả dạng” hoặc “Tất cả Unit” để xem đầy đủ các dạng bài luyện tập.
          </p>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setGroupFilter('all');
              setUnitFilter('all');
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
                const correctCount = stats?.correctCount || 0;
                const mistakeIds = stats?.mistakeIds || [];
                const pct = ids.length > 0 ? Math.round((correctCount / ids.length) * 100) : 0;
                const launchCount =
                  sessionLimit === 'all' ? ids.length : Math.min(ids.length, sessionLimit);

                return (
                  <div
                    key={cat.id}
                    className="quest-card p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      {/* Icon + Real Progress (no repeated total count!) */}
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.accent} flex items-center justify-center shadow-sm shrink-0`}
                        >
                          {cat.icon}
                        </div>
                        <div className="text-right min-w-0">
                          {correctCount > 0 ? (
                            <div
                              className={`text-xs font-extrabold tabular-nums inline-flex items-center gap-1 ${
                                pct === 100 ? 'text-emerald-600' : 'text-[#0284C7]'
                              }`}
                            >
                              {pct === 100 && <CheckCircle2 className="w-3.5 h-3.5" />}
                              Đã đúng {correctCount}/{ids.length}
                            </div>
                          ) : (
                            <div className="text-xs font-bold text-slate-600">Chưa luyện</div>
                          )}
                          {sourceBank === 'OFFICIAL' && cat.officialPartsVi && (
                            <div className="text-xs font-bold text-slate-600 truncate">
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

                      {/* Slim Mastery Progress Bar */}
                      <div className="pt-0.5 space-y-1">
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              pct === 100
                                ? 'bg-emerald-500'
                                : sourceBank === 'EXTENDED'
                                  ? 'bg-[#7C3AED]'
                                  : 'bg-[#0284C7]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {mistakeIds.length > 0 && canUseMistakes && (
                          <button
                            type="button"
                            onClick={() => launchCategory(cat, mistakeIds, true)}
                            className="text-xs font-extrabold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer tabular-nums"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Ôn lại {mistakeIds.length} câu sai ở dạng này
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => launchCategory(cat)}
                      className={`btn-3d w-full py-2 text-xs sm:text-sm tabular-nums ${
                        sourceBank === 'EXTENDED' ? 'btn-3d-purple' : 'btn-3d-sky'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      {launchCount < ids.length
                        ? `Luyện ${launchCount}/${ids.length} câu`
                        : `Luyện ngay (${ids.length} câu)`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Dedicated 2-Column Strip for Self-Review Official Parts (Zero Orphan Cards!) */}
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
                          {cat.icon}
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

                      <button
                        type="button"
                        onClick={() => launchCategory(cat)}
                        className="btn-3d btn-3d-orange px-3.5 py-2 text-xs whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {cat.id === 'image-numbering-review'
                          ? 'Mở 16 tranh'
                          : `Luyện (${ids.length} câu)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Compact single-line summary for 0-question categories when filtering by Unit */}
      {emptyUnitCategories.length > 0 && (
        <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-500">
          Chưa có câu ở Unit đã chọn ({emptyUnitCategories.length} dạng):{' '}
          <span className="text-slate-600">
            {emptyUnitCategories.map((c) => c.titleVi).join(' · ')}
          </span>
        </div>
      )}
        </>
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
