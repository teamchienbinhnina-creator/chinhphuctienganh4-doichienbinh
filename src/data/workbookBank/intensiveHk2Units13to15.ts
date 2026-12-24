import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { INTENSIVE_HK2_WORKBOOK_SOURCE_DOC } from './catalog';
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
  wbWordReorder,
} from './helpers';

const SRC = INTENSIVE_HK2_WORKBOOK_SOURCE_DOC;

export const INTENSIVE_HK2_U13_U15_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs2-u13-p1',
    title: 'Unit 13 (Luyện chuyên sâu) – Ex.12: Linda’s Letter to Jamie',
    page: 33,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      "Dear Jamie,\nMy name's Linda. I'm nine years old. I live in Ho Chi Minh City. There are four people in my family: my father, my mother, my brother, and me. My father's forty-five years old. He's a teacher, and he's tall and slim. My mother's thirty-six years old. She's a doctor. I think she's very beautiful. My brother and I are pupils at Ba Dinh Primary School. He is tall and big. I'm older than my brother but he's taller than me.\nBest wishes,\nLinda",
  }),
  wbPassage({
    id: 'lcs2-u13-p2',
    title: 'Unit 13 (Luyện chuyên sâu) – Ex.13: Bảng ngoại hình gia đình Mary',
    page: 34,
    sourceDocument: SRC,
    imageAsset: 'wb-u13-tall',
    content:
      'Bảng đặc điểm ngoại hình gia đình Mary:\n• father: tall, slim, short hair\n• mother: short, slim, long hair\n• brother: tall, big, short hair\n• sister: tall, slim, long hair',
  }),
  wbPassage({
    id: 'lcs2-u14-p1',
    title: 'Unit 14 (Luyện chuyên sâu) – Ex.12: Sunday Daily Activities',
    page: 43,
    sourceDocument: SRC,
    imageAsset: 'wb-u14-cooking',
    content:
      'On Sunday morning, I get up early at 5 o’clock, wash my face, and clean my teeth for five minutes. Then I have breakfast for about 15 minutes with bread and eggs. Next, I get dressed then go to the supermarket to buy some things and go to the comic store to read a book. At noon, I go home and help my mother with the cooking. In the afternoon, I teach myself to do the exercises given by the teacher and the advanced exercises for the English team. In the evening, I do homework and watch TV with my family.',
  }),
  wbPassage({
    id: 'lcs2-u14-p2',
    title: 'Unit 14 (Luyện chuyên sâu) – Ex.13 & 14: Weekend Family Time',
    page: 44,
    sourceDocument: SRC,
    imageAsset: 'wb-housework',
    content:
      'There are many things I can do at the weekend, but I always spend time with my family. On Saturdays, I help my parents with the housework from 8.00 a.m to noon. After that, I have lunch with my family at 11:30 o’clock. In the afternoon, my family and I go shopping at Vinmart or Lotte mart. In the evening, we usually watch movies at home. I prefer science fiction movies, but my younger sister likes cartoons or comedies.',
  }),
  wbPassage({
    id: 'lcs2-u15-p1',
    title: 'Unit 15 (Luyện chuyên sâu) – Ex.13: Minh’s Family on Saturday',
    page: 53,
    sourceDocument: SRC,
    imageAsset: 'wb-u15-sports-centre',
    content:
      'Minh has a small family with mother, father, and his sister. Today is Saturday. Minh and his family do a lot of things. His father goes to the gym. He plays tennis there. He goes there twice a week on Wednesdays and Saturdays. His mother goes to the shopping centre to buy food and drink for the family. She is a good cook. She usually cooks delicious meals for her family. His sister goes to the cinema with her friends. Minh stays at home and reads books. In the afternoon, his family will do the housework and then they prepare for dinner. In the evening, his family watches TV together and shares about their days.',
  }),
  wbPassage({
    id: 'lcs2-u15-p2',
    title: 'Unit 15 (Luyện chuyên sâu) – Ex.14: Bảng hoạt động cuối tuần nhà Ben',
    page: 54,
    sourceDocument: SRC,
    imageAsset: 'wb-u15-cinema',
    content:
      'Bảng hoạt động cuối tuần (Where? – What?):\n• Ben: cinema – watches the new film\n• His father: shopping centre – buys a birthday gift for his mother\n• His mother: gym – does yoga\n• His brother: swimming pool – swims',
  }),
  wbPassage({
    id: 'lcs2-ty3-p1',
    title: 'Test Yourself III (Luyện chuyên sâu) – Part VII: Jim’s Hobbies',
    page: 58,
    sourceDocument: SRC,
    imageAsset: 'wb-sports',
    content:
      'My name is Jim. My hobby is playing sports. I play soccer and badminton with my father in my free time. I like reading books because I think it is so interesting but I usually read it in the evening. At the weekend, I often go to the gym to do exercise or go to the zoo with my parents. My best friend loves listening to music and dancing in his free time. He doesn’t like reading books because he thinks it is boring. We sometimes play chess together after school.',
  }),
];

