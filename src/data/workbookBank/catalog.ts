import { GRADE_5_UNITS } from '../grade5Units';

export type WorkbookSemester = 'hk1' | 'hk2';
export type WorkbookPartKey = 'phonetics' | 'vocabulary' | 'grammar' | 'reading' | 'writing' | 'review';

export interface WorkbookUnitMeta {
  id: string;
  code: string;
  titleEn: string;
  titleVi: string;
  semester: WorkbookSemester;
  isReview?: boolean;
  pageRange: string;
  accentColor: string;
}

export const WORKBOOK_SOURCE_DOC = 'Bài tập Tiếng Anh Lớp 4 – Global Success (Thầy Bùi Văn Vinh)';
export const ADV_HK1_WORKBOOK_SOURCE_DOC =
  'Bài tập Bổ trợ & Nâng cao Tiếng Anh 4 – Tập 1 (Global Success)';
export const ADV_WORKBOOK_SOURCE_DOC =
  'Bài tập Bổ trợ & Nâng cao Tiếng Anh 4 – Tập 2 (Global Success)';
export const INTENSIVE_HK1_WORKBOOK_SOURCE_DOC =
  'Luyện chuyên sâu Ngữ pháp & Từ vựng Tiếng Anh 4 – Tập 1 (Global Success)';
export const INTENSIVE_HK2_WORKBOOK_SOURCE_DOC =
  'Luyện chuyên sâu Ngữ pháp & Từ vựng Tiếng Anh 4 – Tập 2 (Global Success)';
export const G5_WB_T1_SOURCE_DOC =
  'Bài tập Tiếng Anh Lớp 5 Global Success – Tập 1 (Bùi Văn Vinh – NXB Hà Nội)';
export const G5_WB_T2_SOURCE_DOC =
  'Bài tập Tiếng Anh Lớp 5 Global Success – Tập 2 (Bùi Văn Vinh – NXB Hà Nội)';
export const G5_INTENSIVE_HK1_SOURCE_DOC =
  'Luyện chuyên sâu Ngữ pháp & Từ vựng Tiếng Anh 5 – Tập 1 (Global Success)';
export const G5_INTENSIVE_HK2_SOURCE_DOC =
  'Luyện chuyên sâu Ngữ pháp & Từ vựng Tiếng Anh 5 – Tập 2 (Global Success)';
export const G5_ADV_HK1_SOURCE_DOC =
  'Bài tập Bổ trợ & Nâng cao Tiếng Anh 5 – Tập 1 (Global Success · Bùi Văn Vinh)';
export const G5_ADV_HK2_SOURCE_DOC =
  'Bài tập Bổ trợ & Nâng cao Tiếng Anh 5 – Tập 2 (Global Success · Bùi Văn Vinh)';
export const G5_HK2_REVIEW_PDF_SOURCE_DOC =
  'Trọn bộ Phiếu bài tập ôn tập tổng hợp HK2 Tiếng Anh 5 (Global Success · Unit 11–20)';

export const WORKBOOK_PART_LABELS: Record<WorkbookPartKey, { labelVi: string; labelEn: string }> = {
  phonetics: { labelVi: 'Ngữ âm', labelEn: 'Phonetics' },
  vocabulary: { labelVi: 'Từ vựng', labelEn: 'Vocabulary' },
  grammar: { labelVi: 'Ngữ pháp', labelEn: 'Grammar' },
  reading: { labelVi: 'Đọc hiểu', labelEn: 'Reading' },
  writing: { labelVi: 'Viết câu', labelEn: 'Writing' },
  review: { labelVi: 'Ôn tập tổng hợp', labelEn: 'Review' },
};

