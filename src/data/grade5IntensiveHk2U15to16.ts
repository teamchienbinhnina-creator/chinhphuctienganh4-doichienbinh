import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK2_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbColumnSort,
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbLetterReorder,
  wbMatch,
  wbMcq,
  wbMultiBlank,
  wbPassage,
  wbTrueFalse,
  wbWordBank,
  wbWordHighlight,
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK2_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs2-u15-p1-cloze',
    title: 'Unit 15 (Luyện chuyên sâu) – Ex.10 (Cloze Text): Tips When You Have Health Problems',
    page: 64,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u15-medicine.svg',
    content:
      "Tips when you have health problems\nHeadache: When you (1) _______ computer games for too long, you can have a headache. You should have a (2) _______ and take some medicine. You shouldn't use computers for too long.\nToothache: You can have a toothache when you (3) _______ too many sweets. You should (4) _______ to the dentist. You should also (5) _______ your teeth twice a day.\nStomach ache: When you (6) _______ a stomach ache, you shouldn't eat anything. You should go to the (7) _______ and take some medicine. You can also drink some warm (8) _______.",
  }),
  wbPassage({
    id: 'g5-lcs2-u15-p1',
    title: 'Unit 15 (Luyện chuyên sâu) – Ex.11: Tips When You Have Health Problems',
    page: 64,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u15-medicine.svg',
    content:
      "Tips when you have health problems\nHeadache: When you play computer games for too long, you can have a headache. You should have a rest and take some medicine. You shouldn't use computers for too long.\nToothache: You can have a toothache when you eat too many sweets. You should go to the dentist. You should also brush your teeth twice a day.\nStomach ache: When you have a stomach ache, you shouldn't eat anything. You should go to the doctor and take some medicine. You can also drink some warm water.",
  }),
  wbPassage({
    id: 'g5-lcs2-u16-p1',
    title: 'Unit 16 (Luyện chuyên sâu) – Ex.10 & Ex.11: Anna and Elsa’s Favourite Seasons',
    page: 77,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u16-winter.svg',
    content:
      'Hi, my name is Anna. I live in London, England. There are four seasons in my city: spring, summer, autumn, and winter. My favourite season is winter. It is cold and snowy. I usually wear jeans and a jumper with a long coat outside. I love winter because I can go skiing and build snowmen with my friends. My sister Elsa is different from me. She loves summer. It is usually hot and sunny. She often wears shorts and a T-shirt. Summer is her favourite season because she likes swimming in the pool.',
  }),
];

export const G5_INTENSIVE_HK2_U15_U16_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

