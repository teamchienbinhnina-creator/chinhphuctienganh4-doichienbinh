import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileCheck2,
  Headphones,
  Play,
  Printer,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Timer,
  Volume2,
} from 'lucide-react';
import type { AppRoute, PartMeta, QuestionItem, QuestionType } from '../types/curriculum';
import { OFFICIAL_PARTS } from '../data/parts';
import {
  getApprovedQuestionsByPart,
  getLiveApprovedOfficialQuestions,
  getReviewQuestionsByPart,
} from '../data/officialQuestions';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import {
  WORKBOOK_PART_LABELS,
  WORKBOOK_UNITS,
  type WorkbookPartKey,
} from '../data/workbookBank';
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
import { useGrade } from '../game-engine/GradeContext';
import {
  getAllLiveQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { soundService } from '../services/soundService';
import { getSkillDomainForQuestion } from '../services/spacedRepetitionService';
import { shuffleArray } from '../question-engine/grading';
import { ResumeSessionsBanner } from '../components/ResumeSessionsBanner';
import { PrintableWorksheetModal } from '../components/PrintableWorksheetModal';

function buildBalancedExamQuestionIds(pool: QuestionItem[], targetCount: number): string[] {
  if (pool.length <= targetCount) {
    return shuffleArray(pool).map((q) => q.id);
  }
  const bySkill = new Map<string, QuestionItem[]>();
  for (const q of shuffleArray(pool)) {
    const skill = getSkillDomainForQuestion(q);
    const list = bySkill.get(skill) || [];
    list.push(q);
    bySkill.set(skill, list);
  }

  const picked: string[] = [];
  const pickedSet = new Set<string>();
  const skillBuckets = Array.from(bySkill.values());
  let round = 0;
  while (picked.length < targetCount) {
    let addedInRound = false;
    for (const bucket of skillBuckets) {
      if (picked.length >= targetCount) break;
      const item = bucket[round];
      if (item && !pickedSet.has(item.id)) {
        picked.push(item.id);
        pickedSet.add(item.id);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    round += 1;
  }
  return picked;
}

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

const WORKBOOK_PART_ORDER: WorkbookPartKey[] = [
  'phonetics',
  'vocabulary',
  'grammar',
  'reading',
  'writing',
  'review',
];

function formatUnitLabels(unitIds: string[]): string {
  const nums = unitIds
    .map((id) => id.replace(/^unit-/i, '').trim())
    .filter(Boolean);
  if (nums.length === 0) return 'Tổng hợp';
  if (nums.length === 1) return `Unit ${nums[0]}`;
  return `Unit ${nums.join(', ')}`;
}

function examHasListeningAudio(exam: MockExamMeta): boolean {
  return Boolean(
    (exam.audioAssets && exam.audioAssets.length > 0) ||
      exam.audioAsset ||
      exam.tapescript.length > 0
  );
}

function getMockPhaseBadge(exam: MockExamMeta): {
  shortLabel: string;
  fullLabel: string;
  textClass: string;
  borderClass: string;
  selectedBgClass: string;
  detailBorderClass: string;
  ctaBtnClass: string;
} {
  if (exam.semester === 'hk2' && exam.examPhase === 'midterm') {
    return {
      shortLabel: 'Giữa HK2',
      fullLabel: 'Ôn Giữa HK2',
      textClass: 'text-[#0D9488]',
      borderClass: 'border-l-[#0D9488]',
      selectedBgClass: 'bg-teal-50/70 border-[#0D9488] shadow-sm',
      detailBorderClass: 'border-teal-200',
      ctaBtnClass: 'btn-3d-emerald',
    };
  }
  if (exam.semester === 'hk2') {
    return {
      shortLabel: 'Cuối HK2',
      fullLabel: 'Kiểm Tra Cuối HK2',
      textClass: 'text-[#7C3AED]',
      borderClass: 'border-l-[#7C3AED]',
      selectedBgClass: 'bg-purple-50/60 border-[#7C3AED] shadow-sm',
      detailBorderClass: 'border-purple-200',
      ctaBtnClass: 'btn-3d-purple',
    };
  }
  return {
    shortLabel: 'Cuối HK1',
    fullLabel: 'Kiểm Tra Cuối HK1',
    textClass: 'text-[#0284C7]',
    borderClass: 'border-l-[#0284C7]',
    selectedBgClass: 'bg-sky-50/70 border-[#0284C7] shadow-sm',
    detailBorderClass: 'border-sky-200',
    ctaBtnClass: 'btn-3d-sky',
  };
}

function getMockExamDisplayTitle(exam: MockExamMeta): string {
  const phase = getMockPhaseBadge(exam);
  return `${exam.title} · ${phase.fullLabel}`;
}

function getCleanAudioFileLabel(audioLabel: string): string {
  return audioLabel.split(' (')[0].trim() || audioLabel;
}

function hasCustomScoring(exam: MockExamMeta): boolean {
  return Boolean(exam.structureRows && exam.structureRows.length > 0);
}

export const OfficialReviewPage: React.FC<OfficialReviewPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();
  const { activeGrade } = useGrade();

  const grade5Units = useMemo(
    () => (activeGrade === 5 ? getUnitsForGrade(5).filter((u) => isUnitVisible(u.id)) : []),
    [activeGrade, isUnitVisible]
  );
  const grade5Questions = useMemo(() => {
    void overlayVersion;
    if (activeGrade !== 5) return [];
    return getAllLiveQuestionsForGrade(5).filter((q) => isUnitVisible(q.unitId));
  }, [activeGrade, overlayVersion, isUnitVisible]);

  // Tab 1 = Mock Exams (Giữa HK2, Cuối HK2, Cuối HK1), Tab 2 = Đề Cương Chuyên Đề (HK1 & HK2)
  const [sectionTab, setSectionTab] = useState<'mock-exams' | 'outline'>('mock-exams');
  const [outlineSemester, setOutlineSemester] = useState<'hk1' | 'hk2'>('hk1');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [shuffleMode, setShuffleMode] = useState(false);
  const [mockSemesterFilter, setMockSemesterFilter] = useState<
    'all' | 'midterm2' | 'hk2-final' | 'hk1'
  >('all');
  const [selectedExamCode, setSelectedExamCode] = useState<number>(211);
  const [selectedHk2UnitId, setSelectedHk2UnitId] = useState<string>('unit-11');
  const [showExamStructureDetails, setShowExamStructureDetails] = useState(false);
  const [worksheetPreview, setWorksheetPreview] = useState<{
    title: string;
    scopeSummary: string;
    questions: QuestionItem[];
    timeLimitMinutes?: number;
    fixedExamCode?: string;
    reshufflePool?: { pool: QuestionItem[]; count: number };
  } | null>(null);

  const detailPanelRef = useRef<HTMLDivElement | null>(null);
  const mockDetailRef = useRef<HTMLDivElement | null>(null);
  const hk2DetailRef = useRef<HTMLDivElement | null>(null);

  // ── MOCK EXAMS DATA (Giữa HK2: 211–217, Cuối HK2: 201–205, Cuối HK1: 101–105) ──
  const visibleMockExams = useMemo(() => {
    void overlayVersion;
    return MOCK_EXAMS.filter((exam) => {
      const qs = getMockExamQuestions(exam.code);
      return qs.some((q) => isUnitVisible(q.unitId));
    });
  }, [overlayVersion, isUnitVisible]);

  const midterm2MockExams = useMemo(
    () => visibleMockExams.filter((e) => e.semester === 'hk2' && e.examPhase === 'midterm'),
    [visibleMockExams]
  );
  const hk2FinalMockExams = useMemo(
    () => visibleMockExams.filter((e) => e.semester === 'hk2' && e.examPhase !== 'midterm'),
    [visibleMockExams]
  );
  const hk1MockExams = useMemo(
    () => visibleMockExams.filter((e) => e.semester === 'hk1'),
    [visibleMockExams]
  );

  const orderedAllMockExams = useMemo(
    () => [...midterm2MockExams, ...hk2FinalMockExams, ...hk1MockExams],
    [midterm2MockExams, hk2FinalMockExams, hk1MockExams]
  );

  const filteredMockExams = useMemo(() => {
    if (mockSemesterFilter === 'midterm2') return midterm2MockExams;
    if (mockSemesterFilter === 'hk2-final') return hk2FinalMockExams;
    if (mockSemesterFilter === 'hk1') return hk1MockExams;
    return orderedAllMockExams;
  }, [
    mockSemesterFilter,
    midterm2MockExams,
    hk2FinalMockExams,
    hk1MockExams,
    orderedAllMockExams,
  ]);

  const completedMockCount = useMemo(
    () =>
      visibleMockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED')
        .length,
    [visibleMockExams, progress.partProgress]
  );

  const completedMidterm2Count = useMemo(
    () =>
      midterm2MockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED')
        .length,
    [midterm2MockExams, progress.partProgress]
  );

  const completedHk2FinalCount = useMemo(
    () =>
      hk2FinalMockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED')
        .length,
    [hk2FinalMockExams, progress.partProgress]
  );

  const completedHk1Count = useMemo(
    () =>
      hk1MockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED').length,
    [hk1MockExams, progress.partProgress]
  );

  // Dynamic metrics reflecting the active Mock Phase filter
  const filteredCompletedMockCount = useMemo(
    () =>
      filteredMockExams.filter((exam) => progress.partProgress[exam.code]?.status === 'COMPLETED')
        .length,
    [filteredMockExams, progress.partProgress]
  );

  const filteredTotalMockQuestions = useMemo(() => {
    void overlayVersion;
    return filteredMockExams.reduce((sum, exam) => {
      const liveQs = getMockExamQuestions(exam.code).filter((q) => isUnitVisible(q.unitId));
      return sum + (liveQs.length > 0 ? liveQs.length : exam.totalQuestions);
    }, 0);
  }, [filteredMockExams, overlayVersion, isUnitVisible]);

  const filteredMockCodeSet = useMemo(
    () => new Set(filteredMockExams.map((e) => e.code)),
    [filteredMockExams]
  );

  const filteredMockMistakeIds = useMemo(() => {
    void overlayVersion;
    return Object.values(progress.mistakes)
      .filter((m) => {
        if (m.resolved || !filteredMockCodeSet.has(m.partNumber)) return false;
        const q = getAnyQuestionById(m.questionId);
        return Boolean(q && isUnitVisible(q.unitId));
      })
      .map((m) => m.questionId);
  }, [progress.mistakes, filteredMockCodeSet, overlayVersion, isUnitVisible]);

  const mockOverallPercent = Math.round(
    (filteredCompletedMockCount / Math.max(1, filteredMockExams.length)) * 100
  );

  const mockScopeLabel =
    mockSemesterFilter === 'midterm2'
      ? 'Giữa HK2'
      : mockSemesterFilter === 'hk2-final'
        ? 'Cuối HK2'
        : mockSemesterFilter === 'hk1'
          ? 'Cuối HK1'
          : 'Tất cả đề';

  const selectedMockExam = useMemo(
    () =>
      filteredMockExams.find((m) => m.code === selectedExamCode) ||
      filteredMockExams[0] ||
      orderedAllMockExams[0] ||
      MOCK_EXAMS[0],
    [filteredMockExams, orderedAllMockExams, selectedExamCode]
  );

  // Pick the single best next Mock Exam for a Grade 4 student so they never feel lost
  const recommendedMockInfo = useMemo(() => {
    if (filteredMockExams.length === 0) return null;
    const inProgress = filteredMockExams.find((exam) =>
      Boolean(progress.activeSessions[`mock-exam-${exam.code}`])
    );
    if (inProgress) {
      return {
        exam: inProgress,
        reason: 'Em đang làm dở đề này',
        ctaMode: 'continue' as const,
      };
    }
    const notCompleted = filteredMockExams.find(
      (exam) => progress.partProgress[exam.code]?.status !== 'COMPLETED'
    );
    if (notCompleted) {
      return {
        exam: notCompleted,
        reason: 'Đề mới tiếp theo nên làm',
        ctaMode: 'timed-exam' as const,
      };
    }
    const withMistakes = filteredMockExams.find(
      (exam) => (progress.partProgress[exam.code]?.wrongIds.length || 0) > 0
    );
    if (withMistakes) {
      const wrongCnt = progress.partProgress[withMistakes.code]?.wrongIds.length || 0;
      return {
        exam: withMistakes,
        reason: `Còn ${wrongCnt} câu sai cần ôn lại cho vững`,
        ctaMode: 'mistakes' as const,
      };
    }
    return {
      exam: filteredMockExams[0],
      reason: 'Em đã làm hết các đề — luyện lại để nâng điểm 10 nhé',
      ctaMode: 'timed-exam' as const,
    };
  }, [filteredMockExams, progress.activeSessions, progress.partProgress]);

  const openMockExamWorksheet = (exam: MockExamMeta) => {
    const qs = getMockExamQuestions(exam.code).filter((q) => isUnitVisible(q.unitId));
    if (qs.length === 0) return;
    soundService.playClick();
    setWorksheetPreview({
      title: getMockExamDisplayTitle(exam),
      scopeSummary: `${exam.schoolName} · Lớp 4`,
      questions: qs,
      timeLimitMinutes: exam.durationMinutes,
      fixedExamCode: String(exam.code),
    });
  };

  // ── HK1 OFFICIAL OUTLINE DATA (25 PARTS) ────────────────────────────────
  const visibleOfficialParts = useMemo(
    () =>
      OFFICIAL_PARTS.filter(
        (p) => p.unitIds.length === 0 || p.unitIds.some((uid) => isUnitVisible(uid))
      ),
    [isUnitVisible]
  );

  const scoredParts = useMemo(() => {
    void overlayVersion;
    return visibleOfficialParts.filter((p) =>
      getApprovedQuestionsByPart(p.partNumber).some((q) => isUnitVisible(q.unitId))
    );
  }, [overlayVersion, visibleOfficialParts, isUnitVisible]);

  const liveOfficialCount = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedOfficialQuestions().filter((q) => isUnitVisible(q.unitId)).length;
  }, [overlayVersion, isUnitVisible]);

  const completedPartsCount = useMemo(() => getCompletedOfficialPartsCount(progress), [progress]);
  const totalStars = useMemo(() => getTotalOfficialStars(progress), [progress]);
  const maxScoredStars = scoredParts.length * 3;
  const hk1OverallPercent = Math.round(
    (completedPartsCount / Math.max(1, scoredParts.length)) * 100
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

  const reviewOnlyPartsCount = useMemo(
    () => partEntries.filter((e) => e.isReviewOnlyPart).length,
    [partEntries]
  );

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

  const completedList = useMemo(() => partEntries.filter((e) => e.isCompleted), [partEntries]);
  const inProgressList = useMemo(() => partEntries.filter((e) => e.isInProgress), [partEntries]);

  const selectedEntry = useMemo(
    () => partEntries.find((e) => e.part.partNumber === selectedPartNumber) || partEntries[0],
    [partEntries, selectedPartNumber]
  );

  // ── HK2 WORKBOOK TOPICS DATA (UNIT 11–20 & REVIEW 3–4) ──────────────────
  const liveHk2Questions = useMemo(() => {
    void overlayVersion;
    const hk2UnitSet = new Set(
      WORKBOOK_UNITS.filter((u) => u.semester === 'hk2' && isUnitVisible(u.id)).map((u) => u.id)
    );
    return getLiveApprovedExtendedQuestions().filter((q) => hk2UnitSet.has(q.unitId));
  }, [overlayVersion, isUnitVisible]);

  const hk2Mastery = useMemo(() => {
    const correctCount: Record<string, number> = {};
    progress.attemptsHistory.forEach((a) => {
      if (a.sourceType === 'EXTENDED_PRACTICE' && a.isCorrect) {
        correctCount[a.questionId] = (correctCount[a.questionId] || 0) + 1;
      }
    });
    const hk2IdSet = new Set(liveHk2Questions.map((q) => q.id));
    const unresolvedMistakes = new Set<string>();
    Object.values(progress.mistakes).forEach((m) => {
      if (!m.resolved && hk2IdSet.has(m.questionId)) {
        unresolvedMistakes.add(m.questionId);
      }
    });
    return { correctCount, unresolvedMistakes };
  }, [progress.attemptsHistory, progress.mistakes, liveHk2Questions]);

  const hk2UnitCards = useMemo(() => {
    return WORKBOOK_UNITS.filter((u) => u.semester === 'hk2' && isUnitVisible(u.id))
      .map((meta) => {
        const questions = liveHk2Questions.filter((q) => q.unitId === meta.id);
        const doneCount = questions.filter((q) => (hk2Mastery.correctCount[q.id] || 0) >= 1).length;
        const mistakeIds = questions
          .filter((q) => hk2Mastery.unresolvedMistakes.has(q.id))
          .map((q) => q.id);
        const activeSession = progress.activeSessions[`extended-unit-${meta.id}-all`];
        const partCounts: Partial<Record<WorkbookPartKey, number>> = {};
        questions.forEach((q) => {
          if (q.workbookPart) {
            partCounts[q.workbookPart] = (partCounts[q.workbookPart] || 0) + 1;
          }
        });
        const progressPct =
          questions.length > 0 ? Math.min(100, Math.round((doneCount / questions.length) * 100)) : 0;

        return {
          meta,
          questions,
          doneCount,
          mistakeIds,
          activeSession,
          partCounts,
          progressPct,
        };
      })
      .filter((item) => item.questions.length > 0);
  }, [liveHk2Questions, hk2Mastery, progress.activeSessions, isUnitVisible]);

  const hk2TotalQuestions = liveHk2Questions.length;
  const hk2DoneQuestions = useMemo(
    () => hk2UnitCards.reduce((sum, c) => sum + c.doneCount, 0),
    [hk2UnitCards]
  );
  const hk2OverallPercent = Math.round(
    (hk2DoneQuestions / Math.max(1, hk2TotalQuestions)) * 100
  );
  const hk2MistakeIds = useMemo(
    () => Array.from(hk2Mastery.unresolvedMistakes),
    [hk2Mastery.unresolvedMistakes]
  );

  const selectedHk2Index = Math.max(
    0,
    hk2UnitCards.findIndex((c) => c.meta.id === selectedHk2UnitId)
  );
  const selectedHk2 = hk2UnitCards[selectedHk2Index] || hk2UnitCards[0];

  // ── HANDLERS ────────────────────────────────────────────────────────────
  const handleSelectPart = (partNumber: number, scrollOnMobile = false) => {
    soundService.playClick();
    setSelectedPartNumber(partNumber);
    if (scrollOnMobile && window.innerWidth < 1024) {
      setTimeout(() => {
        detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  };

  const handleSelectMockExam = (code: number, scrollOnMobile = false) => {
    soundService.playClick();
    setSelectedExamCode(code);
    if (scrollOnMobile && window.innerWidth < 1024) {
      setTimeout(() => {
        mockDetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  };

  const handleChangeMockPhaseFilter = (nextFilter: 'all' | 'midterm2' | 'hk2-final' | 'hk1') => {
    soundService.playClick();
    setMockSemesterFilter(nextFilter);
    const nextList =
      nextFilter === 'midterm2'
        ? midterm2MockExams
        : nextFilter === 'hk2-final'
          ? hk2FinalMockExams
          : nextFilter === 'hk1'
            ? hk1MockExams
            : orderedAllMockExams;
    if (nextList.length > 0 && !nextList.some((e) => e.code === selectedExamCode)) {
      setSelectedExamCode(nextList[0].code);
    }
  };

  const handleSelectHk2Unit = (unitId: string, scrollOnMobile = false) => {
    soundService.playClick();
    setSelectedHk2UnitId(unitId);
    if (scrollOnMobile && window.innerWidth < 1024) {
      setTimeout(() => {
        hk2DetailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

  const handlePracticeScopedMistakes = () => {
    let ids: string[] = [];
    let title = '';
    let keyPrefix = 'mistakes';

    if (sectionTab === 'mock-exams') {
      ids = filteredMockMistakeIds;
      title =
        mockSemesterFilter === 'all'
          ? 'Ôn câu sai Bộ Mã Đề HK1 & HK2'
          : `Ôn câu sai Bộ Mã Đề ${mockScopeLabel}`;
      keyPrefix = `mock-mistakes-${mockSemesterFilter}`;
    } else if (outlineSemester === 'hk1') {
      ids = officialMistakeIds;
      title = 'Ôn câu sai Đề cương HK1';
      keyPrefix = 'official-mistakes';
    } else {
      ids = hk2MistakeIds;
      title = 'Ôn câu sai Chuyên đề HK2';
      keyPrefix = 'hk2-outline-mistakes';
    }

    if (ids.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `${keyPrefix}-${Date.now()}`,
      title,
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
    mode: 'start' | 'continue' | 'restart' | 'mistakes' | 'timed-exam'
  ) => {
    const questions = getMockExamQuestions(exam.code).filter((q) => isUnitVisible(q.unitId));
    const prog = progress.partProgress[exam.code];
    let questionIds = questions.map((q) => q.id);
    let sessionKey = `mock-exam-${exam.code}`;

    if (mode === 'mistakes') {
      questionIds = (prog?.wrongIds || []).filter((id) => questions.some((q) => q.id === id));
      sessionKey = `mock-exam-${exam.code}-mistakes`;
    } else if (mode === 'timed-exam') {
      sessionKey = `mock-exam-${exam.code}-timed`;
    }
    if (questionIds.length === 0) return;

    const displayTitle = getMockExamDisplayTitle(exam);
    const scoreNote = hasCustomScoring(exam) ? 'thang 10đ' : '0.4đ/câu';

    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey,
      title: mode === 'timed-exam' ? `Thi thử: ${displayTitle}` : displayTitle,
      subtitle: `${exam.schoolName} · ${exam.durationMinutes} phút · ${questionIds.length} câu (${scoreNote})`,
      sourceMode: mode === 'mistakes' ? 'MISTAKES' : 'PART',
      partNumber: exam.code,
      questionIds,
      forceRestart: mode === 'restart' || mode === 'mistakes' || mode === 'timed-exam',
      shuffleQuestions: false,
      examMode: mode === 'timed-exam',
      timeLimitMinutes: mode === 'timed-exam' ? exam.durationMinutes : undefined,
      returnTo: 'official-review',
    });
  };

  const startHk2UnitPractice = (
    unitCard: (typeof hk2UnitCards)[number],
    partKey?: WorkbookPartKey | 'mistakes',
    forceRestart = false
  ) => {
    let questionIds: string[] = [];
    let sessionKey = `extended-unit-${unitCard.meta.id}-all`;
    let subtitle = `${unitCard.meta.titleVi} · Học kỳ II`;

    if (partKey === 'mistakes') {
      questionIds = unitCard.mistakeIds;
      sessionKey = `extended-unit-${unitCard.meta.id}-mistakes-${Date.now()}`;
      subtitle = `Ôn câu sai ${unitCard.meta.code}`;
    } else if (partKey) {
      questionIds = unitCard.questions
        .filter((q) => q.workbookPart === partKey)
        .map((q) => q.id);
      sessionKey = `extended-unit-${unitCard.meta.id}-${partKey}`;
      subtitle = `${WORKBOOK_PART_LABELS[partKey].labelVi} · ${unitCard.meta.titleVi}`;
    } else {
      questionIds = unitCard.questions.map((q) => q.id);
    }

    if (questionIds.length === 0) return;

    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey,
      title: `${unitCard.meta.code}: ${unitCard.meta.titleEn}`,
      subtitle: `${subtitle} · ${questionIds.length} câu`,
      sourceMode: partKey === 'mistakes' ? 'MISTAKES' : 'EXTENDED',
      partNumber: 0,
      questionIds,
      forceRestart: forceRestart || partKey === 'mistakes',
      shuffleQuestions: false,
      returnTo: 'official-review',
    });
  };

  // ── HEADER PROGRESS BAR COMPUTATION ─────────────────────────────────────
  const activeProgressPct =
    sectionTab === 'mock-exams'
      ? mockOverallPercent
      : outlineSemester === 'hk1'
        ? hk1OverallPercent
        : hk2OverallPercent;

  const activeProgressBarClass =
    sectionTab === 'mock-exams'
      ? mockSemesterFilter === 'midterm2'
        ? 'bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-[#22C55E]'
        : mockSemesterFilter === 'hk1'
          ? 'bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#22C55E]'
          : 'bg-gradient-to-r from-[#0D9488] via-[#7C3AED] to-[#22C55E]'
      : outlineSemester === 'hk1'
        ? 'bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#22C55E]'
        : 'bg-gradient-to-r from-[#0D9488] via-[#14B8A6] to-[#22C55E]';

  // ── MOCK EXAM GROUPING FOR CLEAR GIỮA HK2 / CUỐI HK2 / CUỐI HK1 STRUCTURE ──
  const mockExamGroups = useMemo(() => {
    const hk2Audio = hk2FinalMockExams.filter((e) => !hasCustomScoring(e));
    const hk2Comprehensive = hk2FinalMockExams.filter((e) => hasCustomScoring(e));

    const midtermGroup = {
      id: 'midterm2',
      label: 'Bộ đề ôn Giữa Học kỳ II · Đề số 1–7 (Unit 11–15)',
      note: '7 đề · 15–25 câu/đề · File nghe .mp3 gốc & Tranh minh họa',
      accentBar: 'border-l-[#0D9488]',
      titleColor: 'text-[#0F766E]',
      exams: midterm2MockExams,
    };

    const hk2AudioGroup = {
      id: 'hk2-audio',
      label: 'Cuối Học kỳ II · Mã đề 201–203 (25 câu có Nghe)',
      note: '3 đề · 40 phút · 0.4đ/câu · Giọng đọc tích hợp',
      accentBar: 'border-l-[#7C3AED]',
      titleColor: 'text-[#6D28D9]',
      exams: hk2Audio,
    };

    const hk2PdfGroup = {
      id: 'hk2-pdf',
      label: 'Cuối Học kỳ II · Mã đề 204–205 (47 câu tổng hợp)',
      note: '2 đề · 40 phút · Thang 10đ · Phonics, Tranh & Đọc viết',
      accentBar: 'border-l-[#7C3AED]',
      titleColor: 'text-[#6D28D9]',
      exams: hk2Comprehensive,
    };

    const hk1Group = {
      id: 'hk1',
      label: 'Cuối Học kỳ I · Mã đề 101–105 (Unit 1–10)',
      note: '5 đề · 25 câu/đề · 40 phút · Kèm file nghe .wav',
      accentBar: 'border-l-[#0284C7]',
      titleColor: 'text-[#0369A1]',
      exams: hk1MockExams,
    };

    if (mockSemesterFilter === 'midterm2') {
      return [midtermGroup].filter((g) => g.exams.length > 0);
    }
    if (mockSemesterFilter === 'hk2-final') {
      return [hk2AudioGroup, hk2PdfGroup].filter((g) => g.exams.length > 0);
    }
    if (mockSemesterFilter === 'hk1') {
      return [hk1Group].filter((g) => g.exams.length > 0);
    }
    return [midtermGroup, hk2AudioGroup, hk2PdfGroup, hk1Group].filter((g) => g.exams.length > 0);
  }, [mockSemesterFilter, midterm2MockExams, hk2FinalMockExams, hk1MockExams]);

  // ── SELECTED HK1 PART META ──────────────────────────────────────────────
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

  // Split HK2 units cleanly into Mid-term (11–15 + Review 3) & Final (16–20 + Review 4)
  const hk2FirstHalf = useMemo(
    () =>
      hk2UnitCards.filter((c) =>
        ['unit-11', 'unit-12', 'unit-13', 'unit-14', 'unit-15', 'review-3'].includes(c.meta.id)
      ),
    [hk2UnitCards]
  );
  const hk2SecondHalf = useMemo(
    () =>
      hk2UnitCards.filter((c) =>
        ['unit-16', 'unit-17', 'unit-18', 'unit-19', 'unit-20', 'review-4'].includes(c.meta.id)
      ),
    [hk2UnitCards]
  );

  if (activeGrade === 5) {
    const g5Hk1Units = grade5Units.filter((u) => u.number <= 10);
    const g5Hk2Units = grade5Units.filter((u) => u.number >= 11);
    const g5Hk1UnitIds = new Set(['g5-starter', 'g5-review-1', 'g5-review-2', ...g5Hk1Units.map((u) => u.id)]);
    const g5Hk2UnitIds = new Set(['g5-review-3', 'g5-review-4', ...g5Hk2Units.map((u) => u.id)]);

    const g5Hk1Questions = grade5Questions.filter((q) => g5Hk1UnitIds.has(q.unitId));
    const g5Hk2Questions = grade5Questions.filter((q) => g5Hk2UnitIds.has(q.unitId));

    const g5QuestionIdSet = new Set(grade5Questions.map((q) => q.id));
    const g5CorrectSet = new Set<string>();
    progress.attemptsHistory.forEach((a) => {
      if (a.isCorrect && g5QuestionIdSet.has(a.questionId)) {
        g5CorrectSet.add(a.questionId);
      }
    });
    const g5MistakeIds = Object.values(progress.mistakes)
      .filter((m) => !m.resolved && g5QuestionIdSet.has(m.questionId))
      .map((m) => m.questionId);
    const g5OverallPercent = Math.round(
      (g5CorrectSet.size / Math.max(1, grade5Questions.length)) * 100
    );

    const g5ReviewSets = [
      {
        id: 'g5-starter',
        badge: 'Starter · HK1',
        title: 'Starter – Back to School',
        subtitle: 'Ôn tập nền tảng đầu năm lớp 5',
        accent: 'text-amber-700 bg-amber-50 border-amber-200',
        btnClass: 'btn-3d-amber',
        qs: grade5Questions.filter((q) => q.unitId === 'g5-starter'),
      },
      {
        id: 'g5-review-1',
        badge: 'Review 1 · HK1',
        title: 'Tổng ôn Unit 1 – Unit 5',
        subtitle: 'Đề kiểm tra giữa Học kỳ I Lớp 5',
        accent: 'text-[#0284C7] bg-sky-50 border-sky-200',
        btnClass: 'btn-3d-sky',
        qs: grade5Questions.filter((q) => q.unitId === 'g5-review-1'),
      },
      {
        id: 'g5-review-2',
        badge: 'Review 2 · HK1',
        title: 'Tổng ôn Unit 6 – Unit 10',
        subtitle: 'Đề kiểm tra cuối Học kỳ I Lớp 5',
        accent: 'text-[#0284C7] bg-sky-50 border-sky-200',
        btnClass: 'btn-3d-sky',
        qs: grade5Questions.filter((q) => q.unitId === 'g5-review-2'),
      },
      {
        id: 'g5-review-3',
        badge: 'Review 3 · HK2',
        title: 'Tổng ôn Unit 11 – Unit 15',
        subtitle: 'Đề kiểm tra giữa Học kỳ II Lớp 5',
        accent: 'text-[#0D9488] bg-teal-50 border-teal-200',
        btnClass: 'btn-3d-emerald',
        qs: grade5Questions.filter((q) => q.unitId === 'g5-review-3'),
      },
      {
        id: 'g5-review-4',
        badge: 'Review 4 · HK2',
        title: 'Tổng ôn Unit 16 – Unit 20',
        subtitle: 'Đề kiểm tra cuối năm Lớp 5',
        accent: 'text-[#7C3AED] bg-purple-50 border-purple-200',
        btnClass: 'btn-3d-purple',
        qs: grade5Questions.filter((q) => q.unitId === 'g5-review-4'),
      },
    ].filter((set) => set.qs.length > 0);

    const launchGrade5Set = (
      title: string,
      subtitle: string,
      questionIds: string[],
      key: string,
      sourceMode: 'PART' | 'UNIT' | 'SKILL' | 'EXTENDED' | 'MISTAKES' = 'EXTENDED',
      timedMinutes?: number
    ) => {
      if (questionIds.length === 0) return;
      soundService.playClick();
      onNavigate({
        page: 'practice',
        sessionKey: key,
        title,
        subtitle,
        sourceMode,
        partNumber: 0,
        questionIds,
        forceRestart: true,
        examMode: Boolean(timedMinutes),
        timeLimitMinutes: timedMinutes,
        returnTo: 'official-review',
      });
    };

    const g5MidHk1Pool = grade5Questions.filter((q) =>
      ['g5-starter', 'g5-unit-1', 'g5-unit-2', 'g5-unit-3', 'g5-unit-4', 'g5-unit-5', 'g5-review-1'].includes(q.unitId)
    );
    const g5MidHk2Pool = grade5Questions.filter((q) =>
      ['g5-unit-11', 'g5-unit-12', 'g5-unit-13', 'g5-unit-14', 'g5-unit-15', 'g5-review-3'].includes(q.unitId)
    );

    const g5TimedExamPresets = [
      {
        id: 'g5-timed-mid-hk1',
        phaseLabel: 'Giữa HK1 · Unit 1–5',
        title: 'Thi thử Giữa Học kỳ I',
        count: Math.min(20, g5MidHk1Pool.length),
        minutes: 25,
        pool: g5MidHk1Pool,
        accentClass: 'text-[#0284C7]',
        btnClass: 'btn-3d-sky',
      },
      {
        id: 'g5-timed-final-hk1',
        phaseLabel: 'Cuối HK1 · Unit 1–10',
        title: 'Thi thử Cuối Học kỳ I',
        count: Math.min(25, g5Hk1Questions.length),
        minutes: 35,
        pool: g5Hk1Questions,
        accentClass: 'text-[#0284C7]',
        btnClass: 'btn-3d-sky',
      },
      {
        id: 'g5-timed-mid-hk2',
        phaseLabel: 'Giữa HK2 · Unit 11–15',
        title: 'Thi thử Giữa Học kỳ II',
        count: Math.min(20, g5MidHk2Pool.length),
        minutes: 25,
        pool: g5MidHk2Pool,
        accentClass: 'text-[#0D9488]',
        btnClass: 'btn-3d-emerald',
      },
      {
        id: 'g5-timed-final-hk2',
        phaseLabel: 'Cuối HK2 · Unit 11–20',
        title: 'Thi thử Cuối Học kỳ II',
        count: Math.min(25, g5Hk2Questions.length),
        minutes: 35,
        pool: g5Hk2Questions,
        accentClass: 'text-[#0D9488]',
        btnClass: 'btn-3d-emerald',
      },
      {
        id: 'g5-timed-full-year',
        phaseLabel: 'Tổng hợp · 20 Unit',
        title: 'Thi thử Tổng hợp Lớp 5',
        count: Math.min(25, grade5Questions.length),
        minutes: 35,
        pool: grade5Questions,
        accentClass: 'text-[#7C3AED]',
        btnClass: 'btn-3d-purple',
      },
    ].filter((preset) => preset.pool.length > 0);

    return (
      <div className="max-w-7xl mx-auto space-y-5 animate-scene-enter">
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm px-5 py-4 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'hub' });
                }}
                className="text-xs sm:text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Trang chủ
              </button>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                Ôn Thi &amp; Luyện Đề Tiếng Anh Lớp 5 (HK1 · HK2)
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <div className="text-[11px] font-bold text-slate-500">Tiến độ Lớp 5</div>
                <div className="text-base font-display font-extrabold text-[#7C3AED] tabular-nums">
                  {g5CorrectSet.size}/{grade5Questions.length} câu ({g5OverallPercent}%)
                </div>
              </div>
              {g5MistakeIds.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    launchGrade5Set(
                      'Ôn tập lỗi sai Tiếng Anh Lớp 5',
                      `${g5MistakeIds.length} câu cần làm lại cho vững`,
                      g5MistakeIds,
                      `g5-mistakes-${Date.now()}`,
                      'MISTAKES'
                    )
                  }
                  className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-extrabold hover:bg-rose-100 transition-colors cursor-pointer"
                >
                  Sửa {g5MistakeIds.length} câu sai →
                </button>
              )}
              {grade5Questions.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    launchGrade5Set(
                      'Tổng ôn Tiếng Anh Lớp 5 (HK1 & HK2)',
                      `${grade5Questions.length} câu hỏi chuẩn SGK Global Success 5`,
                      grade5Questions.map((q) => q.id),
                      `g5-official-all-${Date.now()}`
                    )
                  }
                  className="btn-3d btn-3d-purple px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  Làm đề tổng hợp Lớp 5
                </button>
              )}
            </div>
          </div>

          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#10B981] transition-all duration-300"
              style={{ width: `${Math.max(g5OverallPercent > 0 ? 3 : 0, g5OverallPercent)}%` }}
            />
          </div>

          <p className="text-xs sm:text-sm font-semibold text-slate-600">
            Trọn bộ <strong>Tiếng Anh 5 Global Success (Tập 1 &amp; Tập 2)</strong>: Phòng thi thử bấm giờ chấm thang 10 + phân tích kỹ năng yếu, 4 bộ đề Review và 20 Unit đầy đủ.
          </p>
        </section>

        <ResumeSessionsBanner
          sourceModes={['PART', 'UNIT', 'MISTAKES']}
          returnTo="official-review"
          onNavigate={onNavigate}
        />

        {/* TIMED MOCK EXAM ROOM FOR GRADE 5 */}
        {g5TimedExamPresets.length > 0 && (
          <section className="quest-card p-4 sm:p-5 space-y-4 border-[#BFE4DC] bg-gradient-to-b from-[#F2FAF8] to-white">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-[#0F766E] shrink-0" />
                <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                  Phòng Thi Thử Bấm Giờ &amp; In Phiếu A4 Lớp 5
                </h2>
              </div>
              <span className="text-xs font-bold text-slate-600">
                Làm trực tuyến chấm thang 10 hoặc in phiếu giấy A4 kèm đáp án
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {g5TimedExamPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className={`text-xs font-extrabold ${preset.accentClass}`}>
                      {preset.phaseLabel}
                    </div>
                    <div className="text-sm sm:text-base font-display font-extrabold text-slate-900 leading-snug">
                      {preset.title}
                    </div>
                    <div className="text-xs font-bold text-slate-500 tabular-nums">
                      {preset.count} câu · {preset.minutes} phút
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        launchGrade5Set(
                          `${preset.title} (Lớp 5)`,
                          `${preset.phaseLabel} · ${preset.count} câu · ${preset.minutes} phút (Thang 10đ)`,
                          buildBalancedExamQuestionIds(preset.pool, preset.count),
                          `${preset.id}-${Date.now()}`,
                          'EXTENDED',
                          preset.minutes
                        )
                      }
                      className={`btn-3d ${preset.btnClass} min-h-[42px] w-full py-2 px-3 text-xs sm:text-sm justify-center whitespace-nowrap cursor-pointer`}
                    >
                      <Timer className="w-4 h-4 shrink-0" />
                      <span>Vào thi ({preset.minutes}p)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const ids = buildBalancedExamQuestionIds(preset.pool, preset.count);
                        const qs = ids
                          .map((id) => preset.pool.find((q) => q.id === id))
                          .filter((q): q is QuestionItem => Boolean(q));
                        if (qs.length === 0) return;
                        soundService.playClick();
                        setWorksheetPreview({
                          title: `${preset.title} – Tiếng Anh Lớp 5`,
                          scopeSummary: `${preset.phaseLabel} · Lớp 5`,
                          questions: qs,
                          timeLimitMinutes: preset.minutes,
                          reshufflePool: { pool: preset.pool, count: preset.count },
                        });
                      }}
                      className="min-h-[36px] w-full py-1.5 px-3 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-slate-700 hover:text-[#0369A1] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 shrink-0" />
                      <span>In phiếu A4</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* HK1 & HK2 Comprehensive Sets */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="quest-card p-5 space-y-3 border-sky-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0284C7]">
                  Học kỳ I · Tập 1 Lớp 5
                </div>
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Ôn tập Starter, Unit 1–10 &amp; Review 1–2
                </h2>
              </div>
              <span className="text-xs font-extrabold text-[#0284C7] bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-xl tabular-nums">
                {g5Hk1Questions.length} câu
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              All about me, Our homes, My foreign friends, Free-time activities, Future jobs, School rooms, School activities, Classroom supplies, Outdoor activities &amp; School trip.
            </p>
            <button
              type="button"
              disabled={g5Hk1Questions.length === 0}
              onClick={() =>
                launchGrade5Set(
                  'Ôn tập Học kỳ I · Tiếng Anh Lớp 5',
                  `Starter, Unit 1–10 & Review 1–2 · ${g5Hk1Questions.length} câu`,
                  g5Hk1Questions.map((q) => q.id),
                  `g5-hk1-review-${Date.now()}`
                )
              }
              className="btn-3d btn-3d-sky px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              Luyện đề HK1 Lớp 5
            </button>
          </div>

          <div className="quest-card p-5 space-y-3 border-teal-200">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D9488]">
                  Học kỳ II · Tập 2 Lớp 5
                </div>
                <h2 className="text-lg font-display font-extrabold text-slate-900">
                  Ôn tập Unit 11–20 &amp; Review 3–4
                </h2>
              </div>
              <span className="text-xs font-extrabold text-[#0D9488] bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-xl tabular-nums">
                {g5Hk2Questions.length} câu
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600">
              Family time, Our Tet holiday, Special days, Staying healthy, Our health, Seasons &amp; weather, Stories for children, Means of transport, Places of interest &amp; Summer holidays.
            </p>
            <button
              type="button"
              disabled={g5Hk2Questions.length === 0}
              onClick={() =>
                launchGrade5Set(
                  'Ôn tập Học kỳ II · Tiếng Anh Lớp 5',
                  `Unit 11–20 & Review 3–4 · ${g5Hk2Questions.length} câu`,
                  g5Hk2Questions.map((q) => q.id),
                  `g5-hk2-review-${Date.now()}`
                )
              }
              className="btn-3d btn-3d-emerald px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              Luyện đề HK2 Lớp 5
            </button>
          </div>
        </section>

        {/* Starter & 4 Official SGK Review Sets */}
        {g5ReviewSets.length > 0 && (
          <section className="quest-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                Bộ đề Starter &amp; Review Tổng hợp SGK Lớp 5 (Review 1 – 4)
              </h2>
              <span className="text-xs font-bold text-slate-500">
                Tổng hợp giữa kỳ &amp; cuối kỳ chuẩn Global Success 5
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {g5ReviewSets.map((set) => {
                const doneCount = set.qs.filter((q) => g5CorrectSet.has(q.id)).length;
                return (
                  <div
                    key={set.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg border ${set.accent}`}
                        >
                          {set.badge}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                          {doneCount}/{set.qs.length}
                        </span>
                      </div>
                      <div className="text-sm font-display font-extrabold text-slate-900 leading-snug">
                        {set.title}
                      </div>
                      <div className="text-xs font-semibold text-slate-500">{set.subtitle}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        launchGrade5Set(
                          `${set.title} (Lớp 5)`,
                          `${set.subtitle} · ${set.qs.length} câu`,
                          set.qs.map((q) => q.id),
                          `${set.id}-${Date.now()}`
                        )
                      }
                      className={`btn-3d ${set.btnClass} w-full py-1.5 px-3 text-xs justify-center cursor-pointer`}
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      Làm bài ({set.qs.length} câu)
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* All 20 Grade 5 Units */}
        <section className="quest-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
              Luyện nhanh theo từng Unit Lớp 5 (Unit 1 – Unit 20)
            </h2>
            <span className="text-xs font-bold text-slate-500">
              Chọn Unit để làm trọn bộ câu hỏi hoặc ôn Từ vựng &amp; Ngữ pháp
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {grade5Units.map((unit) => {
              const unitQs = grade5Questions.filter((q) => q.unitId === unit.id);
              const doneCount = unitQs.filter((q) => g5CorrectSet.has(q.id)).length;
              const pct = unitQs.length > 0 ? Math.round((doneCount / unitQs.length) * 100) : 0;
              return (
                <div
                  key={unit.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 flex flex-col justify-between gap-2.5 hover:border-purple-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#7C3AED]">
                        Unit {unit.number} · {unit.number <= 10 ? 'HK1' : 'HK2'}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                        {doneCount}/{unitQs.length} câu
                      </span>
                    </div>
                    <div className="text-sm font-display font-extrabold text-slate-900 mt-0.5 line-clamp-1">
                      {unit.title}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 line-clamp-1">
                      {unit.islandThemeVi}
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden mt-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#0284C7] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={unitQs.length === 0}
                      onClick={() =>
                        launchGrade5Set(
                          `Unit ${unit.number}: ${unit.title} (Lớp 5)`,
                          `${unit.islandThemeVi} · ${unitQs.length} câu`,
                          unitQs.map((q) => q.id),
                          `g5-unit-${unit.number}-${Date.now()}`
                        )
                      }
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#7C3AED] text-white text-xs font-extrabold hover:bg-[#6D28D9] transition-colors cursor-pointer disabled:opacity-40"
                    >
                      Làm bài
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({ page: 'vocab-grammar', unitId: unit.id });
                      }}
                      className="py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold hover:border-sky-300 hover:text-[#0284C7] transition-colors cursor-pointer"
                    >
                      Từ vựng
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {worksheetPreview && (
          <PrintableWorksheetModal
            open={Boolean(worksheetPreview)}
            onClose={() => setWorksheetPreview(null)}
            title={worksheetPreview.title}
            scopeSummary={worksheetPreview.scopeSummary}
            grade={5}
            questions={worksheetPreview.questions}
            timeLimitMinutes={worksheetPreview.timeLimitMinutes}
            fixedExamCode={worksheetPreview.fixedExamCode}
            canReshuffle={Boolean(
              worksheetPreview.reshufflePool &&
                worksheetPreview.reshufflePool.pool.length > worksheetPreview.reshufflePool.count
            )}
            onReshuffle={
              worksheetPreview.reshufflePool
                ? () => {
                    const { pool, count } = worksheetPreview.reshufflePool!;
                    const ids = buildBalancedExamQuestionIds(pool, count);
                    const nextQs = ids
                      .map((id) => pool.find((q) => q.id === id))
                      .filter((q): q is QuestionItem => Boolean(q));
                    if (nextQs.length > 0) {
                      setWorksheetPreview((prev) =>
                        prev ? { ...prev, questions: nextQs } : null
                      );
                    }
                  }
                : undefined
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 animate-scene-enter">
      {/* STREAMLINED, CALM HEADER FOR GRADE 4 */}
      <section className="rounded-3xl bg-white border border-slate-200 shadow-sm px-5 py-4 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onNavigate({ page: 'hub' });
              }}
              className="text-xs sm:text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Trang chủ
            </button>
            <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-tight text-balance">
              Ôn Thi &amp; Đề Kiểm Tra Lớp 4
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-xs sm:text-sm font-extrabold text-slate-700 tabular-nums">
              {sectionTab === 'mock-exams' ? (
                <>
                  Đã xong <span className="text-[#0284C7]">{filteredCompletedMockCount}/{filteredMockExams.length}</span> đề
                </>
              ) : outlineSemester === 'hk1' ? (
                <>
                  Hoàn thành <span className="text-[#0284C7]">{completedPartsCount}/{scoredParts.length}</span> phần ·{' '}
                  <span className="text-amber-600 inline-flex items-center gap-0.5">
                    {totalStars}/{maxScoredStars}
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  </span>
                </>
              ) : (
                <>
                  Đã vững <span className="text-[#0D9488]">{hk2DoneQuestions}/{hk2TotalQuestions}</span> câu HK2
                </>
              )}
            </div>

            {((sectionTab === 'mock-exams' && filteredMockMistakeIds.length > 0) ||
              (sectionTab === 'outline' && outlineSemester === 'hk1' && officialMistakeIds.length > 0) ||
              (sectionTab === 'outline' && outlineSemester === 'hk2' && hk2MistakeIds.length > 0)) && (
              <button
                type="button"
                onClick={handlePracticeScopedMistakes}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-extrabold text-rose-700 tabular-nums cursor-pointer whitespace-nowrap transition-colors"
              >
                Ôn{' '}
                {sectionTab === 'mock-exams'
                  ? filteredMockMistakeIds.length
                  : outlineSemester === 'hk1'
                    ? officialMistakeIds.length
                    : hk2MistakeIds.length}{' '}
                câu sai →
              </button>
            )}
          </div>
        </div>

        {/* Clean 2-Tab Switcher + Progress Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2.5 border-t border-slate-100">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100 border border-slate-200/80 self-start">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSectionTab('mock-exams');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                sectionTab === 'mock-exams'
                  ? 'bg-[#7C3AED] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <FileCheck2 className="w-4 h-4 shrink-0" />
              Đề Thi Thử ({visibleMockExams.length})
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setSectionTab('outline');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                sectionTab === 'outline'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              Đề Cương Chuyên Đề
            </button>
          </div>

          <div className="flex items-center gap-2.5 md:w-60 lg:w-64 shrink-0">
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${activeProgressBarClass}`}
                style={{ width: `${Math.max(activeProgressPct > 0 ? 4 : 0, activeProgressPct)}%` }}
              />
            </div>
            <span className="text-xs font-extrabold text-slate-600 tabular-nums shrink-0">
              {activeProgressPct}%
            </span>
          </div>
        </div>
      </section>

      <ResumeSessionsBanner
        sourceModes={['PART']}
        returnTo="official-review"
        onNavigate={onNavigate}
      />

      {/* ================================================================== */}
      {/* TAB 1: BỘ ĐỀ KIỂM TRA (GIỮA HK2 · CUỐI HK2 · CUỐI HK1)              */}
      {/* ================================================================== */}
      {sectionTab === 'mock-exams' ? (
        <div className="space-y-4">
          {/* Kid-Friendly "Next Recommended Exam" Quick-Start Card */}
          {recommendedMockInfo && (
            <section className="rounded-3xl bg-gradient-to-r from-sky-50 via-white to-teal-50/70 border-2 border-sky-200 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0369A1]">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Gợi ý cho em · {recommendedMockInfo.reason}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 leading-snug truncate">
                  {getMockExamDisplayTitle(recommendedMockInfo.exam)}
                </h2>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-slate-600 tabular-nums">
                  <span>{recommendedMockInfo.exam.totalQuestions} câu</span>
                  <span aria-hidden="true">·</span>
                  <span>{recommendedMockInfo.exam.durationMinutes} phút</span>
                  {examHasListeningAudio(recommendedMockInfo.exam) && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#0284C7]">
                        <Headphones className="w-3.5 h-3.5" />
                        Có phần Nghe
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    startMockExam(recommendedMockInfo.exam, recommendedMockInfo.ctaMode)
                  }
                  className="btn-3d btn-3d-emerald min-h-[44px] px-4 sm:px-5 py-2 text-xs sm:text-sm whitespace-nowrap"
                >
                  <Timer className="w-4 h-4 shrink-0" />
                  <span>
                    {recommendedMockInfo.ctaMode === 'continue'
                      ? 'Tiếp tục làm ngay'
                      : recommendedMockInfo.ctaMode === 'mistakes'
                        ? 'Ôn lại câu sai'
                        : 'Vào thi thử ngay'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openMockExamWorksheet(recommendedMockInfo.exam)}
                  className="btn-3d btn-3d-surface min-h-[44px] px-3.5 py-2 text-xs sm:text-sm whitespace-nowrap"
                  title="Xem trước, tải PDF hoặc in phiếu bài tập giấy A4 kèm mã QR Nghe"
                >
                  <Printer className="w-4 h-4 text-[#0284C7] shrink-0" />
                  <span>In phiếu A4</span>
                </button>
              </div>
            </section>
          )}

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT 7 COLS: CLEAN PHASE FILTER + DECLUTTERED EXAM LIST */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 pb-3.5 border-b border-slate-100">
                {(
                  [
                    {
                      id: 'all',
                      label: `Tất cả (${visibleMockExams.length})`,
                      activeClass: 'bg-slate-900 text-white shadow-sm',
                      idleClass: 'bg-slate-100 text-slate-700 hover:bg-slate-200/70',
                    },
                    ...(midterm2MockExams.length > 0
                      ? [
                          {
                            id: 'midterm2' as const,
                            label: `Giữa HK2 (${completedMidterm2Count}/${midterm2MockExams.length})`,
                            activeClass: 'bg-[#0D9488] text-white shadow-sm',
                            idleClass: 'bg-teal-50 text-[#0F766E] hover:bg-teal-100/80',
                          },
                        ]
                      : []),
                    ...(hk2FinalMockExams.length > 0
                      ? [
                          {
                            id: 'hk2-final' as const,
                            label: `Cuối HK2 (${completedHk2FinalCount}/${hk2FinalMockExams.length})`,
                            activeClass: 'bg-[#7C3AED] text-white shadow-sm',
                            idleClass: 'bg-purple-50 text-[#6D28D9] hover:bg-purple-100/80',
                          },
                        ]
                      : []),
                    ...(hk1MockExams.length > 0
                      ? [
                          {
                            id: 'hk1' as const,
                            label: `Cuối HK1 (${completedHk1Count}/${hk1MockExams.length})`,
                            activeClass: 'bg-[#0284C7] text-white shadow-sm',
                            idleClass: 'bg-sky-50 text-[#0369A1] hover:bg-sky-100/80',
                          },
                        ]
                      : []),
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleChangeMockPhaseFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                      mockSemesterFilter === tab.id ? tab.activeClass : tab.idleClass
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-5">
                {mockExamGroups.map((group) => (
                  <div key={group.id} className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2 px-1">
                      <h2 className={`text-sm font-display font-extrabold ${group.titleColor}`}>
                        {group.label}
                      </h2>
                      <span className="text-xs font-bold text-slate-400 tabular-nums shrink-0">
                        {group.exams.length} đề
                      </span>
                    </div>

                    <div className="space-y-2">
                      {group.exams.map((exam) => {
                        const prog = progress.partProgress[exam.code];
                        const activeSession = progress.activeSessions[`mock-exam-${exam.code}`];
                        const isSelected = selectedMockExam.code === exam.code;
                        const isCompleted = prog?.status === 'COMPLETED';
                        const phase = getMockPhaseBadge(exam);
                        const answeredCount = prog?.answeredIds.length || 0;
                        const wrongCount = prog?.wrongIds.length || 0;
                        const bestScoreTen =
                          prog && prog.bestScorePercent > 0
                            ? ((prog.bestScorePercent / 100) * 10).toFixed(1)
                            : null;
                        const hasAudio = examHasListeningAudio(exam);

                        return (
                          <button
                            key={exam.code}
                            type="button"
                            onClick={() => handleSelectMockExam(exam.code, true)}
                            className={`w-full text-left rounded-2xl border-2 px-4 py-3 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                              isSelected
                                ? phase.selectedBgClass
                                : isCompleted
                                  ? 'bg-emerald-50/35 border-emerald-200 hover:border-emerald-400'
                                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                            }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-sm sm:text-base font-display font-extrabold text-slate-900 truncate">
                                  {exam.title}
                                </span>
                                {hasAudio && (
                                  <Headphones
                                    className="w-3.5 h-3.5 text-[#0284C7] shrink-0"
                                    aria-label="Đề có phần Nghe"
                                  />
                                )}
                                {isCompleted && (
                                  <CheckCircle2
                                    className="w-4 h-4 text-emerald-600 shrink-0"
                                    aria-label="Đã hoàn thành"
                                  />
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-slate-500 tabular-nums">
                                <span>{exam.totalQuestions} câu</span>
                                <span aria-hidden="true">·</span>
                                <span>{exam.durationMinutes} phút</span>
                                {wrongCount > 0 && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-bold text-rose-600 inline-flex items-center gap-0.5">
                                      <AlertCircle className="w-3.5 h-3.5" />
                                      {wrongCount} câu sai
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="text-right tabular-nums">
                                {bestScoreTen ? (
                                  <>
                                    <div
                                      className={`text-sm sm:text-base font-display font-extrabold leading-tight ${phase.textClass}`}
                                    >
                                      {bestScoreTen}/10
                                    </div>
                                    <div className="flex items-center justify-end gap-0.5 mt-0.5">
                                      {[1, 2, 3].map((n) => (
                                        <Star
                                          key={n}
                                          className={`w-3 h-3 ${
                                            (prog?.stars || 0) >= n
                                              ? 'text-amber-400 fill-amber-400'
                                              : 'text-slate-200 fill-slate-100'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  </>
                                ) : activeSession ? (
                                  <span className="text-xs font-extrabold text-[#0284C7] inline-flex items-center gap-1 whitespace-nowrap">
                                    <Clock className="w-3.5 h-3.5" />
                                    {answeredCount}/{exam.totalQuestions}
                                  </span>
                                ) : (
                                  <span className="text-xs font-bold text-slate-400 whitespace-nowrap">
                                    Chưa làm
                                  </span>
                                )}
                              </div>
                              <ChevronRight
                                className={`w-4 h-4 shrink-0 ${
                                  isSelected ? phase.textClass : 'text-slate-300'
                                }`}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT 5 COLS: STREAMLINED SELECTED EXAM DETAIL + 1-CLICK A4 PRINT */}
            {(() => {
              const exam = selectedMockExam;
              const phase = getMockPhaseBadge(exam);
              const prog = progress.partProgress[exam.code];
              const activeSession = progress.activeSessions[`mock-exam-${exam.code}`];
              const isCompleted = prog?.status === 'COMPLETED';
              const answeredCount = prog?.answeredIds.length || 0;
              const wrongCount = prog?.wrongIds.length || 0;
              const bestScoreTen =
                prog && prog.bestScorePercent > 0
                  ? ((prog.bestScorePercent / 100) * 10).toFixed(1)
                  : null;
              const examIdx = filteredMockExams.findIndex((m) => m.code === exam.code);
              const prevExam = examIdx > 0 ? filteredMockExams[examIdx - 1] : null;
              const nextExam =
                examIdx >= 0 && examIdx < filteredMockExams.length - 1
                  ? filteredMockExams[examIdx + 1]
                  : null;
              const audioTracks =
                exam.audioAssets && exam.audioAssets.length > 0
                  ? exam.audioAssets
                  : exam.audioAsset
                    ? [{ label: getCleanAudioFileLabel(exam.audioLabel), src: exam.audioAsset }]
                    : [];
              const listeningCount = exam.tapescript.length;

              return (
                <div
                  ref={mockDetailRef}
                  className={`lg:col-span-5 lg:sticky lg:top-[84px] rounded-3xl bg-white border-2 ${phase.detailBorderClass} shadow-sm p-5 space-y-4`}
                >
                  {/* Top metadata + Prev/Next */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                    <span className={`text-xs font-extrabold truncate ${phase.textClass}`}>
                      {phase.shortLabel} · {exam.totalQuestions} câu · {exam.durationMinutes} phút
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={!prevExam}
                        onClick={() => prevExam && handleSelectMockExam(prevExam.code)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Xem đề trước"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-extrabold text-slate-600 tabular-nums px-1">
                        {Math.max(1, examIdx + 1)}/{filteredMockExams.length}
                      </span>
                      <button
                        type="button"
                        disabled={!nextExam}
                        onClick={() => nextExam && handleSelectMockExam(nextExam.code)}
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                        aria-label="Xem đề tiếp theo"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Unified Title & Calm Summary */}
                  <div className="space-y-1">
                    <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900 leading-snug">
                      {getMockExamDisplayTitle(exam)}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                      {exam.focusSummaryVi}
                    </p>
                  </div>

                  {/* Inline Progress / Best Score Strip (only when attempted) */}
                  {(bestScoreTen || activeSession) && (
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold tabular-nums">
                      {bestScoreTen ? (
                        <span className="text-emerald-800">
                          Điểm cao nhất:{' '}
                          <strong className="font-display text-base text-emerald-700">
                            {bestScoreTen}/10
                          </strong>
                        </span>
                      ) : (
                        <span className="text-[#0284C7]">
                          Đang làm dở: {answeredCount}/{exam.totalQuestions} câu
                        </span>
                      )}
                      {wrongCount > 0 && (
                        <span className="text-rose-600">Còn {wrongCount} câu sai</span>
                      )}
                    </div>
                  )}

                  {/* PRIMARY ACTION BUTTONS (CLEAN, ABOVE THE FOLD) */}
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => startMockExam(exam, 'timed-exam')}
                      className="btn-3d btn-3d-emerald min-h-[48px] w-full py-2.5 px-4 text-sm sm:text-base whitespace-nowrap"
                    >
                      <Timer className="w-4 h-4 shrink-0" />
                      <span>Thi thử bấm giờ ({exam.durationMinutes} phút)</span>
                    </button>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          startMockExam(
                            exam,
                            activeSession ? 'continue' : isCompleted ? 'restart' : 'start'
                          )
                        }
                        className={`btn-3d min-h-[44px] py-2 px-3 text-xs sm:text-sm whitespace-nowrap ${
                          activeSession ? 'btn-3d-green' : phase.ctaBtnClass
                        }`}
                      >
                        <Play className="w-4 h-4 fill-current shrink-0" />
                        <span>
                          {activeSession
                            ? 'Tiếp tục luyện'
                            : isCompleted
                              ? 'Luyện lại từng câu'
                              : 'Luyện từng câu'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openMockExamWorksheet(exam)}
                        className="btn-3d btn-3d-surface min-h-[44px] py-2 px-3 text-xs sm:text-sm whitespace-nowrap"
                        title="Xem trước, tải PDF hoặc in phiếu bài tập giấy A4 kèm mã QR Nghe"
                      >
                        <Printer className="w-4 h-4 text-[#0284C7] shrink-0" />
                        <span>In phiếu A4 / PDF</span>
                      </button>
                    </div>

                    {activeSession && (
                      <button
                        type="button"
                        onClick={() => startMockExam(exam, 'restart')}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-600 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Làm lại từ câu 1</span>
                      </button>
                    )}

                    {wrongCount > 0 && (
                      <button
                        type="button"
                        onClick={() => startMockExam(exam, 'mistakes')}
                        className="btn-3d btn-3d-orange w-full py-2 text-xs sm:text-sm whitespace-nowrap"
                      >
                        Ôn riêng {wrongCount} câu sai của {exam.title}
                      </button>
                    )}
                  </div>

                  {/* Collapsible Exam Structure & Audio Preview (keeps detail card calm & uncluttered) */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setShowExamStructureDetails((v) => !v);
                      }}
                      aria-expanded={showExamStructureDetails}
                      className="w-full py-2 px-1 flex items-center justify-between gap-2 text-xs font-extrabold text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        {examHasListeningAudio(exam) && (
                          <Headphones className="w-3.5 h-3.5 text-[#0284C7]" />
                        )}
                        <span>
                          {showExamStructureDetails
                            ? 'Thu gọn cấu trúc đề & nghe thử'
                            : 'Xem cấu trúc đề & nghe thử audio'}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          showExamStructureDetails ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {showExamStructureDetails && (
                      <div className="space-y-3 pt-2">
                        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2 text-xs font-bold text-slate-700">
                          {hasCustomScoring(exam) ? (
                            exam.structureRows!.map((row) => (
                              <div key={row.label} className="flex items-center justify-between gap-2">
                                <span className="truncate">{row.label}</span>
                                <span className="text-slate-900 tabular-nums shrink-0">{row.summary}</span>
                              </div>
                            ))
                          ) : (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span>Part A · Listening (Nghe chọn &amp; điền từ)</span>
                                <span className="text-slate-900 tabular-nums shrink-0">5 câu · 2.0đ</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span>Part B · Odd one out &amp; Trắc nghiệm</span>
                                <span className="text-slate-900 tabular-nums shrink-0">10 câu · 4.0đ</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span>Part B · Đọc hiểu True / False</span>
                                <span className="text-slate-900 tabular-nums shrink-0">5 câu · 2.0đ</span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span>Part C · Viết sắp xếp câu</span>
                                <span className="text-slate-900 tabular-nums shrink-0">5 câu · 2.0đ</span>
                              </div>
                            </>
                          )}
                          <div
                            className={`pt-2 border-t border-slate-200 flex items-center justify-between ${phase.textClass}`}
                          >
                            <span>Tổng điểm thang 10</span>
                            <span className="font-display font-extrabold text-sm tabular-nums">
                              10.0 điểm
                            </span>
                          </div>
                        </div>

                        {(audioTracks.length > 0 || listeningCount > 0) && (
                          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0284C7]">
                              <Headphones className="w-4 h-4 shrink-0" />
                              <span>
                                {audioTracks.length > 0
                                  ? `Nghe thử bản thu gốc (${audioTracks.length} file)`
                                  : 'Nghe thử bài nghe tích hợp'}
                              </span>
                            </div>

                            {audioTracks.length > 0 ? (
                              <div className="space-y-2">
                                {audioTracks.map((track) => (
                                  <div key={track.src} className="space-y-1">
                                    {audioTracks.length > 1 && (
                                      <div className="text-[11px] font-bold text-slate-700">
                                        {track.label}
                                      </div>
                                    )}
                                    <audio
                                      key={track.src}
                                      controls
                                      preload="metadata"
                                      src={track.src}
                                      className="w-full h-9"
                                    />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  const sample =
                                    exam.tapescript[0]?.text
                                      ?.replace(/^[AB]:\s*/g, '')
                                      .replace(/–\s*[AB]:\s*/g, ' ') || '';
                                  if (sample) soundService.speakEnglish(sample, 0.95);
                                }}
                                className="btn-3d btn-3d-sky px-3.5 py-1.5 text-xs whitespace-nowrap"
                              >
                                <Volume2 className="w-4 h-4" />
                                Nghe thử câu 1
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </section>
        </div>
      ) : (
        /* ================================================================== */
        /* TAB 2: ĐỀ CƯƠNG CHUYÊN ĐỀ HK1 (25 PHẦN) & HK2 (UNIT 11–20 + REV)   */
        /* ================================================================== */
        <div className="space-y-4">
          {/* Semester Switcher for Đề Cương Chuyên Đề */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white border border-slate-200 px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setOutlineSemester('hk1');
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                  outlineSemester === 'hk1'
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                Học kỳ I · Đề cương 25 Phần ({completedPartsCount}/{scoredParts.length})
              </button>
              {hk2UnitCards.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setOutlineSemester('hk2');
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                    outlineSemester === 'hk2'
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-teal-50'
                  }`}
                >
                  Học kỳ II · 10 Unit &amp; Review 3–4 ({hk2UnitCards.length} chủ đề)
                </button>
              )}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {outlineSemester === 'hk1'
                ? `${scoredParts.length} phần tính điểm · ${reviewOnlyPartsCount} phần tự đối chiếu (P.15, P.22)`
                : `${hk2TotalQuestions} câu bám sát Unit 11–20, Review 3 & Review 4`}
            </span>
          </div>

          {outlineSemester === 'hk1' ? (
            /* ── HK1: 25-PART GRID (4 COLS, NO TRUNCATION) + COMPACT DETAIL PANEL ── */
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT 7 COLS */}
              <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-slate-100">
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
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                        filter === tab.id
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {filteredEntries.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-2">
                    <div className="font-display font-extrabold text-base text-slate-800">
                      Không có phần nào trong mục lọc này
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setFilter('all');
                      }}
                      className="text-sm font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                    >
                      Xem lại tất cả 25 phần →
                    </button>
                  </div>
                ) : (
                  /* 4-column grid so skill names & labels stay readable without truncation */
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {filteredEntries.map((entry) => {
                      const {
                        part,
                        isReviewOnlyPart,
                        importedCount,
                        prog,
                        wrongCount,
                        isCompleted,
                        isInProgress,
                      } = entry;
                      const isSelected = sel && part.partNumber === sel.part.partNumber;
                      const typeShort =
                        QUESTION_TYPE_VI[part.primaryQuestionType] || part.primaryQuestionType;

                      let tileTone =
                        'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40';
                      if (isReviewOnlyPart) {
                        tileTone =
                          'bg-amber-50/60 border-amber-200 hover:border-amber-400 hover:bg-amber-50';
                      } else if (isCompleted) {
                        tileTone =
                          'bg-emerald-50/70 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50';
                      } else if (isInProgress) {
                        tileTone =
                          'bg-sky-50/60 border-sky-200 hover:border-sky-400 hover:bg-sky-50';
                      }

                      return (
                        <button
                          key={part.partNumber}
                          type="button"
                          onClick={() => handleSelectPart(part.partNumber, true)}
                          className={`group rounded-2xl border-2 p-3 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[86px] ${tileTone} ${
                            isSelected ? '!border-[#0284C7] ring-2 ring-sky-200 shadow-sm' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-xs font-display font-extrabold tabular-nums ${
                                isSelected ? 'text-[#0284C7]' : 'text-slate-900'
                              }`}
                            >
                              Phần {part.partNumber}
                            </span>

                            {isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : wrongCount > 0 ? (
                              <span
                                className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-rose-600 tabular-nums"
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

                          <div className="text-xs font-bold text-slate-800 leading-snug">
                            {typeShort}
                          </div>

                          <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-slate-600 tabular-nums">
                            {isCompleted ? (
                              <span className="inline-flex items-center gap-0.5 text-amber-600">
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-3 h-3 ${
                                      (prog?.stars || 0) >= n
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-slate-300 fill-slate-100'
                                    }`}
                                  />
                                ))}
                              </span>
                            ) : isReviewOnlyPart ? (
                              <span className="text-amber-700">Tự đối chiếu</span>
                            ) : (
                              <span>
                                {part.partNumber === 12 ? '5 cặp' : `${importedCount} câu`}
                              </span>
                            )}

                            <span className="font-semibold text-slate-500 shrink-0">
                              {part.sourcePage.replace('Trang ', 'Tr.')}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Legend + Completed/In-Progress Quick Jump */}
                <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Đã xong
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0284C7]" />
                      Đang làm
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                      Có câu sai
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5 text-amber-600" />
                      Tự đối chiếu (P.15, P.22)
                    </span>
                  </div>

                  {(completedList.length > 0 || inProgressList.length > 0) && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 space-y-1">
                      {completedList.length > 0 && (
                        <div className="font-bold text-slate-700 leading-relaxed">
                          <span className="text-emerald-700">
                            Đã xong ({completedList.length}):
                          </span>{' '}
                          <span className="font-semibold text-slate-600">
                            {completedList.map((e, idx) => (
                              <React.Fragment key={e.part.partNumber}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectPart(e.part.partNumber, true)}
                                  className="hover:text-[#0284C7] hover:underline cursor-pointer"
                                >
                                  P.{e.part.partNumber}
                                </button>
                                {idx < completedList.length - 1 ? ', ' : ''}
                              </React.Fragment>
                            ))}
                          </span>
                        </div>
                      )}
                      {inProgressList.length > 0 && (
                        <div className="font-bold text-slate-700 leading-relaxed">
                          <span className="text-[#0284C7]">
                            Đang làm ({inProgressList.length}):
                          </span>{' '}
                          <span className="font-semibold text-slate-600">
                            {inProgressList.map((e, idx) => (
                              <React.Fragment key={e.part.partNumber}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectPart(e.part.partNumber, true)}
                                  className="hover:text-[#0284C7] hover:underline cursor-pointer"
                                >
                                  P.{e.part.partNumber}
                                </button>
                                {idx < inProgressList.length - 1 ? ', ' : ''}
                              </React.Fragment>
                            ))}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT 5 COLS: COMPACT DETAIL & LAUNCH PANEL (CTA VISIBLE ABOVE THE FOLD) */}
              <div
                ref={detailPanelRef}
                className="lg:col-span-5 lg:sticky lg:top-[84px] rounded-3xl bg-white border-2 border-sky-200 shadow-sm p-5 space-y-4"
              >
                {!sel ? (
                  <div className="py-10 text-center space-y-2">
                    <div className="font-display font-extrabold text-base text-slate-800">
                      Chưa có phần đề cương nào đang mở
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-500">
                      Hiện các Unit thuộc Đề cương đang được Admin giới hạn.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Top Breadcrumb + Prev/Next */}
                    {(() => {
                      const selIdx = partEntries.findIndex(
                        (e) => e.part.partNumber === sel.part.partNumber
                      );
                      const prevEntry = selIdx > 0 ? partEntries[selIdx - 1] : null;
                      const nextEntry =
                        selIdx >= 0 && selIdx < partEntries.length - 1
                          ? partEntries[selIdx + 1]
                          : null;
                      return (
                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                          <span className="text-xs font-extrabold text-[#0284C7] truncate">
                            {selTypeVi} · {selUnitLabel} · {sel.part.sourcePage}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={!prevEntry}
                              onClick={() => prevEntry && handleSelectPart(prevEntry.part.partNumber)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                              aria-label="Xem phần trước"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <span className="text-xs font-extrabold text-slate-600 tabular-nums px-1">
                              {selIdx + 1}/{partEntries.length}
                            </span>
                            <button
                              type="button"
                              disabled={!nextEntry}
                              onClick={() => nextEntry && handleSelectPart(nextEntry.part.partNumber)}
                              className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-sky-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                              aria-label="Xem phần tiếp theo"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Heading + Inline Status (no redundant "Đang chọn khu vực luyện tập" line) */}
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                          Phần {sel.part.partNumber}: {sel.part.title}
                        </h2>
                        <span
                          className={`text-xs font-extrabold inline-flex items-center gap-1 shrink-0 pt-1 ${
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
                              ? 'Đã xong'
                              : sel.isInProgress
                                ? 'Đang làm'
                                : 'Chưa làm'}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                        {sel.part.vietnameseTitle}
                      </p>
                    </div>

                    {/* Compact Progress & Stats Box */}
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                        <span>Quy mô bài tập</span>
                        <span className="text-slate-900">{selCountLabel}</span>
                      </div>

                      {sel.isReviewOnlyPart ? (
                        <p className="text-xs font-semibold text-amber-800 leading-relaxed pt-2 border-t border-slate-200/70">
                          Chế độ tự đối chiếu: luyện tập tự do và xem hướng dẫn ngay, không trừ điểm hay lưu câu sai.
                        </p>
                      ) : selHasProgress ? (
                        <div className="space-y-2 pt-2 border-t border-slate-200/70">
                          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-bold tabular-nums">
                            <div className="flex items-center gap-0.5">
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

                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-slate-200/80 overflow-hidden">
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
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 text-xs font-semibold text-slate-500">
                          <span>Chưa luyện lần nào · Tự lưu tiến độ</span>
                          <div className="flex items-center gap-0.5" aria-label="Chưa có sao">
                            {[1, 2, 3].map((n) => (
                              <Star key={n} className="w-3.5 h-3.5 text-slate-200 fill-slate-100" />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Inline Question Order Toggle */}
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

                    {/* Launch Action Buttons (Visible Above the Fold) */}
                    <div className="space-y-2">
                      {sel.isReviewOnlyPart ? (
                        <button
                          type="button"
                          onClick={() => startPart(sel.part, 'review-only')}
                          className="btn-3d btn-3d-orange w-full py-2.5 text-sm sm:text-base whitespace-nowrap"
                        >
                          <Eye className="w-4 h-4" />
                          {sel.activeSession
                            ? `Tiếp tục Phần ${sel.part.partNumber}`
                            : `Vào luyện Phần ${sel.part.partNumber}`}
                        </button>
                      ) : (
                        <>
                          <div className="flex flex-wrap items-center gap-2">
                            {sel.activeSession ? (
                              <button
                                type="button"
                                onClick={() => startPart(sel.part, 'continue')}
                                className="btn-3d btn-3d-green flex-1 py-2.5 text-sm sm:text-base whitespace-nowrap"
                              >
                                <Play className="w-4 h-4 fill-current" />
                                Tiếp tục Phần {sel.part.partNumber}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  startPart(sel.part, sel.isCompleted ? 'restart' : 'start')
                                }
                                className="btn-3d btn-3d-gold flex-1 py-2.5 text-sm sm:text-base whitespace-nowrap"
                              >
                                <Play className="w-4 h-4 fill-current" />
                                {sel.isCompleted
                                  ? `Luyện lại Phần ${sel.part.partNumber}`
                                  : `Bắt đầu Phần ${sel.part.partNumber}`}
                              </button>
                            )}

                            {sel.activeSession && (
                              <button
                                type="button"
                                onClick={() => startPart(sel.part, 'restart')}
                                className="btn-3d btn-3d-surface px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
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
                              className="btn-3d btn-3d-orange w-full py-2 text-xs sm:text-sm whitespace-nowrap"
                            >
                              Ôn riêng {sel.wrongCount} câu sai của Phần {sel.part.partNumber}
                            </button>
                          )}

                          {sel.reviewQuestions.length > 0 && (
                            <button
                              type="button"
                              onClick={() => startPart(sel.part, 'review-only')}
                              className="w-full py-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
          ) : (
            /* ── HK2: 10 UNITS & REVIEW 3–4 SYNCED RIGHT INSIDE ĐỀ CƯƠNG CHUYÊN ĐỀ ── */
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT 7 COLS: HK2 UNITS & REVIEWS GRID */}
              <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
                {[
                  {
                    id: 'hk2-p1',
                    label: 'Giữa Học kỳ II · Unit 11–15 & Review 3',
                    items: hk2FirstHalf,
                  },
                  {
                    id: 'hk2-p2',
                    label: 'Cuối Học kỳ II · Unit 16–20 & Review 4',
                    items: hk2SecondHalf,
                  },
                ]
                  .filter((g) => g.items.length > 0)
                  .map((group) => (
                    <div key={group.id} className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
                        <h2 className="text-xs sm:text-sm font-extrabold text-slate-800">
                          {group.label}
                        </h2>
                        {group.id === 'hk2-p1' && midterm2MockExams.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSectionTab('mock-exams');
                              handleChangeMockPhaseFilter('midterm2');
                            }}
                            className="text-xs font-extrabold text-[#0D9488] hover:underline cursor-pointer whitespace-nowrap"
                          >
                            Làm Bộ {midterm2MockExams.length} đề ôn Giữa HK2 →
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {group.items.map((item) => {
                          const isSelected = selectedHk2?.meta.id === item.meta.id;
                          const isDoneAll =
                            item.questions.length > 0 && item.doneCount >= item.questions.length;
                          const isReview = Boolean(item.meta.isReview);

                          return (
                            <button
                              key={item.meta.id}
                              type="button"
                              onClick={() => handleSelectHk2Unit(item.meta.id, true)}
                              className={`rounded-2xl border-2 p-3 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[92px] ${
                                isSelected
                                  ? 'bg-teal-50/70 border-[#0D9488] ring-2 ring-teal-200 shadow-sm'
                                  : isReview
                                    ? 'bg-amber-50/60 border-amber-200 hover:border-amber-400'
                                    : isDoneAll
                                      ? 'bg-emerald-50/60 border-emerald-200 hover:border-emerald-400'
                                      : 'bg-white border-slate-200 hover:border-teal-300 hover:bg-slate-50/60'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className={`text-xs font-display font-extrabold ${
                                    isReview
                                      ? 'text-amber-800'
                                      : isSelected
                                        ? 'text-[#0D9488]'
                                        : 'text-slate-900'
                                  }`}
                                >
                                  {item.meta.code}
                                </span>
                                {isDoneAll ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                ) : item.mistakeIds.length > 0 ? (
                                  <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-rose-600 tabular-nums">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    {item.mistakeIds.length}
                                  </span>
                                ) : item.activeSession ? (
                                  <Clock className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                                ) : null}
                              </div>

                              <div className="space-y-0.5">
                                <div className="text-xs font-bold text-slate-800 leading-snug line-clamp-1">
                                  {item.meta.titleEn}
                                </div>
                                <div className="text-[11px] font-semibold text-slate-500 line-clamp-1">
                                  {item.meta.titleVi}
                                </div>
                              </div>

                              <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-slate-600 tabular-nums">
                                <span>{item.questions.length} câu</span>
                                <span className="text-teal-700">
                                  {item.doneCount}/{item.questions.length} đúng
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </div>

              {/* RIGHT 5 COLS: SELECTED HK2 TOPIC DETAIL & DIRECT LAUNCH */}
              <div
                ref={hk2DetailRef}
                className="lg:col-span-5 lg:sticky lg:top-[84px] rounded-3xl bg-white border-2 border-teal-200 shadow-sm p-5 space-y-4"
              >
                {!selectedHk2 ? (
                  <div className="py-10 text-center text-sm font-semibold text-slate-500">
                    Chưa có chuyên đề Học kỳ II nào đang mở.
                  </div>
                ) : (
                  <>
                    {/* Top Breadcrumb + Prev/Next */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                      <span className="text-xs font-extrabold text-[#0D9488] truncate">
                        Học kỳ II · {selectedHk2.meta.code} · {selectedHk2.meta.pageRange}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={selectedHk2Index <= 0}
                          onClick={() =>
                            selectedHk2Index > 0 &&
                            handleSelectHk2Unit(hk2UnitCards[selectedHk2Index - 1].meta.id)
                          }
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                          aria-label="Chuyên đề trước"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-extrabold text-slate-600 tabular-nums px-1">
                          {selectedHk2Index + 1}/{hk2UnitCards.length}
                        </span>
                        <button
                          type="button"
                          disabled={selectedHk2Index >= hk2UnitCards.length - 1}
                          onClick={() =>
                            selectedHk2Index < hk2UnitCards.length - 1 &&
                            handleSelectHk2Unit(hk2UnitCards[selectedHk2Index + 1].meta.id)
                          }
                          className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 disabled:opacity-35 flex items-center justify-center text-slate-700 cursor-pointer disabled:cursor-not-allowed"
                          aria-label="Chuyên đề tiếp theo"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <h2 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                        {selectedHk2.meta.code}: {selectedHk2.meta.titleEn}
                      </h2>
                      <p className="text-sm font-semibold text-slate-600">
                        {selectedHk2.meta.titleVi} · {selectedHk2.questions.length} câu hỏi chuẩn SGK Tập 2
                      </p>
                    </div>

                    {/* Compact Progress */}
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
                        <span>Đã làm đúng</span>
                        <span className="text-[#0D9488]">
                          {selectedHk2.doneCount}/{selectedHk2.questions.length} câu ({selectedHk2.progressPct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0D9488] transition-all duration-300"
                          style={{ width: `${selectedHk2.progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Primary Launch CTA (Above the fold) */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startHk2UnitPractice(selectedHk2)}
                          className={`btn-3d flex-1 py-2.5 text-sm sm:text-base whitespace-nowrap ${
                            selectedHk2.activeSession ? 'btn-3d-green' : 'btn-3d-gold'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-current" />
                          {selectedHk2.activeSession
                            ? `Tiếp tục ${selectedHk2.meta.code}`
                            : `Luyện trọn bộ ${selectedHk2.meta.code}`}
                        </button>

                        {selectedHk2.activeSession && (
                          <button
                            type="button"
                            onClick={() => startHk2UnitPractice(selectedHk2, undefined, true)}
                            className="btn-3d btn-3d-surface px-3.5 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Làm lại
                          </button>
                        )}
                      </div>

                      {selectedHk2.mistakeIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => startHk2UnitPractice(selectedHk2, 'mistakes')}
                          className="btn-3d btn-3d-orange w-full py-2 text-xs sm:text-sm whitespace-nowrap"
                        >
                          Ôn riêng {selectedHk2.mistakeIds.length} câu sai của {selectedHk2.meta.code}
                        </button>
                      )}
                    </div>

                    {/* Practice by Part (Quick Breakdown) */}
                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                      <div className="text-xs font-extrabold text-slate-700">
                        Hoặc luyện nhanh từng kỹ năng trong {selectedHk2.meta.code}:
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {WORKBOOK_PART_ORDER.filter(
                          (pk) => (selectedHk2.partCounts[pk] || 0) > 0
                        ).map((pk) => (
                          <button
                            key={pk}
                            type="button"
                            onClick={() => startHk2UnitPractice(selectedHk2, pk)}
                            className="px-2.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0D9488] hover:bg-teal-50/50 text-left transition-colors cursor-pointer flex items-center justify-between gap-1 text-xs font-bold text-slate-700"
                          >
                            <span className="truncate">{WORKBOOK_PART_LABELS[pk].labelVi}</span>
                            <span className="text-[#0D9488] tabular-nums shrink-0">
                              {selectedHk2.partCounts[pk]} câu
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Link to Extended Practice for deeper custom filtering */}
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({
                          page: 'extended-practice',
                          unitId: selectedHk2.meta.id,
                        });
                      }}
                      className="w-full py-1.5 text-xs font-bold text-[#0284C7] hover:underline inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Mở bộ lọc nâng cao ở Luyện Đề Mở Rộng
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {worksheetPreview && (
        <PrintableWorksheetModal
          open={Boolean(worksheetPreview)}
          onClose={() => setWorksheetPreview(null)}
          title={worksheetPreview.title}
          scopeSummary={worksheetPreview.scopeSummary}
          grade={4}
          questions={worksheetPreview.questions}
          timeLimitMinutes={worksheetPreview.timeLimitMinutes}
          fixedExamCode={worksheetPreview.fixedExamCode}
        />
      )}
    </div>
  );
};
