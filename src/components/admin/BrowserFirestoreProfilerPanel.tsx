import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  HardDrive,
  Image as ImageIcon,
  Layers,
  Microscope,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { useAdmin } from '../../game-engine/AdminContext';
import { PUBLISHED_BUNDLE_SCHEMA_VERSION } from '../../services/adminFirestoreService';
import { getFirestoreSdkCacheMode } from '../../services/firebase';
import { readPublishedBundleHashes } from '../../services/studentCacheService';
import {
  formatBrowserProfilerReportText,
  getBrowserProfilerReport,
  resetBrowserProfiler,
  subscribeBrowserProfiler,
  type BrowserOpGroup,
  type BrowserProfilerReport,
} from '../../services/quotaTrackerService';

function formatTimeHms(ms: number): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toTimeString().slice(0, 8);
  }
}

function formatNum(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString('vi-VN');
}

function formatKiB(bytes: number): string {
  if (bytes <= 0) return '0';
  const kib = bytes / 1024;
  return kib < 1 ? '< 1' : kib >= 100 ? Math.round(kib).toLocaleString('vi-VN') : kib.toFixed(1);
}

type EventFilterMode = 'all' | 'cloud' | 'cache' | 'anomaly';

export const BrowserFirestoreProfilerPanel: React.FC = () => {
  const { adminQuestions, siteConfig } = useAdmin();
  const [report, setReport] = useState<BrowserProfilerReport>(() => getBrowserProfilerReport());
  const [showLog, setShowLog] = useState(false);
  const [eventMode, setEventMode] = useState<EventFilterMode>('all');
  const [selectedGroup, setSelectedGroup] = useState<BrowserOpGroup | 'all'>('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReport(getBrowserProfilerReport());
    const unsub = subscribeBrowserProfiler(() => {
      setReport(getBrowserProfilerReport());
    });
    return unsub;
  }, []);

  const sdkCacheMode = getFirestoreSdkCacheMode();
  const sdkCacheLabel =
    sdkCacheMode === 'persistent-multi-tab'
      ? 'IndexedDB Đa tab (Persistent)'
      : sdkCacheMode === 'memory-fallback'
        ? 'Bộ nhớ RAM (Chế độ Ẩn danh)'
        : 'Mặc định SDK';

  // Zero-cost local diagnostic of loaded custom questions (detects heavy Base64 images & v1 legacy bundle)
  const payloadHealth = useMemo(() => {
    const safeQuestions = Array.isArray(adminQuestions) ? adminQuestions : [];
    const hiddenSet = new Set(
      Array.isArray(siteConfig?.hiddenQuestionIds) ? siteConfig.hiddenQuestionIds : []
    );
    const deletedSet = new Set(
      Array.isArray(siteConfig?.deletedQuestionIds) ? siteConfig.deletedQuestionIds : []
    );
    let visibleCount = 0;
    let hiddenCount = 0;
    let base64QuestionCount = 0;
    let base64TotalBytes = 0;
    let estCompactTextBytes = 0;

    for (const q of safeQuestions) {
      if (!q || typeof q.id !== 'string') continue;
      const isVisible = !q.isHidden && !hiddenSet.has(q.id) && !deletedSet.has(q.id);
      if (isVisible) {
        visibleCount += 1;
        let optionsLen = 0;
        if (q.options) {
          try {
            optionsLen = JSON.stringify(q.options).length;
          } catch {
            optionsLen = 120;
          }
        }
        estCompactTextBytes +=
          (q.questionText?.length || 0) +
          (q.explanationVi?.length || 0) +
          (q.instruction?.length || 0) +
          (q.audioScript?.length || 0) +
          optionsLen +
          140;
      } else {
        hiddenCount += 1;
      }

      if (Array.isArray(q.imageAssets) && q.imageAssets.length > 0) {
        let qBase64 = 0;
        for (const asset of q.imageAssets) {
          if (typeof asset === 'string' && asset.startsWith('data:image/')) {
            qBase64 += asset.length;
          }
        }
        if (qBase64 > 0) {
          base64QuestionCount += 1;
          base64TotalBytes += qBase64;
        }
      }
    }

    const savedHashes = readPublishedBundleHashes();
    const isV2Compacted = savedHashes?.schemaVersion === PUBLISHED_BUNDLE_SCHEMA_VERSION;
    const estTotalBundleBytes = estCompactTextBytes + base64TotalBytes;
    const chunkCount = siteConfig?.bundleChunkCount || 0;
    const estReadUnitsPerNewStudent = Math.max(
      chunkCount || 1,
      Math.ceil(estTotalBundleBytes / 4096) + chunkCount
    );

    return {
      visibleCount,
      hiddenCount,
      base64QuestionCount,
      base64TotalBytes,
      estTotalBundleBytes,
      estReadUnitsPerNewStudent,
      isV2Compacted,
    };
  }, [
    adminQuestions,
    siteConfig?.hiddenQuestionIds,
    siteConfig?.deletedQuestionIds,
    siteConfig?.bundleChunkCount,
  ]);

  const sortedGroups = useMemo(() => {
    const rank = (status: 'normal' | 'warning' | 'anomaly') =>
      status === 'anomaly' ? 0 : status === 'warning' ? 1 : 2;
    return [...report.groups].sort((a, b) => {
      const rDiff = rank(a.status) - rank(b.status);
      if (rDiff !== 0) return rDiff;
      const unitsDiff = b.readUnits + b.writeUnits - (a.readUnits + a.writeUnits);
      if (unitsDiff !== 0) return unitsDiff;
      return b.cloudCalls + b.cacheHits - (a.cloudCalls + a.cacheHits);
    });
  }, [report.groups]);

  const filteredEvents = useMemo(() => {
    return report.events.filter((ev) => {
      if (selectedGroup !== 'all' && ev.group !== selectedGroup) return false;
      if (eventMode === 'cloud' && ev.kind === 'CACHE_HIT') return false;
      if (eventMode === 'cache' && ev.kind !== 'CACHE_HIT') return false;
      if (eventMode === 'anomaly' && !ev.anomalyReason) return false;
      return true;
    });
  }, [report.events, selectedGroup, eventMode]);

  const groupLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const g of report.groups) {
      map[g.group] = g.labelVi;
    }
    return map;
  }, [report.groups]);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(formatBrowserProfilerReportText(report));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleReset = () => {
    resetBrowserProfiler();
    setSelectedGroup('all');
    setEventMode('all');
  };

  const hasAnomalies = report.anomalies.length > 0;
  const anomalyCount = report.anomalies.filter((a) => a.severity === 'anomaly').length;
  const warningCount = report.anomalies.filter((a) => a.severity === 'warning').length;

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header Row */}
      <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Microscope className="w-4 h-4 text-[#0284C7] shrink-0" />
            <h2 className="text-sm sm:text-base font-display font-extrabold text-slate-900">
              Chi tiết Đọc/Ghi Trực tiếp trên Trình duyệt (Đo từng nhóm chức năng)
            </h2>
            <span
              className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${
                anomalyCount > 0
                  ? 'bg-rose-100 text-rose-800 border-rose-200'
                  : warningCount > 0
                    ? 'bg-amber-100 text-amber-900 border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              {anomalyCount > 0
                ? `${anomalyCount} bất thường`
                : warningCount > 0
                  ? `${warningCount} cảnh báo sớm`
                  : 'Ổn định'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-emerald-600" />
              Cache SDK: <strong className="text-slate-700">{sdkCacheLabel}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Mốc đo từ: <strong className="text-slate-700">{formatTimeHms(report.startedAtMs)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-emerald-700 font-semibold">
              Đo cục bộ (0 lượt đọc/ghi Cloud)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Đặt lại mốc đo (0)</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyReport()}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Sao chép báo cáo</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Top 4 Live Browser Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5">
            <div className="text-[11px] font-bold text-slate-500">Gọi Cloud phiên này</div>
            <div className="mt-1 text-xl font-display font-extrabold text-slate-900 tabular-nums">
              {formatNum(report.totalCloudCalls)}{' '}
              <span className="text-xs font-semibold text-slate-500">lượt</span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
              Tổng dung lượng ~{formatKiB(report.totalBytes)} KiB
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3.5">
            <div className="text-[11px] font-bold text-emerald-800">Trúng Cache (0 lượt đọc)</div>
            <div className="mt-1 text-xl font-display font-extrabold text-emerald-900 tabular-nums">
              {formatNum(report.totalCacheHits)}{' '}
              <span className="text-xs font-bold text-emerald-700">
                ({report.cacheHitRatePct !== null ? `${report.cacheHitRatePct}%` : '—'})
              </span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-emerald-800/80">
              IndexedDB + LocalStorage + RAM
            </div>
          </div>

          <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3.5">
            <div className="text-[11px] font-bold text-sky-900">Read Units đo được</div>
            <div className="mt-1 text-xl font-display font-extrabold text-sky-950 tabular-nums">
              {formatNum(report.totalReadUnits)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-sky-800/80">
              Đơn vị 4 KiB trên trình duyệt này
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5">
            <div className="text-[11px] font-bold text-amber-900">Write Units đo được</div>
            <div className="mt-1 text-xl font-display font-extrabold text-amber-950 tabular-nums">
              {formatNum(report.totalWriteUnits)}
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-amber-900/80">
              Đơn vị 1 KiB trên trình duyệt này
            </div>
          </div>
        </div>

        {/* Early Anomaly Detection Strip */}
        {hasAnomalies ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Phát hiện {report.anomalies.length} điểm cần chú ý / tiêu thụ bất thường</span>
            </div>
            <ul className="space-y-1.5 text-xs text-rose-950">
              {report.anomalies.map((item, idx) => (
                <li key={`${item.group}-${idx}`} className="flex items-start gap-2 leading-relaxed">
                  <AlertTriangle
                    className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                      item.severity === 'anomaly' ? 'text-rose-600' : 'text-amber-600'
                    }`}
                  />
                  <span>
                    <strong>[{item.labelVi}]</strong> {item.reasonVi}{' '}
                    <span className="text-slate-700">→ {item.actionVi}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-emerald-900">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Chưa phát hiện điểm tiêu thụ bất thường nào. Bấm <strong>Đặt lại mốc đo (0)</strong>{' '}
                rồi thao tác thử 1 chức năng (tải lại trang, đổi khối, sửa câu hỏi...) để đo chính xác chi phí.
              </span>
            </span>
          </div>
        )}

        {/* Zero-cost Local Bundle Payload & Base64 Diagnostic */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-700">
            <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
              <Layers className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>
                Gói dữ liệu cục bộ:{' '}
                <strong className="tabular-nums">{formatNum(payloadHealth.visibleCount)}</strong> câu hiển thị
                {payloadHealth.hiddenCount > 0 ? ` · ${formatNum(payloadHealth.hiddenCount)} câu ẩn` : ''}
              </span>
            </span>
            <span className="tabular-nums">
              Ước tính sau nén:{' '}
              <strong className="text-slate-900">~{formatKiB(payloadHealth.estTotalBundleBytes)} KiB</strong>{' '}
              <span className="text-slate-500">
                (~{formatNum(payloadHealth.estReadUnitsPerNewStudent)} Read Units cho HS tải lần đầu, 0 lượt ở các lần sau)
              </span>
            </span>
            {payloadHealth.base64QuestionCount > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-800 font-semibold tabular-nums">
                <ImageIcon className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {formatNum(payloadHealth.base64QuestionCount)} câu có ảnh Base64 (~{formatKiB(payloadHealth.base64TotalBytes)} KiB)
                </span>
              </span>
            )}
          </div>
          <div className="shrink-0">
            {payloadHealth.isV2Compacted ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 text-[11px] font-extrabold">
                Đã nén v2 (phân vùng Khối/Unit)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-extrabold">
                Bấm “Đồng bộ gói dữ liệu” 1 lần để nén gọn v2
              </span>
            )}
          </div>
        </div>

        {/* Per-Feature Group Table (8 Functional Groups) */}
        <div className="rounded-xl border border-slate-200/80 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-800">
              Bảng đo trực tiếp theo 8 nhóm chức năng (nhấn vào 1 dòng để lọc nhật ký)
            </span>
            {selectedGroup !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedGroup('all')}
                className="text-[11px] font-extrabold text-[#0369A1] hover:underline cursor-pointer"
              >
                Đang lọc: {groupLabelMap[selectedGroup]} · Xem tất cả
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200/70 text-slate-500 bg-white">
                  <th className="py-2 px-3 font-bold">Nhóm chức năng</th>
                  <th className="py-2 px-3 font-bold text-right">Gọi Cloud</th>
                  <th className="py-2 px-3 font-bold text-right">Trúng Cache</th>
                  <th className="py-2 px-3 font-bold text-right">Tỷ lệ Cache</th>
                  <th className="py-2 px-3 font-bold text-right">Read Units</th>
                  <th className="py-2 px-3 font-bold text-right">Write Units</th>
                  <th className="py-2 px-3 font-bold text-right">~KiB</th>
                  <th className="py-2 px-3 font-bold text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedGroups.map((g) => {
                  const isSelected = selectedGroup === g.group;
                  const statusBadge =
                    g.status === 'anomaly'
                      ? 'bg-rose-100 text-rose-800 border-rose-200'
                      : g.status === 'warning'
                        ? 'bg-amber-100 text-amber-900 border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  const statusText =
                    g.status === 'anomaly'
                      ? 'Bất thường'
                      : g.status === 'warning'
                        ? 'Cần lưu ý'
                        : 'Bình thường';

                  return (
                    <tr
                      key={g.group}
                      onClick={() => {
                        setSelectedGroup((prev) => (prev === g.group ? 'all' : g.group));
                        setShowLog(true);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-sky-50/80'
                          : g.status === 'anomaly'
                            ? 'bg-rose-50/40 hover:bg-rose-50/70'
                            : 'bg-white hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900">{g.labelVi}</div>
                        <div className="text-[11px] font-medium text-slate-500">
                          {g.collectionHint}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-800 tabular-nums">
                        {formatNum(g.cloudCalls)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-emerald-700 tabular-nums">
                        {formatNum(g.cacheHits)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-700 tabular-nums">
                        {g.cacheHitRatePct !== null ? `${g.cacheHitRatePct}%` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-sky-900 tabular-nums">
                        {formatNum(g.readUnits)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-amber-900 tabular-nums">
                        {formatNum(g.writeUnits)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-600 tabular-nums">
                        {formatKiB(g.bytes)}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 rounded border text-[10px] font-extrabold ${statusBadge}`}
                        >
                          {statusText}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expandable Live Event Log */}
        <div>
          <button
            type="button"
            onClick={() => setShowLog((prev) => !prev)}
            className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 text-xs font-bold text-slate-700 flex items-center justify-between cursor-pointer transition-colors"
          >
            <span>
              Nhật ký từng lượt đọc/ghi trên trình duyệt ({filteredEvents.length}/{report.events.length}{' '}
              sự kiện gần nhất)
            </span>
            {showLog ? (
              <ChevronUp className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {showLog && (
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all' as const, label: 'Tất cả' },
                    { id: 'cloud' as const, label: 'Chỉ gọi Cloud' },
                    { id: 'cache' as const, label: 'Chỉ trúng Cache' },
                    { id: 'anomaly' as const, label: 'Chỉ bất thường' },
                  ]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEventMode(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                      eventMode === tab.id
                        ? 'bg-[#0F1E3F] text-white border-[#0F1E3F]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {filteredEvents.length === 0 ? (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 px-4 py-5 text-center text-xs font-medium text-slate-500">
                  Chưa có sự kiện nào khớp bộ lọc trong phiên đo này.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200/80 overflow-hidden max-h-72 overflow-y-auto">
                  <table className="w-full text-[11.5px] text-left">
                    <thead className="sticky top-0 bg-slate-50 border-b border-slate-200/80 text-slate-500">
                      <tr>
                        <th className="py-1.5 px-3 font-bold">Giờ</th>
                        <th className="py-1.5 px-3 font-bold">Loại</th>
                        <th className="py-1.5 px-3 font-bold">Nhóm chức năng</th>
                        <th className="py-1.5 px-3 font-bold">Thao tác &amp; Tài liệu</th>
                        <th className="py-1.5 px-3 font-bold text-right">Đọc / Ghi</th>
                        <th className="py-1.5 px-3 font-bold text-right">~KiB</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredEvents.slice(0, 60).map((ev) => {
                        const kindTone =
                          ev.kind === 'CACHE_HIT'
                            ? 'bg-emerald-100 text-emerald-800'
                            : ev.kind === 'WRITE'
                              ? 'bg-amber-100 text-amber-900'
                              : ev.kind === 'READ_WRITE'
                                ? 'bg-purple-100 text-purple-900'
                                : 'bg-sky-100 text-sky-900';
                        const kindLabel =
                          ev.kind === 'CACHE_HIT'
                            ? 'CACHE'
                            : ev.kind === 'READ_WRITE'
                              ? 'ĐỌC+GHI'
                              : ev.kind === 'WRITE'
                                ? 'GHI'
                                : 'ĐỌC';
                        return (
                          <tr
                            key={ev.id}
                            className={ev.anomalyReason ? 'bg-rose-50/60' : 'hover:bg-slate-50/60'}
                          >
                            <td className="py-1.5 px-3 font-mono text-slate-500 whitespace-nowrap tabular-nums">
                              {formatTimeHms(ev.atMs)}
                            </td>
                            <td className="py-1.5 px-3 whitespace-nowrap">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-extrabold ${kindTone}`}
                              >
                                {kindLabel}
                              </span>
                            </td>
                            <td className="py-1.5 px-3 font-bold text-slate-800 whitespace-nowrap">
                              {groupLabelMap[ev.group] || ev.group}
                            </td>
                            <td className="py-1.5 px-3 text-slate-700">
                              <span className="font-semibold text-slate-900">{ev.op}</span>{' '}
                              <span className="text-slate-500 break-all">{ev.target}</span>
                              {ev.anomalyReason && (
                                <div className="text-[10.5px] font-bold text-rose-700 mt-0.5">
                                  ⚠ {ev.anomalyReason}
                                </div>
                              )}
                            </td>
                            <td className="py-1.5 px-3 text-right font-bold tabular-nums whitespace-nowrap">
                              {ev.kind === 'CACHE_HIT' ? (
                                <span className="text-emerald-700">0 / 0</span>
                              ) : (
                                <>
                                  <span className="text-sky-800">{ev.readUnits}</span>
                                  <span className="text-slate-300 mx-0.5">/</span>
                                  <span className="text-amber-800">{ev.writeUnits}</span>
                                </>
                              )}
                            </td>
                            <td className="py-1.5 px-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                              {ev.kind === 'CACHE_HIT' ? '0' : formatKiB(ev.bytes)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
