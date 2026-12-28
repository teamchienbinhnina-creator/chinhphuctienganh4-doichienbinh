import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Database,
  Download,
  FileText,
  Info,
  Play,
  Printer,
  Share2,
  Sparkles,
  Table2,
  X,
} from 'lucide-react';
import { getUnitGrade, type AppRoute } from '../types/curriculum';
import { OFFICIAL_PARTS, SOURCE_ANOMALIES } from '../data/parts';
import {
  getAllQuestionsByPart,
  getApprovedQuestionsByPart,
  getExamplesByPart,
  getLiveReviewOfficialQuestions,
  getReviewQuestionsByPart,
  OFFICIAL_EXAMPLES,
} from '../data/officialQuestions';
import { EXTENDED_BANK_STATUS } from '../data/extendedQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import {
  getLiveExtendedQuestionsForGrade,
  getLiveOfficialQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { formatDateVi } from '../services/gmailApprovalService';
import {
  exportLearningReportToDocx,
  exportLearningReportToPrintableHtml,
  type LearningReportExportData,
} from '../services/learningReportExport';
import {
  buildDailyStudyPlan,
  buildTodayParentZaloReport,
  copyTextToClipboard,
} from '../services/dailyStudyPlanService';
import { soundService } from '../services/soundService';

