import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  HelpCircle,
  Laptop,
  MonitorDown,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import {
  type DevicePlatformKind,
  useOnlineStatus,
  usePWAInstall,
} from '../hooks/usePWAInstall';
import { soundService } from '../services/soundService';

interface PWAInstallGuideModalProps {
  open: boolean;
  onClose: () => void;
  defaultTab: DevicePlatformKind;
  isInstallable: boolean;
  installing: boolean;
  browserLabel: string;
  isEmbeddedIframe: boolean;
  onTriggerNativeInstall: () => void;
}

export const PWAInstallGuideModal: React.FC<PWAInstallGuideModalProps> = ({
  open,
  onClose,
  defaultTab,
  isInstallable,
  installing,
  browserLabel,
  isEmbeddedIframe,
  onTriggerNativeInstall,
}) => {
  const [tab, setTab] = useState<DevicePlatformKind>(defaultTab);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-guide-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-6">
        {/* Navy Header */}
        <div className="bg-[#0F1E3F] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Biểu tượng Chinh Phục Tiếng Anh – Đội Chiến Binh"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl border border-white/20 shrink-0"
            />
            <div className="min-w-0">
              <h3
                id="pwa-guide-modal-title"
                className="text-base sm:text-lg font-display font-extrabold leading-tight truncate"
              >
                Cài Chinh Phục Tiếng Anh – Đội Chiến Binh
              </h3>
              <p className="text-xs text-slate-300 truncate">
                Tạo biểu tượng ngay ngoài màn hình chính / Desktop
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            aria-label="Đóng hướng dẫn cài đặt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isInstallable && (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm font-semibold text-sky-950">
                Trình duyệt <strong>{browserLabel}</strong> đã sẵn sàng cài đặt trực tiếp trong 1
                bấm!
              </div>
              <button
                type="button"
                disabled={installing}
                onClick={onTriggerNativeInstall}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {installing ? 'Đang mở...' : 'Cài đặt ngay'}
              </button>
            </div>
          )}

          {isEmbeddedIframe && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-semibold text-amber-950 leading-relaxed">
              Lưu ý: Khi mở trang web trực tiếp trên trình duyệt (link chính thức của lớp học, không
              nằm trong khung xem trước), nút <strong>Cài đặt ngay</strong> sẽ tự động bật hộp thoại
              cài ra Desktop.
            </div>
          )}

          {/* Device Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100">
            {(
              [
                { id: 'desktop', label: 'Máy tính', icon: Laptop },
                { id: 'android', label: 'Android', icon: Smartphone },
                { id: 'ios', label: 'iPhone / iPad', icon: Share },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F1E3F] text-[#FCD34D] shadow-xs'
                      : 'text-slate-700 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Steps by Device */}
          {tab === 'desktop' && (
            <div className="space-y-3 text-sm text-slate-700">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Windows / MacBook (Chrome · Edge · Cốc Cốc)
              </div>
              <ol className="space-y-2.5">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <span className="leading-relaxed">
                    Nhìn lên góc phải thanh địa chỉ web và bấm vào biểu tượng{' '}
                    <strong className="text-slate-900">Cài đặt ứng dụng (màn hình có mũi tên tải xuống)</strong>{' '}
                    — hoặc bấm nút menu <strong>⋮ / ⋯</strong> góc trên phải → chọn{' '}
                    <strong>Lưu và chia sẻ → Cài đặt Chinh Phục Tiếng Anh – Đội Chiến Binh</strong> (trên Edge chọn{' '}
                    <strong>Ứng dụng → Cài đặt trang này như ứng dụng</strong>).
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <span className="leading-relaxed">
                    Bấm <strong className="text-slate-900">Cài đặt (Install)</strong>. Hệ thống sẽ
                    tự động tạo biểu tượng <strong className="text-slate-900">Chinh Phục Tiếng Anh – Đội Chiến Binh</strong>{' '}
                    ngay ngoài màn hình <strong>Desktop</strong> (và hỏi ghim ra thanh Taskbar để
                    bấm 1 cái là vào học ngay).
                  </span>
                </li>
              </ol>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs text-slate-600">
                Dùng <strong>Safari trên MacBook</strong>: chọn menu <strong>Tệp (File)</strong> →{' '}
                <strong>Thêm vào Dock (Add to Dock)</strong>.
              </div>
            </div>
          )}

          {tab === 'android' && (
            <div className="space-y-3 text-sm text-slate-700">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Điện thoại / Máy tính bảng Android (Chrome · Edge)
              </div>
              <ol className="space-y-2.5">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <span className="leading-relaxed">
                    Bấm nút menu <strong>⋮</strong> ở góc trên bên phải trình duyệt Chrome.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <span className="leading-relaxed">
                    Chọn <strong className="text-slate-900">Cài đặt ứng dụng</strong> (hoặc{' '}
                    <strong>Thêm vào màn hình chính</strong>) → bấm <strong>Cài đặt</strong>.
                  </span>
                </li>
              </ol>
            </div>
          )}

          {tab === 'ios' && (
            <div className="space-y-3 text-sm text-slate-700">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                iPhone / iPad (Trình duyệt Safari)
              </div>
              <ol className="space-y-2.5">
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    1
                  </span>
                  <span className="leading-relaxed">
                    Mở trang web bằng <strong>Safari</strong>, rồi bấm biểu tượng{' '}
                    <strong className="text-slate-900">Chia sẻ (ô vuông có mũi tên hướng lên)</strong>{' '}
                    ở thanh công cụ.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="w-6 h-6 rounded-full bg-sky-100 text-sky-900 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    2
                  </span>
                  <span className="leading-relaxed">
                    Cuộn xuống chọn <strong className="text-slate-900">Thêm vào MH chính</strong>{' '}
                    (Add to Home Screen) → bấm <strong>Thêm</strong> ở góc phải.
                  </span>
                </li>
              </ol>
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-extrabold cursor-pointer"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Compact header button for installing the app.
 * Automatically suppresses itself when already running in installed standalone mode.
 */
export const PWAInstallButton: React.FC = () => {
  const {
    isInstallable,
    isInstalled,
    installing,
    platform,
    browserLabel,
    isEmbeddedIframe,
    install,
  } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    soundService.playClick();
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'unavailable') {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        disabled={installing}
        onClick={() => void handleClick()}
        className="h-9 px-2.5 sm:px-3 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-60"
        title="Cài ứng dụng Chinh Phục Tiếng Anh – Đội Chiến Binh ra màn hình Desktop / Điện thoại để vào học nhanh"
      >
        <MonitorDown className="w-4 h-4 text-[#FCD34D] shrink-0" />
        <span className="hidden md:inline">{installing ? 'Đang cài...' : 'Cài App'}</span>
      </button>

      <PWAInstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        defaultTab={platform}
        isInstallable={isInstallable}
        installing={installing}
        browserLabel={browserLabel}
        isEmbeddedIframe={isEmbeddedIframe}
        onTriggerNativeInstall={() => {
          void install().then((res) => {
            if (res === 'accepted') setGuideOpen(false);
          });
        }}
      />
    </>
  );
};

interface PWAInstallSectionProps {
  variant: 'hub' | 'settings';
}

/**
 * Dedicated student-facing App Installation area with Desktop shortcut preview,
 * 1-click native install when supported, and tailored guide for all devices.
 */
export const PWAInstallSection: React.FC<PWAInstallSectionProps> = ({ variant }) => {
  const {
    isInstallable,
    isInstalled,
    installing,
    platform,
    browserLabel,
    isEmbeddedIframe,
    install,
  } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [installNotice, setInstallNotice] = useState<string | null>(null);

  // On the Home Hub, cleanly suppress once student is already running the installed desktop/mobile app
  if (variant === 'hub' && isInstalled) {
    return null;
  }

  const handlePrimaryInstall = async () => {
    soundService.playClick();
    setInstallNotice(null);
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        soundService.playComplete();
        setInstallNotice(
          'Đã cài đặt ứng dụng Chinh Phục Tiếng Anh – Đội Chiến Binh thành công! Biểu tượng truy cập nhanh sẽ xuất hiện trên Desktop / Màn hình chính của em.'
        );
      } else if (outcome === 'dismissed') {
        setInstallNotice('Em có thể bấm nút Cài đặt bất cứ lúc nào khi muốn đưa biểu tượng ra màn hình.');
      } else {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  if (variant === 'settings' && isInstalled) {
    return (
      <section className="quest-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Biểu tượng Chinh Phục Tiếng Anh – Đội Chiến Binh"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-2xl border border-slate-200 shadow-xs shrink-0"
            />
            <div>
              <h2 className="text-xl font-display font-extrabold text-slate-900">
                Ứng dụng Chinh Phục Tiếng Anh – Đội Chiến Binh
              </h2>
              <p className="text-sm font-semibold text-emerald-700 inline-flex items-center gap-1.5 mt-0.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Em đang học trực tiếp bằng ứng dụng đã cài đặt trên máy
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            Cách cài thêm trên máy khác
          </button>
        </div>

        <PWAInstallGuideModal
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          defaultTab={platform}
          isInstallable={isInstallable}
          installing={installing}
          browserLabel={browserLabel}
          isEmbeddedIframe={isEmbeddedIframe}
          onTriggerNativeInstall={() => void handlePrimaryInstall()}
        />
      </section>
    );
  }

  if (variant === 'hub') {
    return (
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs px-4 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Biểu tượng Đội Chiến Binh English"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl border border-slate-200 shadow-xs shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-display font-extrabold text-slate-900 leading-tight truncate">
                Cài ứng dụng Đội Chiến Binh English ra màn hình chính
              </div>
              <p className="text-xs font-semibold text-slate-600 leading-snug truncate">
                Mở học 1 chạm toàn màn hình trên điện thoại &amp; máy tính · Tự đồng bộ Google
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={installing}
              onClick={() => void handlePrimaryInstall()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0F1E3F] hover:bg-slate-800 text-[#FCD34D] text-xs sm:text-sm font-display font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-60 flex-1 sm:flex-none"
            >
              <MonitorDown className="w-4 h-4 shrink-0" />
              <span>{installing ? 'Đang mở...' : isInstallable ? 'Cài vào máy' : 'Cách cài app'}</span>
            </button>
            {isInstallable && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setGuideOpen(true);
                }}
                aria-label="Hướng dẫn cài đặt trên điện thoại hoặc máy khác"
                title="Hướng dẫn trên thiết bị khác"
                className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {installNotice && (
          <div className="mt-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-900">
            {installNotice}
          </div>
        )}

        <PWAInstallGuideModal
          open={guideOpen}
          onClose={() => setGuideOpen(false)}
          defaultTab={platform}
          isInstallable={isInstallable}
          installing={installing}
          browserLabel={browserLabel}
          isEmbeddedIframe={isEmbeddedIframe}
          onTriggerNativeInstall={() => void handlePrimaryInstall()}
        />
      </section>
    );
  }

  return (
    <section className="quest-card p-6 space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          {/* Desktop Shortcut Icon Preview */}
          <div className="shrink-0 flex flex-col items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 w-[108px]">
            <img
              src="/pwa-192x192.png"
              alt="Biểu tượng Chinh Phục Tiếng Anh – Đội Chiến Binh trên Desktop"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl shadow-sm"
            />
            <span className="text-[11px] font-extrabold text-slate-800 text-center leading-tight">
              Đội Chiến Binh English
            </span>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="text-xs font-extrabold uppercase tracking-wide text-slate-600">
              Cài đặt ứng dụng vào máy · Vào học 1 chạm
            </div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-snug">
              Cài Chinh Phục Tiếng Anh – Đội Chiến Binh ra màn hình Desktop
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
              Sau khi cài, hệ thống sẽ tự tạo biểu tượng{' '}
              <strong className="text-slate-800">Chinh Phục Tiếng Anh – Đội Chiến Binh</strong> ngay ngoài Desktop
              (Windows / MacBook) hoặc Màn hình chính điện thoại — mở học toàn màn hình gọn gàng,
              không cần gõ lại link web.
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500 pt-0.5">
              <span>Biểu tượng sẵn ngoài Desktop</span>
              <span>·</span>
              <span>Mở nhanh toàn màn hình</span>
              <span>·</span>
              <span>Tự đồng bộ tiến độ Google</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap md:flex-col items-stretch sm:items-center md:items-end gap-2 shrink-0">
          <button
            type="button"
            disabled={installing}
            onClick={() => void handlePrimaryInstall()}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0F1E3F] hover:bg-slate-800 text-[#FCD34D] text-sm font-display font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shadow-sm transition-colors disabled:opacity-60"
          >
            <MonitorDown className="w-4 h-4 shrink-0" />
            <span>
              {installing
                ? 'Đang mở hộp thoại cài...'
                : isInstallable
                  ? 'Cài đặt vào máy ngay'
                  : 'Cài ra màn hình Desktop'}
            </span>
          </button>

          {isInstallable && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setGuideOpen(true);
              }}
              className="text-xs font-bold text-slate-600 hover:text-[#0284C7] inline-flex items-center gap-1 cursor-pointer px-1 py-0.5"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Hướng dẫn trên điện thoại / máy khác
            </button>
          )}
        </div>
      </div>

      {installNotice && (
        <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-900">
          {installNotice}
        </div>
      )}

      <PWAInstallGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        defaultTab={platform}
        isInstallable={isInstallable}
        installing={installing}
        browserLabel={browserLabel}
        isEmbeddedIframe={isEmbeddedIframe}
        onTriggerNativeInstall={() => {
          void handlePrimaryInstall().then(() => {
            setGuideOpen(false);
          });
        }}
      />
    </section>
  );
};

/**
 * Non-intrusive offline indicator shown only when the device loses network connectivity.
 */
export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="no-print fixed bottom-20 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-amber-400/50 max-w-xs sm:max-w-md"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Đang mất mạng — Bài làm vẫn được lưu trên máy và tự đồng bộ khi có mạng.</span>
    </div>
  );
};
