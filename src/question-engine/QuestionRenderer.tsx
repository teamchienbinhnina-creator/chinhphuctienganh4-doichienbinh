import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eraser,
  EyeOff,
  GripVertical,
  RotateCcw,
  Trash2,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import type {
  ColumnSortColumn,
  ColumnSortItem,
  QuestionItem,
  QuestionOption,
  TimeOfDayCue,
} from '../types/curriculum';
import { containsDigitOrNumericTime, type ClockAnswerValue, type ErrorCorrectionAnswerValue, type GradeResult } from './grading';
import { ClockSVG } from './ClockSVG';
import { isRasterImageAsset, QuestionIllustration } from './QuestionIllustration';
import { ListeningAudioBar } from './ListeningAudioBar';
import { soundService } from '../services/soundService';
import { getNormalizedQuestionPrompt, type NormalizedQuestionPrompt } from './englishPromptNormalizer';
import {
  ensureShuffledLetterTiles,
  ensureShuffledMatchingRight,
  ensureShuffledWordBank,
  ensureShuffledWordTokens,
} from '../utils/deterministicShuffle';

export function stripFormattingTags(text: string): string {
  return (text || '')
    .replace(/\[\/?(?:u|b)\]/gi, '')
    .replace(/<\/?(?:u|b)>/gi, '')
    .replace(/(?<=[a-zA-Z])\[([a-zA-Z]{1,3})\]|\[([a-zA-Z]{1,3})\](?=[a-zA-Z])/g, '$1$2');
}

const IPA_BADGE_TEST_RE = /(?:^|\s)\/[a-zA-Zˈˌɪʊəɛæɔɑʌɜːʃʒθðŋɡː.,-]{1,22}\/(?=$|[\s.,!?:;→])/;

