import type { PassageItem, QuestionItem } from '../types/curriculum';
import { questionOverlayStore } from '../services/questionOverlayStore';
import {
  HK2_MOCK_EXAMS,
  HK2_MOCK_EXAM_PASSAGES,
  HK2_MOCK_EXAM_QUESTIONS,
} from './mockExamsHk2';
import {
  HK2_PDF_MOCK_EXAMS,
  HK2_PDF_MOCK_EXAM_PASSAGES,
  HK2_PDF_MOCK_EXAM_QUESTIONS,
} from './mockExamsHk2Pdf';
import {
  G4_MIDTERM2_MOCK_EXAMS,
  G4_MIDTERM2_PASSAGES,
  G4_MIDTERM2_QUESTIONS,
} from './grade4Midterm2Exams';
import {
  GRADE_5_HK1_MOCK_EXAMS,
  GRADE_5_HK1_MOCK_PASSAGES,
  GRADE_5_HK1_MOCK_QUESTIONS,
} from './grade5Hk1MockExams';

export interface MockExamMeta {
  code: number; // 101..105 (Cuối HK1 L4), 211..217 (Giữa HK2 L4), 201..205 (Cuối HK2 L4), 501..512 (Cuối HK1 L5)
  semester: 'hk1' | 'hk2';
  examPhase?: 'midterm' | 'final';
  title: string;
  subtitleVi: string;
  schoolName: string;
  academicYear: string;
  durationMinutes: number;
  totalQuestions: number;
  pointsPerQuestion: number;
  audioAsset?: string;
  audioAssets?: Array<{ label: string; src: string }>;
  audioLabel: string;
  focusSummaryVi: string;
  tapescript: Array<{ num: number; text: string }>;
  structureRows?: Array<{ label: string; summary: string }>;
}

const SOURCE_DOC = 'Bo-5-Ma-De-Kiem-Tra-HK1-Tieng-Anh-4.pdf (Trường TH Võ Văn Tần · 2026–2027)';

export const MOCK_EXAMS: MockExamMeta[] = [
  {
    code: 101,
    semester: 'hk1',
    title: 'Mã đề 101',
    subtitleVi: 'Kiểm tra cuối Học kì I – Tiếng Anh Lớp 4',
    schoolName: 'Trường Tiểu học Võ Văn Tần',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioAsset: '/assets/aistudio/De_01_d1d6d318.wav',
    audioLabel: 'De_01.wav (File nghe chuẩn Mã đề 101)',
    focusSummaryVi: 'Quốc gia, giờ thức dậy, hoạt động cuối tuần, tháng sinh nhật, trường học, bài đọc Minh.',
    tapescript: [
      { num: 1, text: "A: Where are you from, Lucy? – B: I'm from Britain." },
      { num: 2, text: 'A: What time do you get up, Minh? – B: I get up at six fifteen.' },
      { num: 3, text: 'A: What do you do on Sundays, Mai? – B: I listen to music.' },
      { num: 4, text: "Ben's birthday is in April." },
      { num: 5, text: "There are three buildings at Linh's school." },
    ],
  },
  {
    code: 102,
    semester: 'hk1',
    title: 'Mã đề 102',
    subtitleVi: 'Kiểm tra cuối Học kì I – Tiếng Anh Lớp 4',
    schoolName: 'Trường Tiểu học Võ Văn Tần',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioAsset: '/assets/aistudio/De_02_f1c65390.wav',
    audioLabel: 'De_02.wav (File nghe chuẩn Mã đề 102)',
    focusSummaryVi: 'Đồ uống, thời khóa biểu, khả năng swim/ride a horse, ngày hội thể thao, bài đọc Lucy.',
    tapescript: [
      { num: 1, text: "A: Where's Tony from? – B: He's from Japan." },
      { num: 2, text: 'A: What do you want to drink, Mary? – B: I want some lemonade.' },
      { num: 3, text: 'A: When do you have music, Nam? – B: I have it on Wednesdays.' },
      { num: 4, text: 'Hoa can swim very well.' },
      { num: 5, text: 'Their school sports day is in October.' },
    ],
  },
  {
    code: 103,
    semester: 'hk1',
    title: 'Mã đề 103',
    subtitleVi: 'Kiểm tra cuối Học kì I – Tiếng Anh Lớp 4',
    schoolName: 'Trường Tiểu học Võ Văn Tần',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioAsset: '/assets/aistudio/De_03_e9342e09.wav',
    audioLabel: 'De_03.wav (File nghe chuẩn Mã đề 103)',
    focusSummaryVi: 'Vị trí trường học, môn IT, kì nghỉ hè ở London/Tokyo, giờ đi ngủ, bài đọc Bill.',
    tapescript: [
      { num: 1, text: "A: Where's your school, Bill? – B: It's in the mountains." },
      { num: 2, text: "A: What's your favourite subject, Lan? – B: It's IT." },
      { num: 3, text: 'A: Where were you last summer, Phong? – B: I was in London.' },
      { num: 4, text: 'Mai goes to bed at nine thirty.' },
      { num: 5, text: 'Minh wants some grapes to eat.' },
    ],
  },
  {
    code: 104,
    semester: 'hk1',
    title: 'Mã đề 104',
    subtitleVi: 'Kiểm tra cuối Học kì I – Tiếng Anh Lớp 4',
    schoolName: 'Trường Tiểu học Võ Văn Tần',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioAsset: '/assets/aistudio/De_04_8fe92dfd.wav',
    audioLabel: 'De_04.wav (File nghe chuẩn Mã đề 104)',
    focusSummaryVi: 'Thứ trong tuần, cắm trại yesterday, giờ đi học 6:45, nghề họa sĩ, bài đọc Mai.',
    tapescript: [
      { num: 1, text: "A: Where's Ken from? – B: He's from Australia." },
      { num: 2, text: "A: What day is it today? – B: It's Tuesday." },
      { num: 3, text: 'A: Were you at the campsite yesterday, Linh? – B: Yes, I was.' },
      { num: 4, text: 'Nam goes to school at six forty-five.' },
      { num: 5, text: 'Mary wants to be a painter.' },
    ],
  },
  {
    code: 105,
    semester: 'hk1',
    title: 'Mã đề 105',
    subtitleVi: 'Kiểm tra cuối Học kì I – Tiếng Anh Lớp 4',
    schoolName: 'Trường Tiểu học Võ Văn Tần',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioAsset: '/assets/aistudio/De_05_98f79d1c.wav',
    audioLabel: 'De_05.wav (File nghe chuẩn Mã đề 105)',
    focusSummaryVi: 'Sinh nhật tháng 3, phòng tin học, thời khóa biểu, chơi đàn guitar, bài đọc Nam.',
    tapescript: [
      { num: 1, text: "A: When's your birthday, Hoa? – B: It's in March." },
      { num: 2, text: 'A: How many computer rooms are there at your school, Tom? – B: There are two.' },
      { num: 3, text: 'A: What subjects do you have today, Lan? – B: I have English and music.' },
      { num: 4, text: 'Ben can play the guitar.' },
      { num: 5, text: 'Last summer, Lucy was in Sydney.' },
    ],
  },
  ...G4_MIDTERM2_MOCK_EXAMS,
  ...HK2_MOCK_EXAMS,
  ...HK2_PDF_MOCK_EXAMS,
];