interface LearningReportPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const LearningReportPage: React.FC<LearningReportPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { isAdmin, user, currentStudent, overlayVersion, isUnitVisible, isFeatureVisible, isGuestMode } =
    useAdmin();
  const { activeGrade } = useGrade();
  const gradeUnits = useMemo(() => getUnitsForGrade(activeGrade), [activeGrade]);
  const [adminAuditOpen, setAdminAuditOpen] = useState(false);
  const [exportingDocx, setExportingDocx] = useState(false);
  const [copiedZaloReport, setCopiedZaloReport] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const liveApprovedOfficial = useMemo(() => {
    void overlayVersion;
    return getLiveOfficialQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const liveReviewOfficial = useMemo(() => {
    void overlayVersion;
    return activeGrade === 5 ? [] : getLiveReviewOfficialQuestions();
  }, [overlayVersion, activeGrade]);

  const liveApprovedExtended = useMemo(() => {
    void overlayVersion;
    return getLiveExtendedQuestionsForGrade(activeGrade);
  }, [overlayVersion, activeGrade]);

  const officialAttempts = useMemo(
    () =>
      progress.attemptsHistory.filter(
        (a) => a.sourceType === 'OFFICIAL_OUTLINE' && getUnitGrade(a.unitId) === activeGrade
      ),
    [progress.attemptsHistory, activeGrade]
  );

  const officialCorrect = useMemo(
    () => officialAttempts.filter((a) => a.isCorrect).length,
    [officialAttempts]
  );

  const officialWrong = officialAttempts.length - officialCorrect;
  const officialAccuracy =
    officialAttempts.length > 0 ? Math.round((officialCorrect / officialAttempts.length) * 100) : 0;

  const extendedAttempts = useMemo(
    () =>
      progress.attemptsHistory.filter(
        (a) => a.sourceType === 'EXTENDED_PRACTICE' && getUnitGrade(a.unitId) === activeGrade
      ),
    [progress.attemptsHistory, activeGrade]
  );

  const extendedCorrect = useMemo(
    () => extendedAttempts.filter((a) => a.isCorrect).length,
    [extendedAttempts]
  );

  const extendedAccuracy =
    extendedAttempts.length > 0 ? Math.round((extendedCorrect / extendedAttempts.length) * 100) : 0;

  const extendedMasteredCount = useMemo(
    () => new Set(extendedAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)).size,
    [extendedAttempts]
  );

  const extendedByDifficulty = useMemo(() => {
    return ([1, 2, 3] as const).map((lvl) => {
      const totalInBank = liveApprovedExtended.filter((q) => q.difficulty === lvl).length;
      const mastered = new Set(
        extendedAttempts
          .filter((a) => a.isCorrect && getAnyQuestionById(a.questionId)?.difficulty === lvl)
          .map((a) => a.questionId)
      ).size;
      return { lvl, totalInBank, mastered };
    });
  }, [extendedAttempts, liveApprovedExtended]);

  const extendedByUnit = useMemo(() => {
    const correctIds = new Set(
      extendedAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    );
    const groups = [
      ...gradeUnits.map((u) => ({ id: u.id, label: `U${u.number}` })),
      ...(activeGrade === 4 ? [{ id: 'review', label: 'Rev' }] : []),
    ];
    return groups.map((g) => {
      const inUnit = liveApprovedExtended.filter((q) => q.unitId === g.id);
      const done = inUnit.filter((q) => correctIds.has(q.id)).length;
      return { ...g, total: inUnit.length, done };
    });
  }, [extendedAttempts, liveApprovedExtended, gradeUnits, activeGrade]);

  const extendedListeningCount = useMemo(
    () =>
      liveApprovedExtended.filter(
        (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
      ).length,
    [liveApprovedExtended]
  );

  const extendedReadingCount = useMemo(
    () =>
      liveApprovedExtended.filter((q) => q.questionType === 'ReadingComprehension').length,
    [liveApprovedExtended]
  );

  const interactiveLabStats = useMemo(() => {
    const simAttempts = progress.attemptsHistory.filter((a) => a.questionId.startsWith('sim-'));
    const simCorrect = simAttempts.filter((a) => a.isCorrect).length;
    const simAccuracy =
      simAttempts.length > 0 ? Math.round((simCorrect / simAttempts.length) * 100) : null;
    const speakingDone = progress.awardedEventIds.filter((id) => id.startsWith('sim-speak-')).length;
    const flashcardUnits = progress.awardedEventIds.filter((id) =>
      id.startsWith('sim-flashcards-')
    ).length;
    return {
      attempts: simAttempts.length,
      correct: simCorrect,
      accuracy: simAccuracy,
      speakingDone,
      flashcardUnits,
    };
  }, [progress.attemptsHistory, progress.awardedEventIds]);

  const completedPartsCount = useMemo(
    () =>
      Object.values(progress.partProgress).filter(
        (p) => p.partNumber >= 1 && p.partNumber <= 25 && p.status === 'COMPLETED'
      ).length,
    [progress.partProgress]
  );

  const unitAnalytics = useMemo(() => {
    return gradeUnits.map((u) => {
      const list = progress.attemptsHistory.filter((a) => a.unitId === u.id);
      const ok = list.filter((a) => a.isCorrect).length;
      const pct = list.length > 0 ? Math.round((ok / list.length) * 100) : null;
      return {
        unit: u,
        attempts: list.length,
        correct: ok,
        accuracy: pct,
      };
    });
  }, [progress.attemptsHistory, gradeUnits]);

  const suggestedUnits = useMemo(
    () =>
      unitAnalytics
        .filter((u) => u.attempts >= 2 && (u.accuracy ?? 100) < 75)
        .sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0)),
    [unitAnalytics]
  );

  const partAuditRows = useMemo(() => {
    void overlayVersion;
    return OFFICIAL_PARTS.map((part) => {
      const all = getAllQuestionsByPart(part.partNumber);
      const approved = getApprovedQuestionsByPart(part.partNumber);
      const examples = getExamplesByPart(part.partNumber);
      const review = getReviewQuestionsByPart(part.partNumber);
      const prog = progress.partProgress[part.partNumber];
      return {
        part,
        totalRecords: all.length,
        approvedCount: approved.length,
        exampleCount: examples.length,
        reviewCount: review.length,
        prog,
      };
    });
  }, [progress.partProgress, overlayVersion]);

  const studentDisplayName =
    currentStudent?.fullName || user?.displayName || 'Học sinh Đội Chiến binh';
  const studentClassName = currentStudent?.className || `Lớp ${activeGrade}`;
  const reportDateVi = formatDateVi(Date.now());

  const isEmbeddedIframe = useMemo(() => {
    try {
      return typeof window !== 'undefined' && window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const completedUnitsInGrade = useMemo(
    () =>
      unitAnalytics.filter(
        (entry) =>
          (progress.completedUnitIds || []).includes(entry.unit.id) || entry.correct >= 6
      ).length,
    [unitAnalytics, progress.completedUnitIds]
  );

  const buildExportData = (): LearningReportExportData => ({
    studentName: studentDisplayName,
    className: studentClassName,
    grade: activeGrade,
    email: user?.email || undefined,
    reportDateVi,
    officialAttempts: officialAttempts.length,
    officialCorrect,
    officialWrong,
    officialAccuracy,
    completedPartsCount: activeGrade === 5 ? 0 : completedPartsCount,
    totalGradedParts: activeGrade === 5 ? 0 : 23,
    completedUnitsCount: completedUnitsInGrade,
    bestCombo: progress.bestCombo,
    xp: progress.xp,
    extendedAttempts: extendedAttempts.length,
    extendedCorrect,
    extendedAccuracy,
    extendedMasteredCount,
    extendedTotalInBank: liveApprovedExtended.length,
    extendedByDifficulty: extendedByDifficulty.map((d) => ({
      level: d.lvl,
      label: d.lvl === 1 ? 'Cơ bản' : d.lvl === 2 ? 'Vận dụng' : 'Nâng cao',
      mastered: d.mastered,
      totalInBank: d.totalInBank,
    })),
    labAttempts: interactiveLabStats.attempts,
    labAccuracy: interactiveLabStats.accuracy,
    speakingDone: interactiveLabStats.speakingDone,
    flashcardUnits: interactiveLabStats.flashcardUnits,
    unitRows: unitAnalytics.map((u) => ({
      unitNumber: u.unit.number,
      title: u.unit.title,
      attempts: u.attempts,
      correct: u.correct,
      accuracy: u.accuracy,
    })),
    suggestedUnitNumbers: suggestedUnits.map((s) => s.unit.number),
    partRows:
      activeGrade === 5
        ? []
        : OFFICIAL_PARTS.map((p) => {
            const prog = progress.partProgress[p.partNumber];
            const isReviewPart = p.importPhase === 'PHASE_2_NEEDS_REVIEW';
            const statusLabel = isReviewPart
              ? 'Tự đối chiếu'
              : prog?.status === 'COMPLETED'
                ? 'Hoàn thành'
                : prog && prog.answeredIds.length > 0
                  ? 'Đang làm'
                  : 'Chưa làm';
            const bestScoreLabel = isReviewPart
              ? 'Đối chiếu'
              : prog?.attemptsCount
                ? `${prog.bestScorePercent}%`
                : '—';
            return {
              partNumber: p.partNumber,
              title: p.title,
              isReviewPart,
              statusLabel,
              bestScoreLabel,
            };
          }),
  });

  const showNotice = (msg: string) => {
    setExportNotice(msg);
    window.setTimeout(() => {
      setExportNotice((prev) => (prev === msg ? null : prev));
    }, 6500);
  };

  const handleDownloadWordReport = async () => {
    soundService.playClick();
    setExportingDocx(true);
    try {
      const filename = await exportLearningReportToDocx(buildExportData());
      showNotice(`Đã tải báo cáo Word (${filename})! Mở bằng Word hoặc Google Docs để xem & in.`);
    } catch {
      showNotice('Không thể tạo file Word lúc này. Bạn hãy thử bấm "Tải bản in / PDF".');
    } finally {
      setExportingDocx(false);
    }
  };

  const handleCopyZaloDailyReport = async () => {
    soundService.playClick();
    const plan = buildDailyStudyPlan({
      progress,
      activeGrade,
      isUnitVisible,
      isFeatureVisible,
      isGuestMode,
    });
    const text = buildTodayParentZaloReport({
      plan,
      progress,
      studentName: studentDisplayName,
      className: studentClassName,
    });
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedZaloReport(true);
      showNotice('Đã sao chép báo cáo học tập hôm nay kèm điểm yếu — dán trực tiếp vào Zalo gửi phụ huynh / giáo viên!');
      window.setTimeout(() => setCopiedZaloReport(false), 4000);
    } else {
      showNotice('Trình duyệt không cho phép sao chép tự động. Phụ huynh hãy thử mở nút Xem trước báo cáo Zalo ở Trang chủ nhé.');
    }
  };

  const handleDownloadPrintablePdfHtml = () => {
    soundService.playClick();
    if (!isEmbeddedIframe && typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
      return;
    }
    const filename = exportLearningReportToPrintableHtml(buildExportData());
    showNotice(
      `Đã tải bản in chuẩn A4 (${filename})! Mở file vừa tải rồi bấm nút "In / Lưu thành PDF" ở đầu trang.`
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="no-print text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Báo Cáo Học Tập Tiếng Anh {activeGrade}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">
            {activeGrade === 5
              ? 'Theo dõi kết quả Ôn tập trọng tâm, Ngân hàng Mở rộng SGK và lộ trình ôn đủ 20 Unit Lớp 5 (HK1 & HK2) cho phụ huynh & học sinh.'
              : 'Theo dõi kết quả Đề cương, Ngân hàng Mở rộng SGK và lộ trình ôn đủ 20 Unit (HK1 & HK2) cho phụ huynh & học sinh.'}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5 self-start lg:self-end">
          <button
            type="button"
            onClick={() => void handleCopyZaloDailyReport()}
            className={`min-h-[44px] px-4 py-2.5 rounded-2xl text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap border transition-colors cursor-pointer ${
              copiedZaloReport
                ? 'bg-emerald-600 border-emerald-700 text-white'
                : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
            }`}
          >
            {copiedZaloReport ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>Đã chép cho Zalo!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 shrink-0" />
                <span>Chép báo cáo ngày (Zalo)</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={exportingDocx}
            onClick={() => void handleDownloadWordReport()}
            className="btn-3d btn-3d-sky min-h-[44px] px-4 py-2.5 text-sm font-extrabold whitespace-nowrap disabled:opacity-60"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>{exportingDocx ? 'Đang tạo file Word...' : 'Tải báo cáo Word (.docx)'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPrintablePdfHtml}
            className="btn-3d btn-3d-surface min-h-[44px] px-4 py-2.5 text-sm font-extrabold whitespace-nowrap"
          >
            {isEmbeddedIframe ? (
              <Download className="w-4 h-4 text-[#0284C7] shrink-0" />
            ) : (
              <Printer className="w-4 h-4 text-[#0284C7] shrink-0" />
            )}
            <span>{isEmbeddedIframe ? 'Tải bản In / PDF' : 'In / Lưu PDF báo cáo'}</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div
          role="status"
          className="no-print rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-bold text-emerald-950 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportNotice(null)}
            className="p-1 rounded-lg hover:bg-emerald-100 text-emerald-800 cursor-pointer shrink-0"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Compact Student Identity Strip (Visible on screen & crisp in printed PDF) */}
      <div className="quest-card px-5 py-4 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-700">
          <span>
            Học sinh: <strong className="text-slate-900">{studentDisplayName}</strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>
            Lớp: <strong className="text-slate-900">{studentClassName}</strong>
          </span>
          {user?.email && (
            <>
              <span aria-hidden="true" className="text-slate-300 hidden sm:inline">·</span>
              <span className="text-slate-500">{user.email}</span>
            </>
          )}
        </div>
        <div className="text-xs sm:text-sm font-bold text-slate-500 tabular-nums">
          Ngày lập báo cáo: <strong className="text-slate-800">{reportDateVi}</strong>
        </div>
      </div>

      {/* SECTION A: OFFICIAL REVIEW STATS */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <BookOpenCheck className="w-6 h-6 text-[#0284C7]" />
            {activeGrade === 5
              ? '1. Kết quả Ôn tập Trọng tâm & Đề kiểm tra Lớp 5'
              : '1. Kết quả Đề cương chính thức (25 Phần)'}
          </h2>
          <span className="text-xs font-bold text-slate-500">
            Tiến độ được tự động lưu trên máy và đồng bộ theo tài khoản
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Tổng lượt trả lời</div>
            <div className="text-3xl font-display font-extrabold text-slate-900 mt-1 tabular-nums">
              {officialAttempts.length}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
              Đúng {officialCorrect} · Sai {officialWrong}
            </div>
          </div>
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Tỉ lệ chính xác</div>
            <div className="text-3xl font-display font-extrabold text-emerald-600 mt-1 tabular-nums">
              {officialAttempts.length > 0 ? `${officialAccuracy}%` : '—'}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">
              {officialAttempts.length < 5
                ? 'Cần luyện thêm vài câu để đánh giá rõ hơn'
                : activeGrade === 5
                  ? 'Tính trên các câu ôn tập chuẩn Lớp 5'
                  : 'Tính trên các câu đề cương chuẩn'}
            </div>
          </div>
          <div className="quest-card p-5">
            {activeGrade === 5 ? (
              <>
                <div className="text-xs font-bold text-slate-500">Hoàn thành theo Unit</div>
                <div className="text-3xl font-display font-extrabold text-teal-700 mt-1 tabular-nums">
                  {completedUnitsInGrade} / 20
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
                  Ôn tập chuẩn Lớp 5 ({liveApprovedOfficial.length} câu chấm điểm)
                </div>
              </>
            ) : (
              <>
                <div className="text-xs font-bold text-slate-500">Hoàn thành theo Part</div>
                <div className="text-3xl font-display font-extrabold text-[#0284C7] mt-1 tabular-nums">
                  {completedPartsCount} / 23
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-1 tabular-nums">
                  Đầy đủ 25/25 phần ({liveApprovedOfficial.length} câu chấm điểm)
                </div>
              </>
            )}
          </div>
          <div className="quest-card p-5">
            <div className="text-xs font-bold text-slate-500">Chuỗi đúng tốt nhất</div>
            <div className="text-3xl font-display font-extrabold text-[#7C3AED] mt-1 tabular-nums">
              {progress.bestCombo}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-1">
              Điểm thưởng XP: {progress.xp} (tách riêng với kết quả học tập)
            </div>
          </div>
        </div>
      </section>

      {/* SECTION B: SEPARATE EXTENDED PRACTICE ANALYTICS */}
      <section className="quest-card p-6 space-y-4 bg-gradient-to-br from-purple-50/60 to-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-[#7C3AED]" />
              {activeGrade === 5
                ? '2. Ngân hàng Mở rộng SGK Lớp 5 (20 Unit · HK1 & HK2)'
                : '2. Ngân hàng Mở rộng SGK — Tách biệt Đề cương chính thức'}
            </h2>
            <p className="text-sm font-semibold text-slate-600 max-w-3xl">
              {activeGrade === 5
                ? 'Kho câu hỏi luyện tập mở rộng trọn bộ 20 Unit Tiếng Anh 5 Global Success (HK1 & HK2), bám sát 3 mức độ từ Cơ bản đến Nâng cao.'
                : EXTENDED_BANK_STATUS.noteVi}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'extended-practice' });
            }}
            className="btn-3d btn-3d-purple px-5 py-2.5 text-sm whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            Mở Ngân hàng Mở rộng
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Kho câu hỏi Mở rộng</div>
            <div className="text-2xl font-display font-extrabold text-[#7C3AED] mt-1 tabular-nums">
              {activeGrade === 5
                ? `${liveApprovedExtended.length} câu`
                : `${liveApprovedExtended.length} / ${Math.max(EXTENDED_BANK_STATUS.targetGoal, liveApprovedExtended.length)}`}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              {activeGrade === 5
                ? `${extendedReadingCount} câu Đọc hiểu · ${extendedListeningCount} câu Nghe · 20 Unit HK1 & HK2`
                : `${EXTENDED_BANK_STATUS.totalPassages} bài đọc · ${extendedListeningCount} câu Nghe · 20 Unit + Review`}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Lượt luyện mở rộng</div>
            <div className="text-2xl font-display font-extrabold text-slate-900 mt-1 tabular-nums">
              {extendedAttempts.length}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              Đúng {extendedCorrect} · Sai {extendedAttempts.length - extendedCorrect}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100">
            <div className="text-xs font-bold text-slate-500">Tỉ lệ chính xác (Mở rộng)</div>
            <div className="text-2xl font-display font-extrabold text-emerald-600 mt-1 tabular-nums">
              {extendedAttempts.length > 0 ? `${extendedAccuracy}%` : '—'}
            </div>
            <div className="text-xs font-semibold text-slate-500 mt-0.5 tabular-nums">
              Đã chinh phục {extendedMasteredCount}/{liveApprovedExtended.length} câu
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white border-2 border-purple-100 space-y-1">
            <div className="text-xs font-bold text-slate-500">Tiến độ theo độ khó</div>
            <div className="text-xs font-extrabold text-slate-700 space-y-0.5 tabular-nums">
              {extendedByDifficulty.map((d) => (
                <div key={d.lvl} className="flex justify-between">
                  <span>
                    Level {d.lvl} ({d.lvl === 1 ? 'Foundation' : d.lvl === 2 ? 'Practice' : 'Challenge'})
                  </span>
                  <span className="text-[#7C3AED]">
                    {d.mastered}/{d.totalInBank}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Compact per-unit breakdown for Extended Bank */}
        <div className="pt-1 space-y-2">
          <div className="text-xs font-extrabold text-slate-600">
            {activeGrade === 5
              ? 'Phân bổ & tiến độ Ngân hàng Mở rộng theo 20 Unit Lớp 5 (HK1 & HK2):'
              : 'Phân bổ & tiến độ Ngân hàng Mở rộng theo 20 Unit (HK1 & HK2) + Review:'}
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {extendedByUnit.map((item) => {
              const isDone = item.total > 0 && item.done >= item.total;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onNavigate({ page: 'extended-practice', unitId: item.id });
                  }}
                  className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-transform hover:scale-105 ${
                    isDone
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                      : item.done > 0
                        ? 'bg-purple-50 border-purple-300 text-purple-800'
                        : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="font-display font-extrabold text-xs">{item.label}</div>
                  <div className="text-xs font-bold tabular-nums">
                    {item.done}/{item.total}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Learning Summary Strip */}
        <div className="pt-3 border-t border-purple-200/70 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs font-extrabold text-[#7C3AED]">
              THỰC HÀNH TƯƠNG TÁC &amp; PHÒNG PHONICS
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
              Nhiệm vụ thực hành: {interactiveLabStats.attempts} lượt (
              {interactiveLabStats.accuracy !== null ? `${interactiveLabStats.accuracy}% đúng` : 'chưa làm'}) ·
              Luyện nói: {interactiveLabStats.speakingDone}/20 Unit · Flashcards đạt chuẩn:{' '}
              {interactiveLabStats.flashcardUnits}/20 Unit
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'interactive-lab' });
            }}
            className="no-print btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            Mở Thực hành &amp; Phonics
          </button>
        </div>
      </section>

      {/* SECTION C: 20-UNIT BREAKDOWN + 25-PART OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 quest-card p-6 space-y-4">
          <h3 className="text-xl font-display font-extrabold text-slate-900">
            Độ thành thạo theo 20 Unit (HK1 &amp; HK2)
          </h3>
          <div className="space-y-3">
            {unitAnalytics.map(({ unit, attempts, correct, accuracy }) => (
              <div key={unit.id} className="space-y-1">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="text-slate-800">
                    Unit {unit.number}: {unit.title}
                  </span>
                  <span className="text-xs text-slate-600 tabular-nums">
                    {attempts > 0
                      ? `${accuracy}% (${correct}/${attempts} lượt)`
                      : 'Chưa luyện (0 mẫu)'}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${accuracy ?? 0}%`,
                      backgroundColor:
                        accuracy === null
                          ? '#CBD5E1'
                          : accuracy >= 80
                            ? '#22C55E'
                            : accuracy >= 50
                              ? '#F59E0B'
                              : '#EF4444',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {suggestedUnits.length > 0 && (
            <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sm font-semibold text-sky-950 space-y-2.5">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                <span>
                  <strong>Gợi ý ôn tập ưu tiên:</strong> Phụ huynh có thể cho con ôn thêm Từ vựng &amp; Ngữ pháp ở{' '}
                  {suggestedUnits.map((s) => `Unit ${s.unit.number}`).join(', ')} để nâng điểm lên trên 80% nhé.
                </span>
              </div>
              <div className="no-print flex flex-wrap gap-2 pl-7">
                {suggestedUnits.slice(0, 4).map((s) => (
                  <button
                    key={s.unit.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onNavigate({ page: 'vocab-grammar', unitId: s.unit.id });
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-300 text-xs font-extrabold text-[#0369A1] cursor-pointer transition-colors"
                  >
                    Ôn Unit {s.unit.number} ({s.accuracy}%)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-6 quest-card p-6 space-y-4">
          {activeGrade === 5 ? (
            <>
              <h3 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-teal-600" />
                Bản đồ tiến độ 20 Unit Lớp 5 (HK1 &amp; HK2)
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {unitAnalytics.map((entry) => {
                  const isDone =
                    (progress.completedUnitIds || []).includes(entry.unit.id) ||
                    entry.correct >= 6;
                  const boxCls = isDone
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                    : entry.attempts > 0
                      ? 'bg-teal-50 border-teal-300 text-teal-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600';
                  return (
                    <button
                      key={entry.unit.id}
                      type="button"
                      onClick={() =>
                        onNavigate({ page: 'adventure-map', selectedUnitId: entry.unit.id })
                      }
                      className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-transform hover:scale-105 ${boxCls}`}
                      title={`Unit ${entry.unit.number}: ${entry.unit.title}`}
                    >
                      <div className="font-display font-extrabold text-sm">
                        U{entry.unit.number}
                      </div>
                      <div className="text-xs font-bold tabular-nums">
                        {entry.accuracy !== null ? `${entry.accuracy}%` : '—'}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-600 pt-1">
                <span>Xanh lá: Đã đạt chuẩn Unit</span>
                <span>·</span>
                <span>Xanh ngọc: Đang luyện tập</span>
                <span>·</span>
                <span>Xám: Chưa làm</span>
              </div>
            </>
          ) : (
            <>
              <h3 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#0284C7]" />
                Bản đồ tiến độ 25 Phần Đề cương
              </h3>
              <div className="grid grid-cols-5 gap-2">
                {OFFICIAL_PARTS.map((p) => {
                  const prog = progress.partProgress[p.partNumber];
                  const isReviewPart = p.importPhase === 'PHASE_2_NEEDS_REVIEW';
                  let boxCls = 'bg-sky-50 border-sky-300 text-[#0284C7]';
                  if (isReviewPart) {
                    boxCls = 'bg-amber-50 border-amber-400 text-amber-800';
                  } else if (prog?.status === 'COMPLETED') {
                    boxCls = 'bg-emerald-50 border-emerald-400 text-emerald-800';
                  } else if (prog && prog.answeredIds.length > 0) {
                    boxCls = 'bg-purple-50 border-purple-400 text-purple-800';
                  }

                  return (
                    <button
                      key={p.partNumber}
                      type="button"
                      onClick={() => onNavigate({ page: 'official-review' })}
                      className={`p-2 rounded-xl border-2 text-center cursor-pointer transition-transform hover:scale-105 ${boxCls}`}
                      title={`Part ${p.partNumber}: ${p.title}`}
                    >
                      <div className="font-display font-extrabold text-sm">P{p.partNumber}</div>
                      <div className="text-xs font-bold tabular-nums">
                        {isReviewPart ? 'Đối chiếu' : `${prog?.bestScorePercent || 0}%`}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-bold text-slate-600 pt-1">
                <span>Xanh lá: Đã hoàn thành</span>
                <span>·</span>
                <span>Tím: Đang làm dở</span>
                <span>·</span>
                <span>Xanh dương: Sẵn sàng luyện</span>
                <span>·</span>
                <span>Vàng: Phần tự đối chiếu</span>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ADMIN-ONLY COLLAPSIBLE CURRICULUM VERIFICATION & SOURCE AUDIT (Grade 4 Official HK1) */}
      {isAdmin && activeGrade === 4 && (
        <section className="no-print quest-card overflow-hidden">
          <button
            type="button"
            aria-expanded={adminAuditOpen}
            onClick={() => {
              soundService.playClick();
              setAdminAuditOpen((prev) => !prev);
            }}
            className="w-full px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 cursor-pointer transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Table2 className="w-5 h-5 text-[#0284C7] shrink-0" />
              <div>
                <div className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                  Bảng đối chiếu học liệu gốc &amp; Kiểm duyệt đề cương (Dành riêng cho Admin)
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  Ẩn hoàn toàn với học sinh và phụ huynh · Bấm để mở bảng kiểm 25 phần và ghi chú đề gốc
                </div>
              </div>
            </div>
            {adminAuditOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-500 shrink-0" />
            )}
          </button>

          {adminAuditOpen && (
            <div className="px-6 pb-6 pt-2 border-t border-slate-200 space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-600">
                  Đối chiếu từng phần với tài liệu đề cương học kỳ 1 (Trang 3–18).
                </p>

                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-100 text-slate-700 font-extrabold">
                      <tr>
                        <th className="px-3 py-2.5">Phần</th>
                        <th className="px-3 py-2.5">Trang</th>
                        <th className="px-3 py-2.5">Dạng bài</th>
                        <th className="px-3 py-2.5 text-center">Tổng câu</th>
                        <th className="px-3 py-2.5 text-center">Ví dụ mẫu</th>
                        <th className="px-3 py-2.5 text-center">Chấm điểm</th>
                        <th className="px-3 py-2.5 text-center">Tự đối chiếu</th>
                        <th className="px-3 py-2.5 text-right">Điểm cao nhất</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white font-semibold">
                      {partAuditRows.map(({ part, totalRecords, approvedCount, exampleCount, reviewCount, prog }) => (
                        <tr key={part.partNumber} className="hover:bg-sky-50/50">
                          <td className="px-3 py-2 font-display font-extrabold text-slate-900 whitespace-nowrap">
                            Part {part.partNumber}
                          </td>
                          <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{part.sourcePage}</td>
                          <td className="px-3 py-2 text-slate-800">
                            <span className="font-bold">{part.primaryQuestionType}</span>
                            {part.partNumber === 12 && <span className="text-xs text-slate-500"> (5 cặp nối)</span>}
                            {part.partNumber === 22 && <span className="text-xs text-amber-700"> (16 tranh)</span>}
                          </td>
                          <td className="px-3 py-2 text-center tabular-nums">{totalRecords}</td>
                          <td className="px-3 py-2 text-center tabular-nums text-slate-500">{exampleCount}</td>
                          <td className="px-3 py-2 text-center tabular-nums text-emerald-700 font-extrabold">
                            {approvedCount}
                          </td>
                          <td className="px-3 py-2 text-center tabular-nums text-amber-700 font-extrabold">
                            {reviewCount}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-slate-700">
                            {part.importPhase === 'PHASE_2_NEEDS_REVIEW'
                              ? 'Tự đối chiếu'
                              : prog?.attemptsCount
                                ? `${prog.bestScorePercent}%`
                                : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-sky-50 font-extrabold text-slate-900 border-t border-slate-200">
                      <tr>
                        <td colSpan={3} className="px-3 py-2.5">
                          TỔNG CỘNG 25 PHẦN ĐỀ CƯƠNG HK1
                        </td>
                        <td className="px-3 py-2.5 text-center tabular-nums">
                          {liveApprovedOfficial.length + liveReviewOfficial.length + OFFICIAL_EXAMPLES.length}
                        </td>
                        <td className="px-3 py-2.5 text-center tabular-nums">{OFFICIAL_EXAMPLES.length}</td>
                        <td className="px-3 py-2.5 text-center tabular-nums text-emerald-700">
                          {liveApprovedOfficial.length}
                        </td>
                        <td className="px-3 py-2.5 text-center tabular-nums text-amber-700">
                          {liveReviewOfficial.length}
                        </td>
                        <td className="px-3 py-2.5 text-right text-[#0284C7]">100% đối chiếu</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-display font-extrabold text-slate-900 flex items-center gap-2">
                  <Database className="w-5 h-5 text-amber-500" />
                  Ghi chú kiểm duyệt học liệu gốc
                </h3>
                <div className="space-y-2.5">
                  {SOURCE_ANOMALIES.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-2">
                          {item.severity === 'RESOLVED_MULTI_ACCEPT' || item.severity === 'SOURCE_LOADED_VERIFIED' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                          )}
                          <span>
                            {item.partNumber > 0 ? `Part ${item.partNumber} – ${item.questionNumber}` : item.questionNumber}:{' '}
                            {item.titleVi}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-500">
                          {item.severity === 'RESOLVED_MULTI_ACCEPT'
                            ? 'Đã xử lý chấp nhận nhiều đáp án'
                            : item.severity === 'SOURCE_LOADED_VERIFIED'
                              ? 'Đã nạp & kiểm duyệt'
                              : item.severity === 'PENDING_SOURCE_FILE'
                                ? 'Chưa có tệp nguồn'
                                : 'Tự đối chiếu'}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                        Đề gốc: {item.rawSource}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700">{item.proposedActionVi}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