export const WORKBOOK_UNITS: WorkbookUnitMeta[] = [
  // Học kỳ 1 (Tập 1)
  { id: 'starter', code: 'Starter', titleEn: 'Starter', titleVi: 'Khởi động – Ôn tập đầu năm', semester: 'hk1', pageRange: 'tr. 8', accentColor: '#0EA5E9' },
  { id: 'unit-1', code: 'Unit 1', titleEn: 'My Friends', titleVi: 'Những người bạn của em', semester: 'hk1', pageRange: 'tr. 12–21', accentColor: '#0284C7' },
  { id: 'unit-2', code: 'Unit 2', titleEn: 'Time and Daily Routines', titleVi: 'Thời gian và sinh hoạt hằng ngày', semester: 'hk1', pageRange: 'tr. 27–35', accentColor: '#2563EB' },
  { id: 'unit-3', code: 'Unit 3', titleEn: 'My Week', titleVi: 'Một tuần của em', semester: 'hk1', pageRange: 'tr. 38–48', accentColor: '#7C3AED' },
  { id: 'unit-4', code: 'Unit 4', titleEn: 'My Birthday Party', titleVi: 'Tiệc sinh nhật của em', semester: 'hk1', pageRange: 'tr. 52–61', accentColor: '#EC4899' },
  { id: 'unit-5', code: 'Unit 5', titleEn: 'Things We Can Do', titleVi: 'Những điều chúng em có thể làm', semester: 'hk1', pageRange: 'tr. 65–74', accentColor: '#10B981' },
  { id: 'review-1', code: 'Review 1', titleEn: 'Review 1 (Units 1–5)', titleVi: 'Ôn tập Tổng hợp 1 (Unit 1–5)', semester: 'hk1', isReview: true, pageRange: 'tr. 76–80', accentColor: '#F59E0B' },
  { id: 'unit-6', code: 'Unit 6', titleEn: 'Our School Facilities', titleVi: 'Cơ sở vật chất trường học', semester: 'hk1', pageRange: 'tr. 84–93', accentColor: '#0D9488' },
  { id: 'unit-7', code: 'Unit 7', titleEn: 'Our Timetables', titleVi: 'Thời khóa biểu của chúng em', semester: 'hk1', pageRange: 'tr. 97–106', accentColor: '#4F46E5' },
  { id: 'unit-8', code: 'Unit 8', titleEn: 'My Favourite Subjects', titleVi: 'Môn học yêu thích của em', semester: 'hk1', pageRange: 'tr. 110–118', accentColor: '#D97706' },
  { id: 'unit-9', code: 'Unit 9', titleEn: 'Our Sports Day', titleVi: 'Ngày hội Thể thao', semester: 'hk1', pageRange: 'tr. 121–128', accentColor: '#EA580C' },
  { id: 'unit-10', code: 'Unit 10', titleEn: 'Our Summer Holidays', titleVi: 'Kỳ nghỉ hè của chúng em', semester: 'hk1', pageRange: 'tr. 130–137', accentColor: '#0891B2' },
  { id: 'review-2', code: 'Review 2', titleEn: 'Review 2 (Units 6–10)', titleVi: 'Ôn tập Tổng hợp 2 (Unit 6–10)', semester: 'hk1', isReview: true, pageRange: 'tr. 138–143', accentColor: '#F59E0B' },

  // Học kỳ 2 (Tập 2)
  { id: 'unit-11', code: 'Unit 11', titleEn: 'My Home', titleVi: 'Ngôi nhà của em', semester: 'hk2', pageRange: 'tr. 147–156', accentColor: '#16A34A' },
  { id: 'unit-12', code: 'Unit 12', titleEn: 'Jobs', titleVi: 'Nghề nghiệp', semester: 'hk2', pageRange: 'tr. 160–169', accentColor: '#0284C7' },
  { id: 'unit-13', code: 'Unit 13', titleEn: 'Appearance', titleVi: 'Ngoại hình', semester: 'hk2', pageRange: 'tr. 173–181', accentColor: '#EC4899' },
  { id: 'unit-14', code: 'Unit 14', titleEn: 'Daily Activities', titleVi: 'Các hoạt động hằng ngày', semester: 'hk2', pageRange: 'tr. 185–193', accentColor: '#7C3AED' },
  { id: 'unit-15', code: 'Unit 15', titleEn: "My Family's Weekends", titleVi: 'Cuối tuần của gia đình em', semester: 'hk2', pageRange: 'tr. 196–200', accentColor: '#0D9488' },
  { id: 'review-3', code: 'Review 3', titleEn: 'Review 3 (Units 11–15)', titleVi: 'Ôn tập Tổng hợp 3 (Unit 11–15)', semester: 'hk2', isReview: true, pageRange: 'tr. 200–205', accentColor: '#F59E0B' },
  { id: 'unit-16', code: 'Unit 16', titleEn: 'Weather', titleVi: 'Thời tiết', semester: 'hk2', pageRange: 'tr. 209–217', accentColor: '#0EA5E9' },
  { id: 'unit-17', code: 'Unit 17', titleEn: 'In the City', titleVi: 'Trong thành phố', semester: 'hk2', pageRange: 'tr. 220–227', accentColor: '#4F46E5' },
  { id: 'unit-18', code: 'Unit 18', titleEn: 'At the Shopping Centre', titleVi: 'Tại trung tâm mua sắm', semester: 'hk2', pageRange: 'tr. 230–239', accentColor: '#E11D48' },
  { id: 'unit-19', code: 'Unit 19', titleEn: 'The Animal World', titleVi: 'Thế giới động vật', semester: 'hk2', pageRange: 'tr. 242–251', accentColor: '#16A34A' },
  { id: 'unit-20', code: 'Unit 20', titleEn: 'At Summer Camp', titleVi: 'Tại trại hè', semester: 'hk2', pageRange: 'tr. 254–262', accentColor: '#EA580C' },
  { id: 'review-4', code: 'Review 4', titleEn: 'Review 4 (Units 16–20)', titleVi: 'Ôn tập Tổng hợp 4 (Unit 16–20)', semester: 'hk2', isReview: true, pageRange: 'tr. 264–270', accentColor: '#F59E0B' },
];

