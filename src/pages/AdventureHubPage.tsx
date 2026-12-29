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
  accentText: string;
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

  // ================= TIER 2: 6 CORE LEARNING & EXAM GATES (LEARN -> PRACTICE -> EXAM) =================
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
        accentText: 'text-[#15803D]',
        progressBarColor: 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]',
        footerLeftText: `Hoàn thành ${completedUnitsCount}/${totalUnitsCount} Unit`,
        cornerIcon: <Map className="w-4 h-4 text-[#FDE047]" />,
        portalVariant: 'adventure-map',
        fallbackGradient: 'from-[#0F766E] to-[#16A34A]',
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
        accentText: 'text-[#C2410C]',
        progressBarColor: 'bg-gradient-to-r from-[#EA580C] to-[#F59E0B]',
        footerLeftText: `Đã học ${vocabProgress.exploredUnits}/${totalUnitsCount} Unit`,
        cornerIcon: <BookMarked className="w-4 h-4 text-[#FDE047]" />,
        imageUrl: HUB_SECTION_IMAGES['vocab-grammar'],
        fallbackGradient: 'from-[#EA580C] to-[#F59E0B]',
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
        accentText: 'text-[#BE185D]',
        progressBarColor: 'bg-gradient-to-r from-[#DB2777] to-[#F472B6]',
        footerLeftText: `Đúng ${phonicsStats.masteredCount}/${livePhonicsCount} câu · Nói ${phonicsStats.speakingUnits}/20`,
        cornerIcon: <Headphones className="w-4 h-4 text-[#FDE047]" />,
        portalVariant: 'interactive-lab',
        fallbackGradient: 'from-[#9D174D] to-[#DB2777]',
        route: { page: 'phonics-studio' },
      },

      // Group B: Ôn thi & Rèn kỹ năng
      {
        id: 'official-review',
        group: 'exam',
        gateTag: '04 · Trọng tâm kiểm tra',
        title: 'Ôn Thi & Đề Kiểm Tra',
        countLabel: isGrade5 ? 'Starter · Review 1–4' : `${MOCK_EXAMS.length} đề · 25 phần`,
        purposeLine: isGrade5
          ? 'Ôn trọng tâm Starter, Review 1–4 và tổng hợp đề kiểm tra HK1 & HK2 chấm điểm ngay.'
          : `Trọn bộ ${MOCK_EXAMS.length} đề kiểm tra (Giữa HK2 · Cuối HK1 & HK2) và 25 phần đề cương.`,
        progressPercent: isGrade5
          ? Math.min(100, Math.round((g5OfficialCorrectCount / Math.max(1, liveOfficialCount)) * 100))
          : Math.round((completedPartsCount / Math.max(1, OFFICIAL_PARTS.length)) * 100),
        accentText: 'text-[#0369A1]',
        progressBarColor: 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8]',
        footerLeftText: isGrade5
          ? `Đúng ${g5OfficialCorrectCount}/${liveOfficialCount} câu trọng tâm`
          : `Xong ${completedPartsCount}/${OFFICIAL_PARTS.length} phần`,
        cornerIcon: <BookOpenCheck className="w-4 h-4 text-[#FDE047]" />,
        portalVariant: 'official-review',
        fallbackGradient: 'from-[#0369A1] to-[#0284C7]',
        route: { page: 'official-review' },
      },
      {
        id: 'extended-practice',
        group: 'exam',
        gateTag: '05 · Làm thêm nâng cao',
        title: 'Luyện Đề Mở Rộng SGK',
        countLabel: `${liveExtendedCount} câu`,
        purposeLine:
          'Tự tạo đề mới 10–30 câu theo mức Dễ · Vừa · Khó, đầy đủ bài nghe và đọc hiểu.',
        progressPercent: Math.min(
          100,
          Math.round((extendedCorrectCount / Math.max(1, liveExtendedCount)) * 100)
        ),
        accentText: 'text-[#0F766E]',
        progressBarColor: 'bg-gradient-to-r from-[#0D9488] to-[#2DD4BF]',
        footerLeftText: `Chinh phục ${extendedCorrectCount}/${liveExtendedCount} câu`,
        cornerIcon: <Sparkles className="w-4 h-4 text-[#FDE047]" />,
        portalVariant: 'extended-practice',
        fallbackGradient: 'from-[#0F766E] to-[#14B8A6]',
        route: { page: 'extended-practice' },
      },
      {
        id: 'skill-training',
        group: 'exam',
        gateTag: '06 · Rèn từng dạng đề',
        title: 'Luyện Theo Dạng Bài',
        countLabel: `${skillStats.totalTypes} dạng bài`,
        purposeLine: isGrade5
          ? 'Tập trung rèn riêng Nghe, Đọc hiểu, Trọng âm, Điền từ, Sắp xếp câu hoặc Sửa lỗi.'
          : 'Tập trung rèn riêng Ghép chữ, Sắp xếp câu, Xem giờ, Đọc hiểu hoặc Sửa lỗi.',
        progressPercent: skillStats.percent,
        accentText: 'text-[#6D28D9]',
        progressBarColor: 'bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6]',
        footerLeftText: `Đã rèn ${skillStats.practicedTypes}/${skillStats.totalTypes} dạng bài`,
        cornerIcon: <Layers className="w-4 h-4 text-[#FDE047]" />,
        imageUrl: HUB_SECTION_IMAGES['skill-training'],
        fallbackGradient: 'from-[#4F46E5] to-[#0EA5E9]',
        route: { page: 'skill-training' },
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
        fallbackGradient: 'from-[#EA580C] to-[#F59E0B]',
        icon: <Gamepad2 className="w-5 h-5 text-white" />,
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
        fallbackGradient: 'from-[#6D28D9] to-[#A78BFA]',
        icon: <Swords className="w-5 h-5 text-white" />,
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
        image: HUB_SECTION_IMAGES.mistakes,
        accentText: 'text-[#BE123C]',
        fallbackGradient: 'from-[#BE123C] to-[#F59E0B]',
        icon: <NotebookPen className="w-5 h-5 text-white" />,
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
            ? 'border-[#CBE5DF] focus-visible:ring-[#0F766E]'
            : 'border-sky-200/80 focus-visible:ring-sky-500'
        } ${
          lockedForGuest
            ? 'hover:border-amber-400/80'
            : isGrade5
              ? 'hover:border-[#0F766E]'
              : 'hover:border-[#0284C7]'
        }`}
      >
        {/* Responsive Visual Slot: Compact Thumbnail on Mobile (<md), 16:10 Artwork on Tablet/Desktop (md+) */}
        <div
          className={`relative w-24 sm:w-28 md:w-full shrink-0 md:aspect-[16/10] overflow-hidden border-r md:border-r-0 md:border-b ${
            isGrade5
              ? 'bg-[#0B3B36] border-[#DFEFEA]'
              : 'bg-[#0F1E3F] border-slate-100'
          }`}
        >
          <div
            className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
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
                className="w-full h-full object-cover select-none"
              />
            ) : (
              <div
                className={`w-full h-full bg-gradient-to-br ${card.fallbackGradient} flex items-center justify-center`}
              >
                {card.cornerIcon}
              </div>
            )}
          </div>

          {/* Minimal Grade Marker (Desktop/Tablet only so mobile thumbnail stays clean) */}
          <div
            className={`hidden md:block absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg shadow-sm border text-[11px] font-display font-extrabold tracking-wide leading-none backdrop-blur-xs ${
              isGrade5
                ? 'bg-[#0B3B36]/88 border-[#5EEAD4]/45 text-[#FEF08A]'
                : 'bg-[#0369A1]/90 border-sky-200/75 text-white'
            }`}
          >
            Lớp {activeGrade}
          </div>

          {lockedForGuest ? (
            <div className="absolute top-2 right-2 md:top-2.5 md:right-2.5 px-2 py-1 rounded-lg bg-[#0F1E3F]/92 shadow-sm border border-amber-300/80 text-[#FCD34D] inline-flex items-center gap-1 text-[11px] font-extrabold">
              <Lock className="w-3 h-3 shrink-0" />
              <span className="hidden md:inline">Thành viên</span>
            </div>
          ) : (
            <div
              className={`hidden md:flex absolute top-2.5 right-2.5 w-8 h-8 rounded-xl shadow-sm border items-center justify-center backdrop-blur-xs transition-transform duration-200 group-hover:scale-105 ${
                isGrade5
                  ? 'bg-[#0B3B36]/85 border-[#5EEAD4]/45'
                  : 'bg-[#0F1E3F]/85 border-amber-300/60'
              }`}
            >
              {card.cornerIcon}
            </div>
          )}
        </div>

        {/* Crisp Editorial Card Body */}
        <div className="p-3 sm:p-3.5 md:p-4 flex-1 min-w-0 flex flex-col justify-between gap-2 md:gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
              <span className={`font-extrabold truncate ${card.accentText}`}>{card.gateTag}</span>
              <span className="font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                {card.countLabel}
              </span>
            </div>
            <h3
              className={`font-display text-base sm:text-lg md:text-xl font-extrabold text-slate-900 leading-snug transition-colors truncate md:whitespace-normal ${
                isGrade5 ? 'group-hover:text-[#0F766E]' : 'group-hover:text-[#0369A1]'
              }`}
            >
              {card.title}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-600 leading-snug line-clamp-1 md:line-clamp-2">
              {card.purposeLine}
            </p>
          </div>

          <div className="space-y-1.5 md:space-y-2 pt-1.5 md:pt-2.5 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 md:h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    lockedForGuest ? 'bg-slate-300' : card.progressBarColor
                  }`}
                  style={{ width: `${card.progressPercent}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-slate-700 tabular-nums shrink-0">
                {card.progressPercent}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className="font-semibold text-slate-600 truncate tabular-nums">
                {lockedForGuest ? 'Dành cho Thành viên' : card.footerLeftText}
              </span>

              {lockedForGuest ? (
                <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-amber-700">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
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
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* TIER 1: UNIFIED HERO COMMAND DECK (Classic Brand Banner + Docked Priority Bar) */}
      <section
        aria-label="Bảng chỉ huy học tập"
        className={`rounded-3xl overflow-hidden shadow-[0_14px_32px_rgba(15,23,42,0.16)] grid grid-cols-1 lg:grid-cols-12 items-stretch border-2 transition-colors ${
          isGrade5
            ? 'bg-[#0B3B36] border-[#0F766E]/80 ring-2 ring-[#CBE5DF]'
            : 'bg-[#0F1E3F] border-[#0284C7]/75 ring-4 ring-sky-100/80'
        }`}
      >
        {/* Left 7 Cols: Lush Artwork + Full-Width Top Row (Corner Grade Switcher) + Title + Balanced CTAs */}
        <div className="lg:col-span-7 order-1 relative px-5 py-5 sm:px-7 sm:py-6 flex flex-col justify-between gap-4 overflow-hidden">
          {!heroImgError && (
            <img
              src={isGrade5 ? G5_HERO_BANNER_IMAGE : GENERATED_IMAGES.heroFloatingIslands}
              alt={`Hành trình Tiếng Anh ${activeGrade} Global Success`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className={`absolute inset-0 w-full h-full object-cover ${
                isGrade5 ? 'scale-[1.09] object-[65%_48%] opacity-85' : 'opacity-82'
              }`}
            />
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-r ${
              isGrade5
                ? 'from-[#072B27]/96 via-[#0B3E38]/82 to-[#0F524B]/24'
                : 'from-[#0B1733]/96 via-[#0E1E40]/82 to-[#0F1E3F]/36'
            }`}
          />

          {/* Top Row: Curriculum Kicker (Left) & Grade Switcher (Pinned Top-Right so artwork stays unobstructed) */}
          <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-2">
            <div
              className={`text-xs sm:text-sm font-extrabold tracking-wide ${
                isGrade5 ? 'text-[#99F6E4]' : 'text-[#7DD3FC]'
              }`}
            >
              {gradeMeta.bookTitleVi} · 20 Unit
            </div>
            {canSwitchGrade && (
              <div
                role="group"
                aria-label="Chuyển đổi khối lớp trên trang chủ"
                className="inline-flex items-center gap-0.5 rounded-xl bg-black/35 backdrop-blur-xs p-0.5 border border-white/20 shrink-0"
              >
                <span className="hidden sm:inline text-[11px] font-bold text-white/80 pl-2 pr-1">
                  Khu vực:
                </span>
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
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                        active
                          ? g === 5
                            ? 'bg-[#0F766E] text-white ring-1 ring-[#5EEAD4]/60 shadow-sm'
                            : 'bg-[#0284C7] text-white ring-1 ring-sky-200/70 shadow-sm'
                          : 'text-slate-200 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      Lớp {g}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Main Brand Copy + Harmonized CTAs (De-emphasized when orange Priority Mistake CTA is active below) */}
          <div className="relative z-10 space-y-2.5 max-w-lg">
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight text-balance drop-shadow-xs">
              {gradeMeta.heroTitleVi}
            </h1>
            <p className="text-xs sm:text-sm text-white/92 font-semibold leading-relaxed line-clamp-2 sm:line-clamp-none">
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
                      ? `min-h-[42px] px-4 py-2 rounded-xl bg-white/95 hover:bg-white shadow-xs font-display font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                          isGrade5 ? 'text-[#0B3B36]' : 'text-[#0F1E3F]'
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
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
          className={`lg:col-span-5 order-3 lg:order-2 border-t lg:border-t-0 lg:border-l border-white/12 px-4 py-4 sm:px-5 sm:py-5 flex flex-col justify-between gap-3 transition-colors ${
            isGrade5 ? 'bg-[#0E443E]/96' : 'bg-[#122246]/95'
          }`}
        >
          {/* Row 1: Level & XP Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className={isGrade5 ? 'text-[#99F6E4] truncate' : 'text-[#FBBF24] truncate'}>
                Cấp {lvl.level} · {lvl.titleVi}
              </span>
              <span
                className={`tabular-nums shrink-0 ${
                  isGrade5 ? 'text-[#FCD34D]' : 'text-[#FDE047]'
                }`}
              >
                {lvl.currentLevelXp}/{lvl.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isGrade5
                    ? 'bg-gradient-to-r from-[#2DD4BF] via-[#34D399] to-[#FCD34D]'
                    : 'bg-gradient-to-r from-[#22C55E] via-[#FBBF24] to-[#38BDF8]'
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
                className="min-h-[44px] rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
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
                className="min-h-[44px] rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
              >
                <span className="text-xs font-bold text-white/85 inline-flex items-center gap-1 whitespace-nowrap">
                  {isFeatureLockedForGuest('official-review') && (
                    <Lock className="w-3 h-3 text-[#FCD34D] shrink-0" />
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
              className="min-h-[44px] rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-white/85 inline-flex items-center gap-1 whitespace-nowrap">
                {isFeatureLockedForGuest('reports') && (
                  <Lock className="w-3 h-3 text-[#FCD34D] shrink-0" />
                )}
                <span>Chuỗi học</span>
              </span>
              <span
                className={`font-display text-sm sm:text-base font-extrabold tabular-nums whitespace-nowrap ${
                  !previewAsGuest && progress.dailyStreakDays > 0
                    ? 'text-[#FCD34D]'
                    : 'text-[#99F6E4]'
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
                : 'bg-white/[0.1] hover:bg-white/[0.16] border-white/18'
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
                      : 'text-[#BAE6FD]'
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
                className={`w-4 h-4 shrink-0 ${isGrade5 ? 'text-[#5EEAD4]' : 'text-[#7DD3FC]'}`}
              />
            ) : (
              <ChevronDown
                className={`w-4 h-4 shrink-0 ${isGrade5 ? 'text-[#5EEAD4]' : 'text-[#7DD3FC]'}`}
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

      {/* TIER 2: 6 CORE LEARNING & EXAM GATES IN PEDAGOGICAL FLOW (LEARN -> PRACTICE -> EXAM) */}
      {coreGates.length > 0 && (
        <section
          aria-label="Khu học tập và ôn thi chính"
          className={`rounded-2xl sm:rounded-3xl border p-4 sm:p-5 space-y-5 transition-colors ${
            isGrade5
              ? 'bg-gradient-to-b from-[#EFF8F6] via-[#F7FCFB] to-white border-[#CBE5DF]'
              : 'bg-gradient-to-b from-sky-50/75 via-blue-50/30 to-white border-sky-200/90'
          }`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-tight">
              Chương Trình Học &amp; Ôn Thi{' '}
              <span className={isGrade5 ? 'text-[#0F766E]' : 'text-[#0369A1]'}>
                Tiếng Anh Lớp {activeGrade}
              </span>
            </h2>
            <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
              {liveOfficialCount + liveExtendedCount} câu hỏi · 20 Unit (HK1 &amp; HK2)
            </div>
          </div>

          {foundationGates.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                1. Học bài &amp; Nền tảng
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                {foundationGates.map(renderGateCard)}
              </div>
            </div>
          )}

          {examGates.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                2. Ôn thi &amp; Rèn kỹ năng
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                {examGates.map(renderGateCard)}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TIER 3: PLAY, BOSS ARENA & FULL MISTAKE NOTEBOOK */}
      {playAndNotebookItems.length > 0 && (
        <section aria-label="Góc vui học và sổ tay câu sai" className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-tight">
              Vui Học, Thử Thách &amp; Sổ Tay Câu Sai{' '}
              <span className={isGrade5 ? 'text-[#0F766E]' : 'text-[#0369A1]'}>
                · Lớp {activeGrade}
              </span>
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Giải trí có thưởng sau giờ học hoặc rà soát toàn bộ lỗi sai
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {playAndNotebookItems.map((item) => {
              const lockedForGuest = isFeatureLockedForGuest(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenFeature(item.id, item.title, item.route)}
                  className={`rounded-2xl bg-white border shadow-sm hover:shadow-md p-3.5 flex items-center gap-3.5 text-left transition-all duration-200 cursor-pointer group focus:outline-none focus-visible:ring-2 min-h-[84px] ${
                    isGrade5 ? 'focus-visible:ring-[#0F766E]' : 'focus-visible:ring-sky-500'
                  } ${
                    lockedForGuest
                      ? 'border-slate-200/90 hover:border-amber-300'
                      : isGrade5
                        ? 'border-[#CBE5DF] hover:border-[#0F766E]/75'
                        : 'border-slate-200/90 hover:border-sky-300'
                  }`}
                >
                  <div
                    className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br ${item.fallbackGradient} flex items-center justify-center`}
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
                        className={`w-full h-full object-cover select-none transition-transform duration-300 ease-out group-hover:scale-105 ${
                          lockedForGuest ? 'grayscale-[45%] opacity-75' : ''
                        }`}
                      />
                    ) : (
                      item.icon
                    )}
                    {lockedForGuest && (
                      <div className="absolute inset-0 bg-[#0F1E3F]/55 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-[#FCD34D]" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div
                      className={`text-xs font-extrabold truncate tabular-nums ${
                        lockedForGuest ? 'text-amber-700' : item.accentText
                      }`}
                    >
                      {lockedForGuest ? 'Dành cho Thành viên' : item.meta}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-extrabold text-slate-900 leading-snug truncate">
                        {item.title}
                      </h3>
                      {lockedForGuest ? (
                        <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                      ) : (
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${item.accentText}`}
                        />
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                      {item.description}
                    </p>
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
