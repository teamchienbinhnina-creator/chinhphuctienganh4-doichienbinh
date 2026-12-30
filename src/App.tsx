/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CalendarClock,
  EyeOff,
  Headphones,
  Home,
  LayoutGrid,
  Lock,
  LogIn,
  Map,
  Megaphone,
  MessageCircle,
  X,
} from 'lucide-react';
import { getUnitGrade, type AppRoute } from './types/curriculum';
import {
  isRouteControllableFeature,
  sanitizeSupportContactUrl,
  SITE_FEATURE_CATALOG,
  type SiteFeatureId,
} from './types/admin';
import {
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
} from './services/adminFirestoreService';
import { formatDateVi } from './services/gmailApprovalService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameProvider, useGame } from './game-engine/GameContext';
import { AdminProvider, useAdmin } from './game-engine/AdminContext';
import { GradeProvider, useGrade } from './game-engine/GradeContext';
import { HeaderHUD } from './components/HeaderHUD';
import { LevelUpModal } from './components/LevelUpModal';
import { AchievementUnlockModal } from './components/AchievementUnlockModal';
import { Footer } from './components/Footer';
import { StudentAccessGate } from './components/StudentAccessGate';
import { GuestLockedFeatureModal } from './components/GuestLockedFeatureModal';
import { AdventureHubPage } from './pages/AdventureHubPage';
import { OfflineIndicator } from './components/PWAInstallUI';
import { getAnyQuestionById } from './data/questionLookup';
import { soundService } from './services/soundService';
import {
  parseListeningQrParamsFromUrl,
  WorksheetListeningPlayerPage,
} from './pages/WorksheetListeningPlayerPage';

const SIM_REQUIRED_UNIT_MAP: Partial<Record<string, string>> = {
  'time-workshop': 'unit-2',
  'birthday-party': 'unit-4',
  'build-your-school': 'unit-6',
  'timetable-builder': 'unit-7',
  'holiday-adventure': 'unit-10',
  'city-directions': 'unit-17',
  'shopping-centre': 'unit-18',
  'summer-camp': 'unit-20',
};

function getRequiredFeatureForPracticeSource(
  sourceMode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED'
): SiteFeatureId {
  switch (sourceMode) {
    case 'EXTENDED':
      return 'extended-practice';
    case 'MISTAKES':
      return 'mistakes';
    case 'SKILL':
      return 'skill-training';
    case 'PART':
    case 'UNIT':
    default:
      return 'official-review';
  }
}

function formatUnitPromptLabel(unitId: string): string {
  if (unitId === 'starter') return 'Bài Mở Đầu (Starter · Lớp 4)';
  if (unitId === 'g5-starter') return 'Bài Mở Đầu (Starter · Lớp 5)';
  if (unitId === 'review') return 'Review 1 & 2';
  const g5m = unitId.match(/^g5-unit-(\d+)$/);
  if (g5m) return `Lớp 5 · Unit ${g5m[1]}`;
  const m = unitId.match(/^unit-(\d+)$/);
  return m ? `Unit ${m[1]}` : unitId;
}

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error) {
      if (typeof window !== 'undefined') {
        try {
          const key = 'eq4_chunk_reload_at';
          const lastReload = Number(window.sessionStorage.getItem(key) || '0');
          if (Date.now() - lastReload > 30_000) {
            window.sessionStorage.setItem(key, String(Date.now()));
            window.location.reload();
            return new Promise<never>(() => {});
          }
        } catch {
          // Ignore storage restrictions
        }
      }
      throw error;
    }
  });
}

