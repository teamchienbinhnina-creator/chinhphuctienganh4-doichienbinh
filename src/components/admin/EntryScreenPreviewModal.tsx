import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  Globe,
  Lock,
  LogIn,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { SiteFeatureId } from '../../types/admin';
import { useAdmin } from '../../game-engine/AdminContext';
import { AdventureHubPage } from '../../pages/AdventureHubPage';
import { StudentAccessGate } from '../StudentAccessGate';
import { GuestLockedFeatureModal } from '../GuestLockedFeatureModal';

export type EntryPreviewMode = 'GUEST_ON' | 'GUEST_OFF';

interface EntryScreenPreviewModalProps {
  initialMode: EntryPreviewMode;
  onClose: () => void;
}

export const EntryScreenPreviewModal: React.FC<EntryScreenPreviewModalProps> = ({
  initialMode,
  onClose,
}) => {
  const { siteConfig } = useAdmin();
  const [mode, setMode] = useState<EntryPreviewMode>(initialMode);
  const [previewLockedTitle, setPreviewLockedTitle] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewLockedTitle) {
          setPreviewLockedTitle(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, previewLockedTitle]);

  const hiddenFeatures = Array.isArray(siteConfig.hiddenFeatures)
    ? siteConfig.hiddenFeatures
    : [];
  const guestFeatures = Array.isArray(siteConfig.guestAllowedFeatures)
    ? siteConfig.guestAllowedFeatures
    : [];

  const hasGuestFeature = (id: SiteFeatureId) => guestFeatures.includes(id);
  const showInGuestNav = (id: SiteFeatureId) =>
    !hiddenFeatures.includes(id) || hasGuestFeature(id);

  const guestHeaderItems: Array<{ label: string; title: string; locked: boolean }> = [
    { label: 'Trang chủ', title: 'Trang chủ', locked: false },
  ];
  if (showInGuestNav('vocab-grammar')) {
    guestHeaderItems.push({
      label: 'Từ vựng',
      title: 'Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp',
      locked: !hasGuestFeature('vocab-grammar'),
    });
  }
  if (showInGuestNav('adventure-map')) {
    guestHeaderItems.push({
      label: 'Theo Unit',
      title: 'Học Theo Unit',
      locked: !hasGuestFeature('adventure-map'),
    });
  }
  if (showInGuestNav('interactive-lab')) {
    guestHeaderItems.push({
      label: 'Thực hành',
      title: 'Thực Hành Tương Tác',
      locked: !hasGuestFeature('interactive-lab'),
    });
  }
  if (showInGuestNav('official-review')) {
    guestHeaderItems.push({
      label: 'Ôn thi',
      title: 'Ôn Thi & Đề Kiểm Tra HK1 · HK2',
      locked: !hasGuestFeature('official-review'),
    });
  }
  if (showInGuestNav('skill-training') || showInGuestNav('extended-practice')) {
    const bothLocked =
      !hasGuestFeature('skill-training') && !hasGuestFeature('extended-practice');
    guestHeaderItems.push({
      label: 'Luyện đề ▾',
      title: 'Luyện theo Dạng bài & Luyện Đề Mở Rộng',
      locked: bothLocked,
    });
  }
  if (showInGuestNav('mistakes')) {
    guestHeaderItems.push({
      label: 'Câu sai',
      title: 'Sổ Tay Câu Sai',
      locked: !hasGuestFeature('mistakes'),
    });
  }
  if (showInGuestNav('mini-games') || showInGuestNav('boss-battle')) {
    const bothLocked = !hasGuestFeature('mini-games') && !hasGuestFeature('boss-battle');
    guestHeaderItems.push({
      label: 'Chơi & Boss ▾',
      title: 'Kho 8 Trò Chơi & Đấu Trường 6 Boss',
      locked: bothLocked,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Xem trước màn hình khi vừa vào website"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl bg-[#F4F8FD] rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="bg-[#0F1E3F] text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className="w-5 h-5 text-[#FCD34D] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-display font-extrabold leading-tight truncate">
                Xem Trước Màn Hình Khi Vừa Vào Website
              </h3>
              <p className="text-xs font-medium text-sky-200/90 truncate">
                Mô phỏng đúng giao diện người mới mở trang (bấm thử vào mục có ổ khóa để xem thông
                báo gợi ý đăng ký)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer shrink-0 transition-colors"
            aria-label="Đóng xem trước"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('GUEST_ON')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                mode === 'GUEST_ON'
                  ? 'bg-[#0284C7] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>Khi BẬT Chế độ Khách</span>
              {siteConfig.guestAccessEnabled && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                    mode === 'GUEST_ON'
                      ? 'bg-white/20 text-white'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  Đang áp dụng
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMode('GUEST_OFF')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors ${
                mode === 'GUEST_OFF'
                  ? 'bg-[#0F1E3F] text-[#FCD34D] shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Khi KHÔNG BẬT Chế độ Khách</span>
              {!siteConfig.guestAccessEnabled && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                    mode === 'GUEST_OFF'
                      ? 'bg-white/15 text-[#FCD34D]'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  Đang áp dụng
                </span>
              )}
            </button>
          </div>

          <div className="text-xs font-bold text-slate-600">
            {mode === 'GUEST_ON'
              ? 'Vào thẳng Trang chủ · Hiện đủ chức năng như Thành viên (phần chưa mở có ổ khóa)'
              : 'Chặn ngay ở Cổng Đăng nhập · Chỉ học sinh được duyệt mới vào lớp'}
          </div>
        </div>

        {/* Scrollable Simulated Browser Viewport */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          <div className="rounded-2xl border border-slate-300/90 bg-[#F4F8FD] shadow-md overflow-hidden">
            {/* Fake Browser Chrome Strip */}
            <div className="bg-slate-200/90 border-b border-slate-300 px-3.5 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 max-w-md bg-white border border-slate-300/80 rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 text-center truncate">
                tienganh4-5 · Global Success (HK1 &amp; HK2)
              </div>
              <span className="text-[11px] font-extrabold text-slate-600 whitespace-nowrap hidden sm:inline">
                Khách chưa đăng nhập
              </span>
            </div>

            {/* Simulated Website HeaderHUD */}
            <div className="bg-[#0F1E3F] text-white px-4 sm:px-6 h-14 flex items-center justify-between gap-4 border-b border-white/10">
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-[#0F1E3F] flex items-center justify-center font-display font-black text-xs shadow-xs">
                  E4–5
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-display font-extrabold text-white">
                    Tiếng Anh Lớp 4 &amp; 5
                  </div>
                  <div className="text-[11px] font-semibold text-sky-200/90">
                    Global Success HK1 &amp; HK2
                  </div>
                </div>
              </div>

              {mode === 'GUEST_ON' ? (
                <div className="hidden lg:flex items-center gap-3.5 text-xs font-bold text-slate-100 overflow-x-auto">
                  {guestHeaderItems.map((item, idx) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (item.locked) setPreviewLockedTitle(item.title);
                      }}
                      className={`whitespace-nowrap inline-flex items-center gap-1 ${
                        idx === 0
                          ? 'text-[#FCD34D] font-extrabold'
                          : item.locked
                          ? 'text-slate-300/90 hover:text-[#FCD34D] cursor-pointer'
                          : 'text-slate-100'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.locked && <Lock className="w-3 h-3 text-[#FCD34D]/90 shrink-0" />}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-sky-200/85">
                  <ShieldCheck className="w-4 h-4 text-[#FCD34D]" />
                  <span>Cổng lớp học bảo mật · Yêu cầu đăng nhập Google</span>
                </div>
              )}

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1.5 rounded-xl bg-[#0284C7] text-white text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap">
                  <LogIn className="w-3.5 h-3.5" />
                  Đăng nhập
                </span>
              </div>
            </div>

            {/* BODY: GUEST_ON vs GUEST_OFF */}
            {mode === 'GUEST_ON' ? (
              <div className="p-4 sm:p-6">
                {guestFeatures.length === 0 && (
                  <div className="mb-4 rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs sm:text-sm font-bold text-amber-950 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                    <span>
                      Hiện chưa có chức năng nào được mở cho Khách ở bảng phân quyền — tất cả các
                      khu vực đang hiển thị ổ khóa Thành viên. Hãy mở ít nhất 1 chức năng cho
                      Khách nhé.
                    </span>
                  </div>
                )}
                <AdventureHubPage
                  previewAsGuest
                  onNavigate={() => {}}
                  onLockedFeatureClick={(_id, title) => setPreviewLockedTitle(title)}
                />
              </div>
            ) : (
              <div className="p-4 sm:p-8 space-y-4">
                {!siteConfig.requireStudentLogin && (
                  <div className="max-w-[1040px] mx-auto rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs sm:text-sm font-bold text-amber-950 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
                    <span>
                      Lưu ý: Hiện tại <strong>Cổng bắt buộc đăng nhập học sinh</strong> đang TẮT ở
                      tab <em>Học sinh &amp; Bảo mật</em> (ai vào web cũng học tự do). Nếu Admin bật
                      Cổng đăng nhập và tắt Chế độ Khách, người mới vào website sẽ thấy đúng màn
                      hình chặn đăng nhập bên dưới.
                    </span>
                  </div>
                )}
                <StudentAccessGate previewState="LOGIN_REQUIRED" />
              </div>
            )}
          </div>
        </div>
      </div>

      {previewLockedTitle && (
        <GuestLockedFeatureModal
          featureTitle={previewLockedTitle}
          isPreview
          onClose={() => setPreviewLockedTitle(null)}
        />
      )}
    </div>
  );
};
