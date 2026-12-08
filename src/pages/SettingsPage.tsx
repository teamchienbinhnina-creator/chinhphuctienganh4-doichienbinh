import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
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
import { soundService } from '../services/soundService';

interface SettingsPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const {
    progress,
    settings,
    storageEngine,
    updateSettings,
    importFullProgress,
    resetAllProgress,
  } = useGame();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleExport = () => {
    soundService.playClick();
    const jsonText = buildExportBackupPayload(progress, settings);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-quest-4-progress-${new Date().toISOString().slice(0, 10)}.json`;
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
          Quay lại Adventure Hub
        </button>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
          Cài Đặt & Quản Lý Dữ Liệu Học Tập
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-semibold">
          Website không yêu cầu đăng nhập và không thu thập thông tin cá nhân. Toàn bộ tiến độ lưu cục bộ trên máy ({storageEngine} · Schema v{CURRENT_SCHEMA_VERSION}).
        </p>
      </div>

      {/* Audio & Accessibility Settings */}
      <section className="quest-card p-6 space-y-5">
        <h2 className="text-xl font-display font-extrabold text-slate-900">
          Âm thanh, Giọng đọc & Trải nghiệm
        </h2>

        <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-100">
          <div>
            <div className="font-bold text-slate-900">Âm thanh hiệu ứng game</div>
            <div className="text-xs font-semibold text-slate-500">
              Âm thanh chúc mừng khi trả lời đúng và âm báo nhẹ nhàng khi sai.
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`btn-3d px-4 py-2 text-sm ${
              settings.soundEnabled ? 'btn-3d-green' : 'btn-3d-surface'
            }`}
          >
            {settings.soundEnabled ? 'Đang bật' : 'Đang tắt'}
          </button>
        </div>

        <div className="space-y-2 py-2 border-b border-slate-100">
          <div className="flex items-center justify-between text-sm font-bold text-slate-800">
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

        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-slate-100">
          <div>
            <div className="font-bold text-slate-900">Giọng đọc Tiếng Anh ưu tiên</div>
            <div className="text-xs font-semibold text-slate-500">
              Mặc định English UK (Anh – Anh) theo chuẩn Global Success, có thể đổi sang English US.
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                updateSettings({ voiceAccent: 'en-GB' });
                soundService.speakEnglish('Hello! Welcome to English Quest 4.');
              }}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer ${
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
              className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer ${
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
              className="w-10 h-10 rounded-xl bg-sky-100 text-[#0284C7] flex items-center justify-center cursor-pointer"
              title="Nghe thử giọng đọc"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 py-2">
          <div>
            <div className="font-bold text-slate-900">Giảm chuyển động (Reduced Motion)</div>
            <div className="text-xs font-semibold text-slate-500">
              Tắt hiệu ứng trôi nổi và chuyển động mạnh cho thiết bị yếu hoặc mắt nhạy cảm.
            </div>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ reducedMotion: !settings.reducedMotion })}
            className={`btn-3d px-4 py-2 text-sm ${
              settings.reducedMotion ? 'btn-3d-purple' : 'btn-3d-surface'
            }`}
          >
            {settings.reducedMotion ? 'Đã bật giảm chuyển động' : 'Bình thường'}
          </button>
        </div>
      </section>

      {/* Export / Import / Reset Progress */}
      <section className="quest-card p-6 space-y-5">
        <div>
          <h2 className="text-xl font-display font-extrabold text-slate-900">
            Sao lưu & Khôi phục tiến độ (JSON)
          </h2>
          <p className="text-sm font-semibold text-slate-600 mt-0.5">
            Chuyển tiến độ học tập (XP, Level, Vàng, Ngọc, 25 Part, Huy hiệu, Túi đồ, Nhân vật & Pet) giữa các thiết bị bằng file JSON. Hỗ trợ tự động nâng cấp dữ liệu từ Schema v1 lên v{CURRENT_SCHEMA_VERSION} mà không mất tiến độ cũ.
          </p>
        </div>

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
