import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Play, RotateCcw, Sparkles, Target } from 'lucide-react';
import type { AppRoute } from '../types/curriculum';
import { getSimilarExtendedQuestions } from '../data/extendedQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import { UNITS_DATA } from '../data/units';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

interface MistakeNotebookPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const MistakeNotebookPage: React.FC<MistakeNotebookPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const [statusFilter, setStatusFilter] = useState<'unresolved' | 'resolved' | 'all'>('unresolved');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const allMistakes = useMemo(
    () =>
      Object.values(progress.mistakes).sort((a, b) => b.lastPracticedAt - a.lastPracticedAt),
    [progress.mistakes]
  );

  const unresolvedIds = useMemo(
    () => allMistakes.filter((m) => !m.resolved).map((m) => m.questionId),
    [allMistakes]
  );

  const filtered = useMemo(() => {
    return allMistakes.filter((m) => {
      if (statusFilter === 'unresolved' && m.resolved) return false;
      if (statusFilter === 'resolved' && !m.resolved) return false;
      if (unitFilter !== 'all' && m.unitId !== unitFilter) return false;
      return true;
    });
  }, [allMistakes, statusFilter, unitFilter]);

  const launchMistakePractice = (ids: string[], label: string) => {
    if (ids.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: `mistakes-${Date.now()}`,
      title: `Ôn lại câu sai: ${label}`,
      subtitle: 'Sửa đúng câu sai nhận thêm +5 XP mỗi câu!',
      sourceMode: 'MISTAKES',
      questionIds: ids,
      forceRestart: true,
      returnTo: 'mistakes',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-sm font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Adventure Hub
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Sổ Tay Câu Sai – Mistake Notebook
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">
            Mỗi câu làm sai được lưu tự động kèm lời giải. Khi làm đúng lại, trạng thái sẽ chuyển sang Đã khắc phục nhưng vẫn lưu lịch sử.
          </p>
        </div>

        {unresolvedIds.length > 0 && (
          <button
            type="button"
            onClick={() => launchMistakePractice(unresolvedIds, 'Tất cả câu chưa khắc phục')}
            className="btn-3d btn-3d-orange px-6 py-3 text-base whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" />
            Luyện lại {unresolvedIds.length} câu sai
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-3 rounded-2xl border-2 border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'unresolved', label: `Cần ôn lại (${unresolvedIds.length})` },
              {
                id: 'resolved',
                label: `Đã khắc phục (${allMistakes.length - unresolvedIds.length})`,
              },
              { id: 'all', label: `Tất cả (${allMistakes.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusFilter(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
                statusFilter === t.id
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          value={unitFilter}
          onChange={(e) => setUnitFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border-2 border-slate-200 text-sm font-bold text-slate-700 bg-white"
          aria-label="Lọc theo Unit"
        >
          <option value="all">Tất cả 10 Unit</option>
          {UNITS_DATA.map((u) => (
            <option key={u.id} value={u.id}>
              Unit {u.number}: {u.title}
            </option>
          ))}
        </select>
      </div>

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="quest-card p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <Sparkles className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900">
            {allMistakes.length === 0
              ? 'Chưa có câu sai nào được ghi nhận!'
              : 'Không có câu sai nào trong bộ lọc này!'}
          </h2>
          <p className="text-sm text-slate-600 font-medium max-w-md mx-auto">
            Hãy bắt đầu luyện tập Đề cương 25 Part. Bất kỳ câu nào bạn cần ôn lại sẽ xuất hiện gọn gàng tại đây.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'official-review' })}
            className="btn-3d btn-3d-sky px-6 py-3"
          >
            Mở Đề cương 25 Part
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => {
            const q = getAnyQuestionById(m.questionId);
            if (!q) return null;
            const unit = UNITS_DATA.find((u) => u.id === m.unitId);
            const similarQuestions = getSimilarExtendedQuestions([q], [q.id], 4);

            return (
              <div key={m.questionId} className="quest-card p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <div className="text-slate-500">
                    <span>
                      {q.sourceType === 'OFFICIAL_OUTLINE'
                        ? `Đề cương · Part ${m.partNumber}`
                        : q.id.startsWith('sim-')
                          ? `Mô phỏng · Interactive Lab`
                          : `Mở rộng SGK · Level ${q.difficulty}`}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{unit ? `Unit ${unit.number} (${unit.title})` : 'Review SGK'}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>Số lần sai: {m.mistakeCount}</span>
                  </div>
                  <span
                    className={`flex items-center gap-1 ${
                      m.resolved ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {m.resolved && <CheckCircle2 className="w-4 h-4" />}
                    {m.resolved ? 'Đã khắc phục' : 'Cần ôn lại'}
                  </span>
                </div>

                <div className="text-lg font-bold text-slate-900">{q.questionText}</div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                    <span className="font-bold text-slate-600">Trả lời gần nhất: </span>
                    <span className="font-extrabold text-rose-700">{m.lastStudentAnswer}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="font-bold text-slate-600">Đáp án đúng: </span>
                    <span className="font-extrabold text-emerald-700">{m.correctAnswerDisplay}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-sm font-semibold text-slate-600 flex-1">{q.explanationVi}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {similarQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          onNavigate({
                            page: 'practice',
                            sessionKey: `similar-${m.questionId}-${Date.now()}`,
                            title: `Luyện câu tương tự (${unit ? `Unit ${unit.number}` : 'SGK'})`,
                            subtitle: `${similarQuestions.length} câu SGK Mở rộng củng cố cùng chủ điểm`,
                            sourceMode: 'EXTENDED',
                            questionIds: similarQuestions.map((sq) => sq.id),
                            forceRestart: true,
                            returnTo: 'mistakes',
                          });
                        }}
                        className="btn-3d btn-3d-purple px-4 py-2 text-xs whitespace-nowrap"
                      >
                        <Target className="w-3.5 h-3.5" />
                        Luyện {similarQuestions.length} câu tương tự
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        launchMistakePractice(
                          [m.questionId],
                          q.sourceType === 'OFFICIAL_OUTLINE' ? `Part ${m.partNumber}` : 'Mở rộng SGK'
                        )
                      }
                      className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Luyện lại câu này
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
