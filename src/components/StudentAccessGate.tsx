import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Laptop,
  LogIn,
  LogOut,
  MessageCircle,
  MonitorSmartphone,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  WifiOff,
} from 'lucide-react';
import { useAdmin } from '../game-engine/AdminContext';
import { sanitizeSupportContactUrl } from '../types/admin';
import { getEffectiveStudentExpiresAtMs } from '../services/adminFirestoreService';
import { formatDateVi } from '../services/gmailApprovalService';
import { detectInAppBrowser } from '../utils/inAppBrowser';
import loginHeroArt from '../assets/images/hero_floating_islands_1796705507633.jpg';

const NEW_STUDENT_REGISTER_FORM_URL = 'https://forms.gle/uVRgbZUb52yniW846';

export type GatePreviewMode =
  | 'LOGIN_REQUIRED'
  | 'DEVICE_LIMIT_EXCEEDED'
  | 'CONCURRENT_SESSION'
  | 'EXPIRED';

interface StudentAccessGateProps {
  onOpenAdmin?: () => void;
  previewState?: GatePreviewMode;
}

interface LeftPanelConfig {
  headline: string;
  description: string;
  ruleIcon: React.ReactNode;
  ruleTitle: string;
  ruleSubtitle: string;
}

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

export const StudentAccessGate: React.FC<StudentAccessGateProps> = ({
  onOpenAdmin,
  previewState,
}) => {
  const {
    user,
    accessGateState,
    studentLoadError,
    currentStudent,
    currentDeviceLabel,
    siteConfig,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithGoogleRedirect,
    signOutUser,
    recheckStudentAccess,
    takeOverStudentSession,
    requestAccess,
    enterGuestMode,
  } = useAdmin();

  const inAppBrowser = useMemo(() => detectInAppBrowser(), []);

  const isPreview = Boolean(previewState);
  const effectiveState = previewState ?? accessGateState;
  const nowMs = Date.now();
  const displayEmail = isPreview ? 'minhan.4a1@gmail.com' : user?.email;
  const displayMaxDevices = isPreview ? 2 : currentStudent?.maxDevices ?? 2;
  const displayDevices = isPreview
    ? [
        {
          deviceId: 'preview_dev_1',
          label: 'Windows · Chrome (Máy tính ở nhà)',
          firstSeenAtMs: nowMs - 14 * 24 * 60 * 60 * 1000,
          lastSeenAtMs: nowMs - 18 * 60 * 1000,
        },
        {
          deviceId: 'preview_dev_2',
          label: 'iPhone · Safari (Điện thoại phụ huynh)',
          firstSeenAtMs: nowMs - 7 * 24 * 60 * 60 * 1000,
          lastSeenAtMs: nowMs - 2 * 60 * 1000,
        },
      ]
    : currentStudent?.devices ?? [];
  const displayCurrentDeviceLabel = isPreview
    ? 'Android · Chrome (Máy thứ 3 chưa đăng ký)'
    : currentDeviceLabel;
  const displayActiveDeviceLabel = isPreview
    ? 'iPhone · Safari (Điện thoại phụ huynh)'
    : currentStudent?.activeDeviceLabel || 'Thiết bị học tập khác';
  const displayActiveSessionAtMs = isPreview
    ? nowMs - 60 * 1000
    : currentStudent?.activeSessionAtMs ?? currentStudent?.lastLoginAtMs;
  const displayExpiresAtMs = isPreview
    ? nowMs - 2 * 24 * 60 * 60 * 1000
    : currentStudent
    ? getEffectiveStudentExpiresAtMs(currentStudent)
    : undefined;
  const formattedExpiresDate = displayExpiresAtMs ? formatDateVi(displayExpiresAtMs) : '—';

  const [fullName, setFullName] = useState(user?.displayName ?? '');
  const [className, setClassName] = useState('4A1');
  const [signingIn, setSigningIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [takingOver, setTakingOver] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const supportContactUrl = useMemo(
    () => sanitizeSupportContactUrl(siteConfig.supportContactUrl),
    [siteConfig.supportContactUrl]
  );
  const supportContactLabel =
    (siteConfig.supportContactLabel || 'Nhắn Admin Đội Chiến binh').trim() ||
    'Nhắn Admin Đội Chiến binh';
  const isExternalHttpSupport = /^https?:\/\//i.test(supportContactUrl);

  const renderSupportContactButton = (extraClass = '') => {
    if (!supportContactUrl) return null;
    return (
      <a
        href={supportContactUrl}
        target={isExternalHttpSupport ? '_blank' : undefined}
        rel={isExternalHttpSupport ? 'noopener noreferrer' : undefined}
        className={`min-h-[42px] px-4 py-2 rounded-xl border border-sky-200 bg-sky-50/75 hover:bg-sky-100/80 text-[#0369A1] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 ${extraClass}`}
      >
        <MessageCircle className="w-4 h-4 shrink-0" />
        <span>{supportContactLabel}</span>
        {isExternalHttpSupport && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />}
      </a>
    );
  };

  const handleCopyClassLink = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (!url) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handlePopupLogin = async () => {
    if (isPreview) return;
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectLogin = async () => {
    if (isPreview) return;
    clearAuthError();
    setSigningIn(true);
    try {
      await signInWithGoogleRedirect();
    } finally {
      setSigningIn(false);
    }
  };

  const handleAdminEntry = () => {
    if (isPreview) return;
    clearAuthError();
    if (onOpenAdmin) {
      onOpenAdmin();
    } else {
      void handlePopupLogin();
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!fullName.trim()) {
      setSubmitError('Vui lòng nhập họ và tên của em.');
      return;
    }
    if (!className.trim()) {
      setSubmitError('Vui lòng nhập lớp học của em (VD: 4A1 hoặc 5A1).');
      return;
    }
    setSubmitting(true);
    try {
      await requestAccess(fullName.trim(), className.trim());
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Không thể gửi yêu cầu lúc này. Em vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecheck = async () => {
    if (isPreview) return;
    setRechecking(true);
    try {
      await recheckStudentAccess();
    } finally {
      setRechecking(false);
    }
  };

  const handleTakeOver = async () => {
    if (isPreview) return;
    setTakingOver(true);
    try {
      await takeOverStudentSession();
    } finally {
      setTakingOver(false);
    }
  };

  const handleSignOut = () => {
    if (isPreview) return;
    void signOutUser();
  };

  // Contextual Left Brand Panel Copy — unified across every student gate state
  const leftPanelByState: Record<string, LeftPanelConfig> = {
    LOGIN_REQUIRED: {
      headline: 'Khu vực học tập dành riêng cho học sinh đã đăng ký',
      description:
        'Đăng nhập bằng tài khoản Google để vào lớp Tiếng Anh 4 & 5 – Global Success và đồng bộ tiến độ ôn thi.',
      ruleIcon: <MonitorSmartphone className="w-5 h-5 text-sky-200" />,
      ruleTitle: `Tối đa ${siteConfig.defaultMaxDevices} thiết bị`,
      ruleSubtitle:
        siteConfig.defaultMaxDevices === 1
          ? 'Mỗi học sinh học trên 1 máy cố định, 1 máy tại một thời điểm.'
          : 'Mỗi học sinh học trên 1–2 máy, 1 máy tại một thời điểm.',
    },
    DEVICE_LIMIT_EXCEEDED: {
      headline: 'Bảo vệ tài khoản theo thiết bị đã đăng ký',
      description:
        'Tài khoản học tập của em đã gắn đủ số thiết bị cho phép để đảm bảo quyền lợi học tập cá nhân.',
      ruleIcon: <Laptop className="w-5 h-5 text-amber-200" />,
      ruleTitle: `Giới hạn tối đa ${displayMaxDevices} thiết bị`,
      ruleSubtitle: 'Đổi máy mới? Nhắn Admin Đội Chiến binh hỗ trợ gỡ máy cũ.',
    },
    CONCURRENT_SESSION: {
      headline: 'Chỉ học trên 1 thiết bị tại một thời điểm',
      description:
        'Hệ thống phát hiện tài khoản của em đang mở phiên học ở thiết bị khác và tự bảo vệ tiến độ điểm số.',
      ruleIcon: <MonitorSmartphone className="w-5 h-5 text-sky-200" />,
      ruleTitle: 'Chuyển máy nhanh chỉ 1 chạm',
      ruleSubtitle: 'Phiên học trên thiết bị cũ sẽ tự động tạm dừng an toàn.',
    },
    EXPIRED: {
      headline: 'Chu kỳ học tập 1 năm của tài khoản đã kết thúc',
      description:
        'Toàn bộ tiến độ và hồ sơ học tập của em vẫn được lưu giữ để sẵn sàng tiếp tục sau khi gia hạn.',
      ruleIcon: <CalendarClock className="w-5 h-5 text-amber-200" />,
      ruleTitle: `Hết hạn ngày ${formattedExpiresDate}`,
      ruleSubtitle: 'Liên hệ Admin Đội Chiến binh để gia hạn thêm 1 năm học.',
    },
    NOT_ENROLLED: {
      headline: 'Cổng học tập dành riêng cho học sinh đã duyệt',
      description:
        'Tài khoản Google này chưa nằm trong danh sách lớp. Em hãy đăng ký để Admin kích hoạt quyền vào học.',
      ruleIcon: <UserPlus className="w-5 h-5 text-emerald-200" />,
      ruleTitle: 'Duyệt nhanh qua Gmail',
      ruleSubtitle: 'Admin Đội Chiến binh sẽ gửi email kích hoạt khi duyệt xong.',
    },
    PENDING_APPROVAL: {
      headline: 'Yêu cầu vào lớp của em đã được ghi nhận',
      description:
        'Admin Đội Chiến binh sẽ kiểm tra thông tin và gửi email xác nhận thời hạn học 1 năm ngay khi duyệt.',
      ruleIcon: <Clock className="w-5 h-5 text-amber-200" />,
      ruleTitle: 'Trạng thái chờ duyệt',
      ruleSubtitle: 'Bấm "Kiểm tra lại trạng thái" sau khi nhận email thông báo.',
    },
    SUSPENDED: {
      headline: 'Quyền truy cập lớp học đang được tạm khóa',
      description:
        'Tài khoản tạm thời chưa thể mở bài học. Vui lòng liên hệ Admin Đội Chiến binh để được hỗ trợ kiểm tra.',
      ruleIcon: <ShieldAlert className="w-5 h-5 text-rose-200" />,
      ruleTitle: 'Hỗ trợ mở lại tài khoản',
      ruleSubtitle: 'Admin Đội Chiến binh có thể khôi phục quyền học tập ngay lập tức.',
    },
    NETWORK_ERROR: {
      headline: 'Tạm thời gián đoạn kết nối mạng',
      description:
        'Hệ thống chưa thể kết nối tới máy chủ để kiểm tra hồ sơ lớp học. Tiến độ học tập của em vẫn an toàn.',
      ruleIcon: <WifiOff className="w-5 h-5 text-amber-200" />,
      ruleTitle: 'Kiểm tra Wi-Fi hoặc 4G',
      ruleSubtitle: 'Kết nối ổn định trở lại rồi bấm "Thử kết nối lại" để vào lớp ngay.',
    },
  };

  const leftPanel = leftPanelByState[effectiveState] ?? leftPanelByState.LOGIN_REQUIRED;

  return (
    <div className="w-full max-w-[1040px] mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.10)] overflow-hidden">
        {/* Left Illustrated Brand Panel (Consistent across all student gate screens) */}
        <div className="md:col-span-5 relative min-h-[300px] md:min-h-[540px] flex flex-col justify-between p-7 sm:p-9 text-white bg-gradient-to-br from-[#103057] via-[#0c2340] to-[#061326] overflow-hidden">
          {!heroImgFailed && (
            <img
              src={loginHeroArt}
              alt="Vương Quốc Tri Thức — Tiếng Anh Lớp 4 & 5 Global Success"
              referrerPolicy="no-referrer"
              decoding="async"
              fetchPriority="high"
              onError={() => setHeroImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
            />
          )}
          {/* Measured multi-stop scrim guaranteeing high WCAG contrast for white text */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#0b2747]/88 via-[#0d2846]/74 to-[#051224]/95"
          />

          {/* Top Copy Block */}
          <div className="relative z-10 space-y-4 text-left">
            <div className="text-sm font-semibold text-sky-200/95 tracking-wide">
              Vương Quốc Tri Thức <span aria-hidden="true">·</span> Lớp 4 &amp; 5
            </div>

            <h1 className="font-display font-extrabold text-[26px] sm:text-[32px] leading-[1.18] text-white text-balance">
              {leftPanel.headline}
            </h1>

            <p className="text-sm sm:text-[15px] font-medium text-slate-200/95 leading-relaxed max-w-[34ch]">
              {leftPanel.description}
            </p>
          </div>

          {/* Bottom Rule + Brand Credit */}
          <div className="relative z-10 mt-10 pt-5 border-t border-white/15 space-y-5 text-left">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                {leftPanel.ruleIcon}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-white leading-snug">
                  {leftPanel.ruleTitle}
                </div>
                <div className="text-xs sm:text-[13px] font-medium text-slate-200/90 leading-snug mt-0.5">
                  {leftPanel.ruleSubtitle}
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
          {/* 1. LOGIN_REQUIRED */}
          {effectiveState === 'LOGIN_REQUIRED' && (
            <>
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Đăng nhập vào lớp học
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Dành cho học sinh đã có Gmail được Admin duyệt. Đăng nhập bằng tài khoản Google để
                  bắt đầu ôn luyện.
                </p>

                {!isPreview && inAppBrowser.isInAppBrowser && (
                  <div
                    role="region"
                    aria-label="Hướng dẫn mở bằng trình duyệt Chrome hoặc Safari"
                    className="mt-4 rounded-2xl bg-amber-50 border border-amber-300 p-4 space-y-2.5 text-left"
                  >
                    <div className="flex items-start gap-2.5">
                      <Compass className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
                      <div className="space-y-1">
                        <div className="text-sm font-extrabold text-amber-950 leading-snug">
                          Bạn đang mở lớp học trong {inAppBrowser.appName || 'ứng dụng'} — Google
                          chặn đăng nhập tại đây
                        </div>
                        <p className="text-xs sm:text-[13px] font-medium text-amber-900 leading-relaxed">
                          Để đăng nhập Google thuận lợi, phụ huynh vui lòng mở trang bằng trình
                          duyệt{' '}
                          <span className="font-bold">
                            {inAppBrowser.os === 'ios' ? 'Safari' : 'Chrome'}
                          </span>
                          :
                        </p>
                      </div>
                    </div>
                    <ol className="pl-7 space-y-1 text-xs sm:text-[13px] font-semibold text-amber-950 list-decimal">
                      <li>
                        Bấm biểu tượng <span className="font-extrabold">3 chấm (⋯ hoặc ⋮)</span> ở
                        góc trên bên phải màn hình.
                      </li>
                      <li>
                        Chọn{' '}
                        <span className="font-extrabold">
                          {inAppBrowser.os === 'ios'
                            ? '"Mở bằng Safari"'
                            : '"Mở bằng trình duyệt / Chrome"'}
                        </span>
                        .
                      </li>
                    </ol>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => void handleCopyClassLink()}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-100/70 border border-amber-300 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        {copiedUrl ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="text-emerald-700">
                              Đã sao chép đường dẫn! Hãy dán vào{' '}
                              {inAppBrowser.os === 'ios' ? 'Safari' : 'Chrome'}
                            </span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Sao chép đường dẫn lớp học</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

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
                  onClick={() => void handlePopupLogin()}
                  className="mt-6 w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.99] text-white font-extrabold text-base inline-flex items-center justify-center gap-2.5 cursor-pointer shadow-sm transition-all whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <LogIn className="w-5 h-5 shrink-0" />
                  <span>
                    {signingIn ? 'Đang mở đăng nhập Google...' : 'Đăng nhập bằng Google để vào học'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleRedirectLogin()}
                  className="mt-3 w-full min-h-[40px] px-3 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
                >
                  <ExternalLink className="w-4 h-4 shrink-0 text-slate-400" />
                  <span>Đăng nhập chuyển hướng (nếu trình duyệt chặn cửa sổ bật lên)</span>
                </button>
              </div>

              <hr className="my-7 border-slate-200/80" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-md">
                  <h3 className="font-display font-extrabold text-base sm:text-[17px] text-slate-900">
                    Học sinh đăng ký mới
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    Chưa có tài khoản? Điền phiếu đăng ký để Admin duyệt Gmail và kích hoạt tài khoản
                    học tập.
                  </p>
                </div>
                <a
                  href={NEW_STUDENT_REGISTER_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>Đăng ký mới</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>
              </div>

              <hr className="my-7 border-slate-200/80" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 max-w-md">
                  <h3 className="font-display font-extrabold text-base sm:text-[17px] text-slate-900">
                    Khu vực Admin quản lý
                  </h3>
                  <p className="text-sm font-medium text-slate-600 leading-relaxed">
                    Đăng nhập trang quản trị để duyệt học sinh, quản lý thiết bị và nội dung ôn tập.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAdminEntry}
                  className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0 text-[#0284C7]" />
                  <span>Đăng nhập Admin</span>
                </button>
              </div>
            </>
          )}

          {/* 2. DEVICE_LIMIT_EXCEEDED */}
          {effectiveState === 'DEVICE_LIMIT_EXCEEDED' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                  <Laptop className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>Giới hạn thiết bị</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {displayDevices.length}/{displayMaxDevices} máy đã đăng ký
                  </span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản đã đạt giới hạn thiết bị
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Tài khoản <span className="font-bold text-slate-900">{displayEmail}</span> chỉ
                  được phép học trên tối đa{' '}
                  <span className="font-bold text-amber-900">{displayMaxDevices} thiết bị</span> và
                  hiện đã gắn đủ các máy bên dưới.
                </p>
              </div>

              {displayDevices.length > 0 && (
                <div className="mt-6">
                  <div className="text-xs font-bold text-slate-500 mb-2">
                    Các thiết bị đang được cấp phép ({displayDevices.length}/{displayMaxDevices})
                  </div>
                  <div className="divide-y divide-slate-200/80 border-y border-slate-200/80">
                    {displayDevices.map((dev, idx) => (
                      <div key={dev.deviceId} className="py-3 flex items-center gap-3.5">
                        <span className="text-xs font-extrabold text-sky-700 tabular-nums w-6 shrink-0">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {dev.label}
                          </div>
                          <div className="text-xs font-medium text-slate-500 tabular-nums mt-0.5">
                            Dùng gần nhất: {formatShortDate(dev.lastSeenAtMs)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 text-xs sm:text-[13px] font-medium text-amber-900 leading-relaxed">
                    Thiết bị hiện tại chưa được cấp phép:{' '}
                    <span className="font-bold">{displayCurrentDeviceLabel}</span>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={rechecking}
                  onClick={() => void handleRecheck()}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <RefreshCw className={`w-4 h-4 shrink-0 ${rechecking ? 'animate-spin' : ''}`} />
                  <span>
                    {rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại sau khi Admin gỡ máy'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Đổi tài khoản</span>
                </button>
              </div>

              <hr className="my-6 border-slate-200/80" />

              <div className="space-y-1.5">
                <h3 className="font-display font-extrabold text-sm sm:text-[15px] text-slate-900">
                  Cần đổi sang máy mới?
                </h3>
                <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                  Em hãy quay lại học trên thiết bị đã đăng ký, hoặc nhắn{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span> bấm{' '}
                  <span className="font-bold text-slate-900">&quot;Gỡ thiết bị cũ&quot;</span> nếu
                  gia đình vừa đổi điện thoại hoặc máy tính mới.
                </p>
                {supportContactUrl && <div className="pt-1.5">{renderSupportContactButton()}</div>}
              </div>
            </>
          )}

          {/* 3. CONCURRENT_SESSION */}
          {effectiveState === 'CONCURRENT_SESSION' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#0369A1]">
                  <MonitorSmartphone className="w-4 h-4 shrink-0 text-[#0284C7]" />
                  <span>Phiên học đang hoạt động</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-500">1 máy tại một thời điểm</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản đang học trên thiết bị khác
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Tài khoản <span className="font-bold text-slate-900">{displayEmail}</span> hiện
                  đang mở phiên học ở máy khác. Để bảo mật và tránh xung đột điểm số, hệ thống chỉ
                  cho phép học{' '}
                  <span className="font-bold text-[#0369A1]">1 máy tại một thời điểm</span>.
                </p>
              </div>

              <div className="mt-6">
                <div className="text-xs font-bold text-slate-500 mb-2">
                  Thiết bị đang hoạt động gần nhất
                </div>
                <div className="border-y border-slate-200/80 py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm sm:text-[15px] font-bold text-slate-900 truncate">
                      {displayActiveDeviceLabel}
                    </div>
                    <div className="text-xs font-medium text-slate-500 tabular-nums mt-0.5">
                      Hoạt động gần nhất: {formatShortDate(displayActiveSessionAtMs)}
                    </div>
                  </div>
                  <div className="text-xs font-extrabold text-emerald-700 whitespace-nowrap shrink-0">
                    Đang học
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={takingOver}
                  onClick={() => void handleTakeOver()}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <RefreshCw className={`w-4 h-4 shrink-0 ${takingOver ? 'animate-spin' : ''}`} />
                  <span>
                    {takingOver ? 'Đang chuyển phiên học...' : 'Chuyển sang học trên máy này'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Đăng xuất</span>
                </button>
              </div>

              <hr className="my-6 border-slate-200/80" />

              <div className="space-y-1.5">
                <h3 className="font-display font-extrabold text-sm sm:text-[15px] text-slate-900">
                  Điều gì xảy ra khi chuyển máy?
                </h3>
                <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                  Phiên học trên máy cũ sẽ tự động tạm dừng ngay lập tức để em tiếp tục làm bài liền
                  mạch trên máy này. Nếu cần hỗ trợ, vui lòng nhắn{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span>.
                </p>
                {supportContactUrl && <div className="pt-1.5">{renderSupportContactButton()}</div>}
              </div>
            </>
          )}

          {/* 4. EXPIRED */}
          {effectiveState === 'EXPIRED' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                  <CalendarClock className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>Hết thời hạn sử dụng</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="text-slate-500">Chu kỳ 1 năm</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản đã hết thời hạn sử dụng
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Tài khoản <span className="font-bold text-slate-900">{displayEmail}</span> đã hết
                  hạn sử dụng vào ngày{' '}
                  <span className="font-bold text-amber-900 tabular-nums">
                    {formattedExpiresDate}
                  </span>
                  . Vui lòng liên hệ{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span> để gia hạn
                  tiếp nhé.
                </p>
              </div>

              <div className="mt-6 border-y border-slate-200/80 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-500">Email đăng nhập Google</div>
                  <div className="mt-1 text-sm font-bold text-slate-900 truncate">
                    {displayEmail}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-500">
                    Ngày hết hạn (chu kỳ 1 năm)
                  </div>
                  <div className="mt-1 text-sm font-bold text-amber-900 tabular-nums">
                    {formattedExpiresDate}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={rechecking}
                  onClick={() => void handleRecheck()}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <RefreshCw className={`w-4 h-4 shrink-0 ${rechecking ? 'animate-spin' : ''}`} />
                  <span>
                    {rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại sau khi gia hạn'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
                >
                  <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Đổi tài khoản</span>
                </button>
              </div>

              <hr className="my-6 border-slate-200/80" />

              <div className="space-y-1.5">
                <h3 className="font-display font-extrabold text-sm sm:text-[15px] text-slate-900">
                  Cách gia hạn tài khoản học tập
                </h3>
                <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                  Sau khi <span className="font-bold text-slate-900">Admin Đội Chiến binh</span> xác
                  nhận gia hạn thêm 1 năm, em chỉ cần bấm nút kiểm tra ở trên để quay lại lớp học
                  ngay mà không mất tiến độ cũ.
                </p>
                {supportContactUrl && <div className="pt-1.5">{renderSupportContactButton()}</div>}
              </div>
            </>
          )}

          {/* 5. NOT_ENROLLED */}
          {effectiveState === 'NOT_ENROLLED' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#0369A1]">
                  <UserPlus className="w-4 h-4 shrink-0 text-[#0284C7]" />
                  <span>Chưa có trong danh sách lớp</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản chưa được duyệt vào lớp
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Email <span className="font-bold text-slate-900">{user?.email}</span> chưa có
                  trong danh sách lớp. Em hãy điền phiếu đăng ký mới để Admin Đội Chiến binh kích
                  hoạt nhé.
                </p>

                <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={NEW_STUDENT_REGISTER_FORM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-extrabold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-xs transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>Mở phiếu đăng ký học sinh mới</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                  {!isPreview && siteConfig.guestAccessEnabled && (
                    <button
                      type="button"
                      onClick={enterGuestMode}
                      className="min-h-[48px] px-4 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] font-extrabold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <span>Học thử (Chế độ Khách)</span>
                    </button>
                  )}
                </div>
              </div>

              <hr className="my-6 border-slate-200/80" />

              {siteConfig.allowSelfRequestAccess ? (
                <form onSubmit={(e) => void handleRequestSubmit(e)} className="space-y-3.5">
                  <div className="text-xs font-bold text-slate-500">
                    Hoặc gửi nhanh yêu cầu duyệt trực tiếp
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Họ và tên học sinh *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="VD: Nguyễn Minh Anh"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Lớp học *
                      </label>
                      <input
                        type="text"
                        required
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        placeholder="VD: 4A1 hoặc 5A1"
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  {submitError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-bold text-rose-800">
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Send className="w-4 h-4 shrink-0" />
                      <span>
                        {submitting
                          ? 'Đang gửi yêu cầu...'
                          : 'Gửi yêu cầu cho Admin Đội Chiến binh'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                      <span>Đổi tài khoản</span>
                    </button>
                  </div>

                  {supportContactUrl && (
                    <div className="pt-1">{renderSupportContactButton()}</div>
                  )}
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={rechecking}
                      onClick={() => void handleRecheck()}
                      className="flex-1 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-4 h-4 shrink-0 ${rechecking ? 'animate-spin' : ''}`}
                      />
                      <span>
                        {rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại sau khi Admin duyệt'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                    >
                      <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                      <span>Đổi tài khoản</span>
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                    Nếu gia đình đã đăng ký bằng một Gmail khác, hãy bấm{' '}
                    <span className="font-bold text-slate-900">Đổi tài khoản</span> và chọn đúng
                    email đã gửi cho{' '}
                    <span className="font-bold text-slate-900">Admin Đội Chiến binh</span>.
                  </p>

                  {supportContactUrl && <div>{renderSupportContactButton()}</div>}
                </div>
              )}
            </>
          )}

          {/* 6. PENDING_APPROVAL */}
          {effectiveState === 'PENDING_APPROVAL' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                  <Clock className="w-4 h-4 shrink-0 text-amber-700" />
                  <span>Đang chờ xét duyệt</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Đã gửi yêu cầu — Đang chờ Admin duyệt
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Chào{' '}
                  <span className="font-bold text-slate-900">
                    {currentStudent?.fullName || user?.email}
                  </span>{' '}
                  (Lớp {currentStudent?.className || '4'})! Yêu cầu vào học của em đã được gửi tới{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span>.
                </p>
              </div>

              <div className="mt-6 border-y border-slate-200/80 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-500">Email đăng ký</div>
                  <div className="mt-1 text-sm font-bold text-slate-900 truncate">
                    {user?.email || '—'}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-500">Trạng thái hồ sơ</div>
                  <div className="mt-1 text-sm font-bold text-amber-800">Chờ Admin duyệt</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={rechecking}
                  onClick={() => void handleRecheck()}
                  className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60"
                >
                  <RefreshCw className={`w-4 h-4 shrink-0 ${rechecking ? 'animate-spin' : ''}`} />
                  <span>{rechecking ? 'Đang kiểm tra...' : 'Kiểm tra lại trạng thái'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                  <span>Đăng xuất</span>
                </button>
              </div>

              {!isPreview && siteConfig.guestAccessEnabled && (
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={enterGuestMode}
                    className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Vào học thử ngay trong lúc chờ duyệt (Chế độ Khách)</span>
                  </button>
                </div>
              )}

              <hr className="my-6 border-slate-200/80" />

              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                  Sau khi nhận email xác nhận duyệt từ{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span>, em hãy bấm{' '}
                  <span className="font-bold text-slate-900">Kiểm tra lại trạng thái</span> để vào
                  học ngay.
                </p>
                {supportContactUrl && <div>{renderSupportContactButton()}</div>}
              </div>
            </>
          )}

          {/* 7. SUSPENDED */}
          {effectiveState === 'SUSPENDED' && (
            <>
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>Quyền truy cập tạm khóa</span>
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                  Tài khoản đang tạm khóa truy cập
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                  Tài khoản <span className="font-bold text-slate-900">{user?.email}</span> hiện
                  đang bị tạm khóa quyền truy cập bởi Admin. Vui lòng liên hệ{' '}
                  <span className="font-bold text-slate-900">Admin Đội Chiến binh</span> để được hỗ
                  trợ mở lại nhé.
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                {renderSupportContactButton('min-h-[48px] px-5 text-sm sm:text-[15px]')}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="min-h-[48px] px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Đăng xuất / Đổi tài khoản</span>
                </button>
              </div>
            </>
          )}

          {/* 8. NETWORK_ERROR */}
          {effectiveState === 'NETWORK_ERROR' && (() => {
            const rawErr =
              studentLoadError ||
              'Kết nối Wi-Fi hoặc 4G đang tạm gián đoạn nên hệ thống chưa thể xác thực hồ sơ học sinh. Vui lòng kiểm tra mạng rồi thử lại.';
            const codeMatch = rawErr.match(/\[Mã:\s*([^\]]+)\]\s*$/);
            const diagCode = codeMatch ? codeMatch[1].trim() : '';
            const cleanMessage = codeMatch ? rawErr.replace(codeMatch[0], '').trim() : rawErr;
            const isQuotaErr = diagCode.includes('QUOTA_EXCEEDED');
            const isPermissionErr = diagCode.includes('PERMISSION_DENIED');

            const badgeText = isQuotaErr
              ? 'Tạm chạm hạn mức máy chủ trong ngày'
              : isPermissionErr
              ? 'Chưa xác thực được quyền truy cập hồ sơ'
              : 'Kết nối mạng không ổn định';

            const headingText = isQuotaErr
              ? 'Hệ thống tạm đạt giới hạn truy cập hôm nay'
              : isPermissionErr
              ? 'Chưa thể xác thực hồ sơ học sinh'
              : 'Chưa kết nối được tới máy chủ lớp học';

            return (
              <>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                    {isPermissionErr || isQuotaErr ? (
                      <ShieldAlert className="w-4 h-4 shrink-0 text-amber-700" />
                    ) : (
                      <WifiOff className="w-4 h-4 shrink-0 text-amber-700" />
                    )}
                    <span>{badgeText}</span>
                  </div>
                  <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-[26px] text-slate-900 leading-tight text-balance">
                    {headingText}
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-[15px] font-medium text-slate-600 leading-relaxed">
                    {cleanMessage}
                  </p>
                </div>

                <div className="mt-6 border-y border-slate-200/80 py-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-500">Tài khoản đang đăng nhập</div>
                  <div className="text-sm font-bold text-slate-900 truncate">
                    {user?.email || '—'}
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    Tài khoản và tiến độ học tập của em vẫn an toàn và không bị mất.
                  </p>
                  {diagCode && (
                    <div className="pt-1 text-[11px] font-mono font-semibold text-slate-500 break-all">
                      Mã chẩn đoán cho Admin: {diagCode}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    disabled={rechecking}
                    onClick={() => void handleRecheck()}
                    className="flex-1 min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm sm:text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors whitespace-nowrap disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 shrink-0 ${rechecking ? 'animate-spin' : ''}`} />
                    <span>{rechecking ? 'Đang thử kết nối lại...' : 'Thử kết nối lại'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-4 h-4 shrink-0 text-slate-500" />
                    <span>Đổi tài khoản</span>
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
