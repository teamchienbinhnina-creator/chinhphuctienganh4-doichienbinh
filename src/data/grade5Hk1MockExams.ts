import type { PassageItem, QuestionItem } from '../types/curriculum';
import type { MockExamMeta } from './mockExams';
import {
  G5_HK1_MOCK_EXAMS_PART1,
  G5_HK1_MOCK_PASSAGES_PART1,
  G5_HK1_MOCK_QUESTIONS_PART1,
} from './grade5Hk1MockExamsPart1';
import {
  G5_HK1_MOCK_EXAMS_PART2,
  G5_HK1_MOCK_PASSAGES_PART2,
  G5_HK1_MOCK_QUESTIONS_PART2,
} from './grade5Hk1MockExamsPart2';
import {
  G5_HK1_MOCK_EXAMS_PART3,
  G5_HK1_MOCK_PASSAGES_PART3,
  G5_HK1_MOCK_QUESTIONS_PART3,
} from './grade5Hk1MockExamsPart3';

export const GRADE_5_HK1_MOCK_EXAMS: MockExamMeta[] = [
  ...G5_HK1_MOCK_EXAMS_PART1,
  ...G5_HK1_MOCK_EXAMS_PART2,
  ...G5_HK1_MOCK_EXAMS_PART3,
];

export const GRADE_5_HK1_MOCK_PASSAGES: Record<string, PassageItem> = {
  ...G5_HK1_MOCK_PASSAGES_PART1,
  ...G5_HK1_MOCK_PASSAGES_PART2,
  ...G5_HK1_MOCK_PASSAGES_PART3,
};

export const GRADE_5_HK1_MOCK_QUESTIONS: QuestionItem[] = [
  ...G5_HK1_MOCK_QUESTIONS_PART1,
  ...G5_HK1_MOCK_QUESTIONS_PART2,
  ...G5_HK1_MOCK_QUESTIONS_PART3,
];

export function isGrade5SchoolExamCode(code: number): boolean {
  return code === 501 || code === 509;
}
