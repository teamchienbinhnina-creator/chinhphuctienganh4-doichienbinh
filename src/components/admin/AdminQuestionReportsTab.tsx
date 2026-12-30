import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MessageSquareWarning,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  QUESTION_REPORT_REASON_LABELS,
  type QuestionReportRecord,
  type QuestionReportStatus,
} from '../../types/admin';
import { formatUnitLabel } from '../../data/gradeRegistry';

interface AdminQuestionReportsTabProps {
  reports: QuestionReportRecord[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onJumpToQuestion: (questionId: string, unitId?: string) => void;
  onUpdateStatus: (
    reportId: string,
    status: QuestionReportStatus,
    resolutionNote?: string
  ) => Promise<void>;
  onDeleteReport: (reportId: string) => Promise<void>;
}

type StatusFilter = 'OPEN' | 'RESOLVED' | 'DISMISSED' | 'ALL';

function formatReportTime(ms: number): string {
  if (!ms) return 'Vừa xong';
  try {
    return new Date(ms).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const AdminQuestionReportsTab: React.FC<AdminQuestionReportsTabProps> = ({
  reports,
  loading,
  onRefresh,
  onJumpToQuestion,
  onUpdateStatus,
  onDeleteReport,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('OPEN');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [actionError, setActionError] = useState<string | null>(null);

  const counts = useMemo(() => {
    let open = 0;
    let resolved = 0;
    let dismissed = 0;
    for (const r of reports) {
      if (r.status === 'OPEN') open += 1;
      else if (r.status === 'RESOLVED') resolved += 1;
      else dismissed += 1;
    }
    return { open, resolved, dismissed, all: reports.length };
  }, [reports]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return reports;
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  const handleStatusChange = async (report: QuestionReportRecord, nextStatus: QuestionReportStatus) => {
    setBusyId(report.reportId);
    setActionError(null);
    try {
      const note = (noteDrafts[report.reportId] ?? report.resolutionNote ?? '').trim();
      await onUpdateStatus(report.reportId, nextStatus, note);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Không thể cập nhật trạng thái báo cáo lúc này.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reportId: string) => {
    setBusyId(reportId);
    setActionError(null);
    try {
      await onDeleteReport(reportId);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Không thể xóa báo cáo lúc này.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 font-display font-extrabold text-base sm:text-lg text-slate-900">
            <MessageSquareWarning className="w-5 h-5 text-rose-600 shrink-0" />
            <span>Hàng chờ Câu hỏi cần Admin kiểm tra</span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            Các câu hỏi do học sinh / nhóm Admin bấm &ldquo;Báo câu lỗi&rdquo; ngay trong lúc làm bài. Bấm &ldquo;Mở sửa câu này&rdquo; để nhảy thẳng tới Ngân hàng câu hỏi.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void onRefresh()}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 text-xs sm:text-sm font-extrabold text-slate-700 hover:text-[#0369A1] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Đang tải...' : 'Tải mới từ Cloud'}</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'OPEN', label: 'Chờ xử lý', count: counts.open },
            { id: 'RESOLVED', label: 'Đã sửa', count: counts.resolved },
            { id: 'DISMISSED', label: 'Bỏ qua', count: counts.dismissed },
            { id: 'ALL', label: 'Tất cả', count: counts.all },
          ] as Array<{ id: StatusFilter; label: string; count: number }>
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0F1E3F] border-[#0F1E3F] text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-xs font-extrabold tabular-nums ${
                  active ? 'text-[#FCD34D]' : 'text-slate-400'
                }`}
              >
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm font-bold text-rose-800"
        >
          {actionError}
        </div>
      )}

      {/* Report List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/90 p-10 text-center space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <div className="text-base font-display font-extrabold text-slate-900">
            {filter === 'OPEN'
              ? 'Không có câu nào đang chờ kiểm tra!'
              : 'Chưa có báo cáo nào trong mục này.'}
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500">
            Khi có người báo câu cần rà soát trong lúc luyện tập, báo cáo sẽ tự động xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((report) => {
            const isBusy = busyId === report.reportId;
            const noteVal = noteDrafts[report.reportId] ?? report.resolutionNote ?? '';
            return (
              <div
                key={report.reportId}
                className={`rounded-2xl bg-white border-2 p-4 sm:p-5 space-y-3 ${
                  report.status === 'OPEN'
                    ? 'border-rose-200'
                    : report.status === 'RESOLVED'
                      ? 'border-emerald-200/90'
                      : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg ${
                          report.status === 'OPEN'
                            ? 'bg-rose-100 text-rose-800'
                            : report.status === 'RESOLVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {report.status === 'OPEN'
                          ? 'Chờ kiểm tra'
                          : report.status === 'RESOLVED'
                            ? 'Đã sửa xong'
                            : 'Đã bỏ qua'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 text-amber-900">
                        {QUESTION_REPORT_REASON_LABELS[report.reason]}
                      </span>
                      <span className="text-slate-500 font-bold">
                        Lớp {report.grade} · {formatUnitLabel(report.unitId)} · {report.questionType}
                      </span>
                    </div>

                    <div className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {report.questionPreview || '(Không có trích đoạn câu hỏi)'}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-500">
                      <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                        ID: {report.questionId}
                      </span>
                      {report.sessionTitle && <span>Phiên: {report.sessionTitle}</span>}
                      <span>
                        Người báo: <strong className="text-slate-700">{report.reporterName}</strong>
                        {report.reporterEmail ? ` (${report.reporterEmail})` : ''}
                      </span>
                      <span>{formatReportTime(report.createdAtMs)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onJumpToQuestion(report.questionId, report.unitId)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-4 h-4 shrink-0" />
                    <span>Mở sửa câu này</span>
                  </button>
                </div>

                {report.note && (
                  <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-amber-950">
                    <span className="font-extrabold text-amber-800">Ghi chú người báo: </span>
                    {report.note}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({
                        ...prev,
                        [report.reportId]: e.target.value.slice(0, 400),
                      }))
                    }
                    placeholder="Ghi chú xử lý của Admin (ví dụ: Đã sửa đáp án B → C)..."
                    className="flex-1 min-w-0 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:border-sky-400"
                  />

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {report.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(report, 'RESOLVED')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đánh dấu đã sửa</span>
                      </button>
                    )}

                    {report.status !== 'DISMISSED' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(report, 'DISMISSED')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-60 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Bỏ qua</span>
                      </button>
                    )}

                    {report.status !== 'OPEN' && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleStatusChange(report, 'OPEN')}
                        className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 disabled:opacity-60 text-amber-900 text-xs font-extrabold cursor-pointer whitespace-nowrap"
                      >
                        Mở lại
                      </button>
                    )}

                    {confirmDeleteId === report.reportId ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(report.reportId)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          Xác nhận xóa
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(report.reportId)}
                        title="Xóa báo cáo này"
                        className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
