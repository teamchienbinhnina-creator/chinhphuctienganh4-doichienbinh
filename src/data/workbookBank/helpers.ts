import type {
  BlankDefinition,
  ColumnSortColumn,
  ColumnSortItem,
  DifficultyLevel,
  MatchingPair,
  PassageItem,
  QuestionItem,
  WordHighlightToken,
} from '../../types/curriculum';
import { WORKBOOK_SOURCE_DOC, type WorkbookPartKey } from './catalog';
import {
  ensureShuffledLetterTiles,
  ensureShuffledWordBank,
  ensureShuffledWordTokens,
} from '../../utils/deterministicShuffle';

const VERSION = 'wb-bvv-1.0';

interface BaseCfg {
  id: string;
  unitId: string;
  part: WorkbookPartKey;
  exerciseLabel: string;
  page: number;
  num: number;
  skillId?: string;
  difficulty?: DifficultyLevel;
  grammarPoint?: string;
  explanationVi: string;
  tags?: string[];
  passageId?: string;
  imageAsset?: string;
  disableSpeaker?: boolean;
  sourceDocument?: string;
}

function defaultSkillForPart(part: WorkbookPartKey): string {
  switch (part) {
    case 'phonetics':
      return 'vocabulary';
    case 'vocabulary':
      return 'vocabulary';
    case 'grammar':
      return 'grammar';
    case 'reading':
      return 'reading';
    case 'writing':
      return 'sentence-order';
    case 'review':
      return 'grammar';
  }
}

/**
 * Picture + missing letters completion (e.g. M_RN_NG -> MORNING, or SW_T with missing ['EE']).
 */
export function wbFillLetters(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    template: string;
    answer: string;
    missingLetters?: string[];
  }
): QuestionItem {
  const blanks: BlankDefinition[] = [];
  if (cfg.missingLetters && cfg.missingLetters.length > 0) {
    cfg.missingLetters.forEach((letters, idx) => {
      blanks.push({
        id: `b${idx + 1}`,
        acceptedAnswers: [letters.toUpperCase(), letters.toLowerCase()],
        expectedLength: letters.length,
      });
    });
  } else {
    // Derive missing characters from template vs full answer
    let bIdx = 0;
    const cleanAns = cfg.answer.toUpperCase();
    const cleanTpl = cfg.template.toUpperCase();
    for (let i = 0; i < cleanTpl.length; i++) {
      if (cleanTpl[i] === '_') {
        bIdx++;
        const ch = cleanAns[i] || '';
        blanks.push({
          id: `b${bIdx}`,
          acceptedAnswers: [ch, ch.toLowerCase()],
          expectedLength: 1,
        });
      }
    }
  }

  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.template} -> ${cfg.answer}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || 'spelling',
    questionType: 'FillMissingLetters',
    difficulty: cfg.difficulty || 1,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    disableSpeaker: cfg.disableSpeaker,
    missingLetterTemplate: cfg.template,
    blanks,
    acceptedAnswers: [cfg.answer],
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Spelling & Vocabulary',
    vocabularyTags: cfg.tags || [cfg.answer.toLowerCase()],
    isExample: false,
    gradingPolicy: 'PER_BLANK',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Multiple Choice (Phonetics different sound, Sound classification, Syllables/Claps, Stress, Odd one out, Grammar MCQ, Reading MCQ)
 */
