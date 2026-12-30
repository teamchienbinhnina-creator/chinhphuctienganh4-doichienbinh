import {
  getQuestionGrade,
  getUnitGrade,
  type ActivePracticeSession,
  type AppRoute,
  type GradeLevel,
  type PlayerProgressData,
  type QuestionItem,
  type UnitMeta,
} from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import {
  getAllLiveQuestionsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { getAnyQuestionById } from '../data/questionLookup';
import { getLevelInfo } from '../game-engine/GameContext';
import { questionOverlayStore } from './questionOverlayStore';
import { getGradeSrsSummary } from './spacedRepetitionService';

export type RoadmapStepStatus = 'priority' | 'ready' | 'done' | 'locked';

export interface DailyRoadmapStep {
  stepNumber: 1 | 2 | 3;
  id: 'mistakes' | 'core-lesson' | 'reinforce';
  title: string;
  detail: string;
  metaText: string;
  status: RoadmapStepStatus;
  statusLabel: string;
  ctaLabel: string;
  featureId: SiteFeatureId;
  route: AppRoute;
  highlighted: boolean;
}

export interface WeakPointSummary {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  unresolvedMistakes: number;
  attempts: number;
  accuracy: number | null;
  reasonVi: string;
}

export interface DailyStudyPlan {
  grade: GradeLevel;
  steps: DailyRoadmapStep[];
  completedStepsCount: number;
  unresolvedMistakesCount: number;
  srsDueCount: number;
  srsOverdueCount: number;
  srsRetentionCount: number;
  answeredToday: number;
  correctToday: number;
  todayAccuracy: number | null;
  mistakesFixedToday: number;
  weakPoints: WeakPointSummary[];
  nextRecommendedStepIndex: number;
  todayHeadlineVi: string;
}

export interface BuildDailyStudyPlanInput {
  progress: PlayerProgressData;
  activeGrade: GradeLevel;
  isUnitVisible: (unitId: string) => boolean;
  isFeatureVisible: (featureId: SiteFeatureId) => boolean;
  isGuestMode?: boolean;
  previewAsGuest?: boolean;
}

export interface BuildZaloReportInput {
  plan: DailyStudyPlan;
  progress: PlayerProgressData;
  studentName: string;
  className: string;
  date?: Date;
}

export interface BuildSessionZaloSummaryInput {
  studentName: string;
  className: string;
  grade: GradeLevel;
  sessionTitle: string;
  correctCount: number;
  totalCount: number;
  wrongCount: number;
  weakUnitLabels: string[];
  partNumber?: number;
  date?: Date;
}

function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDateVi(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function findLatestActiveSessionForGrade(
  progress: PlayerProgressData,
  activeGrade: GradeLevel,
  isUnitVisible: (unitId: string) => boolean
): ActivePracticeSession | null {
  const sessions = Object.values(progress.activeSessions || {}).filter((session) => {
    if (!session.questionOrder || session.questionOrder.length === 0) return false;
    const validQuestions = session.questionOrder
      .map((id) => getAnyQuestionById(id))
      .filter(
        (q): q is QuestionItem =>
          Boolean(q) &&
          !questionOverlayStore.isHidden(q!.id) &&
          getQuestionGrade(q!) === activeGrade &&
          isUnitVisible(q!.unitId)
      );
    if (validQuestions.length === 0) return false;
    const checkedCount = Object.keys(session.checkedResults || {}).length;
    return checkedCount > 0 && checkedCount < session.questionOrder.length;
  });

  if (sessions.length === 0) return null;
  sessions.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return sessions[0];
}

export function buildDailyStudyPlan({
  progress,
  activeGrade,
  isUnitVisible,
  isFeatureVisible,
  isGuestMode = false,
  previewAsGuest = false,
}: BuildDailyStudyPlanInput): DailyStudyPlan {
  const todayKey = getLocalDateKey();
  const isTodayQuestFresh = !previewAsGuest && progress.dailyQuest?.dateKey === todayKey;
  const answeredToday = isTodayQuestFresh ? progress.dailyQuest.answeredToday : 0;
  const correctToday = isTodayQuestFresh ? progress.dailyQuest.correctToday : 0;
  const simulationsToday = isTodayQuestFresh ? progress.dailyQuest.simulationsToday : 0;
  const mistakesFixedToday = isTodayQuestFresh ? progress.dailyQuest.mistakesFixedToday : 0;
  const todayAccuracy =
    answeredToday > 0 ? Math.round((correctToday / answeredToday) * 100) : null;

  const gradeUnits = getUnitsForGrade(activeGrade);
  const visibleUnits = gradeUnits.filter((u) => isUnitVisible(u.id));
  const unitMap = new Map<string, UnitMeta>(gradeUnits.map((u) => [u.id, u]));

  const liveQuestions = getAllLiveQuestionsForGrade(activeGrade).filter(
    (q) =>
      q.reviewStatus === 'APPROVED' &&
      !q.isExample &&
      !questionOverlayStore.isHidden(q.id) &&
      isUnitVisible(q.unitId)
  );

  // 1. Evaluate Spaced-Repetition (SRS) mistake queue in activeGrade (0 extra Firestore reads)
  const srsSummary = previewAsGuest
    ? {
        dueNow: [],
        unresolvedDue: [],
        retentionDue: [],
        overdueCount: 0,
        dueTodayCount: 0,
        upcomingCount: 0,
        masteredCount: 0,
        nextUpcomingLabelVi: null,
      }
    : getGradeSrsSummary(progress.mistakes, activeGrade, isUnitVisible);

  const unresolvedRecords = srsSummary.unresolvedDue.map((e) => e.record);
  const retentionDueRecords = srsSummary.retentionDue.map((e) => e.record);

  const unresolvedByUnit = new Map<string, typeof unresolvedRecords>();
  for (const rec of unresolvedRecords) {
    const list = unresolvedByUnit.get(rec.unitId) || [];
    list.push(rec);
    unresolvedByUnit.set(rec.unitId, list);
  }

  // 2. Compute per-unit mastery & weak points
  const unitStats = visibleUnits.map((unit) => {
    const attempts = previewAsGuest
      ? []
      : progress.attemptsHistory.filter((a) => a.unitId === unit.id);
    const correct = attempts.filter((a) => a.isCorrect).length;
    const accuracy = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : null;
    const masteredCount = new Set(
      attempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    ).size;
    const unresolvedCount = unresolvedByUnit.get(unit.id)?.length || 0;
    const completedThreshold = activeGrade === 5 ? 3 : 6;
    const isCompleted =
      !previewAsGuest &&
      ((progress.completedUnitIds || []).includes(unit.id) || masteredCount >= completedThreshold);

    return {
      unit,
      attempts: attempts.length,
      correct,
      accuracy,
      masteredCount,
      unresolvedCount,
      isCompleted,
    };
  });

  const weakPoints: WeakPointSummary[] = unitStats
    .filter((s) => s.unresolvedCount > 0 || (s.attempts >= 3 && (s.accuracy ?? 100) < 75))
    .sort((a, b) => {
      if (b.unresolvedCount !== a.unresolvedCount) {
        return b.unresolvedCount - a.unresolvedCount;
      }
      return (a.accuracy ?? 100) - (b.accuracy ?? 100);
    })
    .slice(0, 2)
    .map((s) => {
      let reasonVi = '';
      if (s.unresolvedCount > 0 && s.accuracy !== null && s.accuracy < 75) {
        reasonVi = `Còn ${s.unresolvedCount} câu sai · Đúng ${s.accuracy}%`;
      } else if (s.unresolvedCount > 0) {
        reasonVi = `Còn ${s.unresolvedCount} câu cần sửa`;
      } else {
        reasonVi = `Tỉ lệ đúng ${s.accuracy}% (${s.correct}/${s.attempts} lượt)`;
      }
      return {
        unitId: s.unit.id,
        unitNumber: s.unit.number,
        unitTitle: s.unit.title,
        unresolvedMistakes: s.unresolvedCount,
        attempts: s.attempts,
        accuracy: s.accuracy,
        reasonVi,
      };
    });

  const masteredQuestionIds = new Set(
    previewAsGuest
      ? []
      : progress.attemptsHistory.filter((a) => a.isCorrect).map((a) => a.questionId)
  );

  // ================= STEP 1: MISTAKE RESCUE (PRIORITY) =================
  const mistakesLocked = isGuestMode && !isFeatureVisible('mistakes');
  let step1: DailyRoadmapStep;

  if (unresolvedRecords.length > 0) {
    // Prioritize SRS-overdue/repeated mistakes from weakest unit first, then fill up to 6 questions
    const topUnitId = weakPoints[0]?.unitId || unresolvedRecords[0].unitId;
    const topUnit = unitMap.get(topUnitId);
    const sameUnitIds = unresolvedRecords
      .filter((r) => r.unitId === topUnitId)
      .map((r) => r.questionId);
    const otherIds = unresolvedRecords
      .filter((r) => r.unitId !== topUnitId)
      .map((r) => r.questionId);
    const retentionFillIds = retentionDueRecords.map((r) => r.questionId);
    const batchIds = Array.from(new Set([...sameUnitIds, ...otherIds, ...retentionFillIds])).slice(
      0,
      6
    );

    const estMinutes = Math.max(2, Math.ceil(batchIds.length * 0.6));
    const focusLabel = topUnit ? `Unit ${topUnit.number}: ${topUnit.title}` : `Lớp ${activeGrade}`;
    const overdueHint =
      srsSummary.overdueCount > 0 ? ` · ${srsSummary.overdueCount} câu quá hạn` : '';

    step1 = {
      stepNumber: 1,
      id: 'mistakes',
      title: `Ôn ${batchIds.length} câu sai đến hạn`,
      detail: `Chu kỳ SRS · Ưu tiên ${focusLabel}`,
      metaText: `~${estMinutes} phút${overdueHint} · +5 XP/câu`,
      status: mistakesLocked ? 'locked' : 'priority',
      statusLabel: mistakesLocked ? 'Thành viên' : 'Đến hạn ôn',
      ctaLabel: mistakesLocked ? 'Mở khóa' : 'Ôn ngay câu sai',
      featureId: 'mistakes',
      route: {
        page: 'practice',
        sessionKey: `daily-mistakes-g${activeGrade}-${todayKey}`,
        title: `Bước 1 · Ôn câu sai theo chu kỳ (${topUnit ? `Unit ${topUnit.number}` : `Lớp ${activeGrade}`})`,
        subtitle: 'Sửa đúng để xóa lỗi sai & chuyển sang chu kỳ ôn nhắc 3–7 ngày (+5 XP/câu)',
        sourceMode: 'MISTAKES',
        questionIds: batchIds,
        forceRestart: true,
        returnTo: 'hub',
      },
      highlighted: false,
    };
  } else if (retentionDueRecords.length > 0) {
    // Spaced-repetition retention check for previously fixed mistakes (1d / 3d / 7d / 14d cycle)
    const batchIds = retentionDueRecords.slice(0, 6).map((r) => r.questionId);
    const estMinutes = Math.max(2, Math.ceil(batchIds.length * 0.5));
    step1 = {
      stepNumber: 1,
      id: 'mistakes',
      title: `Ôn nhắc ${batchIds.length} câu cũ (SRS)`,
      detail: 'Kiểm tra lại câu từng sai theo chu kỳ 1–3–7 ngày để nhớ bền lâu',
      metaText: `~${estMinutes} phút · Nhắc trí nhớ`,
      status: mistakesLocked ? 'locked' : 'priority',
      statusLabel: mistakesLocked ? 'Thành viên' : 'Nhắc định kỳ',
      ctaLabel: mistakesLocked ? 'Mở khóa' : 'Ôn nhắc ngay',
      featureId: 'mistakes',
      route: {
        page: 'practice',
        sessionKey: `daily-srs-retention-g${activeGrade}-${todayKey}`,
        title: `Bước 1 · Ôn nhắc trí nhớ (Chu kỳ SRS · Lớp ${activeGrade})`,
        subtitle: 'Trả lời đúng để kéo dài chu kỳ ghi nhớ lên 7–14 ngày!',
        sourceMode: 'MISTAKES',
        questionIds: batchIds,
        forceRestart: true,
        returnTo: 'hub',
      },
      highlighted: false,
    };
  } else if (mistakesFixedToday > 0 || answeredToday >= 5) {
    step1 = {
      stepNumber: 1,
      id: 'mistakes',
      title: 'Sổ tay câu sai đã gọn',
      detail:
        mistakesFixedToday > 0
          ? `Đã khắc phục ${mistakesFixedToday} câu hôm nay${srsSummary.nextUpcomingLabelVi ? ` · ${srsSummary.nextUpcomingLabelVi}` : ''}`
          : srsSummary.nextUpcomingLabelVi
            ? `Chưa có câu đến hạn · Lịch tới: ${srsSummary.nextUpcomingLabelVi}`
            : 'Chưa có lỗi sai tồn đọng, sẵn sàng học bài mới ở Bước 2.',
      metaText: '0 câu đến hạn · Hoàn thành',
      status: mistakesLocked ? 'locked' : 'done',
      statusLabel: mistakesLocked ? 'Thành viên' : 'Đã xong',
      ctaLabel: mistakesLocked ? 'Mở khóa' : 'Xem sổ tay',
      featureId: 'mistakes',
      route: { page: 'mistakes' },
      highlighted: false,
    };
  } else {
    // Brand-new day with 0 mistakes & <5 answered: gentle 5-question warm-up
    const warmupUnit = unitStats.find((s) => !s.isCompleted)?.unit || visibleUnits[0];
    const warmupPool = liveQuestions.filter(
      (q) => (!warmupUnit || q.unitId === warmupUnit.id) && q.difficulty === 1
    );
    const fallbackPool = warmupPool.length >= 4 ? warmupPool : liveQuestions;
    const warmupIds = fallbackPool.slice(0, 5).map((q) => q.id);
    const warmupFeature: SiteFeatureId = isFeatureVisible('extended-practice')
      ? 'extended-practice'
      : 'adventure-map';
    const warmupLocked = isGuestMode && !isFeatureVisible(warmupFeature);

    step1 = {
      stepNumber: 1,
      id: 'mistakes',
      title: 'Khởi động nhanh 5 câu',
      detail: warmupUnit
        ? `Chưa có câu sai · Làm nóng trí nhớ Unit ${warmupUnit.number}`
        : 'Chưa có câu sai · Làm nóng trí nhớ trước khi vào bài chính',
      metaText: `${warmupIds.length || 5} câu · ~3 phút`,
      status: warmupLocked ? 'locked' : answeredToday >= 5 ? 'done' : 'ready',
      statusLabel: warmupLocked ? 'Thành viên' : 'Khởi động',
      ctaLabel: warmupLocked ? 'Mở khóa' : 'Bắt đầu ngay',
      featureId: warmupFeature,
      route:
        warmupIds.length > 0
          ? {
              page: 'practice',
              sessionKey: `daily-warmup-g${activeGrade}-${todayKey}`,
              title: warmupUnit
                ? `Bước 1 · Khởi động Unit ${warmupUnit.number}`
                : `Bước 1 · Khởi động Lớp ${activeGrade}`,
              subtitle: '5 câu nhẹ nhàng giúp vào nhịp học nhanh',
              sourceMode: 'UNIT',
              questionIds: warmupIds,
              forceRestart: true,
              returnTo: 'hub',
            }
          : { page: 'adventure-map', selectedUnitId: warmupUnit?.id },
      highlighted: false,
    };
  }

  // ================= STEP 2: CORE LESSON / NEXT UNIT =================
  const activeSession = previewAsGuest
    ? null
    : findLatestActiveSessionForGrade(progress, activeGrade, isUnitVisible);

  // Pick next core unit: weakest unit without unresolved mistakes OR first incomplete unit
  const coreUnitStat =
    unitStats.find((s) => !s.isCompleted && liveQuestions.some((q) => q.unitId === s.unit.id)) ||
    unitStats.find((s) => !s.isCompleted) ||
    unitStats[0];
  const coreUnit = coreUnitStat?.unit;

  const coreFeatureId: SiteFeatureId = isFeatureVisible('adventure-map')
    ? 'adventure-map'
    : isFeatureVisible('official-review')
      ? 'official-review'
      : 'extended-practice';
  const coreLocked = isGuestMode && !isFeatureVisible(coreFeatureId);

  let step2: DailyRoadmapStep;
  const coreDoneToday = answeredToday >= 10 && !activeSession;

  if (activeSession) {
    const doneInSession = Object.keys(activeSession.checkedResults || {}).length;
    const totalInSession = activeSession.questionOrder.length;
    step2 = {
      stepNumber: 2,
      id: 'core-lesson',
      title: 'Làm tiếp bài đang dở',
      detail: `${activeSession.title}`,
      metaText: `Đã làm ${doneInSession}/${totalInSession} câu`,
      status: 'ready',
      statusLabel: 'Đang làm dở',
      ctaLabel: 'Tiếp tục ngay',
      featureId: coreFeatureId,
      route: {
        page: 'practice',
        sessionKey: activeSession.sessionKey,
        title: activeSession.title,
        subtitle: 'Tiếp tục phiên đã lưu',
        sourceMode: activeSession.sourceMode,
        partNumber: activeSession.partNumber,
        questionIds: activeSession.questionOrder,
        forceRestart: false,
        returnTo: 'hub',
      },
      highlighted: false,
    };
  } else {
    const unitQuestions = coreUnit
      ? liveQuestions.filter((q) => q.unitId === coreUnit.id)
      : liveQuestions;
    const unmasteredInUnit = unitQuestions.filter((q) => !masteredQuestionIds.has(q.id));
    const coreBatch = (unmasteredInUnit.length >= 4 ? unmasteredInUnit : unitQuestions)
      .slice(0, 8)
      .map((q) => q.id);

    const estMin = Math.max(4, Math.ceil((coreBatch.length || 8) * 0.7));
    step2 = {
      stepNumber: 2,
      id: 'core-lesson',
      title: coreUnit ? `Bài chính · Unit ${coreUnit.number}` : `Luyện bài trọng tâm Lớp ${activeGrade}`,
      detail: coreUnit
        ? `${coreUnit.title} · ${coreUnit.islandThemeVi}`
        : `Luyện tập trọng tâm Global Success ${activeGrade}`,
      metaText: `${coreBatch.length || 8} câu · ~${estMin} phút`,
      status: coreLocked ? 'locked' : coreDoneToday ? 'done' : 'ready',
      statusLabel: coreLocked ? 'Thành viên' : coreDoneToday ? 'Đã xong' : 'Trọng tâm',
      ctaLabel: coreLocked ? 'Mở khóa' : coreDoneToday ? 'Luyện thêm' : 'Vào học ngay',
      featureId: coreFeatureId,
      route:
        coreBatch.length > 0
          ? {
              page: 'practice',
              sessionKey: `daily-core-${coreUnit?.id || `g${activeGrade}`}-${todayKey}`,
              title: coreUnit
                ? `Bước 2 · Unit ${coreUnit.number}: ${coreUnit.title}`
                : `Bước 2 · Bài trọng tâm Lớp ${activeGrade}`,
              subtitle: `Lộ trình học hôm nay · Lớp ${activeGrade}`,
              sourceMode: 'UNIT',
              questionIds: coreBatch,
              forceRestart: false,
              returnTo: 'hub',
            }
          : { page: 'adventure-map', selectedUnitId: coreUnit?.id },
      highlighted: false,
    };
  }

  // ================= STEP 3: QUICK REINFORCE & KEEP STREAK =================
  const reinforceDoneToday = simulationsToday >= 1 || correctToday >= 10;
  const focusUnit =
    (weakPoints[0] ? unitMap.get(weakPoints[0].unitId) : undefined) || coreUnit || visibleUnits[0];

  let step3FeatureId: SiteFeatureId = 'interactive-lab';
  let step3Title = focusUnit ? `Nghe & Phát âm · Unit ${focusUnit.number}` : 'Luyện Nghe & Phát âm';
  let step3Detail = 'Ôn nhanh ngữ âm & mẫu câu giúp nhớ bài lâu hơn';
  let step3Meta = '~4 phút · Giữ chuỗi ngày';
  let step3Route: AppRoute = {
    page: 'phonics-studio',
    unitId: focusUnit?.id,
  };

  if (!isFeatureVisible('interactive-lab')) {
    if (isFeatureVisible('vocab-grammar')) {
      step3FeatureId = 'vocab-grammar';
      step3Title = focusUnit ? `Từ vựng & Mẫu câu · Unit ${focusUnit.number}` : 'Ôn Từ vựng & Mẫu câu';
      step3Detail = 'Đọc nhanh từ mới và công thức ngữ pháp trọng tâm';
      step3Route = { page: 'vocab-grammar', unitId: focusUnit?.id };
    } else if (isFeatureVisible('mini-games')) {
      step3FeatureId = 'mini-games';
      step3Title = 'Trò chơi củng cố nhanh';
      step3Detail = 'Chơi 1 vòng ngắn để nhớ từ vựng tự nhiên';
      step3Route = { page: 'mini-games', unitId: focusUnit?.id };
    } else {
      step3FeatureId = 'official-review';
      step3Title = 'Ôn nhanh Đề kiểm tra';
      step3Detail = 'Thử sức 1 phần ngắn trong bộ đề ôn tập';
      step3Route = { page: 'official-review' };
    }
  } else if (weakPoints.length > 0 && isFeatureVisible('vocab-grammar')) {
    // If there is a weak unit, reinforce its vocab & grammar directly
    step3FeatureId = 'vocab-grammar';
    step3Title = `Củng cố Unit ${weakPoints[0].unitNumber}`;
    step3Detail = `Xem lại Từ vựng & Mẫu câu (${weakPoints[0].unitTitle})`;
    step3Meta = '~4 phút · Chốt kiến thức';
    step3Route = { page: 'vocab-grammar', unitId: weakPoints[0].unitId };
  }

  const step3Locked = isGuestMode && !isFeatureVisible(step3FeatureId);
  const step3: DailyRoadmapStep = {
    stepNumber: 3,
    id: 'reinforce',
    title: step3Title,
    detail: reinforceDoneToday
      ? `Đã hoàn thành mục tiêu củng cố hôm nay (${correctToday} câu đúng)!`
      : step3Detail,
    metaText: reinforceDoneToday ? 'Hoàn thành · Giữ chuỗi tốt' : step3Meta,
    status: step3Locked ? 'locked' : reinforceDoneToday ? 'done' : 'ready',
    statusLabel: step3Locked ? 'Thành viên' : reinforceDoneToday ? 'Đã xong' : 'Củng cố',
    ctaLabel: step3Locked ? 'Mở khóa' : reinforceDoneToday ? 'Luyện thêm' : 'Củng cố ngay',
    featureId: step3FeatureId,
    route: step3Route,
    highlighted: false,
  };

  const steps = [step1, step2, step3];
  const nextRecommendedStepIndex = steps.findIndex(
    (s) => s.status === 'priority' || s.status === 'ready'
  );
  if (nextRecommendedStepIndex >= 0) {
    steps[nextRecommendedStepIndex].highlighted = true;
  }

  const completedStepsCount = steps.filter((s) => s.status === 'done').length;

  let todayHeadlineVi = 'Bấm Bước 1 để bắt đầu lộ trình 15 phút hôm nay';
  if (completedStepsCount === 3) {
    todayHeadlineVi = 'Xuất sắc! Em đã hoàn thành đủ 3/3 bước học hôm nay!';
  } else if (unresolvedRecords.length > 0) {
    todayHeadlineVi = `Ưu tiên sửa ${Math.min(6, unresolvedRecords.length)} câu sai đến hạn ở Bước 1 trước khi học bài mới`;
  } else if (retentionDueRecords.length > 0) {
    todayHeadlineVi = `Có ${retentionDueRecords.length} câu cũ đến chu kỳ ôn nhắc (SRS) ở Bước 1 để không bị quên`;
  } else if (activeSession) {
    todayHeadlineVi = 'Tiếp tục bài đang làm dở ở Bước 2 để hoàn thành mục tiêu hôm nay';
  } else if (completedStepsCount > 0) {
    todayHeadlineVi = `Đã xong ${completedStepsCount}/3 bước · Chỉ còn ${3 - completedStepsCount} bước nữa thôi!`;
  }

  return {
    grade: activeGrade,
    steps,
    completedStepsCount,
    unresolvedMistakesCount: unresolvedRecords.length,
    srsDueCount: srsSummary.dueTodayCount,
    srsOverdueCount: srsSummary.overdueCount,
    srsRetentionCount: retentionDueRecords.length,
    answeredToday,
    correctToday,
    todayAccuracy,
    mistakesFixedToday,
    weakPoints,
    nextRecommendedStepIndex,
    todayHeadlineVi,
  };
}

export function buildTodayParentZaloReport({
  plan,
  progress,
  studentName,
  className,
  date = new Date(),
}: BuildZaloReportInput): string {
  const dateStr = formatShortDateVi(date);
  const lvl = getLevelInfo(progress.xp);
  const accuracyText =
    plan.todayAccuracy !== null ? ` (Đúng ${plan.correctToday} · ${plan.todayAccuracy}%)` : '';

  const lines: string[] = [
    `BÁO CÁO HỌC TẬP HÔM NAY (${dateStr})`,
    `Học sinh: ${studentName} · ${className} (Tiếng Anh Lớp ${plan.grade})`,
    '--------------------',
    `- Lộ trình hôm nay: ${plan.completedStepsCount}/3 bước`,
    `- Số câu đã làm hôm nay: ${plan.answeredToday} câu${accuracyText}`,
    `- Ôn câu sai theo chu kỳ: Đã sửa ${plan.mistakesFixedToday} câu hôm nay (Đến hạn ôn: ${plan.srsDueCount} câu)`,
    `- Chuỗi chăm học: ${progress.dailyStreakDays || 0} ngày · Cấp ${lvl.level} (${progress.xp} XP)`,
  ];

  lines.push('');
  if (plan.weakPoints.length > 0) {
    lines.push('Điểm yếu cần lưu ý (PH/GV kèm thêm 5 phút):');
    plan.weakPoints.forEach((wp) => {
      lines.push(`• Unit ${wp.unitNumber} (${wp.unitTitle}): ${wp.reasonVi}`);
    });
  } else if (plan.answeredToday > 0) {
    lines.push('Nhận xét: Con nắm bài tốt, hiện không có câu sai tồn đọng.');
  } else {
    lines.push('Nhận xét: Hôm nay con chưa bắt đầu làm bài. Nhắc con bấm Bước 1 trên app nhé!');
  }

  lines.push('');
  if (plan.completedStepsCount === 3) {
    lines.push('Lời khen: Rất tốt! Con đã hoàn thành trọn vẹn lộ trình học hôm nay.');
  } else if (plan.unresolvedMistakesCount > 0) {
    lines.push(
      `Gợi ý bước tiếp theo: Cho con mở Bước 1 "Gỡ câu sai" (~3 phút) để sửa dứt điểm lỗi cũ.`
    );
  } else {
    lines.push('Gợi ý bước tiếp theo: Cho con làm thêm 1 chặng ngắn (~5 phút) để giữ chuỗi chăm học.');
  }
  lines.push('— Đội Chiến Binh English');

  return lines.join('\n');
}

export function buildSessionZaloSummary({
  studentName,
  className,
  grade,
  sessionTitle,
  correctCount,
  totalCount,
  wrongCount,
  weakUnitLabels,
  partNumber,
  date = new Date(),
}: BuildSessionZaloSummaryInput): string {
  const dateStr = formatShortDateVi(date);
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const scoreLine =
    partNumber && partNumber >= 101
      ? `Điểm kiểm tra: ${(correctCount * 0.4).toFixed(1)}/10 (${correctCount}/${totalCount} câu đúng)`
      : `Kết quả: ${correctCount}/${totalCount} câu đúng (${pct}%)`;

  const lines: string[] = [
    `KẾT QUẢ BÀI LUYỆN TẬP (${dateStr})`,
    `Học sinh: ${studentName} · ${className} (Tiếng Anh Lớp ${grade})`,
    `Bài làm: ${sessionTitle}`,
    '--------------------',
    `- ${scoreLine}`,
    `- Số câu cần ôn lại: ${wrongCount} câu`,
  ];

  if (wrongCount > 0 && weakUnitLabels.length > 0) {
    lines.push(`- Chủ điểm cần xem lại: ${weakUnitLabels.join(', ')}`);
  }

  lines.push(
    wrongCount === 0
      ? 'Nhận xét: Xuất sắc! Con trả lời đúng toàn bộ bài luyện tập.'
      : `Gợi ý: Nhắc con bấm "Ôn ngay ${wrongCount} câu vừa làm sai" để khắc phục luôn nhé.`
  );
  lines.push('— Đội Chiến Binh English');

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below for iframe / iOS Safari restrictions
  }

  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
