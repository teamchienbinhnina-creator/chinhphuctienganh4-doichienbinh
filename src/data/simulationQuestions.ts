import type { QuestionItem } from '../types/curriculum';

// ============================================================
// 5. TIMETABLE BUILDER DATA (Unit 7 – Our Timetables)
// ============================================================
export type DayKey = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri';

export interface SubjectTileDef {
  id: string;
  labelEn: string;
  labelVi: string;
  color: string;
  short: string;
}

export const TIMETABLE_SUBJECTS: SubjectTileDef[] = [
  { id: 'maths', labelEn: 'Maths', labelVi: 'Toán', color: '#0284C7', short: 'MA' },
  { id: 'vietnamese', labelEn: 'Vietnamese', labelVi: 'Tiếng Việt', color: '#EA580C', short: 'VN' },
  { id: 'english', labelEn: 'English', labelVi: 'Tiếng Anh', color: '#7C3AED', short: 'EN' },
  { id: 'science', labelEn: 'Science', labelVi: 'Khoa học', color: '#16A34A', short: 'SC' },
  { id: 'art', labelEn: 'Art', labelVi: 'Mỹ thuật', color: '#EC4899', short: 'AR' },
  { id: 'music', labelEn: 'Music', labelVi: 'Âm nhạc', color: '#D97706', short: 'MU' },
  { id: 'it', labelEn: 'IT', labelVi: 'Tin học', color: '#0891B2', short: 'IT' },
  { id: 'pe', labelEn: 'PE', labelVi: 'Thể dục', color: '#65A30D', short: 'PE' },
  { id: 'history', labelEn: 'History & Geography', labelVi: 'Lịch sử & Địa lý', color: '#9333EA', short: 'HG' },
];

export interface TimetableMission {
  id: string;
  titleVi: string;
  studentName: string;
  cluesEn: string[];
  /** Target subjects mapped to Mon..Fri */
  targetSlots: Record<DayKey, string>;
  availableSubjectIds: string[];
  explanationVi: string;
  questionRecord: QuestionItem;
}

