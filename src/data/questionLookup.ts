import type { PassageItem, QuestionItem } from '../types/curriculum';
import { APPROVED_OFFICIAL_QUESTIONS, getOfficialQuestionById, OFFICIAL_PASSAGES, OFFICIAL_QUESTIONS } from './officialQuestions';
import { APPROVED_EXTENDED_QUESTIONS, EXTENDED_PASSAGES, EXTENDED_QUESTIONS, getExtendedQuestionById } from './extendedQuestions';
import { getSimulationQuestionById } from './simulationQuestions';
import { getMockExamQuestionById, MOCK_EXAM_PASSAGES, MOCK_EXAM_QUESTIONS } from './mockExams';
import { getOutlineSupplementQuestionById, OUTLINE_SUPPLEMENT_QUESTIONS } from './outlineSupplementQuestions';
import {
  isAdvHk1WorkbookQuestion,
  isAdvHk2WorkbookQuestion,
  isG5AdvHk1Question,
  isG5AdvHk2Question,
  isG5Hk2ReviewPdfQuestion,
  isG5IntensiveHk1Question,
  isG5IntensiveHk2Question,
  isG5WorkbookT1Question,
  isG5WorkbookT2Question,
  isIntensiveHk1WorkbookQuestion,
  isIntensiveHk2WorkbookQuestion,
  isWorkbookQuestion,
} from './workbookBank';
import { questionOverlayStore } from '../services/questionOverlayStore';
import {
  ALL_GRADE_5_QUESTIONS,
  getGrade5QuestionById,
} from './grade5StarterQuestions';
import { getGrade5PassageById } from './grade5Passages';
import { GRADE_5_HK1_MOCK_QUESTIONS } from './grade5Hk1MockExams';

/**
 * Unified lookup across Official Outline, Mock Exams (101-105 & 201-203), Extended Practice,
 * Outline Supplements, Interactive Simulation challenges, Grade 5 HK1/HK2 banks,
 * AND live Admin-created / edited questions.
 */
export function getAnyQuestionById(id: string): QuestionItem | undefined {
  const base =
    getOfficialQuestionById(id) ||
    getMockExamQuestionById(id) ||
    getExtendedQuestionById(id) ||
    getOutlineSupplementQuestionById(id) ||
    getSimulationQuestionById(id) ||
    getGrade5QuestionById(id);
  return questionOverlayStore.resolveQuestion(base, id);
}

export function getAnyPassageById(passageId: string): PassageItem | undefined {
  return (
    OFFICIAL_PASSAGES[passageId] ||
    MOCK_EXAM_PASSAGES[passageId] ||
    EXTENDED_PASSAGES[passageId] ||
    getGrade5PassageById(passageId)
  );
}

/**
 * Live visible Official questions (filters hidden items, applies Admin edits, appends Admin-added official questions).
 */
export function getLiveOfficialQuestions(unitId?: string): QuestionItem[] {
  const g5Official = ALL_GRADE_5_QUESTIONS.filter((q) => q.sourceType === 'OFFICIAL_OUTLINE');
  const combined = [...APPROVED_OFFICIAL_QUESTIONS, ...g5Official];
  const base = unitId ? combined.filter((q) => q.unitId === unitId) : combined;
  return questionOverlayStore.applyOverlayToList(base, {
    appendCustomSource: 'OFFICIAL_OUTLINE',
    unitFilter: unitId,
  });
}

/**
 * Live visible Extended questions (filters hidden items, applies Admin edits, appends Admin-added extended questions).
 */
export function getLiveExtendedQuestions(unitId?: string): QuestionItem[] {
  const g5Extended = ALL_GRADE_5_QUESTIONS.filter((q) => q.sourceType === 'EXTENDED_PRACTICE');
  const combined = [...APPROVED_EXTENDED_QUESTIONS, ...g5Extended];
  const base = unitId ? combined.filter((q) => q.unitId === unitId) : combined;
  return questionOverlayStore.applyOverlayToList(base, {
    appendCustomSource: 'EXTENDED_PRACTICE',
    unitFilter: unitId,
  });
}

export function getLiveQuestionsByPart(partNumber: number): QuestionItem[] {
  const base = APPROVED_OFFICIAL_QUESTIONS.filter((q) => q.originalPart === partNumber);
  return questionOverlayStore.applyOverlayToList(base, {
    appendCustomSource: 'OFFICIAL_OUTLINE',
    partFilter: partNumber,
  });
}

/**
 * Complete catalog of EVERY question in the website (built-in + custom + overrides) for the Admin Console.
 */
export interface AdminCatalogEntry {
  question: QuestionItem;
  origin: 'BUILTIN' | 'BUILTIN_OVERRIDE' | 'CUSTOM';
  bankLabelVi: string;
  isHidden: boolean;
  isDeleted: boolean;
}

