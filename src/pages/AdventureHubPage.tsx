import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Gamepad2,
  Headphones,
  Layers,
  Lock,
  Map,
  NotebookPen,
  Play,
  Settings,
  Sparkles,
  Swords,
  UserCheck,
} from 'lucide-react';
import { getUnitGrade, type AppRoute } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import {
  G5_HERO_BANNER_IMAGE,
  G5_PORTAL_ISLAND_IMAGES,
  GENERATED_IMAGES,
  HUB_SECTION_IMAGES,
  PORTAL_ISLAND_IMAGES,
} from '../data/assets';
import { getAllPhonicsBankQuestions } from '../data/phonicsStudioData';
import { OFFICIAL_PARTS } from '../data/parts';
import { MOCK_EXAMS } from '../data/mockExams';
import {
  getGradeMeta,
  getLiveExtendedQuestionsForGrade,
  getLiveOfficialQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import {
  ACHIEVEMENT_CATALOG,
  DAILY_QUEST_CATALOG,
  INVENTORY_CATALOG,
  getCompletedOfficialPartsCount,
  getUniqueExtendedCorrectCount,
} from '../data/gamificationCatalog';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { PetBadge } from '../components/AvatarPetArt';
import { IslandPortalArt, type PortalIslandVariant } from '../components/IslandPortalArt';
import { PWAInstallSection } from '../components/PWAInstallUI';
import { TodayStudyRoadmapCard } from '../components/TodayStudyRoadmapCard';
import { soundService } from '../services/soundService';

interface AdventureHubPageProps {
  onNavigate: (route: AppRoute) => void;
  previewAsGuest?: boolean;
  onLockedFeatureClick?: (featureId: SiteFeatureId, featureTitle: string) => void;
}

interface CoreLearningGate {
  id: SiteFeatureId;
  group: 'foundation' | 'exam';
  gateTag: string;
  title: string;
  countLabel: string;
  purposeLine: string;
  progressPercent: number;
  accentText: string;
  progressBarColor: string;
  footerLeftText: string;
  cornerIcon: React.ReactNode;
  portalVariant?: PortalIslandVariant;
  imageUrl?: string;
  fallbackGradient: string;
  route: AppRoute;
}

interface PlayAndNotebookItem {
  id: SiteFeatureId;
  title: string;
  meta: string;
  description: string;
  image: string;
  imagePositionClass?: string;
  accentText: string;
  hoverTitleClass: string;
  hoverBorderClass: string;
  badgeBgClass: string;
  progressBarColor: string;
  progressPercent?: number;
  footerNote?: string;
  ctaLabel: string;
  needsAttention?: boolean;
  isCleanState?: boolean;
  fallbackGradient: string;
  icon: React.ReactNode;
  route: AppRoute;
}

export const AdventureHubPage: React.FC<AdventureHubPageProps> = ({
  onNavigate,
  previewAsGuest = false,
  onLockedFeatureClick,
}) => {
  const { progress, claimDailyQuest } = useGame();
  const {
    user,
    currentStudent,
    isGuestMode,
    isFeatureVisible,
    isUnitVisible,
    siteConfig,
    overlayVersion,
  } = useAdmin();
  const { activeGrade, availableGrades, canSwitchGrade, setActiveGrade } = useGrade();
  const isGrade5 = activeGrade === 5;
  const gradeMeta = getGradeMeta(activeGrade);
  const gradeUnits = useMemo(() => getUnitsForGrade(activeGrade), [activeGrade]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [dailyBonusDrawerOpen, setDailyBonusDrawerOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const lvl = getLevelInfo(previewAsGuest ? 0 : progress.xp);

  const studentDisplayName =
    currentStudent?.fullName || user?.displayName || 'Chiến binh Đội Chiến binh';
  const studentClassLabel = currentStudent?.className || `Lớp ${activeGrade}`;

  const effectiveGuestMode = previewAsGuest || isGuestMode;
  const hiddenFeaturesSet = useMemo(
    () => new Set(Array.isArray(siteConfig.hiddenFeatures) ? siteConfig.hiddenFeatures : []),
    [siteConfig.hiddenFeatures]
  );
  const guestAllowedSet = useMemo(
    () =>
      new Set(
        Array.isArray(siteConfig.guestAllowedFeatures) ? siteConfig.guestAllowedFeatures : []
      ),
    [siteConfig.guestAllowedFeatures]
  );

  const effectiveIsFeatureVisible = (featureId: SiteFeatureId) =>
    previewAsGuest ? guestAllowedSet.has(featureId) : isFeatureVisible(featureId);

  const shouldDisplayFeatureOnHub = (featureId: SiteFeatureId) => {
    if (effectiveGuestMode) {
      return !hiddenFeaturesSet.has(featureId) || guestAllowedSet.has(featureId);
    }
    return effectiveIsFeatureVisible(featureId);
  };

  const isFeatureLockedForGuest = (featureId: SiteFeatureId) =>
    effectiveGuestMode && !effectiveIsFeatureVisible(featureId);

  const safeNavigate = (target: AppRoute) => {
    if (previewAsGuest) return;
    onNavigate(target);
  };

  const handleOpenFeature = (featureId: SiteFeatureId, title: string, target: AppRoute) => {
    soundService.playClick();
    if (isFeatureLockedForGuest(featureId)) {
      if (onLockedFeatureClick) {
        onLockedFeatureClick(featureId, title);
      } else {
        onNavigate(target);
      }
      return;
    }
    safeNavigate(target);
  };

  // ================= GRADE-ISOLATED CURRICULUM & PROGRESS METRICS =================
  const liveOfficialQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveOfficialQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const liveExtendedQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const livePhonicsQuestions = useMemo(() => {
    void overlayVersion;
    return getAllPhonicsBankQuestions(isUnitVisible, activeGrade);
  }, [overlayVersion, isUnitVisible, activeGrade]);

  const liveOfficialCount = liveOfficialQuestions.length;
  const liveExtendedCount = liveExtendedQuestions.length;
  const livePhonicsCount = livePhonicsQuestions.length;

  const gradeAttempts = useMemo(
    () =>
      previewAsGuest
        ? []
        : progress.attemptsHistory.filter((a) => getUnitGrade(a.unitId) === activeGrade),
    [previewAsGuest, progress.attemptsHistory, activeGrade]
  );

  const completedPartsCount = useMemo(
    () => (previewAsGuest || isGrade5 ? 0 : getCompletedOfficialPartsCount(progress)),
    [previewAsGuest, progress, isGrade5]
  );

  const g5OfficialCorrectCount = useMemo(() => {
    if (previewAsGuest || !isGrade5) return 0;
    const validIds = new Set(liveOfficialQuestions.map((q) => q.id));
    return new Set(
      gradeAttempts.filter((a) => a.isCorrect && validIds.has(a.questionId)).map((a) => a.questionId)
    ).size;
  }, [previewAsGuest, isGrade5, liveOfficialQuestions, gradeAttempts]);

  const unresolvedMistakesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : Object.values(progress.mistakes).filter(
            (m) => !m.resolved && getUnitGrade(m.unitId) === activeGrade && isUnitVisible(m.unitId)
          ).length,
    [previewAsGuest, progress.mistakes, activeGrade, isUnitVisible]
  );

  const extendedCorrectCount = useMemo(() => {
    if (previewAsGuest) return 0;
    if (!isGrade5) return getUniqueExtendedCorrectCount(progress);
    const validIds = new Set(liveExtendedQuestions.map((q) => q.id));
    return new Set(
      gradeAttempts.filter((a) => a.isCorrect && validIds.has(a.questionId)).map((a) => a.questionId)
    ).size;
  }, [previewAsGuest, isGrade5, progress, liveExtendedQuestions, gradeAttempts]);

  const totalUnitsCount = gradeUnits.length;

  const completedUnitsCount = useMemo(() => {
    if (previewAsGuest) return 0;
    const threshold = isGrade5 ? 3 : 6;
    return gradeUnits.filter((unit) => {
      if ((progress.completedUnitIds || []).includes(unit.id)) return true;
      const mastered = new Set(
        gradeAttempts
          .filter((a) => a.unitId === unit.id && a.isCorrect)
          .map((a) => a.questionId)
      ).size;
      return mastered >= threshold;
    }).length;
  }, [previewAsGuest, gradeUnits, isGrade5, progress.completedUnitIds, gradeAttempts]);

  // Grade-isolated Phonics & Speaking progress (Fixes shared Grade 4/5 lab metric bug)
  const phonicsStats = useMemo(() => {
    if (previewAsGuest) return { masteredCount: 0, speakingUnits: 0, percent: 0 };
    const phonicsIds = new Set(livePhonicsQuestions.map((q) => q.id));
    const masteredCount = new Set(
      gradeAttempts.filter((a) => a.isCorrect && phonicsIds.has(a.questionId)).map((a) => a.questionId)
    ).size;
    const gradeUnitIdSet = new Set(gradeUnits.map((u) => u.id));
    const speakingUnits = progress.awardedEventIds.filter((ev) => {
      if (!ev.startsWith('sim-speak-')) return false;
      const uid = ev.replace('sim-speak-', '');
      return gradeUnitIdSet.has(uid);
    }).length;
    const totalGoal = Math.max(1, livePhonicsQuestions.length + gradeUnits.length);
    const percent = Math.min(100, Math.round(((masteredCount + speakingUnits) / totalGoal) * 100));
    return { masteredCount, speakingUnits, percent };
  }, [previewAsGuest, livePhonicsQuestions, gradeAttempts, gradeUnits, progress.awardedEventIds]);

  // Grade-isolated Vocab & Grammar progress
  const vocabProgress = useMemo(() => {
    if (previewAsGuest) return { exploredUnits: 0, percent: 0 };
    const gradeUnitIdSet = new Set(gradeUnits.map((u) => u.id));
    const flashcardUnits = new Set(
      progress.awardedEventIds
        .filter((ev) => ev.startsWith('sim-flashcards-'))
        .map((ev) => ev.replace('sim-flashcards-', ''))
        .filter((uid) => gradeUnitIdSet.has(uid))
    );
    const activeUnits = new Set([
      ...flashcardUnits,
      ...gradeAttempts.map((a) => a.unitId).filter((uid) => gradeUnitIdSet.has(uid)),
    ]);
    const exploredUnits = activeUnits.size;
    return {
      exploredUnits,
      percent: Math.min(100, Math.round((exploredUnits / Math.max(1, totalUnitsCount)) * 100)),
    };
  }, [previewAsGuest, gradeUnits, progress.awardedEventIds, gradeAttempts, totalUnitsCount]);

  // Grade-isolated Skill Training progress
  const skillStats = useMemo(() => {
    const allLiveTypes = new Set(
      [...liveOfficialQuestions, ...liveExtendedQuestions].map((q) => q.questionType)
    );
    const totalTypes = Math.max(1, allLiveTypes.size);
    if (previewAsGuest) return { practicedTypes: 0, totalTypes, percent: 0 };
    const practicedTypes = new Set(gradeAttempts.map((a) => a.questionType)).size;
    return {
      practicedTypes,
      totalTypes,
      percent: Math.min(100, Math.round((practicedTypes / totalTypes) * 100)),
    };
  }, [previewAsGuest, liveOfficialQuestions, liveExtendedQuestions, gradeAttempts]);

  const wonMiniGamesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : new Set(
            progress.awardedEventIds
              .filter((e) => e.startsWith('minigame-win:'))
              .map((e) => e.split(':')[1])
          ).size,
    [previewAsGuest, progress.awardedEventIds]
  );

  const defeatedBossesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : new Set(
            progress.awardedEventIds
              .filter((e) => e.startsWith('boss-win:'))
              .map((e) => e.split(':')[1])
          ).size,
    [previewAsGuest, progress.awardedEventIds]
  );

  const unlockedBadgesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : ACHIEVEMENT_CATALOG.filter(
            (ach) =>
              ach.getProgress(progress) >= ach.target ||
              progress.unlockedAchievementIds.includes(ach.id)
          ).length,
    [previewAsGuest, progress]
  );

  // Daily XP Rewards (consolidated inside Hero Pet Companion Bar -> collapsible drawer)
  const dailyQuests = useMemo(
    () =>
      DAILY_QUEST_CATALOG.slice(0, 3).map((q) => {
        const current = previewAsGuest ? 0 : q.getCurrent(progress);
        const claimed = previewAsGuest ? false : progress.dailyQuest.claimedIds.includes(q.id);
        const ready = current >= q.target && !claimed;
        return {
          id: q.id,
          title: q.titleVi.replace(/^[^:]+:\s*/, ''),
          current,
          target: q.target,
          xp: q.xp,
          gold: q.gold,
          gems: q.gems,
          claimed,
          ready,
        };
      }),
    [previewAsGuest, progress]
  );

  const completedDailyCount = dailyQuests.filter((q) => q.claimed || q.ready).length;
  const readyDailyQuest = dailyQuests.find((q) => q.ready);

  // Balanced 2 Hero Left CTAs (always matching unlocked features, never duplicating Option B strip)
  const heroCtaOptions = (
    [
      {
        featureId: 'adventure-map' as SiteFeatureId,
        label: 'Học Theo Unit',
        route: { page: 'adventure-map' } as AppRoute,
        icon: <Compass className="w-4 h-4 text-[#7DD3FC]" />,
      },
      {
        featureId: 'vocab-grammar' as SiteFeatureId,
        label: 'Sổ Tay Từ Vựng',
        route: { page: 'vocab-grammar' } as AppRoute,
        icon: <BookMarked className="w-4 h-4 text-[#7DD3FC]" />,
      },
      {
        featureId: 'interactive-lab' as SiteFeatureId,
        label: 'Phòng Phonics',
        route: { page: 'phonics-studio' } as AppRoute,
        icon: <Headphones className="w-4 h-4 text-[#7DD3FC]" />,
      },
      {
        featureId: 'official-review' as SiteFeatureId,
        label: 'Ôn Thi & Đề Kiểm Tra',
        route: { page: 'official-review' } as AppRoute,
        icon: <BookOpenCheck className="w-4 h-4 text-[#7DD3FC]" />,
      },
    ] as const
  ).filter((cta) => effectiveIsFeatureVisible(cta.featureId));

  const primaryHeroCta = heroCtaOptions[0];
  const secondaryHeroCta = heroCtaOptions[1];

  // ================= TIER 2: 6 CORE LEARNING & EXAM GATES (HARMONIZED 2-TONE EYE-COMFORT PALETTE) =================
  const foundationAccentText = isGrade5 ? 'text-[#0F695E]' : 'text-[#0F4C97]';
  const foundationProgressBar = isGrade5
    ? 'bg-gradient-to-r from-[#12766A] to-[#3CA99B]'
    : 'bg-gradient-to-r from-[#0F4C97] to-[#3B82F6]';
  const examAccentText = isGrade5 ? 'text-[#9A5A12]' : 'text-[#3B4D9B]';
  const examProgressBar = isGrade5
    ? 'bg-gradient-to-r from-[#B86E18] to-[#DEA045]'
    : 'bg-gradient-to-r from-[#3B4D9B] to-[#6D7FD1]';

  const coreGates: CoreLearningGate[] = (
    [
      // Group A: Học bài & Nền tảng
      {
        id: 'adventure-map',
        group: 'foundation',
        gateTag: '01 · Học theo bài SGK',
        title: 'Học Theo 20 Unit',
        countLabel: `${totalUnitsCount} Unit`,
        purposeLine:
          'Chọn đúng Unit đang học trên lớp (HK1 & HK2) để ôn trọn gói bài học và bài tập.',
        progressPercent: Math.round((completedUnitsCount / Math.max(1, totalUnitsCount)) * 100),
        accentText: foundationAccentText,
        progressBarColor: foundationProgressBar,
        footerLeftText: `Hoàn thành ${completedUnitsCount}/${totalUnitsCount} Unit`,
        cornerIcon: <Map className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'adventure-map',
        fallbackGradient: isGrade5 ? 'from-[#0E4A43] to-[#12766A]' : 'from-[#124B76] to-[#1D6FA5]',
        route: { page: 'adventure-map' },
      },
      {
        id: 'vocab-grammar',
        group: 'foundation',
        gateTag: '02 · Từ vựng & Mẫu câu',
        title: 'Sổ Tay Từ Vựng & Ngữ Pháp',
        countLabel: 'Starter & U1–20',
        purposeLine:
          'Tra nhanh từ mới kèm phiên âm IPA, Flashcard lật thẻ và bảng công thức ngữ pháp.',
        progressPercent: vocabProgress.percent,
        accentText: foundationAccentText,
        progressBarColor: foundationProgressBar,
        footerLeftText: `Đã học ${vocabProgress.exploredUnits}/${totalUnitsCount} Unit`,
        cornerIcon: <BookMarked className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'vocab-grammar',
        fallbackGradient: isGrade5 ? 'from-[#0E4A43] to-[#12766A]' : 'from-[#124B76] to-[#1D6FA5]',
        route: { page: 'vocab-grammar' },
      },
      {
        id: 'interactive-lab',
        group: 'foundation',
        gateTag: '03 · Phát âm & Luyện nói',
        title: 'Phòng Phonics & Luyện Nói',
        countLabel: `${livePhonicsCount} câu ngữ âm`,
        purposeLine: isGrade5
          ? 'Luyện trọng âm từ 2–3 âm tiết, cặp âm, ngữ điệu câu & thu âm luyện nói Unit 1–20.'
          : 'Phân biệt cặp âm Unit 1–15, trọng âm Unit 16–20, soi phát âm & luyện nói theo bài.',
        progressPercent: phonicsStats.percent,
        accentText: foundationAccentText,
        progressBarColor: foundationProgressBar,
        footerLeftText: `Đúng ${phonicsStats.masteredCount}/${livePhonicsCount} câu · Nói ${phonicsStats.speakingUnits}/20`,
        cornerIcon: <Headphones className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'interactive-lab',
        fallbackGradient: isGrade5 ? 'from-[#0E4A43] to-[#12766A]' : 'from-[#124B76] to-[#1D6FA5]',
        route: { page: 'phonics-studio' },
      },

      // Group B: Luyện tập & Ôn thi (04: Luyện đề mở rộng -> 05: Luyện theo dạng bài -> 06: Ôn thi)
      {
        id: 'extended-practice',
        group: 'exam',
        gateTag: '04 · Làm thêm nâng cao',
        title: 'Luyện Đề Mở Rộng SGK',
        countLabel: `${liveExtendedCount} câu`,
        purposeLine:
          'Tự tạo đề mới 10–30 câu theo mức Dễ · Vừa · Khó, đầy đủ bài nghe và đọc hiểu.',
        progressPercent: Math.min(
          100,
          Math.round((extendedCorrectCount / Math.max(1, liveExtendedCount)) * 100)
        ),
        accentText: examAccentText,
        progressBarColor: examProgressBar,
        footerLeftText: `Chinh phục ${extendedCorrectCount}/${liveExtendedCount} câu`,
        cornerIcon: <Sparkles className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'extended-practice',
        fallbackGradient: isGrade5 ? 'from-[#13544B] to-[#B86E18]' : 'from-[#1F4A7C] to-[#465CA9]',
        route: { page: 'extended-practice' },
      },
      {
        id: 'skill-training',
        group: 'exam',
        gateTag: '05 · Rèn từng dạng đề',
        title: 'Luyện Theo Dạng Bài',
        countLabel: `${skillStats.totalTypes} dạng bài`,
        purposeLine: isGrade5
          ? 'Tập trung rèn riêng Nghe, Đọc hiểu, Trọng âm, Điền từ, Sắp xếp câu hoặc Sửa lỗi.'
          : 'Tập trung rèn riêng Ghép chữ, Sắp xếp câu, Xem giờ, Đọc hiểu hoặc Sửa lỗi.',
        progressPercent: skillStats.percent,
        accentText: examAccentText,
        progressBarColor: examProgressBar,
        footerLeftText: `Đã rèn ${skillStats.practicedTypes}/${skillStats.totalTypes} dạng bài`,
        cornerIcon: <Layers className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'skill-training',
        fallbackGradient: isGrade5 ? 'from-[#13544B] to-[#B86E18]' : 'from-[#1F4A7C] to-[#465CA9]',
        route: { page: 'skill-training' },
      },
      {
        id: 'official-review',
        group: 'exam',
        gateTag: '06 · Trọng tâm kiểm tra',
        title: 'Ôn Thi & Đề Kiểm Tra',
        countLabel: isGrade5 ? 'Starter · Review 1–4' : `${MOCK_EXAMS.length} đề · 25 phần`,
        purposeLine: isGrade5
          ? 'Ôn trọng tâm Starter, Review 1–4 và tổng hợp đề kiểm tra HK1 & HK2 chấm điểm ngay.'
          : `Trọn bộ ${MOCK_EXAMS.length} đề kiểm tra (Giữa HK2 · Cuối HK1 & HK2) và 25 phần đề cương.`,
        progressPercent: isGrade5
          ? Math.min(100, Math.round((g5OfficialCorrectCount / Math.max(1, liveOfficialCount)) * 100))
          : Math.round((completedPartsCount / Math.max(1, OFFICIAL_PARTS.length)) * 100),
        accentText: examAccentText,
        progressBarColor: examProgressBar,
        footerLeftText: isGrade5
          ? `Đúng ${g5OfficialCorrectCount}/${liveOfficialCount} câu trọng tâm`
          : `Xong ${completedPartsCount}/${OFFICIAL_PARTS.length} phần`,
        cornerIcon: <BookOpenCheck className="w-4 h-4 text-[#FEF08A]" />,
        portalVariant: 'official-review',
        fallbackGradient: isGrade5 ? 'from-[#13544B] to-[#B86E18]' : 'from-[#1F4A7C] to-[#465CA9]',
        route: { page: 'official-review' },
      },
    ] as CoreLearningGate[]
  ).filter((card) => shouldDisplayFeatureOnHub(card.id));

  const foundationGates = coreGates.filter((g) => g.group === 'foundation');
  const examGates = coreGates.filter((g) => g.group === 'exam');

  // ================= TIER 3: PLAY, BOSS & FULL MISTAKE NOTEBOOK =================
  const playAndNotebookItems: PlayAndNotebookItem[] = (
    [
      {
        id: 'mini-games',
        title: 'Kho 8 Trò Chơi Ôn Tập',
        meta: `Chinh phục ${wonMiniGamesCount}/8 trò`,
        description: 'Đua xe, Bắn bóng bay, Lật thẻ từ, Rung Chuông Vàng giúp nhớ từ nhanh.',
        image: isGrade5
          ? G5_PORTAL_ISLAND_IMAGES['mini-games']
          : PORTAL_ISLAND_IMAGES['mini-games'],
        accentText: 'text-[#C2410C]',
        hoverTitleClass: 'group-hover:text-[#C2410C]',
        hoverBorderClass: 'hover:border-[#EA580C]/65',
        badgeBgClass: 'bg-[#C2410C]/85',
        progressBarColor: 'bg-gradient-to-r from-[#EA580C] to-[#F59E0B]',
        progressPercent: Math.min(100, Math.round((wonMiniGamesCount / 8) * 100)),
        ctaLabel: 'Chơi ngay',
        fallbackGradient: 'from-[#EA580C] to-[#F59E0B]',
        icon: <Gamepad2 className="w-3.5 h-3.5 text-white" />,
        route: { page: 'mini-games' },
      },
      {
        id: 'boss-battle',
        title: 'Đấu Trường 6 Boss',
        meta: `Đánh bại ${defeatedBossesCount}/6 Boss`,
        description: 'Thử thách tổng hợp kiến thức theo kỹ năng để nhận thưởng +200 XP.',
        image: isGrade5
          ? G5_PORTAL_ISLAND_IMAGES['boss-battle']
          : PORTAL_ISLAND_IMAGES['boss-battle'],
        accentText: 'text-[#6D28D9]',
        hoverTitleClass: 'group-hover:text-[#6D28D9]',
        hoverBorderClass: 'hover:border-[#7C3AED]/65',
        badgeBgClass: 'bg-[#5B21B6]/85',
        progressBarColor: 'bg-gradient-to-r from-[#6D28D9] to-[#A78BFA]',
        progressPercent: Math.min(100, Math.round((defeatedBossesCount / 6) * 100)),
        ctaLabel: 'Đấu Boss',
        fallbackGradient: 'from-[#6D28D9] to-[#A78BFA]',
        icon: <Swords className="w-3.5 h-3.5 text-white" />,
        route: { page: 'boss-battle' },
      },
      {
        id: 'mistakes',
        title: 'Sổ Tay Câu Sai',
        meta:
          unresolvedMistakesCount > 0
            ? `${unresolvedMistakesCount} câu cần ôn lại`
            : 'Đã sạch lỗi sai tồn đọng',
        description: 'Xem đầy đủ toàn bộ câu làm nhầm theo từng Unit để sửa dứt điểm.',
        image: isGrade5 ? HUB_SECTION_IMAGES.mistakes : HUB_SECTION_IMAGES.mistakesG4,
        imagePositionClass: isGrade5 ? 'object-[50%_62%]' : 'object-center',
        accentText: unresolvedMistakesCount > 0 ? 'text-[#BE123C]' : 'text-[#0F766E]',
        hoverTitleClass:
          unresolvedMistakesCount > 0
            ? 'group-hover:text-[#BE123C]'
            : 'group-hover:text-[#0F766E]',
        hoverBorderClass:
          unresolvedMistakesCount > 0
            ? 'hover:border-[#E11D48]/70'
            : 'hover:border-[#0F766E]/65',
        badgeBgClass: unresolvedMistakesCount > 0 ? 'bg-[#BE123C]/85' : 'bg-[#0F766E]/85',
        progressBarColor: 'bg-gradient-to-r from-[#BE123C] to-[#FB7185]',
        footerNote:
          unresolvedMistakesCount > 0 ? 'Ưu tiên sửa dứt điểm' : 'Sẵn sàng rà soát',
        ctaLabel: unresolvedMistakesCount > 0 ? 'Ôn ngay' : 'Xem sổ',
        needsAttention: unresolvedMistakesCount > 0,
        isCleanState: unresolvedMistakesCount === 0,
        fallbackGradient: 'from-[#BE123C] to-[#F59E0B]',
        icon: <NotebookPen className="w-3.5 h-3.5 text-white" />,
        route: { page: 'mistakes' },
      },
    ] as PlayAndNotebookItem[]
  ).filter((item) => shouldDisplayFeatureOnHub(item.id));

  // ================= TIER 4: BOTTOM UTILITY SHORTCUTS (GRADE-ISOLATED) =================
  const utilityShortcuts = [
    {
      id: 'reports',
      featureId: 'reports' as SiteFeatureId,
      title: 'Báo cáo Học tập',
      meta: previewAsGuest
        ? `0 lượt làm bài Lớp ${activeGrade}`
        : `${gradeAttempts.length} lượt làm bài Lớp ${activeGrade}`,
      icon: <BarChart3 className="w-4 h-4 text-[#0284C7]" />,
      iconBg: 'bg-sky-50 border-sky-200/80',
      route: { page: 'reports' } as AppRoute,
    },
    {
      id: 'avatar-pet',
      featureId: 'avatar-pet' as SiteFeatureId,
      title: 'Nhân vật & Thú cưng',
      meta: previewAsGuest
        ? `0 Vàng · 0/${INVENTORY_CATALOG.length} món`
        : `${progress.gold} Vàng · ${progress.ownedItemIds.length}/${INVENTORY_CATALOG.length} món`,
      icon: <UserCheck className="w-4 h-4 text-[#16A34A]" />,
      iconBg: 'bg-emerald-50 border-emerald-200/80',
      route: { page: 'avatar-pet' } as AppRoute,
    },
    {
      id: 'settings',
      featureId: undefined,
      title: 'Cài đặt & Bảo vệ mắt',
      meta: `${unlockedBadgesCount}/${ACHIEVEMENT_CATALOG.length} huy hiệu · Cỡ chữ & nền dịu`,
      icon: <Settings className="w-4 h-4 text-[#2563EB]" />,
      iconBg: 'bg-indigo-50 border-indigo-200/80',
      route: { page: 'settings' } as AppRoute,
    },
  ].filter((item) => !item.featureId || shouldDisplayFeatureOnHub(item.featureId));

  const renderGateCard = (card: CoreLearningGate) => {
    const lockedForGuest = isFeatureLockedForGuest(card.id);
    const hasCustomImage = Boolean(card.imageUrl && !failedImages[card.id]);

    return (
      <div
        key={card.id}
        onClick={() => handleOpenFeature(card.id, card.title, card.route)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleOpenFeature(card.id, card.title, card.route);
          }
        }}
        className={`portal-card flex flex-row md:flex-col items-stretch cursor-pointer group focus:outline-none focus-visible:ring-2 ${
          isGrade5
            ? 'border-[#CBE5DF] focus-visible:ring-[#0F695E]'
            : 'border-[#CDE0F2] focus-visible:ring-[#0F4C97]'
        } ${
          lockedForGuest
            ? 'hover:border-amber-400/80'
            : isGrade5
              ? 'hover:border-[#0F695E]'
              : 'hover:border-[#0F4C97]'
        }`}
      >
        {/* Classic Top Landscape Artwork on Tablet/Desktop (16:9 trim), Compact Side Thumbnail on Mobile */}
        <div
          className={`relative w-28 sm:w-32 md:w-full shrink-0 md:aspect-[16/9] overflow-hidden border-r md:border-r-0 md:border-b ${
            isGrade5
              ? 'bg-[#0E4A43] border-[#DFEFEA]'
              : 'bg-[#0B336A] border-[#E1EDF8]'
          }`}
        >
          <div
            className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
              lockedForGuest ? 'grayscale-[40%] opacity-80' : ''
            }`}
          >
            {card.portalVariant ? (
              <IslandPortalArt variant={card.portalVariant} grade={activeGrade} />
            ) : hasCustomImage ? (
              <img
                src={card.imageUrl}
                alt={`Minh họa ${card.title}`}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setFailedImages((prev) => ({ ...prev, [card.id]: true }))}
                className="w-full h-full object-cover select-none portal-art-alive"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${card.fallbackGradient} flex items-center justify-center`}
              >
                {card.cornerIcon}
              </div>
            )}
          </div>

          {/* Soft Translucent Grade Marker (Harmonized with Velvet Sapphire / Botanical Daylight) */}
          <div
            className={`hidden md:block absolute top-2 left-2 px-2 py-0.5 rounded-lg shadow-xs border text-[11px] font-display font-extrabold tracking-wide leading-tight backdrop-blur-xs ${
              isGrade5
                ? 'bg-[#0E4A43]/84 border-[#5EEAD4]/40 text-[#FEF08A]'
                : 'bg-[#0C3873]/86 border-[#93C5FD]/35 text-[#FDE68A]'
            }`}
          >
            Lớp {activeGrade}
          </div>

          {lockedForGuest ? (
            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#0C3873]/90 shadow-xs border border-amber-300/80 text-[#FDE68A] inline-flex items-center gap-1 text-[11px] font-extrabold backdrop-blur-xs">
              <Lock className="w-3 h-3 shrink-0" />
              <span className="hidden md:inline">Thành viên</span>
            </div>
          ) : (
            <div
              className={`hidden md:flex absolute top-2 right-2 w-7 h-7 rounded-lg shadow-xs border items-center justify-center backdrop-blur-xs transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 ${
                isGrade5
                  ? 'bg-[#0E4A43]/78 border-[#5EEAD4]/40'
                  : 'bg-[#0C3873]/82 border-[#93C5FD]/35'
              }`}
            >
              {card.cornerIcon}
            </div>
          )}
        </div>

        {/* Tightly Compressed White Card Body — Zero Dead Whitespace */}
        <div className="px-3 py-2.5 sm:px-3.5 sm:py-2.5 flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] leading-tight">
            <span className={`font-extrabold truncate ${card.accentText}`}>{card.gateTag}</span>
            <span className="font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
              {card.countLabel}
            </span>
          </div>

          <h3
            className={`font-display text-[15px] sm:text-[17px] font-extrabold text-slate-900 leading-tight transition-colors truncate ${
              isGrade5 ? 'group-hover:text-[#0F766E]' : 'group-hover:text-[#0F4C97]'
            }`}
          >
            {card.title}
          </h3>

          <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-1">
            {card.purposeLine}
          </p>

          <div className="space-y-1 pt-1.5 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    lockedForGuest ? 'bg-slate-300' : card.progressBarColor
                  }`}
                  style={{ width: `${card.progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-extrabold text-slate-700 tabular-nums shrink-0 leading-none">
                {card.progressPercent}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-extrabold leading-tight">
              <span className="font-semibold text-slate-600 truncate tabular-nums">
                {lockedForGuest ? 'Dành cho Thành viên' : card.footerLeftText}
              </span>

              {lockedForGuest ? (
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-amber-700">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>Khóa</span>
                </span>
              ) : (
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform ${card.accentText}`}
                >
                  <span>Mở</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-3.5 animate-scene-enter">
      {/* TIER 1: UNIFIED HERO COMMAND DECK (Velvet Sapphire / Botanical Emerald + Docked Priority Bar) */}
      <section
        aria-label="Bảng chỉ huy học tập"
        className={`relative rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch border transition-colors ${
          isGrade5
            ? 'bg-[#0E4A43] border-[#17685F]/75 ring-1 ring-[#CBE5DF] shadow-[0_12px_28px_rgba(15,23,42,0.12)]'
            : 'bg-[#0B336A] border-[#60A5FA]/30 ring-1 ring-[#D6E6F7] shadow-[0_14px_30px_rgba(9,43,90,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]'
        }`}
      >
        {/* Subtle Moonlit Specular Rim for Grade 4 Velvet Sapphire Command Deck */}
        {!isGrade5 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#BFDBFE]/45 to-transparent"
          />
        )}

        {/* Left 7 Cols: Soft Daylight Artwork + Clean Kicker + Title + Balanced CTAs */}
        <div className="lg:col-span-7 order-1 relative px-5 py-4 sm:px-6 sm:py-5 flex flex-col justify-between gap-3 overflow-hidden">
          {!heroImgError && (
            <img
              src={isGrade5 ? G5_HERO_BANNER_IMAGE : GENERATED_IMAGES.heroFloatingIslands}
              alt={
                isGrade5
                  ? 'Vườn Kính Tri Thức & Thư viện Sáng Tiếng Anh Lớp 5 Global Success'
                  : `Hành trình Tiếng Anh ${activeGrade} Global Success`
              }
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className={`absolute inset-0 w-full h-full object-cover ${
                isGrade5
                  ? 'object-[68%_56%] opacity-95'
                  : 'object-[70%_52%] opacity-95 brightness-[0.94] contrast-[1.03]'
              }`}
            />
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-r ${
              isGrade5
                ? 'from-[#0B3D37]/92 via-[#0E4A43]/72 via-[52%] to-[#12554D]/12'
                : 'from-[#072047]/95 via-[#0B3268]/82 via-[48%] to-[#0C3873]/12'
            }`}
          />
          {/* Right-edge Soft Feather Blend into XP Command Panel */}
          <div
            aria-hidden="true"
            className={`hidden lg:block pointer-events-none absolute inset-y-0 right-0 bg-gradient-to-l ${
              isGrade5
                ? 'w-24 from-[#12554D] via-[#12554D]/55 to-transparent'
                : 'w-24 from-[#0C3873] via-[#0C3873]/60 to-transparent'
            }`}
          />

          {/* Top Row: Clean Curriculum Kicker (Right artwork remains 100% open and unobstructed) */}
          <div className="relative z-10 w-full flex items-center">
            <div
              className={`text-xs sm:text-sm font-extrabold tracking-wide ${
                isGrade5 ? 'text-[#A7F3D0]' : 'text-[#DBEAFE]'
              }`}
            >
              {gradeMeta.bookTitleVi} · 20 Unit
            </div>
          </div>

          {/* Main Brand Copy + Harmonized CTAs (De-emphasized when orange Priority Mistake CTA is active below) */}
          <div className="relative z-10 space-y-2.5 max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight text-balance drop-shadow-xs">
              {gradeMeta.heroTitleVi}
            </h1>
            <p className="text-xs sm:text-sm text-white/95 font-semibold leading-relaxed line-clamp-2 sm:line-clamp-none">
              {isGrade5
                ? 'Khung chuẩn 20 Unit Tiếng Anh 5 Global Success (HK1 & HK2): Từ vựng, Ngữ pháp, Ngữ âm trọng âm & bài tập tương tác.'
                : 'Học từ vựng & 20 Unit SGK, thực hành tương tác, ôn 25 phần đề cương và luyện đề mở rộng có chấm điểm ngay.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {primaryHeroCta && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    safeNavigate(primaryHeroCta.route);
                  }}
                  className={
                    !effectiveGuestMode &&
                    unresolvedMistakesCount > 0 &&
                    effectiveIsFeatureVisible('mistakes')
                      ? `min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-[#F8FBFF] shadow-xs font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                          isGrade5 ? 'text-[#0E4A43]' : 'text-[#0B336A]'
                        }`
                      : 'btn-3d btn-3d-gold min-h-[44px] px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0'
                  }
                >
                  <Play className="w-4 h-4 fill-current shrink-0" />
                  <span>{primaryHeroCta.label}</span>
                </button>
              )}
              {secondaryHeroCta && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    safeNavigate(secondaryHeroCta.route);
                  }}
                  className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isGrade5
                      ? 'bg-white/14 hover:bg-white/22 border-white/30'
                      : 'bg-[#061C3D]/40 hover:bg-[#061C3D]/55 border-[#93C5FD]/30 hover:border-[#BFDBFE]/50'
                  }`}
                >
                  {secondaryHeroCta.icon}
                  <span>{secondaryHeroCta.label}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Level/XP Bar + Accurate Curriculum Progress & Streak Tiles + Pet Daily XP Rewards */}
        <div
          className={`lg:col-span-5 order-3 lg:order-2 border-t lg:border-t-0 px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between gap-2.5 transition-colors ${
            isGrade5
              ? 'border-white/12 bg-[#12554D]'
              : 'border-white/14 bg-gradient-to-br from-[#0F4488] via-[#0C3873] to-[#092B5A]'
          }`}
        >
          {/* Row 1: Level & XP Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className={isGrade5 ? 'text-[#A7F3D0] truncate' : 'text-[#DBEAFE] truncate'}>
                Cấp {lvl.level} · {lvl.titleVi}
              </span>
              <span className="tabular-nums shrink-0 text-[#FDE68A]">
                {lvl.currentLevelXp}/{lvl.nextLevelXp} XP
              </span>
            </div>
            <div
              className={`h-2.5 rounded-full overflow-hidden ${
                isGrade5 ? 'bg-white/20' : 'bg-[#061C3D]/50'
              }`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isGrade5
                    ? 'bg-gradient-to-r from-[#34D399] via-[#6EE7B7] to-[#FDE68A]'
                    : 'bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-[#FDE68A]'
                }`}
                style={{ width: `${Math.max(4, lvl.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Row 2: 2 Pedagogically Accurate, Non-Redundant Stat Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            {isGrade5 ? (
              <button
                type="button"
                onClick={() =>
                  handleOpenFeature('adventure-map', 'Học Theo Unit', {
                    page: 'adventure-map',
                  })
                }
                className="min-h-[44px] rounded-xl bg-white/[0.09] hover:bg-white/[0.15] border border-white/16 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold text-white/85 inline-flex items-center gap-1 whitespace-nowrap">
                  {isFeatureLockedForGuest('adventure-map') && (
                    <Lock className="w-3 h-3 text-[#FCD34D] shrink-0" />
                  )}
                  <span>Tiến độ học</span>
                </span>
                <span className="font-display text-sm sm:text-base font-extrabold text-white tabular-nums whitespace-nowrap">
                  {completedUnitsCount}/{totalUnitsCount} Unit
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleOpenFeature('official-review', 'Ôn Thi & Đề Kiểm Tra HK1 · HK2', {
                    page: 'official-review',
                  })
                }
                className="min-h-[44px] rounded-xl bg-[#061C3D]/38 hover:bg-[#061C3D]/52 border border-[#93C5FD]/22 hover:border-[#93C5FD]/40 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold text-[#DBEAFE] inline-flex items-center gap-1 whitespace-nowrap">
                  {isFeatureLockedForGuest('official-review') && (
                    <Lock className="w-3 h-3 text-[#FDE68A] shrink-0" />
                  )}
                  <span>Đề cương</span>
                </span>
                <span className="font-display text-sm sm:text-base font-extrabold text-white tabular-nums whitespace-nowrap">
                  {completedPartsCount}/{OFFICIAL_PARTS.length} phần
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                handleOpenFeature('reports', 'Báo cáo & Tiến độ', { page: 'reports' })
              }
              className={`min-h-[44px] rounded-xl px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer border ${
                isGrade5
                  ? 'bg-white/[0.09] hover:bg-white/[0.15] border-white/16'
                  : 'bg-[#061C3D]/38 hover:bg-[#061C3D]/52 border-[#93C5FD]/22 hover:border-[#93C5FD]/40'
              }`}
            >
              <span
                className={`text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap ${
                  isGrade5 ? 'text-white/90' : 'text-[#DBEAFE]'
                }`}
              >
                {isFeatureLockedForGuest('reports') && (
                  <Lock className="w-3 h-3 text-[#FDE68A] shrink-0" />
                )}
                <span>Chuỗi học</span>
              </span>
              <span
                className={`font-display text-sm sm:text-base font-extrabold tabular-nums whitespace-nowrap ${
                  !previewAsGuest && progress.dailyStreakDays > 0
                    ? 'text-[#FDE68A]'
                    : isGrade5
                      ? 'text-[#99F6E4]'
                      : 'text-[#93C5FD]'
                }`}
              >
                {previewAsGuest ? 0 : progress.dailyStreakDays || 0} ngày
              </span>
            </button>
          </div>

          {/* Row 3: Pet Companion Slot -> Dedicated to Daily XP Rewards */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              if (readyDailyQuest && !previewAsGuest) {
                claimDailyQuest(
                  readyDailyQuest.id,
                  readyDailyQuest.xp,
                  readyDailyQuest.gold,
                  readyDailyQuest.gems
                );
                return;
              }
              setDailyBonusDrawerOpen((prev) => !prev);
            }}
            aria-expanded={readyDailyQuest ? undefined : dailyBonusDrawerOpen}
            className={`min-h-[54px] rounded-xl border px-3 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer group ${
              readyDailyQuest
                ? 'bg-emerald-500/22 hover:bg-emerald-500/30 border-emerald-300/60'
                : isGrade5
                  ? 'bg-white/[0.09] hover:bg-white/[0.15] border-white/16'
                  : 'bg-[#061C3D]/38 hover:bg-[#061C3D]/52 border-[#93C5FD]/22 hover:border-[#93C5FD]/40'
            }`}
          >
            <PetBadge
              petId={progress.petId}
              petAccessoryId={progress.petAccessoryId}
              size={38}
              mood={readyDailyQuest ? 'happy' : 'idle'}
            />
            <div className="min-w-0 flex-1">
              <div
                className={`text-xs font-extrabold truncate ${
                  readyDailyQuest
                    ? 'text-[#A7F3D0]'
                    : isGrade5
                      ? 'text-[#FCD34D]'
                      : 'text-[#FDE68A]'
                }`}
              >
                {readyDailyQuest
                  ? `Thưởng ngày sẵn sàng · +${readyDailyQuest.xp} XP`
                  : `Thưởng ngày · ${completedDailyCount}/3 mốc XP`}
              </div>
              <p className="text-xs font-semibold text-white/95 leading-snug truncate">
                {readyDailyQuest
                  ? `Bấm nhận ngay +${readyDailyQuest.xp} XP & +${readyDailyQuest.gold} Vàng!`
                  : 'Bấm xem 3 mốc nhận thưởng hôm nay & Huy hiệu'}
              </p>
            </div>
            {readyDailyQuest ? (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-[#064E3B] text-xs font-extrabold whitespace-nowrap shrink-0">
                Nhận +{readyDailyQuest.xp}
              </span>
            ) : dailyBonusDrawerOpen ? (
              <ChevronUp
                className={`w-4 h-4 shrink-0 ${isGrade5 ? 'text-[#5EEAD4]' : 'text-[#93C5FD]'}`}
              />
            ) : (
              <ChevronDown
                className={`w-4 h-4 shrink-0 ${isGrade5 ? 'text-[#5EEAD4]' : 'text-[#93C5FD]'}`}
              />
            )}
          </button>
        </div>

        {/* OPTIONAL COLLAPSIBLE DAILY XP REWARDS DRAWER (Integrated cleanly inside the Command Deck) */}
        {dailyBonusDrawerOpen && (
          <div
            aria-label="Mục tiêu thưởng ngày"
            className="lg:col-span-12 order-4 lg:order-3 bg-slate-50/95 border-t border-slate-200/80 px-4 py-3 sm:px-5 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900">
                <Award className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Mục tiêu thưởng XP/Vàng hôm nay ({completedDailyCount}/3)</span>
              </div>
              <div className="flex items-center gap-3">
                {shouldDisplayFeatureOnHub('hall-of-fame') && (
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenFeature('hall-of-fame', 'Đại sảnh Vinh danh', {
                        page: 'hall-of-fame',
                      })
                    }
                    className={`text-xs font-extrabold inline-flex items-center gap-1 hover:underline cursor-pointer whitespace-nowrap ${
                      isFeatureLockedForGuest('hall-of-fame')
                        ? 'text-amber-700'
                        : isGrade5
                          ? 'text-[#0F766E]'
                          : 'text-[#0284C7]'
                    }`}
                  >
                    {isFeatureLockedForGuest('hall-of-fame') && (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    <span>Huy hiệu →</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDailyBonusDrawerOpen(false)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Thu gọn
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {dailyQuests.map((q) => {
                const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2.5 ${
                      q.ready
                        ? 'bg-emerald-50 border-emerald-300'
                        : q.claimed
                          ? 'bg-white border-emerald-200/80'
                          : 'bg-white border-slate-200/80'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-800 truncate">{q.title}</span>
                        <span
                          className={`text-xs font-extrabold tabular-nums shrink-0 ${
                            isGrade5 ? 'text-[#0F766E]' : 'text-[#0369A1]'
                          }`}
                        >
                          {q.current}/{q.target}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isGrade5 ? 'bg-[#0F766E]' : 'bg-[#0284C7]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {q.claimed ? (
                      <span className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Xong
                      </span>
                    ) : q.ready && !previewAsGuest ? (
                      <button
                        type="button"
                        onClick={() => claimDailyQuest(q.id, q.xp, q.gold, q.gems)}
                        className="btn-3d btn-3d-green min-h-[34px] px-3 py-1 text-xs whitespace-nowrap shrink-0"
                      >
                        Nhận +{q.xp}
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0 whitespace-nowrap">
                        +{q.xp} XP
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DOCKED PRIORITY ACTION BASE (Bottom of Command Deck on Desktop, Elevated Above Stats on Mobile) */}
        <TodayStudyRoadmapCard
          variant="docked"
          className="lg:col-span-12 order-2 lg:order-4"
          progress={progress}
          activeGrade={activeGrade}
          studentName={studentDisplayName}
          classNameLabel={studentClassLabel}
          isUnitVisible={isUnitVisible}
          isFeatureVisible={effectiveIsFeatureVisible}
          isGuestMode={effectiveGuestMode}
          previewAsGuest={previewAsGuest}
          onSelectStep={(step) => handleOpenFeature(step.featureId, step.title, step.route)}
          onOpenUnitReview={(route) => safeNavigate(route)}
        />
      </section>

      {/* TIER 2: 6 CORE LEARNING & EXAM GATES IN PEDAGOGICAL FLOW */}
      {coreGates.length > 0 && (
        <section
          aria-label="Khu học tập và ôn thi chính"
          className={`rounded-2xl sm:rounded-3xl border p-3.5 sm:p-4 space-y-3.5 transition-colors ${
            isGrade5
              ? 'bg-gradient-to-b from-[#F1F8F6] via-[#F8FCFB] to-white border-[#CBE5DF]'
              : 'bg-gradient-to-b from-[#F0F7FC] via-[#F8FBFE] to-white border-[#CDE1F2]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0 space-y-0.5">
              <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-tight">
                Chương Trình Học &amp; Ôn Thi{' '}
                <span className={isGrade5 ? 'text-[#0F695E]' : 'text-[#0F4C97]'}>
                  Tiếng Anh Lớp {activeGrade}
                </span>
              </h2>
              <div className="text-xs font-bold text-slate-500 tabular-nums">
                {liveOfficialCount + liveExtendedCount} câu hỏi · 20 Unit (HK1 &amp; HK2)
              </div>
            </div>

            {canSwitchGrade && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
                  Khu vực
                </span>
                <div
                  role="group"
                  aria-label="Chuyển đổi khối lớp trên trang chủ"
                  className={`inline-flex items-center gap-1 p-1 rounded-xl bg-white border shadow-2xs ${
                    isGrade5 ? 'border-[#C5E2DC]' : 'border-[#C9DEF0]'
                  }`}
                >
                  {availableGrades.map((g) => {
                    const active = activeGrade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setActiveGrade(g);
                        }}
                        aria-pressed={active}
                        title={`Chuyển sang khu vực Tiếng Anh Lớp ${g}`}
                        className={`min-h-[34px] px-3.5 py-1 rounded-lg text-xs sm:text-[13px] font-display font-extrabold whitespace-nowrap transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                          active
                            ? g === 5
                              ? 'bg-[#0E4A43] text-white shadow-xs focus-visible:ring-[#0F695E]'
                              : 'bg-[#0C3873] text-white shadow-xs focus-visible:ring-[#0F4C97]'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 focus-visible:ring-slate-400'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {foundationGates.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold tracking-wide text-slate-500">
                1. Học bài &amp; Nền tảng
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {foundationGates.map(renderGateCard)}
              </div>
            </div>
          )}

          {examGates.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold tracking-wide text-slate-500">
                2. Luyện tập &amp; Ôn thi
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {examGates.map(renderGateCard)}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TIER 3: PLAY, BOSS ARENA & FULL MISTAKE NOTEBOOK (Balanced Feature Spotlight — Subordinate to Tier 2) */}
      {playAndNotebookItems.length > 0 && (
        <section
          aria-label="Góc vui học và sổ tay câu sai"
          className={`rounded-2xl sm:rounded-3xl border p-3.5 sm:p-4 space-y-3 transition-colors ${
            isGrade5
              ? 'bg-gradient-to-b from-[#F5FAF8] to-white/95 border-[#D5E9E4]'
              : 'bg-gradient-to-b from-[#F4F8FC] to-white/95 border-[#D6E4F3]'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900 leading-tight">
              Vui Học, Thử Thách &amp; Sổ Tay Câu Sai{' '}
              <span className={isGrade5 ? 'text-[#0F695E]' : 'text-[#0F4C97]'}>
                · Lớp {activeGrade}
              </span>
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Giải trí có thưởng sau giờ học hoặc rà soát toàn bộ lỗi sai
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
            {playAndNotebookItems.map((item) => {
              const lockedForGuest = isFeatureLockedForGuest(item.id);
              const showAttention = Boolean(item.needsAttention && !lockedForGuest);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenFeature(item.id, item.title, item.route)}
                  className={`rounded-2xl border shadow-xs hover:shadow-md overflow-hidden flex flex-col text-left transition-all duration-200 cursor-pointer group focus:outline-none focus-visible:ring-2 ${
                    isGrade5 ? 'focus-visible:ring-[#0F695E]' : 'focus-visible:ring-[#0F4C97]'
                  } ${
                    lockedForGuest
                      ? 'bg-white border-slate-200/90 hover:border-amber-400/80'
                      : showAttention
                        ? `bg-gradient-to-b from-white via-white to-rose-50/45 border-rose-200/90 ${item.hoverBorderClass}`
                        : isGrade5
                          ? `bg-white border-[#CBE5DF] ${item.hoverBorderClass}`
                          : `bg-white border-[#CFE0F2] ${item.hoverBorderClass}`
                  }`}
                >
                  {/* Inset 16:9 Landscape Frame: 100% uncropped wide artwork, visually lighter than Tier 2 full-bleed cards */}
                  <div className="p-2.5 pb-0 w-full">
                    <div
                      className={`relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-gradient-to-br ${item.fallbackGradient} flex items-center justify-center`}
                    >
                      {!failedImages[`play-${item.id}`] ? (
                        <img
                          src={item.image}
                          alt={`Minh họa ${item.title}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [`play-${item.id}`]: true }))
                          }
                          className={`w-full h-full object-cover ${item.imagePositionClass ?? 'object-center'} select-none portal-art-alive transition-transform duration-500 ease-out group-hover:scale-[1.05] ${
                            lockedForGuest ? 'grayscale-[45%] opacity-75' : ''
                          }`}
                        />
                      ) : (
                        item.icon
                      )}

                      {/* Crisp Small Role Badge on Top-Left of Artwork */}
                      <div
                        className={`absolute top-2 left-2 w-7 h-7 rounded-lg border border-white/40 shadow-xs backdrop-blur-xs flex items-center justify-center transition-transform duration-200 group-hover:scale-105 ${
                          lockedForGuest ? 'bg-slate-800/80' : item.badgeBgClass
                        }`}
                      >
                        {lockedForGuest ? (
                          <Lock className="w-3.5 h-3.5 text-[#FDE68A]" />
                        ) : (
                          item.icon
                        )}
                      </div>

                      {lockedForGuest && (
                        <div
                          className={`absolute inset-0 flex items-center justify-center ${
                            isGrade5 ? 'bg-[#0E4A43]/40' : 'bg-[#0B336A]/40'
                          }`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Compact Content Body: Clear Status, Title, Full 2-Line Description & Progress/CTA Footer */}
                  <div className="px-3 py-2.5 flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div
                        className={`text-[11px] font-extrabold truncate tabular-nums inline-flex items-center gap-1.5 max-w-full ${
                          lockedForGuest ? 'text-amber-700' : item.accentText
                        }`}
                      >
                        {showAttention && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#E11D48] animate-pulse shrink-0"
                          />
                        )}
                        {!lockedForGuest && item.isCleanState && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        )}
                        <span className="truncate">
                          {lockedForGuest ? 'Dành cho Thành viên' : item.meta}
                        </span>
                      </div>

                      <h3
                        className={`font-display text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug truncate transition-colors ${
                          lockedForGuest ? '' : item.hoverTitleClass
                        }`}
                      >
                        {item.title}
                      </h3>

                      <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    {/* Balanced Footer: Mini Progress Bar or Pedagogical Status + Clear Contextual CTA */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      {typeof item.progressPercent === 'number' ? (
                        <div className="flex items-center gap-1.5 flex-1 min-w-0 max-w-[125px]">
                          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                lockedForGuest ? 'bg-slate-300' : item.progressBarColor
                              }`}
                              style={{ width: `${item.progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-extrabold text-slate-600 tabular-nums shrink-0 leading-none">
                            {item.progressPercent}%
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-500 truncate min-w-0">
                          {lockedForGuest ? 'Mở khi đăng nhập' : item.footerNote}
                        </span>
                      )}

                      {lockedForGuest ? (
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 whitespace-nowrap shrink-0">
                          <Lock className="w-3 h-3 shrink-0" />
                          <span>Khóa</span>
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-extrabold whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform ${item.accentText}`}
                        >
                          <span>{item.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TIER 4: SLIM PWA INSTALL STRIP + BOTTOM UTILITY SHORTCUTS */}
      <div className="space-y-3">
        {!previewAsGuest && <PWAInstallSection variant="hub" />}

        <section
          aria-label="Tiện ích học sinh và phụ huynh"
          className="rounded-2xl bg-white border border-slate-200/90 p-2 grid grid-cols-1 sm:grid-cols-3 gap-1.5"
        >
          {utilityShortcuts.map((item) => {
            const lockedForGuest = item.featureId
              ? isFeatureLockedForGuest(item.featureId)
              : false;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.featureId) {
                    handleOpenFeature(item.featureId, item.title, item.route);
                  } else {
                    soundService.playClick();
                    safeNavigate(item.route);
                  }
                }}
                className="min-h-[54px] rounded-xl px-3 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                      lockedForGuest ? 'bg-amber-50 border-amber-200 text-amber-700' : item.iconBg
                    }`}
                  >
                    {lockedForGuest ? <Lock className="w-4 h-4" /> : item.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 leading-tight truncate">
                      {item.title}
                    </div>
                    <div
                      className={`text-xs font-semibold truncate tabular-nums ${
                        lockedForGuest ? 'text-amber-700' : 'text-slate-600'
                      }`}
                    >
                      {lockedForGuest ? 'Dành cho Thành viên' : item.meta}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </section>
      </div>
    </div>
  );
};