export const TIMETABLE_MISSIONS: TimetableMission[] = [
  {
    id: 'sim-tt-01',
    titleVi: 'Nhiệm vụ 1: Thời khóa biểu buổi sáng của Minh',
    studentName: 'Minh',
    cluesEn: [
      'I have maths on Monday.',
      'I have English on Tuesday.',
      'I have science on Wednesday.',
      'I have art on Thursday.',
      'I have music on Friday.',
    ],
    targetSlots: {
      Mon: 'maths',
      Tue: 'english',
      Wed: 'science',
      Thu: 'art',
      Fri: 'music',
    },
    availableSubjectIds: ['maths', 'english', 'science', 'art', 'music', 'pe'],
    explanationVi:
      'Theo gợi ý: Monday → Maths, Tuesday → English, Wednesday → Science, Thursday → Art, Friday → Music.',
    questionRecord: {
      id: 'sim-tt-01',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 52,
      originalPart: 0,
      originalQuestionNumber: 901,
      rawSource: 'Interactive Lab Timetable Builder Mission 1 (Unit 7)',
      unitId: 'unit-7',
      skillId: 'reading',
      questionType: 'Matching',
      difficulty: 1,
      instruction: 'Nối từng ngày trong tuần với đúng môn học của Minh (Unit 7).',
      questionText: 'Timetable Builder – Minh’s Morning Schedule (Mon–Fri):',
      matchingPairs: [
        { id: 'tt1-1', leftId: 'l1', leftText: '1. Monday', rightId: 'r1', rightText: 'Maths' },
        { id: 'tt1-2', leftId: 'l2', leftText: '2. Tuesday', rightId: 'r2', rightText: 'English' },
        { id: 'tt1-3', leftId: 'l3', leftText: '3. Wednesday', rightId: 'r3', rightText: 'Science' },
        { id: 'tt1-4', leftId: 'l4', leftText: '4. Thursday', rightId: 'r4', rightText: 'Art' },
        { id: 'tt1-5', leftId: 'l5', leftText: '5. Friday', rightId: 'r5', rightText: 'Music' },
      ],
      explanationVi: 'Monday → Maths; Tuesday → English; Wednesday → Science; Thursday → Art; Friday → Music.',
      grammarPoint: 'I have + subject + on + day',
      vocabularyTags: ['maths', 'English', 'science', 'art', 'music'],
      isExample: false,
      gradingPolicy: 'PER_PAIR',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-tt-02',
    titleVi: 'Nhiệm vụ 2: Lịch học kỹ năng lớp 4A của Lan',
    studentName: 'Lan',
    cluesEn: [
      'On Mondays, Lan has Vietnamese.',
      'She has IT on Tuesdays.',
      'She has history and geography on Wednesdays.',
      'On Thursdays, she has PE.',
      'On Fridays, she has English.',
    ],
    targetSlots: {
      Mon: 'vietnamese',
      Tue: 'it',
      Wed: 'history',
      Thu: 'pe',
      Fri: 'english',
    },
    availableSubjectIds: ['vietnamese', 'it', 'history', 'pe', 'english', 'music'],
    explanationVi:
      'Thứ 2: Vietnamese · Thứ 3: IT · Thứ 4: History & Geography · Thứ 5: PE · Thứ 6: English.',
    questionRecord: {
      id: 'sim-tt-02',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 55,
      originalPart: 0,
      originalQuestionNumber: 902,
      rawSource: 'Interactive Lab Timetable Builder Mission 2 (Unit 7)',
      unitId: 'unit-7',
      skillId: 'reading',
      questionType: 'Matching',
      difficulty: 2,
      instruction: 'Nối từng ngày trong tuần với môn học tương ứng của Lan.',
      questionText: 'Timetable Builder – Lan’s Schedule (Mon–Fri):',
      matchingPairs: [
        { id: 'tt2-1', leftId: 'l1', leftText: '1. Monday', rightId: 'r1', rightText: 'Vietnamese' },
        { id: 'tt2-2', leftId: 'l2', leftText: '2. Tuesday', rightId: 'r2', rightText: 'IT' },
        { id: 'tt2-3', leftId: 'l3', leftText: '3. Wednesday', rightId: 'r3', rightText: 'History & Geography' },
        { id: 'tt2-4', leftId: 'l4', leftText: '4. Thursday', rightId: 'r4', rightText: 'PE' },
        { id: 'tt2-5', leftId: 'l5', leftText: '5. Friday', rightId: 'r5', rightText: 'English' },
      ],
      explanationVi: 'Monday → Vietnamese; Tuesday → IT; Wednesday → History & Geography; Thursday → PE; Friday → English.',
      grammarPoint: 'She has + subject + on + days',
      vocabularyTags: ['Vietnamese', 'IT', 'history and geography', 'PE', 'English'],
      isExample: false,
      gradingPolicy: 'PER_PAIR',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-tt-03',
    titleVi: 'Nhiệm vụ 3: Suy luận thời khóa biểu của Ben',
    studentName: 'Ben',
    cluesEn: [
      'Ben has science on Monday and art on Friday.',
      'He has maths on the day after Monday (Tuesday).',
      'He has music on the day before Friday (Thursday).',
      'On Wednesday, he has IT in the computer room.',
    ],
    targetSlots: {
      Mon: 'science',
      Tue: 'maths',
      Wed: 'it',
      Thu: 'music',
      Fri: 'art',
    },
    availableSubjectIds: ['science', 'maths', 'it', 'music', 'art', 'vietnamese'],
    explanationVi:
      'Ngày sau Monday là Tuesday (Maths), ngày trước Friday là Thursday (Music), Wednesday là IT.',
    questionRecord: {
      id: 'sim-tt-03',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 54,
      originalPart: 0,
      originalQuestionNumber: 903,
      rawSource: 'Interactive Lab Timetable Builder Mission 3 (Unit 7)',
      unitId: 'unit-7',
      skillId: 'reading',
      questionType: 'Matching',
      difficulty: 3,
      instruction: 'Nối các ngày với môn học theo manh mối thời khóa biểu của Ben.',
      questionText: 'Timetable Builder – Ben’s Logic Schedule (Mon–Fri):',
      matchingPairs: [
        { id: 'tt3-1', leftId: 'l1', leftText: '1. Monday', rightId: 'r1', rightText: 'Science' },
        { id: 'tt3-2', leftId: 'l2', leftText: '2. Tuesday', rightId: 'r2', rightText: 'Maths' },
        { id: 'tt3-3', leftId: 'l3', leftText: '3. Wednesday', rightId: 'r3', rightText: 'IT' },
        { id: 'tt3-4', leftId: 'l4', leftText: '4. Thursday', rightId: 'r4', rightText: 'Music' },
        { id: 'tt3-5', leftId: 'l5', leftText: '5. Friday', rightId: 'r5', rightText: 'Art' },
      ],
      explanationVi: 'Monday → Science; Tuesday → Maths; Wednesday → IT; Thursday → Music; Friday → Art.',
      grammarPoint: 'Days of week sequence & school subjects',
      vocabularyTags: ['science', 'maths', 'IT', 'music', 'art'],
      isExample: false,
      gradingPolicy: 'PER_PAIR',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
];

// ============================================================
// 6. BIRTHDAY PARTY DATA (Unit 4 – My Birthday Party)
// ============================================================
export interface PartyItemDef {
  id: string;
  labelEn: string;
  labelVi: string;
  kind: 'food' | 'drink';
  color: string;
}

export const PARTY_MENU_ITEMS: PartyItemDef[] = [
  { id: 'chips', labelEn: 'chips', labelVi: 'khoai tây chiên', kind: 'food', color: '#F59E0B' },
  { id: 'grapes', labelEn: 'grapes', labelVi: 'nho tươi', kind: 'food', color: '#7C3AED' },
  { id: 'jam', labelEn: 'jam', labelVi: 'mứt trái cây', kind: 'food', color: '#EC4899' },
  { id: 'cake', labelEn: 'birthday cake', labelVi: 'bánh sinh nhật', kind: 'food', color: '#FB7185' },
  { id: 'water', labelEn: 'water', labelVi: 'nước lọc', kind: 'drink', color: '#0EA5E9' },
  { id: 'juice', labelEn: 'juice', labelVi: 'nước ép', kind: 'drink', color: '#F97316' },
  { id: 'lemonade', labelEn: 'lemonade', labelVi: 'nước chanh', kind: 'drink', color: '#EAB308' },
  { id: 'milk', labelEn: 'milk', labelVi: 'sữa tươi', kind: 'drink', color: '#38BDF8' },
];

export interface PartyOrderMission {
  id: string;
  guestName: string;
  birthdayMonth: string;
  dialoguePromptEn: string;
  targetItemIds: string[];
  followUpQuestionEn: string;
  explanationVi: string;
  questionRecord: QuestionItem;
}

export const PARTY_ORDER_MISSIONS: PartyOrderMission[] = [
  {
    id: 'sim-bp-01',
    guestName: 'Mai',
    birthdayMonth: 'January',
    dialoguePromptEn: 'Hi! I want some chips to eat and some lemonade to drink, please.',
    targetItemIds: ['chips', 'lemonade'],
    followUpQuestionEn: 'What does Mai want to eat and drink?',
    explanationVi: 'Mai nói: "I want some chips to eat and some lemonade to drink" → Khoai tây chiên (chips) và Nước chanh (lemonade).',
    questionRecord: {
      id: 'sim-bp-01',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 30,
      originalPart: 0,
      originalQuestionNumber: 904,
      rawSource: 'Interactive Lab Birthday Party Mission 1 (Unit 4)',
      unitId: 'unit-4',
      skillId: 'vocabulary',
      questionType: 'MultipleChoice',
      difficulty: 1,
      instruction: 'Chọn đúng món ăn và đồ uống Mai yêu cầu trong bữa tiệc sinh nhật.',
      questionText: 'Mai says: "I want some chips to eat and some lemonade to drink." What should you serve?',
      options: [
        { id: 'a', label: 'A', text: 'chips and lemonade' },
        { id: 'b', label: 'B', text: 'grapes and water' },
        { id: 'c', label: 'C', text: 'jam and milk' },
        { id: 'd', label: 'D', text: 'chips and juice' },
      ],
      correctOptionIds: ['a'],
      explanationVi: 'chips (khoai tây chiên) + lemonade (nước chanh).',
      grammarPoint: 'I want some + food/drink',
      vocabularyTags: ['chips', 'lemonade'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-bp-02',
    guestName: 'Bill',
    birthdayMonth: 'March',
    dialoguePromptEn: 'My birthday is in March! I want some grapes and some water, please.',
    targetItemIds: ['grapes', 'water'],
    followUpQuestionEn: 'Serve Bill the exact food and drink he asks for.',
    explanationVi: 'Bill muốn "some grapes" (nho) và "some water" (nước lọc).',
    questionRecord: {
      id: 'sim-bp-02',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 30,
      originalPart: 0,
      originalQuestionNumber: 905,
      rawSource: 'Interactive Lab Birthday Party Mission 2 (Unit 4)',
      unitId: 'unit-4',
      skillId: 'vocabulary',
      questionType: 'MultipleChoice',
      difficulty: 1,
      instruction: 'Chọn đúng món ăn và đồ uống Bill yêu cầu.',
      questionText: 'Bill says: "I want some grapes and some water, please." What should you serve?',
      options: [
        { id: 'a', label: 'A', text: 'jam and lemonade' },
        { id: 'b', label: 'B', text: 'grapes and water' },
        { id: 'c', label: 'C', text: 'cake and milk' },
        { id: 'd', label: 'D', text: 'grapes and juice' },
      ],
      correctOptionIds: ['b'],
      explanationVi: 'grapes (nho) + water (nước lọc).',
      grammarPoint: 'What do you want to eat/drink?',
      vocabularyTags: ['grapes', 'water'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-bp-03',
    guestName: 'Lucy',
    birthdayMonth: 'April',
    dialoguePromptEn: 'Happy birthday! I want some jam, some birthday cake, and some orange juice.',
    targetItemIds: ['jam', 'cake', 'juice'],
    followUpQuestionEn: 'Serve all 3 items Lucy ordered on the party table!',
    explanationVi: 'Lucy gọi 3 món: jam (mứt), birthday cake (bánh sinh nhật) và juice (nước ép).',
    questionRecord: {
      id: 'sim-bp-03',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 32,
      originalPart: 0,
      originalQuestionNumber: 906,
      rawSource: 'Interactive Lab Birthday Party Mission 3 (Unit 4)',
      unitId: 'unit-4',
      skillId: 'vocabulary',
      questionType: 'MultipleChoice',
      difficulty: 2,
      instruction: 'Chọn đủ 3 món Lucy yêu cầu.',
      questionText: 'Lucy says: "I want some jam, some birthday cake, and some orange juice."',
      options: [
        { id: 'a', label: 'A', text: 'jam, birthday cake, and juice' },
        { id: 'b', label: 'B', text: 'chips, grapes, and milk' },
        { id: 'c', label: 'C', text: 'jam, chips, and lemonade' },
        { id: 'd', label: 'D', text: 'cake, grapes, and water' },
      ],
      correctOptionIds: ['a'],
      explanationVi: '3 món đúng là jam (mứt), birthday cake (bánh sinh nhật) và juice (nước ép).',
      grammarPoint: 'Polite party requests (some + uncountable/plural)',
      vocabularyTags: ['jam', 'juice', 'cake'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-bp-04',
    guestName: 'Nam',
    birthdayMonth: 'February',
    dialoguePromptEn: 'I do not want lemonade today. I want some chips, some grapes, and some milk!',
    targetItemIds: ['chips', 'grapes', 'milk'],
    followUpQuestionEn: 'Listen carefully to what Nam wants (not what he refuses)!',
    explanationVi: 'Nam KHÔNG muốn lemonade; bạn ấy muốn chips (khoai tây chiên), grapes (nho) và milk (sữa tươi).',
    questionRecord: {
      id: 'sim-bp-04',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 33,
      originalPart: 0,
      originalQuestionNumber: 907,
      rawSource: 'Interactive Lab Birthday Party Mission 4 (Unit 4)',
      unitId: 'unit-4',
      skillId: 'reading',
      questionType: 'MultipleChoice',
      difficulty: 3,
      instruction: 'Đọc kỹ phần khẳng định và phủ định trong lời gọi món của Nam.',
      questionText: 'Nam says: "I do not want lemonade. I want some chips, some grapes, and some milk."',
      options: [
        { id: 'a', label: 'A', text: 'chips, grapes, and lemonade' },
        { id: 'b', label: 'B', text: 'chips, grapes, and milk' },
        { id: 'c', label: 'C', text: 'jam, grapes, and milk' },
        { id: 'd', label: 'D', text: 'cake, chips, and water' },
      ],
      correctOptionIds: ['b'],
      explanationVi: 'Chú ý cụm phủ định "do not want lemonade", đáp án đúng là chips, grapes và milk.',
      grammarPoint: 'Affirmative vs negative preferences',
      vocabularyTags: ['chips', 'grapes', 'milk'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
];

// ============================================================
// 7. BUILD YOUR SCHOOL DATA (Unit 6 – Our School Facilities)
// ============================================================
export type SchoolLocationId = 'mountains' | 'village' | 'town' | 'city';

export interface SchoolMission {
  id: string;
  titleVi: string;
  descriptionEn: string;
  targetLocation: SchoolLocationId;
  targetCounts: {
    buildings: number;
    computerRooms: number;
    gardens: number;
    playgrounds: number;
  };
  /** Grammar verification question for singular/plural agreement */
  grammarSentenceBefore: string;
  grammarSentenceAfter: string;
  grammarChoices: string[];
  correctGrammarChoice: string;
  explanationVi: string;
  questionRecord: QuestionItem;
}

export const SCHOOL_MISSIONS: SchoolMission[] = [
  {
    id: 'sim-sc-01',
    titleVi: 'Bản thiết kế 1: Trường tiểu học ở vùng núi',
    descriptionEn:
      'My school is in the mountains. There are two buildings, one computer room, two gardens, and one playground.',
    targetLocation: 'mountains',
    targetCounts: { buildings: 2, computerRooms: 1, gardens: 2, playgrounds: 1 },
    grammarSentenceBefore: 'There are two ',
    grammarSentenceAfter: ' at my school.',
    grammarChoices: ['building', 'buildings'],
    correctGrammarChoice: 'buildings',
    explanationVi: 'Vị trí: mountains; số lượng: 2 buildings, 1 computer room, 2 gardens, 1 playground. Sau "two" dùng số nhiều "buildings".',
    questionRecord: {
      id: 'sim-sc-01',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 46,
      originalPart: 0,
      originalQuestionNumber: 908,
      rawSource: 'Interactive Lab Build Your School Mission 1 (Unit 6)',
      unitId: 'unit-6',
      skillId: 'word-form',
      questionType: 'WordForm',
      difficulty: 1,
      instruction: 'Viết dạng đúng của danh từ chỉ cơ sở vật chất trường học.',
      questionText: 'There are two ___ at my school in the mountains. (building)',
      acceptedAnswers: ['buildings'],
      wordFormBase: 'building',
      explanationVi: 'Có số đếm "two" nên danh từ phải chia số nhiều thêm -s → buildings.',
      grammarPoint: 'There are + number + plural noun',
      vocabularyTags: ['mountains', 'building', 'computer room', 'garden'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-sc-02',
    titleVi: 'Bản thiết kế 2: Trường tiểu học hiện đại ở thành phố',
    descriptionEn:
      'Our school is in the city. There are three buildings, two computer rooms, one garden, and one playground.',
    targetLocation: 'city',
    targetCounts: { buildings: 3, computerRooms: 2, gardens: 1, playgrounds: 1 },
    grammarSentenceBefore: 'There are two ',
    grammarSentenceAfter: ' at our city school.',
    grammarChoices: ['computer room', 'computer rooms'],
    correctGrammarChoice: 'computer rooms',
    explanationVi: 'Trường ở city với 3 buildings, 2 computer rooms, 1 garden, 1 playground. Số nhiều của "computer room" là "computer rooms".',
    questionRecord: {
      id: 'sim-sc-02',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 46,
      originalPart: 0,
      originalQuestionNumber: 909,
      rawSource: 'Interactive Lab Build Your School Mission 2 (Unit 6)',
      unitId: 'unit-6',
      skillId: 'word-form',
      questionType: 'WordForm',
      difficulty: 2,
      instruction: 'Chọn dạng số ít/số nhiều đúng của cụm danh từ.',
      questionText: 'There are two ___ at our city school. (computer room)',
      acceptedAnswers: ['computer rooms'],
      wordFormBase: 'computer room',
      explanationVi: 'Danh từ ghép "computer room" khi chia số nhiều thêm -s vào danh từ chính cuối cùng → computer rooms.',
      grammarPoint: 'Compound plural nouns',
      vocabularyTags: ['city', 'computer room'],
      isExample: false,
      gradingPolicy: 'EXACT',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-sc-03',
    titleVi: 'Bản thiết kế 3: Ngôi trường xanh mát ở làng quê',
    descriptionEn:
      'Her school is in the village. There is one building, one computer room, three gardens, and two playgrounds.',
    targetLocation: 'village',
    targetCounts: { buildings: 1, computerRooms: 1, gardens: 3, playgrounds: 2 },
    grammarSentenceBefore: 'There ',
    grammarSentenceAfter: ' one building and three gardens.',
    grammarChoices: ['is', 'are'],
    correctGrammarChoice: 'is',
    explanationVi: 'Trường ở village: 1 building, 1 computer room, 3 gardens, 2 playgrounds. Trước danh từ số ít đầu tiên ("one building") dùng "There is".',
    questionRecord: {
      id: 'sim-sc-03',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 47,
      originalPart: 0,
      originalQuestionNumber: 910,
      rawSource: 'Interactive Lab Build Your School Mission 3 (Unit 6)',
      unitId: 'unit-6',
      skillId: 'grammar',
      questionType: 'FillBlank',
      difficulty: 2,
      instruction: 'Điền "is" hoặc "are" thích hợp trước danh từ số ít.',
      questionText: 'There ___ one building and three gardens at her village school.',
      acceptedAnswers: ['is'],
      explanationVi: 'Danh từ đứng ngay sau là số ít ("one building") nên dùng "There is".',
      grammarPoint: 'There is + singular noun',
      vocabularyTags: ['village', 'building', 'garden'],
      isExample: false,
      gradingPolicy: 'NORMALIZED',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
];

// ============================================================
// 8. HOLIDAY ADVENTURE DATA (Unit 10 – Our Summer Holidays)
// ============================================================
export interface HolidayPlaceDef {
  id: string;
  labelEn: string;
  labelVi: string;
  preposition: 'on' | 'at' | 'in';
  phraseEn: string;
  mapX: number; // percentage 0..100
  mapY: number; // percentage 0..100
  color: string;
}

export const HOLIDAY_PLACES: HolidayPlaceDef[] = [
  { id: 'beach', labelEn: 'the beach', labelVi: 'Bãi biển', preposition: 'on', phraseEn: 'on the beach', mapX: 22, mapY: 66, color: '#0EA5E9' },
  { id: 'campsite', labelEn: 'the campsite', labelVi: 'Khu cắm trại', preposition: 'at', phraseEn: 'at the campsite', mapX: 48, mapY: 34, color: '#16A34A' },
  { id: 'countryside', labelEn: 'the countryside', labelVi: 'Vùng nông thôn', preposition: 'in', phraseEn: 'in the countryside', mapX: 25, mapY: 28, color: '#65A30D' },
  { id: 'london', labelEn: 'London', labelVi: 'Luân Đôn (Anh)', preposition: 'in', phraseEn: 'in London', mapX: 73, mapY: 25, color: '#7C3AED' },
  { id: 'sydney', labelEn: 'Sydney', labelVi: 'Xít-ni (Úc)', preposition: 'in', phraseEn: 'in Sydney', mapX: 79, mapY: 72, color: '#F97316' },
  { id: 'bangkok', labelEn: 'Bangkok', labelVi: 'Băng Cốc (Thái Lan)', preposition: 'in', phraseEn: 'in Bangkok', mapX: 54, mapY: 68, color: '#EC4899' },
];

export interface HolidayMission {
  id: string;
  clueVi: string;
  subjectEn: string;
  timeExprEn: string;
  correctVerb: 'was' | 'were';
  correctPrep: 'on' | 'at' | 'in';
  targetPlaceId: string;
  fullSentenceEn: string;
  explanationVi: string;
  questionRecord: QuestionItem;
}

export const HOLIDAY_MISSIONS: HolidayMission[] = [
  {
    id: 'sim-ha-01',
    clueVi: 'Cuối tuần trước, mình (I) đã ở trên bãi biển.',
    subjectEn: 'I',
    timeExprEn: 'last weekend',
    correctVerb: 'was',
    correctPrep: 'on',
    targetPlaceId: 'beach',
    fullSentenceEn: 'I was on the beach last weekend.',
    explanationVi: 'Chủ ngữ "I" dùng "was" ở thì quá khứ; với "the beach" luôn dùng giới từ "on" → on the beach.',
    questionRecord: {
      id: 'sim-ha-01',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 68,
      originalPart: 0,
      originalQuestionNumber: 911,
      rawSource: 'Interactive Lab Holiday Adventure Mission 1 (Unit 10)',
      unitId: 'unit-10',
      skillId: 'grammar',
      questionType: 'MultipleBlanks',
      difficulty: 1,
      instruction: 'Điền động từ quá khứ (was/were) và giới từ (on/at/in) đúng.',
      questionText: 'I ___ ___ the beach last weekend.',
      acceptedAnswers: ['was / on'],
      blanks: [
        { id: 'b1', acceptedAnswers: ['was'], placeholder: 'was / were' },
        { id: 'b2', acceptedAnswers: ['on'], placeholder: 'on / at / in' },
      ],
      sentenceSegments: ['I ', ' ', ' the beach last weekend.'],
      explanationVi: '"I" đi với "was"; bãi biển dùng giới từ "on" (on the beach).',
      grammarPoint: 'I was + on the beach',
      vocabularyTags: ['was', 'beach'],
      isExample: false,
      gradingPolicy: 'PER_BLANK',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-ha-02',
    clueVi: 'Hôm qua, chúng mình (We) đã ở khu cắm trại.',
    subjectEn: 'We',
    timeExprEn: 'yesterday',
    correctVerb: 'were',
    correctPrep: 'at',
    targetPlaceId: 'campsite',
    fullSentenceEn: 'We were at the campsite yesterday.',
    explanationVi: 'Chủ ngữ số nhiều "We" dùng "were"; với "the campsite" dùng giới từ "at" → at the campsite.',
    questionRecord: {
      id: 'sim-ha-02',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 68,
      originalPart: 0,
      originalQuestionNumber: 912,
      rawSource: 'Interactive Lab Holiday Adventure Mission 2 (Unit 10)',
      unitId: 'unit-10',
      skillId: 'grammar',
      questionType: 'MultipleBlanks',
      difficulty: 1,
      instruction: 'Điền động từ quá khứ (was/were) và giới từ đúng.',
      questionText: 'We ___ ___ the campsite yesterday.',
      acceptedAnswers: ['were / at'],
      blanks: [
        { id: 'b1', acceptedAnswers: ['were'], placeholder: 'was / were' },
        { id: 'b2', acceptedAnswers: ['at'], placeholder: 'on / at / in' },
      ],
      sentenceSegments: ['We ', ' ', ' the campsite yesterday.'],
      explanationVi: '"We" (số nhiều) → "were"; khu cắm trại → "at the campsite".',
      grammarPoint: 'We were + at the campsite',
      vocabularyTags: ['were', 'campsite'],
      isExample: false,
      gradingPolicy: 'PER_BLANK',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-ha-03',
    clueVi: 'Mùa hè năm ngoái, Mai và Nam (Mai and Nam) đã ở Luân Đôn.',
    subjectEn: 'Mai and Nam',
    timeExprEn: 'last summer',
    correctVerb: 'were',
    correctPrep: 'in',
    targetPlaceId: 'london',
    fullSentenceEn: 'Mai and Nam were in London last summer.',
    explanationVi: '"Mai and Nam" là chủ ngữ số nhiều (2 người) → "were"; trước tên thành phố dùng "in" → in London.',
    questionRecord: {
      id: 'sim-ha-03',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 70,
      originalPart: 0,
      originalQuestionNumber: 913,
      rawSource: 'Interactive Lab Holiday Adventure Mission 3 (Unit 10)',
      unitId: 'unit-10',
      skillId: 'grammar',
      questionType: 'MultipleBlanks',
      difficulty: 2,
      instruction: 'Điền động từ quá khứ và giới từ trước tên thành phố.',
      questionText: 'Mai and Nam ___ ___ London last summer.',
      acceptedAnswers: ['were / in'],
      blanks: [
        { id: 'b1', acceptedAnswers: ['were'], placeholder: 'was / were' },
        { id: 'b2', acceptedAnswers: ['in'], placeholder: 'on / at / in' },
      ],
      sentenceSegments: ['Mai and Nam ', ' ', ' London last summer.'],
      explanationVi: 'Hai người (Mai and Nam) → "were"; trước thành phố London → "in".',
      grammarPoint: 'Plural subject + were + in + city',
      vocabularyTags: ['were', 'London'],
      isExample: false,
      gradingPolicy: 'PER_BLANK',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-ha-04',
    clueVi: 'Cuối tuần trước, cô ấy (She) đã ở vùng nông thôn thăm ông bà.',
    subjectEn: 'She',
    timeExprEn: 'last weekend',
    correctVerb: 'was',
    correctPrep: 'in',
    targetPlaceId: 'countryside',
    fullSentenceEn: 'She was in the countryside last weekend.',
    explanationVi: 'Chủ ngữ số ít "She" đi với "was"; nông thôn luôn dùng "in the countryside".',
    questionRecord: {
      id: 'sim-ha-04',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 68,
      originalPart: 0,
      originalQuestionNumber: 914,
      rawSource: 'Interactive Lab Holiday Adventure Mission 4 (Unit 10)',
      unitId: 'unit-10',
      skillId: 'grammar',
      questionType: 'MultipleBlanks',
      difficulty: 2,
      instruction: 'Điền động từ quá khứ và giới từ đúng.',
      questionText: 'She ___ ___ the countryside last weekend.',
      acceptedAnswers: ['was / in'],
      blanks: [
        { id: 'b1', acceptedAnswers: ['was'], placeholder: 'was / were' },
        { id: 'b2', acceptedAnswers: ['in'], placeholder: 'on / at / in' },
      ],
      sentenceSegments: ['She ', ' ', ' the countryside last weekend.'],
      explanationVi: '"She" (số ít) → "was"; vùng nông thôn → "in the countryside".',
      grammarPoint: 'She was + in the countryside',
      vocabularyTags: ['was', 'countryside'],
      isExample: false,
      gradingPolicy: 'PER_BLANK',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
  {
    id: 'sim-ha-05',
    clueVi: 'Mùa hè năm ngoái, họ (They) đã đi du lịch ở Xít-ni (Sydney).',
    subjectEn: 'They',
    timeExprEn: 'last summer',
    correctVerb: 'were',
    correctPrep: 'in',
    targetPlaceId: 'sydney',
    fullSentenceEn: 'They were in Sydney last summer.',
    explanationVi: 'Chủ ngữ số nhiều "They" dùng "were"; trước thành phố Sydney dùng "in".',
    questionRecord: {
      id: 'sim-ha-05',
      sourceType: 'EXTENDED_PRACTICE',
      sourceDocument: '04-sgk-tieng-anh-4-global-success-tap-mot.pdf',
      sourcePage: 70,
      originalPart: 0,
      originalQuestionNumber: 915,
      rawSource: 'Interactive Lab Holiday Adventure Mission 5 (Unit 10)',
      unitId: 'unit-10',
      skillId: 'grammar',
      questionType: 'MultipleBlanks',
      difficulty: 2,
      instruction: 'Điền động từ quá khứ và giới từ đúng.',
      questionText: 'They ___ ___ Sydney last summer.',
      acceptedAnswers: ['were / in'],
      blanks: [
        { id: 'b1', acceptedAnswers: ['were'], placeholder: 'was / were' },
        { id: 'b2', acceptedAnswers: ['in'], placeholder: 'on / at / in' },
      ],
      sentenceSegments: ['They ', ' ', ' Sydney last summer.'],
      explanationVi: '"They" → "were"; thành phố Sydney → "in Sydney".',
      grammarPoint: 'They were + in + city',
      vocabularyTags: ['were', 'Sydney'],
      isExample: false,
      gradingPolicy: 'PER_BLANK',
      reviewStatus: 'APPROVED',
      version: '4.0.0',
    },
  },
];

// ============================================================
// 10. SPEAKING & PHONICS STUDIO PROMPTS (Units 1–10)
// ============================================================
export interface SpeakingCardItem {
  id: string;
  unitId: string;
  unitLabel: string;
  focusLabel: string;
  sentenceEn: string;
  ipaHint?: string;
  meaningVi: string;
  tipVi: string;
}

export const SPEAKING_STUDIO_CARDS: SpeakingCardItem[] = [
  {
    id: 'spk-u1',
    unitId: 'unit-1',
    unitLabel: 'Unit 1',
    focusLabel: 'Giới thiệu quê quán (Where are you from?)',
    sentenceEn: 'Hello! I am from Viet Nam. Where are you from?',
    ipaHint: '/ˌviːetˈnæm/',
    meaningVi: 'Xin chào! Mình đến từ Việt Nam. Bạn đến từ đâu?',
    tipVi: 'Nhấn giọng rõ ở "Viet Nam" và xuống giọng tự nhiên cuối câu hỏi có từ để hỏi (Wh-question).',
  },
  {
    id: 'spk-u2',
    unitId: 'unit-2',
    unitLabel: 'Unit 2',
    focusLabel: 'Nói giờ & thói quen buổi sáng',
    sentenceEn: "I get up at six fifteen and go to school at seven o'clock.",
    ipaHint: '/ˌfɪfˈtiːn/',
    meaningVi: 'Mình thức dậy lúc 6:15 và đi học lúc 7 giờ đúng.',
    tipVi: 'Đọc rõ âm /t/ ở "at" và nối tự nhiên "get up".',
  },
  {
    id: 'spk-u3',
    unitId: 'unit-3',
    unitLabel: 'Unit 3',
    focusLabel: 'Hoạt động các ngày trong tuần',
    sentenceEn: 'On Saturdays, I do housework and listen to music.',
    ipaHint: '/ˈsætədeɪz/',
    meaningVi: 'Vào các ngày Thứ Bảy, mình làm việc nhà và nghe nhạc.',
    tipVi: 'Phát âm rõ đuôi /z/ của "Saturdays" và cụm "listen to".',
  },
  {
    id: 'spk-u4',
    unitId: 'unit-4',
    unitLabel: 'Unit 4',
    focusLabel: 'Tiệc sinh nhật & gọi món lịch sự',
    sentenceEn: 'My birthday is in April. I want some grapes and lemonade.',
    ipaHint: '/ˈeɪprəl/ · /ˌleməˈneɪd/',
    meaningVi: 'Sinh nhật mình vào tháng Tư. Mình muốn một ít nho và nước chanh.',
    tipVi: 'Phát âm rõ âm /s/ cuối từ "grapes" và trọng âm của "lemonade".',
  },
  {
    id: 'spk-u5',
    unitId: 'unit-5',
    unitLabel: 'Unit 5',
    focusLabel: 'Nói về khả năng (can / cannot)',
    sentenceEn: 'I can ride a bike and play the guitar, but I cannot swim.',
    ipaHint: '/ɡɪˈtɑː/',
    meaningVi: 'Mình có thể đi xe đạp và chơi đàn ghi-ta, nhưng mình không biết bơi.',
    tipVi: 'Đọc rõ "can" (nhẹ) và "cannot" (nhấn rõ phủ định).',
  },
  {
    id: 'spk-u6',
    unitId: 'unit-6',
    unitLabel: 'Unit 6',
    focusLabel: 'Mô tả cơ sở vật chất trường học',
    sentenceEn: 'My school is in the mountains. There are two buildings and a big playground.',
    ipaHint: '/ˈmaʊntənz/ · /ˈbɪldɪŋz/',
    meaningVi: 'Trường mình ở vùng núi. Có hai tòa nhà và một sân chơi lớn.',
    tipVi: 'Chú ý đuôi số nhiều /z/ ở "mountains" và "buildings".',
  },
  {
    id: 'spk-u7',
    unitId: 'unit-7',
    unitLabel: 'Unit 7',
    focusLabel: 'Hỏi & trả lời thời khóa biểu',
    sentenceEn: 'I have English and science on Tuesdays and Thursdays.',
    ipaHint: '/ˈsaɪəns/ · /ˈθɜːzdeɪz/',
    meaningVi: 'Mình có môn Tiếng Anh và Khoa học vào Thứ Ba và Thứ Năm.',
    tipVi: 'Phát âm chuẩn âm /s/ cuối "science" và âm /θ/ đầu "Thursdays".',
  },
  {
    id: 'spk-u8',
    unitId: 'unit-8',
    unitLabel: 'Unit 8',
    focusLabel: 'Môn học yêu thích & ước mơ',
    sentenceEn: 'My favourite subject is art because I want to be a painter.',
    ipaHint: '/ˈfeɪvərɪt/ · /ˈpeɪntə/',
    meaningVi: 'Môn học yêu thích của mình là Mỹ thuật vì mình muốn làm họa sĩ.',
    tipVi: 'Đọc mượt cụm "want to be a painter".',
  },
  {
    id: 'spk-u9',
    unitId: 'unit-9',
    unitLabel: 'Unit 9',
    focusLabel: 'Ngày hội thể thao & các tháng',
    sentenceEn: 'Our sports day is in October. We play badminton and football.',
    ipaHint: '/ɒkˈtəʊbə/',
    meaningVi: 'Ngày hội thể thao của chúng mình vào tháng Mười. Chúng mình chơi cầu lông và bóng đá.',
    tipVi: 'Nhấn âm tiết thứ hai của "Oc-TO-ber".',
  },
  {
    id: 'spk-u10',
    unitId: 'unit-10',
    unitLabel: 'Unit 10',
    focusLabel: 'Kỳ nghỉ hè với was / were',
    sentenceEn: 'Last summer, we were on the beach in Sydney. It was great!',
    ipaHint: '/wɜː/ · /ˈsɪdni/',
    meaningVi: 'Mùa hè năm ngoái, chúng mình ở trên bãi biển tại Sydney. Thật tuyệt vời!',
    tipVi: 'Phân biệt rõ "were" (/wɜː/) với "where" (/weə/).',
  },
  {
    id: 'spk-u11',
    unitId: 'unit-11',
    unitLabel: 'Unit 11',
    focusLabel: 'Địa chỉ nhà & mô tả nơi ở',
    sentenceEn: 'I live at 25 Quang Trung Street. It is a busy and noisy street.',
    ipaHint: '/ˈbɪzi/ · /ˈnɔɪzi/',
    meaningVi: 'Mình sống ở số 25 đường Quang Trung. Đó là một con phố đông đúc và ồn ào.',
    tipVi: 'Đọc rõ "at" trước số nhà và phân biệt /i:/ trong "street" với /ɪ/ trong "live".',
  },
  {
    id: 'spk-u12',
    unitId: 'unit-12',
    unitLabel: 'Unit 12',
    focusLabel: 'Nghề nghiệp & nơi làm việc',
    sentenceEn: 'My mother is a nurse. She works at a hospital.',
    ipaHint: '/nɜːs/ · /ˈhɒspɪtl/',
    meaningVi: 'Mẹ mình là y tá. Mẹ làm việc tại một bệnh viện.',
    tipVi: 'Đọc rõ âm /ɜː/ trong "nurse" và âm đuôi /s/ ở động từ "works".',
  },
  {
    id: 'spk-u13',
    unitId: 'unit-13',
    unitLabel: 'Unit 13',
    focusLabel: 'Miêu tả ngoại hình (look like)',
    sentenceEn: 'My sister is tall and slim. She has long hair and a round face.',
    ipaHint: '/slɪm/ · /raʊnd/',
    meaningVi: 'Chị gái mình cao và mảnh khảnh. Chị có mái tóc dài và khuôn mặt tròn.',
    tipVi: 'Đọc rõ âm /l/ ở "tall, slim, long" và âm /r/ ở "round".',
  },
  {
    id: 'spk-u14',
    unitId: 'unit-14',
    unitLabel: 'Unit 14',
    focusLabel: 'Hoạt động hằng ngày trong nhà',
    sentenceEn: 'In the evening, I wash the dishes and watch TV with my family.',
    ipaHint: '/wɒʃ/ · /wɒtʃ/',
    meaningVi: 'Vào buổi tối, mình rửa bát đĩa và xem ti vi cùng gia đình.',
    tipVi: 'Phân biệt rõ âm /ʃ/ trong "wash, dishes" và âm /tʃ/ trong "watch".',
  },
  {
    id: 'spk-u15',
    unitId: 'unit-15',
    unitLabel: 'Unit 15',
    focusLabel: 'Hoạt động cuối tuần của gia đình',
    sentenceEn: 'On Saturdays, my brother goes to the sports centre and plays tennis.',
    ipaHint: '/ˈspɔːts ˈsentə/',
    meaningVi: 'Vào các ngày Thứ Bảy, anh trai mình đến trung tâm thể thao và chơi quần vợt.',
    tipVi: 'Nhấn rõ âm đuôi /z/ ở "goes" và "plays" khi chủ ngữ số ít.',
  },
  {
    id: 'spk-u16',
    unitId: 'unit-16',
    unitLabel: 'Unit 16',
    focusLabel: 'Thời tiết quá khứ & hiện tại',
    sentenceEn: 'It was rainy yesterday, but it is sunny and windy today.',
    ipaHint: '/ˈreɪni/ · /ˈsʌni/',
    meaningVi: 'Hôm qua trời mưa, nhưng hôm nay trời nắng và có gió.',
    tipVi: 'Đọc đúng nhịp 2 âm tiết nhấn âm đầu cho "RAIN-y", "SUN-ny", "WIND-y".',
  },
  {
    id: 'spk-u17',
    unitId: 'unit-17',
    unitLabel: 'Unit 17',
    focusLabel: 'Hỏi đường & chỉ đường trong thành phố',
    sentenceEn: 'Go straight and turn right. The bookshop is on the left.',
    ipaHint: '/streɪt/ · /ˈbʊkʃɒp/',
    meaningVi: 'Hãy đi thẳng rồi rẽ phải. Hiệu sách nằm ở phía bên trái.',
    tipVi: 'Phát âm rõ cụm phụ âm đầu /str/ trong "straight" và âm /t/ cuối "right, left".',
  },
  {
    id: 'spk-u18',
    unitId: 'unit-18',
    unitLabel: 'Unit 18',
    focusLabel: 'Vị trí cửa hàng & hỏi giá tiền',
    sentenceEn: 'The bakery is between the bookshop and the gift shop. This hat is fifty thousand dong.',
    ipaHint: '/bɪˈtwiːn/ · /ˈθaʊznd/',
    meaningVi: 'Tiệm bánh nằm giữa hiệu sách và cửa hàng quà tặng. Chiếc mũ này giá năm mươi nghìn đồng.',
    tipVi: 'Nhấn âm thứ hai của "be-TWEEN" và đọc rõ âm /θ/ đầu từ "thousand".',
  },
  {
    id: 'spk-u19',
    unitId: 'unit-19',
    unitLabel: 'Unit 19',
    focusLabel: 'Thế giới động vật & trạng từ',
    sentenceEn: 'I like peacocks because they dance beautifully and birds because they sing merrily.',
    ipaHint: '/ˈpiːkɒks/ · /ˈbjuːtɪfli/',
    meaningVi: 'Mình thích công vì chúng múa rất đẹp và thích chim vì chúng hót thật vui tươi.',
    tipVi: 'Nhấn âm đầu cho các trạng từ "BEAU-ti-ful-ly" và "MER-ri-ly".',
  },
  {
    id: 'spk-u20',
    unitId: 'unit-20',
    unitLabel: 'Unit 20',
    focusLabel: 'Trại hè & thì Hiện tại tiếp diễn',
    sentenceEn: 'We are putting up a tent and dancing around the campfire.',
    ipaHint: '/ˈkæmpfaɪə/',
    meaningVi: 'Chúng mình đang dựng lều và nhảy múa quanh lửa trại.',
    tipVi: 'Đọc nối mượt "putting up a tent" và phát âm rõ đuôi "-ing".',
  },
];

// Export unified simulation QuestionItems so MistakeNotebook & PracticeRunner can look them up seamlessly
export const ALL_SIMULATION_QUESTIONS: QuestionItem[] = [
  ...TIMETABLE_MISSIONS.map((m) => m.questionRecord),
  ...PARTY_ORDER_MISSIONS.map((m) => m.questionRecord),
  ...SCHOOL_MISSIONS.map((m) => m.questionRecord),
  ...HOLIDAY_MISSIONS.map((m) => m.questionRecord),
];

export function getSimulationQuestionById(id: string): QuestionItem | undefined {
  return ALL_SIMULATION_QUESTIONS.find((q) => q.id === id);
}
