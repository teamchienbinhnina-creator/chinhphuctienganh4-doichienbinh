import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
  X,
} from 'lucide-react';
import type { StudentAccount } from '../../types/admin';
import type { AdminStudentProgressResult } from '../../services/studentProgressService';
import {
  GRADEBOOK_MOCK_CODES,
  buildClassGradebookRows,
  copyClassGradebookForGoogleSheets,
  downloadClassGradebookCsv,
  type ClassGradebookRow,
} from '../../services/classGradebookExport';

interface AdminClassGradebookModalProps {
  students: StudentAccount[];
  scopeLabel: string;
  cache: Map<string, AdminStudentProgressResult>;
  onClose: () => void;
  onNotify: (type: 'success' | 'error', message: string) => void;
}

export const AdminClassGradebookModal: React.FC<AdminClassGradebookModalProps> = ({
  students,
  scopeLabel,
  cache,
  onClose,
  onNotify,
}) => {
  const [loading, setLoading] = useState(true);
  const [progressDone, setProgressDone] = useState(0);
  const [rows, setRows] = useState<ClassGradebookRow[]>([]);
  const [copiedSheets, setCopiedSheets] = useState(false);

  const loadGradebook = async (forceRefresh = false) => {
    setLoading(true);
    setProgressDone(0);
    setCopiedSheets(false);
    try {
      const built = await buildClassGradebookRows(students, cache, {
        forceRefresh,
        onProgress: (done) => setProgressDone(done),
      });
      setRows(built);
    } catch {
      onNotify('error', 'Không thể tổng hợp bảng điểm lớp từ máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGradebook(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary = useMemo(() => {
    const withData = rows.filter((r) => r.hasCloudData && r.totalAttempts > 0);
    const accList = withData
      .map((r) => r.accuracyPercent)
      .filter((v): v is number => v !== null);
    const mockList = rows
      .map((r) => r.avgMockScore10)
      .filter((v): v is number => v !== null);

    return {
      totalStudents: rows.length,
      activeLearners: withData.length,
      avgAccuracy:
        accList.length > 0
          ? Math.round(accList.reduce((s, v) => s + v, 0) / accList.length)
          : null,
      avgMock10:
        mockList.length > 0
          ? (mockList.reduce((s, v) => s + v, 0) / mockList.length).toFixed(1)
          : null,
    };
  }, [rows]);

  const handleDownloadCsv = () => {
    if (rows.length === 0) return;
    const today = new Date().toISOString().slice(0, 10);
    const cleanScope = scopeLabel.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_');
    const filename = `Bang_Diem_Lop_TA4_TA5_${cleanScope}_${today}.csv`;
    downloadClassGradebookCsv(rows, filename);
    onNotify(
      'success',
      `Đã tải Bảng điểm (${rows.length} học sinh) dạng CSV — mở ngay bằng Excel hoặc nhập vào Google Sheets.`
    );
  };

  const handleCopySheets = async () => {
    if (rows.length === 0) return;
    const ok = await copyClassGradebookForGoogleSheets(rows);
    if (ok) {
      setCopiedSheets(true);
      onNotify(
        'success',
        `Đã sao chép bảng điểm ${rows.length} học sinh! Mở Google Sheets và nhấn Ctrl+V (hoặc Cmd+V) vào ô A1.`
      );
    } else {
      onNotify('error', 'Trình duyệt chặn sao chép tự động. Vui lòng dùng nút Tải file CSV.');
    }
  };

  const pct = students.length > 0 ? Math.round((progressDone / students.length) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-6xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-black text-lg sm:text-xl text-slate-900 truncate">
                Xuất Bảng Điểm Lớp (Google Sheets / CSV)
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 tabular-nums">
                Phạm vi: <strong className="text-slate-900">{scopeLabel}</strong> · {students.length} học sinh · Gồm XP, Tỉ lệ đúng, 20 Unit (HK1 &amp; HK2), Đề cương &amp; {GRADEBOOK_MOCK_CODES.length} mã đề thi (101–205)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng điểm lớp"
            className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Toolbar + Summary */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
            <span>
              Đã có dữ liệu học:{' '}
              <strong className="text-slate-900">
                {summary.activeLearners}/{summary.totalStudents}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Tỉ lệ đúng TB:{' '}
              <strong className="text-[#0284C7]">
                {summary.avgAccuracy != null ? `${summary.avgAccuracy}%` : '—'}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              ĐTB Mã đề:{' '}
              <strong className="text-emerald-700">
                {summary.avgMock10 != null ? `${summary.avgMock10}/10` : '—'}
              </strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => void loadGradebook(true)}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
              title="Tải lại điểm mới nhất trực tiếp từ Cloud"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới điểm</span>
            </button>

            <button
              type="button"
              disabled={loading || rows.length === 0}
              onClick={handleDownloadCsv}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#0284C7]" />
              <span>Tải file .CSV</span>
            </button>

            <button
              type="button"
              disabled={loading || rows.length === 0}
              onClick={() => void handleCopySheets()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap disabled:opacity-50 transition-colors"
            >
              {copiedSheets ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedSheets ? 'Đã chép cho Sheets' : 'Chép dán vào Google Sheets'}</span>
            </button>

            <a
              href="https://sheets.new"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
              title="Mở trang tính Google Sheets mới rồi nhấn Ctrl+V"
            >
              <span>Mở Sheets mới</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Body: Loading progress OR Preview Table */}
        <div className="flex-1 overflow-auto p-5">
          {loading ? (
            <div className="py-16 max-w-md mx-auto text-center space-y-3">
              <div className="font-display font-extrabold text-base text-slate-900 tabular-nums">
                Đang tổng hợp bảng điểm từ Cloud: {progressDone}/{students.length} học sinh ({pct}%)
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-[#0284C7] transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs font-semibold text-slate-500">
                Dữ liệu từng học sinh được lưu đệm cục bộ nên lần xuất tiếp theo sẽ tức thì.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-extrabold whitespace-nowrap">
                    <th className="py-2.5 px-3">STT</th>
                    <th className="py-2.5 px-3">Họ và tên</th>
                    <th className="py-2.5 px-3">Lớp</th>
                    <th className="py-2.5 px-3 text-right">Cấp · XP</th>
                    <th className="py-2.5 px-3 text-right">Đúng (%)</th>
                    <th className="py-2.5 px-3 text-right">Unit (/20)</th>
                    <th className="py-2.5 px-3 text-right">ĐC (/25)</th>
                    {GRADEBOOK_MOCK_CODES.map((code) => (
                      <th key={code} className="py-2.5 px-2.5 text-right">
                        Đề {code}
                      </th>
                    ))}
                    <th className="py-2.5 px-3 text-right">ĐTB HK1 / HK2</th>
                    <th className="py-2.5 px-3 text-right">Câu sai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {rows.map((row) => (
                    <tr key={row.studentKey} className="hover:bg-sky-50/40">
                      <td className="py-2.5 px-3 font-bold text-slate-500">{row.stt}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-slate-900 whitespace-nowrap">
                          {row.fullName}
                        </div>
                        <div className="text-[11px] font-medium text-slate-500">{row.email}</div>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-700 whitespace-nowrap">
                        {row.className}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-800 whitespace-nowrap">
                        Lv.{row.level} · {row.xp}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#0284C7]">
                        {row.accuracyPercent != null ? `${row.accuracyPercent}%` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="font-bold text-slate-800">{row.completedUnitsCount}/20</div>
                        <div className="text-[10px] font-semibold text-slate-500">
                          HK1: {row.completedHk1UnitsCount} · HK2: {row.completedHk2UnitsCount}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-700">
                        {row.completedOutlineParts}
                      </td>
                      {GRADEBOOK_MOCK_CODES.map((code) => {
                        const score = row.mockScores[code];
                        return (
                          <td
                            key={code}
                            className={`py-2.5 px-2.5 text-right font-bold ${
                              score == null
                                ? 'text-slate-300'
                                : score >= 8
                                ? 'text-emerald-700'
                                : score >= 5
                                ? 'text-amber-700'
                                : 'text-rose-600'
                            }`}
                          >
                            {score != null ? score.toFixed(1) : '—'}
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="font-black text-emerald-700">
                          {row.avgMockScore10 != null ? row.avgMockScore10.toFixed(1) : '—'}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500">
                          {row.avgHk1MockScore10 != null ? row.avgHk1MockScore10.toFixed(1) : '—'} /{' '}
                          {row.avgHk2MockScore10 != null ? row.avgHk2MockScore10.toFixed(1) : '—'}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-rose-600">
                        {row.unresolvedMistakes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