export function getAdminCompleteQuestionCatalog(): AdminCatalogEntry[] {
  const entries: AdminCatalogEntry[] = [];
  const seen = new Set<string>();
  const hiddenSet = questionOverlayStore.getHiddenIds();
  const deletedSet = questionOverlayStore.getDeletedIds();

  const pushBuiltIns = (list: QuestionItem[], bankLabelVi: string) => {
    for (const q of list) {
      if (q.isExample || seen.has(q.id)) continue;
      seen.add(q.id);
      const override = questionOverlayStore.getOverride(q.id);
      entries.push({
        question: override ? { ...q, ...override } : q,
        origin: override ? 'BUILTIN_OVERRIDE' : 'BUILTIN',
        bankLabelVi,
        isHidden: hiddenSet.has(q.id) || Boolean(override?.isHidden),
        isDeleted: deletedSet.has(q.id),
      });
    }
  };

  // Custom questions first so Admin sees newly imported / added questions right at the top
  for (const rec of questionOverlayStore.getAllAdminRecords()) {
    if (rec.origin !== 'CUSTOM' || seen.has(rec.id)) continue;
    seen.add(rec.id);
    entries.push({
      question: rec,
      origin: 'CUSTOM',
      bankLabelVi:
        rec.sourceType === 'OFFICIAL_OUTLINE'
          ? 'Tự thêm · Đề cương'
          : 'Tự thêm · Mở rộng',
      isHidden: hiddenSet.has(rec.id) || Boolean(rec.isHidden),
      isDeleted: deletedSet.has(rec.id),
    });
  }

  pushBuiltIns(OFFICIAL_QUESTIONS, 'Đề cương HK1 (25 phần)');
  pushBuiltIns(
    MOCK_EXAM_QUESTIONS.filter((q) => q.originalPart >= 211 && q.originalPart <= 217),
    'Bộ đề ôn Giữa HK2 Lớp 4 (Đề 1–7)'
  );
  pushBuiltIns(
    MOCK_EXAM_QUESTIONS.filter((q) => q.originalPart < 211 || q.originalPart > 217),
    'Bộ Mã đề thi thử Cuối HK1 & HK2'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter((q) => !isWorkbookQuestion(q)),
    'Ngân hàng Mở rộng SGK'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter(
      (q) =>
        isWorkbookQuestion(q) &&
        !isAdvHk1WorkbookQuestion(q) &&
        !isIntensiveHk1WorkbookQuestion(q) &&
        !isAdvHk2WorkbookQuestion(q) &&
        !isIntensiveHk2WorkbookQuestion(q)
    ),
    'Bài tập Global Success 4 (Bùi Văn Vinh)'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter((q) => isAdvHk1WorkbookQuestion(q)),
    'Bài tập Bổ trợ & Nâng cao HK1 (Global Success 4)'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter((q) => isIntensiveHk1WorkbookQuestion(q)),
    'Luyện chuyên sâu Ngữ pháp & Từ vựng 4 – Tập 1 (Global Success)'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter((q) => isAdvHk2WorkbookQuestion(q)),
    'Bài tập Bổ trợ & Nâng cao HK2 (Global Success 4)'
  );
  pushBuiltIns(
    EXTENDED_QUESTIONS.filter((q) => isIntensiveHk2WorkbookQuestion(q)),
    'Luyện chuyên sâu Ngữ pháp & Từ vựng 4 – Tập 2 (Global Success)'
  );
  pushBuiltIns(OUTLINE_SUPPLEMENT_QUESTIONS, 'Bổ trợ Đề cương');
  pushBuiltIns(
    GRADE_5_HK1_MOCK_QUESTIONS,
    'Bộ 12 Đề thi thử Cuối HK1 Lớp 5 (Global Success 5)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => q.sourceType === 'OFFICIAL_OUTLINE'),
    'Ngân hàng Đề cương Lớp 5 (Global Success 5 · HK1 & HK2)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5WorkbookT1Question(q)),
    'Bài tập Global Success 5 – Tập 1 (Bùi Văn Vinh)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5WorkbookT2Question(q)),
    'Bài tập Global Success 5 – Tập 2 (Bùi Văn Vinh)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5IntensiveHk1Question(q)),
    'Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1 (Global Success)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5IntensiveHk2Question(q)),
    'Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 2 (Global Success)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5Hk2ReviewPdfQuestion(q)),
    'Phiếu ôn tập tổng hợp HK2 Lớp 5 (Unit 11–20)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5AdvHk1Question(q)),
    'Bài tập Bổ trợ & Nâng cao HK1 (Global Success 5)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter((q) => isG5AdvHk2Question(q)),
    'Bài tập Bổ trợ & Nâng cao HK2 (Global Success 5)'
  );
  pushBuiltIns(
    ALL_GRADE_5_QUESTIONS.filter(
      (q) =>
        q.sourceType === 'EXTENDED_PRACTICE' &&
        !isG5WorkbookT1Question(q) &&
        !isG5WorkbookT2Question(q) &&
        !isG5IntensiveHk1Question(q) &&
        !isG5IntensiveHk2Question(q) &&
        !isG5Hk2ReviewPdfQuestion(q) &&
        !isG5AdvHk1Question(q) &&
        !isG5AdvHk2Question(q)
    ),
    'Ngân hàng Mở rộng SGK Lớp 5 (Global Success 5 · HK1 & HK2)'
  );

  return entries;
}