// Code-split secondary student modules & Admin panel so initial download stays ultra-fast on 4G/mobile
const OfficialReviewPage = lazyWithRetry(() =>
  import('./pages/OfficialReviewPage').then((m) => ({ default: m.OfficialReviewPage }))
);
const ExtendedPracticePage = lazyWithRetry(() =>
  import('./pages/ExtendedPracticePage').then((m) => ({ default: m.ExtendedPracticePage }))
);
const InteractiveLabPage = lazyWithRetry(() =>
  import('./pages/InteractiveLabPage').then((m) => ({ default: m.InteractiveLabPage }))
);
const PhonicsStudioPage = lazyWithRetry(() =>
  import('./pages/PhonicsStudioPage').then((m) => ({ default: m.PhonicsStudioPage }))
);
const MiniGamesPage = lazyWithRetry(() =>
  import('./pages/MiniGamesPage').then((m) => ({ default: m.MiniGamesPage }))
);
const BossBattlePage = lazyWithRetry(() =>
  import('./pages/BossBattlePage').then((m) => ({ default: m.BossBattlePage }))
);
const AdventureMapPage = lazyWithRetry(() =>
  import('./pages/AdventureMapPage').then((m) => ({ default: m.AdventureMapPage }))
);
const SkillTrainingPage = lazyWithRetry(() =>
  import('./pages/SkillTrainingPage').then((m) => ({ default: m.SkillTrainingPage }))
);
const VocabGrammarPage = lazyWithRetry(() =>
  import('./pages/VocabGrammarPage').then((m) => ({ default: m.VocabGrammarPage }))
);
const MistakeNotebookPage = lazyWithRetry(() =>
  import('./pages/MistakeNotebookPage').then((m) => ({ default: m.MistakeNotebookPage }))
);
const LearningReportPage = lazyWithRetry(() =>
  import('./pages/LearningReportPage').then((m) => ({ default: m.LearningReportPage }))
);
const HallOfFamePage = lazyWithRetry(() =>
  import('./pages/HallOfFamePage').then((m) => ({ default: m.HallOfFamePage }))
);
const AvatarPetPage = lazyWithRetry(() =>
  import('./pages/AvatarPetPage').then((m) => ({ default: m.AvatarPetPage }))
);
const SettingsPage = lazyWithRetry(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AdminPage = lazyWithRetry(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);
const PracticeRunner = lazyWithRetry(() =>
  import('./question-engine/PracticeRunner').then((m) => ({ default: m.PracticeRunner }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="max-w-4xl mx-auto py-14 flex items-center justify-center">
    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs px-7 py-5 text-center space-y-1.5">
      <div className="text-base font-display font-extrabold text-[#0284C7]">
        Đang mở nội dung học tập...
      </div>
      <p className="text-xs font-semibold text-slate-500">Vui lòng đợi trong giây lát nhé</p>
    </div>
  </div>
);

const AppShell: React.FC = () => {
  const { isReady, progress } = useGame();
  const {
    user,
    isAdmin,
    isGuestMode,
    authReady,
    configLoaded,
    siteConfig,
    currentStudent,
    accessGateState,
    isFeatureVisible,
    isUnitVisible,
    isVocabUnitVisible,
    isMiniGameVisible,
    isBossVisible,
    verifySessionOnActivity,
    signInWithGoogle,
    exitGuestMode,
  } = useAdmin();
  const { activeGrade } = useGrade();
  const [route, setRoute] = useState<AppRoute>({ page: 'hub' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expiryBannerDismissed, setExpiryBannerDismissed] = useState(false);
  const [lockedFeaturePromptTitle, setLockedFeaturePromptTitle] = useState<string | null>(null);
  const [practiceFocusMode, setPracticeFocusMode] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('eq_practice_focus_mode');
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const togglePracticeFocusMode = useCallback(() => {
    setPracticeFocusMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('eq_practice_focus_mode', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const unresolvedMistakesCount = Object.values(progress.mistakes).filter(
    (m) => !m.resolved && getUnitGrade(m.unitId) === activeGrade && isUnitVisible(m.unitId)
  ).length;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = `Chinh Phục Tiếng Anh – Đội Chiến Binh | Lớp ${activeGrade}`;
    }
  }, [activeGrade]);

  // Gently prefetch the 3 most-visited student pages when browser is idle (faster mobile/4G navigation, 0 Firestore reads)
  useEffect(() => {
    if (typeof window === 'undefined' || !authReady) return;
    const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    const prefetch = () => {
      void import('./pages/OfficialReviewPage');
      void import('./pages/MistakeNotebookPage');
      void import('./question-engine/PracticeRunner');
    };

    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
      .requestIdleCallback;
    if (typeof ric === 'function') {
      const id = ric(prefetch, { timeout: 3500 });
      return () => {
        const cic = (window as unknown as { cancelIdleCallback?: (handle: number) => void })
          .cancelIdleCallback;
        if (typeof cic === 'function') cic(id);
      };
    }
    const t = window.setTimeout(prefetch, 2200);
    return () => window.clearTimeout(t);
  }, [authReady]);

  const studentExpiryNotice = useMemo(() => {
    if (isAdmin || !currentStudent || currentStudent.status !== 'ACTIVE') return null;
    if (isStudentAccountExpired(currentStudent)) return null;
    const expMs = getEffectiveStudentExpiresAtMs(currentStudent);
    if (!expMs) return null;
    const remainingDays = Math.ceil((expMs - Date.now()) / (24 * 60 * 60 * 1000));
    if (remainingDays < 0 || remainingDays > 14) return null;
    return {
      remainingDays,
      expiresDateVi: formatDateVi(expMs),
      supportUrl: sanitizeSupportContactUrl(siteConfig.supportContactUrl),
      supportLabel:
        (siteConfig.supportContactLabel || 'Nhắn Admin gia hạn').trim() || 'Nhắn Admin gia hạn',
    };
  }, [isAdmin, currentStudent, siteConfig.supportContactUrl, siteConfig.supportContactLabel]);

  const navigate = (next: AppRoute) => {
    void verifySessionOnActivity();

    // 1. Feature-level gate for all controllable pages (+ phonics-studio mapped to interactive-lab)
    const effectiveFeatureId: SiteFeatureId | null =
      next.page === 'phonics-studio'
        ? 'interactive-lab'
        : isRouteControllableFeature(next.page)
        ? next.page
        : null;
    if (effectiveFeatureId && !isFeatureVisible(effectiveFeatureId)) {
      if (isGuestMode) {
        const meta = SITE_FEATURE_CATALOG.find((item) => item.id === effectiveFeatureId);
        setLockedFeaturePromptTitle(meta?.labelVi || 'Khu vực học tập');
        return;
      }
      setRoute({ page: 'hub' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // 2. PracticeRunner gate: validate sourceMode feature AND filter every question by unit visibility
    if (next.page === 'practice') {
      const requiredFeature = next.sessionKey.startsWith('phonics-studio-')
        ? 'interactive-lab'
        : getRequiredFeatureForPracticeSource(next.sourceMode);
      if (!isFeatureVisible(requiredFeature)) {
        if (isGuestMode) {
          const meta = SITE_FEATURE_CATALOG.find((item) => item.id === requiredFeature);
          setLockedFeaturePromptTitle(meta?.labelVi || next.title || 'Khu vực luyện tập');
        }
        return;
      }

      const allowedQuestionIds = next.questionIds.filter((qid) => {
        const q = getAnyQuestionById(qid);
        if (!q) return false;
        return isUnitVisible(q.unitId);
      });

      if (allowedQuestionIds.length === 0) {
        if (isGuestMode) {
          const meta = SITE_FEATURE_CATALOG.find((item) => item.id === requiredFeature);
          setLockedFeaturePromptTitle(next.title || meta?.labelVi || 'Nội dung dành cho Thành viên');
        }
        return;
      }

      setRoute({
        ...next,
        questionIds: allowedQuestionIds,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // 3. Sub-resource deep-link guards (Unit / Vocab Unit / MiniGame / Boss / Unit Lab)
    let sanitizedNext: AppRoute = next;

    if (next.page === 'vocab-grammar' && next.unitId && !isVocabUnitVisible(next.unitId)) {
      if (isGuestMode) {
        setLockedFeaturePromptTitle(
          `Sổ Tay Từ Vựng · ${formatUnitPromptLabel(next.unitId)}`
        );
        return;
      }
      sanitizedNext = { page: 'vocab-grammar' };
    } else if (
      next.page === 'adventure-map' &&
      next.selectedUnitId &&
      !isUnitVisible(next.selectedUnitId)
    ) {
      if (isGuestMode) {
        setLockedFeaturePromptTitle(
          `Học Theo Unit · ${formatUnitPromptLabel(next.selectedUnitId)}`
        );
        return;
      }
      sanitizedNext = { page: 'adventure-map' };
    } else if (
      next.page === 'extended-practice' &&
      next.unitId &&
      !isUnitVisible(next.unitId)
    ) {
      if (isGuestMode) {
        setLockedFeaturePromptTitle(
          `Luyện Đề Mở Rộng · ${formatUnitPromptLabel(next.unitId)}`
        );
        return;
      }
      sanitizedNext = { page: 'extended-practice', difficulty: next.difficulty };
    } else if (next.page === 'mini-games') {
      if (next.gameId && !isMiniGameVisible(next.gameId)) {
        if (isGuestMode) {
          setLockedFeaturePromptTitle('Kho 8 Trò Chơi Ôn Tập');
          return;
        }
        sanitizedNext = {
          page: 'mini-games',
          unitId: next.unitId && isUnitVisible(next.unitId) ? next.unitId : undefined,
        };
      } else if (next.unitId && next.unitId !== 'all' && !isUnitVisible(next.unitId)) {
        sanitizedNext = { page: 'mini-games', gameId: next.gameId };
      }
    } else if (next.page === 'boss-battle') {
      if (next.bossId && !isBossVisible(next.bossId)) {
        if (isGuestMode) {
          setLockedFeaturePromptTitle('Đấu Trường 6 Boss');
          return;
        }
        sanitizedNext = {
          page: 'boss-battle',
          unitId: next.unitId && isUnitVisible(next.unitId) ? next.unitId : undefined,
        };
      } else if (next.unitId && next.unitId !== 'all' && !isUnitVisible(next.unitId)) {
        sanitizedNext = { page: 'boss-battle', bossId: next.bossId };
      }
    } else if (next.page === 'interactive-lab' && next.simId) {
      const reqUnit = SIM_REQUIRED_UNIT_MAP[next.simId];
      if (reqUnit && !isUnitVisible(reqUnit)) {
        if (isGuestMode) {
          setLockedFeaturePromptTitle(
            `Thực Hành Tương Tác · ${formatUnitPromptLabel(reqUnit)}`
          );
          return;
        }
        sanitizedNext = { page: 'interactive-lab' };
      }
    }

    setRoute(sanitizedNext);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isReady || !authReady || !configLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="quest-card px-8 py-6 text-center space-y-2">
          <div className="text-xl font-display font-extrabold text-[#0284C7]">
            Đang tải Tiếng Anh Lớp 4 &amp; 5...
          </div>
          <p className="text-sm font-semibold text-slate-600">
            Đang kiểm tra quyền truy cập và khôi phục dữ liệu học tập
          </p>
        </div>
      </div>
    );
  }

  const isBlockedByGate =
    route.page !== 'admin' &&
    (accessGateState === 'LOGIN_REQUIRED' ||
      accessGateState === 'NETWORK_ERROR' ||
      accessGateState === 'NOT_ENROLLED' ||
      accessGateState === 'PENDING_APPROVAL' ||
      accessGateState === 'SUSPENDED' ||
      accessGateState === 'EXPIRED' ||
      accessGateState === 'DEVICE_LIMIT_EXCEEDED' ||
      accessGateState === 'CONCURRENT_SESSION');

  const isCurrentRouteHidden =
    !isAdmin &&
    ((route.page === 'phonics-studio' && !isFeatureVisible('interactive-lab')) ||
      (isRouteControllableFeature(route.page) && !isFeatureVisible(route.page)) ||
      (route.page === 'practice' &&
        !isFeatureVisible(
          route.sessionKey.startsWith('phonics-studio-')
            ? 'interactive-lab'
            : getRequiredFeatureForPracticeSource(route.sourceMode)
        )));

  const isGrade5 = activeGrade === 5;
  const showMobileBottomDock = route.page !== 'practice' && !isBlockedByGate;

  const canShowInMobileDock = (featureId?: SiteFeatureId) => {
    if (!featureId) return true;
    if (isGuestMode) {
      return !siteConfig.hiddenFeatures.includes(featureId) || isFeatureVisible(featureId);
    }
    return isFeatureVisible(featureId);
  };

  // Pick the primary visible practice destination for the 4th dock slot ("Ôn luyện")
  const primaryPracticeDockTarget: { page: AppRoute['page']; featureId: SiteFeatureId } =
    canShowInMobileDock('official-review')
      ? { page: 'official-review', featureId: 'official-review' }
      : canShowInMobileDock('extended-practice')
      ? { page: 'extended-practice', featureId: 'extended-practice' }
      : canShowInMobileDock('skill-training')
      ? { page: 'skill-training', featureId: 'skill-training' }
      : { page: 'mistakes', featureId: 'mistakes' };

  const mobileDockTabs: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    active: boolean;
    lockedGuest: boolean;
    badgeCount?: number;
    onClick: () => void;
  }> = [
    {
      id: 'hub',
      label: 'Trang chủ',
      icon: <Home className="w-5 h-5" />,
      active: !mobileMenuOpen && route.page === 'hub',
      lockedGuest: false,
      onClick: () => {
        soundService.playClick();
        setMobileMenuOpen(false);
        navigate({ page: 'hub' });
      },
    },
    ...(canShowInMobileDock('adventure-map')
      ? [
          {
            id: 'adventure-map',
            label: 'Theo Unit',
            icon: <Map className="w-5 h-5" />,
            active: !mobileMenuOpen && route.page === 'adventure-map',
            lockedGuest: Boolean(isGuestMode && !isFeatureVisible('adventure-map')),
            onClick: () => {
              soundService.playClick();
              setMobileMenuOpen(false);
              navigate({ page: 'adventure-map' });
            },
          },
        ]
      : []),
    ...(canShowInMobileDock('interactive-lab')
      ? [
          {
            id: 'phonics-studio',
            label: 'Ngữ âm',
            icon: <Headphones className="w-5 h-5" />,
            active:
              !mobileMenuOpen &&
              (route.page === 'phonics-studio' || route.page === 'interactive-lab'),
            lockedGuest: Boolean(isGuestMode && !isFeatureVisible('interactive-lab')),
            onClick: () => {
              soundService.playClick();
              setMobileMenuOpen(false);
              navigate({ page: 'phonics-studio' });
            },
          },
        ]
      : []),
    ...(canShowInMobileDock(primaryPracticeDockTarget.featureId)
      ? [
          {
            id: 'practice-group',
            label: 'Ôn luyện',
            icon: <BookOpenCheck className="w-5 h-5" />,
            active:
              !mobileMenuOpen &&
              (route.page === 'official-review' ||
                route.page === 'extended-practice' ||
                route.page === 'skill-training' ||
                route.page === 'mistakes'),
            lockedGuest: Boolean(
              isGuestMode && !isFeatureVisible(primaryPracticeDockTarget.featureId)
            ),
            badgeCount:
              canShowInMobileDock('mistakes') &&
              !(isGuestMode && !isFeatureVisible('mistakes')) &&
              unresolvedMistakesCount > 0
                ? unresolvedMistakesCount
                : undefined,
            onClick: () => {
              soundService.playClick();
              setMobileMenuOpen(false);
              navigate({ page: primaryPracticeDockTarget.page } as AppRoute);
            },
          },
        ]
      : []),
    {
      id: 'menu',
      label: 'Menu',
      icon: <LayoutGrid className="w-5 h-5" />,
      active: mobileMenuOpen,
      lockedGuest: false,
      onClick: () => {
        soundService.playClick();
        setMobileMenuOpen((prev) => !prev);
      },
    },
  ];

  const hideChromeForFocus = route.page === 'practice' && practiceFocusMode && !isBlockedByGate;

  return (
    <div className={`min-h-screen flex flex-col ${showMobileBottomDock ? 'pb-[66px] lg:pb-0' : ''}`}>
      {!hideChromeForFocus && (
        <HeaderHUD
          route={route}
          onNavigate={navigate}
          isLocked={isBlockedByGate}
          mobileMenuOpen={mobileMenuOpen}
          onMobileMenuOpenChange={setMobileMenuOpen}
        />
      )}

      {/* Admin Global Announcement Banner */}
      {!isBlockedByGate &&
        siteConfig.announcementEnabled &&
        siteConfig.announcementText.trim().length > 0 &&
        route.page !== 'practice' && (
          <div className="no-print bg-amber-50 border-b-2 border-amber-200 px-4 py-2.5">
            <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 text-sm font-bold text-amber-950">
              <Megaphone className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="leading-snug">{siteConfig.announcementText}</span>
            </div>
          </div>
        )}

      {/* Polite <=14-day Account Expiry Reminder for Students & Parents */}
      {!isBlockedByGate &&
        !expiryBannerDismissed &&
        studentExpiryNotice &&
        route.page !== 'practice' && (
          <div className="no-print bg-sky-50 border-b border-sky-200 px-4 py-2">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-sky-950">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarClock className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="leading-snug">
                  Tài khoản học tập còn{' '}
                  <strong className="tabular-nums text-[#0369A1]">
                    {studentExpiryNotice.remainingDays} ngày
                  </strong>{' '}
                  sử dụng (đến hết ngày{' '}
                  <strong className="tabular-nums">{studentExpiryNotice.expiresDateVi}</strong>).
                  Phụ huynh vui lòng liên hệ Admin Đội Chiến binh để gia hạn sớm nhé.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {studentExpiryNotice.supportUrl && (
                  <a
                    href={studentExpiryNotice.supportUrl}
                    target={/^https?:\/\//i.test(studentExpiryNotice.supportUrl) ? '_blank' : undefined}
                    rel={
                      /^https?:\/\//i.test(studentExpiryNotice.supportUrl)
                        ? 'noopener noreferrer'
                        : undefined
                    }
                    className="px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{studentExpiryNotice.supportLabel}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setExpiryBannerDismissed(true)}
                  className="p-1 rounded-lg hover:bg-sky-200/70 text-sky-800 cursor-pointer"
                  aria-label="Ẩn nhắc nhở hết hạn"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}


      <main
        className={`flex-1 px-4 sm:px-6 ${
          isBlockedByGate
            ? 'py-8 sm:py-12 flex items-center justify-center'
            : hideChromeForFocus
              ? 'py-3 sm:py-5'
              : 'py-7 sm:py-9'
        }`}
      >
        {isBlockedByGate ? (
          <StudentAccessGate onOpenAdmin={() => navigate({ page: 'admin' })} />
        ) : isCurrentRouteHidden ? (
          <div className="max-w-lg mx-auto py-12">
            <div className="quest-card p-8 text-center space-y-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${
                  isGuestMode ? 'bg-sky-50 text-[#0284C7]' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isGuestMode ? <Lock className="w-7 h-7" /> : <EyeOff className="w-7 h-7" />}
              </div>
              <h2 className="text-xl font-display font-extrabold text-slate-900">
                {isGuestMode
                  ? 'Phần học dành riêng cho Thành viên đã đăng ký'
                  : 'Khu vực này hiện đang được Admin tạm ẩn'}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {isGuestMode
                  ? 'Chế độ Khách hiện chỉ mở các phần học thử do Admin chọn. Hãy đăng nhập tài khoản học sinh đã duyệt hoặc đăng ký mới để mở khóa toàn bộ chương trình nhé.'
                  : 'Em hãy quay lại Trang chủ để học các phần Admin Đội Chiến binh đang mở nhé.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {isGuestMode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (user) {
                        exitGuestMode();
                      } else {
                        void signInWithGoogle();
                      }
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    <span>{user ? 'Kiểm tra tài khoản' : 'Đăng nhập Thành viên'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate({ page: 'hub' })}
                  className={`min-h-[44px] px-6 py-2.5 rounded-xl font-extrabold text-sm cursor-pointer ${
                    isGuestMode
                      ? 'bg-white hover:bg-slate-50 border border-slate-300 text-slate-800'
                      : 'bg-sky-600 hover:bg-sky-700 text-white'
                  }`}
                >
                  Quay lại Trang chủ
                </button>
              </div>
            </div>
          </div>
        ) : (
          <Suspense fallback={<RouteLoadingFallback />}>
            {route.page === 'hub' && (
              <AdventureHubPage
                onNavigate={navigate}
                onLockedFeatureClick={(_id, title) => setLockedFeaturePromptTitle(title)}
              />
            )}
            {route.page === 'official-review' && <OfficialReviewPage onNavigate={navigate} />}
            {route.page === 'extended-practice' && (
              <ExtendedPracticePage
                initialUnitId={route.unitId}
                initialDifficulty={route.difficulty}
                onNavigate={navigate}
              />
            )}
            {route.page === 'phonics-studio' && (
              <PhonicsStudioPage
                initialTab={route.tab}
                initialUnitId={route.unitId}
                onNavigate={navigate}
              />
            )}
            {route.page === 'interactive-lab' && (
              <InteractiveLabPage initialSimId={route.simId} onNavigate={navigate} />
            )}
            {route.page === 'mini-games' && (
              <MiniGamesPage
                initialGameId={route.gameId}
                initialUnitId={route.unitId}
                onNavigate={navigate}
              />
            )}
            {route.page === 'boss-battle' && (
              <BossBattlePage
                initialBossId={route.bossId}
                initialUnitId={route.unitId}
                onNavigate={navigate}
              />
            )}
            {route.page === 'adventure-map' && (
              <AdventureMapPage initialUnitId={route.selectedUnitId} onNavigate={navigate} />
            )}
            {route.page === 'skill-training' && <SkillTrainingPage onNavigate={navigate} />}
            {route.page === 'vocab-grammar' && (
              <VocabGrammarPage initialUnitId={route.unitId} onNavigate={navigate} />
            )}
            {route.page === 'mistakes' && <MistakeNotebookPage onNavigate={navigate} />}
            {route.page === 'reports' && <LearningReportPage onNavigate={navigate} />}
            {route.page === 'hall-of-fame' && <HallOfFamePage onNavigate={navigate} />}
            {route.page === 'avatar-pet' && <AvatarPetPage onNavigate={navigate} />}
            {route.page === 'settings' && <SettingsPage onNavigate={navigate} />}
            {route.page === 'admin' && <AdminPage onNavigate={navigate} />}
            {route.page === 'practice' && (
              <PracticeRunner
                key={`${route.sessionKey}-${route.forceRestart ? 'fresh' : 'resume'}-${route.examMode ? 'exam' : 'practice'}`}
                sessionKey={route.sessionKey}
                title={route.title}
                subtitle={route.subtitle}
                sourceMode={route.sourceMode}
                partNumber={route.partNumber}
                questionIds={route.questionIds}
                forceRestart={route.forceRestart}
                shuffleQuestions={route.shuffleQuestions}
                examMode={route.examMode}
                timeLimitMinutes={route.timeLimitMinutes}
                focusMode={practiceFocusMode}
                onToggleFocusMode={togglePracticeFocusMode}
                onExit={() => {
                  const target = route.returnTo;
                  if (isRouteControllableFeature(target) && !isFeatureVisible(target)) {
                    navigate({ page: 'hub' });
                    return;
                  }
                  navigate({ page: target });
                }}
                onStartMistakesOnly={(wrongIds) =>
                  navigate({
                    page: 'practice',
                    sessionKey: `${route.sessionKey}-mistakes-${Date.now()}`,
                    title: `Ôn câu sai: ${route.title}`,
                    subtitle: 'Luyện lại các câu vừa làm sai (+5 XP khi sửa đúng)',
                    sourceMode: 'MISTAKES',
                    partNumber: route.partNumber,
                    questionIds: wrongIds,
                    forceRestart: true,
                    returnTo: route.returnTo,
                  })
                }
                onStartSimilarExtended={(similarIds, label) =>
                  navigate({
                    page: 'practice',
                    sessionKey: `similar-ext-${Date.now()}`,
                    title: `Luyện câu tương tự: ${label}`,
                    subtitle: 'Ngân hàng SGK Mở rộng · Củng cố cùng chủ điểm',
                    sourceMode: 'EXTENDED',
                    questionIds: similarIds,
                    forceRestart: true,
                    returnTo: route.returnTo,
                  })
                }
              />
            )}
          </Suspense>
        )}
      </main>

      {!hideChromeForFocus && <Footer />}

      {/* Fixed 5-Tab Mobile Bottom Navigation Dock (< lg, hidden during active practice & access gate) */}
      {showMobileBottomDock && (
        <nav
          aria-label="Thanh điều hướng nhanh di động"
          className={`no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(15,23,42,0.08)] ${
            isGrade5 ? 'border-[#CBE5DF]' : 'border-slate-200'
          }`}
        >
          <div
            className={`max-w-xl mx-auto grid h-[60px] ${
              mobileDockTabs.length >= 5
                ? 'grid-cols-5'
                : mobileDockTabs.length === 4
                ? 'grid-cols-4'
                : mobileDockTabs.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2'
            }`}
          >
            {mobileDockTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={tab.onClick}
                aria-current={tab.active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                  tab.active
                    ? isGrade5
                      ? 'text-[#0F766E]'
                      : 'text-[#0284C7]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.active && (
                  <span
                    className={`absolute top-0 left-3 right-3 h-[3px] rounded-b-full ${
                      isGrade5 ? 'bg-[#0F766E]' : 'bg-[#0284C7]'
                    }`}
                  />
                )}
                <span className="relative flex items-center justify-center">
                  {tab.lockedGuest ? (
                    <Lock className="w-5 h-5 text-amber-600" />
                  ) : (
                    tab.icon
                  )}
                  {!tab.lockedGuest &&
                    typeof tab.badgeCount === 'number' &&
                    tab.badgeCount > 0 && (
                      <span className="absolute -top-1.5 -right-3 px-1 min-w-[16px] h-4 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-4 text-center tabular-nums">
                        {tab.badgeCount > 99 ? '99+' : tab.badgeCount}
                      </span>
                    )}
                </span>
                <span className="text-[11px] font-extrabold leading-tight truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            ))}
          </div>
        </nav>
      )}

      <OfflineIndicator />
      <LevelUpModal />
      <AchievementUnlockModal onNavigate={navigate} />
      {lockedFeaturePromptTitle && (
        <GuestLockedFeatureModal
          featureTitle={lockedFeaturePromptTitle}
          onClose={() => setLockedFeaturePromptTitle(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  const [listeningQrParams, setListeningQrParams] = useState(() => parseListeningQrParamsFromUrl());

  useEffect(() => {
    const syncListeningParams = () => {
      setListeningQrParams(parseListeningQrParamsFromUrl());
    };
    window.addEventListener('popstate', syncListeningParams);
    window.addEventListener('hashchange', syncListeningParams);
    return () => {
      window.removeEventListener('popstate', syncListeningParams);
      window.removeEventListener('hashchange', syncListeningParams);
    };
  }, []);

  if (listeningQrParams) {
    return (
      <ErrorBoundary>
        <WorksheetListeningPlayerPage
          params={listeningQrParams}
          onExitToApp={() => {
            if (typeof window !== 'undefined') {
              window.history.replaceState({}, '', window.location.pathname || '/');
            }
            setListeningQrParams(null);
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <AdminProvider>
        <GradeProvider>
          <GameProvider>
            <AppShell />
          </GameProvider>
        </GradeProvider>
      </AdminProvider>
    </ErrorBoundary>
  );
}
