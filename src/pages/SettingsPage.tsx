import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  RefreshCw,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { useGame } from '../game-engine/GameContext';
import {
  CURRENT_SCHEMA_VERSION,
  buildExportBackupPayload,
  validateImportedProgressJson,
} from '../services/storageService';
import { PWAInstallSection } from '../components/PWAInstallUI';
import { soundService } from '../services/soundService';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

function formatSyncTime(ms: number | null): string {
  if (!ms) return 'Chưa có bản đồng bộ gần đây';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(ms));
  } catch {
    return 'Vừa xong';
  }
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const {
    progress,
    settings,
    cloudSyncState,
    lastCloudSyncedAtMs,
    lastSyncError,
    activeSyncEmail,
    syncNowToCloud,
    updateSettings,
    importFullProgress,
    resetAllProgress,
  } = useGame();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [manualSyncing, setManualSyncing] = useState(false);

  const handleManualCloudSync = async () => {
    soundService.playClick();
    setManualSyncing(true);
    try {
      const ok = await syncNowToCloud();
      setStatusMsg(
        ok
          ? {
              type: 'ok',
              text: 'Đã đồng bộ tiến độ học tập lên tài khoản Google thành công! Máy thứ 2 sẽ nhận đủ XP và bài đã làm.',
            }
          : {
              type: 'err',
              text:
                lastSyncError ||
                'Chưa thể đồng bộ đám mây lúc này. Dữ liệu vẫn được lưu an toàn trên máy và sẽ tự đồng bộ khi có mạng.',
            }
      );
    } finally {
      setManualSyncing(false);
    }
  };

  const handleExport = () => {
    soundService.playClick();
    const jsonText = buildExportBackupPayload(progress, settings);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-quest-4-5-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ type: 'ok', text: 'Đã xuất file sao lưu tiến độ JSON thành công!' });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validation = validateImportedProgressJson(text);
      if (!validation.ok || !validation.data) {
        setStatusMsg({ type: 'err', text: validation.errorVi || 'File không hợp lệ.' });
      } else {
        importFullProgress(validation.data, validation.settings);
        soundService.playComplete();
        setStatusMsg({
          type: 'ok',
          text: `Khôi phục tiến độ thành công! ${validation.summaryVi || ''}`,
        });
      }
    } catch {
      setStatusMsg({ type: 'err', text: 'Không thể đọc tệp đã chọn.' });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'hub' });
          }}
          className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại Thế giới
        </button>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
          Cài Đặt & Bảo Vệ Mắt
        </h1>
        <p className="text-base text-slate-600 font-semibold">
          Điều chỉnh cỡ chữ, chế độ dịu mắt, âm thanh và quản lý đồng bộ tiến độ học tập theo tài khoản Google của em.
        </p>
      </div>

      {/* Install App to Desktop / Home Screen */}
      <PWAInstallSection variant="settings" />

      {/* Reading Comfort & Font Size Settings */}
      <section className="quest-card p-6 space-y-5">
        <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
          Hiển thị & Bảo vệ mắt
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-100">
          <div className="space-y-0.5">
            <div className="text-base font-bold text-slate-900">Cỡ chữ toàn trang</div>
            <div className="text-sm font-medium text-slate-600">
              Chọn cỡ chữ lớn giúp học sinh đọc câu hỏi và đoạn văn thoải mái, không mỏi mắt.
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'normal', label: 'Vừa' },
                { id: 'large', label: 'Lớn (Khuyên dùng)' },
                { id: 'xlarge', label: 'Rất lớn' },
              ] as const
            ).map((opt) => {
              const currentScale = settings.fontScale || 'large';
              const active = currentScale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    updateSettings({ fontScale: opt.id });
                  }}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#0F1E3F] text-[#FCD34D] shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-100">
          <div className="space-y-0.5">
            <div className="text-base font-bold text-slate-900">Chế độ dịu mắt (Nền giấy ấm)</div>
            <div className="text-sm font-medium text-slate-600">
              Giảm ánh sáng chói khi học buổi tối hoặc luyện tập trong thời gian dài.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              updateSettings({ eyeComfort: !settings.eyeComfort });
            }}
            className={`btn-3d px-4 py-2 text-sm whitespace-nowrap ${
              settings.eyeComfort ? 'btn-3d-gold' : 'btn-3d-surface'
            }`}
          >
            {settings.eyeComfort ? 'Đang bật dịu mắt' : 'Ánh sáng ban ngày'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2">
          <div className="space-y-0.5">
            <div className="text-base font-bold text-slate-900">Giảm chuyển động</div>
            <div className="text-sm font-medium text-slate-600">
              Tắt hiệu ứng trôi nổi cho thiết bị cấu hình thấp hoặc mắt nhạy cảm.
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
            className={`btn-3d px-4 py-2 text-sm whitespace-nowrap ${
              settings.reducedMotion ? 'btn-3d-purple' : 'btn-3d-surface'
            }`}
          >
            {settings.reducedMotion ? 'Đã bật giảm chuyển động' : 'Bình thường'}
          </button>
        </div>
      </section>

      {/* Audio & Voice Settings */}
      <section className="quest-card p-6 space-y-5">
        <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
          Âm thanh & Giọng đọc Tiếng Anh
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-100">
          <div className="space-y-0.5">
            <div className="text-base font-bold text-slate-900">Âm thanh hiệu ứng học tập</div>
            <div className="text-sm font-medium text-slate-600">
              Âm thanh chúc mừng khi trả lời đúng và âm báo nhẹ nhàng khi cần thử lại.
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`btn-3d px-4 py-2 text-sm whitespace-nowrap ${
              settings.soundEnabled ? 'btn-3d-green' : 'btn-3d-surface'
            }`}
          >
            {settings.soundEnabled ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>

        <div className="space-y-2 py-2 border-b border-slate-100">
          <div className="flex items-center justify-between text-base font-bold text-slate-800">
            <label htmlFor="volume-slider">Âm lượng</label>
            <span className="tabular-nums text-[#0284C7]">{Math.round(settings.soundVolume * 100)}%</span>
          </div>
          <input
            id="volume-slider"
            type="range"
            min={0.1}
            max={1}
            step={0.1}
            value={settings.soundVolume}
            onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
            className="w-full accent-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-2">
          <div className="space-y-0.5">
            <div className="text-base font-bold text-slate-900">Giọng đọc Tiếng Anh ưu tiên</div>
            <div className="text-sm font-medium text-slate-600">
              Mặc định Anh – Anh (English UK) theo chuẩn Global Success, có thể đổi sang Anh – Mỹ.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                updateSettings({ voiceAccent: 'en-GB' });
                soundService.speakEnglish('Hello! Welcome to English Quest 4.');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                settings.voiceAccent === 'en-GB'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              English UK
            </button>
            <button
              type="button"
              onClick={() => {
                updateSettings({ voiceAccent: 'en-US' });
                soundService.speakEnglish('Hello! Welcome to English Quest 4.');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                settings.voiceAccent === 'en-US'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              English US
            </button>
            <button
              type="button"
              onClick={() => soundService.speakEnglish('Where are you from? I am from Viet Nam.')}
              className="w-11 h-11 rounded-xl bg-sky-100 text-[#0284C7] flex items-center justify-center cursor-pointer"
              title="Nghe thử giọng đọc"
              aria-label="Nghe thử giọng đọc"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Cloud Sync & Export / Import / Reset Progress */}
      <section className="quest-card p-6 space-y-5">
        <div>
          <h2 className="text-xl font-display font-extrabold text-slate-900">
            Đồng bộ tiến độ & Sao lưu dữ liệu
          </h2>
          <p className="text-sm font-semibold text-slate-600 mt-0.5">
            Tiến độ học tập (XP, Level, Vàng, Ngọc, 25 Part, Sổ lỗi sai, Huy hiệu, Nhân vật & Pet) được tách riêng theo từng tài khoản Google và tự động đồng bộ giữa các thiết bị đã đăng ký.
          </p>
        </div>

        {activeSyncEmail && (
          <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white border border-sky-200 flex items-center justify-center shrink-0">
                {cloudSyncState === 'offline' ? (
                  <CloudOff className="w-5 h-5 text-amber-600" />
                ) : (
                  <Cloud className="w-5 h-5 text-[#0284C7]" />
                )}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm font-extrabold text-slate-900 truncate">
                  Tài khoản đồng bộ: {activeSyncEmail}
                </div>
                <div className="text-xs font-semibold text-slate-600">
                  {cloudSyncState === 'syncing' || manualSyncing
                    ? 'Đang lưu tiến độ lên đám mây...'
                    : cloudSyncState === 'offline'
                      ? lastSyncError ||
                        'Mạng tạm gián đoạn — đã lưu trên máy và sẽ tự đồng bộ khi có mạng.'
                      : cloudSyncState === 'idle' && !lastCloudSyncedAtMs
                        ? 'Sẵn sàng đồng bộ tự động ngay khi em bắt đầu làm bài (hoặc bấm "Đồng bộ ngay").'
                        : `Đã đồng bộ tự động · Cập nhật gần nhất: ${formatSyncTime(lastCloudSyncedAtMs)}`}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={manualSyncing || cloudSyncState === 'syncing'}
              onClick={() => void handleManualCloudSync()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${manualSyncing || cloudSyncState === 'syncing' ? 'animate-spin' : ''}`}
              />
              <span>{manualSyncing ? 'Đang đồng bộ...' : 'Đồng bộ ngay'}</span>
            </button>
          </div>
        )}

        <p className="text-xs font-semibold text-slate-500">
          Tùy chọn sao lưu ngoại tuyến: em vẫn có thể xuất hoặc khôi phục tệp dự phòng JSON (tự động hỗ trợ dữ liệu Schema v1 → v{CURRENT_SCHEMA_VERSION}).
        </p>

        {statusMsg && (
          <div
            className={`p-3.5 rounded-2xl border-2 text-sm font-bold flex items-center gap-2 ${
              statusMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                : 'bg-rose-50 border-rose-400 text-rose-900'
            }`}
          >
            {statusMsg.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleExport} className="btn-3d btn-3d-sky px-5 py-2.5 text-sm">
            <Download className="w-4 h-4" />
            Xuất tiến độ (Export JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-3d btn-3d-purple px-5 py-2.5 text-sm"
          >
            <Upload className="w-4 h-4" />
            Nhập tiến độ (Import JSON)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="btn-3d btn-3d-surface px-5 py-2.5 text-sm text-rose-600 border-rose-200 hover:border-rose-400"
          >
            <Trash2 className="w-4 h-4" />
            Xóa toàn bộ tiến độ
          </button>
        </div>
      </section>

      {/* Explicit Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full quest-card p-6 space-y-4">
            <h3 className="text-xl font-display font-extrabold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Xác nhận xóa toàn bộ tiến độ?
            </h3>
            <p className="text-sm font-semibold text-slate-600">
              Thao tác này sẽ đưa XP, Level, tiến độ 25 Part và Sổ tay câu sai về trạng thái ban đầu. Bạn nên xuất file JSON sao lưu trước khi xóa.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="btn-3d btn-3d-surface px-4 py-2 text-sm"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setShowResetConfirm(false);
                  setStatusMsg({ type: 'ok', text: 'Đã đặt lại toàn bộ tiến độ học tập về ban đầu.' });
                }}
                className="btn-3d px-4 py-2 text-sm bg-rose-600 text-white shadow-[0_4px_0_#9F1239]"
              >
                Đồng ý xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
