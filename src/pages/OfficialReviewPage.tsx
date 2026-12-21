import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileCheck2,
  Headphones,
  Play,
  RotateCcw,
  Shuffle,
  Star,
  Volume2,
} from 'lucide-react';
import type { AppRoute, PartMeta, QuestionType } from '../types/curriculum';
import { OFFICIAL_PARTS } from '../data/parts';
import {
  getApprovedQuestionsByPart,
  getLiveApprovedOfficialQuestions,
  getReviewQuestionsByPart,
} from '../data/officialQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import {
  getMockExamQuestions,
  MOCK_EXAMS,
  type MockExamMeta,
} from '../data/mockExams';
import {
  getCompletedOfficialPartsCount,
  getTotalOfficialStars,
} from '../data/gamificationCatalog';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';

interface OfficialReviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

type FilterMode = 'all' | 'not-started' | 'in-progress' | 'completed' | 'has-mistakes';

const QUESTION_TYPE_VI: Record<QuestionType, string> = {
  LetterReorder: 'Ghép chữ cái',
  WordReorder: 'Sắp xếp câu',
  MultipleChoice: 'Trắc nghiệm',
  MultipleAcceptedChoice: 'Trắc nghiệm mở',
  ClockReading: 'Đọc đồng hồ',
  ClockSetting: 'Kéo kim đồng hồ',
  ImageCompletion: 'Hoàn thành câu',
  ImageNumbering: 'Đánh số tranh',
  Matching: 'Đọc & nối cặp',
  ColumnSort: 'Kéo thả phân loại',
  WordHighlight: 'Bấm chọn từ trong câu',
  ReadingTrueFalse: 'Đọc hiểu Đ/S',
  ReadingComprehension: 'Đọc hiểu',
  MultipleBlanks: 'Điền chỗ trống',
  WordBankCompletion: 'Điền từ khung',
  FillMissingLetters: 'Điền chữ cái',
  FillBlank: 'Điền từ',
  WordForm: 'Chia dạng từ',
  ErrorCorrection: 'Tìm & sửa lỗi',
  Translation: 'Dịch câu',
  TrueFalse: 'Chọn Đúng/Sai',
  ListeningChoice: 'Nghe chọn đáp án',
  ListeningNumbering: 'Nghe đánh số',
  ListeningDictation: 'Nghe chính tả',
  SpeakingPractice: 'Luyện nói',
};

function formatUnitLabels(unitIds: string[]): string {
  const nums = unitIds
    .map((id) => id.replace(/^unit-/i, '').trim())
    .filter(Boolean);
  if (nums.length === 0) return 'Tổng hợp';
  if (nums.length === 1) return `Unit ${nums[0]}`;
  return `Unit ${nums.join(', ')}`;
}

