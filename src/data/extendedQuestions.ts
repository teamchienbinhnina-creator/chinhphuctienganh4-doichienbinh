import type { DifficultyLevel, PassageItem, QuestionItem } from '../types/curriculum';
import extendedJson from './extendedQuestions.json';
import {
  ADV_HK1_WORKBOOK_SOURCE_DOC,
  ADV_WORKBOOK_SOURCE_DOC,
  INTENSIVE_HK1_WORKBOOK_SOURCE_DOC,
  INTENSIVE_HK2_WORKBOOK_SOURCE_DOC,
  WORKBOOK_PASSAGES_RECORD,
  WORKBOOK_QUESTIONS,
  WORKBOOK_SOURCE_DOC,
} from './workbookBank';
import { HK2_LISTENING_QUESTIONS } from './workbookBank/hk2Listening';
import { questionOverlayStore } from '../services/questionOverlayStore';

// Strictly separated Extended Practice Question Bank loaded from extendedQuestions.json
// + digitized Bài tập Tiếng Anh Lớp 4 – Global Success (HK1 & HK2: Starter, Units 1–20, Reviews 1–4)
// + Bài tập Bổ trợ & Nâng cao Tiếng Anh 4 – Tập 1 & Tập 2 (Global Success) (Units 1–20)
// + Luyện chuyên sâu Ngữ pháp & Từ vựng Tiếng Anh 4 – Tập 1 & Tập 2 (Global Success) (Units 1–20, Test Yourself I–IV)
// + HK2 Audio Listening Bank (Units 11–20).
// Never mixed with officialQuestions.json.
export const EXTENDED_PASSAGES: Record<string, PassageItem> = {
  ...(extendedJson.passages as Record<string, PassageItem>),
  ...WORKBOOK_PASSAGES_RECORD,
};

export const EXTENDED_QUESTIONS: QuestionItem[] = [
  ...(extendedJson.questions as QuestionItem[]),
  ...WORKBOOK_QUESTIONS,
  ...HK2_LISTENING_QUESTIONS,
];

export const APPROVED_EXTENDED_QUESTIONS: QuestionItem[] = EXTENDED_QUESTIONS.filter(
  (q) => !q.isExample && q.reviewStatus === 'APPROVED'
);

export const EXTENDED_BANK_STATUS = {
  totalImported: EXTENDED_QUESTIONS.length,
  totalApproved: APPROVED_EXTENDED_QUESTIONS.length,
  totalPassages: Object.keys(EXTENDED_PASSAGES).length,
  totalWorkbookQuestions: WORKBOOK_QUESTIONS.length,
  targetGoal: EXTENDED_QUESTIONS.length,
  phase: 'Phase 4',
  sgkLoaded: extendedJson.sgkLoaded,
  sourceDocument: `${extendedJson.sourceDocument} + ${WORKBOOK_SOURCE_DOC} + ${ADV_HK1_WORKBOOK_SOURCE_DOC} + ${INTENSIVE_HK1_WORKBOOK_SOURCE_DOC} + ${ADV_WORKBOOK_SOURCE_DOC} + ${INTENSIVE_HK2_WORKBOOK_SOURCE_DOC}`,
  noteVi: extendedJson.noteVi,
};

export function getLiveApprovedExtendedQuestions(): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(APPROVED_EXTENDED_QUESTIONS, {
    appendCustomSource: 'EXTENDED_PRACTICE',
  });
}

export function getExtendedQuestionById(id: string): QuestionItem | undefined {
  const base = EXTENDED_QUESTIONS.find((q) => q.id === id);
  return questionOverlayStore.resolveQuestion(base, id);
}

export function getExtendedQuestionsByUnit(unitId: string): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    APPROVED_EXTENDED_QUESTIONS.filter((q) => q.unitId === unitId),
    { appendCustomSource: 'EXTENDED_PRACTICE', unitFilter: unitId }
  );
}

export function getExtendedQuestionsByDifficulty(level: DifficultyLevel): QuestionItem[] {
  return getLiveApprovedExtendedQuestions().filter((q) => q.difficulty === level);
}

/**
 * Adaptive Learning helper (non-forcing):
 * Finds 3–5 verified APPROVED extended questions matching the same unit or skill/questionType
 * as the missed questions so students can reinforce weak areas immediately.
 */
export function getSimilarExtendedQuestions(
  referenceQuestions: QuestionItem[],
  excludeIds: string[] = [],
  limit = 5
): QuestionItem[] {
  const excluded = new Set([...excludeIds, ...referenceQuestions.map((q) => q.id)]);
  const targetUnits = new Set(referenceQuestions.map((q) => q.unitId));
  const targetTypes = new Set(referenceQuestions.map((q) => q.questionType));
  const targetSkills = new Set(referenceQuestions.map((q) => q.skillId));

  const scored = getLiveApprovedExtendedQuestions()
    .filter((q) => !excluded.has(q.id))
    .map((q) => {
      let score = 0;
      if (targetUnits.has(q.unitId)) score += 3;
      if (targetTypes.has(q.questionType)) score += 2;
      if (targetSkills.has(q.skillId)) score += 1;
      return { question: q, score };
    });

  return scored
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.question.difficulty - b.question.difficulty)
    .slice(0, limit)
    .map((entry) => entry.question);
}

/**
 * Selects up to `limit` questions (10 / 20 / 30 / 'all') while keeping questions
 * that share a reading `passageId` grouped in logical order so students never face
 * scrambled passage items.
 */
export function selectExtendedSessionQuestions(
  pool: QuestionItem[],
  limit: number | 'all',
  shuffle: boolean
): QuestionItem[] {
  if (pool.length === 0) return [];

  // Group into atomic blocks: passage blocks stay ordered internally; standalone items are singletons
  const blocks: QuestionItem[][] = [];
  const passageMap = new Map<string, QuestionItem[]>();

  for (const q of pool) {
    if (q.passageId) {
      const existing = passageMap.get(q.passageId);
      if (existing) {
        existing.push(q);
      } else {
        const arr = [q];
        passageMap.set(q.passageId, arr);
        blocks.push(arr);
      }
    } else {
      blocks.push([q]);
    }
  }

  const orderedBlocks = [...blocks];
  if (shuffle) {
    for (let i = orderedBlocks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [orderedBlocks[i], orderedBlocks[j]] = [orderedBlocks[j], orderedBlocks[i]];
    }
  }

  const flattened = orderedBlocks.flat();
  if (limit === 'all' || flattened.length <= limit) {
    return flattened;
  }
  return flattened.slice(0, limit);
}

