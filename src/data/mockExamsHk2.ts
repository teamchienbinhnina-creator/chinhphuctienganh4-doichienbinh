import type { PassageItem, QuestionItem } from '../types/curriculum';
import type { MockExamMeta } from './mockExams';

const HK2_SOURCE_DOC =
  'Bo-3-Ma-De-Kiem-Tra-HK2-Tieng-Anh-4 (Global Success 4 · Units 11–20 · 2026–2027)';

export const HK2_MOCK_EXAMS: MockExamMeta[] = [
  {
    code: 201,
    semester: 'hk2',
    title: 'Mã đề 201',
    subtitleVi: 'Kiểm tra cuối Học kì II – Tiếng Anh Lớp 4',
    schoolName: 'Bộ đề chuẩn Global Success 4 (HK2)',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioLabel: 'Giọng đọc Tiếng Anh tích hợp (1x / 0.78x)',
    focusSummaryVi:
      'Địa chỉ nhà, nghề nghiệp, ngoại hình, thời tiết hôm qua, chỉ đường, mua sắm & trại hè (Unit 11–20).',
    tapescript: [
      { num: 1, text: 'A: Where do you live, Nam? – B: I live at 25 Quang Trung Street.' },
      { num: 2, text: 'A: What does your uncle do? – B: He is a farmer. He works on a farm.' },
      { num: 3, text: 'A: What was the weather like in Ha Noi yesterday? – B: It was rainy and windy.' },
      { num: 4, text: 'This school bag is ninety thousand dong.' },
      { num: 5, text: 'The children are dancing around the campfire.' },
    ],
  },
  {
    code: 202,
    semester: 'hk2',
    title: 'Mã đề 202',
    subtitleVi: 'Kiểm tra cuối Học kì II – Tiếng Anh Lớp 4',
    schoolName: 'Bộ đề chuẩn Global Success 4 (HK2)',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioLabel: 'Giọng đọc Tiếng Anh tích hợp (1x / 0.78x)',
    focusSummaryVi:
      'Miêu tả ngoại hình, hoạt động hằng ngày, cuối tuần gia đình, biển báo giao thông & động vật (Unit 11–20).',
    tapescript: [
      { num: 1, text: 'A: What does your sister look like, Linh? – B: She is tall and slim.' },
      { num: 2, text: 'A: Where does Tom go on Saturdays? – B: He goes to the swimming pool.' },
      { num: 3, text: 'A: How can I get to the bookshop? – B: Go straight and turn right.' },
      { num: 4, text: 'In the evening, I wash the dishes with my sister.' },
      { num: 5, text: 'I like peacocks because they dance beautifully.' },
    ],
  },
  {
    code: 203,
    semester: 'hk2',
    title: 'Mã đề 203',
    subtitleVi: 'Kiểm tra cuối Học kì II – Tiếng Anh Lớp 4',
    schoolName: 'Bộ đề chuẩn Global Success 4 (HK2)',
    academicYear: '2026–2027',
    durationMinutes: 40,
    totalQuestions: 25,
    pointsPerQuestion: 0.4,
    audioLabel: 'Giọng đọc Tiếng Anh tích hợp (1x / 0.78x)',
    focusSummaryVi:
      'Làng quê yên bình, vị trí cửa hàng (between/opposite), giá tiền, vườn thú & cắm trại mùa hè (Unit 11–20).',
    tapescript: [
      { num: 1, text: 'A: What is your village like? – B: It is a quiet and beautiful village.' },
      { num: 2, text: 'A: Where is the bakery? – B: It is between the bookshop and the gift shop.' },
      { num: 3, text: 'A: What is Ben doing at the campsite? – B: He is putting up a tent.' },
      { num: 4, text: 'My mother is a nurse. She works at a hospital.' },
      { num: 5, text: 'It is sunny today, so we want to go to the water park.' },
    ],
  },
];

export const HK2_MOCK_EXAM_PASSAGES: Record<string, PassageItem> = {
  'mock-passage-201': {
    id: 'mock-passage-201',
    title: 'Reading Passage 201 – Minh’s Home, Family & Weekend',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 1,
    originalPart: 201,
    content:
      'Hello. My name is Minh. I live at 18 Le Loi Street with my family. It is a busy street in the city. My father is a doctor and he works at a big hospital. My mother is a teacher at a primary school. She is slim and has long black hair. In the evening, I wash the dishes and read books. On Saturdays, my family goes to the shopping centre near our house.',
  },
  'mock-passage-202': {
    id: 'mock-passage-202',
    title: 'Reading Passage 202 – Lan’s Saturday & Shopping Trip',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 2,
    originalPart: 202,
    content:
      'Hi, I am Lan. Yesterday was Saturday and the weather was sunny and windy. In the morning, I cleaned the floor and helped my mum with the cooking. In the afternoon, my mother and I went to the shopping centre. The bakery is opposite the bookshop. We bought a nice pink hat for my little sister. The hat was fifty thousand dong. In the evening, we watched a fun film at the cinema.',
  },
  'mock-passage-203': {
    id: 'mock-passage-203',
    title: 'Reading Passage 203 – Tom’s Zoo Visit & Summer Camp',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 3,
    originalPart: 203,
    content:
      'Hello! My name is Tom. Last Sunday, I went to the zoo with my classmates. We saw lions, giraffes, hippos and peacocks. I like giraffes because they run quickly, and my friend Mai likes peacocks because they dance beautifully. Today we are at our summer camp in the countryside. Nam is putting up a tent, Hoa is taking photos, and I am building a campfire with my teacher.',
  },
};

