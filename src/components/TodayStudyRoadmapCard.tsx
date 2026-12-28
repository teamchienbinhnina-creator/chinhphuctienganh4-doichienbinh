import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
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
  onSelectStep,
  onOpenUnitReview,
}) => {
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [copyFallbackText, setCopyFallbackText] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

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
  const progressPct = Math.round((plan.completedStepsCount / 3) * 100);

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
      aria-label="Lộ trình học hôm nay"
      className={`rounded-2xl sm:rounded-3xl bg-white border shadow-sm p-4 sm:p-5 space-y-4 transition-colors ${
        isGrade5 ? 'border-[#CBE5DF]' : 'border-sky-200/90'
      }`}
    >
      {/* Header Row: Title + Compact Inline Progress + 1-Tap Zalo Daily Report */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span
              className={`inline-flex items-center gap-1.5 font-display text-lg sm:text-xl font-extrabold leading-tight ${
                isGrade5 ? 'text-[#0B3B36]' : 'text-slate-900'
              }`}
            >
              <Compass
                className={`w-5 h-5 shrink-0 ${isGrade5 ? 'text-[#0F766E]' : 'text-[#0284C7]'}`}
              />
              <span>Lộ Trình Học Hôm Nay</span>
            </span>
            <span aria-hidden="true" className="text-slate-300 font-bold">
              ·
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-600 tabular-nums">
              Lớp {activeGrade} · {plan.completedStepsCount}/3 bước
              {plan.answeredToday > 0 && ` · ${plan.answeredToday} câu hôm nay`}
            </span>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-snug">
            {plan.todayHeadlineVi}
          </p>
        </div>

        {/* 1-Tap Zalo Report Action for Parents & Teachers */}
        {!previewAsGuest && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyZalo()}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap flex-1 sm:flex-none ${
                copiedZalo
                  ? 'bg-emerald-600 text-white border border-emerald-700'
                  : isGrade5
                    ? 'bg-[#F0FDFA] hover:bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4]'
                    : 'bg-sky-50 hover:bg-sky-100 text-[#0369A1] border border-sky-200'
              }`}
            >
              {copiedZalo ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Đã chép · Dán vào Zalo!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" />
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
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 inline-flex items-center justify-center cursor-pointer transition-colors"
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

      {/* Slim Progress Track */}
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

      {/* Expandable Parent/Teacher Zalo Report Preview */}
      {previewOpen && !previewAsGuest && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-700">
              Nội dung báo cáo ngày (dán trực tiếp vào nhóm Zalo lớp / phụ huynh)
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

      {/* 3-Step 1-Tap Action Cards: 1-col on mobile, 3-col on tablet/desktop */}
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

      {/* Slim Weak-Point Strip for Quick Parent/Teacher Visibility */}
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
    </section>
  );
};
