import type { StudentAccount } from '../types/admin';
import type { GradeLevel, PlayerProgressData } from '../types/curriculum';
import { MOCK_EXAMS } from '../data/mockExams';
import { OFFICIAL_PARTS } from '../data/parts';
import { getUnitCompletionStats } from '../data/gamificationCatalog';
import {
  fetchStudentProgressForAdmin,
  type AdminStudentProgressResult,
} from './studentProgressService';

export const GRADEBOOK_MOCK_CODES: number[] = MOCK_EXAMS.map((e) => e.code);

export interface ClassGradebookRow {
  stt: number;
  studentKey: string;
  fullName: string;
  email: string;
  className: string;
  statusVi: string;
  hasCloudData: boolean;
  level: number;
  xp: number;
  totalAttempts: number;
  correctAttempts: number;
  accuracyPercent: number | null;
  completedHk1UnitsCount: number;
  completedHk2UnitsCount: number;
  completedUnitsCount: number;
  completedOutlineParts: number;
  outlineStars: number;
  /** Map from mock exam code (101..105, 201..205) -> score on 10-point scale, or null if not attempted */
  mockScores: Record<number, number | null>;
  completedMocksCount: number;
  avgHk1MockScore10: number | null;
  avgHk2MockScore10: number | null;
  avgMockScore10: number | null;
  unresolvedMistakes: number;
  lastActiveVi: string;
}

function formatStatusVi(status: StudentAccount['status']): string {
  if (status === 'ACTIVE') return 'Đang học';
  if (status === 'PENDING') return 'Chờ duyệt';
  return 'Tạm khóa';
}

