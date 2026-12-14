import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Eraser,
  Gauge,
  Headphones,
  RotateCcw,
  Trash2,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import type { QuestionItem, QuestionOption } from '../types/curriculum';
import { containsDigitOrNumericTime, type ClockAnswerValue, type ErrorCorrectionAnswerValue, type GradeResult } from './grading';
import { ClockSVG } from './ClockSVG';
import { isRasterImageAsset, QuestionIllustration } from './QuestionIllustration';
import { soundService } from '../services/soundService';

const QuestionImageBanner: React.FC<{ imageId?: string; alt?: string }> = ({
  imageId,
  alt = 'Hình ảnh minh họa câu hỏi',
}) => {
  if (!imageId) return null;
  const isRaster = isRasterImageAsset(imageId);
  return (
    <div className="flex justify-center">
      <div
        className={`w-full rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-2 shadow-sm ${
          isRaster ? 'max-w-[440px]' : 'max-w-[300px]'
        }`}
      >
        <QuestionIllustration
          imageId={imageId}
          alt={alt}
          zoomable={isRaster}
          className={isRaster ? 'w-full h-52 sm:h-60 rounded-xl' : 'w-full h-44 rounded-xl'}
        />
      </div>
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
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Distinct high-contrast pair styles for Matching (paired with numeric tags for colorblind safety)
const PAIR_COLORS = [
  { bg: 'bg-sky-100', border: 'border-sky-500', text: 'text-sky-900', badge: 'bg-sky-600 text-white' },
  { bg: 'bg-purple-100', border: 'border-purple-500', text: 'text-purple-900', badge: 'bg-purple-600 text-white' },
  { bg: 'bg-amber-100', border: 'border-amber-500', text: 'text-amber-900', badge: 'bg-amber-600 text-white' },
  { bg: 'bg-emerald-100', border: 'border-emerald-500', text: 'text-emerald-900', badge: 'bg-emerald-600 text-white' },
  { bg: 'bg-rose-100', border: 'border-rose-500', text: 'text-rose-900', badge: 'bg-rose-600 text-white' },
];

export const QuestionRenderer: React.FC<QuestionRendererProps> = ({
  question,
  optionOrder,
  value,
  onChange,
  checkedResult,
  onTriggerCheck,
}) => {
  const locked = Boolean(checkedResult);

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
      if (key === 'R' && question.questionType === 'ListeningChoice' && question.audioScript) {
        e.preventDefault();
        soundService.speakEnglish(question.audioScript, 1);
        return;
      }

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
        e.preventDefault();
        soundService.playClick();
        onChange(orderedOptions[idx].id);
      } else if (e.key === 'Enter' && !e.defaultPrevented && value && onTriggerCheck) {
        e.preventDefault();
        onTriggerCheck();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locked, question.questionType, question.audioScript, orderedOptions, onChange, value, onTriggerCheck]);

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
      } else if (e.key.toUpperCase() === 'R') {
        e.preventDefault();
        soundService.speakEnglish(question.questionText);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [locked, question.questionType, question.clockData, question.questionText, value, onChange]);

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

    return (
      <div className="space-y-5">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />

        {isListening && (question.audioScript || question.audioAsset) && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 to-purple-50 border-2 border-sky-200 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#7C3AED] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Headphones className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {question.audioAsset
                      ? `Bài nghe chuẩn Mã đề ${question.originalPart} (Nhấn phát file gốc hoặc nghe từng câu)`
                      : 'Bài nghe Tiếng Anh (Nhấn để nghe lại không giới hạn)'}
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    Lời thoại chỉ hiển thị sau khi em kiểm tra đáp án để rèn kỹ năng nghe thật.
                  </div>
                </div>
              </div>
              {question.audioScript && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(question.audioScript!, 1)}
                    className="btn-3d btn-3d-sky px-4 py-2 text-sm whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    {question.audioAsset ? 'Nghe riêng câu này' : 'Nghe chuẩn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(question.audioScript!, 0.78)}
                    className="btn-3d btn-3d-surface px-3.5 py-2 text-sm whitespace-nowrap"
                    title="Nghe chậm 0.78x"
                  >
                    <Gauge className="w-4 h-4 text-[#7C3AED]" />
                    Nghe chậm
                  </button>
                </div>
              )}
            </div>

            {question.audioAsset && (
              <div className="rounded-xl bg-white/90 border border-sky-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="text-xs font-extrabold text-[#0284C7] whitespace-nowrap">
                  File nghe gốc Đề {question.originalPart} (.wav):
                </span>
                <audio
                  key={question.audioAsset}
                  controls
                  preload="metadata"
                  src={question.audioAsset}
                  className="w-full h-9"
                />
              </div>
            )}
          </div>
        )}

        <div className="flex items-start justify-between gap-3">
          <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-snug">
            {question.questionText}
          </p>
          {!isListening && (
            <button
              type="button"
              onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, 'blank'))}
              className="shrink-0 w-11 h-11 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 flex items-center justify-center transition-colors cursor-pointer"
              title="Nghe đọc câu hỏi"
              aria-label="Nghe đọc câu hỏi"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {orderedOptions.map((opt, idx) => {
            const isSelected = selectedId === opt.id;
            const isCorrectOpt = correctIds.includes(opt.id);
            const isTickOpt = isTickCross && idx === 0;
            let cardClass =
              'bg-white border-2 border-slate-200 hover:border-[#38BDF8] hover:bg-sky-50/60 text-slate-800 shadow-[0_4px_0_#CBD5E1]';

            if (!locked && isSelected) {
              cardClass =
                'bg-sky-50 border-2 border-[#0284C7] text-sky-950 shadow-[0_4px_0_#0284C7]';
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

            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  soundService.playClick();
                  onChange(opt.id);
                }}
                className={`min-h-[60px] px-4 py-3.5 rounded-2xl text-left flex items-center gap-3.5 transition-all cursor-pointer disabled:cursor-default ${cardClass}`}
              >
                <span
                  className={`w-10 h-10 rounded-xl font-display font-extrabold text-xl flex items-center justify-center shrink-0 ${
                    locked && isCorrectOpt
                      ? 'bg-emerald-500 text-white'
                      : locked && isSelected && !isCorrectOpt
                        ? 'bg-rose-500 text-white'
                        : isSelected
                          ? 'bg-[#0284C7] text-white'
                          : isTickCross
                            ? isTickOpt
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {isTickCross ? (isTickOpt ? '✓' : '×') : OPTION_LETTERS[idx]}
                </span>
                <span className="text-[19px] md:text-[21px] font-bold flex-1">{opt.text}</span>
                {!locked && (
                  <span className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-extrabold tabular-nums">
                    {idx + 1}
                  </span>
                )}
                {locked && isCorrectOpt && <Check className="w-6 h-6 text-emerald-600 shrink-0" />}
                {locked && isSelected && !isCorrectOpt && <X className="w-6 h-6 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>
        {!locked && (
          <p className="text-xs text-slate-500 font-medium">
            Mẹo bàn phím: Nhấn phím 1–{orderedOptions.length} hoặc A–{OPTION_LETTERS[orderedOptions.length - 1]}
            {question.questionType === 'TrueFalse' || question.questionType === 'ReadingTrueFalse'
              ? ' (hoặc T / F)'
              : ''}
            {isListening ? ', phím R để nghe lại' : ''} để chọn nhanh, Enter để kiểm tra.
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
      <div className="space-y-5">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        <div className="flex items-start justify-between gap-3">
          <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-snug">
            {question.questionText}
          </p>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, 'blank'))}
            className="shrink-0 w-11 h-11 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 flex items-center justify-center cursor-pointer"
            aria-label="Nghe đọc câu"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {question.wordFormBase && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 border border-purple-200 text-sm font-bold text-purple-800">
            <span>Từ gốc trong ngoặc:</span>
            <span className="font-display text-lg text-[#7C3AED] font-extrabold">
              ({question.wordFormBase})
            </span>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-600">
            Nhập dạng đúng của danh từ (số ít hoặc số nhiều):
          </label>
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
            placeholder="Nhập dạng đúng của từ..."
            className="w-full min-h-[56px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#7C3AED] focus:outline-none disabled:bg-slate-100"
          />
        </div>
      </div>
    );
  }

  // ===================== 8. IMAGE COMPLETION (Part 10) =====================
  if (question.questionType === 'ImageCompletion') {
    const textVal = typeof value === 'string' ? value : '';
    return (
      <div className="space-y-5">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />

        <div className="flex items-start justify-between gap-3">
          <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-snug">
            {question.questionText}
          </p>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, 'blank'))}
            className="shrink-0 w-11 h-11 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 flex items-center justify-center cursor-pointer"
            aria-label="Nghe đọc câu"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-600">
            Quan sát tranh và điền từ / cụm từ còn thiếu vào chỗ trống:
          </label>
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
            placeholder="Nhập từ hoặc cụm từ tiếng Anh phù hợp với tranh..."
            className="w-full min-h-[56px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
          />
        </div>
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
      <div className="space-y-5">
        <p className="text-[22px] md:text-[25px] font-bold text-slate-900 text-center">
          {question.questionText}
        </p>
        <ClockSVG hour={question.clockData.hour} minute={question.clockData.minute} interactive={false} size={220} />
        <div className="max-w-md mx-auto space-y-2">
          <label className="block text-sm font-bold text-slate-600">
            Nhập giờ hiển thị trên đồng hồ bằng chữ Tiếng Anh (không điền dạng số):
          </label>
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
            placeholder="Nhập giờ bằng chữ Tiếng Anh..."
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
      <div className="space-y-5">
        <div className="flex flex-col items-center gap-2">
          <span className="text-sm font-bold text-slate-500">Chỉnh đồng hồ chỉ đúng giờ sau:</span>
          <div className="flex items-center gap-3">
            <p className="text-3xl md:text-4xl font-display font-extrabold text-[#7C3AED]">
              {question.questionText}
            </p>
            <button
              type="button"
              onClick={() => soundService.speakEnglish(question.questionText)}
              className="w-11 h-11 rounded-xl bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center cursor-pointer"
              aria-label="Nghe đọc giờ"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
        <ClockSVG
          hour={clockVal.hour}
          minute={clockVal.minute}
          interactive={true}
          disabled={locked}
          onChange={(h, m) => onChange({ hour: h, minute: m })}
          size={240}
        />
        {!locked && (
          <p className="text-xs text-slate-500 font-medium text-center">
            Mẹo bàn phím: Dùng phím ↑ / ↓ chỉnh giờ, ← / → chỉnh 5 phút, phím R nghe lại, Enter để kiểm tra.
          </p>
        )}
      </div>
    );
  }

  // ===================== 12. MATCHING =====================
  if (question.questionType === 'Matching' && question.matchingPairs) {
    return (
      <MatchingBlock
        question={question}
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
      <div className="space-y-5">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        <div className="flex items-start justify-between gap-3">
          <p className="text-[22px] md:text-[25px] font-bold text-slate-900 leading-snug">
            {question.questionText}
          </p>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, 'blank'))}
            className="shrink-0 w-11 h-11 rounded-xl bg-purple-100 text-purple-700 hover:bg-purple-200 flex items-center justify-center cursor-pointer"
            aria-label="Nghe đọc câu hỏi"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-600">
            {isLongOpenAnswer
              ? 'Viết câu trả lời đầy đủ dựa vào đoạn văn bên cạnh (Enter để kiểm tra, Shift+Enter để xuống dòng):'
              : 'Điền từ / cụm từ chính xác từ đoạn văn vào chỗ trống:'}
          </label>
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
              placeholder="Nhập câu trả lời đầy đủ bằng Tiếng Anh..."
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
              placeholder="Nhập từ còn thiếu từ bài đọc..."
              className="w-full min-h-[56px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#7C3AED] focus:outline-none disabled:bg-slate-100"
            />
          )}
        </div>
      </div>
    );
  }

  // ===================== 14B. LISTENING DICTATION (Nghe và điền từ / viết câu) =====================
  if (question.questionType === 'ListeningDictation') {
    const textVal = typeof value === 'string' ? value : '';
    return (
      <div className="space-y-5">
        <QuestionImageBanner imageId={question.imageAssets?.[0]} />
        {(question.audioScript || question.audioAsset) && (
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 to-purple-50 border-2 border-sky-200 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#7C3AED] text-white flex items-center justify-center shadow-sm shrink-0">
                  <Headphones className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    Nghe và điền 1 từ còn thiếu vào chỗ trống
                  </div>
                  <div className="text-xs font-semibold text-slate-600">
                    {question.audioAsset
                      ? `Nghe file gốc Mã đề ${question.originalPart} hoặc nghe riêng từng câu rồi gõ từ nghe được.`
                      : 'Nhấn “Nghe chuẩn” hoặc “Nghe chậm” rồi gõ từ nghe được vào ô bên dưới.'}
                  </div>
                </div>
              </div>
              {question.audioScript && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(question.audioScript!, 1)}
                    className="btn-3d btn-3d-sky px-4 py-2 text-sm whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    {question.audioAsset ? 'Nghe riêng câu này' : 'Nghe chuẩn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(question.audioScript!, 0.78)}
                    className="btn-3d btn-3d-surface px-3.5 py-2 text-sm whitespace-nowrap"
                  >
                    <Gauge className="w-4 h-4 text-[#7C3AED]" />
                    Nghe chậm
                  </button>
                </div>
              )}
            </div>

            {question.audioAsset && (
              <div className="rounded-xl bg-white/90 border border-sky-200 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <span className="text-xs font-extrabold text-[#0284C7] whitespace-nowrap">
                  File nghe gốc Đề {question.originalPart} (.wav):
                </span>
                <audio
                  key={question.audioAsset}
                  controls
                  preload="metadata"
                  src={question.audioAsset}
                  className="w-full h-9"
                />
              </div>
            )}
          </div>
        )}

        <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-snug">
          {question.questionText}
        </p>

        <div className="space-y-2">
          <label className="block text-sm font-bold text-slate-600">
            Nhập từ / cụm từ nghe được vào chỗ trống:
          </label>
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
            placeholder="Nhập đáp án nghe được..."
            className="w-full min-h-[56px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
          />
        </div>
      </div>
    );
  }

  // ===================== 15. FILL BLANK / TRANSLATION =====================
  const textVal = typeof value === 'string' ? value : '';
  const isPart23WasWere = question.originalPart === 23 && question.questionType === 'FillBlank';

  return (
    <div className="space-y-5">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />

      <div className="flex items-start justify-between gap-3">
        <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-snug">
          {question.questionText}
        </p>
        {question.questionType !== 'Translation' && (
          <button
            type="button"
            onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, 'blank'))}
            className="shrink-0 w-11 h-11 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 flex items-center justify-center cursor-pointer"
            aria-label="Nghe đọc câu"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}
      </div>

      {isPart23WasWere && (
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm font-bold text-slate-600">Chọn nhanh (phím 1 / 2):</span>
          {['was', 'were'].map((word, idx) => (
            <button
              key={word}
              type="button"
              disabled={locked}
              onClick={() => {
                soundService.playClick();
                onChange(word);
              }}
              className={`min-h-[42px] px-5 py-1.5 rounded-xl font-display font-extrabold text-lg transition-all cursor-pointer disabled:cursor-default inline-flex items-center gap-2 ${
                textVal.trim().toLowerCase() === word
                  ? 'bg-[#0284C7] text-white shadow-[0_3px_0_#0369A1]'
                  : 'bg-white border-2 border-sky-300 text-sky-900 hover:bg-sky-50'
              }`}
            >
              <span className="text-xs opacity-70">[{idx + 1}]</span>
              {word}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-sm font-bold text-slate-600">
          {question.questionType === 'Translation'
            ? 'Nhập câu dịch Tiếng Anh (hỗ trợ cả dạng viết tắt như I’m, He’s, She’s):'
            : 'Nhập từ còn thiếu vào chỗ trống (nhấn Enter để kiểm tra):'}
        </label>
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
          placeholder={
            question.questionType === 'Translation'
              ? 'Nhập câu dịch Tiếng Anh của em...'
              : 'Nhập từ hoặc cụm từ còn thiếu...'
          }
          className="w-full min-h-[56px] px-4 py-3 text-xl font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
        />
      </div>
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
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
}> = ({ question, value, onChange, locked }) => {
  const allTiles = useMemo<LetterTile[]>(
    () => (question.letterTiles || []).map((char, idx) => ({ id: `${question.id}-lt-${idx}`, char })),
    [question.id, question.letterTiles]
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
    <div className="space-y-5">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <p className="text-[22px] md:text-[25px] font-bold text-slate-900">{question.questionText}</p>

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
            <span>Nhấn, kéo chữ cái bên dưới (hoặc gõ phím) để xếp lần lượt vào các ô số.</span>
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
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
}> = ({ question, value, onChange, locked }) => {
  const allTokens = useMemo<WordTile[]>(
    () => (question.wordTokens || []).map((word, idx) => ({ id: `${question.id}-wt-${idx}`, word })),
    [question.id, question.wordTokens]
  );

  const placed: WordTile[] = Array.isArray(value) ? (value as WordTile[]) : [];
  const placedIds = new Set(placed.map((t) => t.id));
  const pool = allTokens.filter((t) => !placedIds.has(t.id));

  const placeWord = (tile: WordTile) => {
    if (locked || placedIds.has(tile.id)) return;
    soundService.playClick();
    onChange([...placed, tile]);
  };

  const removeWord = (tileId: string) => {
    if (locked) return;
    soundService.playClick();
    onChange(placed.filter((t) => t.id !== tileId));
  };

  const handleDropToTrain = (e: React.DragEvent) => {
    e.preventDefault();
    if (locked) return;
    const tileId = e.dataTransfer.getData('text/plain');
    const found = allTokens.find((t) => t.id === tileId);
    if (found && !placedIds.has(found.id)) {
      placeWord(found);
    }
  };

  // Fast keyboard support: 1-9 (0 for #10) picks from remaining word pool, Backspace undoes, Escape resets
  useEffect(() => {
    if (locked) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Backspace' && placed.length > 0) {
        e.preventDefault();
        soundService.playClick();
        onChange(placed.slice(0, -1));
        return;
      }
      if (e.key === 'Escape' && placed.length > 0) {
        e.preventDefault();
        soundService.playClick();
        onChange([]);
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
    <div className="space-y-5">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <p className="text-[22px] md:text-[25px] font-bold text-slate-900">{question.questionText}</p>

      {/* Sentence Builder Train Track */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropToTrain}
        className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-sky-50 border-2 border-dashed border-[#7C3AED] min-h-[88px]"
      >
        <div className="text-xs font-bold text-[#7C3AED] mb-2">Đoàn tàu ghép câu (Sentence Train)</div>
        <div className="flex flex-wrap items-center gap-2">
          {placed.length === 0 ? (
            <span className="text-slate-600 font-semibold text-base">
              Chạm hoặc kéo từng toa từ bên dưới để nối thành câu hoàn chỉnh...
            </span>
          ) : (
            placed.map((tile, idx) => (
              <React.Fragment key={tile.id}>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => removeWord(tile.id)}
                  className="min-h-[46px] px-4 py-2 rounded-xl bg-[#7C3AED] text-white font-bold text-lg md:text-xl shadow-[0_4px_0_#5B21B6] hover:bg-purple-700 transition-transform active:translate-y-0.5 cursor-pointer disabled:cursor-default"
                >
                  {tile.word}
                </button>
                {idx < placed.length - 1 && (
                  <span aria-hidden="true" className="w-2.5 h-1 rounded-full bg-purple-300" />
                )}
              </React.Fragment>
            ))
          )}
        </div>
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
          <span className="text-sm font-semibold text-emerald-600">
            Tuyệt vời! Bạn đã xếp đủ tất cả thẻ từ. Nhấn Enter hoặc nút Kiểm tra bên dưới nhé.
          </span>
        ) : (
          pool.map((tile, poolIdx) => (
            <button
              key={tile.id}
              type="button"
              draggable={!locked}
              onDragStart={(e) => e.dataTransfer.setData('text/plain', tile.id)}
              disabled={locked}
              onClick={() => placeWord(tile)}
              className="min-h-[46px] px-4 py-2 rounded-xl bg-white border-2 border-sky-300 text-slate-900 font-bold text-lg md:text-xl shadow-[0_4px_0_#38BDF8] hover:bg-sky-50 active:translate-y-0.5 transition-all cursor-grab active:cursor-grabbing inline-flex items-center gap-2"
            >
              {!locked && poolIdx < 10 && (
                <span className="text-xs font-extrabold text-[#0284C7] bg-sky-100 px-1.5 py-0.5 rounded-md tabular-nums">
                  {poolIdx === 9 ? '0' : poolIdx + 1}
                </span>
              )}
              <span>{tile.word}</span>
            </button>
          ))
        )}
      </div>
      {!locked && (
        <p className="text-xs text-slate-500 font-medium">
          Mẹo bàn phím: Nhấn phím số 1–{Math.min(9, allTokens.length)} để chọn nhanh thẻ từ, Backspace hoàn tác, Esc xếp lại, Enter kiểm tra.
        </p>
      )}
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: FILL MISSING LETTERS (Supports 1-char and multi-char blanks)
// ============================================================================
const FillMissingLettersBlock: React.FC<{
  question: QuestionItem;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
  onTriggerCheck?: () => void;
}> = ({ question, value, onChange, locked, checkedResult, onTriggerCheck }) => {
  const map = (value && typeof value === 'object' ? (value as Record<string, string>) : {}) || {};
  const template = question.missingLetterTemplate || '';
  const blanks = question.blanks || [];
  const hasMultiCharBlank = blanks.some((b) => (b.expectedLength || 1) > 1);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!locked) {
      inputRefs.current[0]?.focus();
    }
  }, [question.id, locked]);

  let blankCursor = 0;
  const parts: Array<
    { type: 'text'; text: string } | { type: 'blank'; blankId: string; expectedLength: number; blankIndex: number }
  > = [];
  for (let i = 0; i < template.length; i++) {
    const ch = template[i];
    if (ch === '_') {
      const idx = blankCursor++;
      const b = blanks[idx];
      if (b) parts.push({ type: 'blank', blankId: b.id, expectedLength: b.expectedLength || 1, blankIndex: idx });
    } else {
      parts.push({ type: 'text', text: ch });
    }
  }

  return (
    <div className="space-y-5">
      <QuestionImageBanner imageId={question.imageAssets?.[0]} />
      <p className="text-[22px] md:text-[25px] font-bold text-slate-900">{question.questionText}</p>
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
              placeholder={isWide ? `${part.expectedLength} chữ` : ''}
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
      <p className="text-sm text-slate-500 font-medium text-center">
        {hasMultiCharBlank
          ? 'Nhập chữ cái còn thiếu vào mỗi ô (tự động nhảy sang ô tiếp theo, nhấn Enter để kiểm tra).'
          : 'Gõ chữ cái vào từng ô (tự động nhảy sang ô kế tiếp, Backspace để lùi ô, Enter để kiểm tra).'}
      </p>
    </div>
  );
};

// ============================================================================
// SUB-COMPONENT: MULTIPLE BLANKS (Part 15 is/isn't/are/aren't & Part 16 Q3–4)
// ============================================================================
const MultipleBlanksBlock: React.FC<{
  question: QuestionItem;
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
  onTriggerCheck?: () => void;
}> = ({ question, value, onChange, locked, checkedResult, onTriggerCheck }) => {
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

  return (
    <div className="space-y-5">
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
                    isPart15 ? 'w-28' : 'w-40 md:w-48'
                  } h-12 px-3 text-center text-lg md:text-xl font-extrabold rounded-xl border-2 focus:outline-none ${inputCls}`}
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
            Chạm hoặc nhấn 1–4 để điền vào Ô {blanks.findIndex((b) => b.id === activeBlankId) + 1}:
          </span>
          {['is', "isn't", 'are', "aren't"].map((choice, cIdx) => (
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
              className="min-h-[42px] px-4 py-1.5 rounded-xl bg-white border-2 border-purple-300 text-purple-900 font-display font-extrabold text-lg shadow-[0_3px_0_#A855F7] hover:bg-purple-50 active:translate-y-0.5 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span className="text-xs font-extrabold text-purple-500">[{cIdx + 1}]</span>
              {choice}
            </button>
          ))}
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
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  onTriggerCheck?: () => void;
}> = ({ question, value, onChange, locked, onTriggerCheck }) => {
  const selectedWord = typeof value === 'string' ? value : '';
  const bank = question.wordBank || [];

  const parts = question.questionText.split(/_+/);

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
    <div className="space-y-5">
      {/* Official Word Bank box */}
      <div className="p-4 rounded-2xl bg-amber-50/80 border-2 border-amber-200 space-y-2.5">
        <div className="text-xs font-extrabold text-amber-800">
          KHUNG TỪ CHO SẴN (Chạm chọn hoặc nhấn phím 1–{Math.min(9, bank.length)}, Enter để kiểm tra)
        </div>
        <div className="flex flex-wrap gap-2.5">
          {bank.map((word, idx) => {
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
                className={`min-h-[44px] px-4 py-2 rounded-xl font-bold text-lg transition-all cursor-pointer disabled:cursor-default inline-flex items-center gap-2 ${
                  isPicked
                    ? 'bg-[#7C3AED] text-white shadow-[0_3px_0_#5B21B6]'
                    : 'bg-white border-2 border-amber-300 text-slate-900 shadow-[0_3px_0_#F59E0B] hover:bg-amber-100/60'
                }`}
              >
                {!locked && idx < 9 && (
                  <span
                    className={`text-xs font-extrabold px-1.5 py-0.5 rounded-md tabular-nums ${
                      isPicked ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}
                <span>{word}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentence preview */}
      <div className="p-5 rounded-2xl bg-white border-2 border-sky-200 flex items-center justify-between gap-3">
        <p className="text-[22px] md:text-[26px] font-bold text-slate-900 leading-relaxed">
          {parts[0]}
          <span className="inline-block min-w-[110px] mx-1.5 px-3 py-0.5 text-center rounded-xl border-b-4 border-[#0284C7] bg-sky-50 text-[#0284C7] font-display font-extrabold">
            {selectedWord || '_____'}
          </span>
          {parts[1] || ''}
        </p>
        <button
          type="button"
          onClick={() => soundService.speakEnglish(question.questionText.replace(/_+/g, selectedWord || 'blank'))}
          className="shrink-0 w-11 h-11 rounded-xl bg-sky-100 text-sky-700 hover:bg-sky-200 flex items-center justify-center cursor-pointer"
          aria-label="Nghe đọc câu"
        >
          <Volume2 className="w-5 h-5" />
        </button>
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
        placeholder="Hoặc gõ trực tiếp từ em chọn vào đây..."
        className="w-full min-h-[52px] px-4 py-2.5 text-lg font-bold rounded-2xl border-2 border-slate-300 bg-white focus:border-[#0284C7] focus:outline-none disabled:bg-slate-100"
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
  value: unknown;
  onChange: (val: unknown) => void;
  locked: boolean;
  checkedResult?: GradeResult;
}> = ({ question, value, onChange, locked, checkedResult }) => {
  const pairs = question.matchingPairs || [];
  const assignments = (value && typeof value === 'object' ? (value as Record<string, string>) : {}) || {};
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Display right column in fixed non-trivial order matching PDF (A, B, C, D, E)
  const rightItems = useMemo(() => {
    const order = ['R-A', 'R-B', 'R-C', 'R-D', 'R-E'];
    return [...pairs].sort((a, b) => {
      const ia = order.indexOf(a.rightId);
      const ib = order.indexOf(b.rightId);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [pairs]);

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[20px] md:text-[23px] font-bold text-slate-900">{question.questionText}</p>
        <div className="flex items-center gap-2">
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

      <p className="text-sm font-semibold text-slate-600">
        {activeLeftId
          ? 'Đang chọn câu hỏi bên trái — nhấn cột phải (hoặc phím A–E) để nối!'
          : `Bước 1: Nhấn chọn câu hỏi cột trái (phím 1–${pairs.length}). Bước 2: Nhấn câu trả lời cột phải (phím A–${OPTION_LETTERS[rightItems.length - 1] || 'E'}). (Đã nối ${pairedCount}/${pairs.length})`}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-slate-500">Cột A — Câu hỏi (Phím 1–{pairs.length})</div>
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
                className={`w-full min-h-[54px] px-4 py-3 rounded-2xl text-left flex items-center justify-between gap-2 font-bold text-base md:text-lg transition-all cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span>
                  <strong className="mr-2 font-display text-sky-700">{idx + 1}.</strong>
                  {p.leftText}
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
          <div className="text-xs font-extrabold text-slate-500">Cột B — Câu trả lời</div>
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
                className={`w-full min-h-[54px] px-4 py-3 rounded-2xl text-left flex items-center justify-between gap-2 font-bold text-base md:text-lg transition-all cursor-pointer disabled:cursor-default ${cls}`}
              >
                <span>
                  <strong className="mr-2 font-display">{OPTION_LETTERS[rIdx]}.</strong>
                  {item.rightText}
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
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-sm font-bold text-slate-600">
          Bước 1: Nhấn chọn từ bị sai trong câu sau (hoặc dùng phím ← / →, số 1–{Math.min(9, ec.sentenceTokens.length)}):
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
                className={`min-h-[46px] px-3.5 py-2 rounded-xl font-bold text-xl md:text-2xl transition-all cursor-pointer disabled:cursor-default inline-flex items-center gap-1.5 ${cls}`}
              >
                {!locked && idx < 9 && (
                  <span className="text-xs font-extrabold text-amber-700/70 tabular-nums">{idx + 1}.</span>
                )}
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
            thành từ đúng (hoặc nhấn phím Delete để xóa từ thừa, Enter để kiểm tra):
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
