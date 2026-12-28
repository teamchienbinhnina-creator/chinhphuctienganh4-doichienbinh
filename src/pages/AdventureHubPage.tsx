import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  Gamepad2,
  Headphones,
  Layers,
  Lock,
  Map,
  NotebookPen,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Swords,
  UserCheck,
} from 'lucide-react';
import { getUnitGrade, type AppRoute } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import { G5_HERO_BANNER_IMAGE, GENERATED_IMAGES, HUB_SECTION_IMAGES } from '../data/assets';
import { getAllPhonicsBankQuestions } from '../data/phonicsStudioData';
import { getAnyQuestionById } from '../data/questionLookup';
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
  getExploredSimLabsCount,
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

interface PortalWorldCard {
  id: PortalIslandVariant;
  kingdomTag: string;
  title: string;
  countLabel: string;
  purposeLine: string;
  progressPercent: number;
  accentText: string;
  progressBarColor: string;
  footerLeftText: string;
  mistakesCount?: number;
  cornerIcon: React.ReactNode;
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
  const studentDisplayName =
    currentStudent?.fullName || user?.displayName || 'Chiến binh Đội Chiến binh';
  const studentClassLabel = currentStudent?.className || `Lớp ${activeGrade}`;
  const gradeMeta = getGradeMeta(activeGrade);
  const gradeUnits = useMemo(() => getUnitsForGrade(activeGrade), [activeGrade]);
  const [heroImgError, setHeroImgError] = useState(false);
  const [failedToolImages, setFailedToolImages] = useState<Record<string, boolean>>({});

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

  const liveOfficialQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveOfficialQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const liveExtendedQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const liveOfficialCount = liveOfficialQuestions.length;
  const liveExtendedCount = liveExtendedQuestions.length;
  const livePhonicsCount = useMemo(() => {
    void overlayVersion;
    return getAllPhonicsBankQuestions(isUnitVisible, activeGrade).length;
  }, [overlayVersion, isUnitVisible, activeGrade]);

