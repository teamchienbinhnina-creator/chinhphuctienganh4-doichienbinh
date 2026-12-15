/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BookMarked,
  BookOpenCheck,
  CalendarClock,
  EyeOff,
  Gamepad2,
  Headphones,
  Home,
  Layers,
  Lock,
  LogIn,
  Map,
  Megaphone,
  MessageCircle,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Swords,
  UserPlus,
  X,
} from 'lucide-react';
import type { AppRoute } from './types/curriculum';
import {
  isRouteControllableFeature,
  sanitizeSupportContactUrl,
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
import { HeaderHUD } from './components/HeaderHUD';
import { LevelUpModal } from './components/LevelUpModal';
import { AchievementUnlockModal } from './components/AchievementUnlockModal';
import { Footer } from './components/Footer';
import { StudentAccessGate } from './components/StudentAccessGate';
import { AdventureHubPage } from './pages/AdventureHubPage';
import { OfflineIndicator } from './components/PWAInstallUI';
import { soundService } from './services/soundService';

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
    verifySessionOnActivity,
    signInWithGoogle,
    exitGuestMode,
  } = useAdmin();
  const [route, setRoute] = useState<AppRoute>({ page: 'hub' });
  const [expiryBannerDismissed, setExpiryBannerDismissed] = useState(false);
  const unresolvedMistakesCount = Object.values(progress.mistakes).filter(
    (m) => !m.resolved
  ).length;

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
    if (isRouteControllableFeature(next.page) && !isFeatureVisible(next.page)) {
      setRoute({ page: 'hub' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isReady || !authReady || !configLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="quest-card px-8 py-6 text-center space-y-2">
          <div className="text-xl font-display font-extrabold text-[#0284C7]">
            Đang tải Tiếng Anh Lớp 4...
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
    isRouteControllableFeature(route.page) &&
    !isFeatureVisible(route.page);

  const rawMobileNavItems: Array<{
    page: AppRoute['page'];
    label: string;
    icon: React.ReactNode;
    featureId?: SiteFeatureId;
  }> = [
    { page: 'hub', label: 'Trang chủ', icon: <Home className="w-4 h-4" /> },
    {
      page: 'official-review',
      featureId: 'official-review',
      label: 'Đề cương',
      icon: <BookOpenCheck className="w-4 h-4" />,
    },
    {
      page: 'extended-practice',
      featureId: 'extended-practice',
      label: 'Luyện đề',
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      page: 'skill-training',
      featureId: 'skill-training',
      label: 'Dạng bài',
      icon: <Layers className="w-4 h-4" />,
    },
    {
      page: 'adventure-map',
      featureId: 'adventure-map',
      label: '10 Unit',
      icon: <Map className="w-4 h-4" />,
    },
    {
      page: 'interactive-lab',
      featureId: 'interactive-lab',
      label: 'Thực hành',
      icon: <Headphones className="w-4 h-4" />,
    },
    {
      page: 'vocab-grammar',
      featureId: 'vocab-grammar',
      label: 'Từ vựng',
      icon: <BookMarked className="w-4 h-4" />,
    },
    {
      page: 'mistakes',
      featureId: 'mistakes',
      label: unresolvedMistakesCount > 0 ? `Câu sai (${unresolvedMistakesCount})` : 'Câu sai',
      icon: <NotebookPen className="w-4 h-4" />,
    },
    {
      page: 'mini-games',
      featureId: 'mini-games',
      label: 'Trò chơi',
      icon: <Gamepad2 className="w-4 h-4" />,
    },
    {
      page: 'boss-battle',
      featureId: 'boss-battle',
      label: 'Đấu Boss',
      icon: <Swords className="w-4 h-4" />,
    },
    {
      page: 'hall-of-fame',
      featureId: 'hall-of-fame',
      label: 'Vinh danh',
      icon: <Award className="w-4 h-4" />,
    },
    {
      page: 'reports',
      featureId: 'reports',
      label: 'Báo cáo',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    ...(isAdmin
      ? [
          {
            page: 'admin' as const,
            label: 'Quản trị',
            icon: <ShieldCheck className="w-4 h-4" />,
          },
        ]
      : []),
  ];
  const mobileNavItems = rawMobileNavItems.filter(
    (item) => !item.featureId || isFeatureVisible(item.featureId)
  );

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderHUD route={route} onNavigate={navigate} isLocked={isBlockedByGate} />

      {/* Slim Guest Mode Bar (Shown when visitor is studying in Guest Mode) */}
      {!isBlockedByGate && isGuestMode && route.page !== 'practice' && route.page !== 'admin' && (
        <div className="no-print bg-sky-50 border-b border-sky-200/90 px-4 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-sky-950">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span className="leading-snug">
                Đang học ở <strong className="text-[#0369A1]">Chế độ Khách</strong> (mở{' '}
                <strong className="tabular-nums">{siteConfig.guestAllowedFeatures.length}</strong>{' '}
                chức năng ·{' '}
                <strong className="tabular-nums">{siteConfig.guestAllowedUnitIds.length}</strong>{' '}
                Unit). Đăng nhập tài khoản thành viên để mở toàn bộ chương trình &amp; lưu tiến độ
                Cloud.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (user) {
                    exitGuestMode();
                  } else {
                    void signInWithGoogle();
                  }
                }}
                className="min-h-[32px] px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{user ? 'Kiểm tra tài khoản' : 'Đăng nhập Thành viên'}</span>
              </button>
              <a
                href="https://forms.gle/uVRgbZUb52yniW846"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[32px] px-3 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Đăng ký mới</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </a>
            </div>
          </div>
        </div>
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

      {/* Mobile quick navigation strip (only shown on < lg screens outside active quiz & gate) */}
      {route.page !== 'practice' && !isBlockedByGate && (
        <div className="no-print lg:hidden bg-white/95 border-b border-slate-200 px-3 py-2.5 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {mobileNavItems.map((item) => {
              const active = route.page === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    navigate({ page: item.page } as AppRoute);
                  }}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <main
        className={`flex-1 px-4 sm:px-6 ${
          isBlockedByGate
            ? 'py-8 sm:py-12 flex items-center justify-center'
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
            {route.page === 'hub' && <AdventureHubPage onNavigate={navigate} />}
            {route.page === 'official-review' && <OfficialReviewPage onNavigate={navigate} />}
            {route.page === 'extended-practice' && (
              <ExtendedPracticePage
                initialUnitId={route.unitId}
                initialDifficulty={route.difficulty}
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
                key={`${route.sessionKey}-${route.forceRestart ? 'fresh' : 'resume'}`}
                sessionKey={route.sessionKey}
                title={route.title}
                subtitle={route.subtitle}
                sourceMode={route.sourceMode}
                partNumber={route.partNumber}
                questionIds={route.questionIds}
                forceRestart={route.forceRestart}
                shuffleQuestions={route.shuffleQuestions}
                onExit={() => navigate({ page: route.returnTo })}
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

      <Footer />
      <OfflineIndicator />
      <LevelUpModal />
      <AchievementUnlockModal onNavigate={navigate} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AdminProvider>
        <GameProvider>
          <AppShell />
        </GameProvider>
      </AdminProvider>
    </ErrorBoundary>
  );
}