export const WORKBOOK_UNIT_MAP: Record<string, WorkbookUnitMeta> = Object.fromEntries(
  WORKBOOK_UNITS.map((u) => [u.id, u])
);

export const G5_WORKBOOK_UNITS: WorkbookUnitMeta[] = [
  // Học kỳ 1 (Tập 1 — Tiếng Anh 5 Global Success)
  { id: 'g5-starter', code: 'Starter', titleEn: 'Back to School', titleVi: 'Khởi động – Trở lại trường', semester: 'hk1', pageRange: 'tr. 7–9', accentColor: '#0EA5E9' },
  { id: 'g5-unit-1', code: 'Unit 1', titleEn: 'All about me!', titleVi: 'Tất tần tật về mình!', semester: 'hk1', pageRange: 'tr. 10–15', accentColor: '#0284C7' },
  { id: 'g5-unit-2', code: 'Unit 2', titleEn: 'Our homes', titleVi: 'Ngôi nhà của chúng mình', semester: 'hk1', pageRange: 'tr. 16–21', accentColor: '#2563EB' },
  { id: 'g5-unit-3', code: 'Unit 3', titleEn: 'My foreign friends', titleVi: 'Những người bạn nước ngoài', semester: 'hk1', pageRange: 'tr. 22–27', accentColor: '#7C3AED' },
  { id: 'g5-unit-4', code: 'Unit 4', titleEn: 'Our free-time activities', titleVi: 'Hoạt động thời gian rảnh', semester: 'hk1', pageRange: 'tr. 28–33', accentColor: '#EC4899' },
  { id: 'g5-unit-5', code: 'Unit 5', titleEn: 'My future job', titleVi: 'Nghề nghiệp tương lai', semester: 'hk1', pageRange: 'tr. 34–39', accentColor: '#10B981' },
  { id: 'g5-review-1', code: 'Review 1', titleEn: 'Review 1 (Units 1–5)', titleVi: 'Ôn tập Tổng hợp 1 (Unit 1–5)', semester: 'hk1', isReview: true, pageRange: 'tr. 40–43', accentColor: '#F59E0B' },
  { id: 'g5-unit-6', code: 'Unit 6', titleEn: 'Our school rooms', titleVi: 'Các phòng học ở trường', semester: 'hk1', pageRange: 'tr. 44–49', accentColor: '#0D9488' },
  { id: 'g5-unit-7', code: 'Unit 7', titleEn: 'Our favourite school activities', titleVi: 'Hoạt động yêu thích ở trường', semester: 'hk1', pageRange: 'tr. 50–55', accentColor: '#4F46E5' },
  { id: 'g5-unit-8', code: 'Unit 8', titleEn: 'In our classroom', titleVi: 'Trong lớp học của chúng mình', semester: 'hk1', pageRange: 'tr. 56–61', accentColor: '#D97706' },
  { id: 'g5-unit-9', code: 'Unit 9', titleEn: 'Our outdoor activities', titleVi: 'Hoạt động ngoài trời', semester: 'hk1', pageRange: 'tr. 62–67', accentColor: '#EA580C' },
  { id: 'g5-unit-10', code: 'Unit 10', titleEn: 'Our school trip', titleVi: 'Chuyến dã ngoại của trường', semester: 'hk1', pageRange: 'tr. 68–73', accentColor: '#0891B2' },
  { id: 'g5-review-2', code: 'Review 2', titleEn: 'Review 2 (Units 6–10)', titleVi: 'Ôn tập Tổng hợp 2 (Unit 6–10)', semester: 'hk1', isReview: true, pageRange: 'tr. 74–77', accentColor: '#F59E0B' },

  // Học kỳ 2 (Tập 2 — Tiếng Anh 5 Global Success)
  { id: 'g5-unit-11', code: 'Unit 11', titleEn: 'Family time', titleVi: 'Thời gian bên gia đình', semester: 'hk2', pageRange: 'tr. 6–11', accentColor: '#0EA5E9' },
  { id: 'g5-unit-12', code: 'Unit 12', titleEn: 'Our Tet holiday', titleVi: 'Ngày Tết của chúng mình', semester: 'hk2', pageRange: 'tr. 12–17', accentColor: '#DC2626' },
  { id: 'g5-unit-13', code: 'Unit 13', titleEn: 'Our special days', titleVi: 'Những ngày đặc biệt', semester: 'hk2', pageRange: 'tr. 18–23', accentColor: '#EC4899' },
  { id: 'g5-unit-14', code: 'Unit 14', titleEn: 'Staying healthy', titleVi: 'Giữ gìn sức khỏe', semester: 'hk2', pageRange: 'tr. 24–29', accentColor: '#16A34A' },
  { id: 'g5-unit-15', code: 'Unit 15', titleEn: 'Our health', titleVi: 'Sức khỏe của chúng mình', semester: 'hk2', pageRange: 'tr. 30–35', accentColor: '#0284C7' },
  { id: 'g5-review-3', code: 'Review 3', titleEn: 'Review 3 (Units 11–15)', titleVi: 'Ôn tập Tổng hợp 3 (Unit 11–15)', semester: 'hk2', isReview: true, pageRange: 'tr. 36–39', accentColor: '#F59E0B' },
  { id: 'g5-unit-16', code: 'Unit 16', titleEn: 'Seasons and the weather', titleVi: 'Các mùa và thời tiết', semester: 'hk2', pageRange: 'tr. 40–45', accentColor: '#0EA5E9' },
  { id: 'g5-unit-17', code: 'Unit 17', titleEn: 'Stories for children', titleVi: 'Truyện hay cho thiếu nhi', semester: 'hk2', pageRange: 'tr. 46–51', accentColor: '#7C3AED' },
  { id: 'g5-unit-18', code: 'Unit 18', titleEn: 'Means of transport', titleVi: 'Phương tiện giao thông', semester: 'hk2', pageRange: 'tr. 52–57', accentColor: '#4F46E5' },
  { id: 'g5-unit-19', code: 'Unit 19', titleEn: 'Places of interest', titleVi: 'Danh lam thắng cảnh', semester: 'hk2', pageRange: 'tr. 58–63', accentColor: '#0D9488' },
  { id: 'g5-unit-20', code: 'Unit 20', titleEn: 'Our summer holidays', titleVi: 'Kỳ nghỉ hè của chúng mình', semester: 'hk2', pageRange: 'tr. 64–69', accentColor: '#EA580C' },
  { id: 'g5-review-4', code: 'Review 4', titleEn: 'Review 4 (Units 16–20)', titleVi: 'Ôn tập Tổng hợp 4 (Unit 16–20)', semester: 'hk2', isReview: true, pageRange: 'tr. 70–73', accentColor: '#F59E0B' },
];