export function renderFormattedText(text: string): React.ReactNode {
  if (
    !text ||
    (!/(\[(?:u|b)\]|<(?:u|b)>)/i.test(text) &&
      !/(?<=[a-zA-Z])\[[a-zA-Z]{1,3}\]|\[[a-zA-Z]{1,3}\](?=[a-zA-Z])/.test(text) &&
      !IPA_BADGE_TEST_RE.test(text))
  ) {
    return text;
  }
  const tokens = text.split(
    /(\[u\][\s\S]*?\[\/u\]|<u>[\s\S]*?<\/u>|\[b\][\s\S]*?\[\/b\]|<b>[\s\S]*?<\/b>|(?<=[a-zA-Z])\[[a-zA-Z]{1,3}\]|\[[a-zA-Z]{1,3}\](?=[a-zA-Z])|(?<=^|\s)\/[a-zA-Zˈˌɪʊəɛæɔɑʌɜːʃʒθðŋɡː.,-]{1,22}\/(?=$|[\s.,!?:;→]))/gi
  );
  return tokens.map((tok, i) => {
    const uMatch = /^(?:\[u\]([\s\S]*?)\[\/u\]|<u>([\s\S]*?)<\/u>)$/i.exec(tok);
    if (uMatch) {
      return (
        <u
          key={i}
          className="underline decoration-[2.5px] decoration-[#0284C7] underline-offset-4 font-black text-[#0369A1]"
        >
          {uMatch[1] ?? uMatch[2]}
        </u>
      );
    }
    const bracketUnderMatch = /^\[([a-zA-Z]{1,3})\]$/.exec(tok);
    if (bracketUnderMatch) {
      return (
        <u
          key={i}
          className="underline decoration-[2.5px] decoration-[#0284C7] underline-offset-4 font-black text-[#0369A1]"
        >
          {bracketUnderMatch[1]}
        </u>
      );
    }
    const bMatch = /^(?:\[b\]([\s\S]*?)\[\/b\]|<b>([\s\S]*?)<\/b>)$/i.exec(tok);
    if (bMatch) {
      return (
        <strong key={i} className="font-black text-[#0369A1]">
          {bMatch[1] ?? bMatch[2]}
        </strong>
      );
    }
    if (/^\/[a-zA-Zˈˌɪʊəɛæɔɑʌɜːʃʒθðŋɡː.,-]{1,22}\/$/.test(tok)) {
      return (
        <span
          key={i}
          className="inline-flex items-center px-3 py-0.5 mx-0.5 rounded-xl bg-sky-50 border-2 border-sky-200 text-[#0369A1] font-sans font-extrabold tracking-wide align-baseline"
        >
          {tok}
        </span>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

// Phonetic 2nd-syllable split map for 2-syllable stress-marking FillBlank tap chips
const SECOND_SYLLABLE_STRESS_DISTRACTOR: Record<string, string> = {
  sunny: "sun'ny",
  weather: "wea'ther",
  quiet: "qui'et",
  centre: "cen'tre",
  happy: "hap'py",
  water: "wa'ter",
  homework: "home'work",
  chicken: "chick'en",
  cloudy: "cloud'y",
  campsite: "camp'site",
  bookshop: "book'shop",
  shopping: "shop'ping",
  sunday: "Sun'day",
  listen: "lis'ten",
  city: "ci'ty",
  village: "vil'lage",
  market: "mar'ket",
  under: "un'der",
  after: "af'ter",
  over: "o'ver",
  into: "in'to",
  badly: "bad'ly",
  never: "ne'ver",
  quickly: "quick'ly",
  loudly: "loud'ly",
  lately: "late'ly",
  slowly: "slow'ly",
  softly: "soft'ly",
  rarely: "rare'ly",
  visit: "vi'sit",
  open: "o'pen",
  enter: "en'ter",
  study: "stu'dy",
};

function buildStressMarkCandidates(questionId: string, canonicalAnswer: string): string[] {
  const clean = canonicalAnswer.trim();
  if (!/^[a-zA-Z]*'[a-zA-Z]+$/.test(clean)) return [];
  const plainWord = clean.replace(/'/g, '');
  let distractor = '';
  if (clean.startsWith("'")) {
    const mapped = SECOND_SYLLABLE_STRESS_DISTRACTOR[plainWord.toLowerCase()];
    if (mapped) {
      distractor = mapped;
    } else {
      // Heuristic: insert apostrophe after first vowel-consonant boundary
      const m = plainWord.match(/^([^aeiouy]*[aeiouy]+[^aeiouy]?)(.+)$/i);
      distractor = m && m[2].length >= 2 ? `${m[1]}'${m[2]}` : `${plainWord.slice(0, Math.ceil(plainWord.length / 2))}'${plainWord.slice(Math.ceil(plainWord.length / 2))}`;
    }
  } else {
    distractor = `'${plainWord}`;
  }
  if (!distractor || distractor.toLowerCase() === clean.toLowerCase()) return [];
  // Deterministic ordering seeded by questionId so the correct answer is never predictable by position
  let hash = 0;
  for (let i = 0; i < questionId.length; i++) {
    hash = (hash * 31 + questionId.charCodeAt(i)) >>> 0;
  }
  return hash % 2 === 0 ? [clean, distractor] : [distractor, clean];
}

const TIME_OF_DAY_VISUAL: Record<
  TimeOfDayCue,
  { timeText: string; bgCls: string; iconSvg: React.ReactNode; titleVi: string }
> = {
  morning: {
    timeText: '07:00',
    titleVi: 'Buổi sáng (mặt trời mọc)',
    bgCls: 'bg-amber-50/95 border-amber-300 text-amber-900',
    iconSvg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path d="M3 17h18" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
        <path d="M7 17a5 5 0 0 1 10 0" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5" />
        <path d="M12 4v3M5.6 9.6l2 2M18.4 9.6l-2 2" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  noon: {
    timeText: '12:00',
    titleVi: 'Buổi trưa (mặt trời đỉnh đầu)',
    bgCls: 'bg-yellow-50/95 border-yellow-400 text-amber-950',
    iconSvg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
        <path
          d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
          stroke="#EAB308"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  afternoon: {
    timeText: '15:30',
    titleVi: 'Buổi chiều (nắng xế chiều)',
    bgCls: 'bg-orange-50/95 border-orange-300 text-orange-950',
    iconSvg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <circle cx="15" cy="9" r="4" fill="#FB923C" stroke="#EA580C" strokeWidth="1.5" />
        <path
          d="M5 17.5h11a3.5 3.5 0 0 0 .5-6.96A4.5 4.5 0 0 0 8 9.8a3.5 3.5 0 0 0-3 7.7Z"
          fill="#FFF7ED"
          stroke="#F97316"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
  evening: {
    timeText: '20:00',
    titleVi: 'Buổi tối (trăng và sao)',
    bgCls: 'bg-indigo-950/95 border-indigo-400 text-amber-200',
    iconSvg: (
      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
        <path
          d="M19 14.5A7 7 0 0 1 9.5 5a7 7 0 1 0 9.5 9.5Z"
          fill="#FDE047"
          stroke="#EAB308"
          strokeWidth="1.4"
        />
        <circle cx="17.5" cy="6.5" r="1.2" fill="#FEF08A" />
        <circle cx="20.5" cy="9.5" r="0.9" fill="#FEF08A" />
      </svg>
    ),
  },
};

const TimeOfDayCueBadge: React.FC<{ cue?: TimeOfDayCue }> = ({ cue }) => {
  if (!cue) return null;
  const info = TIME_OF_DAY_VISUAL[cue];
  return (
    <span
      title={info.titleVi}
      aria-label={info.titleVi}
      className={`absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border shadow-sm text-xs font-extrabold tabular-nums ${info.bgCls}`}
    >
      {info.iconSvg}
      <span>{info.timeText}</span>
    </span>
  );
};

const QuestionImageBanner: React.FC<{
  imageId?: string;
  alt?: string;
  timeOfDayCue?: TimeOfDayCue;
}> = ({ imageId, alt = 'Question illustration', timeOfDayCue }) => {
  if (!imageId) return null;
  const isRaster = isRasterImageAsset(imageId);
  const isWideScene = imageId.startsWith('wb-scene-');
  if (isWideScene) {
    return (
      <div className="relative w-full rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-2 shadow-sm">
        <TimeOfDayCueBadge cue={timeOfDayCue} />
        <QuestionIllustration imageId={imageId} alt={alt} zoomable className="w-full" />
      </div>
    );
  }
  return (
    <div className="flex justify-center">
      <div className="relative w-full max-w-[360px] rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-2 shadow-sm">
        <TimeOfDayCueBadge cue={timeOfDayCue} />
        <QuestionIllustration
          imageId={imageId}
          alt={alt}
          zoomable={isRaster}
          className="w-full h-48 sm:h-56 rounded-xl"
        />
      </div>
    </div>
  );
};

const QuestionStem: React.FC<{
  prompt: NormalizedQuestionPrompt;
  centered?: boolean;
  speakerTone?: 'sky' | 'purple';
  className?: string;
}> = ({ prompt, centered = false, speakerTone = 'sky', className = '' }) => {
  if (!prompt.questionTextEn) return null;
  const btnCls =
    speakerTone === 'purple'
      ? 'bg-purple-100 text-[#7C3AED] hover:bg-purple-200'
      : 'bg-sky-100 text-[#0284C7] hover:bg-sky-200';
  return (
    <div
      className={`flex items-start gap-2.5 ${centered ? 'justify-center text-center' : ''} ${className}`}
    >
      {prompt.showSpeaker && prompt.ttsText && (
        <button
          type="button"
          onClick={() => soundService.speakEnglish(prompt.ttsText)}
          className={`shrink-0 w-9 h-9 rounded-xl ${btnCls} flex items-center justify-center transition-colors cursor-pointer mt-0.5`}
          title="Nghe đọc câu hỏi"
          aria-label="Nghe đọc câu hỏi"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      )}
      <p className="text-[20px] sm:text-[24px] font-bold text-slate-900 leading-snug whitespace-pre-line">
        {renderFormattedText(prompt.questionTextEn)}
      </p>
    </div>
  );
};

function getTypingInputSanityHint(question: QuestionItem, rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const accepted = (question.acceptedAnswers || []).map((a) => stripFormattingTags(a).trim()).filter(Boolean);

  // 1. Unexpected stray symbols not present in any accepted answer
  const straySymbolMatch = trimmed.match(/[@#$%^*=+/\\_{}[\]<>~|]/);
  if (straySymbolMatch && !accepted.some((a) => a.includes(straySymbolMatch[0]))) {
    return `Có ký tự lạ "${straySymbolMatch[0]}" trong ô trả lời — em kiểm tra lại kẻo gõ nhầm nhé.`;
  }

  // 2. Accidental digits when accepted answers are purely alphabetic words
  if (
    /\d/.test(trimmed) &&
    accepted.length > 0 &&
    accepted.every((a) => !/\d/.test(a)) &&
    question.questionType !== 'ClockReading'
  ) {
    return 'Đáp án câu này là chữ Tiếng Anh (không có chữ số) — em kiểm tra lại nhé.';
  }

  // 3. Word-count sanity check when question explicitly expects a single word
  const words = trimmed.split(/\s+/).filter(Boolean);
  const maxAcceptedWords = accepted.reduce(
    (max, a) => Math.max(max, a.split(/\s+/).filter(Boolean).length),
    0
  );
  const asksOneWord = /\b(one\s+(?:missing\s+)?word|a\s+word|1\s+từ)\b/i.test(
    `${question.instruction || ''} ${question.questionText || ''}`
  );
  if (
    maxAcceptedWords === 1 &&
    ((asksOneWord && words.length >= 2) ||
      (['WordForm', 'ListeningDictation', 'FillBlank'].includes(question.questionType) &&
        words.length >= 3))
  ) {
    return `Câu này chỉ cần điền 1 từ ngắn — em đang nhập ${words.length} từ, hãy kiểm tra lại nhé!`;
  }

  return null;
}

const TypingSanityHint: React.FC<{
  question: QuestionItem;
  value: string;
  locked: boolean;
}> = ({ question, value, locked }) => {
  if (locked || !value.trim()) return null;
  const hint = getTypingInputSanityHint(question, value);
  if (!hint) return null;
  return (
    <div className="flex items-start gap-1.5 text-xs font-bold text-amber-800 bg-amber-50/90 border border-amber-200 rounded-xl px-3 py-2">
      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
      <span>{hint}</span>
    </div>
  );
};

interface QuestionRendererProps {
  question: QuestionItem;
  optionOrder?: string[];
  value: unknown;
  onChange: (val: unknown) => void;
  checkedResult?: GradeResult;
  onTriggerCheck?: () => void;
  eliminatedOptionIds?: string[];
  manualEliminatedOptionIds?: string[];
  onToggleManualEliminate?: (optionId: string) => void;
  wrongAttemptOptionId?: string;
  isExamMode?: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];

// Distinct high-contrast pair styles for Matching (up to 10 pairs, paired with numeric tags for colorblind safety)
const PAIR_COLORS = [
  { bg: 'bg-sky-100', border: 'border-sky-500', text: 'text-sky-900', badge: 'bg-sky-600 text-white' },
  { bg: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-900', badge: 'bg-purple-600 text-white' },
  { bg: 'bg-amber-100', border: 'border-amber-500', text: 'text-amber-900', badge: 'bg-amber-600 text-white' },
  { bg: 'bg-emerald-100', border: 'border-emerald-500', text: 'text-emerald-900', badge: 'bg-emerald-600 text-white' },
  { bg: 'bg-rose-100', border: 'border-rose-500', text: 'text-rose-900', badge: 'bg-rose-600 text-white' },
  { bg: 'bg-cyan-100', border: 'border-cyan-500', text: 'text-cyan-900', badge: 'bg-cyan-600 text-white' },
  { bg: 'bg-indigo-100', border: 'border-indigo-500', text: 'text-indigo-900', badge: 'bg-indigo-600 text-white' },
  { bg: 'bg-orange-100', border: 'border-orange-500', text: 'text-orange-900', badge: 'bg-orange-600 text-white' },
  { bg: 'bg-teal-100', border: 'border-teal-500', text: 'text-teal-900', badge: 'bg-teal-600 text-white' },
  { bg: 'bg-fuchsia-100', border: 'border-fuchsia-500', text: 'text-fuchsia-900', badge: 'bg-fuchsia-600 text-white' },
];

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  optionOrder,
  value,
  onChange,
  checkedResult,
  onTriggerCheck,
  eliminatedOptionIds,
  manualEliminatedOptionIds,
  onToggleManualEliminate,
  wrongAttemptOptionId,
  isExamMode = false,
}) => {
  const locked = Boolean(checkedResult);
  const eliminatedSet = useMemo(() => new Set(eliminatedOptionIds || []), [eliminatedOptionIds]);
  const manualEliminatedSet = useMemo(
    () => new Set(manualEliminatedOptionIds || []),
    [manualEliminatedOptionIds]
  );
  const prompt = useMemo(() => getNormalizedQuestionPrompt(question), [question]);

  // Ordered options (shuffled on fresh start if provided, preserved across reloads)
  const orderedOptions = useMemo<QuestionOption[]>(() => {
    const opts = question.options || [];
    if (!optionOrder || optionOrder.length === 0) return opts;
    const byId = new Map(opts.map((o) => [o.id, o]));
    const ordered = optionOrder.map((id) => byId.get(id)).filter(Boolean) as QuestionOption[];
    const missing = opts.filter((o) => !optionOrder.includes(o.id));
    return [...ordered, ...missing];
  }, [question.options, optionOrder]);

  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const openTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isReadingMcq =
    question.questionType === 'ReadingComprehension' && (question.options?.length ?? 0) >= 2;

  // Auto-focus primary text input when switching to a typing question
  useEffect(() => {
    if (locked) return;
    if (
      ['WordForm', 'ImageCompletion', 'ClockReading', 'ListeningDictation', 'FillBlank', 'Translation'].includes(
        question.questionType
      ) ||
      (question.questionType === 'ReadingComprehension' && !isReadingMcq && question.gradingPolicy !== 'SELF_REVIEW')
    ) {
      singleInputRef.current?.focus();
    } else if (
      question.questionType === 'ReadingComprehension' &&
      !isReadingMcq &&
      question.gradingPolicy === 'SELF_REVIEW'
    ) {
      openTextareaRef.current?.focus();
    }
  }, [question.id, question.questionType, question.gradingPolicy, isReadingMcq, locked]);

  // Keyboard shortcuts: 1-6 / A-F (and T/F for TrueFalse, R to replay audio) for choice questions
  useEffect(() => {
    if (
      locked ||
      !(
        [
          'MultipleChoice',
          'MultipleAcceptedChoice',
          'TrueFalse',
          'ReadingTrueFalse',
          'ListeningChoice',
        ].includes(question.questionType) || isReadingMcq
      )
    ) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toUpperCase();

      let idx = OPTION_LETTERS.indexOf(key);
      if (idx < 0 && /^[1-6]$/.test(e.key)) {
        idx = Number(e.key) - 1;
      }
      if (
        idx < 0 &&
        (question.questionType === 'TrueFalse' || question.questionType === 'ReadingTrueFalse')
      ) {
        if (key === 'T') idx = 0;
        else if (key === 'F') idx = 1;
      }

      if (idx >= 0 && idx < orderedOptions.length) {
        const picked = orderedOptions[idx];
        if (eliminatedSet.has(picked.id) || manualEliminatedSet.has(picked.id)) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        soundService.playClick();
        onChange(picked.id);
      } else if (e.key === 'Enter' && !e.defaultPrevented && value && onTriggerCheck) {
        e.preventDefault();
        onTriggerCheck();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    locked,
    question.questionType,
    orderedOptions,
    eliminatedSet,
    manualEliminatedSet,
    onChange,
    value,
    onTriggerCheck,
  ]);

  // Keyboard shortcuts for ClockSetting (ArrowUp/Down ±1h, ArrowLeft/Right ±5m, R to speak)
  useEffect(() => {
    if (locked || question.questionType !== 'ClockSetting' || !question.clockData) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.getAttribute('role') === 'slider')
      ) {
        return;
      }
      const clockVal: ClockAnswerValue =
        value && typeof value === 'object' ? (value as ClockAnswerValue) : { hour: 12, minute: 0 };

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        soundService.playClick();
        onChange({ hour: (clockVal.hour % 12) + 1, minute: clockVal.minute });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        soundService.playClick();
        onChange({ hour: clockVal.hour === 1 ? 12 : clockVal.hour - 1, minute: clockVal.minute });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        soundService.playClick();
        onChange({ hour: clockVal.hour, minute: (clockVal.minute + 5) % 60 });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundService.playClick();
        onChange({ hour: clockVal.hour, minute: (clockVal.minute + 55) % 60 });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locked, question.questionType, question.clockData, value, onChange]);

  // Keyboard shortcut 1/2 for Part 23 was/were quick select when not typing
  useEffect(() => {
    if (locked || !(question.originalPart === 23 && question.questionType === 'FillBlank')) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === '1') {
        e.preventDefault();
        soundService.playClick();
        onChange('was');
      } else if (e.key === '2') {
        e.preventDefault();
        soundService.playClick();
        onChange('were');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locked, question.originalPart, question.questionType, onChange]);

  // ===================== 1. MULTIPLE CHOICE / TRUE-FALSE / LISTENING CHOICE =====================
  if (
    question.questionType === 'MultipleChoice' ||
    question.questionType === 'MultipleAcceptedChoice' ||
    question.questionType === 'TrueFalse' ||
    question.questionType === 'ReadingTrueFalse' ||
    question.questionType === 'ListeningChoice' ||
    isReadingMcq
  ) {
    const selectedId = typeof value === 'string' ? value : '';
    const correctIds = question.correctOptionIds || [];
    const isTickCross = question.questionType === 'TrueFalse';
    const isListening = question.questionType === 'ListeningChoice';
    const hasPictureOptions = orderedOptions.some((o) => Boolean(o.imageAsset));

    return (
      <div className="space-y-4">
        <QuestionImageBanner
          imageId={question.imageAssets?.[0]}
          timeOfDayCue={question.imageTimeOfDayCue}
        />

        {(isListening || Boolean(question.audioAsset)) && (question.audioScript || question.audioAsset) && (
          <ListeningAudioBar
            questionId={question.id}
            title={
              question.audioAsset
                ? `File nghe bài thi · Câu ${question.originalQuestionNumber}`
                : 'Bài nghe (Listening Audio)'
            }
            subtitle={
              question.audioAsset
                ? 'Hỗ trợ tua -5s, nghe chậm 0.8x, phát 2 lần chuẩn thi (phím R)'
                : 'Nhấn Nghe ngay (phím R) hoặc chọn tốc độ 0.8x / Nghe 2 lần'
            }
            audioAsset={question.audioAsset}
            audioScript={question.audioScript}
            disableSpeaker={question.disableSpeaker}
            isExamMode={isExamMode}
          />
        )}

        <QuestionStem prompt={prompt} />

        <div
          className={
            hasPictureOptions
              ? 'grid grid-cols-1 sm:grid-cols-3 gap-3.5'
              : 'grid grid-cols-1 sm:grid-cols-2 gap-3.5'
          }
        >
          {orderedOptions.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isCorrectOpt = correctIds.includes(opt.id);
            const isHintEliminated = !locked && eliminatedSet.has(opt.id);
            const isManualEliminated = !locked && !isHintEliminated && manualEliminatedSet.has(opt.id);
            const isEliminated = isHintEliminated || isManualEliminated;
            const isPriorWrong = !locked && Boolean(wrongAttemptOptionId) && wrongAttemptOptionId === opt.id;
            const isTickOpt = isTickCross && idx === 0;
            const canManualToggle = !locked && !isHintEliminated && Boolean(onToggleManualEliminate);

            const handleToggleStrike = (e: React.MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              if (!canManualToggle || !onToggleManualEliminate) return;
              soundService.playClick();
              onToggleManualEliminate(opt.id);
              if (!isManualEliminated && isSelected) {
                onChange('');
              }
            };

            let cardClass =
              'bg-white border-2 border-slate-200 hover:border-[#38BDF8] hover:bg-sky-50/60 text-slate-800 shadow-[0_4px_0_#CBD5E1]';

            if (isEliminated) {
              cardClass =
                'bg-slate-100/90 border-2 border-dashed border-slate-300 text-slate-400 opacity-60 shadow-none';
            } else if (!locked && isSelected) {
              cardClass = isPriorWrong
                ? 'bg-rose-50/85 border-2 border-rose-400 text-rose-950 shadow-[0_4px_0_#FB7185]'
                : 'bg-sky-50 border-2 border-[#0284C7] text-sky-950 shadow-[0_4px_0_#0284C7]';
            } else if (!locked && isPriorWrong) {
              cardClass =
                'bg-rose-50/55 border-2 border-dashed border-rose-300 hover:border-rose-400 text-rose-800/80 shadow-none';
            } else if (locked) {
              if (isCorrectOpt) {
                cardClass =
                  'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 shadow-[0_4px_0_#16A34A]';
              } else if (isSelected && !isCorrectOpt) {
                cardClass =
                  'bg-rose-50 border-2 border-rose-500 text-rose-950 shadow-[0_4px_0_#E11D48]';
              } else {
                cardClass = 'bg-slate-50 border-2 border-slate-200 text-slate-600 opacity-85';
              }
            }

            if (hasPictureOptions && opt.imageAsset) {
              return (
                <div
                  key={opt.id}
                  role="button"
                  tabIndex={locked || isHintEliminated ? -1 : 0}
                  aria-disabled={locked || isEliminated}
                  aria-label={`Chọn hình ${OPTION_LETTERS[idx]}`}
                  onContextMenu={canManualToggle ? handleToggleStrike : undefined}
                  onKeyDown={(e) => {
                    if (locked || isEliminated) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      soundService.playClick();
                      onChange(opt.id);
                    }
                  }}
                  onClick={() => {
                    if (locked || isEliminated) return;
                    soundService.playClick();
                    onChange(opt.id);
                  }}
                  className={`relative rounded-2xl p-3 flex flex-col gap-2.5 text-left transition-all select-none ${
                    locked || isHintEliminated
                      ? 'cursor-not-allowed'
                      : isManualEliminated
                        ? 'cursor-default'
                        : 'cursor-pointer'
                  } ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-9 h-9 rounded-xl font-display font-extrabold text-lg flex items-center justify-center shrink-0 ${
                        locked && isCorrectOpt
                          ? 'bg-emerald-500 text-white'
                          : locked && isSelected && !isCorrectOpt
                            ? 'bg-rose-500 text-white'
                            : isEliminated
                              ? 'bg-slate-200 text-slate-400 line-through'
                              : isSelected
                                ? isPriorWrong
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-[#0284C7] text-white'
                                : isPriorWrong
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isHintEliminated && (
                        <span className="text-[11px] font-extrabold text-slate-500">Gợi ý loại</span>
                      )}
                      {isPriorWrong && !isEliminated && (
                        <span className="text-[11px] font-extrabold text-rose-700">Đã thử</span>
                      )}
                      {canManualToggle && (
                        <button
                          type="button"
                          onClick={handleToggleStrike}
                          title={
                            isManualEliminated
                              ? 'Khôi phục đáp án này'
                              : 'Gạch loại trừ đáp án sai (hoặc chuột phải)'
                          }
                          aria-label={
                            isManualEliminated
                              ? `Khôi phục đáp án ${OPTION_LETTERS[idx]}`
                              : `Gạch loại trừ đáp án ${OPTION_LETTERS[idx]}`
                          }
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                            isManualEliminated
                              ? 'bg-white border-slate-300 text-slate-700 hover:bg-sky-50 hover:text-[#0284C7]'
                              : 'bg-slate-50/90 border-slate-200 text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                          }`}
                        >
                          {isManualEliminated ? (
                            <Undo2 className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                      {locked && isCorrectOpt && <Check className="w-5 h-5 text-emerald-600 shrink-0" />}
                      {locked && isSelected && !isCorrectOpt && <X className="w-5 h-5 text-rose-600 shrink-0" />}
                    </div>
                  </div>

                  <div className={`relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-white border border-slate-100 p-1.5 ${isEliminated ? 'grayscale opacity-60' : ''}`}>
                    <TimeOfDayCueBadge cue={opt.timeOfDayCue} />
                    <QuestionIllustration
                      imageId={opt.imageAsset}
                      alt={`Picture ${OPTION_LETTERS[idx]}`}
                      className="w-full h-full"
                    />
                  </div>

                  {locked && (
                    <div className="text-xs font-bold text-center text-slate-700 leading-snug pt-0.5">
                      {opt.text}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <div
                key={opt.id}
                role="button"
                tabIndex={locked || isHintEliminated ? -1 : 0}
                aria-disabled={locked || isEliminated}
                onContextMenu={canManualToggle ? handleToggleStrike : undefined}
                onKeyDown={(e) => {
                  if (locked || isEliminated) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    soundService.playClick();
                    onChange(opt.id);
                  }
                }}
                onClick={() => {
                  if (locked || isEliminated) return;
                  soundService.playClick();
                  onChange(opt.id);
                }}
                className={`min-h-[60px] px-4 py-3.5 rounded-2xl text-left flex items-center gap-3 transition-all select-none ${
                  locked || isHintEliminated
                    ? 'cursor-not-allowed'
                    : isManualEliminated
                      ? 'cursor-default'
                      : 'cursor-pointer'
                } ${cardClass}`}
              >
                <span
                  className={`w-10 h-10 rounded-xl font-display font-extrabold text-xl flex items-center justify-center shrink-0 ${
                    locked && isCorrectOpt
                      ? 'bg-emerald-500 text-white'
                      : locked && isSelected && !isCorrectOpt
                        ? 'bg-rose-500 text-white'
                        : isEliminated
                          ? 'bg-slate-200 text-slate-400 line-through'
                          : isSelected
                            ? isPriorWrong
                              ? 'bg-rose-500 text-white'
                              : 'bg-[#0284C7] text-white'
                            : isPriorWrong
                              ? 'bg-rose-100 text-rose-700'
                              : isTickCross
                                ? isTickOpt
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                                : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isTickCross ? (isTickOpt ? '✓' : '×') : OPTION_LETTERS[idx]}
                </span>
                <span className={`text-[19px] md:text-[21px] font-bold flex-1 ${isEliminated ? 'line-through decoration-2' : ''}`}>
                  {renderFormattedText(opt.text)}
                </span>
                {isHintEliminated && (
                  <span className="text-[11px] font-extrabold text-slate-500 shrink-0">
                    Gợi ý loại
                  </span>
                )}
                {isPriorWrong && !isEliminated && (
                  <span className="text-[11px] font-extrabold text-rose-700 shrink-0">
                    Đã thử
                  </span>
                )}
                {canManualToggle && (
                  <button
                    type="button"
                    onClick={handleToggleStrike}
                    title={
                      isManualEliminated
                        ? 'Khôi phục đáp án này'
                        : 'Gạch loại trừ đáp án sai (hoặc chuột phải)'
                    }
                    aria-label={
                      isManualEliminated
                        ? `Khôi phục đáp án ${OPTION_LETTERS[idx]}`
                        : `Gạch loại trừ đáp án ${OPTION_LETTERS[idx]}`
                    }
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      isManualEliminated
                        ? 'bg-white border-slate-300 text-slate-700 hover:bg-sky-50 hover:text-[#0284C7]'
                        : 'bg-slate-50/80 border-slate-200/80 text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    {isManualEliminated ? (
                      <Undo2 className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
                {locked && isCorrectOpt && <Check className="w-6 h-6 text-emerald-600 shrink-0" />}
                {locked && isSelected && !isCorrectOpt && <X className="w-6 h-6 text-rose-600 shrink-0" />}
              </div>
            );
          })}
        </div>

        {!locked && Boolean(onToggleManualEliminate) && orderedOptions.length >= 3 && (
          <p className="text-[11px] font-semibold text-slate-400 text-right">
            Mẹo suy luận: Nhấn biểu tượng gạch mắt (hoặc chuột phải) để gạch loại trừ phương án em thấy sai.
          </p>
        )}
      </div>
    );
  }

  // ===================== 2. LETTER REORDER =====================
  if (question.questionType === 'LetterReorder') {
    return (
      <LetterReorderBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
      />
    );
  }

  // ===================== 3. WORD REORDER =====================
  if (question.questionType === 'WordReorder') {
    return (
      <WordReorderBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
      />
    );
  }

  // ===================== 4. FILL MISSING LETTERS =====================
  if (question.questionType === 'FillMissingLetters') {
    return (
      <FillMissingLettersBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
        onTriggerCheck={onTriggerCheck}
      />
    );
  }

  // ===================== 5. MULTIPLE BLANKS (Part 15 & Part 16 Q3–4) =====================
  if (question.questionType === 'MultipleBlanks' && question.blanks) {
    return (
      <MultipleBlanksBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
        onTriggerCheck={onTriggerCheck}
      />
    );
  }

  // ===================== 6. WORD BANK COMPLETION (Part 18) =====================
  if (question.questionType === 'WordBankCompletion' && question.wordBank) {
    return (
      <WordBankCompletionBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        onTriggerCheck={onTriggerCheck}
      />
    );
  }

  // ===================== 7. WORD FORM (Part 21) =====================
  if (question.questionType === 'WordForm') {
    const textVal = typeof value === 'string' ? value : '';
    return (
      <div className="space-y-4">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        <QuestionStem prompt={prompt} />

        {question.wordFormBase && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-sm font-bold text-purple-800">
            <span>Word:</span>
            <span className="font-display text-base text-[#7C3AED] font-extrabold">
              ({question.wordFormBase})
            </span>
          </div>
        )}

        <input
          ref={singleInputRef}
          type="text"
          disabled={locked}
          value={textVal}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !locked && textVal.trim() && onTriggerCheck) {
              e.preventDefault();
              onTriggerCheck();
            }
          }}
          aria-label="Type the correct form"
          placeholder="Type the correct form..."
          className="w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#7C3AED] focus:outline-none disabled:bg-slate-100"
        />
        <TypingSanityHint question={question} value={textVal} locked={locked} />
      </div>
    );
  }

  // ===================== 8. IMAGE COMPLETION (Part 10) =====================
  if (question.questionType === 'ImageCompletion') {
    const textVal = typeof value === 'string' ? value : '';
    return (
      <div className="space-y-4">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        <QuestionStem prompt={prompt} />

        <input
          ref={singleInputRef}
          type="text"
          disabled={locked}
          value={textVal}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !locked && textVal.trim() && onTriggerCheck) {
              e.preventDefault();
              onTriggerCheck();
            }
          }}
          aria-label="Type your answer"
          placeholder="Type your answer..."
          className="w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
        />
        <TypingSanityHint question={question} value={textVal} locked={locked} />
      </div>
    );
  }

  // ===================== 9. IMAGE NUMBERING BOARD (Part 22) =====================
  if (question.questionType === 'ImageNumbering' && question.imageNumbering) {
    return (
      <ImageNumberingBlock
        question={question}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
      />
    );
  }

  // ===================== 10. CLOCK READING =====================
  if (question.questionType === 'ClockReading' && question.clockData) {
    const textVal = typeof value === 'string' ? value : '';
    const hasInvalidNumeric = containsDigitOrNumericTime(textVal);
    return (
      <div className="space-y-4">
        <QuestionStem prompt={prompt} centered />
        <ClockSVG hour={question.clockData.hour} minute={question.clockData.minute} interactive={false} size={220} />
        <div className="max-w-md mx-auto space-y-2">
          <input
            ref={singleInputRef}
            type="text"
            disabled={locked}
            value={textVal}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !locked && textVal.trim() && !hasInvalidNumeric && onTriggerCheck) {
                e.preventDefault();
                onTriggerCheck();
              }
            }}
            aria-label="Write the time in words"
            placeholder="e.g. eight thirty"
            className={`w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 focus:outline-none disabled:bg-slate-100 ${
              hasInvalidNumeric && !locked
                ? 'border-rose-400 bg-rose-50/50 focus:border-rose-500'
                : 'border-slate-300 bg-white focus:border-[#0284C7]'
            }`}
          />
          {hasInvalidNumeric && !locked && (
            <div className="flex items-start gap-1.5 text-xs font-bold text-rose-600">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Không được điền dạng số (giờ:phút). Em hãy viết giờ bằng chữ Tiếng Anh nhé!</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===================== 11. CLOCK SETTING =====================
  if (question.questionType === 'ClockSetting' && question.clockData) {
    const clockVal: ClockAnswerValue =
      value && typeof value === 'object'
        ? (value as ClockAnswerValue)
        : { hour: 12, minute: 0 };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center">
          <p className="text-3xl md:text-4xl font-display font-extrabold text-[#7C3AED]">
            {prompt.questionTextEn || question.questionText}
          </p>
        </div>
        <ClockSVG
          hour={clockVal.hour}
          minute={clockVal.minute}
          interactive={true}
          disabled={locked}
          onChange={(h, m) => onChange({ hour: h, minute: m })}
          size={240}
        />
      </div>
    );
  }

  // ===================== 12. MATCHING =====================
  if (question.questionType === 'Matching' && question.matchingPairs) {
    return (
      <MatchingBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
        isExamMode={isExamMode}
      />
    );
  }

  // ===================== 12B. COLUMN SORT (DRAG & DROP) =====================
  if (question.questionType === 'ColumnSort' && question.columnSort) {
    return (
      <ColumnSortBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
      />
    );
  }

  // ===================== 12C. WORD HIGHLIGHT (TAP WORDS IN SENTENCE) =====================
  if (question.questionType === 'WordHighlight' && question.wordHighlight) {
    return (
      <WordHighlightBlock
        question={question}
        prompt={prompt}
        value={value}
        onChange={onChange}
        locked={locked}
        checkedResult={checkedResult}
      />
    );
  }

  // ===================== 13. ERROR CORRECTION =====================
  if (question.questionType === 'ErrorCorrection' && question.errorCorrection) {
    return (
      <ErrorCorrectionBlock
        question={question}
        value={value}
        onChange={onChange}
        locked={locked}
        onTriggerCheck={onTriggerCheck}
      />
    );
  }

  // ===================== 14. READING COMPREHENSION (Part 11 open & Part 16 short fill) =====================
  if (question.questionType === 'ReadingComprehension') {
    const textVal = typeof value === 'string' ? value : '';
    const isLongOpenAnswer = question.gradingPolicy === 'SELF_REVIEW';

    return (
      <div className="space-y-4">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        <QuestionStem prompt={prompt} speakerTone="purple" />

        {isLongOpenAnswer ? (
          <textarea
            ref={openTextareaRef}
            rows={3}
            disabled={locked}
            value={textVal}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !locked && textVal.trim() && onTriggerCheck) {
                e.preventDefault();
                onTriggerCheck();
              }
            }}
            aria-label="Write your answer in English"
            placeholder="Write your answer in English..."
            className="w-full px-4 py-3 text-lg font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#7C3AED] focus:outline-none disabled:bg-slate-100"
          />
        ) : (
          <input
            ref={singleInputRef}
            type="text"
            disabled={locked}
            value={textVal}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !locked && textVal.trim() && onTriggerCheck) {
                e.preventDefault();
                onTriggerCheck();
              }
            }}
            aria-label="Type the missing word"
            placeholder="Type the missing word..."
            className="w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#7C3AED] focus:outline-none disabled:bg-slate-100"
          />
        )}
        {!isLongOpenAnswer && (
          <TypingSanityHint question={question} value={textVal} locked={locked} />
        )}
      </div>
    );
  }

  // ===================== 14B. LISTENING DICTATION (Nghe và điền từ / viết câu) =====================
  if (question.questionType === 'ListeningDictation') {
    const textVal = typeof value === 'string' ? value : '';
    return (
      <div className="space-y-4">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        {(question.audioScript || question.audioAsset) && (
          <ListeningAudioBar
            questionId={question.id}
            title={
              question.audioAsset
                ? `Audio · Part ${question.originalPart}`
                : 'Bài nghe điền từ (Listening Dictation)'
            }
            subtitle="Hỗ trợ tua -5s, nghe chậm 0.8x, phát 2 lần (phím R)"
            audioAsset={question.audioAsset}
            audioScript={question.audioScript}
            disableSpeaker={question.disableSpeaker}
            isExamMode={isExamMode}
          />
        )}

        <QuestionStem prompt={prompt} />

        <input
          ref={singleInputRef}
          type="text"
          disabled={locked}
          value={textVal}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !locked && textVal.trim() && onTriggerCheck) {
              e.preventDefault();
              onTriggerCheck();
            }
          }}
          aria-label="Type the missing word"
          placeholder="Type the missing word..."
          className="w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
        />
        <TypingSanityHint question={question} value={textVal} locked={locked} />
      </div>
    );
  }

  // ===================== 15. FILL BLANK / TRANSLATION =====================
  const textVal = typeof value === 'string' ? value : '';
  const isPart23WasWere = question.originalPart === 23 && question.questionType === 'FillBlank';
  const isStressMarkFill =
    question.questionType === 'FillBlank' &&
    Boolean(question.acceptedAnswers?.[0]) &&
    /^[a-zA-Z]*'[a-zA-Z]+$/.test(question.acceptedAnswers![0].trim()) &&
    /trọng âm|stress/i.test(`${question.instruction || ''} ${question.grammarPoint || ''}`);
  const stressCandidates = isStressMarkFill
    ? buildStressMarkCandidates(question.id, question.acceptedAnswers![0])
    : [];

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <QuestionStem prompt={prompt} />

      {isPart23WasWere && (
        <div className="flex items-center gap-2.5 flex-wrap">
          {['was', 'were'].map((word) => (
            <button
              key={word}
              type="button"
              disabled={locked}
              onClick={() => {
                soundService.playClick();
                onChange(word);
              }}
              className={`min-h-[42px] px-5 py-1.5 rounded-xl font-display font-extrabold text-lg transition-all cursor-pointer disabled:cursor-default inline-flex items-center ${
                textVal.trim().toLowerCase() === word
                  ? 'bg-[#0284C7] text-white shadow-[0_3px_0_#0369A1]'
                  : 'bg-white border-2 border-sky-300 text-sky-900 hover:bg-sky-50'
              }`}
            >
              {word}
            </button>
          ))}
        </div>
      )}

      {stressCandidates.length >= 2 && (
        <div className="p-4 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-2.5">
          <div className="text-xs sm:text-sm font-extrabold text-[#0369A1]">
            Chạm nhanh vào cách đặt dấu trọng âm (&apos;) đúng hoặc tự gõ ở ô bên dưới:
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {stressCandidates.map((cand) => {
              const isPicked = textVal.trim().toLowerCase() === cand.toLowerCase();
              const isCorrectChoice =
                locked &&
                (question.acceptedAnswers || []).some(
                  (a) => a.trim().toLowerCase() === cand.toLowerCase()
                );
              let btnCls =
                'bg-white border-2 border-sky-300 text-slate-900 shadow-[0_3px_0_#38BDF8] hover:bg-sky-50';
              if (locked) {
                if (isCorrectChoice) {
                  btnCls =
                    'bg-emerald-50 border-2 border-emerald-500 text-emerald-900 shadow-[0_3px_0_#16A34A]';
                } else if (isPicked) {
                  btnCls =
                    'bg-rose-50 border-2 border-rose-500 text-rose-900 shadow-[0_3px_0_#E11D48]';
                } else {
                  btnCls = 'bg-slate-50 border-2 border-slate-200 text-slate-500 opacity-80';
                }
              } else if (isPicked) {
                btnCls = 'bg-[#0284C7] border-2 border-[#0369A1] text-white shadow-[0_3px_0_#0369A1]';
              }
              return (
                <button
                  key={cand}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    soundService.playClick();
                    onChange(cand);
                  }}
                  className={`min-h-[50px] px-6 py-2 rounded-2xl font-display font-extrabold text-xl sm:text-2xl tracking-wide transition-all cursor-pointer disabled:cursor-default inline-flex items-center gap-2 ${btnCls}`}
                >
                  <span>{cand}</span>
                  {locked && isCorrectChoice && <Check className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {locked && isPicked && !isCorrectChoice && <X className="w-5 h-5 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <input
        ref={singleInputRef}
        type="text"
        disabled={locked}
        value={textVal}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !locked && textVal.trim() && onTriggerCheck) {
            e.preventDefault();
            onTriggerCheck();
          }
        }}
        aria-label={
          question.questionType === 'Translation'
            ? 'Write the English translation'
            : isStressMarkFill
              ? "Type the word with stress mark (e.g. 'sunny or to'day)"
              : 'Type your answer'
        }
        placeholder={
          question.questionType === 'Translation'
            ? 'Write the English translation...'
            : isStressMarkFill
              ? "e.g. 'sunny or to'day..."
              : 'Type your answer...'
        }
        className="w-full min-h-[54px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
      />
      <TypingSanityHint question={question} value={textVal} locked={locked} />
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: LETTER REORDER (Unique IDs + Tap + Drag + Undo/Reset)
// ============================================================================
interface LetterTile {
  id: string;
  char: string;
}

const LetterReorderBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
}> = ({ question, prompt, value, onChange, locked }) => {
  const allTiles = useMemo<LetterTile[]>(
    () =>
      ensureShuffledLetterTiles(
        question.id,
        question.letterTiles || [],
        question.acceptedAnswers
      ).map((char, idx) => ({ id: `${question.id}-lt-${idx}`, char })),
    [question.id, question.letterTiles, question.acceptedAnswers]
  );

  const placed: LetterTile[] = Array.isArray(value) ? (value as LetterTile[]) : [];
  const placedIds = new Set(placed.map((t) => t.id));
  const pool = allTiles.filter((t) => !placedIds.has(t.id));

  const placeTile = (tile: LetterTile) => {
    if (locked || placedIds.has(tile.id)) return;
    soundService.playClick();
    onChange([...placed, tile]);
  };

  const removeTile = (tileId: string) => {
    if (locked) return;
    soundService.playClick();
    onChange(placed.filter((t) => t.id !== tileId));
  };

  const handleUndo = () => {
    if (locked || placed.length === 0) return;
    soundService.playClick();
    onChange(placed.slice(0, -1));
  };

  const handleReset = () => {
    if (locked || placed.length === 0) return;
    soundService.playClick();
    onChange([]);
  };

  const handleDropToAnswer = (e: React.DragEvent) => {
    e.preventDefault();
    if (locked) return;
    const tileId = e.dataTransfer.getData('text/plain');
    const found = allTiles.find((t) => t.id === tileId);
    if (found && !placedIds.has(found.id)) {
      placeTile(found);
    }
  };

  // Allow physical keyboard typing (A-Z / Space / Backspace / Escape) alongside tap & drag
  useEffect(() => {
    if (locked) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (placed.length > 0) {
          e.preventDefault();
          handleReset();
        }
        return;
      }

      if (e.key === 'Backspace') {
        if (placed.length > 0) {
          e.preventDefault();
          soundService.playClick();
          onChange(placed.slice(0, -1));
        }
        return;
      }

      if (e.key.length === 1 && /^[a-zA-Z \-]$/.test(e.key)) {
        const lower = e.key.toLowerCase();
        // Prefer exact case match first, then case-insensitive match from remaining pool
        const exact = pool.find((t) => t.char === e.key);
        const match = exact || pool.find((t) => t.char.toLowerCase() === lower);
        if (match) {
          e.preventDefault();
          placeTile(match);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const assembledPreview = placed.map((t) => t.char).join('');

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <QuestionStem prompt={prompt} />

      {/* Answer slot board with clear individual numbered slots */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropToAnswer}
        className="p-5 sm:p-6 rounded-2xl bg-sky-50/70 border-2 border-sky-200 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {allTiles.map((_, slotIdx) => {
            const tile = placed[slotIdx];
            const isNextSlot = !locked && slotIdx === placed.length;

            if (tile) {
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={locked}
                  onClick={() => removeTile(tile.id)}
                  className="w-14 h-15 sm:w-16 sm:h-16 rounded-2xl bg-[#0284C7] border-2 border-[#0369A1] text-white font-letter font-bold text-[30px] sm:text-[34px] leading-none flex items-center justify-center shadow-[0_4px_0_#0369A1] hover:bg-sky-600 transition-transform active:translate-y-0.5 cursor-pointer disabled:cursor-default"
                  title="Nhấn để trả chữ cái về khay"
                  aria-label={`Ô ${slotIdx + 1}: chữ ${tile.char}. Nhấn để bỏ ra`}
                >
                  {tile.char === ' ' ? '␣' : tile.char}
                </button>
              );
            }

            return (
              <div
                key={`empty-${slotIdx}`}
                aria-label={`Ô trống số ${slotIdx + 1}`}
                className={`w-14 h-15 sm:w-16 sm:h-16 rounded-2xl border-2 border-dashed flex items-center justify-center select-none transition-colors ${
                  isNextSlot
                    ? 'bg-white border-[#0284C7] text-[#0284C7] ring-2 ring-sky-200'
                    : 'bg-white/90 border-sky-300 text-[#0284C7]'
                }`}
              >
                <span className="text-sm font-bold tabular-nums">{slotIdx + 1}</span>
              </div>
            );
          })}
        </div>

        <div className="text-center text-sm sm:text-base font-semibold text-slate-600 min-h-[24px]">
          {placed.length === 0 ? (
            <span>Chạm từng chữ cái bên dưới để ghép từ.</span>
          ) : (
            <span>
              Từ em đang ghép:{' '}
              <strong className="font-letter font-bold text-xl text-[#0369A1] tracking-wide">
                {assembledPreview}
              </strong>
            </span>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-sm font-semibold text-slate-600">
          Đã ghép:{' '}
          <strong className="text-slate-900 tabular-nums">
            {placed.length}/{allTiles.length}
          </strong>{' '}
          chữ cái
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={locked || placed.length === 0}
            onClick={handleUndo}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-sm"
          >
            <Undo2 className="w-4 h-4" />
            Hoàn tác
          </button>
          <button
            type="button"
            disabled={locked || placed.length === 0}
            onClick={handleReset}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Làm lại
          </button>
        </div>
      </div>

      {/* Calm, High-Legibility Letter Pool Tray */}
      <div className="p-5 sm:p-6 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 min-h-[92px]">
        {pool.length === 0 ? (
          <span className="text-sm sm:text-base font-bold text-emerald-700">
            Đã xếp đủ tất cả chữ cái! Nhấn nút Kiểm tra bên dưới nhé.
          </span>
        ) : (
          pool.map((tile) => (
            <button
              key={tile.id}
              type="button"
              draggable={!locked}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', tile.id)}
              disabled={locked}
              onClick={() => placeTile(tile)}
              aria-label={`Chọn chữ cái ${tile.char}`}
              className="w-14 h-15 sm:w-16 sm:h-16 rounded-2xl bg-white border-2 border-slate-300 text-slate-900 font-letter font-bold text-[30px] sm:text-[34px] leading-none flex items-center justify-center shadow-[0_4px_0_#CBD5E1] hover:border-[#0284C7] hover:bg-sky-50 hover:-translate-y-0.5 active:translate-y-0.5 transition-all cursor-grab active:cursor-grabbing disabled:cursor-default"
            >
              {tile.char === ' ' ? '␣' : tile.char}
            </button>
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: WORD REORDER (Sentence Builder Train)
// ============================================================================
interface WordTile {
  id: string;
  word: string;
}

const WordReorderBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
}> = ({ question, prompt, value, onChange, locked }) => {
  const allTokens = useMemo<WordTile[]>(
    () =>
      ensureShuffledWordTokens(
        question.id,
        question.wordTokens || [],
        question.acceptedAnswers
      ).map((word, idx) => ({ id: `${question.id}-wt-${idx}`, word })),
    [question.id, question.wordTokens, question.acceptedAnswers]
  );

  const placed: WordTile[] = Array.isArray(value) ? (value as WordTile[]) : [];
  const placedIds = new Set(placed.map((t) => t.id));
  const pool = allTokens.filter((t) => !placedIds.has(t.id));

  const [selectedPlacedId, setSelectedPlacedId] = useState<string | null>(null);
  const [dragOverTileId, setDragOverTileId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedPlacedId(null);
    setDragOverTileId(null);
  }, [question.id, locked]);

  useEffect(() => {
    if (selectedPlacedId && !placedIds.has(selectedPlacedId)) {
      setSelectedPlacedId(null);
    }
  }, [selectedPlacedId, placed]);

  const selectedIndex = selectedPlacedId
    ? placed.findIndex((t) => t.id === selectedPlacedId)
    : -1;
  const selectedTile = selectedIndex >= 0 ? placed[selectedIndex] : null;

  const placeWord = (tile: WordTile, insertAtIndex?: number) => {
    if (locked || placedIds.has(tile.id)) return;
    soundService.playClick();
    if (typeof insertAtIndex === 'number' && insertAtIndex >= 0 && insertAtIndex <= placed.length) {
      const next = [...placed];
      next.splice(insertAtIndex, 0, tile);
      onChange(next);
      return;
    }
    onChange([...placed, tile]);
  };

  const removeWord = (tileId: string) => {
    if (locked) return;
    soundService.playClick();
    onChange(placed.filter((t) => t.id !== tileId));
    if (selectedPlacedId === tileId) {
      setSelectedPlacedId(null);
    }
  };

  const movePlacedTile = (tileId: string, delta: -1 | 1) => {
    if (locked) return;
    const idx = placed.findIndex((t) => t.id === tileId);
    const nextIdx = idx + delta;
    if (idx < 0 || nextIdx < 0 || nextIdx >= placed.length) return;
    soundService.playClick();
    const next = [...placed];
    const [item] = next.splice(idx, 1);
    next.splice(nextIdx, 0, item);
    onChange(next);
  };

  const reorderOrInsertBefore = (draggedId: string, targetTileId: string) => {
    if (locked || !draggedId || draggedId === targetTileId) return;
    const targetIdx = placed.findIndex((t) => t.id === targetTileId);
    if (targetIdx < 0) return;

    const fromIdx = placed.findIndex((t) => t.id === draggedId);
    if (fromIdx >= 0) {
      soundService.playClick();
      const next = [...placed];
      const [moved] = next.splice(fromIdx, 1);
      const adjustedTarget = fromIdx < targetIdx ? targetIdx - 1 : targetIdx;
      next.splice(adjustedTarget, 0, moved);
      onChange(next);
      return;
    }

    const fromPool = allTokens.find((t) => t.id === draggedId);
    if (fromPool) {
      placeWord(fromPool, targetIdx);
    }
  };

  const handleDropToTrain = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTileId(null);
    if (locked) return;
    const tileId = e.dataTransfer.getData('text/plain');
    if (!tileId) return;
    const fromIdx = placed.findIndex((t) => t.id === tileId);
    if (fromIdx >= 0) {
      if (fromIdx === placed.length - 1) return;
      soundService.playClick();
      const next = [...placed];
      const [moved] = next.splice(fromIdx, 1);
      next.push(moved);
      onChange(next);
      return;
    }
    const found = allTokens.find((t) => t.id === tileId);
    if (found && !placedIds.has(found.id)) {
      placeWord(found);
    }
  };

  const handleClickPlacedTile = (tileId: string) => {
    if (locked) return;
    if (selectedPlacedId === tileId) {
      removeWord(tileId);
    } else {
      soundService.playClick();
      setSelectedPlacedId(tileId);
    }
  };

  // Fast keyboard support: 1-9 (0 for #10) picks from remaining word pool,
  // ArrowLeft/Right shifts selected placed tile, Backspace removes selected or last, Escape clears
  useEffect(() => {
    if (locked) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (selectedPlacedId) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          movePlacedTile(selectedPlacedId, -1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          movePlacedTile(selectedPlacedId, 1);
          return;
        }
        if (e.key === 'Delete') {
          e.preventDefault();
          removeWord(selectedPlacedId);
          return;
        }
        if (e.key === 'Escape') {
          e.preventDefault();
          setSelectedPlacedId(null);
          return;
        }
      }

      if (e.key === 'Backspace' && placed.length > 0) {
        e.preventDefault();
        if (selectedPlacedId) {
          removeWord(selectedPlacedId);
        } else {
          soundService.playClick();
          onChange(placed.slice(0, -1));
        }
        return;
      }
      if (e.key === 'Escape' && placed.length > 0) {
        e.preventDefault();
        soundService.playClick();
        onChange([]);
        setSelectedPlacedId(null);
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === '0' ? 9 : Number(e.key) - 1;
        if (idx >= 0 && idx < pool.length) {
          e.preventDefault();
          placeWord(pool[idx]);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <QuestionStem prompt={prompt} />

      {/* Sentence Builder Train Track */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropToTrain}
        onDragLeave={() => setDragOverTileId(null)}
        className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-sky-50 border-2 border-dashed border-[#7C3AED] min-h-[96px] space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#7C3AED]">
            Đoàn tàu ghép câu (Sentence Train)
          </div>
          {!locked && placed.length > 0 && (
            <span className="text-[11px] font-semibold text-slate-500">
              Kéo thả để đổi vị trí · Chạm 1 lần để dịch trái/phải, chạm lần 2 để gỡ
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {placed.length === 0 ? (
            <span className="text-slate-600 font-semibold text-base">
              Chạm hoặc kéo từng toa từ bên dưới để nối thành câu hoàn chỉnh...
            </span>
          ) : (
            placed.map((tile, idx) => {
              const isSelected = !locked && selectedPlacedId === tile.id;
              const isDragTarget = !locked && dragOverTileId === tile.id;
              return (
                <React.Fragment key={tile.id}>
                  <button
                    type="button"
                    draggable={!locked}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', tile.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      if (locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      if (dragOverTileId !== tile.id) {
                        setDragOverTileId(tile.id);
                      }
                    }}
                    onDrop={(e) => {
                      if (locked) return;
                      e.preventDefault();
                      e.stopPropagation();
                      const draggedId = e.dataTransfer.getData('text/plain');
                      setDragOverTileId(null);
                      reorderOrInsertBefore(draggedId, tile.id);
                    }}
                    onDragEnd={() => setDragOverTileId(null)}
                    disabled={locked}
                    onClick={() => handleClickPlacedTile(tile.id)}
                    aria-pressed={isSelected}
                    title={
                      locked
                        ? tile.word
                        : isSelected
                          ? 'Nhấn lần nữa để bỏ từ này khỏi câu'
                          : 'Chạm để chọn sửa vị trí, hoặc kéo thả vào vị trí mong muốn'
                    }
                    className={`min-h-[46px] px-3.5 py-2 rounded-xl font-bold text-lg md:text-xl transition-all inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-amber-500 text-white shadow-[0_4px_0_#B45309] ring-2 ring-amber-300 ring-offset-2 -translate-y-0.5'
                        : 'bg-[#7C3AED] text-white shadow-[0_4px_0_#5B21B6] hover:bg-purple-700'
                    } ${
                      isDragTarget ? 'ring-2 ring-sky-400 ring-offset-2 scale-105' : ''
                    } ${locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing active:translate-y-0.5'}`}
                  >
                    {!locked && (
                      <GripVertical className="w-3.5 h-3.5 opacity-60 shrink-0 hidden sm:inline" />
                    )}
                    <span>{tile.word}</span>
                  </button>
                  {idx < placed.length - 1 && (
                    <span aria-hidden="true" className="w-2 h-1 rounded-full bg-purple-300" />
                  )}
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Inline quick-shift bar for selected placed tile (mobile & keyboard friendly) */}
        {!locked && selectedTile && (
          <div className="pt-2 border-t border-purple-200/80 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-700">
              Đang chọn{' '}
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-black">
                "{selectedTile.word}"
              </span>{' '}
              <span className="text-slate-500 font-semibold">
                (vị trí {selectedIndex + 1}/{placed.length})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={selectedIndex <= 0}
                onClick={() => movePlacedTile(selectedTile.id, -1)}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-slate-300 hover:border-purple-400 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Dịch sang trái (phím ←)"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dịch trái</span>
              </button>
              <button
                type="button"
                disabled={selectedIndex >= placed.length - 1}
                onClick={() => movePlacedTile(selectedTile.id, 1)}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-white border border-slate-300 hover:border-purple-400 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                title="Dịch sang phải (phím →)"
              >
                <span>Dịch phải</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeWord(selectedTile.id)}
                className="min-h-[34px] px-2.5 py-1 rounded-xl bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                title="Bỏ thẻ từ khỏi câu (hoặc chạm lại vào thẻ)"
              >
                <X className="w-3.5 h-3.5" />
                <span>Bỏ khỏi câu</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-sm font-semibold text-slate-500">
          Đã chọn: <strong className="text-slate-800 tabular-nums">{placed.length}/{allTokens.length}</strong> thẻ từ
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={locked || placed.length === 0}
            onClick={() => {
              soundService.playClick();
              setSelectedPlacedId(null);
              onChange(placed.slice(0, -1));
            }}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-sm"
          >
            <Undo2 className="w-4 h-4" />
            Hoàn tác
          </button>
          <button
            type="button"
            disabled={locked || placed.length === 0}
            onClick={() => {
              soundService.playClick();
              setSelectedPlacedId(null);
              onChange([]);
            }}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Xếp lại
          </button>
        </div>
      </div>

      {/* Word Bank Pool */}
      <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-wrap items-center gap-2.5 min-h-[76px]">
        {pool.length === 0 ? (
          <span className="text-sm font-semibold text-emerald-700">
            Đã xếp đủ thẻ từ! Nhấn Kiểm tra đáp án bên dưới nhé.
          </span>
        ) : (
          pool.map((tile) => (
            <button
              key={tile.id}
              type="button"
              draggable={!locked}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', tile.id);
                e.dataTransfer.effectAllowed = 'move';
              }}
              disabled={locked}
              onClick={() => placeWord(tile)}
              className="min-h-[46px] px-4 py-2 rounded-xl bg-white border-2 border-sky-300 text-slate-900 font-bold text-lg md:text-xl shadow-[0_4px_0_#38BDF8] hover:bg-sky-50 active:translate-y-0.5 transition-all cursor-grab active:cursor-grabbing inline-flex items-center"
            >
              <span>{tile.word}</span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: FILL MISSING LETTERS (Supports 1-char and multi-char blanks)
// ============================================================================
const FillMissingLettersBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
  onTriggerCheck?: () => void;
}> = ({ question, prompt, value, onChange, locked, checkedResult, onTriggerCheck }) => {
  const map = (value && typeof value === 'object' ? (value as Record<string, string>) : {}) || {};
  const template = question.missingLetterTemplate || '';
  const blanks = question.blanks || [];
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!locked) {
      inputRefs.current[0]?.focus();
    }
  }, [question.id, locked]);

  let blankCursor = 0;
  const underscoreCount = template.split('').filter((c) => c === '_').length;
  const runCount = (template.match(/_+/g) || []).length;
  const collapseRuns = blanks.length === runCount && underscoreCount !== blanks.length;
  const parts: Array<
    { type: 'text'; text: string } | { type: 'blank'; blankId: string; expectedLength: number; blankIndex: number }
  > = [];
  for (let i = 0; i < template.length; i++) {
    const ch = template[i];
    if (ch === '_') {
      if (collapseRuns) {
        while (i + 1 < template.length && template[i + 1] === '_') i++;
      }
      const idx = blankCursor++;
      const b = blanks[idx];
      if (b) parts.push({ type: 'blank', blankId: b.id, expectedLength: b.expectedLength || 1, blankIndex: idx });
    } else {
      parts.push({ type: 'text', text: ch });
    }
  }

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <QuestionStem prompt={prompt} />
      <div className="p-6 rounded-2xl bg-sky-50/70 border-2 border-sky-200 flex flex-wrap items-center justify-center gap-1.5">
        {parts.map((part, idx) => {
          if (part.type === 'text') {
            if (part.text === ' ') {
              return <span key={idx} className="w-6 inline-block" />;
            }
            return (
              <span
                key={idx}
                className="text-3xl md:text-4xl font-display font-extrabold text-slate-800 px-0.5"
              >
                {part.text}
              </span>
            );
          }

          const val = map[part.blankId] || '';
          const statusOk = checkedResult?.details?.[part.blankId];
          const inputColor = !locked
            ? 'border-[#0284C7] bg-white text-[#0284C7]'
            : statusOk
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-rose-500 bg-rose-50 text-rose-800';
          const isWide = part.expectedLength > 1;

          return (
            <input
              key={part.blankId}
              ref={(el) => {
                inputRefs.current[part.blankIndex] = el;
              }}
              type="text"
              maxLength={isWide ? part.expectedLength : 2}
              disabled={locked}
              value={val}
              aria-label={`Ô trống ${part.blankId}`}
              placeholder={isWide ? `${part.expectedLength} letters` : ''}
              onChange={(e) => {
                const raw = e.target.value;
                const cleaned = isWide ? raw.slice(0, part.expectedLength) : raw.slice(-1);
                const next = { ...map, [part.blankId]: cleaned };
                onChange(next);
                if (cleaned.length >= part.expectedLength && part.blankIndex + 1 < blanks.length) {
                  inputRefs.current[part.blankIndex + 1]?.focus();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !val && part.blankIndex > 0) {
                  e.preventDefault();
                  inputRefs.current[part.blankIndex - 1]?.focus();
                } else if (e.key === 'ArrowLeft' && part.blankIndex > 0) {
                  inputRefs.current[part.blankIndex - 1]?.focus();
                } else if (e.key === 'ArrowRight' && part.blankIndex + 1 < blanks.length) {
                  inputRefs.current[part.blankIndex + 1]?.focus();
                } else if (e.key === 'Enter' && !locked) {
                  e.preventDefault();
                  const nextEmptyIdx = blanks.findIndex((b, bIdx) => bIdx > part.blankIndex && !(map[b.id] || '').trim());
                  if (nextEmptyIdx >= 0) {
                    inputRefs.current[nextEmptyIdx]?.focus();
                  } else if (onTriggerCheck) {
                    onTriggerCheck();
                  }
                }
              }}
              className={`${
                isWide ? 'w-20 text-2xl' : 'w-12 text-3xl'
              } h-14 text-center font-display font-extrabold rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-sky-400 placeholder:text-xs placeholder:font-sans ${inputColor}`}
            />
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: MULTIPLE BLANKS (Part 15 is/isn't/are/aren't & Part 16 Q3–4)
// ============================================================================
const MultipleBlanksBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
  onTriggerCheck?: () => void;
}> = ({ question, prompt, value, onChange, locked, checkedResult, onTriggerCheck }) => {
  const map = (value && typeof value === 'object' ? (value as Record<string, string>) : {}) || {};
  const blanks = question.blanks || [];
  const segments = question.sentenceSegments || [];
  const [activeBlankId, setActiveBlankId] = useState<string>(blanks[0]?.id || 'b1');
  const isPart15 = question.originalPart === 15;
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setActiveBlankId(blanks[0]?.id || 'b1');
    if (!locked && !isPart15) {
      inputRefs.current[0]?.focus();
    }
  }, [question.id, locked, isPart15]);

  const setBlankValue = (blankId: string, val: string) => {
    onChange({ ...map, [blankId]: val });
  };

  // Fast keyboard 1-4 for Part 15 chips when not focused in text box
  useEffect(() => {
    if (!isPart15 || locked) return;
    const choices = ['is', "isn't", 'are', "aren't"];
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-4]$/.test(e.key)) {
        e.preventDefault();
        const choice = choices[Number(e.key) - 1];
        soundService.playClick();
        setBlankValue(activeBlankId, choice);
        const curIdx = blanks.findIndex((b) => b.id === activeBlankId);
        if (curIdx >= 0 && curIdx + 1 < blanks.length) {
          setActiveBlankId(blanks[curIdx + 1].id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const safeWordBank = useMemo(
    () =>
      question.wordBank && question.wordBank.length > 0
        ? ensureShuffledWordBank(
            question.id,
            question.wordBank,
            blanks.map((b) => b.acceptedAnswers?.[0] || '')
          )
        : [],
    [question.id, question.wordBank, blanks]
  );

  const showPromptStem =
    Boolean(prompt.questionTextEn) && !prompt.questionTextEn.includes('___');

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      {showPromptStem && <QuestionStem prompt={prompt} />}
      {isPart15 && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-sm text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold">Lưu ý đề gốc (Tự đối chiếu): </span>
            Đề gốc không kèm tranh cố định khẳng định/phủ định. Hệ thống kiểm tra đúng số ít (is / isn&apos;t) hoặc số nhiều (are / aren&apos;t) và cặp tương phản, không ghi vào lỗi sai chuẩn.
          </div>
        </div>
      )}

      {/* Sentence with inline blanks */}
      <div className="p-5 md:p-6 rounded-2xl bg-sky-50/70 border-2 border-sky-200 leading-loose text-xl md:text-2xl font-bold text-slate-900 flex flex-wrap items-center gap-y-3 gap-x-1.5">
        {segments.map((seg, idx) => {
          const blank = blanks[idx];
          const val = blank ? map[blank.id] || '' : '';
          const statusOk = blank ? checkedResult?.details?.[blank.id] : undefined;
          const isFocused = blank && activeBlankId === blank.id && !locked;

          const inputCls = !locked
            ? isFocused
              ? 'border-[#7C3AED] bg-white text-[#7C3AED] ring-2 ring-purple-200'
              : 'border-[#0284C7] bg-white text-[#0284C7]'
            : statusOk
              ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
              : 'border-rose-500 bg-rose-50 text-rose-800';

          return (
            <React.Fragment key={idx}>
              <span>{seg}</span>
              {blank && (
                <input
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  disabled={locked}
                  value={val}
                  onFocus={() => setActiveBlankId(blank.id)}
                  onChange={(e) => setBlankValue(blank.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !locked) {
                      e.preventDefault();
                      const nextEmpty = blanks.findIndex((b, bIdx) => bIdx > idx && !(map[b.id] || '').trim());
                      if (nextEmpty >= 0) {
                        setActiveBlankId(blanks[nextEmpty].id);
                        inputRefs.current[nextEmpty]?.focus();
                      } else if (onTriggerCheck) {
                        onTriggerCheck();
                      }
                    }
                  }}
                  placeholder={`Ô ${idx + 1}`}
                  className={`${
                    isPart15
                      ? 'w-28 text-center'
                      : (blank.acceptedAnswers?.[0]?.length ?? 0) > 15
                        ? 'w-full sm:w-80 md:w-96 text-left'
                        : 'w-40 md:w-48 text-center'
                  } h-12 px-3 text-lg md:text-xl font-extrabold rounded-xl border-2 focus:outline-none ${inputCls}`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Quick choice chips for Part 15 (given verbatim in instruction) */}
      {isPart15 && !locked && (
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-bold text-slate-600">
            Điền nhanh vào Ô {blanks.findIndex((b) => b.id === activeBlankId) + 1}:
          </span>
          {['is', "isn't", 'are', "aren't"].map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => {
                soundService.playClick();
                setBlankValue(activeBlankId, choice);
                const curIdx = blanks.findIndex((b) => b.id === activeBlankId);
                if (curIdx >= 0 && curIdx + 1 < blanks.length) {
                  setActiveBlankId(blanks[curIdx + 1].id);
                }
              }}
              className="min-h-[42px] px-4 py-1.5 rounded-xl bg-white border-2 border-purple-300 text-purple-900 font-display font-extrabold text-lg shadow-[0_3px_0_#A855F7] hover:bg-purple-50 active:translate-y-0.5 cursor-pointer inline-flex items-center"
            >
              {choice}
            </button>
          ))}
        </div>
      )}
      {/* Quick choice chips for non-Part15 MultipleBlanks when wordBank is provided */}
      {!isPart15 && !locked && safeWordBank.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2">
          <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
            Word Bank · Ô {blanks.findIndex((b) => b.id === activeBlankId) + 1}
          </div>
          <div className="flex flex-wrap gap-2">
            {safeWordBank.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setBlankValue(activeBlankId, choice);
                  const curIdx = blanks.findIndex((b) => b.id === activeBlankId);
                  if (curIdx >= 0 && curIdx + 1 < blanks.length) {
                    setActiveBlankId(blanks[curIdx + 1].id);
                  }
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-white border-2 border-amber-300 text-slate-900 font-bold text-base shadow-[0_2px_0_#F59E0B] hover:bg-amber-100/60 cursor-pointer"
              >
                {choice}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: WORD BANK COMPLETION (Part 18)
// ============================================================================
const WordBankCompletionBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  onTriggerCheck?: () => void;
}> = ({ question, prompt, value, onChange, locked, onTriggerCheck }) => {
  const selectedWord = typeof value === 'string' ? value : '';
  const bank = question.wordBank || [];
  const displaySentence = prompt.questionTextEn || question.questionText;

  const parts = displaySentence.split(/_+/);

  // Keyboard 1-9 to quickly select a word from the Word Bank when not typing
  useEffect(() => {
    if (locked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < bank.length) {
          e.preventDefault();
          soundService.playClick();
          onChange(bank[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [locked, bank, onChange]);

  return (
    <div className="space-y-4">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      {/* Official Word Bank box */}
      <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2.5">
        <div className="text-xs font-extrabold text-amber-800 uppercase tracking-wide">
          Word Bank
        </div>
        <div className="flex flex-wrap gap-2.5">
          {bank.map((word) => {
            const isPicked = selectedWord.trim().toLowerCase() === word.toLowerCase();
            return (
              <button
                key={word}
                type="button"
                disabled={locked}
                onClick={() => {
                  soundService.playClick();
                  onChange(word);
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-lg transition-all cursor-pointer disabled:cursor-default inline-flex items-center ${
                  isPicked
                    ? 'bg-[#7C3AED] text-white shadow-[0_3px_0_#5B21B6]'
                    : 'bg-white border-2 border-amber-300 text-slate-900 shadow-[0_3px_0_#F59E0B] hover:bg-amber-100/60'
                }`}
              >
                <span>{word}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentence preview */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-sky-200">
        <p className="text-[20px] sm:text-[24px] font-bold text-slate-900 leading-relaxed">
          {renderFormattedText(parts[0])}
          <span className="inline-block min-w-[100px] mx-1.5 px-3 py-0.5 text-center rounded-xl border-b-4 border-[#0284C7] bg-sky-50 text-[#0284C7] font-display font-extrabold">
            {selectedWord || '_____'}
          </span>
          {renderFormattedText(parts[1] || '')}
        </p>
      </div>

      {/* Direct typing fallback */}
      <input
        type="text"
        disabled={locked}
        value={selectedWord}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !locked && selectedWord.trim() && onTriggerCheck) {
            e.preventDefault();
            onTriggerCheck();
          }
        }}
        aria-label="Or type your answer"
        placeholder="Or type your answer..."
        className="w-full min-h-[50px] px-4 py-2.5 text-lg font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
      />
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: IMAGE NUMBERING BOARD (Part 22 — 16 Pictures)
// ============================================================================
const ImageNumberingBlock: React.FC<{
  question: QuestionItem;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
}> = ({ question, value, onChange, locked, checkedResult }) => {
  const board = question.imageNumbering!;
  const assignments = (value && typeof value === 'object' ? (value as Record<string, number>) : {}) || {};
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const usedNumbers = new Set(Object.values(assignments));
  const assignedCount = Object.keys(assignments).length;

  const handleAssignToPicture = (pictureId: string, num: number) => {
    if (locked) return;
    soundService.playClick();
    const next = { ...assignments };
    // Ensure 1-to-1 assignment (remove this number from any previous picture)
    Object.keys(next).forEach((k) => {
      if (next[k] === num) delete next[k];
    });
    next[pictureId] = num;
    onChange(next);
    setHistory((prev) => [...prev, pictureId]);
    setSelectedNumber(null);
  };

  const handleClearPicture = (pictureId: string) => {
    if (locked || !assignments[pictureId]) return;
    soundService.playClick();
    const next = { ...assignments };
    delete next[pictureId];
    onChange(next);
  };

  const handleUndo = () => {
    if (locked || history.length === 0) return;
    soundService.playClick();
    const lastId = history[history.length - 1];
    const next = { ...assignments };
    delete next[lastId];
    onChange(next);
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    if (locked) return;
    soundService.playClick();
    onChange({});
    setHistory([]);
    setSelectedNumber(null);
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-2.5 text-sm text-amber-950">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold">Ghi chú đề gốc (Tự đối chiếu): </span>
          Đề gốc in trùng nhãn <span className="font-bold">3. Basketball</span> và <span className="font-bold">15. Basketball</span> trong khi tranh hàng 3 cột 4 vẽ bóng chuyền (Volleyball). Khi chấm bài, hệ thống chấp nhận cả số 3 và 15 cho 2 tranh này.
        </div>
      </div>

      {/* Controls & status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-bold text-slate-700">
          {selectedNumber ? (
            <span className="text-[#7C3AED]">
              Đang cầm số <strong>#{selectedNumber}</strong> — nhấn vào bức tranh phù hợp bên dưới để gắn số!
            </span>
          ) : (
            <span>
              Bước 1: Chạm 1 số trong bảng từ bên dưới. Bước 2: Chạm vào bức tranh tương ứng. (Đã đánh số{' '}
              <strong className="text-[#0284C7] tabular-nums">{assignedCount}/{board.pictures.length}</strong>)
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={locked || history.length === 0}
            onClick={handleUndo}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-xs"
          >
            <Undo2 className="w-4 h-4" />
            Hoàn tác
          </button>
          <button
            type="button"
            disabled={locked || assignedCount === 0}
            onClick={handleReset}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-xs"
          >
            <RotateCcw className="w-4 h-4" />
            Đánh số lại
          </button>
        </div>
      </div>

      {/* 16-item Word Reference Bank */}
      <div className="p-3.5 rounded-2xl bg-sky-50/80 border-2 border-sky-200 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {board.words.map((w) => {
          const isPicked = selectedNumber === w.number;
          const isUsed = usedNumbers.has(w.number);
          return (
            <button
              key={w.number}
              type="button"
              disabled={locked}
              onClick={() => {
                soundService.playClick();
                setSelectedNumber((prev) => (prev === w.number ? null : w.number));
              }}
              className={`px-2.5 py-2 rounded-xl text-left text-xs md:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer disabled:cursor-default ${
                isPicked
                  ? 'bg-[#7C3AED] text-white ring-2 ring-purple-300 shadow-sm'
                  : isUsed
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                    : 'bg-white border border-sky-200 text-slate-800 hover:border-sky-400'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-lg font-display font-extrabold text-xs flex items-center justify-center shrink-0 ${
                  isPicked
                    ? 'bg-white text-[#7C3AED]'
                    : isUsed
                      ? 'bg-emerald-500 text-white'
                      : 'bg-sky-100 text-sky-800'
                }`}
              >
                {w.number}
              </span>
              <span className="truncate">
                {w.label}
                {w.proposedLabel ? ' *' : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4x4 Pictures Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {board.pictures.map((pic) => {
          const assignedNum = assignments[pic.id];
          const picOk = checkedResult?.details?.[pic.id];
          let borderCls = selectedNumber
            ? 'border-purple-300 hover:border-[#7C3AED] hover:bg-purple-50/40'
            : 'border-slate-200 hover:border-sky-300';

          if (locked) {
            borderCls = picOk
              ? 'border-emerald-500 bg-emerald-50/50'
              : 'border-rose-500 bg-rose-50/50';
          } else if (assignedNum) {
            borderCls = 'border-[#0284C7] bg-sky-50/40';
          }

          return (
            <div
              key={pic.id}
              onClick={() => {
                if (!locked && selectedNumber) {
                  handleAssignToPicture(pic.id, selectedNumber);
                }
              }}
              className={`relative rounded-2xl border-2 p-2 transition-all flex flex-col gap-2 ${
                !locked && selectedNumber ? 'cursor-pointer' : ''
              } ${borderCls}`}
            >
              <div className="w-full h-28 rounded-xl overflow-hidden bg-white border border-slate-100">
                <QuestionIllustration imageId={pic.imageAsset} className="w-full h-full" />
              </div>

              <div className="flex items-center justify-between gap-1.5">
                {!locked ? (
                  <select
                    aria-label={`Chọn số cho ${pic.altVi}`}
                    value={assignedNum || ''}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val >= 1) handleAssignToPicture(pic.id, val);
                      else handleClearPicture(pic.id);
                    }}
                    className="w-full min-h-[36px] px-2 rounded-xl border border-slate-300 bg-white text-sm font-extrabold text-slate-800 focus:border-[#0284C7] focus:outline-none"
                  >
                    <option value="">-- Số --</option>
                    {board.words.map((w) => (
                      <option key={w.number} value={w.number}>
                        #{w.number}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="w-full flex items-center justify-between text-xs font-extrabold px-1">
                    <span className={picOk ? 'text-emerald-700' : 'text-rose-700'}>
                      Em chọn: #{assignedNum || '?'}
                    </span>
                    {picOk ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <span className="text-emerald-700">Đúng: #{pic.canonicalNumber}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: MATCHING (Per-pair grading, Undo & Reset, Accessible)
// ============================================================================
const MatchingBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
  isExamMode?: boolean;
}> = ({ question, prompt, value, onChange, locked, checkedResult, isExamMode }) => {
  const pairs = question.matchingPairs || [];
  const assignments = (value && typeof value === 'object' ? (value as Record<string, string>) : {}) || {};
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Display right column in deterministic non-trivial order (guaranteed non-aligned)
  const rightItems = useMemo(
    () => ensureShuffledMatchingRight(question.id, pairs),
    [question.id, pairs]
  );

  const handleSelectLeft = (leftId: string) => {
    if (locked) return;
    soundService.playClick();
    setActiveLeftId((prev) => (prev === leftId ? null : leftId));
  };

  const handleSelectRight = (rightId: string) => {
    if (locked || !activeLeftId) return;
    soundService.playClick();
    const next = { ...assignments };
    Object.keys(next).forEach((k) => {
      if (next[k] === rightId) delete next[k];
    });
    next[activeLeftId] = rightId;
    onChange(next);
    setHistory((prev) => [...prev, activeLeftId]);
    setActiveLeftId(null);
  };

  const handleUndo = () => {
    if (locked || history.length === 0) return;
    const lastLeft = history[history.length - 1];
    const next = { ...assignments };
    delete next[lastLeft];
    onChange(next);
    setHistory((prev) => prev.slice(0, -1));
  };

  const handleReset = () => {
    if (locked) return;
    onChange({});
    setHistory([]);
    setActiveLeftId(null);
  };

  useEffect(() => {
    setActiveLeftId(null);
    setHistory([]);
  }, [question.id]);

  // Keyboard shortcuts: 1-5 select left column item, A-E pair with right column item, Backspace undo, Esc clear
  useEffect(() => {
    if (locked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < pairs.length) {
          e.preventDefault();
          handleSelectLeft(pairs[idx].leftId);
        }
        return;
      }
      const upper = e.key.toUpperCase();
      const rIdx = OPTION_LETTERS.indexOf(upper);
      if (rIdx >= 0 && rIdx < rightItems.length && activeLeftId) {
        e.preventDefault();
        handleSelectRight(rightItems[rIdx].rightId);
        return;
      }
      if (e.key === 'Backspace' && history.length > 0) {
        e.preventDefault();
        handleUndo();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        if (activeLeftId) setActiveLeftId(null);
        else handleReset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const pairedCount = Object.keys(assignments).length;

  return (
    <div className="space-y-4">
      {(question.audioAsset || question.audioScript) && (
        <ListeningAudioBar
          questionId={question.id}
          title={
            question.audioAsset
              ? `File nghe bài thi · Câu ${question.originalQuestionNumber}`
              : 'Bài nghe (Listening Audio)'
          }
          subtitle="Hỗ trợ tua -5s, nghe chậm 0.8x, phát 2 lần chuẩn thi (phím R)"
          audioAsset={question.audioAsset}
          audioScript={question.audioScript}
          disableSpeaker={question.disableSpeaker}
          isExamMode={isExamMode}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          {prompt.questionTextEn ? (
            <QuestionStem prompt={prompt} />
          ) : (
            <p className="text-sm font-semibold text-slate-600">
              {activeLeftId
                ? 'Đã chọn cột trái — chạm mục tương ứng ở cột phải để nối.'
                : `Chạm 1 mục ở Cột A rồi chạm mục ghép ở Cột B (Đã nối ${pairedCount}/${pairs.length}).`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={locked || history.length === 0}
            onClick={handleUndo}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-sm"
          >
            <Undo2 className="w-4 h-4" />
            Hoàn tác
          </button>
          <button
            type="button"
            disabled={locked || pairedCount === 0}
            onClick={handleReset}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Nối lại
          </button>
        </div>
      </div>

      {prompt.questionTextEn && (
        <p className="text-sm font-semibold text-slate-600">
          {activeLeftId
            ? 'Đã chọn cột trái — chạm mục tương ứng ở cột phải để nối.'
            : `Chạm 1 mục ở Cột A rồi chạm mục ghép ở Cột B (Đã nối ${pairedCount}/${pairs.length}).`}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-slate-500">
            Cột A — {pairs.some((p) => p.leftImageAsset) ? 'Hình ảnh' : 'Câu hỏi'} (1–{pairs.length})
          </div>
          {pairs.map((p, idx) => {
            const isSelected = activeLeftId === p.leftId;
            const assignedRight = assignments[p.leftId];
            const color = PAIR_COLORS[idx % PAIR_COLORS.length];
            const pairOk = checkedResult?.details?.[p.leftId];

            let cls = 'bg-white border-2 border-slate-200 hover:border-sky-400';
            if (locked) {
              cls = pairOk
                ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950'
                : 'bg-rose-50 border-2 border-rose-500 text-rose-950';
            } else if (isSelected) {
              cls = 'bg-sky-100 border-2 border-[#0284C7] ring-2 ring-sky-300';
            } else if (assignedRight) {
              cls = `${color.bg} border-2 ${color.border} ${color.text}`;
            }

            return (
              <button
                key={p.leftId}
                type="button"
                disabled={locked}
                onClick={() => handleSelectLeft(p.leftId)}
                className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl text-left flex items-center justify-between gap-2.5 font-bold text-base md:text-lg transition-all cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <strong className="font-display text-sky-700 shrink-0">{idx + 1}.</strong>
                  {p.leftImageAsset && (
                    <QuestionIllustration
                      imageId={p.leftImageAsset}
                      className="w-20 h-14 rounded-xl shrink-0"
                    />
                  )}
                  {p.leftText && <span className="leading-snug">{renderFormattedText(p.leftText)}</span>}
                </span>
                {assignedRight && (
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold shrink-0 ${
                      locked ? (pairOk ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white') : color.badge
                    }`}
                  >
                    Cặp {idx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-slate-500">
            Cột B — {rightItems.some((p) => p.rightImageAsset) ? 'Hình ảnh' : 'Đáp án ghép'}
          </div>
          {rightItems.map((item, rIdx) => {
            const matchedLeftEntry = Object.entries(assignments).find(([, rId]) => rId === item.rightId);
            const matchedLeftIdx = matchedLeftEntry
              ? pairs.findIndex((p) => p.leftId === matchedLeftEntry[0])
              : -1;
            const color = matchedLeftIdx >= 0 ? PAIR_COLORS[matchedLeftIdx % PAIR_COLORS.length] : null;
            const pairOk = matchedLeftEntry ? checkedResult?.details?.[matchedLeftEntry[0]] : undefined;

            let cls = activeLeftId
              ? 'bg-white border-2 border-sky-300 hover:bg-sky-50'
              : 'bg-white border-2 border-slate-200';
            if (locked && matchedLeftEntry) {
              cls = pairOk
                ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950'
                : 'bg-rose-50 border-2 border-rose-500 text-rose-950';
            } else if (color) {
              cls = `${color.bg} border-2 ${color.border} ${color.text}`;
            }

            return (
              <button
                key={item.rightId}
                type="button"
                disabled={locked || !activeLeftId}
                onClick={() => handleSelectRight(item.rightId)}
                className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-2xl text-left flex items-center justify-between gap-2.5 font-bold text-base md:text-lg transition-all cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <strong className="font-display shrink-0">{OPTION_LETTERS[rIdx]}.</strong>
                  {item.rightImageAsset && (
                    <QuestionIllustration
                      imageId={item.rightImageAsset}
                      className="w-20 h-14 rounded-xl shrink-0"
                    />
                  )}
                  {item.rightText && <span className="leading-snug">{renderFormattedText(item.rightText)}</span>}
                </span>
                {matchedLeftIdx >= 0 && (
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold shrink-0 ${
                      locked
                        ? pairOk
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : color?.badge
                    }`}
                  >
                    Cặp {matchedLeftIdx + 1}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: ERROR CORRECTION (Select wrong token + replace OR delete)
// ============================================================================
const ErrorCorrectionBlock: React.FC<{
  question: QuestionItem;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  onTriggerCheck?: () => void;
}> = ({ question, value, onChange, locked, onTriggerCheck }) => {
  const ec = question.errorCorrection!;
  const current: ErrorCorrectionAnswerValue =
    value && typeof value === 'object'
      ? (value as ErrorCorrectionAnswerValue)
      : { selectedTokenIndex: null, replacement: '', markDelete: false };
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const selectToken = (idx: number, focusInput = false) => {
    if (locked) return;
    soundService.playClick();
    onChange({ ...current, selectedTokenIndex: idx });
    if (focusInput && !current.markDelete) {
      setTimeout(() => replaceInputRef.current?.focus(), 0);
    }
  };

  // Keyboard shortcuts: ArrowLeft/Right or 1-9 to pick token, Delete to mark redundant word, typing a letter focuses replacement input
  useEffect(() => {
    if (locked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const totalTokens = ec.sentenceTokens.length;
      if (totalTokens === 0) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = current.selectedTokenIndex === null ? 0 : (current.selectedTokenIndex + 1) % totalTokens;
        selectToken(nextIdx, false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx =
          current.selectedTokenIndex === null
            ? totalTokens - 1
            : (current.selectedTokenIndex - 1 + totalTokens) % totalTokens;
        selectToken(nextIdx, false);
      } else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < totalTokens) {
          e.preventDefault();
          selectToken(idx, true);
        }
      } else if (e.key === 'Delete' && current.selectedTokenIndex !== null) {
        e.preventDefault();
        soundService.playClick();
        onChange({
          ...current,
          markDelete: !current.markDelete,
          replacement: !current.markDelete ? '' : current.replacement,
        });
      } else if (current.selectedTokenIndex !== null && !current.markDelete && /^[a-zA-Z]$/.test(e.key)) {
        replaceInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-600">
          Bước 1: Chạm vào từ bị sai trong câu:
        </p>
        <div className="p-5 rounded-2xl bg-amber-50/70 border-2 border-amber-200 flex flex-wrap items-center gap-2.5">
          {ec.sentenceTokens.map((token, idx) => {
            const isSelected = current.selectedTokenIndex === idx;
            const isActualWrong = idx === ec.wrongTokenIndex;
            let cls =
              'bg-white border-2 border-slate-200 text-slate-900 hover:border-amber-400 hover:bg-amber-50';
            if (!locked && isSelected) {
              cls = 'bg-rose-100 border-2 border-rose-500 text-rose-900 underline decoration-wavy decoration-rose-500';
            } else if (locked) {
              if (isActualWrong) {
                cls = 'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 font-extrabold';
              } else if (isSelected && !isActualWrong) {
                cls = 'bg-rose-100 border-2 border-rose-500 text-rose-900';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={locked}
                onClick={() => selectToken(idx, true)}
                className={`min-h-[46px] px-3.5 py-2 rounded-xl font-bold text-xl md:text-2xl transition-all cursor-pointer disabled:cursor-default inline-flex items-center ${cls}`}
              >
                <span>{token}</span>
              </button>
            );
          })}
        </div>
      </div>

      {current.selectedTokenIndex !== null && (
        <div className="space-y-3 p-4 rounded-2xl bg-white border-2 border-slate-200">
          <div className="text-sm font-bold text-slate-700">
            Bước 2: Sửa từ{' '}
            <span className="text-rose-600 font-extrabold">
              &ldquo;{ec.sentenceTokens[current.selectedTokenIndex]}&rdquo;
            </span>{' '}
            thành từ đúng:
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={replaceInputRef}
              type="text"
              disabled={locked || current.markDelete}
              value={current.replacement}
              onChange={(e) => onChange({ ...current, replacement: e.target.value, markDelete: false })}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !locked && (current.replacement.trim() || current.markDelete) && onTriggerCheck) {
                  e.preventDefault();
                  onTriggerCheck();
                }
              }}
              placeholder={current.markDelete ? 'Đã chọn: Xóa từ thừa này' : 'Nhập từ thay thế...'}
              className="flex-1 min-h-[48px] px-4 py-2 text-lg font-bold rounded-xl border-2 border-slate-300 focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
            />
            <button
              type="button"
              disabled={locked}
              onClick={() => {
                soundService.playClick();
                onChange({
                  ...current,
                  markDelete: !current.markDelete,
                  replacement: !current.markDelete ? '' : current.replacement,
                });
              }}
              className={`btn-3d px-4 py-2 text-sm whitespace-nowrap ${
                current.markDelete ? 'btn-3d-orange' : 'btn-3d-surface'
              }`}
            >
              {current.markDelete ? <Eraser className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
              {current.markDelete ? 'Đã chọn xóa từ thừa' : 'Xóa từ thừa'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: COLUMN SORT (DRAG & DROP + TAP-TO-PLACE)
// ============================================================================
const COLUMN_SORT_THEMES: Record<
  NonNullable<ColumnSortColumn['accentColor']>,
  {
    headerBg: string;
    headerText: string;
    headerSub: string;
    countBg: string;
    zoneBg: string;
    zoneBorder: string;
    zoneOver: string;
    cardBorder: string;
  }
> = {
  sky: {
    headerBg: 'bg-sky-600',
    headerText: 'text-white',
    headerSub: 'text-sky-100',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-sky-50/70',
    zoneBorder: 'border-sky-200',
    zoneOver: 'border-sky-500 bg-sky-100/80 ring-4 ring-sky-200/70',
    cardBorder: 'border-sky-200',
  },
  emerald: {
    headerBg: 'bg-emerald-600',
    headerText: 'text-white',
    headerSub: 'text-emerald-100',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-emerald-50/70',
    zoneBorder: 'border-emerald-200',
    zoneOver: 'border-emerald-500 bg-emerald-100/80 ring-4 ring-emerald-200/70',
    cardBorder: 'border-emerald-200',
  },
  amber: {
    headerBg: 'bg-amber-500',
    headerText: 'text-white',
    headerSub: 'text-amber-50',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-amber-50/70',
    zoneBorder: 'border-amber-200',
    zoneOver: 'border-amber-500 bg-amber-100/80 ring-4 ring-amber-200/70',
    cardBorder: 'border-amber-200',
  },
  violet: {
    headerBg: 'bg-violet-600',
    headerText: 'text-white',
    headerSub: 'text-violet-100',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-violet-50/70',
    zoneBorder: 'border-violet-200',
    zoneOver: 'border-violet-500 bg-violet-100/80 ring-4 ring-violet-200/70',
    cardBorder: 'border-violet-200',
  },
  rose: {
    headerBg: 'bg-rose-600',
    headerText: 'text-white',
    headerSub: 'text-rose-100',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-rose-50/70',
    zoneBorder: 'border-rose-200',
    zoneOver: 'border-rose-500 bg-rose-100/80 ring-4 ring-rose-200/70',
    cardBorder: 'border-rose-200',
  },
  indigo: {
    headerBg: 'bg-indigo-600',
    headerText: 'text-white',
    headerSub: 'text-indigo-100',
    countBg: 'bg-white/20 text-white',
    zoneBg: 'bg-indigo-50/70',
    zoneBorder: 'border-indigo-200',
    zoneOver: 'border-indigo-500 bg-indigo-100/80 ring-4 ring-indigo-200/70',
    cardBorder: 'border-indigo-200',
  },
};

const FALLBACK_COL_COLORS: Array<NonNullable<ColumnSortColumn['accentColor']>> = [
  'sky',
  'emerald',
  'amber',
  'violet',
];

const ColumnSortBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
}> = ({ question, prompt, value, onChange, locked, checkedResult }) => {
  const cs = question.columnSort!;
  const placements =
    value && typeof value === 'object' ? (value as Record<string, string>) : {};
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setDraggingId(null);
    setDragOverTarget(null);
    setSelectedId(null);
  }, [question.id, locked]);

  const unplacedItems = useMemo(
    () => cs.items.filter((item) => !placements[item.id]),
    [cs.items, placements]
  );

  const placedCount = cs.items.length - unplacedItems.length;

  const columnTitleMap = useMemo(() => {
    const map: Record<string, string> = {};
    cs.columns.forEach((col) => {
      map[col.id] = col.title;
    });
    return map;
  }, [cs.columns]);

  const assignToColumn = (itemId: string, colId: string) => {
    if (locked || !itemId) return;
    soundService.playClick();
    onChange({ ...placements, [itemId]: colId });
    setSelectedId(null);
    setDraggingId(null);
    setDragOverTarget(null);
  };

  const removeFromColumn = (itemId: string) => {
    if (locked || !itemId) return;
    soundService.playClick();
    const next = { ...placements };
    delete next[itemId];
    onChange(next);
    setSelectedId(null);
    setDraggingId(null);
    setDragOverTarget(null);
  };

  const resetAll = () => {
    if (locked) return;
    soundService.playClick();
    onChange({});
    setSelectedId(null);
    setDraggingId(null);
    setDragOverTarget(null);
  };

  const renderWordChip = (item: ColumnSortItem, inColumn: boolean) => {
    const isSelected = selectedId === item.id;
    const isDragging = draggingId === item.id;
    const itemOk = checkedResult?.details?.[item.id];
    const correctColTitle = columnTitleMap[item.correctColumnId] || '';

    let chipStyle =
      'bg-white border-2 border-slate-200 text-slate-800 hover:border-sky-400 hover:shadow-md';
    if (locked) {
      chipStyle = itemOk
        ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950'
        : 'bg-rose-50 border-2 border-rose-500 text-rose-950';
    } else if (isSelected) {
      chipStyle = 'bg-sky-50 border-2 border-[#0284C7] text-sky-950 ring-2 ring-sky-200 shadow-md';
    }

    return (
      <div
        key={item.id}
        draggable={!locked}
        onDragStart={(e) => {
          if (locked) return;
          e.dataTransfer.setData('text/plain', item.id);
          e.dataTransfer.effectAllowed = 'move';
          setDraggingId(item.id);
          setSelectedId(item.id);
        }}
        onDragEnd={() => {
          setDraggingId(null);
          setDragOverTarget(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (locked) return;
          soundService.playClick();
          setSelectedId((prev) => (prev === item.id ? null : item.id));
        }}
        role="button"
        tabIndex={locked ? -1 : 0}
        onKeyDown={(e) => {
          if (!locked && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            soundService.playClick();
            setSelectedId((prev) => (prev === item.id ? null : item.id));
          }
        }}
        className={`group inline-flex items-center gap-2 px-3 py-2 rounded-xl select-none transition-all ${
          locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        } ${isDragging ? 'opacity-45 scale-95' : 'opacity-100'} ${chipStyle}`}
      >
        {!locked && (
          <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-sky-500 shrink-0" />
        )}
        {item.imageAsset && (
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-white border border-slate-100 shrink-0 flex items-center justify-center">
            <QuestionIllustration imageId={item.imageAsset} alt={item.text} className="w-full h-full" />
          </div>
        )}
        <div className="flex flex-col leading-tight">
          <span className="text-base sm:text-lg font-extrabold">{item.text}</span>
          {locked && !itemOk && correctColTitle && (
            <span className="text-[11px] font-bold text-rose-700 mt-0.5">
              → {correctColTitle}
            </span>
          )}
        </div>
        {!locked && inColumn && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeFromColumn(item.id);
            }}
            aria-label={`Trả từ ${item.text} về khay`}
            title="Trả về khay từ"
            className="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        {locked && itemOk && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
        {locked && !itemOk && <X className="w-4 h-4 text-rose-600 shrink-0" />}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <QuestionStem prompt={prompt} />

      {/* Top Word Bank Tray */}
      <div
        onDragOver={(e) => {
          if (locked) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          setDragOverTarget('bank');
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDragOverTarget((prev) => (prev === 'bank' ? null : prev));
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (locked) return;
          const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
          if (droppedId) removeFromColumn(droppedId);
        }}
        className={`rounded-2xl border-2 border-dashed p-4 transition-all ${
          dragOverTarget === 'bank'
            ? 'border-sky-400 bg-sky-50/90'
            : 'border-slate-300 bg-slate-50/90'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <span className="px-2.5 py-0.5 rounded-lg bg-sky-100 text-sky-800 font-extrabold">
              Kho từ ({unplacedItems.length}/{cs.items.length})
            </span>
            {!locked && selectedId && (
              <span className="text-sky-700">
                Bấm vào một cột bên dưới để thả từ đang chọn.
              </span>
            )}
          </div>

          {!locked && placedCount > 0 && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-extrabold text-slate-600 hover:border-rose-300 hover:text-rose-600 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Xếp lại
            </button>
          )}
        </div>

        {unplacedItems.length > 0 ? (
          <div className="flex flex-wrap gap-2.5">
            {unplacedItems.map((item) => renderWordChip(item, false))}
          </div>
        ) : (
          <div className="py-2 text-center text-sm font-bold text-emerald-700">
            {locked
              ? `Tất cả các từ đã được chấm điểm ở ${cs.columns.length} cột bên dưới.`
              : 'Tuyệt vời! Em đã xếp hết tất cả các từ vào cột — bấm "Kiểm tra" để xem kết quả nhé!'}
          </div>
        )}
      </div>

      {/* Drop Target Columns */}
      <div
        className={`grid grid-cols-1 ${
          cs.columns.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        } gap-4`}
      >
        {cs.columns.map((col, colIdx) => {
          const themeKey = col.accentColor || FALLBACK_COL_COLORS[colIdx % FALLBACK_COL_COLORS.length];
          const theme = COLUMN_SORT_THEMES[themeKey];
          const colItems = cs.items.filter((item) => placements[item.id] === col.id);
          const isOver = dragOverTarget === col.id;
          const canTapDrop = !locked && Boolean(selectedId);

          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                if (locked) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setDragOverTarget(col.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setDragOverTarget((prev) => (prev === col.id ? null : prev));
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (locked) return;
                const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
                if (droppedId) assignToColumn(droppedId, col.id);
              }}
              onClick={() => {
                if (canTapDrop && selectedId) {
                  assignToColumn(selectedId, col.id);
                }
              }}
              className={`rounded-2xl border-2 overflow-hidden flex flex-col transition-all ${
                isOver
                  ? theme.zoneOver
                  : canTapDrop
                    ? `${theme.zoneBorder} ${theme.zoneBg} ring-2 ring-offset-1 ring-sky-300/70 cursor-pointer`
                    : `${theme.zoneBorder} ${theme.zoneBg}`
              }`}
            >
              {/* Column Header */}
              <div className={`${theme.headerBg} px-4 py-3 flex items-center justify-between gap-2`}>
                <div>
                  <h4 className={`text-lg font-display font-extrabold leading-tight ${theme.headerText}`}>
                    {col.title}
                  </h4>
                  {col.subtitle && (
                    <p className={`text-xs font-bold mt-0.5 ${theme.headerSub}`}>{col.subtitle}</p>
                  )}
                </div>
                <span className={`px-2.5 py-1 rounded-xl text-xs font-extrabold shrink-0 ${theme.countBg}`}>
                  {colItems.length} từ
                </span>
              </div>

              {/* Column Drop Area */}
              <div className="p-3.5 flex-1 min-h-[176px] flex flex-col">
                {colItems.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5 content-start">
                    {colItems.map((item) => renderWordChip(item, true))}
                  </div>
                ) : (
                  <div className="flex-1 rounded-xl border-2 border-dashed border-slate-300/80 bg-white/50 flex flex-col items-center justify-center text-center p-4 text-slate-400">
                    <span className="text-sm font-bold">
                      {canTapDrop ? 'Bấm vào đây để thả từ đang chọn' : 'Kéo thả từ vào cột này'}
                    </span>
                  </div>
                )}

                {canTapDrop && colItems.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-dashed border-slate-300/70 text-center text-xs font-extrabold text-sky-700">
                    + Bấm vào cột này để thả từ đang chọn
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
 * WORD HIGHLIGHT BLOCK (Tap words directly in the sentence — e.g. Phonics Ex 7)
 * ========================================================================= */
const WordHighlightBlock: React.FC<{
  question: QuestionItem;
  prompt: NormalizedQuestionPrompt;
  value: unknown;
  onChange: (v: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
}> = ({ question, prompt, value, onChange, locked, checkedResult }) => {
  const cfg = question.wordHighlight!;
  const selectedIds: string[] = Array.isArray(value) ? (value as string[]) : [];
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const targetCount = useMemo(
    () => cfg.tokens.filter((t) => t.isTarget).length,
    [cfg.tokens]
  );

  const toggleToken = (tokenId: string) => {
    if (locked) return;
    const next = new Set(selectedIds);
    if (next.has(tokenId)) {
      next.delete(tokenId);
    } else {
      next.add(tokenId);
    }
    // Preserve natural sentence order
    const ordered = cfg.tokens.filter((t) => next.has(t.id)).map((t) => t.id);
    onChange(ordered);
  };

  const handleClear = () => {
    if (locked) return;
    onChange([]);
  };

  return (
    <div className="space-y-5">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} alt={question.grammarPoint} />

      {prompt.questionTextEn && (
        <div className="text-base sm:text-lg font-extrabold text-[#0369A1]">
          {renderFormattedText(prompt.questionTextEn)}
        </div>
      )}

      {/* Interactive Sentence Canvas */}
      <div className="rounded-3xl border-2 border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-extrabold text-sky-800 tabular-nums">
              Đã chọn {selectedIds.length} từ
            </span>
            {!locked && selectedIds.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 text-slate-600 hover:text-rose-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Bỏ chọn
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3.5 leading-relaxed">
          {cfg.tokens.map((tok) => {
            const isSelected = selectedSet.has(tok.id);
            const isMissed = locked && tok.isTarget && !isSelected;
            const isCorrectPick = locked && tok.isTarget && isSelected;
            const isWrongPick = locked && !tok.isTarget && isSelected;

            let btnCls =
              'bg-slate-50/90 border-2 border-slate-200 text-slate-900 hover:border-sky-400 hover:bg-sky-50/80';

            if (isCorrectPick) {
              btnCls =
                'bg-emerald-100 border-2 border-emerald-500 text-emerald-950 shadow-xs';
            } else if (isWrongPick) {
              btnCls =
                'bg-rose-100 border-2 border-rose-500 text-rose-900';
            } else if (isMissed) {
              btnCls =
                'bg-amber-50 border-2 border-dashed border-amber-500 text-amber-950';
            } else if (isSelected) {
              btnCls =
                'bg-sky-100 border-2 border-[#0284C7] text-[#0C4A6E] shadow-xs -translate-y-0.5';
            }

            return (
              <span key={tok.id} className="inline-flex items-baseline">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => toggleToken(tok.id)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl font-bold text-xl sm:text-2xl transition-all cursor-pointer disabled:cursor-default select-none ${btnCls}`}
                >
                  <span
                    className={
                      isCorrectPick
                        ? 'underline decoration-[3px] decoration-emerald-600 underline-offset-4'
                        : isWrongPick
                          ? 'line-through decoration-2 decoration-rose-600'
                          : isMissed
                            ? 'underline decoration-[3px] decoration-amber-600 underline-offset-4'
                            : isSelected
                              ? 'underline decoration-[3px] decoration-[#0284C7] underline-offset-4'
                              : ''
                    }
                  >
                    {tok.text}
                  </span>
                  {isSelected && !locked && (
                    <Check className="w-4 h-4 text-[#0284C7] stroke-[3] shrink-0" />
                  )}
                  {isCorrectPick && (
                    <Check className="w-4 h-4 text-emerald-700 stroke-[3] shrink-0" />
                  )}
                  {isWrongPick && (
                    <X className="w-4 h-4 text-rose-700 stroke-[3] shrink-0" />
                  )}
                  {isMissed && (
                    <span className="text-[11px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-200 text-amber-950 leading-none">
                      Thiếu
                    </span>
                  )}
                </button>
                {tok.trailingPunctuation && (
                  <span className="font-bold text-xl sm:text-2xl text-slate-700 pl-0.5 select-none">
                    {tok.trailingPunctuation}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        {locked && (
          <p className="pt-3 border-t border-slate-100 text-xs sm:text-sm font-semibold text-slate-600">
            {checkedResult?.isCorrect
              ? `Xuất sắc! Em đã chọn đúng đủ ${targetCount} từ (${cfg.targetLabel}).`
              : `Câu này có ${targetCount} từ (${cfg.targetLabel}). Từ viền vàng nét đứt là từ em chọn thiếu.`}
          </p>
        )}
      </div>
    </div>
  );
};

