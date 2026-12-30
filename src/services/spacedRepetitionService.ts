import {
  getUnitGrade,
  type GradeLevel,
  type MistakeRecord,
  type QuestionItem,
  type QuestionType,
} from '../types/curriculum';
import { getAnyQuestionById } from '../data/questionLookup';
import { questionOverlayStore } from './questionOverlayStore';

/**
 * Leitner / Ebbinghaus Spaced-Repetition Intervals (in days).
 * Box 0: Unresolved mistake -> review immediately (same day / overdue after 1 day).
 * Box 1: Fixed once -> retention check in 1 day.
 * Box 2: Passed 1-day check -> retention check in 3 days.
 * Box 3: Passed 3-day check -> retention check in 7 days.
 * Box 4: Passed 7-day check -> retention check in 14 days (considered mastered once passed).
 */
export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;

const DAY_MS = 24 * 60 * 60 * 1000;
const SRS_STORAGE_KEY = 'eq_srs_review_meta_v1';

export type SrsDueStatus = 'overdue' | 'due-today' | 'upcoming' | 'mastered';

export interface LocalSrsEntry {
  box: number; // 0..5
  lastReviewedAt: number;
  consecutiveCorrect: number;
}

export interface MistakeSrsEvaluation {
  record: MistakeRecord;
  box: number;
  dueStatus: SrsDueStatus;
  isDueNow: boolean;
  isRetentionCheck: boolean; // True when previously resolved, now due for 1d/3d/7d/14d memory check
  nextReviewAt: number;
  daysUntilDue: number; // Negative when overdue, 0 when due today, positive when upcoming
  dueLabelVi: string;
  cycleLabelVi: string;
  priorityScore: number;
}

export interface GradeSrsSummary {
  dueNow: MistakeSrsEvaluation[]; // Unresolved mistakes + retention checks due today
  unresolvedDue: MistakeSrsEvaluation[];
  retentionDue: MistakeSrsEvaluation[];
  overdueCount: number;
  dueTodayCount: number;
  upcomingCount: number;
  masteredCount: number;
  nextUpcomingLabelVi: string | null;
}

export type SkillDomainId =
  | 'listening'
  | 'reading'
  | 'grammar'
  | 'vocabulary'
  | 'phonics'
  | 'writing';

export interface SkillDomainMeta {
  id: SkillDomainId;
  labelVi: string;
  shortLabelVi: string;
  tipVi: string;
}

export const SKILL_DOMAIN_CATALOG: Record<SkillDomainId, SkillDomainMeta> = {
  listening: {
    id: 'listening',
    labelVi: 'Nghe hiểu',
    shortLabelVi: 'Nghe',
    tipVi: 'Nghe lại ở tốc độ 0.8x và chú ý từ khóa về thời gian, địa điểm, hành động.',
  },
  reading: {
    id: 'reading',
    labelVi: 'Đọc hiểu',
    shortLabelVi: 'Đọc hiểu',
    tipVi: 'Gạch chân từ khóa trong câu hỏi rồi đối chiếu đúng câu chứa thông tin trong bài đọc.',
  },
  grammar: {
    id: 'grammar',
    labelVi: 'Ngữ pháp & Mẫu câu',
    shortLabelVi: 'Ngữ pháp',
    tipVi: 'Ôn kỹ chia động từ theo chủ ngữ, thì hiện tại/quá khứ và cấu trúc hỏi đáp.',
  },
  vocabulary: {
    id: 'vocabulary',
    labelVi: 'Từ vựng & Ngữ nghĩa',
    shortLabelVi: 'Từ vựng',
    tipVi: 'Lật Flashcard từ vựng theo Unit mỗi ngày 3 phút để nhớ mặt chữ và nghĩa.',
  },
  phonics: {
    id: 'phonics',
    labelVi: 'Phát âm & Trọng âm',
    shortLabelVi: 'Ngữ âm',
    tipVi: 'Đọc to thành tiếng từng từ và nghe mẫu trong Phòng Phonics để phân biệt âm/trọng âm.',
  },
  writing: {
    id: 'writing',
    labelVi: 'Sắp xếp & Viết câu',
    shortLabelVi: 'Viết câu',
    tipVi: 'Xác định Chủ ngữ + Động từ chính trước, sau đó đặt nơi chốn và thời gian ở cuối câu.',
  },
};

