import React from 'react';
import type { QuestionType } from '../types/curriculum';
import { stripFormattingTags } from './QuestionRenderer';

export type DiffStatus = 'equal' | 'wrong' | 'missing';

export interface DiffSegment {
  text: string;
  status: DiffStatus;
}

export interface SmartAnswerDiffResult {
  mode: 'char' | 'word';
  studentSegments: DiffSegment[];
  correctSegments: DiffSegment[];
}

const SKIP_DIFF_TYPES = new Set<QuestionType>([
  'MultipleChoice',
  'MultipleAcceptedChoice',
  'TrueFalse',
  'ReadingTrueFalse',
  'ListeningChoice',
  'Matching',
  'ColumnSort',
  'WordHighlight',
  'ImageNumbering',
  'ListeningNumbering',
  'ClockSetting',
  'SpeakingPractice',
]);

function normalizeTokenForCompare(token: string): string {
  return token
    .toLowerCase()
    .replace(/[.,!?;:'"’`]+$/g, '')
    .replace(/^[.,!?;:'"’`]+/g, '')
    .trim();
}

function lcsDiff(
  a: string[],
  b: string[],
  compareFn: (x: string, y: string) => boolean
): { studentSegments: DiffSegment[]; correctSegments: DiffSegment[] } {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (compareFn(a[i], b[j])) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const studentSegments: DiffSegment[] = [];
  const correctSegments: DiffSegment[] = [];
  let i = 0;
  let j = 0;

  while (i < m && j < n) {
    if (compareFn(a[i], b[j])) {
      studentSegments.push({ text: a[i], status: 'equal' });
      correctSegments.push({ text: b[j], status: 'equal' });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      studentSegments.push({ text: a[i], status: 'wrong' });
      i++;
    } else {
      correctSegments.push({ text: b[j], status: 'missing' });
      j++;
    }
  }

  while (i < m) {
    studentSegments.push({ text: a[i], status: 'wrong' });
    i++;
  }
  while (j < n) {
    correctSegments.push({ text: b[j], status: 'missing' });
    j++;
  }

  return { studentSegments, correctSegments };
}

function mergeAdjacentSegments(segments: DiffSegment[]): DiffSegment[] {
  const merged: DiffSegment[] = [];
  for (const seg of segments) {
    const prev = merged[merged.length - 1];
    if (prev && prev.status === seg.status) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

/**
 * Computes smart character-level or word-level diff between a student's wrong text answer
 * and the canonical correct answer so Grade 4–5 learners spot spelling or word-order errors in 1 second.
 */
export function computeSmartAnswerDiff(
  studentRaw: string,
  correctRaw: string,
  questionType?: QuestionType
): SmartAnswerDiffResult | null {
  if (questionType && SKIP_DIFF_TYPES.has(questionType)) return null;

  const studentClean = stripFormattingTags(String(studentRaw || '')).replace(/\s+/g, ' ').trim();
  // When correctDisplay has multiple alternatives joined by " / " or " | ", diff against the primary (first) one
  const primaryCorrectRaw = String(correctRaw || '').split(/\s+\/\s+|\s+\|\s+/)[0] || '';
  const correctClean = stripFormattingTags(primaryCorrectRaw).replace(/\s+/g, ' ').trim();

  if (!studentClean || !correctClean) return null;
  if (studentClean === '(Chưa trả lời)' || studentClean.startsWith('(')) return null;
  if (/[↔→•]/.test(studentClean) || /[↔→•]/.test(correctClean)) return null;
  if (studentClean.toLowerCase() === correctClean.toLowerCase()) return null;

  const studentWords = studentClean.split(' ').filter(Boolean);
  const correctWords = correctClean.split(' ').filter(Boolean);

  const useWordMode =
    questionType === 'WordReorder' ||
    questionType === 'Translation' ||
    questionType === 'ErrorCorrection' ||
    studentWords.length > 1 ||
    correctWords.length > 1;

  if (useWordMode) {
    const { studentSegments, correctSegments } = lcsDiff(
      studentWords,
      correctWords,
      (x, y) => normalizeTokenForCompare(x) === normalizeTokenForCompare(y)
    );
    return { mode: 'word', studentSegments, correctSegments };
  }

  // Single-word character-level diff (ideal for spelling, LetterReorder, FillBlank, WordForm, ListeningDictation)
  if (studentClean.length > 60 || correctClean.length > 60) return null;
  const studentChars = Array.from(studentClean);
  const correctChars = Array.from(correctClean);
  const { studentSegments, correctSegments } = lcsDiff(
    studentChars,
    correctChars,
    (x, y) => x.toLowerCase() === y.toLowerCase()
  );

  return {
    mode: 'char',
    studentSegments: mergeAdjacentSegments(studentSegments),
    correctSegments: mergeAdjacentSegments(correctSegments),
  };
}

interface SmartAnswerDiffProps {
  studentDisplay: string;
  correctDisplay: string;
  questionType?: QuestionType;
  isSelfReview?: boolean;
  compact?: boolean;
}

export const SmartAnswerDiff: React.FC<SmartAnswerDiffProps> = ({
  studentDisplay,
  correctDisplay,
  questionType,
  isSelfReview = false,
  compact = false,
}) => {
  const diff = computeSmartAnswerDiff(studentDisplay, correctDisplay, questionType);
  if (!diff) return null;

  const isWord = diff.mode === 'word';

  return (
    <div className={compact ? 'space-y-1 text-xs sm:text-sm' : 'space-y-2 text-sm sm:text-base'}>
      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
        <span className="font-bold text-slate-600 shrink-0">Câu trả lời của em:</span>
        <span className={isWord ? 'inline-flex flex-wrap items-center gap-1' : 'inline-flex flex-wrap items-baseline font-mono tracking-wide'}>
          {diff.studentSegments.map((seg, idx) =>
            seg.status === 'equal' ? (
              <span
                key={idx}
                className={
                  isWord
                    ? 'px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-bold'
                    : 'text-emerald-800 font-bold'
                }
              >
                {seg.text}
              </span>
            ) : (
              <span
                key={idx}
                title={isWord ? 'Từ dư hoặc sai vị trí' : 'Ký tự sai hoặc dư'}
                className={
                  isWord
                    ? 'px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 font-extrabold line-through decoration-2 decoration-rose-500'
                    : 'px-0.5 rounded bg-rose-100 text-rose-700 font-extrabold line-through decoration-2 decoration-rose-500'
                }
              >
                {seg.text}
              </span>
            )
          )}
        </span>
      </div>

      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
        <span className="font-bold text-slate-600 shrink-0">
          {isSelfReview ? 'Đáp án tham khảo:' : 'Đáp án đúng:'}
        </span>
        <span className={isWord ? 'inline-flex flex-wrap items-center gap-1' : 'inline-flex flex-wrap items-baseline font-mono tracking-wide'}>
          {diff.correctSegments.map((seg, idx) =>
            seg.status === 'equal' ? (
              <span
                key={idx}
                className={
                  isWord
                    ? 'px-1.5 py-0.5 rounded-md bg-emerald-50/80 text-emerald-800 font-bold'
                    : 'text-emerald-800 font-bold'
                }
              >
                {seg.text}
              </span>
            ) : (
              <span
                key={idx}
                title={isWord ? 'Từ đúng cần có ở vị trí này' : 'Ký tự đúng / còn thiếu'}
                className={
                  isWord
                    ? 'px-1.5 py-0.5 rounded-md bg-emerald-200/90 text-emerald-950 font-extrabold underline decoration-2 decoration-emerald-600 underline-offset-2'
                    : 'px-0.5 rounded bg-emerald-200/90 text-emerald-950 font-extrabold underline decoration-2 decoration-emerald-600 underline-offset-2'
                }
              >
                {seg.text}
              </span>
            )
          )}
        </span>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500 pt-0.5">
          <span>
            <span className="inline-block px-1 rounded bg-rose-100 text-rose-700 line-through mr-1">đỏ</span>
            chỗ sai / dư hoặc đặt nhầm chỗ
          </span>
          <span>·</span>
          <span>
            <span className="inline-block px-1 rounded bg-emerald-200/90 text-emerald-950 underline mr-1">xanh</span>
            chỗ cần sửa / bổ sung
          </span>
        </div>
      )}
    </div>
  );
};
