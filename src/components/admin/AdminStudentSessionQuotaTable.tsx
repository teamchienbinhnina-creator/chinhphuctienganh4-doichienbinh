import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Laptop,
  RefreshCw,
  Search,
  Users,
} from 'lucide-react';
import {
  BROWSER_OP_GROUPS,
  fetchQuotaSessionsForDate,
  flushQuotaStatsNow,
  getLocalActiveSessionQuotaPreview,
  getPacificDateKey,
  type StudentSessionQuotaRecord,
} from '../../services/quotaTrackerService';
import {
  readCachedQuotaSessions,
  writeCachedQuotaSessions,
} from '../../services/studentCacheService';

type RoleFilter = 'ALL' | 'STUDENT' | 'ADMIN';
type SortMode = 'recent' | 'totalDesc' | 'readDesc' | 'writeDesc' | 'cacheAsc';

const GROUP_LABEL_MAP: Record<string, string> = BROWSER_OP_GROUPS.reduce(
  (acc, item) => {
    acc[item.id] = item.labelVi;
    return acc;
  },
  {} as Record<string, string>
);

function buildRecentPacificDates(days = 7): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const now = Date.now();
  for (let i = 0; i < days + 2; i += 1) {
    const key = getPacificDateKey(now - i * 24 * 60 * 60 * 1000);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
    if (out.length >= days) break;
  }
  return out;
}

