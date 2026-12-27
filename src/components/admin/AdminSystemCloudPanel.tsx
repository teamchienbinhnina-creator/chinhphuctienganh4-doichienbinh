import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CloudUpload,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Wrench,
} from 'lucide-react';
import {
  FIRESTORE_FREE_TIER_LIMITS,
  getLocalPendingQuotaDelta,
  getNextQuotaResetInfo,
} from '../../services/quotaTrackerService';
import { readCachedQuotaHistory } from '../../services/studentCacheService';
import { AdminQuotaMonitorCard } from './AdminQuotaMonitorCard';
import { AdminStudentSessionQuotaTable } from './AdminStudentSessionQuotaTable';
import { BrowserFirestoreProfilerPanel } from './BrowserFirestoreProfilerPanel';

interface AdminSystemCloudPanelProps {
  contentVersion: number;
  bundleChunkCount: number;
  activeStudentCount: number;
  pendingBundleCount: number;
  publishingCache: boolean;
  refreshingCloud: boolean;
  cacheMessage: string | null;
  onPublishCache: () => Promise<void>;
  onRefreshFromCloud: () => Promise<void>;
}

const EST_WRITE_UNITS_PER_ACTIVE_STUDENT = 58;

export const AdminSystemCloudPanel: React.FC<AdminSystemCloudPanelProps> = ({
  contentVersion,
  bundleChunkCount,
  activeStudentCount,
  pendingBundleCount,
  publishingCache,
  refreshingCloud,
  cacheMessage,
  onPublishCache,
  onRefreshFromCloud,
}) => {
  const [viewMode, setViewMode] = useState<'basic' | 'advanced'>('basic');
  const [confirmReloadOpen, setConfirmReloadOpen] = useState(false);

  const summary = useMemo(() => {
    const resetInfo = getNextQuotaResetInfo();
    const cachedHistory = readCachedQuotaHistory() || [];
    const localPending = getLocalPendingQuotaDelta();
    const todayRow = cachedHistory.find((r) => r.dateKey === resetInfo.pacificDateKey);
    const sameDayPending = localPending.dateKey === resetInfo.pacificDateKey ? localPending : null;

    const readUnits = (todayRow?.readUnits ?? 0) + (sameDayPending?.readUnits ?? 0);
    const writeUnits = (todayRow?.writeUnits ?? 0) + (sameDayPending?.writeUnits ?? 0);
    const realtimeUnits = (todayRow?.realtimeUnits ?? 0) + (sameDayPending?.realtimeUnits ?? 0);

    const readPct = Math.min(100, (readUnits / FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay) * 100);
    const writePct = Math.min(100, (writeUnits / FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay) * 100);
    const realtimePct = Math.min(
      100,
      (realtimeUnits / FIRESTORE_FREE_TIER_LIMITS.realtimeUnitsPerDay) * 100
    );
    const maxPct = Math.max(readPct, writePct, realtimePct);
    const maxSafeDailyStudents = Math.floor(
      (FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay * 0.85) / EST_WRITE_UNITS_PER_ACTIVE_STUDENT
    );

    const status =
      maxPct >= 85
        ? {
            label: 'Sắp chạm ngưỡng hôm nay',
            desc: 'Mức sử dụng gói miễn phí hôm nay đã cao. Nên hạn chế xuất bản câu hỏi lặp lại cho đến giờ đặt lại.',
            toneClass: 'bg-rose-50 border-rose-200 text-rose-900',
            barClass: 'bg-rose-500',
            textClass: 'text-rose-700',
          }
        : maxPct >= 65
        ? {
            label: 'Cần chú ý nhẹ',
            desc: 'Hệ thống vẫn vận hành ổn định, hạn mức miễn phí hôm nay đang ở mức trung bình khá.',
            toneClass: 'bg-amber-50 border-amber-200 text-amber-950',
            barClass: 'bg-amber-500',
            textClass: 'text-amber-700',
          }
        : {
            label: 'Hoạt động an toàn',
            desc: 'Hạn mức miễn phí còn rất rộng rãi. Lớp học đang vận hành mượt mà với bộ nhớ đệm tiết kiệm.',
            toneClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
            barClass: 'bg-emerald-500',
            textClass: 'text-emerald-700',
          };

    return {
      resetInfo,
      readPct,
      writePct,
      maxPct,
      maxSafeDailyStudents,
      status,
    };
  }, [cacheMessage, publishingCache, refreshingCloud]);

  return (
    <div className="space-y-5">
      {/* Mode Switch Header */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-[#0284C7] shrink-0" />
            <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
              Hệ thống &amp; Hạn mức Cloud
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            Theo dõi sức khỏe máy chủ miễn phí và xuất bản câu hỏi mới lên web học sinh.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chế độ xem hệ thống"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 self-start sm:self-center shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'basic'}
            onClick={() => setViewMode('basic')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              viewMode === 'basic'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Chế độ Cơ bản</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'advanced'}
            onClick={() => setViewMode('advanced')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              viewMode === 'advanced'
                ? 'bg-[#0F1E3F] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5 shrink-0" />
            <span>Kỹ thuật chuyên sâu</span>
          </button>
        </div>
      </div>

      {/* BASIC MODE (Teacher / Non-Technical Friendly) */}
      {viewMode === 'basic' && (
        <div className="space-y-5">
          {/* Health Status Overview Card */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-5">
            <div className={`rounded-xl border px-4 py-3.5 flex items-start gap-3 ${summary.status.toneClass}`}>
              {summary.maxPct >= 65 ? (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5 min-w-0">
                <div className="text-sm sm:text-base font-display font-extrabold">
                  Trạng thái hôm nay: {summary.status.label}
                </div>
                <p className="text-xs sm:text-sm font-medium opacity-90 leading-relaxed">
                  {summary.status.desc}
                </p>
              </div>
            </div>

            {/* Clean 2-bar simple progress meters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800">
                  <span>Hạn mức Đọc miễn phí hôm nay</span>
                  <span className={`tabular-nums ${summary.status.textClass}`}>
                    {summary.readPct < 0.1 && summary.readPct > 0 ? '< 0.1%' : `${summary.readPct.toFixed(1)}%`}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${summary.status.barClass}`}
                    style={{ width: `${Math.max(summary.readPct > 0 ? 2 : 0, summary.readPct)}%` }}
                  />
                </div>
                <p className="text-xs font-medium text-slate-500">
                  Dùng khi học sinh đăng nhập và tải bài học mới.
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-800">
                  <span>Hạn mức Lưu tiến độ miễn phí hôm nay</span>
                  <span className={`tabular-nums ${summary.status.textClass}`}>
                    {summary.writePct < 0.1 && summary.writePct > 0 ? '< 0.1%' : `${summary.writePct.toFixed(1)}%`}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${summary.status.barClass}`}
                    style={{ width: `${Math.max(summary.writePct > 0 ? 2 : 0, summary.writePct)}%` }}
                  />
                </div>
                <p className="text-xs font-medium text-slate-500">
                  Dùng khi học sinh nộp bài, lưu điểm và cập nhật xếp hạng.
                </p>
              </div>
            </div>

            {/* Plain-language operational facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs sm:text-sm">
              <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Giờ đặt lại hạn mức mỗi ngày</span>
                </div>
                <div className="font-extrabold text-slate-900 tabular-nums">
                  {summary.resetInfo.resetTimeVietnamLabel} (còn {summary.resetInfo.hoursRemaining}g{' '}
                  {summary.resetInfo.minutesRemaining}p)
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-500">
                  Sức tải an toàn gói miễn phí
                </div>
                <div className="font-extrabold text-slate-900 tabular-nums">
                  ~{summary.maxSafeDailyStudents} học sinh/ngày (150–250 cùng lúc)
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 p-3.5 space-y-0.5">
                <div className="text-xs font-semibold text-slate-500">
                  Số học sinh đang hoạt động
                </div>
                <div className="font-extrabold text-slate-900 tabular-nums">
                  {activeStudentCount} tài khoản được duyệt
                </div>
              </div>
            </div>
          </div>

          {/* Primary Simple Action Card: Publish Question Bundle */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-sm sm:text-base font-display font-extrabold text-slate-900">
                Xuất bản câu hỏi mới lên web học sinh
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                Sau khi thêm hoặc sửa nhiều câu hỏi, hệ thống sẽ tự động gom và cập nhật cho học
                sinh. Bạn cũng có thể bấm nút bên phải để xuất bản ngay lập tức (chỉ gửi phần vừa
                sửa, rất tiết kiệm hạn mức).
              </p>
              <div className="text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                Phiên bản học liệu hiện tại: v{contentVersion} · {bundleChunkCount} gói nén
                {pendingBundleCount > 0 && (
                  <span className="text-[#0369A1] font-bold">
                    {' '}
                    · Đang chờ xuất bản {pendingBundleCount} thay đổi
                  </span>
                )}
              </div>
              {cacheMessage && (
                <div className="text-xs font-bold text-emerald-700 pt-1">{cacheMessage}</div>
              )}
            </div>

            <button
              type="button"
              disabled={publishingCache}
              onClick={() => void onPublishCache()}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
            >
              <CloudUpload className={`w-4 h-4 shrink-0 ${publishingCache ? 'animate-pulse' : ''}`} />
              <span>
                {publishingCache ? 'Đang xuất bản...' : 'Xuất bản câu hỏi mới cho học sinh'}
              </span>
            </button>
          </div>

          {/* Link to Advanced Technical Tools */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-medium text-slate-600">
              Cần kiểm tra chi tiết số lượt đọc/ghi theo từng phiên học sinh, lịch sử 7 ngày hoặc
              đo trực tiếp trên trình duyệt?
            </div>
            <button
              type="button"
              onClick={() => setViewMode('advanced')}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 shrink-0" />
              <span>Mở chế độ Kỹ thuật chuyên sâu</span>
            </button>
          </div>
        </div>
      )}

      {/* ADVANCED TECHNICAL MODE */}
      {viewMode === 'advanced' && (
        <div className="space-y-5">
          {/* Full Quota Monitor Card */}
          <AdminQuotaMonitorCard
            contentVersion={contentVersion}
            bundleChunkCount={bundleChunkCount}
            activeStudentCount={activeStudentCount}
            publishingCache={publishingCache}
            cacheMessage={cacheMessage}
            onPublishCache={onPublishCache}
          />

          {/* Per-Student Session Read/Write Stats Table */}
          <AdminStudentSessionQuotaTable />

          {/* Browser Firestore Profiler (0 Cloud cost) */}
          <BrowserFirestoreProfilerPanel />

          {/* Safe Guarded "Reload Original Data From Cloud" Card */}
          <div className="rounded-2xl bg-white border border-amber-200/90 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 text-sm font-display font-extrabold text-slate-900">
                <RefreshCw className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Tải lại toàn bộ dữ liệu gốc từ máy chủ (Chỉ dùng khi cần)</span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                Chỉ dùng thao tác này khi có 2 quản trị viên sửa song song và bạn nghi ngờ dữ liệu
                trên máy chưa khớp với máy chủ. Thao tác này sẽ đọc lại danh sách học sinh, cấu hình
                và câu hỏi từ Cloud.
              </p>
            </div>

            {!confirmReloadOpen ? (
              <button
                type="button"
                disabled={refreshingCloud}
                onClick={() => setConfirmReloadOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 shrink-0 ${refreshingCloud ? 'animate-spin' : ''}`} />
                <span>{refreshingCloud ? 'Đang tải lại...' : 'Tải lại dữ liệu gốc'}</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="text-xs font-bold text-amber-900">Xác nhận tải từ Cloud?</span>
                <button
                  type="button"
                  disabled={refreshingCloud}
                  onClick={async () => {
                    setConfirmReloadOpen(false);
                    await onRefreshFromCloud();
                  }}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap disabled:opacity-60"
                >
                  Đồng ý tải lại
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReloadOpen(false)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
