import type { DifficultyLevel, QuestionItem } from '../types/curriculum';

const SOURCE_DOC = 'Outline Đề cương Ôn tập HK1 Tiếng Anh 4 (2026–2027) & SGK Global Success Tập 1';

function makeMcq(cfg: {
  id: string;
  unitId: string;
  skillId: string;
  difficulty: DifficultyLevel;
  instruction?: string;
  questionText: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  const labels = ['A', 'B', 'C', 'D'] as const;
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: SOURCE_DOC,
    sourcePage: 1,
    originalPart: 0,
    originalQuestionNumber: 0,
    rawSource: `Outline HK1 Supplement (${cfg.id})`,
    unitId: cfg.unitId,
    skillId: cfg.skillId,
    questionType: 'MultipleChoice',
    difficulty: cfg.difficulty,
    instruction: cfg.instruction || 'Chọn đáp án đúng nhất để hoàn thành câu.',
    questionText: cfg.questionText,
    options: cfg.options.map((text, idx) => ({
      id: labels[idx],
      label: labels[idx],
      text,
    })),
    correctOptionIds: [labels[cfg.correctIndex]],
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint,
    vocabularyTags: cfg.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0.0',
  };
}

function makeWordReorder(cfg: {
  id: string;
  unitId: string;
  difficulty: DifficultyLevel;
  wordTokens: string[];
  acceptedAnswers: string[];
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: SOURCE_DOC,
    sourcePage: 3,
    originalPart: 0,
    originalQuestionNumber: 0,
    rawSource: `Outline HK1 Sentence Pattern (${cfg.id})`,
    unitId: cfg.unitId,
    skillId: 'sentence-building',
    questionType: 'WordReorder',
    difficulty: cfg.difficulty,
    instruction: 'Sắp xếp các từ thành câu tiếng Anh đúng ngữ pháp.',
    questionText: 'Sắp xếp các từ sau thành câu hoàn chỉnh:',
    wordTokens: cfg.wordTokens,
    acceptedAnswers: cfg.acceptedAnswers,
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint,
    vocabularyTags: cfg.tags,
    isExample: false,
    gradingPolicy: 'NORMALIZED',
    reviewStatus: 'APPROVED',
    version: '1.0.0',
  };
}

function makeErrorCorrection(cfg: {
  id: string;
  unitId: string;
  difficulty: DifficultyLevel;
  sentenceTokens: string[];
  wrongTokenIndex: number;
  acceptedReplacements: string[];
  correctedSentence: string;
  explanationVi: string;
  grammarPoint: string;
  tags: string[];
}): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: SOURCE_DOC,
    sourcePage: 3,
    originalPart: 0,
    originalQuestionNumber: 0,
    rawSource: `Outline HK1 Grammar Trap (${cfg.id})`,
    unitId: cfg.unitId,
    skillId: 'error-correction',
    questionType: 'ErrorCorrection',
    difficulty: cfg.difficulty,
    instruction: 'Chạm vào từ sai trong câu và nhập từ đúng để sửa lại.',
    questionText: 'Tìm và sửa lỗi sai theo Bảng chốt ngữ pháp Đề cương HK1:',
    errorCorrection: {
      sentenceTokens: cfg.sentenceTokens,
      wrongTokenIndex: cfg.wrongTokenIndex,
      acceptedReplacements: cfg.acceptedReplacements,
      correctedSentence: cfg.correctedSentence,
    },
    explanationVi: cfg.explanationVi,
    grammarPoint: cfg.grammarPoint,
    vocabularyTags: cfg.tags,
    isExample: false,
    gradingPolicy: 'ERROR_CORRECTION',
    reviewStatus: 'APPROVED',
    version: '1.0.0',
  };
}

function makeLetterReorder(cfg: {
  id: string;
  unitId: string;
  difficulty: DifficultyLevel;
  questionText: string;
  word: string;
  tiles: string[];
  explanationVi: string;
  tags: string[];
}): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: SOURCE_DOC,
    sourcePage: 1,
    originalPart: 0,
    originalQuestionNumber: 0,
    rawSource: `Outline HK1 Vocab Spelling (${cfg.id})`,
    unitId: cfg.unitId,
    skillId: 'spelling',
    questionType: 'LetterReorder',
    difficulty: cfg.difficulty,
    instruction: 'Sắp xếp các chữ cái thành từ vựng Tiếng Anh đúng theo Đề cương HK1.',
    questionText: cfg.questionText,
    acceptedAnswers: [cfg.word.toUpperCase()],
    letterTiles: cfg.tiles,
    explanationVi: cfg.explanationVi,
    grammarPoint: 'Vocabulary spelling',
    vocabularyTags: cfg.tags,
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0.0',
  };
}

