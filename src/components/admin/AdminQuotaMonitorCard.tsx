import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Database,
  ExternalLink,
  Gauge,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import firebaseConfig from '../../../firebase-applet-config.json';
import { getFirestoreSdkCacheMode } from '../../services/firebase';
import {
  fetchDailyQuotaHistory,
  FIRESTORE_FREE_TIER_LIMITS,
  flushQuotaStatsNow,
  getLocalPendingQuotaDelta,
  getNextQuotaResetInfo,
  type DailyQuotaSnapshot,
} from '../../services/quotaTrackerService';
import {
  readCachedQuotaHistory,
  writeCachedQuotaHistory,
} from '../../services/studentCacheService';

interface AdminQuotaMonitorCardProps {
  contentVersion: number;
  bundleChunkCount: number;
  activeStudentCount: number;
  publishingCache: boolean;
  cacheMessage: string | null;
  onPublishCache: () => Promise<void>;
}

const FORECAST_PRESETS = [100, 250, 450, 550] as const;

// Measured average Enterprise units per active student (45-min daily study session) after full quota optimization:
// - Reads: ~6 units (120m config + incremental per-chunk IndexedDB bundle + 18m/20m session check + 45m progress cache + 0 rule-level admin reads for students)
// - Writes: ~22 units (compact ~4–6 KiB progress doc batched every 5m + quiz finish + 90s write-gap + 25m lease + 30m jittered telemetry + circuit breaker)
const EST_READ_UNITS_PER_ACTIVE_STUDENT = 6;
const EST_WRITE_UNITS_PER_ACTIVE_STUDENT = 22;
const SAFE_CONCURRENT_STUDENTS_LABEL = '300 – 500 HS học cùng lúc';

function formatNumberVi(n: number): string {
  return Math.max(0, Math.round(n)).toLocaleString('vi-VN');
}

function getUsageTone(pct: number): {
  label: string;
  badgeClass: string;
  barClass: string;
  textClass: string;
} {
  if (pct >= 85) {
    return {
      label: 'Gần chạm trần',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
      barClass: 'bg-rose-500',
      textClass: 'text-rose-700',
    };
  }
  if (pct >= 65) {
    return {
      label: 'Cần lưu ý',
      badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
      barClass: 'bg-amber-500',
      textClass: 'text-amber-700',
    };
  }
  return {
    label: 'An toàn',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    barClass: 'bg-emerald-500',
    textClass: 'text-emerald-700',
  };
}

