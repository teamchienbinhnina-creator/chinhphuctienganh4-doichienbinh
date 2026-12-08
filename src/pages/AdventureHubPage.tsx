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
  Map,
  NotebookPen,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Swords,
  UserCheck,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { GENERATED_IMAGES } from '../data/assets';
import { APPROVED_OFFICIAL_QUESTIONS } from '../data/officialQuestions';
import { EXTENDED_BANK_STATUS } from '../data/extendedQuestions';
import { OFFICIAL_PARTS } from '../data/parts';
import {
  ACHIEVEMENT_CATALOG,
  DAILY_QUEST_CATALOG,
  INVENTORY_CATALOG,
  getCompletedOfficialPartsCount,
  getExploredSimLabsCount,
  getTotalOfficialStars,
  getUniqueExtendedCorrectCount,
  getUnitCompletionStats,
} from '../data/gamificationCatalog';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { PetBadge } from '../components/AvatarPetArt';
import { IslandPortalArt, type PortalIslandVariant } from '../components/IslandPortalArt';
import { soundService } from '../services/soundService';

interface AdventureHubPageProps {
  onNavigate: (route: AppRoute) => void;
}

interface PortalWorldCard {
  id: PortalIslandVariant;
  kingdomTag: string;
  title: string;
  countLabel: string;
  statsLine: string;
  description: string;
  progressPercent: number;
  accentText: string;
  progressBarColor: string;
  footerLeftText: string;
  mistakesCount?: number;
  cornerIcon: React.ReactNode;
  route: AppRoute;
}

