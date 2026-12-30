import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  CloudUpload,
  ExternalLink,
  FileUp,
  Gauge,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  Megaphone,
  MessageSquareWarning,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import {
  SITE_FEATURE_CATALOG,
  type QuestionReportRecord,
  type QuestionReportStatus,
  type StudentStatus,
} from '../types/admin';
import { BOSSES_CATALOG, MINI_GAMES_CATALOG } from '../games/gamePool';
import { useAdmin } from '../game-engine/AdminContext';
import { getAdminCompleteQuestionCatalog } from '../data/questionLookup';
import {
  deleteQuestionReport,
  fetchQuestionReports,
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
  updateQuestionReportStatus,
} from '../services/adminFirestoreService';
import {
  FIRESTORE_FREE_TIER_LIMITS,
  getLocalPendingQuotaDelta,
  getNextQuotaResetInfo,
} from '../services/quotaTrackerService';
import { readCachedQuotaHistory } from '../services/studentCacheService';
import { AdminQuestionBankTab } from '../components/admin/AdminQuestionBankTab';
import { AdminQuestionReportsTab } from '../components/admin/AdminQuestionReportsTab';
import { AdminFeaturesTab, type AccessSubTabId } from '../components/admin/AdminFeaturesTab';
import { AdminStudentsTab, type StudentsSubTabId } from '../components/admin/AdminStudentsTab';
import { AdminSlidesPanel } from '../components/admin/AdminSlidesPanel';
import { AdminAnnouncementsPanel } from '../components/admin/AdminAnnouncementsPanel';
import { AdminSystemCloudPanel } from '../components/admin/AdminSystemCloudPanel';
import loginHeroArt from '../assets/images/hero_floating_islands_1796705507633.jpg';

interface AdminPageProps {
  onNavigate: (route: AppRoute) => void;
}

type AdminSectionId =
  | 'overview'
  | 'students'
  | 'materials'
  | 'access'
  | 'announcements'
  | 'system';
