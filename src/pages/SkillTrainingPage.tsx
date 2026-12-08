import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckSquare,
  Clock,
  Edit3,
  FileSearch,
  GitCompareArrows,
  Grid2x2Check,
  Headphones,
  Image as ImageIcon,
  Languages,
  Layers,
  ListChecks,
  Play,
  Puzzle,
  Sparkles,
  Type,
} from 'lucide-react';
import type { AppRoute, QuestionType } from '../types/curriculum';
import {
  APPROVED_OFFICIAL_QUESTIONS,
  NEEDS_REVIEW_OFFICIAL_QUESTIONS,
} from '../data/officialQuestions';
import { APPROVED_EXTENDED_QUESTIONS } from '../data/extendedQuestions';
import { UNITS_DATA } from '../data/units';
import { soundService } from '../services/soundService';

interface SkillTrainingPageProps {
  onNavigate: (route: AppRoute) => void;
}

interface SkillCategory {
  id: string;
  titleVi: string;
  enName: string;
  descriptionVi: string;
  types: QuestionType[];
  icon: React.ReactNode;
  accent: string;
  includeReview?: boolean;
  extendedOnly?: boolean;
  allowShuffle: boolean;
}

const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'listening-skills',
    titleVi: 'Luyện Nghe & Chép chính tả',
    enName: 'Listening Comprehension & Dictation (SGK Mở rộng)',
    descriptionVi: 'Nghe giọng đọc chuẩn (1x hoặc chậm 0.78x) rồi chọn đáp án đúng hoặc gõ cụm từ nghe được, không lộ lời thoại trước khi kiểm tra.',
    types: ['ListeningChoice', 'ListeningDictation'],
    icon: <Headphones className="w-6 h-6 text-white" />,
    accent: 'from-[#9333EA] to-[#6B21A8]',
    extendedOnly: true,
    allowShuffle: true,
  },
  {
    id: 'letter-reorder',
    titleVi: 'Kéo thả chữ cái',
    enName: 'Letter Reorder (Parts 1 & 19)',
    descriptionVi: 'Kéo thả hoặc nhấn chọn từng chữ cái để ghép tên quốc gia, môn học chuẩn chính tả.',
    types: ['LetterReorder'],
    icon: <Puzzle className="w-6 h-6 text-white" />,
    accent: 'from-[#FB923C] to-[#EA580C]',
    allowShuffle: true,
  },
  {
    id: 'word-reorder',
    titleVi: 'Sắp xếp từ thành câu',
    enName: 'Word Reorder (Parts 2, 13 & 14)',
    descriptionVi: 'Đoàn tàu ghép câu Sentence Train — nối các thẻ từ thành câu hỏi và câu khẳng định đúng ngữ pháp.',
    types: ['WordReorder'],
    icon: <ListChecks className="w-6 h-6 text-white" />,
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    allowShuffle: true,
  },
  {
    id: 'clock-skills',
    titleVi: 'Đọc giờ & Kéo kim đồng hồ',
    enName: 'Clock Reading & Setting (Parts 4 & 5)',
    descriptionVi: 'Xem đồng hồ kim SVG viết giờ tiếng Anh và tự kéo xoay kim giờ, kim phút đúng vị trí.',
    types: ['ClockReading', 'ClockSetting'],
    icon: <Clock className="w-6 h-6 text-white" />,
    accent: 'from-[#38BDF8] to-[#0284C7]',
    allowShuffle: true,
  },
  {
    id: 'fill-missing',
    titleVi: 'Điền chữ cái & Điền was/were',
    enName: 'Fill Missing Letters & Blanks (Parts 6, 8 & 23)',
    descriptionVi: 'Điền từng chữ cái còn thiếu (hỗ trợ cả ô 2 chữ cái) và điền was / were theo tranh.',
    types: ['FillMissingLetters', 'FillBlank'],
    icon: <Type className="w-6 h-6 text-white" />,
    accent: 'from-[#22C55E] to-[#15803D]',
    allowShuffle: true,
  },
  {
    id: 'translation',
    titleVi: 'Nhập câu dịch Tiếng Anh',
    enName: 'Translation (Part 3)',
    descriptionVi: 'Tập viết câu tiếng Anh tự nhiên, chấp nhận các dạng viết tắt chuẩn (I’m, He’s, She’s).',
    types: ['Translation'],
    icon: <Languages className="w-6 h-6 text-white" />,
    accent: 'from-[#EC4899] to-[#BE185D]',
    allowShuffle: true,
  },
  {
    id: 'image-tasks',
    titleVi: 'Xem tranh hoàn thành & Đúng/Sai (✓ ×)',
    enName: 'Image Completion & Tick/Cross (Parts 10 & 24)',
    descriptionVi: 'Quan sát tranh minh họa sạch (không lộ đáp án) để điền từ hoặc chọn Đúng (✓) / Sai (×).',
    types: ['ImageCompletion', 'TrueFalse'],
    icon: <ImageIcon className="w-6 h-6 text-white" />,
    accent: 'from-[#06B6D4] to-[#0E7490]',
    allowShuffle: true,
  },
  {
    id: 'reading-all',
    titleVi: 'Đọc hiểu & Điền nhiều chỗ trống',
    enName: 'Reading Comprehension & Multiple Blanks (Parts 11, 16 & 17)',
    descriptionVi: 'Đọc đoạn văn song song với câu trả lời tự luận, điền nhiều chỗ trống và chọn True / False.',
    types: ['ReadingComprehension', 'ReadingTrueFalse', 'MultipleBlanks'],
    icon: <BookOpen className="w-6 h-6 text-white" />,
    accent: 'from-[#14B8A6] to-[#0F766E]',
    allowShuffle: false,
  },
  {
    id: 'wordbank-form',
    titleVi: 'Chọn từ trong khung & Dạng danh từ',
    enName: 'Word Bank & Word Form (Parts 18 & 21)',
    descriptionVi: 'Chọn từ cho sẵn trong khung để điền vào câu và chia danh từ số ít / số nhiều chuẩn ngữ pháp.',
    types: ['WordBankCompletion', 'WordForm'],
    icon: <Sparkles className="w-6 h-6 text-white" />,
    accent: 'from-[#8B5CF6] to-[#6D28D9]',
    allowShuffle: false,
  },
  {
    id: 'matching',
    titleVi: 'Đọc và nối cặp',
    enName: 'Read and Match (Part 12)',
    descriptionVi: 'Nối 5 câu hỏi với 5 câu trả lời tương ứng, chấm điểm riêng từng cặp với Undo & Reset.',
    types: ['Matching'],
    icon: <GitCompareArrows className="w-6 h-6 text-white" />,
    accent: 'from-[#F59E0B] to-[#D97706]',
    allowShuffle: false,
  },
  {
    id: 'error-correction',
    titleVi: 'Tìm và sửa lỗi sai',
    enName: 'Error Correction (Part 20)',
    descriptionVi: 'Chạm đúng từ sai trong câu rồi gõ từ thay thế hoặc xóa từ thừa (VD: What’s is).',
    types: ['ErrorCorrection'],
    icon: <Edit3 className="w-6 h-6 text-white" />,
    accent: 'from-[#F43F5E] to-[#BE123C]',
    allowShuffle: true,
  },
  {
    id: 'multiple-choice',
    titleVi: 'Trắc nghiệm & Từ khác loại',
    enName: 'Multiple Choice & Odd One Out (Parts 7, 9 & 25)',
    descriptionVi: 'Khoanh tròn đáp án đúng và chọn từ khác nhóm (hỗ trợ phím tắt A/B/C/D và câu đa đáp án).',
    types: ['MultipleChoice', 'MultipleAcceptedChoice'],
    icon: <CheckSquare className="w-6 h-6 text-white" />,
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    allowShuffle: true,
  },
  {
    id: 'image-numbering-review',
    titleVi: 'Ghép số vào 16 tranh (Tự đối chiếu)',
    enName: 'Image Numbering Board (Part 22 · NEEDS_REVIEW)',
    descriptionVi: 'Đánh số thứ tự 1–16 vào 16 bức tranh minh họa (chế độ tự đối chiếu ghi nhận lỗi nguồn mục 3/15).',
    types: ['ImageNumbering'],
    icon: <Grid2x2Check className="w-6 h-6 text-white" />,
    accent: 'from-[#F97316] to-[#C2410C]',
    includeReview: true,
    allowShuffle: false,
  },
  {
    id: 'part15-self-review',
    titleVi: 'Điền is/isn’t/are/aren’t (Tự đối chiếu)',
    enName: 'Multiple Blanks To-Be (Part 15 · NEEDS_REVIEW)',
    descriptionVi: 'Luyện chia động từ to be số ít / số nhiều ở chế độ tự đối chiếu cặp tương phản (không trừ điểm chuẩn).',
    types: ['MultipleBlanks'],
    icon: <Layers className="w-6 h-6 text-white" />,
    accent: 'from-[#64748B] to-[#334155]',
    includeReview: true,
    allowShuffle: false,
  },
];