function makeHk2ListenChoice(params: {
  code: number;
  qNum: number;
  unitId: string;
  questionText: string;
  options: [string, string, string];
  correctLetter: 'A' | 'B' | 'C';
  audioScript: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  const letters = ['A', 'B', 'C'] as const;
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 1,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part A Task 1 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'listening',
    questionType: 'ListeningChoice',
    difficulty: 1,
    instruction: 'PART A. LISTENING · Task 1: Listen and choose A, B or C.',
    questionText: params.questionText,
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

function makeHk2ListenDictation(params: {
  code: number;
  qNum: number;
  unitId: string;
  questionText: string;
  acceptedAnswers: string[];
  audioScript: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 1,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part A Task 2 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'listening',
    questionType: 'ListeningDictation',
    difficulty: 2,
    instruction: 'PART A. LISTENING · Task 2: Listen and write ONE missing word.',
    questionText: params.questionText,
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

function makeHk2OddOneOut(params: {
  code: number;
  qNum: number;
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
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 1,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 1 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'vocabulary',
    questionType: 'MultipleChoice',
    difficulty: 1,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 1: Odd one out.',
    questionText: 'Choose the odd one out:',
    options: params.options.map((text, idx) => ({
      id: letters[idx],
      label: letters[idx],
      text,
    })),
    correctOptionIds: [params.correctLetter],
    explanationVi: params.explanationVi,
    grammarPoint: 'Phân nhóm từ vựng theo chủ đề HK2',
    vocabularyTags: params.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

function makeHk2GrammarMcq(params: {
  code: number;
  qNum: number;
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
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 2,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 2 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'grammar',
    questionType: 'MultipleChoice',
    difficulty: 2,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 2: Choose the correct answer.',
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

function makeHk2ReadingTF(params: {
  code: number;
  qNum: number;
  unitId: string;
  questionText: string;
  isTrue: boolean;
  explanationVi: string;
  tags: string[];
}): QuestionItem {
  return {
    id: `mock-${params.code}-q${params.qNum}`,
    sourceType: 'OFFICIAL_OUTLINE',
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 2,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part B Task 3 - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'reading',
    questionType: 'ReadingTrueFalse',
    difficulty: 2,
    instruction: 'PART B. READING & LANGUAGE FOCUS · Task 3: Read and choose True or False.',
    questionText: params.questionText,
    passageId: `mock-passage-${params.code}`,
    options: [
      { id: 'T', label: 'True', text: 'True (Đúng)' },
      { id: 'F', label: 'False', text: 'False (Sai)' },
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

function makeHk2WordReorder(params: {
  code: number;
  qNum: number;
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
    sourceDocument: HK2_SOURCE_DOC,
    sourcePage: 2,
    originalPart: params.code,
    originalQuestionNumber: params.qNum,
    rawSource: `Mã đề ${params.code} - Part C Writing - Q${params.qNum}`,
    unitId: params.unitId,
    skillId: 'writing',
    questionType: 'WordReorder',
    difficulty: 2,
    instruction: 'PART C. WRITING · Put the words in the correct order.',
    questionText: 'Put the words in the correct order.',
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

export const HK2_MOCK_EXAM_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // MÃ ĐỀ 201 (25 câu · Units 11–20)
  // =========================================================================
  makeHk2ListenChoice({
    code: 201,
    qNum: 1,
    unitId: 'unit-11',
    questionText: 'Where does Nam live?',
    options: ['At 15 Quang Trung Street', 'At 25 Quang Trung Street', 'In a quiet village'],
    correctLetter: 'B',
    audioScript: 'Where do you live, Nam? I live at 25 Quang Trung Street.',
    explanationVi: 'Nam trả lời: "I live at 25 Quang Trung Street." → Chọn B.',
    grammarPoint: 'Where do you live? – I live at + số nhà + tên đường.',
    tags: ['live', 'street'],
  }),
  makeHk2ListenChoice({
    code: 201,
    qNum: 2,
    unitId: 'unit-12',
    questionText: 'What does his uncle do?',
    options: ['A farmer', 'A worker', 'A nurse'],
    correctLetter: 'A',
    audioScript: 'What does your uncle do? He is a farmer. He works on a farm.',
    explanationVi: 'Lời thoại: "He is a farmer. He works on a farm." → Chọn A.',
    grammarPoint: 'What does he do? – He is a farmer.',
    tags: ['farmer', 'farm'],
  }),
  makeHk2ListenChoice({
    code: 201,
    qNum: 3,
    unitId: 'unit-16',
    questionText: 'What was the weather like in Ha Noi yesterday?',
    options: ['Sunny and hot', 'Cloudy and cool', 'Rainy and windy'],
    correctLetter: 'C',
    audioScript: 'What was the weather like in Ha Noi yesterday? It was rainy and windy.',
    explanationVi: 'Lời thoại: "It was rainy and windy." → Chọn C.',
    grammarPoint: 'What was the weather like yesterday? – It was ...',
    tags: ['rainy', 'windy'],
  }),
  makeHk2ListenDictation({
    code: 201,
    qNum: 4,
    unitId: 'unit-18',
    questionText: 'This school bag is _________ thousand dong.',
    acceptedAnswers: ['ninety', '90'],
    audioScript: 'This school bag is ninety thousand dong.',
    explanationVi: 'Lời thoại: "ninety thousand dong" (90 nghìn đồng) → Điền "ninety".',
    grammarPoint: 'Asking and answering about prices',
    tags: ['ninety', 'thousand'],
  }),
  makeHk2ListenDictation({
    code: 201,
    qNum: 5,
    unitId: 'unit-20',
    questionText: 'The children are _________ around the campfire.',
    acceptedAnswers: ['dancing'],
    audioScript: 'The children are dancing around the campfire.',
    explanationVi: 'Lời thoại: "The children are dancing around the campfire." → Điền "dancing".',
    grammarPoint: 'Present Continuous (be + V-ing)',
    tags: ['dancing', 'campfire'],
  }),

  // Part B Task 1: Odd one out (Q6–Q9)
  makeHk2OddOneOut({
    code: 201,
    qNum: 6,
    unitId: 'unit-11',
    options: ['street', 'road', 'village', 'noisy'],
    correctLetter: 'D',
    explanationVi: '"noisy" là tính từ (ồn ào), ba từ còn lại là danh từ chỉ nơi ở / đường phố.',
    tags: ['street', 'noisy'],
  }),
  makeHk2OddOneOut({
    code: 201,
    qNum: 7,
    unitId: 'unit-12',
    options: ['farmer', 'nurse', 'factory', 'driver'],
    correctLetter: 'C',
    explanationVi: '"factory" là nơi làm việc (nhà máy), ba từ còn lại là nghề nghiệp.',
    tags: ['farmer', 'factory'],
  }),
  makeHk2OddOneOut({
    code: 201,
    qNum: 8,
    unitId: 'unit-16',
    options: ['sunny', 'rainy', 'bakery', 'windy'],
    correctLetter: 'C',
    explanationVi: '"bakery" là địa điểm (tiệm bánh), ba từ còn lại là tính từ thời tiết.',
    tags: ['sunny', 'bakery'],
  }),
  makeHk2OddOneOut({
    code: 201,
    qNum: 9,
    unitId: 'unit-19',
    options: ['lion', 'giraffe', 'hippo', 'tent'],
    correctLetter: 'D',
    explanationVi: '"tent" là cái lều, ba từ còn lại là tên động vật hoang dã.',
    tags: ['lion', 'tent'],
  }),

  // Part B Task 2: Grammar & Vocabulary MCQ (Q10–Q15)
  makeHk2GrammarMcq({
    code: 201,
    qNum: 10,
    unitId: 'unit-11',
    questionText: 'My family lives _________ 42 Nguyen Trai Street.',
    options: ['at', 'on', 'between', 'under'],
    correctLetter: 'A',
    explanationVi: 'Trước địa chỉ có số nhà cụ thể dùng giới từ "at".',
    grammarPoint: 'live at + số nhà + tên đường',
    tags: ['at', 'address'],
  }),
  makeHk2GrammarMcq({
    code: 201,
    qNum: 11,
    unitId: 'unit-12',
    questionText: 'Where _________ your mother work? – She works at a nursing home.',
    options: ['do', 'does', 'is', 'are'],
    correctLetter: 'B',
    explanationVi: 'Chủ ngữ "your mother" số ít + động từ thường "work" → dùng trợ động từ "does".',
    grammarPoint: 'Where does he/she work?',
    tags: ['does', 'work'],
  }),
  makeHk2GrammarMcq({
    code: 201,
    qNum: 12,
    unitId: 'unit-13',
    questionText: 'What does your brother _________ like? – He is tall and big.',
    options: ['looks', 'looking', 'look', 'looked'],
    correctLetter: 'C',
    explanationVi: 'Sau trợ động từ "does", động từ "look" giữ nguyên mẫu.',
    grammarPoint: 'What does he/she look like?',
    tags: ['look like', 'tall'],
  }),
  makeHk2GrammarMcq({
    code: 201,
    qNum: 13,
    unitId: 'unit-14',
    questionText: 'I wash the dishes and watch TV _________ the evening.',
    options: ['at', 'on', 'in', 'to'],
    correctLetter: 'C',
    explanationVi: 'Cụm chỉ buổi trong ngày: in the morning / in the afternoon / in the evening.',
    grammarPoint: 'in the evening',
    tags: ['evening', 'preposition'],
  }),
  makeHk2GrammarMcq({
    code: 201,
    qNum: 14,
    unitId: 'unit-17',
    questionText: 'How can I _________ to the bookshop? – Go straight and turn left.',
    options: ['get', 'gets', 'getting', 'got'],
    correctLetter: 'A',
    explanationVi: 'Sau động từ khuyết thiếu "can", dùng động từ nguyên mẫu "get".',
    grammarPoint: 'How can I get to the ...?',
    tags: ['get to', 'directions'],
  }),
  makeHk2GrammarMcq({
    code: 201,
    qNum: 15,
    unitId: 'unit-19',
    questionText: 'Why do you like lions? – _________ they roar loudly.',
    options: ['What', 'Where', 'Because', 'When'],
    correctLetter: 'C',
    explanationVi: 'Câu hỏi "Why ...?" (Tại sao) luôn trả lời bằng "Because ..." (Bởi vì).',
    grammarPoint: 'Why do you like ...? – Because ...',
    tags: ['why', 'because', 'lions'],
  }),

  // Part B Task 3: Reading True / False (Q16–Q20)
  makeHk2ReadingTF({
    code: 201,
    qNum: 16,
    unitId: 'unit-11',
    questionText: 'Minh lives in a quiet village.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "I live at 18 Le Loi Street... It is a busy street in the city."',
    tags: ['street', 'city'],
  }),
  makeHk2ReadingTF({
    code: 201,
    qNum: 17,
    unitId: 'unit-12',
    questionText: 'Minh’s father works at a big hospital.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "My father is a doctor and he works at a big hospital."',
    tags: ['doctor', 'hospital'],
  }),
  makeHk2ReadingTF({
    code: 201,
    qNum: 18,
    unitId: 'unit-13',
    questionText: 'Minh’s mother is slim and has long black hair.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "She is slim and has long black hair."',
    tags: ['slim', 'long hair'],
  }),
  makeHk2ReadingTF({
    code: 201,
    qNum: 19,
    unitId: 'unit-14',
    questionText: 'Minh washes the dishes in the morning.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "In the evening, I wash the dishes and read books."',
    tags: ['evening', 'wash the dishes'],
  }),
  makeHk2ReadingTF({
    code: 201,
    qNum: 20,
    unitId: 'unit-15',
    questionText: 'On Saturdays, Minh’s family goes to the shopping centre.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "On Saturdays, my family goes to the shopping centre near our house."',
    tags: ['Saturdays', 'shopping centre'],
  }),

  // Part C: Word Reorder (Q21–Q25)
  makeHk2WordReorder({
    code: 201,
    qNum: 21,
    unitId: 'unit-11',
    wordTokens: ['live', 'Where', 'you', 'do', '?'],
    acceptedAnswers: ['Where do you live?'],
    explanationVi: 'Mẫu câu hỏi nơi ở: Where do you live?',
    grammarPoint: 'Where do you live?',
    tags: ['where', 'live'],
  }),
  makeHk2WordReorder({
    code: 201,
    qNum: 22,
    unitId: 'unit-12',
    wordTokens: ['a', 'works', 'at', 'She', 'hospital', '.'],
    acceptedAnswers: ['She works at a hospital.'],
    explanationVi: 'Câu nói nơi làm việc: She works at a hospital.',
    grammarPoint: 'He/She works at ...',
    tags: ['works', 'hospital'],
  }),
  makeHk2WordReorder({
    code: 201,
    qNum: 23,
    unitId: 'unit-16',
    wordTokens: ['was', 'It', 'yesterday', 'cloudy', '.'],
    acceptedAnswers: ['It was cloudy yesterday.'],
    explanationVi: 'Câu nói thời tiết hôm qua: It was cloudy yesterday.',
    grammarPoint: 'It was + weather adj + yesterday.',
    tags: ['cloudy', 'yesterday'],
  }),
  makeHk2WordReorder({
    code: 201,
    qNum: 24,
    unitId: 'unit-18',
    wordTokens: ['is', 'How', 'skirt', 'the', 'much', '?'],
    acceptedAnswers: ['How much is the skirt?'],
    explanationVi: 'Mẫu câu hỏi giá tiền: How much is the skirt?',
    grammarPoint: 'How much is the + noun?',
    tags: ['how much', 'skirt'],
  }),
  makeHk2WordReorder({
    code: 201,
    qNum: 25,
    unitId: 'unit-20',
    wordTokens: ['a', 'is', 'tent', 'putting', 'He', 'up', '.'],
    acceptedAnswers: ['He is putting up a tent.'],
    explanationVi: 'Thì hiện tại tiếp diễn: He is putting up a tent.',
    grammarPoint: 'He is putting up a tent.',
    tags: ['putting up a tent'],
  }),

  // =========================================================================
  // MÃ ĐỀ 202 (25 câu · Units 11–20)
  // =========================================================================
  makeHk2ListenChoice({
    code: 202,
    qNum: 1,
    unitId: 'unit-13',
    questionText: 'What does Linh’s sister look like?',
    options: ['Short and big', 'Tall and slim', 'Short and slim'],
    correctLetter: 'B',
    audioScript: 'What does your sister look like, Linh? She is tall and slim.',
    explanationVi: 'Linh nói: "She is tall and slim." → Chọn B.',
    grammarPoint: 'What does she look like? – She is tall and slim.',
    tags: ['tall', 'slim'],
  }),
  makeHk2ListenChoice({
    code: 202,
    qNum: 2,
    unitId: 'unit-15',
    questionText: 'Where does Tom go on Saturdays?',
    options: ['To the swimming pool', 'To the cinema', 'To the bookshop'],
    correctLetter: 'A',
    audioScript: 'Where does Tom go on Saturdays? He goes to the swimming pool.',
    explanationVi: 'Lời thoại: "He goes to the swimming pool." → Chọn A.',
    grammarPoint: 'Where does he go on Saturdays?',
    tags: ['swimming pool'],
  }),
  makeHk2ListenChoice({
    code: 202,
    qNum: 3,
    unitId: 'unit-17',
    questionText: 'How can you get to the bookshop?',
    options: ['Turn round and stop', 'Go straight and turn left', 'Go straight and turn right'],
    correctLetter: 'C',
    audioScript: 'How can I get to the bookshop? Go straight and turn right.',
    explanationVi: 'Lời thoại: "Go straight and turn right." → Chọn C.',
    grammarPoint: 'Go straight and turn right.',
    tags: ['go straight', 'turn right'],
  }),
  makeHk2ListenDictation({
    code: 202,
    qNum: 4,
    unitId: 'unit-14',
    questionText: 'In the evening, I wash the _________ with my sister.',
    acceptedAnswers: ['dishes'],
    audioScript: 'In the evening, I wash the dishes with my sister.',
    explanationVi: 'Lời thoại: "I wash the dishes with my sister." → Điền "dishes".',
    grammarPoint: 'wash the dishes',
    tags: ['dishes'],
  }),
  makeHk2ListenDictation({
    code: 202,
    qNum: 5,
    unitId: 'unit-19',
    questionText: 'I like peacocks because they dance _________.',
    acceptedAnswers: ['beautifully'],
    audioScript: 'I like peacocks because they dance beautifully.',
    explanationVi: 'Lời thoại: "because they dance beautifully." → Điền "beautifully".',
    grammarPoint: 'dance beautifully',
    tags: ['beautifully', 'peacocks'],
  }),

  // Part B Task 1: Odd one out (Q6–Q9)
  makeHk2OddOneOut({
    code: 202,
    qNum: 6,
    unitId: 'unit-13',
    options: ['tall', 'short', 'slim', 'face'],
    correctLetter: 'D',
    explanationVi: '"face" là danh từ (khuôn mặt), ba từ còn lại là tính từ miêu tả vóc dáng.',
    tags: ['tall', 'face'],
  }),
  makeHk2OddOneOut({
    code: 202,
    qNum: 7,
    unitId: 'unit-14',
    options: ['clean', 'wash', 'cook', 'floor'],
    correctLetter: 'D',
    explanationVi: '"floor" là danh từ (sàn nhà), ba từ còn lại là động từ làm việc nhà.',
    tags: ['clean', 'floor'],
  }),
  makeHk2OddOneOut({
    code: 202,
    qNum: 8,
    unitId: 'unit-17',
    options: ['turn left', 'turn right', 'go straight', 'water park'],
    correctLetter: 'D',
    explanationVi: '"water park" là địa điểm (công viên nước), ba cụm còn lại là cụm chỉ đường.',
    tags: ['turn left', 'water park'],
  }),
  makeHk2OddOneOut({
    code: 202,
    qNum: 9,
    unitId: 'unit-18',
    options: ['near', 'behind', 'opposite', 'thousand'],
    correctLetter: 'D',
    explanationVi: '"thousand" là số đếm (nghìn), ba từ còn lại là giới từ chỉ vị trí.',
    tags: ['near', 'thousand'],
  }),

  // Part B Task 2: Grammar & Vocabulary MCQ (Q10–Q15)
  makeHk2GrammarMcq({
    code: 202,
    qNum: 10,
    unitId: 'unit-11',
    questionText: '_________ is the village like? – It is a quiet village.',
    options: ['Where', 'What', 'When', 'Who'],
    correctLetter: 'B',
    explanationVi: 'Mẫu câu hỏi đặc điểm nơi ở: What is the village like?',
    grammarPoint: "What's the ... like?",
    tags: ['what', 'village'],
  }),
  makeHk2GrammarMcq({
    code: 202,
    qNum: 11,
    unitId: 'unit-13',
    questionText: 'My sister _________ long hair and big eyes.',
    options: ['have', 'is', 'has', 'are'],
    correctLetter: 'C',
    explanationVi: 'Chủ ngữ "My sister" số ít dùng "has" (có mái tóc dài và đôi mắt to).',
    grammarPoint: 'He/She has + đặc điểm ngoại hình.',
    tags: ['has', 'long hair'],
  }),
  makeHk2GrammarMcq({
    code: 202,
    qNum: 12,
    unitId: 'unit-15',
    questionText: 'On Sundays, my father _________ to the sports centre.',
    options: ['go', 'goes', 'going', 'to go'],
    correctLetter: 'B',
    explanationVi: 'Chủ ngữ "my father" số ít ở thì hiện tại đơn → động từ "go" thêm "-es" thành "goes".',
    grammarPoint: 'Present Simple: he/she goes',
    tags: ['goes', 'sports centre'],
  }),
  makeHk2GrammarMcq({
    code: 202,
    qNum: 13,
    unitId: 'unit-16',
    questionText: 'It _________ windy in Hoi An last weekend.',
    options: ['is', 'are', 'was', 'were'],
    correctLetter: 'C',
    explanationVi: '"last weekend" là quá khứ, chủ ngữ "It" số ít → dùng "was".',
    grammarPoint: 'Past Simple: It was ...',
    tags: ['was', 'windy'],
  }),
  makeHk2GrammarMcq({
    code: 202,
    qNum: 14,
    unitId: 'unit-18',
    questionText: 'How _________ is the T-shirt? – It is sixty thousand dong.',
    options: ['many', 'much', 'old', 'long'],
    correctLetter: 'B',
    explanationVi: 'Hỏi giá tiền dùng "How much".',
    grammarPoint: 'How much is ...?',
    tags: ['how much', 'T-shirt'],
  }),
  makeHk2GrammarMcq({
    code: 202,
    qNum: 15,
    unitId: 'unit-20',
    questionText: 'What are they doing now? – They _________ card games.',
    options: ['play', 'plays', 'is playing', 'are playing'],
    correctLetter: 'D',
    explanationVi: 'Chủ ngữ "They" + thì hiện tại tiếp diễn → "are playing".',
    grammarPoint: 'They are + V-ing.',
    tags: ['are playing', 'card games'],
  }),

  // Part B Task 3: Reading True / False (Q16–Q20)
  makeHk2ReadingTF({
    code: 202,
    qNum: 16,
    unitId: 'unit-16',
    questionText: 'Yesterday was sunny and windy.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "Yesterday was Saturday and the weather was sunny and windy."',
    tags: ['sunny', 'windy'],
  }),
  makeHk2ReadingTF({
    code: 202,
    qNum: 17,
    unitId: 'unit-14',
    questionText: 'In the morning, Lan watched TV with her brother.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "In the morning, I cleaned the floor and helped my mum with the cooking."',
    tags: ['cleaned the floor', 'cooking'],
  }),
  makeHk2ReadingTF({
    code: 202,
    qNum: 18,
    unitId: 'unit-18',
    questionText: 'The bakery is opposite the bookshop.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "The bakery is opposite the bookshop."',
    tags: ['bakery', 'opposite'],
  }),
  makeHk2ReadingTF({
    code: 202,
    qNum: 19,
    unitId: 'unit-18',
    questionText: 'The pink hat was eighty thousand dong.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "The hat was fifty thousand dong." (50 nghìn, không phải 80 nghìn).',
    tags: ['fifty thousand', 'hat'],
  }),
  makeHk2ReadingTF({
    code: 202,
    qNum: 20,
    unitId: 'unit-15',
    questionText: 'Lan and her mother watched a film at the cinema in the evening.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "In the evening, we watched a fun film at the cinema."',
    tags: ['cinema', 'film'],
  }),

  // Part C: Word Reorder (Q21–Q25)
  makeHk2WordReorder({
    code: 202,
    qNum: 21,
    unitId: 'unit-13',
    wordTokens: ['look', 'What', 'father', 'does', 'your', 'like', '?'],
    acceptedAnswers: ['What does your father look like?'],
    explanationVi: 'Mẫu câu hỏi ngoại hình: What does your father look like?',
    grammarPoint: 'What does ... look like?',
    tags: ['look like', 'father'],
  }),
  makeHk2WordReorder({
    code: 202,
    qNum: 22,
    unitId: 'unit-14',
    wordTokens: ['clean', 'in', 'the', 'I', 'floor', 'morning', 'the', '.'],
    acceptedAnswers: ['I clean the floor in the morning.'],
    explanationVi: 'Câu nói hoạt động buổi sáng: I clean the floor in the morning.',
    grammarPoint: 'I clean the floor in the morning.',
    tags: ['clean the floor', 'morning'],
  }),
  makeHk2WordReorder({
    code: 202,
    qNum: 23,
    unitId: 'unit-15',
    wordTokens: ['does', 'Sundays', 'on', 'yoga', 'She', '.'],
    acceptedAnswers: ['She does yoga on Sundays.'],
    explanationVi: 'Câu nói hoạt động ngày Chủ Nhật: She does yoga on Sundays.',
    grammarPoint: 'She does yoga on Sundays.',
    tags: ['does yoga', 'Sundays'],
  }),
  makeHk2WordReorder({
    code: 202,
    qNum: 24,
    unitId: 'unit-17',
    wordTokens: ['and', 'straight', 'turn', 'Go', 'left', '.'],
    acceptedAnswers: ['Go straight and turn left.'],
    explanationVi: 'Câu chỉ đường: Go straight and turn left.',
    grammarPoint: 'Go straight and turn left.',
    tags: ['go straight', 'turn left'],
  }),
  makeHk2WordReorder({
    code: 202,
    qNum: 25,
    unitId: 'unit-19',
    wordTokens: ['sing', 'birds', 'The', 'merrily', '.'],
    acceptedAnswers: ['The birds sing merrily.'],
    explanationVi: 'Câu miêu tả động vật với trạng từ: The birds sing merrily.',
    grammarPoint: 'The birds sing merrily.',
    tags: ['birds', 'merrily'],
  }),

  // =========================================================================
  // MÃ ĐỀ 203 (25 câu · Units 11–20)
  // =========================================================================
  makeHk2ListenChoice({
    code: 203,
    qNum: 1,
    unitId: 'unit-11',
    questionText: 'What is the village like?',
    options: ['Quiet and beautiful', 'Busy and noisy', 'Big and crowded'],
    correctLetter: 'A',
    audioScript: 'What is your village like? It is a quiet and beautiful village.',
    explanationVi: 'Lời thoại: "It is a quiet and beautiful village." → Chọn A.',
    grammarPoint: "What's your village like?",
    tags: ['quiet', 'village'],
  }),
  makeHk2ListenChoice({
    code: 203,
    qNum: 2,
    unitId: 'unit-18',
    questionText: 'Where is the bakery?',
    options: [
      'Behind the pet shop',
      'Between the bookshop and the gift shop',
      'Opposite the sports shop',
    ],
    correctLetter: 'B',
    audioScript: 'Where is the bakery? It is between the bookshop and the gift shop.',
    explanationVi: 'Lời thoại: "It is between the bookshop and the gift shop." → Chọn B.',
    grammarPoint: 'between A and B',
    tags: ['between', 'bakery'],
  }),
  makeHk2ListenChoice({
    code: 203,
    qNum: 3,
    unitId: 'unit-20',
    questionText: 'What is Ben doing at the campsite?',
    options: ['Building a campfire', 'Taking a photo', 'Putting up a tent'],
    correctLetter: 'C',
    audioScript: 'What is Ben doing at the campsite? He is putting up a tent.',
    explanationVi: 'Lời thoại: "He is putting up a tent." → Chọn C.',
    grammarPoint: 'He is putting up a tent.',
    tags: ['putting up a tent'],
  }),
  makeHk2ListenDictation({
    code: 203,
    qNum: 4,
    unitId: 'unit-12',
    questionText: 'My mother is a nurse. She works at a _________.',
    acceptedAnswers: ['hospital'],
    audioScript: 'My mother is a nurse. She works at a hospital.',
    explanationVi: 'Lời thoại: "She works at a hospital." → Điền "hospital".',
    grammarPoint: 'work at a hospital',
    tags: ['hospital', 'nurse'],
  }),
  makeHk2ListenDictation({
    code: 203,
    qNum: 5,
    unitId: 'unit-16',
    questionText: 'It is _________ today, so we want to go to the water park.',
    acceptedAnswers: ['sunny'],
    audioScript: 'It is sunny today, so we want to go to the water park.',
    explanationVi: 'Lời thoại: "It is sunny today" → Điền "sunny".',
    grammarPoint: 'It is sunny today.',
    tags: ['sunny', 'water park'],
  }),

  // Part B Task 1: Odd one out (Q6–Q9)
  makeHk2OddOneOut({
    code: 203,
    qNum: 6,
    unitId: 'unit-12',
    options: ['hospital', 'factory', 'school', 'worker'],
    correctLetter: 'D',
    explanationVi: '"worker" là nghề nghiệp (công nhân), ba từ còn lại là nơi làm việc.',
    tags: ['hospital', 'worker'],
  }),
  makeHk2OddOneOut({
    code: 203,
    qNum: 7,
    unitId: 'unit-15',
    options: ['cinema', 'swimming pool', 'sports centre', 'crocodile'],
    correctLetter: 'D',
    explanationVi: '"crocodile" là con cá sấu, ba từ còn lại là địa điểm đi chơi cuối tuần.',
    tags: ['cinema', 'crocodile'],
  }),
  makeHk2OddOneOut({
    code: 203,
    qNum: 8,
    unitId: 'unit-19',
    options: ['loudly', 'quickly', 'merrily', 'campfire'],
    correctLetter: 'D',
    explanationVi: '"campfire" là danh từ (lửa trại), ba từ còn lại là trạng từ chỉ cách thức.',
    tags: ['loudly', 'campfire'],
  }),
  makeHk2OddOneOut({
    code: 203,
    qNum: 9,
    unitId: 'unit-20',
    options: ['putting up a tent', 'building a campfire', 'taking a photo', 'shopping centre'],
    correctLetter: 'D',
    explanationVi: '"shopping centre" là địa điểm, ba cụm còn lại là hoạt động tại trại hè.',
    tags: ['campsite', 'shopping centre'],
  }),

  // Part B Task 2: Grammar & Vocabulary MCQ (Q10–Q15)
  makeHk2GrammarMcq({
    code: 203,
    qNum: 10,
    unitId: 'unit-12',
    questionText: 'A farmer works _________ a farm.',
    options: ['on', 'between', 'behind', 'under'],
    correctLetter: 'A',
    explanationVi: 'Cụm cố định: work on a farm (làm việc trên nông trại).',
    grammarPoint: 'work on a farm',
    tags: ['farmer', 'on a farm'],
  }),
  makeHk2GrammarMcq({
    code: 203,
    qNum: 11,
    unitId: 'unit-14',
    questionText: '_________ do you read books? – I read books in the evening.',
    options: ['Where', 'When', 'Who', 'Why'],
    correctLetter: 'B',
    explanationVi: 'Câu trả lời chỉ thời điểm ("in the evening") → dùng từ để hỏi "When".',
    grammarPoint: 'When do you ...?',
    tags: ['when', 'read books'],
  }),
  makeHk2GrammarMcq({
    code: 203,
    qNum: 12,
    unitId: 'unit-15',
    questionText: 'What does your sister do at the sports centre? – She _________ yoga.',
    options: ['do', 'does', 'doing', 'is'],
    correctLetter: 'B',
    explanationVi: 'Chủ ngữ "She" số ít đi với động từ "does" trong cụm "does yoga".',
    grammarPoint: 'She does yoga.',
    tags: ['does yoga'],
  }),
  makeHk2GrammarMcq({
    code: 203,
    qNum: 13,
    unitId: 'unit-17',
    questionText: 'What does the road sign _________? – It says "stop".',
    options: ['says', 'saying', 'say', 'said'],
    correctLetter: 'C',
    explanationVi: 'Sau trợ động từ "does", động từ "say" để nguyên mẫu.',
    grammarPoint: 'What does it say? – It says ...',
    tags: ['road sign', 'say'],
  }),
  makeHk2GrammarMcq({
    code: 203,
    qNum: 14,
    unitId: 'unit-18',
    questionText: 'The gift shop is _________ the bakery and the bookshop.',
    options: ['opposite', 'behind', 'near', 'between'],
    correctLetter: 'D',
    explanationVi: 'Cấu trúc "between A and B" (ở giữa A và B).',
    grammarPoint: 'between A and B',
    tags: ['between', 'gift shop'],
  }),
  makeHk2GrammarMcq({
    code: 203,
    qNum: 15,
    unitId: 'unit-20',
    questionText: 'What is Hoa doing at the campsite? – She _________ a story.',
    options: ['tells', 'tell', 'is telling', 'are telling'],
    correctLetter: 'C',
    explanationVi: 'Câu hỏi thì hiện tại tiếp diễn với chủ ngữ "She" → trả lời "She is telling".',
    grammarPoint: 'She is + V-ing.',
    tags: ['telling a story'],
  }),

  // Part B Task 3: Reading True / False (Q16–Q20)
  makeHk2ReadingTF({
    code: 203,
    qNum: 16,
    unitId: 'unit-19',
    questionText: 'Tom went to the zoo with his classmates last Sunday.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "Last Sunday, I went to the zoo with my classmates."',
    tags: ['zoo', 'last Sunday'],
  }),
  makeHk2ReadingTF({
    code: 203,
    qNum: 17,
    unitId: 'unit-19',
    questionText: 'Tom likes giraffes because they roar loudly.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "I like giraffes because they run quickly."',
    tags: ['giraffes', 'run quickly'],
  }),
  makeHk2ReadingTF({
    code: 203,
    qNum: 18,
    unitId: 'unit-19',
    questionText: 'Mai likes peacocks because they dance beautifully.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "my friend Mai likes peacocks because they dance beautifully."',
    tags: ['peacocks', 'dance beautifully'],
  }),
  makeHk2ReadingTF({
    code: 203,
    qNum: 19,
    unitId: 'unit-20',
    questionText: 'Nam is taking photos at the summer camp.',
    isTrue: false,
    explanationVi: 'Sai (False) – Trong bài: "Nam is putting up a tent, Hoa is taking photos."',
    tags: ['putting up a tent', 'taking photos'],
  }),
  makeHk2ReadingTF({
    code: 203,
    qNum: 20,
    unitId: 'unit-20',
    questionText: 'Tom is building a campfire with his teacher.',
    isTrue: true,
    explanationVi: 'Đúng (True) – Trong bài: "I am building a campfire with my teacher."',
    tags: ['campfire', 'summer camp'],
  }),

  // Part C: Word Reorder (Q21–Q25)
  makeHk2WordReorder({
    code: 203,
    qNum: 21,
    unitId: 'unit-11',
    wordTokens: ['is', 'quiet', 'The', 'beautiful', 'and', 'village', '.'],
    acceptedAnswers: ['The village is quiet and beautiful.', 'The village is beautiful and quiet.'],
    explanationVi: 'Câu miêu tả ngôi làng: The village is quiet and beautiful.',
    grammarPoint: 'The village is quiet and beautiful.',
    tags: ['village', 'quiet'],
  }),
  makeHk2WordReorder({
    code: 203,
    qNum: 22,
    unitId: 'unit-15',
    wordTokens: ['to', 'go', 'cinema', 'the', 'I', 'at', 'weekends', '.'],
    acceptedAnswers: ['I go to the cinema at weekends.'],
    explanationVi: 'Câu nói hoạt động cuối tuần: I go to the cinema at weekends.',
    grammarPoint: 'I go to the cinema at weekends.',
    tags: ['cinema', 'weekends'],
  }),
  makeHk2WordReorder({
    code: 203,
    qNum: 23,
    unitId: 'unit-16',
    wordTokens: ['want', 'Do', 'to', 'you', 'bakery', 'the', 'to', 'go', '?'],
    acceptedAnswers: ['Do you want to go to the bakery?'],
    explanationVi: 'Mẫu câu rủ đi đâu: Do you want to go to the bakery?',
    grammarPoint: 'Do you want to go to the ...?',
    tags: ['bakery', 'want to go'],
  }),
  makeHk2WordReorder({
    code: 203,
    qNum: 24,
    unitId: 'unit-18',
    wordTokens: ['behind', 'bakery', 'is', 'The', 'bookshop', 'the', '.'],
    acceptedAnswers: ['The bakery is behind the bookshop.', 'The bookshop is behind the bakery.'],
    explanationVi: 'Câu nói vị trí cửa hàng: The bakery is behind the bookshop.',
    grammarPoint: 'The ... is behind the ...',
    tags: ['behind', 'bakery', 'bookshop'],
  }),
  makeHk2WordReorder({
    code: 203,
    qNum: 25,
    unitId: 'unit-20',
    wordTokens: ['playing', 'are', 'of', 'They', 'tug', 'war', '.'],
    acceptedAnswers: ['They are playing tug of war.'],
    explanationVi: 'Thì hiện tại tiếp diễn: They are playing tug of war.',
    grammarPoint: 'They are playing tug of war.',
    tags: ['tug of war'],
  }),
];