type MaterialsSubTabId = 'questions' | 'slides' | 'reports';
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

  const [activeSection, setActiveSection] = useState<AdminSectionId>('overview');
  const [materialsSubTab, setMaterialsSubTab] = useState<MaterialsSubTabId>('questions');
  const [accessSubTab, setAccessSubTab] = useState<AccessSubTabId>('general');
  const [studentsSubTab, setStudentsSubTab] = useState<StudentsSubTabId>('list');
  const [questionJumpUnit, setQuestionJumpUnit] = useState<string | undefined>(undefined);
  const [questionJumpSearch, setQuestionJumpSearch] = useState<string | undefined>(undefined);
  const [openImportSignal, setOpenImportSignal] = useState(0);
  const [studentJumpFilter, setStudentJumpFilter] = useState<StudentFilterPreset | undefined>(
    undefined
  );
  const [questionReports, setQuestionReports] = useState<QuestionReportRecord[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [publishingCache, setPublishingCache] = useState(false);
  const [refreshingCloud, setRefreshingCloud] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const loadQuestionReports = async () => {
    setReportsLoading(true);
    try {
      const list = await fetchQuestionReports();
      setQuestionReports(list);
    } catch {
      // keep existing list if offline or temporarily unavailable
    } finally {
      setReportsLoading(false);
    }
  };

  // Lazy-load full adminQuestions (24h IndexedDB cache), student roster, & questionReports ONLY when Admin opens /admin
  useEffect(() => {
    if (authReady && isAdmin) {
      void ensureAdminQuestionsLoaded();
      void ensureStudentsLoaded();
      void loadQuestionReports();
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

  // Zero-Cloud-read daily quota traffic-light snapshot for Overview card
  const cloudHealth = useMemo(() => {
    const resetInfo = getNextQuotaResetInfo();
    const cachedHistory = readCachedQuotaHistory() || [];
    const localPending = getLocalPendingQuotaDelta();
    const todayRow = cachedHistory.find((r) => r.dateKey === resetInfo.pacificDateKey);
    const sameDayPending = localPending.dateKey === resetInfo.pacificDateKey ? localPending : null;
    const readUnits = (todayRow?.readUnits ?? 0) + (sameDayPending?.readUnits ?? 0);
    const writeUnits = (todayRow?.writeUnits ?? 0) + (sameDayPending?.writeUnits ?? 0);
    const readPct = Math.min(100, (readUnits / FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay) * 100);
    const writePct = Math.min(100, (writeUnits / FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay) * 100);
    const maxPct = Math.max(readPct, writePct);
    const tone =
      maxPct >= 85
        ? { label: 'Sắp chạm trần', textClass: 'text-rose-700', dotLabel: 'Đỏ' }
        : maxPct >= 65
        ? { label: 'Cần chú ý', textClass: 'text-amber-700', dotLabel: 'Vàng' }
        : { label: 'An toàn', textClass: 'text-emerald-700', dotLabel: 'Xanh' };
    return { maxPct, tone, resetTimeLabel: resetInfo.resetTimeVietnamLabel };
  }, [cacheMessage, publishingCache, refreshingCloud]);

  const openGamesCount = MINI_GAMES_CATALOG.length - siteConfig.hiddenMiniGameIds.length;
  const openBossesCount = BOSSES_CATALOG.length - siteConfig.hiddenBossIds.length;
  const openFeaturesCount = SITE_FEATURE_CATALOG.length - siteConfig.hiddenFeatures.length;
  const slidesCount = Object.keys(siteConfig.unitHeyzineLinks || {}).length;
  const openReportsCount = useMemo(
    () => questionReports.filter((r) => r.status === 'OPEN').length,
    [questionReports]
  );

  const handleOpenUnitQuestions = (unitId: string) => {
    setQuestionJumpSearch(undefined);
    setQuestionJumpUnit(unitId);
    setMaterialsSubTab('questions');
    setActiveSection('materials');
  };

  const handleJumpToReportedQuestion = (questionId: string) => {
    setQuestionJumpUnit(undefined);
    setQuestionJumpSearch(questionId);
    setMaterialsSubTab('questions');
    setActiveSection('materials');
  };

  const handleUpdateReportStatus = async (
    reportId: string,
    status: QuestionReportStatus,
    resolutionNote = ''
  ) => {
    await updateQuestionReportStatus(reportId, status, resolutionNote);
    setQuestionReports((prev) =>
      prev.map((r) =>
        r.reportId === reportId
          ? { ...r, status, resolutionNote, updatedAtMs: Date.now() }
          : r
      )
    );
  };

  const handleDeleteReport = async (reportId: string) => {
    await deleteQuestionReport(reportId);
    setQuestionReports((prev) => prev.filter((r) => r.reportId !== reportId));
  };

  const handleOpenStudentsWithFilter = (filter: StudentFilterPreset) => {
    setStudentJumpFilter(filter);
    setStudentsSubTab('list');
    setActiveSection('students');
  };

  const handlePublishCache = async () => {
    setPublishingCache(true);
    setCacheMessage(null);
    try {
      const res = await publishQuestionCacheNow();
      if (res.writtenChunks === 0 && res.deletedChunks === 0) {
        setCacheMessage(
          `Học liệu (${res.totalVisible} câu) đã là bản mới nhất — 0 lượt ghi Cloud.`
        );
      } else if (res.compactedFromLegacy) {
        setCacheMessage(
          `Đã tối ưu và xuất bản ${res.totalVisible} câu hỏi sang ${res.chunkCount} gói phân vùng theo Khối/Unit.`
        );
      } else {
        setCacheMessage(
          `Đã xuất bản ${res.totalVisible} câu hỏi (chỉ cập nhật ${res.writtenChunks}/${res.chunkCount} gói có thay đổi).`
        );
      }
    } catch (err) {
      setCacheMessage(
        err instanceof Error ? err.message : 'Không thể xuất bản câu hỏi lúc này.'
      );
    } finally {
      setPublishingCache(false);
    }
  };

  const handleRefreshCloud = async () => {
    setRefreshingCloud(true);
    try {
      await refreshAdminDataFromCloud();
    } finally {
      setRefreshingCloud(false);
    }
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

  interface NavItem {
    id: AdminSectionId;
    group: 'teaching' | 'settings';
    label: string;
    helper: string;
    counter?: string;
    highlightCounter?: boolean;
    icon: React.ReactNode;
  }

  const navItems: NavItem[] = [
    {
      id: 'overview',
      group: 'teaching',
      label: 'Bảng điều khiển',
      helper: 'Tổng hợp việc cần làm hôm nay và lối tắt nhanh vào các khu vực dạy học.',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'students',
      group: 'teaching',
      label: 'Học sinh & Lớp học',
      helper: 'Duyệt tài khoản mới, xem bảng điểm lớp, nhập danh sách từ Sheets và cài đặt thiết bị.',
      counter: studentStats.pending > 0 ? `${studentStats.pending} chờ` : `${studentStats.active}`,
      highlightCounter: studentStats.pending > 0,
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'materials',
      group: 'teaching',
      label: 'Học liệu & Câu hỏi',
      helper: 'Quản lý ngân hàng câu hỏi Lớp 4 & 5, xử lý câu báo lỗi, nhập đề Word/PDF/Ảnh và gắn link Slide bài giảng.',
      counter: openReportsCount > 0 ? `${openReportsCount} báo lỗi` : `${questionStats.visible}`,
      highlightCounter: openReportsCount > 0,
      icon: <BookOpenCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'access',
      group: 'teaching',
      label: 'Mở / Khóa Nội dung',
      helper: 'Bật tắt Khối lớp, chế độ Khách học thử, 12 chức năng, 20 Unit, Sổ tay từ vựng, 8 Trò chơi & 6 Boss.',
      counter: `${openFeaturesCount}/${SITE_FEATURE_CATALOG.length}`,
      icon: <Sliders className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'announcements',
      group: 'settings',
      label: 'Thông báo & Hỗ trợ',
      helper: 'Sửa thông báo nổi đầu trang học sinh và nút liên hệ Zalo / Facebook / SĐT của giáo viên.',
      counter: siteConfig.announcementEnabled ? 'Đang bật' : undefined,
      icon: <Megaphone className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'system',
      group: 'settings',
      label: 'Hệ thống & Hạn mức',
      helper: 'Theo dõi sức khỏe máy chủ miễn phí và xuất bản câu hỏi mới lên web học sinh.',
      counter: cloudHealth.tone.label,
      highlightCounter: cloudHealth.maxPct >= 65,
      icon: <Gauge className="w-4 h-4 shrink-0" />,
    },
  ];

  const teachingNavItems = navItems.filter((i) => i.group === 'teaching');
  const settingsNavItems = navItems.filter((i) => i.group === 'settings');
  const currentSectionMeta = navItems.find((i) => i.id === activeSection) || navItems[0];

  const handleSelectSection = (id: AdminSectionId) => {
    if (id !== 'students') setStudentJumpFilter(undefined);
    setActiveSection(id);
  };

  const hasUrgentTasks =
    studentStats.pending > 0 ||
    openReportsCount > 0 ||
    studentStats.expiringSoon > 0 ||
    studentStats.expired > 0 ||
    pendingBundleCount > 0;

  return (
    <div className="max-w-[1380px] mx-auto space-y-4">
      {/* Clean Contextual Top Bar (No dangerous Cloud Reload button) */}
      <header className="rounded-2xl bg-[#0F1E3F] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <div className="inline-flex items-center gap-2 font-display font-extrabold text-base sm:text-lg tracking-tight text-white whitespace-nowrap shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#FCD34D] shrink-0" />
            <span>Quản Trị Tiếng Anh 4 &amp; 5</span>
          </div>
          <span aria-hidden="true" className="text-white/30 hidden sm:inline">
            /
          </span>
          <span className="text-xs sm:text-sm font-semibold text-sky-200 truncate">
            {currentSectionMeta.label}
          </span>
          <span aria-hidden="true" className="text-white/25 hidden md:inline">
            ·
          </span>
          <span className="text-xs font-medium text-slate-300 truncate hidden md:inline">
            {user.email}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'hub' })}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Xem trang học sinh</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/25 border border-white/15 text-slate-200 hover:text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Horizontal Section Switcher (< lg) */}
      <nav
        aria-label="Danh mục quản trị di động"
        className="lg:hidden rounded-2xl bg-white border border-slate-200/90 p-2 overflow-x-auto"
      >
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F1E3F] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.counter && (
                  <span
                    className={`text-[11px] font-extrabold tabular-nums ${
                      active
                        ? item.highlightCounter
                          ? 'text-[#FCD34D]'
                          : 'text-slate-300'
                        : item.highlightCounter
                        ? 'text-amber-700'
                        : 'text-slate-400'
                    }`}
                  >
                    ({item.counter})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop 2-Column Workspace: 256px Left Sidebar + Main Content Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-[256px_minmax(0,1fr)] gap-5 items-start">
        {/* Left Navigation Sidebar (Desktop) */}
        <aside
          aria-label="Thanh điều hướng quản trị"
          className="hidden lg:block sticky top-4 rounded-2xl bg-white border border-slate-200/90 p-3 space-y-5"
        >
          {/* Group 1: Daily Teaching Operations */}
          <div className="space-y-1">
            <div className="px-3 pt-1 pb-1.5 text-xs font-bold text-slate-400">
              Vận hành dạy học
            </div>
            {teachingNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F1E3F] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-[#FCD34D]' : 'text-slate-500'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.counter && (
                    <span
                      className={`text-xs font-extrabold tabular-nums shrink-0 ${
                        active
                          ? item.highlightCounter
                            ? 'text-[#FCD34D]'
                            : 'text-slate-300'
                          : item.highlightCounter
                          ? 'text-amber-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.counter}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <hr className="border-slate-200/80" />

          {/* Group 2: Settings & Cloud Health */}
          <div className="space-y-1">
            <div className="px-3 pt-0.5 pb-1.5 text-xs font-bold text-slate-400">
              Cài đặt &amp; Hệ thống
            </div>
            {settingsNavItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id)}
                  className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-left text-sm font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F1E3F] text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <span className={active ? 'text-[#FCD34D]' : 'text-slate-500'}>
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.counter && (
                    <span
                      className={`text-xs font-extrabold tabular-nums shrink-0 ${
                        active
                          ? item.highlightCounter
                            ? 'text-[#FCD34D]'
                            : 'text-slate-300'
                          : item.highlightCounter
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {item.counter}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Main Content Viewport */}
        <main className="min-w-0 space-y-5">
          {/* 1-Line Contextual Section Guide (Beginner-Friendly) */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-1">
            <div>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-tight">
                {currentSectionMeta.label}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                {currentSectionMeta.helper}
              </p>
            </div>
          </div>

          {/* Global Pending Question Bundle Notification (when edits are waiting to publish) */}
          {pendingBundleCount > 0 && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-sky-950">
                <CloudUpload className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span>
                  Có <strong className="tabular-nums">{pendingBundleCount}</strong> thay đổi câu hỏi
                  chưa xuất bản (hệ thống tự cập nhật cho học sinh sau 20 giây ngừng sửa).
                </span>
              </div>
              <button
                type="button"
                disabled={publishingCache}
                onClick={async () => {
                  setPublishingCache(true);
                  try {
                    const count = await flushPendingBundlePublish();
                    setCacheMessage(`Đã xuất bản ${count} câu hỏi tùy chỉnh lên web học sinh.`);
                  } finally {
                    setPublishingCache(false);
                  }
                }}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <CloudUpload className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {publishingCache ? 'Đang xuất bản...' : 'Xuất bản ngay cho học sinh'}
                </span>
              </button>
            </div>
          )}

          {/* SECTION 1: BẢNG ĐIỀU KHIỂN (CLEAN DAILY OVERVIEW) */}
          {activeSection === 'overview' && (
            <div className="space-y-5">
              {/* Block 1: Việc cần xử lý hôm nay */}
              {hasUrgentTasks ? (
                <div className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  <div className="flex items-start gap-3 min-w-0">
                    {studentStats.pending > 0 ? (
                      <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-sm font-display font-extrabold text-amber-950">
                        Việc cần xử lý hôm nay
                      </div>
                      <div className="text-xs sm:text-sm font-medium text-slate-800 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                        {studentStats.pending > 0 && (
                          <span>
                            <strong>{studentStats.pending}</strong> học sinh đang chờ duyệt
                          </span>
                        )}
                        {openReportsCount > 0 && (
                          <span>
                            {studentStats.pending > 0 && (
                              <span className="mr-2 text-slate-400">·</span>
                            )}
                            <strong className="text-rose-700">{openReportsCount}</strong> câu hỏi báo
                            cần kiểm tra
                          </span>
                        )}
                        {studentStats.expiringSoon > 0 && (
                          <span>
                            {(studentStats.pending > 0 || openReportsCount > 0) && (
                              <span className="mr-2 text-slate-400">·</span>
                            )}
                            <strong>{studentStats.expiringSoon}</strong> tài khoản sắp hết hạn
                            (≤30 ngày)
                          </span>
                        )}
                        {studentStats.expired > 0 && (
                          <span>
                            {(studentStats.pending > 0 ||
                              openReportsCount > 0 ||
                              studentStats.expiringSoon > 0) && (
                              <span className="mr-2 text-slate-400">·</span>
                            )}
                            <strong className="text-rose-800">{studentStats.expired}</strong> tài
                            khoản đã hết hạn 1 năm
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {openReportsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setMaterialsSubTab('reports');
                          setActiveSection('materials');
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <MessageSquareWarning className="w-4 h-4 shrink-0" />
                        <span>Kiểm tra {openReportsCount} câu báo lỗi</span>
                      </button>
                    )}
                    {studentStats.pending > 0 && (
                      <button
                        type="button"
                        onClick={() => handleOpenStudentsWithFilter('PENDING')}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <span>Duyệt học sinh ngay</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    )}
                    {studentStats.expiringSoon > 0 && (
                      <button
                        type="button"
                        onClick={() => handleOpenStudentsWithFilter('EXPIRING_SOON')}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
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
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <span>Xem danh sách hết hạn</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      )}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/90 px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm font-semibold text-emerald-950">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    Mọi thứ đều ổn định — không có học sinh chờ duyệt hay tài khoản sắp hết hạn hôm
                    nay.
                  </span>
                </div>
              )}

              {/* Block 2: 4 Clean Overview Cards (Zero Technical Clutter, Zero Pill Sandwiches) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {/* Card 1: Students */}
                <button
                  type="button"
                  onClick={() => handleOpenStudentsWithFilter('ALL')}
                  className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-xs font-bold">Học sinh đang học</span>
                      <Users className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                      {studentStats.active}
                    </div>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                      {studentStats.pending} chờ duyệt · {studentStats.expiringSoon} sắp hết hạn ·
                      Tối đa {siteConfig.defaultMaxDevices} máy
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                    <span>Quản lý lớp &amp; bảng điểm</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

                {/* Card 2: Questions & Slides */}
                <button
                  type="button"
                  onClick={() => {
                    setMaterialsSubTab('questions');
                    setActiveSection('materials');
                  }}
                  className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-xs font-bold">Học liệu &amp; Câu hỏi</span>
                      <BookOpenCheck className="w-4 h-4 text-[#0284C7]" />
                    </div>
                    <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                      {questionStats.visible}
                    </div>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                      Lớp 4: {questionStats.g4Visible} · Lớp 5: {questionStats.g5Visible} ·{' '}
                      {slidesCount} link Slide
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                    <span>Soạn câu hỏi &amp; gắn Slide</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

                {/* Card 3: Access & Games/Boss */}
                <button
                  type="button"
                  onClick={() => {
                    setAccessSubTab('general');
                    setActiveSection('access');
                  }}
                  className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-xs font-bold">Nội dung đang mở</span>
                      <Sliders className="w-4 h-4 text-indigo-600" />
                    </div>
                    <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                      {openFeaturesCount}/{SITE_FEATURE_CATALOG.length}
                    </div>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                      {openGamesCount}/8 Game · {openBossesCount}/6 Boss · Khách:{' '}
                      {siteConfig.guestAccessEnabled ? 'Đang mở' : 'Đang tắt'}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                    <span>Mở / Khóa bài &amp; Trò chơi</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>

                {/* Card 4: Simple Cloud Traffic Light (0 Extra Reads) */}
                <button
                  type="button"
                  onClick={() => setActiveSection('system')}
                  className="group rounded-2xl bg-white border border-slate-200/90 hover:border-sky-400 p-5 text-left flex flex-col justify-between gap-4 cursor-pointer transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="text-xs font-bold">Sức khỏe Hệ thống</span>
                      <Gauge className="w-4 h-4 text-slate-500" />
                    </div>
                    <div
                      className={`text-2xl font-display font-extrabold leading-tight ${cloudHealth.tone.textClass}`}
                    >
                      {cloudHealth.tone.label}
                    </div>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed tabular-nums">
                      Hạn mức miễn phí hôm nay:{' '}
                      <strong className="text-slate-700">
                        {cloudHealth.maxPct < 0.1 && cloudHealth.maxPct > 0
                          ? '< 0.1%'
                          : `${cloudHealth.maxPct.toFixed(1)}%`}
                      </strong>{' '}
                      · Đặt lại {cloudHealth.resetTimeLabel}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-[#0369A1]">
                    <span>Xem chi tiết &amp; Xuất bản</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              </div>

              {/* Block 3: 4 One-Click Teacher Shortcuts */}
              <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm sm:text-base font-display font-extrabold text-slate-900">
                    Thao tác nhanh hay dùng
                  </h2>
                  <span className="text-xs font-medium text-slate-500">
                    Chạm 1 lần để đi thẳng tới đúng công việc
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenStudentsWithFilter('PENDING')}
                    className="p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">
                        Duyệt học sinh mới
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5 truncate tabular-nums">
                        {studentStats.pending > 0
                          ? `${studentStats.pending} em đang chờ`
                          : 'Xem danh sách lớp'}
                      </div>
                    </div>
                    <Users className="w-4 h-4 text-[#0284C7] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMaterialsSubTab('questions');
                      setActiveSection('materials');
                      setOpenImportSignal((n) => n + 1);
                    }}
                    className="p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">
                        Nhập đề Word / PDF / Ảnh
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5 truncate">
                        Thêm nhanh câu hỏi Lớp 4 &amp; 5
                      </div>
                    </div>
                    <FileUp className="w-4 h-4 text-[#0284C7] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccessSubTab('features-units');
                      setActiveSection('access');
                    }}
                    className="p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">
                        Mở / Khóa Unit tuần này
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5 truncate">
                        Bật bài mới cho Khách &amp; Thành viên
                      </div>
                    </div>
                    <Sliders className="w-4 h-4 text-indigo-600 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('announcements')}
                    className="p-3.5 rounded-xl bg-slate-50 hover:bg-sky-50/70 border border-slate-200/80 hover:border-sky-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-slate-900 truncate">
                        Sửa Thông báo &amp; Zalo
                      </div>
                      <div className="text-xs font-medium text-slate-500 mt-0.5 truncate">
                        Nhắc lịch thi &amp; kênh hỗ trợ
                      </div>
                    </div>
                    <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: HỌC SINH & LỚP HỌC */}
          {activeSection === 'students' && (
            <AdminStudentsTab
              initialStatusFilter={studentJumpFilter}
              initialSubTab={studentsSubTab}
            />
          )}

          {/* SECTION 3: HỌC LIỆU & CÂU HỎI (3 SUB-TABS: QUESTION BANK + SLIDES + REPORTS) */}
          {activeSection === 'materials' && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-white border border-slate-200/90 p-2">
                <div
                  role="tablist"
                  aria-label="Phân mục Học liệu và Câu hỏi"
                  className="flex flex-wrap items-center gap-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={materialsSubTab === 'questions'}
                    onClick={() => setMaterialsSubTab('questions')}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                      materialsSubTab === 'questions'
                        ? 'bg-[#0F1E3F] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpenCheck className="w-4 h-4 shrink-0" />
                    <span>Ngân hàng câu hỏi (Lớp 4 &amp; 5)</span>
                    <span
                      className={`text-[11px] font-extrabold tabular-nums ${
                        materialsSubTab === 'questions' ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      · {questionStats.visible}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={materialsSubTab === 'reports'}
                    onClick={() => setMaterialsSubTab('reports')}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                      materialsSubTab === 'reports'
                        ? 'bg-[#0F1E3F] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <MessageSquareWarning
                      className={`w-4 h-4 shrink-0 ${
                        materialsSubTab === 'reports'
                          ? 'text-[#FCD34D]'
                          : openReportsCount > 0
                            ? 'text-rose-600'
                            : 'text-slate-500'
                      }`}
                    />
                    <span>Câu báo cần kiểm tra</span>
                    <span
                      className={`text-[11px] font-extrabold tabular-nums ${
                        materialsSubTab === 'reports'
                          ? openReportsCount > 0
                            ? 'text-[#FCD34D]'
                            : 'text-slate-300'
                          : openReportsCount > 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                      }`}
                    >
                      · {openReportsCount > 0 ? `${openReportsCount} chờ` : `${questionReports.length}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={materialsSubTab === 'slides'}
                    onClick={() => setMaterialsSubTab('slides')}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                      materialsSubTab === 'slides'
                        ? 'bg-[#0F1E3F] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Slide &amp; Sách lật bài giảng (Unit 1–20)</span>
                    <span
                      className={`text-[11px] font-extrabold tabular-nums ${
                        materialsSubTab === 'slides' ? 'text-slate-300' : 'text-slate-400'
                      }`}
                    >
                      · {slidesCount} link
                    </span>
                  </button>
                </div>
              </div>

              {materialsSubTab === 'questions' && (
                <AdminQuestionBankTab
                  initialUnitFilter={questionJumpUnit}
                  initialSearchQuery={questionJumpSearch}
                  openImportSignal={openImportSignal}
                />
              )}
              {materialsSubTab === 'reports' && (
                <AdminQuestionReportsTab
                  reports={questionReports}
                  loading={reportsLoading}
                  onRefresh={loadQuestionReports}
                  onJumpToQuestion={handleJumpToReportedQuestion}
                  onUpdateStatus={handleUpdateReportStatus}
                  onDeleteReport={handleDeleteReport}
                />
              )}
              {materialsSubTab === 'slides' && <AdminSlidesPanel />}
            </div>
          )}

          {/* SECTION 4: MỞ / KHÓA NỘI DUNG (UNIFIED ACCESS + GAMES/BOSSES) */}
          {activeSection === 'access' && (
            <AdminFeaturesTab
              initialSubTab={accessSubTab}
              onOpenUnitQuestions={handleOpenUnitQuestions}
            />
          )}

          {/* SECTION 5: THÔNG BÁO & HỖ TRỢ */}
          {activeSection === 'announcements' && <AdminAnnouncementsPanel />}

          {/* SECTION 6: HỆ THỐNG & HẠN MỨC CLOUD (BASIC / ADVANCED MODES) */}
          {activeSection === 'system' && (
            <AdminSystemCloudPanel
              contentVersion={siteConfig.contentVersion}
              bundleChunkCount={siteConfig.bundleChunkCount}
              activeStudentCount={studentStats.active}
              pendingBundleCount={pendingBundleCount}
              publishingCache={publishingCache}
              refreshingCloud={refreshingCloud}
              cacheMessage={cacheMessage}
              onPublishCache={handlePublishCache}
              onRefreshFromCloud={handleRefreshCloud}
            />
          )}
        </main>
      </div>
    </div>
  );
};
