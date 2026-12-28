import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudOff,
  Download,
  Flame,
  History,
  Printer,
  RefreshCw,
  Search,
  Star,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import type { StudentAccount } from '../../types/admin';
import { getUnitGrade, type GradeLevel, type PlayerProgressData } from '../../types/curriculum';
import { OFFICIAL_PARTS } from '../../data/parts';
import { ALL_20_UNITS } from '../../data/hk2Units';
import { GRADE_5_UNITS } from '../../data/grade5Units';
import { getLiveExtendedQuestionsForGrade } from '../../data/gradeRegistry';
import { getAnyQuestionById } from '../../data/questionLookup';
import {
  ACHIEVEMENT_CATALOG,
  getTotalGradeStars,
  getUnitCompletionStats,
} from '../../data/gamificationCatalog';
import {
  fetchStudentProgressForAdmin,
  type AdminStudentProgressResult,
} from '../../services/studentProgressService';
import {
  exportLearningReportToDocx,
  exportLearningReportToPrintableHtml,
  type LearningReportExportData,
} from '../../services/learningReportExport';
import { formatDateVi } from '../../services/gmailApprovalService';

interface AdminStudentProgressModalProps {
  student: StudentAccount;
  studentsList: StudentAccount[];
  cache: Map<string, AdminStudentProgressResult>;
  onSelectStudent: (student: StudentAccount) => void;
  onClose: () => void;
}

type ProgressSubTab = 'overview' | 'parts' | 'mistakes' | 'history';
type PartStatusFilter = 'ALL' | 'COMPLETED' | 'IN_PROGRESS' | 'NOT_STARTED';
type MistakeFilter = 'UNRESOLVED' | 'RESOLVED' | 'ALL';

const UNIT_LABEL_MAP: Record<string, string> = {
  ...Object.fromEntries(ALL_20_UNITS.map((u) => [u.id, `Unit ${u.number}`])),
  ...Object.fromEntries(GRADE_5_UNITS.map((u) => [u.id, `L5 · Unit ${u.number}`])),
  'g5-starter': 'L5 · Starter',
  review: 'Ôn tập HK1',
};

