import type {
  ColumnSortColumn,
  DifficultyLevel,
  PassageItem,
  QuestionItem,
  WordHighlightToken,
} from '../types/curriculum';
import type { WorkbookPartKey } from './workbookBank/catalog';
import {
  wbColumnSort as rawWbColumnSort,
  wbError as rawWbError,
  wbFillBlank as rawWbFillBlank,
  wbLetterReorder as rawWbLetterReorder,
  wbMatch as rawWbMatch,
  wbMcq as rawWbMcq,
  wbMultiBlank as rawWbMultiBlank,
  wbPassage as rawWbPassage,
  wbTrueFalse as rawWbTrueFalse,
  wbWordBank as rawWbWordBank,
  wbWordForm as rawWbWordForm,
  wbWordReorder as rawWbWordReorder,
} from './workbookBank/helpers';

export const G5_HK2_PDF_SOURCE_DOC =
  'Trọn bộ Phiếu bài tập ôn tập tổng hợp HK2 Tiếng Anh 5 (Global Success · Unit 11–20)';

const VERSION = 'g5-hk2-pdf-1.0';

function mapAccentColor(
  color?: string
): ColumnSortColumn['accentColor'] {
  if (!color) return 'sky';
  if (color === 'purple') return 'violet';
  if (
    color === 'sky' ||
    color === 'emerald' ||
    color === 'amber' ||
    color === 'violet' ||
    color === 'rose' ||
    color === 'indigo'
  ) {
    return color;
  }
  return 'sky';
}

function defaultExerciseLabel(part: WorkbookPartKey, num: number): string {
  switch (part) {
    case 'phonetics':
      return `Part 1 · Phonetics & Stress (Q${num})`;
    case 'vocabulary':
      return `Part 2 · Vocabulary (Q${num})`;
    case 'grammar':
      return `Part 3 · Grammar (Q${num})`;
    case 'reading':
      return `Part 4 · Reading (Q${num})`;
    case 'writing':
      return `Part 4–5 · Writing (Q${num})`;
    default:
      return `Review (Q${num})`;
  }
}

/**
 * Normalizes every QuestionItem to Grade 5 with consistent official source metadata.
 */
export function tagG5PdfQuestions(items: QuestionItem[]): QuestionItem[] {
  return items.map((q) => ({
    ...q,
    grade: 5 as const,
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    version: VERSION,
  }));
}

/**
 * Normalizes every PassageItem to Grade 5.
 */
export function tagG5PdfPassages(items: PassageItem[]): PassageItem[] {
  return items.map((p) => ({
    ...p,
    grade: 5 as const,
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  }));
}

// ============================================================================
// Ergonomic typed adapters over workbookBank/helpers for Grade 5 HK2 PDF bank
// ============================================================================

