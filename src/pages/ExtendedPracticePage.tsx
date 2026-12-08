import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Compass,
  Filter,
  Headphones,
  Layers,
  Play,
  Shuffle,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import type { AppRoute, DifficultyLevel, QuestionType } from '../types/curriculum';
import {
  APPROVED_EXTENDED_QUESTIONS,
  EXTENDED_BANK_STATUS,
  getSimilarExtendedQuestions,
  selectExtendedSessionQuestions,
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
  | 'listening'
  | 'phonics-mcq'
  | 'reorder'
  | 'reading'
  | 'clock'
  | 'matching'
  | 'fill-wordform'
  | 'challenge';

type SkillTopicId =
  | 'all'
  | 'listening'
  | 'phonics'
  | 'vocab-spelling'
  | 'grammar-wordform'
  | 'reading'
  | 'order-matching'
  | 'clock'
  | 'error-translation';

type MasteryFilterId =
  | 'all'
  | 'unseen'
  | 'mistake'
  | 'not-mastered'
  | 'learning'
  | 'mastered';

type SessionSizeOption = 10 | 20 | 30 | 'all';

const TYPE_GROUPS: Array<{ id: TypeGroupId; label: string; types: QuestionType[] }> = [
  { id: 'all', label: 'Tất cả dạng bài', types: [] },
  { id: 'listening', label: 'Luyện Nghe (Listening)', types: ['ListeningChoice', 'ListeningDictation'] },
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

const SKILL_TOPICS: Array<{ id: SkillTopicId; label: string; skills: string[] }> = [
  { id: 'all', label: 'Tất cả chủ điểm', skills: [] },
  { id: 'listening', label: 'Nghe hiểu', skills: ['listening'] },
  { id: 'phonics', label: 'Ngữ âm (Phonics)', skills: ['phonics'] },
  { id: 'vocab-spelling', label: 'Từ vựng & Chính tả', skills: ['vocabulary', 'spelling'] },
  { id: 'grammar-wordform', label: 'Ngữ pháp & Dạng từ', skills: ['grammar', 'word-form', 'word-bank'] },
  { id: 'reading', label: 'Đọc hiểu', skills: ['reading'] },
  { id: 'order-matching', label: 'Ghép câu & Nối cặp', skills: ['sentence-order', 'matching'] },
  { id: 'clock', label: 'Đọc & Kéo giờ', skills: ['clock'] },
  { id: 'error-translation', label: 'Sửa lỗi & Dịch câu', skills: ['error-correction', 'translation'] },
];

const DIFFICULTY_OPTIONS: Array<{ id: 'all' | DifficultyLevel; label: string; sub: string }> = [
  { id: 'all', label: 'Tất cả độ khó', sub: 'Level 1–3' },
  { id: 1, label: 'Level 1 · Foundation', sub: 'Nhận biết & từ vựng' },
  { id: 2, label: 'Level 2 · Practice', sub: 'Vận dụng & đọc hiểu' },
  { id: 3, label: 'Level 3 · Challenge', sub: 'Sửa lỗi & viết câu' },
];

const MASTERY_OPTIONS: Array<{ id: MasteryFilterId; label: string; sub: string }> = [
  { id: 'all', label: 'Tất cả câu', sub: 'Toàn bộ ngân hàng' },
  { id: 'unseen', label: 'Câu chưa làm', sub: 'Chưa từng thử' },
  { id: 'mistake', label: 'Câu đang sai', sub: 'Trong sổ tay lỗi' },
  { id: 'not-mastered', label: 'Chưa thành thạo', sub: '0 lần đúng' },
  { id: 'learning', label: 'Đang củng cố', sub: 'Đúng 1 lần' },
  { id: 'mastered', label: 'Thành thạo vững', sub: 'Đúng ≥ 2 lần' },
];

const SESSION_SIZE_OPTIONS: Array<{ value: SessionSizeOption; label: string }> = [
  { value: 10, label: '10 câu' },
  { value: 20, label: '20 câu' },
  { value: 30, label: '30 câu' },
  { value: 'all', label: 'Tất cả' },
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
  const [skillTopic, setSkillTopic] = useState<SkillTopicId>('all');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilterId>('all');
  const [sessionSize, setSessionSize] = useState<SessionSizeOption>(10);
  const [shuffleEnabled, setShuffleEnabled] = useState(true);
  const [quickMasteryTier, setQuickMasteryTier] = useState<'not-mastered' | 'learning' | 'mastered'>(
    'not-mastered'
  );

  // Per-question attempt & mastery statistics (strictly EXTENDED_PRACTICE only)
  const masteryStats = useMemo(() => {
    const seen = new Set<string>();
    const correctCount: Record<string, number> = {};
    const unresolvedMistakes = new Set<string>();

    progress.attemptsHistory.forEach((a) => {
      if (a.sourceType === 'EXTENDED_PRACTICE') {
        seen.add(a.questionId);
        if (a.isCorrect) {
          correctCount[a.questionId] = (correctCount[a.questionId] || 0) + 1;
        }
      }
    });

    const extendedIdSet = new Set(APPROVED_EXTENDED_QUESTIONS.map((q) => q.id));
    Object.values(progress.mistakes).forEach((m) => {
      if (!m.resolved && extendedIdSet.has(m.questionId)) {
        unresolvedMistakes.add(m.questionId);
      }
    });

    const unseenQuestions = APPROVED_EXTENDED_QUESTIONS.filter((q) => !seen.has(q.id));
    const mistakeQuestions = APPROVED_EXTENDED_QUESTIONS.filter((q) =>
      unresolvedMistakes.has(q.id)
    );
    const notMasteredQuestions = APPROVED_EXTENDED_QUESTIONS.filter(
      (q) => (correctCount[q.id] || 0) === 0 || unresolvedMistakes.has(q.id)
    );
    const learningQuestions = APPROVED_EXTENDED_QUESTIONS.filter(
      (q) => (correctCount[q.id] || 0) === 1 && !unresolvedMistakes.has(q.id)
    );
    const masteredStrongQuestions = APPROVED_EXTENDED_QUESTIONS.filter(
      (q) => (correctCount[q.id] || 0) >= 2 && !unresolvedMistakes.has(q.id)
    );
    const answeredCorrectOnceOrMore = APPROVED_EXTENDED_QUESTIONS.filter(
      (q) => (correctCount[q.id] || 0) >= 1
    );
    const listeningQuestions = APPROVED_EXTENDED_QUESTIONS.filter(
      (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
    );

    return {
      seen,
      correctCount,
      unresolvedMistakes,
      unseenQuestions,
      mistakeQuestions,
      notMasteredQuestions,
      learningQuestions,
      masteredStrongQuestions,
      answeredCorrectOnceOrMore,
      listeningQuestions,
    };
  }, [progress.attemptsHistory, progress.mistakes]);

  const filteredQuestions = useMemo(() => {
    const groupDef = TYPE_GROUPS.find((g) => g.id === typeGroup);
    const skillDef = SKILL_TOPICS.find((s) => s.id === skillTopic);

    return APPROVED_EXTENDED_QUESTIONS.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (groupDef && groupDef.types.length > 0 && !groupDef.types.includes(q.questionType)) {
        return false;
      }
      if (skillDef && skillDef.skills.length > 0 && !skillDef.skills.includes(q.skillId)) {
        return false;
      }

      const cCount = masteryStats.correctCount[q.id] || 0;
      const isMistake = masteryStats.unresolvedMistakes.has(q.id);

      if (masteryFilter === 'unseen' && masteryStats.seen.has(q.id)) return false;
      if (masteryFilter === 'mistake' && !isMistake) return false;
      if (masteryFilter === 'not-mastered' && cCount > 0 && !isMistake) return false;
      if (masteryFilter === 'learning' && (cCount !== 1 || isMistake)) return false;
      if (masteryFilter === 'mastered' && (cCount < 2 || isMistake)) return false;

      return true;
    });
  }, [
    unitFilter,
    difficultyFilter,
    typeGroup,
    skillTopic,
    masteryFilter,
    masteryStats,
  ]);

  const plannedCount =
    sessionSize === 'all'
      ? filteredQuestions.length
      : Math.min(sessionSize, filteredQuestions.length);

  // Adaptive non-forcing recommendation based on unresolved mistakes across Official or Extended
  const adaptiveRecommendation = useMemo(() => {
    const unresolvedMistakeQuestions = Object.values(progress.mistakes)
      .filter((m) => !m.resolved)
      .map((m) => getAnyQuestionById(m.questionId))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    if (unresolvedMistakeQuestions.length === 0) return null;

    const alreadyStrongIds = masteryStats.masteredStrongQuestions.map((q) => q.id);
    const similar = getSimilarExtendedQuestions(unresolvedMistakeQuestions, alreadyStrongIds, 5);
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
  }, [progress.mistakes, masteryStats.masteredStrongQuestions]);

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
      const correctOnceCount = qs.filter((q) => (masteryStats.correctCount[q.id] || 0) >= 1).length;
      const listeningCount = qs.filter(
        (q) => q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation'
      ).length;
      return {
        ...item,
        questions: qs,
        correctOnceCount,
        listeningCount,
      };
    });
  }, [masteryStats.correctCount]);

  const launchPool = (
    pool: typeof APPROVED_EXTENDED_QUESTIONS,
    options: {
      sessionKey: string;
      title: string;
      subtitle: string;
      limit: SessionSizeOption;
      shuffle: boolean;
      forceRestart?: boolean;
    }
  ) => {
    const picked = selectExtendedSessionQuestions(pool, options.limit, options.shuffle);
    if (picked.length === 0) return;
    soundService.playClick();
    onNavigate({
      page: 'practice',
      sessionKey: options.sessionKey,
      title: options.title,
      subtitle: `${options.subtitle} · ${picked.length} câu`,
      sourceMode: 'EXTENDED',
      questionIds: picked.map((q) => q.id),
      forceRestart: options.forceRestart ?? true,
      shuffleQuestions: false, // Already coherently ordered/shuffled by selectExtendedSessionQuestions
      returnTo: 'extended-practice',
    });
  };

  const startFilteredSession = () => {
    if (filteredQuestions.length === 0) return;
    launchPool(filteredQuestions, {
      sessionKey: `ext-filter-${unitFilter}-${difficultyFilter}-${typeGroup}-${skillTopic}-${masteryFilter}-${sessionSize}-${Date.now()}`,
      title:
        unitFilter === 'all'
          ? 'Luyện mở rộng SGK Global Success 4'
          : unitFilter === 'review'
            ? 'Luyện mở rộng: Review 1 & 2 (SGK)'
            : `Luyện mở rộng: ${UNITS_DATA.find((u) => u.id === unitFilter)?.title || unitFilter}`,
      subtitle: 'Ngân hàng SGK mở rộng',
      limit: sessionSize,
      shuffle: shuffleEnabled,
      forceRestart: true,
    });
  };

  const quickMasteryPool =
    quickMasteryTier === 'not-mastered'
      ? masteryStats.notMasteredQuestions
      : quickMasteryTier === 'learning'
        ? masteryStats.learningQuestions
        : masteryStats.masteredStrongQuestions;

  const quickSizeLabel = sessionSize === 'all' ? 20 : sessionSize;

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
            Ngân hàng câu hỏi kiểm duyệt bám sát SGK Tiếng Anh 4 Tập 1 (Nghe hiểu Listening, Phonics, Bài đọc mới, Đồng hồ, Nối câu, Sửa lỗi, Dịch câu). Tách biệt hoàn toàn với 25 Part Đề cương chính thức.
          </p>
        </div>

        <div className="text-left sm:text-right text-xs font-bold text-slate-600 tabular-nums space-y-0.5">
          <div className="text-[#7C3AED] font-extrabold text-sm">
            {EXTENDED_BANK_STATUS.totalApproved} / {EXTENDED_BANK_STATUS.targetGoal} câu APPROVED · {EXTENDED_BANK_STATUS.totalPassages} bài đọc
          </div>
          <div>
            Đã chinh phục {masteryStats.answeredCorrectOnceOrMore.length}/{EXTENDED_BANK_STATUS.totalApproved} câu · Thành thạo vững {masteryStats.masteredStrongQuestions.length} câu
          </div>
        </div>
      </div>

      {/* Quick Practice Modes Strip (10 / 20 / 30 câu · Chưa làm · Câu sai · Theo độ thành thạo · Luyện Nghe) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#F59E0B]" />
            Chế độ luyện nhanh theo mục tiêu
          </h2>
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border-2 border-slate-200">
            <span className="text-xs font-extrabold text-slate-500 px-2">Số câu mỗi lượt:</span>
            {SESSION_SIZE_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSessionSize(opt.value);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  sessionSize === opt.value
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-slate-700 hover:bg-purple-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Mode 1: Unseen questions */}
          <div className="quest-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#0284C7]">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  CÂU CHƯA LÀM
                </span>
                <span className="tabular-nums">{masteryStats.unseenQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-base text-slate-900">
                Khám phá câu hỏi mới
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Ưu tiên các câu chưa từng thử qua tất cả 10 Unit & Review 1–2.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.unseenQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.unseenQuestions, {
                  sessionKey: `ext-unseen-${quickSizeLabel}-${Date.now()}`,
                  title: 'Luyện câu chưa làm (Mở rộng SGK)',
                  subtitle: 'Ưu tiên câu hỏi mới chưa thử',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-sky w-full py-2 text-xs whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {masteryStats.unseenQuestions.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? masteryStats.unseenQuestions.length : sessionSize,
                    masteryStats.unseenQuestions.length
                  )} câu chưa làm`
                : 'Đã thử toàn bộ ngân hàng'}
            </button>
          </div>

          {/* Mode 2: Extended mistakes */}
          <div className="quest-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-rose-600">
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  LUYỆN CÂU SAI
                </span>
                <span className="tabular-nums">{masteryStats.mistakeQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-base text-slate-900">
                Sửa dứt điểm lỗi Mở rộng
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Ôn lại ngay các câu làm sai thuộc ngân hàng Mở rộng SGK.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.mistakeQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.mistakeQuestions, {
                  sessionKey: `ext-mistakes-${Date.now()}`,
                  title: 'Luyện câu sai (Mở rộng SGK)',
                  subtitle: 'Ôn tập các câu cần sửa lỗi',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-orange w-full py-2 text-xs whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {masteryStats.mistakeQuestions.length > 0
                ? `Ôn ngay ${Math.min(
                    sessionSize === 'all' ? masteryStats.mistakeQuestions.length : sessionSize,
                    masteryStats.mistakeQuestions.length
                  )} câu sai`
                : 'Chưa có lỗi sai Mở rộng'}
            </button>
          </div>

          {/* Mode 3: By Mastery Level */}
          <div className="quest-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-extrabold text-emerald-700">
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  THEO ĐỘ THÀNH THẠO
                </span>
                <span className="tabular-nums">{quickMasteryPool.length} câu</span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'not-mastered', label: '0 đúng' },
                    { id: 'learning', label: '1 đúng' },
                    { id: 'mastered', label: '≥2 đúng' },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setQuickMasteryTier(tier.id);
                    }}
                    className={`px-1.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap ${
                      quickMasteryTier === tier.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <p className="text-xs font-semibold text-slate-600">
                {quickMasteryTier === 'not-mastered'
                  ? 'Chưa đạt: câu chưa đúng lần nào hoặc đang sai.'
                  : quickMasteryTier === 'learning'
                    ? 'Đang củng cố: làm đúng thêm 1 lần để thành thạo vững.'
                    : 'Giữ phong độ: ôn nhanh các câu đã thành thạo ≥ 2 lần.'}
              </p>
            </div>
            <button
              type="button"
              disabled={quickMasteryPool.length === 0}
              onClick={() =>
                launchPool(quickMasteryPool, {
                  sessionKey: `ext-mastery-${quickMasteryTier}-${Date.now()}`,
                  title:
                    quickMasteryTier === 'not-mastered'
                      ? 'Luyện câu chưa thành thạo (0 lần đúng)'
                      : quickMasteryTier === 'learning'
                        ? 'Củng cố câu mới đúng 1 lần'
                        : 'Giữ phong độ câu đã thành thạo (≥2 lần)',
                  subtitle: 'Luyện theo mức độ thành thạo',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-green w-full py-2 text-xs whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              {quickMasteryPool.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? quickMasteryPool.length : sessionSize,
                    quickMasteryPool.length
                  )} câu mức này`
                : 'Chưa có câu ở mức này'}
            </button>
          </div>

          {/* Mode 4: Listening Challenge */}
          <div className="quest-card p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#7C3AED]">
                <span className="flex items-center gap-1.5">
                  <Headphones className="w-4 h-4" />
                  LUYỆN NGHE TIẾNG ANH
                </span>
                <span className="tabular-nums">{masteryStats.listeningQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-base text-slate-900">
                Nghe hiểu & Chép chính tả
              </div>
              <p className="text-xs font-semibold text-slate-600">
                Nghe giọng chuẩn (1x & chậm 0.78x), chọn đáp án hoặc điền từ nghe được.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.listeningQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.listeningQuestions, {
                  sessionKey: `ext-listening-${Date.now()}`,
                  title: 'Luyện Nghe Tiếng Anh (Listening Unit 1–10)',
                  subtitle: 'Nghe hiểu & Nghe chép chính tả',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-purple w-full py-2 text-xs whitespace-nowrap"
            >
              <Headphones className="w-3.5 h-3.5" />
              Luyện nghe ({Math.min(
                sessionSize === 'all' ? masteryStats.listeningQuestions.length : sessionSize,
                masteryStats.listeningQuestions.length
              )} câu)
            </button>
          </div>
        </div>
      </section>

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
            <span>Bộ lọc luyện tập chuyên sâu (Unit · Chủ điểm · Dạng bài · Độ khó · Thành thạo)</span>
          </div>
          <div className="text-sm font-extrabold text-[#0284C7] tabular-nums">
            Khớp {filteredQuestions.length} câu · Sẽ luyện {plannedCount} câu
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

        {/* Row 2: 2x2 Grid for Difficulty, Type Group, Skill Topic, Mastery Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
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
            <div className="text-xs font-extrabold text-slate-500">3. Mức độ thành thạo & Trạng thái</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {MASTERY_OPTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setMasteryFilter(s.id);
                  }}
                  className={`px-2.5 py-2 rounded-xl text-left border-2 transition-colors cursor-pointer ${
                    masteryFilter === s.id
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                  }`}
                >
                  <div className="text-xs font-extrabold whitespace-nowrap">{s.label}</div>
                  <div className="text-[11px] font-semibold opacity-80 truncate">{s.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-500">4. Nhóm dạng bài tương tác</div>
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
            <div className="text-xs font-extrabold text-slate-500">5. Chủ điểm kiến thức (Skill)</div>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_TOPICS.map((sk) => (
                <button
                  key={sk.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSkillTopic(sk.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap ${
                    skillTopic === sk.id
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
                  }`}
                >
                  {sk.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action row: Session Size (10 / 20 / 30 / All) + Shuffle + Start */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600">Độ dài phiên:</span>
              {SESSION_SIZE_OPTIONS.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSessionSize(opt.value);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                    sessionSize === opt.value
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={shuffleEnabled}
                onChange={(e) => setShuffleEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#7C3AED]"
              />
              <Shuffle className="w-4 h-4 text-[#7C3AED]" />
              <span>Trộn thứ tự câu (tự giữ liền mạch bài đọc)</span>
            </label>
          </div>

          <button
            type="button"
            disabled={filteredQuestions.length === 0}
            onClick={startFilteredSession}
            className="btn-3d btn-3d-green px-7 py-3 text-base whitespace-nowrap"
          >
            <Play className="w-5 h-5" />
            {filteredQuestions.length > 0
              ? `Bắt đầu luyện (${plannedCount} câu)`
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
              Luyện nhanh theo từng Unit & Review (30 câu/chặng)
            </h2>
            <p className="text-sm font-semibold text-slate-600">
              Mỗi Unit gồm đủ 30 câu (Level 1–3), bài Nghe hiểu (Listening), Phonics, 2 bài đọc hiểu, nối câu, sửa lỗi và dịch câu.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {unitCards.map((card) => {
            const pct =
              card.questions.length > 0
                ? Math.round((card.correctOnceCount / card.questions.length) * 100)
                : 0;
            const hasSession = Boolean(progress.activeSessions[`ext-unit-${card.id}`]);
            const unseenOrWeak = card.questions.filter(
              (q) => (masteryStats.correctCount[q.id] || 0) === 0
            );
            const quick10Pool = unseenOrWeak.length >= 10 ? unseenOrWeak : card.questions;

            return (
              <div key={card.id} className="quest-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                    <span className="font-extrabold" style={{ color: card.accent }}>
                      {card.label} · {card.subtitle}
                    </span>
                    <span className="tabular-nums">
                      {card.correctOnceCount}/{card.questions.length} câu đúng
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

                  <div className="text-xs font-semibold text-slate-500 tabular-nums">
                    {card.questions.length} câu APPROVED · {card.listeningCount} câu Nghe · Phonics · Đọc hiểu · Sửa lỗi
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      launchPool(quick10Pool, {
                        sessionKey: `ext-unit-10-${card.id}-${Date.now()}`,
                        title: `Luyện nhanh 10 câu – ${card.label}`,
                        subtitle: `${card.title} · Ưu tiên câu chưa đúng`,
                        limit: 10,
                        shuffle: true,
                      })
                    }
                    className="btn-3d btn-3d-sky flex-1 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <Zap className="w-4 h-4" />
                    Nhanh 10 câu
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onNavigate({
                        page: 'practice',
                        sessionKey: `ext-unit-${card.id}`,
                        title: `Mở rộng ${card.label}: ${card.title}`,
                        subtitle: `Ngân hàng SGK Global Success 4 · Trọn bộ ${card.questions.length} câu`,
                        sourceMode: 'EXTENDED',
                        questionIds: card.questions.map((q) => q.id),
                        forceRestart: false,
                        shuffleQuestions: false,
                        returnTo: 'extended-practice',
                      });
                    }}
                    className="btn-3d btn-3d-purple flex-1 py-2.5 text-xs sm:text-sm whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    {hasSession ? 'Tiếp tục' : `Trọn ${card.questions.length} câu`}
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
