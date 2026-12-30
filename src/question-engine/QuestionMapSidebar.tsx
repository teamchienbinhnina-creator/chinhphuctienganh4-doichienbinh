import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Flag,
  Headphones,
  PanelRightClose,
  Send,
  X,
} from 'lucide-react';
import type { ActivePracticeSession, QuestionItem } from '../types/curriculum';
import { getAnyQuestionById } from '../data/questionLookup';
import { hasValidAnswer } from './grading';
import {
  getSkillDomainForQuestion,
  SKILL_DOMAIN_CATALOG,
  type SkillDomainId,
} from '../services/spacedRepetitionService';
import { soundService } from '../services/soundService';

export type QuestionMapFilter = 'all' | 'unanswered' | 'flagged' | 'wrong';

interface QuestionMapPanelProps {
  questionOrder: string[];
  currentIndex: number;
  draftAnswers: Record<string, unknown>;
  checkedResults: ActivePracticeSession['checkedResults'];
  flaggedSet: Set<string>;
  isExamMode: boolean;
  remainingSeconds?: number;
  onSelectIndex: (idx: number) => void;
  onSubmitExam?: () => void;
  onCollapseOrClose?: () => void;
  mode: 'sidebar' | 'drawer';
  warmPaper?: boolean;
}

function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface QuestionSlotMeta {
  qid: string;
  idx: number;
  question: QuestionItem | undefined;
  domainId: SkillDomainId;
  domainLabel: string;
  isListening: boolean;
  answered: boolean;
  flagged: boolean;
  checked?: ActivePracticeSession['checkedResults'][string];
}