function formatDateTimeVi(ms?: number): string {
  if (!ms || ms <= 0) return 'Chưa có';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

function getStudentStatusBadge(student: StudentAccount): { label: string; className: string } {
  if (student.status === 'ACTIVE') {
    return {
      label: 'Đang học',
      className: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30',
    };
  }
  if (student.status === 'PENDING') {
    return {
      label: 'Chờ duyệt',
      className: 'bg-amber-500/20 text-amber-200 border border-amber-400/30',
    };
  }
  return {
    label: 'Tạm khóa',
    className: 'bg-rose-500/20 text-rose-200 border border-rose-400/30',
  };
}

function getSourceLabelVi(
  sourceType: string,
  questionId: string,
  grade: GradeLevel = 4
): string {
  if (questionId.startsWith('sim-')) return 'Phòng Lab';
  if (sourceType === 'OFFICIAL_OUTLINE') return grade === 5 ? 'Ôn tập Lớp 5' : 'Đề cương HK1';
  if (sourceType === 'EXTENDED_PRACTICE') return 'Mở rộng SGK';
  return 'Luyện tập';
}

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const AdminStudentProgressModal: React.FC<AdminStudentProgressModalProps> = ({
  student,
  studentsList,
  cache,
  onSelectStudent,
  onClose,
}) => {
  const ADMIN_PROGRESS_CACHE_TTL_MS = 60_000;
  const isFreshPositiveCache = (entry?: AdminStudentProgressResult): entry is AdminStudentProgressResult =>
    Boolean(entry && entry.ok && entry.found && Date.now() - entry.fetchedAtMs < ADMIN_PROGRESS_CACHE_TTL_MS);

  const initialCached = cache.get(student.studentKey);
  const initialHasFresh = isFreshPositiveCache(initialCached);
  const [result, setResult] = useState<AdminStudentProgressResult | null>(() =>
    initialHasFresh ? initialCached : null
  );
  const [loading, setLoading] = useState<boolean>(() => !initialHasFresh);
  const [fromSessionCache, setFromSessionCache] = useState<boolean>(() => initialHasFresh);
  const inferDefaultGrade = (s: StudentAccount): GradeLevel => {
    if (Array.isArray(s.allowedGrades) && s.allowedGrades.length === 1) {
      return s.allowedGrades[0] === 5 ? 5 : 4;
    }
    if (/^\s*(lớp\s*)?5\b/i.test(s.className || '')) return 5;
    return 4;
  };

  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>(() => inferDefaultGrade(student));
  const [activeTab, setActiveTab] = useState<ProgressSubTab>('overview');
  const [partFilter, setPartFilter] = useState<PartStatusFilter>('ALL');
  const [partSearch, setPartSearch] = useState('');
  const [mistakeFilter, setMistakeFilter] = useState<MistakeFilter>('UNRESOLVED');
  const [exportingDocx, setExportingDocx] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  useEffect(() => {
    const nextGrade = inferDefaultGrade(student);
    setSelectedGrade(nextGrade);
    if (nextGrade === 5 && activeTab === 'parts') {
      setActiveTab('overview');
    }
  }, [student.studentKey]);

  const loadProgress = useCallback(
    async (target: StudentAccount, forceRefresh: boolean) => {
      if (!forceRefresh) {
        const cached = cache.get(target.studentKey);
        if (
          cached &&
          cached.ok &&
          cached.found &&
          Date.now() - cached.fetchedAtMs < ADMIN_PROGRESS_CACHE_TTL_MS
        ) {
          setResult(cached);
          setFromSessionCache(true);
          setLoading(false);
          return;
        }
      }

      setLoading(true);
      setFromSessionCache(false);
      const res = await fetchStudentProgressForAdmin(target.studentKey || target.email);
      if (res.ok && res.found) {
        cache.set(target.studentKey, res);
      } else {
        cache.delete(target.studentKey);
      }
      setResult(res);
      setLoading(false);
    },
    [cache]
  );

  useEffect(() => {
    setExportMessage(null);
    void loadProgress(student, false);
  }, [student, loadProgress]);

  // Keyboard Escape & Left/Right navigation
  const currentIdx = useMemo(
    () => studentsList.findIndex((s) => s.studentKey === student.studentKey),
    [studentsList, student.studentKey]
  );
  const prevStudent = currentIdx > 0 ? studentsList[currentIdx - 1] : null;
  const nextStudent =
    currentIdx >= 0 && currentIdx < studentsList.length - 1 ? studentsList[currentIdx + 1] : null;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const progress: PlayerProgressData | null = result?.ok && result.found ? result.data : null;

  const liveApprovedExtended = useMemo(
    () => getLiveExtendedQuestionsForGrade(selectedGrade),
    [selectedGrade]
  );

  const analytics = useMemo(() => {
    if (!progress) return null;

    const attempts = (progress.attemptsHistory || []).filter(
      (a) => getUnitGrade(a.unitId) === selectedGrade
    );
    const officialAttempts = attempts.filter((a) => a.sourceType === 'OFFICIAL_OUTLINE');
    const officialCorrect = officialAttempts.filter((a) => a.isCorrect).length;
    const officialWrong = officialAttempts.length - officialCorrect;
    const officialAccuracy =
      officialAttempts.length > 0
        ? Math.round((officialCorrect / officialAttempts.length) * 100)
        : 0;

    const extendedAttempts = attempts.filter((a) => a.sourceType === 'EXTENDED_PRACTICE');
    const extendedCorrect = extendedAttempts.filter((a) => a.isCorrect).length;
    const extendedAccuracy =
      extendedAttempts.length > 0
        ? Math.round((extendedCorrect / extendedAttempts.length) * 100)
        : 0;
    const extendedMasteredIds = new Set(
      extendedAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    );

    const totalAttempts = attempts.length;
    const totalCorrect = attempts.filter((a) => a.isCorrect).length;
    const overallAccuracy =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    const gradedParts = OFFICIAL_PARTS.filter((p) => p.importPhase !== 'PHASE_2_NEEDS_REVIEW');
    const completedGradedParts = gradedParts.filter(
      (p) => progress.partProgress[p.partNumber]?.status === 'COMPLETED'
    ).length;
    const inProgressParts = OFFICIAL_PARTS.filter((p) => {
      const st = progress.partProgress[p.partNumber];
      return st && st.status === 'IN_PROGRESS';
    }).length;
    const totalStars = getTotalGradeStars(progress, selectedGrade);
    const maxStars = selectedGrade === 5 ? 60 : gradedParts.length * 3;

    const unitCompletion = getUnitCompletionStats(progress, selectedGrade);
    const completedUnitsCount = unitCompletion.filter((u) => u.isCompleted).length;

    const unitRows = unitCompletion.map((entry) => {
      const unitAll = attempts.filter((a) => a.unitId === entry.unit.id);
      const unitAllOk = unitAll.filter((a) => a.isCorrect).length;
      const unitAllPct = unitAll.length > 0 ? Math.round((unitAllOk / unitAll.length) * 100) : null;

      const unitOfficial = officialAttempts.filter((a) => a.unitId === entry.unit.id);
      const unitOfficialOk = unitOfficial.filter((a) => a.isCorrect).length;
      const unitOfficialPct =
        unitOfficial.length > 0 ? Math.round((unitOfficialOk / unitOfficial.length) * 100) : null;

      const unitExtendedCorrect = new Set(
        extendedAttempts
          .filter((a) => a.unitId === entry.unit.id && a.isCorrect)
          .map((a) => a.questionId)
      ).size;

      const unitMistakesOpen = Object.values(progress.mistakes || {}).filter(
        (m) => m.unitId === entry.unit.id && !m.resolved
      ).length;

      return {
        ...entry,
        allAttempts: unitAll.length,
        allCorrect: unitAllOk,
        allAccuracy: unitAllPct,
        officialAttempts: unitOfficial.length,
        officialCorrect: unitOfficialOk,
        officialAccuracy: unitOfficialPct,
        extendedMastered: unitExtendedCorrect,
        openMistakes: unitMistakesOpen,
      };
    });

    const weakUnits = unitRows
      .filter((u) => (u.allAttempts >= 2 && (u.allAccuracy ?? 100) < 75) || u.openMistakes >= 3)
      .sort((a, b) => (a.allAccuracy ?? 100) - (b.allAccuracy ?? 100));

    const allMistakes = Object.values(progress.mistakes || {})
      .filter((m) => getUnitGrade(m.unitId) === selectedGrade)
      .sort((a, b) => {
        if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
        if (b.mistakeCount !== a.mistakeCount) return b.mistakeCount - a.mistakeCount;
        return (b.lastPracticedAt || 0) - (a.lastPracticedAt || 0);
      });
    const unresolvedMistakesCount = allMistakes.filter((m) => !m.resolved).length;
    const resolvedMistakesCount = allMistakes.length - unresolvedMistakesCount;

    const simAttempts = attempts.filter((a) => a.questionId.startsWith('sim-'));
    const simCorrect = simAttempts.filter((a) => a.isCorrect).length;
    const simAccuracy =
      simAttempts.length > 0 ? Math.round((simCorrect / simAttempts.length) * 100) : null;

    const awarded = progress.awardedEventIds || [];
    const speakingDone = awarded.filter((id) => id.startsWith('sim-speak-')).length;
    const flashcardUnits = awarded.filter((id) => id.startsWith('sim-flashcards-')).length;
    const phonicsDone = awarded.filter((id) => id.startsWith('phonics-studio-')).length;
    const vocabLabDone = awarded.filter((id) => id.startsWith('vocab-lab:')).length;
    const bossesWon = new Set(
      awarded.filter((id) => id.startsWith('boss-win:')).map((id) => id.split(':')[1])
    ).size;
    const miniGamesWon = new Set(
      awarded.filter((id) => id.startsWith('minigame-win:')).map((id) => id.split(':')[1])
    ).size;

    const unlockedAchSet = new Set(progress.unlockedAchievementIds || []);
    const unlockedAchievements = ACHIEVEMENT_CATALOG.filter((a) => unlockedAchSet.has(a.id));

    const extendedByDifficulty = ([1, 2, 3] as const).map((lvl) => {
      const totalInBank = liveApprovedExtended.filter((q) => q.difficulty === lvl).length;
      const mastered = new Set(
        extendedAttempts
          .filter((a) => a.isCorrect && getAnyQuestionById(a.questionId)?.difficulty === lvl)
          .map((a) => a.questionId)
      ).size;
      return {
        level: lvl,
        label: lvl === 1 ? 'Cơ bản' : lvl === 2 ? 'Vận dụng' : 'Nâng cao',
        mastered,
        totalInBank,
      };
    });

    const isDailyQuestToday = progress.dailyQuest?.dateKey === getTodayDateKey();

    return {
      officialAttempts,
      officialCorrect,
      officialWrong,
      officialAccuracy,
      extendedAttempts,
      extendedCorrect,
      extendedAccuracy,
      extendedMasteredCount: extendedMasteredIds.size,
      extendedByDifficulty,
      totalAttempts,
      totalCorrect,
      overallAccuracy,
      completedGradedParts,
      totalGradedParts: gradedParts.length,
      inProgressParts,
      totalStars,
      maxStars,
      completedUnitsCount,
      unitRows,
      weakUnits,
      allMistakes,
      unresolvedMistakesCount,
      resolvedMistakesCount,
      simAttempts: simAttempts.length,
      simAccuracy,
      speakingDone,
      flashcardUnits,
      phonicsDone,
      vocabLabDone,
      bossesWon,
      miniGamesWon,
      unlockedAchievements,
      isDailyQuestToday,
      sortedAttempts: [...attempts].sort((a, b) => (b.attemptedAt || 0) - (a.attemptedAt || 0)),
    };
  }, [progress, liveApprovedExtended, selectedGrade]);

  const filteredParts = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    return OFFICIAL_PARTS.filter((part) => {
      const prog = progress?.partProgress?.[part.partNumber];
      const status = prog?.status ?? 'NOT_STARTED';
      if (partFilter !== 'ALL' && status !== partFilter) return false;
      if (q) {
        const hay = `${part.partNumber} ${part.title} ${part.vietnameseTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [progress, partFilter, partSearch]);

  const filteredMistakes = useMemo(() => {
    if (!analytics) return [];
    if (mistakeFilter === 'UNRESOLVED') {
      return analytics.allMistakes.filter((m) => !m.resolved);
    }
    if (mistakeFilter === 'RESOLVED') {
      return analytics.allMistakes.filter((m) => m.resolved);
    }
    return analytics.allMistakes;
  }, [analytics, mistakeFilter]);

  const buildExportData = (): LearningReportExportData | null => {
    if (!progress || !analytics) return null;
    const rawClass = (student.className || '').trim();
    const resolvedClassName = rawClass || `Lớp ${selectedGrade}`;
    return {
      studentName: student.fullName || student.email,
      className: resolvedClassName,
      grade: selectedGrade,
      email: student.email,
      reportDateVi: formatDateVi(Date.now()),
      officialAttempts: analytics.officialAttempts.length,
      officialCorrect: analytics.officialCorrect,
      officialWrong: analytics.officialWrong,
      officialAccuracy: analytics.officialAccuracy,
      completedPartsCount: selectedGrade === 5 ? 0 : analytics.completedGradedParts,
      totalGradedParts: selectedGrade === 5 ? 0 : analytics.totalGradedParts,
      completedUnitsCount: analytics.completedUnitsCount,
      bestCombo: progress.bestCombo,
      xp: progress.xp,
      extendedAttempts: analytics.extendedAttempts.length,
      extendedCorrect: analytics.extendedCorrect,
      extendedAccuracy: analytics.extendedAccuracy,
      extendedMasteredCount: analytics.extendedMasteredCount,
      extendedTotalInBank: liveApprovedExtended.length,
      extendedByDifficulty: analytics.extendedByDifficulty,
      labAttempts: analytics.simAttempts,
      labAccuracy: analytics.simAccuracy,
      speakingDone: analytics.speakingDone,
      flashcardUnits: analytics.flashcardUnits,
      unitRows: analytics.unitRows.map((u) => ({
        unitNumber: u.unit.number,
        title: u.unit.title,
        attempts: u.allAttempts,
        correct: u.allCorrect,
        accuracy: u.allAccuracy,
      })),
      suggestedUnitNumbers: analytics.weakUnits.map((u) => u.unit.number),
      partRows:
        selectedGrade === 5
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
                    : 'Chưa học';
              const bestScoreLabel = isReviewPart
                ? 'Ôn trực tiếp'
                : prog
                  ? `${prog.bestScorePercent}% (${prog.stars} sao)`
                  : '—';
              return {
                partNumber: p.partNumber,
                title: p.vietnameseTitle,
                isReviewPart,
                statusLabel,
                bestScoreLabel,
              };
            }),
    };
  };

  const handleExportDocx = async () => {
    const payload = buildExportData();
    if (!payload) return;
    setExportingDocx(true);
    setExportMessage(null);
    try {
      const filename = await exportLearningReportToDocx(payload);
      setExportMessage(`Đã tải file Word: ${filename}`);
    } catch {
      setExportMessage('Không thể tạo file Word. Vui lòng thử lại.');
    } finally {
      setExportingDocx(false);
    }
  };

  const handleExportPrintableHtml = () => {
    const payload = buildExportData();
    if (!payload) return;
    const filename = exportLearningReportToPrintableHtml(payload);
    setExportMessage(`Đã tải bản in / PDF: ${filename}`);
  };

  const statusBadge = getStudentStatusBadge(student);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-student-progress-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Structural Navy Header */}
        <div className="bg-[#0F1E3F] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#FCD34D] shrink-0" />
              <h3
                id="admin-student-progress-title"
                className="text-base sm:text-lg font-display font-extrabold truncate"
              >
                Tiến độ học tập · {student.fullName}
              </h3>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 truncate">
              {/^lớp\b/i.test((student.className || '').trim())
                ? student.className.trim()
                : `Lớp ${(student.className || '').trim() || selectedGrade}`}{' '}
              · {student.email} · Thiết bị:{' '}
              <span className="tabular-nums">
                {student.devices.length}/{student.maxDevices}
              </span>{' '}
              · Đăng nhập gần nhất:{' '}
              <span className="tabular-nums">{formatDateTimeVi(student.lastLoginAtMs)}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {studentsList.length > 1 && (
              <div className="inline-flex items-center rounded-lg bg-white/10 border border-white/15 mr-1">
                <button
                  type="button"
                  disabled={!prevStudent}
                  onClick={() => prevStudent && onSelectStudent(prevStudent)}
                  className="p-2 hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed rounded-l-lg"
                  title={prevStudent ? `Học sinh trước: ${prevStudent.fullName}` : 'Đầu danh sách'}
                  aria-label="Học sinh trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs font-bold tabular-nums text-slate-200">
                  {currentIdx >= 0 ? `${currentIdx + 1}/${studentsList.length}` : '—'}
                </span>
                <button
                  type="button"
                  disabled={!nextStudent}
                  onClick={() => nextStudent && onSelectStudent(nextStudent)}
                  className="p-2 hover:bg-white/10 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed rounded-r-lg"
                  title={nextStudent ? `Học sinh tiếp: ${nextStudent.fullName}` : 'Cuối danh sách'}
                  aria-label="Học sinh tiếp theo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={() => void loadProgress(student, true)}
              className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
              title="Đọc lại dữ liệu mới nhất từ Cloud (1 lượt đọc)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Làm mới</span>
            </button>

            {progress && (
              <>
                <button
                  type="button"
                  disabled={exportingDocx}
                  onClick={() => void handleExportDocx()}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-sky-500/25 hover:bg-sky-500/35 border border-sky-300/30 text-sky-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-50"
                  title="Tải báo cáo học tập file Word (.docx)"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">
                    {exportingDocx ? 'Đang xuất...' : 'Word'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPrintableHtml}
                  className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  title="Tải bản in / lưu PDF"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">In / PDF</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              aria-label="Đóng cửa sổ tiến độ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Export toast line */}
        {exportMessage && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2 shrink-0">
            <span>{exportMessage}</span>
            <button
              type="button"
              onClick={() => setExportMessage(null)}
              className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
              aria-label="Ẩn thông báo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Scrollable Viewport */}
        <div className="flex-1 overflow-y-auto">
          {/* 1. Loading Skeleton */}
          {loading && (
            <div className="p-6 space-y-5 animate-pulse">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 rounded-xl bg-slate-100 border border-slate-200" />
                ))}
              </div>
              <div className="h-10 w-80 rounded-lg bg-slate-100" />
              <div className="space-y-2.5">
                {[1, 2, 3, 4, 5, 6].map((r) => (
                  <div key={r} className="h-10 rounded-lg bg-slate-100" />
                ))}
              </div>
            </div>
          )}

          {/* 2. Error State */}
          {!loading && result && !result.ok && (
            <div className="p-8 text-center max-w-md mx-auto space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-slate-900">
                  Không tải được dữ liệu tiến độ
                </h4>
                <p className="text-sm text-slate-600">
                  {result.errorMessage || 'Đã xảy ra lỗi khi đọc tiến độ học sinh từ Cloud.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadProgress(student, true)}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-[#0F1E3F] hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Thử tải lại
              </button>
            </div>
          )}

          {/* 3. Empty State (Not synced yet) */}
          {!loading && result && result.ok && !result.found && (
            <div className="p-8 sm:p-10 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
                <CloudOff className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-extrabold text-slate-900">
                  Học sinh chưa có dữ liệu đồng bộ trên Cloud
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Tài khoản <span className="font-bold text-slate-800">{student.email}</span> hiện
                  chưa có bản ghi tiến độ học tập nào được đồng bộ lên máy chủ. Khi học sinh đăng
                  nhập và làm ít nhất một câu hỏi, dữ liệu sẽ tự động đồng bộ sau vài giây.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-xs text-slate-600 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span>Đăng nhập gần nhất:</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {formatDateTimeVi(student.lastLoginAtMs)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Thiết bị đã đăng nhập:</span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {student.devices.length}/{student.maxDevices} thiết bị
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void loadProgress(student, true)}
                className="min-h-[38px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Kiểm tra lại trên Cloud
              </button>
            </div>
          )}

          {/* 4. Populated Progress Dashboard */}
          {!loading && progress && analytics && (
            <div className="divide-y divide-slate-200">
              {/* Quiet Sync Meta Strip */}
              <div className="px-5 py-2.5 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Đồng bộ Cloud gần nhất:{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {formatDateTimeVi(result?.cloudUpdatedAtMs)}
                    </strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    Ngày học gần nhất:{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {progress.lastActiveDateKey || '—'}
                    </strong>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    Chuỗi{' '}
                    <strong className="text-slate-900 tabular-nums">
                      {progress.dailyStreakDays} ngày
                    </strong>
                  </span>
                </div>
                <span className="text-[11px] text-slate-500">
                  {fromSessionCache
                    ? 'Đang đọc từ bộ nhớ tạm phiên (0 lượt đọc Firestore)'
                    : 'Vừa tải từ Cloud (1 lượt đọc)'}
                </span>
              </div>

              {/* 4-Column Single-Elevation KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 bg-white">
                <div className="px-5 py-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Cấp độ &amp; Kinh nghiệm
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-slate-900 tabular-nums">
                      Lv. {progress.level}
                    </span>
                    <span className="text-xs font-bold text-sky-700 tabular-nums">
                      {progress.xp.toLocaleString('vi-VN')} XP
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    Combo cao nhất: {progress.bestCombo} · {progress.gold.toLocaleString('vi-VN')}{' '}
                    Vàng
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {selectedGrade === 5 ? 'Sao tích lũy Lớp 5' : 'Đề cương HK1 (25 phần)'}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    {selectedGrade === 5 ? (
                      <>
                        <span className="text-2xl font-display font-extrabold text-teal-700 inline-flex items-center gap-1 tabular-nums">
                          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                          {analytics.totalStars}/{analytics.maxStars}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">sao (20 Unit)</span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl font-display font-extrabold text-slate-900 tabular-nums">
                          {analytics.completedGradedParts}/{analytics.totalGradedParts}
                        </span>
                        <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-0.5 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                          {analytics.totalStars}/{analytics.maxStars}
                        </span>
                      </>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    {selectedGrade === 5
                      ? `Đề ôn Lớp 5: ${analytics.officialCorrect}/${analytics.officialAttempts} câu đúng`
                      : `Đang làm: ${analytics.inProgressParts} phần · Tự đối chiếu: 2 phần`}
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Unit SGK &amp; Mở rộng
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-2xl font-display font-extrabold text-slate-900 tabular-nums">
                      {analytics.completedUnitsCount}/20
                    </span>
                    <span className="text-xs font-semibold text-slate-600">Unit đạt chuẩn</span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    Mở rộng SGK: {analytics.extendedMasteredCount} câu đúng · Boss:{' '}
                    {analytics.bossesWon}/6
                  </div>
                </div>

                <div className="px-5 py-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Độ chính xác gần đây
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span
                      className={`text-2xl font-display font-extrabold tabular-nums ${
                        analytics.overallAccuracy === null
                          ? 'text-slate-400'
                          : analytics.overallAccuracy >= 80
                            ? 'text-emerald-700'
                            : analytics.overallAccuracy >= 60
                              ? 'text-amber-600'
                              : 'text-rose-600'
                      }`}
                    >
                      {analytics.overallAccuracy !== null ? `${analytics.overallAccuracy}%` : '—'}
                    </span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      ({analytics.totalCorrect}/{analytics.totalAttempts} lượt)
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    Câu sai chưa sửa:{' '}
                    <strong
                      className={
                        analytics.unresolvedMistakesCount > 0 ? 'text-rose-600' : 'text-emerald-700'
                      }
                    >
                      {analytics.unresolvedMistakesCount}
                    </strong>{' '}
                    · Đã sửa: {analytics.resolvedMistakesCount}
                  </div>
                </div>
              </div>

              {/* Segmented Sub-Tab Navigation + Grade 4/5 Switcher */}
              <div className="px-5 py-2.5 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'overview' as const, label: `Tổng quan & 20 Unit L${selectedGrade}`, icon: Target },
                    ...(selectedGrade === 4
                      ? [
                          {
                            id: 'parts' as const,
                            label: `25 Phần Đề cương (${analytics.completedGradedParts}/${analytics.totalGradedParts})`,
                            icon: BookOpen,
                          },
                        ]
                      : []),
                    {
                      id: 'mistakes' as const,
                      label: `Câu hay sai (${analytics.unresolvedMistakesCount})`,
                      icon: AlertTriangle,
                    },
                    {
                      id: 'history' as const,
                      label: `Lịch sử gần đây (${analytics.sortedAttempts.length})`,
                      icon: History,
                    },
                  ]
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#0F1E3F] text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
                </div>

                {/* Grade 4 / Grade 5 switcher for student analytics */}
                <div
                  className="inline-flex items-center p-0.5 rounded-lg bg-white border border-slate-200 shadow-xs"
                  role="group"
                  aria-label="Chọn khối lớp xem tiến độ học sinh"
                >
                  {([4, 5] as const).map((g) => {
                    const active = selectedGrade === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setSelectedGrade(g);
                          if (g === 5 && activeTab === 'parts') {
                            setActiveTab('overview');
                          }
                        }}
                        className={`min-h-[30px] px-2.5 py-1 rounded-md text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? g === 5
                              ? 'bg-[#D97706] text-white'
                              : 'bg-[#0284C7] text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        Lớp {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 1: OVERVIEW & 10 UNITS */}
              {activeTab === 'overview' && (
                <div className="p-5 space-y-6">
                  {/* Daily Activity & Weak Units Summary Strip */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          Hoạt động ngày {progress.dailyQuest?.dateKey || 'gần nhất'}
                        </h4>
                        <span className="text-[11px] font-bold text-slate-500">
                          {analytics.isDailyQuestToday ? 'Hôm nay' : 'Phiên học gần nhất'}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center pt-1">
                        <div className="rounded-lg bg-slate-50 border border-slate-200/80 py-2 px-1">
                          <div className="text-lg font-extrabold text-slate-900 tabular-nums">
                            {progress.dailyQuest?.answeredToday ?? 0}
                          </div>
                          <div className="text-[11px] text-slate-500">Câu đã làm</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200/80 py-2 px-1">
                          <div className="text-lg font-extrabold text-emerald-700 tabular-nums">
                            {progress.dailyQuest?.correctToday ?? 0}
                          </div>
                          <div className="text-[11px] text-slate-500">Câu đúng</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200/80 py-2 px-1">
                          <div className="text-lg font-extrabold text-sky-700 tabular-nums">
                            {progress.dailyQuest?.simulationsToday ?? 0}
                          </div>
                          <div className="text-[11px] text-slate-500">Lab / Game</div>
                        </div>
                        <div className="rounded-lg bg-slate-50 border border-slate-200/80 py-2 px-1">
                          <div className="text-lg font-extrabold text-amber-700 tabular-nums">
                            {progress.dailyQuest?.mistakesFixedToday ?? 0}
                          </div>
                          <div className="text-[11px] text-slate-500">Sửa lỗi</div>
                        </div>
                      </div>
                      <div className="pt-1 text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                        <span>
                          Phát âm Lab: <strong className="tabular-nums">{analytics.speakingDone}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Phonics Studio:{' '}
                          <strong className="tabular-nums">{analytics.phonicsDone}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Luyện Từ vựng:{' '}
                          <strong className="tabular-nums">{analytics.vocabLabDone}</strong>
                        </span>
                        <span>·</span>
                        <span>
                          Flashcards:{' '}
                          <strong className="tabular-nums">{analytics.flashcardUnits}</strong> Unit
                        </span>
                        <span>·</span>
                        <span>
                          Mini Game thắng:{' '}
                          <strong className="tabular-nums">{analytics.miniGamesWon}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                          Nhận xét nhanh &amp; Cần lưu ý
                        </h4>
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {analytics.unlockedAchievements.length}/{ACHIEVEMENT_CATALOG.length} huy hiệu
                        </span>
                      </div>
                      {analytics.weakUnits.length > 0 ? (
                        <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2.5 text-xs text-amber-950 space-y-1">
                          <div className="font-extrabold">
                            Unit cần ôn tập thêm ({analytics.weakUnits.length}):
                          </div>
                          <p className="leading-relaxed">
                            {analytics.weakUnits
                              .map(
                                (u) =>
                                  `Unit ${u.unit.number} (${u.unit.title}${
                                    u.allAccuracy !== null ? ` — ${u.allAccuracy}%` : ''
                                  }${u.openMistakes > 0 ? `, ${u.openMistakes} lỗi` : ''})`
                              )
                              .join('; ')}
                            .
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2.5 text-xs text-emerald-900">
                          Chưa ghi nhận Unit nào có tỷ lệ sai cao trong các lượt làm bài gần đây.
                        </div>
                      )}

                      {analytics.unlockedAchievements.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {analytics.unlockedAchievements.slice(0, 6).map((ach) => (
                            <span
                              key={ach.id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold"
                            >
                              <Award className="w-3 h-3 text-amber-500" />
                              {ach.titleVi}
                            </span>
                          ))}
                          {analytics.unlockedAchievements.length > 6 && (
                            <span className="text-[11px] font-bold text-slate-500 px-1 py-0.5">
                              +{analytics.unlockedAchievements.length - 6} huy hiệu khác
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 20 Units Mastery Table */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                      Tiến độ 20 Unit SGK Tiếng Anh {selectedGrade} · Global Success (HK1 &amp; HK2)
                    </h4>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-500">
                            <th className="py-2.5 px-3">Unit</th>
                            <th className="py-2.5 px-3">Trạng thái</th>
                            <th className="py-2.5 px-3 text-right">Luyện gần đây</th>
                            <th className="py-2.5 px-3 text-right">Mở rộng đúng</th>
                            <th className="py-2.5 px-3 text-right">Câu sai chưa sửa</th>
                            <th className="py-2.5 px-3 text-right">Đánh giá</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {analytics.unitRows.map((row) => {
                            const acc = row.allAccuracy;
                            const statusLabel = row.isCompleted
                              ? 'Hoàn thành'
                              : row.uniqueCorrect > 0 || row.allAttempts > 0
                                ? 'Đang luyện'
                                : 'Chưa học';
                            const statusCls = row.isCompleted
                              ? 'text-emerald-700 font-bold'
                              : row.uniqueCorrect > 0 || row.allAttempts > 0
                                ? 'text-sky-700 font-bold'
                                : 'text-slate-400 font-medium';
                            const remark =
                              acc === null
                                ? row.isCompleted
                                  ? 'Đã vượt chuẩn'
                                  : 'Chưa có lượt gần đây'
                                : acc >= 85
                                  ? 'Rất tốt'
                                  : acc >= 70
                                    ? 'Khá'
                                    : 'Cần củng cố';
                            const remarkCls =
                              acc === null
                                ? 'text-slate-500'
                                : acc >= 85
                                  ? 'text-emerald-700 font-bold'
                                  : acc >= 70
                                    ? 'text-amber-700 font-bold'
                                    : 'text-rose-700 font-bold';

                            return (
                              <tr key={row.unit.id} className="hover:bg-slate-50/80">
                                <td className="py-2.5 px-3">
                                  <div className="font-bold text-slate-900">
                                    Unit {row.unit.number}: {row.unit.title}
                                  </div>
                                </td>
                                <td className={`py-2.5 px-3 whitespace-nowrap ${statusCls}`}>
                                  {statusLabel}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                  {row.allAttempts > 0 ? (
                                    <span className="font-semibold text-slate-800">
                                      {row.allCorrect}/{row.allAttempts} ({acc}%)
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">—</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                  {row.extendedMastered > 0 ? row.extendedMastered : '—'}
                                </td>
                                <td className="py-2.5 px-3 text-right tabular-nums">
                                  {row.openMistakes > 0 ? (
                                    <span className="font-bold text-rose-600">
                                      {row.openMistakes}
                                    </span>
                                  ) : (
                                    <span className="text-slate-400">0</span>
                                  )}
                                </td>
                                <td className={`py-2.5 px-3 text-right whitespace-nowrap ${remarkCls}`}>
                                  {remark}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: 25 OFFICIAL OUTLINE PARTS */}
              {activeTab === 'parts' && (
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'ALL', label: 'Tất cả (25)' },
                          { id: 'COMPLETED', label: 'Hoàn thành' },
                          { id: 'IN_PROGRESS', label: 'Đang làm' },
                          { id: 'NOT_STARTED', label: 'Chưa học' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setPartFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            partFilter === f.id
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={partSearch}
                        onChange={(e) => setPartSearch(e.target.value)}
                        placeholder="Tìm theo số phần hoặc tên bài..."
                        className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-500">
                          <th className="py-2.5 px-3 w-16">Phần</th>
                          <th className="py-2.5 px-3">Nội dung Đề cương HK1</th>
                          <th className="py-2.5 px-3">Trạng thái</th>
                          <th className="py-2.5 px-3 text-right">Điểm cao nhất</th>
                          <th className="py-2.5 px-3 text-right">Sao</th>
                          <th className="py-2.5 px-3 text-right">Số lượt</th>
                          <th className="py-2.5 px-3 text-right">Luyện gần nhất</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredParts.map((part) => {
                          const prog = progress.partProgress[part.partNumber];
                          const isReview = part.importPhase === 'PHASE_2_NEEDS_REVIEW';
                          const status = prog?.status ?? 'NOT_STARTED';
                          const statusText = isReview
                            ? 'Tự đối chiếu'
                            : status === 'COMPLETED'
                              ? 'Hoàn thành'
                              : status === 'IN_PROGRESS'
                                ? 'Đang làm'
                                : 'Chưa học';
                          const statusColor = isReview
                            ? 'text-slate-500'
                            : status === 'COMPLETED'
                              ? 'text-emerald-700 font-bold'
                              : status === 'IN_PROGRESS'
                                ? 'text-sky-700 font-bold'
                                : 'text-slate-400';

                          return (
                            <tr key={part.partNumber} className="hover:bg-slate-50/80">
                              <td className="py-2.5 px-3 font-extrabold text-slate-900 tabular-nums">
                                P.{part.partNumber}
                              </td>
                              <td className="py-2.5 px-3">
                                <div className="font-semibold text-slate-900">
                                  {part.vietnameseTitle}
                                </div>
                                <div className="text-[11px] text-slate-500">{part.title}</div>
                              </td>
                              <td className={`py-2.5 px-3 whitespace-nowrap ${statusColor}`}>
                                {statusText}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums font-bold text-slate-800">
                                {prog ? `${prog.bestScorePercent}%` : '—'}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                {prog && prog.stars > 0 ? (
                                  <span className="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                                    {prog.stars}
                                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                                  </span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                                {prog ? prog.attemptsCount : '0'}
                              </td>
                              <td className="py-2.5 px-3 text-right tabular-nums text-xs text-slate-500 whitespace-nowrap">
                                {prog?.lastPracticedAt ? formatDateTimeVi(prog.lastPracticedAt) : '—'}
                              </td>
                            </tr>
                          );
                        })}
                        {filteredParts.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                              Không có phần nào khớp với bộ lọc hiện tại.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB 3: MISTAKES */}
              {activeTab === 'mistakes' && (
                <div className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          {
                            id: 'UNRESOLVED',
                            label: `Chưa sửa (${analytics.unresolvedMistakesCount})`,
                          },
                          {
                            id: 'RESOLVED',
                            label: `Đã sửa (${analytics.resolvedMistakesCount})`,
                          },
                          {
                            id: 'ALL',
                            label: `Tất cả (${analytics.allMistakes.length})`,
                          },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setMistakeFilter(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            mistakeFilter === f.id
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">
                      Ưu tiên hiển thị các câu sai nhiều lần nhất để Admin dễ kèm thêm.
                    </span>
                  </div>

                  {filteredMistakes.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 py-10 px-4 text-center space-y-1">
                      <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                      <div className="text-sm font-bold text-slate-800">
                        {mistakeFilter === 'UNRESOLVED'
                          ? 'Không còn câu sai nào chưa sửa'
                          : 'Chưa có dữ liệu câu sai trong mục này'}
                      </div>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 overflow-hidden">
                      {filteredMistakes.map((m) => {
                        const qItem = getAnyQuestionById(m.questionId);
                        const promptText =
                          qItem?.questionText || qItem?.instruction || m.questionId;
                        const unitLabel = UNIT_LABEL_MAP[m.unitId] || m.unitId;
                        return (
                          <div key={m.questionId} className="p-3.5 hover:bg-slate-50/70 space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`font-extrabold ${
                                    m.resolved ? 'text-emerald-700' : 'text-rose-700'
                                  }`}
                                >
                                  {m.resolved ? 'Đã sửa' : `Sai ${m.mistakeCount} lần`}
                                </span>
                                <span className="text-slate-300">·</span>
                                <span className="font-semibold text-slate-700">{unitLabel}</span>
                                {m.partNumber > 0 && (
                                  <>
                                    <span className="text-slate-300">·</span>
                                    <span className="text-slate-600">Phần {m.partNumber}</span>
                                  </>
                                )}
                              </div>
                              <span className="text-slate-500 tabular-nums">
                                {formatDateTimeVi(m.lastPracticedAt)}
                              </span>
                            </div>

                            <div className="text-sm font-semibold text-slate-900 leading-snug">
                              {promptText}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                              <span>
                                Học sinh chọn:{' '}
                                <strong className="text-rose-700">
                                  {m.lastStudentAnswer || '(Bỏ trống)'}
                                </strong>
                              </span>
                              <span>
                                Đáp án đúng:{' '}
                                <strong className="text-emerald-700">
                                  {m.correctAnswerDisplay || '—'}
                                </strong>
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: RECENT ATTEMPTS HISTORY */}
              {activeTab === 'history' && (
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      Hiển thị tối đa 80 lượt trả lời mới nhất được đồng bộ trên Cloud.
                    </span>
                    <span className="tabular-nums font-semibold text-slate-700">
                      Tổng {analytics.sortedAttempts.length} lượt
                    </span>
                  </div>

                  {analytics.sortedAttempts.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 py-10 px-4 text-center text-sm text-slate-600">
                      Chưa có lịch sử lượt làm bài gần đây.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase text-slate-500">
                            <th className="py-2.5 px-3">Thời gian</th>
                            <th className="py-2.5 px-3">Nguồn / Unit</th>
                            <th className="py-2.5 px-3">Câu hỏi &amp; Trả lời</th>
                            <th className="py-2.5 px-3 text-right">Kết quả</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {analytics.sortedAttempts.map((att, idx) => {
                            const qItem = getAnyQuestionById(att.questionId);
                            const promptText =
                              qItem?.questionText || qItem?.instruction || att.questionId;
                            const unitLabel = UNIT_LABEL_MAP[att.unitId] || att.unitId;
                            return (
                              <tr
                                key={`${att.questionId}-${att.attemptedAt}-${idx}`}
                                className="hover:bg-slate-50/80 align-top"
                              >
                                <td className="py-2.5 px-3 whitespace-nowrap text-xs text-slate-500 tabular-nums">
                                  {formatDateTimeVi(att.attemptedAt)}
                                </td>
                                <td className="py-2.5 px-3 whitespace-nowrap">
                                  <div className="font-semibold text-slate-800">
                                    {getSourceLabelVi(att.sourceType, att.questionId, selectedGrade)}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {unitLabel}
                                    {att.partNumber > 0 ? ` · Phần ${att.partNumber}` : ''}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3">
                                  <div className="font-medium text-slate-900 line-clamp-2">
                                    {promptText}
                                  </div>
                                  <div className="text-[11px] text-slate-600 mt-0.5">
                                    Trả lời:{' '}
                                    <span
                                      className={
                                        att.isCorrect
                                          ? 'font-bold text-emerald-700'
                                          : 'font-bold text-rose-700'
                                      }
                                    >
                                      {att.studentAnswerDisplay || '(Trống)'}
                                    </span>
                                    {!att.isCorrect && att.correctAnswerDisplay && (
                                      <>
                                        {' '}
                                        · Đúng:{' '}
                                        <span className="font-bold text-emerald-700">
                                          {att.correctAnswerDisplay}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </td>
                                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                                  {att.isCorrect ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                                      <CheckCircle2 className="w-4 h-4" />
                                      Đúng
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-600">
                                      <XCircle className="w-4 h-4" />
                                      Sai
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
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