export const SkillTrainingPage: React.FC<SkillTrainingPageProps> = ({ onNavigate }) => {
  const [sourceBank, setSourceBank] = useState<'OFFICIAL' | 'EXTENDED'>('OFFICIAL');
  const [unitFilter, setUnitFilter] = useState<string>('all');

  const visibleCategories = useMemo(
    () =>
      sourceBank === 'OFFICIAL'
        ? SKILL_CATEGORIES.filter((c) => !c.extendedOnly)
        : SKILL_CATEGORIES.filter((c) => !c.includeReview && c.id !== 'image-tasks'),
    [sourceBank]
  );

  const countsByCategory = useMemo(() => {
    const map: Record<string, string[]> = {};
    visibleCategories.forEach((cat) => {
      const pool =
        sourceBank === 'EXTENDED'
          ? APPROVED_EXTENDED_QUESTIONS
          : cat.includeReview
            ? NEEDS_REVIEW_OFFICIAL_QUESTIONS
            : APPROVED_OFFICIAL_QUESTIONS;
      const matched = pool.filter(
        (q) =>
          cat.types.includes(q.questionType) &&
          (unitFilter === 'all' || q.unitId === unitFilter)
      );
      map[cat.id] = matched.map((q) => q.id);
    });
    return map;
  }, [unitFilter, sourceBank, visibleCategories]);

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
            Luyện theo dạng bài – Skill Training
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-semibold">
            Giữ nguyên bản sắc từng dạng bài tương tác, tách riêng rõ ràng giữa Đề cương chính thức và Ngân hàng Mở rộng SGK.
          </p>
        </div>

        {/* Strict Source Switcher */}
        <div className="flex items-center gap-1 p-1 bg-white rounded-2xl border-2 border-slate-200">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setSourceBank('OFFICIAL');
              if (unitFilter === 'review') setUnitFilter('all');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              sourceBank === 'OFFICIAL'
                ? 'bg-[#0284C7] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Đề cương chính thức ({APPROVED_OFFICIAL_QUESTIONS.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setSourceBank('EXTENDED');
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              sourceBank === 'EXTENDED'
                ? 'bg-[#7C3AED] text-white'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Mở rộng SGK ({APPROVED_EXTENDED_QUESTIONS.length})
          </button>
        </div>
      </div>

      {/* Unit Filter Bar */}
      <div className="bg-white p-3 rounded-2xl border-2 border-slate-200 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-extrabold text-slate-500 px-2 flex items-center gap-1">
          <FileSearch className="w-4 h-4" />
          Lọc theo Unit:
        </span>
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            setUnitFilter('all');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
            unitFilter === 'all'
              ? 'bg-[#0284C7] text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
          }`}
        >
          Tất cả Unit
        </button>
        {UNITS_DATA.map((u) => (
          <button
            key={u.id}
            type="button"
            onClick={() => {
              soundService.playClick();
              setUnitFilter(u.id);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              unitFilter === u.id
                ? 'bg-[#0284C7] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
            }`}
          >
            Unit {u.number}
          </button>
        ))}
        {sourceBank === 'EXTENDED' && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setUnitFilter('review');
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              unitFilter === 'review'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-purple-50'
            }`}
          >
            Review 1–2
          </button>
        )}
      </div>

      {/* Skill Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleCategories.map((cat) => {
          const ids = countsByCategory[cat.id] || [];
          const hasQuestions = ids.length > 0;

          return (
            <div key={cat.id} className="quest-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.accent} flex items-center justify-center shadow-md shrink-0`}
                  >
                    {cat.icon}
                  </div>
                  <span
                    className={`text-xs font-extrabold tabular-nums ${
                      cat.includeReview ? 'text-amber-700' : 'text-slate-600'
                    }`}
                  >
                    {cat.id === 'image-numbering-review' && ids.length > 0
                      ? '1 bảng (16 tranh)'
                      : `${ids.length} câu sẵn sàng`}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-display font-extrabold text-slate-900">{cat.titleVi}</h2>
                  <div className="text-xs font-bold text-[#0284C7]">
                    {sourceBank === 'OFFICIAL' ? cat.enName : 'Ngân hàng SGK Mở rộng (Global Success 4)'}
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-600 leading-relaxed">{cat.descriptionVi}</p>
              </div>

              <button
                type="button"
                disabled={!hasQuestions}
                onClick={() => {
                  soundService.playClick();
                  onNavigate({
                    page: 'practice',
                    sessionKey: `skill-${sourceBank.toLowerCase()}-${cat.id}-${unitFilter}`,
                    title: `Luyện dạng: ${cat.titleVi}`,
                    subtitle:
                      sourceBank === 'OFFICIAL'
                        ? `${cat.enName} · Nguồn Đề cương chính thức`
                        : `${cat.titleVi} · Nguồn Luyện mở rộng SGK`,
                    sourceMode: sourceBank === 'OFFICIAL' ? 'SKILL' : 'EXTENDED',
                    questionIds: ids,
                    forceRestart: true,
                    shuffleQuestions: cat.allowShuffle,
                    returnTo: 'skill-training',
                  });
                }}
                className={`btn-3d w-full py-2.5 text-sm ${
                  cat.includeReview ? 'btn-3d-orange' : sourceBank === 'EXTENDED' ? 'btn-3d-purple' : 'btn-3d-sky'
                }`}
              >
                <Play className="w-4 h-4" />
                {hasQuestions
                  ? cat.id === 'image-numbering-review'
                    ? 'Mở bảng 16 tranh'
                    : `Luyện ngay (${ids.length} câu)`
                  : 'Không có câu ở Unit đã chọn'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