export function wbPassage(params: {
  id: string;
  unitId?: string;
  title: string;
  text: string;
  sourcePage?: number;
  imageAsset?: string;
}): PassageItem {
  return rawWbPassage({
    id: params.id,
    title: params.title,
    page: params.sourcePage ?? 1,
    content: params.text,
    imageAsset: params.imageAsset,
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbMcq(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  skillId?: string;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
  grammarPoint?: string;
  imageAsset?: string;
  passageId?: string;
  difficulty?: DifficultyLevel;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbMcq({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    skillId: params.skillId,
    difficulty: params.difficulty,
    instruction: params.instruction || 'Circle the correct answer A, B, C, or D.',
    questionText: params.questionText,
    options: params.options,
    correctIndex: params.correctIndex,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    imageAsset: params.imageAsset,
    passageId: params.passageId,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbTrueFalse(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  passageId?: string;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  statement: string;
  isTrue: boolean;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbTrueFalse({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    passageId: params.passageId,
    instruction: params.instruction,
    statement: params.statement,
    isTrue: params.isTrue,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbMatch(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  questionText: string;
  pairs: Array<{
    left: string;
    right: string;
    leftImageAsset?: string;
    rightImageAsset?: string;
  }>;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  return rawWbMatch({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction: params.instruction || 'Match Column A with Column B.',
    questionText: params.questionText,
    pairs: params.pairs.map((p, idx) => ({
      leftText: p.left,
      leftImageAsset: p.leftImageAsset,
      rightLetter: letters[idx] || String(idx + 1),
      rightText: p.right,
      rightImageAsset: p.rightImageAsset,
    })),
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbWordBank(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  questionText: string;
  wordBank: string[];
  acceptedAnswers: string[];
  imageAsset?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbWordBank({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction:
      params.instruction || 'Fill in the blank with the suitable word from the box.',
    questionText: params.questionText,
    wordBank: params.wordBank,
    answers: params.acceptedAnswers,
    imageAsset: params.imageAsset,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbFillBlank(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  questionText: string;
  acceptedAnswers: string[];
  imageAsset?: string;
  passageId?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbFillBlank({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction: params.instruction || 'Write the correct answer in the blank.',
    questionText: params.questionText,
    answers: params.acceptedAnswers,
    imageAsset: params.imageAsset,
    passageId: params.passageId,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbWordForm(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  questionText: string;
  wordFormBase: string;
  acceptedAnswers: string[];
  imageAsset?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbWordForm({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction:
      params.instruction || 'Put the word/verb in brackets into the correct form.',
    questionText: params.questionText,
    baseWord: params.wordFormBase,
    answers: params.acceptedAnswers,
    imageAsset: params.imageAsset,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbWordReorder(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  tokens: string[];
  acceptedAnswers: string[];
  imageAsset?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  return rawWbWordReorder({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction: params.instruction,
    tokens: params.tokens,
    answers: params.acceptedAnswers,
    imageAsset: params.imageAsset,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

export function wbLetterReorder(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  scrambled: string;
  answer: string;
  acceptedAnswers?: string[];
  customTiles?: string[];
  imageAsset?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  const base = rawWbLetterReorder({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    scrambled: params.scrambled,
    answer: params.answer,
    acceptedAnswers: params.acceptedAnswers,
    imageAsset: params.imageAsset,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
  if (params.customTiles && params.customTiles.length > 0) {
    return {
      ...base,
      letterTiles: params.customTiles,
      questionText: `Sắp xếp các chữ cái: ${params.scrambled}`,
    };
  }
  return base;
}

export function wbMultiBlank(params: {
  id: string;
  unitId: string;
  workbookPart: WorkbookPartKey;
  questionNumber: number;
  sourcePage: number;
  instruction: string;
  questionText: string;
  segments?: string[];
  blanks: Array<{ id?: string; label?: string; acceptedAnswers: string[] }>;
  wordBank?: string[];
  imageAsset?: string;
  passageId?: string;
  explanationVi: string;
  grammarPoint?: string;
  sourceDocument?: string;
}): QuestionItem {
  // Derive inline sentenceSegments automatically so MultipleBlanksBlock always renders every input box cleanly
  let segments: string[];
  if (params.segments && params.segments.length >= params.blanks.length) {
    segments = params.segments;
  } else if (/_{3,}/.test(params.questionText)) {
    const split = params.questionText.split(/_{3,}/);
    if (split.length === params.blanks.length + 1) {
      segments = split;
    } else {
      segments = [...params.blanks.map((b, i) => b.label || `(${i + 1})`), ''];
    }
  } else {
    segments = [...params.blanks.map((b, i) => b.label || `(${i + 1})`), ''];
  }

  return rawWbMultiBlank({
    id: params.id,
    unitId: params.unitId,
    part: params.workbookPart,
    exerciseLabel: defaultExerciseLabel(params.workbookPart, params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    instruction: params.instruction,
    questionText: params.questionText,
    segments,
    blanks: params.blanks.map((b) => ({ answers: b.acceptedAnswers })),
    wordBank: params.wordBank,
    imageAsset: params.imageAsset,
    passageId: params.passageId,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    sourceDocument: params.sourceDocument || G5_HK2_PDF_SOURCE_DOC,
  });
}

// ============================================================================
// Specialized Grade 5 HK2 PDF helpers (Phonetics, Stress, Error, Reading, Writing)
// ============================================================================

/**
 * Safe ErrorCorrection helper with explicit wrongTokenIndex so repeated words never mismatch.
 */
export function pdfErrorExact(
  id: string,
  unitId: string,
  questionNumber: number,
  sourcePage: number,
  sentenceTokens: string[],
  wrongTokenIndex: number,
  acceptedReplacements: string[],
  explanationVi: string,
  grammarPoint: string
): QuestionItem {
  const wrongToken = sentenceTokens[wrongTokenIndex] ?? sentenceTokens[0] ?? '';
  const correctedTokens = [...sentenceTokens];
  const primary = acceptedReplacements[0] ?? wrongToken;
  // Preserve trailing punctuation from original token if replacement omits it
  const punctMatch = wrongToken.match(/([.,!?;:]+)$/);
  const replacementWithPunct =
    punctMatch && !/[.,!?;:]$/.test(primary) ? `${primary}${punctMatch[1]}` : primary;
  correctedTokens[wrongTokenIndex] = replacementWithPunct;
  const correctedSentence = correctedTokens.join(' ');

  const base = rawWbError({
    id,
    unitId,
    part: 'grammar',
    exerciseLabel: defaultExerciseLabel('grammar', questionNumber),
    page: sourcePage,
    num: questionNumber,
    sentence: sentenceTokens.join(' '),
    wrongToken,
    replacements: acceptedReplacements,
    correctedSentence,
    explanationVi,
    grammarPoint,
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  });

  return {
    ...base,
    errorCorrection: {
      sentenceTokens,
      wrongTokenIndex,
      acceptedReplacements,
      correctedSentence,
    },
  };
}

/**
 * Pronunciation Odd-One-Out MCQ (Part 1 Ex 2).
 * Classified into Phonics Studio Tab 4 -> 'odd-sound'.
 * Speaker is disabled before checking so audio never leaks the answer.
 */
export function pdfPronMcq(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationVi: string;
}): QuestionItem {
  return {
    ...wbMcq({
      id: params.id,
      unitId: params.unitId,
      workbookPart: 'phonetics',
      skillId: 'phonics',
      questionNumber: params.questionNumber,
      sourcePage: params.sourcePage,
      instruction:
        'Choose the word whose underlined part is pronounced differently from the others.',
      questionText: 'Chọn từ có phần gạch chân được phát âm khác với các từ còn lại.',
      options: params.options,
      correctIndex: params.correctIndex,
      explanationVi: params.explanationVi,
      grammarPoint: 'Pronunciation (Phát âm phần gạch chân)',
      sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    }),
    disableSpeaker: true,
  };
}

/**
 * Main Word Stress MCQ (Part 1 Ex 3).
 * Classified into Phonics Studio Tab 4 -> 'stress-syllable'.
 */
export function pdfStressMcq(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationVi: string;
}): QuestionItem {
  return {
    ...wbMcq({
      id: params.id,
      unitId: params.unitId,
      workbookPart: 'phonetics',
      skillId: 'phonics',
      questionNumber: params.questionNumber,
      sourcePage: params.sourcePage,
      instruction:
        'Mark the letter A, B, C, or D to indicate the word that differs from the rest in the position of the main stress.',
      questionText: 'Chọn từ có vị trí trọng âm chính khác với các từ còn lại.',
      options: params.options,
      correctIndex: params.correctIndex,
      explanationVi: params.explanationVi,
      grammarPoint: 'Word Stress (Trọng âm chính của từ)',
      sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    }),
    disableSpeaker: true,
  };
}

/**
 * Interactive Syllable Count & Division Board (Part 1 Ex 1).
 * Classified into Phonics Studio Tab 4 -> 'stress-syllable'.
 */
export function pdfSyllableSort(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  columns: Array<{ id: string; title: string; subtitle?: string; color?: string }>;
  items: Array<{
    id?: string;
    text: string;
    ipa?: string;
    correctColumnId: string;
    speakText?: string;
    imageAsset?: string;
  }>;
  explanationVi: string;
}): QuestionItem {
  return rawWbColumnSort({
    id: params.id,
    unitId: params.unitId,
    part: 'phonetics',
    exerciseLabel: defaultExerciseLabel('phonetics', params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    skillId: 'phonics',
    instruction: 'Count and classify the words by their number of syllables.',
    questionText: 'Đếm và xếp các từ sau vào đúng cột số âm tiết (1, 2, 3 hoặc 4 âm tiết).',
    columns: params.columns.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      accentColor: mapAccentColor(c.color),
    })),
    items: params.items.map((item) => ({
      text: item.text,
      correctColumnId: item.correctColumnId,
      imageAsset: item.imageAsset,
      ipa: item.ipa,
      speakText: item.speakText,
    })),
    explanationVi: params.explanationVi,
    grammarPoint: 'Syllables & Word Rhythm (Đếm & tách âm tiết)',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  });
}

/**
 * Interactive Word Stress Column Classification (Part 1 Ex 4).
 * Classified into Phonics Studio Tab 4 -> 'stress-syllable'.
 */
export function pdfStressSort(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  columns: Array<{ id: string; title: string; subtitle?: string; color?: string }>;
  items: Array<{
    id?: string;
    text: string;
    ipa?: string;
    correctColumnId: string;
    speakText?: string;
    imageAsset?: string;
  }>;
  explanationVi: string;
}): QuestionItem {
  return rawWbColumnSort({
    id: params.id,
    unitId: params.unitId,
    part: 'phonetics',
    exerciseLabel: defaultExerciseLabel('phonetics', params.questionNumber),
    page: params.sourcePage,
    num: params.questionNumber,
    skillId: 'phonics',
    instruction: 'Put the words from the box into the correct stress pattern column.',
    questionText: 'Phân loại các từ vào đúng cột vị trí trọng âm chính của từ.',
    columns: params.columns.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      accentColor: mapAccentColor(c.color),
    })),
    items: params.items.map((item) => ({
      text: item.text,
      correctColumnId: item.correctColumnId,
      imageAsset: item.imageAsset,
      ipa: item.ipa,
      speakText: item.speakText,
    })),
    explanationVi: params.explanationVi,
    grammarPoint: 'Word Stress Classification (Phân loại trọng âm từ)',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  });
}

/**
 * Interactive Sentence Stress Word Highlight (Part 1 Ex 5).
 * Classified into Phonics Studio Tab 4 -> 'stress-syllable'.
 */
export function pdfSentenceStress(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  instruction?: string;
  sentence: string;
  /** Exact 0-based token indices of stressed content words */
  targetIndices: number[];
  explanationVi: string;
}): QuestionItem {
  const rawTokens = params.sentence.trim().split(/\s+/);
  const targetSet = new Set(params.targetIndices);
  const tokens: WordHighlightToken[] = rawTokens.map((raw, idx) => {
    const match = raw.match(/^([A-Za-z0-9'’-]+)([.,!?;:]*)$/);
    const word = match ? match[1] : raw;
    const punct = match && match[2] ? match[2] : undefined;
    return {
      id: `w-${idx + 1}`,
      text: word,
      trailingPunctuation: punct,
      isTarget: targetSet.has(idx),
    };
  });

  return {
    id: params.id,
    grade: 5,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    sourcePage: params.sourcePage,
    originalPart: 1,
    originalQuestionNumber: params.questionNumber,
    rawSource: `Part 1 · Sentence Stress: ${params.sentence}`,
    unitId: params.unitId,
    skillId: 'phonics',
    questionType: 'WordHighlight',
    difficulty: 2,
    instruction:
      params.instruction || 'Tap the stressed words (content words) in the sentence.',
    questionText: 'Chạm vào các từ mang nội dung chính được nhấn trọng âm trong câu sau:',
    wordHighlight: {
      targetLabel: 'Từ mang trọng âm câu (Stressed Content Words)',
      sentenceText: params.sentence,
      tokens,
    },
    explanationVi: params.explanationVi,
    grammarPoint: 'Sentence Stress (Trọng âm câu)',
    vocabularyTags: tokens.filter((t) => t.isTarget).map((t) => t.text.toLowerCase()),
    isExample: false,
    gradingPolicy: 'PER_PAIR',
    reviewStatus: 'APPROVED',
    workbookPart: 'phonetics',
    exerciseLabel: defaultExerciseLabel('phonetics', params.questionNumber),
    version: VERSION,
  };
}

/**
 * Sentence Intonation MCQ (Rising ↗ vs Falling ↘) (Part 1 Ex 5 for Units 16–20).
 * Classified into Phonics Studio Tab 4 -> 'stress-syllable'.
 */
export function pdfIntonationMcq(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  sentence: string;
  direction: 'rising' | 'falling';
  explanationVi: string;
}): QuestionItem {
  return wbMcq({
    id: params.id,
    unitId: params.unitId,
    workbookPart: 'phonetics',
    skillId: 'phonics',
    questionNumber: params.questionNumber,
    sourcePage: params.sourcePage,
    instruction: 'Mark the correct sentence intonation (↗ Rising or ↘ Falling).',
    questionText: `${params.sentence}  ( ___ )`,
    options: ['↗ Rising intonation (Lên giọng)', '↘ Falling intonation (Xuống giọng)'],
    correctIndex: params.direction === 'rising' ? 0 : 1,
    explanationVi: params.explanationVi,
    grammarPoint: 'Sentence Intonation (Ngữ điệu lên/xuống giọng)',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
  });
}

/**
 * Reading Open Q&A / Note Completion (auto-graded with generous accepted answers).
 */
export function pdfReadingQa(params: {
  id: string;
  unitId: string;
  passageId: string;
  questionNumber: number;
  sourcePage: number;
  questionText: string;
  acceptedAnswers: string[];
  explanationVi: string;
  grammarPoint?: string;
  instruction?: string;
}): QuestionItem {
  return {
    id: params.id,
    grade: 5,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    sourcePage: params.sourcePage,
    originalPart: 4,
    originalQuestionNumber: params.questionNumber,
    rawSource: `Part 4 · Reading Q&A: ${params.questionText}`,
    unitId: params.unitId,
    skillId: 'reading',
    questionType: 'ReadingComprehension',
    difficulty: 2,
    passageId: params.passageId,
    instruction: params.instruction || 'Read the passage and answer the question.',
    questionText: params.questionText,
    acceptedAnswers: params.acceptedAnswers,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint || 'Reading Comprehension (Đọc hiểu trả lời câu hỏi)',
    vocabularyTags: [],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: 'reading',
    exerciseLabel: defaultExerciseLabel('reading', params.questionNumber),
    version: VERSION,
  };
}

/**
 * Advanced Paragraph Writing Prompt with Self-Review & Official PDF Sample Paragraph (Part 5 Ex 3).
 */
export function pdfParagraphWriting(params: {
  id: string;
  unitId: string;
  questionNumber: number;
  sourcePage: number;
  titleEn: string;
  guidingPromptsVi: string;
  starterText?: string;
  sampleParagraph: string;
  imageAsset?: string;
}): QuestionItem {
  const starterLine = params.starterText ? `\nMở đầu gợi ý: "${params.starterText}"` : '';
  return {
    id: params.id,
    grade: 5,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: G5_HK2_PDF_SOURCE_DOC,
    sourcePage: params.sourcePage,
    originalPart: 5,
    originalQuestionNumber: params.questionNumber,
    rawSource: `Part 5 · Paragraph Writing: ${params.titleEn}`,
    unitId: params.unitId,
    skillId: 'writing',
    questionType: 'ReadingComprehension',
    difficulty: 3,
    instruction: params.titleEn,
    questionText: `${params.guidingPromptsVi}${starterLine}`,
    imageAssets: params.imageAsset ? [params.imageAsset] : undefined,
    acceptedAnswers: [params.sampleParagraph],
    explanationVi: `Đoạn văn tham khảo chuẩn đáp án (Sample Paragraph):\n${params.sampleParagraph}`,
    grammarPoint: 'Paragraph Writing (Viết đoạn văn 5–7 câu)',
    vocabularyTags: [],
    isExample: false,
    gradingPolicy: 'SELF_REVIEW',
    reviewStatus: 'APPROVED',
    workbookPart: 'writing',
    exerciseLabel: defaultExerciseLabel('writing', params.questionNumber),
    version: VERSION,
  };
}
