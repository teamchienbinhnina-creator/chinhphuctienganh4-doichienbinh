import type { QuestionAttempt, QuestionType } from '../types/curriculum';

export type SkillGroupId =
  | 'all'
  | 'vocab'
  | 'grammar'
  | 'reading-listening'
  | 'visual-time'
  | 'mistakes';

export type SemesterFilter = 'all' | 'hk1' | 'hk2';
export type DifficultyFilter = 'all' | 1 | 2 | 3;
export type SkillSortMode = 'default' | 'weakest' | 'mistakes';
export type SkillPracticeMode = 'practice' | 'timed';

export type SkillIconKey =
  | 'headphones'
  | 'check-square'
  | 'list-checks'
  | 'puzzle'
  | 'clock'
  | 'type'
  | 'languages'
  | 'book-open'
  | 'image'
  | 'sparkles'
  | 'git-compare'
  | 'layers'
  | 'edit'
  | 'grid'
  | 'be-verb';

export interface SkillCategoryDef {
  id: string;
  group: Exclude<SkillGroupId, 'all' | 'mistakes'>;
  titleVi: string;
  /** Hiển thị riêng cho nguồn Đề cương HK1 Lớp 4 */
  officialPartsVi?: string;
  descriptionVi: string;
  types: QuestionType[];
  iconKey: SkillIconKey;
  accent: string;
  includeReview?: boolean;
  extendedOnly?: boolean;
  allowShuffle: boolean;
  /** Số phút khuyến nghị cho 10 câu ở chế độ Thử thách bấm giờ */
  recommendedMinutesPer10: number;
  /** 3 mẹo làm bài ngắn gọn theo chuẩn học sinh tiểu học (Lớp 4–5) */
  tipsVi: string[];
  /** Ví dụ minh họa ngắn gọn dễ nhớ */
  exampleCueVi: string;
}

export const SKILL_GROUP_TABS: Array<{ id: Exclude<SkillGroupId, 'mistakes'>; label: string }> = [
  { id: 'all', label: 'Tất cả dạng' },
  { id: 'vocab', label: 'Từ vựng & Chính tả' },
  { id: 'grammar', label: 'Ngữ pháp & Câu' },
  { id: 'reading-listening', label: 'Đọc & Nghe' },
  { id: 'visual-time', label: 'Đồng hồ & Tranh' },
];