export function wbMcq(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    options: string[];
    correctIndex: number; // 0-based
    questionType?: 'MultipleChoice' | 'ReadingComprehension' | 'ReadingTrueFalse';
  }
): QuestionItem {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const opts = cfg.options.map((text, idx) => ({
    id: letters[idx],
    label: letters[idx],
    text,
  }));
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: cfg.questionType || 'MultipleChoice',
    difficulty: cfg.difficulty || 1,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    disableSpeaker: cfg.disableSpeaker,
    options: opts,
    correctOptionIds: [letters[cfg.correctIndex]],
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Vocabulary & Grammar',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Reading True / False
 */
export function wbTrueFalse(
  cfg: BaseCfg & {
    instruction?: string;
    statement: string;
    isTrue: boolean;
  }
): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.statement} (${cfg.isTrue ? 'T' : 'F'})`,
    unitId: cfg.unitId,
    skillId: 'reading',
    questionType: 'ReadingTrueFalse',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction || 'Đọc đoạn văn và chọn True (Đúng) hoặc False (Sai).',
    questionText: cfg.statement,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    options: [
      { id: 'T', label: 'T', text: 'True (Đúng)' },
      { id: 'F', label: 'F', text: 'False (Sai)' },
    ],
    correctOptionIds: [cfg.isTrue ? 'T' : 'F'],
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Reading Comprehension',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Reorder scrambled letters to form a word (Vocabulary Ex 2)
 */
export function wbLetterReorder(
  cfg: BaseCfg & {
    scrambled: string; // e.g. 'O-U-C-N-T-R-Y'
    answer: string;
    acceptedAnswers?: string[];
  }
): QuestionItem {
  const rawTiles = cfg.scrambled
    .split(/[-/\s]+/)
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const accepted = cfg.acceptedAnswers || [cfg.answer.toUpperCase(), cfg.answer.toLowerCase()];
  const tiles = ensureShuffledLetterTiles(cfg.id, rawTiles, accepted);
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${tiles.join('-')} -> ${cfg.answer}`,
    unitId: cfg.unitId,
    skillId: 'spelling',
    questionType: 'LetterReorder',
    difficulty: cfg.difficulty || 1,
    instruction: 'Sắp xếp các chữ cái sau thành từ tiếng Anh đúng (Reorder the letters).',
    questionText: `Sắp xếp các chữ cái: ${tiles.join(' - ')}`,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    letterTiles: tiles,
    acceptedAnswers: accepted,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Spelling',
    vocabularyTags: cfg.tags || [cfg.answer.toLowerCase()],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Reorder words to make a correct sentence (Writing Ex 2/3)
 */
