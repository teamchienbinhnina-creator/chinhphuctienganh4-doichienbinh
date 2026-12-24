import {
  getQuestionGrade,
  getUnitGrade,
  type GradeLevel,
  type QuestionItem,
  type UnitMeta,
} from '../types/curriculum';
import { STARTER_UNIT_DATA } from './units';
import { ALL_20_UNITS } from './hk2Units';
import {
  G5_PHONICS_PAIR_UNITS,
  G5_STARTER_UNIT_DATA,
  G5_STRESS_GOLDEN_RULES,
  G5_STRESS_SYLLABLE_UNITS,
  GRADE_5_UNITS,
} from './grade5Units';
import {
  PHONICS_PAIR_UNITS,
  STRESS_GOLDEN_RULES,
  STRESS_SYLLABLE_UNITS,
  type PhonicsPairUnit,
  type StressGoldenRule,
  type StressSyllableUnit,
} from './phonicsStudioData';
import { getLiveExtendedQuestions, getLiveOfficialQuestions } from './questionLookup';

export interface GradeMetaInfo {
  grade: GradeLevel;
  labelVi: string;
  shortLabelVi: string;
  bookTitleVi: string;
  brandTitleVi: string;
  heroTitleVi: string;
  heroSubtitleVi: string;
  accentHex: string;
  badgeClass: string;
  unitPrefix: '' | 'g5-';
}

export const GRADE_META: Record<GradeLevel, GradeMetaInfo> = {
  4: {
    grade: 4,
    labelVi: 'Lớp 4',
    shortLabelVi: 'L4',
    bookTitleVi: 'Global Success 4 · HK1 & HK2',
    brandTitleVi: 'Tiếng Anh Lớp 4',
    heroTitleVi: 'Chiến binh Tiếng Anh Lớp 4',
    heroSubtitleVi:
      'Chương trình trọn năm 20 Unit (HK1 & HK2) – Sách giáo khoa Tiếng Anh 4 Global Success.',
    accentHex: '#0284C7',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
    unitPrefix: '',
  },
  5: {
    grade: 5,
    labelVi: 'Lớp 5',
    shortLabelVi: 'L5',
    bookTitleVi: 'Global Success 5 · HK1 & HK2',
    brandTitleVi: 'Tiếng Anh Lớp 5',
    heroTitleVi: 'Chiến binh Tiếng Anh Lớp 5',
    heroSubtitleVi:
      'Chương trình trọn năm 20 Unit (HK1 & HK2) – Sách giáo khoa Tiếng Anh 5 Global Success.',
    accentHex: '#4F46E5',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    unitPrefix: 'g5-',
  },
};

export function getGradeMeta(grade: GradeLevel): GradeMetaInfo {
  return GRADE_META[grade] ?? GRADE_META[4];
}

export function getUnitsForGrade(grade: GradeLevel): UnitMeta[] {
  return grade === 5 ? GRADE_5_UNITS : ALL_20_UNITS;
}

export function getStarterUnitForGrade(grade: GradeLevel): UnitMeta {
  return grade === 5 ? G5_STARTER_UNIT_DATA : STARTER_UNIT_DATA;
}

export function getAllMultiGradeUnits(): UnitMeta[] {
  return [...ALL_20_UNITS, ...GRADE_5_UNITS];
}

export function getUnitByIdAnyGrade(unitId: string): UnitMeta | undefined {
  if (unitId === 'starter') return STARTER_UNIT_DATA;
  if (unitId === 'g5-starter') return G5_STARTER_UNIT_DATA;
  const grade = getUnitGrade(unitId);
  return getUnitsForGrade(grade).find((u) => u.id === unitId);
}

export function formatUnitLabel(unitId: string): string {
  if (unitId === 'starter') return 'Starter (Lớp 4)';
  if (unitId === 'g5-starter') return 'Starter (Lớp 5)';
  if (unitId === 'review') return 'Ôn tập HK1 (Lớp 4)';
  const g5Match = unitId.match(/^g5-unit-(\d+)$/);
  if (g5Match) return `Lớp 5 · Unit ${g5Match[1]}`;
  const g5RevMatch = unitId.match(/^g5-review-(\d+)$/);
  if (g5RevMatch) return `Lớp 5 · Review ${g5RevMatch[1]}`;
  const g4Match = unitId.match(/^unit-(\d+)$/);
  if (g4Match) return `Lớp 4 · Unit ${g4Match[1]}`;
  const g4RevMatch = unitId.match(/^review-(\d+)$/);
  if (g4RevMatch) return `Lớp 4 · Review ${g4RevMatch[1]}`;
  return unitId;
}

export function getPhonicsPairsForGrade(grade: GradeLevel): PhonicsPairUnit[] {
  return grade === 5 ? G5_PHONICS_PAIR_UNITS : PHONICS_PAIR_UNITS;
}

export function getStressUnitsForGrade(grade: GradeLevel): StressSyllableUnit[] {
  return grade === 5 ? G5_STRESS_SYLLABLE_UNITS : STRESS_SYLLABLE_UNITS;
}

export function getStressGoldenRulesForGrade(grade: GradeLevel): StressGoldenRule[] {
  return grade === 5 ? G5_STRESS_GOLDEN_RULES : STRESS_GOLDEN_RULES;
}

export function getLiveOfficialQuestionsForGrade(
  grade: GradeLevel,
  unitId?: string
): QuestionItem[] {
  return getLiveOfficialQuestions(unitId).filter((q) => getQuestionGrade(q) === grade);
}

export function getLiveExtendedQuestionsForGrade(
  grade: GradeLevel,
  unitId?: string
): QuestionItem[] {
  return getLiveExtendedQuestions(unitId).filter((q) => getQuestionGrade(q) === grade);
}

export function getAllLiveQuestionsForGrade(grade: GradeLevel): QuestionItem[] {
  const official = getLiveOfficialQuestionsForGrade(grade);
  const extended = getLiveExtendedQuestionsForGrade(grade);
  const seen = new Set<string>();
  const merged: QuestionItem[] = [];
  for (const q of [...official, ...extended]) {
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    merged.push(q);
  }
  return merged;
}