function makeFillMissing(cfg: {
  id: string;
  unitId: string;
  difficulty: DifficultyLevel;
  questionText: string;
  word: string;
  template: string;
  missingLetters: string[];
  explanationVi: string;
  tags: string[];
}): QuestionItem {
  return {
    id: cfg.id,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: SOURCE_DOC,
    sourcePage: 1,
    originalPart: 0,
    originalQuestionNumber: 0,
    rawSource: `Outline HK1 Vocab Fill (${cfg.id})`,
    unitId: cfg.unitId,
    skillId: 'spelling',
    questionType: 'FillMissingLetters',
    difficulty: cfg.difficulty,
    instruction: 'Điền các chữ cái còn thiếu để hoàn thành từ vựng đúng.',
    questionText: cfg.questionText,
    acceptedAnswers: [cfg.word],
    missingLetterTemplate: cfg.template,
    blanks: cfg.missingLetters.map((letter, idx) => ({
      id: `b${idx + 1}`,
      acceptedAnswers: [letter],
      expectedLength: 1,
    })),
    explanationVi: cfg.explanationVi,
    grammarPoint: 'Vocabulary spelling',
    vocabularyTags: cfg.tags,
    isExample: false,
    gradingPolicy: 'PER_BLANK',
    reviewStatus: 'APPROVED',
    version: '1.0.0',
  };
}

/**
 * Supplemental HK1 questions aligned strictly with:
 * - Part I: Newly added Outline & SGK Vocabulary (capitals, extended countries, routines, school club/gym, City vs. Countryside)
 * - Part II: Bảng chốt ngữ pháp & lỗi sai thường gặp (What is the date today?, Would you like some...?, Whose, How old, compound subjects, prepositions)
 */
