import type { PassageItem, QuestionItem } from '../types/curriculum';
import { getOfficialQuestionById, OFFICIAL_PASSAGES } from './officialQuestions';
import { EXTENDED_PASSAGES, getExtendedQuestionById } from './extendedQuestions';

/**
 * Unified read-only lookup across Official Outline and Extended Practice banks.
 * Data files remain 100% separated; each returned item preserves its immutable sourceType.
 */
export function getAnyQuestionById(id: string): QuestionItem | undefined {
  return getOfficialQuestionById(id) || getExtendedQuestionById(id);
}

export function getAnyPassageById(passageId: string): PassageItem | undefined {
  return OFFICIAL_PASSAGES[passageId] || EXTENDED_PASSAGES[passageId];
}