function wbErrorExact(
  cfg: Parameters<typeof wbError>[0] & {
    wrongTokenIndexOverride?: number;
    customTokens?: string[];
  }
): QuestionItem {
  const q = wbError(cfg);
  if (q.errorCorrection) {
    if (cfg.customTokens) q.errorCorrection.sentenceTokens = cfg.customTokens;
    if (typeof cfg.wrongTokenIndexOverride === 'number') {
      q.errorCorrection.wrongTokenIndex = cfg.wrongTokenIndexOverride;
    }
  }
  return q;
}

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 15: OUR HEALTH (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 60–67)
  // =========================================================================

  // Exercise 1 (tr. 60): Mark the sentence stress (') on the words (6 câu)
  ...(
    [
      { num: 1, sentence: 'What should I do?', targets: ['What', 'do'], vi: "Đáp án: 'What should I 'do?" },
      { num: 2, sentence: 'What time do you get up?', targets: ['What', 'time', 'get', 'up'], vi: "Đáp án: 'What 'time do you 'get 'up?" },
      { num: 3, sentence: 'When should I go to the doctor?', targets: ['When', 'go', 'doctor'], vi: "Đáp án: 'When should I 'go to the 'doctor?" },
      { num: 4, sentence: "What's wrong with your throat?", targets: ["What's", 'wrong', 'throat'], vi: "Đáp án: 'What's 'wrong with your 'throat?" },
      { num: 5, sentence: "What's the matter?", targets: ["What's", 'matter'], vi: "Đáp án: 'What's the 'matter?" },
      { num: 6, sentence: 'Why should I drink warm water?', targets: ['Why', 'drink', 'warm', 'water'], vi: "Đáp án: 'Why should I 'drink 'warm 'water?" },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u15-ex1-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.1 (Sentence Stress)',
      page: 60,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Đánh dấu trọng âm câu (') bằng cách nhấn chọn các từ mang trọng âm trong câu.",
      questionText: `Mark the sentence stress: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhấn trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress & Rhythm (Trọng âm câu Unit 15)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 60–61): Underline one more stressed word in the following sentences (6 câu)
  ...(
    [
      { num: 1, page: 60, given: 'Why, should, dentist', sentence: 'Why should I go to the dentist?', target: 'go', vi: 'Đã gạch sẵn Why, should, dentist → động từ chính còn thiếu trọng âm là: go.' },
      { num: 2, page: 60, given: 'How, brother, today', sentence: 'How is your brother feeling today?', target: 'feeling', vi: 'Đã gạch sẵn How, brother, today → động từ còn thiếu trọng âm là: feeling.' },
      { num: 3, page: 60, given: 'How, feeling', sentence: 'How are you feeling today?', target: 'today', vi: 'Đã gạch sẵn How, feeling → trạng từ chỉ thời gian còn thiếu trọng âm là: today.' },
      { num: 4, page: 60, given: 'sister, do', sentence: 'What should my sister do?', target: 'What', vi: 'Đã gạch sẵn sister, do → từ để hỏi mang trọng âm còn lại là: What.' },
      { num: 5, page: 61, given: 'time, go, bed', sentence: 'What time should I go to bed?', target: 'What', vi: 'Đã gạch sẵn time, go, bed → từ để hỏi mang trọng âm còn lại là: What.' },
      { num: 6, page: 61, given: 'brush, teeth', sentence: 'When should I brush my teeth?', target: 'When', vi: 'Đã gạch sẵn brush, teeth → từ để hỏi mang trọng âm còn lại là: When.' },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u15-ex2-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.2 (One More Stressed Word)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: `Các từ đã gạch sẵn trọng âm: (${it.given}). Nhấn chọn THÊM 1 TỪ mang trọng âm câu còn thiếu.`,
      questionText: `Underline ONE MORE stressed word (đã có: ${it.given}): "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: '1 từ nhấn trọng âm còn thiếu',
      targetWords: [it.target],
      grammarPoint: 'Sentence Stress Identification',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 61): Look at the pictures and complete the words with the missing letters (8 tranh)
  ...(
    [
      { num: 1, tpl: '_oo_hac_e', ans: 'toothache', img: '/assets/g5-intensive-hk2/u15-toothache.svg', vi: 'toothache (đau răng).' },
      { num: 2, tpl: 'm_d__ine', ans: 'medicine', img: '/assets/g5-intensive-hk2/u15-medicine.svg', vi: 'medicine (thuốc).' },
      { num: 3, tpl: 'hea___he', ans: 'headache', img: '/assets/g5-intensive-hk2/u15-headache.svg', vi: 'headache (đau đầu).' },
      { num: 4, tpl: 'de_ti__', ans: 'dentist', img: '/assets/g5-intensive-hk2/u15-dentist.svg', vi: 'dentist (nha sĩ).' },
      { num: 5, tpl: 'r___', ans: 'rest', img: '/assets/g5-intensive-hk2/u15-rest.svg', vi: 'rest (nghỉ ngơi).' },
      { num: 6, tpl: 'i_e cre__', ans: 'ice cream', img: '/assets/g5-intensive-hk2/u15-ice-cream.svg', vi: 'ice cream (kem).' },
      { num: 7, tpl: 'so_e th__at', ans: 'sore throat', img: '/assets/g5-intensive-hk2/u15-sore-throat.svg', vi: 'sore throat (đau họng).' },
      { num: 8, tpl: 'st_ma_h ach_', ans: 'stomach ache', img: '/assets/g5-intensive-hk2/u15-stomach-ache.svg', vi: 'stomach ache (đau bụng).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs2-u15-ex3-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.3 (Missing Letters)',
      page: 61,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      grammarPoint: 'Unit 15 Health Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 61): Complete the sentences with the words you've found in exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'Everyone should go to the ___ for regular check-ups every six months.', ans: 'dentist', vi: 'go to the dentist = đi khám nha sĩ.' },
      { num: 2, q: 'You are eating too many candies. You can have a ___.', ans: 'stomach ache', vi: 'Đáp án chuẩn tr. 146: stomach ache (ăn quá nhiều kẹo có thể bị đau bụng).' },
      { num: 3, q: 'My brother is drinking a lot of cold water. He can have a ___.', ans: 'sore throat', vi: 'uống nhiều nước lạnh dễ bị sore throat (đau họng).' },
      { num: 4, q: 'Their kids love eating ___ because it is sweet and delicious.', ans: 'ice cream', vi: 'ice cream = kem (ngọt và ngon).' },
      { num: 5, q: "Her student has ___ because he doesn't brush his teeth regularly.", ans: 'toothache', vi: 'không đánh răng đều đặn bị toothache (đau răng).' },
      { num: 6, q: "When you don't feel well, you should go to the doctor and take some ___.", ans: 'medicine', vi: 'take some medicine = uống thuốc.' },
      { num: 7, q: "You shouldn't watch too much TV when you have a ___.", ans: 'headache', vi: 'have a headache = bị đau đầu.' },
      { num: 8, q: 'You look tired. You should have a ___ and go to bed early tonight.', ans: 'rest', vi: 'have a rest = nghỉ ngơi.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u15-ex4-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.4 (Vocabulary in Context)',
      page: 61,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu bằng các từ đã tìm được ở Exercise 3.',
      questionText: it.q,
      wordBank: ['toothache', 'medicine', 'headache', 'dentist', 'rest', 'ice cream', 'sore throat', 'stomach ache'],
      answers: [it.ans],
      grammarPoint: 'Health Problems in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 61–62): Choose the odd one out (10 câu)
  ...(
    [
      { num: 1, page: 61, opts: ['advice', 'drink', 'take', 'watch'], ci: 0, vi: 'advice là danh từ (lời khuyên); drink, take, watch là động từ.' },
      { num: 2, page: 61, opts: ['teacher', 'worker', 'medicine', 'dentist'], ci: 2, vi: 'medicine (thuốc) khác nhóm nghề nghiệp (teacher, worker, dentist).' },
      { num: 3, page: 61, opts: ['sad', 'tired', 'happy', 'feel'], ci: 3, vi: 'feel là động từ; sad, tired, happy là tính từ chỉ cảm xúc/trạng thái.' },
      { num: 4, page: 61, opts: ['mouth', 'teeth', 'head', 'health'], ci: 3, vi: 'health (sức khỏe) khác nhóm bộ phận cơ thể (mouth, teeth, head).' },
      { num: 5, page: 62, opts: ['problems', 'toothache', 'sore throat', 'stomach ache'], ci: 0, vi: 'problems là danh từ chung; 3 từ còn lại là triệu chứng bệnh cụ thể.' },
      { num: 6, page: 62, opts: ['water', 'warm', 'cold', 'cool'], ci: 0, vi: 'water là danh từ; warm, cold, cool là tính từ chỉ nhiệt độ.' },
      { num: 7, page: 62, opts: ['today', 'wrong', 'tomorrow', 'yesterday'], ci: 1, vi: 'wrong là tính từ; today, tomorrow, yesterday chỉ thời gian.' },
      { num: 8, page: 62, opts: ['rinse', 'feel', 'well', 'brush'], ci: 2, vi: 'well là tính từ/trạng từ; rinse, feel, brush là động từ.' },
      { num: 9, page: 62, opts: ['soon', 'idea', 'late', 'early'], ci: 1, vi: 'idea là danh từ; soon, late, early là trạng từ thời gian.' },
      { num: 10, page: 62, opts: ['have', 'go', 'took', 'eat'], ci: 2, vi: 'took ở thì Quá khứ đơn; have, go, eat là động từ nguyên thể.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u15-ex5-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.5 (Odd One Out)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Choose the odd one out).',
      questionText: 'Choose the odd one out.',
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Word Categories',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 62): Look at the pictures and complete the sentences using the given words/phrases (6 tranh)
  ...(
    [
      { num: 1, img: '/assets/g5-intensive-hk2/u15-stomach-ache.svg', q: "John: What's the matter?\nThomas: I have a ___.", ans: ['stomach ache', 'stomachache'], vi: 'Tranh ôm bụng -> stomach ache / stomachache.' },
      { num: 2, img: '/assets/g5-intensive-hk2/u15-dentist.svg', q: 'Peter: What should I do?\nBen: You should ___.', ans: ['go to the dentist'], vi: 'Tranh khám răng -> go to the dentist.' },
      { num: 3, img: '/assets/g5-intensive-hk2/u15-ice-cream.svg', q: "Hoa: I have a sore throat.\nNgoc: You shouldn't eat ___ very often.", ans: ['ice cream'], vi: 'Tranh ly kem -> ice cream.' },
      { num: 4, img: '/assets/g5-intensive-hk2/u15-go-to-bed.svg', q: 'Peter: I have a headache.\nKelly: You should ___ early.', ans: ['go to bed'], vi: 'Tranh đi ngủ -> go to bed.' },
      { num: 5, img: '/assets/g5-intensive-hk2/u15-headache.svg', q: "Quang: What's the matter?\nNgan: I have a ___.", ans: ['headache'], vi: 'Tranh ôm đầu -> headache.' },
      { num: 6, img: '/assets/g5-intensive-hk2/u15-brush-teeth.svg', q: 'Ben: My tooth hurts a lot.\nJack: You should ___ regularly.', ans: ['brush your teeth'], vi: 'Tranh đánh răng -> brush your teeth.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u15-ex6-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.6 (Picture Advice)',
      page: 62,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn từ/cụm từ trong khung điền vào chỗ trống.',
      questionText: it.q,
      wordBank: ['ice cream', 'go to bed', 'brush your teeth', 'stomach ache', 'headache', 'go to the dentist'],
      answers: [...it.ans],
      grammarPoint: "What's the matter? & Should / Shouldn't",
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 63): Choose the correct option to complete the sentence (10 câu)
  ...(
    [
      { num: 1, q: 'When you have toothache, you should ___ your mouth with salt water.', opts: ['rinse', 'watch', 'drink', 'brush'], ci: 0, vi: 'rinse your mouth with salt water = súc miệng bằng nước muối.' },
      { num: 2, q: 'You should go to sleep early in the evening! – Yes, I ___.', opts: ['am', 'can', 'should', 'will'], ci: 3, vi: 'Đáp lại lời khuyên "You should..." dùng "Yes, I will."' },
      { num: 3, q: '___ is wrong with your tooth? – It really hurts.', opts: ['What', 'How', 'When', 'Why'], ci: 0, vi: "What's wrong with...? = Có vấn đề gì với...?" },
      { num: 4, q: '___ should I get up in the morning? – 7 a.m.', opts: ['What time', 'How often', 'How much', 'Where'], ci: 0, vi: 'Trả lời giờ giấc (7 a.m.) -> hỏi bằng What time.' },
      { num: 5, q: 'When you have a headache, you ___ have a rest.', opts: ["shouldn't", 'should', 'do', "don't"], ci: 1, vi: 'Bị đau đầu thì nên (should) nghỉ ngơi.' },
      { num: 6, q: '___ some medicine can help you feel better.', opts: ['Drinking', 'Making', 'Taking', 'Rinsing'], ci: 2, vi: 'Cụm cố định: take some medicine -> Taking some medicine.' },
      { num: 7, q: "My sister can't talk or sing now because she is having a ___.", opts: ['rest', 'stomach ache', 'medicine', 'sore throat'], ci: 3, vi: 'Không thể nói hay hát được -> bị sore throat (đau họng).' },
      { num: 8, q: 'What ___ I do with my toothache? – You should go to the dentist.', opts: ['should', 'will', 'am', 'have'], ci: 0, vi: 'Xin lời khuyên: What should I do...?' },
      { num: 9, q: "What's the ___, Lan? – I have toothache. It really hurts.", opts: ['problems', 'wrong', 'matter', 'health'], ci: 2, vi: "Cấu trúc: What's the matter?" },
      { num: 10, q: '___ are you feeling today, Tu? – I am not feeling very well.', opts: ['What', 'How', 'When', 'Why'], ci: 1, vi: 'Hỏi cảm giác/tình trạng sức khỏe: How are you feeling today?' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u15-ex7-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.7 (Grammar MCQ)',
      page: 63,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Health Advice (should / shouldn’t)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 63): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u15-ex8-1',
    unitId: 'g5-unit-15',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.8 (Conversation Cloze)',
    page: 63,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Học sinh và Giáo viên.',
    questionText: 'Complete the conversation between Student and Teacher with the words in the box.',
    segments: [
      "Student: Teacher, I don't feel really (1) ",
      " today. I don't think I can study today.\nTeacher: Oh no! What's the (2) ",
      '?\nStudent: I think I have a headache. What should I do?\nTeacher: I see. You should go to the doctor and (3) ',
      " some medicine. After that, you should also have a rest.\nStudent: That's a great (4) ",
      ". I will do that.\nTeacher: You're welcome. Remember that you shouldn't (5) ",
      " too much TV.\nStudent: OK, I won't. Thanks a lot for your (6) ",
      '.',
    ],
    blanks: [
      { answers: ['well'] },
      { answers: ['matter'] },
      { answers: ['take'] },
      { answers: ['idea'] },
      { answers: ['watch'] },
      { answers: ['advice'] },
    ],
    wordBank: ['watch', 'matter', 'advice', 'take', 'idea', 'well'],
    grammarPoint: 'Health Dialogue Cloze',
    explanationVi: '(1) feel really well; (2) What’s the matter?; (3) take some medicine; (4) great idea; (5) watch too much TV; (6) your advice.',
  }),

  // Exercise 9 (tr. 64): Match the sentences in column A with column B (8 cặp)
  wbMatch({
    id: 'g5-lcs2-u15-ex9-1',
    unitId: 'g5-unit-15',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.9 (Q&A Matching)',
    page: 64,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu ở cột A với câu đáp lại phù hợp ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. You should brush your teeth twice a day.', rightLetter: 'C', rightText: 'Yes, I will. Thank you!' },
      { leftText: "2. What's the matter with you?", rightLetter: 'H', rightText: 'I think I have a toothache.' },
      { leftText: '3. What should I do with my stomach ache?', rightLetter: 'A', rightText: "You should have a rest and shouldn't eat too many candies." },
      { leftText: "4. What's wrong with your hand?", rightLetter: 'F', rightText: 'It hurts a lot.' },
      { leftText: '5. How often should I go to the doctor for check-ups?', rightLetter: 'G', rightText: 'Twice a year.' },
      { leftText: '6. What should I do with my sore throat?', rightLetter: 'D', rightText: "You should drink warm water and shouldn't talk too much." },
      { leftText: '7. What time do you go to bed in the evening?', rightLetter: 'B', rightText: '11 p.m.' },
      { leftText: "8. You shouldn't drink coffee in the evening.", rightLetter: 'E', rightText: "OK, I won't. Thanks for your advice!" },
    ],
    grammarPoint: 'Health Advice & Responses',
    explanationVi: 'Đáp án chuẩn tr. 147: 1-C, 2-H, 3-A, 4-F, 5-G, 6-D, 7-B, 8-E.',
  }),

  // Exercise 10 (tr. 64): Complete the text with the correct options (8 câu MCQ)
  ...(
    [
      { num: 1, q: 'Blank (1): When you (1) ___ computer games for too long, you can have a headache.', opts: ['make', 'play', 'take', 'think'], ci: 1, vi: 'play computer games = chơi trò chơi máy tính.' },
      { num: 2, q: 'Blank (2): You should have a (2) ___ and take some medicine.', opts: ['rest', 'salt', 'health', 'matter'], ci: 0, vi: 'have a rest = nghỉ ngơi.' },
      { num: 3, q: 'Blank (3): You can have a toothache when you (3) ___ too many sweets.', opts: ['eat', 'drink', 'bring', 'visit'], ci: 0, vi: 'eat too many sweets = ăn quá nhiều kẹo ngọt.' },
      { num: 4, q: 'Blank (4): You should (4) ___ to the dentist.', opts: ['go', 'to go', 'went', 'going'], ci: 0, vi: 'Sau "should" dùng động từ nguyên thể -> go.' },
      { num: 5, q: 'Blank (5): You should also (5) ___ your teeth twice a day.', opts: ['rinse', 'brush', 'paint', 'wash'], ci: 1, vi: 'brush your teeth = đánh răng.' },
      { num: 6, q: "Blank (6): When you (6) ___ a stomach ache, you shouldn't eat anything.", opts: ['do', 'have', 'should', 'watch'], ci: 1, vi: 'have a stomach ache = bị đau bụng.' },
      { num: 7, q: 'Blank (7): You should go to the (7) ___ and take some medicine.', opts: ['dentist', 'teacher', 'doctor', 'singer'], ci: 2, vi: 'Bị đau bụng thì đi khám bác sĩ -> doctor.' },
      { num: 8, q: 'Blank (8): You can also drink some warm (8) ___.', opts: ['salt', 'food', 'meal', 'water'], ci: 3, vi: 'drink some warm water = uống nước ấm.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u15-ex10-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'reading',
      passageId: 'g5-lcs2-u15-p1-cloze',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.10 (Cloze Reading)',
      page: 64,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc bài "Tips when you have health problems" và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Cloze – Health Tips',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 65): Read the text again and decide True or False (5 câu)
  ...(
    [
      { num: 1, s: 'When you have a headache, you should play computer games.', t: false, vi: "False — Trong bài: \"You shouldn't use computers for too long.\"" },
      { num: 2, s: 'Taking some medicine can help you when you have a headache.', t: true, vi: 'True — "You should have a rest and take some medicine."' },
      { num: 3, s: 'You should go to the dentist when you have a toothache.', t: true, vi: 'True — "You should go to the dentist."' },
      { num: 4, s: 'You should eat something when you have a stomach ache.', t: false, vi: "False — Trong bài: \"you shouldn't eat anything.\"" },
      { num: 5, s: 'You should drink cold tea when you have a stomach ache.', t: false, vi: 'False — Trong bài: "drink some warm water" (nước ấm, không phải trà lạnh).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u15-ex11-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'reading',
      passageId: 'g5-lcs2-u15-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.11 (Reading True/False)',
      page: 65,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 65): Complete the table with the correct activities you should / shouldn't do (12 cụm phân 2 cột)
  wbColumnSort({
    id: 'g5-lcs2-u15-ex12-1',
    unitId: 'g5-unit-15',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.12 (Should vs Shouldn’t Sort)',
    page: 65,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại 12 hoạt động sau vào 2 cột: Nên làm (You should do) và Không nên làm (You shouldn’t do) khi gặp vấn đề sức khỏe.',
    questionText: 'Complete the table with the correct activities you should / shouldn’t do.',
    columns: [
      { id: 'should', title: 'You should do these activities', accentColor: 'emerald' },
      { id: 'shouldnt', title: "You shouldn't do these activities", accentColor: 'rose' },
    ],
    items: [
      { text: 'go to the doctor', correctColumnId: 'should' },
      { text: 'have a rest', correctColumnId: 'should' },
      { text: 'brush your teeth regularly', correctColumnId: 'should' },
      { text: 'take some medicine', correctColumnId: 'should' },
      { text: 'do exercise regularly', correctColumnId: 'should' },
      { text: 'eat a lot of vegetables', correctColumnId: 'should' },
      { text: 'drink cold water', correctColumnId: 'shouldnt' },
      { text: 'go to bed late', correctColumnId: 'shouldnt' },
      { text: 'eat too many candies', correctColumnId: 'shouldnt' },
      { text: 'watch TV very often', correctColumnId: 'shouldnt' },
      { text: 'play too many computer games', correctColumnId: 'shouldnt' },
      { text: 'eat too much ice cream', correctColumnId: 'shouldnt' },
    ],
    grammarPoint: "Should vs Shouldn't – Health Advice",
    explanationVi: 'Nên làm (6): go to the doctor, have a rest, brush your teeth regularly, take some medicine, do exercise regularly, eat a lot of vegetables. Không nên (6): drink cold water, go to bed late, eat too many candies, watch TV very often, play too many computer games, eat too much ice cream.',
  }),

  // Exercise 13 (tr. 65–66): Read and number the sentences in the correct order (7 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u15-ex13-1',
    unitId: 'g5-unit-15',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.13 (Dialogue Order)',
    page: 65,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại giữa Nam và Lam theo đúng thứ tự từ 1 đến 7 (Câu 1 là C).',
    questionText: 'Nối số thứ tự (1 → 7) với đúng lời thoại A–G.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'C', rightText: 'Nam: Good afternoon, Lam. How are you today?' },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: 'Lam: I feel a little tired. I have a stomach ache.' },
      { leftText: 'Thứ tự 3', rightLetter: 'G', rightText: "Nam: I'm sorry to hear that. I think you should go to the doctor." },
      { leftText: 'Thứ tự 4', rightLetter: 'D', rightText: "Nam: OK. I'll go tomorrow." },
      { leftText: 'Thứ tự 5', rightLetter: 'A', rightText: 'Lam: And you should also have some rest too.' },
      { leftText: 'Thứ tự 6', rightLetter: 'F', rightText: "Nam: That's a good idea. I think I'll go to bed early today. Thanks!" },
      { leftText: 'Thứ tự 7 (kết thúc)', rightLetter: 'B', rightText: "Lam: You're welcome." },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 147: 1.C → 2.E → 3.G → 4.D → 5.A → 6.F → 7.B.',
  }),

  // Exercise 14 (tr. 66): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-1',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 1,
    sourceDocument: SRC,
    sentence: "What's wrong to your teeth, Mary?",
    wrongToken: 'to',
    replacements: ['with'],
    correctedSentence: "What's wrong with your teeth, Mary?",
    explanationVi: "Cụm đúng: What's wrong with...? -> to → with.",
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-2',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 2,
    sourceDocument: SRC,
    sentence: 'What is time do you go to school every day?',
    wrongToken: 'What',
    customTokens: ['What is', 'time', 'do', 'you', 'go', 'to', 'school', 'every', 'day?'],
    wrongTokenIndexOverride: 0,
    replacements: ['What'],
    correctedSentence: 'What time do you go to school every day?',
    explanationVi: 'Hỏi giờ dùng "What time do you...?", bỏ "is" thừa -> What is → What.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-3',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 3,
    sourceDocument: SRC,
    sentence: 'How do you feeling today, Mina?',
    wrongToken: 'do',
    replacements: ['are'],
    correctedSentence: 'How are you feeling today, Mina?',
    explanationVi: 'Động từ có đuôi -ing (feeling) đi với to be "are" -> do → are.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-4',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 4,
    sourceDocument: SRC,
    sentence: "I can't sing today because I have sore throat.",
    wrongToken: 'sore',
    replacements: ['a sore'],
    correctedSentence: "I can't sing today because I have a sore throat.",
    explanationVi: 'Cụm đúng: have a sore throat -> sore → a sore.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-5',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 5,
    sourceDocument: SRC,
    sentence: 'My teacher has a headache, and she feels very tire.',
    wrongToken: 'tire.',
    replacements: ['tired', 'tired.'],
    correctedSentence: 'My teacher has a headache, and she feels very tired.',
    explanationVi: 'Sau "feel" dùng tính từ -> tire → tired.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-6',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 6,
    sourceDocument: SRC,
    sentence: 'You should take some medicine and going to bed early.',
    wrongToken: 'going',
    replacements: ['go'],
    correctedSentence: 'You should take some medicine and go to bed early.',
    explanationVi: 'Cả hai động từ sau "should" đều ở nguyên thể -> going → go.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-7',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 7,
    sourceDocument: SRC,
    sentence: "Minh shouldn't to eat ice cream very often.",
    wrongToken: "shouldn't",
    customTokens: ['Minh', "shouldn't to", 'eat', 'ice', 'cream', 'very', 'often.'],
    wrongTokenIndexOverride: 1,
    replacements: ["shouldn't"],
    correctedSentence: "Minh shouldn't eat ice cream very often.",
    explanationVi: "Sau \"shouldn't\" dùng V nguyên thể không có \"to\" -> shouldn't to → shouldn't.",
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-8',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Linda and Rose are having a headache. They should have rest.',
    wrongToken: 'rest.',
    replacements: ['a rest', 'a rest.'],
    correctedSentence: 'Linda and Rose are having a headache. They should have a rest.',
    explanationVi: 'Cụm cố định: have a rest -> rest → a rest.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-9',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 9,
    sourceDocument: SRC,
    sentence: 'When are you often get up in the morning?',
    wrongToken: 'are',
    replacements: ['do'],
    correctedSentence: 'When do you often get up in the morning?',
    explanationVi: 'Động từ thường "get up" ở Hiện tại đơn dùng trợ động từ "do" -> are → do.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u15-ex14-10',
    unitId: 'g5-unit-15',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.14 (Error Correction)',
    page: 66,
    num: 10,
    sourceDocument: SRC,
    sentence: 'When you have toothache, you should go to dentist.',
    wrongToken: 'dentist.',
    replacements: ['the dentist', 'the dentist.'],
    correctedSentence: 'When you have toothache, you should go to the dentist.',
    explanationVi: 'Cụm cố định: go to the dentist -> dentist → the dentist.',
  }),

  // Exercise 15 (tr. 66–67): Look at the table then write correct sentences about advice on health problems (câu 2–7)
  ...(
    [
      {
        num: 2,
        cue: 'Mai | Headache | Not watch too much TV',
        ans: ["Mai has a headache. She shouldn't watch too much TV."],
        vi: "Mai has a headache. She shouldn't watch too much TV.",
      },
      {
        num: 3,
        cue: 'Joey | Stomach ache | Eat healthy food and not drink cold water',
        ans: [
          "Joey has a stomach ache. He should eat healthy food and shouldn't drink cold water.",
          "Joey has a stomach ache. He should eat healthy food and he shouldn't drink cold water.",
        ],
        vi: "Joey has a stomach ache. He should eat healthy food and shouldn't drink cold water.",
      },
      {
        num: 4,
        cue: 'Their brother | Toothache | Go to the dentist',
        ans: ['Their brother has a toothache. He should go to the dentist.', 'Their brother has toothache. He should go to the dentist.'],
        vi: 'Their brother has a toothache. He should go to the dentist.',
      },
      {
        num: 5,
        cue: 'Her kids | Not feel well | Not go to bed late',
        ans: ["Her kids don't feel well. They shouldn't go to bed late."],
        vi: "Her kids don't feel well. They shouldn't go to bed late.",
      },
      {
        num: 6,
        cue: 'Minh | Headache | Take some medicine',
        ans: ['Minh has a headache. He should take some medicine.'],
        vi: 'Minh has a headache. He should take some medicine.',
      },
      {
        num: 7,
        cue: 'Her sister | Sore throat | Not drink too much cold water',
        ans: ["Her sister has a sore throat. She shouldn't drink too much cold water."],
        vi: "Her sister has a sore throat. She shouldn't drink too much cold water.",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u15-ex15-${it.num}`,
      unitId: 'g5-unit-15',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ex.15 (Table Advice Writing)',
      page: 67,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng (Mẫu 1: Peter | Feel tired | Have a rest → Peter feels tired. He should have a rest.), viết 2 câu về tình trạng và lời khuyên.',
      questionText: `${it.cue} → ___`,
      answers: [...it.ans],
      grammarPoint: "Health Problems & Should / Shouldn't",
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 16: SEASONS AND THE WEATHER (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 73–81)
  // =========================================================================

  // Exercise 1 (tr. 73): Mark the sentence intonation (↘ Falling) or (↗ Rising) (8 câu)
  ...(
    [
      { num: 1, s: 'Is it cold in Ha Noi?', ci: 1, vi: 'Câu hỏi Yes/No (Is it...?) → Lên giọng ở cuối câu (↗ Rising).' },
      { num: 2, s: "It's hot in summer.", ci: 0, vi: 'Câu trần thuật (statement) → Xuống giọng ở cuối câu (↘ Falling).' },
      { num: 3, s: 'What does she wear in spring?', ci: 0, vi: 'Câu hỏi Wh- (What...?) → Xuống giọng ở cuối câu (↘ Falling).' },
      { num: 4, s: "It's cool and windy in autumn.", ci: 0, vi: 'Câu trần thuật → Xuống giọng ở cuối câu (↘ Falling).' },
      { num: 5, s: 'What season is it in Sydney?', ci: 0, vi: 'Câu hỏi Wh- (What season...?) → Xuống giọng ở cuối câu (↘ Falling).' },
      { num: 6, s: 'I wear jeans in winter.', ci: 0, vi: 'Câu trần thuật → Xuống giọng ở cuối câu (↘ Falling).' },
      { num: 7, s: 'Is it warm in spring?', ci: 1, vi: 'Câu hỏi Yes/No (Is it...?) → Lên giọng ở cuối câu (↗ Rising).' },
      { num: 8, s: 'Does he wear shorts in summer?', ci: 1, vi: 'Câu hỏi Yes/No (Does he...?) → Lên giọng ở cuối câu (↗ Rising).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u16-ex1-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.1 (Intonation ↘ / ↗)',
      page: 73,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn ngữ điệu đúng ở cuối câu: Xuống giọng (↘ Falling) hay Lên giọng (↗ Rising).',
      questionText: `Mark the sentence intonation: "${it.s}"`,
      options: ['Falling intonation (↘)', 'Rising intonation (↗)'],
      correctIndex: it.ci,
      grammarPoint: 'Falling & Rising Intonation (Ngữ điệu câu Unit 16)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 73): Read and complete. Then say the sentences aloud (5 câu)
  ...(
    [
      { num: 1, q: "Lan: How's the ___ like in Ha Noi in autumn?\nMai: It's cool.", ans: 'weather', vi: 'weather = thời tiết.' },
      { num: 2, q: "Tom: Is it ___ in London?\nBen: No, it isn't.", ans: 'warm', vi: 'warm = ấm áp.' },
      { num: 3, q: 'Jack: What do you usually wear in winter?\nMark: I wear a ___.', ans: 'jumper', vi: 'a jumper = áo len chui đầu.' },
      { num: 4, q: 'Emily: How many seasons are there in Ho Chi Minh City?\nJane: There are two ___.', ans: 'seasons', vi: 'two seasons = hai mùa.' },
      { num: 5, q: "Rose: What season is it in Seoul now?\nJennie: It's ___.", ans: 'winter', vi: 'winter = mùa đông.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u16-ex2-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.2 (Complete & Read Aloud)',
      page: 73,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung điền vào chỗ trống rồi luyện đọc đúng ngữ điệu.',
      questionText: it.q,
      wordBank: ['warm', 'jumper', 'winter', 'weather', 'seasons'],
      answers: [it.ans],
      grammarPoint: 'Seasons & Intonation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 73–74): Look at the photos and complete the words with the missing letters (8 tranh)
  ...(
    [
      { num: 1, page: 73, tpl: 'su__er', ans: 'summer', img: '/assets/g5-intensive-hk2/u16-summer.svg', vi: 'summer (mùa hè).' },
      { num: 2, page: 73, tpl: 'a_tum_', ans: 'autumn', img: '/assets/g5-intensive-hk2/u16-autumn.svg', vi: 'autumn (mùa thu).' },
      { num: 3, page: 73, tpl: '_pr_ng', ans: 'spring', img: '/assets/g5-intensive-hk2/u16-spring.svg', vi: 'spring (mùa xuân).' },
      { num: 4, page: 73, tpl: '__nter', ans: 'winter', img: '/assets/g5-intensive-hk2/u16-winter.svg', vi: 'winter (mùa đông).' },
      { num: 5, page: 74, tpl: 'b_o_se', ans: 'blouse', img: '/assets/g5-intensive-hk2/u16-blouse.svg', vi: 'blouse (áo cánh).' },
      { num: 6, page: 74, tpl: 'tro_se_s', ans: 'trousers', img: '/assets/g5-intensive-hk2/u16-trousers.svg', vi: 'trousers (quần dài).' },
      { num: 7, page: 74, tpl: '_ea_s', ans: 'jeans', img: '/assets/g5-intensive-hk2/u16-jeans.svg', vi: 'jeans (quần bò).' },
      { num: 8, page: 74, tpl: 'j_mp_r', ans: 'jumper', img: '/assets/g5-intensive-hk2/u16-jumper.svg', vi: 'jumper (áo len chui đầu).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs2-u16-ex3-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.3 (Missing Letters)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the photo and complete: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      grammarPoint: 'Seasons & Clothes Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 74): Complete the sentences with the words you've found in exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'We usually go to the beach in ___.', ans: 'summer', vi: 'Đi biển vào mùa hè -> summer.' },
      { num: 2, q: "It's cool and cloudy in ___.", ans: 'autumn', vi: 'Mát mẻ và có mây vào mùa thu -> autumn.' },
      { num: 3, q: "Alice always wears a ___ when it's cold.", ans: 'jumper', vi: 'Trời lạnh mặc áo len chui đầu -> jumper.' },
      { num: 4, q: "I like wearing ___ because they're comfortable.", ans: 'trousers', vi: 'Đáp án chuẩn tr. 148: trousers (số nhiều hợp với "they’re").' },
      { num: 5, q: 'In summer, Kim wears a ___ with shorts.', ans: 'blouse', vi: 'wears a blouse with shorts = mặc áo cánh với quần đùi.' },
      { num: 6, q: 'My brother loves playing in the snow during ___.', ans: 'winter', vi: 'chơi tuyết vào mùa đông -> winter.' },
      { num: 7, q: '___ are trousers that are made of denim.', ans: 'Jeans', vi: 'Quần làm từ vải bò (denim) -> Jeans.' },
      { num: 8, q: 'Flowers bloom and trees get green again in ___.', ans: 'spring', vi: 'Hoa nở, cây xanh trở lại vào mùa xuân -> spring.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u16-ex4-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.4 (Vocabulary in Context)',
      page: 74,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu bằng các từ đã tìm được ở Exercise 3.',
      questionText: it.q,
      wordBank: ['summer', 'autumn', 'spring', 'winter', 'blouse', 'trousers', 'Jeans', 'jumper'],
      answers: [it.ans, it.ans.toLowerCase()],
      grammarPoint: 'Seasons & Clothes in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 74): Put the letters in the correct order (10 từ)
  ...(
    [
      { num: 1, scr: 'U-S-N-N-Y', ans: 'sunny', vi: 'USNNY → sunny (có nắng).' },
      { num: 2, scr: 'L-E-O-B-S-U', ans: 'blouse', vi: 'LEOBSU → blouse (áo cánh).' },
      { num: 3, scr: 'O-L-C-D', ans: 'cold', vi: 'OLCD → cold (lạnh).' },
      { num: 4, scr: 'S-G-P-R-N-I', ans: 'spring', vi: 'SGPRNI → spring (mùa xuân).' },
      { num: 5, scr: 'J-S-N-E-A', ans: 'jeans', vi: 'JSNEA → jeans (quần bò).' },
      { num: 6, scr: 'R-Y-A-I-N', ans: 'rainy', vi: 'RYAIN → rainy (có mưa).' },
      { num: 7, scr: 'W-T-N-E-R-I', ans: 'winter', vi: 'WTNERI → winter (mùa đông).' },
      { num: 8, scr: 'Y-O-U-C-D-L', ans: 'cloudy', vi: 'YOUCDL → cloudy (có mây).' },
      { num: 9, scr: 'P-M-U-R-J-E', ans: 'jumper', vi: 'PMURJE → jumper (áo len chui đầu).' },
      { num: 10, scr: 'M-E-R-M-U-S', ans: 'summer', vi: 'MERMUS → summer (mùa hè).' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs2-u16-ex5-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.5 (Letter Reorder)',
      page: 74,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.scr,
      answer: it.ans,
      grammarPoint: 'Unit 16 Spelling',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 74–75): Circle the odd one out (8 câu)
  ...(
    [
      { num: 1, page: 74, opts: ['skirt', 'blouse', 'shirt', 'wear'], ci: 3, vi: 'wear là động từ; skirt, blouse, shirt là danh từ chỉ quần áo.' },
      { num: 2, page: 74, opts: ['winter', 'weather', 'spring', 'summer'], ci: 1, vi: 'weather (thời tiết) khác nhóm các mùa (winter, spring, summer).' },
      { num: 3, page: 74, opts: ['cloudy', 'rainy', 'sun', 'windy'], ci: 2, vi: 'sun là danh từ (mặt trời); cloudy, rainy, windy là tính từ thời tiết.' },
      { num: 4, page: 74, opts: ['snow', 'cool', 'hot', 'warm'], ci: 0, vi: 'snow là danh từ (tuyết); cool, hot, warm là tính từ chỉ nhiệt độ.' },
      { num: 5, page: 74, opts: ['humid', 'coat', 'jumper', 'sweater'], ci: 0, vi: 'humid là tính từ thời tiết (ẩm ướt); coat, jumper, sweater là quần áo.' },
      { num: 6, page: 75, opts: ['climate', 'weather', 'season', 'blooming'], ci: 3, vi: 'blooming là tính từ/V-ing (đang nở hoa); climate, weather, season là danh từ.' },
      { num: 7, page: 75, opts: ['scarf', 'dress', 'dry', 'hat'], ci: 2, vi: 'dry là tính từ (khô); scarf, dress, hat là trang phục/phụ kiện.' },
      { num: 8, page: 75, opts: ['ideal', 'good', 'perfect', 'event'], ci: 3, vi: 'event là danh từ (sự kiện); ideal, good, perfect là tính từ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u16-ex6-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.6 (Odd One Out)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Word Categories',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 75): Look at the photos and complete the sentences (6 tranh)
  ...(
    [
      { num: 1, img: '/assets/g5-intensive-hk2/u16-spring.svg', q: "John: What season is it in Ha Noi?\nLam: It's ___.", ans: ['spring'], vi: 'Tranh mùa xuân -> spring.' },
      { num: 2, img: '/assets/g5-intensive-hk2/u16-winter.svg', q: "Nam: What season is it in Sydney?\nRose: It's ___.", ans: ['winter'], vi: 'Tranh tuyết mùa đông -> winter.' },
      { num: 3, img: '/assets/g5-intensive-hk2/u16-rainy.svg', q: "Hoa: How's the weather in Tokyo in spring?\nAmi: It's warm and ___.", ans: ['rainy'], vi: 'Tranh che ô trời mưa -> rainy.' },
      { num: 4, img: '/assets/g5-intensive-hk2/u16-sunny.svg', q: "Ngan: How's the weather in Bangkok in spring?\nAom: It's hot and ___.", ans: ['sunny'], vi: 'Tranh mặt trời nắng -> sunny.' },
      { num: 5, img: '/assets/g5-intensive-hk2/u16-jumper.svg', q: 'Thu: What do you usually wear in winter?\nQuang: I wear trousers and a ___.', ans: ['jumper', 'sweater'], vi: 'Tranh chỉ vào áo len chui đầu -> jumper.' },
      { num: 6, img: '/assets/g5-intensive-hk2/u16-skirt.svg', q: 'Ben: What does she often wear in summer?\nJack: She wears a T-shirt and a ___.', ans: ['skirt'], vi: 'Tranh chỉ vào chân váy -> skirt.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u16-ex7-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.7 (Picture Completion)',
      page: 75,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh minh họa và điền 1 từ tiếng Anh phù hợp vào chỗ trống.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Seasons, Weather & Clothes',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 76): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: "___'s the weather in your place in autumn? – It's cool.", opts: ['Which', 'How', 'Why', 'When'], ci: 1, vi: "Hỏi thời tiết: How's the weather...?" },
      { num: 2, q: 'Jane usually ___ jeans in spring.', opts: ['takes', 'does', 'wears', 'plays'], ci: 2, vi: 'wear jeans -> Jane chia wears.' },
      { num: 3, q: "What season is it in New York now? – It's ___.", opts: ['summer', 'car', 'shirt', 'sport'], ci: 0, vi: 'Hỏi mùa -> summer.' },
      { num: 4, q: "It's cold and snowy ___ winter.", opts: ['to', 'on', 'in', 'at'], ci: 2, vi: 'Trước các mùa trong năm dùng giới từ "in" -> in winter.' },
      { num: 5, q: 'What does he ___ in summer? – He wears shorts and a T-shirt.', opts: ['wear usually', 'wears usually', 'usually wears', 'usually wear'], ci: 3, vi: 'Trạng từ "usually" đứng trước động từ thường, sau "does" động từ nguyên thể -> usually wear.' },
      { num: 6, q: "It's always ___ in winter in Ha Noi.", opts: ['warm', 'sunny', 'cold', 'hot'], ci: 2, vi: 'Mùa đông ở Hà Nội luôn lạnh -> cold.' },
      { num: 7, q: 'How ___ seasons are there where you live? – Two seasons.', opts: ['many', 'much', 'often', 'far'], ci: 0, vi: 'How many + danh từ đếm được số nhiều (seasons).' },
      { num: 8, q: 'It ___ rainy and humid in the rainy season.', opts: ['does', 'am', 'are', 'is'], ci: 3, vi: 'Chủ ngữ "It" đi với "is".' },
      { num: 9, q: 'There are different climates ___ Viet Nam.', opts: ['in', 'on', 'for', 'about'], ci: 0, vi: 'Trước tên quốc gia dùng giới từ "in" -> in Viet Nam.' },
      { num: 10, q: "Mark's favourite ___ is spring. It's warm.", opts: ['season', 'subject', 'sport', 'colour'], ci: 0, vi: 'spring là mùa (season).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u16-ex8-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.8 (Grammar MCQ)',
      page: 76,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Weather, Seasons & Present Simple',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9 (tr. 76): Match the questions in column A with column B (6 cặp)
  wbMatch({
    id: 'g5-lcs2-u16-ex9-1',
    unitId: 'g5-unit-16',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.9 (Q&A Matching)',
    page: 76,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. What season is it in Hai Phong now?', rightLetter: 'D', rightText: "It's summer." },
      { leftText: '2. What does she often wear in autumn?', rightLetter: 'F', rightText: 'She wears jeans.' },
      { leftText: "3. How's spring in your place?", rightLetter: 'A', rightText: "It's cold and cloudy." },
      { leftText: '4. Is it warm in your hometown?', rightLetter: 'C', rightText: "No, it isn't." },
      { leftText: '5. Does Oliver often wear shorts in summer?', rightLetter: 'E', rightText: "No, he doesn't." },
      { leftText: '6. What does he usually wear in winter?', rightLetter: 'B', rightText: 'He wears trousers and a coat.' },
    ],
    grammarPoint: 'Seasons & Weather Q&A',
    explanationVi: 'Đáp án chuẩn tr. 148: 1-D, 2-F, 3-A, 4-C, 5-E, 6-B.',
  }),

  // Exercise 10 (tr. 77): Read the text and decide True or False (6 câu)
  ...(
    [
      { num: 1, s: 'Anna lives in London, England.', t: true, vi: 'True — "I live in London, England."' },
      { num: 2, s: 'Anna usually wears shorts and a blouse in winter.', t: false, vi: 'False — "I usually wear jeans and a jumper with a long coat outside."' },
      { num: 3, s: 'Anna loves winter because she can build sandcastles with her friends.', t: false, vi: 'False — "build snowmen" (đắp người tuyết, không phải lâu đài cát sandcastles).' },
      { num: 4, s: 'Elsa and Anna like the same season.', t: false, vi: 'False — Anna thích winter, còn Elsa thích summer.' },
      { num: 5, s: 'It is usually hot and sunny in summer.', t: true, vi: 'True — "It is usually hot and sunny."' },
      { num: 6, s: 'Elsa enjoys swimming in the pool.', t: true, vi: 'True — "because she likes swimming in the pool."' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u16-ex10-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'reading',
      passageId: 'g5-lcs2-u16-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.10 (Reading True/False)',
      page: 77,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 77–78): Read the text again and answer the questions (8 câu)
  ...(
    [
      { num: 1, page: 77, q: 'How many seasons are there in London?', ans: ['There are four seasons in London.', 'There are four seasons.', 'Four seasons.'], vi: 'Đáp án: There are four seasons in London.' },
      { num: 2, page: 77, q: "What's Anna's favourite season?", ans: ['Her favourite season is winter.', "Anna's favourite season is winter.", "It's winter.", 'Winter.'], vi: 'Đáp án: Her favourite season is winter.' },
      { num: 3, page: 77, q: "How's the weather in London in winter?", ans: ["It's cold and snowy.", 'It is cold and snowy.'], vi: "Đáp án: It's cold and snowy." },
      { num: 4, page: 77, q: 'Why does Anna love winter?', ans: ['Because she can go skiing and build snowmen with her friends.', 'She loves winter because she can go skiing and build snowmen with her friends.'], vi: 'Đáp án: Because she can go skiing and build snowmen with her friends.' },
      { num: 5, page: 77, q: "What's Elsa's favourite season?", ans: ['She loves summer.', 'Her favourite season is summer.', "Elsa's favourite season is summer.", "It's summer.", 'Summer.'], vi: 'Đáp án: She loves summer. / Her favourite season is summer.' },
      { num: 6, page: 77, q: "How's the weather in summer?", ans: ["It's usually hot and sunny.", 'It is usually hot and sunny.', "It's hot and sunny."], vi: "Đáp án: It's usually hot and sunny." },
      { num: 7, page: 78, q: 'What does Elsa often wear in summer?', ans: ['She often wears shorts and a T-shirt.', 'She wears shorts and a T-shirt.'], vi: 'Đáp án: She often wears shorts and a T-shirt.' },
      { num: 8, page: 78, q: 'Why does Elsa love summer?', ans: ['Because she likes swimming in the pool.', 'She loves summer because she likes swimming in the pool.'], vi: 'Đáp án: Because she likes swimming in the pool.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u16-ex11-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'reading',
      passageId: 'g5-lcs2-u16-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.11 (Reading Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lại bài đọc về Anna & Elsa ở Ex.10 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Comprehension – Seasons',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 78): Write questions for the underlined words (6 câu)
  ...(
    [
      {
        num: 1,
        q: "Đặt câu hỏi cho phần in đậm: It's **warm and rainy** in Ha Noi in spring.",
        ans: ["How's the weather in Ha Noi in spring?", 'How is the weather in Ha Noi in spring?', "What's the weather like in Ha Noi in spring?"],
        vi: "Hỏi thời tiết theo mùa → How's the weather in Ha Noi in spring?",
      },
      {
        num: 2,
        q: 'Đặt câu hỏi cho phần in đậm: I usually wear **a jumper and jeans** in winter.',
        ans: ['What do you usually wear in winter?'],
        vi: 'Hỏi trang phục thường mặc vào mùa đông → What do you usually wear in winter?',
      },
      {
        num: 3,
        q: 'Đặt câu hỏi cho phần in đậm: Her favourite season is **autumn**.',
        ans: ["What's her favourite season?", 'What is her favourite season?'],
        vi: "Hỏi mùa yêu thích của cô ấy → What's her favourite season?",
      },
      {
        num: 4,
        q: 'Đặt câu hỏi cho phần in đậm: There are **four** seasons in my city.',
        ans: ['How many seasons are there in your city?'],
        vi: 'Hỏi số lượng mùa → How many seasons are there in your city?',
      },
      {
        num: 5,
        q: 'Đặt câu hỏi cho phần in đậm: She wears **shorts and a T-shirt** in summer.',
        ans: ['What does she wear in summer?'],
        vi: 'Hỏi trang phục của cô ấy (ngôi 3 số ít) → What does she wear in summer?',
      },
      {
        num: 6,
        q: 'Đặt câu hỏi cho phần in đậm: Anna loves winter **because she can go skiing**.',
        ans: ['Why does Anna love winter?'],
        vi: 'Hỏi lý do với "because" → Why does Anna love winter?',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u16-ex12-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.12 (Make Questions)',
      page: 78,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi cho phần thông tin in đậm về thời tiết, 4 mùa và trang phục.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Making Questions – Seasons, Weather & Clothes',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 78–79): Look at the model sentences and write (5 câu theo bảng, câu 0 là mẫu)
  ...(
    [
      {
        num: 1,
        cue: 'Nam | autumn | cool, cloudy | sweater',
        ans: ["Nam's favourite season is autumn. It's cool and cloudy. He usually wears a sweater.", "Nam's favourite season is autumn. It is cool and cloudy. He usually wears a sweater."],
        vi: "Nam's favourite season is autumn. It's cool and cloudy. He usually wears a sweater.",
      },
      {
        num: 2,
        cue: 'Quang | summer | hot, sunny | T-shirt',
        ans: ["Quang's favourite season is summer. It's hot and sunny. He usually wears a T-shirt.", "Quang's favourite season is summer. It is hot and sunny. He usually wears a T-shirt."],
        vi: "Quang's favourite season is summer. It's hot and sunny. He usually wears a T-shirt.",
      },
      {
        num: 3,
        cue: 'Mary | autumn | cool, windy | jeans',
        ans: ["Mary's favourite season is autumn. It's cool and windy. She usually wears jeans.", "Mary's favourite season is autumn. It is cool and windy. She usually wears jeans."],
        vi: "Mary's favourite season is autumn. It's cool and windy. She usually wears jeans.",
      },
      {
        num: 4,
        cue: 'Peter | winter | cold, dry | trousers',
        ans: ["Peter's favourite season is winter. It's cold and dry. He usually wears trousers.", "Peter's favourite season is winter. It is cold and dry. He usually wears trousers."],
        vi: "Peter's favourite season is winter. It's cold and dry. He usually wears trousers.",
      },
      {
        num: 5,
        cue: 'Bill | spring | warm, rainy | jacket',
        ans: ["Bill's favourite season is spring. It's warm and rainy. He usually wears a jacket.", "Bill's favourite season is spring. It is warm and rainy. He usually wears a jacket."],
        vi: "Bill's favourite season is spring. It's warm and rainy. He usually wears a jacket.",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u16-ex13-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.13 (Model Paragraph Writing)',
      page: 79,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Dựa vào mẫu (0. Lucy | spring | warm, humid | dress → Lucy's favourite season is spring. It's warm and humid. She usually wears a dress.), viết đoạn 3 câu.",
      questionText: `${it.cue} → ___`,
      answers: [...it.ans],
      grammarPoint: 'Guided Writing – Seasons & Outfits',
      explanationVi: it.vi,
    })
  ),

  // Exercise 14 (tr. 79): Read and number the sentences in the correct order (8 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u16-ex14-1',
    unitId: 'g5-unit-16',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.14 (Dialogue Order)',
    page: 79,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại giữa Tuấn và Harry theo đúng thứ tự từ 1 đến 8 (Câu 1 là C).',
    questionText: 'Nối số thứ tự (1 → 8) với đúng lời thoại A–H.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'C', rightText: 'Tuan: Hi, Harry. Is it warm there?' },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: "Harry: No, it isn't. It's autumn in Ottawa now." },
      { leftText: 'Thứ tự 3', rightLetter: 'D', rightText: "Tuan: Really? How's the weather in autumn?" },
      { leftText: 'Thứ tự 4', rightLetter: 'A', rightText: "Harry: It's cool and cloudy." },
      { leftText: 'Thứ tự 5', rightLetter: 'F', rightText: 'Tuan: Do you like autumn?' },
      { leftText: 'Thứ tự 6', rightLetter: 'B', rightText: 'Harry: Yes, I do. The maple leaves are changing colours. This makes the city even more beautiful. What season is it in Ha Noi?' },
      { leftText: 'Thứ tự 7', rightLetter: 'G', rightText: "Tuan: It's spring. It is also my favourite season because there are blooming flowers everywhere." },
      { leftText: 'Thứ tự 8 (kết thúc)', rightLetter: 'H', rightText: "Harry: That's awesome, Tuan!" },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 149: 1.C → 2.E → 3.D → 4.A → 5.F → 6.B → 7.G → 8.H.',
  }),

  // Exercise 15 (tr. 79–80): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-1',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 79,
    num: 1,
    sourceDocument: SRC,
    sentence: 'There are different season in Japan.',
    wrongToken: 'season',
    replacements: ['seasons'],
    correctedSentence: 'There are different seasons in Japan.',
    explanationVi: 'Sau "There are different" dùng danh từ số nhiều -> season → seasons.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-2',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 79,
    num: 2,
    sourceDocument: SRC,
    sentence: 'He usually wears a trousers in winter.',
    wrongToken: 'a',
    customTokens: ['He', 'usually', 'wears', 'a trousers', 'in', 'winter.'],
    wrongTokenIndexOverride: 3,
    replacements: ['trousers'],
    correctedSentence: 'He usually wears trousers in winter.',
    explanationVi: '"trousers" là danh từ luôn ở số nhiều, không dùng "a" trước -> a trousers → trousers.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-3',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 79,
    num: 3,
    sourceDocument: SRC,
    sentence: "It's cloud and windy in autumn.",
    wrongToken: 'cloud',
    replacements: ['cloudy'],
    correctedSentence: "It's cloudy and windy in autumn.",
    explanationVi: 'Sau "It’s" miêu tả thời tiết cần tính từ -> cloud → cloudy.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-4',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Summer are ideal for holidays.',
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: 'Summer is ideal for holidays.',
    explanationVi: 'Chủ ngữ số ít "Summer" đi với "is" -> are → is.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-5',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 5,
    sourceDocument: SRC,
    sentence: "How's a weather in Beijing in summer?",
    wrongToken: 'a',
    replacements: ['the'],
    correctedSentence: "How's the weather in Beijing in summer?",
    explanationVi: "Cụm chuẩn: How's the weather...? -> a → the.",
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-6',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Does she often wears a skirt in spring?',
    wrongToken: 'wears',
    replacements: ['wear'],
    correctedSentence: 'Does she often wear a skirt in spring?',
    explanationVi: 'Sau trợ động từ "Does", động từ chính để nguyên thể -> wears → wear.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-7',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 7,
    sourceDocument: SRC,
    sentence: "What season it is in Sydney? – It's autumn.",
    wrongToken: 'it',
    customTokens: ['What', 'season', 'it is', 'in', 'Sydney?', '–', "It's", 'autumn.'],
    wrongTokenIndexOverride: 2,
    replacements: ['is it'],
    correctedSentence: "What season is it in Sydney? – It's autumn.",
    explanationVi: 'Câu hỏi phải đảo động từ to be lên trước chủ ngữ -> it is → is it.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-8',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Is it snowy on Seoul in winter? – Yes, it is.',
    wrongToken: 'on',
    replacements: ['in'],
    correctedSentence: 'Is it snowy in Seoul in winter? – Yes, it is.',
    explanationVi: 'Trước tên thành phố (Seoul) dùng giới từ "in" -> on → in.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-9',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 9,
    sourceDocument: SRC,
    sentence: 'What do you wear usually in summer? – I wear a dress.',
    wrongToken: 'wear',
    customTokens: ['What', 'do', 'you', 'wear usually', 'in', 'summer?', '–', 'I', 'wear', 'a', 'dress.'],
    wrongTokenIndexOverride: 3,
    replacements: ['usually wear'],
    correctedSentence: 'What do you usually wear in summer? – I wear a dress.',
    explanationVi: 'Trạng từ tần suất "usually" đứng trước động từ thường -> wear usually → usually wear.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u16-ex15-10',
    unitId: 'g5-unit-16',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.15 (Error Correction)',
    page: 80,
    num: 10,
    sourceDocument: SRC,
    sentence: 'The weather are dry and cool in the dry season.',
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: 'The weather is dry and cool in the dry season.',
    explanationVi: '"The weather" là danh từ không đếm được (số ít) -> are → is.',
  }),

  // Exercise 16 (tr. 80–81): Reorder the words to have correct sentences (12 câu)
  ...(
    [
      {
        num: 1,
        page: 80,
        tokens: ['spring', 'Is', 'her', 'favourite', 'season?'],
        ans: ['Is spring her favourite season?', 'Is spring her favourite season'],
        vi: 'Is spring her favourite season?',
      },
      {
        num: 2,
        page: 80,
        tokens: ['my', 'seasons', 'two', 'There', 'in', 'are', 'place.'],
        ans: ['There are two seasons in my place.', 'There are two seasons in my place'],
        vi: 'There are two seasons in my place.',
      },
      {
        num: 3,
        page: 80,
        tokens: ['Ha Noi', "How's", 'weather', 'in', 'the', 'autumn?', 'in'],
        ans: ["How's the weather in Ha Noi in autumn?", "How's the weather in autumn in Ha Noi?"],
        vi: "How's the weather in Ha Noi in autumn?",
      },
      {
        num: 4,
        page: 80,
        tokens: ['wears', 'and a', 'in', 'jeans', 'winter.', 'Trang', 'jacket', 'usually'],
        ans: ['Trang usually wears jeans and a jacket in winter.', 'Trang usually wears jeans and a jacket in winter'],
        vi: 'Trang usually wears jeans and a jacket in winter.',
      },
      {
        num: 5,
        page: 80,
        tokens: ['sports.', 'Winter', 'ideal', 'for', 'indoor', 'is'],
        ans: ['Winter is ideal for indoor sports.', 'Winter is ideal for indoor sports'],
        vi: 'Winter is ideal for indoor sports.',
      },
      {
        num: 6,
        page: 80,
        tokens: ['Is', 'humid', 'it', 'in', 'in', 'Ho Chi Minh City', 'the', 'rainy season?'],
        ans: ['Is it humid in Ho Chi Minh City in the rainy season?', 'Is it humid in the rainy season in Ho Chi Minh City?'],
        vi: 'Is it humid in Ho Chi Minh City in the rainy season?',
      },
      {
        num: 7,
        page: 81,
        tokens: ['autumn.', 'are', 'many', 'public', 'in', 'There', 'events'],
        ans: ['There are many public events in autumn.', 'There are many public events in autumn'],
        vi: 'There are many public events in autumn.',
      },
      {
        num: 8,
        page: 81,
        tokens: ['a', 'brother', 'in', 'wears', 'often', 'hat', 'My', 'summer.'],
        ans: ['My brother often wears a hat in summer.', 'My brother often wears a hat in summer'],
        vi: 'My brother often wears a hat in summer.',
      },
      {
        num: 9,
        page: 81,
        tokens: ['place?', 'spring', 'in', "How's", 'your', '-', 'warm.', "It's"],
        ans: ["How's spring in your place? - It's warm.", "How's spring in your place? – It's warm."],
        vi: "How's spring in your place? - It's warm.",
      },
      {
        num: 10,
        page: 81,
        tokens: ["What's", 'his', 'season?', 'favourite', '-', "It's", 'winter.'],
        ans: ["What's his favourite season? - It's winter.", "What's his favourite season? – It's winter."],
        vi: "What's his favourite season? - It's winter.",
      },
      {
        num: 11,
        page: 81,
        tokens: ['What', 'in', 'she', 'does', 'wear', 'autumn?', '-', 'trousers.', 'wears', 'She'],
        ans: ['What does she wear in autumn? - She wears trousers.', 'What does she wear in autumn? – She wears trousers.'],
        vi: 'What does she wear in autumn? - She wears trousers.',
      },
      {
        num: 12,
        page: 81,
        tokens: ['season', 'it', 'What', 'is', 'in', 'London?', '-', 'summer.', "It's"],
        ans: ["What season is it in London? - It's summer.", "What season is it in London? – It's summer."],
        vi: "What season is it in London? - It's summer.",
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u16-ex16-${it.num}`,
      unitId: 'g5-unit-16',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ex.16 (Word Reorder)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Seasons & Weather Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // PHONICS STUDIO BONUS (Unit 15 & Unit 16 — Odd Sound & Word Stress)
  // =========================================================================
  wbMcq({
    id: 'g5-lcs2-u15-ph-1',
    unitId: 'g5-unit-15',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Ngữ âm (Odd Sound)',
    page: 60,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['head**ache**', 'tooth**ache**', 'stomach **ache**', 'm**atch**'],
    correctIndex: 3,
    grammarPoint: 'Consonant Digraph /k/ vs /tʃ/ (ch)',
    explanationVi: 'match phát âm /tʃ/; headache, toothache, stomach ache có "ch" phát âm /k/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u15-ph-2',
    unitId: 'g5-unit-15',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 15 · Trọng âm từ (Word Stress)',
    page: 60,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['medicine', 'dentist', 'advice', 'headache'],
    correctIndex: 2,
    grammarPoint: 'Word Stress (Unit 15 Vocabulary)',
    explanationVi: "ad'vice nhấn âm 2; 'medicine, 'dentist, 'headache nhấn âm 1.",
  }),
  wbMcq({
    id: 'g5-lcs2-u16-ph-1',
    unitId: 'g5-unit-16',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Ngữ âm (Odd Sound)',
    page: 73,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['w**ea**ther', 'sw**ea**ter', 'h**ea**dache', 's**ea**son'],
    correctIndex: 3,
    grammarPoint: 'Vowel Pair /e/ vs /iː/ (ea)',
    explanationVi: 'season phát âm /iː/; weather, sweater, headache phát âm /e/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u16-ph-2',
    unitId: 'g5-unit-16',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 16 · Trọng âm từ (Word Stress)',
    page: 73,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['summer', 'autumn', 'winter', 'ideal'],
    correctIndex: 3,
    grammarPoint: 'Word Stress (Unit 16 Vocabulary)',
    explanationVi: "i'deal nhấn âm 2; 'summer, 'autumn, 'winter nhấn âm 1.",
  }),
];

export const G5_INTENSIVE_HK2_U15_U16_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