function formatDateKeyVi(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const AdminQuotaMonitorCard: React.FC<AdminQuotaMonitorCardProps> = ({
  contentVersion,
  bundleChunkCount,
  activeStudentCount,
  publishingCache,
  cacheMessage,
  onPublishCache,
}) => {
  const [history, setHistory] = useState<DailyQuotaSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshedAtMs, setLastRefreshedAtMs] = useState<number | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [forecastStudents, setForecastStudents] = useState<number>(() =>
    activeStudentCount >= 300 ? 450 : activeStudentCount >= 120 ? 250 : 250
  );

  const resetInfo = useMemo(() => getNextQuotaResetInfo(), [lastRefreshedAtMs]);
  const localPending = useMemo(() => getLocalPendingQuotaDelta(), [lastRefreshedAtMs, history]);
  const sdkCacheMode = getFirestoreSdkCacheMode();
  const sdkCacheLabel =
    sdkCacheMode === 'persistent-multi-tab'
      ? 'IndexedDB Đa tab'
      : sdkCacheMode === 'persistent-single-tab'
        ? 'IndexedDB Đơn tab'
        : 'Bộ nhớ tạm RAM';

  const firebaseConsoleUsageUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/usage`;
  const firebaseUpgradeUrl = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;

  const loadQuotaStats = useCallback(async (flushFirst: boolean) => {
    if (!flushFirst) {
      const cached = readCachedQuotaHistory();
      if (cached !== null) {
        setHistory(cached);
        setLastRefreshedAtMs(Date.now());
        setLoading(false);
        return;
      }
      setLoading(true);
    } else {
      setRefreshing(true);
      await flushQuotaStatsNow(true);
    }
    try {
      const rows = await fetchDailyQuotaHistory(7);
      writeCachedQuotaHistory(rows);
      setHistory(rows);
      setLastRefreshedAtMs(Date.now());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadQuotaStats(false);
  }, [loadQuotaStats]);

  // Combine Firestore recorded today + any unflushed in-memory units from this Admin tab
  const todayStats = useMemo<DailyQuotaSnapshot>(() => {
    const existing = history.find((row) => row.dateKey === resetInfo.pacificDateKey);
    const sameDayPending = localPending.dateKey === resetInfo.pacificDateKey ? localPending : null;
    return {
      dateKey: resetInfo.pacificDateKey,
      readUnits: (existing?.readUnits ?? 0) + (sameDayPending?.readUnits ?? 0),
      writeUnits: (existing?.writeUnits ?? 0) + (sameDayPending?.writeUnits ?? 0),
      realtimeUnits: (existing?.realtimeUnits ?? 0) + (sameDayPending?.realtimeUnits ?? 0),
      studentAuthReads: (existing?.studentAuthReads ?? 0) + (sameDayPending?.studentAuthReads ?? 0),
      studentSessionOps: (existing?.studentSessionOps ?? 0) + (sameDayPending?.studentSessionOps ?? 0),
      studentProgressOps:
        (existing?.studentProgressOps ?? 0) + (sameDayPending?.studentProgressOps ?? 0),
      bundleReads: (existing?.bundleReads ?? 0) + (sameDayPending?.bundleReads ?? 0),
      adminOps: (existing?.adminOps ?? 0) + (sameDayPending?.adminOps ?? 0),
      syncFlushCount: existing?.syncFlushCount ?? 0,
      updatedAtMs: existing?.updatedAtMs,
    };
  }, [history, resetInfo.pacificDateKey, localPending]);

  const readPct = Math.min(
    100,
    (todayStats.readUnits / FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay) * 100
  );
  const writePct = Math.min(
    100,
    (todayStats.writeUnits / FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay) * 100
  );
  const realtimePct = Math.min(
    100,
    (todayStats.realtimeUnits / FIRESTORE_FREE_TIER_LIMITS.realtimeUnitsPerDay) * 100
  );

  const maxPct = Math.max(readPct, writePct, realtimePct);
  const overallTone = getUsageTone(maxPct);

  const forecastReads = forecastStudents * EST_READ_UNITS_PER_ACTIVE_STUDENT;
  const forecastWrites = forecastStudents * EST_WRITE_UNITS_PER_ACTIVE_STUDENT;
  const forecastReadPct = Math.min(
    100,
    Math.round((forecastReads / FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay) * 1000) / 10
  );
  const forecastWritePct = Math.min(
    100,
    Math.round((forecastWrites / FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay) * 1000) / 10
  );
  const maxSafeDailyStudents = Math.floor(
    (FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay * 0.85) / EST_WRITE_UNITS_PER_ACTIVE_STUDENT
  );

  const meters = [
    {
      id: 'reads',
      title: 'Đọc dữ liệu (Read Units)',
      used: todayStats.readUnits,
      limit: FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay,
      pct: readPct,
      unitHint: '4 KiB / đơn vị đọc',
    },
    {
      id: 'writes',
      title: 'Ghi & Xóa dữ liệu (Write Units)',
      used: todayStats.writeUnits,
      limit: FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay,
      pct: writePct,
      unitHint: '1 KiB / đơn vị ghi',
    },
    {
      id: 'realtime',
      title: 'Cập nhật trực tiếp (Realtime)',
      used: todayStats.realtimeUnits,
      limit: FIRESTORE_FREE_TIER_LIMITS.realtimeUnitsPerDay,
      pct: realtimePct,
      unitHint: 'Đã tắt Realtime · Admin & HS = 0',
    },
  ];

  const breakdownItems = [
    { label: 'Phiên học 1 máy', value: todayStats.studentSessionOps },
    { label: 'Lưu tiến độ HS', value: todayStats.studentProgressOps },
    { label: 'Đăng nhập & cấu hình', value: todayStats.studentAuthReads },
    { label: 'Tải gói câu hỏi', value: todayStats.bundleReads },
    { label: 'Thao tác Admin', value: todayStats.adminOps },
  ];

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header Row */}
      <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Gauge className="w-4 h-4 text-[#0284C7] shrink-0" />
            <h2 className="text-sm sm:text-base font-display font-extrabold text-slate-900">
              Theo dõi Hạn mức Cloud Hàng Ngày (Gói Free)
            </h2>
            <span
              className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${overallTone.badgeClass}`}
            >
              {overallTone.label}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-500 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Chu kỳ hạn mức: <strong className="text-slate-700">{formatDateKeyVi(resetInfo.pacificDateKey)}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Đặt lại sau{' '}
              <strong className="text-slate-700">
                {resetInfo.hoursRemaining}g {resetInfo.minutesRemaining}p
              </strong>{' '}
              (lúc {resetInfo.resetTimeVietnamLabel})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadQuotaStats(true)}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Đang cập nhật...' : 'Cập nhật số liệu'}</span>
          </button>

          <a
            href={firebaseConsoleUsageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <span>Firebase Console</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        </div>
      </div>

      {/* Transparent discrepancy notice: client estimate vs Firebase Console Billable Metrics */}
      <div className="mx-5 mt-4 rounded-xl bg-sky-50/80 border border-sky-200/90 px-4 py-2.5 text-[11px] sm:text-xs font-medium text-sky-950 leading-relaxed flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Lưu ý đối chiếu:</strong> Chỉ số dưới đây ước tính các lượt đọc/ghi từ tài khoản đã đăng nhập trong ngày Pacific (đặt lại lúc {resetInfo.resetTimeVietnamLabel}).{' '}
          <strong>Firebase Console</strong> có thể cao hơn vì tính thêm lượt đọc từ <em>Khách chưa đăng nhập</em>, thao tác xem bảng trên Firebase Console và cửa sổ trượt 24 giờ.
        </span>
        <a
          href={firebaseUpgradeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#0369A1] font-extrabold hover:underline whitespace-nowrap inline-flex items-center gap-1"
        >
          <span>Xem gói & mở rộng hạn mức</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* High-Usage Warning Alert */}
      {maxPct >= 75 && (
        <div className="mx-5 mt-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
          <div>
            Mức sử dụng hôm nay đã đạt{' '}
            <strong className="tabular-nums">{maxPct.toFixed(1)}%</strong> hạn mức miễn phí ngày.
            Admin nên kiểm tra biểu đồ gốc trên Firebase Console và hạn chế sửa/xuất bản gói câu hỏi
            nhiều lần trong giờ cao điểm học sinh.
          </div>
        </div>
      )}

      {/* 3 Daily Free-Tier Meters */}
      <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        {meters.map((m) => {
          const tone = getUsageTone(m.pct);
          const displayPct = m.pct < 0.1 && m.used > 0 ? '< 0.1' : m.pct.toFixed(1);
          return (
            <div
              key={m.id}
              className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">{m.title}</span>
                <span className={`text-xs font-extrabold tabular-nums ${tone.textClass}`}>
                  {displayPct}%
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2 tabular-nums">
                <div className="text-xl font-display font-extrabold text-slate-900">
                  {loading ? '—' : formatNumberVi(m.used)}
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  / {formatNumberVi(m.limit)}
                </div>
              </div>

              <div className="h-2 rounded-full bg-slate-200/90 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${tone.barClass}`}
                  style={{ width: `${Math.max(m.used > 0 ? 2 : 0, Math.min(100, m.pct))}%` }}
                />
              </div>

              <div className="text-[11px] font-medium text-slate-500">{m.unitHint}</div>
            </div>
          );
        })}
      </div>

      {/* Expandable Details: 7-Day History + Capacity Simulator + Optimization Status */}
      <div className="px-5 pb-4">
        <button
          type="button"
          onClick={() => setShowDetails((prev) => !prev)}
          className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 text-xs font-bold text-slate-700 flex items-center justify-between cursor-pointer transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>
              Xem chi tiết theo nguồn, lịch sử 7 ngày &amp; dự báo sức chịu tải ({maxSafeDailyStudents}+ HS/ngày)
            </span>
          </span>
          {showDetails ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showDetails && (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 cols: Today Breakdown + 7-Day Table */}
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-slate-200/80 p-4 space-y-2.5">
                <div className="text-xs font-extrabold text-slate-800">
                  Phân bổ đơn vị hôm nay theo chức năng
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {breakdownItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg bg-slate-50 border border-slate-200/70 px-2.5 py-2"
                    >
                      <div className="text-[11px] font-semibold text-slate-500 truncate">
                        {item.label}
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatNumberVi(item.value)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 overflow-hidden">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800">
                    Lịch sử tiêu thụ 7 ngày gần nhất
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Đơn vị Enterprise (Read / Write / Realtime)
                  </span>
                </div>
                {history.length === 0 ? (
                  <div className="px-4 py-5 text-xs font-medium text-slate-500 text-center">
                    Chưa có lịch sử các ngày trước. Dữ liệu sẽ tự ghi nhận khi học sinh &amp; Admin sử
                    dụng hệ thống.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="border-b border-slate-200/70 text-slate-500 bg-white">
                          <th className="py-2 px-3 font-bold">Ngày (chu kỳ)</th>
                          <th className="py-2 px-3 font-bold text-right">Đọc (/50k)</th>
                          <th className="py-2 px-3 font-bold text-right">Ghi (/40k)</th>
                          <th className="py-2 px-3 font-bold text-right">Realtime (/50k)</th>
                          <th className="py-2 px-3 font-bold text-right">Mức dùng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {history.map((row) => {
                          const isToday = row.dateKey === resetInfo.pacificDateKey;
                          const r = isToday ? todayStats.readUnits : row.readUnits;
                          const w = isToday ? todayStats.writeUnits : row.writeUnits;
                          const rt = isToday ? todayStats.realtimeUnits : row.realtimeUnits;
                          const peak = Math.max(
                            (r / FIRESTORE_FREE_TIER_LIMITS.readUnitsPerDay) * 100,
                            (w / FIRESTORE_FREE_TIER_LIMITS.writeUnitsPerDay) * 100,
                            (rt / FIRESTORE_FREE_TIER_LIMITS.realtimeUnitsPerDay) * 100
                          );
                          const tone = getUsageTone(peak);
                          return (
                            <tr key={row.dateKey} className={isToday ? 'bg-sky-50/40' : 'bg-white'}>
                              <td className="py-2 px-3 font-bold text-slate-800 tabular-nums whitespace-nowrap">
                                {formatDateKeyVi(row.dateKey)}
                                {isToday && (
                                  <span className="ml-1.5 text-[10px] font-extrabold text-[#0369A1]">
                                    (Hôm nay)
                                  </span>
                                )}
                              </td>
                              <td className="py-2 px-3 text-right font-semibold text-slate-700 tabular-nums">
                                {formatNumberVi(r)}
                              </td>
                              <td className="py-2 px-3 text-right font-semibold text-slate-700 tabular-nums">
                                {formatNumberVi(w)}
                              </td>
                              <td className="py-2 px-3 text-right font-semibold text-slate-700 tabular-nums">
                                {formatNumberVi(rt)}
                              </td>
                              <td className="py-2 px-3 text-right tabular-nums">
                                <span
                                  className={`inline-block px-2 py-0.5 rounded border text-[10px] font-extrabold ${tone.badgeClass}`}
                                >
                                  {peak.toFixed(1)}%
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 cols: Capacity Simulator + Active Optimizations */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-slate-900">
                    Dự báo sức chịu tải (45 phút học / HS / ngày)
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 tabular-nums">
                    Tối đa ~{maxSafeDailyStudents} HS/ngày
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {FORECAST_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setForecastStudents(n)}
                      className={`py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer transition-colors tabular-nums ${
                        forecastStudents === n
                          ? 'bg-[#0F1E3F] text-white border-[#0F1E3F]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      {n} HS
                    </button>
                  ))}
                </div>

                <div className="space-y-2 pt-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">
                      Ước tính Đọc ({forecastStudents} HS):
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      ~{formatNumberVi(forecastReads)} / 50.000 ({forecastReadPct}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">
                      Ước tính Ghi ({forecastStudents} HS):
                    </span>
                    <span className="font-extrabold text-slate-900 tabular-nums">
                      ~{formatNumberVi(forecastWrites)} / 40.000 ({forecastWritePct}%)
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">Học đồng thời an toàn:</span>
                    <span className="font-extrabold text-[#0369A1] tabular-nums">
                      {SAFE_CONCURRENT_STUDENTS_LABEL}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-600">Realtime (Học sinh):</span>
                    <span className="font-extrabold text-emerald-700 tabular-nums">0 đơn vị</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-emerald-900">
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Chiến lược IndexedDB &amp; Tối ưu hạn mức</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 border border-emerald-200 text-[10px] font-extrabold text-emerald-800 whitespace-nowrap">
                    SDK: {sdkCacheLabel}
                  </span>
                </div>
                <ul className="space-y-1.5 text-[11.5px] font-medium text-emerald-950/90">
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>Firestore SDK IndexedDB 3 tầng &amp; Cache-First (getDocFromCache):</strong>{' '}
                      Tự động dự phòng Đa tab → Đơn tab (Safari/iOS) → RAM; ưu tiên đọc gói câu hỏi
                      &amp; cấu hình từ IndexedDB (0 Read Units) trước khi gọi mạng.
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>Chống ghi trùng lặp qua Mã băm IndexedDB &amp; Gom ghi 5 phút:</strong>{' '}
                      Lưu dấu vân tay tiến độ &amp; trạng thái tồn tại trong IndexedDB để bỏ qua
                      lượt ghi không đổi (0 Write Units) và không phải đọc trước khi cập nhật.
                    </span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>
                      <strong>Tải gói tăng dần (Per-Chunk Hash) &amp; Đồng bộ IndexedDB 2 lớp:</strong>{' '}
                      Cấu hình (2 giờ), hồ sơ HS (15 phút), tiến độ (45 phút) và kho đề đều lưu song
                      song tại IndexedDB, miễn nhiễm tràn 5 MB localStorage &amp; 0 Realtime listener.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Integrated Cache & Verification Footer */}
      <div className="px-5 py-3 bg-slate-50/90 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-xs font-medium text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
            <Database className="w-3.5 h-3.5 text-[#0284C7]" />
            Gói câu hỏi v{contentVersion} ({bundleChunkCount} gói nén)
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Số liệu đếm trực tiếp từ ứng dụng (đối chiếu số hóa đơn gốc tại Firebase Console)
          </span>
          {cacheMessage && <span className="font-bold text-emerald-700">— {cacheMessage}</span>}
        </div>

        <button
          type="button"
          disabled={publishingCache}
          onClick={() => void onPublishCache()}
          className="min-h-[34px] px-3 py-1 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${publishingCache ? 'animate-spin' : ''}`} />
          <span>{publishingCache ? 'Đang xuất bản...' : 'Xuất bản câu hỏi mới cho học sinh'}</span>
        </button>
      </div>
    </div>
  );
};