export const MOCK_EXAM_PASSAGES: Record<string, PassageItem> = {
  'mock-passage-101': {
    id: 'mock-passage-101',
    title: 'Bài đọc Mã đề 101 – Minh’s School & Summer',
    sourceDocument: SOURCE_DOC,
    sourcePage: 2,
    originalPart: 101,
    content:
      'Hello. My name is Minh. I am from Viet Nam. My school is in the city. There are three buildings and a big playground at my school. Today is Wednesday. I have Vietnamese, maths, English and music. My favourite subject is music because I can play the piano and sing very well. Last summer, I was on the beach with my family. It was great!',
  },
  'mock-passage-102': {
    id: 'mock-passage-102',
    title: 'Bài đọc Mã đề 102 – Lucy’s Week & Dream',
    sourceDocument: SOURCE_DOC,
    sourcePage: 4,
    originalPart: 102,
    content:
      "Hi. I'm Lucy. I'm from Britain. Every day, I get up at six fifteen and have breakfast at six thirty. I go to school from Mondays to Fridays. My favourite subject is art because I want to be a painter. At the weekend, I don't go to school. On Saturdays, I listen to music. On Sundays, I ride a bike in the park with my friends.",
  },
  'mock-passage-103': {
    id: 'mock-passage-103',
    title: 'Bài đọc Mã đề 103 – Bill’s School & Abilities',
    sourceDocument: SOURCE_DOC,
    sourcePage: 6,
    originalPart: 103,
    content:
      "My name is Bill. My birthday is in March. Today is Friday. I have maths, English, science and PE at school. My favourite subject is maths because I want to be a maths teacher. After school, I can play the guitar, but I can't roller skate. Our school sports day is in December.",
  },
  'mock-passage-104': {
    id: 'mock-passage-104',
    title: 'Bài đọc Mã đề 104 – Mai’s School & Weekend',
    sourceDocument: SOURCE_DOC,
    sourcePage: 8,
    originalPart: 104,
    content:
      "Hello. My name is Mai. My school is in the town. There are two buildings and a garden at my school. Today is Tuesday. I have Vietnamese, maths, art and IT. My favourite subject is IT. I can draw and swim, but I can't cook. Last weekend, I was at the campsite with my friends.",
  },
  'mock-passage-105': {
    id: 'mock-passage-105',
    title: 'Bài đọc Mã đề 105 – Nam’s School & Favourite Subject',
    sourceDocument: SOURCE_DOC,
    sourcePage: 10,
    originalPart: 105,
    content:
      "Hello. My name is Nam. My school is in the city. There are three buildings and one computer room at my school. Every morning, I have breakfast at six fifteen. My favourite subject is English because I want to be an English teacher. I can swim, but I can't roller skate. Our school sports day is in November.",
  },
  ...G4_MIDTERM2_PASSAGES,
  ...HK2_MOCK_EXAM_PASSAGES,
  ...HK2_PDF_MOCK_EXAM_PASSAGES,
  ...GRADE_5_HK1_MOCK_PASSAGES,
};