export function getSkillDomainForQuestionType(questionType: QuestionType): SkillDomainId {
  switch (questionType) {
    case 'ListeningChoice':
    case 'ListeningNumbering':
    case 'ListeningDictation':
      return 'listening';
    case 'ReadingTrueFalse':
    case 'ReadingComprehension':
      return 'reading';
    case 'ErrorCorrection':
    case 'Matching':
    case 'WordForm':
    case 'MultipleChoice':
    case 'MultipleAcceptedChoice':
      return 'grammar';
    case 'WordReorder':
    case 'LetterReorder':
    case 'MultipleBlanks':
    case 'FillBlank':
    case 'FillMissingLetters':
    case 'Translation':
    case 'WordBankCompletion':
      return 'writing';
    case 'SpeakingPractice':
    case 'WordHighlight':
      return 'phonics';
    case 'ClockReading':
    case 'ClockSetting':
    case 'ColumnSort':
    case 'ImageCompletion':
    case 'ImageNumbering':
    case 'TrueFalse':
    default:
      return 'vocabulary';
  }
}

export function getSkillDomainForQuestion(question: QuestionItem): SkillDomainId {
  const lowerId = question.id.toLowerCase();
  const lowerPrompt = `${question.instruction || ''} ${question.questionText || ''}`.toLowerCase();
  if (
    lowerId.includes('phonics') ||
    lowerId.includes('stress') ||
    question.workbookPart === 'phonetics' ||
    /underlined part|different stress|stress pattern|phát âm|trọng âm/.test(lowerPrompt)
  ) {
    return 'phonics';
  }
  if (
    question.audioScript ||
    question.audioAsset ||
    question.questionType === 'ListeningChoice' ||
    question.questionType === 'ListeningNumbering' ||
    question.questionType === 'ListeningDictation'
  ) {
    return 'listening';
  }
  if (question.passageId || question.workbookPart === 'reading') {
    return 'reading';
  }
  if (question.workbookPart === 'writing') {
    return 'writing';
  }
  if (question.workbookPart === 'grammar') {
    return 'grammar';
  }
  if (
    question.workbookPart === 'vocabulary' ||
    /odd one out|different from the others|khác loại/.test(lowerPrompt)
  ) {
    return 'vocabulary';
  }
  return getSkillDomainForQuestionType(question.questionType);
}

// Local IndexedDB-friendly lightweight cache (zero Firestore reads/writes)
let memoryCache: Record<string, LocalSrsEntry> | null = null;

function readSrsMetaMap(): Record<string, LocalSrsEntry> {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) {
      memoryCache = {};
      return memoryCache;
    }
    const parsed = JSON.parse(raw) as Record<string, LocalSrsEntry>;
    memoryCache = parsed && typeof parsed === 'object' ? parsed : {};
    return memoryCache;
  } catch {
    memoryCache = {};
    return memoryCache;
  }
}

