import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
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
import { renderFormattedText } from '../question-engine/QuestionRenderer';

interface MistakeNotebookPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const MistakeNotebookPage: React.FC<MistakeNotebookPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible, isGuestMode } = useAdmin();
  const { activeGrade } = useGrade();
  const gradeUnits = useMemo(() => getUnitsForGrade(activeGrade), [activeGrade]);
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'resolved' | 'all'>('unresolved');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const visibleUnits = useMemo(
    () => gradeUnits.filter((u) => isUnitVisible(u.id)),
    [gradeUnits, isUnitVisible]
  );
  const canOpenExtended = isFeatureVisible('extended-practice');
  const canOpenOfficial = isFeatureVisible('official-review');

  const allMistakes = useMemo(() => {
    void overlayVersion;
    return Object.values(progress.mistakes)
      .filter((m) => {
        if (getUnitGrade(m.unitId) !== activeGrade) return false;
        const q = getAnyQuestionById(m.questionId);
        return Boolean(q && isUnitVisible(q.unitId));
      })
      .sort((a, b) => b.lastPracticedAt - a.lastPracticedAt);
  }, [progress.mistakes, overlayVersion, isUnitVisible, activeGrade]);

  const unresolvedMistakes = useMemo(
    () => allMistakes.filter((m) => !m.resolved),
    [allMistakes]
  );

  const unresolvedIds = useMemo(
    () => unresolvedMistakes.map((m) => m.questionId),
    [unresolvedMistakes]
  );

  const resolvedCount = allMistakes.length - unresolvedMistakes.length;
  const resolvedPercent =
    allMistakes.length > 0 ? Math.round((resolvedCount / allMistakes.length) * 100) : 100;

  // Identify the unit with the most unresolved mistakes
  const focusUnit = useMemo(() => {
    if (unresolvedMistakes.length === 0) return null;
    const counts: Record<string, number> = {};
    unresolvedMistakes.forEach((m) => {
      counts[m.unitId] = (counts[m.unitId] || 0) + 1;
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
  }, [unresolvedMistakes, gradeUnits]);

  const filtered = useMemo(() => {
    return allMistakes.filter((m) => {
      if (statusFilter === 'unresolved' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      if (unitFilter !== 'all' && m.unitId !== unitFilter) return false;
      return true;
    });
  }, [allMistakes, statusFilter, unitFilter]);

  const filteredIds = useMemo(() => filtered.map((m) => m.questionId), [filtered]);
  const selectedUnitMeta = useMemo(
    () => gradeUnits.find((u) => u.id === unitFilter),
    [gradeUnits, unitFilter]
  );

  const hasReviewMistakes = useMemo(
    () => allMistakes.some((m) => m.unitId === 'review'),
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
    unitFilter !== 'all' && filteredIds.length > 0 ? filteredIds : unresolvedIds;
  const primaryLabel =
    unitFilter !== 'all' && filteredIds.length > 0
      ? selectedUnitMeta
        ? `Unit ${selectedUnitMeta.number}`
        : 'Review & Tổng hợp'
      : 'Tất cả câu cần ôn';

  return (
    <div className="max-w-7xl mx-auto space-y-4">
      {/* Compact Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            Sổ Tay Câu Sai
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 font-semibold">
            Tự động lưu các câu làm sai kèm đáp án và lời giải để em ôn tập trung đúng chỗ hổng.
          </p>
        </div>

        {primaryIds.length > 0 && (
          <button
            type="button"
            onClick={() => launchMistakePractice(primaryIds, primaryLabel)}
            className="btn-3d btn-3d-orange px-5 py-2.5 text-sm whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            {unitFilter !== 'all' && filteredIds.length > 0
              ? `Luyện lại ${filteredIds.length} câu đang lọc`
              : `Luyện lại ${unresolvedIds.length} câu cần ôn`}
          </button>
        )}
      </div>

      {/* Compact 3-Metric Summary Strip */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x sm:divide-slate-200">
        <div className="sm:pr-4 flex items-center justify-between sm:block">
          <div className="text-xs font-bold text-slate-500">Cần ôn lại</div>
          <div className="text-lg sm:text-xl font-display font-extrabold text-rose-600 tabular-nums">
            {unresolvedIds.length} câu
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
                setStatusFilter('unresolved');
                setUnitFilter(focusUnit.unitId);
              }}
              className="text-sm sm:text-base font-extrabold text-[#0284C7] hover:underline truncate max-w-full text-left cursor-pointer"
              title="Nhấn để lọc nhanh các câu sai của Unit này"
            >
              {focusUnit.label} ({focusUnit.count} câu)
            </button>
          ) : (
            <div className="text-sm sm:text-base font-extrabold text-emerald-600">
              Rất tốt · Chưa có câu cần ôn
            </div>
          )}
        </div>
      </div>

      {/* Compact Filter Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border-2 border-slate-200 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1">
          {(
            [
              { id: 'unresolved', label: `Cần ôn lại (${unresolvedIds.length})` },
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
              className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                statusFilter === t.id
                  ? 'bg-[#0284C7] text-white'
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
            className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-xs sm:text-sm font-bold text-slate-700 bg-white cursor-pointer"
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

          {filteredIds.length > 0 && statusFilter !== 'unresolved' && unitFilter === 'all' && (
            <button
              type="button"
              onClick={() =>
                launchMistakePractice(
                  filteredIds,
                  statusFilter === 'resolved' ? 'Ôn lại câu đã khắc phục' : 'Tất cả câu trong sổ'
                )
              }
              className="px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-[#0284C7] hover:bg-sky-100 cursor-pointer whitespace-nowrap"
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
          {filtered.map((m) => {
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
                  {/* Quiet Metadata + Explicit Status */}
                  <div className="flex items-center justify-between gap-2 text-xs font-bold">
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
                        m.resolved ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {m.resolved ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" />
                      )}
                      {m.resolved ? 'Đã khắc phục' : 'Cần ôn lại'}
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
