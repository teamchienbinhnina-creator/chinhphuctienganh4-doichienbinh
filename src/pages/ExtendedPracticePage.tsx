import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Filter,
  Play,
  Shuffle,
  Sparkles,
  Target,
} from 'lucide-react';
import type { AppRoute, DifficultyLevel, QuestionType } from '../types/curriculum';
import {
  APPROVED_EXTENDED_QUESTIONS,
  EXTENDED_BANK_STATUS,
  getSimilarExtendedQuestions,
} from '../data/extendedQuestions';
import { getAnyQuestionById } from '../data/questionLookup';
import { UNITS_DATA } from '../data/units';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';

interface ExtendedPracticePageProps {
  initialUnitId?: string;
  initialDifficulty?: DifficultyLevel;
  onNavigate: (route: AppRoute) => void;
}

type TypeGroupId =
  | 'all'
  | 'phonics-mcq'
  | 'reorder'
  | 'reading'
  | 'clock'
  | 'matching'
  | 'fill-wordform'
  | 'challenge';

type LearningStatusFilter = 'all' | 'unseen' | 'mistake' | 'mastered';

const TYPE_GROUPS: Array<{ id: TypeGroupId; label: string; types: QuestionType[] }> = [
  { id: 'all', label: 'Tất cả dạng bài', types: [] },
  { id: 'phonics-mcq', label: 'Phonics & Trắc nghiệm', types: ['MultipleChoice', 'MultipleAcceptedChoice'] },
  { id: 'reorder', label: 'Sắp xếp chữ & câu', types: ['LetterReorder', 'WordReorder'] },
  {
    id: 'reading',
    label: 'Đọc hiểu SGK',
    types: ['ReadingTrueFalse', 'ReadingComprehension', 'MultipleBlanks', 'WordBankCompletion'],
  },
  { id: 'clock', label: 'Đọc & Kéo đồng hồ', types: ['ClockReading', 'ClockSetting'] },
  { id: 'matching', label: 'Đọc và nối cặp', types: ['Matching'] },
  { id: 'fill-wordform', label: 'Điền chữ, từ & Dạng từ', types: ['FillMissingLetters', 'FillBlank', 'WordForm'] },
  { id: 'challenge', label: 'Sửa lỗi & Dịch câu', types: ['ErrorCorrection', 'Translation'] },
];

const DIFFICULTY_OPTIONS: Array<{ id: 'all' | DifficultyLevel; label: string; sub: string }> = [
  { id: 'all', label: 'Tất cả độ khó', sub: 'Level 1–3' },
  { id: 1, label: 'Level 1 · Foundation', sub: 'Nhận biết & từ vựng' },
  { id: 2, label: 'Level 2 · Practice', sub: 'Vận dụng & đọc hiểu' },
  { id: 3, label: 'Level 3 · Challenge', sub: 'Sửa lỗi & viết câu' },
];