function makeListeningChoice(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  questionText: string;
  options: [string, string, string];
  correctLetter: 'A' | 'B' | 'C';
  audioAsset: string;
  audioScript: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  const letters = ['A', 'B', 'C'] as const;
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part A Task 1 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'listening',
    questionType: 'ListeningChoice',
    difficulty: 1,
    instruction: 'PART A. LISTENING · Task 1: Nghe và chọn đáp án đúng A, B hoặc C.',
    questionText: params.questionText,
    audioAsset: params.audioAsset,
    audioScript: params.audioScript,
    options: params.options.map((text, idx) => ({
      id: letters[idx],
      label: letters[idx],
      text,
    })),
    correctOptionIds: [params.correctLetter],
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeListeningDictation(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  questionText: string;
  acceptedAnswers: string[];
  audioAsset: string;
  audioScript: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part A Task 2 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'listening',
    questionType: 'ListeningDictation',
    difficulty: 2,
    instruction: 'PART A. LISTENING · Task 2: Nghe và viết MỘT từ còn thiếu vào chỗ trống.',
    questionText: params.questionText,
    audioAsset: params.audioAsset,
    audioScript: params.audioScript,
    acceptedAnswers: params.acceptedAnswers,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeOddOneOut(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  options: [string, string, string, string];
  correctLetter: 'A' | 'B' | 'C' | 'D';
  explanationVi: string;
  tags: string[];
}): QuestionItem {
  const letters = ['A', 'B', 'C', 'D'] as const;
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 1 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'vocabulary',
    questionType: 'MultipleChoice',
    difficulty: 1,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 1: Chọn từ khác loại (Odd one out).',
    questionText: 'Choose the odd one out:',
    options: params.options.map((text, idx) => ({
      id: letters[idx],
      label: letters[idx],
      text,
    })),
    correctOptionIds: [params.correctLetter],
    explanationVi: params.explanationVi,
    grammarPoint: 'Phân nhóm từ vựng theo chủ đề',
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeGrammarMcq(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  questionText: string;
  options: [string, string, string, string];
  correctLetter: 'A' | 'B' | 'C' | 'D';
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  const letters = ['A', 'B', 'C', 'D'] as const;
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 2 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'grammar',
    questionType: 'MultipleChoice',
    difficulty: 2,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 2: Chọn đáp án đúng nhất A, B, C hoặc D.',
    questionText: params.questionText,
    options: params.options.map((text, idx) => ({
      id: letters[idx],
      label: letters[idx],
      text,
    })),
    correctOptionIds: [params.correctLetter],
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeReadingTF(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  questionText: string;
  isTrue: boolean;
  explanationVi: string;
  tags: string[];
}): QuestionItem {
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 3 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'reading',
    questionType: 'ReadingTrueFalse',
    difficulty: 2,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 3: Đọc đoạn văn bên cạnh và chọn True hoặc False.',
    questionText: params.questionText,
    passageId: `mock-passage-${params.code}`,
    options: [
      { id: 'T', label: 'True', text: 'True' },
      { id: 'F', label: 'False', text: 'False' },
    ],
    correctOptionIds: [params.isTrue ? 'T' : 'F'],
    explanationVi: params.explanationVi,
    grammarPoint: 'Đọc hiểu xác định thông tin Đúng / Sai',
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeWordReorder(params: {
  code: number;
  qNum: number;
  page: number;
  unitId: string;
  wordTokens: string[];
  acceptedAnswers: string[];
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: SOURCE_DOC,
    sourcePage: params.page,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part C Writing - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'writing',
    questionType: 'WordReorder',
    difficulty: 2,
    instruction: 'PART C. WRITING · Sắp xếp các từ sau thành câu hoàn chỉnh đúng ngữ pháp.',
    questionText: `Sắp xếp các từ: ${params.wordTokens.join(' / ')}`,
    wordTokens: params.wordTokens,
    acceptedAnswers: params.acceptedAnswers,
    explanationVi: params.explanationVi,
    grammarPoint: params.grammarPoint,
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

const AUDIO_101 = '/assets/aistudio/De_01_d1d6d318.wav';
const AUDIO_102 = '/assets/aistudio/De_02_f1c65390.wav';
const AUDIO_103 = '/assets/aistudio/De_03_e9342e09.wav';
const AUDIO_104 = '/assets/aistudio/De_04_8fe92dfd.wav';
const AUDIO_105 = '/assets/aistudio/De_05_98f79d1c.wav';

export const MOCK_EXAM_QUESTIONS: QuestionItem[] = [
  // ===================== MÃ ĐỀ 101 =====================
  makeListeningChoice({
    code: 101, qNum: 1, page: 1, unitId: 'unit-1',
    questionText: 'Where is Lucy from?',
    options: ['America', 'Britain', 'Australia'],
    correctLetter: 'B',
    audioAsset: AUDIO_101,
    audioScript: "Where are you from, Lucy? I'm from Britain.",
    explanationVi: 'Trong bài nghe, Lucy trả lời: "I\'m from Britain." (Mình đến từ nước Anh) → chọn B.',
    grammarPoint: 'Where are you from? – I’m from ...',
    tags: ['Britain', 'country'],
  }),
  makeListeningChoice({
    code: 101, qNum: 2, page: 1, unitId: 'unit-2',
    questionText: 'What time does Minh get up?',
    options: ['6:00', '6:15', '6:30'],
    correctLetter: 'B',
    audioAsset: AUDIO_101,
    audioScript: 'What time do you get up, Minh? I get up at six fifteen.',
    explanationVi: 'Minh nói: "I get up at six fifteen." (6 giờ 15 phút = 6:15) → chọn B.',
    grammarPoint: 'What time do you get up? – at six fifteen',
    tags: ['get up', 'fifteen'],
  }),
  makeListeningChoice({
    code: 101, qNum: 3, page: 1, unitId: 'unit-3',
    questionText: 'What does Mai do on Sundays?',
    options: ['do housework', 'study at school', 'listen to music'],
    correctLetter: 'C',
    audioAsset: AUDIO_101,
    audioScript: 'What do you do on Sundays, Mai? I listen to music.',
    explanationVi: 'Mai nói: "I listen to music." (Mình nghe nhạc) → chọn C.',
    grammarPoint: 'What do you do on Sundays?',
    tags: ['Sunday', 'listen to music'],
  }),
  makeListeningDictation({
    code: 101, qNum: 4, page: 1, unitId: 'unit-4',
    questionText: "Ben's birthday is in ________.",
    acceptedAnswers: ['April'],
    audioAsset: AUDIO_101,
    audioScript: "Ben's birthday is in April.",
    explanationVi: 'Câu nghe là "Ben\'s birthday is in April." (Sinh nhật của Ben vào tháng Tư). Nhớ viết hoa tên tháng: April.',
    grammarPoint: 'in + tháng (April)',
    tags: ['birthday', 'April'],
  }),
  makeListeningDictation({
    code: 101, qNum: 5, page: 1, unitId: 'unit-6',
    questionText: "There are ________ buildings at Linh's school.",
    acceptedAnswers: ['three', '3'],
    audioAsset: AUDIO_101,
    audioScript: "There are three buildings at Linh's school.",
    explanationVi: 'Câu nghe là "There are three buildings at Linh\'s school." → điền "three" (3).',
    grammarPoint: 'There are + số lượng + danh từ số nhiều',
    tags: ['building', 'school'],
  }),
  makeOddOneOut({
    code: 101, qNum: 6, page: 1, unitId: 'unit-1',
    options: ['London', 'Britain', 'Japan', 'Malaysia'],
    correctLetter: 'A',
    explanationVi: 'London là tên thành phố (thủ đô nước Anh); Britain, Japan, Malaysia là tên các quốc gia → chọn A.',
    tags: ['London', 'Britain', 'Japan', 'Malaysia'],
  }),
  makeOddOneOut({
    code: 101, qNum: 7, page: 1, unitId: 'unit-2',
    options: ['get up', 'have breakfast', 'go to school', 'forty-five'],
    correctLetter: 'D',
    explanationVi: 'forty-five là số chỉ phút (45); get up, have breakfast, go to school là các cụm động từ sinh hoạt hằng ngày → chọn D.',
    tags: ['get up', 'have breakfast', 'forty-five'],
  }),
  makeOddOneOut({
    code: 101, qNum: 8, page: 1, unitId: 'unit-4',
    options: ['chips', 'garden', 'grapes', 'jam'],
    correctLetter: 'B',
    explanationVi: 'garden (khu vườn) là cơ sở trường học; chips, grapes, jam là các món ăn → chọn B.',
    tags: ['chips', 'garden', 'grapes', 'jam'],
  }),
  makeOddOneOut({
    code: 101, qNum: 9, page: 1, unitId: 'unit-7',
    options: ['maths', 'science', 'October', 'art'],
    correctLetter: 'C',
    explanationVi: 'October là tháng 10; maths, science, art là các môn học ở trường → chọn C.',
    tags: ['maths', 'science', 'October', 'art'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 10, page: 1, unitId: 'unit-1',
    questionText: "Where ________ she from? – She's from Australia.",
    options: ['are', 'is', 'am', 'were'],
    correctLetter: 'B',
    explanationVi: 'Chủ ngữ "she" là ngôi thứ ba số ít ở thì hiện tại nên dùng "is": Where is she from?',
    grammarPoint: 'Động từ to be với ngôi số ít (is)',
    tags: ['Australia', 'to be'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 11, page: 1, unitId: 'unit-2',
    questionText: 'What time do you go to bed? – I go to bed ________ nine thirty.',
    options: ['in', 'on', 'at', 'from'],
    correctLetter: 'C',
    explanationVi: 'Trước giờ cụ thể (nine thirty) luôn dùng giới từ "at".',
    grammarPoint: 'Giới từ thời gian: at + giờ',
    tags: ['at', 'go to bed', 'thirty'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 12, page: 1, unitId: 'unit-3',
    questionText: 'What do you do ________ Saturdays? – I do housework.',
    options: ['in', 'at', 'to', 'on'],
    correctLetter: 'D',
    explanationVi: 'Trước các thứ trong tuần (Saturdays) luôn dùng giới từ "on".',
    grammarPoint: 'Giới từ thời gian: on + thứ',
    tags: ['Saturday', 'do housework'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 13, page: 1, unitId: 'unit-4',
    questionText: "When's your birthday? – It's ________ February.",
    options: ['in', 'on', 'at', 'with'],
    correctLetter: 'A',
    explanationVi: 'Trước tên tháng đứng một mình (February) luôn dùng giới từ "in".',
    grammarPoint: 'Giới từ thời gian: in + tháng',
    tags: ['birthday', 'February'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 14, page: 1, unitId: 'unit-5',
    questionText: "Can he roller skate? – No, he can't, ________ he can ride a bike.",
    options: ['because', 'but', 'and', 'at'],
    correctLetter: 'B',
    explanationVi: 'Hai vế mang ý tương phản (không thể trượt patin NHƯNG có thể đi xe đạp) → dùng liên từ "but".',
    grammarPoint: 'Liên từ tương phản: but',
    tags: ['roller skate', 'ride a bike', 'but'],
  }),
  makeGrammarMcq({
    code: 101, qNum: 15, page: 1, unitId: 'unit-8',
    questionText: 'Why do you like English? – ________ I want to be an English teacher.',
    options: ['Where', 'When', 'Because', 'What'],
    correctLetter: 'C',
    explanationVi: 'Câu hỏi bắt đầu bằng "Why" (Tại sao) thì câu trả lời dùng "Because" (Bởi vì).',
    grammarPoint: 'Why ...? – Because ...',
    tags: ['why', 'because', 'English teacher'],
  }),
  makeReadingTF({
    code: 101, qNum: 16, page: 2, unitId: 'unit-6',
    questionText: "Minh's school is in the mountains.",
    isTrue: false,
    explanationVi: 'Trong bài viết: "My school is in the city." (ở thành phố, không phải ở vùng núi) → False.',
    tags: ['city', 'mountains'],
  }),
  makeReadingTF({
    code: 101, qNum: 17, page: 2, unitId: 'unit-6',
    questionText: 'There are three buildings at his school.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "There are three buildings and a big playground at my school." → True.',
    tags: ['building', 'school'],
  }),
  makeReadingTF({
    code: 101, qNum: 18, page: 2, unitId: 'unit-7',
    questionText: 'He has Vietnamese, maths, English and music on Wednesdays.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "Today is Wednesday. I have Vietnamese, maths, English and music." → True.',
    tags: ['Wednesday', 'subjects'],
  }),
  makeReadingTF({
    code: 101, qNum: 19, page: 2, unitId: 'unit-10',
    questionText: 'He was at the campsite last summer.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "Last summer, I was on the beach with my family." (ở bãi biển, không phải khu cắm trại) → False.',
    tags: ['beach', 'campsite'],
  }),
  makeReadingTF({
    code: 101, qNum: 20, page: 2, unitId: 'unit-5',
    questionText: 'Minh likes music because he can play the guitar.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "...because I can play the piano and sing very well." (chơi piano, không phải guitar) → False.',
    tags: ['music', 'play the piano', 'play the guitar'],
  }),
  makeWordReorder({
    code: 101, qNum: 21, page: 2, unitId: 'unit-1',
    wordTokens: ['from', 'are', 'Where', 'you', '?'],
    acceptedAnswers: ['Where are you from?'],
    explanationVi: 'Mẫu câu hỏi quê quán: Where are you from? (Bạn đến từ đâu?).',
    grammarPoint: 'Where are you from?',
    tags: ['Where', 'from'],
  }),
  makeWordReorder({
    code: 101, qNum: 22, page: 2, unitId: 'unit-4',
    wordTokens: ['want', 'What', 'you', 'drink', 'do', 'to', '?'],
    acceptedAnswers: ['What do you want to drink?'],
    explanationVi: 'Mẫu câu hỏi muốn uống gì: What do you want to drink?',
    grammarPoint: 'What do you want to eat/drink?',
    tags: ['want', 'drink'],
  }),
  makeWordReorder({
    code: 101, qNum: 23, page: 2, unitId: 'unit-6',
    wordTokens: ['many', 'How', 'gardens', 'there', 'are', 'school', 'at', 'your', '?'],
    acceptedAnswers: ['How many gardens are there at your school?'],
    explanationVi: 'Mẫu câu hỏi số lượng cơ sở trường học: How many + N(số nhiều) + are there at your school?',
    grammarPoint: 'How many ... are there at your school?',
    tags: ['garden', 'How many'],
  }),
  makeWordReorder({
    code: 101, qNum: 24, page: 2, unitId: 'unit-7',
    wordTokens: ['have', 'When', 'you', 'do', 'science', '?'],
    acceptedAnswers: ['When do you have science?'],
    explanationVi: 'Mẫu câu hỏi khi nào có môn học: When do you have + [môn học]?',
    grammarPoint: 'When do you have ...?',
    tags: ['When', 'science'],
  }),
  makeWordReorder({
    code: 101, qNum: 25, page: 2, unitId: 'unit-10',
    wordTokens: ['you', 'Were', 'yesterday', 'the', 'at', 'campsite', '?'],
    acceptedAnswers: ['Were you at the campsite yesterday?'],
    explanationVi: 'Câu hỏi Yes/No quá khứ đơn: Were you at the campsite yesterday?',
    grammarPoint: 'Were you at/on/in + địa điểm + yesterday?',
    tags: ['Were', 'campsite', 'yesterday'],
  }),

  // ===================== MÃ ĐỀ 102 =====================
  makeListeningChoice({
    code: 102, qNum: 1, page: 3, unitId: 'unit-1',
    questionText: 'Where is Tony from?',
    options: ['Japan', 'Singapore', 'Malaysia'],
    correctLetter: 'A',
    audioAsset: AUDIO_102,
    audioScript: "Where's Tony from? He's from Japan.",
    explanationVi: 'Bài nghe nói: "He\'s from Japan." (Cậu ấy đến từ Nhật Bản) → chọn A.',
    grammarPoint: "Where's he from? – He's from ...",
    tags: ['Japan'],
  }),
  makeListeningChoice({
    code: 102, qNum: 2, page: 3, unitId: 'unit-4',
    questionText: 'What does Mary want to drink?',
    options: ['water', 'juice', 'lemonade'],
    correctLetter: 'C',
    audioAsset: AUDIO_102,
    audioScript: 'What do you want to drink, Mary? I want some lemonade.',
    explanationVi: 'Mary trả lời: "I want some lemonade." (nước chanh) → chọn C.',
    grammarPoint: 'What do you want to drink?',
    tags: ['lemonade'],
  }),
  makeListeningChoice({
    code: 102, qNum: 3, page: 3, unitId: 'unit-7',
    questionText: 'When does Nam have music?',
    options: ['on Mondays', 'on Wednesdays', 'on Fridays'],
    correctLetter: 'B',
    audioAsset: AUDIO_102,
    audioScript: 'When do you have music, Nam? I have it on Wednesdays.',
    explanationVi: 'Nam trả lời: "I have it on Wednesdays." (vào các ngày thứ Tư) → chọn B.',
    grammarPoint: 'When do you have ...? – on Wednesdays',
    tags: ['music', 'Wednesday'],
  }),
  makeListeningDictation({
    code: 102, qNum: 4, page: 3, unitId: 'unit-5',
    questionText: 'Hoa can ________ very well.',
    acceptedAnswers: ['swim'],
    audioAsset: AUDIO_102,
    audioScript: 'Hoa can swim very well.',
    explanationVi: 'Câu nghe là "Hoa can swim very well." (Hoa có thể bơi rất giỏi) → điền "swim".',
    grammarPoint: 'can + động từ nguyên mẫu',
    tags: ['swim', 'can'],
  }),
  makeListeningDictation({
    code: 102, qNum: 5, page: 3, unitId: 'unit-9',
    questionText: 'Their school sports day is in ________.',
    acceptedAnswers: ['October'],
    audioAsset: AUDIO_102,
    audioScript: 'Their school sports day is in October.',
    explanationVi: 'Câu nghe là "Their school sports day is in October." → điền "October".',
    grammarPoint: 'sports day + in + tháng',
    tags: ['sports day', 'October'],
  }),
  makeOddOneOut({
    code: 102, qNum: 6, page: 3, unitId: 'unit-1',
    options: ['America', 'Thailand', 'Tokyo', 'Singapore'],
    correctLetter: 'C',
    explanationVi: 'Tokyo là tên thành phố (thủ đô Nhật Bản); America, Thailand, Singapore là tên quốc gia → chọn C.',
    tags: ['Tokyo', 'America', 'Thailand', 'Singapore'],
  }),
  makeOddOneOut({
    code: 102, qNum: 7, page: 3, unitId: 'unit-5',
    options: ['swim', 'cook', 'draw', 'guitar'],
    correctLetter: 'D',
    explanationVi: 'guitar (đàn ghi-ta) là danh từ nhạc cụ; swim, cook, draw là động từ chỉ khả năng → chọn D.',
    tags: ['swim', 'cook', 'draw', 'guitar'],
  }),
  makeOddOneOut({
    code: 102, qNum: 8, page: 3, unitId: 'unit-4',
    options: ['lemonade', 'chips', 'grapes', 'jam'],
    correctLetter: 'A',
    explanationVi: 'lemonade (nước chanh) là đồ uống; chips, grapes, jam là đồ ăn → chọn A.',
    tags: ['lemonade', 'chips', 'grapes', 'jam'],
  }),
  makeOddOneOut({
    code: 102, qNum: 9, page: 3, unitId: 'unit-8',
    options: ['IT', 'painter', 'PE', 'Vietnamese'],
    correctLetter: 'B',
    explanationVi: 'painter (họa sĩ) là nghề nghiệp; IT, PE, Vietnamese là các môn học → chọn B.',
    tags: ['IT', 'painter', 'PE', 'Vietnamese'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 10, page: 3, unitId: 'unit-6',
    questionText: "Where's your school? – It's ________ the village.",
    options: ['at', 'on', 'in', 'from'],
    correctLetter: 'C',
    explanationVi: 'Cụm giới từ cố định chỉ nơi chốn: in the village / town / city / mountains → chọn C.',
    grammarPoint: 'in the + village/town/city/mountains',
    tags: ['village'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 11, page: 3, unitId: 'unit-2',
    questionText: "What time is it? – It's seven ________.",
    options: ["o'clocks", 'forty-five', 'at thirty', 'clock'],
    correctLetter: 'B',
    explanationVi: "Đọc giờ lẻ dùng [giờ] + [phút]: It's seven forty-five. (o'clock không thêm s; không dùng at trong câu nói giờ hiện tại).",
    grammarPoint: "It's + giờ + phút",
    tags: ['forty-five'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 12, page: 3, unitId: 'unit-3',
    questionText: 'What day is it today? – ________ Thursday.',
    options: ["They're", "I'm", "He's", "It's"],
    correctLetter: 'D',
    explanationVi: "Trả lời câu hỏi về thứ trong tuần dùng \"It's + [thứ]\": It's Thursday.",
    grammarPoint: "What day is it today? – It's ...",
    tags: ['Thursday'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 13, page: 3, unitId: 'unit-9',
    questionText: 'Is your sports day in October? – Yes, ________.',
    options: ['it is', "it isn't", 'I am', 'they are'],
    correctLetter: 'A',
    explanationVi: 'Chủ ngữ "your sports day" là số ít (thay bằng "it"), câu khẳng định "Yes" → "Yes, it is."',
    grammarPoint: 'Is your sports day in ...? – Yes, it is.',
    tags: ['sports day', 'October'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 14, page: 3, unitId: 'unit-5',
    questionText: "Can Lucy ________ a horse? – No, she can't.",
    options: ['play', 'ride', 'roller', 'cook'],
    correctLetter: 'B',
    explanationVi: 'Cụm từ đúng là "ride a horse" (cưỡi ngựa) → chọn B.',
    grammarPoint: 'Cụm động từ: ride a horse',
    tags: ['ride a horse'],
  }),
  makeGrammarMcq({
    code: 102, qNum: 15, page: 3, unitId: 'unit-10',
    questionText: 'Where ________ you last summer? – I was in Sydney.',
    options: ['was', 'are', 'were', 'is'],
    correctLetter: 'C',
    explanationVi: 'Có dấu hiệu quá khứ "last summer" và chủ ngữ "you" nên dùng "were": Where were you last summer?',
    grammarPoint: 'Quá khứ đơn với to be: you + were',
    tags: ['were', 'Sydney'],
  }),
  makeReadingTF({
    code: 102, qNum: 16, page: 4, unitId: 'unit-1',
    questionText: 'Lucy is from America.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "I\'m from Britain." (nước Anh, không phải nước Mỹ) → False.',
    tags: ['Britain', 'America'],
  }),
  makeReadingTF({
    code: 102, qNum: 17, page: 4, unitId: 'unit-2',
    questionText: 'She has breakfast at six thirty.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "...and have breakfast at six thirty." → True.',
    tags: ['have breakfast', 'thirty'],
  }),
  makeReadingTF({
    code: 102, qNum: 18, page: 4, unitId: 'unit-8',
    questionText: 'Her favourite subject is art because she wants to be a painter.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "My favourite subject is art because I want to be a painter." → True.',
    tags: ['art', 'painter'],
  }),
  makeReadingTF({
    code: 102, qNum: 19, page: 4, unitId: 'unit-3',
    questionText: 'She listens to music on Sundays.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "On Saturdays, I listen to music. On Sundays, I ride a bike..." (nghe nhạc vào thứ Bảy) → False.',
    tags: ['Saturday', 'Sunday', 'listen to music'],
  }),
  makeReadingTF({
    code: 102, qNum: 20, page: 4, unitId: 'unit-3',
    questionText: 'Lucy can ride a bike and she goes to school at the weekend.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "At the weekend, I don\'t go to school." (cuối tuần không đi học) → False.',
    tags: ['ride a bike', 'weekend'],
  }),
  makeWordReorder({
    code: 102, qNum: 21, page: 4, unitId: 'unit-2',
    wordTokens: ['get', 'time', 'do', 'What', 'you', 'up', '?'],
    acceptedAnswers: ['What time do you get up?'],
    explanationVi: 'Mẫu câu hỏi giờ làm hoạt động: What time do you get up?',
    grammarPoint: 'What time do you + V?',
    tags: ['get up'],
  }),
  makeWordReorder({
    code: 102, qNum: 22, page: 4, unitId: 'unit-3',
    wordTokens: ['today', 'day', 'What', 'it', 'is', '?'],
    acceptedAnswers: ['What day is it today?'],
    explanationVi: 'Mẫu câu hỏi thứ trong tuần: What day is it today?',
    grammarPoint: 'What day is it today?',
    tags: ['day', 'today'],
  }),
  makeWordReorder({
    code: 102, qNum: 23, page: 4, unitId: 'unit-5',
    wordTokens: ['play', 'the', 'Can', 'piano', 'she', '?'],
    acceptedAnswers: ['Can she play the piano?'],
    explanationVi: 'Câu hỏi khả năng đảo "Can" lên đầu câu: Can she play the piano?',
    grammarPoint: 'Can + S + V?',
    tags: ['play the piano'],
  }),
  makeWordReorder({
    code: 102, qNum: 24, page: 4, unitId: 'unit-8',
    wordTokens: ['favourite', "What's", 'subject', 'your', '?'],
    acceptedAnswers: ["What's your favourite subject?"],
    explanationVi: "Mẫu câu hỏi môn học yêu thích: What's your favourite subject?",
    grammarPoint: "What's your favourite subject?",
    tags: ['favourite', 'subject'],
  }),
  makeWordReorder({
    code: 102, qNum: 25, page: 4, unitId: 'unit-9',
    wordTokens: ['sports', "When's", 'day', 'your', '?'],
    acceptedAnswers: ["When's your sports day?"],
    explanationVi: "Mẫu câu hỏi ngày hội thể thao: When's your sports day?",
    grammarPoint: "When's your sports day?",
    tags: ['sports day'],
  }),

  // ===================== MÃ ĐỀ 103 =====================
  makeListeningChoice({
    code: 103, qNum: 1, page: 5, unitId: 'unit-6',
    questionText: "Where is Bill's school?",
    options: ['in the city', 'in the town', 'in the mountains'],
    correctLetter: 'C',
    audioAsset: AUDIO_103,
    audioScript: "Where's your school, Bill? It's in the mountains.",
    explanationVi: 'Bill trả lời: "It\'s in the mountains." (ở vùng núi) → chọn C.',
    grammarPoint: "Where's your school? – It's in the ...",
    tags: ['mountains'],
  }),
  makeListeningChoice({
    code: 103, qNum: 2, page: 5, unitId: 'unit-8',
    questionText: "What is Lan's favourite subject?",
    options: ['IT', 'PE', 'art'],
    correctLetter: 'A',
    audioAsset: AUDIO_103,
    audioScript: "What's your favourite subject, Lan? It's IT.",
    explanationVi: 'Lan trả lời: "It\'s IT." (Môn Tin học) → chọn A.',
    grammarPoint: "What's your favourite subject?",
    tags: ['IT'],
  }),
  makeListeningChoice({
    code: 103, qNum: 3, page: 5, unitId: 'unit-10',
    questionText: 'Where was Phong last summer?',
    options: ['in Bangkok', 'in London', 'in Tokyo'],
    correctLetter: 'B',
    audioAsset: AUDIO_103,
    audioScript: 'Where were you last summer, Phong? I was in London.',
    explanationVi: 'Phong trả lời: "I was in London." (ở Luân Đôn) → chọn B.',
    grammarPoint: 'Where were you last summer? – I was in ...',
    tags: ['London'],
  }),
  makeListeningDictation({
    code: 103, qNum: 4, page: 5, unitId: 'unit-2',
    questionText: 'Mai goes to bed at nine ________.',
    acceptedAnswers: ['thirty', '30'],
    audioAsset: AUDIO_103,
    audioScript: 'Mai goes to bed at nine thirty.',
    explanationVi: 'Câu nghe là "Mai goes to bed at nine thirty." (9 giờ 30) → điền "thirty".',
    grammarPoint: 'at + giờ + phút',
    tags: ['go to bed', 'thirty'],
  }),
  makeListeningDictation({
    code: 103, qNum: 5, page: 5, unitId: 'unit-4',
    questionText: 'Minh wants some ________ to eat.',
    acceptedAnswers: ['grapes'],
    audioAsset: AUDIO_103,
    audioScript: 'Minh wants some grapes to eat.',
    explanationVi: 'Câu nghe là "Minh wants some grapes to eat." (quả nho) → điền "grapes".',
    grammarPoint: 'some + đồ ăn',
    tags: ['grapes'],
  }),
  makeOddOneOut({
    code: 103, qNum: 6, page: 5, unitId: 'unit-10',
    options: ['Bangkok', 'Sydney', 'beach', 'London'],
    correctLetter: 'C',
    explanationVi: 'beach (bãi biển) là địa điểm thiên nhiên; Bangkok, Sydney, London là tên các thành phố lớn → chọn C.',
    tags: ['Bangkok', 'Sydney', 'beach', 'London'],
  }),
  makeOddOneOut({
    code: 103, qNum: 7, page: 5, unitId: 'unit-3',
    options: ['Monday', 'Wednesday', 'Friday', 'yesterday'],
    correctLetter: 'D',
    explanationVi: 'yesterday (hôm qua) là trạng từ thời gian quá khứ; Monday, Wednesday, Friday là các thứ trong tuần → chọn D.',
    tags: ['Monday', 'Wednesday', 'Friday', 'yesterday'],
  }),
  makeOddOneOut({
    code: 103, qNum: 8, page: 5, unitId: 'unit-4',
    options: ['party', 'water', 'juice', 'lemonade'],
    correctLetter: 'A',
    explanationVi: 'party (bữa tiệc) là sự kiện; water, juice, lemonade là các đồ uống → chọn A.',
    tags: ['party', 'water', 'juice', 'lemonade'],
  }),
  makeOddOneOut({
    code: 103, qNum: 9, page: 5, unitId: 'unit-6',
    options: ['building', 'town', 'playground', 'computer room'],
    correctLetter: 'B',
    explanationVi: 'town (thị trấn) là địa điểm nơi trường tọa lạc; building, playground, computer room là cơ sở vật chất trong trường → chọn B.',
    tags: ['building', 'town', 'playground', 'computer room'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 10, page: 5, unitId: 'unit-1',
    questionText: "Where's Ben from? – ________ from Australia.",
    options: ["She's", "I'm", "He's", "You're"],
    correctLetter: 'C',
    explanationVi: 'Ben là tên bạn nam → dùng đại từ thay thế "He\'s" (He is).',
    grammarPoint: "He's from + quốc gia",
    tags: ['Australia'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 11, page: 5, unitId: 'unit-2',
    questionText: "________ time is it? – It's ten fifteen.",
    options: ['Where', 'When', 'Why', 'What'],
    correctLetter: 'D',
    explanationVi: 'Mẫu câu hỏi giờ cố định: What time is it? → chọn D.',
    grammarPoint: 'What time is it?',
    tags: ['fifteen'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 12, page: 5, unitId: 'unit-4',
    questionText: 'What do you want to ________? – I want some grapes.',
    options: ['eat', 'drink', 'cook', 'swim'],
    correctLetter: 'A',
    explanationVi: 'grapes (quả nho) là đồ ăn nên động từ phù hợp là "eat" (ăn).',
    grammarPoint: 'What do you want to eat?',
    tags: ['grapes', 'eat'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 13, page: 5, unitId: 'unit-6',
    questionText: 'How many computer rooms ________ there at your school? – There are two.',
    options: ['is', 'are', 'am', 'was'],
    correctLetter: 'B',
    explanationVi: 'Trong câu hỏi "How many + danh từ số nhiều" luôn dùng "are there".',
    grammarPoint: 'How many + N(số nhiều) + are there?',
    tags: ['computer room'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 14, page: 5, unitId: 'unit-7',
    questionText: 'What ________ do you have today? – I have history and geography.',
    options: ['days', 'months', 'subjects', 'buildings'],
    correctLetter: 'C',
    explanationVi: 'Câu trả lời là tên môn học (history and geography) → câu hỏi dùng "subjects" (các môn học).',
    grammarPoint: 'What subjects do you have today?',
    tags: ['history and geography', 'subject'],
  }),
  makeGrammarMcq({
    code: 103, qNum: 15, page: 5, unitId: 'unit-10',
    questionText: 'Were you in the countryside last weekend? – No, I ________.',
    options: ['was', "weren't", "isn't", "wasn't"],
    correctLetter: 'D',
    explanationVi: 'Chủ ngữ "I" ở thì quá khứ đơn dạng phủ định (No) dùng "wasn\'t" → No, I wasn\'t.',
    grammarPoint: "Were you ...? – No, I wasn't.",
    tags: ['countryside', 'last weekend'],
  }),
  makeReadingTF({
    code: 103, qNum: 16, page: 6, unitId: 'unit-4',
    questionText: "Bill's birthday is in April.",
    isTrue: false,
    explanationVi: 'Trong bài viết: "My birthday is in March." (tháng 3, không phải tháng 4) → False.',
    tags: ['March', 'April'],
  }),
  makeReadingTF({
    code: 103, qNum: 17, page: 6, unitId: 'unit-7',
    questionText: 'He has four subjects at school on Fridays.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "Today is Friday. I have maths, English, science and PE at school." (đúng 4 môn) → True.',
    tags: ['Friday', 'maths', 'English', 'science', 'PE'],
  }),
  makeReadingTF({
    code: 103, qNum: 18, page: 6, unitId: 'unit-8',
    questionText: 'He wants to be a maths teacher.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "...because I want to be a maths teacher." → True.',
    tags: ['maths teacher'],
  }),
  makeReadingTF({
    code: 103, qNum: 19, page: 6, unitId: 'unit-9',
    questionText: 'His school sports day is in December.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "Our school sports day is in December." → True.',
    tags: ['sports day', 'December'],
  }),
  makeReadingTF({
    code: 103, qNum: 20, page: 6, unitId: 'unit-5',
    questionText: 'Bill can roller skate and play the guitar.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "I can play the guitar, but I can\'t roller skate." (không biết trượt patin) → False.',
    tags: ['play the guitar', 'roller skate'],
  }),
  makeWordReorder({
    code: 103, qNum: 21, page: 6, unitId: 'unit-1',
    wordTokens: ['from', 'is', 'He', 'Singapore', '.'],
    acceptedAnswers: ['He is from Singapore.'],
    explanationVi: 'Câu trần thuật giới thiệu quê quán: He is from Singapore.',
    grammarPoint: 'He is from + quốc gia.',
    tags: ['Singapore'],
  }),
  makeWordReorder({
    code: 103, qNum: 22, page: 6, unitId: 'unit-4',
    wordTokens: ['birthday', 'your', "When's", '?'],
    acceptedAnswers: ["When's your birthday?"],
    explanationVi: "Mẫu câu hỏi sinh nhật: When's your birthday?",
    grammarPoint: "When's your birthday?",
    tags: ['birthday'],
  }),
  makeWordReorder({
    code: 103, qNum: 23, page: 6, unitId: 'unit-5',
    wordTokens: ['ride', 'can', 'a', 'I', 'bike', '.'],
    acceptedAnswers: ['I can ride a bike.'],
    explanationVi: 'Câu nói về khả năng: I can ride a bike.',
    grammarPoint: 'S + can + V nguyên mẫu.',
    tags: ['ride a bike'],
  }),
  makeWordReorder({
    code: 103, qNum: 24, page: 6, unitId: 'unit-8',
    wordTokens: ['like', 'you', 'Why', 'do', 'art', '?'],
    acceptedAnswers: ['Why do you like art?'],
    explanationVi: 'Mẫu câu hỏi lý do thích môn học: Why do you like art?',
    grammarPoint: 'Why do you like + môn học?',
    tags: ['why', 'art'],
  }),
  makeWordReorder({
    code: 103, qNum: 25, page: 6, unitId: 'unit-10',
    wordTokens: ['in', 'was', 'I', 'Tokyo', 'summer', 'last', '.'],
    acceptedAnswers: ['I was in Tokyo last summer.'],
    explanationVi: 'Câu quá khứ đơn: I was in Tokyo last summer.',
    grammarPoint: 'I was in + địa điểm + last summer.',
    tags: ['Tokyo', 'last summer'],
  }),

  // ===================== MÃ ĐỀ 104 =====================
  makeListeningChoice({
    code: 104, qNum: 1, page: 7, unitId: 'unit-1',
    questionText: 'Where is Ken from?',
    options: ['Thailand', 'Japan', 'Australia'],
    correctLetter: 'C',
    audioAsset: AUDIO_104,
    audioScript: "Where's Ken from? He's from Australia.",
    explanationVi: 'Bài nghe nói: "He\'s from Australia." (nước Úc) → chọn C.',
    grammarPoint: "Where's he from? – He's from ...",
    tags: ['Australia'],
  }),
  makeListeningChoice({
    code: 104, qNum: 2, page: 7, unitId: 'unit-3',
    questionText: 'What day is it today?',
    options: ['Tuesday', 'Thursday', 'Saturday'],
    correctLetter: 'A',
    audioAsset: AUDIO_104,
    audioScript: "What day is it today? It's Tuesday.",
    explanationVi: 'Bài nghe nói: "It\'s Tuesday." (Thứ Ba) → chọn A.',
    grammarPoint: 'What day is it today?',
    tags: ['Tuesday'],
  }),
  makeListeningChoice({
    code: 104, qNum: 3, page: 7, unitId: 'unit-10',
    questionText: 'Where was Linh yesterday?',
    options: ['on the beach', 'at the campsite', 'in the countryside'],
    correctLetter: 'B',
    audioAsset: AUDIO_104,
    audioScript: 'Were you at the campsite yesterday, Linh? Yes, I was.',
    explanationVi: 'Hội thoại hỏi "Were you at the campsite yesterday, Linh?" – Linh đáp "Yes, I was." → chọn B.',
    grammarPoint: 'Were you at the campsite yesterday?',
    tags: ['campsite', 'yesterday'],
  }),
  makeListeningDictation({
    code: 104, qNum: 4, page: 7, unitId: 'unit-2',
    questionText: 'Nam goes to school at six ________.',
    acceptedAnswers: ['forty-five', 'forty five', '45'],
    audioAsset: AUDIO_104,
    audioScript: 'Nam goes to school at six forty-five.',
    explanationVi: 'Câu nghe là "Nam goes to school at six forty-five." (6 giờ 45) → điền "forty-five".',
    grammarPoint: 'at + giờ + phút (forty-five)',
    tags: ['go to school', 'forty-five'],
  }),
  makeListeningDictation({
    code: 104, qNum: 5, page: 7, unitId: 'unit-8',
    questionText: 'Mary wants to be a ________.',
    acceptedAnswers: ['painter'],
    audioAsset: AUDIO_104,
    audioScript: 'Mary wants to be a painter.',
    explanationVi: 'Câu nghe là "Mary wants to be a painter." (họa sĩ) → điền "painter".',
    grammarPoint: 'want to be a/an + nghề nghiệp',
    tags: ['painter'],
  }),
  makeOddOneOut({
    code: 104, qNum: 6, page: 7, unitId: 'unit-1',
    options: ['Viet Nam', 'Britain', 'friend', 'Australia'],
    correctLetter: 'C',
    explanationVi: 'friend (người bạn) là danh từ chỉ người; Viet Nam, Britain, Australia là tên quốc gia → chọn C.',
    tags: ['Viet Nam', 'Britain', 'Australia'],
  }),
  makeOddOneOut({
    code: 104, qNum: 7, page: 7, unitId: 'unit-2',
    options: ["o'clock", 'fifteen', 'thirty', 'breakfast'],
    correctLetter: 'D',
    explanationVi: 'breakfast (bữa sáng) là bữa ăn; o\'clock, fifteen, thirty là các từ dùng để nói giờ → chọn D.',
    tags: ["o'clock", 'fifteen', 'thirty'],
  }),
  makeOddOneOut({
    code: 104, qNum: 8, page: 7, unitId: 'unit-6',
    options: ['playground', 'city', 'mountains', 'town'],
    correctLetter: 'A',
    explanationVi: 'playground (sân chơi) là cơ sở vật chất trong trường; city, mountains, town là địa điểm khu vực → chọn A.',
    tags: ['playground', 'city', 'mountains', 'town'],
  }),
  makeOddOneOut({
    code: 104, qNum: 9, page: 7, unitId: 'unit-9',
    options: ['May', 'Sunday', 'July', 'August'],
    correctLetter: 'B',
    explanationVi: 'Sunday (Chủ Nhật) là thứ trong tuần; May, July, August là các tháng trong năm → chọn B.',
    tags: ['May', 'Sunday', 'July', 'August'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 10, page: 7, unitId: 'unit-1',
    questionText: "Where are you ________? – I'm from Japan.",
    options: ['in', 'at', 'from', 'on'],
    correctLetter: 'C',
    explanationVi: 'Mẫu câu hỏi quê quán: Where are you from? → chọn C.',
    grammarPoint: 'Where are you from?',
    tags: ['Japan', 'from'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 11, page: 7, unitId: 'unit-2',
    questionText: 'What time do you ________ breakfast? – At six forty-five.',
    options: ['go', 'get', 'do', 'have'],
    correctLetter: 'D',
    explanationVi: 'Cụm từ đúng là "have breakfast" (ăn sáng) → chọn D.',
    grammarPoint: 'have breakfast',
    tags: ['have breakfast'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 12, page: 7, unitId: 'unit-3',
    questionText: 'What do you do on Sundays? – I ________ to music.',
    options: ['listen', 'study', 'do', 'play'],
    correctLetter: 'A',
    explanationVi: 'Cụm từ đúng là "listen to music" (nghe nhạc) → chọn A.',
    grammarPoint: 'listen to music',
    tags: ['listen to music', 'Sunday'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 13, page: 7, unitId: 'unit-9',
    questionText: "Is your sports day in June? – No, it isn't. It's ________ September.",
    options: ['on', 'in', 'at', 'to'],
    correctLetter: 'B',
    explanationVi: 'Trước tên tháng (September) luôn dùng giới từ "in".',
    grammarPoint: 'in + tháng',
    tags: ['June', 'September', 'sports day'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 14, page: 7, unitId: 'unit-6',
    questionText: 'How many playgrounds are there at your school? – There ________ one.',
    options: ['are', 'were', 'is', 'am'],
    correctLetter: 'C',
    explanationVi: 'Số lượng là "one" (1 sân chơi, số ít) nên dùng "There is one." → chọn C.',
    grammarPoint: 'There is + one (số ít)',
    tags: ['playground'],
  }),
  makeGrammarMcq({
    code: 104, qNum: 15, page: 7, unitId: 'unit-10',
    questionText: 'Were you ________ the beach yesterday? – Yes, I was.',
    options: ['in', 'from', 'to', 'on'],
    correctLetter: 'D',
    explanationVi: 'Cụm giới từ cố định: "on the beach" (trên bãi biển) → chọn D.',
    grammarPoint: 'Giới từ nơi chốn: on the beach',
    tags: ['beach', 'yesterday'],
  }),
  makeReadingTF({
    code: 104, qNum: 16, page: 8, unitId: 'unit-6',
    questionText: "Mai's school is in the town.",
    isTrue: true,
    explanationVi: 'Trong bài viết: "My school is in the town." → True.',
    tags: ['town'],
  }),
  makeReadingTF({
    code: 104, qNum: 17, page: 8, unitId: 'unit-6',
    questionText: 'There are two gardens at her school.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "There are two buildings and a garden at my school." (chỉ có 1 khu vườn, 2 tòa nhà) → False.',
    tags: ['building', 'garden'],
  }),
  makeReadingTF({
    code: 104, qNum: 18, page: 8, unitId: 'unit-8',
    questionText: 'Her favourite subject is IT.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "My favourite subject is IT." → True.',
    tags: ['IT'],
  }),
  makeReadingTF({
    code: 104, qNum: 19, page: 8, unitId: 'unit-10',
    questionText: 'She was in the mountains last weekend.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "Last weekend, I was at the campsite with my friends." (ở khu cắm trại) → False.',
    tags: ['campsite', 'mountains'],
  }),
  makeReadingTF({
    code: 104, qNum: 20, page: 8, unitId: 'unit-5',
    questionText: 'Mai has art on Tuesdays and she can draw.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "Today is Tuesday. I have Vietnamese, maths, art and IT... I can draw and swim..." → True.',
    tags: ['Tuesday', 'art', 'draw'],
  }),
  makeWordReorder({
    code: 104, qNum: 21, page: 8, unitId: 'unit-2',
    wordTokens: ['to', 'go', 'I', 'school', 'seven', 'at', "o'clock", '.'],
    acceptedAnswers: ["I go to school at seven o'clock."],
    explanationVi: "Câu kể hoạt động hằng ngày: I go to school at seven o'clock.",
    grammarPoint: "I + hoạt động + at + giờ o'clock.",
    tags: ['go to school', "o'clock"],
  }),
  makeWordReorder({
    code: 104, qNum: 22, page: 8, unitId: 'unit-4',
    wordTokens: ['some', 'want', 'I', 'juice', '.'],
    acceptedAnswers: ['I want some juice.'],
    explanationVi: 'Câu nói đồ uống mong muốn: I want some juice.',
    grammarPoint: 'I want some + đồ uống.',
    tags: ['juice'],
  }),
  makeWordReorder({
    code: 104, qNum: 23, page: 8, unitId: 'unit-6',
    wordTokens: ['school', 'your', "Where's", '?'],
    acceptedAnswers: ["Where's your school?"],
    explanationVi: "Mẫu câu hỏi vị trí trường học: Where's your school?",
    grammarPoint: "Where's your school?",
    tags: ['school'],
  }),
  makeWordReorder({
    code: 104, qNum: 24, page: 8, unitId: 'unit-7',
    wordTokens: ['on', 'I', 'it', 'have', 'Mondays', '.'],
    acceptedAnswers: ['I have it on Mondays.'],
    explanationVi: 'Câu trả lời lịch học môn nào đó: I have it on Mondays.',
    grammarPoint: 'I have it on + thứ + s.',
    tags: ['Monday'],
  }),
  makeWordReorder({
    code: 104, qNum: 25, page: 8, unitId: 'unit-9',
    wordTokens: ['sports', 'your', 'Is', 'day', 'May', 'in', '?'],
    acceptedAnswers: ['Is your sports day in May?'],
    explanationVi: 'Câu hỏi Yes/No về ngày hội thể thao: Is your sports day in May?',
    grammarPoint: 'Is your sports day in + tháng?',
    tags: ['sports day', 'May'],
  }),

  // ===================== MÃ ĐỀ 105 =====================
  makeListeningChoice({
    code: 105, qNum: 1, page: 9, unitId: 'unit-4',
    questionText: "When's Hoa's birthday?",
    options: ['in January', 'in March', 'in April'],
    correctLetter: 'B',
    audioAsset: AUDIO_105,
    audioScript: "When's your birthday, Hoa? It's in March.",
    explanationVi: 'Hoa trả lời: "It\'s in March." (vào tháng Ba) → chọn B.',
    grammarPoint: "When's your birthday? – It's in ...",
    tags: ['birthday', 'March'],
  }),
  makeListeningChoice({
    code: 105, qNum: 2, page: 9, unitId: 'unit-6',
    questionText: "How many computer rooms are there at Tom's school?",
    options: ['one', 'two', 'three'],
    correctLetter: 'B',
    audioAsset: AUDIO_105,
    audioScript: 'How many computer rooms are there at your school, Tom? There are two.',
    explanationVi: 'Tom trả lời: "There are two." (có hai phòng tin học) → chọn B.',
    grammarPoint: 'How many ... are there? – There are two.',
    tags: ['computer room'],
  }),
  makeListeningChoice({
    code: 105, qNum: 3, page: 9, unitId: 'unit-7',
    questionText: 'What subjects does Lan have today?',
    options: ['maths and science', 'Vietnamese and art', 'English and music'],
    correctLetter: 'C',
    audioAsset: AUDIO_105,
    audioScript: 'What subjects do you have today, Lan? I have English and music.',
    explanationVi: 'Lan trả lời: "I have English and music." (tiếng Anh và Âm nhạc) → chọn C.',
    grammarPoint: 'What subjects do you have today?',
    tags: ['English', 'music'],
  }),
  makeListeningDictation({
    code: 105, qNum: 4, page: 9, unitId: 'unit-5',
    questionText: 'Ben can play the ________.',
    acceptedAnswers: ['guitar'],
    audioAsset: AUDIO_105,
    audioScript: 'Ben can play the guitar.',
    explanationVi: 'Câu nghe là "Ben can play the guitar." (chơi đàn ghi-ta) → điền "guitar".',
    grammarPoint: 'play the guitar',
    tags: ['play the guitar'],
  }),
  makeListeningDictation({
    code: 105, qNum: 5, page: 9, unitId: 'unit-10',
    questionText: 'Last summer, Lucy was in ________.',
    acceptedAnswers: ['Sydney'],
    audioAsset: AUDIO_105,
    audioScript: 'Last summer, Lucy was in Sydney.',
    explanationVi: 'Câu nghe là "Last summer, Lucy was in Sydney." → điền "Sydney".',
    grammarPoint: 'was in + thành phố',
    tags: ['Sydney'],
  }),
  makeOddOneOut({
    code: 105, qNum: 6, page: 9, unitId: 'unit-10',
    options: ['Sydney', 'Tokyo', 'Bangkok', 'Thailand'],
    correctLetter: 'D',
    explanationVi: 'Thailand (Thái Lan) là tên quốc gia; Sydney, Tokyo, Bangkok là tên các thành phố → chọn D.',
    tags: ['Sydney', 'Tokyo', 'Bangkok', 'Thailand'],
  }),
  makeOddOneOut({
    code: 105, qNum: 7, page: 9, unitId: 'unit-5',
    options: ['Tuesday', 'roller skate', 'swim', 'cook'],
    correctLetter: 'A',
    explanationVi: 'Tuesday (Thứ Ba) là thứ trong tuần; roller skate, swim, cook là động từ chỉ khả năng → chọn A.',
    tags: ['Tuesday', 'roller skate', 'swim', 'cook'],
  }),
  makeOddOneOut({
    code: 105, qNum: 8, page: 9, unitId: 'unit-4',
    options: ['water', 'chips', 'juice', 'lemonade'],
    correctLetter: 'B',
    explanationVi: 'chips (khoai tây chiên) là đồ ăn; water, juice, lemonade là đồ uống → chọn B.',
    tags: ['water', 'chips', 'juice', 'lemonade'],
  }),
  makeOddOneOut({
    code: 105, qNum: 9, page: 9, unitId: 'unit-8',
    options: ['English', 'music', 'teacher', 'science'],
    correctLetter: 'C',
    explanationVi: 'teacher (giáo viên) là nghề nghiệp; English, music, science là các môn học → chọn C.',
    tags: ['English', 'music', 'teacher', 'science'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 10, page: 9, unitId: 'unit-1',
    questionText: "Where's Mary from? – ________ from America.",
    options: ["He's", "I'm", "She's", "They're"],
    correctLetter: 'C',
    explanationVi: 'Mary là tên bạn nữ → dùng "She\'s" (She is).',
    grammarPoint: "She's from + quốc gia",
    tags: ['America'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 11, page: 9, unitId: 'unit-2',
    questionText: 'What time do you go to school? – I go to school at six ________.',
    options: ['time', 'clock', 'at', 'thirty'],
    correctLetter: 'D',
    explanationVi: 'Nói 6 giờ 30 phút là "six thirty" → chọn D.',
    grammarPoint: 'at + giờ + phút',
    tags: ['go to school', 'thirty'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 12, page: 9, unitId: 'unit-4',
    questionText: 'What do you want to ________? – I want some water.',
    options: ['drink', 'eat', 'draw', 'cook'],
    correctLetter: 'A',
    explanationVi: 'water (nước lọc) là đồ uống nên dùng động từ "drink" (uống) → chọn A.',
    grammarPoint: 'What do you want to drink?',
    tags: ['water', 'drink'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 13, page: 9, unitId: 'unit-7',
    questionText: 'When do you have music? – I have it ________ Thursdays.',
    options: ['in', 'on', 'at', 'from'],
    correctLetter: 'B',
    explanationVi: 'Trước thứ trong tuần (Thursdays) luôn dùng giới từ "on" → chọn B.',
    grammarPoint: 'on + thứ',
    tags: ['music', 'Thursday'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 14, page: 9, unitId: 'unit-5',
    questionText: 'Can she play the piano? – No, she ________, but she can sing.',
    options: ['can', "isn't", "can't", "wasn't"],
    correctLetter: 'C',
    explanationVi: 'Câu hỏi dùng "Can" thì câu trả lời phủ định (No) dùng "can\'t": No, she can\'t.',
    grammarPoint: "Can she ...? – No, she can't.",
    tags: ['play the piano', 'can'],
  }),
  makeGrammarMcq({
    code: 105, qNum: 15, page: 9, unitId: 'unit-8',
    questionText: 'Why do you like art? – Because I want to be a ________.',
    options: ['maths teacher', 'English teacher', 'sports day', 'painter'],
    correctLetter: 'D',
    explanationVi: 'Thích môn Mỹ thuật (art) vì muốn trở thành họa sĩ (a painter) → chọn D.',
    grammarPoint: 'Why do you like art? – Because I want to be a painter.',
    tags: ['art', 'painter'],
  }),
  makeReadingTF({
    code: 105, qNum: 16, page: 10, unitId: 'unit-6',
    questionText: "Nam's school is in the mountains.",
    isTrue: false,
    explanationVi: 'Trong bài viết: "My school is in the city." (ở thành phố) → False.',
    tags: ['city', 'mountains'],
  }),
  makeReadingTF({
    code: 105, qNum: 17, page: 10, unitId: 'unit-2',
    questionText: 'He has breakfast at six fifteen.',
    isTrue: true,
    explanationVi: 'Trong bài viết: "Every morning, I have breakfast at six fifteen." → True.',
    tags: ['have breakfast', 'fifteen'],
  }),
  makeReadingTF({
    code: 105, qNum: 18, page: 10, unitId: 'unit-8',
    questionText: 'Nam wants to be a maths teacher.',
    isTrue: false,
    explanationVi: 'Trong bài viết: "...because I want to be an English teacher." (giáo viên tiếng Anh, không phải Toán) → False.',
    tags: ['English teacher', 'maths teacher'],
  }),
  makeReadingTF({
    code: 105, qNum: 19, page: 10, unitId: 'unit-10',
    questionText: 'He was in Sydney last summer.',
    isTrue: false,
    explanationVi: 'Đoạn văn của Nam hoàn toàn không nói Nam ở Sydney hè năm ngoái → False.',
    tags: ['Sydney'],
  }),
  makeReadingTF({
    code: 105, qNum: 20, page: 10, unitId: 'unit-8',
    questionText: 'Nam likes PE because he can swim and play football.',
    isTrue: false,
    explanationVi: 'Trong bài viết: môn yêu thích của Nam là English, không nhắc đến thích PE hay chơi bóng đá → False.',
    tags: ['PE', 'swim'],
  }),
  makeWordReorder({
    code: 105, qNum: 21, page: 10, unitId: 'unit-1',
    wordTokens: ['she', 'from', "Where's", '?'],
    acceptedAnswers: ["Where's she from?"],
    explanationVi: "Mẫu câu hỏi quê quán: Where's she from?",
    grammarPoint: "Where's she from?",
    tags: ['Where', 'from'],
  }),
  makeWordReorder({
    code: 105, qNum: 22, page: 10, unitId: 'unit-3',
    wordTokens: ['do', 'housework', 'on', 'I', 'Saturdays', '.'],
    acceptedAnswers: ['I do housework on Saturdays.'],
    explanationVi: 'Câu nói hoạt động ngày thứ Bảy: I do housework on Saturdays.',
    grammarPoint: 'I + hoạt động + on + thứ + s.',
    tags: ['do housework', 'Saturday'],
  }),
  makeWordReorder({
    code: 105, qNum: 23, page: 10, unitId: 'unit-5',
    wordTokens: ['you', 'Can', 'swim', '?'],
    acceptedAnswers: ['Can you swim?'],
    explanationVi: 'Câu hỏi khả năng: Can you swim?',
    grammarPoint: 'Can you + V?',
    tags: ['can', 'swim'],
  }),
  makeWordReorder({
    code: 105, qNum: 24, page: 10, unitId: 'unit-8',
    wordTokens: ['be', 'I', 'to', 'want', 'a', 'teacher', 'maths', '.'],
    acceptedAnswers: ['I want to be a maths teacher.'],
    explanationVi: 'Câu nói nghề nghiệp mơ ước: I want to be a maths teacher.',
    grammarPoint: 'I want to be a/an + nghề nghiệp.',
    tags: ['maths teacher'],
  }),
  makeWordReorder({
    code: 105, qNum: 25, page: 10, unitId: 'unit-10',
    wordTokens: ['were', 'last', 'Where', 'you', 'summer', '?'],
    acceptedAnswers: ['Where were you last summer?'],
    explanationVi: 'Mẫu câu hỏi quá khứ đơn: Where were you last summer?',
    grammarPoint: 'Where were you last summer?',
    tags: ['were', 'last summer'],
  }),
  ...G4_MIDTERM2_QUESTIONS,
  ...HK2_MOCK_EXAM_QUESTIONS,
  ...HK2_PDF_MOCK_EXAM_QUESTIONS,
];

const ALL_MOCK_EXAM_QUESTIONS: QuestionItem[] = [
  ...MOCK_EXAM_QUESTIONS,
  ...GRADE_5_HK1_MOCK_QUESTIONS,
];

const ALL_MOCK_EXAMS: MockExamMeta[] = [
  ...MOCK_EXAMS,
  ...GRADE_5_HK1_MOCK_EXAMS,
];

const MOCK_BY_ID = new Map(ALL_MOCK_EXAM_QUESTIONS.map((q) => [q.id, q]));

export function getMockExamQuestionById(id: string): QuestionItem | undefined {
  return questionOverlayStore.resolveQuestion(MOCK_BY_ID.get(id), id);
}

export function getMockExamQuestions(code: number): QuestionItem[] {
  return questionOverlayStore.applyOverlayToList(
    ALL_MOCK_EXAM_QUESTIONS.filter((q) => q.originalPart === code),
    { appendCustomSource: 'OFFICIAL_OUTLINE', partFilter: code }
  );
}

export function getMockExamMeta(code: number): MockExamMeta | undefined {
  return ALL_MOCK_EXAMS.find((m) => m.code === code);
}
