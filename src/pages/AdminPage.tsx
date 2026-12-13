import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Database,
  EyeOff,
  Gamepad2,
  LayoutDashboard,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Users,
  Zap,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { SITE_FEATURE_CATALOG } from '../types/admin';
import { BOSSES_CATALOG, MINI_GAMES_CATALOG } from '../games/gamePool';
import { useAdmin } from '../game-engine/AdminContext';
import { getAdminCompleteQuestionCatalog } from '../data/questionLookup';
import { AdminQuestionBankTab } from '../components/admin/AdminQuestionBankTab';
import { AdminGamesBossTab } from '../components/admin/AdminGamesBossTab';
import { AdminFeaturesTab } from '../components/admin/AdminFeaturesTab';
import { AdminStudentsTab } from '../components/admin/AdminStudentsTab';

interface AdminPageProps {
  onNavigate: (route: AppRoute) => void;
}

type AdminTabId = 'overview' | 'questions' | 'games-boss' | 'features' | 'students';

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
    signOutUser,
    publishQuestionCacheNow,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<AdminTabId>('questions');
  const [questionJumpUnit, setQuestionJumpUnit] = useState<string | undefined>(undefined);
  const [publishingCache, setPublishingCache] = useState(false);
  const [cacheMessage, setCacheMessage] = useState<string | null>(null);

  const questionStats = useMemo(() => {
    void overlayVersion;
    const all = getAdminCompleteQuestionCatalog();
    const active = all.filter((q) => !q.isDeleted);
    const visible = active.filter((q) => !q.isHidden).length;
    const hidden = active.filter((q) => q.isHidden).length;
    const deleted = all.filter((q) => q.isDeleted).length;
    const custom = active.filter((q) => q.origin === 'CUSTOM').length;
    const overridden = active.filter((q) => q.origin === 'BUILTIN_OVERRIDE').length;
    return { total: active.length, visible, hidden, deleted, custom, overridden };
  }, [overlayVersion]);

  const studentStats = useMemo(() => {
    return {
      total: students.length,
      active: students.filter((s) => s.status === 'ACTIVE').length,
      pending: students.filter((s) => s.status === 'PENDING').length,
    };
  }, [students]);

  const hiddenGamesBossCount =
    siteConfig.hiddenMiniGameIds.length + siteConfig.hiddenBossIds.length;

  const handleOpenUnitQuestions = (unitId: string) => {
    setQuestionJumpUnit(unitId);
    setActiveTab('questions');
  };

  if (!authReady) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center">
        <div className="quest-card p-8 space-y-2">
          <div className="text-lg font-display font-extrabold text-slate-900">
            Đang kiểm tra phiên đăng nhập Quản trị...
          </div>
          <p className="text-sm font-medium text-slate-600">Vui lòng đợi trong giây lát.</p>
        </div>
      </div>
    );
  }

  // Not signed in -> Google Sign-In card for Admin
  if (!user) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="quest-card p-7 sm:p-9 space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0F1E3F] text-[#FCD34D] flex items-center justify-center mx-auto shadow-md">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-display font-extrabold text-slate-900">
              Khu Vực Quản Trị Hệ Thống
            </h1>
            <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
              Đăng nhập bằng tài khoản Google Quản trị viên để quản lý ngân hàng câu hỏi theo 10
              Unit (nhập Word/PDF, thêm/sửa/ẩn/xóa), quản trị 8 Game &amp; 6 Boss, ẩn hiện chức năng
              và cấp quyền học sinh.
            </p>
          </div>

          {authError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800">
              {authError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                clearAuthError();
                void signInWithGoogle();
              }}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-2xl bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-md"
            >
              <LogIn className="w-5 h-5 text-[#FCD34D]" />
              Đăng nhập Google Quản trị
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'hub' })}
              className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Về Trang chủ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not an Admin
  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="quest-card p-7 sm:p-9 space-y-5 text-center border-2 border-amber-200">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-display font-extrabold text-slate-900">
              Tài khoản chưa có quyền Quản trị
            </h1>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              Bạn đang đăng nhập bằng{' '}
              <span className="font-extrabold text-slate-900">{user.email}</span>. Chỉ tài khoản
              Giáo viên / Quản trị viên được cấp quyền mới có thể mở trang Quản trị hệ thống.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đổi tài khoản Google khác
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'hub' })}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại học tập
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      id: 'overview',
      label: 'Tổng quan',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'questions',
      label: 'Câu hỏi (10 Unit) & Word/PDF',
      icon: <Database className="w-4 h-4" />,
      badge: `${questionStats.total}`,
    },
    {
      id: 'games-boss',
      label: '8 Game & 6 Boss',
      icon: <Gamepad2 className="w-4 h-4" />,
      badge: hiddenGamesBossCount > 0 ? `${hiddenGamesBossCount} ẩn` : '14 mở',
    },
    {
      id: 'features',
      label: 'Ẩn / Hiện Khu vực & Unit',
      icon: <Sliders className="w-4 h-4" />,
      badge:
        siteConfig.hiddenFeatures.length + siteConfig.hiddenUnitIds.length > 0
          ? `${siteConfig.hiddenFeatures.length + siteConfig.hiddenUnitIds.length} ẩn`
          : undefined,
    },
    {
      id: 'students',
      label: 'Quản lý Học sinh',
      icon: <Users className="w-4 h-4" />,
      badge:
        studentStats.pending > 0
          ? `${studentStats.pending} chờ duyệt`
          : `${studentStats.total}`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Admin Top Header */}
      <div className="rounded-3xl bg-[#0F1E3F] text-white p-5 sm:p-6 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-extrabold text-[#FCD34D] uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4" />
            Trung tâm Quản trị Giáo viên · Đồng bộ trực tiếp Cloud
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
            Quản Trị Hệ Thống Tiếng Anh Lớp 4
          </h1>
          <p className="text-sm text-slate-200 font-medium">
            Đăng nhập: <span className="font-bold text-white">{user.email}</span> · Mọi thay đổi áp
            dụng tức thời cho toàn bộ học sinh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'hub' })}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Xem trang học sinh
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-300/30 text-rose-100 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Đăng xuất
          </button>
        </div>
      </div>

      {/* Tab Navigation Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 flex flex-wrap gap-2 shadow-xs">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0F1E3F] text-[#FCD34D] shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.badge && (
                <span
                  className={`px-2 py-0.5 rounded-lg text-xs font-extrabold tabular-nums ${
                    active ? 'bg-white/15 text-white' : 'bg-slate-200 text-slate-800'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between text-sky-700">
                <span className="text-xs font-extrabold uppercase">Ngân hàng câu hỏi</span>
                <BookOpenCheck className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                {questionStats.visible}
              </div>
              <div className="text-xs font-semibold text-slate-600">
                Đang hiển thị / {questionStats.total} hoạt động ({questionStats.custom} thêm mới ·{' '}
                {questionStats.hidden} ẩn · {questionStats.deleted} thùng rác)
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between text-purple-700">
                <span className="text-xs font-extrabold uppercase">8 Game &amp; 6 Boss</span>
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                {MINI_GAMES_CATALOG.length - siteConfig.hiddenMiniGameIds.length}/8 ·{' '}
                {BOSSES_CATALOG.length - siteConfig.hiddenBossIds.length}/6
              </div>
              <div className="text-xs font-semibold text-slate-600">
                Trò chơi &amp; Đấu trường Boss đang mở cho học sinh
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between text-indigo-700">
                <span className="text-xs font-extrabold uppercase">Khu vực Website</span>
                <EyeOff className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                {SITE_FEATURE_CATALOG.length - siteConfig.hiddenFeatures.length}/
                {SITE_FEATURE_CATALOG.length}
              </div>
              <div className="text-xs font-semibold text-slate-600">
                Khu vực đang mở · {siteConfig.hiddenUnitIds.length} Unit đang ẩn với học sinh
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-extrabold uppercase">Học sinh &amp; Bảo mật</span>
                <Users className="w-5 h-5" />
              </div>
              <div className="text-3xl font-display font-extrabold text-slate-900 tabular-nums">
                {studentStats.active}
              </div>
              <div className="text-xs font-semibold text-slate-600">
                Đang học · {studentStats.pending} chờ duyệt ·{' '}
                {siteConfig.requireStudentLogin ? 'Khóa cổng A1' : 'Mở tự do'} · Tối đa{' '}
                {siteConfig.defaultMaxDevices} máy
              </div>
            </div>
          </div>

          {/* Free-Tier Cache & Security Status Banner */}
          <div className="rounded-2xl bg-emerald-50/80 border-2 border-emerald-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Chế độ Tiết kiệm Hạn mức Gói Free Firebase đang hoạt động
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-200 text-emerald-950 text-xs font-extrabold tabular-nums">
                    Cache v{siteConfig.contentVersion} · {siteConfig.bundleChunkCount} gói nén
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-700 leading-relaxed">
                  Học sinh không mở kết nối realtime liên tục, đọc câu hỏi từ bộ nhớ đệm trên máy (0
                  lượt đọc khi không có sửa mới) và chỉ ghi nhật ký thiết bị tối đa 1 lần/12 giờ.
                </p>
                {cacheMessage && (
                  <p className="text-xs font-extrabold text-emerald-800">{cacheMessage}</p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={publishingCache}
              onClick={async () => {
                setPublishingCache(true);
                setCacheMessage(null);
                try {
                  const count = await publishQuestionCacheNow();
                  setCacheMessage(`Đã nén và đồng bộ ${count} câu hỏi tùy chỉnh vào gói Cache mới.`);
                } catch (err) {
                  setCacheMessage(
                    err instanceof Error ? err.message : 'Không thể đồng bộ gói Cache lúc này.'
                  );
                } finally {
                  setPublishingCache(false);
                }
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-emerald-100 border-2 border-emerald-500 text-emerald-950 text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${publishingCache ? 'animate-spin' : ''}`} />
              {publishingCache ? 'Đang nén gói...' : 'Đồng bộ gói Cache ngay'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className="rounded-2xl bg-white border-2 border-slate-200 hover:border-sky-400 p-5 text-left space-y-2 cursor-pointer transition-colors"
            >
              <div className="text-base font-display font-extrabold text-slate-900">
                1. Câu hỏi theo 10 Unit &amp; Nhập Word/PDF
              </div>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                Chọn trực tiếp Tab Unit 1–10 / Review, nhập file Word/PDF, thêm, sửa, ẩn hoặc xóa
                từng câu &amp; xóa hàng loạt.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('games-boss')}
              className="rounded-2xl bg-white border-2 border-slate-200 hover:border-purple-400 p-5 text-left space-y-2 cursor-pointer transition-colors"
            >
              <div className="text-base font-display font-extrabold text-slate-900">
                2. Quản trị 8 Trò Chơi &amp; 6 Đấu Trường Boss
              </div>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                Bật/tắt riêng từng game, từng Boss theo tiến độ lớp và xem số câu hỏi đồng bộ thực tế
                trong từng trò chơi.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('features')}
              className="rounded-2xl bg-white border-2 border-slate-200 hover:border-indigo-400 p-5 text-left space-y-2 cursor-pointer transition-colors"
            >
              <div className="text-base font-display font-extrabold text-slate-900">
                3. Ẩn / Hiện khu vực &amp; Unit theo lộ trình
              </div>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                Tắt tạm từng chuyên mục trong tuần thi, ẩn các Unit chưa học hoặc hiển thị bảng dặn
                dò của giáo viên.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className="rounded-2xl bg-white border-2 border-slate-200 hover:border-emerald-400 p-5 text-left space-y-2 cursor-pointer transition-colors"
            >
              <div className="text-base font-display font-extrabold text-slate-900">
                4. Quản lý &amp; Cấp quyền từng học sinh
              </div>
              <p className="text-sm font-medium text-slate-600 leading-relaxed">
                Bật cổng đăng nhập học sinh, duyệt yêu cầu vào lớp và tùy chọn riêng khu vực hoặc
                Unit cho từng em.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'questions' && (
        <AdminQuestionBankTab initialUnitFilter={questionJumpUnit} />
      )}
      {activeTab === 'games-boss' && (
        <AdminGamesBossTab onOpenUnitQuestions={handleOpenUnitQuestions} />
      )}
      {activeTab === 'features' && <AdminFeaturesTab />}
      {activeTab === 'students' && <AdminStudentsTab />}
    </div>
  );
};