export const ExtendedPracticePage: React.FC<ExtendedPracticePageProps> = ({
  initialUnitId,
  initialDifficulty,
  onNavigate,
}) => {
  const { progress } = useGame();
  const [unitFilter, setUnitFilter] = useState<string>(initialUnitId || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>(
    initialDifficulty || 'all'
  );
  const [typeGroup, setTypeGroup] = useState<TypeGroupId>('all');
  const [statusFilter, setStatusFilter] = useState<LearningStatusFilter>('all');
  const [shuffleEnabled, setShuffleEnabled] = useState(false);

  const extendedAttemptMap = useMemo(() => {
    const seen = new Set<string>();
    const mastered = new Set<string>();
    progress.attemptsHistory.forEach((a) => {
      if (a.sourceType === 'EXTENDED_PRACTICE') {
        seen.add(a.questionId);
        if (a.isCorrect) mastered.add(a.questionId);
      }
    });
    return { seen, mastered };
  }, [progress.attemptsHistory]);

  const filteredQuestions = useMemo(() => {
    const groupDef = TYPE_GROUPS.find((g) => g.id === typeGroup);
    return APPROVED_EXTENDED_QUESTIONS.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (groupDef && groupDef.types.length > 0 && !groupDef.types.includes(q.questionType)) {
        return false;
      }
      if (statusFilter === 'unseen' && extendedAttemptMap.seen.has(q.id)) return false;
      if (statusFilter === 'mastered' && !extendedAttemptMap.mastered.has(q.id)) return false;
      if (statusFilter === 'mistake') {
        const m = progress.mistakes[q.id];
        if (!m || m.resolved) return false;
      }
      return true;
    });
  }, [
    unitFilter,
    difficultyFilter,
    typeGroup,
    statusFilter,
    extendedAttemptMap,
    progress.mistakes,
  ]);

  // Adaptive non-forcing recommendation based on unresolved mistakes across Official or Extended
  const adaptiveRecommendation = useMemo(() => {
    const unresolvedMistakeQuestions = Object.values(progress.mistakes)
      .filter((m) => !m.resolved)
      .map((m) => getAnyQuestionById(m.questionId))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    if (unresolvedMistakeQuestions.length === 0) return null;

    const similar = getSimilarExtendedQuestions(
      unresolvedMistakeQuestions,
      Array.from(extendedAttemptMap.mastered),
      5
    );
    if (similar.length === 0) return null;

    const unitNames = Array.from(
      new Set(
        unresolvedMistakeQuestions.map((q) => {
          const u = UNITS_DATA.find((x) => x.id === q.unitId);
          return u ? `Unit ${u.number}` : 'Review';
        })
      )
    ).slice(0, 3);

    return {
      questions: similar,
      unitSummary: unitNames.join(', '),
    };
  }, [progress.mistakes, extendedAttemptMap.mastered]);

  const unitCards = useMemo(() => {
    const items = [
      ...UNITS_DATA.map((u) => ({
        id: u.id,
        label: `Unit ${u.number}`,
        title: u.title,
        subtitle: u.islandName,
        accent: u.accentColor,
      })),
      {
        id: 'review',
        label: 'Review 1 & 2',
        title: 'Tổng ôn SGK Tập 1',
        subtitle: 'SGK tr. 40–43 & 74–77',
        accent: '#7C3AED',
      },
    ];

    return items.map((item) => {
      const qs = APPROVED_EXTENDED_QUESTIONS.filter((q) => q.unitId === item.id);
      const masteredCount = qs.filter((q) => extendedAttemptMap.mastered.has(q.id)).length;
      return {
        ...item,
        questions: qs,
        masteredCount,
      };
    });
  }, [extendedAttemptMap.mastered]);

  const startFilteredSession = () => {
    if (filteredQuestions.length === 0) return;
    soundService.playClick();
    const hasReading = filteredQuestions.some((q) => Boolean(q.passageId));
    onNavigate({
      page: 'practice',
      sessionKey: `ext-filter-${unitFilter}-${difficultyFilter}-${typeGroup}-${statusFilter}`,
      title:
        unitFilter === 'all'
          ? 'Luyện mở rộng SGK Global Success 4'
          : unitFilter === 'review'
            ? 'Luyện mở rộng: Review 1 & 2 (SGK)'
            : `Luyện mở rộng: ${UNITS_DATA.find((u) => u.id === unitFilter)?.title || unitFilter}`,
      subtitle: `Ngân hàng SGK mở rộng · ${filteredQuestions.length} câu đã chọn`,
      sourceMode: 'EXTENDED',
      questionIds: filteredQuestions.map((q) => q.id),
      forceRestart: true,
      shuffleQuestions: shuffleEnabled && !hasReading,
      returnTo: 'extended-practice',
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      {/* Header */}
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
            Luyện Tập Mở Rộng – SGK Global Success 4
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-3xl">
            Ngân hàng câu hỏi chuẩn hóa trực tiếp từ 83 trang SGK Tiếng Anh 4 Tập 1 (Phonics, Bài đọc, Đồng hồ, Nối câu, Sửa lỗi, Dịch câu). Tách biệt hoàn toàn với Đề cương 25 Part.
          </p>
        </div>

        <div className="text-left sm:text-right text-xs font-bold text-slate-600 tabular-nums space-y-0.5">
          <div className="text-[#7C3AED] font-extrabold text-sm">
            {EXTENDED_BANK_STATUS.totalApproved} câu APPROVED · {EXTENDED_BANK_STATUS.totalPassages} bài đọc SGK
          </div>
          <div>
            Đã thành thạo {extendedAttemptMap.mastered.size}/{EXTENDED_BANK_STATUS.totalApproved} câu · Mục tiêu dài hạn {EXTENDED_BANK_STATUS.targetGoal} câu
          </div>
        </div>
      </div>

      {/* Adaptive Learning Suggestion (only shown if student has unresolved mistakes, never forces) */}
      {adaptiveRecommendation && (
        <section className="p-5 rounded-2xl bg-gradient-to-r from-purple-50 to-sky-50 border-2 border-purple-200 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs font-extrabold text-[#7C3AED] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              GỢI Ý LUYỆN THÍCH ỨNG (ADAPTIVE PRACTICE)
            </div>
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
              Củng cố nhanh {adaptiveRecommendation.questions.length} câu tương tự cho {adaptiveRecommendation.unitSummary}
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Dựa trên các câu đang nằm trong Sổ tay câu sai của bạn, hệ thống chọn sẵn các câu SGK cùng chủ điểm để bạn luyện chắc hơn.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({
                page: 'practice',
                sessionKey: `ext-adaptive-${Date.now()}`,
                title: `Luyện thích ứng: ${adaptiveRecommendation.unitSummary}`,
                subtitle: `${adaptiveRecommendation.questions.length} câu SGK tương tự các câu cần ôn`,
                sourceMode: 'EXTENDED',
                questionIds: adaptiveRecommendation.questions.map((q) => q.id),
                forceRestart: true,
                shuffleQuestions: false,
                returnTo: 'extended-practice',
              });
            }}
            className="btn-3d btn-3d-purple px-5 py-3 text-sm sm:text-base whitespace-nowrap"
          >
            <Target className="w-4 h-4" />
            Luyện ngay {adaptiveRecommendation.questions.length} câu gợi ý
          </button>
        </section>
      )}

      {/* Filter & Launch Control Deck */}
      <section className="quest-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 font-display font-extrabold text-xl text-slate-900">
            <Filter className="w-5 h-5 text-[#0284C7]" />
            <span>Bộ lọc luyện tập thông minh</span>
          </div>
          <div className="text-sm font-extrabold text-[#0284C7] tabular-nums">
            Tìm thấy {filteredQuestions.length} câu phù hợp
          </div>
        </div>

        {/* Row 1: Unit selector */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-500">1. Chọn Unit / Review</div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setUnitFilter('all');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                unitFilter === 'all'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              Tất cả ({APPROVED_EXTENDED_QUESTIONS.length})
            </button>
            {UNITS_DATA.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setUnitFilter(u.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                  unitFilter === u.id
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                }`}
              >
                Unit {u.number}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setUnitFilter('review');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                unitFilter === 'review'
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
              }`}
            >
              Review 1 & 2
            </button>
          </div>
        </div>

        {/* Row 2: Difficulty + Type + Learning Status */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">2. Độ khó (Level 1 – Level 3)</div>
            <div className="grid grid-cols-2 gap-1.5">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={String(opt.id)}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setDifficultyFilter(opt.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-left border-2 transition-colors cursor-pointer ${
                    difficultyFilter === opt.id
                      ? 'bg-purple-50 border-[#7C3AED] text-[#5B21B6]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  <div className="text-xs font-extrabold whitespace-nowrap">{opt.label}</div>
                  <div className="text-[11px] font-semibold opacity-80 truncate">{opt.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">3. Nhóm dạng bài tương tác</div>
            <div className="flex flex-wrap gap-1.5">
              {TYPE_GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setTypeGroup(g.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                    typeGroup === g.id
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">4. Trạng thái học tập</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'all', label: 'Tất cả câu' },
                  { id: 'unseen', label: 'Chưa từng làm' },
                  { id: 'mistake', label: 'Đang cần ôn sai' },
                  { id: 'mastered', label: 'Đã thành thạo' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setStatusFilter(s.id);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                    statusFilter === s.id
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={shuffleEnabled}
              onChange={(e) => setShuffleEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#7C3AED]"
            />
            <Shuffle className="w-4 h-4 text-[#7C3AED]" />
            <span>Trộn thứ tự câu (tự giữ nguyên thứ tự cho câu đọc hiểu chung đoạn văn)</span>
          </label>

          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={startFilteredSession}
            className="btn-3d btn-3d-green px-7 py-3 text-base whitespace-nowrap"
          >
            <Play className="w-5 h-5" />
            {filteredQuestions.length > 0
              ? `Bắt đầu luyện (${filteredQuestions.length} câu)`
              : 'Không có câu phù hợp bộ lọc'}
          </button>
        </div>
      </section>

      {/* Unit-by-Unit Extended Practice Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
              <Compass className="w-6 h-6 text-[#7C3AED]" />
              Luyện nhanh theo từng Unit & Review (SGK Tập 1)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Mỗi Unit gồm đủ 3 mức độ (Foundation · Practice · Challenge), bài Phonics Lesson 3 và bài đọc hiểu SGK.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unitCards.map((card) => {
            const pct =
              card.questions.length > 0
                ? Math.round((card.masteredCount / card.questions.length) * 100)
                : 0;
            const hasSession = Boolean(progress.activeSessions[`ext-unit-${card.id}`]);

            return (
              <div key={card.id} className="quest-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                    <span className="font-extrabold" style={{ color: card.accent }}>
                      {card.label} · {card.subtitle}
                    </span>
                    <span className="tabular-nums">
                      {card.masteredCount}/{card.questions.length} câu đúng
                    </span>
                  </div>

                  <h3 className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                    {card.title}
                  </h3>

                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: card.accent }}
                    />
                  </div>

                  <div className="text-xs font-semibold text-slate-500">
                    Đủ Level 1–3 · Phonics · Bài đọc hiểu · Luyện viết & sửa lỗi
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onNavigate({
                        page: 'practice',
                        sessionKey: `ext-unit-${card.id}`,
                        title: `Mở rộng ${card.label}: ${card.title}`,
                        subtitle: 'Ngân hàng SGK Global Success 4 · 10 câu chuẩn hóa',
                        sourceMode: 'EXTENDED',
                        questionIds: card.questions.map((q) => q.id),
                        forceRestart: false,
                        shuffleQuestions: false,
                        returnTo: 'extended-practice',
                      });
                    }}
                    className="btn-3d btn-3d-sky flex-1 py-2.5 text-sm whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    {hasSession ? 'Tiếp tục luyện' : 'Luyện ngay (10 câu)'}
                  </button>
                  {card.id !== 'review' && (
                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onNavigate({ page: 'vocab-grammar', unitId: card.id });
                      }}
                      className="btn-3d btn-3d-surface px-3 py-2.5 text-xs whitespace-nowrap"
                      title="Mở Sổ từ vựng, IPA & Phonics"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