export const QuestionMapPanel: React.FC<QuestionMapPanelProps> = ({
  questionOrder,
  currentIndex,
  draftAnswers,
  checkedResults,
  flaggedSet,
  isExamMode,
  remainingSeconds = 0,
  onSelectIndex,
  onSubmitExam,
  onCollapseOrClose,
  mode,
  warmPaper = false,
}) => {
  const [filter, setFilter] = useState<QuestionMapFilter>('all');

  const slots = useMemo<QuestionSlotMeta[]>(() => {
    return questionOrder.map((qid, idx) => {
      const q = getAnyQuestionById(qid);
      const domainId: SkillDomainId = q ? getSkillDomainForQuestion(q) : 'grammar';
      const domainLabel = SKILL_DOMAIN_CATALOG[domainId]?.shortLabelVi || 'Tổng hợp';
      const checked = checkedResults[qid];
      const answered = isExamMode
        ? Boolean(q && hasValidAnswer(q, draftAnswers[qid]))
        : Boolean(checked);
      const isListening = Boolean(
        q &&
          (q.questionType === 'ListeningChoice' ||
            q.questionType === 'ListeningDictation' ||
            q.questionType === 'ListeningNumbering' ||
            q.audioAsset)
      );
      return {
        qid,
        idx,
        question: q,
        domainId,
        domainLabel,
        isListening,
        answered,
        flagged: flaggedSet.has(qid),
        checked,
      };
    });
  }, [questionOrder, draftAnswers, checkedResults, flaggedSet, isExamMode]);

  const counts = useMemo(() => {
    let answered = 0;
    let unanswered = 0;
    let flagged = 0;
    let correct = 0;
    let wrong = 0;
    for (const s of slots) {
      if (s.answered) answered += 1;
      else unanswered += 1;
      if (s.flagged) flagged += 1;
      if (!isExamMode && s.checked) {
        if (s.checked.isCorrect) correct += 1;
        else if (!s.checked.isSelfReview) wrong += 1;
      }
    }
    return { answered, unanswered, flagged, correct, wrong, total: slots.length };
  }, [slots, isExamMode]);

  const activeFilter: QuestionMapFilter =
    filter === 'flagged' && !isExamMode
      ? 'all'
      : filter === 'wrong' && isExamMode
        ? 'all'
        : filter;

  const filteredSlots = useMemo(() => {
    switch (activeFilter) {
      case 'unanswered':
        return slots.filter((s) => !s.answered);
      case 'flagged':
        return slots.filter((s) => s.flagged);
      case 'wrong':
        return slots.filter((s) => Boolean(s.checked && !s.checked.isCorrect && !s.checked.isSelfReview));
      default:
        return slots;
    }
  }, [slots, activeFilter]);

  // Group into contiguous skill sections so mock exams cleanly show Listening / Vocab / Reading / Writing
  const groupedSections = useMemo(() => {
    const groups: Array<{ key: string; label: string; items: QuestionSlotMeta[] }> = [];
    for (const slot of filteredSlots) {
      const prev = groups[groups.length - 1];
      if (prev && prev.label === slot.domainLabel) {
        prev.items.push(slot);
      } else {
        groups.push({
          key: `${slot.domainId}-${slot.idx}`,
          label: slot.domainLabel,
          items: [slot],
        });
      }
    }
    return groups;
  }, [filteredSlots]);

  // Only display contiguous skill-section headers when the exam/set is cleanly structured into real multi-question parts
  const showGroupHeaders = useMemo(() => {
    if (activeFilter !== 'all') return false;
    if (groupedSections.length < 2 || groupedSections.length > 6) return false;
    const singleItemGroups = groupedSections.filter((g) => g.items.length < 2).length;
    const avgGroupSize = filteredSlots.length / groupedSections.length;
    return singleItemGroups <= 1 && avgGroupSize >= 3;
  }, [activeFilter, groupedSections, filteredSlots.length]);

  const nextUnansweredIndex = useMemo(() => {
    if (counts.unanswered === 0) return -1;
    for (let offset = 1; offset <= slots.length; offset++) {
      const idx = (currentIndex + offset) % slots.length;
      if (!slots[idx].answered) return idx;
    }
    return -1;
  }, [slots, currentIndex, counts.unanswered]);

  const isLowTime = isExamMode && remainingSeconds <= 300 && remainingSeconds > 60;
  const isCriticalTime = isExamMode && remainingSeconds <= 60;
  const progressPct = Math.round((counts.answered / Math.max(1, counts.total)) * 100);

  const surfaceCls = warmPaper
    ? 'bg-[#FBF7EE] border-[#E7DEC9]'
    : 'bg-white border-slate-200';

  const renderSlotButton = (slot: QuestionSlotMeta) => {
    const isCurrent = slot.idx === currentIndex;
    let cellCls =
      'bg-slate-50 text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/70';

    if (isExamMode) {
      if (slot.answered) {
        cellCls = 'bg-[#0284C7] text-white border-[#0369A1]';
      }
      if (slot.flagged && !slot.answered) {
        cellCls = 'bg-amber-50 text-amber-900 border-amber-400';
      }
    } else if (slot.checked) {
      if (slot.checked.isCorrect) {
        cellCls = 'bg-emerald-500 text-white border-emerald-600';
      } else if (slot.checked.isSelfReview) {
        cellCls = 'bg-amber-400 text-amber-950 border-amber-500';
      } else {
        cellCls = 'bg-rose-500 text-white border-rose-600';
      }
    }

    const statusText = isExamMode
      ? slot.answered
        ? 'Đã làm'
        : 'Chưa làm'
      : slot.checked
        ? slot.checked.isCorrect
          ? 'Đúng'
          : slot.checked.isSelfReview
            ? 'Tự đối chiếu'
            : 'Sai'
        : 'Chưa làm';

    return (
      <button
        key={slot.qid}
        type="button"
        onClick={() => {
          soundService.playClick();
          onSelectIndex(slot.idx);
        }}
        aria-current={isCurrent ? 'step' : undefined}
        title={`Câu ${slot.idx + 1} · ${slot.domainLabel} · ${statusText}${slot.flagged ? ' · Đánh dấu xem lại' : ''}`}
        className={`relative min-h-[38px] rounded-xl border-2 text-xs font-extrabold tabular-nums transition-transform active:scale-95 cursor-pointer flex items-center justify-center ${cellCls} ${
          isCurrent ? 'ring-2 ring-offset-1 ring-slate-900' : ''
        }`}
      >
        <span>{slot.idx + 1}</span>
        {slot.flagged && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-amber-400 border border-white flex items-center justify-center shadow-xs"
          >
            <Flag className="w-2 h-2 fill-amber-950 text-amber-950" />
          </span>
        )}
        {!slot.flagged && slot.isListening && (
          <Headphones
            aria-hidden="true"
            className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 ${
              slot.answered || slot.checked ? 'text-white/80' : 'text-sky-500'
            }`}
          />
        )}
      </button>
    );
  };

  return (
    <div
      className={`flex flex-col ${
        mode === 'sidebar'
          ? `rounded-2xl border shadow-sm ${surfaceCls} max-h-[calc(100vh-6.5rem)] overflow-hidden`
          : `h-full ${warmPaper ? 'bg-[#FBF7EE]' : 'bg-white'}`
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200/80 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="font-display font-extrabold text-sm text-slate-900 truncate">
            {isExamMode ? 'Phiếu câu hỏi thi thử' : 'Bản đồ câu hỏi'}
          </div>
          <div className="text-xs font-semibold text-slate-500 tabular-nums mt-0.5">
            {isExamMode ? (
              <>
                Đã làm {counts.answered}/{counts.total}
                {counts.flagged > 0 ? ` · Đánh dấu ${counts.flagged}` : ''}
              </>
            ) : (
              <>
                Đúng {counts.correct} · Sai {counts.wrong} · Còn {counts.unanswered}
              </>
            )}
          </div>
        </div>
        {onCollapseOrClose && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onCollapseOrClose();
            }}
            title={mode === 'sidebar' ? 'Thu gọn phiếu câu hỏi (phím G)' : 'Đóng phiếu câu hỏi (Esc)'}
            aria-label={mode === 'sidebar' ? 'Thu gọn phiếu câu hỏi' : 'Đóng phiếu câu hỏi'}
            className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-900 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            {mode === 'sidebar' ? (
              <PanelRightClose className="w-4 h-4" />
            ) : (
              <X className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Exam Timer + Progress Track */}
      <div className="px-4 py-3 border-b border-slate-200/70 space-y-2.5 shrink-0">
        {isExamMode && (
          <div
            className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
              isCriticalTime
                ? 'bg-rose-50 border-rose-300 text-rose-800'
                : isLowTime
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-sky-50/80 border-sky-200 text-[#0369A1]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Clock className="w-4 h-4 shrink-0" />
              <span>Thời gian còn</span>
            </div>
            <span className="font-display font-extrabold text-base tabular-nums">
              {formatMMSS(remainingSeconds)}
            </span>
          </div>
        )}

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 tabular-nums">
            <span>Tiến độ hoàn thành</span>
            <span className="text-slate-800">{progressPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0284C7] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Segmented Filter Controls */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 text-[11px] font-extrabold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`flex-1 py-1.5 px-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              activeFilter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unanswered')}
            className={`flex-1 py-1.5 px-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
              activeFilter === 'unanswered'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Chưa ({counts.unanswered})
          </button>
          {isExamMode ? (
            <button
              type="button"
              onClick={() => setFilter('flagged')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeFilter === 'flagged'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cờ ({counts.flagged})
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFilter('wrong')}
              className={`flex-1 py-1.5 px-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                activeFilter === 'wrong'
                  ? 'bg-white text-rose-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sai ({counts.wrong})
            </button>
          )}
        </div>

        {/* 1-Click Jump to Next Unanswered */}
        {nextUnansweredIndex >= 0 && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onSelectIndex(nextUnansweredIndex);
            }}
            className="w-full min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-extrabold inline-flex items-center justify-between gap-2 cursor-pointer transition-colors"
          >
            <span className="truncate">Tới câu chưa làm tiếp (Câu {nextUnansweredIndex + 1})</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>

      {/* Scrollable Question Number Grid (Unified 5-col grid when mixed/filtered; sectioned when cleanly ordered by skill) */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5">
        {filteredSlots.length === 0 ? (
          <div className="py-8 text-center text-xs font-semibold text-slate-500">
            {activeFilter === 'unanswered'
              ? 'Tuyệt vời! Không còn câu nào chưa làm.'
              : activeFilter === 'flagged'
                ? 'Chưa có câu nào được đánh dấu xem lại.'
                : 'Chưa có câu nào bị sai.'}
          </div>
        ) : showGroupHeaders ? (
          groupedSections.map((group) => (
            <div key={group.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-500">
                <span>{group.label}</span>
                <span className="tabular-nums">
                  Câu {group.items[0].idx + 1}
                  {group.items.length > 1 ? `–${group.items[group.items.length - 1].idx + 1}` : ''}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {group.items.map(renderSlotButton)}
              </div>
            </div>
          ))
        ) : (
          <div className="grid grid-cols-5 gap-2">
            {filteredSlots.map(renderSlotButton)}
          </div>
        )}
      </div>

      {/* Footer Legend + Direct Submit Button (Exam Mode) */}
      <div className="px-4 py-3 border-t border-slate-200/80 space-y-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500">
          {isExamMode ? (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-[#0284C7]" />
                Đã làm
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-amber-400" />
                Đánh dấu
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded border border-slate-300 bg-slate-50" />
                Chưa làm
              </span>
            </>
          ) : (
            <>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                Đúng
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                Sai
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded border border-slate-300 bg-slate-50" />
                Chưa làm
              </span>
            </>
          )}
        </div>

        {isExamMode && onSubmitExam && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onSubmitExam();
            }}
            className="btn-3d btn-3d-green w-full min-h-[42px] px-4 py-2 text-sm"
          >
            <Send className="w-4 h-4" />
            <span>Nộp bài ({counts.answered}/{counts.total})</span>
          </button>
        )}
      </div>
    </div>
  );
};

/**
 * Compact numbered strip for short Practice sessions (<= 15 questions),
 * replacing unnumbered thin bars with clear tappable numbered chips.
 */
interface ShortNumberedProgressStripProps {
  questionOrder: string[];
  currentIndex: number;
  checkedResults: ActivePracticeSession['checkedResults'];
  onSelectIndex: (idx: number) => void;
}

export const ShortNumberedProgressStrip: React.FC<ShortNumberedProgressStripProps> = ({
  questionOrder,
  currentIndex,
  checkedResults,
  onSelectIndex,
}) => {
  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
      role="navigation"
      aria-label="Danh sách số câu hỏi"
    >
      {questionOrder.map((qid, idx) => {
        const res = checkedResults[qid];
        const isCurrent = idx === currentIndex;
        let cls =
          'bg-white border-slate-200 text-slate-600 hover:border-sky-300 hover:text-[#0369A1]';
        if (res?.isCorrect) {
          cls = 'bg-emerald-500 border-emerald-600 text-white';
        } else if (res?.isSelfReview) {
          cls = 'bg-amber-400 border-amber-500 text-amber-950';
        } else if (res && !res.isCorrect) {
          cls = 'bg-rose-500 border-rose-600 text-white';
        } else if (isCurrent) {
          cls = 'bg-[#0284C7] border-[#0369A1] text-white';
        }

        return (
          <button
            key={qid}
            type="button"
            onClick={() => {
              soundService.playClick();
              onSelectIndex(idx);
            }}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Chuyển đến câu ${idx + 1}`}
            className={`min-w-[34px] h-8 flex-1 max-w-[48px] rounded-xl border-2 text-xs font-extrabold tabular-nums inline-flex items-center justify-center gap-0.5 transition-all cursor-pointer shrink-0 ${cls} ${
              isCurrent ? 'ring-2 ring-offset-1 ring-slate-900' : ''
            }`}
          >
            <span>{idx + 1}</span>
            {res?.isCorrect && <Check className="w-3 h-3 shrink-0 hidden sm:inline" />}
          </button>
        );
      })}
    </div>
  );
};
