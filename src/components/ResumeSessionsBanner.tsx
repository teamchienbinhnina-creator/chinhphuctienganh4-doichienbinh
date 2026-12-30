import React, { useMemo } from 'react';
import { Clock, Play, RotateCcw, X } from 'lucide-react';
import {
  getQuestionGrade,
  type ActivePracticeSession,
  type AppRoute,
} from '../types/curriculum';
import { getAnyQuestionById } from '../data/questionLookup';
import { hasValidAnswer } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { questionOverlayStore } from '../services/questionOverlayStore';
import { soundService } from '../services/soundService';

interface ResumeSessionsBannerProps {
  sourceModes: Array<'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED'>;
  returnTo: 'official-review' | 'extended-practice' | 'skill-training';
  onNavigate: (route: AppRoute) => void;
  maxItems?: number;
}

function formatRelativeTimeVi(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'vừa xong';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

function formatRemainingExamVi(deadlineAt?: number): string | null {
  if (!deadlineAt) return null;
  const leftSec = Math.ceil((deadlineAt - Date.now()) / 1000);
  if (leftSec <= 0) return 'Đã hết giờ (bấm để chấm bài)';
  const mins = Math.floor(leftSec / 60);
  const secs = leftSec % 60;
  return `Còn ${mins}:${String(secs).padStart(2, '0')}`;
}

export const ResumeSessionsBanner: React.FC<ResumeSessionsBannerProps> = ({
  sourceModes,
  returnTo,
  onNavigate,
  maxItems = 2,
}) => {
  const { progress, clearActiveSession } = useGame();
  const { isUnitVisible } = useAdmin();
  const { activeGrade } = useGrade();

  const items = useMemo(() => {
    const modeSet = new Set(sourceModes);
    const list: Array<{
      session: ActivePracticeSession;
      validIds: string[];
      answeredCount: number;
      currentStep: number;
      percent: number;
      examRemainingLabel: string | null;
    }> = [];

    for (const s of Object.values(progress.activeSessions || {})) {
      if (!s || !modeSet.has(s.sourceMode)) continue;
      if (!Array.isArray(s.questionOrder) || s.questionOrder.length === 0) continue;

      const validIds = s.questionOrder.filter((id) => {
        if (questionOverlayStore.isHidden(id)) return false;
        const q = getAnyQuestionById(id);
        return Boolean(q && isUnitVisible(q.unitId));
      });
      if (validIds.length === 0) continue;

      const firstQ = getAnyQuestionById(validIds[0]);
      if (!firstQ || getQuestionGrade(firstQ) !== activeGrade) continue;

      const isTimed = Boolean(s.examMode);
      let answeredCount = 0;
      if (isTimed) {
        for (const qid of validIds) {
          const q = getAnyQuestionById(qid);
          if (q && hasValidAnswer(q, s.draftAnswers?.[qid])) {
            answeredCount += 1;
          }
        }
      } else {
        for (const qid of validIds) {
          if (s.checkedResults?.[qid]) {
            answeredCount += 1;
          }
        }
        // Skip sessions already 100% checked
        if (answeredCount >= validIds.length) continue;
      }

      const hasAnyProgress =
        answeredCount > 0 ||
        s.currentIndex > 0 ||
        Object.keys(s.draftAnswers || {}).length > 0 ||
        isTimed;
      if (!hasAnyProgress) continue;

      const currentStep = Math.min(validIds.length, Math.max(1, (s.currentIndex || 0) + 1));
      const percent = Math.round((answeredCount / Math.max(1, validIds.length)) * 100);
      list.push({
        session: s,
        validIds,
        answeredCount,
        currentStep,
        percent,
        examRemainingLabel: isTimed ? formatRemainingExamVi(s.examDeadlineAt) : null,
      });
    }

    return list
      .sort((a, b) => (b.session.updatedAt || 0) - (a.session.updatedAt || 0))
      .slice(0, maxItems);
  }, [progress.activeSessions, sourceModes, isUnitVisible, activeGrade, maxItems]);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Tiếp tục bài đang làm dở"
      className="rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50/70 to-amber-50/60 border-2 border-sky-200 p-3.5 sm:p-4 space-y-2.5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-display font-extrabold text-[#0369A1]">
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Tiếp tục bài đang làm dở ({items.length})</span>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 hidden sm:inline">
          Hệ thống tự lưu vị trí câu &amp; đáp án em đã chọn
        </span>
      </div>

      <div className="space-y-2">
        {items.map(({ session: s, validIds, answeredCount, currentStep, percent, examRemainingLabel }) => (
          <div
            key={s.sessionKey}
            className="rounded-xl bg-white/95 border border-sky-200/90 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {s.examMode && (
                  <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-[11px] font-extrabold inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Thi thử bấm giờ
                  </span>
                )}
                <span className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
                  {s.title}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-semibold text-slate-600 tabular-nums">
                <span>
                  Đang ở <strong>Câu {currentStep}/{validIds.length}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  Đã làm <strong className="text-[#0284C7]">{answeredCount}/{validIds.length}</strong> ({percent}%)
                </span>
                {examRemainingLabel && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-amber-800 font-bold">{examRemainingLabel}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-400">{formatRelativeTimeVi(s.updatedAt)}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onNavigate({
                    page: 'practice',
                    sessionKey: s.sessionKey,
                    title: s.title,
                    subtitle: 'Tiếp tục từ chỗ đang làm dở',
                    sourceMode: s.sourceMode,
                    partNumber: s.partNumber,
                    questionIds: validIds,
                    forceRestart: false,
                    shuffleQuestions: false,
                    examMode: s.examMode,
                    timeLimitMinutes: s.timeLimitMinutes,
                    returnTo,
                  });
                }}
                className="btn-3d btn-3d-sky min-h-[40px] flex-1 sm:flex-none px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Tiếp tục làm ngay</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  clearActiveSession(s.sessionKey);
                }}
                title="Bỏ lưu bài đang làm dở này"
                aria-label={`Bỏ lưu bài ${s.title}`}
                className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-400 hover:text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
