import type { PassageItem, QuestionItem } from '../types/curriculum';
import { getOfficialQuestionById, OFFICIAL_PASSAGES } from './officialQuestions';
import { EXTENDED_PASSAGES, getExtendedQuestionById } from './extendedQuestions';
import { getSimulationQuestionById } from './simulationQuestions';
import { getMockExamQuestionById, MOCK_EXAM_PASSAGES } from './mockExams';
import { getOutlineSupplementQuestionById } from './outlineSupplementQuestions';

/**
 * Unified read-only lookup across Official Outline, Mock Exams (101-105), Extended Practice, Outline Supplements, and Interactive Simulation challenges.
 * Official and Extended JSON files remain 100% separated; each returned item preserves its immutable sourceType.
 */
export function getAnyQuestionById(id: string): QuestionItem | undefined {
  return (
    getOfficialQuestionById(id) ||
    getMockExamQuestionById(id) ||
    getExtendedQuestionById(id) ||
    getOutlineSupplementQuestionById(id) ||
    getSimulationQuestionById(id)
  );
}

export function getAnyPassageById(passageId: string): PassageItem | undefined {
  return OFFICIAL_PASSAGES[passageId] || MOCK_EXAM_PASSAGES[passageId] || EXTENDED_PASSAGES[passageId];
}