function formatDateTimeShortVi(ms?: number): string {
  if (!ms || ms <= 0) return 'Chưa có';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

/** Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) */
function sanitizeSpreadsheetCell(value: string | number | null | undefined): string {
  const raw = value == null ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return safe;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const safe = sanitizeSpreadsheetCell(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function escapeTsvCell(value: string | number | null | undefined): string {
  const safe = sanitizeSpreadsheetCell(value);
  return safe.replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
}

function computeAverage10(values: number[]): number | null {
  if (values.length === 0) return null;
  return Number((values.reduce((s, v) => s + v, 0) / values.length).toFixed(1));
}

function computeRowFromProgress(
  stt: number,
  student: StudentAccount,
  progress: PlayerProgressData | null
): ClassGradebookRow {
  const emptyMocks: Record<number, number | null> = {};
  for (const code of GRADEBOOK_MOCK_CODES) {
    emptyMocks[code] = null;
  }

  if (!progress) {
    return {
      stt,
      studentKey: student.studentKey,
      fullName: student.fullName,
      email: student.email,
      className: student.className || 'Chưa phân lớp',
      statusVi: formatStatusVi(student.status),
      hasCloudData: false,
      level: 1,
      xp: 0,
      totalAttempts: 0,
      correctAttempts: 0,
      accuracyPercent: null,
      completedHk1UnitsCount: 0,
      completedHk2UnitsCount: 0,
      completedUnitsCount: 0,
      completedOutlineParts: 0,
      outlineStars: 0,
      mockScores: emptyMocks,
      completedMocksCount: 0,
      avgHk1MockScore10: null,
      avgHk2MockScore10: null,
      avgMockScore10: null,
      unresolvedMistakes: 0,
      lastActiveVi: formatDateTimeShortVi(student.lastLoginAtMs),
    };
  }

  const attempts = Array.isArray(progress.attemptsHistory) ? progress.attemptsHistory : [];
  const totalAttempts = attempts.length;
  const correctAttempts = attempts.filter((a) => a.isCorrect).length;
  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : null;

  const studentGrade: GradeLevel =
    (Array.isArray(student.allowedGrades) &&
      student.allowedGrades.length === 1 &&
      student.allowedGrades[0] === 5) ||
    /^\s*(lớp\s*)?5\b/i.test(student.className || '')
      ? 5
      : 4;
  const unitStats = getUnitCompletionStats(progress, studentGrade);
  const completedHk1UnitsCount = unitStats.filter(
    (u) => u.isCompleted && u.unit.number <= 10
  ).length;
  const completedHk2UnitsCount = unitStats.filter(
    (u) => u.isCompleted && u.unit.number >= 11
  ).length;
  const completedUnitsCount = completedHk1UnitsCount + completedHk2UnitsCount;

  let completedOutlineParts = 0;
  let outlineStars = 0;
  for (const part of OFFICIAL_PARTS) {
    const p = progress.partProgress?.[part.partNumber];
    if (p?.status === 'COMPLETED') completedOutlineParts += 1;
    if (p?.stars) outlineStars += p.stars;
  }

  const mockScores: Record<number, number | null> = {};
  const scoredValues: number[] = [];
  const hk1ScoredValues: number[] = [];
  const hk2ScoredValues: number[] = [];
  for (const code of GRADEBOOK_MOCK_CODES) {
    const mp = progress.partProgress?.[code];
    if (mp && (mp.attemptsCount > 0 || mp.status === 'COMPLETED' || mp.bestScorePercent > 0)) {
      const score10 = Number((mp.bestScorePercent / 10).toFixed(1));
      mockScores[code] = score10;
      scoredValues.push(score10);
      if (code < 200) {
        hk1ScoredValues.push(score10);
      } else {
        hk2ScoredValues.push(score10);
      }
    } else {
      mockScores[code] = null;
    }
  }

  const avgHk1MockScore10 = computeAverage10(hk1ScoredValues);
  const avgHk2MockScore10 = computeAverage10(hk2ScoredValues);
  const avgMockScore10 = computeAverage10(scoredValues);

  const unresolvedMistakes = Object.values(progress.mistakes || {}).filter(
    (m) => !m.resolved
  ).length;

  const lastActiveMs = Math.max(progress.updatedAt || 0, student.lastLoginAtMs || 0);

  return {
    stt,
    studentKey: student.studentKey,
    fullName: student.fullName,
    email: student.email,
    className: student.className || 'Chưa phân lớp',
    statusVi: formatStatusVi(student.status),
    hasCloudData: true,
    level: progress.level || 1,
    xp: progress.xp || 0,
    totalAttempts,
    correctAttempts,
    accuracyPercent,
    completedHk1UnitsCount,
    completedHk2UnitsCount,
    completedUnitsCount,
    completedOutlineParts,
    outlineStars,
    mockScores,
    completedMocksCount: scoredValues.length,
    avgHk1MockScore10,
    avgHk2MockScore10,
    avgMockScore10,
    unresolvedMistakes,
    lastActiveVi: formatDateTimeShortVi(lastActiveMs),
  };
}

/**
 * Loads cloud learning progress for all students in controlled batches (concurrency 5)
 * and reuses Admin's in-memory progress cache to minimize Firestore reads.
 */
export async function buildClassGradebookRows(
  students: StudentAccount[],
  cache: Map<string, AdminStudentProgressResult>,
  options?: {
    forceRefresh?: boolean;
    onProgress?: (done: number, total: number) => void;
  }
): Promise<ClassGradebookRow[]> {
  const total = students.length;
  const results: Array<PlayerProgressData | null> = new Array(total).fill(null);
  let completed = 0;

  const concurrency = 5;
  let cursor = 0;

  const worker = async () => {
    while (cursor < total) {
      const idx = cursor++;
      const student = students[idx];
      const cacheKey = student.studentKey;
      try {
        const cached = !options?.forceRefresh ? cache.get(cacheKey) : undefined;
        let fetched =
          cached && cached.ok && cached.found && Date.now() - cached.fetchedAtMs < 60_000
            ? cached
            : undefined;
        if (!fetched) {
          fetched = await fetchStudentProgressForAdmin(cacheKey);
          if (fetched.ok && fetched.found) {
            cache.set(cacheKey, fetched);
          } else {
            cache.delete(cacheKey);
          }
        }
        results[idx] = fetched.found && fetched.data ? fetched.data : null;
      } catch {
        results[idx] = null;
      } finally {
        completed += 1;
        options?.onProgress?.(completed, total);
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, total) }, () => worker()));

  return students.map((student, idx) => computeRowFromProgress(idx + 1, student, results[idx]));
}

function getGradebookHeaders(): string[] {
  return [
    'STT',
    'Họ và tên',
    'Email',
    'Lớp',
    'Trạng thái',
    'Cấp độ',
    'Tổng XP',
    'Tổng lượt làm',
    'Tỉ lệ đúng (%)',
    'Unit HK1 (/10)',
    'Unit HK2 (/10)',
    'Tổng Unit (/20)',
    'Đề cương HK1 (/25)',
    'Sao Đề cương',
    ...GRADEBOOK_MOCK_CODES.map((code) => `Mã đề ${code} (/10)`),
    'ĐTB Mã đề HK1 (/10)',
    'ĐTB Mã đề HK2 (/10)',
    'ĐTB Mã đề chung (/10)',
    'Câu sai chưa sửa',
    'Học gần nhất',
  ];
}

function rowToCells(row: ClassGradebookRow): Array<string | number> {
  return [
    row.stt,
    row.fullName,
    row.email,
    row.className,
    row.statusVi,
    row.level,
    row.xp,
    row.totalAttempts,
    row.accuracyPercent != null ? `${row.accuracyPercent}%` : '',
    row.completedHk1UnitsCount,
    row.completedHk2UnitsCount,
    row.completedUnitsCount,
    row.completedOutlineParts,
    row.outlineStars,
    ...GRADEBOOK_MOCK_CODES.map((code) => {
      const val = row.mockScores[code];
      return val != null ? val.toFixed(1) : '';
    }),
    row.avgHk1MockScore10 != null ? row.avgHk1MockScore10.toFixed(1) : '',
    row.avgHk2MockScore10 != null ? row.avgHk2MockScore10.toFixed(1) : '',
    row.avgMockScore10 != null ? row.avgMockScore10.toFixed(1) : '',
    row.unresolvedMistakes,
    row.lastActiveVi,
  ];
}

export function downloadClassGradebookCsv(rows: ClassGradebookRow[], filename: string): void {
  const headers = getGradebookHeaders();
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => rowToCells(r).map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copies Tab-Separated Values (TSV) to clipboard so teachers can press Ctrl+V
 * directly into cell A1 of any Google Sheets spreadsheet with instant column formatting.
 */
export async function copyClassGradebookForGoogleSheets(
  rows: ClassGradebookRow[]
): Promise<boolean> {
  const headers = getGradebookHeaders();
  const lines = [
    headers.map(escapeTsvCell).join('\t'),
    ...rows.map((r) => rowToCells(r).map(escapeTsvCell).join('\t')),
  ];
  const tsv = lines.join('\n');

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(tsv);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = tsv;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
