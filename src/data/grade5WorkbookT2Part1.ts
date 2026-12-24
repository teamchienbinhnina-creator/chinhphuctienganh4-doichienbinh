import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_WBT2_U11_U13_PASSAGES, G5_WBT2_U11_U13_QUESTIONS } from './grade5WorkbookT2U11to13';
import { G5_WBT2_U14_R3_PASSAGES, G5_WBT2_U14_R3_QUESTIONS } from './grade5WorkbookT2U14toR3';

export const G5_WBT2_PASSAGES_PART1: PassageItem[] = [
  ...G5_WBT2_U11_U13_PASSAGES,
  ...G5_WBT2_U14_R3_PASSAGES,
];

export const G5_WBT2_QUESTIONS_PART1: QuestionItem[] = [
  ...G5_WBT2_U11_U13_QUESTIONS,
  ...G5_WBT2_U14_R3_QUESTIONS,
];
