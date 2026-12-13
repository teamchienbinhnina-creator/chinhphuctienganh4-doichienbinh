import officialBankJson from './officialQuestions.json';
import type { PassageItem, QuestionItem } from '../types/curriculum';
import { questionOverlayStore } from '../services/questionOverlayStore';

interface OfficialBankPayload {
  schemaVersion: string;
  sourceType: 'OFFICIAL_OUTLINE';
  sourceDocument: string;
  passages: Record<string, PassageItem>;
  questions: QuestionItem[];
}

const rawBank = officialBankJson as unknown as OfficialBankPayload;

export const OFFICIAL_SOURCE_DOCUMENT = rawBank.sourceDocument;

export const OFFICIAL_PASSAGES: Record<string, PassageItem> = rawBank.passages;

export const OFFICIAL_QUESTIONS: QuestionItem[] = rawBank.questions;

// Strictly APPROVED & non-example questions for official mastery & scoring
export const APPROVED_OFFICIAL_QUESTIONS: QuestionItem[] = OFFICIAL_QUESTIONS.filter(
  (q) => q.reviewStatus === 'APPROVED' && !q.isExample
);

export const OFFICIAL_EXAMPLES: QuestionItem[] = OFFICIAL_QUESTIONS.filter((q) => q.isExample);

export const NEEDS_REVIEW_OFFICIAL_QUESTIONS: QuestionItem[] = OFFICIAL_QUESTIONS.filter(
  (q) => q.reviewStatus === 'NEEDS_REVIEW'
);

export function getApprovedQuestionsByPart(partNumber: number): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    APPROVED_OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber),
    { appendCustomSource: 'OFFICIAL_OUTLINE', partFilter: partNumber }
  );
}

export function getReviewQuestionsByPart(partNumber: number): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    NEEDS_REVIEW_OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber)
  );
}

export function getExamplesByPart(partNumber: number): QuestionItem[] {
  return OFFICIAL_EXAMPLES.filter((q) => q.originalPart === partNumber);
}

export function getAllQuestionsByPart(partNumber: number): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber),
    { appendCustomSource: 'OFFICIAL_OUTLINE', partFilter: partNumber }
  );
}

export function getOfficialQuestionById(id: string): QuestionItem | undefined {
  const base = OFFICIAL_QUESTIONS.find((q) => q.id === id);
  return questionOverlayStore.resolveQuestion(base, id);
}

export function getApprovedQuestionsByUnit(unitId: string): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    APPROVED_OFFICIAL_QUESTIONS.filter((q) => q.unitId === unitId),
    { appendCustomSource: 'OFFICIAL_OUTLINE', unitFilter: unitId }
  );
}

export function getLiveApprovedOfficialQuestions(): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(APPROVED_OFFICIAL_QUESTIONS, {
    appendCustomSource: 'OFFICIAL_OUTLINE',
  });
}

export function getLiveReviewOfficialQuestions(): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(NEEDS_REVIEW_OFFICIAL_QUESTIONS);
}
