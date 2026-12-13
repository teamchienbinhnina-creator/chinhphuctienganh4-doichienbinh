import React, { useState } from 'react';
import {
  Clock,
  Laptop,
  Lock,
  LogIn,
  LogOut,
  RefreshCw,
  Send,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { useAdmin } from '../game-engine/AdminContext';

function formatShortDate(ms?: number): string {
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

export const StudentAccessGate: React.FC = () => {
  const {
    user,
    accessGateState,
    currentStudent,
    currentDeviceLabel,
    siteConfig,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    recheckStudentAccess,
    requestAccess,
  } = useAdmin();

  const [fullName, setFullName] = useState(user?.displayName ?? '');
  const [className, setClassName] = useState('4A1');
  const [submitting, setSubmitting] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!fullName.trim()) {
      setSubmitError('Vui lòng nhập họ và tên của em.');
      return;
    }
    setSubmitting(true);
    try {
      await requestAccess(fullName.trim(), className.trim() || 'Lớp 4');
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Không thể gửi yêu cầu lúc này. Em vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecheck = async () => {
    setRechecking(true);
    try {
      await recheckStudentAccess();
    } finally {
      setRechecking(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 px-2">
      <div className="quest-card p-7 sm:p-9 space-y-6 text-center border-2 border-sky-200">
        {accessGateState === 'LOGIN_REQUIRED' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-[#0F1E3F] text-[#FCD34D] flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                Đăng nhập Lớp Học Tiếng Anh 4
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                Website được bảo mật dành riêng cho học sinh trong lớp. Em hãy đăng nhập bằng tài
                khoản Google đã đăng ký với thầy/cô để bắt đầu học nhé.
              </p>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm font-bold text-sky-900">
                <Smartphone className="w-4 h-4 text-sky-700 shrink-0" />
                <span>
                  Mỗi tài khoản học sinh được bảo vệ và đăng nhập tối đa{' '}
                  {siteConfig.defaultMaxDevices} thiết bị
                </span>
              </div>
            </div>
            {authError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-800">
                {authError}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                clearAuthError();
                void signInWithGoogle();
              }}
              className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-2xl bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-md transition-colors"
            >
              <LogIn className="w-5 h-5 text-[#FCD34D]" />
              Đăng nhập bằng Google
            </button>
          </>
        )}

        {accessGateState === 'NOT_ENROLLED' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center mx-auto">
              <Send className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-extrabold text-slate-900">
                Đăng Ký Vào Lớp Học
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                Tài khoản <span className="font-extrabold text-slate-900">{user?.email}</span> chưa
                có trong danh sách lớp. Em hãy điền họ tên và lớp bên dưới để thầy/cô duyệt nhanh
                nhé.
              </p>
            </div>

            <form onSubmit={(e) => void handleRequestSubmit(e)} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-extrabold text-slate-800 mb-1">
                  Họ và tên học sinh *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  className="w-full min-h-[46px] px-4 rounded-xl border-2 border-slate-200 text-base font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-sm font-extrabold text-slate-800 mb-1">
                  Lớp học *
                </label>
                <input
                  type="text"
                  required
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="VD: 4A1"
                  className="w-full min-h-[46px] px-4 rounded-xl border-2 border-slate-200 text-base font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
                />
              </div>

              {submitError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-bold text-rose-800">
                  {submitError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu cho Giáo viên'}
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Đổi tài khoản
                </button>
              </div>
            </form>
          </>
        )}

        {accessGateState === 'PENDING_APPROVAL' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-extrabold text-slate-900">
                Đã Gửi Yêu Cầu — Đang Chờ Giáo Viên Duyệt
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                Chào <span className="font-extrabold">{currentStudent?.fullName || user?.email}</span>{' '}
                (Lớp {currentStudent?.className || '4'})! Yêu cầu vào học của em đã được gửi tới
                thầy/cô. Sau khi thầy/cô bấm duyệt, em hãy bấm nút bên dưới để vào học ngay.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                disabled={rechecking}
                onClick={() => void handleRecheck()}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${rechecking ? 'animate-spin' : ''}`} />
                {rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại trạng thái'}
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Đăng xuất
              </button>
            </div>
          </>
        )}

        {accessGateState === 'DEVICE_LIMIT_EXCEEDED' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto">
              <Laptop className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-extrabold text-slate-900">
                Tài Khoản Đã Đạt Giới Hạn Thiết Bị
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                Tài khoản <span className="font-extrabold text-slate-900">{user?.email}</span> chỉ
                được phép học trên tối đa{' '}
                <span className="font-extrabold text-amber-900">
                  {currentStudent?.maxDevices ?? 2} thiết bị
                </span>{' '}
                và hiện đã gắn đủ máy bên dưới.
              </p>
            </div>

            {currentStudent && currentStudent.devices.length > 0 && (
              <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-4 text-left space-y-2.5">
                <div className="text-xs font-extrabold uppercase text-slate-600">
                  Các thiết bị đã đăng ký ({currentStudent.devices.length}/{currentStudent.maxDevices})
                </div>
                {currentStudent.devices.map((dev, idx) => (
                  <div
                    key={dev.deviceId}
                    className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-lg bg-sky-100 text-sky-800 font-extrabold text-xs flex items-center justify-center shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-slate-900 truncate">
                          {dev.label}
                        </div>
                        <div className="text-xs font-medium text-slate-500">
                          Dùng gần nhất: {formatShortDate(dev.lastSeenAtMs)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="text-xs font-semibold text-amber-900 pt-1">
                  Thiết bị hiện tại chưa được cấp phép: <span className="font-extrabold">{currentDeviceLabel}</span>
                </div>
              </div>
            )}

            <p className="text-sm font-semibold text-slate-600 leading-relaxed">
              Em hãy quay lại học trên thiết bị đã đăng ký, hoặc nhắn thầy/cô bấm{' '}
              <span className="font-extrabold text-slate-900">&quot;Gỡ thiết bị cũ&quot;</span> nếu em vừa đổi máy mới.
            </p>

            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                disabled={rechecking}
                onClick={() => void handleRecheck()}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${rechecking ? 'animate-spin' : ''}`} />
                {rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại sau khi giáo viên gỡ máy'}
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Đổi tài khoản
              </button>
            </div>
          </>
        )}

        {accessGateState === 'SUSPENDED' && (
          <>
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-extrabold text-slate-900">
                Tài Khoản Đang Tạm Khóa Quyền Truy Cập
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-700 leading-relaxed">
                Tài khoản <span className="font-extrabold">{user?.email}</span> hiện đang bị tạm
                khóa quyền truy cập bởi Giáo viên. Vui lòng liên hệ thầy/cô để mở lại nhé.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất / Đổi tài khoản
            </button>
          </>
        )}
      </div>
    </div>
  );
};
