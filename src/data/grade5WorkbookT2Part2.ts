import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_WBT2_U16_U18_PASSAGES, G5_WBT2_U16_U18_QUESTIONS } from './grade5WorkbookT2U16to18';
import { G5_WBT2_U19_R4_PASSAGES, G5_WBT2_U19_R4_QUESTIONS } from './grade5WorkbookT2U19toR4';

export const G5_WBT2_PASSAGES_PART2: PassageItem[] = [
  ...G5_WBT2_U16_U18_PASSAGES,
  ...G5_WBT2_U19_R4_PASSAGES,
];

export const G5_WBT2_QUESTIONS_PART2: QuestionItem[] = [
  ...G5_WBT2_U16_U18_QUESTIONS,
  ...G5_WBT2_U19_R4_QUESTIONS,
];