export function wbWordReorder(
  cfg: BaseCfg & {
    tokens: string[];
    answers: string[];
    instruction?: string;
  }
): QuestionItem {
  const shuffledTokens = ensureShuffledWordTokens(cfg.id, cfg.tokens, cfg.answers);
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${shuffledTokens.join(' / ')} -> ${cfg.answers[0]}`,
    unitId: cfg.unitId,
    skillId: 'sentence-order',
    questionType: 'WordReorder',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction || 'Sắp xếp các từ/cụm từ sau thành câu hoàn chỉnh (Put the words in the correct order).',
    questionText: shuffledTokens.join(' / '),
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    wordTokens: shuffledTokens,
    acceptedAnswers: cfg.answers,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Sentence Order',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Fill in the blank from a Word Bank (with optional colorful image)
 */
export function wbWordBank(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    wordBank: string[];
    answers: string[];
  }
): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: 'WordBankCompletion',
    difficulty: cfg.difficulty || 1,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    wordBank: cfg.wordBank,
    acceptedAnswers: cfg.answers,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Vocabulary & Grammar',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Single FillBlank / ImageCompletion / Reading short Q&A / Writing cue sentence
 */
export function wbFillBlank(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    answers: string[];
    questionType?: 'FillBlank' | 'ImageCompletion' | 'ReadingComprehension';
  }
): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: cfg.questionType || (cfg.imageAsset ? 'ImageCompletion' : 'FillBlank'),
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    acceptedAnswers: cfg.answers,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Grammar & Writing',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Verb / Word Form (Present Simple, Present Continuous, etc.)
 */
export function wbWordForm(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    baseWord: string;
    answers: string[];
  }
): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText} (${cfg.baseWord})`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || (cfg.part === 'reading' ? 'reading' : 'grammar'),
    questionType: 'WordForm',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    wordFormBase: cfg.baseWord,
    acceptedAnswers: cfg.answers,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Verb Form',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Error Correction (Find and correct the mistake)
 */
export function wbError(
  cfg: BaseCfg & {
    sentence: string;
    wrongToken: string;
    replacements: string[];
    correctedSentence: string;
    isDeletion?: boolean;
  }
): QuestionItem {
  const tokens = cfg.sentence.trim().split(/\s+/);
  const stripPunct = (s: string) => s.replace(/[.,?!:;]/g, '').toLowerCase();
  const normSent = (s: string) => s.replace(/[^\w\s']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const targetClean = stripPunct(cfg.wrongToken);
  const expectedNorm = normSent(cfg.correctedSentence);
  const sampleRepl = cfg.isDeletion ? '' : (cfg.replacements[0] || '');

  const exactCandidates: number[] = [];
  tokens.forEach((t, idx) => {
    if (stripPunct(t) === targetClean) exactCandidates.push(idx);
  });

  let wrongIdx = -1;
  if (exactCandidates.length > 1) {
    const matched = exactCandidates.find((idx) => {
      const next = [...tokens];
      next[idx] = sampleRepl;
      return normSent(next.join(' ')) === expectedNorm;
    });
    wrongIdx = matched !== undefined ? matched : exactCandidates[0];
  } else if (exactCandidates.length === 1) {
    wrongIdx = exactCandidates[0];
  } else {
    const partialCandidates: number[] = [];
    tokens.forEach((t, idx) => {
      if (t.toLowerCase().includes(cfg.wrongToken.toLowerCase())) partialCandidates.push(idx);
    });
    if (partialCandidates.length > 1) {
      const matched = partialCandidates.find((idx) => {
        const next = [...tokens];
        next[idx] = sampleRepl;
        return normSent(next.join(' ')) === expectedNorm;
      });
      wrongIdx = matched !== undefined ? matched : partialCandidates[0];
    } else if (partialCandidates.length === 1) {
      wrongIdx = partialCandidates[0];
    }
  }
  if (wrongIdx < 0) wrongIdx = 0;

  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.sentence} (${cfg.wrongToken} -> ${cfg.isDeletion ? '[delete]' : cfg.replacements[0]})`,
    unitId: cfg.unitId,
    skillId: 'error-correction',
    questionType: 'ErrorCorrection',
    difficulty: cfg.difficulty || 3,
    instruction: 'Tìm 1 lỗi sai trong câu sau rồi sửa lại cho đúng (Find and correct the mistake).',
    questionText: cfg.sentence,
    errorCorrection: {
      sentenceTokens: tokens,
      wrongTokenIndex: wrongIdx,
      acceptedReplacements: cfg.replacements,
      correctedSentence: cfg.correctedSentence,
      isDeletion: cfg.isDeletion,
    },
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Error Correction',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'ERROR_CORRECTION',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Clock Reading (Unit 2)
 */
export function wbClock(
  cfg: BaseCfg & {
    hour: number;
    minute: number;
    questionText?: string;
    answers: string[];
  }
): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.hour}:${String(cfg.minute).padStart(2, '0')}`,
    unitId: cfg.unitId,
    skillId: 'time-clock',
    questionType: 'ClockReading',
    difficulty: cfg.difficulty || 2,
    instruction: 'Quan sát đồng hồ và viết giờ bằng chữ Tiếng Anh (What time is it?).',
    questionText: cfg.questionText || 'What time is it?',
    clockData: { hour: cfg.hour, minute: cfg.minute, mode: 'read' },
    acceptedAnswers: cfg.answers,
    explanationVi: cfg.explanationVi,
    grammarPoint: 'Telling the Time',
    vocabularyTags: ['time', 'clock'],
    isExample: false,
    gradingPolicy: 'CLOCK_VALUE',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Matching (Picture-to-Phrase, Picture-to-Word, or Q&A Matching, up to 10 pairs)
 */
export function wbMatch(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    pairs: Array<{
      leftText: string;
      leftImageAsset?: string;
      rightLetter: string; // 'A'..'K'
      rightText: string;
      rightImageAsset?: string;
    }>;
  }
): QuestionItem {
  const matchingPairs: MatchingPair[] = cfg.pairs.map((p, idx) => ({
    id: `p${idx + 1}`,
    leftId: `L-${idx + 1}`,
    leftText: p.leftText,
    leftImageAsset: p.leftImageAsset,
    rightId: `R-${p.rightLetter.toUpperCase()}`,
    rightText: p.rightText,
    rightImageAsset: p.rightImageAsset,
  }));

  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || 'matching',
    questionType: 'Matching',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    matchingPairs,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Matching',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'PER_PAIR',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Column Sort (Drag-and-drop words into category columns, e.g. Phonics /ɪ/ vs /iː/)
 */
export function wbColumnSort(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    columns: ColumnSortColumn[];
    items: Array<{
      text: string;
      correctColumnId: string;
      imageAsset?: string;
      ipa?: string;
      speakText?: string;
    }>;
  }
): QuestionItem {
  const sortItems: ColumnSortItem[] = cfg.items.map((item, idx) => ({
    id: `item-${idx + 1}`,
    text: item.text,
    correctColumnId: item.correctColumnId,
    imageAsset: item.imageAsset,
    ipa: item.ipa,
    speakText: item.speakText,
  }));

  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: 'ColumnSort',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    columnSort: {
      columns: cfg.columns,
      items: sortItems,
    },
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Phonics Classification',
    vocabularyTags: cfg.tags || cfg.items.map((i) => i.text.toLowerCase()),
    isExample: false,
    gradingPolicy: 'PER_PAIR',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Word Highlight (Tap target words directly inside a sentence — e.g. Phonics Ex 7)
 */
export function wbWordHighlight(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    sentence: string;
    targetLabel: string;
    targetWords: string[];
  }
): QuestionItem {
  const targetLower = new Set(cfg.targetWords.map((w) => w.toLowerCase()));
  const rawTokens = cfg.sentence.trim().split(/\s+/);
  const tokens: WordHighlightToken[] = rawTokens.map((raw, idx) => {
    const match = raw.match(/^([A-Za-z0-9'’-]+)([.,!?;:]*)$/);
    const word = match ? match[1] : raw;
    const punct = match && match[2] ? match[2] : undefined;
    return {
      id: `w-${idx + 1}`,
      text: word,
      trailingPunctuation: punct,
      isTarget: targetLower.has(word.toLowerCase()),
    };
  });

  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.sentence}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: 'WordHighlight',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    wordHighlight: {
      targetLabel: cfg.targetLabel,
      sentenceText: cfg.sentence,
      tokens,
    },
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Sentence Phonics Recognition',
    vocabularyTags: cfg.tags || cfg.targetWords.map((w) => w.toLowerCase()),
    isExample: false,
    gradingPolicy: 'PER_PAIR',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

/**
 * Multiple Blanks (Inline picture cloze, 2-blank grammar questions, dialogues)
 */
export function wbMultiBlank(
  cfg: BaseCfg & {
    instruction: string;
    questionText: string;
    segments: string[];
    blanks: Array<{ answers: string[] }>;
    wordBank?: string[];
  }
): QuestionItem {
  const blanks: BlankDefinition[] = cfg.blanks.map((b, idx) => ({
    id: `b${idx + 1}`,
    acceptedAnswers: b.answers,
  }));
  const safeWordBank = cfg.wordBank
    ? ensureShuffledWordBank(
        cfg.id,
        cfg.wordBank,
        cfg.blanks.map((b) => b.answers[0] || '')
      )
    : undefined;
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    originalQuestionNumber: cfg.num,
    rawSource: `${cfg.exerciseLabel}: ${cfg.questionText}`,
    unitId: cfg.unitId,
    skillId: cfg.skillId || defaultSkillForPart(cfg.part),
    questionType: 'MultipleBlanks',
    difficulty: cfg.difficulty || 2,
    instruction: cfg.instruction,
    questionText: cfg.questionText,
    passageId: cfg.passageId,
    imageAssets: cfg.imageAsset ? [cfg.imageAsset] : undefined,
    sentenceSegments: cfg.segments,
    blanks,
    wordBank: safeWordBank,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint || 'Cloze & Grammar',
    vocabularyTags: cfg.tags || [],
    isExample: false,
    gradingPolicy: 'PER_BLANK',
    reviewStatus: 'APPROVED',
    workbookPart: cfg.part,
    exerciseLabel: cfg.exerciseLabel,
    version: VERSION,
  };
}

export function wbPassage(cfg: {
  id: string;
  title: string;
  page: number;
  content: string;
  imageAsset?: string;
  sourceDocument?: string;
}): PassageItem {
  return {
    id: cfg.id,
    title: cfg.title,
    sourceDocument: cfg.sourceDocument || WORKBOOK_SOURCE_DOC,
    sourcePage: cfg.page,
    originalPart: 0,
    content: cfg.content,
    imageAsset: cfg.imageAsset,
  };
}
