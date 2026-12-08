import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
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
  { id: 'all', label: 'Tất cả độ khó', sub: 'Mức 1 – Mức 3' },
  { id: 1, label: 'Mức 1 · Cơ bản', sub: 'Nhận biết & từ vựng' },
  { id: 2, label: 'Mức 2 · Vận dụng', sub: 'Câu văn & đọc hiểu' },
  { id: 3, label: 'Mức 3 · Nâng cao', sub: 'Sửa lỗi & viết câu' },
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
  const [showAdvancedFilter, setShowAdvancedFilter] = useState<boolean>(
    Boolean(initialUnitId || initialDifficulty)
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
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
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
            Ngân hàng Mở rộng – SGK Global Success 4
          </h1>
          <p className="text-base text-slate-600 font-semibold max-w-3xl leading-relaxed">
            Kho câu hỏi chuẩn bám sát SGK Tiếng Anh 4 Tập 1 (Nghe hiểu, Phát âm, Bài đọc mới, Đồng hồ, Nối câu, Sửa lỗi, Dịch câu). Tách biệt hoàn toàn với 25 Phần Đề cương chính thức.
          </p>
        </div>

        <div className="text-left sm:text-right text-sm font-bold text-slate-600 tabular-nums space-y-1">
          <div className="text-[#7C3AED] font-extrabold text-base">
            {EXTENDED_BANK_STATUS.totalApproved} câu đã kiểm định · {EXTENDED_BANK_STATUS.totalPassages} bài đọc
          </div>
          <div>
            Đã làm đúng {masteryStats.answeredCorrectOnceOrMore.length}/{EXTENDED_BANK_STATUS.totalApproved} câu · Thành thạo vững {masteryStats.masteredStrongQuestions.length} câu
          </div>
        </div>
      </div>

      {/* Quick Practice Modes Strip */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#F59E0B]" />
            Chế độ luyện nhanh theo mục tiêu
          </h2>
          <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border-2 border-slate-200">
            <span className="text-sm font-extrabold text-slate-600 px-2">Số câu mỗi lượt:</span>
            {SESSION_SIZE_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setSessionSize(opt.value);
                }}
                className={`px-3 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer whitespace-nowrap ${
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Mode 1: Unseen questions */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-extrabold text-[#0284C7]">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  CÂU CHƯA LÀM
                </span>
                <span className="tabular-nums">{masteryStats.unseenQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                Khám phá câu hỏi mới
              </div>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Ưu tiên các câu em chưa từng thử qua tất cả 10 Unit & Review 1–2.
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
              className="btn-3d btn-3d-sky w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {masteryStats.unseenQuestions.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? masteryStats.unseenQuestions.length : sessionSize,
                    masteryStats.unseenQuestions.length
                  )} câu mới`
                : 'Đã thử toàn bộ ngân hàng'}
            </button>
          </div>

          {/* Mode 2: Extended mistakes */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-extrabold text-rose-600">
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  LUYỆN CÂU SAI
                </span>
                <span className="tabular-nums">{masteryStats.mistakeQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                Sửa dứt điểm lỗi sai
              </div>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Ôn lại ngay các câu từng làm sai trong ngân hàng Mở rộng SGK.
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
              className="btn-3d btn-3d-orange w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {masteryStats.mistakeQuestions.length > 0
                ? `Ôn ngay ${Math.min(
                    sessionSize === 'all' ? masteryStats.mistakeQuestions.length : sessionSize,
                    masteryStats.mistakeQuestions.length
                  )} câu sai`
                : 'Chưa có câu sai nào'}
            </button>
          </div>

          {/* Mode 3: By Mastery Level */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-sm font-extrabold text-emerald-700">
                <span className="flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  ĐỘ THÀNH THẠO
                </span>
                <span className="tabular-nums">{quickMasteryPool.length} câu</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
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
                    className={`px-2 py-1.5 rounded-lg text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                      quickMasteryTier === tier.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                {quickMasteryTier === 'not-mastered'
                  ? 'Chưa đạt: câu chưa đúng lần nào hoặc đang sai.'
                  : quickMasteryTier === 'learning'
                    ? 'Đang củng cố: làm đúng thêm 1 lần để thành thạo.'
                    : 'Giữ phong độ: ôn nhanh các câu đã thành thạo.'}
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
              className="btn-3d btn-3d-green w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {quickMasteryPool.length > 0
                ? `Luyện ${Math.min(
                    sessionSize === 'all' ? quickMasteryPool.length : sessionSize,
                    quickMasteryPool.length
                  )} câu mức này`
                : 'Chưa có câu ở mức này'}
            </button>
          </div>

          {/* Mode 4: Listening Challenge */}
          <div className="quest-card p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm font-extrabold text-[#7C3AED]">
                <span className="flex items-center gap-1.5">
                  <Headphones className="w-4 h-4" />
                  LUYỆN NGHE
                </span>
                <span className="tabular-nums">{masteryStats.listeningQuestions.length} câu</span>
              </div>
              <div className="font-display font-extrabold text-lg text-slate-900">
                Nghe hiểu & Chính tả
              </div>
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                Nghe giọng đọc chuẩn (thường & chậm), chọn đáp án hoặc điền từ nghe được.
              </p>
            </div>
            <button
              type="button"
              disabled={masteryStats.listeningQuestions.length === 0}
              onClick={() =>
                launchPool(masteryStats.listeningQuestions, {
                  sessionKey: `ext-listening-${Date.now()}`,
                  title: 'Luyện Nghe Tiếng Anh (Unit 1–10)',
                  subtitle: 'Nghe hiểu & Nghe chép chính tả',
                  limit: sessionSize,
                  shuffle: true,
                })
              }
              className="btn-3d btn-3d-purple w-full py-2.5 text-sm whitespace-nowrap"
            >
              <Headphones className="w-4 h-4" />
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
        <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-purple-50 to-sky-50 border-2 border-purple-200 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-sm font-extrabold text-[#7C3AED] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              GỢI Ý LUYỆN PHÙ HỢP VỚI EM
            </div>
            <h2 className="text-xl font-display font-extrabold text-slate-900">
              Củng cố nhanh {adaptiveRecommendation.questions.length} câu tương tự cho {adaptiveRecommendation.unitSummary}
            </h2>
            <p className="text-base font-semibold text-slate-600 leading-relaxed">
              Dựa trên các câu đang nằm trong Sổ tay câu sai, hệ thống chọn sẵn các câu SGK cùng chủ điểm để em luyện chắc hơn.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({
                page: 'practice',
                sessionKey: `ext-adaptive-${Date.now()}`,
                title: `Luyện củng cố: ${adaptiveRecommendation.unitSummary}`,
                subtitle: `${adaptiveRecommendation.questions.length} câu SGK tương tự các câu cần ôn`,
                sourceMode: 'EXTENDED',
                questionIds: adaptiveRecommendation.questions.map((q) => q.id),
                forceRestart: true,
                shuffleQuestions: false,
                returnTo: 'extended-practice',
              });
            }}
            className="btn-3d btn-3d-purple px-5 py-3 text-base whitespace-nowrap"
          >
            <Target className="w-4 h-4" />
            Luyện ngay {adaptiveRecommendation.questions.length} câu gợi ý
          </button>
        </section>
      )}

      {/* Collapsible Filter & Launch Control Deck (clean by default, expandable on demand) */}
      <section className="quest-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-display font-extrabold text-xl text-slate-900">
              <Filter className="w-5 h-5 text-[#0284C7]" />
              <span>Bộ lọc luyện tập tùy chọn</span>
            </div>
            <p className="text-sm font-semibold text-slate-600 tabular-nums">
              Chọn lọc theo Unit, độ khó, dạng bài hoặc chủ điểm · Đang khớp{' '}
              <strong className="text-[#0284C7]">{filteredQuestions.length} câu</strong> (sẽ luyện {plannedCount} câu)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setShowAdvancedFilter((v) => !v);
              }}
              className="btn-3d btn-3d-surface px-4 py-2.5 text-sm whitespace-nowrap"
            >
              {showAdvancedFilter ? (
                <>
                  Thu gọn bộ lọc
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Mở bộ lọc nâng cao
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              disabled={filteredQuestions.length === 0}
              onClick={startFilteredSession}
              className="btn-3d btn-3d-green px-5 py-2.5 text-sm sm:text-base whitespace-nowrap"
            >
              <Play className="w-4 h-4" />
              {filteredQuestions.length > 0
                ? `Bắt đầu luyện (${plannedCount} câu)`
                : 'Không có câu phù hợp'}
            </button>
          </div>
        </div>

        {showAdvancedFilter && (
          <div className="space-y-5 pt-4 border-t border-slate-100">
            {/* Row 1: Unit selector */}
            <div className="space-y-2.5">
              <div className="text-sm font-extrabold text-slate-600">1. Chọn Unit / Ôn tập</div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setUnitFilter('all');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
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
                    className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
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
                  className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
                    unitFilter === 'review'
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
                  }`}
                >
                  Review 1 & 2
                </button>
              </div>
            </div>

            {/* Row 2: 2x2 Grid for Difficulty, Mastery Status, Type Group, Skill Topic */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <div className="text-sm font-extrabold text-slate-600">2. Độ khó (Mức 1 – Mức 3)</div>
                <div className="grid grid-cols-2 gap-2">
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.id)}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setDifficultyFilter(opt.id);
                      }}
                      className={`px-3.5 py-2.5 rounded-xl text-left border-2 transition-colors cursor-pointer ${
                        difficultyFilter === opt.id
                          ? 'bg-purple-50 border-[#7C3AED] text-[#5B21B6]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{opt.label}</div>
                      <div className="text-xs font-semibold opacity-85 truncate">{opt.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-sm font-extrabold text-slate-600">3. Mức độ thành thạo & Trạng thái</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {MASTERY_OPTIONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setMasteryFilter(s.id);
                      }}
                      className={`px-3 py-2.5 rounded-xl text-left border-2 transition-colors cursor-pointer ${
                        masteryFilter === s.id
                          ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
                      }`}
                    >
                      <div className="text-sm font-extrabold">{s.label}</div>
                      <div className="text-xs font-semibold opacity-85 truncate">{s.sub}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-sm font-extrabold text-slate-600">4. Nhóm dạng bài tương tác</div>
                <div className="flex flex-wrap gap-2">
                  {TYPE_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setTypeGroup(g.id);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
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

              <div className="space-y-2.5">
                <div className="text-sm font-extrabold text-slate-600">5. Chủ điểm kiến thức</div>
                <div className="flex flex-wrap gap-2">
                  {SKILL_TOPICS.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSkillTopic(sk.id);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap ${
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

            {/* Action row inside expanded panel */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-600">Độ dài phiên:</span>
                  {SESSION_SIZE_OPTIONS.map((opt) => (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSessionSize(opt.value);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-sm font-extrabold cursor-pointer whitespace-nowrap ${
                        sessionSize === opt.value
                          ? 'bg-[#0284C7] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer select-none">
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
            </div>
          </div>
        )}
      </section>

      {/* Unit-by-Unit Extended Practice Grid */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-display font-extrabold text-slate-900 flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#7C3AED]" />
            Luyện theo từng Unit & Review (30 câu/chặng)
          </h2>
          <p className="text-base font-semibold text-slate-600 mt-1">
            Mỗi Unit gồm đủ 30 câu từ cơ bản đến nâng cao: Nghe hiểu, Phát âm, Đọc hiểu, Nối câu, Sửa lỗi và Dịch câu.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
              <div key={card.id} className="quest-card p-6 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-sm font-bold text-slate-500">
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

                  <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: card.accent }}
                    />
                  </div>

                  <div className="text-sm font-semibold text-slate-600 tabular-nums">
                    {card.questions.length} câu chuẩn · {card.listeningCount} câu Nghe · Đọc hiểu · Sửa lỗi
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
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
                    className="btn-3d btn-3d-sky flex-1 py-2.5 text-sm whitespace-nowrap"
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
                    className="btn-3d btn-3d-purple flex-1 py-2.5 text-sm whitespace-nowrap"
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
                      className="btn-3d btn-3d-surface px-3.5 py-2.5 text-sm whitespace-nowrap"
                      title="Mở Sổ từ vựng & Ngữ pháp"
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
