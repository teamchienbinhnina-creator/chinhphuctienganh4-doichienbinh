import type {
  BlankDefinition,
  ErrorCorrectionData,
  MatchingPair,
  QuestionItem,
  QuestionOption,
} from '../types/curriculum';

export const G5_HK1_AUDIO = {
  thuanThien: '/assets/aistudio/01-De-truong-Thuan-Thien-2025-2026-File-nghe_4a312528.mp3',
  lgh1: '/assets/aistudio/02-De-on-Loigiaihay-De-1-File-nghe_b2ebef38.mp3',
  lgh2: '/assets/aistudio/03-De-on-Loigiaihay-De-2-File-nghe_5a9b16e2.mp3',
  lgh3: '/assets/aistudio/04-De-on-Loigiaihay-De-3-File-nghe_a6e0626e.mp3',
  lgh4: '/assets/aistudio/05-De-on-Loigiaihay-De-4-File-nghe_8b148cdd.mp3',
  lgh5: '/assets/aistudio/06-De-on-Loigiaihay-De-5-File-nghe_b6b6f63b.mp3',
  vj1: '/assets/aistudio/07-De-on-VietJack-De-1-2026-2027-File-nghe_2a884b62.mp3',
  vj2: '/assets/aistudio/08-De-on-VietJack-De-2-2026-2027-File-nghe_d8b547a5.mp3',
} as const;

export const G5_HK1_IMG = (name: string) => `/assets/g5-hk1-exams/${name}`;

interface BaseParams {
  code: number;
  qNum: number;
  sourceDocument: string;
  sourcePage: number;
  unitId: string;
  skillId?: string;
  difficulty?: 1 | 2 | 3;
  instruction: string;
  questionText: string;
  passageId?: string;
  imageAssets?: string[];
  audioAsset?: string;
  audioScript?: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}

export function g5Mcq(
  p: BaseParams & {
    questionType?: 'MultipleChoice' | 'ListeningChoice' | 'ReadingComprehension';
    options: Array<string | QuestionOption>;
    correctId: string;
  }
): QuestionItem {
  const letters = ['A', 'B', 'C', 'D'];
  const options: QuestionOption[] = p.options.map((opt, idx) =>
    typeof opt === 'string'
      ? { id: letters[idx], label: letters[idx], text: opt }
      : { ...opt, id: opt.id || letters[idx], label: opt.label || letters[idx] }
  );
  const qType = p.questionType || (p.audioAsset ? 'ListeningChoice' : 'MultipleChoice');
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || (qType === 'ListeningChoice' ? 'listening' : p.passageId ? 'reading' : 'grammar'),
    questionType: qType,
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    imageAssets: p.imageAssets,
    audioAsset: p.audioAsset,
    audioScript: p.audioScript,
    options,
    correctOptionIds: [p.correctId],
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5TrueFalse(
  p: BaseParams & {
    isTrue: boolean;
    mode?: 'TrueFalse' | 'ReadingTrueFalse';
    trueLabel?: string;
    falseLabel?: string;
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || (p.audioAsset ? 'listening' : 'reading'),
    questionType: p.mode || (p.passageId ? 'ReadingTrueFalse' : 'TrueFalse'),
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    imageAssets: p.imageAssets,
    audioAsset: p.audioAsset,
    audioScript: p.audioScript,
    options: [
      { id: 'T', label: 'T', text: p.trueLabel || 'True (Đúng)' },
      { id: 'F', label: 'F', text: p.falseLabel || 'False (Sai)' },
    ],
    correctOptionIds: [p.isTrue ? 'T' : 'F'],
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5ListenDictation(
  p: BaseParams & {
    acceptedAnswers: string[];
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'listening',
    questionType: 'ListeningDictation',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    imageAssets: p.imageAssets,
    audioAsset: p.audioAsset,
    audioScript: p.audioScript,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export type G5MatchingPairInput = Omit<MatchingPair, 'leftId' | 'rightId'> & {
  leftId?: string;
  rightId?: string;
};

export function g5Matching(
  p: BaseParams & {
    pairs: G5MatchingPairInput[];
  }
): QuestionItem {
  const normalizedPairs: MatchingPair[] = p.pairs.map((pair, idx) => ({
    ...pair,
    leftId: pair.leftId ?? `${pair.id || `p${idx + 1}`}-L`,
    rightId: pair.rightId ?? `${pair.id || `p${idx + 1}`}-R`,
  }));
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || (p.audioAsset ? 'listening' : 'reading'),
    questionType: 'Matching',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    audioAsset: p.audioAsset,
    audioScript: p.audioScript,
    matchingPairs: normalizedPairs,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'PER_PAIR',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5WordBank(
  p: BaseParams & {
    wordBank: string[];
    acceptedAnswers: string[];
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'reading',
    questionType: 'WordBankCompletion',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    wordBank: p.wordBank,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5FillBlank(
  p: BaseParams & {
    acceptedAnswers: string[];
    questionType?: 'FillBlank' | 'ImageCompletion' | 'ReadingComprehension' | 'Translation';
  }
): QuestionItem {
  const qType = p.questionType || (p.imageAssets?.length ? 'ImageCompletion' : 'FillBlank');
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || (qType === 'ReadingComprehension' ? 'reading' : 'writing'),
    questionType: qType,
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    passageId: p.passageId,
    imageAssets: p.imageAssets,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5WordForm(
  p: BaseParams & {
    wordFormBase: string;
    acceptedAnswers: string[];
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'grammar',
    questionType: 'WordForm',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    wordFormBase: p.wordFormBase,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5MissingLetters(
  p: BaseParams & {
    template: string;
    missingLetters: string[];
    fullWord: string;
  }
): QuestionItem {
  const blanks: BlankDefinition[] = p.missingLetters.map((ch, idx) => ({
    id: `b${idx + 1}`,
    acceptedAnswers: [ch],
    expectedLength: 1,
    hintLength: 1,
  }));
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'vocabulary',
    questionType: 'FillMissingLetters',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    imageAssets: p.imageAssets,
    missingLetterTemplate: p.template,
    blanks,
    acceptedAnswers: [p.fullWord],
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'PER_BLANK',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5LetterReorder(
  p: BaseParams & {
    letterTiles: string[];
    acceptedAnswers: string[];
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'vocabulary',
    questionType: 'LetterReorder',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    imageAssets: p.imageAssets,
    letterTiles: p.letterTiles,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5WordReorder(
  p: BaseParams & {
    wordTokens: string[];
    acceptedAnswers: string[];
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'writing',
    questionType: 'WordReorder',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    wordTokens: p.wordTokens,
    acceptedAnswers: p.acceptedAnswers,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

export function g5ErrorCorrection(
  p: BaseParams & {
    errorCorrection: ErrorCorrectionData;
  }
): QuestionItem {
  return {
    id: `g5mock-${p.code}-q${p.qNum}`,
    grade: 5,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: p.sourceDocument,
    sourcePage: p.sourcePage,
    originalPart: p.code,
    originalQuestionNumber: p.qNum,
    rawSource: `G5 HK1 Mock ${p.code} - Q${p.qNum}`,
    unitId: p.unitId,
    skillId: p.skillId || 'grammar',
    questionType: 'ErrorCorrection',
    difficulty: p.difficulty ?? 2,
    instruction: p.instruction,
    questionText: p.questionText,
    errorCorrection: p.errorCorrection,
    explanationVi: p.explanationVi,
    grammarPoint: p.grammarPoint,
    vocabularyTags: p.tags,
    isExample: false,
    gradingPolicy: 'ERROR_CORRECTION',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}