export const OfficialReviewPage: React.FC<OfficialReviewPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();
  const [sectionTab, setSectionTab] = useState<'outline-25' | 'mock-exams'>('outline-25');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [shuffleMode, setShuffleMode] = useState(false);
  const [mockSemesterFilter, setMockSemesterFilter] = useState<'all' | 'hk1' | 'hk2'>('all');
  const [selectedExamCode, setSelectedExamCode] = useState<number>(101);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const visibleOfficialParts = useMemo(
    () =>
      OFFICIAL_PARTS.filter(
        (p) => p.unitIds.length === 0 || p.unitIds.some((uid) => isUnitVisible(uid))
      ),
    [isUnitVisible]
  );

  const scoredParts = useMemo(() => {
    void overlayVersion;
    return visibleOfficialParts.filter(
      (p) => getApprovedQuestionsByPart(p.partNumber).some((q) => isUnitVisible(q.unitId))
    );
  }, [overlayVersion, visibleOfficialParts, isUnitVisible]);

  const liveOfficialCount = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedOfficialQuestions().filter((q) => isUnitVisible(q.unitId)).length;
  }, [overlayVersion, isUnitVisible]);

  const completedPartsCount = useMemo(() => getCompletedOfficialPartsCount(progress), [progress]);
  const totalStars = useMemo(() => getTotalOfficialStars(progress), [progress]);
  const maxScoredStars = scoredParts.length * 3;
  const overallPercent = Math.round(
    (completedPartsCount / Math.max(1, scoredParts.length)) * 100
  );

  const visibleMockExams = useMemo(() => {
    void overlayVersion;
    return MOCK_EXAMS.filter((exam) => {
      const qs = getMockExamQuestions(exam.code);
      return qs.some((q) => isUnitVisible(q.unitId));
    });
  }, [overlayVersion, isUnitVisible]);

  const filteredMockExams = useMemo(() => {
    if (mockSemesterFilter === 'all') return visibleMockExams;
    return visibleMockExams.filter((exam) => exam.semester === mockSemesterFilter);
  }, [visibleMockExams, mockSemesterFilter]);

  const completedMockCount = useMemo(
    () =>
      visibleMockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED')
        .length,
    [visibleMockExams, progress.partProgress]
  );

  const officialMistakeIds = useMemo(() => {
    void overlayVersion;
    return Object.values(progress.mistakes)
      .filter((m) => {
        if (m.resolved || m.partNumber < 1 || m.partNumber > 25) return false;
        const q = getAnyQuestionById(m.questionId);
        return Boolean(q && isUnitVisible(q.unitId));
      })
      .map((m) => m.questionId);
  }, [progress.mistakes, overlayVersion, isUnitVisible]);

  const mockExamMistakeIds = useMemo(() => {
    void overlayVersion;
    return Object.values(progress.mistakes)
      .filter((m) => {
        if (m.resolved) return false;
        const isMockCode =
          (m.partNumber >= 101 && m.partNumber <= 105) ||
          (m.partNumber >= 201 && m.partNumber <= 299);
        if (!isMockCode) return false;
        const q = getAnyQuestionById(m.questionId);
        return Boolean(q && isUnitVisible(q.unitId));
      })
      .map((m) => m.questionId);
  }, [progress.mistakes, overlayVersion, isUnitVisible]);

  // Build normalized status entries for visible official parts (filtering questions by visible Units)
  const partEntries = useMemo(() => {
    void overlayVersion;
    return visibleOfficialParts
      .map((part) => {
        const approvedQuestions = getApprovedQuestionsByPart(part.partNumber).filter((q) =>
          isUnitVisible(q.unitId)
        );
        const reviewQuestions = getReviewQuestionsByPart(part.partNumber).filter((q) =>
          isUnitVisible(q.unitId)
        );
        const isReviewOnlyPart = approvedQuestions.length === 0 && reviewQuestions.length > 0;
        const importedCount = isReviewOnlyPart ? reviewQuestions.length : approvedQuestions.length;

        const prog = progress.partProgress[part.partNumber];
        const sessionKey = isReviewOnlyPart
          ? `part-${part.partNumber}-review`
          : `part-${part.partNumber}`;
        const activeSession = progress.activeSessions[sessionKey];

        const answeredCount = prog?.answeredIds.length || 0;
        const correctCount = prog?.correctIds.length || 0;
        const wrongCount = prog?.wrongIds.length || 0;
        const attemptsCount = prog?.attemptsCount || 0;

        const isCompleted = !isReviewOnlyPart && prog?.status === 'COMPLETED';
        const isInProgress =
          !isCompleted && (Boolean(activeSession) || (!isReviewOnlyPart && answeredCount > 0));
        const isNotStarted = !isCompleted && !isInProgress;
        const hasMistakes = !isReviewOnlyPart && wrongCount > 0;

        const progressPct =
          !isReviewOnlyPart && importedCount > 0
            ? Math.min(100, Math.round((answeredCount / importedCount) * 100))
            : 0;

        return {
          part,
          approvedQuestions,
          reviewQuestions,
          isReviewOnlyPart,
          importedCount,
          prog,
          activeSession,
          answeredCount,
          correctCount,
          wrongCount,
          attemptsCount,
          isCompleted,
          isInProgress,
          isNotStarted,
          hasMistakes,
          progressPct,
        };
      })
      .filter((entry) => entry.importedCount > 0);
  }, [progress.partProgress, progress.activeSessions, overlayVersion, visibleOfficialParts, isUnitVisible]);

  // Default selected part: active session > next uncompleted part > Part 1
  const defaultSelectedPartNumber = useMemo(() => {
    const active = partEntries.find((e) => Boolean(e.activeSession));
    if (active) return active.part.partNumber;
    const next = partEntries.find((e) => !e.isReviewOnlyPart && !e.isCompleted);
    if (next) return next.part.partNumber;
    return 1;
  }, [partEntries]);

  const [selectedPartNumber, setSelectedPartNumber] = useState<number>(defaultSelectedPartNumber);

  const filterCounts = useMemo(
    () => ({
      all: partEntries.length,
      'not-started': partEntries.filter((e) => e.isNotStarted).length,
      'in-progress': partEntries.filter((e) => e.isInProgress).length,
      completed: partEntries.filter((e) => e.isCompleted).length,
      'has-mistakes': partEntries.filter((e) => e.hasMistakes).length,
    }),
    [partEntries]
  );

  const filteredEntries = useMemo(() => {
    return partEntries.filter((e) => {
      if (filter === 'not-started') return e.isNotStarted;
      if (filter === 'in-progress') return e.isInProgress;
      if (filter === 'completed') return e.isCompleted;
      if (filter === 'has-mistakes') return e.hasMistakes;
      return true;
    });
  }, [filter, partEntries]);

  const completedList = useMemo(
    () => partEntries.filter((e) => e.isCompleted),
    [partEntries]
  );
  const inProgressList = useMemo(
    () => partEntries.filter((e) => e.isInProgress),
    [partEntries]
  );

  const selectedEntry = useMemo(() => {
    return (
      partEntries.find((e) => e.part.partNumber === selectedPartNumber) ||
      partEntries[0]
    );
  }, [partEntries, selectedPartNumber]);

  const handleSelectPart = (partNumber: number, scrollOnMobile = false) => {
    soundService.playClick();
    setSelectedPartNumber(partNumber);
    if (scrollOnMobile && window.innerWidth < 1024) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  };

  const startPart = (
    part: PartMeta,
    mode: 'start' | 'continue' | 'restart' | 'mistakes' | 'review-only'
  ) => {
    const approved = getApprovedQuestionsByPart(part.partNumber).filter((q) =>
      isUnitVisible(q.unitId)
    );
    const reviewOnly = getReviewQuestionsByPart(part.partNumber).filter((q) =>
      isUnitVisible(q.unitId)
    );

    let questionIds: string[] = [];
    let sessionKey = `part-${part.partNumber}`;
    let subtitle = `${part.vietnameseTitle} (${part.sourcePage})`;

    if (mode === 'review-only' || approved.length === 0) {
      questionIds = reviewOnly.map((q) => q.id);
      sessionKey = `part-${part.partNumber}-review`;
      subtitle = `${part.vietnameseTitle} · Chế độ tự đối chiếu (${part.sourcePage})`;
    } else if (mode === 'mistakes') {
      const prog = progress.partProgress[part.partNumber];
      questionIds = (prog?.wrongIds || []).filter((id) => approved.some((q) => q.id === id));
      sessionKey = `part-${part.partNumber}-mistakes`;
    } else {
      questionIds = approved.map((q) => q.id);
    }

    if (questionIds.length === 0) return;

    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey,
      title: `Phần ${part.partNumber}: ${part.title}`,
      subtitle,
      sourceMode: mode === 'mistakes' ? 'MISTAKES' : 'PART',
      partNumber: part.partNumber,
      questionIds,
      forceRestart: mode === 'restart' || mode === 'mistakes',
      shuffleQuestions:
        mode !== 'continue' && mode !== 'review-only' && shuffleMode && part.allowShuffle,
      returnTo: 'official-review',
    });
  };

  const handlePracticeAllOfficialMistakes = () => {
    const ids = sectionTab === 'mock-exams' ? mockExamMistakeIds : officialMistakeIds;
    if (ids.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `${sectionTab === 'mock-exams' ? 'mock-mistakes' : 'official-mistakes'}-${Date.now()}`,
      title: sectionTab === 'mock-exams' ? 'Ôn câu sai Bộ Mã Đề Thi Thử' : 'Ôn câu sai Đề cương HK1',
      subtitle: `${ids.length} câu cần rèn lại · +5 XP mỗi câu sửa đúng`,
      sourceMode: 'MISTAKES',
      partNumber: 0,
      questionIds: ids,
      forceRestart: true,
      returnTo: 'official-review',
    });
  };

  const startMockExam = (
    exam: MockExamMeta,
    mode: 'start' | 'continue' | 'restart' | 'mistakes'
  ) => {
    const questions = getMockExamQuestions(exam.code).filter((q) => isUnitVisible(q.unitId));
    const prog = progress.partProgress[exam.code];
    let questionIds = questions.map((q) => q.id);
    let sessionKey = `mock-exam-${exam.code}`;

    if (mode === 'mistakes') {
      questionIds = (prog?.wrongIds || []).filter((id) => questions.some((q) => q.id === id));
      sessionKey = `mock-exam-${exam.code}-mistakes`;
    }
    if (questionIds.length === 0) return;

    const semLabel = exam.semester === 'hk2' ? 'HK2' : 'HK1';
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey,
      title: `${exam.title} – Kiểm tra ${semLabel}`,
      subtitle: `${exam.schoolName} · ${exam.durationMinutes} phút · ${questionIds.length} câu (0.4đ/câu)`,
      sourceMode: mode === 'mistakes' ? 'MISTAKES' : 'PART',
      partNumber: exam.code,
      questionIds,
      forceRestart: mode === 'restart' || mode === 'mistakes',
      shuffleQuestions: false,
      returnTo: 'official-review',
    });
  };

  const selectedMockExam = useMemo(
    () =>
      filteredMockExams.find((m) => m.code === selectedExamCode) ||
      filteredMockExams[0] ||
      visibleMockExams[0] ||
      MOCK_EXAMS[0],
    [filteredMockExams, visibleMockExams, selectedExamCode]
  );

  const sel = selectedEntry;
  const selTypeVi = sel
    ? QUESTION_TYPE_VI[sel.part.primaryQuestionType] || sel.part.primaryQuestionType
    : '';
  const selUnitLabel = sel ? formatUnitLabels(sel.part.unitIds) : '';
  const selCountLabel = sel
    ? sel.part.partNumber === 12
      ? '1 bảng nối (5 cặp)'
      : sel.part.partNumber === 22
        ? '1 bảng đánh số (16 tranh)'
        : `${sel.importedCount} câu${sel.part.exampleCount > 0 ? ` · ${sel.part.exampleCount} ví dụ` : ''}`
    : '';
  const selHasProgress = Boolean(
    sel &&
      !sel.isReviewOnlyPart &&
      (Boolean(sel.activeSession) || sel.answeredCount > 0 || sel.attemptsCount > 0)
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-scene-enter">
      {/* TOP BAR: Compact Header + Exam Progress Summary */}
      <section className="rounded-3xl bg-white border border-sky-200/90 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại Trang chủ
            </button>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 leading-tight">
              {sectionTab === 'outline-25'
                ? 'Ôn Đề Cương HK1 – 25 Phần'
                : `Bộ ${visibleMockExams.length} Mã Đề Kiểm Tra HK1 & HK2`}
            </h1>
            <p className="text-sm font-semibold text-slate-600">
              {sectionTab === 'outline-25'
                ? `Chọn bất kỳ phần nào trong bảng 25 phần bên dưới để xem nội dung và bắt đầu làm bài (${liveOfficialCount} câu chấm điểm tự động).`
                : 'Bộ đề thi thử chuẩn 4 phần (40 phút · thang 10 điểm) gồm Mã đề 101–105 (HK1 kèm audio .wav) và Mã đề 201–205 (HK2 tổng hợp Unit 11–20).'}
            </p>
          </div>

          {/* Compact Right Metrics */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 lg:pl-6 lg:border-l border-slate-100 shrink-0">
            {sectionTab === 'outline-25' ? (
              <>
                <div>
                  <div className="text-xs font-bold text-slate-500">Hoàn thành</div>
                  <div className="text-lg font-display font-extrabold text-slate-900 tabular-nums">
                    {completedPartsCount}/{scoredParts.length}{' '}
                    <span className="text-xs font-bold text-[#0284C7]">({overallPercent}%)</span>
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-200 hidden sm:block" />

                <div>
                  <div className="text-xs font-bold text-slate-500">Sao đạt được</div>
                  <div className="text-lg font-display font-extrabold text-amber-600 tabular-nums inline-flex items-center gap-1">
                    {totalStars}/{maxScoredStars}
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-200 hidden sm:block" />

                <div>
                  <div className="text-xs font-bold text-slate-500">Câu sai Đề cương</div>
                  {officialMistakeIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={handlePracticeAllOfficialMistakes}
                      className="text-base sm:text-lg font-display font-extrabold text-rose-600 hover:text-rose-700 underline decoration-rose-300 underline-offset-2 tabular-nums cursor-pointer whitespace-nowrap"
                    >
                      {officialMistakeIds.length} câu · Ôn ngay →
                    </button>
                  ) : (
                    <div className="text-lg font-display font-extrabold text-emerald-600 tabular-nums">
                      0 câu
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div>
                  <div className="text-xs font-bold text-slate-500">Số đề đã xong</div>
                  <div className="text-lg font-display font-extrabold text-slate-900 tabular-nums">
                    {completedMockCount}/{visibleMockExams.length} mã đề
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-200 hidden sm:block" />

                <div>
                  <div className="text-xs font-bold text-slate-500">Quy mô bộ đề</div>
                  <div className="text-lg font-display font-extrabold text-[#0284C7] tabular-nums">
                    {visibleMockExams.length * 25} câu · HK1 & HK2
                  </div>
                </div>

                <div className="h-8 w-px bg-slate-200 hidden sm:block" />

                <div>
                  <div className="text-xs font-bold text-slate-500">Câu sai Bộ đề</div>
                  {mockExamMistakeIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={handlePracticeAllOfficialMistakes}
                      className="text-base sm:text-lg font-display font-extrabold text-rose-600 hover:text-rose-700 underline decoration-rose-300 underline-offset-2 tabular-nums cursor-pointer whitespace-nowrap"
                    >
                      {mockExamMistakeIds.length} câu · Ôn ngay →
                    </button>
                  ) : (
                    <div className="text-lg font-display font-extrabold text-emerald-600 tabular-nums">
                      0 câu
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Section Switcher: Đề cương 25 Phần vs Bộ 5 Mã Đề Kiểm Tra HK1 */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSectionTab('outline-25');
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                sectionTab === 'outline-25'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/80'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Đề cương 25 Phần ({completedPartsCount}/{scoredParts.length})
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSectionTab('mock-exams');
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                sectionTab === 'mock-exams'
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white/80'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              Bộ {visibleMockExams.length} Mã Đề Thi Thử ({completedMockCount}/{visibleMockExams.length})
            </button>
          </div>

          <span className="text-xs font-bold text-slate-500">
            {sectionTab === 'outline-25'
              ? 'Luyện chắc từng chuyên đề trong Đề cương gốc'
              : 'Thi thử trọn đề HK1 (101–105) & HK2 (201–205)'}
          </span>
        </div>

        {/* Thin Full-Width Overall Progress Bar */}
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              sectionTab === 'outline-25'
                ? 'bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#22C55E]'
                : 'bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#22C55E]'
            }`}
            style={{
              width: `${
                sectionTab === 'outline-25'
                  ? Math.max(overallPercent > 0 ? 3 : 0, overallPercent)
                  : Math.max(
                      completedMockCount > 0 ? 5 : 0,
                      Math.round((completedMockCount / Math.max(1, visibleMockExams.length)) * 100)
                    )
              }%`,
            }}
          />
        </div>
      </section>

      {/* MOCK EXAMS VIEW (HK1: 101–105 & HK2: 201–203) */}
      {sectionTab === 'mock-exams' ? (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 7 COLS: SEMESTER FILTER + MOCK EXAM CARDS */}
          <div className="lg:col-span-7 space-y-3.5">
            {visibleMockExams.some((e) => e.semester === 'hk2') && (
              <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-200 rounded-2xl p-2">
                {(
                  [
                    { id: 'all', label: `Tất cả (${visibleMockExams.length})` },
                    {
                      id: 'hk1',
                      label: `Học kỳ I · 101–105 (${visibleMockExams.filter((e) => e.semester === 'hk1').length})`,
                    },
                    {
                      id: 'hk2',
                      label: `Học kỳ II · 201–205 (${visibleMockExams.filter((e) => e.semester === 'hk2').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setMockSemesterFilter(tab.id);
                    }}
                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      mockSemesterFilter === tab.id
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {filteredMockExams.map((exam) => {
              const prog = progress.partProgress[exam.code];
              const activeSession = progress.activeSessions[`mock-exam-${exam.code}`];
              const isSelected = selectedMockExam.code === exam.code;
              const isCompleted = prog?.status === 'COMPLETED';
              const semLabel = exam.semester === 'hk2' ? 'HK2' : 'HK1';
              const answeredCount = prog?.answeredIds.length || 0;
              const wrongCount = prog?.wrongIds.length || 0;
              const bestScoreTen =
                prog && prog.bestScorePercent > 0
                  ? ((prog.bestScorePercent / 100) * 10).toFixed(1)
                  : null;

              return (
                <div
                  key={exam.code}
                  onClick={() => {
                    soundService.playClick();
                    setSelectedExamCode(exam.code);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      soundService.playClick();
                      setSelectedExamCode(exam.code);
                    }
                  }}
                  className={`rounded-3xl border-2 p-4 sm:p-5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#7C3AED] ring-2 ring-purple-200 shadow-md'
                      : isCompleted
                        ? 'bg-emerald-50/50 border-emerald-200 hover:border-emerald-400'
                        : 'bg-white border-slate-200 hover:border-purple-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                        <span className="text-[#7C3AED]">{exam.title}</span>
                        <span className="text-slate-300">·</span>
                        <span className={exam.semester === 'hk2' ? 'text-emerald-700' : 'text-[#0284C7]'}>
                          {semLabel}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="text-slate-500">
                          {exam.totalQuestions} câu · {exam.durationMinutes} phút ·{' '}
                          {exam.audioAsset
                            ? 'Có file nghe .wav'
                            : exam.tapescript.length > 0
                              ? 'Giọng đọc tích hợp'
                              : '4 phần chuẩn'}
                        </span>
                        {isCompleted && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="text-emerald-600 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Đã xong
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
                        Đề Kiểm Tra {semLabel} – {exam.title} ({exam.academicYear})
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                        {exam.focusSummaryVi}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      {bestScoreTen ? (
                        <div className="text-right">
                          <div className="text-xl font-display font-extrabold text-[#7C3AED] tabular-nums">
                            {bestScoreTen} / 10
                          </div>
                          <div className="flex items-center justify-end gap-0.5">
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-3.5 h-3.5 ${
                                  (prog?.stars || 0) >= n
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-200 fill-slate-100'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      ) : activeSession ? (
                        <span className="text-xs font-extrabold text-[#0284C7] tabular-nums">
                          Đang làm ({answeredCount}/25)
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-slate-600">Chưa làm</span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startMockExam(
                            exam,
                            activeSession ? 'continue' : isCompleted ? 'restart' : 'start'
                          );
                        }}
                        className={`btn-3d px-4 py-2 text-xs sm:text-sm whitespace-nowrap ${
                          activeSession
                            ? 'btn-3d-green'
                            : isCompleted
                              ? 'btn-3d-purple'
                              : 'btn-3d-gold'
                        }`}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        {activeSession ? 'Tiếp tục' : isCompleted ? 'Làm lại' : `Làm ${exam.title}`}
                      </button>
                    </div>
                  </div>

                  {wrongCount > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-bold text-rose-600">
                      <span>Còn {wrongCount} câu sai ở {exam.title}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startMockExam(exam, 'mistakes');
                        }}
                        className="hover:underline cursor-pointer"
                      >
                        Ôn riêng {wrongCount} câu sai →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RIGHT 5 COLS: SELECTED MOCK EXAM DETAILS + REAL WAV AUDIO PREVIEW */}
          {(() => {
            const exam = selectedMockExam;
            const prog = progress.partProgress[exam.code];
            const activeSession = progress.activeSessions[`mock-exam-${exam.code}`];
            const isCompleted = prog?.status === 'COMPLETED';
            const wrongCount = prog?.wrongIds.length || 0;
            const bestScoreTen =
              prog && prog.bestScorePercent > 0
                ? ((prog.bestScorePercent / 100) * 10).toFixed(1)
                : null;

            return (
              <div className="lg:col-span-5 lg:sticky lg:top-[88px] rounded-3xl bg-white border-2 border-purple-200 shadow-sm p-5 sm:p-6 space-y-5">
                <div className="space-y-1 pb-3 border-b border-slate-100">
                  <div className="text-xs font-extrabold text-[#7C3AED]">
                    {exam.schoolName} · Năm học {exam.academicYear}
                  </div>
                  <h2 className="text-2xl font-display font-extrabold text-slate-900">
                    {exam.title} – Đề Kiểm Tra {exam.semester === 'hk2' ? 'HK2' : 'HK1'}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600">
                    {exam.focusSummaryVi}
                  </p>
                </div>

                {/* Exam Structure Matrix */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs sm:text-sm font-bold text-slate-700">
                  {exam.structureRows && exam.structureRows.length > 0 ? (
                    exam.structureRows.map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-2">
                        <span>{row.label}</span>
                        <span className="text-slate-900 tabular-nums shrink-0">{row.summary}</span>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span>Part A · Listening (Nghe chọn & điền từ)</span>
                        <span className="text-slate-900 tabular-nums">5 câu · 2.0đ</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Part B · Odd one out & Trắc nghiệm</span>
                        <span className="text-slate-900 tabular-nums">10 câu · 4.0đ</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Part B · Đọc hiểu True / False</span>
                        <span className="text-slate-900 tabular-nums">5 câu · 2.0đ</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Part C · Viết sắp xếp câu</span>
                        <span className="text-slate-900 tabular-nums">5 câu · 2.0đ</span>
                      </div>
                    </>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[#7C3AED]">
                    <span>
                      {exam.structureRows && exam.structureRows.length > 0
                        ? `Tổng điểm tối đa (${exam.totalQuestions} câu · ${exam.durationMinutes} phút)`
                        : 'Tổng điểm tối đa (0.4đ/câu)'}
                    </span>
                    <span className="font-display font-extrabold text-base tabular-nums">
                      10.0 điểm
                    </span>
                  </div>
                </div>

                {/* Official WAV or Built-in TTS Audio Preview Box */}
                {(exam.audioAsset || exam.tapescript.length > 0) && (
                  <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#0284C7]">
                      <Headphones className="w-4 h-4 shrink-0" />
                      <span>
                        {exam.audioAsset
                          ? `Nghe thử file Audio gốc (${exam.audioLabel})`
                          : `Âm thanh bài nghe (${exam.audioLabel})`}
                      </span>
                    </div>
                    {exam.audioAsset ? (
                      <>
                        <audio
                          key={exam.audioAsset}
                          controls
                          preload="metadata"
                          src={exam.audioAsset}
                          className="w-full h-9"
                        />
                        <p className="text-xs font-semibold text-slate-700">
                          File nghe gốc cũng được tích hợp sẵn trong 5 câu Nghe đầu tiên khi em vào làm bài.
                        </p>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const sample = exam.tapescript[0]?.text?.replace(/^[AB]:\s*/g, '').replace(/–\s*[AB]:\s*/g, ' ') || '';
                            if (sample) soundService.speakEnglish(sample, 0.95);
                          }}
                          className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" />
                          Nghe thử câu 1 (Giọng đọc chuẩn)
                        </button>
                        <p className="text-xs font-semibold text-slate-700">
                          Cả 5 câu Nghe Part A đều tích hợp nút nghe tốc độ chuẩn (1x) và chậm (0.78x) ngay trong bài thi.
                        </p>
                      </>
                    )}
                  </div>
                )}

                {bestScoreTen && (
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between text-sm font-bold text-emerald-900">
                    <span>Điểm cao nhất đã đạt:</span>
                    <span className="font-display text-lg font-extrabold text-emerald-700 tabular-nums">
                      {bestScoreTen} / 10.0 điểm
                    </span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        startMockExam(
                          exam,
                          activeSession ? 'continue' : isCompleted ? 'restart' : 'start'
                        )
                      }
                      className={`btn-3d flex-1 py-3 text-base whitespace-nowrap ${
                        activeSession ? 'btn-3d-green' : 'btn-3d-purple'
                      }`}
                    >
                      <Play className="w-5 h-5 fill-current" />
                      {activeSession
                        ? `Tiếp tục ${exam.title}`
                        : isCompleted
                          ? `Làm lại ${exam.title}`
                          : `Bắt đầu làm ${exam.title}`}
                    </button>

                    {activeSession && (
                      <button
                        type="button"
                        onClick={() => startMockExam(exam, 'restart')}
                        className="btn-3d btn-3d-surface px-4 py-3 text-sm whitespace-nowrap"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Làm lại
                      </button>
                    )}
                  </div>

                  {wrongCount > 0 && (
                    <button
                      type="button"
                      onClick={() => startMockExam(exam, 'mistakes')}
                      className="btn-3d btn-3d-orange w-full py-2.5 text-sm whitespace-nowrap"
                    >
                      Ôn riêng {wrongCount} câu sai của {exam.title}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </section>
      ) : (
        /* MAIN MASTER–DETAIL WORKSPACE: 25-Part Overview Board (Left) + Selected Part Action Panel (Right) */
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT 7 COLS: COMPACT 25-PART OVERVIEW MAP */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
          {/* Filter Tabs Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `Tất cả (${filterCounts.all})` },
                  { id: 'not-started', label: `Chưa làm (${filterCounts['not-started']})` },
                  { id: 'in-progress', label: `Đang làm (${filterCounts['in-progress']})` },
                  { id: 'completed', label: `Đã xong (${filterCounts.completed})` },
                  { id: 'has-mistakes', label: `Có câu sai (${filterCounts['has-mistakes']})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setFilter(tab.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    filter === tab.id
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5×5 Compact Grid showing all 25 parts at a glance */}
          {filteredEntries.length === 0 ? (
            <div className="py-10 text-center space-y-2.5">
              <div className="font-display text-lg font-extrabold text-slate-900">
                Không có phần nào trong mục này
              </div>
              <p className="text-sm font-semibold text-slate-500">
                {filter === 'has-mistakes'
                  ? 'Tuyệt vời! Em hiện không còn câu sai nào trong Đề cương.'
                  : 'Chọn "Tất cả (25)" để xem trọn bộ 25 phần.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setFilter('all');
                }}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                Xem tất cả 25 phần
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {filteredEntries.map((entry) => {
                const {
                  part,
                  isReviewOnlyPart,
                  isCompleted,
                  isInProgress,
                  hasMistakes,
                  wrongCount,
                  prog,
                  importedCount,
                } = entry;
                const isSelected = part.partNumber === sel.part.partNumber;
                const typeShort =
                  QUESTION_TYPE_VI[part.primaryQuestionType] || part.primaryQuestionType;

                let tileStyle =
                  'bg-slate-50/70 border-slate-200 hover:border-sky-300 hover:bg-sky-50/40';
                if (isCompleted) {
                  tileStyle = 'bg-emerald-50/80 border-emerald-300 hover:border-emerald-400';
                } else if (isInProgress) {
                  tileStyle = 'bg-sky-50/80 border-sky-300 hover:border-sky-400';
                } else if (isReviewOnlyPart) {
                  tileStyle = 'bg-amber-50/60 border-amber-200 hover:border-amber-300';
                }

                return (
                  <button
                    key={part.partNumber}
                    type="button"
                    onClick={() => handleSelectPart(part.partNumber, true)}
                    aria-pressed={isSelected}
                    className={`rounded-2xl border p-2.5 text-left flex flex-col justify-between gap-1.5 min-h-[84px] transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${tileStyle} ${
                      isSelected
                        ? 'ring-2 ring-[#0284C7] border-[#0284C7] shadow-md -translate-y-0.5 bg-white'
                        : ''
                    }`}
                  >
                    {/* Tile Header: Part # + Status Icon */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-display text-sm font-extrabold tabular-nums ${
                          isSelected
                            ? 'text-[#0284C7]'
                            : isCompleted
                              ? 'text-emerald-800'
                              : 'text-slate-900'
                        }`}
                      >
                        Phần {part.partNumber}
                      </span>

                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : hasMistakes ? (
                        <span
                          className="text-xs font-extrabold text-rose-600 inline-flex items-center gap-0.5 tabular-nums shrink-0"
                          title={`${wrongCount} câu sai`}
                        >
                          <AlertCircle className="w-3.5 h-3.5" />
                          {wrongCount}
                        </span>
                      ) : isInProgress ? (
                        <Clock className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                      ) : isReviewOnlyPart ? (
                        <Eye className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      ) : null}
                    </div>

                    {/* Short Skill Name */}
                    <div className="text-xs font-bold text-slate-800 leading-tight truncate">
                      {typeShort}
                    </div>

                    {/* Bottom Mini Meta: Stars or Question Count */}
                    <div className="flex items-center justify-between gap-1 text-xs font-bold text-slate-600 tabular-nums">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-0.5 text-amber-600">
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                (prog?.stars || 0) >= n
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300 fill-slate-100'
                              }`}
                            />
                          ))}
                        </span>
                      ) : isReviewOnlyPart ? (
                        <span className="text-amber-700 truncate">Tự đối chiếu</span>
                      ) : (
                        <span className="truncate">
                          {part.partNumber === 12 ? '5 cặp' : `${importedCount} câu`}
                        </span>
                      )}

                      <span className="text-xs font-semibold text-slate-600 shrink-0">
                        {part.sourcePage.replace('Trang ', 'Tr.')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend + Explicit Summary of Completed & In-Progress Parts */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Đã xong
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
                Đang làm
              </span>
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                Có câu sai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-amber-600" />
                Tự đối chiếu (P.15, P.22)
              </span>
            </div>

            {/* Summary of which parts the student has done */}
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 space-y-1">
              <div className="font-bold text-slate-700 leading-relaxed">
                <span className="text-emerald-700">
                  Đã hoàn thành ({completedList.length}):
                </span>{' '}
                {completedList.length > 0 ? (
                  <span className="font-semibold text-slate-600">
                    {completedList.map((e, idx) => (
                      <React.Fragment key={e.part.partNumber}>
                        <button
                          type="button"
                          onClick={() => handleSelectPart(e.part.partNumber, true)}
                          className="hover:text-[#0284C7] hover:underline cursor-pointer"
                        >
                          Phần {e.part.partNumber}
                        </button>
                        {idx < completedList.length - 1 ? ', ' : ''}
                      </React.Fragment>
                    ))}
                  </span>
                ) : (
                  <span className="font-medium text-slate-500">
                    Chưa hoàn thành phần nào — hãy chọn Phần 1 để bắt đầu!
                  </span>
                )}
              </div>

              {inProgressList.length > 0 && (
                <div className="font-bold text-slate-700 leading-relaxed">
                  <span className="text-[#0284C7]">
                    Đang làm dở ({inProgressList.length}):
                  </span>{' '}
                  <span className="font-semibold text-slate-600">
                    {inProgressList.map((e, idx) => (
                      <React.Fragment key={e.part.partNumber}>
                        <button
                          type="button"
                          onClick={() => handleSelectPart(e.part.partNumber, true)}
                          className="hover:text-[#0284C7] hover:underline cursor-pointer"
                        >
                          Phần {e.part.partNumber}
                        </button>
                        {idx < inProgressList.length - 1 ? ', ' : ''}
                      </React.Fragment>
                    ))}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT 5 COLS: SELECTED PART DETAIL & LAUNCH PANEL */}
        <div
          ref={detailPanelRef}
          className="lg:col-span-5 lg:sticky lg:top-[88px] rounded-3xl bg-white border-2 border-sky-200 shadow-sm p-5 sm:p-6 space-y-5"
        >
          {!sel ? (
            <div className="py-10 text-center space-y-2">
              <div className="font-display font-extrabold text-base text-slate-800">
                Chưa có phần đề cương nào đang mở
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                Hiện các Unit thuộc Đề cương đang được Admin giới hạn. Hãy chuyển sang khu vực khác
                hoặc đăng nhập tài khoản Thành viên nhé!
              </p>
            </div>
          ) : (
            <>
          {/* Quick Prev / Next Part Switcher */}
          {(() => {
            const selIdx = partEntries.findIndex((e) => e.part.partNumber === sel.part.partNumber);
            const prevEntry = selIdx > 0 ? partEntries[selIdx - 1] : null;
            const nextEntry =
              selIdx >= 0 && selIdx < partEntries.length - 1 ? partEntries[selIdx + 1] : null;
            return (
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <span className="text-xs font-extrabold text-[#0284C7] truncate">
                  {selTypeVi} · {selUnitLabel} · {sel.part.sourcePage}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={!prevEntry}
                    onClick={() => prevEntry && handleSelectPart(prevEntry.part.partNumber)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Xem phần trước"
                    title="Phần trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-extrabold text-slate-600 tabular-nums px-1.5">
                    {selIdx + 1}/{partEntries.length}
                  </span>
                  <button
                    type="button"
                    disabled={!nextEntry}
                    onClick={() => nextEntry && handleSelectPart(nextEntry.part.partNumber)}
                    className="w-8 h-8 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                    aria-label="Xem phần tiếp theo"
                    title="Phần tiếp theo"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })()}

          {/* Part Heading & Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-500">
                Đang chọn khu vực luyện tập
              </span>
              <span
                className={`text-xs font-extrabold inline-flex items-center gap-1 ${
                  sel.isReviewOnlyPart
                    ? 'text-amber-700'
                    : sel.isCompleted
                      ? 'text-emerald-600'
                      : sel.isInProgress
                        ? 'text-[#0284C7]'
                        : 'text-slate-500'
                }`}
              >
                {sel.isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                {sel.isReviewOnlyPart
                  ? 'Tự đối chiếu'
                  : sel.isCompleted
                    ? 'Đã hoàn thành'
                    : sel.isInProgress
                      ? 'Đang làm dở'
                      : 'Chưa làm'}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
              Phần {sel.part.partNumber}: {sel.part.title}
            </h2>
            <p className="text-sm sm:text-[15px] font-semibold text-slate-600 leading-relaxed">
              {sel.part.vietnameseTitle}
            </p>
          </div>

          {/* Selected Part Progress & Stats Box */}
          <div className="rounded-2xl bg-slate-50/90 border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-700 tabular-nums">
              <span>Quy mô bài tập</span>
              <span className="text-slate-900">{selCountLabel}</span>
            </div>

            {sel.isReviewOnlyPart ? (
              <p className="text-xs sm:text-sm font-semibold text-amber-800 leading-relaxed pt-2 border-t border-slate-200/70">
                Chế độ tự đối chiếu: em luyện tập tự do và xem hướng dẫn ngay, không trừ điểm hay lưu vào Sổ tay câu sai.
              </p>
            ) : selHasProgress ? (
              <div className="space-y-2.5 pt-2 border-t border-slate-200/70">
                <div className="flex items-center justify-between gap-2 text-sm font-bold tabular-nums">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          (sel.prog?.stars || 0) >= n
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 text-slate-700">
                      Cao nhất <strong>{sel.prog?.bestScorePercent || 0}%</strong>
                    </span>
                  </div>
                  <span className="text-slate-600">
                    Đúng {sel.correctCount}
                    {sel.wrongCount > 0 ? ` · Sai ${sel.wrongCount}` : ''}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex-1 h-2.5 rounded-full bg-slate-200/80 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        sel.isCompleted ? 'bg-emerald-500' : 'bg-[#0284C7]'
                      }`}
                      style={{ width: `${sel.progressPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-extrabold text-slate-700 tabular-nums shrink-0">
                    {sel.answeredCount}/{sel.importedCount}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs sm:text-sm font-semibold text-slate-500">
                <span>Chưa luyện lần nào · Tự lưu tiến độ</span>
                <div className="flex items-center gap-0.5" aria-label="Chưa có sao">
                  {[1, 2, 3].map((n) => (
                    <Star key={n} className="w-4 h-4 text-slate-200 fill-slate-100" />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Question Order Toggle (inline right above launch buttons) */}
          {!sel.isReviewOnlyPart && (
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-bold text-slate-600">Thứ tự câu hỏi:</span>
              {sel.part.allowShuffle ? (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShuffleMode((v) => !v);
                  }}
                  className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap cursor-pointer ${
                    shuffleMode
                      ? 'bg-purple-50 border-[#7C3AED] text-[#6D28D9]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  {shuffleMode ? 'Trộn thứ tự câu' : 'Theo đề gốc'}
                </button>
              ) : (
                <span className="font-semibold text-slate-500">Giữ nguyên theo bài</span>
              )}
            </div>
          )}

          {/* Launch Action Buttons */}
          <div className="space-y-2.5 pt-1">
            {sel.isReviewOnlyPart ? (
              <button
                type="button"
                onClick={() => startPart(sel.part, 'review-only')}
                className="btn-3d btn-3d-orange w-full py-3 text-base whitespace-nowrap"
              >
                <Eye className="w-5 h-5" />
                {sel.activeSession
                  ? `Tiếp tục Phần ${sel.part.partNumber}`
                  : `Vào luyện Phần ${sel.part.partNumber}`}
              </button>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2.5">
                  {sel.activeSession ? (
                    <button
                      type="button"
                      onClick={() => startPart(sel.part, 'continue')}
                      className="btn-3d btn-3d-green flex-1 py-3 text-base whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Tiếp tục Phần {sel.part.partNumber}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startPart(sel.part, sel.isCompleted ? 'restart' : 'start')}
                      className="btn-3d btn-3d-gold flex-1 py-3 text-base whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      {sel.isCompleted
                        ? `Luyện lại Phần ${sel.part.partNumber}`
                        : `Bắt đầu Phần ${sel.part.partNumber}`}
                    </button>
                  )}

                  {sel.activeSession && (
                    <button
                      type="button"
                      onClick={() => startPart(sel.part, 'restart')}
                      className="btn-3d btn-3d-surface px-4 py-3 text-sm whitespace-nowrap"
                      title="Làm lại từ câu đầu"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Làm lại
                    </button>
                  )}
                </div>

                {sel.wrongCount > 0 && (
                  <button
                    type="button"
                    onClick={() => startPart(sel.part, 'mistakes')}
                    className="btn-3d btn-3d-orange w-full py-2.5 text-sm whitespace-nowrap"
                  >
                    Ôn riêng {sel.wrongCount} câu sai của Phần {sel.part.partNumber}
                  </button>
                )}

                {sel.reviewQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startPart(sel.part, 'review-only')}
                    className="w-full py-2 text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Xem thêm Câu {sel.reviewQuestions[0].originalQuestionNumber} (tự đối chiếu)
                  </button>
                )}
              </>
            )}
          </div>
            </>
          )}
        </div>
      </section>
      )}
    </div>
  );
};
