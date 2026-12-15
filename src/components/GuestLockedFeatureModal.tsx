import React, { useEffect } from 'react';
import { ArrowUpRight, Lock, LogIn, Sparkles, UserPlus, X } from 'lucide-react';
import { useAdmin } from '../game-engine/AdminContext';

export const MEMBER_REGISTER_FORM_URL = 'https://forms.gle/uVRgbZUb52yniW846';

interface GuestLockedFeatureModalProps {
  featureTitle: string;
  isPreview?: boolean;
  onClose: () => void;
}

export const GuestLockedFeatureModal: React.FC<GuestLockedFeatureModalProps> = ({
  featureTitle,
  isPreview = false,
  onClose,
}) => {
  const { user, signInWithGoogle, exitGuestMode } = useAdmin();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleMemberSignIn = () => {
    if (isPreview) return;
    onClose();
    if (user) {
      exitGuestMode();
    } else {
      void signInWithGoogle();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-locked-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden animate-badge-pop">
        {/* Top Navy Header Strip */}
        <div className="bg-[#0F1E3F] px-5 py-4 flex items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-300/40 text-[#FCD34D] flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-sky-200 uppercase tracking-wide">
                Chế độ Khách học thử
              </div>
              <h3
                id="guest-locked-modal-title"
                className="text-base font-display font-extrabold leading-tight truncate"
              >
                Khu vực dành cho Thành viên
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0 transition-colors"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-2">
            <p className="text-sm sm:text-[15px] font-semibold text-slate-800 leading-relaxed">
              Chức năng{' '}
              <span className="font-extrabold text-[#0369A1]">{featureTitle}</span> hiện đang khóa
              vì đây là khu vực dành riêng cho{' '}
              <span className="font-extrabold text-slate-900">Thành viên đã đăng ký</span>.
            </p>
            <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
              Bạn có muốn đăng ký Thành viên để mở khóa toàn bộ đề cương, 10 Unit, kho trò chơi và
              lưu tiến độ học tập trên Cloud không?
            </p>
          </div>

          <div className="rounded-2xl bg-sky-50/80 border border-sky-200/80 px-3.5 py-2.5 flex items-start gap-2.5 text-xs font-semibold text-sky-950">
            <Sparkles className="w-4 h-4 text-[#0284C7] mt-0.5 shrink-0" />
            <span className="leading-snug">
              Nếu chưa đăng ký ngay, bạn vẫn có thể chọn <strong>Để sau</strong> để tiếp tục học thử
              miễn phí tất cả các khu vực đang mở.
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pt-1">
            <a
              href={MEMBER_REGISTER_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>Đồng ý · Mở phiếu đăng ký Thành viên</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </a>

            <button
              type="button"
              onClick={handleMemberSignIn}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>
                {user ? 'Kiểm tra lại tài khoản Thành viên' : 'Đã là Thành viên? Đăng nhập Google'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
            >
              Không, để sau · Tiếp tục học các phần được phép
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
