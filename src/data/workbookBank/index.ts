import type { PassageItem, QuestionItem } from '../../types/curriculum';
import {
  ADV_HK1_WORKBOOK_SOURCE_DOC,
  ADV_WORKBOOK_SOURCE_DOC,
  G5_ADV_HK1_SOURCE_DOC,
  G5_ADV_HK2_SOURCE_DOC,
  G5_HK2_REVIEW_PDF_SOURCE_DOC,
  G5_INTENSIVE_HK1_SOURCE_DOC,
  G5_INTENSIVE_HK2_SOURCE_DOC,
  G5_WB_T1_SOURCE_DOC,
  G5_WB_T2_SOURCE_DOC,
  INTENSIVE_HK1_WORKBOOK_SOURCE_DOC,
  INTENSIVE_HK2_WORKBOOK_SOURCE_DOC,
  WORKBOOK_SOURCE_DOC,
  type WorkbookPartKey,
} from './catalog';
import { HK1_PART1_PASSAGES, HK1_PART1_QUESTIONS } from './hk1Part1';
import { HK1_PART2_PASSAGES, HK1_PART2_QUESTIONS } from './hk1Part2';
import { ADV_HK1_U1_U2_PASSAGES, ADV_HK1_U1_U2_QUESTIONS } from './advHk1Units1to2';
import { ADV_HK1_U3_U4_PASSAGES, ADV_HK1_U3_U4_QUESTIONS } from './advHk1Units3to4';
import { ADV_HK1_U5_U6_PASSAGES, ADV_HK1_U5_U6_QUESTIONS } from './advHk1Units5to6';
import { ADV_HK1_U7_U8_PASSAGES, ADV_HK1_U7_U8_QUESTIONS } from './advHk1Units7to8';
import { ADV_HK1_U9_U10_PASSAGES, ADV_HK1_U9_U10_QUESTIONS } from './advHk1Units9to10';
import { INTENSIVE_HK1_U1_U2_PASSAGES, INTENSIVE_HK1_U1_U2_QUESTIONS } from './intensiveHk1Units1to2';
import { INTENSIVE_HK1_U3_U5_PASSAGES, INTENSIVE_HK1_U3_U5_QUESTIONS } from './intensiveHk1Units3to5';
import { INTENSIVE_HK1_U6_U8_PASSAGES, INTENSIVE_HK1_U6_U8_QUESTIONS } from './intensiveHk1Units6to8';
import { INTENSIVE_HK1_U9_U10_PASSAGES, INTENSIVE_HK1_U9_U10_QUESTIONS } from './intensiveHk1Units9to10';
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
import { ADV_HK2_U11_U12_PASSAGES, ADV_HK2_U11_U12_QUESTIONS } from './advHk2Units11to12';
import { ADV_HK2_U13_U14_PASSAGES, ADV_HK2_U13_U14_QUESTIONS } from './advHk2Units13to14';
import { ADV_HK2_U15_U16_PASSAGES, ADV_HK2_U15_U16_QUESTIONS } from './advHk2Units15to16';
import { ADV_HK2_U17_U18_PASSAGES, ADV_HK2_U17_U18_QUESTIONS } from './advHk2Units17to18';
import { ADV_HK2_U19_U20_PASSAGES, ADV_HK2_U19_U20_QUESTIONS } from './advHk2Units19to20';
import { INTENSIVE_HK2_U11_U12_PASSAGES, INTENSIVE_HK2_U11_U12_QUESTIONS } from './intensiveHk2Units11to12';
import { INTENSIVE_HK2_U13_U15_PASSAGES, INTENSIVE_HK2_U13_U15_QUESTIONS } from './intensiveHk2Units13to15';
import { INTENSIVE_HK2_U16_U18_PASSAGES, INTENSIVE_HK2_U16_U18_QUESTIONS } from './intensiveHk2Units16to18';
import { INTENSIVE_HK2_U19_U20_PASSAGES, INTENSIVE_HK2_U19_U20_QUESTIONS } from './intensiveHk2Units19to20';

export * from './catalog';

export const WORKBOOK_PASSAGES: PassageItem[] = [
  ...HK1_PART1_PASSAGES,
  ...HK1_PART2_PASSAGES,
  ...ADV_HK1_U1_U2_PASSAGES,
  ...ADV_HK1_U3_U4_PASSAGES,
  ...ADV_HK1_U5_U6_PASSAGES,
  ...ADV_HK1_U7_U8_PASSAGES,
  ...ADV_HK1_U9_U10_PASSAGES,
  ...INTENSIVE_HK1_U1_U2_PASSAGES,
  ...INTENSIVE_HK1_U3_U5_PASSAGES,
  ...INTENSIVE_HK1_U6_U8_PASSAGES,
  ...INTENSIVE_HK1_U9_U10_PASSAGES,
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
  ...ADV_HK2_U11_U12_PASSAGES,
  ...ADV_HK2_U13_U14_PASSAGES,
  ...ADV_HK2_U15_U16_PASSAGES,
  ...ADV_HK2_U17_U18_PASSAGES,
  ...ADV_HK2_U19_U20_PASSAGES,
  ...INTENSIVE_HK2_U11_U12_PASSAGES,
  ...INTENSIVE_HK2_U13_U15_PASSAGES,
  ...INTENSIVE_HK2_U16_U18_PASSAGES,
  ...INTENSIVE_HK2_U19_U20_PASSAGES,
];

