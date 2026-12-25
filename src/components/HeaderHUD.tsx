import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  ChevronDown,
  Eye,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AppRoute, GradeLevel } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import { getLevelInfo, useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import {
  ACHIEVEMENT_CATALOG,
  getTotalOfficialStars,
} from '../data/gamificationCatalog';
import { AvatarBadge } from './AvatarPetArt';
import { PWAInstallButton } from './PWAInstallUI';
import { soundService } from '../services/soundService';

interface HeaderHUDProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isLocked?: boolean;
}

type OpenMenuId = 'practice' | 'play' | 'profile' | null;

export const HeaderHUD: React.FC<HeaderHUDProps> = ({ route, onNavigate, isLocked = false }) => {
  const { progress, settings, updateSettings, xpToasts } = useGame();
  const {
    user,
    isAdmin,
    isGuestMode,
    siteConfig,
    isFeatureVisible,
    signInWithGoogle,
    signOutUser,
    recheckStudentAccess,
    exitGuestMode,
  } = useAdmin();
  const { activeGrade, availableGrades, canSwitchGrade, setActiveGrade } = useGrade();

  const handleSwitchGrade = (nextGrade: GradeLevel) => {
    if (nextGrade === activeGrade) return;
    soundService.playClick();
    setActiveGrade(nextGrade);
    setOpenMenu(null);
    // Return to Hub if currently inside a specific practice session or unit deep-link
    if (route.page === 'practice' || route.page === 'adventure-map' || route.page === 'vocab-grammar') {
      onNavigate({ page: 'hub' });
    }
  };

  const shouldShowFeatureInNav = (featureId: SiteFeatureId) => {
    if (isGuestMode) {
      return !siteConfig.hiddenFeatures.includes(featureId) || isFeatureVisible(featureId);
    }
    return isFeatureVisible(featureId);
  };

  const isLockedForGuest = (featureId?: SiteFeatureId) =>
    Boolean(featureId && isGuestMode && !isFeatureVisible(featureId));
  const lvl = getLevelInfo(progress.xp);
  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const totalStars = useMemo(() => getTotalOfficialStars(progress), [progress]);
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
    () => Object.values(progress.mistakes).filter((m) => !m.resolved).length,
    [progress.mistakes]
  );

  // Close dropdown on outside click or Escape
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

  // Keep active tab synced even while inside a practice session
  const activePage = route.page === 'practice' ? route.returnTo : route.page;

  const isPracticeGroupActive =
    activePage === 'extended-practice' || activePage === 'skill-training';
  const isPlayGroupActive = activePage === 'mini-games' || activePage === 'boss-battle';
  const isProfileGroupActive =
    activePage === 'avatar-pet' ||
    activePage === 'hall-of-fame' ||
    activePage === 'reports' ||
    activePage === 'settings';

  const allPracticeMenuItems: Array<{
    label: string;
    desc: string;
    pageId: AppRoute['page'];
    featureId: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
  }> = [
    {
      label: 'Luyện theo Dạng bài',
      desc: 'Rèn riêng từng kỹ năng (Nghe, Đồng hồ, Sắp xếp...)',
      pageId: 'skill-training',
      featureId: 'skill-training',
      target: { page: 'skill-training' },
      icon: <Layers className="w-4 h-4 text-[#7C3AED]" />,
    },
    {
      label: 'Luyện Đề Mở Rộng',
      desc: 'Đề mới 10–30 câu theo mức Dễ · Vừa · Khó',
      pageId: 'extended-practice',
      featureId: 'extended-practice',
      target: { page: 'extended-practice' },
      icon: <Sparkles className="w-4 h-4 text-[#0D9488]" />,
    },
  ];
  const practiceMenuItems = allPracticeMenuItems.filter((item) =>
    shouldShowFeatureInNav(item.featureId)
  );

  const allPlayMenuItems: Array<{
    label: string;
    desc: string;
    pageId: AppRoute['page'];
    featureId: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
  }> = [
    {
      label: 'Kho 8 Trò Chơi',
      desc: 'Thu hoạch, Đua xe, Kho báu, Rung chuông vàng...',
      pageId: 'mini-games',
      featureId: 'mini-games',
      target: { page: 'mini-games' },
      icon: <Gamepad2 className="w-4 h-4 text-[#EA580C]" />,
    },
    {
      label: 'Đấu Trường 6 Boss',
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
    desc: string;
    pageId: AppRoute['page'];
    featureId?: SiteFeatureId;
    target: AppRoute;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      label: 'Báo cáo Học tập',
      desc: 'Thống kê điểm mạnh, tiến độ & kỹ năng',
      pageId: 'reports',
      featureId: 'reports',
      target: { page: 'reports' },
      icon: <BarChart3 className="w-4 h-4 text-[#0284C7]" />,
    },
    {
      label: 'Đại sảnh Vinh danh',
      desc: 'Huy hiệu thành tích & phần thưởng',
      pageId: 'hall-of-fame',
      featureId: 'hall-of-fame',
      target: { page: 'hall-of-fame' },
      icon: <Award className="w-4 h-4 text-[#D97706]" />,
      badge: unclaimedBadgesCount > 0 ? `+${unclaimedBadgesCount}` : undefined,
    },
    {
      label: 'Nhân vật & Thú cưng',
      desc: 'Trang bị Chiến binh 3D & thú đồng hành',
      pageId: 'avatar-pet',
      featureId: 'avatar-pet',
      target: { page: 'avatar-pet' },
      icon: <UserCheck className="w-4 h-4 text-[#16A34A]" />,
    },
    {
      label: 'Cài đặt & Bảo vệ mắt',
      desc: 'Cỡ chữ, nền dịu mắt, giọng đọc & sao lưu',
      pageId: 'settings',
      target: { page: 'settings' },
      icon: <Settings className="w-4 h-4 text-[#2563EB]" />,
    },
  ];
  const profileMenuItems = allProfileMenuItems.filter(
    (item) => !item.featureId || shouldShowFeatureInNav(item.featureId)
  );

  const handleSelectNav = (target: AppRoute) => {
    soundService.playClick();
    setOpenMenu(null);
    onNavigate(target);
  };

  const toggleMenu = (menu: Exclude<OpenMenuId, null>) => {
    soundService.playClick();
    setOpenMenu((prev) => (prev === menu ? null : menu));
  };

  const renderDirectLink = (
    pageId: AppRoute['page'],
    label: string,
    title: string,
    target: AppRoute,
    countBadge?: number,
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
            ? 'text-[#FCD34D]'
            : lockedGuest
            ? 'text-slate-300/90 hover:text-[#FCD34D]'
            : hiddenForStudents
            ? 'text-slate-400 hover:text-slate-200'
            : 'text-slate-100 hover:text-white'
        }`}
      >
        <span>{label}</span>
        {lockedGuest && <Lock className="w-3.5 h-3.5 text-[#FCD34D]/90 shrink-0" />}
        {!lockedGuest && typeof countBadge === 'number' && countBadge > 0 && (
          <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-xs font-extrabold leading-none tabular-nums">
            {countBadge}
          </span>
        )}
        {active && (
          <span
            className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full ${
              activeGrade === 5 ? 'bg-[#D8C58E]' : 'bg-[#FBBF24]'
            }`}
          />
        )}
      </button>
    );
  };

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-40 backdrop-blur-md border-b border-white/10 shadow-[0_4px_18px_rgba(15,23,42,0.18)] transition-colors duration-200 ${
        activeGrade === 5 ? 'bg-[#123524]/98' : 'bg-[#0F1E3F]/98'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[72px] flex items-center justify-between gap-2.5 xl:gap-5">
        {/* Zone 1: Custom Brand Emblem, Wordmark & Compact Multi-Grade Switcher */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelectNav({ page: 'hub' })}
            aria-label={`Tiếng Anh Lớp ${activeGrade} — Về Trang chủ`}
            className="flex items-center gap-2 text-left cursor-pointer group shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9D8A6] rounded-xl pr-0.5"
          >
            <span className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0 transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
              <img
                src="/pwa-192x192.png"
                alt="Logo Đội Chiến Binh Tiếng Anh"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover drop-shadow-[0_3px_8px_rgba(251,191,36,0.3)]"
              />
            </span>
            <span className="font-display font-extrabold text-sm sm:text-base xl:text-lg tracking-tight whitespace-nowrap leading-none">
              <span className="text-white">Tiếng Anh </span>
              <span className={activeGrade === 5 ? 'text-[#E9D8A6]' : 'text-[#FCD34D]'}>
                Lớp {activeGrade}
              </span>
            </span>
          </button>

          {!isLocked && canSwitchGrade && (
            <div
              role="group"
              aria-label="Chuyển đổi khu vực học Lớp 4 và Lớp 5"
              title="Đổi nhanh khu vực học Lớp 4 / Lớp 5 cho học sinh học liên cấp"
              className="inline-flex items-center rounded-xl bg-black/25 p-0.5 border border-white/15 shrink-0"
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
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? g === 5
                          ? 'bg-[#2D6A4F] text-[#F6EBC2] ring-1 ring-[#D8C58E]/60 shadow-sm'
                          : 'bg-[#0284C7] text-white ring-1 ring-sky-200/70 shadow-sm'
                        : 'text-slate-200/90 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    Lớp {g}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Zone 2: Learning-First Navigation — Hidden when Access Gate is locked */}
        {!isLocked && (
          <nav
            aria-label="Điều hướng học tập chính"
            className="hidden lg:flex items-center gap-2.5 xl:gap-4 h-full text-sm xl:text-[15px] font-bold"
          >
            {renderDirectLink('hub', 'Trang chủ', 'Đại bản doanh học tập', { page: 'hub' })}
            {renderDirectLink(
              'vocab-grammar',
              'Từ vựng',
              'Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp (Starter & Unit 1–20)',
              { page: 'vocab-grammar' },
              undefined,
              'vocab-grammar'
            )}
            {renderDirectLink(
              'adventure-map',
              'Theo Unit',
              'Học trọn gói theo 20 Unit (HK1 & HK2)',
              { page: 'adventure-map' },
              undefined,
              'adventure-map'
            )}
            {renderDirectLink(
              'phonics-studio',
              'Ngữ âm',
              activeGrade === 5
                ? 'Phòng Phonics Lớp 5 – Trọng âm từ 2–3 âm tiết & Ngữ điệu câu (Unit 1–20)'
                : 'Phòng Phonics Lớp 4 – Cặp âm Unit 1–15, Trọng âm Unit 16–20 & Luyện nói',
              { page: 'phonics-studio' },
              undefined,
              'interactive-lab'
            )}
            {renderDirectLink(
              'official-review',
              'Ôn thi',
              'Ôn Thi & Đề Kiểm Tra HK1 · HK2',
              { page: 'official-review' },
              undefined,
              'official-review'
            )}

            {/* Dropdown: Luyện đề (Theo dạng bài + Mở rộng) */}
            {practiceMenuItems.length > 0 && (
              <div className="relative h-full flex items-center">
                <button
                  type="button"
                  onClick={() => toggleMenu('practice')}
                  aria-expanded={openMenu === 'practice'}
                  aria-haspopup="menu"
                  className={`relative h-full flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isPracticeGroupActive || openMenu === 'practice'
                      ? 'text-[#FCD34D]'
                      : 'text-slate-100 hover:text-white'
                  }`}
                >
                  <span>Luyện đề</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'practice' ? 'rotate-180' : ''
                    }`}
                  />
                  {isPracticeGroupActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#FBBF24]" />
                  )}
                </button>

                {openMenu === 'practice' && (
                  <div
                    role="menu"
                    className="absolute left-0 top-[calc(100%+6px)] w-72 rounded-2xl bg-white border-2 border-slate-200 shadow-[0_18px_40px_rgba(15,23,42,0.22)] p-2 space-y-1 text-slate-800 z-50 animate-badge-pop"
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
                              ? 'bg-sky-50 text-[#0369A1]'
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

            {renderDirectLink(
              'mistakes',
              'Câu sai',
              unresolvedMistakesCount > 0
                ? `Sổ Tay Câu Sai (${unresolvedMistakesCount} câu cần ôn lại)`
                : 'Sổ Tay Câu Sai',
              { page: 'mistakes' },
              unresolvedMistakesCount,
              'mistakes'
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
                      ? 'text-[#FCD34D]'
                      : 'text-slate-100 hover:text-white'
                  }`}
                >
                  <span>Chơi &amp; Boss</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      openMenu === 'play' ? 'rotate-180' : ''
                    }`}
                  />
                  {isPlayGroupActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-[#FBBF24]" />
                  )}
                </button>

                {openMenu === 'play' && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+6px)] w-72 rounded-2xl bg-white border-2 border-slate-200 shadow-[0_18px_40px_rgba(15,23,42,0.22)] p-2 space-y-1 text-slate-800 z-50 animate-badge-pop"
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
                              ? 'bg-sky-50 text-[#0369A1]'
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

        {/* Zone 3: Install App + Player Profile Menu + Stars + Sound */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton />
          {isLocked ? (
            <button
              type="button"
              onClick={() => handleSelectNav({ page: 'admin' })}
              className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-slate-100 text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Khu vực dành cho Admin Đội Chiến binh"
            >
              <ShieldCheck className="w-4 h-4 text-[#FCD34D]" />
              <span>Admin</span>
            </button>
          ) : (
          /* Player Avatar & Profile Dropdown (Nhân vật, Vinh danh, Báo cáo, Cài đặt) */
          <div className="relative">
            <button
              type="button"
              onClick={() => toggleMenu('profile')}
              aria-expanded={openMenu === 'profile'}
              aria-haspopup="menu"
              className={`flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-xl border transition-colors cursor-pointer ${
                isProfileGroupActive || openMenu === 'profile'
                  ? 'bg-white/20 border-[#FBBF24] text-[#FCD34D]'
                  : 'bg-white/10 hover:bg-white/16 border-white/15 text-white'
              }`}
              title={`${lvl.titleVi} — Mở Hồ sơ, Báo cáo & Cài đặt`}
            >
              <AvatarBadge
                avatarId={progress.avatarId}
                color={progress.avatarColor}
                loadout={progress.avatarLoadout}
                size={32}
              />
              <span className="hidden sm:inline text-xs xl:text-sm font-extrabold whitespace-nowrap tabular-nums">
                Lv.{lvl.level}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  openMenu === 'profile' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {openMenu === 'profile' && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+8px)] w-72 rounded-2xl bg-white border-2 border-slate-200 shadow-[0_18px_40px_rgba(15,23,42,0.22)] p-2.5 space-y-1 text-slate-800 z-50 animate-badge-pop"
              >
                <div className="px-2.5 pb-1.5 mb-1 border-b border-slate-100">
                  <div className="text-sm font-extrabold text-slate-900">
                    {lvl.titleVi} · Cấp {lvl.level}
                  </div>
                  <div className="text-xs font-semibold text-slate-600 tabular-nums">
                    {progress.xp} XP · {progress.gold} Vàng · {progress.gems} Ngọc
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
                          ? 'bg-sky-50 text-[#0369A1]'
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
                      <div className="w-8 h-8 rounded-lg bg-[#0F1E3F] text-[#FCD34D] flex items-center justify-center shrink-0">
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
              className={`h-9 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                activeGrade === 5
                  ? 'bg-[#2D6A4F] hover:bg-[#1E5631] text-[#F6EBC2] border border-[#D8C58E]/35'
                  : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
              }`}
              title="Đăng nhập tài khoản Thành viên để mở toàn bộ chương trình"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>{user ? 'Tài khoản' : 'Đăng nhập'}</span>
            </button>
          )}

          {/* Direct Admin Shortcut Pill for signed-in Admins */}
          {isAdmin && (
            <button
              type="button"
              onClick={() => handleSelectNav({ page: 'admin' })}
              className={`h-9 px-2.5 rounded-xl border flex items-center gap-1.5 text-xs xl:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                activePage === 'admin'
                  ? 'bg-[#FBBF24] border-[#FDE68A] text-[#0F1E3F]'
                  : 'bg-amber-400/20 hover:bg-amber-400/30 border-amber-300/50 text-[#FDE68A]'
              }`}
              title="Mở Khu vực Quản trị Hệ thống"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">Quản trị</span>
            </button>
          )}

          {/* Active Combo Streak (only shown during active streak on xl+) */}
          {!isLocked && progress.streak >= 2 && (
            <div
              className="hidden xl:flex items-center gap-1 px-2 h-9 rounded-xl bg-orange-500/20 border border-orange-400/40 text-xs font-extrabold text-orange-200 tabular-nums whitespace-nowrap"
              title={`Chuỗi đúng liên tiếp: ${progress.streak} câu`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-300 fill-orange-300" />
              x{progress.streak}
            </div>
          )}

          {/* Stars Counter -> Hall of Fame */}
          {!isLocked && isFeatureVisible('hall-of-fame') && (
            <button
              type="button"
              onClick={() => handleSelectNav({ page: 'hall-of-fame' })}
              className="relative h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/16 border border-white/15 flex items-center gap-1 text-xs xl:text-sm font-extrabold text-white tabular-nums transition-colors cursor-pointer whitespace-nowrap"
              title={
                unclaimedBadgesCount > 0
                  ? `Có ${unclaimedBadgesCount} huy hiệu mới sẵn sàng nhận thưởng`
                  : 'Sao vinh quang & Đại sảnh vinh danh'
              }
              aria-label="Mở Đại sảnh vinh danh"
            >
              <Star className="w-4 h-4 text-[#FBBF24] fill-[#FBBF24]" />
              <span>{totalStars}</span>
              {unclaimedBadgesCount > 0 && (
                <span className="px-1.5 rounded bg-amber-400 text-[#0F1E3F] text-xs font-extrabold leading-tight">
                  +{unclaimedBadgesCount}
                </span>
              )}
            </button>
          )}

          {/* 1-Click Eye Comfort Toggle (Warm Low-Glare Paper Mode) */}
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              updateSettings({ eyeComfort: !settings.eyeComfort });
            }}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
              settings.eyeComfort
                ? 'bg-amber-400/25 border-amber-300/60 text-[#FDE68A] hover:bg-amber-400/35'
                : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/16'
            }`}
            aria-label={settings.eyeComfort ? 'Tắt chế độ dịu mắt' : 'Bật chế độ dịu mắt'}
            title={
              settings.eyeComfort
                ? 'Đang bật chế độ dịu mắt (nền giấy ấm) — bấm để chuyển ban ngày'
                : 'Bật chế độ dịu mắt (nền giấy ấm bảo vệ mắt)'
            }
          >
            <Eye className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
              settings.soundEnabled
                ? 'bg-white/10 border-white/15 text-sky-200 hover:bg-white/16'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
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
  );
};
