import type { PassageItem, QuestionItem } from '../types/curriculum';
import { getOfficialQuestionById, OFFICIAL_PASSAGES } from './officialQuestions';
import { EXTENDED_PASSAGES, getExtendedQuestionById } from './extendedQuestions';
import { getSimulationQuestionById } from './simulationQuestions';

/**
 * Unified read-only lookup across Official Outline, Extended Practice, and Interactive Simulation challenges.
 * Official and Extended JSON files remain 100% separated; each returned item preserves its immutable sourceType.
 */
export function getAnyQuestionById(id: string): QuestionItem | undefined {
  return (
    getOfficialQuestionById(id) ||
    getExtendedQuestionById(id) ||
    getSimulationQuestionById(id)
  );
}

export function getAnyPassageById(passageId: string): PassageItem | undefined {
  return OFFICIAL_PASSAGES[passageId] || EXTENDED_PASSAGES[passageId];
}