export const G5_WORKBOOK_UNIT_MAP: Record<string, WorkbookUnitMeta> = Object.fromEntries(
  G5_WORKBOOK_UNITS.map((u) => [u.id, u])
);

const G5_UNIT_MAP = Object.fromEntries(GRADE_5_UNITS.map((u) => [u.id, u]));

export function getUnitDisplayLabel(unitId: string): string {
  if (unitId === 'review') return 'Review tổng hợp HK1 (Đề cương)';
  const g5Wb = G5_WORKBOOK_UNIT_MAP[unitId];
  if (g5Wb) return `Lớp 5 · ${g5Wb.code}: ${g5Wb.titleEn}`;
  const g5Meta = G5_UNIT_MAP[unitId];
  if (g5Meta) return `Lớp 5 · Unit ${g5Meta.number}: ${g5Meta.title}`;
  const meta = WORKBOOK_UNIT_MAP[unitId];
  if (meta) return `${meta.code}: ${meta.titleEn}`;
  return unitId;
}

export function getUnitShortLabel(unitId: string): string {
  if (unitId === 'review') return 'Review HK1';
  const g5Wb = G5_WORKBOOK_UNIT_MAP[unitId];
  if (g5Wb) return `L5 · ${g5Wb.code}`;
  const g5Meta = G5_UNIT_MAP[unitId];
  if (g5Meta) return `L5 · Unit ${g5Meta.number}`;
  const meta = WORKBOOK_UNIT_MAP[unitId];
  return meta ? meta.code : unitId;
}
