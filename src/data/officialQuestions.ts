import officialBankJson from './officialQuestions.json';
import type { PassageItem, QuestionItem } from '../types/curriculum';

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
  return APPROVED_OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber);
}

export function getReviewQuestionsByPart(partNumber: number): QuestionItem[] {
  return NEEDS_REVIEW_OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber);
}

export function getExamplesByPart(partNumber: number): QuestionItem[] {
  return OFFICIAL_EXAMPLES.filter((q) => q.originalPart === partNumber);
}

export function getAllQuestionsByPart(partNumber: number): QuestionItem[] {
  return OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber);
}

export function getOfficialQuestionById(id: string): QuestionItem | undefined {
  return OFFICIAL_QUESTIONS.find((q) => q.id === id);
}

export function getApprovedQuestionsByUnit(unitId: string): QuestionItem[] {
  return APPROVED_OFFICIAL_QUESTIONS.filter((q) => q.unitId === unitId);
}