  const lvl = getLevelInfo(previewAsGuest ? 0 : progress.xp);
  const completedPartsCount = useMemo(
    () => (previewAsGuest ? 0 : activeGrade === 5 ? 0 : getCompletedOfficialPartsCount(progress)),
    [previewAsGuest, progress, activeGrade]
  );
  const g5OfficialCorrectCount = useMemo(() => {
    if (previewAsGuest || activeGrade !== 5) return 0;
    const validIds = new Set(liveOfficialQuestions.map((q) => q.id));
    return new Set(
      progress.attemptsHistory
        .filter((a) => a.isCorrect && validIds.has(a.questionId))
        .map((a) => a.questionId)
    ).size;
  }, [previewAsGuest, activeGrade, liveOfficialQuestions, progress.attemptsHistory]);
  const unresolvedMistakesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : Object.values(progress.mistakes).filter(
            (m) => !m.resolved && getUnitGrade(m.unitId) === activeGrade
          ).length,
    [previewAsGuest, progress.mistakes, activeGrade]
  );

  const officialMistakesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : Object.values(progress.mistakes).filter(
            (m) => !m.resolved && m.partNumber > 0 && getUnitGrade(m.unitId) === activeGrade
          ).length,
    [previewAsGuest, progress.mistakes, activeGrade]
  );
  const extendedMistakesCount = useMemo(
    () =>
      previewAsGuest
        ? 0
        : Object.values(progress.mistakes).filter(
            (m) => !m.resolved && m.partNumber === 0 && getUnitGrade(m.unitId) === activeGrade
          ).length,
    [previewAsGuest, progress.mistakes, activeGrade]
  );

  const extendedCorrectCount = useMemo(() => {
    if (previewAsGuest) return 0;
    if (activeGrade === 4) return getUniqueExtendedCorrectCount(progress);
    const validIds = new Set(liveExtendedQuestions.map((q) => q.id));
    return new Set(
      progress.attemptsHistory
        .filter((a) => a.isCorrect && validIds.has(a.questionId))
        .map((a) => a.questionId)
    ).size;
  }, [previewAsGuest, activeGrade, progress, liveExtendedQuestions]);
  const exploredLabsCount = useMemo(
    () => (previewAsGuest ? 0 : getExploredSimLabsCount(progress)),
    [previewAsGuest, progress]
  );
  const totalUnitsCount = gradeUnits.length;
  const completedUnitsCount = useMemo(() => {
    if (previewAsGuest) return 0;
    const threshold = activeGrade === 5 ? 2 : 6;
    return gradeUnits.filter((unit) => {
      if ((progress.completedUnitIds || []).includes(unit.id)) return true;
      const mastered = new Set(
        progress.attemptsHistory
          .filter((a) => a.unitId === unit.id && a.isCorrect)
          .map((a) => a.questionId)
      ).size;
      return mastered >= threshold;
    }).length;
  }, [previewAsGuest, gradeUnits, activeGrade, progress.completedUnitIds, progress.attemptsHistory]);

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

  const dailyQuests = DAILY_QUEST_CATALOG.slice(0, 3).map((q) => ({
    id: q.id,
    title: q.titleVi.replace(/^[^:]+:\s*/, ''),
    current: previewAsGuest ? 0 : q.getCurrent(progress),
    target: q.target,
    xp: q.xp,
    gold: q.gold,
    gems: q.gems,
  }));

  const completedDailyCount = previewAsGuest
    ? 0
    : dailyQuests.filter(
        (q) => q.current >= q.target || progress.dailyQuest.claimedIds.includes(q.id)
      ).length;

  const readyDailyQuest = previewAsGuest
    ? undefined
    : dailyQuests.find(
        (q) => q.current >= q.target && !progress.dailyQuest.claimedIds.includes(q.id)
      );

  const activeSession = useMemo(() => {
    if (previewAsGuest) return undefined;
    const sourceToFeature = (
      mode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED'
    ): SiteFeatureId => {
      if (mode === 'EXTENDED') return 'extended-practice';
      if (mode === 'MISTAKES') return 'mistakes';
      if (mode === 'SKILL') return 'skill-training';
      return 'official-review';
    };
    return Object.values(progress.activeSessions).find((sess) => {
      if (!effectiveIsFeatureVisible(sourceToFeature(sess.sourceMode))) return false;
      return sess.questionOrder.some((qid) => {
        const q = getAnyQuestionById(qid);
        return Boolean(q && getUnitGrade(q.unitId) === activeGrade && isUnitVisible(q.unitId));
      });
    });
  }, [previewAsGuest, progress.activeSessions, guestAllowedSet, isFeatureVisible, isUnitVisible, activeGrade]);

  // Compact label for resuming active session right inside Hero CTA
  const activeSessionShortLabel = useMemo(() => {
    if (!activeSession) return '';
    if (activeSession.partNumber) {
      return `Phần ${activeSession.partNumber}`;
    }
    return activeSession.title.length > 22
      ? `${activeSession.title.slice(0, 22).trim()}…`
      : activeSession.title;
  }, [activeSession]);

  // Companion tip focuses on the NEXT distinct action (never duplicates activeSession CTA)
  const companionTip = useMemo(() => {
    if (readyDailyQuest) {
      return {
        kicker: 'Nhiệm vụ hôm nay đã xong',
        message: `Nhận ngay +${readyDailyQuest.xp} XP & +${readyDailyQuest.gold} Vàng!`,
        onClick: () => {
          claimDailyQuest(
            readyDailyQuest.id,
            readyDailyQuest.xp,
            readyDailyQuest.gold,
            readyDailyQuest.gems
          );
        },
      };
    }

    if (unresolvedMistakesCount > 0 && effectiveIsFeatureVisible('mistakes')) {
      return {
        kicker: `Gợi ý ôn tập · ${unresolvedMistakesCount} câu cần sửa`,
        message: `Ôn lại ${unresolvedMistakesCount} câu làm nhầm để nhận +5 XP mỗi câu.`,
        onClick: () => {
          soundService.playClick();
          safeNavigate({ page: 'mistakes' });
        },
      };
    }

    if (
      ((activeGrade === 4 && completedPartsCount < OFFICIAL_PARTS.length) ||
        (activeGrade === 5 && g5OfficialCorrectCount < liveOfficialCount)) &&
      effectiveIsFeatureVisible('official-review')
    ) {
      return {
        kicker: `Ưu tiên ôn thi Lớp ${activeGrade} · HK1 & HK2`,
        message:
          activeGrade === 5
            ? 'Ôn tập Starter, Review 1–4 và tổng hợp kiểm tra HK1–HK2 Lớp 5 trong Cổng 03.'
            : 'Luyện 25 phần đề cương và 8 đề thi thử HK1–HK2 trong Cổng 03.',
        onClick: () => {
          soundService.playClick();
          safeNavigate({ page: 'official-review' });
        },
      };
    }

    if (effectiveIsFeatureVisible('vocab-grammar')) {
      return {
        kicker: 'Bắt đầu học thử ngay',
        message: 'Mở Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp cho đủ 20 Unit (HK1 & HK2).',
        onClick: () => {
          soundService.playClick();
          safeNavigate({ page: 'vocab-grammar' });
        },
      };
    }

    if (effectiveIsFeatureVisible('mini-games')) {
      return {
        kicker: 'Vừa chơi vừa ôn bài',
        message: 'Khám phá Kho 8 Trò Chơi Ôn Tập giúp nhớ từ vựng cực nhanh.',
        onClick: () => {
          soundService.playClick();
          safeNavigate({ page: 'mini-games' });
        },
      };
    }

    return {
      kicker: `Chiến binh Tiếng Anh · Cấp ${lvl.level}`,
      message: 'Khám phá ngay các khu vực đang mở bên dưới để bắt đầu học!',
      onClick: () => {
        soundService.playClick();
        if (effectiveIsFeatureVisible('boss-battle')) {
          safeNavigate({ page: 'boss-battle' });
        }
      },
    };
  }, [
    readyDailyQuest,
    unresolvedMistakesCount,
    completedPartsCount,
    g5OfficialCorrectCount,
    liveOfficialCount,
    activeGrade,
    lvl.level,
    claimDailyQuest,
    previewAsGuest,
    guestAllowedSet,
    isFeatureVisible,
    onNavigate,
  ]);

  // 6 Main Conquest Gates — ordered along Grade 4 pedagogical progression (Learn -> Practice -> Review/Test -> Play/Challenge)
  const mainWorldPortals: PortalWorldCard[] = (
    [
      {
        id: 'adventure-map',
        kingdomTag: 'Cổng 01 · Học theo bài SGK',
        title: 'Học Theo Unit',
        countLabel: `${totalUnitsCount} Unit`,
        purposeLine:
          'Chọn bất kỳ Unit 1–20 (HK1 & HK2) để ôn trọn gói Từ vựng, Ngữ pháp & bài tập.',
        progressPercent: Math.round((completedUnitsCount / Math.max(1, totalUnitsCount)) * 100),
        accentText: 'text-[#15803D]',
        progressBarColor: 'bg-gradient-to-r from-[#16A34A] to-[#4ADE80]',
        footerLeftText: `Hoàn thành ${completedUnitsCount}/${totalUnitsCount} Unit`,
        cornerIcon: <Map className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'adventure-map' },
      },
      {
        id: 'interactive-lab',
        kingdomTag: 'Cổng 02 · Phonics & Trọng âm',
        title: 'Phòng Phonics & Ngữ Âm',
        countLabel: '20 Unit · 4 góc',
        purposeLine:
          activeGrade === 5
            ? `Phân biệt cặp âm, trọng âm 2–3 âm tiết & ngữ điệu câu trọn bộ Unit 1–20, soi phát âm & ${livePhonicsCount} câu ngữ âm.`
            : `Phân biệt cặp âm Unit 1–15, đếm nhịp trọng âm Unit 16–20, soi phát âm & ${livePhonicsCount} câu ngữ âm.`,
        progressPercent: Math.min(100, Math.round((exploredLabsCount / 8) * 100)),
        accentText: 'text-[#BE185D]',
        progressBarColor: 'bg-gradient-to-r from-[#DB2777] to-[#F472B6]',
        footerLeftText:
          activeGrade === 5
            ? `Trọng âm U1–20 · Cặp âm · ${livePhonicsCount} câu`
            : `Cặp âm · Trọng âm · ${livePhonicsCount} câu`,
        cornerIcon: <Headphones className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'phonics-studio' },
      },
      {
        id: 'official-review',
        kingdomTag: 'Cổng 03 · Trọng tâm kiểm tra',
        title: 'Ôn Thi & Đề Kiểm Tra',
        countLabel:
          activeGrade === 5
            ? `Starter · Review 1–4`
            : `${MOCK_EXAMS.length} đề · 25 phần`,
        purposeLine:
          activeGrade === 5
            ? `Ôn trọng tâm Starter, Review 1–4 và tổng hợp đề kiểm tra HK1 & HK2 Lớp 5 chấm điểm ngay.`
            : `Trọn bộ ${MOCK_EXAMS.length} đề kiểm tra (Giữa HK2 · Cuối HK1 & HK2) và đề cương chuyên đề chấm điểm ngay.`,
        progressPercent:
          activeGrade === 5
            ? Math.min(100, Math.round((g5OfficialCorrectCount / Math.max(1, liveOfficialCount)) * 100))
            : Math.round((completedPartsCount / Math.max(1, OFFICIAL_PARTS.length)) * 100),
        accentText: 'text-[#0369A1]',
        progressBarColor: 'bg-gradient-to-r from-[#0284C7] to-[#38BDF8]',
        footerLeftText:
          activeGrade === 5
            ? `Đúng ${g5OfficialCorrectCount}/${liveOfficialCount} câu trọng tâm`
            : `Xong ${completedPartsCount}/${OFFICIAL_PARTS.length} phần`,
        mistakesCount: officialMistakesCount,
        cornerIcon: <BookOpenCheck className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'official-review' },
      },
      {
        id: 'extended-practice',
        kingdomTag: 'Cổng 04 · Làm thêm nâng cao',
        title: 'Luyện Đề Mở Rộng',
        countLabel: `${liveExtendedCount} câu`,
        purposeLine: 'Tạo đề mới 10–30 câu theo mức Dễ/Vừa/Khó, có bài nghe và đọc hiểu.',
        progressPercent: Math.min(
          100,
          Math.round((extendedCorrectCount / Math.max(1, liveExtendedCount)) * 100)
        ),
        accentText: 'text-[#0F766E]',
        progressBarColor: 'bg-gradient-to-r from-[#0D9488] to-[#2DD4BF]',
        footerLeftText: `Đúng ${extendedCorrectCount}/${liveExtendedCount} câu`,
        mistakesCount: extendedMistakesCount,
        cornerIcon: <Sparkles className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'extended-practice' },
      },
      {
        id: 'mini-games',
        kingdomTag: 'Cổng 05 · Vừa chơi vừa nhớ bài',
        title: 'Kho 8 Trò Chơi',
        countLabel: '8 trò chơi',
        purposeLine: 'Đua xe, Bắn bóng bay, Lật thẻ từ, Rung Chuông Vàng giúp nhớ bài cực nhanh.',
        progressPercent: Math.round((wonMiniGamesCount / 8) * 100),
        accentText: 'text-[#C2410C]',
        progressBarColor: 'bg-gradient-to-r from-[#EA580C] to-[#FBBF24]',
        footerLeftText: `Chinh phục ${wonMiniGamesCount}/8 trò`,
        cornerIcon: <Gamepad2 className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'mini-games' },
      },
      {
        id: 'boss-battle',
        kingdomTag: 'Cổng 06 · Thử thách tổng hợp',
        title: 'Đấu Trường 6 Boss',
        countLabel: '6 Boss',
        purposeLine: 'Đánh bại 6 Thủ lĩnh theo kỹ năng để kiểm tra sức mạnh và nhận +200 XP.',
        progressPercent: Math.round((defeatedBossesCount / 6) * 100),
        accentText: 'text-[#6D28D9]',
        progressBarColor: 'bg-gradient-to-r from-[#6D28D9] to-[#A78BFA]',
        footerLeftText: `Đánh bại ${defeatedBossesCount}/6 Boss`,
        cornerIcon: <Swords className="w-4 h-4 text-[#FDE047]" />,
        route: { page: 'boss-battle' },
      },
    ] as PortalWorldCard[]
  ).filter((card) => shouldDisplayFeatureOnHub(card.id as SiteFeatureId));

  // Tier 4: Compact horizontal cards for daily study & lookup tools (Vocab -> Skill Training -> Mistakes)
  const studyTools = [
    {
      id: 'vocab-grammar',
      title: 'Từ vựng, Ngữ âm & Ngữ pháp',
      meta: 'Starter & Unit 1–20 · IPA',
      description: 'Tra nhanh từ vựng cả 20 Unit (HK1 & HK2), Flashcard, Phonics và ngữ pháp.',
      image: HUB_SECTION_IMAGES['vocab-grammar'],
      accentText: 'text-[#C2410C]',
      fallbackGradient: 'from-[#EA580C] to-[#F59E0B]',
      icon: <BookMarked className="w-5 h-5 text-white" />,
      route: { page: 'vocab-grammar' } as AppRoute,
    },
    {
      id: 'skill-training',
      title: 'Luyện theo Dạng bài',
      meta: activeGrade === 5 ? 'Đủ dạng bài Lớp 5' : '13 dạng kỹ năng',
      description:
        activeGrade === 5
          ? 'Rèn riêng ngữ âm, trọng âm, điền từ, sắp xếp câu, đọc hiểu hoặc sửa lỗi.'
          : 'Rèn riêng ghép chữ, sắp xếp câu, xem giờ, đọc hiểu hoặc sửa lỗi.',
      image: HUB_SECTION_IMAGES['skill-training'],
      accentText: 'text-[#6D28D9]',
      fallbackGradient: 'from-[#4F46E5] to-[#0EA5E9]',
      icon: <Layers className="w-5 h-5 text-white" />,
      route: { page: 'skill-training' } as AppRoute,
    },
    {
      id: 'mistakes',
      title: 'Sổ tay Câu sai',
      meta:
        unresolvedMistakesCount > 0
          ? `${unresolvedMistakesCount} câu cần ôn lại`
          : 'Không có câu sai tồn đọng',
      description: 'Tự động gom câu làm nhầm để sửa lại và nhận +5 XP mỗi câu đúng.',
      image: HUB_SECTION_IMAGES.mistakes,
      accentText: 'text-[#BE123C]',
      fallbackGradient: 'from-[#BE123C] to-[#F59E0B]',
      icon: <NotebookPen className="w-5 h-5 text-white" />,
      route: { page: 'mistakes' } as AppRoute,
    },
  ].filter((tool) => shouldDisplayFeatureOnHub(tool.id as SiteFeatureId));

  // Tier 5: Slim bottom utility shortcuts (Reports -> Avatar & Pet -> Settings)
  const utilityShortcuts = [
    {
      id: 'reports',
      featureId: 'reports' as SiteFeatureId,
      title: 'Báo cáo Học tập',
      meta: previewAsGuest
        ? '0 lượt làm bài đã lưu'
        : `${progress.attemptsHistory.length} lượt làm bài đã lưu`,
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

  // Smart Hero CTA candidates prioritized along the pedagogical flow (always matching unlocked features)
  const rawHeroCtaOptions: Array<{
    featureId: SiteFeatureId;
    label: string;
    route: AppRoute;
    icon: React.ReactNode;
  }> = [
    {
      featureId: 'adventure-map',
      label: 'Học Theo Unit',
      route: { page: 'adventure-map' },
      icon: <Compass className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'vocab-grammar',
      label: 'Sổ Tay Từ Vựng',
      route: { page: 'vocab-grammar' },
      icon: <BookMarked className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'interactive-lab',
      label: 'Phòng Phonics & Ngữ Âm',
      route: { page: 'phonics-studio' },
      icon: <Headphones className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'official-review',
      label: 'Ôn Thi & Đề Kiểm Tra',
      route: { page: 'official-review' },
      icon: <BookOpenCheck className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'extended-practice',
      label: 'Luyện Đề Mở Rộng',
      route: { page: 'extended-practice' },
      icon: <Sparkles className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'skill-training',
      label: 'Luyện theo Dạng bài',
      route: { page: 'skill-training' },
      icon: <Layers className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'mini-games',
      label: 'Kho 8 Trò Chơi',
      route: { page: 'mini-games' },
      icon: <Gamepad2 className="w-4 h-4 text-[#7DD3FC]" />,
    },
    {
      featureId: 'boss-battle',
      label: 'Đấu Trường 6 Boss',
      route: { page: 'boss-battle' },
      icon: <Swords className="w-4 h-4 text-[#7DD3FC]" />,
    },
  ];
  const heroCtaOptions = rawHeroCtaOptions.filter((cta) =>
    effectiveIsFeatureVisible(cta.featureId)
  );

  const primaryHeroCta = heroCtaOptions[0];
  const secondaryHeroCta = heroCtaOptions[1];

  const handleResumeSession = () => {
    if (!activeSession) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: activeSession.sessionKey,
      title: activeSession.title,
      subtitle: 'Tiếp tục phiên đã lưu',
      sourceMode: activeSession.sourceMode,
      partNumber: activeSession.partNumber,
      questionIds: activeSession.questionOrder,
      forceRestart: false,
      returnTo: 'hub',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* TIER 0: MOBILE-FIRST 3-STEP TODAY STUDY ROADMAP (1-TAP TO LEARN + ZALO REPORT) */}
      <TodayStudyRoadmapCard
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

      {/* TIER 1: HERO COMMAND BANNER */}
      <section
        className={`rounded-3xl overflow-hidden shadow-[0_14px_32px_rgba(15,23,42,0.16)] grid grid-cols-1 lg:grid-cols-12 items-stretch border-2 transition-colors ${
          activeGrade === 5
            ? 'bg-[#0B3B36] border-[#0F766E]/80 ring-2 ring-[#CBE5DF]'
            : 'bg-[#0F1E3F] border-[#0284C7]/75 ring-4 ring-sky-100/80'
        }`}
      >
        {/* Left 7 Cols: Crisp Title + 1-Line Pitch + Smart Primary CTAs */}
        <div className="lg:col-span-7 relative px-5 py-5 sm:px-7 sm:py-6 flex flex-col justify-center overflow-hidden">
          {!heroImgError && (
            <img
              src={
                activeGrade === 5
                  ? G5_HERO_BANNER_IMAGE
                  : GENERATED_IMAGES.heroFloatingIslands
              }
              alt={`Hành trình Tiếng Anh ${activeGrade} Global Success`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className={`absolute inset-0 w-full h-full object-cover ${
                activeGrade === 5
                  ? 'scale-[1.09] object-[65%_48%] opacity-85'
                  : 'opacity-82'
              }`}
            />
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-r ${
              activeGrade === 5
                ? 'from-[#072B27]/96 via-[#0B3E38]/84 to-[#0F524B]/30'
                : 'from-[#0B1733]/96 via-[#0E1E40]/84 to-[#0F1E3F]/42'
            }`}
          />

          <div className="relative z-10 space-y-2.5 max-w-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`text-xs sm:text-sm font-extrabold tracking-wide ${
                  activeGrade === 5 ? 'text-[#99F6E4]' : 'text-[#7DD3FC]'
                }`}
              >
                {gradeMeta.bookTitleVi} · 20 Unit
              </div>
              {canSwitchGrade && (
                <div
                  role="group"
                  aria-label="Chuyển đổi khối lớp trên trang chủ"
                  className="inline-flex items-center gap-0.5 rounded-xl bg-black/30 backdrop-blur-xs p-0.5 border border-white/20"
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
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white leading-tight text-balance drop-shadow-xs">
              {gradeMeta.heroTitleVi}
            </h1>
            <p className="text-xs sm:text-sm text-white/92 font-semibold leading-relaxed">
              {activeGrade === 5
                ? 'Khung chuẩn 20 Unit Tiếng Anh 5 Global Success (HK1 & HK2): Từ vựng, Ngữ pháp, Ngữ âm trọng âm & bài tập tương tác.'
                : 'Học từ vựng & 20 Unit SGK, thực hành tương tác, ôn 25 phần đề cương và luyện đề mở rộng có chấm điểm ngay.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {activeSession ? (
                <>
                  <button
                    type="button"
                    onClick={handleResumeSession}
                    className="btn-3d btn-3d-gold px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0 tabular-nums"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Tiếp tục {activeSessionShortLabel} ({activeSession.currentIndex + 1}/
                    {activeSession.questionOrder.length})
                  </button>
                  {primaryHeroCta && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        safeNavigate(primaryHeroCta.route);
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {primaryHeroCta.icon}
                      {primaryHeroCta.label}
                    </button>
                  )}
                </>
              ) : (
                <>
                  {primaryHeroCta && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        safeNavigate(primaryHeroCta.route);
                      }}
                      className="btn-3d btn-3d-gold px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {primaryHeroCta.label}
                    </button>
                  )}
                  {secondaryHeroCta && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        safeNavigate(secondaryHeroCta.route);
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-display font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {secondaryHeroCta.icon}
                      {secondaryHeroCta.label}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Compact XP Bar + 2 Inline Exam Metrics + Distinct Companion Tip */}
        <div
          className={`lg:col-span-5 border-t lg:border-t-0 lg:border-l border-white/12 px-4 py-4 sm:px-5 sm:py-5 flex flex-col justify-between gap-3 transition-colors ${
            activeGrade === 5 ? 'bg-[#0E443E]/96' : 'bg-[#122246]/95'
          }`}
        >
          {/* Row 1: Level & XP Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
              <span className={activeGrade === 5 ? 'text-[#99F6E4] truncate' : 'text-[#FBBF24] truncate'}>
                Cấp {lvl.level} · {lvl.titleVi}
              </span>
              <span
                className={`tabular-nums shrink-0 ${
                  activeGrade === 5 ? 'text-[#FCD34D]' : 'text-[#FDE047]'
                }`}
              >
                {lvl.currentLevelXp}/{lvl.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  activeGrade === 5
                    ? 'bg-gradient-to-r from-[#2DD4BF] via-[#34D399] to-[#FCD34D]'
                    : 'bg-gradient-to-r from-[#22C55E] via-[#FBBF24] to-[#38BDF8]'
                }`}
                style={{ width: `${Math.max(4, lvl.progressPercent)}%` }}
              />
            </div>
          </div>

          {/* Row 2: 2 Slim Exam Stat Tiles */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                handleOpenFeature('official-review', 'Ôn Thi & Đề Kiểm Tra HK1 · HK2', {
                  page: 'official-review',
                })
              }
              className="rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-white/85 inline-flex items-center gap-1">
                {isFeatureLockedForGuest('official-review') && (
                  <Lock className="w-3 h-3 text-[#FCD34D] shrink-0" />
                )}
                <span>Ôn thi</span>
              </span>
              <span className="font-display text-sm sm:text-base font-extrabold text-white tabular-nums">
                {activeGrade === 5
                  ? `${completedUnitsCount}/${totalUnitsCount} Unit`
                  : `${completedPartsCount}/${OFFICIAL_PARTS.length}`}
              </span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleOpenFeature('mistakes', 'Sổ tay Câu sai', { page: 'mistakes' })
              }
              className="rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-white/85 inline-flex items-center gap-1">
                {isFeatureLockedForGuest('mistakes') && (
                  <Lock className="w-3 h-3 text-[#FCD34D] shrink-0" />
                )}
                <span>Câu cần sửa</span>
              </span>
              <span
                className={`font-display text-sm sm:text-base font-extrabold tabular-nums ${
                  unresolvedMistakesCount > 0 ? 'text-[#FCD34D]' : 'text-[#5EEAD4]'
                }`}
              >
                {unresolvedMistakesCount} câu
              </span>
            </button>
          </div>

          {/* Row 3: Slim Pet Next-Step Tip (never duplicates Active Session) */}
          <button
            type="button"
            onClick={companionTip.onClick}
            className="rounded-xl bg-white/[0.1] hover:bg-white/[0.16] border border-white/18 px-3 py-2.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer group"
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
                  activeGrade === 5 ? 'text-[#FCD34D]' : 'text-[#BAE6FD]'
                }`}
              >
                {companionTip.kicker}
              </div>
              <p className="text-xs font-semibold text-white/95 leading-snug truncate">
                {companionTip.message}
              </p>
            </div>
            <ArrowRight
              className={`w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${
                activeGrade === 5 ? 'text-[#5EEAD4]' : 'text-[#7DD3FC]'
              }`}
            />
          </button>
        </div>
      </section>

      {/* TIER 2: SLIM SINGLE-ROW DAILY QUESTS STRIP (~75px) */}
      <section
        className={`rounded-2xl bg-white border shadow-sm px-3.5 py-2.5 flex flex-col lg:flex-row lg:items-center gap-3 transition-colors ${
          activeGrade === 5 ? 'border-[#CBE5DF]' : 'border-sky-200/90'
        }`}
      >
        <div className="flex items-center justify-between lg:justify-start gap-2.5 shrink-0 lg:pr-3 lg:border-r lg:border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display text-sm font-extrabold text-slate-900 leading-tight whitespace-nowrap">
                Nhiệm vụ hôm nay
              </div>
              <div className="text-xs font-bold text-slate-600 tabular-nums">
                Hoàn thành {completedDailyCount}/3
              </div>
            </div>
          </div>

          {shouldDisplayFeatureOnHub('hall-of-fame') && (
            <button
              type="button"
              onClick={() =>
                handleOpenFeature('hall-of-fame', 'Đại sảnh Vinh danh', {
                  page: 'hall-of-fame',
                })
              }
              className={`lg:hidden text-xs font-extrabold inline-flex items-center gap-1 hover:underline cursor-pointer whitespace-nowrap ${
                isFeatureLockedForGuest('hall-of-fame')
                  ? 'text-amber-700'
                  : activeGrade === 5
                    ? 'text-[#0F766E]'
                    : 'text-[#0284C7]'
              }`}
            >
              {isFeatureLockedForGuest('hall-of-fame') && <Lock className="w-3 h-3 shrink-0" />}
              <span>Huy hiệu →</span>
            </button>
          )}
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
          {dailyQuests.map((q) => {
            const claimed = previewAsGuest ? false : progress.dailyQuest.claimedIds.includes(q.id);
            const ready = q.current >= q.target && !claimed;
            const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
            return (
              <div
                key={q.id}
                className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2.5 transition-colors ${
                  ready
                    ? 'bg-emerald-50/90 border-emerald-300'
                    : claimed
                      ? 'bg-slate-50/80 border-emerald-200/70'
                      : activeGrade === 5
                        ? 'bg-[#F2FAF8] border-[#D1EAE4]'
                        : 'bg-sky-50/40 border-slate-200/80'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 truncate">{q.title}</span>
                    <span
                      className={`text-xs font-extrabold tabular-nums shrink-0 ${
                        activeGrade === 5 ? 'text-[#0F766E]' : 'text-[#0369A1]'
                      }`}
                    >
                      {q.current}/{q.target}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        activeGrade === 5
                          ? 'bg-gradient-to-r from-[#0F766E] via-[#14B8A6] to-[#F59E0B]'
                          : 'bg-gradient-to-r from-[#0284C7] via-[#22C55E] to-[#F59E0B]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {claimed ? (
                  <span
                    className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                    title={`Đã nhận +${q.xp} XP · +${q.gold} Vàng`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Xong
                  </span>
                ) : ready ? (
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

        {shouldDisplayFeatureOnHub('hall-of-fame') && (
          <button
            type="button"
            onClick={() =>
              handleOpenFeature('hall-of-fame', 'Đại sảnh Vinh danh', { page: 'hall-of-fame' })
            }
            className={`hidden lg:inline-flex items-center gap-1 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isFeatureLockedForGuest('hall-of-fame')
                ? 'text-amber-700 hover:text-amber-800'
                : activeGrade === 5
                  ? 'text-[#0F766E] hover:text-[#0B3B36]'
                  : 'text-[#0284C7] hover:text-[#0369A1]'
            }`}
          >
            {isFeatureLockedForGuest('hall-of-fame') && <Lock className="w-3.5 h-3.5 shrink-0" />}
            <span>Huy hiệu →</span>
          </button>
        )}
      </section>

      {/* TIER 3: PRIMARY FOCAL POINT — CONQUEST GATES */}
      {mainWorldPortals.length > 0 && (
        <section
          className={`rounded-3xl border p-4 sm:p-5 space-y-4 transition-colors ${
            activeGrade === 5
              ? 'bg-gradient-to-b from-[#EFF8F6] via-[#F7FCFB] to-white border-[#CBE5DF]'
              : 'bg-gradient-to-b from-sky-50/75 via-blue-50/35 to-white border-sky-200/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-1.5 h-7 rounded-full shrink-0 ${
                  activeGrade === 5
                    ? 'bg-gradient-to-b from-[#0F766E] to-[#2DD4BF]'
                    : 'bg-gradient-to-b from-[#0284C7] to-[#38BDF8]'
                }`}
              />
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-tight">
                {mainWorldPortals.length} Cổng Chinh Phục{' '}
                <span className={activeGrade === 5 ? 'text-[#0F766E]' : 'text-[#0369A1]'}>
                  Tiếng Anh Lớp {activeGrade}
                </span>
              </h2>
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
              {liveOfficialCount + liveExtendedCount} câu hỏi · 20 Unit (HK1 &amp; HK2)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {mainWorldPortals.map((card) => {
              const lockedForGuest = isFeatureLockedForGuest(card.id as SiteFeatureId);
              return (
                <div
                  key={card.id}
                  onClick={() =>
                    handleOpenFeature(card.id as SiteFeatureId, card.title, card.route)
                  }
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenFeature(card.id as SiteFeatureId, card.title, card.route);
                    }
                  }}
                  className={`portal-card flex flex-col cursor-pointer group focus:outline-none focus-visible:ring-2 ${
                    activeGrade === 5
                      ? 'border-[#CBE5DF] focus-visible:ring-[#0F766E]'
                      : 'border-sky-200/80 focus-visible:ring-sky-500'
                  } ${
                    lockedForGuest
                      ? 'hover:border-amber-400/80'
                      : activeGrade === 5
                        ? 'hover:border-[#0F766E]'
                        : 'hover:border-[#0284C7]'
                  }`}
                >
                  {/* Unobstructed 16:10 Full-Clarity Artwork Showcase (Zero Text Clutter Over Art) */}
                  <div
                    className={`relative aspect-[16/10] w-full overflow-hidden border-b ${
                      activeGrade === 5
                        ? 'bg-[#0B3B36] border-[#DFEFEA]'
                        : 'bg-[#0F1E3F] border-slate-100'
                    }`}
                  >
                    <div
                      className={`w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
                        lockedForGuest ? 'grayscale-[40%] opacity-80' : ''
                      }`}
                    >
                      <IslandPortalArt variant={card.id} grade={activeGrade} />
                    </div>

                    {/* Clean Minimal Grade Marker Top-Left */}
                    <div
                      className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg shadow-sm border text-[11px] font-display font-extrabold tracking-wide leading-none backdrop-blur-xs ${
                        activeGrade === 5
                          ? 'bg-[#0B3B36]/88 border-[#5EEAD4]/45 text-[#FEF08A]'
                          : 'bg-[#0369A1]/90 border-sky-200/75 text-white'
                      }`}
                    >
                      Lớp {activeGrade}
                    </div>

                    {lockedForGuest ? (
                      <div className="absolute top-2.5 right-2.5 px-2.5 py-1.5 rounded-xl bg-[#0F1E3F]/92 shadow-sm border border-amber-300/80 text-[#FCD34D] inline-flex items-center gap-1.5 text-xs font-extrabold">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>Thành viên</span>
                      </div>
                    ) : (
                      <div
                        className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-xl shadow-sm border flex items-center justify-center backdrop-blur-xs transition-transform duration-200 group-hover:scale-105 ${
                          activeGrade === 5
                            ? 'bg-[#0B3B36]/85 border-[#5EEAD4]/45'
                            : 'bg-[#0F1E3F]/85 border-amber-300/60'
                        }`}
                      >
                        {card.cornerIcon}
                      </div>
                    )}
                  </div>

                  {/* Crisp High-Contrast Editorial Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-extrabold truncate ${card.accentText}`}>
                          {card.kingdomTag}
                        </span>
                        <span className="font-bold text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                          {card.countLabel}
                        </span>
                      </div>
                      <h3
                        className={`font-display text-lg sm:text-xl font-extrabold text-slate-900 leading-snug transition-colors ${
                          activeGrade === 5
                            ? 'group-hover:text-[#0F766E]'
                            : 'group-hover:text-[#0369A1]'
                        }`}
                      >
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed line-clamp-2">
                        {card.purposeLine}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2.5 border-t border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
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

                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold">
                        {lockedForGuest ? (
                          <span className="text-xs font-semibold text-slate-500 truncate">
                            Đăng ký để mở khóa toàn bộ
                          </span>
                        ) : card.mistakesCount && card.mistakesCount > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenFeature('mistakes', 'Sổ tay Câu sai', { page: 'mistakes' });
                            }}
                            className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-700 underline decoration-rose-300 underline-offset-2 cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Ôn {card.mistakesCount} câu sai
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-slate-600 truncate tabular-nums">
                            {card.footerLeftText}
                          </span>
                        )}

                        {lockedForGuest ? (
                          <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-amber-700">
                            <Lock className="w-3.5 h-3.5 shrink-0" />
                            <span>Khóa</span>
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform ${card.accentText}`}
                          >
                            Mở cổng
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TIER 4: COMPACT HORIZONTAL STUDY & LOOKUP TOOLS */}
      {studyTools.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-tight">
              Rèn kỹ năng &amp; Sổ tay tra cứu nhanh{' '}
              <span className={activeGrade === 5 ? 'text-[#0F766E]' : 'text-[#0369A1]'}>
                · Lớp {activeGrade}
              </span>
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Củng cố đúng kỹ năng còn yếu và sửa lỗi sai
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {studyTools.map((tool) => {
              const lockedForGuest = isFeatureLockedForGuest(tool.id as SiteFeatureId);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() =>
                    handleOpenFeature(tool.id as SiteFeatureId, tool.title, tool.route)
                  }
                  className={`rounded-2xl bg-white border shadow-sm hover:shadow-md p-3.5 flex items-center gap-3.5 text-left transition-all duration-200 cursor-pointer group focus:outline-none focus-visible:ring-2 ${
                    activeGrade === 5
                      ? 'focus-visible:ring-[#0F766E]'
                      : 'focus-visible:ring-sky-500'
                  } ${
                    lockedForGuest
                      ? 'border-slate-200/90 hover:border-amber-300'
                      : activeGrade === 5
                        ? 'border-[#CBE5DF] hover:border-[#0F766E]/75'
                        : 'border-slate-200/90 hover:border-sky-300'
                  }`}
                >
                  <div
                    className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br ${tool.fallbackGradient} flex items-center justify-center`}
                  >
                    {!failedToolImages[tool.id] ? (
                      <img
                        src={tool.image}
                        alt={`Minh họa ${tool.title}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedToolImages((prev) => ({ ...prev, [tool.id]: true }))
                        }
                        className={`w-full h-full object-cover select-none transition-transform duration-300 ease-out group-hover:scale-105 ${
                          lockedForGuest ? 'grayscale-[45%] opacity-75' : ''
                        }`}
                      />
                    ) : (
                      tool.icon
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
                        lockedForGuest ? 'text-amber-700' : tool.accentText
                      }`}
                    >
                      {lockedForGuest ? 'Dành cho Thành viên' : tool.meta}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-extrabold text-slate-900 leading-snug truncate">
                        {tool.title}
                      </h3>
                      {lockedForGuest ? (
                        <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                      ) : (
                        <ArrowRight
                          className={`w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${tool.accentText}`}
                        />
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
                      {tool.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* STUDENT APP INSTALLATION AREA (auto-hides when running as installed standalone app or in preview) */}
      {!previewAsGuest && <PWAInstallSection variant="hub" />}

      {/* TIER 5: SLIM BOTTOM UTILITY SHORTCUT STRIP */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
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
              className="rounded-xl px-3 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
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
              {lockedForGuest ? (
                <Lock className="w-4 h-4 text-amber-600 shrink-0" />
              ) : (
                <ArrowRight
                  className={`w-4 h-4 text-slate-500 group-hover:translate-x-0.5 transition-all shrink-0 ${
                    activeGrade === 5
                      ? 'group-hover:text-[#0F766E]'
                      : 'group-hover:text-[#0284C7]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </section>
    </div>
  );
};