export const SKILL_CATEGORIES: SkillCategoryDef[] = [
  {
    id: 'listening-skills',
    group: 'reading-listening',
    titleVi: 'Luyện Nghe & Chép chính tả',
    descriptionVi: 'Nghe giọng đọc chuẩn (1x / 0.78x) để chọn đáp án, đánh số tranh hoặc điền từ nghe được.',
    types: ['ListeningChoice', 'ListeningDictation', 'ListeningNumbering'],
    iconKey: 'headphones',
    accent: 'from-[#9333EA] to-[#6B21A8]',
    extendedOnly: true,
    allowShuffle: true,
    recommendedMinutesPer10: 9,
    tipsVi: [
      'Đọc lướt đáp án hoặc quan sát kỹ tranh trước khi bấm nút Nghe để biết mình cần bắt từ khóa gì.',
      'Nghe lần 1 ở tốc độ chuẩn (1x) để nắm ý chính, rồi nghe lại lần 2 ở tốc độ chậm (0.78x) để chốt chi tiết.',
      'Chú ý các từ dễ nhầm như âm cuối /s/, /ed/, con số (thirteen vs thirty) và từ chỉ nơi chốn.',
    ],
    exampleCueVi: 'Mẹo nhỏ: Nếu câu hỏi có "Where...?" hãy tập trung nghe địa điểm; "When...?" tập trung nghe thứ/giờ.',
  },
  {
    id: 'multiple-choice',
    group: 'grammar',
    titleVi: 'Trắc nghiệm & Từ khác loại',
    officialPartsVi: 'Phần 7, 9, 25',
    descriptionVi: 'Chọn đáp án đúng theo ngữ cảnh giao tiếp, mẫu câu và tìm từ khác nhóm chủ đề.',
    types: ['MultipleChoice', 'MultipleAcceptedChoice'],
    iconKey: 'check-square',
    accent: 'from-[#0EA5E9] to-[#0369A1]',
    allowShuffle: true,
    recommendedMinutesPer10: 6,
    tipsVi: [
      'Đọc hết cả câu trước và câu sau chỗ trống để nhận ra dấu hiệu thì (now, yesterday, every day, tomorrow).',
      'Dùng phương pháp loại trừ: gạch ngay các đáp án sai ngữ pháp hoặc sai chủ ngữ số ít/số nhiều.',
      'Với câu Tìm từ khác loại, hãy thử phân nhóm 3 từ giống nhau (cùng môn học, cùng quốc gia, cùng động từ...).',
    ],
    exampleCueVi: 'Ví dụ: "She ___ to school every day." → Chủ ngữ She (số ít) + every day → chọn "goes".',
  },
  {
    id: 'word-reorder',
    group: 'grammar',
    titleVi: 'Sắp xếp từ thành câu',
    officialPartsVi: 'Phần 2, 13, 14',
    descriptionVi: 'Ghép các thẻ từ thành câu hỏi và câu trả lời đúng trật tự ngữ pháp tiếng Anh.',
    types: ['WordReorder'],
    iconKey: 'list-checks',
    accent: 'from-[#7C3AED] to-[#5B21B6]',
    allowShuffle: true,
    recommendedMinutesPer10: 8,
    tipsVi: [
      'Tìm ngay từ viết hoa (đầu câu) và từ có dấu chấm hoặc dấu chấm hỏi (cuối câu) để đặt cố định trước.',
      'Câu khẳng định đi theo khung: Chủ ngữ + Động từ + Tân ngữ + Nơi chốn + Thời gian.',
      'Câu hỏi có từ để hỏi đi theo khung: What/Where/When/How + do/does/did/is/are/can + Chủ ngữ + Động từ?',
    ],
    exampleCueVi: 'Khung vàng: [What time] + [do] + [you] + [get up] + [in the morning?]',
  },
  {
    id: 'letter-reorder',
    group: 'vocab',
    titleVi: 'Ghép chữ cái thành từ',
    officialPartsVi: 'Phần 1, 19',
    descriptionVi: 'Nhấn chọn các chữ cái theo đúng thứ tự để viết chuẩn chính tả từ vựng trọng tâm.',
    types: ['LetterReorder'],
    iconKey: 'puzzle',
    accent: 'from-[#FB923C] to-[#EA580C]',
    allowShuffle: true,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Đọc nghĩa tiếng Việt hoặc nhìn hình gợi ý để gọi tên từ tiếng Anh trong đầu trước khi ghép.',
      'Đọc nhẩm từng âm tiết rồi ghép theo cụm âm quen thuộc (như -ing, -tion, -er, ch-, sh-, th-).',
      'Ghép xong hãy đếm lại số chữ cái và đọc to từ lên để chắc chắn không bị đảo ngược 2 chữ cạnh nhau.',
    ],
    exampleCueVi: 'Ví dụ: nghe âm "ba-na-na" hoặc "swim-ming" sẽ tránh sót chữ m kép.',
  },
  {
    id: 'clock-skills',
    group: 'visual-time',
    titleVi: 'Đọc giờ & Kéo kim đồng hồ',
    officialPartsVi: 'Phần 4, 5',
    descriptionVi: 'Xem đồng hồ viết giờ bằng tiếng Anh và kéo xoay kim giờ, kim phút đúng thời gian.',
    types: ['ClockReading', 'ClockSetting'],
    iconKey: 'clock',
    accent: 'from-[#38BDF8] to-[#0284C7]',
    allowShuffle: true,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Phân biệt thật kỹ: kim NGẮN chỉ giờ, kim DÀI chỉ phút (mỗi số lớn cách nhau 5 phút).',
      'Giờ đúng (kim dài chỉ số 12) dùng "o’clock"; giờ lẻ đọc số giờ trước rồi đến số phút (six thirty = 6:30).',
      'Kiểm tra kỹ giờ hơn 30 phút (ví dụ 6:45 là six forty-five), kim ngắn nằm gần số tiếp theo nhưng vẫn là 6 giờ.',
    ],
    exampleCueVi: 'Nhớ nhanh: 7:00 → seven o’clock · 7:15 → seven fifteen · 7:30 → seven thirty.',
  },
  {
    id: 'fill-missing',
    group: 'vocab',
    titleVi: 'Điền chữ cái & Điền từ ngắn',
    officialPartsVi: 'Phần 6, 8, 23',
    descriptionVi: 'Điền chữ cái còn thiếu trong từ vựng và điền động từ ngắn (was/were, do/does...) theo ngữ cảnh.',
    types: ['FillMissingLetters', 'FillBlank'],
    iconKey: 'type',
    accent: 'from-[#22C55E] to-[#15803D]',
    allowShuffle: true,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Với bài điền chữ cái: đếm đúng số ô trống còn thiếu và kiểm tra các nguyên âm a, e, i, o, u.',
      'Với bài điền was / were: I, He, She, It, danh từ số ít đi với "was"; You, We, They, số nhiều đi với "were".',
      'Kiểm tra kỹ chính tả trước khi bấm Kiểm tra, tránh gõ thừa dấu cách ở đầu hoặc cuối từ.',
    ],
    exampleCueVi: 'Mẹo nhớ: "He/She/It/I → was" · "You/We/They → were".',
  },
  {
    id: 'translation',
    group: 'grammar',
    titleVi: 'Dịch câu sang Tiếng Anh',
    officialPartsVi: 'Phần 3',
    descriptionVi: 'Tập viết câu tiếng Anh tự nhiên theo mẫu câu SGK, chấp nhận cả dạng viết tắt chuẩn.',
    types: ['Translation'],
    iconKey: 'languages',
    accent: 'from-[#EC4899] to-[#BE185D]',
    allowShuffle: true,
    recommendedMinutesPer10: 10,
    tipsVi: [
      'Xác định mẫu câu chuẩn trong SGK trước (hỏi giờ, hỏi nghề nghiệp, hỏi hoạt động cuối tuần...) thay vì dịch từng chữ.',
      'Đừng quên động từ "to be" (am/is/are) trước tính từ hoặc danh từ (ví dụ: She is tall, không viết She tall).',
      'Kiểm tra chữ viết hoa đầu câu, viết hoa tên riêng/thứ/tháng và dấu câu cuối cùng.',
    ],
    exampleCueVi: 'Ví dụ: "Bạn thích môn gì?" → "What subjects do you like?" (chú ý có trợ động từ "do").',
  },
  {
    id: 'reading-all',
    group: 'reading-listening',
    titleVi: 'Đọc hiểu & Điền đoạn văn',
    officialPartsVi: 'Phần 11, 16, 17',
    descriptionVi: 'Đọc đoạn văn ngắn để trả lời câu hỏi, điền từ vào chỗ trống và chọn Đúng/Sai.',
    types: ['ReadingComprehension', 'ReadingTrueFalse', 'MultipleBlanks'],
    iconKey: 'book-open',
    accent: 'from-[#14B8A6] to-[#0F766E]',
    allowShuffle: false,
    recommendedMinutesPer10: 10,
    tipsVi: [
      'Đọc câu hỏi trước để gạch từ khóa (tên nhân vật, ngày trong tuần, môn học, địa điểm) rồi quay lại dò đúng dòng đó trong bài.',
      'Với câu Đúng/Sai (True/False), đối chiếu từng chi tiết nhỏ như số lượng, phủ định (not/never) và tên người.',
      'Với bài điền đoạn văn, xem từ đứng ngay trước và sau ô trống để biết cần điền danh từ, động từ hay giới từ.',
    ],
    exampleCueVi: 'Mẹo hay: Không đoán theo cảm tính — câu trả lời luôn nằm rõ ràng trong đoạn văn!',
  },
  {
    id: 'image-tasks',
    group: 'visual-time',
    titleVi: 'Xem tranh điền từ & Đúng/Sai',
    officialPartsVi: 'Phần 10, 24',
    descriptionVi: 'Quan sát kỹ tranh minh họa để hoàn thành câu hoặc chọn Đúng (✓) / Sai (×).',
    types: ['ImageCompletion', 'TrueFalse'],
    iconKey: 'image',
    accent: 'from-[#06B6D4] to-[#0E7490]',
    allowShuffle: true,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Bấm phóng to tranh nếu cần để quan sát rõ số lượng đồ vật, vị trí (in/on/under/behind) và hành động của nhân vật.',
      'Đọc kỹ câu tiếng Anh rồi so từng chi tiết với tranh: đúng người chưa, đúng hoạt động chưa, đúng số ít/số nhiều chưa?',
      'Khi điền từ theo tranh, nhớ kiểm tra xem trước ô trống có "a/an" (số ít) hay số đếm từ 2 trở lên (thêm s/es).',
    ],
    exampleCueVi: 'Ví dụ: Thấy 2 bạn đang bơi → chú ý "They are swimming" thay vì "He is swimming".',
  },
  {
    id: 'wordbank-form',
    group: 'vocab',
    titleVi: 'Điền từ cho sẵn & Chia danh từ',
    officialPartsVi: 'Phần 18, 21',
    descriptionVi: 'Chọn từ thích hợp trong khung điền vào câu và chia danh từ số ít / số nhiều chuẩn.',
    types: ['WordBankCompletion', 'WordForm'],
    iconKey: 'sparkles',
    accent: 'from-[#8B5CF6] to-[#6D28D9]',
    allowShuffle: false,
    recommendedMinutesPer10: 8,
    tipsVi: [
      'Đọc nghĩa hết các từ trong khung trước, câu nào dễ nhất thì làm trước để thu hẹp lựa chọn cho câu khó.',
      'Nhớ quy tắc số nhiều: thêm -es sau từ kết thúc bằng s, x, ch, sh, o (boxes, watches); đổi y → ies (families).',
      'Chú ý các danh từ bất quy tắc quen thuộc: child → children, tooth → teeth, foot → feet, mouse → mice.',
    ],
    exampleCueVi: 'Gợi ý: Sau "many / some / two / three" thường là danh từ số nhiều.',
  },
  {
    id: 'matching',
    group: 'grammar',
    titleVi: 'Đọc và nối cặp câu / hình ảnh',
    officialPartsVi: 'Phần 12 · Mở rộng',
    descriptionVi: 'Nối câu hỏi với câu trả lời tương ứng hoặc nối từ vựng với tranh minh họa, chấm từng cặp.',
    types: ['Matching'],
    iconKey: 'git-compare',
    accent: 'from-[#F59E0B] to-[#D97706]',
    allowShuffle: false,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Bắt cặp theo từ để hỏi: What time → trả lời giờ; Where → trả lời địa điểm; How often → trả lời tần suất; Why → Because.',
      'Kiểm tra đại từ nhân xưng khớp nhau: hỏi "she" → trả lời "she"; hỏi "they" → trả lời "they"; hỏi "you" → trả lời "I/We".',
      'Nối những cặp chắc chắn 100% trước để các cặp còn lại dễ nhận ra hơn.',
    ],
    exampleCueVi: 'Ví dụ: "Can you swim?" (câu hỏi Yes/No) → nối ngay với "Yes, I can." hoặc "No, I can’t."',
  },
  {
    id: 'column-sort-highlight',
    group: 'vocab',
    titleVi: 'Phân loại âm/từ & Nhận diện từ',
    descriptionVi: 'Phân loại từ theo nhóm phát âm, trọng âm, chủ điểm và chạm chọn đúng từ khóa trong câu.',
    types: ['ColumnSort', 'WordHighlight'],
    iconKey: 'layers',
    accent: 'from-[#0D9488] to-[#0F766E]',
    extendedOnly: true,
    allowShuffle: true,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Đọc tên các cột phân loại trước, sau đó đọc nhẩm từng từ lên để nghe rõ âm hoặc trọng âm rơi vào âm tiết nào.',
      'Với bài trọng âm, đọc chậm từng âm tiết và xem âm nào đọc mạnh, cao hơn (ví dụ: VI-et-nam hay en-JOY).',
      'Với bài chạm chọn từ trong câu, đọc kỹ yêu cầu đề bài xem cần tìm danh từ, động từ hay từ chỉ thời gian.',
    ],
    exampleCueVi: 'Mẹo nhanh: Đọc to thành tiếng giúp tai nghe rõ âm giống và khác nhau hơn đọc thầm!',
  },
  {
    id: 'error-correction',
    group: 'grammar',
    titleVi: 'Tìm và sửa lỗi sai',
    officialPartsVi: 'Phần 20',
    descriptionVi: 'Chạm vào từ viết sai ngữ pháp/chính tả trong câu rồi gõ từ đúng hoặc bỏ từ thừa.',
    types: ['ErrorCorrection'],
    iconKey: 'edit',
    accent: 'from-[#F43F5E] to-[#BE123C]',
    allowShuffle: true,
    recommendedMinutesPer10: 9,
    tipsVi: [
      'Kiểm tra 4 "điểm nóng" hay sai nhất ở tiểu học: động từ to be (am/is/are, was/were), chia s/es, giới từ (in/on/at), và từ sau can/like.',
      'Sau "can / can’t / don’t / doesn’t / didn’t" động từ luôn phải giữ nguyên mẫu (không thêm s hay ing).',
      'Sau "like / love / enjoy" động từ thường thêm -ing (ví dụ: I like swimming).',
    ],
    exampleCueVi: 'Ví dụ: "She can swims very fast." → Sửa "swims" thành "swim".',
  },
  {
    id: 'image-numbering-review',
    group: 'visual-time',
    titleVi: 'Ghép số vào 16 tranh',
    officialPartsVi: 'Phần 22 · Tự đối chiếu',
    descriptionVi: 'Đánh số thứ tự 1–16 vào 16 bức tranh từ vựng quen thuộc để tự kiểm tra trí nhớ.',
    types: ['ImageNumbering'],
    iconKey: 'grid',
    accent: 'from-[#F97316] to-[#C2410C]',
    includeReview: true,
    allowShuffle: false,
    recommendedMinutesPer10: 8,
    tipsVi: [
      'Quét nhanh toàn bộ danh sách từ 1–16 và điền trước những bức tranh em nhận ra ngay lập tức.',
      'Gạch nhẩm những số đã dùng để tránh đánh trùng số cho 2 bức tranh khác nhau.',
      'Sau khi hoàn thành, tự đọc to tên tiếng Anh từng tranh để ghi nhớ lâu gấp đôi.',
    ],
    exampleCueVi: 'Làm nhóm tranh quen thuộc trước sẽ giúp các tranh còn lại tự động lộ ra rất nhanh!',
  },
  {
    id: 'part15-self-review',
    group: 'grammar',
    titleVi: 'Điền is / isn’t / are / aren’t',
    officialPartsVi: 'Phần 15 · Tự đối chiếu',
    descriptionVi: 'Luyện chia động từ to be khẳng định và phủ định (số ít / số nhiều) theo tranh minh họa.',
    types: ['MultipleBlanks'],
    iconKey: 'be-verb',
    accent: 'from-[#64748B] to-[#334155]',
    includeReview: true,
    allowShuffle: false,
    recommendedMinutesPer10: 7,
    tipsVi: [
      'Nhìn chủ ngữ trước: 1 người/1 vật (a/an/he/she/it/there + 1 vật) dùng "is / isn’t"; từ 2 trở lên dùng "are / aren’t".',
      'Quan sát tranh xem sự vật có đúng như câu nói không để chọn khẳng định (is/are) hay phủ định (isn’t/aren’t).',
      'Viết đúng dấu nháy đơn trong isn’t / aren’t (hoặc is not / are not).',
    ],
    exampleCueVi: 'Mẹo nhanh: 1 vật → is / isn’t · Từ 2 vật trở lên → are / aren’t.',
  },
];

