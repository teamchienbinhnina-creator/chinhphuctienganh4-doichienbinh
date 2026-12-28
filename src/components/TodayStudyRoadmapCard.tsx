import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Lock,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { AppRoute, GradeLevel, PlayerProgressData } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
import { G5_HERO_BANNER_IMAGE, GENERATED_IMAGES } from '../data/assets';
import { getGradeMeta } from '../data/gradeRegistry';
import { DAILY_QUEST_CATALOG } from '../data/gamificationCatalog';
import { getLevelInfo } from '../game-engine/GameContext';
import { PetBadge } from './AvatarPetArt';
import {
  buildDailyStudyPlan,
  buildTodayParentZaloReport,
  copyTextToClipboard,
  type DailyRoadmapStep,
} from '../services/dailyStudyPlanService';
import { soundService } from '../services/soundService';

interface TodayStudyRoadmapCardProps {
  progress: PlayerProgressData;
  activeGrade: GradeLevel;
  studentName: string;
  classNameLabel: string;
  isUnitVisible: (unitId: string) => boolean;
  isFeatureVisible: (featureId: SiteFeatureId) => boolean;
  isGuestMode: boolean;
  previewAsGuest?: boolean;
  showHallOfFameLink?: boolean;
  hallOfFameLocked?: boolean;
  onClaimDailyQuest?: (id: string, xp: number, gold: number, gems: number) => void;
  onOpenHallOfFame?: () => void;
  onSelectStep: (step: DailyRoadmapStep) => void;
  onOpenUnitReview?: (route: AppRoute) => void;
}

