import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { WORKBOOK_SOURCE_DOC, type WorkbookPartKey } from './catalog';
import { HK1_PART1_PASSAGES, HK1_PART1_QUESTIONS } from './hk1Part1';
import { HK1_PART2_PASSAGES, HK1_PART2_QUESTIONS } from './hk1Part2';
import { HK2_PART1_PASSAGES, HK2_PART1_QUESTIONS } from './hk2Part1';
import { HK2_PART2_PASSAGES, HK2_PART2_QUESTIONS } from './hk2Part2';
import { UNIT11_PDF_PASSAGES, UNIT11_PDF_QUESTIONS } from './unit11Supplement';
import { UNIT12_PDF_PASSAGES, UNIT12_PDF_QUESTIONS } from './unit12Supplement';
import { UNIT13_PDF_PASSAGES, UNIT13_PDF_QUESTIONS } from './unit13Supplement';
import { UNIT14_PDF_PASSAGES, UNIT14_PDF_QUESTIONS } from './unit14Supplement';
import { UNIT15_PDF_PASSAGES, UNIT15_PDF_QUESTIONS } from './unit15Supplement';
import { UNIT16_PDF_PASSAGES, UNIT16_PDF_QUESTIONS } from './unit16Supplement';
import { UNIT17_PDF_PASSAGES, UNIT17_PDF_QUESTIONS } from './unit17Supplement';
import { UNIT18_PDF_PASSAGES, UNIT18_PDF_QUESTIONS } from './unit18Supplement';
import { UNIT19_PDF_PASSAGES, UNIT19_PDF_QUESTIONS } from './unit19Supplement';
import { UNIT20_PDF_PASSAGES, UNIT20_PDF_QUESTIONS } from './unit20Supplement';
import { REVIEW3_PDF_PASSAGES, REVIEW3_PDF_QUESTIONS } from './review3Supplement';
import { REVIEW4_PDF_PASSAGES, REVIEW4_PDF_QUESTIONS } from './review4Supplement';

export * from './catalog';

export const WORKBOOK_PASSAGES: PassageItem[] = [
  ...HK1_PART1_PASSAGES,
  ...HK1_PART2_PASSAGES,
  ...HK2_PART1_PASSAGES,
  ...HK2_PART2_PASSAGES,
  ...UNIT11_PDF_PASSAGES,
  ...UNIT12_PDF_PASSAGES,
  ...UNIT13_PDF_PASSAGES,
  ...UNIT14_PDF_PASSAGES,
  ...UNIT15_PDF_PASSAGES,
  ...UNIT16_PDF_PASSAGES,
  ...UNIT17_PDF_PASSAGES,
  ...UNIT18_PDF_PASSAGES,
  ...UNIT19_PDF_PASSAGES,
  ...UNIT20_PDF_PASSAGES,
  ...REVIEW3_PDF_PASSAGES,
  ...REVIEW4_PDF_PASSAGES,
];

export const WORKBOOK_PASSAGES_RECORD: Record<string, PassageItem> = Object.fromEntries(
  WORKBOOK_PASSAGES.map((p) => [p.id, p])
);

export const WORKBOOK_QUESTIONS: QuestionItem[] = [
  ...HK1_PART1_QUESTIONS,
  ...HK1_PART2_QUESTIONS,
  ...UNIT11_PDF_QUESTIONS,
  ...UNIT12_PDF_QUESTIONS,
  ...UNIT13_PDF_QUESTIONS,
  ...UNIT14_PDF_QUESTIONS,
  ...UNIT15_PDF_QUESTIONS,
  ...UNIT16_PDF_QUESTIONS,
  ...UNIT17_PDF_QUESTIONS,
  ...UNIT18_PDF_QUESTIONS,
  ...UNIT19_PDF_QUESTIONS,
  ...UNIT20_PDF_QUESTIONS,
  ...REVIEW3_PDF_QUESTIONS,
  ...REVIEW4_PDF_QUESTIONS,
  ...HK2_PART1_QUESTIONS,
  ...HK2_PART2_QUESTIONS,
];

export function isUnit11PdfQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('u11-pdf-');
}

export function isUnitPdfReviewQuestion(q: QuestionItem): boolean {
  return /^(?:u|r)\d+-pdf-/.test(q.id);
}

const WORKBOOK_QUESTION_MAP = new Map<string, QuestionItem>(
  WORKBOOK_QUESTIONS.map((q) => [q.id, q])
);

const WORKBOOK_PASSAGE_MAP = new Map<string, PassageItem>(
  WORKBOOK_PASSAGES.map((p) => [p.id, p])
);

export function getWorkbookQuestionById(id: string): QuestionItem | undefined {
  return WORKBOOK_QUESTION_MAP.get(id);
}

export function getWorkbookPassageById(id: string): PassageItem | undefined {
  return WORKBOOK_PASSAGE_MAP.get(id);
}

export function getWorkbookQuestionsByUnit(unitId: string): QuestionItem[] {
  return WORKBOOK_QUESTIONS.filter((q) => q.unitId === unitId);
}

export function getWorkbookQuestionsByUnitAndPart(
  unitId: string,
  part?: WorkbookPartKey | 'all'
): QuestionItem[] {
  const unitItems = WORKBOOK_QUESTIONS.filter((q) => q.unitId === unitId);
  if (!part || part === 'all') return unitItems;
  return unitItems.filter((q) => q.workbookPart === part);
}

export function isWorkbookQuestion(q: QuestionItem): boolean {
  return Boolean(q.workbookPart) || q.sourceDocument === WORKBOOK_SOURCE_DOC;
}