export const WORKBOOK_PASSAGES_RECORD: Record<string, PassageItem> = Object.fromEntries(
  WORKBOOK_PASSAGES.map((p) => [p.id, p])
);

export const WORKBOOK_QUESTIONS: QuestionItem[] = [
  ...HK1_PART1_QUESTIONS,
  ...HK1_PART2_QUESTIONS,
  ...ADV_HK1_U1_U2_QUESTIONS,
  ...ADV_HK1_U3_U4_QUESTIONS,
  ...ADV_HK1_U5_U6_QUESTIONS,
  ...ADV_HK1_U7_U8_QUESTIONS,
  ...ADV_HK1_U9_U10_QUESTIONS,
  ...INTENSIVE_HK1_U1_U2_QUESTIONS,
  ...INTENSIVE_HK1_U3_U5_QUESTIONS,
  ...INTENSIVE_HK1_U6_U8_QUESTIONS,
  ...INTENSIVE_HK1_U9_U10_QUESTIONS,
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
  ...ADV_HK2_U11_U12_QUESTIONS,
  ...ADV_HK2_U13_U14_QUESTIONS,
  ...ADV_HK2_U15_U16_QUESTIONS,
  ...ADV_HK2_U17_U18_QUESTIONS,
  ...ADV_HK2_U19_U20_QUESTIONS,
  ...INTENSIVE_HK2_U11_U12_QUESTIONS,
  ...INTENSIVE_HK2_U13_U15_QUESTIONS,
  ...INTENSIVE_HK2_U16_U18_QUESTIONS,
  ...INTENSIVE_HK2_U19_U20_QUESTIONS,
  ...HK2_PART1_QUESTIONS,
  ...HK2_PART2_QUESTIONS,
];

export function isUnit11PdfQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('u11-pdf-');
}

export function isUnitPdfReviewQuestion(q: QuestionItem): boolean {
  return /^(?:u|r)\d+-pdf-/.test(q.id);
}

export function isAdvHk1WorkbookQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('adv1-u') || q.sourceDocument === ADV_HK1_WORKBOOK_SOURCE_DOC;
}

export function isIntensiveHk1WorkbookQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('lcs1-') || q.sourceDocument === INTENSIVE_HK1_WORKBOOK_SOURCE_DOC;
}

export function isAdvHk2WorkbookQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('adv-u') || q.sourceDocument === ADV_WORKBOOK_SOURCE_DOC;
}

export function isIntensiveHk2WorkbookQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('lcs2-') || q.sourceDocument === INTENSIVE_HK2_WORKBOOK_SOURCE_DOC;
}

export function isG5WorkbookT1Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-wbt1-') || q.sourceDocument === G5_WB_T1_SOURCE_DOC;
}

export function isG5WorkbookT2Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-wbt2-') || q.sourceDocument === G5_WB_T2_SOURCE_DOC;
}

export function isG5IntensiveHk1Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-lcs1-') || q.sourceDocument === G5_INTENSIVE_HK1_SOURCE_DOC;
}

export function isG5IntensiveHk2Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-lcs2-') || q.sourceDocument === G5_INTENSIVE_HK2_SOURCE_DOC;
}

export function isG5AdvHk1Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-adv1-') || q.sourceDocument === G5_ADV_HK1_SOURCE_DOC;
}

export function isG5AdvHk2Question(q: QuestionItem): boolean {
  return q.id.startsWith('g5-adv2-') || q.sourceDocument === G5_ADV_HK2_SOURCE_DOC;
}

export function isG5Hk2ReviewPdfQuestion(q: QuestionItem): boolean {
  return q.id.startsWith('g5-hk2-pdf-') || q.sourceDocument === G5_HK2_REVIEW_PDF_SOURCE_DOC;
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
  return (
    Boolean(q.workbookPart) ||
    q.sourceDocument === WORKBOOK_SOURCE_DOC ||
    q.sourceDocument === ADV_HK1_WORKBOOK_SOURCE_DOC ||
    q.sourceDocument === INTENSIVE_HK1_WORKBOOK_SOURCE_DOC ||
    q.sourceDocument === INTENSIVE_HK2_WORKBOOK_SOURCE_DOC ||
    q.sourceDocument === ADV_WORKBOOK_SOURCE_DOC ||
    q.sourceDocument === G5_WB_T1_SOURCE_DOC ||
    q.sourceDocument === G5_WB_T2_SOURCE_DOC ||
    q.sourceDocument === G5_INTENSIVE_HK1_SOURCE_DOC ||
    q.sourceDocument === G5_INTENSIVE_HK2_SOURCE_DOC ||
    q.sourceDocument === G5_ADV_HK1_SOURCE_DOC ||
    q.sourceDocument === G5_ADV_HK2_SOURCE_DOC ||
    q.sourceDocument === G5_HK2_REVIEW_PDF_SOURCE_DOC
  );
}