function writeSrsMetaMap(map: Record<string, LocalSrsEntry>): void {
  memoryCache = map;
  if (typeof window === 'undefined') return;
  try {
    // Keep at most 600 most-recent entries so localStorage stays tiny (<35 KB)
    const entries = Object.entries(map);
    const trimmed =
      entries.length > 600
        ? Object.fromEntries(
            entries.sort((a, b) => b[1].lastReviewedAt - a[1].lastReviewedAt).slice(0, 600)
          )
        : map;
    memoryCache = trimmed;
    window.localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

/**
 * Updates local SRS box when a student answers a question that exists in their mistake history.
 * Costs 0 Firestore reads/writes.
 */
export function recordSrsReviewOutcome(
  questionId: string,
  isCorrect: boolean,
  now: number = Date.now()
): void {
  const map = { ...readSrsMetaMap() };
  const prev = map[questionId];
  if (isCorrect) {
    const nextBox = Math.min(5, (prev?.box ?? 0) + 1);
    map[questionId] = {
      box: nextBox,
      lastReviewedAt: now,
      consecutiveCorrect: (prev?.consecutiveCorrect ?? 0) + 1,
    };
  } else {
    map[questionId] = {
      box: 0,
      lastReviewedAt: now,
      consecutiveCorrect: 0,
    };
  }
  writeSrsMetaMap(map);
}

/**
 * Evaluates a MistakeRecord against the Spaced-Repetition schedule.
 * Works purely from synced MistakeRecord + local SRS box metadata (0 extra Firestore calls).
 */
export function evaluateMistakeSRS(
  record: MistakeRecord,
  now: number = Date.now()
): MistakeSrsEvaluation {
  const localMeta = readSrsMetaMap()[record.questionId];

  // Unresolved mistakes always live in Box 0 and are due immediately
  if (!record.resolved) {
    const anchor = record.lastPracticedAt || now;
    const elapsedDays = Math.max(0, Math.floor((now - anchor) / DAY_MS));
    const isOverdue = elapsedDays >= 1 || record.mistakeCount >= 2;
    const dueStatus: SrsDueStatus = isOverdue ? 'overdue' : 'due-today';
    const dueLabelVi =
      elapsedDays >= 2
        ? `Quá hạn ${elapsedDays} ngày`
        : record.mistakeCount >= 2
          ? `Hay nhầm (${record.mistakeCount} lần) · Ôn ngay`
          : 'Ôn ngay hôm nay';

    // Higher priority for repeated mistakes and older unresolved items
    const priorityScore = 1000 + record.mistakeCount * 80 + Math.min(30, elapsedDays) * 15;

    return {
      record,
      box: 0,
      dueStatus,
      isDueNow: true,
      isRetentionCheck: false,
      nextReviewAt: anchor,
      daysUntilDue: -elapsedDays,
      dueLabelVi,
      cycleLabelVi: 'Chưa khắc phục',
      priorityScore,
    };
  }

  // Resolved mistakes enter Leitner spaced-repetition retention checks (1d -> 3d -> 7d -> 14d -> mastered)
  const inferredBox = Math.max(1, Math.min(5, localMeta?.box ?? 1));
  const lastDoneAt = Math.max(
    record.resolvedAt || 0,
    record.lastPracticedAt || 0,
    localMeta?.lastReviewedAt || 0
  );

  if (inferredBox >= 5) {
    return {
      record,
      box: 5,
      dueStatus: 'mastered',
      isDueNow: false,
      isRetentionCheck: false,
      nextReviewAt: lastDoneAt + 30 * DAY_MS,
      daysUntilDue: 30,
      dueLabelVi: 'Đã ghi nhớ vững',
      cycleLabelVi: 'Chu kỳ 14+ ngày',
      priorityScore: 0,
    };
  }

  const intervalDays = SRS_INTERVAL_DAYS[inferredBox] ?? 3;
  const nextReviewAt = lastDoneAt + intervalDays * DAY_MS;
  const diffMs = nextReviewAt - now;
  const daysUntilDue = Math.ceil(diffMs / DAY_MS);

  if (diffMs <= 0) {
    const overdueDays = Math.max(0, Math.floor(-diffMs / DAY_MS));
    const dueStatus: SrsDueStatus = overdueDays >= 2 ? 'overdue' : 'due-today';
    const dueLabelVi =
      overdueDays >= 2
        ? `Nhắc ôn chu kỳ ${intervalDays} ngày (trễ ${overdueDays} ngày)`
        : `Đến hạn ôn nhắc (chu kỳ ${intervalDays} ngày)`;

    return {
      record,
      box: inferredBox,
      dueStatus,
      isDueNow: true,
      isRetentionCheck: true,
      nextReviewAt,
      daysUntilDue: -overdueDays,
      dueLabelVi,
      cycleLabelVi: `Nhắc lại ${intervalDays} ngày`,
      priorityScore: 500 + record.mistakeCount * 20 + Math.min(20, overdueDays) * 10,
    };
  }

  return {
    record,
    box: inferredBox,
    dueStatus: 'upcoming',
    isDueNow: false,
    isRetentionCheck: false,
    nextReviewAt,
    daysUntilDue,
    dueLabelVi: daysUntilDue === 1 ? 'Ôn lại vào ngày mai' : `Ôn lại sau ${daysUntilDue} ngày`,
    cycleLabelVi: `Chu kỳ ${intervalDays} ngày`,
    priorityScore: Math.max(1, 100 - daysUntilDue),
  };
}

export function getGradeSrsSummary(
  mistakesMap: Record<string, MistakeRecord> | undefined,
  activeGrade: GradeLevel,
  isUnitVisible: (unitId: string) => boolean,
  now: number = Date.now()
): GradeSrsSummary {
  const evaluations: MistakeSrsEvaluation[] = [];

  for (const record of Object.values(mistakesMap || {})) {
    if (getUnitGrade(record.unitId) !== activeGrade) continue;
    if (!isUnitVisible(record.unitId)) continue;
    if (questionOverlayStore.isHidden(record.questionId)) continue;
    if (!getAnyQuestionById(record.questionId)) continue;
    evaluations.push(evaluateMistakeSRS(record, now));
  }

  evaluations.sort((a, b) => b.priorityScore - a.priorityScore);

  const unresolvedDue = evaluations.filter((e) => e.isDueNow && !e.isRetentionCheck);
  const retentionDue = evaluations.filter((e) => e.isDueNow && e.isRetentionCheck);
  const dueNow = [...unresolvedDue, ...retentionDue];
  const overdueCount = dueNow.filter((e) => e.dueStatus === 'overdue').length;
  const dueTodayCount = dueNow.length;
  const upcoming = evaluations
    .filter((e) => e.dueStatus === 'upcoming')
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  const masteredCount = evaluations.filter((e) => e.dueStatus === 'mastered').length;

  return {
    dueNow,
    unresolvedDue,
    retentionDue,
    overdueCount,
    dueTodayCount,
    upcomingCount: upcoming.length,
    masteredCount,
    nextUpcomingLabelVi: upcoming[0]?.dueLabelVi ?? null,
  };
}
