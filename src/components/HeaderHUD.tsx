import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  ChevronDown,
  Eye,
  Flame,
  Gamepad2,
  Headphones,
  Home,
  Layers,
  Lock,
  LogIn,
  LogOut,
  Map,
  Menu,
  MonitorDown,
  NotebookPen,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getUnitGrade, type AppRoute, type GradeLevel } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import {
  ACHIEVEMENT_CATALOG,
  getTotalGradeStars,
} from '../data/gamificationCatalog';
import { AvatarBadge } from './AvatarPetArt';
import { PWAInstallGuideModal } from './PWAInstallUI';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { soundService } from '../services/soundService';

interface HeaderHUDProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isLocked?: boolean;
  mobileMenuOpen?: boolean;
  onMobileMenuOpenChange?: (open: boolean) => void;
}

type OpenMenuId = 'practice' | 'play' | 'profile' | null;

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  route,
  onNavigate,
  isLocked = false,
  mobileMenuOpen: controlledMobileMenuOpen,
  onMobileMenuOpenChange,
}) => {
  const { progress, settings, updateSettings, xpToasts } = useGame();
  const {
    user,
    isAdmin,
    isGuestMode,
    siteConfig,
    isFeatureVisible,
    isUnitVisible,
    signInWithGoogle,
    signOutUser,
    recheckStudentAccess,
    exitGuestMode,
  } = useAdmin();
  const { activeGrade, availableGrades, canSwitchGrade, setActiveGrade } = useGrade();
  const {
    isInstallable,
    isInstalled,
    installing,
    platform,
    browserLabel,
    isEmbeddedIframe,
    install,
  } = usePWAInstall();

  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const [internalMobileMenuOpen, setInternalMobileMenuOpen] = useState(false);
  const [pwaGuideOpen, setPwaGuideOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const mobileMenuOpen =
    typeof controlledMobileMenuOpen === 'boolean'
      ? controlledMobileMenuOpen
      : internalMobileMenuOpen;

  const setMobileMenuOpen = (next: boolean) => {
    if (onMobileMenuOpenChange) {
      onMobileMenuOpenChange(next);
    } else {
      setInternalMobileMenuOpen(next);
    }
  };

  const isGrade5 = activeGrade === 5;
  const lvl = getLevelInfo(progress.xp);

  const shouldShowFeatureInNav = (featureId: SiteFeatureId) => {
    if (isGuestMode) {
      return !siteConfig.hiddenFeatures.includes(featureId) || isFeatureVisible(featureId);
    }
    return isFeatureVisible(featureId);
  };

  const isLockedForGuest = (featureId?: SiteFeatureId) =>
    Boolean(featureId && isGuestMode && !isFeatureVisible(featureId));

  const totalStars = useMemo(
    () => getTotalGradeStars(progress, activeGrade),
    [progress, activeGrade]
  );
  const unclaimedBadgesCount = useMemo(
    () =>
      ACHIEVEMENT_CATALOG.filter(
        (ach) =>
          ach.getProgress(progress) >= ach.target &&
          !progress.claimedAchievementIds.includes(ach.id)
      ).length,
    [progress]
  );
  const unresolvedMistakesCount = useMemo(
    () =>
      Object.values(progress.mistakes).filter(
        (m) => !m.resolved && getUnitGrade(m.unitId) === activeGrade && isUnitVisible(m.unitId)
      ).length,
    [progress.mistakes, activeGrade, isUnitVisible]
  );

  // Close desktop dropdowns on outside click or Escape
  useEffect(() => {
    if (!openMenu) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  // Lock body scroll and listen for Escape while mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Close menus automatically if route changes or gate locks
  useEffect(() => {
    setOpenMenu(null);
    setMobileMenuOpen(false);
  }, [route.page, isLocked]);

  const handleSwitchGrade = (nextGrade: GradeLevel) => {
    if (nextGrade === activeGrade) return;
    soundService.playClick();
    setActiveGrade(nextGrade);
    setOpenMenu(null);
    setMobileMenuOpen(false);
    if (
      route.page === 'practice' ||
      route.page === 'adventure-map' ||
      route.page === 'vocab-grammar'
    ) {
      onNavigate({ page: 'hub' });
    }
  };

  const handleSelectNav = (target: AppRoute) => {
    soundService.playClick();
    setOpenMenu(null);
    setMobileMenuOpen(false);
    onNavigate(target);
  };

  const toggleMenu = (menu: Exclude<OpenMenuId, null>) => {
    soundService.playClick();
    setMobileMenuOpen(false);
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const handleInstallAppClick = async () => {
    soundService.playClick();
    setOpenMenu(null);
    setMobileMenuOpen(false);
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setPwaGuideOpen(true);
      }
      return;
    }
    setPwaGuideOpen(true);
  };

  // Keep active tab synced even while inside a practice session
  const activePage = route.page === 'practice' ? route.returnTo : route.page;

  const isPracticeGroupActive =
    activePage === 'official-review' ||
    activePage === 'extended-practice' ||
    activePage === 'skill-training' ||
    activePage === 'mistakes';
  const isPlayGroupActive = activePage === 'mini-games' || activePage === 'boss-battle';
  const isProfileGroupActive =
    activePage === 'avatar-pet' ||
    activePage === 'hall-of-fame' ||
    activePage === 'reports' ||
    activePage === 'settings';

  const allPracticeMenuItems: Array<{
    label: string;
    shortLabel: string;
    desc: string;
    pageId: AppRoute['page'];
    featureId: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
    countBadge?: number;
  }> = [
    {
      label: 'Ôn thi HK1 & HK2',
      shortLabel: 'Ôn thi HK1–2',
      desc: 'Bộ đề chuẩn kiểm tra định kỳ học kỳ 1 & 2',
      pageId: 'official-review',
      featureId: 'official-review',
      target: { page: 'official-review' },
      icon: <BookOpenCheck className="w-4 h-4 text-[#0284C7]" />,
    },
    {
      label: 'Luyện theo Dạng bài',
      shortLabel: 'Theo Dạng bài',
      desc: 'Rèn riêng từng kỹ năng (Nghe, Đọc, Sắp xếp...)',
      pageId: 'skill-training',
      featureId: 'skill-training',
      target: { page: 'skill-training' },
      icon: <Layers className="w-4 h-4 text-[#7C3AED]" />,
    },
    {
      label: 'Luyện Đề Mở Rộng',
      shortLabel: 'Đề Mở Rộng',
      desc: 'Đề mới 10–30 câu theo mức Dễ · Vừa · Khó',
      pageId: 'extended-practice',
      featureId: 'extended-practice',
      target: { page: 'extended-practice' },
      icon: <Sparkles className="w-4 h-4 text-[#0D9488]" />,
    },
    {
      label: 'Sổ tay Câu sai',
      shortLabel: 'Câu sai',
      desc:
        unresolvedMistakesCount > 0
          ? `${unresolvedMistakesCount} câu cần ôn lại để nắm chắc`
          : 'Xem và luyện lại các câu từng làm nhầm',
      pageId: 'mistakes',
      featureId: 'mistakes',
      target: { page: 'mistakes' },
      icon: <NotebookPen className="w-4 h-4 text-[#E11D48]" />,
      countBadge: unresolvedMistakesCount,
    },
  ];
  const practiceMenuItems = allPracticeMenuItems.filter((item) =>
    shouldShowFeatureInNav(item.featureId)
  );

  const showMistakesBadgeOnPractice =
    shouldShowFeatureInNav('mistakes') &&
    !isLockedForGuest('mistakes') &&
    unresolvedMistakesCount > 0;

  const allPlayMenuItems: Array<{
    label: string;
    shortLabel: string;
    desc: string;
    pageId: AppRoute['page'];
    featureId: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
  }> = [
    {
      label: 'Kho 8 Trò Chơi',
      shortLabel: 'Kho Trò Chơi',
      desc: 'Thu hoạch, Đua xe, Kho báu, Rung chuông vàng...',
      pageId: 'mini-games',
      featureId: 'mini-games',
      target: { page: 'mini-games' },
      icon: <Gamepad2 className="w-4 h-4 text-[#EA580C]" />,
    },
    {
      label: 'Đấu Trường 6 Boss',
      shortLabel: 'Đấu Boss',
      desc: 'Thử thách tổng hợp kiến thức HK1 & HK2 nhận thưởng lớn',
      pageId: 'boss-battle',
      featureId: 'boss-battle',
      target: { page: 'boss-battle' },
      icon: <Swords className="w-4 h-4 text-[#E11D48]" />,
    },
  ];
  const playMenuItems = allPlayMenuItems.filter((item) =>
    shouldShowFeatureInNav(item.featureId)
  );

  const allProfileMenuItems: Array<{
    label: string;
    shortLabel: string;
    desc: string;
    pageId: AppRoute['page'];
    featureId?: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      label: 'Báo cáo Học tập',
      shortLabel: 'Báo cáo',
      desc: 'Thống kê điểm mạnh, tiến độ & kỹ năng',
      pageId: 'reports',
      featureId: 'reports',
      target: { page: 'reports' },
      icon: <BarChart3 className="w-4 h-4 text-[#0284C7]" />,
    },
    {
      label: 'Đại sảnh Vinh danh',
      shortLabel: 'Vinh danh',
      desc: 'Huy hiệu thành tích & phần thưởng',
      pageId: 'hall-of-fame',
      featureId: 'hall-of-fame',
      target: { page: 'hall-of-fame' },
      icon: <Award className="w-4 h-4 text-[#D97706]" />,
      badge: unclaimedBadgesCount > 0 ? `+${unclaimedBadgesCount}` : undefined,
    },
    {
      label: 'Nhân vật & Thú cưng',
      shortLabel: 'Nhân vật & Pet',
      desc: 'Trang bị Chiến binh 3D & thú đồng hành',
      pageId: 'avatar-pet',
      featureId: 'avatar-pet',
      target: { page: 'avatar-pet' },
      icon: <UserCheck className="w-4 h-4 text-[#16A34A]" />,
    },
    {
      label: 'Cài đặt hệ thống',
      shortLabel: 'Cài đặt',
      desc: 'Cỡ chữ, giọng đọc, chế độ mắt & sao lưu',
      pageId: 'settings',
      target: { page: 'settings' },
      icon: <Settings className="w-4 h-4 text-[#2563EB]" />,
    },
  ];
  const profileMenuItems = allProfileMenuItems.filter(
    (item) => !item.featureId || shouldShowFeatureInNav(item.featureId)
  );

  const allDrawerLearnItems: Array<{
    label: string;
    pageId: AppRoute['page'];
    featureId?: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
  }> = [
    {
      label: 'Trang chủ',
      pageId: 'hub',
      target: { page: 'hub' },
      icon: <Home className="w-4 h-4 text-[#0284C7]" />,
    },
    {
      label: 'Theo Unit',
      pageId: 'adventure-map',
      featureId: 'adventure-map',
      target: { page: 'adventure-map' },
      icon: <Map className="w-4 h-4 text-[#0D9488]" />,
    },
    {
      label: 'Từ vựng',
      pageId: 'vocab-grammar',
      featureId: 'vocab-grammar',
      target: { page: 'vocab-grammar' },
      icon: <BookMarked className="w-4 h-4 text-[#2563EB]" />,
    },
    {
      label: 'Ngữ âm',
      pageId: 'phonics-studio',
      featureId: 'interactive-lab',
      target: { page: 'phonics-studio' },
      icon: <Headphones className="w-4 h-4 text-[#7C3AED]" />,
    },
  ];
  const drawerLearnItems = allDrawerLearnItems.filter(
    (item) => !item.featureId || shouldShowFeatureInNav(item.featureId)
  );

  const renderDirectLink = (
    pageId: AppRoute['page'],
    label: string,
    title: string,
    target: AppRoute,
    featureId?: SiteFeatureId
  ) => {
    if (featureId && !shouldShowFeatureInNav(featureId)) return null;
    const active =
      activePage === pageId ||
      (pageId === 'phonics-studio' && activePage === 'interactive-lab');
    const lockedGuest = isLockedForGuest(featureId);
    const hiddenForStudents =
      isAdmin && featureId && siteConfig.hiddenFeatures.includes(featureId);
    return (
      <button
        key={pageId}
        type="button"
        title={
          lockedGuest
            ? `${title} (Khu vực dành cho Thành viên)`
            : hiddenForStudents
            ? `${title} (Đang ẩn với học sinh)`
            : title
        }
        onClick={() => handleSelectNav(target)}
        className={`relative h-full flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
          active
            ? isGrade5
              ? 'text-[#99F6E4]'
              : 'text-[#FDE68A]'
            : lockedGuest
            ? 'text-white/70 hover:text-[#FDE68A]'
            : hiddenForStudents
            ? 'text-white/55 hover:text-white/80'
            : 'text-white/90 hover:text-white'
        }`}
      >
        <span>{label}</span>
        {lockedGuest && <Lock className="w-3.5 h-3.5 text-[#FDE68A]/90 shrink-0" />}
        {active && (
          <span
            className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full ${
              isGrade5 ? 'bg-[#5EEAD4]' : 'bg-[#FCD34D]'
            }`}
          />
        )}
      </button>
    );
  };

  return (
    <>
      <header
        ref={headerRef}
        className={`no-print sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-200 ${
          isGrade5
            ? 'bg-gradient-to-r from-[#0C413B]/96 via-[#0E4A43]/96 to-[#12554D]/96 border-[#268579]/35 shadow-[0_4px_16px_rgba(14,74,67,0.14)]'
            : 'bg-gradient-to-r from-[#092A58]/96 via-[#0C3873]/96 to-[#10468C]/96 border-[#60A5FA]/28 shadow-[0_4px_18px_rgba(9,42,88,0.18)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-5 xl:px-6 h-14 lg:h-[68px] flex items-center justify-between gap-2 xl:gap-4">
          {/* Zone 1: Mobile Menu Trigger + Brand Emblem + Grade Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
            {!isLocked && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setOpenMenu(null);
                  setMobileMenuOpen(!mobileMenuOpen);
                }}
                aria-label={mobileMenuOpen ? 'Đóng danh mục học tập' : 'Mở toàn bộ danh mục học tập'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden w-10 h-10 rounded-xl bg-white/10 hover:bg-white/18 border border-white/15 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSelectNav({ page: 'hub' })}
              aria-label={`Tiếng Anh Lớp ${activeGrade} — Về Trang chủ`}
              className="flex items-center gap-2 text-left cursor-pointer group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] rounded-xl pr-0.5"
            >
              <span className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Logo Đội Chiến Binh Tiếng Anh"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover drop-shadow-[0_3px_8px_rgba(251,191,36,0.3)]"
                />
              </span>
              {!isLocked && canSwitchGrade ? (
                <span className="hidden sm:inline lg:hidden xl:inline font-display font-extrabold text-base xl:text-lg tracking-tight whitespace-nowrap leading-none text-white">
                  Tiếng Anh
                </span>
              ) : (
                <span className="font-display font-extrabold text-sm sm:text-base xl:text-lg tracking-tight whitespace-nowrap leading-none">
                  <span className="text-white">Tiếng Anh </span>
                  <span className={isGrade5 ? 'text-[#99F6E4]' : 'text-[#FDE68A]'}>
                    Lớp {activeGrade}
                  </span>
                </span>
              )}
            </button>

            {!isLocked && canSwitchGrade && (
              <div
                role="group"
                aria-label="Chuyển đổi khu vực học Lớp 4 và Lớp 5"
                title="Đổi nhanh khu vực học Lớp 4 / Lớp 5"
                className={`inline-flex items-center rounded-xl p-0.5 border shrink-0 ${
                  isGrade5
                    ? 'bg-[#08302B]/50 border-[#5EEAD4]/25'
                    : 'bg-[#061C3D]/50 border-[#93C5FD]/25'
                }`}
              >
                {availableGrades.map((g) => {
                  const isSelected = activeGrade === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => handleSwitchGrade(g)}
                      aria-pressed={isSelected}
                      title={`Chuyển sang khu vực Tiếng Anh Lớp ${g}`}
                      className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A]/85 ${
                        isSelected
                          ? g === 5
                            ? 'bg-[#0F766E] text-white ring-1 ring-[#5EEAD4]/65 shadow-xs'
                            : 'bg-[#1552A1] text-white ring-1 ring-[#93C5FD]/60 shadow-xs'
                          : 'text-white/85 hover:text-white hover:bg-white/12'
                      }`}
                    >
                      <span className="sm:hidden">L{g}</span>
                      <span className="hidden sm:inline">Lớp {g}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Zone 2: Streamlined 6-Pillar Desktop Navigation (lg+) */}
          {!isLocked && (
            <nav
              aria-label="Điều hướng học tập chính"
              className="hidden lg:flex items-center gap-3.5 xl:gap-5 h-full text-sm xl:text-[15px] font-bold"
            >
              {renderDirectLink('hub', 'Trang chủ', 'Đại bản doanh học tập', { page: 'hub' })}
              {renderDirectLink(
                'adventure-map',
                'Theo Unit',
                'Học trọn gói theo 20 Unit (HK1 & HK2)',
                { page: 'adventure-map' },
                'adventure-map'
              )}
              {renderDirectLink(
                'vocab-grammar',
                'Từ vựng',
                'Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp (Starter & Unit 1–20)',
                { page: 'vocab-grammar' },
                'vocab-grammar'
              )}
              {renderDirectLink(
                'phonics-studio',
                'Ngữ âm',
                isGrade5
                  ? 'Phòng Phonics Lớp 5 – Trọng âm từ 2–3 âm tiết & Ngữ điệu câu (Unit 1–20)'
                  : 'Phòng Phonics Lớp 4 – Cặp âm Unit 1–15, Trọng âm Unit 16–20 & Luyện nói',
                { page: 'phonics-studio' },
                'interactive-lab'
              )}

              {/* Dropdown: Luyện & Thi (Ôn thi + Theo Dạng bài + Mở rộng + Câu sai) */}
              {practiceMenuItems.length > 0 && (
                <div className="relative h-full flex items-center">
                  <button
                    type="button"
                    onClick={() => toggleMenu('practice')}
                    aria-expanded={openMenu === 'practice'}
                    aria-haspopup="menu"
                    className={`relative h-full flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isPracticeGroupActive || openMenu === 'practice'
                        ? isGrade5
                          ? 'text-[#99F6E4]'
                          : 'text-[#FDE68A]'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    <span>Luyện &amp; Thi</span>
                    {showMistakesBadgeOnPractice && (
                      <span
                        title={`${unresolvedMistakesCount} câu sai cần ôn lại`}
                        className="px-1.5 py-0.5 rounded-md bg-[#DC4C3E] text-white text-[11px] font-extrabold leading-none tabular-nums shadow-xs"
                      >
                        {unresolvedMistakesCount}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        openMenu === 'practice' ? 'rotate-180' : ''
                      }`}
                    />
                    {isPracticeGroupActive && (
                      <span
                        className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full ${
                          isGrade5 ? 'bg-[#5EEAD4]' : 'bg-[#FCD34D]'
                        }`}
                      />
                    )}
                  </button>

                  {openMenu === 'practice' && (
                    <div
                      role="menu"
                      className={`absolute left-0 top-[calc(100%+6px)] w-80 rounded-2xl bg-white border p-2 space-y-1 text-slate-800 z-50 animate-badge-pop ${
                        isGrade5
                          ? 'border-[#CBE5DF] shadow-[0_14px_34px_rgba(14,74,67,0.16)]'
                          : 'border-[#CFE2F3] shadow-[0_14px_34px_rgba(18,75,118,0.16)]'
                      }`}
                    >
                      {practiceMenuItems.map((sub) => {
                        const subActive = activePage === sub.pageId;
                        const lockedGuest = isLockedForGuest(sub.featureId);
                        const hiddenForStudents =
                          isAdmin && siteConfig.hiddenFeatures.includes(sub.featureId);
                        return (
                          <button
                            key={sub.pageId}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectNav(sub.target)}
                            className={`w-full px-2.5 py-2.5 rounded-xl text-left flex items-center gap-3 transition-colors cursor-pointer ${
                              subActive
                                ? isGrade5
                                  ? 'bg-[#EDF8F6] text-[#0F695E]'
                                  : 'bg-[#EEF5FC] text-[#0F4C97]'
                                : 'hover:bg-slate-50 text-slate-800'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                              {lockedGuest ? <Lock className="w-4 h-4 text-amber-600" /> : sub.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-extrabold leading-tight truncate flex items-center gap-1.5">
                                <span>{sub.label}</span>
                                {lockedGuest && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-extrabold shrink-0">
                                    Thành viên
                                  </span>
                                )}
                                {hiddenForStudents && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-bold">
                                    Ẩn HS
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-medium text-slate-500 truncate">
                                {sub.desc}
                              </div>
                            </div>
                            {!lockedGuest &&
                              typeof sub.countBadge === 'number' &&
                              sub.countBadge > 0 && (
                                <span className="px-2 py-0.5 rounded-md bg-[#DC4C3E] text-white text-xs font-extrabold tabular-nums shrink-0">
                                  {sub.countBadge}
                                </span>
                              )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Dropdown: Chơi & Boss */}
              {playMenuItems.length > 0 && (
                <div className="relative h-full flex items-center">
                  <button
                    type="button"
                    onClick={() => toggleMenu('play')}
                    aria-expanded={openMenu === 'play'}
                    aria-haspopup="menu"
                    className={`relative h-full flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isPlayGroupActive || openMenu === 'play'
                        ? isGrade5
                          ? 'text-[#99F6E4]'
                          : 'text-[#FDE68A]'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    <span>Chơi &amp; Boss</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        openMenu === 'play' ? 'rotate-180' : ''
                      }`}
                    />
                    {isPlayGroupActive && (
                      <span
                        className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full ${
                          isGrade5 ? 'bg-[#5EEAD4]' : 'bg-[#FCD34D]'
                        }`}
                      />
                    )}
                  </button>

                  {openMenu === 'play' && (
                    <div
                      role="menu"
                      className={`absolute right-0 top-[calc(100%+6px)] w-72 rounded-2xl bg-white border p-2 space-y-1 text-slate-800 z-50 animate-badge-pop ${
                        isGrade5
                          ? 'border-[#CBE5DF] shadow-[0_14px_34px_rgba(14,74,67,0.16)]'
                          : 'border-[#CFE2F3] shadow-[0_14px_34px_rgba(18,75,118,0.16)]'
                      }`}
                    >
                      {playMenuItems.map((sub) => {
                        const subActive = activePage === sub.pageId;
                        const lockedGuest = isLockedForGuest(sub.featureId);
                        const hiddenForStudents =
                          isAdmin && siteConfig.hiddenFeatures.includes(sub.featureId);
                        return (
                          <button
                            key={sub.pageId}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelectNav(sub.target)}
                            className={`w-full px-2.5 py-2.5 rounded-xl text-left flex items-center gap-3 transition-colors cursor-pointer ${
                              subActive
                                ? isGrade5
                                  ? 'bg-[#EDF8F6] text-[#0F695E]'
                                  : 'bg-[#EEF5FC] text-[#0F4C97]'
                                : 'hover:bg-slate-50 text-slate-800'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                              {lockedGuest ? <Lock className="w-4 h-4 text-amber-600" /> : sub.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-extrabold leading-tight truncate flex items-center gap-1.5">
                                <span>{sub.label}</span>
                                {lockedGuest && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-extrabold shrink-0">
                                    Thành viên
                                  </span>
                                )}
                                {hiddenForStudents && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-xs font-bold">
                                    Ẩn HS
                                  </span>
                                )}
                              </div>
                              <div className="text-xs font-medium text-slate-500 truncate">
                                {sub.desc}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </nav>
          )}

          {/* Zone 3: Admin Dedicated Shortcut + Compact Stars + Profile Menu + Sound */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Dedicated Direct Admin Button — always easy to access for signed-in Admins */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleSelectNav({ page: 'admin' })}
                className={`h-9 px-2.5 sm:px-3 rounded-xl border flex items-center gap-1.5 text-xs xl:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activePage === 'admin'
                    ? isGrade5
                      ? 'bg-[#FCD34D] border-[#FEF08A] text-[#0C413B] shadow-xs'
                      : 'bg-[#FCD34D] border-[#FEF08A] text-[#0E3A5E] shadow-xs'
                    : 'bg-[#FEF3C7]/14 hover:bg-[#FEF3C7]/24 border-[#FDE68A]/45 text-[#FEF3C7]'
                }`}
                title="Mở Khu vực Quản trị Hệ thống (Dành riêng cho Admin)"
                aria-label="Mở Khu vực Quản trị Hệ thống"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Quản trị</span>
              </button>
            )}

            {/* Locked Gate Admin Access Button (only when not already signed-in Admin) */}
            {isLocked && !isAdmin && (
              <button
                type="button"
                onClick={() => handleSelectNav({ page: 'admin' })}
                className="h-9 px-3 rounded-xl bg-white/[0.11] hover:bg-white/[0.18] border border-white/22 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                title="Khu vực dành cho Admin Đội Chiến binh"
              >
                <ShieldCheck className="w-4 h-4 text-[#FDE68A]" />
                <span>Admin</span>
              </button>
            )}

            {/* Compact Member Sign-In Shortcut for Guest Mode */}
            {!isLocked && isGuestMode && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  if (user) {
                    exitGuestMode();
                  } else {
                    void signInWithGoogle();
                  }
                }}
                className={`h-9 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  isGrade5
                    ? 'bg-[#0F766E] hover:bg-[#115E59] text-white border border-[#5EEAD4]/45'
                    : 'bg-[#1552A1] hover:bg-[#11458A] text-white border border-[#93C5FD]/40'
                }`}
                title="Đăng nhập tài khoản Thành viên để mở toàn bộ chương trình"
              >
                <LogIn className="w-4 h-4 shrink-0" />
                <span>{user ? 'Tài khoản' : 'Đăng nhập'}</span>
              </button>
            )}

            {/* Stars Counter (sm+ to keep 360px phones uncluttered) */}
            {!isLocked && isFeatureVisible('hall-of-fame') && (
              <button
                type="button"
                onClick={() => handleSelectNav({ page: 'hall-of-fame' })}
                className="hidden sm:flex relative h-9 px-2.5 rounded-xl bg-white/[0.11] hover:bg-white/[0.18] border border-white/20 items-center gap-1 text-xs xl:text-sm font-extrabold text-white tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title={
                  unclaimedBadgesCount > 0
                    ? `Có ${unclaimedBadgesCount} huy hiệu mới sẵn sàng nhận thưởng`
                    : 'Sao vinh quang & Đại sảnh vinh danh'
                }
                aria-label="Mở Đại sảnh vinh danh"
              >
                <Star className="w-4 h-4 text-[#FCD34D] fill-[#FCD34D]" />
                <span>{totalStars}</span>
                {unclaimedBadgesCount > 0 && (
                  <span className="px-1.5 rounded bg-[#FCD34D] text-[#0E3A5E] text-[11px] font-extrabold leading-tight">
                    +{unclaimedBadgesCount}
                  </span>
                )}
              </button>
            )}

            {/* Sound Toggle (Always 1-tap accessible) */}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                settings.soundEnabled
                  ? `bg-white/[0.11] hover:bg-white/[0.18] border-white/20 ${
                      isGrade5 ? 'text-[#CCFBF1]' : 'text-[#E0F2FE]'
                    }`
                  : 'bg-white/[0.06] border-white/15 text-white/60 hover:bg-white/[0.12]'
              }`}
              aria-label={settings.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              title={settings.soundEnabled ? 'Đang bật âm thanh' : 'Đang tắt âm thanh'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {/* Player Avatar & Consolidated Profile Dropdown */}
            {!isLocked && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleMenu('profile')}
                  aria-expanded={openMenu === 'profile'}
                  aria-haspopup="menu"
                  className={`flex items-center gap-1.5 pl-1 pr-1.5 sm:pr-2 py-1 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                    isProfileGroupActive || openMenu === 'profile'
                      ? isGrade5
                        ? 'bg-white/20 border-[#5EEAD4]/80 text-[#99F6E4]'
                        : 'bg-white/20 border-[#FDE68A]/80 text-[#FDE68A]'
                      : 'bg-white/[0.11] hover:bg-white/[0.18] border-white/20 text-white'
                  }`}
                  title={`${lvl.titleVi} — Mở Hồ sơ, Bảo vệ mắt, Cài App & Cài đặt`}
                >
                  <AvatarBadge
                    avatarId={progress.avatarId}
                    color={progress.avatarColor}
                    loadout={progress.avatarLoadout}
                    size={30}
                  />
                  <span className="hidden sm:inline lg:hidden xl:inline text-xs xl:text-sm font-extrabold whitespace-nowrap tabular-nums">
                    Lv.{lvl.level}
                  </span>
                  <ChevronDown
                    className={`hidden sm:block w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'profile' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openMenu === 'profile' && (
                  <div
                    role="menu"
                    className={`absolute right-0 top-[calc(100%+8px)] w-80 max-w-[calc(100vw-24px)] rounded-2xl bg-white border p-2.5 space-y-1 text-slate-800 z-50 animate-badge-pop ${
                      isGrade5
                        ? 'border-[#CBE5DF] shadow-[0_14px_34px_rgba(14,74,67,0.16)]'
                        : 'border-[#CFE2F3] shadow-[0_14px_34px_rgba(18,75,118,0.16)]'
                    }`}
                  >
                    {/* Player Progress Summary (incl. active streak) */}
                    <div className="px-2.5 pb-2 mb-1 border-b border-slate-100">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-sm font-extrabold text-slate-900 truncate">
                          {lvl.titleVi} · Cấp {lvl.level}
                        </div>
                        {progress.streak >= 2 && (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600 tabular-nums shrink-0">
                            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                            x{progress.streak}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold text-slate-600 tabular-nums mt-0.5">
                        {progress.xp} XP · {progress.gold} Vàng · {progress.gems} Ngọc · {totalStars} Sao
                      </div>
                    </div>

                    {profileMenuItems.map((sub) => {
                      const subActive = activePage === sub.pageId;
                      const lockedGuest = isLockedForGuest(sub.featureId);
                      return (
                        <button
                          key={sub.pageId}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectNav(sub.target)}
                          className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-3 transition-colors cursor-pointer ${
                            subActive
                              ? isGrade5
                                ? 'bg-[#EDF8F6] text-[#0F695E]'
                                : 'bg-[#EEF5FC] text-[#0F4C97]'
                              : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                            {lockedGuest ? <Lock className="w-4 h-4 text-amber-600" /> : sub.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-extrabold leading-tight truncate flex items-center gap-1.5">
                              <span>{sub.label}</span>
                              {lockedGuest && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-extrabold shrink-0">
                                  Thành viên
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-medium text-slate-600 truncate">
                              {sub.desc}
                            </div>
                          </div>
                          {!lockedGuest && sub.badge && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold tabular-nums shrink-0">
                              {sub.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    {/* Consolidated Quick Utilities: Eye Comfort & Install App */}
                    <div className="pt-1.5 mt-1.5 border-t border-slate-100 space-y-1">
                      <button
                        type="button"
                        role="menuitemcheckbox"
                        aria-checked={settings.eyeComfort}
                        onClick={() => {
                          soundService.playClick();
                          updateSettings({ eyeComfort: !settings.eyeComfort });
                        }}
                        className="w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              settings.eyeComfort
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Eye className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-slate-800 leading-tight truncate">
                              Chế độ Dịu mắt
                            </div>
                            <div className="text-xs font-medium text-slate-500 truncate">
                              {settings.eyeComfort ? 'Đang bật nền giấy ấm' : 'Giao diện sáng tiêu chuẩn'}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-extrabold shrink-0 ${
                            settings.eyeComfort
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {settings.eyeComfort ? 'Bật' : 'Tắt'}
                        </span>
                      </button>

                      {!isInstalled && (
                        <button
                          type="button"
                          role="menuitem"
                          disabled={installing}
                          onClick={() => void handleInstallAppClick()}
                          className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-3 hover:bg-sky-50 text-slate-800 transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
                            <MonitorDown className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-extrabold leading-tight truncate">
                              {installing ? 'Đang cài ứng dụng...' : 'Cài Ứng dụng ra máy'}
                            </div>
                            <div className="text-xs font-medium text-slate-500 truncate">
                              Tạo biểu tượng ngoài Desktop / Điện thoại
                            </div>
                          </div>
                        </button>
                      )}
                    </div>

                    {/* Admin & Google Account Section */}
                    <div className="pt-1.5 mt-1.5 border-t border-slate-100 space-y-1">
                      {(!user || isAdmin) && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelectNav({ page: 'admin' })}
                          className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-3 transition-colors cursor-pointer ${
                            activePage === 'admin'
                              ? 'bg-amber-50 text-amber-950'
                              : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isGrade5
                                ? 'bg-[#0E4A43] text-[#FEF08A]'
                                : 'bg-[#0C3873] text-[#FDE68A]'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-extrabold leading-tight truncate">
                              Quản trị Hệ thống
                            </div>
                            <div className="text-xs font-medium text-slate-600 truncate">
                              {isAdmin ? 'Ngân hàng đề, Ẩn/Hiện & Học sinh' : 'Dành cho Admin'}
                            </div>
                          </div>
                        </button>
                      )}

                      {user ? (
                        <>
                          {!isAdmin && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => {
                                setOpenMenu(null);
                                void recheckStudentAccess();
                              }}
                              className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-3 hover:bg-sky-50 text-sky-900 transition-colors cursor-pointer"
                            >
                              <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                                <RefreshCw className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-extrabold leading-tight truncate">
                                  Cập nhật bài mới
                                </div>
                                <div className="text-xs font-medium text-slate-600 truncate">
                                  Đồng bộ câu hỏi Admin vừa thêm
                                </div>
                              </div>
                            </button>
                          )}
                          <div className="px-2.5 py-2 rounded-xl bg-slate-50 flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-slate-800 truncate">
                                {user.displayName || user.email}
                              </div>
                              <div className="text-xs font-medium text-slate-500 truncate">
                                {user.email}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenu(null);
                                void signOutUser();
                              }}
                              className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-700 cursor-pointer shrink-0"
                              title="Đăng xuất Google"
                              aria-label="Đăng xuất Google"
                            >
                              <LogOut className="w-4 h-4" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenu(null);
                            void signInWithGoogle();
                          }}
                          className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-3 hover:bg-sky-50 text-sky-900 transition-colors cursor-pointer"
                        >
                          <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                            <LogIn className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-extrabold leading-tight truncate">
                              Đăng nhập Google
                            </div>
                            <div className="text-xs font-medium text-slate-600 truncate">
                              Admin &amp; Học sinh lớp học
                            </div>
                          </div>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Floating XP / Gold / Gem Toasts */}
        <div className="fixed top-20 right-4 z-50 pointer-events-none flex flex-col gap-2">
          {xpToasts.map((t) => (
            <div
              key={t.id}
              className="animate-xp-pop px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white font-display font-extrabold text-base shadow-lg flex items-center gap-2 tabular-nums"
            >
              {t.amount > 0 && <span>+{t.amount} XP</span>}
              {t.gold && t.gold > 0 ? <span className="text-amber-300">+{t.gold} Vàng</span> : null}
              {t.gems && t.gems > 0 ? <span className="text-pink-200">+{t.gems} Ngọc</span> : null}
              {t.label ? <span className="opacity-95">· {t.label}</span> : null}
            </div>
          ))}
        </div>
      </header>

      {/* Full Categorized Mobile & Tablet Navigation Drawer (< lg) */}
      {!isLocked && mobileMenuOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Danh mục học tập đầy đủ"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Slide-over Panel */}
          <aside className="relative z-10 w-[min(90vw,380px)] h-full bg-white shadow-2xl flex flex-col overflow-hidden">
            {/* Drawer Header synced with Grade 4 / Grade 5 eye-comfort theme */}
            <div
              className={`px-4 py-3.5 text-white shrink-0 space-y-3 ${
                isGrade5
                  ? 'bg-gradient-to-r from-[#0C413B] to-[#12554D]'
                  : 'bg-gradient-to-r from-[#092A58] to-[#10468C]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="Logo Tiếng Anh"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-xl object-cover border border-white/20 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-display font-extrabold text-base leading-tight truncate">
                      Tiếng Anh{' '}
                      <span className={isGrade5 ? 'text-[#99F6E4]' : 'text-[#FDE68A]'}>
                        Lớp {activeGrade}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white/85 tabular-nums truncate mt-0.5">
                      Lv.{lvl.level} · ⭐ {totalStars}
                      {progress.streak >= 2 ? ` · 🔥 x${progress.streak}` : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Đóng danh mục"
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-white/12 hover:bg-white/22 text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {canSwitchGrade && (
                <div
                  role="group"
                  aria-label="Chọn khối lớp"
                  className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl border ${
                    isGrade5
                      ? 'bg-[#08302B]/50 border-[#5EEAD4]/25'
                      : 'bg-[#061C3D]/50 border-[#93C5FD]/25'
                  }`}
                >
                  {availableGrades.map((g) => {
                    const selected = activeGrade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => handleSwitchGrade(g)}
                        aria-pressed={selected}
                        className={`min-h-[38px] rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                          selected
                            ? g === 5
                              ? 'bg-[#0F766E] text-white ring-1 ring-[#5EEAD4]/65'
                              : 'bg-[#1552A1] text-white ring-1 ring-[#93C5FD]/60'
                            : 'text-white/85 hover:bg-white/12'
                        }`}
                      >
                        Tiếng Anh Lớp {g}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Drawer Scrollable Categories */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Dedicated Admin Highlight Card (Admin Only) */}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleSelectNav({ page: 'admin' })}
                  className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    activePage === 'admin'
                      ? 'bg-amber-400 border-amber-500 text-[#114B9E]'
                      : 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isGrade5 ? 'bg-[#0E4A43] text-[#FEF08A]' : 'bg-[#0C3873] text-[#FDE68A]'
                      }`}
                    >
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold leading-tight truncate">
                        Quản trị Hệ thống (Admin)
                      </div>
                      <div className="text-xs font-semibold opacity-80 truncate">
                        Ngân hàng đề · Ẩn/Hiện · Duyệt học sinh
                      </div>
                    </div>
                  </div>
                </button>
              )}

              {/* Category 1: Học theo SGK */}
              <section className="space-y-2">
                <h3 className="text-xs font-extrabold text-slate-500 px-0.5">
                  Học theo SGK Global Success
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {drawerLearnItems.map((item) => {
                    const active =
                      activePage === item.pageId ||
                      (item.pageId === 'phonics-studio' && activePage === 'interactive-lab');
                    const lockedGuest = isLockedForGuest(item.featureId);
                    return (
                      <button
                        key={item.pageId}
                        type="button"
                        onClick={() => handleSelectNav(item.target)}
                        className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center gap-2.5 text-sm font-extrabold transition-colors cursor-pointer ${
                          active
                            ? isGrade5
                              ? 'bg-[#0E4A43] border-[#0E4A43] text-[#99F6E4]'
                              : 'bg-[#0C3873] border-[#0C3873] text-[#FDE68A]'
                            : lockedGuest
                            ? 'bg-amber-50/70 border-amber-200 text-slate-700 hover:bg-amber-100/70'
                            : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <span className="shrink-0">
                          {lockedGuest ? <Lock className="w-4 h-4 text-amber-600" /> : item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Category 2: Luyện tập & Ôn thi */}
              {practiceMenuItems.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-extrabold text-slate-500 px-0.5">
                    Luyện tập &amp; Ôn thi
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {practiceMenuItems.map((item) => {
                      const active = activePage === item.pageId;
                      const lockedGuest = isLockedForGuest(item.featureId);
                      return (
                        <button
                          key={item.pageId}
                          type="button"
                          onClick={() => handleSelectNav(item.target)}
                          className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-sm font-extrabold transition-colors cursor-pointer ${
                            active
                              ? isGrade5
                                ? 'bg-[#0E4A43] border-[#0E4A43] text-[#99F6E4]'
                                : 'bg-[#0C3873] border-[#0C3873] text-[#FDE68A]'
                              : lockedGuest
                              ? 'bg-amber-50/70 border-amber-200 text-slate-700 hover:bg-amber-100/70'
                              : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0">
                              {lockedGuest ? (
                                <Lock className="w-4 h-4 text-amber-600" />
                              ) : (
                                item.icon
                              )}
                            </span>
                            <span className="truncate">{item.shortLabel}</span>
                          </span>
                          {!lockedGuest &&
                            typeof item.countBadge === 'number' &&
                            item.countBadge > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[#DC4C3E] text-white text-[11px] font-extrabold tabular-nums shrink-0">
                                {item.countBadge}
                              </span>
                            )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Category 3: Giải trí & Thành tích */}
              {(playMenuItems.length > 0 || profileMenuItems.length > 0) && (
                <section className="space-y-2">
                  <h3 className="text-xs font-extrabold text-slate-500 px-0.5">
                    Trò chơi · Vinh danh · Hồ sơ
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {[...playMenuItems, ...profileMenuItems].map((item) => {
                      const active = activePage === item.pageId;
                      const lockedGuest = isLockedForGuest(item.featureId);
                      const badge = 'badge' in item ? item.badge : undefined;
                      return (
                        <button
                          key={item.pageId}
                          type="button"
                          onClick={() => handleSelectNav(item.target)}
                          className={`min-h-[48px] px-3 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-sm font-extrabold transition-colors cursor-pointer ${
                            active
                              ? isGrade5
                                ? 'bg-[#0E4A43] border-[#0E4A43] text-[#99F6E4]'
                                : 'bg-[#0C3873] border-[#0C3873] text-[#FDE68A]'
                              : lockedGuest
                              ? 'bg-amber-50/70 border-amber-200 text-slate-700 hover:bg-amber-100/70'
                              : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0">
                              {lockedGuest ? (
                                <Lock className="w-4 h-4 text-amber-600" />
                              ) : (
                                item.icon
                              )}
                            </span>
                            <span className="truncate">{item.shortLabel}</span>
                          </span>
                          {!lockedGuest && badge && (
                            <span className="px-1.5 py-0.5 rounded-md bg-[#FCD34D] text-[#0E3A5E] text-[11px] font-extrabold tabular-nums shrink-0">
                              {badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Category 4: Tiện ích nhanh */}
              <section className="space-y-2">
                <h3 className="text-xs font-extrabold text-slate-500 px-0.5">Tiện ích nhanh</h3>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      updateSettings({ eyeComfort: !settings.eyeComfort });
                    }}
                    className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-sm font-extrabold text-slate-800">
                      <Eye
                        className={`w-4 h-4 shrink-0 ${
                          settings.eyeComfort ? 'text-amber-600' : 'text-slate-500'
                        }`}
                      />
                      Chế độ Dịu mắt (Nền giấy ấm)
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                        settings.eyeComfort
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {settings.eyeComfort ? 'Đang bật' : 'Tắt'}
                    </span>
                  </button>

                  {!isInstalled && (
                    <button
                      type="button"
                      disabled={installing}
                      onClick={() => void handleInstallAppClick()}
                      className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 flex items-center gap-2.5 text-sm font-extrabold text-sky-950 cursor-pointer disabled:opacity-60"
                    >
                      <MonitorDown className="w-4 h-4 text-[#0284C7] shrink-0" />
                      <span>
                        {installing ? 'Đang cài đặt ứng dụng...' : 'Cài Ứng dụng ra màn hình chính'}
                      </span>
                    </button>
                  )}

                  {!user && (
                    <button
                      type="button"
                      onClick={() => handleSelectNav({ page: 'admin' })}
                      className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center gap-2.5 text-sm font-extrabold text-slate-700 cursor-pointer"
                    >
                      <ShieldCheck
                        className={`w-4 h-4 shrink-0 ${
                          isGrade5 ? 'text-[#0E4A43]' : 'text-[#0F4C97]'
                        }`}
                      />
                      <span>Khu vực Quản trị (Dành cho Admin)</span>
                    </button>
                  )}

                  {user && !isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        void recheckStudentAccess();
                      }}
                      className="w-full min-h-[46px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center gap-2.5 text-sm font-extrabold text-sky-900 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 text-[#0284C7] shrink-0" />
                      <span>Cập nhật bài mới từ Admin</span>
                    </button>
                  )}
                </div>
              </section>
            </div>

            {/* Drawer Footer: Account / Sign-in */}
            <div className="p-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {user.displayName || user.email}
                    </div>
                    <div className="text-xs font-medium text-slate-500 truncate">{user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOutUser();
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signInWithGoogle();
                  }}
                  className={`w-full min-h-[44px] rounded-xl text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    isGrade5
                      ? 'bg-[#0F695E] hover:bg-[#0C554C]'
                      : 'bg-[#0F4C97] hover:bg-[#0B3A75]'
                  }`}
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập Google Thành viên</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Top-level PWA Install Guide Modal (stays mounted cleanly even after menu/drawer closes) */}
      <PWAInstallGuideModal
        open={pwaGuideOpen}
        onClose={() => setPwaGuideOpen(false)}
        defaultTab={platform}
        isInstallable={isInstallable}
        installing={installing}
        browserLabel={browserLabel}
        isEmbeddedIframe={isEmbeddedIframe}
        onTriggerNativeInstall={() => {
          void install().then((res) => {
            if (res === 'accepted') setPwaGuideOpen(false);
          });
        }}
      />
    </>
  );
};