export const TodayStudyRoadmapCard: React.FC<TodayStudyRoadmapCardProps> = ({
  progress,
  activeGrade,
  studentName,
  classNameLabel,
  isUnitVisible,
  isFeatureVisible,
  isGuestMode,
  previewAsGuest = false,
  showHallOfFameLink = false,
  hallOfFameLocked = false,
  onClaimDailyQuest,
  onOpenHallOfFame,
  onSelectStep,
  onOpenUnitReview,
}) => {
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [bonusOpen, setBonusOpen] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);

  const plan = useMemo(
    () =>
      buildDailyStudyPlan({
        progress,
        activeGrade,
        isUnitVisible,
        isFeatureVisible,
        isGuestMode,
        previewAsGuest,
      }),
    [progress, activeGrade, isUnitVisible, isFeatureVisible, isGuestMode, previewAsGuest]
  );

  const zaloReportText = useMemo(
    () =>
      buildTodayParentZaloReport({
        plan,
        progress,
        studentName,
        className: classNameLabel,
      }),
    [plan, progress, studentName, classNameLabel]
  );

  const dailyBonuses = useMemo(
    () =>
      DAILY_QUEST_CATALOG.slice(0, 3).map((q) => {
        const current = previewAsGuest ? 0 : q.getCurrent(progress);
        const claimed = previewAsGuest ? false : progress.dailyQuest.claimedIds.includes(q.id);
        const ready = current >= q.target && !claimed;
        return {
          id: q.id,
          title: q.titleVi.replace(/^[^:]+:\s*/, ''),
          current,
          target: q.target,
          xp: q.xp,
          gold: q.gold,
          gems: q.gems,
          claimed,
          ready,
        };
      }),
    [previewAsGuest, progress]
  );

  const completedBonusCount = dailyBonuses.filter((b) => b.claimed || b.ready).length;
  const firstReadyBonus = dailyBonuses.find((b) => b.ready);

  const isGrade5 = activeGrade === 5;
  const gradeMeta = getGradeMeta(activeGrade);
  const lvl = getLevelInfo(previewAsGuest ? 0 : progress.xp);
  const progressPct = Math.round((plan.completedStepsCount / 3) * 100);

  const shortGreetingName = useMemo(() => {
    const trimmed = studentName.trim();
    if (!trimmed || trimmed === 'Chiến binh Đội Chiến binh') return 'Chiến binh';
    const parts = trimmed.split(/\s+/);
    return parts.length >= 2 ? parts.slice(-2).join(' ') : trimmed;
  }, [studentName]);

  const handleCopyZalo = async () => {
    soundService.playClick();
    const ok = await copyTextToClipboard(zaloReportText);
    if (ok) {
      setCopyFallbackText(null);
      setCopiedZalo(true);
      window.setTimeout(() => setCopiedZalo(false), 4000);
    } else {
      setCopyFallbackText(zaloReportText);
      setPreviewOpen(true);
    }
  };

  const getStepIcon = (step: DailyRoadmapStep) => {
    if (step.status === 'locked') return <Lock className="w-4 h-4 shrink-0" />;
    if (step.status === 'done') return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    if (step.id === 'mistakes') return <RotateCcw className="w-4 h-4 shrink-0" />;
    if (step.id === 'core-lesson') return <Play className="w-4 h-4 fill-current shrink-0" />;
    return <Sparkles className="w-4 h-4 shrink-0" />;
  };

  return (
    <section
      aria-label="Bảng điều khiển và lộ trình học hôm nay"
      className={`rounded-2xl sm:rounded-3xl bg-white border overflow-hidden shadow-[0_10px_28px_rgba(15,23,42,0.08)] transition-colors ${
        isGrade5 ? 'border-[#CBE5DF]' : 'border-sky-200/90'
      }`}
    >
      {/* COMPACT INTEGRATED BRAND WELCOME STRIP (Replaces Giant Duplicate Hero) */}
      <div
        className={`relative px-4 py-3.5 sm:px-6 sm:py-4 overflow-hidden ${
          isGrade5 ? 'bg-[#0B3B36]' : 'bg-[#0F1E3F]'
        }`}
      >
        {!bannerImgError && (
          <img
            src={isGrade5 ? G5_HERO_BANNER_IMAGE : GENERATED_IMAGES.heroFloatingIslands}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBannerImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-right opacity-28 pointer-events-none select-none"
          />
        )}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${
            isGrade5
              ? 'from-[#072B27]/96 via-[#0B3B36]/88 to-[#0F524B]/65'
              : 'from-[#0B1733]/96 via-[#0F1E3F]/88 to-[#132957]/68'
          }`}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Left: Pet + Greeting + Slim Level/XP Bar */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="shrink-0">
              <PetBadge
                petId={progress.petId}
                petAccessoryId={progress.petAccessoryId}
                size={46}
                mood={firstReadyBonus || plan.completedStepsCount === 3 ? 'happy' : 'idle'}
              />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h1 className="font-display text-lg sm:text-xl font-extrabold text-white leading-tight truncate">
                  Chào {shortGreetingName}!
                </h1>
                <span
                  className={`text-xs font-extrabold whitespace-nowrap ${
                    isGrade5 ? 'text-[#5EEAD4]' : 'text-[#7DD3FC]'
                  }`}
                >
                  {gradeMeta.bookTitleVi}
                </span>
              </div>

              {/* Compact 1-line Level & XP Progress */}
              <div className="flex items-center gap-2.5 max-w-md">
                <span
                  className={`text-xs font-extrabold whitespace-nowrap tabular-nums shrink-0 ${
                    isGrade5 ? 'text-[#FCD34D]' : 'text-[#FDE047]'
                  }`}
                >
                  Cấp {lvl.level}
                </span>
                <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden min-w-[72px]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isGrade5
                        ? 'bg-gradient-to-r from-[#2DD4BF] to-[#FCD34D]'
                        : 'bg-gradient-to-r from-[#38BDF8] to-[#FBBF24]'
                    }`}
                    style={{ width: `${Math.max(6, lvl.progressPercent)}%` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-white/85 whitespace-nowrap tabular-nums shrink-0">
                  {lvl.currentLevelXp}/{lvl.nextLevelXp} XP
                  {progress.dailyStreakDays > 0 && ` · ${progress.dailyStreakDays} ngày`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: 1-Tap Zalo Daily Report Button for Parents & Teachers */}
          {!previewAsGuest && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyZalo()}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                  copiedZalo
                    ? 'bg-emerald-500 text-white border border-emerald-400'
                    : 'bg-white/12 hover:bg-white/20 text-white border border-white/25'
                }`}
              >
                {copiedZalo ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Đã chép · Dán vào Zalo!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 shrink-0 text-[#FCD34D]" />
                    <span>Gửi báo cáo ngày (Zalo)</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setPreviewOpen((prev) => !prev);
                }}
                aria-expanded={previewOpen}
                aria-label="Xem trước nội dung báo cáo ngày gửi Zalo"
                className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/20 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                title="Xem trước báo cáo gửi phụ huynh / giáo viên"
              >
                {previewOpen ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MAIN BODY: 3-STEP 1-TAP TODAY ROADMAP */}
      <div className="p-4 sm:p-5 space-y-3.5">
        {/* Roadmap Sub-Header + Progress Track */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span
                className={`inline-flex items-center gap-1.5 font-display text-base sm:text-lg font-extrabold leading-tight ${
                  isGrade5 ? 'text-[#0B3B36]' : 'text-slate-900'
                }`}
              >
                <Compass
                  className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                    isGrade5 ? 'text-[#0F766E]' : 'text-[#0284C7]'
                  }`}
                />
                <span>Lộ Trình Học Hôm Nay</span>
              </span>
              <span aria-hidden="true" className="text-slate-300 font-bold">
                ·
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-slate-600 tabular-nums">
                {plan.completedStepsCount}/3 bước
                {plan.answeredToday > 0 && ` · ${plan.answeredToday} câu hôm nay`}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
              {plan.todayHeadlineVi}
            </p>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                plan.completedStepsCount === 3
                  ? 'bg-emerald-500'
                  : isGrade5
                    ? 'bg-[#0F766E]'
                    : 'bg-[#0284C7]'
              }`}
              style={{ width: `${Math.max(plan.completedStepsCount > 0 ? 12 : 4, progressPct)}%` }}
            />
          </div>
        </div>

        {/* Expandable Parent/Teacher Zalo Report Preview */}
        {previewOpen && !previewAsGuest && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-slate-700">
                Nội dung báo cáo ngày (dán trực tiếp vào Zalo phụ huynh / giáo viên)
              </span>
              <button
                type="button"
                onClick={() => void handleCopyZalo()}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 text-xs font-extrabold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedZalo ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </div>
            {copyFallbackText ? (
              <textarea
                readOnly
                value={copyFallbackText}
                rows={7}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full rounded-xl bg-white border border-slate-200 p-3 text-xs font-mono text-slate-800 leading-relaxed"
              />
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm font-medium text-slate-800 bg-white rounded-xl border border-slate-200 p-3 leading-relaxed">
                {zaloReportText}
              </pre>
            )}
          </div>
        )}

        {/* 3-Step 1-Tap Action Cards: 1-col on mobile, 3-col on md+ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {plan.steps.map((step) => {
            const isPriority = step.status === 'priority';
            const isDone = step.status === 'done';
            const isLocked = step.status === 'locked';

            const cardBorder = step.highlighted
              ? isPriority
                ? 'border-amber-300 bg-amber-50/45'
                : isGrade5
                  ? 'border-[#0F766E]/55 bg-[#F0FDFA]/55'
                  : 'border-sky-300 bg-sky-50/45'
              : isDone
                ? 'border-emerald-200 bg-emerald-50/35'
                : 'border-slate-200 bg-slate-50/50';

            const numberCls = isDone
              ? 'bg-emerald-600 text-white'
              : isPriority
                ? 'bg-[#EA580C] text-white'
                : step.highlighted
                  ? isGrade5
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#0284C7] text-white'
                  : 'bg-slate-200 text-slate-700';

            const ctaCls = isLocked
              ? 'bg-slate-100 hover:bg-slate-200/80 text-slate-600 border border-slate-200'
              : isDone
                ? 'bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300'
                : step.highlighted
                  ? isPriority
                    ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-sm'
                    : isGrade5
                      ? 'bg-[#0F766E] hover:bg-[#0D5F59] text-white shadow-sm'
                      : 'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm'
                  : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-300';

            return (
              <div
                key={step.id}
                className={`rounded-2xl border p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-colors ${cardBorder}`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg font-display text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${numberCls}`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : `0${step.stepNumber}`}
                      </span>
                      <span
                        className={`text-xs font-extrabold truncate ${
                          isPriority
                            ? 'text-[#C2410C]'
                            : isDone
                              ? 'text-emerald-700'
                              : isLocked
                                ? 'text-slate-500'
                                : isGrade5
                                  ? 'text-[#0F766E]'
                                  : 'text-[#0369A1]'
                        }`}
                      >
                        Bước {step.stepNumber} · {step.statusLabel}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
                      {step.metaText.split('·')[1]?.trim() || step.metaText}
                    </span>
                  </div>

                  <h2 className="font-display text-base font-extrabold text-slate-900 leading-snug">
                    {step.title}
                  </h2>
                  <p className="text-xs sm:text-[13px] font-semibold text-slate-600 leading-relaxed line-clamp-2">
                    {step.detail}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onSelectStep(step);
                  }}
                  className={`w-full min-h-[46px] px-4 py-2.5 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${ctaCls}`}
                >
                  {getStepIcon(step)}
                  <span className="truncate">{step.ctaLabel}</span>
                  {!isLocked && <ArrowRight className="w-4 h-4 shrink-0" />}
                </button>
              </div>
            );
          })}
        </div>

        {/* Slim Weak-Point Strip for Parents/Teachers */}
        {!previewAsGuest && plan.weakPoints.length > 0 && (
          <div className="pt-2.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-start sm:items-center gap-2 text-slate-700 font-semibold min-w-0">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              <span className="leading-snug">
                <strong className="text-slate-900">Điểm cần chú ý:</strong>{' '}
                {plan.weakPoints
                  .map((wp) => `Unit ${wp.unitNumber} (${wp.reasonVi})`)
                  .join(' · ')}
              </span>
            </div>
            {onOpenUnitReview && isFeatureVisible('vocab-grammar') && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onOpenUnitReview({
                    page: 'vocab-grammar',
                    unitId: plan.weakPoints[0].unitId,
                  });
                }}
                className={`min-h-[36px] px-3 py-1 rounded-lg font-extrabold whitespace-nowrap self-start sm:self-auto cursor-pointer transition-colors ${
                  isGrade5
                    ? 'text-[#0F766E] hover:bg-[#F0FDFA]'
                    : 'text-[#0284C7] hover:bg-sky-50'
                }`}
              >
                Ôn Unit {plan.weakPoints[0].unitNumber} →
              </button>
            )}
          </div>
        )}
      </div>

      {/* INTEGRATED COLLAPSIBLE DAILY XP/GOLD BONUS FOOTER (No Competing 0/3 Section) */}
      <div className="border-t border-slate-100 bg-slate-50/75 px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setBonusOpen((prev) => !prev);
            }}
            aria-expanded={bonusOpen}
            className="min-h-[38px] flex items-center gap-2 text-left text-xs sm:text-sm font-extrabold text-slate-800 hover:text-slate-950 cursor-pointer transition-colors"
          >
            <Award className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Mục tiêu thưởng ngày</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="text-xs font-bold text-slate-600 tabular-nums">
              {completedBonusCount}/3 mốc XP
            </span>
            {bonusOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
            )}
          </button>

          <div className="flex items-center gap-2.5">
            {firstReadyBonus && onClaimDailyQuest && !previewAsGuest && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onClaimDailyQuest(
                    firstReadyBonus.id,
                    firstReadyBonus.xp,
                    firstReadyBonus.gold,
                    firstReadyBonus.gems
                  );
                }}
                className="btn-3d btn-3d-green min-h-[36px] px-3 py-1 text-xs whitespace-nowrap"
              >
                Nhận +{firstReadyBonus.xp} XP ngay
              </button>
            )}
            {showHallOfFameLink && onOpenHallOfFame && (
              <button
                type="button"
                onClick={onOpenHallOfFame}
                className={`min-h-[36px] text-xs font-extrabold inline-flex items-center gap-1 hover:underline cursor-pointer whitespace-nowrap ${
                  hallOfFameLocked
                    ? 'text-amber-700'
                    : isGrade5
                      ? 'text-[#0F766E]'
                      : 'text-[#0284C7]'
                }`}
              >
                {hallOfFameLocked && <Lock className="w-3 h-3 shrink-0" />}
                <span>Huy hiệu →</span>
              </button>
            )}
          </div>
        </div>

        {bonusOpen && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2.5">
            {dailyBonuses.map((q) => {
              const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2.5 transition-colors ${
                    q.ready
                      ? 'bg-emerald-50 border-emerald-300'
                      : q.claimed
                        ? 'bg-white border-emerald-200/80'
                        : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800 truncate">{q.title}</span>
                      <span
                        className={`text-xs font-extrabold tabular-nums shrink-0 ${
                          isGrade5 ? 'text-[#0F766E]' : 'text-[#0369A1]'
                        }`}
                      >
                        {q.current}/{q.target}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isGrade5 ? 'bg-[#0F766E]' : 'bg-[#0284C7]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {q.claimed ? (
                    <span
                      className="text-xs font-extrabold text-emerald-700 inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                      title={`Đã nhận +${q.xp} XP · +${q.gold} Vàng`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Xong
                    </span>
                  ) : q.ready && onClaimDailyQuest && !previewAsGuest ? (
                    <button
                      type="button"
                      onClick={() => onClaimDailyQuest(q.id, q.xp, q.gold, q.gems)}
                      className="btn-3d btn-3d-green min-h-[34px] px-3 py-1 text-xs whitespace-nowrap shrink-0"
                    >
                      Nhận +{q.xp}
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-slate-600 tabular-nums shrink-0 whitespace-nowrap">
                      +{q.xp} XP
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
