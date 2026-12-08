import type { QuestionItem } from '../types/curriculum';
import extendedJson from './extendedQuestions.json';

// Strictly separated Extended Practice Question Bank loaded from extendedQuestions.json.
// Never mixed with officialQuestions.json.
export const EXTENDED_QUESTIONS: QuestionItem[] = extendedJson.questions as QuestionItem[];

export const EXTENDED_BANK_STATUS = {
  totalImported: EXTENDED_QUESTIONS.length,
  targetGoal: extendedJson.targetGoal,
  phase: 'Phase 3',
  sgkLoaded: extendedJson.sgkLoaded,
  noteVi: extendedJson.noteVi,
};