export type MasteryTier = 'new' | 'weak' | 'growing' | 'proficient' | 'master';

export interface SkillCategoryStats {
  ids: string[];
  totalCount: number;
  uniqueCorrectCount: number;
  coveragePct: number;
  attemptsTotal: number;
  attemptsCorrect: number;
  accuracyPct: number | null;
  mistakeIds: string[];
  dueSrsIds: string[];
  tier: MasteryTier;
  tierLabelVi: string;
  priorityScore: number;
}

/**
 * Checks whether a Unit ID belongs to Semester 1 (Unit 1–10, Review 1–2)
 * or Semester 2 (Unit 11–20, Review 3–4) for both Grade 4 and Grade 5.
 */
export function isUnitInSemester(unitId: string, semester: SemesterFilter): boolean {
  if (semester === 'all') return true;
  if (!unitId) return true;

  const normalized = unitId.toLowerCase();
  if (normalized === 'review' || normalized === 'g5-review') {
    return true;
  }

  const reviewMatch = normalized.match(/review-(\d+)/);
  if (reviewMatch) {
    const num = Number(reviewMatch[1]);
    return semester === 'hk1' ? num <= 2 : num >= 3;
  }

  const unitMatch = normalized.match(/unit-(\d+)/);
  if (unitMatch) {
    const num = Number(unitMatch[1]);
    return semester === 'hk1' ? num >= 1 && num <= 10 : num >= 11;
  }

  return true;
}