export const OUTLINE_SUPPLEMENT_QUESTIONS: QuestionItem[] = [
  // ===================== A. MẪU CÂU GIAO TIẾP & BẢNG CHỐT NGỮ PHÁP HK1 =====================
  makeMcq({
    id: 'sup-hk1-date-1',
    unitId: 'unit-4',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: What is the _____ today? – B: It’s the 6th of February.',
    options: ['date', 'day', 'time', 'month'],
    correctIndex: 0,
    explanationVi: 'Hỏi ngày tháng dùng mẫu câu "What is the date today?" – Trả lời: "It’s the 6th of February."',
    grammarPoint: 'What is the date today?',
    tags: ['date', 'February'],
  }),
  makeMcq({
    id: 'sup-hk1-date-2',
    unitId: 'unit-9',
    skillId: 'grammar',
    difficulty: 2,
    questionText: 'A: What is the date today? – B: It’s the 20th _____ November.',
    options: ['in', 'on', 'of', 'at'],
    correctIndex: 2,
    explanationVi: 'Cách nói ngày tháng chuẩn tiếng Anh: It’s the + số thứ tự + of + tháng (It’s the 20th of November).',
    grammarPoint: 'What is the date today? – It’s the ... of ...',
    tags: ['date', 'November'],
  }),
  makeWordReorder({
    id: 'sup-hk1-date-3',
    unitId: 'unit-4',
    difficulty: 2,
    wordTokens: ['is', 'What', 'today', 'date', 'the', '?'],
    acceptedAnswers: ['What is the date today?'],
    explanationVi: 'Mẫu câu hỏi ngày tháng: What is the date today? (Hôm nay là ngày mấy?).',
    grammarPoint: 'What is the date today?',
    tags: ['date', 'today'],
  }),
  makeWordReorder({
    id: 'sup-hk1-date-4',
    unitId: 'unit-4',
    difficulty: 2,
    wordTokens: ['of', "It's", '6th', 'February', 'the', '.'],
    acceptedAnswers: ["It's the 6th of February."],
    explanationVi: 'Trả lời ngày tháng: It’s the 6th of February. (Hôm nay là ngày 6 tháng 2).',
    grammarPoint: 'It’s the + số thứ tự + of + tháng.',
    tags: ['February', 'date'],
  }),

  // Lời mời: Would you like some ...? – Yes, please!
  makeMcq({
    id: 'sup-hk1-invite-1',
    unitId: 'unit-4',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: Would you like some chocolate? – B: _____, please!',
    options: ['Yes', 'No', 'Great', 'Fine'],
    correctIndex: 0,
    explanationVi: 'Khi đồng ý lời mời "Would you like some...?", ta đáp lịch sự: "Yes, please!".',
    grammarPoint: 'Would you like some ...? – Yes, please!',
    tags: ['chocolate', 'would you like'],
  }),
  makeMcq({
    id: 'sup-hk1-invite-2',
    unitId: 'unit-4',
    skillId: 'grammar',
    difficulty: 1,
    questionText: '_____ you like some orange juice? – Yes, please!',
    options: ['Do', 'Are', 'Would', 'Can'],
    correctIndex: 2,
    explanationVi: 'Mẫu câu mời ai đó ăn/uống lịch sự: "Would you like some + đồ ăn/thức uống?".',
    grammarPoint: 'Would you like some ...?',
    tags: ['orange juice', 'would you like'],
  }),
  makeWordReorder({
    id: 'sup-hk1-invite-3',
    unitId: 'unit-4',
    difficulty: 2,
    wordTokens: ['like', 'Would', 'chocolate', 'you', 'some', '?'],
    acceptedAnswers: ['Would you like some chocolate?'],
    explanationVi: 'Câu mời lịch sự theo Đề cương HK1: Would you like some chocolate?',
    grammarPoint: 'Would you like some ...?',
    tags: ['chocolate', 'invite'],
  }),

  // Whose / Possessive / Demonstratives (these, those)
  makeMcq({
    id: 'sup-hk1-whose-1',
    unitId: 'unit-7',
    skillId: 'grammar',
    difficulty: 2,
    questionText: '_____ books are these? – They are my books.',
    options: ['Who', 'Whose', 'Where', 'When'],
    correctIndex: 1,
    explanationVi: 'Dùng "Whose + danh từ" để hỏi vật gì thuộc về ai ("Whose books are these?" = Những quyển sách này của ai?).',
    grammarPoint: 'Whose + N + are these/those?',
    tags: ['whose', 'book'],
  }),
  makeMcq({
    id: 'sup-hk1-whose-2',
    unitId: 'unit-6',
    skillId: 'grammar',
    difficulty: 2,
    questionText: 'Those _____ your keys on the table.',
    options: ['is', 'am', 'are', 'was'],
    correctIndex: 2,
    explanationVi: '"Those" (những cái kia) và danh từ số nhiều "keys" đi với động từ to be số nhiều "are".',
    grammarPoint: 'These / Those + are + danh từ số nhiều',
    tags: ['key', 'those', 'on the table'],
  }),
  makeWordReorder({
    id: 'sup-hk1-whose-3',
    unitId: 'unit-7',
    difficulty: 2,
    wordTokens: ['books', 'Whose', 'these', 'are', '?'],
    acceptedAnswers: ['Whose books are these?'],
    explanationVi: 'Mẫu câu hỏi sở hữu số nhiều trong Đề cương: Whose books are these?',
    grammarPoint: 'Whose + N(s) + are these?',
    tags: ['whose', 'book'],
  }),

  // How old is she / are they?
  makeMcq({
    id: 'sup-hk1-age-1',
    unitId: 'unit-1',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: How old _____ your older brother? – B: He is 16 years old.',
    options: ['am', 'is', 'are', 'do'],
    correctIndex: 1,
    explanationVi: '"your older brother" (anh trai) là chủ ngữ số ít nên đi với "is": How old is your older brother?',
    grammarPoint: 'How old is he/she? – He/She is ... years old.',
    tags: ['older brother', 'how old'],
  }),
  makeMcq({
    id: 'sup-hk1-age-2',
    unitId: 'unit-1',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: How old are they? – B: They _____ 20 years old.',
    options: ['is', 'are', 'was', 'does'],
    correctIndex: 1,
    explanationVi: 'Chủ ngữ số nhiều "They" đi với động từ to be "are": They are 20 years old.',
    grammarPoint: 'How old are they? – They are ... years old.',
    tags: ['how old', 'to be'],
  }),
  makeWordReorder({
    id: 'sup-hk1-age-3',
    unitId: 'unit-1',
    difficulty: 1,
    wordTokens: ['she', 'old', 'How', 'is', '?'],
    acceptedAnswers: ['How old is she?'],
    explanationVi: 'Mẫu câu hỏi tuổi ngôi thứ 3 số ít: How old is she?',
    grammarPoint: 'How old is she?',
    tags: ['how old'],
  }),

  // Compound subjects & Grammar Traps (ErrorCorrection + MCQ)
  makeMcq({
    id: 'sup-hk1-trap-1',
    unitId: 'unit-1',
    skillId: 'grammar',
    difficulty: 2,
    questionText: 'Sam and Kate _____ from Australia. They are very friendly.',
    options: ['is', 'am', 'are', 'was'],
    correctIndex: 2,
    explanationVi: 'Chủ ngữ ghép "Sam and Kate" (2 người = số nhiều) bắt buộc dùng "are", không dùng "is".',
    grammarPoint: 'Chủ ngữ ghép (Sam and Kate) dùng are',
    tags: ['Australia', 'friendly'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-2',
    unitId: 'unit-1',
    difficulty: 2,
    sentenceTokens: ['Sam', 'and', 'Kate', 'is', 'my', 'new', 'friends', '.'],
    wrongTokenIndex: 3,
    acceptedReplacements: ['are'],
    correctedSentence: 'Sam and Kate are my new friends.',
    explanationVi: 'Chủ ngữ ghép "Sam and Kate" là số nhiều nên động từ to be phải là "are" (không dùng "is").',
    grammarPoint: 'Chủ ngữ ghép đi với are',
    tags: ['to be', 'friend'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-3',
    unitId: 'unit-5',
    difficulty: 2,
    sentenceTokens: ['She', 'cans', 'play', 'the', 'guitar', 'very', 'well', '.'],
    wrongTokenIndex: 1,
    acceptedReplacements: ['can'],
    correctedSentence: 'She can play the guitar very well.',
    explanationVi: 'Động từ khuyết thiếu "can" KHÔNG bao giờ thêm -s ở ngôi thứ 3 số ít (dùng "can", không dùng "cans").',
    grammarPoint: 'Can không chia -s',
    tags: ['can', 'play the guitar'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-4',
    unitId: 'unit-2',
    difficulty: 3,
    sentenceTokens: ['What', 'time', 'does', 'she', 'goes', 'to', 'bed', '?'],
    wrongTokenIndex: 4,
    acceptedReplacements: ['go'],
    correctedSentence: 'What time does she go to bed?',
    explanationVi: 'Trong câu hỏi đã có trợ động từ "does", động từ chính phải để nguyên thể "go" (không chia "goes").',
    grammarPoint: 'What time does + S + V nguyên thể?',
    tags: ['does', 'go to bed'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-5',
    unitId: 'unit-6',
    difficulty: 2,
    sentenceTokens: ['How', 'much', 'buildings', 'are', 'there', 'at', 'your', 'school', '?'],
    wrongTokenIndex: 1,
    acceptedReplacements: ['many'],
    correctedSentence: 'How many buildings are there at your school?',
    explanationVi: '"buildings" là danh từ đếm được số nhiều → phải hỏi bằng "How many" (không dùng "How much").',
    grammarPoint: 'How many + danh từ đếm được số nhiều',
    tags: ['how many', 'building'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-6',
    unitId: 'unit-10',
    difficulty: 2,
    sentenceTokens: ['We', 'were', 'in', 'the', 'beach', 'last', 'weekend', '.'],
    wrongTokenIndex: 2,
    acceptedReplacements: ['on'],
    correctedSentence: 'We were on the beach last weekend.',
    explanationVi: 'Giới từ cố định đi với bãi biển là "on the beach" (không dùng "in the beach").',
    grammarPoint: 'Giới từ nơi chốn: on the beach',
    tags: ['beach', 'last weekend'],
  }),
  makeErrorCorrection({
    id: 'sup-hk1-trap-7',
    unitId: 'unit-4',
    difficulty: 2,
    sentenceTokens: ['My', 'birthday', 'party', 'is', 'on', 'January', '.'],
    wrongTokenIndex: 4,
    acceptedReplacements: ['in'],
    correctedSentence: 'My birthday party is in January.',
    explanationVi: 'Trước tên tháng luôn dùng giới từ "in" (in January), chỉ dùng "on" trước thứ trong tuần.',
    grammarPoint: 'Giới từ thời gian: in + tháng',
    tags: ['January', 'birthday'],
  }),
  makeMcq({
    id: 'sup-hk1-trap-8',
    unitId: 'unit-2',
    skillId: 'grammar',
    difficulty: 2,
    questionText: 'When _____ your bus arrive at school?',
    options: ['do', 'does', 'is', 'are'],
    correctIndex: 1,
    explanationVi: '"your bus" là chủ ngữ số ít + động từ thường "arrive" → dùng trợ động từ "does".',
    grammarPoint: 'Trợ động từ does với chủ ngữ số ít',
    tags: ['bus', 'does'],
  }),
  makeMcq({
    id: 'sup-hk1-trap-9',
    unitId: 'unit-5',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: What are you doing? – B: I’m _____ badminton with my friends.',
    options: ['play', 'plays', 'playing', 'played'],
    correctIndex: 2,
    explanationVi: 'Thì hiện tại tiếp diễn diễn tả hành động đang xảy ra: am/is/are + V-ing → "I’m playing badminton".',
    grammarPoint: 'What are you doing? – I’m + V-ing.',
    tags: ['play badminton'],
  }),

  // ===================== B. TỪ VỰNG MỚI BỔ SUNG THEO ĐỀ CƯƠNG & SGK (UNITS 1–10) =====================
  makeMcq({
    id: 'sup-hk1-v-u1-1',
    unitId: 'unit-1',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'London is the capital city of Britain, and _____ is the capital of Japan.',
    options: ['Canberra', 'Tokyo', 'Washington DC', 'Ha Noi'],
    correctIndex: 1,
    explanationVi: 'Tokyo là thủ đô của Nhật Bản (Japan); London là thủ đô Anh, Canberra là thủ đô Úc, Washington DC là thủ đô Mỹ.',
    grammarPoint: 'Capitals & Countries (Unit 1)',
    tags: ['Tokyo', 'London', 'Japan'],
  }),
  makeMcq({
    id: 'sup-hk1-v-u1-2',
    unitId: 'unit-1',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'My new pen friend is from _____. He lives in Paris.',
    options: ['France', 'Laos', 'Canada', 'Russia'],
    correctIndex: 0,
    explanationVi: 'France (nước Pháp) có thủ đô là Paris. Đây là quốc gia mở rộng trong Đề cương Unit 1.',
    grammarPoint: 'Extended Countries (Unit 1)',
    tags: ['France', 'pen friend'],
  }),
  makeLetterReorder({
    id: 'sup-hk1-v-u1-3',
    unitId: 'unit-1',
    difficulty: 2,
    questionText: 'Ghép chữ cái thành tên nước Ca-na-đa (Unit 1 mở rộng):',
    word: 'CANADA',
    tiles: ['C', 'N', 'A', 'D', 'A', 'A'],
    explanationVi: 'CANADA (/ˈkænədə/) nghĩa là nước Ca-na-đa.',
    tags: ['Canada'],
  }),
  makeFillMissing({
    id: 'sup-hk1-v-u1-4',
    unitId: 'unit-1',
    difficulty: 2,
    questionText: 'Điền chữ cái còn thiếu cho tính từ "thân thiện" (Unit 1):',
    word: 'friendly',
    template: 'f r _ e n d _ y',
    missingLetters: ['i', 'l'],
    explanationVi: 'Cách viết đúng là f-r-i-e-n-d-l-y (thân thiện).',
    tags: ['friendly'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u2-1',
    unitId: 'unit-2',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'In the morning, I get up, _____ my face and clean my teeth.',
    options: ['wash', 'watch', 'have', 'read'],
    correctIndex: 0,
    explanationVi: 'Cụm từ sinh hoạt buổi sáng: "wash my face" (rửa mặt) và "clean my teeth" (đánh răng).',
    grammarPoint: 'Daily routines (Unit 2)',
    tags: ['wash my face', 'clean my teeth'],
  }),
  makeMcq({
    id: 'sup-hk1-v-u2-2',
    unitId: 'unit-2',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'In the evening, I do my _____ and chat with my friends.',
    options: ['breakfast', 'homework', 'school', 'clock'],
    correctIndex: 1,
    explanationVi: '"do homework" nghĩa là làm bài tập về nhà; "chat with my friends" là trò chuyện với bạn bè.',
    grammarPoint: 'Daily routines (Unit 2)',
    tags: ['do homework', 'chat with my friends'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u3-1',
    unitId: 'unit-3',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'Monday to Friday are _____, and Saturday and Sunday are the weekend.',
    options: ['weekdays', 'holidays', 'months', 'birthdays'],
    correctIndex: 0,
    explanationVi: '"weekday" là ngày trong tuần (thứ 2 – thứ 6), còn "weekend" là cuối tuần (thứ 7 – Chủ nhật).',
    grammarPoint: 'Weekday vs. Weekend (Unit 3)',
    tags: ['weekday', 'weekend'],
  }),
  makeMcq({
    id: 'sup-hk1-v-u3-2',
    unitId: 'unit-3',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'At the weekend, I often _____ my grandparents in the countryside.',
    options: ['study', 'visit', 'listen', 'stay'],
    correctIndex: 1,
    explanationVi: 'Cụm từ Unit 3: "visit my grandparents" (đi thăm ông bà).',
    grammarPoint: 'Weekend activities (Unit 3)',
    tags: ['visit my grandparents', 'weekend'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u4-1',
    unitId: 'unit-4',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'There is a big birthday cake with ten _____ on the table.',
    options: ['candles', 'weeks', 'rooms', 'subjects'],
    correctIndex: 0,
    explanationVi: '"candle" (cây nến) trên bánh sinh nhật ("birthday cake") đặt trên bàn ("on the table").',
    grammarPoint: 'Birthday party vocabulary (Unit 4)',
    tags: ['candle', 'birthday cake', 'on the table'],
  }),
  makeFillMissing({
    id: 'sup-hk1-v-u4-2',
    unitId: 'unit-4',
    difficulty: 2,
    questionText: 'Điền chữ cái còn thiếu cho thức uống "nước chanh" (Unit 4):',
    word: 'lemonade',
    template: 'l e _ o n _ d e',
    missingLetters: ['m', 'a'],
    explanationVi: 'Cách viết đúng là l-e-m-o-n-a-d-e (nước chanh).',
    tags: ['lemonade'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u5-1',
    unitId: 'unit-5',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'We can sing, dance and play sports together at our _____.',
    options: ['summer camp', 'birthday cake', 'living room', 'computer room'],
    correctIndex: 0,
    explanationVi: '"summer camp" (trại hè) là từ vựng mở rộng trong Đề cương Unit 5 về các hoạt động tài năng.',
    grammarPoint: 'Activities & clubs (Unit 5)',
    tags: ['summer camp', 'school club'],
  }),
  makeLetterReorder({
    id: 'sup-hk1-v-u5-2',
    unitId: 'unit-5',
    difficulty: 2,
    questionText: 'Ghép chữ cái thành môn thể thao "cầu lông" (Unit 5):',
    word: 'BADMINTON',
    tiles: ['B', 'D', 'A', 'I', 'M', 'T', 'N', 'O', 'N'],
    explanationVi: 'BADMINTON (/ˈbædmɪntən/) nghĩa là môn cầu lông.',
    tags: ['play badminton'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u6-1',
    unitId: 'unit-6',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'There are lots of green trees and colourful flowers in our _____.',
    options: ['school garden', 'computer room', 'classroom', 'school gym'],
    correctIndex: 0,
    explanationVi: '"school garden" (vườn trường) là nơi trồng nhiều cây xanh và hoa tươi.',
    grammarPoint: 'School facilities (Unit 6)',
    tags: ['school garden', 'tree', 'flower'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u7-1',
    unitId: 'unit-7',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'I have English, maths and Vietnamese _____ school day.',
    options: ['every', 'very', 'last', 'in'],
    correctIndex: 0,
    explanationVi: 'Cụm từ cố định Unit 7: "every school day" (mỗi ngày đi học).',
    grammarPoint: 'Timetable expressions (Unit 7)',
    tags: ['every school day', 'Vietnamese'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u8-1',
    unitId: 'unit-8',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'PE stands for _____, and IT stands for information technology.',
    options: ['physical education', 'primary English', 'personal exercise', 'painting art'],
    correctIndex: 0,
    explanationVi: 'Theo Đề cương Unit 8: PE = physical education (Thể dục) và IT = information technology (Tin học).',
    grammarPoint: 'Subject full names (Unit 8)',
    tags: ['PE', 'IT', 'physical education', 'information technology'],
  }),
  makeMcq({
    id: 'sup-hk1-v-u8-2',
    unitId: 'unit-8',
    skillId: 'grammar',
    difficulty: 2,
    questionText: 'My sister is very _____ drawing pictures. She wants to be a painter.',
    options: ['good at', 'far from', 'on holiday', 'ready for'],
    correctIndex: 0,
    explanationVi: 'Cấu trúc mở rộng Đề cương Unit 8: "be good at + V-ing/N" (giỏi về việc gì).',
    grammarPoint: 'be good at + V-ing',
    tags: ['be good at', 'drawing', 'painter'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u9-1',
    unitId: 'unit-9',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'When it rains on our sports day, we play indoor games in the _____.',
    options: ['school gym', 'beach', 'campsite', 'countryside'],
    correctIndex: 0,
    explanationVi: '"school gym" (nhà thể chất của trường) là từ vựng mở rộng trong Đề cương Unit 9.',
    grammarPoint: 'Sports day vocabulary (Unit 9)',
    tags: ['school gym', 'sports day'],
  }),

  makeMcq({
    id: 'sup-hk1-v-u10-1',
    unitId: 'unit-10',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'Life in the big city is busy and _____, with a lot of traffic and tall buildings.',
    options: ['noisy', 'quiet', 'fresh', 'empty'],
    correctIndex: 0,
    explanationVi: 'Cặp từ đối lập City vs. Countryside trong Đề cương Unit 10: Thành phố thì "busy, noisy, a lot of traffic, tall buildings"; còn nông thôn thì "quiet, trees, fields, birds singing".',
    grammarPoint: 'City vs. Countryside (Unit 10)',
    tags: ['noisy', 'busy', 'traffic', 'tall buildings'],
  }),
  makeMcq({
    id: 'sup-hk1-v-u10-2',
    unitId: 'unit-10',
    skillId: 'vocabulary',
    difficulty: 2,
    questionText: 'In the countryside, it is very _____. You can see green fields and hear birds singing.',
    options: ['quiet', 'noisy', 'crowded', 'busy'],
    correctIndex: 0,
    explanationVi: 'Ở nông thôn (countryside) rất yên tĩnh ("quiet"), có cánh đồng ("fields") và tiếng chim hót ("birds singing").',
    grammarPoint: 'City vs. Countryside (Unit 10)',
    tags: ['quiet', 'fields', 'birds singing', 'countryside'],
  }),
  makeFillMissing({
    id: 'sup-hk1-v-u10-3',
    unitId: 'unit-10',
    difficulty: 2,
    questionText: 'Điền chữ cái còn thiếu cho từ "khu cắm trại" (Unit 10):',
    word: 'campsite',
    template: 'c a _ p s _ t e',
    missingLetters: ['m', 'i'],
    explanationVi: 'Cách viết đúng là c-a-m-p-s-i-t-e (khu cắm trại). Giới từ đi kèm: at the campsite.',
    tags: ['campsite'],
  }),

  // ===================== C. STARTER (BOOK MAP P.4) & WORDLIST (PP.78–80) BỔ SUNG =====================
  makeMcq({
    id: 'sup-sgk-st-1',
    unitId: 'unit-1',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'Teacher: Please _____ and open your books to page seven.',
    options: ['sit down', 'say goodbye', 'come from', 'go to bed'],
    correctIndex: 0,
    explanationVi: 'Hiệu lệnh lớp học Starter (SGK trang 8): "Sit down" (ngồi xuống) và "Open your books" (mở sách ra).',
    grammarPoint: 'Classroom instructions (Starter)',
    tags: ['sit down', 'open your books'],
  }),
  makeMcq({
    id: 'sup-sgk-st-2',
    unitId: 'unit-1',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'Listen to the teacher and _____ the new words.',
    options: ['read aloud', 'stand up', 'come in', 'say goodbye'],
    correctIndex: 0,
    explanationVi: '"read aloud" (đọc to thành tiếng) là hoạt động quen thuộc trong lớp học ở phần Starter (SGK trang 8).',
    grammarPoint: 'Classroom activities (Starter)',
    tags: ['read aloud'],
  }),
  makeMcq({
    id: 'sup-sgk-st-3',
    unitId: 'unit-5',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'Swimming and cycling are fun _____ activities.',
    options: ['outdoor', 'classroom', 'birthday', 'subject'],
    correctIndex: 0,
    explanationVi: 'Wordlist SGK trang 78–79: "outdoor" (ngoài trời) + "activity" (hoạt động) → outdoor activities (các hoạt động ngoài trời).',
    grammarPoint: 'Outdoor activities (Starter & Wordlist)',
    tags: ['outdoor', 'activity'],
  }),
  makeMcq({
    id: 'sup-sgk-st-4',
    unitId: 'unit-5',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'Look at Nam! He can _____ very high.',
    options: ['jump', 'jumping', 'jumps', 'jumped'],
    correctIndex: 0,
    explanationVi: 'Sau "can" luôn dùng động từ nguyên mẫu "jump" (nhảy, /dʒʌmp/ – Wordlist trang 79), không dùng "jumping".',
    grammarPoint: 'can + V nguyên mẫu (jump)',
    tags: ['jump', 'can'],
  }),
  makeMcq({
    id: 'sup-sgk-st-5',
    unitId: 'unit-5',
    skillId: 'grammar',
    difficulty: 1,
    questionText: 'A: What are they doing in the park? – B: They’re _____ fast.',
    options: ['cycling', 'cycle', 'cycles', 'cycled'],
    correctIndex: 0,
    explanationVi: 'Mẫu câu Starter (SGK trang 9): "What are they doing? – They’re + V-ing" (Họ đang làm gì? – Họ đang đạp xe nhanh).',
    grammarPoint: 'What are they doing? – They’re + V-ing',
    tags: ['cycle', 'outdoor'],
  }),
  makeMcq({
    id: 'sup-sgk-st-6',
    unitId: 'unit-5',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'A: What’s his _____? – B: It’s swimming.',
    options: ['hobby', 'hat', 'weekday', 'town'],
    correctIndex: 0,
    explanationVi: 'Mẫu câu Starter (SGK trang 9): "What’s his hobby? – It’s swimming." (Sở thích của cậu ấy là gì? – Là bơi lội).',
    grammarPoint: 'Talking about hobbies (Starter)',
    tags: ['hobby', 'swim'],
  }),
  makeMcq({
    id: 'sup-sgk-wl-hat',
    unitId: 'unit-4',
    skillId: 'vocabulary',
    difficulty: 1,
    questionText: 'At her birthday party, Lucy wears a colourful paper _____ on her head.',
    options: ['hat', 'jam', 'grape', 'cake'],
    correctIndex: 0,
    explanationVi: 'Wordlist SGK trang 78: "hat" (/hæt/) nghĩa là cái mũ (đội trên đầu: on her head).',
    grammarPoint: 'SGK Wordlist vocabulary (hat)',
    tags: ['hat', 'birthday'],
  }),
  makeLetterReorder({
    id: 'sup-sgk-wl-jump',
    unitId: 'unit-5',
    difficulty: 1,
    questionText: 'Ghép chữ cái thành động từ "nhảy" (SGK Wordlist trang 79):',
    word: 'JUMP',
    tiles: ['P', 'J', 'M', 'U'],
    explanationVi: 'JUMP (/dʒʌmp/) nghĩa là nhảy.',
    tags: ['jump'],
  }),
  makeFillMissing({
    id: 'sup-sgk-wl-outdoor',
    unitId: 'unit-5',
    difficulty: 2,
    questionText: 'Điền chữ cái còn thiếu cho tính từ "ngoài trời" (SGK Wordlist trang 79):',
    word: 'outdoor',
    template: 'o u _ d _ o r',
    missingLetters: ['t', 'o'],
    explanationVi: 'Cách viết đúng là o-u-t-d-o-o-r (/ˈaʊtdɔː/, ngoài trời).',
    tags: ['outdoor'],
  }),
  makeWordReorder({
    id: 'sup-sgk-st-greet',
    unitId: 'unit-1',
    difficulty: 1,
    wordTokens: ['to', 'Nice', 'again', 'see', 'you', '.'],
    acceptedAnswers: ['Nice to see you again.'],
    explanationVi: 'Câu chào hỏi gặp lại bạn bè đầu năm học (Starter trang 7): "Nice to see you again." (Rất vui được gặp lại bạn).',
    grammarPoint: 'Greeting (Starter)',
    tags: ['nice to see you'],
  }),
];

const SUPPLEMENT_BY_ID = new Map(OUTLINE_SUPPLEMENT_QUESTIONS.map((q) => [q.id, q]));

export function getOutlineSupplementQuestionById(id: string): QuestionItem | undefined {
  return SUPPLEMENT_BY_ID.get(id);
}
