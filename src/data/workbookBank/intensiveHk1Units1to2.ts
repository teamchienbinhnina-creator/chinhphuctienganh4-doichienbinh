import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { INTENSIVE_HK1_WORKBOOK_SOURCE_DOC } from './catalog';
import {
  wbClock,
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

const SRC = INTENSIVE_HK1_WORKBOOK_SOURCE_DOC;

export const INTENSIVE_HK1_U1_U2_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs1-u1-p1',
    title: 'Unit 1 (Luyện chuyên sâu) – Ex.9: Bảng thông tin bạn bè',
    page: 12,
    sourceDocument: SRC,
    imageAsset: 'wb-talkfriends',
    content:
      'Bảng thông tin (Name – Country):\n• Lucy: Britain\n• Ben: America\n• Akiko: Japan\n• Mary: America\n• Hoa: Viet Nam',
  }),
  wbPassage({
    id: 'lcs1-u1-p2',
    title: 'Unit 1 (Luyện chuyên sâu) – Ex.13: Akiko and Tony',
    page: 14,
    sourceDocument: SRC,
    imageAsset: 'wb-flag-japan',
    content:
      "Hi. My name's Akiko. I live in Tokyo, Japan. I'm a student at Sunflower Primary School. I'm in class 4A. I have many friends. Tony is one of my best friends. We are in the same class. Tony is Australian. He is from Sydney. We like playing basketball after school.",
  }),
  wbPassage({
    id: 'lcs1-u1-p3',
    title: 'Unit 1 (Luyện chuyên sâu) – Ex.14: Hoa and Her Pen Friends',
    page: 14,
    sourceDocument: SRC,
    imageAsset: 'wb-flag-vietnam',
    content:
      "Hello. My name's Hoa. I'm from Ha Noi, Viet Nam. I'm a student at Chu Van An Primary School. I have some pen friends. They are Akiko, Lucy, Ni and Ben. Lucy is from England. Ni is from Thailand. Ben is from Australia and Akiko is from Japan.",
  }),
  wbPassage({
    id: 'lcs1-u2-p1',
    title: 'Unit 2 (Luyện chuyên sâu) – Ex.11: Mie’s School Day',
    page: 22,
    sourceDocument: SRC,
    imageAsset: 'wb-gotoschool',
    content:
      "Hi, everyone. I'm Mie. I study at Newton Goldmark Primary School. I usually get up at 6.00. After breakfast, I walk to school at 6.45. My school starts at 8.00. My friends and I play chess during break time. We have lunch at school. School finishes at 4.30.",
  }),
  wbPassage({
    id: 'lcs1-u2-p2',
    title: 'Unit 2 (Luyện chuyên sâu) – Ex.12: Phong’s Daily Routine',
    page: 23,
    sourceDocument: SRC,
    imageAsset: 'wb-getup',
    content:
      'Phong studies at Ba Dinh Primary School. Every day, he gets up at 6:30. He goes to school at 7:00 a.m. School starts at 7:30 a.m. and finishes at 4:15. He goes home at 4:30 o’clock. He has dinner at 7:15 in the evening. Then he watches TV or listens to music. He goes to bed at 9:45 p.m.',
  }),
];

