import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { getUnitGrade, type AppRoute } from '../types/curriculum';
import { getSimilarExtendedQuestions } from '../data/extendedQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import { getUnitsForGrade } from '../data/gradeRegistry';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';
import { evaluateMistakeSRS, getGradeSrsSummary } from '../services/spacedRepetitionService';
import { renderFormattedText } from '../question-engine/QuestionRenderer';

interface MistakeNotebookPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const MistakeNotebookPage: React.FC<MistakeNotebookPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible, isGuestMode } = useAdmin();
  const { activeGrade } = useGrade();
  const gradeUnits = useMemo(() => getUnitsForGrade(activeGrade), [activeGrade]);
  const [statusFilter, setStatusFilter] = useState<'due' | 'unresolved' | 'resolved' | 'all'>('due');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const visibleUnits = useMemo(
    () => gradeUnits.filter((u) => isUnitVisible(u.id)),
    [gradeUnits, isUnitVisible]
  );
  const canOpenExtended = isFeatureVisible('extended-practice');
  const canOpenOfficial = isFeatureVisible('official-review');

  const srsSummary = useMemo(() => {
    void overlayVersion;
    return getGradeSrsSummary(progress.mistakes, activeGrade, isUnitVisible);
  }, [progress.mistakes, activeGrade, isUnitVisible, overlayVersion]);

  const allMistakes = useMemo(() => {
    void overlayVersion;
    return Object.values(progress.mistakes)
      .filter((m) => {
        if (getUnitGrade(m.unitId) !== activeGrade) return false;
        const q = getAnyQuestionById(m.questionId);
        return Boolean(q && isUnitVisible(q.unitId));
      })
      .map((m) => evaluateMistakeSRS(m))
      .sort((a, b) => {
        if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
        return b.record.lastPracticedAt - a.record.lastPracticedAt;
      });
  }, [progress.mistakes, overlayVersion, isUnitVisible, activeGrade]);

  const dueMistakes = useMemo(() => allMistakes.filter((e) => e.isDueNow), [allMistakes]);
  const dueIds = useMemo(() => dueMistakes.map((e) => e.record.questionId), [dueMistakes]);

  const unresolvedMistakes = useMemo(
    () => allMistakes.filter((e) => !e.record.resolved),
    [allMistakes]
  );

  const unresolvedIds = useMemo(
    () => unresolvedMistakes.map((e) => e.record.questionId),
    [unresolvedMistakes]
  );

  const resolvedCount = allMistakes.length - unresolvedMistakes.length;
  const resolvedPercent =
    allMistakes.length > 0 ? Math.round((resolvedCount / allMistakes.length) * 100) : 100;

  // Identify the unit with the most due/unresolved mistakes
  const focusUnit = useMemo(() => {
    const source = unresolvedMistakes.length > 0 ? unresolvedMistakes : dueMistakes;
    if (source.length === 0) return null;
    const counts: Record<string, number> = {};
    source.forEach((e) => {
      counts[e.record.unitId] = (counts[e.record.unitId] || 0) + 1;
    });
    const topEntry = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (!topEntry) return null;
    const [unitId, count] = topEntry;
    const unitMeta = gradeUnits.find((u) => u.id === unitId);
    return {
      unitId,
      count,
      label: unitMeta ? `Unit ${unitMeta.number}: ${unitMeta.title}` : 'Review & Tổng hợp',
    };
  }, [unresolvedMistakes, dueMistakes, gradeUnits]);

  const filtered = useMemo(() => {
    return allMistakes.filter((e) => {
      if (statusFilter === 'due' && !e.isDueNow) return false;
      if (statusFilter === 'unresolved' && e.record.resolved) return false;
      if (statusFilter === 'resolved' && !e.record.resolved) return false;
      if (unitFilter !== 'all' && e.record.unitId !== unitFilter) return false;
      return true;
    });
  }, [allMistakes, statusFilter, unitFilter]);

  const filteredIds = useMemo(() => filtered.map((e) => e.record.questionId), [filtered]);
  const selectedUnitMeta = useMemo(
    () => gradeUnits.find((u) => u.id === unitFilter),
    [gradeUnits, unitFilter]
  );

  const hasReviewMistakes = useMemo(
    () => allMistakes.some((e) => e.record.unitId === 'review'),
    [allMistakes]
  );

  const launchMistakePractice = (ids: string[], label: string) => {
    if (ids.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `mistakes-${Date.now()}`,
      title: `Ôn lại câu sai: ${label}`,
      subtitle: 'Làm đúng lại câu sai để chuyển sang Đã khắc phục và nhận +5 XP mỗi câu!',
      sourceMode: 'MISTAKES',
      questionIds: ids,
      forceRestart: true,
      returnTo: 'mistakes',
    });
  };

  const primaryIds =
    unitFilter !== 'all' && filteredIds.length > 0
      ? filteredIds
      : dueIds.length > 0
        ? dueIds.slice(0, 12)
        : unresolvedIds;
  const primaryLabel =
    unitFilter !== 'all' && filteredIds.length > 0
      ? selectedUnitMeta
        ? `Unit ${selectedUnitMeta.number}`
        : 'Review & Tổng hợp'
      : dueIds.length > 0
        ? 'Ôn câu đến hạn hôm nay (SRS)'
        : 'Tất cả câu cần ôn';

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="min-h-[36px] text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Sổ Tay Câu Sai &amp; Lịch Ôn Chu Kỳ
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            Tự động xếp lịch ôn lại theo chu kỳ 1 · 3 · 7 · 14 ngày giúp học sinh nhớ sâu và không lặp lại lỗi cũ.
          </p>
        </div>

        {primaryIds.length > 0 && (
          <button
            type="button"
            onClick={() => launchMistakePractice(primaryIds, primaryLabel)}
            className="btn-3d btn-3d-orange min-h-[46px] px-5 py-2.5 text-sm whitespace-nowrap w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4" />
            {unitFilter !== 'all' && filteredIds.length > 0
              ? `Ôn ${filteredIds.length} câu đang lọc`
              : dueIds.length > 0
                ? `Ôn ngay ${Math.min(12, dueIds.length)} câu đến hạn`
                : `Luyện lại ${unresolvedIds.length} câu cần ôn`}
          </button>
        )}
      </div>

      {/* Compact 3-Metric Summary Strip */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-slate-200">
        <div className="sm:pr-4 flex items-center justify-between sm:block">
          <div className="text-xs font-bold text-slate-500">Đến hạn ôn hôm nay (SRS)</div>
          <div className="text-lg sm:text-xl font-display font-extrabold text-[#EA580C] tabular-nums">
            {dueIds.length} câu
            {srsSummary.retentionDue.length > 0 && (
              <span className="text-xs font-bold text-slate-500 ml-1.5">
                ({srsSummary.retentionDue.length} nhắc lại)
              </span>
            )}
          </div>
        </div>
        <div className="sm:px-4 flex items-center justify-between sm:block">
          <div className="text-xs font-bold text-slate-500">Đã khắc phục</div>
          <div className="text-lg sm:text-xl font-display font-extrabold text-emerald-600 tabular-nums">
            {resolvedCount} / {allMistakes.length} câu{' '}
            <span className="text-xs font-bold text-slate-500">({resolvedPercent}%)</span>
          </div>
        </div>
        <div className="sm:pl-4 flex items-center justify-between sm:block min-w-0">
          <div className="text-xs font-bold text-slate-500">Unit cần chú ý nhất</div>
          {focusUnit ? (
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setStatusFilter(unresolvedMistakes.length > 0 ? 'unresolved' : 'due');
                setUnitFilter(focusUnit.unitId);
              }}
              className="text-sm sm:text-base font-extrabold text-[#0284C7] hover:underline truncate max-w-full text-left cursor-pointer"
              title="Nhấn để lọc nhanh các câu sai của Unit này"
            >
              {focusUnit.label} ({focusUnit.count} câu)
            </button>
          ) : (
            <div className="text-sm sm:text-base font-extrabold text-emerald-600">
              {srsSummary.nextUpcomingLabelVi
                ? `Ổn định · ${srsSummary.nextUpcomingLabelVi}`
                : 'Rất tốt · Chưa có câu đến hạn'}
            </div>
          )}
        </div>
      </div>

      {/* Mobile-Scrollable Filter Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border-2 border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
          {(
            [
              { id: 'due', label: `Đến hạn hôm nay (${dueIds.length})` },
              { id: 'unresolved', label: `Chưa sửa (${unresolvedIds.length})` },
              { id: 'resolved', label: `Đã khắc phục (${resolvedCount})` },
              { id: 'all', label: `Tất cả (${allMistakes.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setStatusFilter(t.id);
              }}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                statusFilter === t.id
                  ? t.id === 'due'
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={unitFilter}
            onChange={(e) => {
              soundService.playClick();
              setUnitFilter(e.target.value);
            }}
            className="min-h-[40px] flex-1 sm:flex-none px-3 py-1.5 rounded-xl border-2 border-slate-200 text-xs sm:text-sm font-bold text-slate-700 bg-white cursor-pointer"
            aria-label="Lọc theo Unit"
          >
            <option value="all">Tất cả Unit</option>
            {visibleUnits.map((u) => (
              <option key={u.id} value={u.id}>
                Unit {u.number}: {u.title}
              </option>
            ))}
            {isUnitVisible('review') && (hasReviewMistakes || unitFilter === 'review') && (
              <option value="review">Review & Tổng hợp</option>
            )}
          </select>

          {filteredIds.length > 0 && statusFilter !== 'due' && statusFilter !== 'unresolved' && unitFilter === 'all' && (
            <button
              type="button"
              onClick={() =>
                launchMistakePractice(
                  filteredIds,
                  statusFilter === 'resolved' ? 'Ôn lại câu đã khắc phục' : 'Tất cả câu trong sổ'
                )
              }
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-[#0284C7] hover:bg-sky-100 cursor-pointer whitespace-nowrap"
            >
              Luyện {filteredIds.length} câu đang xem
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Compact 2-Column Mistake Cards */}
      {filtered.length === 0 ? (
        <div className="quest-card p-8 text-center space-y-3.5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
            {allMistakes.length === 0
              ? 'Chưa có câu sai nào được ghi nhận!'
              : 'Không có câu sai nào trong bộ lọc này!'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-md mx-auto">
            {allMistakes.length === 0
              ? activeGrade === 5
                ? 'Hãy bắt đầu làm Ôn thi & Đề kiểm tra Lớp 5 hoặc Luyện đề mở rộng. Câu nào cần ôn lại sẽ tự động lưu gọn tại đây.'
                : 'Hãy bắt đầu làm Đề cương 25 Phần hoặc Luyện đề mở rộng. Câu nào cần ôn lại sẽ tự động lưu gọn tại đây.'
              : 'Thử chuyển sang mục Tất cả hoặc chọn Unit khác để xem lịch sử câu đã khắc phục.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {allMistakes.length > 0 && (unitFilter !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setStatusFilter('all');
                  setUnitFilter('all');
                }}
                className="btn-3d btn-3d-surface px-4 py-2 text-sm"
              >
                Xem tất cả ({allMistakes.length} câu)
              </button>
            )}
            {canOpenOfficial ? (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'official-review' });
                }}
                className="btn-3d btn-3d-sky px-5 py-2.5 text-sm"
              >
                {activeGrade === 5 ? 'Mở Ôn thi & Đề kiểm tra' : 'Mở Đề cương 25 Phần'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({ page: 'hub' });
                }}
                className="btn-3d btn-3d-sky px-5 py-2.5 text-sm"
              >
                Quay lại Trang chủ
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filtered.map((srs) => {
            const m = srs.record;
            const q = getAnyQuestionById(m.questionId);
            if (!q) return null;
            const unit = gradeUnits.find((u) => u.id === m.unitId);
            const similarQuestions = getSimilarExtendedQuestions([q], [q.id], 4).filter((sq) =>
              isUnitVisible(sq.unitId)
            );

            return (
              <div
                key={m.questionId}
                className="quest-card p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2.5">
                  {/* Quiet Metadata + Explicit SRS Status */}
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-bold">
                    <div className="text-slate-500 truncate">
                      <span>
                        {q.sourceType === 'OFFICIAL_OUTLINE'
                          ? `Đề cương · Phần ${m.partNumber}`
                          : q.id.startsWith('sim-')
                            ? 'Góc thực hành'
                            : `Mở rộng SGK · Mức ${q.difficulty}`}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{unit ? `Unit ${unit.number}` : 'Review'}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span className="tabular-nums">Sai {m.mistakeCount} lần</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 shrink-0 whitespace-nowrap ${
                        srs.isDueNow
                          ? srs.isRetentionCheck
                            ? 'text-[#B45309]'
                            : 'text-rose-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {srs.isDueNow ? (
                        srs.isRetentionCheck ? (
                          <CalendarClock className="w-3.5 h-3.5" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5" />
                        )
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {srs.dueLabelVi}
                    </span>
                  </div>

                  {/* Question Text */}
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {renderFormattedText(q.questionText || q.instruction)}
                  </div>

                  {/* Compact Side-by-Side Answer Comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200">
                      <span className="font-bold text-slate-600">Em chọn: </span>
                      <span className="font-extrabold text-rose-700 break-words">
                        {renderFormattedText(m.lastStudentAnswer)}
                      </span>
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="font-bold text-slate-600">Đáp án: </span>
                      <span className="font-extrabold text-emerald-700 break-words">
                        {renderFormattedText(m.correctAnswerDisplay)}
                      </span>
                    </div>
                  </div>

                  {/* Concise Explanation */}
                  <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                    {q.explanationVi}
                  </p>
                </div>

                {/* Compact Action Row */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-1 border-t border-slate-100">
                  {similarQuestions.length > 0 && (canOpenExtended || isGuestMode) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({
                          page: 'practice',
                          sessionKey: `similar-${m.questionId}-${Date.now()}`,
                          title: `Luyện câu tương tự (${unit ? `Unit ${unit.number}` : 'SGK'})`,
                          subtitle: `${similarQuestions.length} câu Mở rộng SGK củng cố cùng chủ điểm`,
                          sourceMode: 'EXTENDED',
                          questionIds: similarQuestions.map((sq) => sq.id),
                          forceRestart: true,
                          returnTo: 'mistakes',
                        });
                      }}
                      className={
                        canOpenExtended
                          ? 'btn-3d btn-3d-purple px-3 py-1.5 text-xs whitespace-nowrap'
                          : 'px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:border-sky-300 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap'
                      }
                    >
                      {canOpenExtended ? (
                        <Target className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {similarQuestions.length} câu tương tự
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      launchMistakePractice(
                        [m.questionId],
                        q.sourceType === 'OFFICIAL_OUTLINE' ? `Phần ${m.partNumber}` : 'Mở rộng SGK'
                      )
                    }
                    className="btn-3d btn-3d-sky px-3.5 py-1.5 text-xs whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Luyện lại câu này
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
