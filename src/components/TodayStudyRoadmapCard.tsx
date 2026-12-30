import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Lock,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import type { AppRoute, GradeLevel, PlayerProgressData } from '../types/curriculum';
import type { SiteFeatureId } from '../types/admin';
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
  variant?: 'standalone' | 'docked';
  className?: string;
  onSelectStep: (step: DailyRoadmapStep) => void;
  onOpenUnitReview?: (route: AppRoute) => void;
}

/**
 * Option B Priority Action Bar:
 * Supports both standalone and seamless 'docked' mode attached directly to the bottom
 * of the Hero Command Deck. Displays the single most important next step with 1-tap launch,
 * an expandable 3-step roadmap toggle, and a subtle parent/teacher Zalo copy utility.
 */
export const TodayStudyRoadmapCard: React.FC<TodayStudyRoadmapCardProps> = ({
  progress,
  activeGrade,
  studentName,
  classNameLabel,
  isUnitVisible,
  isFeatureVisible,
  isGuestMode,
  previewAsGuest = false,
  variant = 'standalone',
  className = '',
  onSelectStep,
}) => {
  const [stepsExpanded, setStepsExpanded] = useState(false);
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [zaloPreviewOpen, setZaloPreviewOpen] = useState(false);
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);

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

  const isGrade5 = activeGrade === 5;
  const isDocked = variant === 'docked';
  const allDone = plan.completedStepsCount === 3;
  const activeStep: DailyRoadmapStep =
    plan.nextRecommendedStepIndex >= 0
      ? plan.steps[plan.nextRecommendedStepIndex]
      : plan.steps[0];
  const isPriorityStep = !allDone && activeStep.status === 'priority';
  const isLockedStep = activeStep.status === 'locked';

  const handleCopyZalo = async () => {
    soundService.playClick();
    const ok = await copyTextToClipboard(zaloReportText);
    if (ok) {
      setCopyFallbackText(null);
      setCopiedZalo(true);
      window.setTimeout(() => setCopiedZalo(false), 4000);
    } else {
      setCopyFallbackText(zaloReportText);
      setZaloPreviewOpen(true);
    }
  };

  const getStepIcon = (step: DailyRoadmapStep) => {
    if (step.status === 'locked') return <Lock className="w-4 h-4 shrink-0" />;
    if (step.status === 'done') return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    if (step.id === 'mistakes') return <RotateCcw className="w-4 h-4 shrink-0" />;
    if (step.id === 'core-lesson') return <Play className="w-4 h-4 fill-current shrink-0" />;
    return <Sparkles className="w-4 h-4 shrink-0" />;
  };

  const outerClasses = isDocked
    ? `bg-white border-t border-slate-200/85 ${className}`
    : `rounded-2xl bg-white border shadow-xs transition-colors overflow-hidden ${
        isGrade5 ? 'border-[#CBE5DF]' : 'border-sky-200/90'
      } ${className}`;

  return (
    <div aria-label="Việc ưu tiên hôm nay" className={outerClasses}>
      {/* SLIM SINGLE-ROW PRIORITY ACTION DOCK */}
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-4">
        {/* Left: Step Marker + Crisp 2-Line Priority Info */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl font-display text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums shadow-2xs ${
              allDone
                ? 'bg-emerald-600 text-white'
                : isPriorityStep
                  ? 'bg-[#EA580C] text-white'
                  : isGrade5
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#0284C7] text-white'
            }`}
          >
            {allDone ? <Check className="w-5 h-5" /> : `0${activeStep.stepNumber}`}
          </div>

          <div className="min-w-0 flex-1">
            {/* Row 1: Quiet Unboxed Meta */}
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
              <span
                className={`font-extrabold whitespace-nowrap ${
                  allDone
                    ? 'text-emerald-700'
                    : isPriorityStep
                      ? 'text-[#C2410C]'
                      : isGrade5
                        ? 'text-[#0F766E]'
                        : 'text-[#0369A1]'
                }`}
              >
                {allDone
                  ? 'Hoàn thành lộ trình hôm nay (3/3)'
                  : `Việc ưu tiên · Bước ${activeStep.stepNumber}/3`}
              </span>
              <span aria-hidden="true" className="text-slate-300 font-bold">
                ·
              </span>
              <span className="font-bold text-slate-500 tabular-nums whitespace-nowrap">
                {allDone ? `${plan.answeredToday} câu hôm nay` : activeStep.metaText}
              </span>
            </div>

            {/* Row 2: Clean Title + Concise Focus Detail */}
            <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-x-2 gap-y-0.5 mt-0.5 min-w-0">
              <span className="font-display text-sm sm:text-[15px] font-extrabold text-slate-900 leading-snug shrink-0">
                {allDone ? 'Xuất sắc! Em đã xong đủ 3 bước hôm nay' : activeStep.title}
              </span>
              {!allDone && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300 font-bold shrink-0">
                    ·
                  </span>
                  <span className="text-xs sm:text-[13px] font-semibold text-slate-600 truncate">
                    {activeStep.detail}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Single Focal Student CTA + Roadmap Toggle | Subtle Parent/Teacher Zalo Utility */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {!allDone && (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                onSelectStep(activeStep);
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-display font-extrabold text-sm inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                isLockedStep
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                  : isPriorityStep
                    ? 'bg-[#EA580C] hover:bg-[#C2410C] text-white shadow-sm'
                    : isGrade5
                      ? 'bg-[#0F766E] hover:bg-[#0D5F59] text-white shadow-sm'
                      : 'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm'
              }`}
            >
              {getStepIcon(activeStep)}
              <span>{activeStep.ctaLabel}</span>
              {!isLockedStep && <ArrowRight className="w-4 h-4 shrink-0" />}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setStepsExpanded((prev) => !prev);
            }}
            aria-expanded={stepsExpanded}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-700 inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
          >
            <span>Lộ trình ({plan.completedStepsCount}/3)</span>
            {stepsExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>

          {!previewAsGuest && (
            <>
              <span
                aria-hidden="true"
                className="hidden sm:block w-px h-6 bg-slate-200 mx-0.5 shrink-0"
              />
              <button
                type="button"
                onClick={() => void handleCopyZalo()}
                title="Sao chép báo cáo ngày gửi Zalo phụ huynh / giáo viên"
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                  copiedZalo
                    ? 'bg-emerald-600 border-emerald-700 text-white font-extrabold'
                    : 'bg-transparent hover:bg-slate-100 border-slate-200/90 text-slate-600 hover:text-slate-900'
                }`}
              >
                {copiedZalo ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>Đã chép!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                    <span>Gửi Zalo</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* EXPANDED 3-STEP SLIM CLICKABLE LIST (Collapsed by default) */}
      {stepsExpanded && (
        <div className="border-t border-slate-100 bg-slate-50/75 px-4 py-3 sm:px-5 space-y-2.5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {plan.steps.map((step) => {
              const isDone = step.status === 'done';
              const isPrio = step.status === 'priority';
              const isLocked = step.status === 'locked';
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    onSelectStep(step);
                  }}
                  className={`min-h-[60px] rounded-xl border px-3 py-2.5 text-left flex items-center gap-3 transition-all cursor-pointer group ${
                    step.highlighted
                      ? isPrio
                        ? 'bg-amber-50/90 border-amber-300 hover:border-amber-400'
                        : isGrade5
                          ? 'bg-[#F0FDFA] border-[#0F766E]/45 hover:border-[#0F766E]'
                          : 'bg-sky-50/80 border-sky-300 hover:border-sky-400'
                      : isDone
                        ? 'bg-white border-emerald-200 hover:border-emerald-300'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg font-display text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isPrio
                          ? 'bg-[#EA580C] text-white'
                          : step.highlighted
                            ? isGrade5
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-[#0284C7] text-white'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : `0${step.stepNumber}`}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-extrabold text-slate-900 truncate">
                        {step.title}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
                        {step.metaText.split('·')[0]?.trim() || step.statusLabel}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 truncate mt-0.5">
                      {step.detail}
                    </p>
                  </div>

                  {isLocked ? (
                    <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                  ) : (
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform ${
                        isPrio
                          ? 'text-[#EA580C]'
                          : isDone
                            ? 'text-emerald-600'
                            : isGrade5
                              ? 'text-[#0F766E]'
                              : 'text-[#0284C7]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {!previewAsGuest && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
              <span className="font-semibold text-slate-600">
                Phụ huynh &amp; giáo viên có thể xem trước hoặc sao chép nhanh báo cáo ngày gửi Zalo:
              </span>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setZaloPreviewOpen((prev) => !prev);
                }}
                className={`font-extrabold inline-flex items-center gap-1 hover:underline cursor-pointer ${
                  isGrade5 ? 'text-[#0F766E]' : 'text-[#0284C7]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{zaloPreviewOpen ? 'Ẩn mẫu báo cáo Zalo' : 'Xem trước mẫu báo cáo Zalo'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* OPTIONAL ZALO REPORT PREVIEW (Only when explicitly opened or clipboard fallback needed) */}
      {zaloPreviewOpen && !previewAsGuest && (
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-700">
              Nội dung báo cáo ngày (dán trực tiếp vào Zalo phụ huynh / giáo viên)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyZalo()}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 text-xs font-extrabold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedZalo ? 'Đã chép' : 'Sao chép'}</span>
              </button>
              <button
                type="button"
                onClick={() => setZaloPreviewOpen(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 px-1.5 py-1 cursor-pointer"
              >
                Đóng
              </button>
            </div>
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
    </div>
  );
};