export function computeTimedMinutes(questionCount: number, minutesPer10: number): number {
  if (questionCount <= 0) return 5;
  const raw = Math.ceil((questionCount / 10) * minutesPer10);
  return Math.max(4, Math.min(45, raw));
}

export function computeCategoryMastery(
  ids: string[],
  attemptsByQuestionId: Map<string, QuestionAttempt[]>,
  correctIdSet: Set<string>,
  unresolvedMistakeSet: Set<string>,
  dueSrsIdSet: Set<string>,
): SkillCategoryStats {
  const totalCount = ids.length;
  let uniqueCorrectCount = 0;
  let attemptsTotal = 0;
  let attemptsCorrect = 0;
  const mistakeIds: string[] = [];
  const dueSrsIds: string[] = [];

  for (const id of ids) {
    if (correctIdSet.has(id)) uniqueCorrectCount += 1;
    if (unresolvedMistakeSet.has(id)) mistakeIds.push(id);
    if (dueSrsIdSet.has(id)) dueSrsIds.push(id);

    const qAttempts = attemptsByQuestionId.get(id);
    if (qAttempts && qAttempts.length > 0) {
      attemptsTotal += qAttempts.length;
      for (const a of qAttempts) {
        if (a.isCorrect) attemptsCorrect += 1;
      }
    }
  }

  const coveragePct = totalCount > 0 ? Math.round((uniqueCorrectCount / totalCount) * 100) : 0;
  const accuracyPct =
    attemptsTotal > 0 ? Math.round((attemptsCorrect / attemptsTotal) * 100) : null;

  let tier: MasteryTier;
  let tierLabelVi: string;

  if (attemptsTotal === 0 && uniqueCorrectCount === 0) {
    tier = 'new';
    tierLabelVi = 'Chưa luyện';
  } else if ((accuracyPct !== null && accuracyPct < 65) || mistakeIds.length >= 3) {
    tier = 'weak';
    tierLabelVi = 'Cần rèn thêm';
  } else if (
    (accuracyPct === null || accuracyPct >= 90) &&
    coveragePct >= 85 &&
    mistakeIds.length === 0
  ) {
    tier = 'master';
    tierLabelVi = 'Siêu sao';
  } else if ((accuracyPct === null || accuracyPct >= 80) && coveragePct >= 45 && mistakeIds.length <= 1) {
    tier = 'proficient';
    tierLabelVi = 'Thành thạo';
  } else {
    tier = 'growing';
    tierLabelVi = 'Đang tiến bộ';
  }

  // Higher priorityScore = stronger recommendation to practice next
  let priorityScore = 0;
  if (totalCount > 0) {
    priorityScore += mistakeIds.length * 24;
    priorityScore += dueSrsIds.length * 16;
    if (accuracyPct !== null) {
      priorityScore += Math.max(0, 92 - accuracyPct) * 1.4;
    } else {
      // Unpracticed category gets gentle baseline priority below real weak spots
      priorityScore += 14;
    }
    if (tier === 'master') {
      priorityScore = Math.max(0, priorityScore - 30);
    }
  }

  return {
    ids,
    totalCount,
    uniqueCorrectCount,
    coveragePct,
    attemptsTotal,
    attemptsCorrect,
    accuracyPct,
    mistakeIds,
    dueSrsIds,
    tier,
    tierLabelVi,
    priorityScore,
  };
}
