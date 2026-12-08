import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Play,
  RotateCcw,
  Shuffle,
  Star,
} from 'lucide-react';
import type { AppRoute, PartMeta, QuestionType } from '../types/curriculum';
import { OFFICIAL_PARTS } from '../data/parts';
import {
  APPROVED_OFFICIAL_QUESTIONS,
  getApprovedQuestionsByPart,
  getReviewQuestionsByPart,
  NEEDS_REVIEW_OFFICIAL_QUESTIONS,
  OFFICIAL_EXAMPLES,
} from '../data/officialQuestions';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

interface OfficialReviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

type FilterMode = 'all' | 'approved' | 'review' | 'in-progress' | 'completed';

const QUESTION_TYPE_VI: Record<QuestionType, string> = {
  LetterReorder: 'Ghép chữ cái',
  WordReorder: 'Sắp xếp câu',
  MultipleChoice: 'Trắc nghiệm',
  MultipleAcceptedChoice: 'Trắc nghiệm mở',
  ClockReading: 'Đọc đồng hồ',
  ClockSetting: 'Kéo kim đồng hồ',
  ImageCompletion: 'Nhìn tranh hoàn thành',
  ImageNumbering: 'Đánh số tranh',
  Matching: 'Đọc và nối cặp',
  ReadingTrueFalse: 'Đọc hiểu Đúng/Sai',
  ReadingComprehension: 'Đọc hiểu trả lời',
  MultipleBlanks: 'Điền nhiều chỗ trống',
  WordBankCompletion: 'Điền từ vào đoạn văn',
  FillMissingLetters: 'Điền chữ cái',
  FillBlank: 'Điền từ',
  WordForm: 'Chia dạng từ',
  ErrorCorrection: 'Tìm và sửa lỗi',
  Translation: 'Dịch câu',
  TrueFalse: 'Chọn Đúng/Sai',
  ListeningChoice: 'Nghe chọn đáp án',
  ListeningNumbering: 'Nghe đánh số',
  ListeningDictation: 'Nghe chép chính tả',
  SpeakingPractice: 'Luyện nói',
};