export const INTENSIVE_HK1_U1_U2_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 1: MY FRIENDS (Luyện chuyên sâu Tập 1, tr. 8–14)
  // =========================================================================
  // Exercise 1: Phonics a or ia
  ...(
    [
      { num: 1, tpl: 'Americ_', miss: ['a'], ans: 'America', img: 'wb-flag-america', vi: 'America (/əˈmerɪkə/) có chữ cái a đọc là /ə/.' },
      { num: 2, tpl: 'Austral__', miss: ['ia'], ans: 'Australia', img: 'wb-flag-australia', vi: 'Australia (/ɒˈstreɪliə/) có cụm ia đọc là /ɪə/.' },
      { num: 3, tpl: 'Asi_', miss: ['a'], ans: 'Asia', img: '/assets/intensive-hk1/ph-asia.svg', vi: 'Asia (/ˈeɪʒə/) – châu Á, kết thúc bằng a (/ə/).' },
      { num: 4, tpl: 'Ind__', miss: ['ia'], ans: 'India', img: '/assets/intensive-hk1/ph-india.svg', vi: 'India (/ˈɪndiə/) – Ấn Độ, kết thúc bằng ia (/ɪə/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u1-ex1-${it.num}`,
      unitId: 'unit-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.1',
      page: 8,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái a hoặc ia còn thiếu (Complete the word with a or ia).',
      questionText: `Điền a hoặc ia vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: a /ə/ vs ia /ɪə/',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'The bald eagle is a symbol of _________.', ans: ['America'], vi: 'Đại bàng đầu trắng là biểu tượng của nước Mỹ (America).' },
      { num: 2, q: '_________ is a large island country. Its capital city is Canberra.', ans: ['Australia'], vi: 'Úc (Australia) có thủ đô là Canberra.' },
      { num: 3, q: '_________ is a country in South Asia.', ans: ['India'], vi: 'Ấn Độ (India) là một quốc gia ở Nam Á.' },
      { num: 4, q: '_________ is the largest continent in the world by both land area and population.', ans: ['Asia'], vi: 'Châu Á (Asia) là châu lục lớn nhất thế giới.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u1-ex2-${it.num}`,
      unitId: 'unit-1',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.2',
      page: 8,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ vừa tìm được ở Exercise 1 (America, Australia, Asia, India).',
      questionText: it.q,
      wordBank: ['America', 'Australia', 'Asia', 'India'],
      answers: [...it.ans],
      grammarPoint: 'Countries & Continents',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3: Fill letters & Match country with flag
  wbMatch({
    id: 'lcs1-u1-ex3',
    unitId: 'unit-1',
    part: 'vocabulary',
    skillId: 'matching',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.3',
    page: 8,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối tên quốc gia với lá cờ tương ứng (Match each picture with the suitable word).',
    questionText: 'Nối 8 quốc gia (Viet Nam, America, Britain, Australia, Thailand, Malaysia, Singapore, Japan) với lá cờ đúng.',
    pairs: [
      { leftText: '1. Viet Nam', rightLetter: 'H', rightText: 'Cờ đỏ sao vàng', rightImageAsset: 'wb-flag-vietnam' },
      { leftText: '2. America', rightLetter: 'A', rightText: 'Cờ sao và sọc', rightImageAsset: 'wb-flag-america' },
      { leftText: '3. Britain', rightLetter: 'B', rightText: 'Cờ Liên hiệp Anh', rightImageAsset: 'wb-flag-england' },
      { leftText: '4. Australia', rightLetter: 'C', rightText: 'Cờ Nam Thập Tự', rightImageAsset: 'wb-flag-australia' },
      { leftText: '5. Thailand', rightLetter: 'D', rightText: 'Cờ 5 sọc đỏ-trắng-xanh', rightImageAsset: 'wb-flag-thailand' },
      { leftText: '6. Malaysia', rightLetter: 'E', rightText: 'Cờ trăng lưỡi liềm & sao 14 cánh', rightImageAsset: 'wb-flag-malaysia' },
      { leftText: '7. Singapore', rightLetter: 'F', rightText: 'Cờ đỏ-trắng có trăng & 5 sao', rightImageAsset: 'wb-flag-singapore' },
      { leftText: '8. Japan', rightLetter: 'G', rightText: 'Cờ mặt trời đỏ nền trắng', rightImageAsset: 'wb-flag-japan' },
    ],
    grammarPoint: 'Countries & Flags',
    explanationVi: 'Ghi nhớ quốc kỳ 8 nước trọng tâm Unit 1: Viet Nam, America, Britain, Australia, Thailand, Malaysia, Singapore, Japan.',
  }),

  // Exercise 4: Circle the wrong words (misspelled)
  ...(
    [
      { num: 1, opts: ['America', 'Japen', 'Britain', 'Thailand'], c: 1, vi: '"Japen" viết sai chính tả → đúng là Japan.' },
      { num: 2, opts: ['Viet Nam', 'Singapore', 'Malaisia', 'Australia'], c: 2, vi: '"Malaisia" viết sai chính tả → đúng là Malaysia.' },
      { num: 3, opts: ['friend', 'Britan', 'Japan', 'new'], c: 1, vi: '"Britan" viết sai chính tả → đúng là Britain.' },
      { num: 4, opts: ['come', 'friendly', 'Thailan', 'America'], c: 2, vi: '"Thailan" thiếu chữ d → đúng là Thailand.' },
      { num: 5, opts: ['Singapo', 'friend', 'from', 'Australia'], c: 0, vi: '"Singapo" thiếu re → đúng là Singapore.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u1-ex4-${it.num}`,
      unitId: 'unit-1',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.4',
      page: 9,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Khoanh vào từ viết SAI chính tả (Circle the wrong word).',
      questionText: `Câu ${it.num}: Chọn từ viết sai chính tả.`,
      options: [...it.opts],
      correctIndex: it.c,
      grammarPoint: 'Country Spelling',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5: Look at the picture and tick or cross
  ...(
    [
      { num: 1, s: "He's from Japan.", ok: false, img: '/assets/intensive-hk1/u1-two-kids-usa.svg', vi: 'Sai (Cross): Hai bạn nhỏ đang cầm cờ nước Mỹ (America), không phải Japan.' },
      { num: 2, s: "He's from Britain.", ok: true, img: '/assets/intensive-hk1/u1-boy-uk.svg', vi: 'Đúng (Tick): Cậu bé đang cầm lá cờ Vương quốc Anh (Britain).' },
      { num: 3, s: "They're from Thailand.", ok: true, img: '/assets/intensive-hk1/u1-two-kids-thai.svg', vi: 'Đúng (Tick): Hai bạn nhỏ cầm cờ Thái Lan (Thailand).' },
      { num: 4, s: 'Lucy is from America.', ok: true, img: '/assets/intensive-hk1/u1-girl-usa.svg', vi: 'Đúng (Tick): Cô bé Lucy cầm lá cờ Mỹ (America).' },
      { num: 5, s: 'Ms. Hoa is from Viet Nam.', ok: true, img: '/assets/intensive-hk1/u1-teacher-vn.svg', vi: 'Đúng (Tick): Cô Hoa mặc áo dài, đội nón lá cầm cờ Việt Nam.' },
      { num: 6, s: 'Rose is from Japan.', ok: false, img: '/assets/intensive-hk1/u1-girl-malaysia.svg', vi: 'Sai (Cross): Rose đang cầm cờ Malaysia, không phải Japan.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u1-ex5-${it.num}`,
      unitId: 'unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.5',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát hình ảnh và chọn True (Tick ✓) nếu câu đúng hoặc False (Cross ✗) nếu câu sai.',
      statement: it.s,
      isTrue: it.ok,
      grammarPoint: 'Be from + Country',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6: Unscramble words (items 2-10; 1 is example Singapore)
  ...(
    [
      { num: 2, sc: 'l-a-y-M-a-s-i-a', ans: 'Malaysia', vi: 'Malaysia: nước Ma-lai-xi-a.' },
      { num: 3, sc: 'p-a-a-n-J', ans: 'Japan', vi: 'Japan: nước Nhật Bản.' },
      { num: 4, sc: 'l-n-a-d-T-h-i-a', ans: 'Thailand', vi: 'Thailand: nước Thái Lan.' },
      { num: 5, sc: 't-r-a-i-a-l-A-u-s', ans: 'Australia', vi: 'Australia: nước Úc.' },
      { num: 6, sc: 'B-r-t-a-i-n-i', ans: 'Britain', vi: 'Britain: Vương quốc Anh.' },
      { num: 7, sc: 'f-i-e-n-r-d', ans: 'friend', vi: 'friend: người bạn.' },
      { num: 8, sc: 'n-w-e', ans: 'new', vi: 'new: mới.' },
      { num: 9, sc: 'i-e-t-V-m-a-N', ans: 'Viet Nam', accepted: ['Viet Nam', 'Vietnam', 'viet nam', 'vietnam'], vi: 'Viet Nam: nước Việt Nam.' },
      { num: 10, sc: 'm-e-A-c-a-r-i', ans: 'America', vi: 'America: nước Mỹ.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u1-ex6-${it.num}`,
      unitId: 'unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.6',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      acceptedAnswers: 'accepted' in it ? [...it.accepted] : undefined,
      explanationVi: it.vi,
    })
  ),

  // Exercise 7: Look and write
  ...(
    [
      { num: 1, q: "I'm from _________.", ans: ['Viet Nam', 'Vietnam'], img: 'wb-flag-vietnam', vi: 'Cờ Việt Nam → Viet Nam.' },
      { num: 2, q: 'Ben is from _________.', ans: ['Australia'], img: 'wb-flag-australia', vi: 'Cờ Úc → Australia.' },
      { num: 3, q: 'He is from _________.', ans: ['Malaysia'], img: 'wb-flag-malaysia', vi: 'Cờ Malaysia → Malaysia.' },
      { num: 4, q: 'We are from _________.', ans: ['Japan'], img: 'wb-flag-japan', vi: 'Cờ Nhật Bản → Japan.' },
      { num: 5, q: 'Lucy is from _________.', ans: ['Britain', 'England'], img: 'wb-flag-england', vi: 'Cờ Vương quốc Anh → Britain.' },
      { num: 6, q: 'They are from _________.', ans: ['Singapore'], img: 'wb-flag-singapore', vi: 'Cờ Singapore → Singapore.' },
      { num: 7, q: 'Mr. Joseph is from _________.', ans: ['America'], img: 'wb-flag-america', vi: 'Cờ Mỹ → America.' },
      { num: 8, q: 'We are _________.', ans: ['friends'], img: 'wb-talkfriends', vi: 'Ba bạn nhỏ thân thiết bên nhau → We are friends.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u1-ex7-${it.num}`,
      unitId: 'unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.7',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và viết từ thích hợp vào chỗ trống (Look and write).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Countries & Friends',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8: Match Q&A
  wbMatch({
    id: 'lcs1-u1-ex8',
    unitId: 'unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.8',
    page: 12,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi hỏi thăm và hỏi quê quán với đáp án đúng.',
    pairs: [
      { leftText: '1. Where are you from?', rightLetter: 'B', rightText: "I'm from Japan." },
      { leftText: '2. How is Minh?', rightLetter: 'C', rightText: "He isn't well." },
      { leftText: "3. What's your name?", rightLetter: 'D', rightText: 'My name is Jenny.' },
      { leftText: '4. Where is Linda from?', rightLetter: 'E', rightText: "She's from Singapore." },
      { leftText: '5. Is he from Britain?', rightLetter: 'A', rightText: "No, he isn't. He is from America." },
    ],
    grammarPoint: 'Wh-questions & Yes/No questions',
    explanationVi: '1-B, 2-C, 3-D, 4-E, 5-A.',
  }),

  // Exercise 9: Look at the table and fill in the blank
  ...(
    [
      { num: 1, q: 'I am _________ Viet Nam.', ans: ['from'], vi: 'Cấu trúc: S + am/is/are + from + tên quốc gia.' },
      { num: 2, q: 'Lucy is from _________.', ans: ['Britain'], vi: 'Theo bảng thông tin, Lucy đến từ Britain.' },
      { num: 3, q: 'Ben and Mary are from _________.', ans: ['America'], vi: 'Theo bảng, cả Ben và Mary đều đến từ America.' },
      { num: 4, q: '_________ is from Japan.', ans: ['Akiko'], vi: 'Theo bảng, Akiko đến từ Japan.' },
      { num: 5, q: '_________ is from Viet Nam.', ans: ['Hoa'], vi: 'Theo bảng, Hoa đến từ Viet Nam.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u1-ex9-${it.num}`,
      unitId: 'unit-1',
      part: 'reading',
      skillId: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.9',
      page: 12,
      num: it.num,
      passageId: 'lcs1-u1-p1',
      sourceDocument: SRC,
      instruction: 'Đọc bảng thông tin và điền từ thích hợp vào chỗ trống (Look at the table and fill in the blank).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Table',
      explanationVi: it.vi,
    })
  ),

  // Exercise 10: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: 'Ben is _________ Australia.', opts: ['come', 'from', 'new', 'friend'], c: 1, vi: 'be + from + tên nước: Ben is from Australia.' },
      { num: 2, q: '_________ are you from?', opts: ['What', 'Who', 'Where', 'How'], c: 2, vi: 'Hỏi quê quán dùng Where are you from?' },
      { num: 3, q: 'They are from _________.', opts: ['Britain', 'friend', 'new', 'where'], c: 0, vi: 'Sau from là tên quốc gia: Britain.' },
      { num: 4, q: 'John is my new _________.', opts: ['come', 'America', 'friend', 'from'], c: 2, vi: 'new friend: người bạn mới.' },
      { num: 5, q: 'Where are you from? – I _________ from Viet Nam.', opts: ['am', 'is', 'are', 'new'], c: 0, vi: 'Chủ ngữ I đi với am.' },
      { num: 6, q: 'Mary _________ from Malaysia.', opts: ['is', 'new', 'am', 'are'], c: 0, vi: 'Chủ ngữ số ít Mary đi với is.' },
      { num: 7, q: 'Akiko and Mina _________ new friends.', opts: ['are', 'from', 'is', 'am'], c: 0, vi: 'Hai người (Akiko and Mina) là chủ ngữ số nhiều → are.' },
      { num: 8, q: 'They _________ from Japan.', opts: ['friends', 'is', 'am', 'are'], c: 3, vi: 'Chủ ngữ They đi với are.' },
      { num: 9, q: 'Is Minh from Viet Nam? – Yes, he _________.', opts: ['is', 'am', 'are', 'come'], c: 0, vi: 'Câu hỏi bắt đầu bằng Is → trả lời Yes, he is.' },
      { num: 10, q: '_________ you from Britain?', opts: ['Is', 'Am', 'Are', 'We'], c: 2, vi: 'Câu hỏi với chủ ngữ you dùng Are you from...?' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u1-ex10-${it.num}`,
      unitId: 'unit-1',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.10',
      page: 12,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất (Read and circle the best answer).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      grammarPoint: 'To be & Where ... from',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11: Reorder words
  ...(
    [
      { num: 1, tokens: ['from', 'Where', 'are', 'you', '?'], ans: ['Where are you from?'], vi: 'Where are you from? (Bạn đến từ đâu?)' },
      { num: 2, tokens: ['from', 'am', 'I', 'Britain', '.'], ans: ['I am from Britain.'], vi: 'I am from Britain. (Mình đến từ Vương quốc Anh.)' },
      { num: 3, tokens: ['Where', 'Quan', 'from', 'is', '?'], ans: ['Where is Quan from?'], vi: 'Where is Quan from? (Quân đến từ đâu?)' },
      { num: 4, tokens: ['She', 'Singapore', 'is', 'from', '.'], ans: ['She is from Singapore.'], vi: 'She is from Singapore. (Cô ấy đến từ Singapore.)' },
      { num: 5, tokens: ['Are', 'from', 'they', 'Thailand', '?'], ans: ['Are they from Thailand?'], vi: 'Are they from Thailand? (Họ đến từ Thái Lan phải không?)' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u1-ex11-${it.num}`,
      unitId: 'unit-1',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.11',
      page: 13,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 12: Number dialogue sentences in order (A-D-C-E-F-B)
  wbMatch({
    id: 'lcs1-u1-ex12',
    unitId: 'unit-1',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.12',
    page: 13,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng của đoạn hội thoại từ câu 1 đến câu 6 (Number the sentences in the correct order).',
    questionText: 'Ghép số thứ tự (1 → 6) với lời thoại phù hợp giữa thầy Long và bạn Kiki.',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'A', rightText: "Mr. Long: Hello. I'm Mr. Long. Are you a new student?" },
      { leftText: 'Câu 2', rightLetter: 'D', rightText: "Kiki: Hello, Mr. Long. Yes, I'm new here. My name's Kiki. It's nice to meet you." },
      { leftText: 'Câu 3', rightLetter: 'C', rightText: 'Mr. Long: Nice to meet you, too. Where are you from, Kiki?' },
      { leftText: 'Câu 4', rightLetter: 'E', rightText: "Kiki: I'm from Tokyo, Japan." },
      { leftText: 'Câu 5', rightLetter: 'F', rightText: 'Mr. Long: What class are you in?' },
      { leftText: 'Câu 6', rightLetter: 'B', rightText: "Kiki: I'm in class 4A." },
    ],
    grammarPoint: 'Dialogue Ordering',
    explanationVi: 'Thứ tự hội thoại tự nhiên: A → D → C → E → F → B.',
  }),

  // Exercise 13: Reading True / False (Akiko & Tony)
  ...(
    [
      { num: 1, s: 'Tony is one of her best friends.', ok: true, vi: 'Đúng: "Tony is one of my best friends."' },
      { num: 2, s: 'Her school is in Sydney, Australia.', ok: false, vi: 'Sai: Akiko sống và học ở Tokyo, Japan (Sydney là quê của Tony).' },
      { num: 3, s: 'Tony and Akiko are American.', ok: false, vi: 'Sai: Akiko người Nhật, Tony người Úc.' },
      { num: 4, s: 'They are in class 4A.', ok: true, vi: 'Đúng: "I\'m in class 4A... We are in the same class."' },
      { num: 5, s: 'They like playing chess after school.', ok: false, vi: 'Sai: Họ thích chơi bóng rổ (playing basketball), không phải cờ vua.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u1-ex13-${it.num}`,
      unitId: 'unit-1',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.13',
      page: 14,
      num: it.num,
      passageId: 'lcs1-u1-p2',
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Exercise 14: Read and complete answers (Hoa & pen friends)
  ...(
    [
      { num: 1, q: 'How many pen friends does Hoa have? – She has _________ (pen friends).', ans: ['four', '4', 'four pen friends', '4 pen friends'], vi: 'Hoa có 4 bạn qua thư: Akiko, Lucy, Ni và Ben.' },
      { num: 2, q: 'Who is from England? – It’s _________.', ans: ['Lucy'], vi: 'Lucy is from England.' },
      { num: 3, q: "Where is Ni from? – She's from _________.", ans: ['Thailand'], vi: 'Ni is from Thailand.' },
      { num: 4, q: "Where is Ben from? – He's from _________.", ans: ['Australia'], vi: 'Ben is from Australia.' },
      { num: 5, q: 'Is Akiko from Japan? – _________, she is.', ans: ['Yes'], vi: 'Akiko is from Japan → Yes, she is.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u1-ex14-${it.num}`,
      unitId: 'unit-1',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 1 · Ex.14',
      page: 14,
      num: it.num,
      passageId: 'lcs1-u1-p3',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Hoa và hoàn thành câu trả lời.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 2: TIME AND DAILY ROUTINES (Luyện chuyên sâu Tập 1, tr. 18–24)
  // =========================================================================
  // Exercise 1: Phonics t or d
  ...(
    [
      { num: 1, tpl: 'cha_', miss: ['t'], ans: 'chat', q: 'cha_ with friends', img: '/assets/adv-hk1/u2-chat.svg', vi: 'chat (/tʃæt/) kết thúc bằng âm /t/.' },
      { num: 2, tpl: 'be_', miss: ['d'], ans: 'bed', q: 'go to be_', img: 'wb-gotobed', vi: 'bed (/bed/) kết thúc bằng âm /d/.' },
      { num: 3, tpl: 'rea_', miss: ['d'], ans: 'read', q: 'rea_ a book', img: 'wb-readbook', vi: 'read (/riːd/) kết thúc bằng âm /d/.' },
      { num: 4, tpl: 'ge_', miss: ['t'], ans: 'get', q: 'ge_ up', img: 'wb-getup', vi: 'get (/ɡet/) kết thúc bằng âm /t/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u2-ex1-${it.num}`,
      unitId: 'unit-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.1',
      page: 18,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái t hoặc d còn thiếu (Complete the word with t or d).',
      questionText: `Hoàn thành từ trong cụm: ${it.q}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: /t/ vs /d/',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'Jenny goes to _________ at 9 p.m.', ans: ['bed'], vi: 'go to bed: đi ngủ.' },
      { num: 2, q: 'Mr. Long _________ up at 6 o’clock.', ans: ['gets'], vi: 'Chủ ngữ số ít Mr. Long → gets up.' },
      { num: 3, q: 'I _________ with friends during break time.', ans: ['chat'], vi: 'chat with friends: trò chuyện với bạn bè.' },
      { num: 4, q: 'We _________ a book in the school library.', ans: ['read'], vi: 'read a book: đọc sách.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u2-ex2-${it.num}`,
      unitId: 'unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.2',
      page: 18,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với từ ở Exercise 1 (chia động từ nếu cần).',
      questionText: it.q,
      wordBank: ['bed', 'gets', 'chat', 'read'],
      answers: [...it.ans],
      grammarPoint: 'Daily Routine Verbs',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3: Match time descriptions with 10 analog clocks
  wbMatch({
    id: 'lcs1-u2-ex3',
    unitId: 'unit-2',
    part: 'vocabulary',
    skillId: 'time-clock',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.3',
    page: 18,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu chỉ giờ với đồng hồ kim tương ứng (Match each clock with the suitable description).',
    questionText: 'Nối 10 mốc giờ với đúng đồng hồ kim tương ứng.',
    pairs: [
      { leftText: "1. It's three o'clock.", rightLetter: 'A', rightText: '3:00', rightImageAsset: '/assets/intensive-hk1/u2-clock-300.svg' },
      { leftText: "2. It's a quarter past nine.", rightLetter: 'C', rightText: '9:15', rightImageAsset: '/assets/intensive-hk1/u2-clock-915.svg' },
      { leftText: "3. It's half past two.", rightLetter: 'D', rightText: '2:30', rightImageAsset: '/assets/intensive-hk1/u2-clock-230.svg' },
      { leftText: "4. It's five o'clock.", rightLetter: 'H', rightText: '5:00', rightImageAsset: '/assets/intensive-hk1/u2-clock-500.svg' },
      { leftText: "5. It's eight forty-five.", rightLetter: 'F', rightText: '8:45', rightImageAsset: '/assets/intensive-hk1/u2-clock-845.svg' },
      { leftText: "6. It's a quarter to ten.", rightLetter: 'G', rightText: '9:45', rightImageAsset: '/assets/intensive-hk1/u2-clock-945.svg' },
      { leftText: "7. It's seven o'clock.", rightLetter: 'I', rightText: '7:00', rightImageAsset: '/assets/intensive-hk1/u2-clock-700.svg' },
      { leftText: "8. It's twelve o'clock.", rightLetter: 'B', rightText: '12:00', rightImageAsset: '/assets/intensive-hk1/u2-clock-1200.svg' },
      { leftText: "9. It's six thirty.", rightLetter: 'J', rightText: '6:30', rightImageAsset: '/assets/intensive-hk1/u2-clock-630.svg' },
      { leftText: "10. It's eleven o'clock.", rightLetter: 'E', rightText: '11:00', rightImageAsset: '/assets/intensive-hk1/u2-clock-1100.svg' },
    ],
    grammarPoint: 'Telling the Time',
    explanationVi: 'a quarter past = giờ hơn 15 phút, half past = giờ rưỡi, a quarter to = giờ kém 15 phút.',
  }),

  // Exercise 5: Write the time in English (digital clocks 4:15, 6:45, 5:30, 11:50, 9:40)
  ...(
    [
      { num: 1, h: 4, m: 15, ans: ["It's four fifteen.", "It's a quarter past four.", 'four fifteen', 'a quarter past four', '4:15'], vi: "4:15 = It's four fifteen. / It's a quarter past four." },
      { num: 2, h: 6, m: 45, ans: ["It's six forty-five.", "It's a quarter to seven.", 'six forty-five', 'a quarter to seven', '6:45'], vi: "6:45 = It's six forty-five. / It's a quarter to seven." },
      { num: 3, h: 5, m: 30, ans: ["It's five thirty.", "It's half past five.", 'five thirty', 'half past five', '5:30'], vi: "5:30 = It's five thirty. / It's half past five." },
      { num: 4, h: 11, m: 50, ans: ["It's eleven fifty.", "It's ten to twelve.", 'eleven fifty', 'ten to twelve', '11:50'], vi: "11:50 = It's eleven fifty. / It's ten to twelve." },
      { num: 5, h: 9, m: 40, ans: ["It's nine forty.", "It's twenty to ten.", 'nine forty', 'twenty to ten', '9:40'], vi: "9:40 = It's nine forty. / It's twenty to ten." },
    ] as const
  ).map((it) =>
    wbClock({
      id: `lcs1-u2-ex5-${it.num}`,
      unitId: 'unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.5',
      page: 20,
      num: it.num,
      sourceDocument: SRC,
      hour: it.h,
      minute: it.m,
      questionText: `Quan sát đồng hồ (${it.h}:${String(it.m).padStart(2, '0')}) và viết giờ bằng tiếng Anh (theo giờ hơn/kém hoặc giờ + phút).`,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 6: Circle the odd one out
  ...(
    [
      { num: 1, opts: ['What', 'time', 'Where', 'When'], c: 1, vi: '"time" là danh từ, còn lại (What, Where, When) là từ để hỏi.' },
      { num: 2, opts: ['fifteen', 'twenty', "o'clock", 'half'], c: 2, vi: '"o\'clock" dùng cho giờ đúng, còn lại chỉ số phút.' },
      { num: 3, opts: ['quarter', 'get up', 'go to school', 'have breakfast'], c: 0, vi: '"quarter" là danh từ chỉ 15 phút, còn lại là cụm động từ sinh hoạt.' },
      { num: 4, opts: ['go to bed', 'a quarter', 'half', 'forty-five'], c: 0, vi: '"go to bed" là hoạt động hằng ngày, còn lại chỉ phút.' },
      { num: 5, opts: ['he', 'she', 'I', 'my'], c: 3, vi: '"my" là tính từ sở hữu, còn lại (he, she, I) là đại từ nhân xưng.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u2-ex6-${it.num}`,
      unitId: 'unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.6',
      page: 21,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn 1 từ khác nhóm với 3 từ còn lại.`,
      options: [...it.opts],
      correctIndex: it.c,
      grammarPoint: 'Odd One Out',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7: Use words in box to write activities under pictures (with conjugation!)
  ...(
    [
      { num: 1, q: 'He _________.', ans: ['gets up'], img: 'wb-getup', vi: 'Chủ ngữ He (ngôi 3 số ít) → He gets up.' },
      { num: 2, q: 'We _________.', ans: ['go to school'], img: 'wb-gotoschool', vi: 'Chủ ngữ We → We go to school.' },
      { num: 3, q: 'I _________.', ans: ['go to bed'], img: 'wb-gotobed', vi: 'Chủ ngữ I → I go to bed.' },
      { num: 4, q: 'Phong _________.', ans: ['has breakfast'], img: 'wb-bread', vi: 'Chủ ngữ Phong (ngôi 3 số ít) → have đổi thành has: Phong has breakfast.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u2-ex7-${it.num}`,
      unitId: 'unit-2',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.7',
      page: 21,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền cụm hoạt động (go to bed / have breakfast / go to school / get up), chia động từ đúng theo chủ ngữ.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Present Simple (3rd person singular)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8: Fill in blank
  ...(
    [
      { num: 1, q: 'What _________ is it?', ans: ['time'], vi: 'What time is it? (Bây giờ là mấy giờ?)' },
      { num: 2, q: "I wash my face _________ 6 o'clock.", ans: ['at'], vi: 'Trước giờ cụ thể dùng giới từ at.' },
      { num: 3, q: 'What _________ you do at 4 p.m.?', ans: ['do'], vi: 'Chủ ngữ you dùng trợ động từ do.' },
      { num: 4, q: 'I _________ lunch at school.', ans: ['have', 'eat'], vi: 'have lunch: ăn trưa.' },
      { num: 5, q: "Jenny _________ to school at 7 o'clock.", ans: ['goes'], vi: 'Jenny là ngôi 3 số ít → goes.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u2-ex8-${it.num}`,
      unitId: 'unit-2',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.8',
      page: 21,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền 1 từ thích hợp vào chỗ trống (Fill in the blank with suitable words).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Time & Daily Routine Grammar',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9: Match Q&A
  wbMatch({
    id: 'lcs1-u2-ex9',
    unitId: 'unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.9',
    page: 22,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi về giờ giấc và hoạt động hằng ngày.',
    pairs: [
      { leftText: '1. Hi, Nam! How are you?', rightLetter: 'D', rightText: "I'm well. And you?" },
      { leftText: '2. What time is it?', rightLetter: 'E', rightText: "It's seven o'clock." },
      { leftText: '3. What time do you get up today?', rightLetter: 'A', rightText: "I get up at 6 o'clock." },
      { leftText: '4. What does he do at 4 p.m.?', rightLetter: 'B', rightText: 'He plays chess with his friends.' },
      { leftText: '5. Do you have breakfast at 6:30?', rightLetter: 'C', rightText: 'No. I have breakfast at 6:15.' },
    ],
    grammarPoint: 'Time Q&A Matching',
    explanationVi: '1-D, 2-E, 3-A, 4-B, 5-C.',
  }),

  // Exercise 10: Reorder words
  ...(
    [
      { num: 1, tokens: ['get', 'up', 'time', 'What', 'you', 'do', '?'], ans: ['What time do you get up?'], vi: 'What time do you get up?' },
      { num: 2, tokens: ['father', 'My', 'at', '6', 'gets', 'up', "o'clock", '.'], ans: ["My father gets up at 6 o'clock."], vi: "My father gets up at 6 o'clock." },
      { num: 3, tokens: ['to', 'go', 'I', 'school', 'at', '7', "o'clock", '.'], ans: ["I go to school at 7 o'clock."], vi: "I go to school at 7 o'clock." },
      { num: 4, tokens: ['ten', 'at', 'My', 'to', "o'clock", 'bed', 'brother', 'goes', '.'], ans: ["My brother goes to bed at ten o'clock."], vi: "My brother goes to bed at ten o'clock." },
      { num: 5, tokens: ['What', 'you', 'do', 'at', 'do', '9', 'p.m.', '?'], ans: ['What do you do at 9 p.m.?'], vi: 'What do you do at 9 p.m.?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u2-ex10-${it.num}`,
      unitId: 'unit-2',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.10',
      page: 22,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 11: Reading True / False (Mie)
  ...(
    [
      { num: 1, s: 'Mie usually gets up at 6 a.m.', ok: true, vi: 'Đúng: "I usually get up at 6.00."' },
      { num: 2, s: 'She goes to school at a quarter to seven.', ok: true, vi: 'Đúng: 6.45 = a quarter to seven ("I walk to school at 6.45").' },
      { num: 3, s: 'Mie and her friends play volleyball during break time.', ok: false, vi: 'Sai: Họ chơi cờ vua (play chess), không phải bóng chuyền.' },
      { num: 4, s: 'She has lunch at home.', ok: false, vi: 'Sai: "We have lunch at school."' },
      { num: 5, s: 'Her school day finishes at half past four.', ok: true, vi: 'Đúng: 4.30 = half past four ("School finishes at 4.30").' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u2-ex11-${it.num}`,
      unitId: 'unit-2',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.11',
      page: 22,
      num: it.num,
      passageId: 'lcs1-u2-p1',
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 Part A: Complete Phong's paragraph with 5 blanks
  wbMultiBlank({
    id: 'lcs1-u2-ex12a',
    unitId: 'unit-2',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.12 (Part A)',
    page: 23,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/intensive-hk1/u2-clock-415.svg',
    instruction: 'Điền từ/giờ thích hợp vào 5 chỗ trống để hoàn thành đoạn văn về sinh hoạt của Phong (gets up / 7:00 / 4:15 / watches / goes to bed).',
    questionText: 'Hoàn thành đoạn văn kể về lịch sinh hoạt hằng ngày của Phong.',
    segments: [
      'Phong studies at Ba Dinh Primary School. Every day, he ',
      ' at 6:30. He goes to school at ',
      ' a.m. School starts at 7:30 a.m. and finishes at ',
      '. He goes home at 4:30 o’clock. He has dinner at 7:15 in the evening. Then he ',
      ' TV or listens to music. He ',
      ' at 9:45 p.m.',
    ],
    blanks: [
      { answers: ['gets up'] },
      { answers: ['7:00', 'seven', "seven o'clock", '7'] },
      { answers: ['4:15', 'four fifteen', 'a quarter past four'] },
      { answers: ['watches'] },
      { answers: ['goes to bed'] },
    ],
    wordBank: ['gets up', '7:00', '4:15', 'watches', 'goes to bed'],
    grammarPoint: 'Reading Cloze – Daily Routines',
    explanationVi: '(1) gets up, (2) 7:00, (3) 4:15, (4) watches, (5) goes to bed.',
  }),

  // Exercise 12 Part B: Answer questions about Phong
  ...(
    [
      { num: 1, q: 'Does he study at Ba Dinh Primary School?', ans: ['Yes, he does.', 'Yes'], vi: 'Đúng → Yes, he does.' },
      { num: 2, q: 'What time does Phong go to school?', ans: ['He goes to school at 7:00 a.m.', "He goes to school at seven o'clock.", 'At 7:00 a.m.', '7:00 a.m.'], vi: 'He goes to school at 7:00 a.m.' },
      { num: 3, q: 'Does he go to school at 7:15 a.m.?', ans: ["No, he doesn't.", 'No'], vi: 'Phong đi học lúc 7:00, không phải 7:15 → No, he doesn\'t.' },
      { num: 4, q: 'What time does he have dinner?', ans: ['He has dinner at 7:15.', 'He has dinner at 7:15 in the evening.', 'At 7:15', '7:15'], vi: 'He has dinner at 7:15 in the evening.' },
      { num: 5, q: 'What does he do at 9:45 p.m.?', ans: ['He goes to bed.', 'He goes to bed at 9:45 p.m.'], vi: 'He goes to bed at 9:45 p.m.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u2-ex12b-${it.num}`,
      unitId: 'unit-2',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.12 (Part B)',
      page: 23,
      num: it.num,
      passageId: 'lcs1-u2-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Phong và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 13: Make questions and answers using given words
  ...(
    [
      { num: 1, cue: "my father / get up / 6 o'clock", ans: ["What time does your father get up? My father gets up at 6 o'clock.", "What time does my father get up? My father gets up at 6 o'clock.", "My father gets up at 6 o'clock."], vi: "What time does your father get up? – My father gets up at 6 o'clock." },
      { num: 2, cue: 'She / go to school / 7:30', ans: ['What time does she go to school? She goes to school at 7:30.', 'What time does she go to school? - She goes to school at 7:30.'], vi: 'What time does she go to school? – She goes to school at 7:30.' },
      { num: 3, cue: 'Ms. Hoa / have breakfast / 6:30', ans: ['What time does Ms. Hoa have breakfast? She has breakfast at 6:30.', 'What time does Ms. Hoa have breakfast? Ms. Hoa has breakfast at 6:30.'], vi: 'What time does Ms. Hoa have breakfast? – She has breakfast at 6:30.' },
      { num: 4, cue: "You / go to bed / 10 o'clock", ans: ["What time do you go to bed? I go to bed at 10 o'clock.", "What time do you go to bed? - I go to bed at 10 o'clock."], vi: "What time do you go to bed? – I go to bed at 10 o'clock." },
      { num: 5, cue: 'Her father / watch TV / 7:30 p.m.', ans: ['What time does her father watch TV? He watches TV at 7:30 p.m.', 'What time does her father watch TV? Her father watches TV at 7:30 p.m.'], vi: 'What time does her father watch TV? – He watches TV at 7:30 p.m.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u2-ex13-${it.num}`,
      unitId: 'unit-2',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 2 · Ex.13',
      page: 24,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đặt câu hỏi với "What time..." và câu trả lời hoàn chỉnh từ các từ gợi ý (Make questions and answers).',
      questionText: `Gợi ý: ${it.cue}`,
      answers: [...it.ans],
      grammarPoint: 'What time do/does ...?',
      explanationVi: it.vi,
    })
  ),
];