export const INTENSIVE_HK2_U13_U15_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 13: APPEARANCE (Luyện chuyên sâu Tập 2, tr. 28–35)
  // =========================================================================
  // Ex.1: Phonics l or r
  ...(
    [
      { num: 1, tpl: '_ong', miss: ['l'], ans: 'long', img: '/assets/adv-hk2/u13-long.svg', vi: 'long (/lɒŋ/) – dài, bắt đầu bằng âm /l/.' },
      { num: 2, tpl: '_ound', miss: ['r'], ans: 'round', img: '/assets/adv-hk2/u13-round.svg', vi: 'round (/raʊnd/) – hình tròn, bắt đầu bằng âm /r/.' },
      { num: 3, tpl: '_ight', miss: ['l'], ans: 'light', img: '/assets/intensive-hk2/ph-lightbulb.svg', vi: 'light (/laɪt/) – bóng đèn / ánh sáng, bắt đầu bằng âm /l/.' },
      { num: 4, tpl: '_ed', miss: ['r'], ans: 'red', img: 'wb-u13-red-flowers', vi: 'red (/red/) – màu đỏ, bắt đầu bằng âm /r/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u13-ex1-${it.num}`,
      unitId: 'unit-13',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.1',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái l hoặc r còn thiếu (Complete the word with l or r).',
      questionText: `Điền l hoặc r vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: l /l/ vs r /r/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'My mother has _________ black hair.', ans: ['long'], vi: 'Mẹ tôi có mái tóc đen dài → long.' },
      { num: 2, q: 'The Sun is _________ and big.', ans: ['round'], vi: 'Mặt trời tròn và lớn → round.' },
      { num: 3, q: 'It’s dark in here. Turn on the _________.', ans: ['light'], vi: 'Trong đây tối quá, hãy bật đèn lên → light.' },
      { num: 4, q: 'My niece is a foreigner. She has _________ hair.', ans: ['red'], vi: 'Cháu gái tôi có mái tóc đỏ → red.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u13-ex2-${it.num}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.2',
      page: 29,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ tìm được ở Exercise 1 (long, round, light, red).',
      questionText: it.q,
      wordBank: ['long', 'round', 'light', 'red'],
      answers: [...it.ans],
      grammarPoint: 'Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Write the missing letters (items 2–10)
  ...(
    [
      { num: 2, tpl: 't_ll', miss: ['a'], ans: 'tall', vi: 'tall – cao.' },
      { num: 3, tpl: 's_ort', miss: ['h'], ans: 'short', vi: 'short – thấp, ngắn.' },
      { num: 4, tpl: 'sl_m', miss: ['i'], ans: 'slim', vi: 'slim – mảnh mai, thon thả.' },
      { num: 5, tpl: 'f_ce', miss: ['a'], ans: 'face', vi: 'face – khuôn mặt.' },
      { num: 6, tpl: 'l_ng', miss: ['o'], ans: 'long', vi: 'long – dài.' },
      { num: 7, tpl: 'b_g', miss: ['i'], ans: 'big', vi: 'big – to lớn.' },
      { num: 8, tpl: 'r_und', miss: ['o'], ans: 'round', vi: 'round – tròn.' },
      { num: 9, tpl: 'h_ir', miss: ['a'], ans: 'hair', vi: 'hair – mái tóc.' },
      { num: 10, tpl: 'ey_s', miss: ['e'], ans: 'eyes', vi: 'eyes – đôi mắt.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u13-ex3-${it.num}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.3',
      page: 29,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền chữ cái còn thiếu vào từ vựng miêu tả ngoại hình (Write the missing letters).',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Appearance Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Put words in right column (Appearance vs Part of body)
  wbColumnSort({
    id: 'lcs2-u13-ex4',
    unitId: 'unit-13',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.4',
    page: 29,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp các từ vào đúng cột: Appearance (Ngoại hình) hoặc Part of body (Bộ phận cơ thể).',
    questionText: 'Phân loại 9 từ vựng Unit 13 vào 2 nhóm Appearance và Part of body.',
    columns: [
      { id: 'app', title: 'Appearance', subtitle: 'tall, slim, long, short' },
      { id: 'body', title: 'Part of body', subtitle: 'hand, face, eyes, nose, hair' },
    ],
    items: [
      { text: 'tall', correctColumnId: 'app' },
      { text: 'face', correctColumnId: 'body' },
      { text: 'eyes', correctColumnId: 'body' },
      { text: 'slim', correctColumnId: 'app' },
      { text: 'long', correctColumnId: 'app' },
      { text: 'short', correctColumnId: 'app' },
      { text: 'nose', correctColumnId: 'body' },
      { text: 'hair', correctColumnId: 'body' },
      { text: 'hand', correctColumnId: 'body' },
    ],
    grammarPoint: 'Appearance vs Body Parts',
    explanationVi: 'Appearance: tall, slim, long, short. Part of body: face, eyes, nose, hair, hand.',
  }),

  // Ex.5: Look at pictures and unscramble (items 2–8)
  ...(
    [
      { num: 2, scr: 'l-l-a-t', ans: 'tall', img: '/assets/adv-hk2/u13-tall.svg', vi: 'tall – cao.' },
      { num: 3, scr: 'h-o-r-t-s', ans: 'short', img: '/assets/adv-hk2/u13-short.svg', vi: 'short – thấp.' },
      { num: 4, scr: 'g-b-i', ans: 'big', img: 'wb-u13-big', vi: 'big – to lớn.' },
      { num: 5, scr: 'l-i-m-s', ans: 'slim', img: '/assets/adv-hk2/u13-slim.svg', vi: 'slim – mảnh khảnh.' },
      { num: 6, scr: 'a-i-r-h', ans: 'hair', img: 'wb-hair', vi: 'hair – mái tóc.' },
      { num: 7, scr: 'a-n-d-h', ans: 'hand', img: 'wb-hands', vi: 'hand – bàn tay.' },
      { num: 8, scr: 's-e-n-o', ans: 'nose', img: 'wb-nose', vi: 'nose – cái mũi.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs2-u13-ex5-${it.num}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.5',
      page: 30,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      scrambled: it.scr,
      answer: it.ans,
      grammarPoint: 'Appearance Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Look at pictures and fill in blanks (8 items)
  ...(
    [
      { num: 1, q: 'My father is _______________.', img: '/assets/adv-hk2/u13-tall.svg', ans: ['tall and slim', 'tall', 'slim'], vi: 'Bố cao và gầy → My father is tall and slim.' },
      { num: 2, q: 'He has _______________.', img: 'wb-u13-short-hair', ans: ['short hair', 'short black hair'], vi: 'Mũi tên chỉ mái tóc ngắn → He has short hair.' },
      { num: 3, q: 'My aunt is _______________.', img: '/assets/intensive-hk2/u13-short-fat.svg', ans: ['short and fat', 'short and big', 'big', 'fat'], vi: 'Cô thấp và mũm mĩm → My aunt is short and fat.' },
      { num: 4, q: 'She has _______________.', img: 'wb-u13-big-eyes', ans: ['big eyes'], vi: 'Mũi tên chỉ đôi mắt to → She has big eyes.' },
      { num: 5, q: 'My brother _______________.', img: '/assets/intensive-hk2/u13-small-eyes.svg', ans: ['has small eyes'], vi: 'Mũi tên chỉ đôi mắt nhỏ → My brother has small eyes.' },
      { num: 6, q: 'Mr. Long _______________.', img: '/assets/adv-hk2/u13-fat.svg', ans: ['is big', 'is fat', 'is big and strong'], vi: 'Ông Long có vóc dáng to lớn → Mr. Long is big.' },
      { num: 7, q: 'Jenny _______________.', img: 'wb-u13-round-face', ans: ['has a round face'], vi: 'Jenny có khuôn mặt tròn → Jenny has a round face.' },
      { num: 8, q: 'She _______________.', img: '/assets/intensive-hk2/u13-short-hair-girl.svg', ans: ['has short hair'], vi: 'Cô ấy có mái tóc ngắn → She has short hair.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u13-ex6-${it.num}`,
      unitId: 'unit-13',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.6',
      page: it.num <= 4 ? 30 : 31,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và hoàn thành câu miêu tả ngoại hình (Look at the pictures and fill in the blanks).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Describing Appearance (is / has)',
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Odd one out (5 items)
  ...(
    [
      { num: 1, opts: ['slim', 'short', 'big', 'eyes'], ans: 3, vi: 'eyes là danh từ (đôi mắt); 3 từ còn lại là tính từ.' },
      { num: 2, opts: ['eyes', 'hair', 'slim', 'face'], ans: 2, vi: 'slim là tính từ; 3 từ còn lại là bộ phận cơ thể.' },
      { num: 3, opts: ['round', 'slim', 'small', 'nose'], ans: 3, vi: 'nose là danh từ; 3 từ còn lại là tính từ.' },
      { num: 4, opts: ['father', 'family', 'brother', 'mother'], ans: 1, vi: 'family là gia đình; 3 từ còn lại là từng thành viên cụ thể.' },
      { num: 5, opts: ['hand', 'face', 'nose', 'long'], ans: 3, vi: 'long là tính từ; 3 từ còn lại là bộ phận cơ thể.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u13-ex7-${it.num}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.7',
      page: 31,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác loại.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Odd One Out – Appearance',
      explanationVi: it.vi,
    })
  ),

  // Ex.8: MCQ (10 items)
  ...(
    [
      { num: 1, q: '_________ you have a brother?', opts: ['Do', 'Does', 'Did', 'Done'], ans: 0, vi: 'Câu hỏi hiện tại đơn với chủ ngữ you dùng Do.' },
      { num: 2, q: 'What does _________ look like?', opts: ['he', 'they', 'you', 'we'], ans: 0, vi: 'Trợ động từ does đi với chủ ngữ số ít → he.' },
      { num: 3, q: 'My brother _________ long hands.', opts: ['have', 'has', 'had', 'haves'], ans: 1, vi: 'My brother (ngôi 3 số ít) dùng has.' },
      { num: 4, q: 'I have _________ round face.', opts: ['a', 'an', 'the', 'Ø'], ans: 0, vi: 'Danh từ đếm được số ít round face (bắt đầu bằng phụ âm r) dùng a.' },
      { num: 5, q: 'Does he _________ a sister, Jim?', opts: ['have', 'has', 'had', 'haves'], ans: 0, vi: 'Sau trợ động từ Does dùng động từ nguyên thể have.' },
      { num: 6, q: 'She’s _________. She weighs 86 kilos.', opts: ['big', 'slim', 'tall', 'round'], ans: 0, vi: 'Nặng 86 cân → big (to lớn).' },
      { num: 7, q: 'He’s _________. He is 180 cm in height.', opts: ['tall', 'short', 'round', 'small'], ans: 0, vi: 'Cao 180 cm → tall.' },
      { num: 8, q: 'His father has _________ eyes.', opts: ['big', 'tall', 'thin', 'long'], ans: 0, vi: 'Miêu tả đôi mắt dùng big eyes.' },
      { num: 9, q: '_________ face is round.', opts: ['He', 'She', 'Her', 'Him'], ans: 2, vi: 'Trước danh từ face cần tính từ sở hữu → Her.' },
      { num: 10, q: '_________ has short black hair.', opts: ['I', 'They', 'He', 'We'], ans: 2, vi: 'Động từ has đi với chủ ngữ ngôi 3 số ít → He.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u13-ex8-${it.num}`,
      unitId: 'unit-13',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.8',
      page: it.num <= 5 ? 31 : 32,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng (Read and circle the correct answers).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Appearance Grammar',
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Complete sentences by filling in blanks (6 items)
  ...(
    [
      { num: 1, q: 'How _________ is your father? – He’s forty.', ans: ['old'], vi: 'Hỏi tuổi dùng How old.' },
      { num: 2, q: 'What _________ he look like?', ans: ['does'], vi: 'Chủ ngữ he dùng trợ động từ does.' },
      { num: 3, q: '_________ you have a brother?', ans: ['Do', 'do'], vi: 'Chủ ngữ you dùng trợ động từ Do.' },
      { num: 4, q: 'My sister has _________ round face.', ans: ['a'], vi: 'round face là danh từ đếm được số ít → a.' },
      { num: 5, q: 'My mother is _________. She is 145 cm in height.', ans: ['short'], vi: 'Chiều cao 145 cm → short.' },
      { num: 6, q: 'My grandfather and grandmother _________ old.', ans: ['are'], vi: 'Chủ ngữ số nhiều (grandfather and grandmother) → are.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u13-ex9-${it.num}`,
      unitId: 'unit-13',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.9',
      page: 32,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền 1 từ thích hợp vào chỗ trống để hoàn thành câu (Complete these sentences by filling in the blanks).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Appearance & Family Grammar',
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Find mistakes and correct (items 2–10)
  ...(
    [
      { num: 2, s: 'He has a long hair.', w: 'a', rep: [''], isDel: true, corr: 'He has long hair.', vi: 'hair là danh từ không đếm được, bỏ mạo từ a.' },
      { num: 3, s: 'She have a small face.', w: 'have', rep: ['has'], isDel: false, corr: 'She has a small face.', vi: 'Chủ ngữ She dùng has.' },
      { num: 4, s: 'What do your mother look like?', w: 'do', rep: ['does'], isDel: false, corr: 'What does your mother look like?', vi: 'your mother là ngôi 3 số ít → dùng does.' },
      { num: 5, s: 'My father has an round face.', w: 'an', rep: ['a'], isDel: false, corr: 'My father has a round face.', vi: 'round bắt đầu bằng phụ âm /r/ → dùng a.' },
      { num: 6, s: 'My little sister have big eyes.', w: 'have', rep: ['has'], isDel: false, corr: 'My little sister has big eyes.', vi: 'My little sister (số ít) dùng has.' },
      { num: 7, s: 'My mother has beautiful hand.', w: 'hand.', rep: ['hands', 'hands.'], isDel: false, corr: 'My mother has beautiful hands.', vi: 'Con người có 2 bàn tay → dùng số nhiều hands.' },
      { num: 8, s: 'My grandfather are slim.', w: 'are', rep: ['is'], isDel: false, corr: 'My grandfather is slim.', vi: 'My grandfather (số ít) đi với is.' },
      { num: 9, s: 'Does you have a sister?', w: 'Does', rep: ['Do'], isDel: false, corr: 'Do you have a sister?', vi: 'Chủ ngữ you dùng Do.' },
      { num: 10, s: 'No, I do.', w: 'do.', rep: ["don't", "don't.", 'do not'], isDel: false, corr: "No, I don't.", vi: 'Trả lời phủ định No dùng don’t.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs2-u13-ex10-${it.num}`,
      unitId: 'unit-13',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.10',
      page: it.num <= 4 ? 32 : 33,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: [...it.rep],
      isDeletion: it.isDel,
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['your', 'does', 'What', 'mother', 'like', 'look', '?'], ans: ['What does your mother look like?'], vi: 'What does your mother look like?' },
      { num: 2, tokens: ['beautiful', 'slim', 'and', 'She', 'is', '.'], ans: ['She is slim and beautiful.', 'She is beautiful and slim.'], vi: 'She is slim and beautiful.' },
      { num: 3, tokens: ['brother', 'tall', 'My', 'very', 'and', 'slim', 'is', '.'], ans: ['My brother is very tall and slim.', 'My brother is tall and very slim.'], vi: 'My brother is very tall and slim.' },
      { num: 4, tokens: ['has', 'My', 'five', 'members', 'family', '.'], ans: ['My family has five members.'], vi: 'My family has five members.' },
      { num: 5, tokens: ['has', 'round', 'a', 'face', 'big', 'and', 'eyes', 'sister', 'My', '.'], ans: ['My sister has a round face and big eyes.', 'My sister has big eyes and a round face.'], vi: 'My sister has a round face and big eyes.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-u13-ex11-${it.num}`,
      unitId: 'unit-13',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.11',
      page: 33,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read Linda's letter and answer (5 items)
  ...(
    [
      { num: 1, q: 'How many people are there in her family?', ans: ['There are four people in her family.', 'There are four members in her family.', 'There are four people.', 'Four', '4'], vi: 'Thư ghi "There are four people in my family."' },
      { num: 2, q: 'What does her father look like?', ans: ['Her father is tall and slim.', 'He is tall and slim.', "He's tall and slim."], vi: 'Thư ghi "he’s tall and slim."' },
      { num: 3, q: 'What does her mother look like?', ans: ['Her mother is beautiful.', 'She is beautiful.', 'She is very beautiful.', "She's very beautiful."], vi: 'Thư ghi "I think she’s very beautiful."' },
      { num: 4, q: 'What does her brother look like?', ans: ['Her brother is tall and big.', 'He is tall and big.', "He's tall and big."], vi: 'Thư ghi "He is tall and big."' },
      { num: 5, q: 'Who is taller, Linda or her brother?', ans: ['Her brother is taller.', 'Her brother.', 'Linda’s brother is taller.', 'Her brother is taller than her.'], vi: 'Thư ghi "he’s taller than me" → Her brother is taller.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u13-ex12-${it.num}`,
      unitId: 'unit-13',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u13-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.12',
      page: 34,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lá thư của Linda và trả lời câu hỏi (Read and answer the questions).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Make sentences from Mary's table (3 items)
  ...(
    [
      { num: 1, q: 'Viết câu theo bảng về mẹ của Mary (mother: short, slim, long hair).', ans: ['Her mother is short and slim. She has long hair.', 'Her mother is slim and short. She has long hair.'], vi: 'Her mother is short and slim. She has long hair.' },
      { num: 2, q: 'Viết câu theo bảng về anh/em trai của Mary (brother: tall, big, short hair).', ans: ['Her brother is tall and big. He has short hair.', 'Her brother is big and tall. He has short hair.'], vi: 'Her brother is tall and big. He has short hair.' },
      { num: 3, q: 'Viết câu theo bảng về chị/em gái của Mary (sister: tall, slim, long hair).', ans: ['Her sister is tall and slim. She has long hair.', 'Her sister is slim and tall. She has long hair.'], vi: 'Her sister is tall and slim. She has long hair.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u13-ex13-${it.num}`,
      unitId: 'unit-13',
      part: 'writing',
      skillId: 'writing',
      passageId: 'lcs2-u13-p2',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.13',
      page: it.num <= 2 ? 34 : 35,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Quan sát bảng và viết câu miêu tả ngoại hình theo mẫu (Ví dụ: Her father is tall and slim. He has short hair.).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Guided Writing – Appearance',
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Complete paragraph by filling in blanks (MultiBlank)
  wbMultiBlank({
    id: 'lcs2-u13-ex14',
    unitId: 'unit-13',
    part: 'reading',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 13 · Ex.14',
    page: 35,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Đọc đoạn văn và điền từ thích hợp vào 5 chỗ trống (Read and complete the paragraph).',
    questionText: 'Hoàn thành đoạn văn miêu tả ngoại hình các thành viên trong gia đình.',
    segments: [
      'There are four ',
      ' in my family. My father ',
      ' very tall. He has short hair. My mother ',
      ' beautiful. She ',
      ' big eyes and long hair. My sister ',
      ' short but she looks very cute.',
    ],
    blanks: [
      { answers: ['people', 'members'] },
      { answers: ['is'] },
      { answers: ['is'] },
      { answers: ['has'] },
      { answers: ['is'] },
    ],
    grammarPoint: 'Cloze – Appearance (is / has)',
    explanationVi: '(1) people/members, (2) is, (3) is, (4) has, (5) is.',
  }),

  // =========================================================================
  // UNIT 14: DAILY ACTIVITIES (Luyện chuyên sâu Tập 2, tr. 39–44)
  // =========================================================================
  // Ex.1: Phonics tch or sh
  ...(
    [
      { num: 1, tpl: 'wa___', miss: ['tch'], ans: 'watch', img: 'wb-u14-watch', vi: 'watch (/wɒtʃ/) – xem TV, kết thúc bằng tch (/tʃ/).' },
      { num: 2, tpl: 'wa__', miss: ['sh'], ans: 'wash', img: 'wb-u14-dishes', vi: 'wash (/wɒʃ/) – rửa bát, kết thúc bằng sh (/ʃ/).' },
      { num: 3, tpl: '__ape', miss: ['sh'], ans: 'shape', img: '/assets/intensive-hk2/ph-shape.svg', vi: 'shape (/ʃeɪp/) – hình dạng, bắt đầu bằng sh (/ʃ/).' },
      { num: 4, tpl: 'ma___', miss: ['tch'], ans: 'match', img: '/assets/intensive-hk2/ph-matchstick.svg', vi: 'match (/mætʃ/) – que diêm, kết thúc bằng tch (/tʃ/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u14-ex1-${it.num}`,
      unitId: 'unit-14',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.1',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền tch hoặc sh còn thiếu (Complete the word with tch or sh).',
      questionText: `Điền tch hoặc sh vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: tch /tʃ/ vs sh /ʃ/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'I _________ TV in the evening.', ans: ['watch'], vi: 'Xem TV buổi tối → watch.' },
      { num: 2, q: 'Don’t play with _________. You may get a burn.', ans: ['matches', 'match'], vi: 'Đừng nghịch diêm kẻo bị bỏng → matches.' },
      { num: 3, q: 'What _________ is it?', ans: ['shape'], vi: 'Đó là hình gì? → What shape is it?' },
      { num: 4, q: 'She _________ the dishes after dinner.', ans: ['washes'], vi: 'Chủ ngữ She chia hiện tại đơn thêm -es → washes.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u14-ex2-${it.num}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.2',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với dạng đúng của các từ ở Exercise 1 (watch, wash, shape, match).',
      questionText: it.q,
      wordBank: ['watch', 'matches', 'shape', 'washes'],
      answers: [...it.ans],
      grammarPoint: 'Daily Activities Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Match phrase to picture (8 pairs!)
  wbMatch({
    id: 'lcs2-u14-ex3',
    unitId: 'unit-14',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.3',
    page: 39,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối cụm từ chỉ hoạt động hằng ngày với hình minh họa phù hợp (Match the phrase to a suitable picture).',
    questionText: 'Nối 8 cụm động từ với hình ảnh tương ứng.',
    pairs: [
      { leftText: '1. do homework', rightLetter: 'G', rightText: 'Làm bài tập về nhà', rightImageAsset: 'wb-homework' },
      { leftText: '2. watch TV', rightLetter: 'A', rightText: 'Xem ti vi', rightImageAsset: 'wb-u14-watch' },
      { leftText: '3. read books', rightLetter: 'H', rightText: 'Đọc sách', rightImageAsset: 'wb-readbook' },
      { leftText: '4. wash the clothes', rightLetter: 'B', rightText: 'Giặt quần áo', rightImageAsset: '/assets/adv-hk2/u14-wash-clothes.svg' },
      { leftText: '5. wash the dishes', rightLetter: 'F', rightText: 'Rửa bát đĩa', rightImageAsset: 'wb-u14-dishes' },
      { leftText: '6. help with the cooking', rightLetter: 'C', rightText: 'Giúp nấu ăn', rightImageAsset: 'wb-u14-cooking' },
      { leftText: '7. listen to music', rightLetter: 'E', rightText: 'Nghe nhạc', rightImageAsset: 'scene-listen-music' },
      { leftText: '8. clean the floor', rightLetter: 'D', rightText: 'Lau sàn nhà', rightImageAsset: 'wb-u14-clean-floor' },
    ],
    grammarPoint: 'Daily Activities Phrases',
    explanationVi: '1-g, 2-a, 3-h, 4-b, 5-f, 6-c, 7-e, 8-d.',
  }),

  // Ex.4: Write the missing letters (6 phrases)
  ...(
    [
      { num: 1, tpl: 'w_sh the cl_thes', miss: ['a', 'o'], ans: 'wash the clothes', vi: 'wash the clothes – giặt quần áo.' },
      { num: 2, tpl: 'd_ the housew_rk', miss: ['o', 'o'], ans: 'do the housework', vi: 'do the housework – làm việc nhà.' },
      { num: 3, tpl: 'cl_an the fl_or', miss: ['e', 'o'], ans: 'clean the floor', vi: 'clean the floor – lau sàn nhà.' },
      { num: 4, tpl: 'h_lp with the c_oking', miss: ['e', 'o'], ans: 'help with the cooking', vi: 'help with the cooking – phụ nấu ăn.' },
      { num: 5, tpl: 'wa_h the d_shes', miss: ['s', 'i'], ans: 'wash the dishes', vi: 'wash the dishes – rửa bát đĩa.' },
      { num: 6, tpl: 'w_tc_ TV', miss: ['a', 'h'], ans: 'watch TV', vi: 'watch TV – xem ti vi.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u14-ex4-${it.num}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.4',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền chữ cái còn thiếu để hoàn thành cụm từ hoạt động hằng ngày.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Daily Activities Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Unscramble words (8 items)
  ...(
    [
      { num: 1, scr: 'c-h-w-a-t', ans: 'watch', vi: 'watch – xem.' },
      { num: 2, scr: 's-h-w-a', ans: 'wash', vi: 'wash – rửa, giặt.' },
      { num: 3, scr: 't-h-e-c-l-o-s', ans: 'clothes', vi: 'clothes – quần áo.' },
      { num: 4, scr: 'e-a-n-c-l', ans: 'clean', vi: 'clean – lau dọn.' },
      { num: 5, scr: 'r-f-l-o-o', ans: 'floor', vi: 'floor – sàn nhà.' },
      { num: 6, scr: 'l-p-h-e', ans: 'help', vi: 'help – giúp đỡ.' },
      { num: 7, scr: 's-h-d-i', ans: 'dish', vi: 'dish – đĩa, bát đĩa.' },
      { num: 8, scr: 'w-o-r-k-h-o-u-e-s', ans: 'housework', vi: 'housework – việc nhà.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs2-u14-ex5-${it.num}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.5',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.scr,
      answer: it.ans,
      grammarPoint: 'Daily Activities Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Odd one out (5 items)
  ...(
    [
      { num: 1, opts: ['clean', 'wash', 'help', 'floor'], ans: 3, vi: 'floor là danh từ (sàn nhà); 3 từ còn lại là động từ.' },
      { num: 2, opts: ['clothes', 'dishes', 'housework', 'wash'], ans: 3, vi: 'wash là động từ; 3 từ còn lại là danh từ.' },
      { num: 3, opts: ['watch', 'morning', 'evening', 'afternoon'], ans: 0, vi: 'watch là động từ; 3 từ còn lại là buổi trong ngày.' },
      { num: 4, opts: ['wash', 'watch', 'TV', 'do'], ans: 2, vi: 'TV là danh từ; 3 từ còn lại là động từ.' },
      { num: 5, opts: ['cook', 'homework', 'listen', 'read'], ans: 1, vi: 'homework là danh từ; 3 từ còn lại là động từ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u14-ex6-${it.num}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.6',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác loại.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Odd One Out – Daily Activities',
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Look at pictures and fill in blanks (8 items)
  ...(
    [
      { num: 1, q: 'When do you _______________________?', img: 'wb-u14-watch', ans: ['watch TV'], vi: 'Tranh xem TV → watch TV.' },
      { num: 2, q: 'When do you _______________________?', img: 'wb-u14-clean-floor', ans: ['clean the floor'], vi: 'Tranh lau sàn nhà → clean the floor.' },
      { num: 3, q: 'When do you _______________________?', img: 'wb-readbook', ans: ['read books', 'read a book'], vi: 'Tranh đọc sách → read books / read a book.' },
      { num: 4, q: 'When do you _______________________?', img: 'scene-listen-music', ans: ['listen to music'], vi: 'Tranh nghe nhạc → listen to music.' },
      { num: 5, q: 'I _______________________ in the evening.', img: 'wb-u14-dishes', ans: ['wash the dishes'], vi: 'Tranh rửa bát → wash the dishes.' },
      { num: 6, q: 'She _______________________ in the morning.', img: '/assets/adv-hk2/u14-wash-clothes.svg', ans: ['washes the clothes', 'washes clothes'], vi: 'Chủ ngữ She chia động từ → washes the clothes.' },
      { num: 7, q: 'My sister _______________________ every day.', img: 'wb-u14-cooking', ans: ['cooks', 'helps with the cooking', 'cooks meals'], vi: 'My sister chia ngôi 3 số ít → cooks / helps with the cooking.' },
      { num: 8, q: 'He _______________________ at noon.', img: 'wb-homework', ans: ['does his homework', 'does homework'], vi: 'Chủ ngữ He chia ngôi 3 số ít → does (his) homework.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u14-ex7-${it.num}`,
      unitId: 'unit-14',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.7',
      page: it.num <= 3 ? 40 : 41,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền cụm động từ đúng dạng (Look at the pictures and fill in the blanks).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Present Simple – Daily Activities',
      explanationVi: it.vi,
    })
  ),

  // Ex.8: MCQ (10 items)
  ...(
    [
      { num: 1, q: 'I wash the dishes _________ noon.', opts: ['in', 'on', 'at', 'from'], ans: 2, vi: 'Vào buổi trưa luôn dùng giới từ at noon.' },
      { num: 2, q: 'She _________ the floor every day.', opts: ['watches', 'does', 'cleans', 'washes'], ans: 2, vi: 'Lau sàn nhà dùng clean the floor → She cleans.' },
      { num: 3, q: 'My dad _________ my mom with the cooking.', opts: ['helps', 'listens', 'reads', 'watches'], ans: 0, vi: 'Giúp ai làm gì: help someone with something → helps.' },
      { num: 4, q: 'I usually _________ homework before watching TV in the evening.', opts: ['do', 'does', 'help', 'helps'], ans: 0, vi: 'Chủ ngữ I đi với động từ nguyên thể do (do homework).' },
      { num: 5, q: 'He _________ books every Sunday morning.', opts: ['read', 'reads', 'reading', 'reades'], ans: 1, vi: 'Chủ ngữ He ngôi 3 số ít thêm -s → reads.' },
      { num: 6, q: '_________ do you watch TV?', opts: ['When', 'What', 'How', 'Which'], ans: 0, vi: 'Hỏi thời gian làm việc gì dùng When.' },
      { num: 7, q: 'What _________ she do in the morning?', opts: ['do', 'does', 'is', 'done'], ans: 1, vi: 'Chủ ngữ she dùng trợ động từ does.' },
      { num: 8, q: 'What _________ they do at noon?', opts: ['do', 'does', 'are', 'done'], ans: 0, vi: 'Chủ ngữ they dùng trợ động từ do.' },
      { num: 9, q: 'Do you wash the dishes in the evening? – Yes, _________ do.', opts: ['you', 'she', 'they', 'I'], ans: 3, vi: 'Hỏi you trả lời I → Yes, I do.' },
      { num: 10, q: 'Does your father _________ the floor in the morning?', opts: ['clean', 'cleans', 'cleaning', 'cleaned'], ans: 0, vi: 'Sau trợ động từ Does động từ ở dạng nguyên thể → clean.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u14-ex8-${it.num}`,
      unitId: 'unit-14',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.8',
      page: it.num <= 7 ? 41 : 42,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng (Read and circle the correct answers).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Present Simple & Time Prepositions',
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Look at pictures and answer questions (items 2–10)
  ...(
    [
      { num: 2, q: 'What does she do in the morning?', img: '/assets/adv-hk2/u14-wash-clothes.svg', ans: ['She washes the clothes in the morning.', 'She washes clothes in the morning.'], vi: 'Tranh giặt quần áo → She washes the clothes in the morning.' },
      { num: 3, q: 'What does he do in the evening?', img: 'wb-u14-dishes', ans: ['He washes the dishes in the evening.'], vi: 'Tranh rửa bát đĩa → He washes the dishes in the evening.' },
      { num: 4, q: 'What do they do in the morning?', img: 'wb-u14-clean-floor', ans: ['They clean the floor in the morning.'], vi: 'Tranh lau sàn nhà → They clean the floor in the morning.' },
      { num: 5, q: 'When do you watch TV?', img: '/assets/intensive-hk2/u14-tv-8pm.svg', ans: ['I watch TV in the evening.', 'In the evening.'], vi: '8:00 PM là buổi tối → I watch TV in the evening.' },
      { num: 6, q: 'When does she cook dinner?', img: '/assets/intensive-hk2/u14-cook-6pm.svg', ans: ['She cooks dinner in the evening.', 'In the evening.'], vi: '6:00 PM là buổi tối → She cooks dinner in the evening.' },
      { num: 7, q: 'When do they do the housework?', img: '/assets/intensive-hk2/u14-housework-9am.svg', ans: ['They do the housework in the morning.', 'In the morning.'], vi: '9:00 AM là buổi sáng → They do the housework in the morning.' },
      { num: 8, q: 'When do you read books?', img: '/assets/intensive-hk2/u14-read-10pm.svg', ans: ['I read books in the evening.', 'In the evening.'], vi: '10:00 PM là buổi tối → I read books in the evening.' },
      { num: 9, q: 'Do you listen to music at noon?', img: '/assets/intensive-hk2/u14-music-1130am.svg', ans: ['Yes, I do.'], vi: '11:30 AM là buổi trưa (at noon) → Yes, I do.' },
      { num: 10, q: 'Does she do the housework in the morning?', img: '/assets/intensive-hk2/u14-housework-night.svg', ans: ["No, she doesn't.", 'No, she does not.'], vi: 'Tranh có mặt trăng buổi tối (không phải buổi sáng) → No, she doesn’t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u14-ex9-${it.num}`,
      unitId: 'unit-14',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.9',
      page: it.num <= 8 ? 42 : 43,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát hình ảnh (và thời gian sáng/trưa/tối) rồi viết câu trả lời hoàn chỉnh.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Daily Activities Q&A',
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Number sentences in order (6 sentences)
  wbMatch({
    id: 'lcs2-u14-ex10',
    unitId: 'unit-14',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.10',
    page: 43,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại theo đúng thứ tự từ 1 đến 6 (Read and number the sentences in the correct order).',
    questionText: 'Nối thứ tự (1 → 6) với các câu hội thoại A–F.',
    pairs: [
      { leftText: 'Thứ tự 1', rightLetter: 'A', rightText: 'It’s summer vacation now. Do you have any plans for summer?' },
      { leftText: 'Thứ tự 2', rightLetter: 'D', rightText: 'Sure. I plan to read more English books and help my mom with the housework.' },
      { leftText: 'Thứ tự 3', rightLetter: 'F', rightText: 'It’s so nice. When do you read English books?' },
      { leftText: 'Thứ tự 4', rightLetter: 'B', rightText: 'I do it in the morning. How about you? Do you have any plans yet?' },
      { leftText: 'Thứ tự 5', rightLetter: 'E', rightText: 'Yes, I do. I will spend time listening to music and cooking meals for my family.' },
      { leftText: 'Thứ tự 6', rightLetter: 'C', rightText: 'Cool. I wish I can cook delicious meals for my family, too.' },
    ],
    grammarPoint: 'Dialogue Ordering',
    explanationVi: 'Thứ tự đúng: 1-A → 2-D → 3-F → 4-B → 5-E → 6-C.',
  }),

  // Ex.11: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['do', 'What', 'morning', 'in', 'the', 'do', 'you', '?'], ans: ['What do you do in the morning?'], vi: 'What do you do in the morning?' },
      { num: 2, tokens: ['cooking', 'help', 'I', 'the', 'my', 'with', 'mother', '.'], ans: ['I help my mother with the cooking.'], vi: 'I help my mother with the cooking.' },
      { num: 3, tokens: ['evening', 'together', 'family', 'watches', 'My', 'TV', 'the', 'in', '.'], ans: ['My family watches TV together in the evening.'], vi: 'My family watches TV together in the evening.' },
      { num: 4, tokens: ['wash', 'you', 'clothes', 'Do', 'your', 'in', 'afternoon', 'the', '?'], ans: ['Do you wash your clothes in the afternoon?'], vi: 'Do you wash your clothes in the afternoon?' },
      { num: 5, tokens: ['housework', 'with', 'do', 'the', 'I', 'parents', 'my', '.'], ans: ['I do the housework with my parents.'], vi: 'I do the housework with my parents.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-u14-ex11-${it.num}`,
      unitId: 'unit-14',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.11',
      page: 43,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read and answer questions (Sunday activities, 5 items)
  ...(
    [
      { num: 1, q: 'What does she do after having breakfast?', ans: ['She gets dressed and goes to the supermarket.', 'She gets dressed and has breakfast.', 'She gets dressed, goes to the supermarket and goes to the comic store to read a book.', 'She gets dressed.'], vi: 'Bài đọc ghi: "Next, I get dressed then go to the supermarket to buy some things..."' },
      { num: 2, q: 'What does she do at noon?', ans: ['She goes home and helps her mother with the cooking.', 'She helps her mother with the cooking.'], vi: 'Bài đọc ghi: "At noon, I go home and help my mother with the cooking."' },
      { num: 3, q: 'When does she do the exercises given by the teacher?', ans: ['She does the exercises given by the teacher in the afternoon.', 'In the afternoon.'], vi: 'Bài đọc ghi: "In the afternoon, I teach myself to do the exercises given by the teacher..."' },
      { num: 4, q: 'When does she watch TV?', ans: ['She watches TV in the evening.', 'In the evening.'], vi: 'Bài đọc ghi: "In the evening, I do homework and watch TV with my family."' },
      { num: 5, q: 'Does she help her parents wash clothes?', ans: ["No, she doesn't.", 'No, she does not.'], vi: 'Trong bài cô ấy không giặt quần áo mà giúp mẹ nấu ăn → No, she doesn’t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u14-ex12-${it.num}`,
      unitId: 'unit-14',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u14-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.12',
      page: 44,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về ngày Chủ nhật và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Read and fill in the blank (MultiBlank)
  wbMultiBlank({
    id: 'lcs2-u14-ex13',
    unitId: 'unit-14',
    part: 'reading',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.13',
    page: 44,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Đọc đoạn văn và điền 1 từ thích hợp vào mỗi chỗ trống (1)–(5).',
    questionText: 'Hoàn thành đoạn văn về hoạt động cuối tuần bên gia đình.',
    segments: [
      'There are many things I can do at the weekend, but I always spend time with my family. ',
      ' Saturdays, I help my parents with the housework ',
      ' 8.00 a.m to noon. After that, I have ',
      ' with my family at 11:30 o’clock. In the afternoon, my family and I go ',
      ' at Vinmart or Lotte mart. In the evening, we usually ',
      ' movies at home.',
    ],
    blanks: [
      { answers: ['On', 'on'] },
      { answers: ['from'] },
      { answers: ['lunch'] },
      { answers: ['shopping'] },
      { answers: ['watch'] },
    ],
    grammarPoint: 'Weekend Activities Cloze',
    explanationVi: '(1) On (thứ trong tuần), (2) from (từ... đến...), (3) lunch (ăn trưa lúc 11:30), (4) shopping (go shopping), (5) watch (watch movies).',
  }),

  // Ex.14: Match activities with times from Ex.13
  wbMatch({
    id: 'lcs2-u14-ex14',
    unitId: 'unit-14',
    part: 'reading',
    skillId: 'reading',
    passageId: 'lcs2-u14-p2',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 14 · Ex.14',
    page: 44,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Đọc lại đoạn văn Exercise 13 và nối thời gian với hoạt động đúng.',
    questionText: 'Nối 4 mốc thời gian trong ngày với hoạt động tương ứng trong bài đọc.',
    pairs: [
      { leftText: '1. in the morning', rightLetter: 'A', rightText: 'do the housework' },
      { leftText: '2. at noon', rightLetter: 'B', rightText: 'have lunch' },
      { leftText: '3. in the afternoon', rightLetter: 'C', rightText: 'go shopping' },
      { leftText: '4. in the evening', rightLetter: 'D', rightText: 'watch movies' },
    ],
    grammarPoint: 'Reading Details Matching',
    explanationVi: '1-a (8:00 a.m làm việc nhà), 2-b (11:30 ăn trưa), 3-c (chiều đi siêu thị), 4-d (tối xem phim).',
  }),

  // =========================================================================
  // UNIT 15: MY FAMILY'S WEEKENDS (Luyện chuyên sâu Tập 2, tr. 48–54)
  // =========================================================================
  // Ex.1: Phonics g or s
  ...(
    [
      { num: 1, tpl: '_o', miss: ['g'], ans: 'go', img: 'wb-u15-go', vi: 'go (/ɡəʊ/) – đi, bắt đầu bằng g (/ɡ/).' },
      { num: 2, tpl: '_ate', miss: ['g'], ans: 'gate', img: '/assets/adv-hk1/ph-gate.svg', vi: 'gate (/ɡeɪt/) – cái cổng, bắt đầu bằng g (/ɡ/).' },
      { num: 3, tpl: 'televi_ion', miss: ['s'], ans: 'television', img: 'wb-u15-television', vi: 'television (/ˈtelɪvɪʒn/) – ti vi, chữ s đọc là /ʒ/.' },
      { num: 4, tpl: 'deci_ion', miss: ['s'], ans: 'decision', img: '/assets/adv-hk2/u17-think.svg', vi: 'decision (/dɪˈsɪʒn/) – quyết định, chữ s đọc là /ʒ/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u15-ex1-${it.num}`,
      unitId: 'unit-15',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.1',
      page: 48,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái g hoặc s còn thiếu (Complete the words with g or s).',
      questionText: `Điền g hoặc s vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: g /ɡ/ vs s /ʒ/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'We will _________ to the beach this summer.', ans: ['go'], vi: 'Đi đến bãi biển → go.' },
      { num: 2, q: 'Our family watches _________ together.', ans: ['television'], vi: 'Gia đình chúng tôi cùng nhau xem ti vi → television.' },
      { num: 3, q: 'There is a blue _________ in front of my house.', ans: ['gate'], vi: 'Có một cánh cổng màu xanh trước nhà tôi → gate.' },
      { num: 4, q: 'I think I’ve made the right _________.', ans: ['decision'], vi: 'Tôi nghĩ mình đã đưa ra quyết định đúng → decision.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u15-ex2-${it.num}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.2',
      page: 48,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ ở Exercise 1 (go, gate, television, decision).',
      questionText: it.q,
      wordBank: ['go', 'gate', 'television', 'decision'],
      answers: [...it.ans],
      grammarPoint: 'Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Look at picture and tick or cross (8 items)
  ...(
    [
      { num: 1, st: 'sports centre', img: 'wb-u15-sports-centre', t: true, vi: 'Hình trung tâm thể thao → Đúng (✓).' },
      { num: 2, st: 'shopping centre', img: 'scene-playground', t: false, vi: 'Hình là công viên/sân chơi, không phải trung tâm thương mại → Sai (✗).' },
      { num: 3, st: 'swimming pool', img: 'wb-u15-swimming-pool', t: true, vi: 'Hình bể bơi → Đúng (✓).' },
      { num: 4, st: 'cinema', img: 'wb-u15-cinema', t: true, vi: 'Hình rạp chiếu phim → Đúng (✓).' },
      { num: 5, st: 'gym', img: 'wb-gym', t: true, vi: 'Hình phòng tập gym → Đúng (✓).' },
      { num: 6, st: 'cook meals', img: 'wb-u15-cook-meals', t: true, vi: 'Hình nấu bữa ăn → Đúng (✓).' },
      { num: 7, st: 'do yoga', img: 'wb-u15-do-yoga', t: true, vi: 'Hình tập yoga → Đúng (✓).' },
      { num: 8, st: 'play tennis', img: 'wb-u15-play-tennis', t: true, vi: 'Hình chơi quần vợt → Đúng (✓).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs2-u15-ex3-${it.num}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.3',
      page: it.num <= 3 ? 48 : 49,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và chọn True (✓ Đúng) hoặc False (✗ Sai) cho từ vựng tương ứng.',
      statement: it.st,
      isTrue: it.t,
      grammarPoint: 'Weekend Places & Activities',
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Unscramble words (8 items)
  ...(
    [
      { num: 1, scr: 'a-d-e-c-n', ans: 'dance', vi: 'dance – nhảy múa.' },
      { num: 2, scr: 'n-e-m-a-c-i', ans: 'cinema', vi: 'cinema – rạp chiếu phim.' },
      { num: 3, scr: 'm-i-n-g-s-w-i-m-l-p-o-o', ans: 'swimming pool', vi: 'swimming pool – bể bơi.' },
      { num: 4, scr: 'p-p-i-n-g-s-h-o-t-r-e-c-e-n', ans: 'shopping centre', vi: 'shopping centre – trung tâm thương mại.' },
      { num: 5, scr: 'o-r-t-s-p-s-t-r-e-c-e-n', ans: 'sports centre', vi: 'sports centre – trung tâm thể thao.' },
      { num: 6, scr: 'e-a-l-m', ans: 'meal', vi: 'meal – bữa ăn.' },
      { num: 7, scr: 'g-a-y-o', ans: 'yoga', vi: 'yoga – môn yoga.' },
      { num: 8, scr: 'n-i-s-t-e-n', ans: 'tennis', vi: 'tennis – quần vợt.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs2-u15-ex4-${it.num}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.4',
      page: 49,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.scr,
      answer: it.ans,
      acceptedAnswers: [it.ans, it.ans.replace(/\s+/g, '')],
      grammarPoint: 'Weekend Vocabulary Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Match words that go together (6 pairs)
  wbMatch({
    id: 'lcs2-u15-ex5',
    unitId: 'unit-15',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.5',
    page: 49,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối 2 từ đi cùng nhau để tạo thành cụm từ đúng (Match the words that go together).',
    questionText: 'Ghép 6 cặp từ chỉ địa điểm và hoạt động cuối tuần.',
    pairs: [
      { leftText: '1. sport(s)', rightLetter: 'B', rightText: 'centre' },
      { leftText: '2. swimming', rightLetter: 'E', rightText: 'pool' },
      { leftText: '3. cook', rightLetter: 'A', rightText: 'meals' },
      { leftText: '4. play', rightLetter: 'D', rightText: 'tennis' },
      { leftText: '5. do', rightLetter: 'C', rightText: 'yoga' },
      { leftText: '6. watch', rightLetter: 'F', rightText: 'films' },
    ],
    grammarPoint: 'Collocations – Weekend Activities',
    explanationVi: '1-b (sports centre), 2-e (swimming pool), 3-a (cook meals), 4-d (play tennis), 5-c (do yoga), 6-f (watch films).',
  }),

  // Ex.6: Odd one out (5 items)
  ...(
    [
      { num: 1, opts: ['cook', 'play', 'gym', 'do'], ans: 2, vi: 'gym là địa điểm; 3 từ còn lại là động từ.' },
      { num: 2, opts: ['watch', 'pool', 'centre', 'cinema'], ans: 0, vi: 'watch là động từ; 3 từ còn lại là địa điểm.' },
      { num: 3, opts: ['listen to music', 'cook meals', 'play badminton', 'gym'], ans: 3, vi: 'gym là địa điểm; 3 cụm còn lại là hoạt động.' },
      { num: 4, opts: ['cinema', 'gym', 'shopping centre', 'do yoga'], ans: 3, vi: 'do yoga là hoạt động; 3 từ còn lại là địa điểm.' },
      { num: 5, opts: ['Sunday', 'Monday', 'Friday', 'weekend'], ans: 3, vi: 'weekend là cuối tuần; 3 từ còn lại là tên các thứ cụ thể.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u15-ex6-${it.num}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.6',
      page: 50,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác loại.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Odd One Out – Weekends',
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Look at pictures and fill in blanks (8 items)
  ...(
    [
      { num: 1, q: 'I go to the _______________.', img: 'wb-u15-swimming-pool', ans: ['swimming pool'], vi: 'Tranh bể bơi → swimming pool.' },
      { num: 2, q: 'She goes to the _______________.', img: 'wb-u15-shopping-centre', ans: ['shopping centre', 'shopping center'], vi: 'Tranh trung tâm thương mại → shopping centre.' },
      { num: 3, q: 'He goes to the _______________.', img: 'wb-u15-sports-centre', ans: ['sports centre', 'sports center'], vi: 'Tranh trung tâm thể thao → sports centre.' },
      { num: 4, q: 'They go to the _______________.', img: 'wb-u15-cinema', ans: ['cinema'], vi: 'Tranh rạp chiếu phim → cinema.' },
      { num: 5, q: 'Lina _______________.', img: 'wb-u15-cook-meals', ans: ['cooks meals', 'cooks meal'], vi: 'Lina (ngôi 3 số ít) → cooks meals.' },
      { num: 6, q: 'Ben _______________.', img: 'wb-u15-play-tennis', ans: ['plays tennis'], vi: 'Ben (ngôi 3 số ít) → plays tennis.' },
      { num: 7, q: 'We _______________.', img: 'wb-u15-watch-films', ans: ['watch films', 'watch a film'], vi: 'Chủ ngữ We → watch films.' },
      { num: 8, q: 'My mother _______________.', img: 'wb-u15-do-yoga', ans: ['does yoga'], vi: 'My mother (ngôi 3 số ít) → does yoga.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u15-ex7-${it.num}`,
      unitId: 'unit-15',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.7',
      page: 50,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền địa điểm hoặc cụm động từ đúng thì (Look at the pictures and fill in the blanks).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Weekend Activities & Places',
      explanationVi: it.vi,
    })
  ),

  // Ex.8: Match Q&A
  wbMatch({
    id: 'lcs2-u15-ex8',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.8',
    page: 51,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi về hoạt động cuối tuần với câu trả lời đúng.',
    pairs: [
      { leftText: '1. Where does your brother go on Sundays?', rightLetter: 'C', rightText: 'He goes to the gym.' },
      { leftText: '2. What does she do there?', rightLetter: 'A', rightText: 'She does yoga.' },
      { leftText: '3. Where do you go on Saturdays?', rightLetter: 'E', rightText: 'I go to the cinema on Saturdays.' },
      { leftText: '4. Do you go to the shopping centre?', rightLetter: 'B', rightText: 'No. I stay at home.' },
      { leftText: '5. What do you do at the weekend?', rightLetter: 'D', rightText: 'I cook meals for my family.' },
    ],
    grammarPoint: 'Weekend Q&A',
    explanationVi: '1-C, 2-A, 3-E, 4-B, 5-D.',
  }),

  // Ex.9: MCQ (10 items)
  ...(
    [
      { num: 1, q: 'Where _________ your father go on Saturdays?', opts: ['do', 'does', 'did', 'done'], ans: 1, vi: 'your father (số ít) dùng does.' },
      { num: 2, q: 'Where _________ you go on Sundays?', opts: ['do', 'does', 'did', 'done'], ans: 0, vi: 'Chủ ngữ you dùng do.' },
      { num: 3, q: 'He _________ to the sports centre.', opts: ['go', 'goes', 'is go', 'going'], ans: 1, vi: 'Chủ ngữ He thêm -es → goes.' },
      { num: 4, q: 'I _________ to the cinema.', opts: ['go', 'goes', 'is go', 'going'], ans: 0, vi: 'Chủ ngữ I dùng động từ nguyên thể go.' },
      { num: 5, q: 'What does _________ do there?', opts: ['he', 'they', 'you', 'we'], ans: 0, vi: 'Trợ động từ does đi với he.' },
      { num: 6, q: 'What do _________ do there?', opts: ['he', 'she', 'you', 'it'], ans: 2, vi: 'Trợ động từ do đi với you.' },
      { num: 7, q: '_________ Sundays, I usually watch films with my parents.', opts: ['In', 'On', 'At', 'To'], ans: 1, vi: 'Trước các thứ trong tuần dùng On.' },
      { num: 8, q: '_________ the weekend, my sister does yoga in the morning.', opts: ['In', 'For', 'At', 'To'], ans: 2, vi: 'Cụm từ cố định: At the weekend.' },
      { num: 9, q: 'Minh goes to the _________ to buy groceries.', opts: ['sport centre', 'cinema', 'shopping centre', 'gym'], ans: 2, vi: 'Đi mua sắm thực phẩm/đồ dùng → shopping centre.' },
      { num: 10, q: 'Hoa goes to the _________ on Saturdays.', opts: ['yoga', 'tennis', 'cook', 'swimming pool'], ans: 3, vi: 'Sau go to the cần danh từ chỉ địa điểm → swimming pool.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u15-ex9-${it.num}`,
      unitId: 'unit-15',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.9',
      page: 51,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng (Read and circle the correct answers).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Present Simple & Prepositions',
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['Sundays', 'Where', 'on', 'is', 'mother', 'your', '?'], ans: ['Where is your mother on Sundays?'], vi: 'Where is your mother on Sundays?' },
      { num: 2, tokens: ['morning', 'she', 'do', 'does', 'What', 'in', 'the', '?'], ans: ['What does she do in the morning?'], vi: 'What does she do in the morning?' },
      { num: 3, tokens: ['television', 'Sundays', 'on', 'We', 'watch', '.'], ans: ['We watch television on Sundays.'], vi: 'We watch television on Sundays.' },
      { num: 4, tokens: ['On', 'Sundays,', 'my', 'centre', 'father', 'sports', 'goes', 'to', '.'], ans: ['On Sundays, my father goes to sports centre.', 'On Sundays, my father goes to the sports centre.'], vi: 'On Sundays, my father goes to sports centre.' },
      { num: 5, tokens: ['there', 'What', 'do', 'he', 'does', '?'], ans: ['What does he do there?'], vi: 'What does he do there?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-u15-ex10-${it.num}`,
      unitId: 'unit-15',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.10',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Fill dialogue with word bank (MultiBlank)
  wbMultiBlank({
    id: 'lcs2-u15-ex11',
    unitId: 'unit-15',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.11',
    page: 52,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Điền các từ trong khung vào đoạn hội thoại giữa Bill và Linh (Where, does, birthday, play, goes).',
    questionText: 'Hoàn thành 5 chỗ trống trong đoạn hội thoại.',
    segments: [
      'Bill: Thanks for inviting me to your ',
      ' party.\nLinh: You’re welcome. It’s my pleasure.\nBill: ',
      ' is your mother?\nLinh: She ',
      ' to the shopping centre to buy food and drink for us.\nBill: Where ',
      ' your father go?\nLinh: He goes to the sports centre. He will be back before 5 p.m.\nBill: Oh! What does he do there?\nLinh: He ',
      ' tennis.',
    ],
    blanks: [
      { answers: ['birthday'] },
      { answers: ['Where', 'where'] },
      { answers: ['goes'] },
      { answers: ['does'] },
      { answers: ['plays', 'play'] },
    ],
    wordBank: ['Where', 'does', 'birthday', 'plays', 'goes'],
    grammarPoint: 'Dialogue Cloze',
    explanationVi: '(1) birthday, (2) Where, (3) goes, (4) does, (5) plays (sau He chia thêm -s).',
  }),

  // Ex.12: Find mistakes and correct (items 2–10)
  ...(
    [
      { num: 2, s: 'Rose and her family does a lot of things on Sundays.', w: 'does', rep: ['do'], corr: 'Rose and her family do a lot of things on Sundays.', vi: 'Chủ ngữ số nhiều (Rose and her family) → dùng do.' },
      { num: 3, s: 'My father play tennis in the morning.', w: 'play', rep: ['plays'], corr: 'My father plays tennis in the morning.', vi: 'My father (số ít) → plays.' },
      { num: 4, s: 'I watches a film at the cinema.', w: 'watches', rep: ['watch'], corr: 'I watch a film at the cinema.', vi: 'Chủ ngữ I dùng động từ nguyên thể → watch.' },
      { num: 5, s: 'My mother goes to the shopping centre in noon.', w: 'in', rep: ['at'], corr: 'My mother goes to the shopping centre at noon.', vi: 'Buổi trưa luôn dùng at noon.' },
      { num: 6, s: 'What do she do on Saturdays?', w: 'do', rep: ['does'], corr: 'What does she do on Saturdays?', vi: 'Chủ ngữ she dùng trợ động từ does.' },
      { num: 7, s: 'Where are your sister at the weekend?', w: 'are', rep: ['is'], corr: 'Where is your sister at the weekend?', vi: 'your sister là số ít → dùng is.' },
      { num: 8, s: 'I go to the cinema in Sundays.', w: 'in', rep: ['on'], corr: 'I go to the cinema on Sundays.', vi: 'Trước thứ trong tuần dùng on Sundays.' },
      { num: 9, s: 'He go to cinema with his son.', w: 'go', rep: ['goes'], corr: 'He goes to the cinema with his son.', vi: 'Chủ ngữ He chia ngôi 3 số ít → goes.' },
      { num: 10, s: 'My grandparents stays at home at the weekend.', w: 'stays', rep: ['stay'], corr: 'My grandparents stay at home at the weekend.', vi: 'My grandparents là số nhiều → stay.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs2-u15-ex12-${it.num}`,
      unitId: 'unit-15',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.12',
      page: it.num === 2 ? 52 : 53,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Read Minh's Saturday passage and answer (5 items)
  ...(
    [
      { num: 1, q: 'How many people are there in Minh’s family?', ans: ['There are 4 people in his family.', 'There are four people in his family.', 'There are 4 people.', 'Four', '4'], vi: 'Gia đình Minh có 4 người: bố, mẹ, chị/em gái và Minh.' },
      { num: 2, q: 'What does his father do on Saturdays?', ans: ['He goes to the gym.', 'He goes to the gym and plays tennis.', 'He plays tennis at the gym.'], vi: 'Bố Minh đến phòng gym chơi tennis → He goes to the gym.' },
      { num: 3, q: 'Where is his mother on Saturdays?', ans: ['She goes to the shopping centre.', 'She is at the shopping centre.', 'At the shopping centre.'], vi: 'Mẹ đi trung tâm thương mại → She goes to the shopping centre.' },
      { num: 4, q: 'What do they do in the evening?', ans: ['They watch TV together and share about their days.', 'They watch TV together.'], vi: 'Buổi tối cả nhà cùng xem TV và trò chuyện về ngày của họ.' },
      { num: 5, q: 'Does his sister help parents with the housework?', ans: ['Yes, she does.'], vi: 'Buổi chiều cả gia đình cùng làm việc nhà → Yes, she does.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u15-ex13-${it.num}`,
      unitId: 'unit-15',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u15-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.13',
      page: 54,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về gia đình Minh và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Look at table and make sentences (3 items)
  ...(
    [
      { num: 1, q: 'Viết câu theo bảng về bố của Ben (His father: shopping centre – buys a birthday gift for his mother).', ans: ['His father goes to the shopping centre at the weekend. He buys a birthday gift for his mother.'], vi: 'His father goes to the shopping centre at the weekend. He buys a birthday gift for his mother.' },
      { num: 2, q: 'Viết câu theo bảng về mẹ của Ben (His mother: gym – does yoga).', ans: ['His mother goes to the gym at the weekend. She does yoga.'], vi: 'His mother goes to the gym at the weekend. She does yoga.' },
      { num: 3, q: 'Viết câu theo bảng về anh/em trai của Ben (His brother: swimming pool – swims).', ans: ['His brother goes to the swimming pool at the weekend. He swims.'], vi: 'His brother goes to the swimming pool at the weekend. He swims.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u15-ex14-${it.num}`,
      unitId: 'unit-15',
      part: 'writing',
      skillId: 'writing',
      passageId: 'lcs2-u15-p2',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 15 · Ex.14',
      page: 54,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Quan sát bảng và viết câu về hoạt động cuối tuần nhà Ben theo mẫu (Ví dụ: Ben goes to the cinema at the weekend. He watches the new film.).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Guided Writing – Weekend Activities',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // TEST YOURSELF III (review-3, Luyện chuyên sâu Tập 2, tr. 56–59)
  // =========================================================================
  // Part I: Phonics – Circle word with different underlined sound (5 items)
  ...(
    [
      { num: 1, opts: ['b[u]i[/u]g', 'sw[u]i[/u]m', 'h[u]i[/u]de', 'h[u]i[/u]m'], ans: 2, vi: 'hide có i đọc là /aɪ/; big, swim, him đọc là /ɪ/.' },
      { num: 2, opts: ['f[u]ar[/u]mer', '[u]Ar[/u]ab', 'g[u]ar[/u]dener', 'f[u]ar[/u]m'], ans: 1, vi: 'Arab có Ar đọc là /ær/; farmer, gardener, farm đọc là /ɑː/.' },
      { num: 3, opts: ['[u]r[/u]ound', '[u]r[/u]un', '[u]r[/u]ed', 'bi[u]r[/u]d'], ans: 3, vi: 'bird có r đứng cuối nguyên âm dài /ɜː/ (âm r câm trong tiếng Anh-Anh); round, run, red đọc phụ âm đầu /r/.' },
      { num: 4, opts: ['[u]s[/u]ugar', '[u]s[/u]ee', '[u]s[/u]ea', '[u]s[/u]end'], ans: 0, vi: 'sugar có s đọc là /ʃ/; see, sea, send đọc là /s/.' },
      { num: 5, opts: ['televi[u]s[/u]ion', 'deci[u]s[/u]ion', 'vi[u]s[/u]ion', '[u]sh[/u]ell'], ans: 3, vi: 'shell có sh đọc là /ʃ/; television, decision, vision đọc là /ʒ/.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-ty3-p1-${it.num}`,
      unitId: 'review-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part I',
      page: 56,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại (Circle the word that has an underlined part different from others).',
      questionText: `Câu ${it.num}: Chọn từ có phần gạch chân phát âm khác.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Review 3 Phonics (Units 11–15)',
      explanationVi: it.vi,
    })
  ),

  // Part II: Odd one out (5 items)
  ...(
    [
      { num: 1, opts: ['busy', 'city', 'quiet', 'noisy'], ans: 1, vi: 'city là danh từ; 3 từ còn lại là tính từ.' },
      { num: 2, opts: ['teacher', 'factory', 'office', 'hospital'], ans: 0, vi: 'teacher là nghề nghiệp; 3 từ còn lại là nơi làm việc.' },
      { num: 3, opts: ['long', 'tall', 'thin', 'nose'], ans: 3, vi: 'nose là bộ phận cơ thể; 3 từ còn lại là tính từ.' },
      { num: 4, opts: ['cook', 'clothes', 'clean', 'wash'], ans: 1, vi: 'clothes là danh từ; 3 từ còn lại là động từ.' },
      { num: 5, opts: ['pool', 'cinema', 'gym', 'yoga'], ans: 3, vi: 'yoga là môn tập; 3 từ còn lại là địa điểm.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-ty3-p2-${it.num}`,
      unitId: 'review-3',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part II',
      page: 56,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác loại.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Review 3 Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Part III: Grammar MCQ (10 items)
  ...(
    [
      { num: 1, q: 'I live _________ 77 Hai Ba Trung Street.', opts: ['in', 'on', 'at', 'from'], ans: 2, vi: 'Địa chỉ có số nhà dùng at.' },
      { num: 2, q: 'It’s a _________ road. There aren’t any cars and motorbikes.', opts: ['quiet', 'nice', 'excellent', 'busy'], ans: 0, vi: 'Không có xe cộ → con đường yên tĩnh (quiet).' },
      { num: 3, q: 'Where do _________ work?', opts: ['you', 'he', 'she', 'it'], ans: 0, vi: 'Trợ động từ do đi với you.' },
      { num: 4, q: 'My father _________ at a primary school.', opts: ['work', 'works', 'is work', 'working'], ans: 1, vi: 'My father (số ít) → works.' },
      { num: 5, q: 'What does _________ look like?', opts: ['he', 'they', 'you', 'we'], ans: 0, vi: 'Trợ động từ does đi với he.' },
      { num: 6, q: 'Does she _________ a sister, Jim?', opts: ['have', 'has', 'had', 'haves'], ans: 0, vi: 'Sau Does dùng động từ nguyên thể have.' },
      { num: 7, q: 'What _________ he do in the morning?', opts: ['do', 'does', 'is', 'done'], ans: 1, vi: 'Chủ ngữ he dùng does.' },
      { num: 8, q: 'Linda usually _________ homework before watching TV in the evening.', opts: ['do', 'does', 'help', 'helps'], ans: 1, vi: 'Linda (ngôi 3 số ít) → does homework.' },
      { num: 9, q: '_________ Sundays, I usually watch films with my parents.', opts: ['In', 'On', 'At', 'To'], ans: 1, vi: 'Trước ngày thứ trong tuần dùng On.' },
      { num: 10, q: 'Hoa does _________ on Saturdays.', opts: ['yoga', 'tennis', 'cook', 'pool'], ans: 0, vi: 'Cụm từ đúng: do yoga.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-ty3-p3-${it.num}`,
      unitId: 'review-3',
      part: 'review',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part III',
      page: it.num <= 5 ? 56 : 57,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng (Read and circle the correct answers).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Review 3 Grammar (Units 11–15)',
      explanationVi: it.vi,
    })
  ),

  // Part IV: Match Q&A
  wbMatch({
    id: 'lcs2-ty3-p4',
    unitId: 'review-3',
    part: 'review',
    exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part IV',
    page: 57,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi tổng hợp Unit 11–15 với câu trả lời đúng.',
    pairs: [
      { leftText: '1. Where do you live?', rightLetter: 'C', rightText: 'I live in a village in the south of Viet Nam.' },
      { leftText: '2. Do they work at a factory?', rightLetter: 'E', rightText: 'Yes, they do.' },
      { leftText: '3. Where does your brother go on Sundays?', rightLetter: 'D', rightText: 'He goes to the gym.' },
      { leftText: '4. Does he have long hands?', rightLetter: 'A', rightText: 'Yes, he does.' },
      { leftText: '5. When do you clean the floor?', rightLetter: 'B', rightText: 'I clean the floor in the morning.' },
    ],
    grammarPoint: 'Review 3 Communication',
    explanationVi: '1-C, 2-E, 3-D, 4-A, 5-B.',
  }),

  // Part V: Error correction (5 items)
  ...(
    [
      { num: 1, s: 'What are the village like?', w: 'are', rep: ['is'], corr: 'What is the village like?', vi: 'the village là danh từ số ít → dùng is.' },
      { num: 2, s: 'My mother is a farmer. She works at a farm.', w: 'at', rep: ['on'], corr: 'My mother is a farmer. She works on a farm.', vi: 'Làm việc trên nông trại dùng on a farm.' },
      { num: 3, s: 'My little sister have big eyes.', w: 'have', rep: ['has'], corr: 'My little sister has big eyes.', vi: 'My little sister (số ít) dùng has.' },
      { num: 4, s: 'She clean the floor in the evening.', w: 'clean', rep: ['cleans'], corr: 'She cleans the floor in the evening.', vi: 'Chủ ngữ She thêm -s → cleans.' },
      { num: 5, s: 'My parents plays tennis in the morning.', w: 'plays', rep: ['play'], corr: 'My parents play tennis in the morning.', vi: 'My parents là số nhiều → dùng play.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs2-ty3-p5-${it.num}`,
      unitId: 'review-3',
      part: 'review',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part V',
      page: it.num <= 3 ? 57 : 58,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Part VI: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['and', 'a', 'village', 'It', 'is', 'beautiful', 'quiet', '.'], ans: ['It is a beautiful and quiet village.', 'It is a quiet and beautiful village.'], vi: 'It is a beautiful and quiet village.' },
      { num: 2, tokens: ['My', 'a', 'nurse', 'is', 'sister', '.'], ans: ['My sister is a nurse.'], vi: 'My sister is a nurse.' },
      { num: 3, tokens: ['father', 'is', 'tall', 'My', 'very', 'and', 'slim', '.'], ans: ['My father is very tall and slim.'], vi: 'My father is very tall and slim.' },
      { num: 4, tokens: ['every', 'evening', 'together', 'family', 'watches', 'My', 'TV', '.'], ans: ['My family watches TV together every evening.'], vi: 'My family watches TV together every evening.' },
      { num: 5, tokens: ['television', 'Sundays', 'on', 'My', 'watches', 'family', '.'], ans: ['My family watches television on Sundays.'], vi: 'My family watches television on Sundays.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-ty3-p6-${it.num}`,
      unitId: 'review-3',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part VI',
      page: 58,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Review 3 Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Part VII: Read Jim's passage and answer (5 items)
  ...(
    [
      { num: 1, q: 'What does Jim do in his free time?', ans: ['He plays soccer and badminton with his father.', 'He plays soccer and badminton with his father in his free time.'], vi: 'Bài đọc ghi "I play soccer and badminton with my father in my free time."' },
      { num: 2, q: 'Does he like reading books?', ans: ['Yes, he does.'], vi: 'Bài đọc ghi "I like reading books because I think it is so interesting" → Yes, he does.' },
      { num: 3, q: 'What does he do at the weekend?', ans: ['He often goes to the gym to do exercise or goes to the zoo with his parents.', 'He goes to the gym or goes to the zoo with his parents.'], vi: 'Cuối tuần Jim thường đi tập gym hoặc đi sở thú với bố mẹ.' },
      { num: 4, q: 'Does his best friend like listening to music?', ans: ['Yes, he does.'], vi: 'Bài đọc ghi "My best friend loves listening to music and dancing" → Yes, he does.' },
      { num: 5, q: 'Do they play chess together after school?', ans: ['Yes, they do.'], vi: 'Bài đọc ghi "We sometimes play chess together after school" → Yes, they do.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-ty3-p7-${it.num}`,
      unitId: 'review-3',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-ty3-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Test Yourself III · Part VII',
      page: it.num <= 2 ? 58 : 59,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Jim và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];