export const OfficialReviewPage: React.FC<OfficialReviewPageProps> = ({ onNavigate }) => {
  const { progress } = useGame();
  const [filter, setFilter] = useState<FilterMode>('all');
  const [shuffleMode, setShuffleMode] = useState(false);

  const approvedPartsCount = useMemo(
    () => OFFICIAL_PARTS.filter((p) => p.importPhase === 'PHASE_2_COMPLETE').length,
    []
  );
  const reviewPartsCount = useMemo(
    () => OFFICIAL_PARTS.filter((p) => p.importPhase === 'PHASE_2_NEEDS_REVIEW').length,
    []
  );

  const filteredParts = useMemo(() => {
    return OFFICIAL_PARTS.filter((part) => {
      const prog = progress.partProgress[part.partNumber];
      const active = progress.activeSessions[`part-${part.partNumber}`];
      if (filter === 'approved') return part.importPhase === 'PHASE_2_COMPLETE';
      if (filter === 'review') return Boolean(part.hasSourceAnomaly);
      if (filter === 'in-progress') return Boolean(active) || (prog && prog.status === 'IN_PROGRESS');
      if (filter === 'completed') return prog?.status === 'COMPLETED';
      return true;
    });
  }, [filter, progress.partProgress, progress.activeSessions]);

  const startPart = (
    part: PartMeta,
    mode: 'start' | 'continue' | 'restart' | 'mistakes' | 'review-only'
  ) => {
    const approved = getApprovedQuestionsByPart(part.partNumber);
    const reviewOnly = getReviewQuestionsByPart(part.partNumber);

    let questionIds: string[] = [];
    let sessionKey = `part-${part.partNumber}`;
    let subtitle = `${part.vietnameseTitle} (${part.sourcePage})`;

    if (mode === 'review-only' || approved.length === 0) {
      questionIds = reviewOnly.map((q) => q.id);
      sessionKey = `part-${part.partNumber}-review`;
      subtitle = `${part.vietnameseTitle} · Chế độ tự đối chiếu (${part.sourcePage})`;
    } else if (mode === 'mistakes') {
      const prog = progress.partProgress[part.partNumber];
      questionIds = (prog?.wrongIds || []).filter((id) => approved.some((q) => q.id === id));
      sessionKey = `part-${part.partNumber}-mistakes`;
    } else {
      questionIds = approved.map((q) => q.id);
    }

    if (questionIds.length === 0) return;

    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey,
      title: `Phần ${part.partNumber}: ${part.title}`,
      subtitle,
      sourceMode: mode === 'mistakes' ? 'MISTAKES' : 'PART',
      partNumber: part.partNumber,
      questionIds,
      forceRestart: mode === 'restart' || mode === 'mistakes',
      shuffleQuestions: mode !== 'continue' && mode !== 'review-only' && shuffleMode && part.allowShuffle,
      returnTo: 'official-review',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      {/* Header & Summary */}
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="text-base font-bold text-[#0284C7] hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-900">
            Đề cương chính thức – Trọn bộ 25 Phần
          </h1>
          <p className="text-base text-slate-600 font-semibold leading-relaxed">
            Nguồn chuẩn: Đề cương Tiếng Anh 4 HK1 (Trang 3–18) · Giữ nguyên thứ tự, dạng bài và lời giải gốc.
          </p>
        </div>

        {/* Official Outline Summary */}
        <div className="quest-card px-6 py-4 flex flex-wrap items-center gap-6">
          <div>
            <div className="text-sm font-bold text-slate-500">Câu hỏi chuẩn</div>
            <div className="text-xl font-display font-extrabold text-[#0284C7] tabular-nums">
              {APPROVED_OFFICIAL_QUESTIONS.length} câu (+{OFFICIAL_EXAMPLES.length} mẫu)
            </div>
          </div>
          <div className="h-9 w-px bg-slate-200 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-slate-500">Đề cương HK1</div>
            <div className="text-xl font-display font-extrabold text-emerald-600 tabular-nums">
              25 / 25 Phần
            </div>
          </div>
          <div className="h-9 w-px bg-slate-200 hidden sm:block" />
          <div>
            <div className="text-sm font-bold text-slate-500">Tự đối chiếu</div>
            <div className="text-xl font-display font-extrabold text-amber-600 tabular-nums">
              {NEEDS_REVIEW_OFFICIAL_QUESTIONS.length} mục ({reviewPartsCount} phần + P7 câu 9)
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar: Filters + Shuffle toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border-2 border-slate-200">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'Tất cả 25 phần' },
              { id: 'approved', label: `Sẵn sàng chấm điểm (${approvedPartsCount})` },
              {
                id: 'review',
                label: `Có lưu ý nguồn (${OFFICIAL_PARTS.filter((p) => p.hasSourceAnomaly).length})`,
              },
              { id: 'in-progress', label: 'Đang làm' },
              { id: 'completed', label: 'Hoàn thành' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundService.playClick();
                setFilter(tab.id);
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setShuffleMode((v) => !v);
          }}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 border-2 transition-colors whitespace-nowrap cursor-pointer ${
            shuffleMode
              ? 'bg-purple-50 border-[#7C3AED] text-[#7C3AED]'
              : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
          }`}
          title="Áp dụng khi bắt đầu mới hoặc luyện lại (tự động giữ nguyên thứ tự bài đọc hiểu, nối cặp và điền khung từ)"
        >
          <Shuffle className="w-4 h-4" />
          {shuffleMode ? 'Thứ tự: Trộn câu hợp lệ' : 'Thứ tự: Theo đề gốc'}
        </button>
      </div>

      {/* 25 Parts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredParts.map((part) => {
          const approvedQuestions = getApprovedQuestionsByPart(part.partNumber);
          const reviewQuestions = getReviewQuestionsByPart(part.partNumber);
          const isReviewOnlyPart = approvedQuestions.length === 0 && reviewQuestions.length > 0;
          const importedCount = isReviewOnlyPart ? reviewQuestions.length : approvedQuestions.length;

          const prog = progress.partProgress[part.partNumber];
          const sessionKey = isReviewOnlyPart ? `part-${part.partNumber}-review` : `part-${part.partNumber}`;
          const activeSession = progress.activeSessions[sessionKey];

          const answeredCount = prog?.answeredIds.length || 0;
          const correctCount = prog?.correctIds.length || 0;
          const wrongCount = prog?.wrongIds.length || 0;
          const progressPct =
            !isReviewOnlyPart && importedCount > 0
              ? Math.min(100, Math.round((answeredCount / importedCount) * 100))
              : 0;

          const statusLabel = isReviewOnlyPart
            ? 'Tự đối chiếu'
            : prog?.status === 'COMPLETED'
              ? 'Hoàn thành'
              : activeSession || answeredCount > 0
                ? 'Đang làm'
                : 'Sẵn sàng';

          const statusColor = isReviewOnlyPart
            ? 'text-amber-700'
            : prog?.status === 'COMPLETED'
              ? 'text-emerald-600'
              : activeSession || answeredCount > 0
                ? 'text-amber-600'
                : 'text-[#0284C7]';

          const typeLabelVi = QUESTION_TYPE_VI[part.primaryQuestionType] || part.primaryQuestionType;

          return (
            <div
              key={part.partNumber}
              className={`quest-card p-6 flex flex-col justify-between gap-5 ${
                isReviewOnlyPart ? 'border-amber-300 bg-amber-50/20' : ''
              }`}
            >
              <div className="space-y-3.5">
                {/* Quiet metadata top row */}
                <div className="flex items-center justify-between gap-2 text-sm font-bold">
                  <span className="text-slate-500">
                    Phần {part.partNumber} · {part.sourcePage} · {typeLabelVi}
                  </span>
                  <span className={`flex items-center gap-1 shrink-0 ${statusColor}`}>
                    {prog?.status === 'COMPLETED' && !isReviewOnlyPart && <CheckCircle2 className="w-4 h-4" />}
                    {isReviewOnlyPart && <AlertTriangle className="w-4 h-4" />}
                    {statusLabel}
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h2 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                    Phần {part.partNumber}: {part.title}
                  </h2>
                  <p className="text-base font-semibold text-slate-600 mt-1 leading-relaxed">
                    {part.vietnameseTitle}
                  </p>
                </div>

                {/* Stars & Score */}
                {!isReviewOnlyPart ? (
                  <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-600 tabular-nums">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            (prog?.stars || 0) >= n
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-200 fill-slate-100'
                          }`}
                        />
                      ))}
                      <span className="ml-1.5">
                        Cao nhất: <strong>{prog?.bestScorePercent || 0}%</strong>
                      </span>
                    </div>
                    <span>Lần luyện: {prog?.attemptsCount || 0}</span>
                  </div>
                ) : (
                  <div className="text-sm font-bold text-amber-800">
                    Luyện tập mở — Không tính điểm chuẩn hay ghi vào Sổ tay câu sai
                  </div>
                )}

                {/* Progress bar + exact counters */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-bold text-slate-600 tabular-nums">
                    <span>
                      {part.partNumber === 12
                        ? '1 bảng nối (5 cặp)'
                        : part.partNumber === 22
                          ? '1 bảng đánh số (16 tranh)'
                          : `Số câu: ${importedCount}/${part.totalSourceQuestions}`}
                      {part.exampleCount > 0 ? ` (+${part.exampleCount} mẫu)` : ''}
                    </span>
                    {!isReviewOnlyPart && (
                      <span>
                        Đúng {correctCount} · Sai {wrongCount}
                      </span>
                    )}
                  </div>
                  {!isReviewOnlyPart && (
                    <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          prog?.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-[#38BDF8]'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Source Anomaly notice */}
                {part.hasSourceAnomaly && part.anomalyNoteVi && (
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm font-semibold text-amber-900 flex items-start gap-2.5 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-1" />
                    <span>{part.anomalyNoteVi}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-slate-100">
                {isReviewOnlyPart ? (
                  <button
                    type="button"
                    onClick={() => startPart(part, 'review-only')}
                    className="btn-3d btn-3d-orange flex-1 px-4 py-2.5 text-sm whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" />
                    {activeSession ? 'Tiếp tục tự đối chiếu' : 'Luyện tự đối chiếu'}
                  </button>
                ) : (
                  <>
                    {activeSession ? (
                      <button
                        type="button"
                        onClick={() => startPart(part, 'continue')}
                        className="btn-3d btn-3d-green flex-1 px-4 py-2.5 text-sm whitespace-nowrap"
                      >
                        <Play className="w-4 h-4" />
                        Tiếp tục luyện
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startPart(part, 'start')}
                        className="btn-3d btn-3d-sky flex-1 px-4 py-2.5 text-sm whitespace-nowrap"
                      >
                        <Play className="w-4 h-4" />
                        {prog?.status === 'COMPLETED' ? 'Luyện tiếp' : 'Bắt đầu'}
                      </button>
                    )}

                    {(activeSession || answeredCount > 0) && (
                      <button
                        type="button"
                        onClick={() => startPart(part, 'restart')}
                        className="btn-3d btn-3d-surface px-3.5 py-2.5 text-sm whitespace-nowrap"
                        title="Luyện lại từ đầu"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Luyện lại
                      </button>
                    )}

                    {wrongCount > 0 && (
                      <button
                        type="button"
                        onClick={() => startPart(part, 'mistakes')}
                        className="btn-3d btn-3d-orange px-3.5 py-2.5 text-sm whitespace-nowrap"
                      >
                        Luyện {wrongCount} câu sai
                      </button>
                    )}

                    {reviewQuestions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startPart(part, 'review-only')}
                        className="btn-3d btn-3d-surface px-3.5 py-2.5 text-sm text-amber-800 whitespace-nowrap"
                        title="Xem câu tự đối chiếu riêng"
                      >
                        Xem câu #{reviewQuestions[0].originalQuestionNumber} (tự đối chiếu)
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
