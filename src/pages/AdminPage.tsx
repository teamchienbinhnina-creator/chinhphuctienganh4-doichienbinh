import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Clock,
  CloudUpload,
  Database,
  ExternalLink,
  Gamepad2,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { SITE_FEATURE_CATALOG, type StudentStatus } from '../types/admin';
import { BOSSES_CATALOG, MINI_GAMES_CATALOG } from '../games/gamePool';
import { useAdmin } from '../game-engine/AdminContext';
import { getAdminCompleteQuestionCatalog } from '../data/questionLookup';
import {
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
} from '../services/adminFirestoreService';
import { AdminQuestionBankTab } from '../components/admin/AdminQuestionBankTab';
import { AdminGamesBossTab } from '../components/admin/AdminGamesBossTab';
import { AdminFeaturesTab } from '../components/admin/AdminFeaturesTab';
import { AdminStudentsTab } from '../components/admin/AdminStudentsTab';
import { AdminQuotaMonitorCard } from '../components/admin/AdminQuotaMonitorCard';
import { AdminStudentSessionQuotaTable } from '../components/admin/AdminStudentSessionQuotaTable';
import { BrowserFirestoreProfilerPanel } from '../components/admin/BrowserFirestoreProfilerPanel';
import loginHeroArt from '../assets/images/hero_floating_islands_1796705507633.jpg';

interface AdminPageProps {
  onNavigate: (route: AppRoute) => void;
}