function formatDateKeyVi(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatTimeHm(ms?: number): string {
  if (!ms || ms <= 0) return '—';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toTimeString().slice(0, 5);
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

function getSessionSeverity(rec: StudentSessionQuotaRecord): 'normal' | 'warning' | 'high' {
  if (rec.role === 'ADMIN') {
    if (rec.readUnits >= 400 || rec.writeUnits >= 600) return 'high';
    if (rec.readUnits >= 180 || rec.writeUnits >= 250) return 'warning';
    return 'normal';
  }
  // Student session thresholds (target: ~10–35 Read Units, ~40–80 Write Units per 45m session)
  if (rec.readUnits >= 120 || rec.writeUnits >= 180) return 'high';
  if (rec.readUnits >= 60 || rec.writeUnits >= 110) return 'warning';
  return 'normal';
}

export const AdminStudentSessionQuotaTable: React.FC = () => {
  const recentDates = useMemo(() => buildRecentPacificDates(7), []);
  const todayKey = recentDates[0] || getPacificDateKey();

  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [sessions, setSessions] = useState<StudentSessionQuotaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');
  const [sortMode, setSortMode] = useState<SortMode>('totalDesc');
  const [searchTerm, setSearchTerm] = useState('');

  const loadSessions = useCallback(async (dateKey: string, forceFresh: boolean) => {
    if (!forceFresh) {
      const cached = readCachedQuotaSessions(dateKey);
      if (cached !== null) {
        setSessions(cached);
        setLoading(false);
        return;
      }
      setLoading(true);
    } else {
      setRefreshing(true);
      await flushQuotaStatsNow(true);
    }

    try {
      const rows = await fetchQuotaSessionsForDate(dateKey, 50);
      writeCachedQuotaSessions(dateKey, rows);
      setSessions(rows);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions(selectedDate, false);
  }, [selectedDate, loadSessions]);

  // Merge local active Admin session preview on Today so table reflects live data immediately (0 extra reads)
  const mergedSessions = useMemo(() => {
    const map = new Map<string, StudentSessionQuotaRecord & { isLocalLive?: boolean }>();
    for (const row of sessions) {
      map.set(row.sessionId, row);
    }
    if (selectedDate === todayKey) {
      const localLive = getLocalActiveSessionQuotaPreview();
      if (localLive && (localLive.readUnits > 0 || localLive.writeUnits > 0 || localLive.cacheHits > 0)) {
        const existing = map.get(localLive.sessionId);
        map.set(localLive.sessionId, {
          ...localLive,
          readUnits: Math.max(localLive.readUnits, existing?.readUnits ?? 0),
          writeUnits: Math.max(localLive.writeUnits, existing?.writeUnits ?? 0),
          cloudCalls: Math.max(localLive.cloudCalls, existing?.cloudCalls ?? 0),
          cacheHits: Math.max(localLive.cacheHits, existing?.cacheHits ?? 0),
          estBytes: Math.max(localLive.estBytes, existing?.estBytes ?? 0),
          isLocalLive: true,
        });
      }
    }
    return Array.from(map.values());
  }, [sessions, selectedDate, todayKey]);

  const filteredSessions = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    const list = mergedSessions.filter((s) => {
      if (roleFilter !== 'ALL' && s.role !== roleFilter) return false;
      if (!needle) return true;
      return (
        s.displayName.toLowerCase().includes(needle) ||
        s.email.toLowerCase().includes(needle) ||
        s.className.toLowerCase().includes(needle) ||
        s.deviceLabel.toLowerCase().includes(needle)
      );
    });

    const getCacheRate = (s: StudentSessionQuotaRecord) => {
      const total = s.cloudCalls + s.cacheHits;
      return total > 0 ? s.cacheHits / total : 1;
    };

    return list.sort((a, b) => {
      switch (sortMode) {
        case 'readDesc':
          return b.readUnits - a.readUnits || b.writeUnits - a.writeUnits;
        case 'writeDesc':
          return b.writeUnits - a.writeUnits || b.readUnits - a.readUnits;
        case 'cacheAsc':
          return getCacheRate(a) - getCacheRate(b) || b.readUnits - a.readUnits;
        case 'recent':
          return (b.updatedAtMs || b.startedAtMs) - (a.updatedAtMs || a.startedAtMs);
        case 'totalDesc':
        default:
          return b.readUnits + b.writeUnits - (a.readUnits + a.writeUnits);
      }
    });
  }, [mergedSessions, roleFilter, searchTerm, sortMode]);

  const summary = useMemo(() => {
    const studentOnly = mergedSessions.filter((s) => s.role === 'STUDENT');
    const uniqueStudents = new Set(studentOnly.map((s) => s.email || s.uid)).size;
    const baseList = roleFilter === 'STUDENT' ? studentOnly : mergedSessions;
    const count = baseList.length;
    const totalReads = baseList.reduce((acc, s) => acc + s.readUnits, 0);
    const totalWrites = baseList.reduce((acc, s) => acc + s.writeUnits, 0);
    const highCount = baseList.filter((s) => getSessionSeverity(s) === 'high').length;
    const maxReads = Math.max(10, ...filteredSessions.map((s) => s.readUnits));
    const maxWrites = Math.max(10, ...filteredSessions.map((s) => s.writeUnits));
    return {
      sessionCount: count,
      studentSessionCount: studentOnly.length,
      uniqueStudents,
      avgReads: count > 0 ? Math.round(totalReads / count) : 0,
      avgWrites: count > 0 ? Math.round(totalWrites / count) : 0,
      highCount,
      maxReads,
      maxWrites,
    };
  }, [mergedSessions, filteredSessions, roleFilter]);

  return (
    <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Header Row */}
      <div className="px-5 py-4 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Users className="w-4 h-4 text-[#0284C7] shrink-0" />
            <h2 className="text-sm sm:text-base font-display font-extrabold text-slate-900">
              Thống kê Đọc/Ghi Chi tiết theo Từng Phiên Học sinh
            </h2>
            <span
              className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${
                summary.highCount > 0
                  ? 'bg-rose-100 text-rose-800 border-rose-200'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              {summary.highCount > 0
                ? `${summary.highCount} phiên tiêu thụ cao`
                : 'Hạn mức phiên ổn định'}
            </span>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Theo dõi trực quan mức tiêu thụ Firestore của từng học sinh/thiết bị theo ngày chu kỳ
            (gửi gom 1 lần/30 phút, hầu như không tốn hạn mức).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Chọn ngày chu kỳ hạn mức"
              className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {recentDates.map((d, idx) => (
                <option key={d} value={d}>
                  {formatDateKeyVi(d)} {idx === 0 ? '(Hôm nay)' : ''}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => void loadSessions(selectedDate, true)}
            disabled={refreshing}
            className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Làm mới phiên</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Top 4 Visual KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3.5">
            <div className="text-[11px] font-bold text-slate-500">Tổng phiên ghi nhận</div>
            <div className="mt-1 text-xl font-display font-extrabold text-slate-900 tabular-nums">
              {formatNum(summary.sessionCount)}{' '}
              <span className="text-xs font-semibold text-slate-500">phiên</span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-slate-500 tabular-nums">
              {formatNum(summary.uniqueStudents)} HS khác nhau · {formatNum(summary.studentSessionCount)} phiên HS
            </div>
          </div>

          <div className="rounded-xl bg-sky-50/70 border border-sky-200/80 p-3.5">
            <div className="text-[11px] font-bold text-sky-900">Trung bình Đọc / phiên</div>
            <div className="mt-1 text-xl font-display font-extrabold text-sky-950 tabular-nums">
              {formatNum(summary.avgReads)}{' '}
              <span className="text-xs font-semibold text-sky-800">units</span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-sky-800/80">
              Mục tiêu an toàn HS: &lt; 60 units
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5">
            <div className="text-[11px] font-bold text-amber-900">Trung bình Ghi / phiên</div>
            <div className="mt-1 text-xl font-display font-extrabold text-amber-950 tabular-nums">
              {formatNum(summary.avgWrites)}{' '}
              <span className="text-xs font-semibold text-amber-800">units</span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium text-amber-900/80">
              Mục tiêu an toàn HS: &lt; 110 units
            </div>
          </div>

          <div
            className={`rounded-xl border p-3.5 ${
              summary.highCount > 0
                ? 'bg-rose-50/70 border-rose-200/80'
                : 'bg-emerald-50/70 border-emerald-200/80'
            }`}
          >
            <div
              className={`text-[11px] font-bold ${
                summary.highCount > 0 ? 'text-rose-900' : 'text-emerald-900'
              }`}
            >
              Cảnh báo phiên tiêu thụ cao
            </div>
            <div
              className={`mt-1 text-xl font-display font-extrabold tabular-nums ${
                summary.highCount > 0 ? 'text-rose-950' : 'text-emerald-950'
              }`}
            >
              {formatNum(summary.highCount)}{' '}
              <span className="text-xs font-semibold opacity-75">phiên</span>
            </div>
            <div
              className={`mt-0.5 text-[11px] font-medium ${
                summary.highCount > 0 ? 'text-rose-800/80' : 'text-emerald-800/80'
              }`}
            >
              {summary.highCount > 0
                ? 'Kiểm tra thiết bị bị xóa cache / F5 liên tục'
                : 'Không có phiên nào vượt ngưỡng'}
            </div>
          </div>
        </div>

        {/* Filter & Sort Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL' as const, label: 'Tất cả' },
                { id: 'STUDENT' as const, label: 'Chỉ Học sinh' },
                { id: 'ADMIN' as const, label: 'Chỉ Quản trị' },
              ]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRoleFilter(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                  roleFilter === tab.id
                    ? 'bg-[#0F1E3F] text-white border-[#0F1E3F]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên HS, lớp, Gmail..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sắp xếp bảng phiên"
                className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="totalDesc">Tổng Đọc+Ghi cao nhất</option>
                <option value="readDesc">Read Units cao nhất</option>
                <option value="writeDesc">Write Units cao nhất</option>
                <option value="cacheAsc">Tỷ lệ Cache thấp nhất</option>
                <option value="recent">Hoạt động gần nhất</option>
              </select>
            </label>
          </div>
        </div>

        {/* Main Per-Student-Session Table */}
        <div className="rounded-xl border border-slate-200/80 overflow-hidden">
          {loading ? (
            <div className="px-4 py-8 text-center text-xs font-semibold text-slate-500">
              Đang tải dữ liệu phiên học sinh...
            </div>
          ) : filteredSessions.length === 0 ? (
            <div className="px-4 py-8 text-center space-y-1.5 bg-slate-50/50">
              <div className="text-xs font-bold text-slate-700">
                Chưa có phiên học sinh nào ghi nhận trong ngày {formatDateKeyVi(selectedDate)}.
              </div>
              <p className="text-[11.5px] font-medium text-slate-500 max-w-md mx-auto">
                Khi học sinh đăng nhập học bài, trình duyệt sẽ tự động gửi bản tóm tắt Đọc/Ghi nhẹ
                (mỗi 30 phút 1 lần) để hiển thị trực quan tại bảng này.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50 text-slate-600">
                    <th className="py-2.5 px-3 font-bold">Học sinh &amp; Thiết bị</th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">Khung giờ</th>
                    <th className="py-2.5 px-3 font-bold min-w-[140px]">Read Units (4 KiB)</th>
                    <th className="py-2.5 px-3 font-bold min-w-[140px]">Write Units (1 KiB)</th>
                    <th className="py-2.5 px-3 font-bold text-right whitespace-nowrap">
                      Cache / Cloud
                    </th>
                    <th className="py-2.5 px-3 font-bold whitespace-nowrap">Nhóm chính</th>
                    <th className="py-2.5 px-3 font-bold text-right whitespace-nowrap">Đánh giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredSessions.map((s) => {
                    const severity = getSessionSeverity(s);
                    const totalReqs = s.cloudCalls + s.cacheHits;
                    const cachePct =
                      totalReqs > 0 ? Math.round((s.cacheHits / totalReqs) * 100) : null;
                    const readBarPct = Math.min(
                      100,
                      Math.round((s.readUnits / summary.maxReads) * 100)
                    );
                    const writeBarPct = Math.min(
                      100,
                      Math.round((s.writeUnits / summary.maxWrites) * 100)
                    );
                    const topGroupLabel = GROUP_LABEL_MAP[s.topGroup] || s.topGroup || 'Tiến độ HS';

                    return (
                      <tr
                        key={s.sessionId}
                        className={
                          severity === 'high'
                            ? 'bg-rose-50/40 hover:bg-rose-50/70'
                            : 'hover:bg-slate-50/80'
                        }
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900">{s.displayName}</span>
                            {s.className && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold">
                                {s.className}
                              </span>
                            )}
                            {s.role === 'ADMIN' && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                                Quản trị
                              </span>
                            )}
                            {'isLocalLive' in s && s.isLocalLive && (
                              <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 text-[10px] font-extrabold">
                                Đang mở
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
                            <span className="truncate max-w-[180px]">{s.email}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Laptop className="w-3 h-3 text-slate-400" />
                              <span className="truncate max-w-[140px]">{s.deviceLabel}</span>
                            </span>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tabular-nums">
                          {formatTimeHm(s.startedAtMs)} → {formatTimeHm(s.updatedAtMs || s.startedAtMs)}
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-between gap-2 tabular-nums">
                            <span className="font-extrabold text-sky-900">
                              {formatNum(s.readUnits)}
                            </span>
                            <span className="text-[10.5px] text-slate-400">
                              ~{formatKiB(s.estBytes)} KiB
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                severity === 'high' ? 'bg-rose-500' : 'bg-[#0284C7]'
                              }`}
                              style={{ width: `${Math.max(s.readUnits > 0 ? 4 : 0, readBarPct)}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-between gap-2 tabular-nums">
                            <span className="font-extrabold text-amber-900">
                              {formatNum(s.writeUnits)}
                            </span>
                            <span className="text-[10.5px] text-slate-400">
                              {formatNum(s.cloudCalls)} gọi
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                severity === 'high' ? 'bg-rose-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${Math.max(s.writeUnits > 0 ? 4 : 0, writeBarPct)}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap tabular-nums">
                          <div className="font-extrabold text-emerald-700">
                            {cachePct !== null ? `${cachePct}%` : '—'}
                          </div>
                          <div className="text-[10.5px] text-slate-500">
                            {formatNum(s.cacheHits)} cache / {formatNum(s.cloudCalls)} cloud
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                          {topGroupLabel}
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          {severity === 'high' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-rose-100 text-rose-800 border-rose-200 text-[10px] font-extrabold">
                              <AlertTriangle className="w-3 h-3" />
                              Tiêu thụ cao
                            </span>
                          ) : severity === 'warning' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-amber-100 text-amber-900 border-amber-200 text-[10px] font-extrabold">
                              Cần lưu ý
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-extrabold">
                              <CheckCircle2 className="w-3 h-3" />
                              An toàn
                            </span>
                          )}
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
    </div>
  );
};