export const AdventureHubPage: React.FC<AdventureHubPageProps> = ({ onNavigate }) => {
  const { progress, claimDailyQuest } = useGame();
  const [heroImgError, setHeroImgError] = useState(false);

  const lvl = getLevelInfo(progress.xp);
  const totalStars = useMemo(() => getTotalOfficialStars(progress), [progress]);
  const maxOfficialStars = OFFICIAL_PARTS.length * 3;
  const completedPartsCount = useMemo(() => getCompletedOfficialPartsCount(progress), [progress]);
  const unresolvedMistakesCount = useMemo(
    () => Object.values(progress.mistakes).filter((m) => !m.resolved).length,
    [progress.mistakes]
  );

  const officialMistakesCount = useMemo(
    () =>
      Object.values(progress.mistakes).filter((m) => !m.resolved && m.partNumber > 0).length,
    [progress.mistakes]
  );
  const extendedMistakesCount = useMemo(
    () =>
      Object.values(progress.mistakes).filter((m) => !m.resolved && m.partNumber === 0).length,
    [progress.mistakes]
  );

  const extendedCorrectCount = useMemo(
    () => getUniqueExtendedCorrectCount(progress),
    [progress]
  );
  const exploredLabsCount = useMemo(() => getExploredSimLabsCount(progress), [progress]);
  const completedUnitsCount = useMemo(
    () => getUnitCompletionStats(progress).filter((u) => u.isCompleted).length,
    [progress]
  );

  const wonMiniGamesCount = useMemo(
    () =>
      new Set(
        progress.awardedEventIds
          .filter((e) => e.startsWith('minigame-win:'))
          .map((e) => e.split(':')[1])
      ).size,
    [progress.awardedEventIds]
  );

  const defeatedBossesCount = useMemo(
    () =>
      new Set(
        progress.awardedEventIds
          .filter((e) => e.startsWith('boss-win:'))
          .map((e) => e.split(':')[1])
      ).size,
    [progress.awardedEventIds]
  );

  const unlockedBadgesCount = useMemo(
    () =>
      ACHIEVEMENT_CATALOG.filter(
        (ach) =>
          ach.getProgress(progress) >= ach.target ||
          progress.unlockedAchievementIds.includes(ach.id)
      ).length,
    [progress]
  );

  const dailyQuests = DAILY_QUEST_CATALOG.slice(0, 3).map((q) => ({
    id: q.id,
    title: q.titleVi,
    current: q.getCurrent(progress),
    target: q.target,
    xp: q.xp,
    gold: q.gold,
    gems: q.gems,
  }));

  const activeSessionEntries = Object.values(progress.activeSessions);

  // 6 Main Floating-Island World Portals (matching Image 1 & Image 2 layout!)
  const mainWorldPortals: PortalWorldCard[] = [
    {
      id: 'official-review',
      kingdomTag: 'Đảo Đề Cương Chính Thức',
      title: 'Đề cương 25 Phần',
      countLabel: `${APPROVED_OFFICIAL_QUESTIONS.length} câu`,
      statsLine: '25 phần ôn tập · 13 dạng bài · Đáp án & lời giải',
      description:
        'Ôn tập trọn bộ Đề cương Học kỳ I (Unit 1–10): từ vựng, xem đồng hồ, ghép câu, đọc hiểu và sửa lỗi.',
      progressPercent: Math.round((completedPartsCount / Math.max(1, OFFICIAL_PARTS.length)) * 100),
      accentText: 'text-[#0369A1]',
      progressBarColor: 'bg-[#0EA5E9]',
      footerLeftText: 'Từ vựng · Đồng hồ · Ngữ pháp',
      mistakesCount: officialMistakesCount,
      cornerIcon: <BookOpenCheck className="w-6 h-6 text-[#0284C7]" />,
      route: { page: 'official-review' },
    },
    {
      id: 'extended-practice',
      kingdomTag: 'Học viện Global Success',
      title: 'Ngân hàng Mở rộng',
      countLabel: `${EXTENDED_BANK_STATUS.totalApproved} câu`,
      statsLine: `10 Unit SGK · ${EXTENDED_BANK_STATUS.totalPassages} bài đọc · 3 mức độ khó`,
      description:
        'Luyện thêm câu hỏi mới bám sát SGK Tiếng Anh 4 tập 1 theo chế độ 10, 20, 30 câu hoặc theo mức độ thành thạo.',
      progressPercent: Math.min(
        100,
        Math.round((extendedCorrectCount / Math.max(1, EXTENDED_BANK_STATUS.totalApproved)) * 100)
      ),
      accentText: 'text-[#0F766E]',
      progressBarColor: 'bg-[#14B8A6]',
      footerLeftText: 'Phonics · Bài đọc · Nghe hiểu',
      mistakesCount: extendedMistakesCount,
      cornerIcon: <Sparkles className="w-6 h-6 text-[#0F766E]" />,
      route: { page: 'extended-practice' },
    },
    {
      id: 'adventure-map',
      kingdomTag: 'Quần đảo Tri thức',
      title: 'Bản đồ 10 Unit',
      countLabel: '10 Unit',
      statsLine: '10 hòn đảo chủ điểm · Từ vựng, Ngữ pháp & Đấu Boss',
      description:
        'Khám phá từng hòn đảo từ Unit 1 đến Unit 10 theo lộ trình trực quan, không khóa kiến thức.',
      progressPercent: Math.round((completedUnitsCount / 10) * 100),
      accentText: 'text-[#15803D]',
      progressBarColor: 'bg-[#22C55E]',
      footerLeftText: `Đã hoàn thành ${completedUnitsCount}/10 đảo`,
      cornerIcon: <Map className="w-6 h-6 text-[#16A34A]" />,
      route: { page: 'adventure-map' },
    },
    {
      id: 'interactive-lab',
      kingdomTag: 'Xưởng Thực Hành 3D',
      title: '10 Góc Thực Hành',
      countLabel: '10 góc',
      statsLine: 'Đồng hồ kéo kim · Tàu ghép câu · Nghe & Nói',
      description:
        'Học tiếng Anh qua tương tác trực tiếp: xoay kim đồng hồ, xếp toa tàu câu, soi lỗi ngữ pháp và luyện phát âm.',
      progressPercent: Math.min(100, Math.round((exploredLabsCount / 10) * 100)),
      accentText: 'text-[#BE185D]',
      progressBarColor: 'bg-[#EC4899]',
      footerLeftText: `Đã khám phá ${exploredLabsCount}/10 góc`,
      cornerIcon: <Headphones className="w-6 h-6 text-[#DB2777]" />,
      route: { page: 'interactive-lab' },
    },
    {
      id: 'mini-games',
      kingdomTag: 'Vương quốc Trò chơi',
      title: '8 Mini Games',
      countLabel: '8 trò chơi',
      statsLine: 'Đua xe · Bắn bóng · Lật thẻ · Rung Chuông Vàng',
      description:
        'Chơi vui mà học chắc: chọn Unit và độ khó trước khi chơi, tự động cộng XP và lưu câu sai để ôn lại.',
      progressPercent: Math.round((wonMiniGamesCount / 8) * 100),
      accentText: 'text-[#C2410C]',
      progressBarColor: 'bg-[#F97316]',
      footerLeftText: `Đã chinh phục ${wonMiniGamesCount}/8 trò chơi`,
      cornerIcon: <Gamepad2 className="w-6 h-6 text-[#EA580C]" />,
      route: { page: 'mini-games' },
    },
    {
      id: 'boss-battle',
      kingdomTag: 'Đấu trường Danh dự',
      title: 'Đấu Trường 6 Boss',
      countLabel: '6 Boss',
      statsLine: 'Word Monster · Clock Robot · Dragon · Final Boss',
      description:
        'Thử thách 6 Thủ lĩnh theo từng kỹ năng trọng tâm để nhận thưởng +200 XP và huy hiệu Huyền thoại.',
      progressPercent: Math.round((defeatedBossesCount / 6) * 100),
      accentText: 'text-[#6D28D9]',
      progressBarColor: 'bg-[#7C3AED]',
      footerLeftText: `Đã đánh bại ${defeatedBossesCount}/6 Boss`,
      cornerIcon: <Swords className="w-6 h-6 text-[#7C3AED]" />,
      route: { page: 'boss-battle' },
    },
  ];

  // Section 2A: Study & Review Tools
  const studyTools = [
    {
      id: 'skill-training',
      title: 'Luyện theo Dạng bài',
      meta: '13 dạng bài tương tác',
      description: 'Chọn luyện riêng ghép chữ, sắp xếp câu, xem giờ, đọc hiểu hoặc tìm lỗi sai.',
      iconBg: 'bg-violet-100 text-violet-700',
      icon: <Layers className="w-5 h-5" />,
      route: { page: 'skill-training' } as AppRoute,
    },
    {
      id: 'vocab-grammar',
      title: 'Từ vựng & Ngữ pháp',
      meta: 'Unit 1–10 · Có phát âm & IPA',
      description: 'Tra cứu từ vựng SGK, luyện ngữ âm và công thức câu ngắn gọn dễ nhớ.',
      iconBg: 'bg-orange-100 text-orange-700',
      icon: <BookMarked className="w-5 h-5" />,
      route: { page: 'vocab-grammar' } as AppRoute,
    },
    {
      id: 'mistakes',
      title: 'Sổ tay Câu sai',
      meta:
        unresolvedMistakesCount > 0
          ? `${unresolvedMistakesCount} câu đang cần rèn lại`
          : 'Chưa có câu sai tồn đọng',
      description: 'Tự động gom mọi câu làm nhầm để em ôn tập lại và nhận thưởng +5 XP khi sửa đúng.',
      iconBg: 'bg-rose-100 text-rose-700',
      icon: <NotebookPen className="w-5 h-5" />,
      route: { page: 'mistakes' } as AppRoute,
    },
  ];

  // Section 2B: Student Profile, Reports & Eye-Care Settings
  const profileTools = [
    {
      id: 'avatar-pet',
      title: 'Nhân vật & Thú cưng',
      meta: `${progress.gold} Vàng · ${progress.ownedItemIds.length}/${INVENTORY_CATALOG.length} trang bị`,
      description: 'Chọn Chiến binh 3D, Thú cưng đồng hành và mở khóa phụ kiện bằng Vàng học tập.',
      iconBg: 'bg-amber-100 text-amber-700',
      icon: <UserCheck className="w-5 h-5" />,
      route: { page: 'avatar-pet' } as AppRoute,
    },
    {
      id: 'reports',
      title: 'Báo cáo Học tập',
      meta: `${progress.attemptsHistory.length} lượt làm bài đã lưu`,
      description: 'Xem thống kê độ chính xác từng phần, kỹ năng mạnh và gợi ý phần nên ôn tiếp.',
      iconBg: 'bg-sky-100 text-sky-700',
      icon: <BarChart3 className="w-5 h-5" />,
      route: { page: 'reports' } as AppRoute,
    },
    {
      id: 'settings',
      title: 'Cài đặt & Bảo vệ mắt',
      meta: `${unlockedBadgesCount}/${ACHIEVEMENT_CATALOG.length} huy hiệu · Chỉnh cỡ chữ & dịu mắt`,
      description: 'Chỉnh cỡ chữ to dễ đọc, bật nền dịu mắt, âm thanh và sao lưu tiến độ trên máy.',
      iconBg: 'bg-slate-100 text-slate-700',
      icon: <Settings className="w-5 h-5" />,
      route: { page: 'settings' } as AppRoute,
    },
  ];

  const starPercent = Math.min(100, Math.round((totalStars / Math.max(1, maxOfficialStars)) * 100));

  return (
    <div className="max-w-7xl mx-auto space-y-11 animate-scene-enter">
      {/* ZONE 1: HERO COMMAND BANNER */}
      <section className="rounded-3xl overflow-hidden bg-[#0F1E3F] border border-[#1E3A6E] shadow-[0_18px_40px_rgba(15,23,42,0.18)] grid grid-cols-1 lg:grid-cols-12">
        {/* Left 8 Cols: Atmospheric Floating-Island Scene + Clear Primary & Secondary CTAs */}
        <div className="lg:col-span-8 relative p-7 sm:p-9 lg:p-10 flex flex-col justify-center min-h-[320px]">
          {!heroImgError && (
            <img
              src={GENERATED_IMAGES.heroFloatingIslands}
              alt="Quần đảo bay Tiếng Anh 4 Global Success"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1733]/96 via-[#0E1E40]/84 to-[#0F1E3F]/58" />

          <div className="relative z-10 space-y-5 max-w-2xl">
            <div className="text-sm font-extrabold tracking-wide text-[#7DD3FC]">
              English Quest 4 · Tiếng Anh Lớp 4 Học Kỳ I
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] font-display font-extrabold text-white leading-[1.16]">
              Đại bản doanh Chiến binh Tiếng Anh Lớp 4
            </h1>
            <p className="text-base sm:text-[17px] text-slate-100 font-semibold leading-relaxed max-w-xl">
              Ôn luyện trọn bộ {APPROVED_OFFICIAL_QUESTIONS.length} câu Đề cương và{' '}
              {EXTENDED_BANK_STATUS.totalApproved} câu Mở rộng SGK kèm lời giải tiếng Việt dễ hiểu,
              10 góc thực hành, 8 Mini Games và Đấu Trường 6 Boss.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'official-review' });
                }}
                className="btn-3d btn-3d-gold px-6 py-3 text-base whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" />
                Bắt đầu ôn Đề cương
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'adventure-map' });
                }}
                className="min-h-[48px] px-5 py-3 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/25 text-white font-display font-bold text-base flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Compass className="w-5 h-5 text-[#7DD3FC]" />
                Bản đồ 10 Hòn đảo
              </button>
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Achievement Summary & Clickable Companion Pet Panel */}
        <div className="lg:col-span-4 bg-[#122246]/95 border-t lg:border-t-0 lg:border-l border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-sm font-extrabold">
              <span className="text-[#FBBF24]">Thành tích của em</span>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'hall-of-fame' });
                }}
                className="text-[#7DD3FC] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Vinh danh →
              </button>
            </div>

            <div>
              <div className="font-display text-2xl font-extrabold text-white leading-tight">
                {lvl.titleVi}
              </div>
              <div className="flex items-center justify-between text-sm font-bold text-slate-200 mt-2.5 tabular-nums">
                <span>Sao vinh quang</span>
                <span className="text-[#FBBF24] font-extrabold inline-flex items-center gap-1">
                  {totalStars} / {maxOfficialStars} <Star className="w-4 h-4 fill-[#FBBF24]" />
                </span>
              </div>
              <div className="h-3 rounded-full bg-white/12 overflow-hidden mt-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#22C55E] via-[#FBBF24] to-[#38BDF8] transition-all duration-300"
                  style={{ width: `${Math.max(4, starPercent)}%` }}
                />
              </div>
            </div>

            {/* 2 Clean Stat Tiles */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'official-review' });
                }}
                className="rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 p-3.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-sm font-semibold text-slate-200">Đề cương</div>
                <div className="font-display text-2xl font-extrabold text-white tabular-nums mt-0.5">
                  {completedPartsCount}/{OFFICIAL_PARTS.length}
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'mistakes' });
                }}
                className="rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/12 p-3.5 text-left transition-colors cursor-pointer"
              >
                <div className="text-sm font-semibold text-slate-200">Câu cần ôn</div>
                <div className="font-display text-2xl font-extrabold text-white tabular-nums mt-0.5">
                  {unresolvedMistakesCount} <span className="text-sm font-bold text-slate-300">câu</span>
                </div>
              </button>
            </div>
          </div>

          {/* Clickable Pet Companion Box */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'avatar-pet' });
            }}
            className="rounded-2xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/15 p-3.5 flex items-center gap-3.5 text-left transition-colors cursor-pointer"
          >
            <PetBadge
              petId={progress.petId}
              petAccessoryId={progress.petAccessoryId}
              size={58}
              mood="idle"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-[#7DD3FC]">
                Thú cưng đồng hành · Cấp {lvl.level}
              </div>
              <p className="text-sm font-semibold text-slate-100 leading-snug mt-0.5">
                Chọn một Hòn đảo bên dưới để bắt đầu học ngay nhé!
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* RESUME ACTIVE SESSION BAR (Shown cleanly only when student has an active session) */}
      {activeSessionEntries.length > 0 && (
        <section className="rounded-2xl bg-amber-50 border border-amber-300 px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
                Bài luyện đang làm dở · Tự động lưu tiến độ
              </div>
              <div className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                {activeSessionEntries[0].title} — Câu {activeSessionEntries[0].currentIndex + 1}/
                {activeSessionEntries[0].questionOrder.length}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const s = activeSessionEntries[0];
              soundService.playClick();
              onNavigate({
                page: 'practice',
                sessionKey: s.sessionKey,
                title: s.title,
                subtitle: 'Tiếp tục phiên đã lưu',
                sourceMode: s.sourceMode,
                partNumber: s.partNumber,
                questionIds: s.questionOrder,
                forceRestart: false,
                returnTo: 'hub',
              });
            }}
            className="btn-3d btn-3d-gold px-5 py-2.5 text-sm whitespace-nowrap"
          >
            Tiếp tục làm bài →
          </button>
        </section>
      )}

      {/* SECTION 1: 6 FLOATING-ISLAND WORLD PORTAL CARDS */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-[#0284C7] tracking-wide">
              Bản đồ Thế giới Phiêu lưu
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
              Chọn Hòn đảo để bắt đầu nhiệm vụ
            </h2>
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-500 tabular-nums">
            6 hòn đảo nhiệm vụ · {APPROVED_OFFICIAL_QUESTIONS.length + EXTENDED_BANK_STATUS.totalApproved}{' '}
            câu hỏi · 10 Unit HK1
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mainWorldPortals.map((card) => (
            <div
              key={card.id}
              onClick={() => {
                soundService.playClick();
                onNavigate(card.route);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  soundService.playClick();
                  onNavigate(card.route);
                }
              }}
              className="portal-card flex flex-col cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            >
              {/* Top Sunlit 3D Floating Island Diorama (4:3 framing preserves full clouds-to-cliff silhouette) */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1D78D8]">
                <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04]">
                  <IslandPortalArt variant={card.id} />
                </div>

                {/* Top-right floating emblem */}
                <div className="absolute top-3.5 right-3.5 w-11 h-11 rounded-2xl bg-white/95 shadow-md border border-white flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  {card.cornerIcon}
                </div>

                {/* Measured navy bottom scrim for high-contrast white/gold typography */}
                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09142B]/92 via-[#09142B]/48 to-transparent" />

                <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#FDE047] drop-shadow-sm">
                      {card.kingdomTag}
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-white leading-tight drop-shadow-sm truncate">
                      {card.title}
                    </h3>
                  </div>
                  <div className="text-sm font-extrabold text-white/95 tabular-nums whitespace-nowrap shrink-0 drop-shadow-sm">
                    {card.countLabel}
                  </div>
                </div>
              </div>

              {/* Clean White Card Body */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-sm font-extrabold text-slate-800">{card.statsLine}</div>
                  <p className="text-[15px] font-medium text-slate-600 leading-relaxed line-clamp-2">
                    {card.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-slate-100">
                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-slate-700">Tiến độ</span>
                      <span className="text-slate-900 tabular-nums">{card.progressPercent}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${card.progressBarColor}`}
                        style={{ width: `${card.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Card Footer Action Row */}
                  <div className="flex items-center justify-between gap-2 pt-1 text-sm font-extrabold">
                    {card.mistakesCount && card.mistakesCount > 0 ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundService.playClick();
                          onNavigate({ page: 'mistakes' });
                        }}
                        className="inline-flex items-center gap-1.5 text-rose-600 hover:text-rose-700 underline decoration-rose-300 underline-offset-2 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Ôn {card.mistakesCount} câu sai
                      </button>
                    ) : (
                      <span className="text-sm font-semibold text-slate-500 truncate">
                        {card.footerLeftText}
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform ${card.accentText}`}
                    >
                      Mở cổng
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ZONE 3A: DAILY QUESTS */}
      <section className="quest-card p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-tight">
                Nhiệm vụ hôm nay
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Hoàn thành mỗi ngày để nhận thêm XP, Vàng và Ngọc nâng cấp Chiến binh
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hall-of-fame' });
            }}
            className="text-sm font-extrabold text-[#0284C7] hover:underline cursor-pointer whitespace-nowrap"
          >
            Xem tất cả huy hiệu →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {dailyQuests.map((q) => {
            const claimed = progress.dailyQuest.claimedIds.includes(q.id);
            const ready = q.current >= q.target && !claimed;
            return (
              <div
                key={q.id}
                className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[15px] font-bold text-slate-800 leading-snug">
                    {q.title}
                  </span>
                  <span className="text-sm font-extrabold text-[#0284C7] tabular-nums shrink-0">
                    {q.current}/{q.target}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${Math.round((q.current / q.target) * 100)}%` }}
                    />
                  </div>
                  {claimed ? (
                    <span className="text-sm font-extrabold text-emerald-600 inline-flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Đã nhận
                    </span>
                  ) : ready ? (
                    <button
                      type="button"
                      onClick={() => claimDailyQuest(q.id, q.xp, q.gold, q.gems)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-extrabold cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Nhận +{q.xp} XP
                    </button>
                  ) : (
                    <span className="text-sm font-bold text-slate-600 shrink-0 tabular-nums">
                      +{q.xp} XP
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ZONE 3B: SCIENTIFICALLY GROUPED STUDY & PROFILE TOOLS */}
      <section className="space-y-8">
        {/* Sub-group 1: Ôn luyện & Tra cứu */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-[#0284C7]">
                Ôn luyện chuyên sâu & Tra cứu nhanh
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
                Rèn kỹ năng và sửa lỗi sai
              </h2>
            </div>
            <span className="text-sm font-semibold text-slate-500">
              Chọn đúng kỹ năng em muốn củng cố
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {studyTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate(tool.route);
                }}
                className="quest-card-interactive p-6 text-left flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tool.iconBg}`}
                  >
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold text-slate-900 leading-snug">
                      {tool.title}
                    </h3>
                    <div className="text-sm font-bold text-[#0284C7] mt-0.5">{tool.meta}</div>
                  </div>
                </div>
                <p className="text-[15px] font-medium text-slate-600 leading-relaxed">
                  {tool.description}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end text-sm font-extrabold text-slate-700 group-hover:text-[#0284C7]">
                  Mở ngay <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Sub-group 2: Hồ sơ, Báo cáo & Cài đặt */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-[#0284C7]">
                Góc cá nhân & Cài đặt hiển thị
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
                Hồ sơ Chiến binh, Báo cáo & Bảo vệ mắt
              </h2>
            </div>
            <span className="text-sm font-semibold text-slate-500">
              Tự động lưu trên máy · Không cần tài khoản
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {profileTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate(tool.route);
                }}
                className="quest-card-interactive p-6 text-left flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${tool.iconBg}`}
                  >
                    {tool.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-extrabold text-slate-900 leading-snug">
                      {tool.title}
                    </h3>
                    <div className="text-sm font-bold text-[#0284C7] mt-0.5">{tool.meta}</div>
                  </div>
                </div>
                <p className="text-[15px] font-medium text-slate-600 leading-relaxed">
                  {tool.description}
                </p>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end text-sm font-extrabold text-slate-700 group-hover:text-[#0284C7]">
                  Truy cập <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