type AdminTabId = 'overview' | 'questions' | 'games-boss' | 'features' | 'students';
type StudentFilterPreset = 'ALL' | StudentStatus | 'EXPIRED' | 'EXPIRING_SOON';

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const {
    user,
    authReady,
    isAdmin,
    siteConfig,
    students,
    overlayVersion,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithGoogleRedirect,
    signOutUser,
    pendingBundleCount,
    flushPendingBundlePublish,
    publishQuestionCacheNow,
    ensureAdminQuestionsLoaded,
    ensureStudentsLoaded,
    refreshAdminDataFromCloud,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [questionJumpUnit, setQuestionJumpUnit] = useState<string | undefined>(undefined);
  const [studentJumpFilter, setStudentJumpFilter] = useState<StudentFilterPreset | undefined>(
    undefined
  );
  const [publishingCache, setPublishingCache] = useState(false);
  const [refreshingCloud, setRefreshingCloud] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Lazy-load full adminQuestions (2h IndexedDB cache) & student roster (30m cache) ONLY when Admin opens /admin
  useEffect(() => {
    if (authReady && isAdmin) {
      void ensureAdminQuestionsLoaded();
      void ensureStudentsLoaded();
    }
  }, [authReady, isAdmin, ensureAdminQuestionsLoaded, ensureStudentsLoaded]);

  const questionStats = useMemo(() => {
    void overlayVersion;
    const all = getAdminCompleteQuestionCatalog();
    const active = all.filter((q) => !q.isDeleted);
    const visibleList = active.filter((q) => !q.isHidden);
    const visible = visibleList.length;
    const g5Visible = visibleList.filter(
      (q) => q.question.unitId?.startsWith('g5-') || q.question.id.startsWith('g5-')
    ).length;
    const g4Visible = visible - g5Visible;
    const hidden = active.filter((q) => q.isHidden).length;
    const deleted = all.filter((q) => q.isDeleted).length;
    const custom = active.filter((q) => q.origin === 'CUSTOM').length;
    return { total: active.length, visible, g4Visible, g5Visible, hidden, deleted, custom };
  }, [overlayVersion]);

  const studentStats = useMemo(() => {
    const now = Date.now();
    const expired = students.filter(
      (s) => s.status === 'ACTIVE' && isStudentAccountExpired(s)
    ).length;
    const expiringSoon = students.filter((s) => {
      if (s.status !== 'ACTIVE' || isStudentAccountExpired(s)) return false;
      const expMs = getEffectiveStudentExpiresAtMs(s);
      if (!expMs) return false;
      const days = Math.ceil((expMs - now) / (24 * 60 * 60 * 1000));
      return days >= 0 && days <= 30;
    }).length;
    const active = students.filter(
      (s) => s.status === 'ACTIVE' && !isStudentAccountExpired(s)
    ).length;
    const pending = students.filter((s) => s.status === 'PENDING').length;
    return { total: students.length, active, pending, expired, expiringSoon };
  }, [students]);

  const hiddenGamesBossCount =
    siteConfig.hiddenMiniGameIds.length + siteConfig.hiddenBossIds.length;
  const openGamesCount = MINI_GAMES_CATALOG.length - siteConfig.hiddenMiniGameIds.length;
  const openBossesCount = BOSSES_CATALOG.length - siteConfig.hiddenBossIds.length;
  const openFeaturesCount = SITE_FEATURE_CATALOG.length - siteConfig.hiddenFeatures.length;

  const handleOpenUnitQuestions = (unitId: string) => {
    setQuestionJumpUnit(unitId);
    setActiveTab('questions');
  };

  const handleOpenStudentsWithFilter = (filter: StudentFilterPreset) => {
    setStudentJumpFilter(filter);
    setActiveTab('students');
  };

  const handleAdminPopupLogin = async () => {
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const handleAdminRedirectLogin = async () => {
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <div className="rounded-2xl bg-white border border-slate-200 p-8 space-y-2 shadow-xs">
          <div className="text-lg font-display font-extrabold text-slate-900">
            Đang kiểm tra phiên đăng nhập Quản trị...
          </div>
          <p className="text-sm font-medium text-slate-600">Vui lòng đợi trong giây lát.</p>
        </div>
      </div>
    );
  }

  // Split-Card Admin Sign-In / Unauthorized Screen (Synced with StudentAccessGate style)
  if (!user || !isAdmin) {
    const isUnauthorized = Boolean(user && !isAdmin);
    return (
      <div className="w-full max-w-[1040px] mx-auto py-4">
        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.10)] overflow-hidden">
          {/* Left Illustrated Brand Panel */}
          <div className="md:col-span-5 relative min-h-[280px] md:min-h-[500px] flex flex-col justify-between p-7 sm:p-9 text-white bg-gradient-to-br from-[#103057] via-[#0c2340] to-[#061326] overflow-hidden">
            {!heroImgFailed && (
              <img
                src={loginHeroArt}
                alt="Trung tâm Quản trị — Tiếng Anh Lớp 4 & 5 Global Success"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#0b2747]/88 via-[#0d2846]/74 to-[#051224]/95"
            />

            <div className="relative z-10 space-y-4 text-left">
              <div className="text-sm font-semibold text-sky-200/95 tracking-wide">
                Vương Quốc Tri Thức <span aria-hidden="true">·</span> Quản trị viên
              </div>
              <h1 className="font-display font-extrabold text-[26px] sm:text-[32px] leading-[1.18] text-white text-balance">
                {isUnauthorized
                  ? 'Khu vực dành riêng cho Admin Đội Chiến binh'
                  : 'Trung tâm điều hành lớp học Tiếng Anh 4 & 5'}
              </h1>
              <p className="text-sm sm:text-[15px] font-medium text-slate-200/95 leading-relaxed max-w-[34ch]">
                Quản lý ngân hàng câu hỏi Lớp 4 &amp; Lớp 5, 8 Game &amp; 6 Boss, hiển thị lộ trình
                và duyệt học sinh đồng bộ trực tiếp Cloud.
              </p>
            </div>

            <div className="relative z-10 mt-10 pt-5 border-t border-white/15 space-y-5 text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  {isUnauthorized ? (
                    <Lock className="w-5 h-5 text-amber-200" />
                  ) : (
                    <ShieldCheck className="w-5 h-5 text-sky-200" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-white leading-snug">
                    {isUnauthorized ? 'Giới hạn quyền Quản trị' : 'Bảo mật xác thực Google'}
                  </div>
                  <div className="text-xs sm:text-[13px] font-medium text-slate-200/90 leading-snug mt-0.5">
                    Chỉ tài khoản Gmail được cấp quyền Admin mới có thể thay đổi dữ liệu lớp.
                  </div>
                </div>
              </div>

              <div className="text-xs font-medium text-slate-300/90">
                Created by FB Sương Bạch <span aria-hidden="true">·</span> Đội Chiến binh
              </div>
            </div>
          </div>

          {/* Right Clean White Action Panel */}
          <div className="md:col-span-7 bg-white p-7 sm:p-10 lg:p-12 flex flex-col justify-center text-left">
            {!user ? (
              <>
                <div className="flex items-center gap-2 text-xs font-bold text-[#0369A1]">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#0284C7]" />
                  <span>Cổng Quản trị hệ thống</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Đăng nhập tài khoản Admin
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Sử dụng tài khoản Google quản trị để mở bảng điều khiển ngân hàng câu hỏi, duyệt
                  học sinh và quản lý thiết bị lớp học.
                </p>

                {authError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800 flex items-start gap-2.5"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAdminPopupLogin()}
                  className="mt-6 w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  <LogIn className="w-5 h-5 text-[#FCD34D] shrink-0" />
                  <span>
                    {signingIn ? 'Đang mở đăng nhập Google...' : 'Đăng nhập Google Quản trị'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleAdminRedirectLogin()}
                  className="mt-3 w-full min-h-[40px] px-3 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <ExternalLink className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>Đăng nhập chuyển hướng (nếu trình duyệt chặn cửa sổ bật lên)</span>
                </button>

                <hr className="my-7 border-slate-200/80" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h3 className="font-display font-extrabold text-sm sm:text-[15px] text-slate-900">
                      Quay lại trang học sinh
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-slate-600">
                      Trở về màn hình đăng nhập lớp học hoặc Trang chủ.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'hub' })}
                    className="min-h-[44px] px-5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0 text-slate-500" />
                    <span>Về Trang chủ</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                  <Lock className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>Chưa được cấp quyền Quản trị</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản chưa có quyền Admin
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Bạn đang đăng nhập bằng{' '}
                  <span className="font-bold text-slate-900">{user.email}</span>. Chỉ tài khoản{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span> được cấp
                  quyền mới có thể mở trang Quản trị hệ thống.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>Đổi tài khoản Google khác</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'hub' })}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0 text-slate-500" />
                    <span>Quay lại học tập</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    iconIdleClass: string;
    iconActiveClass: string;
    highlightSubtitle?: boolean;
  }> = [
    {
      id: 'overview',
      label: 'Tổng quan',
      subtitle: 'Bảng điều hành',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      iconIdleClass: 'bg-amber-100/90 text-amber-800',
      iconActiveClass: 'bg-white/15 text-[#FCD34D]',
    },
    {
      id: 'questions',
      label: 'Ngân hàng câu hỏi',
      subtitle: `L4: ${questionStats.g4Visible} · L5: ${questionStats.g5Visible} câu`,
      icon: <Database className="w-4 h-4 shrink-0" />,
      iconIdleClass: 'bg-sky-100 text-[#0284C7]',
      iconActiveClass: 'bg-sky-400/20 text-sky-200',
    },
    {
      id: 'games-boss',
      label: 'Game & Boss',
      subtitle: `${openGamesCount}/8 Game · ${openBossesCount}/6 Boss`,
      icon: <Gamepad2 className="w-4 h-4 shrink-0" />,
      iconIdleClass: 'bg-purple-100 text-purple-700',
      iconActiveClass: 'bg-purple-400/25 text-purple-200',
    },
    {
      id: 'features',
      label: 'Phân quyền & Hiển thị',
      subtitle: siteConfig.guestAccessEnabled
        ? `Khách: ${siteConfig.guestAllowedFeatures.length} mục · TV: ${openFeaturesCount}/${SITE_FEATURE_CATALOG.length}`
        : `Khách: Tắt · TV: ${openFeaturesCount}/${SITE_FEATURE_CATALOG.length}`,
      icon: <Sliders className="w-4 h-4 shrink-0" />,
      iconIdleClass: 'bg-indigo-100 text-indigo-700',
      iconActiveClass: 'bg-indigo-400/25 text-indigo-200',
    },
    {
      id: 'students',
      label: 'Học sinh & Bảo mật',
      subtitle:
        studentStats.pending > 0
          ? `${studentStats.pending} học sinh chờ duyệt`
          : `${studentStats.total} học sinh`,
      icon: <Users className="w-4 h-4 shrink-0" />,
      iconIdleClass:
        studentStats.pending > 0
          ? 'bg-amber-100 text-amber-800'
          : 'bg-emerald-100 text-emerald-700',
      iconActiveClass:
        studentStats.pending > 0
          ? 'bg-amber-400/25 text-[#FCD34D]'
          : 'bg-emerald-400/25 text-emerald-200',
      highlightSubtitle: studentStats.pending > 0,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      {/* Compact Admin Header + Integrated Tab Bar */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="bg-[#0F1E3F] text-white px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-200/90">
              <ShieldCheck className="w-4 h-4 text-[#FCD34D] shrink-0" />
              <span>Admin Đội Chiến binh</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="truncate">{user.email}</span>
            </div>
            <h1 className="mt-0.5 text-xl sm:text-2xl font-display font-extrabold tracking-tight text-white">
              Quản Trị Hệ Thống Tiếng Anh 4 &amp; 5
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={refreshingCloud}
              onClick={async () => {
                setRefreshingCloud(true);
                try {
                  await refreshAdminDataFromCloud();
                } finally {
                  setRefreshingCloud(false);
                }
              }}
              title="Tải dữ liệu mới nhất từ Cloud (câu hỏi, cấu hình & danh sách học sinh)"
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sky-100 hover:text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${refreshingCloud ? 'animate-spin' : ''}`} />
              <span>{refreshingCloud ? 'Đang tải...' : 'Tải lại Cloud'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'hub' })}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Xem trang HS</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* 5-Column Color-Coded Functional Tab Bar */}
        <div
          role="tablist"
          aria-label="Danh mục quản trị"
          className="p-2.5 bg-slate-100/80 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
        >
          {tabs.map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  if (t.id !== 'students') setStudentJumpFilter(undefined);
                  setActiveTab(t.id);
                }}
                className={`px-3 py-2.5 rounded-xl border text-left flex items-center gap-3 cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'bg-[#0F1E3F] border-[#0F1E3F] text-white shadow-sm'
                    : 'bg-white border-slate-200/90 text-slate-800 hover:border-sky-300 hover:bg-sky-50/30'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    active ? t.iconActiveClass : t.iconIdleClass
                  }`}
                >
                  {t.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`text-sm font-extrabold leading-tight truncate ${
                      active ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {t.label}
                  </div>
                  <div
                    className={`text-xs font-semibold leading-tight truncate mt-0.5 tabular-nums ${
                      active
                        ? t.highlightSubtitle
                          ? 'text-[#FCD34D]'
                          : 'text-slate-300'
                        : t.highlightSubtitle
                        ? 'text-amber-700 font-bold'
                        : 'text-slate-500'
                    }`}
                  >
                    {t.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Coalesced Question Bundle Pending Bar (Saves 90%+ Write Units during batch edits) */}
      {pendingBundleCount > 0 && (
        <div className="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-sky-950">
            <CloudUpload className="w-4 h-4 text-[#0284C7] shrink-0" />
            <span>
              Đang gom <strong className="tabular-nums">{pendingBundleCount}</strong> thay đổi câu
              hỏi để tiết kiệm lượt ghi Cloud (tự đồng bộ cho học sinh sau 20 giây ngừng sửa).
            </span>
          </div>
          <button
            type="button"
            disabled={publishingCache}
            onClick={async () => {
              setPublishingCache(true);
              try {
                const count = await flushPendingBundlePublish();
                setCacheMessage(`Đã xuất bản ${count} câu hỏi tùy chỉnh.`);
              } finally {
                setPublishingCache(false);
              }
            }}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <CloudUpload className="w-3.5 h-3.5 shrink-0" />
            <span>{publishingCache ? 'Đang xuất bản...' : 'Xuất bản ngay cho học sinh'}</span>
          </button>
        </div>
      )}

      {/* Active Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Action-Needed Reminder Strip (Only shown when pending approvals, expiring soon, or expired accounts exist) */}
          {(studentStats.pending > 0 ||
            studentStats.expiringSoon > 0 ||
            studentStats.expired > 0) && (
            <div className="rounded-2xl bg-amber-50/80 border border-amber-200 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {studentStats.pending > 0 ? (
                  <Clock className="w-5 h-5 text-amber-700 shrink-0" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />
                )}
                <div className="text-sm font-semibold text-slate-800 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  {studentStats.pending > 0 && (
                    <span>
                      Có <strong className="text-amber-950 tabular-nums">{studentStats.pending}</strong> học
                      sinh đang chờ duyệt
                    </span>
                  )}
                  {studentStats.expiringSoon > 0 && (
                    <span>
                      {studentStats.pending > 0 && <span className="mr-2 text-slate-400">·</span>}
                      <strong className="text-amber-900 tabular-nums">
                        {studentStats.expiringSoon}
                      </strong>{' '}
                      tài khoản sắp hết hạn (≤30 ngày)
                    </span>
                  )}
                  {studentStats.expired > 0 && (
                    <span>
                      {(studentStats.pending > 0 || studentStats.expiringSoon > 0) && (
                        <span className="mr-2 text-slate-400">·</span>
                      )}
                      <strong className="text-rose-800 tabular-nums">{studentStats.expired}</strong> tài
                      khoản đã hết hạn 1 năm
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {studentStats.pending > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenStudentsWithFilter('PENDING')}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Duyệt học sinh ngay</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
                {studentStats.expiringSoon > 0 && (
                  <button
                    type="button"
                    onClick={() => handleOpenStudentsWithFilter('EXPIRING_SOON')}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <span>Xem sắp hết hạn</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                )}
                {studentStats.pending === 0 &&
                  studentStats.expiringSoon === 0 &&
                  studentStats.expired > 0 && (
                    <button
                      type="button"
                      onClick={() => handleOpenStudentsWithFilter('EXPIRED')}
                      className="min-h-[38px] px-4 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Xem danh sách hết hạn</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                  )}
              </div>
            </div>
          )}

          {/* Unified 4 Interactive KPI + Navigation Cards (No duplicate rows) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-xs font-bold">Ngân hàng câu hỏi</span>
                  <BookOpenCheck className="w-4 h-4 text-[#0284C7]" />
                </div>
                <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                  {questionStats.visible}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold tabular-nums">
                  <span className="px-2 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-[#0369A1]">
                    Lớp 4: {questionStats.g4Visible}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EBF4EE] border border-[#B8D8C6] text-[#164A2E]">
                    Lớp 5: {questionStats.g5Visible}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                  {questionStats.custom} tự thêm · {questionStats.hidden} ẩn ·{' '}
                  {questionStats.deleted} thùng rác
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                <span>Quản lý Lớp 4 &amp; 5 · Word/PDF</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('games-boss')}
              className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-xs font-bold">Game &amp; Đấu Boss</span>
                  <Gamepad2 className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                  {openGamesCount}/8{' '}
                  <span className="text-lg font-bold text-slate-400">·</span> {openBossesCount}/6
                </div>
                <p className="text-xs font-medium text-slate-500 leading-relaxed">
                  {hiddenGamesBossCount > 0
                    ? `Đang ẩn ${hiddenGamesBossCount} trò chơi / Boss với học sinh`
                    : 'Tất cả 8 Trò chơi & 6 Boss đang mở'}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                <span>Bật / tắt Game &amp; Boss</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('features')}
              className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-xs font-bold">Phân quyền &amp; Hiển thị</span>
                  <Sliders className="w-4 h-4 text-indigo-600" />
                </div>
                <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                  {openFeaturesCount}/{SITE_FEATURE_CATALOG.length}
                </div>
                <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                  Khách:{' '}
                  {siteConfig.guestAccessEnabled
                    ? `${siteConfig.guestAllowedFeatures.length} mục · ${siteConfig.guestAllowedUnitIds.length} Unit`
                    : 'Đang tắt'}{' '}
                  · TV ẩn {siteConfig.hiddenUnitIds.length} Unit
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                <span>Phân quyền Khách, TV &amp; lời nhắn</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleOpenStudentsWithFilter('ALL')}
              className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors shadow-xs"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="text-xs font-bold">Học sinh &amp; Bảo mật</span>
                  <Users className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                  {studentStats.active}
                </div>
                <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                  {studentStats.pending} chờ duyệt · {studentStats.expiringSoon} sắp hết hạn · Tối
                  đa {siteConfig.defaultMaxDevices} máy
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                <span>Duyệt lớp, Gmail &amp; Thiết bị</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          </div>

          {/* Daily Firestore Free-Tier Quota Monitor & Cache Utility */}
          <AdminQuotaMonitorCard
            contentVersion={siteConfig.contentVersion}
            bundleChunkCount={siteConfig.bundleChunkCount}
            activeStudentCount={studentStats.active}
            publishingCache={publishingCache}
            cacheMessage={cacheMessage}
            onPublishCache={async () => {
              setPublishingCache(true);
              setCacheMessage(null);
              try {
                const res = await publishQuestionCacheNow();
                if (res.writtenChunks === 0 && res.deletedChunks === 0) {
                  setCacheMessage(
                    `Gói dữ liệu (${res.totalVisible} câu) đã ở bản nén tối ưu mới nhất — 0 lượt ghi Cloud (tiết kiệm 100%).`
                  );
                } else if (res.compactedFromLegacy) {
                  setCacheMessage(
                    `Đã nén tối ưu ${res.totalVisible} câu sang ${res.chunkCount} gói phân vùng theo Khối/Unit (${res.writeUnits.toLocaleString('vi-VN')} Write Units). Từ giờ chỉ ghi phần thay đổi!`
                  );
                } else {
                  setCacheMessage(
                    `Đã đồng bộ ${res.totalVisible} câu: chỉ ghi ${res.writtenChunks}/${res.chunkCount} gói thay đổi, giữ nguyên ${res.skippedChunks} gói (${res.writeUnits.toLocaleString('vi-VN')} Write Units).`
                  );
                }
              } catch (err) {
                setCacheMessage(
                  err instanceof Error ? err.message : 'Không thể đồng bộ gói dữ liệu lúc này.'
                );
              } finally {
                setPublishingCache(false);
              }
            }}
          />

          {/* Per-Student Session Read/Write Statistics Table (bounded 1-shot query, 3-min cache) */}
          <AdminStudentSessionQuotaTable />

          {/* Live Browser Firestore Read/Write Profiler & Early Anomaly Detector (0 Cloud cost) */}
          <BrowserFirestoreProfilerPanel />
        </div>
      )}

      {activeTab === 'questions' && (
        <AdminQuestionBankTab initialUnitFilter={questionJumpUnit} />
      )}
      {activeTab === 'games-boss' && (
        <AdminGamesBossTab onOpenUnitQuestions={handleOpenUnitQuestions} />
      )}
      {activeTab === 'features' && <AdminFeaturesTab />}
      {activeTab === 'students' && <AdminStudentsTab initialStatusFilter={studentJumpFilter} />}
    </div>
  );
};
