import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { INTENSIVE_HK2_WORKBOOK_SOURCE_DOC } from './catalog';
import {
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbLetterReorder,
  wbMatch,
  wbMcq,
  wbPassage,
  wbTrueFalse,
  wbWordBank,
  wbWordReorder,
} from './helpers';

const SRC = INTENSIVE_HK2_WORKBOOK_SOURCE_DOC;

export const INTENSIVE_HK2_U11_U12_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs2-u11-p1',
    title: 'Unit 11 (Luyện chuyên sâu) – Ex.13: Ho Chi Minh City',
    page: 14,
    sourceDocument: SRC,
    imageAsset: 'wb-u11-big-city',
    content:
      'Ho Chi Minh City where I was born and raised is located in the southern part of Viet Nam. It is a metropolitan area with millions of people. The city is home to many cafes and restaurants serving food from all around the world. People can find almost all of the typical dishes from all parts of Vietnam. Ho Chi Minh has a lot of tourist attractions that are really worth coming so it’s very crowded and busy. They can visit Ben Thanh Market, Nguyen Hue Walking Street, Grand Theater, etc. Visitors will also be keen on activities in the heart of the city such as the fair, art exhibition, and so on. To sum up, Ho Chi Minh can have almost all of the things that we want, and it is a really worthy place to live.',
  }),
  wbPassage({
    id: 'lcs2-u11-p2',
    title: 'Unit 11 (Luyện chuyên sâu) – Ex.14: Joana’s Home in New York City',
    page: 15,
    sourceDocument: SRC,
    imageAsset: 'wb-u11-flat',
    content:
      'My name is Joana. I live in a small flat with my parents in New York City. It is on Manhattan Street. The street is very busy. At the weekend, I visit my aunt and my cousins. They live in a big house with a fantastic garden and a pond in a village. The village is peaceful. There are not many people there but they are very friendly.',
  }),
  wbPassage({
    id: 'lcs2-u12-p1',
    title: 'Unit 12 (Luyện chuyên sâu) – Ex.11 & 12: Jennifer’s Family',
    page: 23,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      'I am Jennifer. I am going to talk about my family. I do not have a big family. I live in a small house with my mother and my brother. My father passed away five years ago. My mother is Vietnamese. She has got long brown hair, brown eyes, and a small nose. She is a teacher and works at Ba Dinh Primary School near my house. My brother is 20 years old. He has got short black hair and brown eyes. He is a student and he is studying medicine at the university.',
  }),
  wbPassage({
    id: 'lcs2-u12-p2',
    title: 'Unit 12 (Luyện chuyên sâu) – Ex.13: Vy’s Family in Nha Trang',
    page: 24,
    sourceDocument: SRC,
    imageAsset: 'wb-u12-nurse',
    content:
      "My name is Vy. I'm from Viet Nam. I live in Nha Trang City with my father, my mother, and my younger brother. My father's (1)______ is Minh. He is a worker. He works in a (2)______. My mother's name is Trang. She's a (3)______. She works at a nursing home. Finally, my younger brother is 14 years old. He's a (4)______. Every day, we have dinner and (5)______ TV together. I love my family so much.",
  }),
  wbPassage({
    id: 'lcs2-u12-p3',
    title: 'Unit 12 (Luyện chuyên sâu) – Ex.14: Bảng nghề nghiệp và nơi làm việc',
    page: 24,
    sourceDocument: SRC,
    imageAsset: 'wb-u12-hospital',
    content:
      'Bảng thông tin (Father – Mother):\n• Minh: Father – doctor (hospital) | Mother – nurse (nursing home)\n• Lan: Father – teacher (school) | Mother – cook (restaurant)\n• Ben: Father – office worker (office) | Mother – accountant (company)\n• Amy: Father – policeman (police station) | Mother – factory worker (factory)\n• Henry: Father – farmer (farm) | Mother – nurse (hospital)',
  }),
];

export const INTENSIVE_HK2_U11_U12_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 11: MY HOME (Luyện chuyên sâu Tập 2, tr. 9–15)
  // =========================================================================
  // Ex.1: Phonics i or ee
  ...(
    [
      { num: 1, tpl: 'str__t', miss: ['ee'], ans: 'street', img: 'wb-u11-street', vi: 'street (/striːt/) – con phố, dùng ee (/iː/).' },
      { num: 2, tpl: 'b_g', miss: ['i'], ans: 'big', img: 'wb-u11-big', vi: 'big (/bɪɡ/) – to lớn, dùng i (/ɪ/).' },
      { num: 3, tpl: 's__ds', miss: ['ee'], ans: 'seeds', img: '/assets/intensive-hk2/ph-seeds.svg', vi: 'seeds (/siːdz/) – hạt giống, dùng ee (/iː/).' },
      { num: 4, tpl: 'sw_m', miss: ['i'], ans: 'swim', img: 'wb-swim', vi: 'swim (/swɪm/) – bơi lội, dùng i (/ɪ/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u11-ex1-${it.num}`,
      unitId: 'unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.1',
      page: 9,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái i hoặc ee còn thiếu (Complete the word with i or ee).',
      questionText: `Điền i hoặc ee vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: i /ɪ/ vs ee /iː/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'My school is in Tran Hung Dao _________.', ans: ['Street', 'street'], vi: 'Trường tôi ở phố Trần Hưng Đạo → Street.' },
      { num: 2, q: 'Our new library is very _________.', ans: ['big'], vi: 'Thư viện mới của chúng tôi rất to → big.' },
      { num: 3, q: 'I can’t _________ but I can cycle.', ans: ['swim'], vi: 'Tôi không biết bơi nhưng biết đạp xe → swim.' },
      { num: 4, q: 'These vegetables can be grown from _________.', ans: ['seeds'], vi: 'Những loại rau này có thể trồng từ hạt giống → seeds.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u11-ex2-${it.num}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.2',
      page: 9,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ vừa tìm được ở Exercise 1 (street, big, seeds, swim).',
      questionText: it.q,
      wordBank: ['street', 'big', 'seeds', 'swim'],
      answers: [...it.ans],
      grammarPoint: 'Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Look at the pictures and fill in the blanks (8 items)
  ...(
    [
      { num: 1, tpl: 'st__et', miss: ['r', 'e'], ans: 'street', img: 'wb-u11-street', vi: 'street – con phố.' },
      { num: 2, tpl: 'r__d', miss: ['o', 'a'], ans: 'road', img: 'wb-road', vi: 'road – con đường.' },
      { num: 3, tpl: 'b_g', miss: ['i'], ans: 'big', img: 'wb-u11-big', vi: 'big – to lớn.' },
      { num: 4, tpl: 'c_t_', miss: ['i', 'y'], ans: 'city', img: 'wb-u11-big-city', vi: 'city – thành phố.' },
      { num: 5, tpl: 'v_ll_ge', miss: ['i', 'a'], ans: 'village', img: 'wb-u11-quiet-village', vi: 'village – ngôi làng.' },
      { num: 6, tpl: 'b_s_', miss: ['u', 'y'], ans: 'busy', img: 'wb-u11-busy-street', vi: 'busy – bận rộn, nhộn nhịp.' },
      { num: 7, tpl: 'q_i_t', miss: ['u', 'e'], ans: 'quiet', img: 'wb-u11-quiet-village', vi: 'quiet – yên tĩnh.' },
      { num: 8, tpl: 'n_is_', miss: ['o', 'y'], ans: 'noisy', img: 'wb-u11-noisy-road', vi: 'noisy – ồn ào.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u11-ex3-${it.num}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.3',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu (Look at the pictures and fill in the blanks).',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Home & Neighbourhood Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Circle the wrong words (5 items)
  ...(
    [
      { num: 1, opts: ['citi', 'street', 'road', 'village'], ans: 0, vi: '"citi" sai chính tả → đúng là city.' },
      { num: 2, opts: ['live', 'busy', 'queit', 'street'], ans: 2, vi: '"queit" sai chính tả → đúng là quiet.' },
      { num: 3, opts: ['big', 'small', 'noisi', 'beautiful'], ans: 2, vi: '"noisi" sai chính tả → đúng là noisy.' },
      { num: 4, opts: ['excellent', 'nice', 'beautifull', 'big'], ans: 2, vi: '"beautifull" sai chính tả → đúng là beautiful (chỉ 1 chữ l).' },
      { num: 5, opts: ['strest', 'road', 'district', 'quiet'], ans: 0, vi: '"strest" sai chính tả → đúng là street.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u11-ex4-${it.num}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.4',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Khoanh vào từ viết SAI chính tả (Circle the wrong word).',
      questionText: `Câu ${it.num}: Chọn từ viết sai chính tả.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Spelling Check',
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Look at the pictures and tick or cross (5 items)
  ...(
    [
      { num: 1, st: 'I live in Tran Hung Dao Street.', img: '/assets/intensive-hk2/u11-sign-tran-hung-dao.svg', t: true, vi: 'Biển tên ghi Phố Trần Hưng Đạo → Đúng (✓).' },
      { num: 2, st: 'My family lives at 77 Nguyen Tuan Street.', img: '/assets/intensive-hk2/u11-sign-77-nguyen-trai.svg', t: false, vi: 'Biển ghi 77 Nguyễn Trãi, không phải Nguyễn Tuân → Sai (✗).' },
      { num: 3, st: 'Minh lives in Quang Trung Road.', img: '/assets/intensive-hk2/u11-sign-quang-trung.svg', t: true, vi: 'Biển ghi Đường Quang Trung → Đúng (✓).' },
      { num: 4, st: 'Ms. Hoa lives in Bond Street.', img: '/assets/intensive-hk2/u11-sign-green.svg', t: false, vi: 'Biển ghi Phố Green, không phải Bond Street → Sai (✗).' },
      { num: 5, st: 'They live at 68 Tran Phu Road.', img: '/assets/intensive-hk2/u11-sign-86-tran-phu.svg', t: false, vi: 'Biển ghi số 86 Trần Phú, không phải số 68 → Sai (✗).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs2-u11-ex5-${it.num}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.5',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn biển tên đường và chọn True (✓ Đúng) hoặc False (✗ Sai).',
      statement: it.st,
      isTrue: it.t,
      grammarPoint: 'Addresses & Street Signs',
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Unscramble the following words (10 items)
  ...(
    [
      { num: 1, scr: 's-c-h-l-o-o', ans: 'school', vi: 'school – trường học.' },
      { num: 2, scr: 's-t-e-e-r-t', ans: 'street', vi: 'street – con phố.' },
      { num: 3, scr: 'o-a-r-d', ans: 'road', vi: 'road – con đường.' },
      { num: 4, scr: 'l-l-a-g-e-v-i', ans: 'village', vi: 'village – ngôi làng.' },
      { num: 5, scr: 'g-i-b', ans: 'big', vi: 'big – to lớn.' },
      { num: 6, scr: 's-y-b-u', ans: 'busy', vi: 'busy – bận rộn, đông đúc.' },
      { num: 7, scr: 'v-e-l-i', ans: 'live', vi: 'live – sinh sống.' },
      { num: 8, scr: 's-y-n-o-i', ans: 'noisy', vi: 'noisy – ồn ào.' },
      { num: 9, scr: 'e-t-i-q-u', ans: 'quiet', vi: 'quiet – yên tĩnh.' },
      { num: 10, scr: 'e-a-u-t-i-f-u-l-b', ans: 'beautiful', vi: 'beautiful – xinh đẹp.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs2-u11-ex6-${it.num}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.6',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.scr,
      answer: it.ans,
      grammarPoint: 'Unit 11 Vocabulary Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Match Q&A
  wbMatch({
    id: 'lcs2-u11-ex7',
    unitId: 'unit-11',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.7',
    page: 11,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi hỏi địa chỉ và đặc điểm nơi ở với câu trả lời tương ứng.',
    pairs: [
      { leftText: '1. Where does she live?', rightLetter: 'B', rightText: 'She lives in Le Lai Street.' },
      { leftText: '2. Do you live at 9 Quang Trung Road?', rightLetter: 'C', rightText: 'Yes, I do.' },
      { leftText: '3. Where was he last weekend?', rightLetter: 'D', rightText: 'He was at Green Hotel.' },
      { leftText: '4. What’s the city like?', rightLetter: 'E', rightText: 'It’s big and busy.' },
      { leftText: '5. Is the village noisy?', rightLetter: 'A', rightText: 'No, it isn’t. It is quiet and beautiful.' },
    ],
    grammarPoint: 'Where do/does ... live? & What is ... like?',
    explanationVi: '1-B, 2-C, 3-D, 4-E, 5-A.',
  }),

  // Ex.8: Look at the picture and answer the question (8 items)
  ...(
    [
      { num: 1, q: 'Where do you live? – I live in _______________________.', img: '/assets/intensive-hk2/u11-sign-phan-dinh-phung.svg', ans: ['Phan Dinh Phung Street', 'Phan Dinh Phung Road'], vi: 'Biển tên đường ghi Phan Đình Phùng → I live in Phan Dinh Phung Street.' },
      { num: 2, q: 'Where does she live? – She lives at _______________________.', img: '/assets/intensive-hk2/u11-sign-23-tran-phu.svg', ans: ['23 Tran Phu Street', '23 Tran Phu Road'], vi: 'Có số nhà 23 dùng giới từ at → She lives at 23 Tran Phu Street.' },
      { num: 3, q: 'Where do they live? – They live _______________________.', img: '/assets/intensive-hk2/u11-sign-92-green-hill.svg', ans: ['at 92 Green Hill Street', 'at 92 Green Hill Road'], vi: 'Có số nhà 92 → They live at 92 Green Hill Street.' },
      { num: 4, q: 'Where does Mr. Loc live? – He lives _______________________.', img: '/assets/intensive-hk2/u11-sign-london.svg', ans: ['in London Street'], vi: 'Không có số nhà dùng in → He lives in London Street.' },
      { num: 5, q: 'What’s the city like? – It’s _________.', img: 'wb-u11-big-city', ans: ['big', 'a big city', 'big and busy'], vi: 'Thành phố với nhiều nhà cao tầng rộng lớn → It’s big.' },
      { num: 6, q: 'What’s the village like? – It’s _________.', img: 'wb-u11-quiet-village', ans: ['quiet', 'a quiet village', 'peaceful'], vi: 'Ngôi làng yên tĩnh → It’s quiet.' },
      { num: 7, q: 'What’s the street like? – It’s _________.', img: 'wb-u11-busy-street', ans: ['busy', 'a busy street'], vi: 'Con phố đông đúc xe cộ → It’s busy.' },
      { num: 8, q: 'What’s the road like? – It’s _________.', img: 'wb-u11-noisy-road', ans: ['noisy', 'a noisy road'], vi: 'Con đường ồn ào → It’s noisy.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u11-ex8-${it.num}`,
      unitId: 'unit-11',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.8',
      page: it.num <= 2 ? 11 : 12,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và hoàn thành câu trả lời (Look at the picture and answer the question).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Addresses & Describing Places',
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Word Bank (5 items)
  ...(
    [
      { num: 1, q: 'We live _________ 11 Chan Cam Street.', ans: ['at'], vi: 'Trước địa chỉ có số nhà (11 Chan Cam Street) dùng at.' },
      { num: 2, q: 'I live in a small village. It’s _________.', ans: ['quiet'], vi: 'Ngôi làng nhỏ thì yên tĩnh → quiet.' },
      { num: 3, q: 'My grandparents live in a _________ house. It has five bedrooms, and a garden.', ans: ['big'], vi: 'Ngôi nhà có 5 phòng ngủ và khu vườn nên rất to → big.' },
      { num: 4, q: 'The street is _________. Many people go shopping there.', ans: ['busy'], vi: 'Nhiều người đi mua sắm nên con phố nhộn nhịp → busy.' },
      { num: 5, q: 'Ben lives _________ Xuan Dieu Road.', ans: ['in'], vi: 'Trước tên đường không có số nhà dùng in.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u11-ex9-${it.num}`,
      unitId: 'unit-11',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.9',
      page: 12,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung để điền vào chỗ trống (in, busy, quiet, at, big).',
      questionText: it.q,
      wordBank: ['in', 'busy', 'quiet', 'at', 'big'],
      answers: [...it.ans],
      grammarPoint: 'Prepositions in/at & Adjectives',
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Read and circle the correct answers (10 items)
  ...(
    [
      { num: 1, q: '_________ do you live?', opts: ['What', 'When', 'Where', 'Who'], ans: 2, vi: 'Hỏi nơi ở dùng Where do you live?' },
      { num: 2, q: 'Where does _________ live?', opts: ['you', 'I', 'we', 'she'], ans: 3, vi: 'Trợ động từ does đi với chủ ngữ ngôi 3 số ít → she.' },
      { num: 3, q: 'Where _________ they live?', opts: ['do', 'does', 'was', 'are'], ans: 0, vi: 'Chủ ngữ they đi với trợ động từ do.' },
      { num: 4, q: 'I live _________ 88 Hai Ba Trung Street.', opts: ['in', 'on', 'at', 'from'], ans: 2, vi: 'Địa chỉ có số nhà (88) dùng giới từ at.' },
      { num: 5, q: 'He _________ in Oxford Road.', opts: ['live', 'lives', 'lived', 'living'], ans: 1, vi: 'Chủ ngữ He chia hiện tại đơn thêm -s → lives.' },
      { num: 6, q: 'Hoa lives in a _________ flat.', opts: ['living', 'garden', 'small', 'peace'], ans: 2, vi: 'Trước danh từ flat cần tính từ → small.' },
      { num: 7, q: 'My grandmother lives _________ a big city.', opts: ['in', 'on', 'at', 'from'], ans: 0, vi: 'Sống ở thành phố dùng giới từ in.' },
      { num: 8, q: 'What _________ the city like?', opts: ['is', 'am', 'are', 'do'], ans: 0, vi: 'Cấu trúc hỏi đặc điểm nơi chốn: What is + the city + like?' },
      { num: 9, q: 'It’s a _________ road. There are so many cars and motorbikes.', opts: ['quiet', 'nice', 'excellent', 'busy'], ans: 3, vi: 'Có rất nhiều ô tô và xe máy → con đường đông đúc (busy).' },
      { num: 10, q: 'It’s a _________ street. No one lives there.', opts: ['quiet', 'beautiful', 'excellent', 'noisy'], ans: 0, vi: 'Không có ai sống ở đó → con phố yên tĩnh (quiet).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u11-ex10-${it.num}`,
      unitId: 'unit-11',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.10',
      page: it.num === 1 ? 12 : 13,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng (Read and circle the correct answers).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Unit 11 Grammar Review',
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['is', 'What', 'street', 'the', 'like', '?'], ans: ['What is the street like?'], vi: 'What is the street like? – Con phố đó thế nào?' },
      { num: 2, tokens: ['Hai Ba Trung', 'in', 'Street', 'lives', 'She', '.'], ans: ['She lives in Hai Ba Trung Street.'], vi: 'She lives in Hai Ba Trung Street.' },
      { num: 3, tokens: ['and', 'a', 'village', 'It', 'is', 'beautiful', 'quiet', '.'], ans: ['It is a beautiful and quiet village.', 'It is a quiet and beautiful village.'], vi: 'It is a beautiful and quiet village.' },
      { num: 4, tokens: ['Green', 'at', 'Hotel', 'My', 'are', 'parents', '.'], ans: ['My parents are at Green Hotel.'], vi: 'My parents are at Green Hotel.' },
      { num: 5, tokens: ['big', 'house', 'lives', 'in', 'a', 'beautiful', 'a', 'with', 'garden', 'My', 'aunt', '.'], ans: ['My aunt lives in a big house with a beautiful garden.'], vi: 'My aunt lives in a big house with a beautiful garden.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-u11-ex11-${it.num}`,
      unitId: 'unit-11',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.11',
      page: it.num <= 3 ? 13 : 14,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read and number sentences in correct order (dialogue)
  wbMatch({
    id: 'lcs2-u11-ex12',
    unitId: 'unit-11',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.12',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp các câu hội thoại theo đúng thứ tự từ 1 đến 7 (Read and number the sentences in the correct order).',
    questionText: 'Nối số thứ tự (1 → 7) với từng câu hội thoại A–G cho logic.',
    pairs: [
      { leftText: 'Thứ tự 1', rightLetter: 'C', rightText: 'Where do you live? Do you live in a big city?' },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: 'Yes. I live in Tran Hung Dao Street.' },
      { leftText: 'Thứ tự 3', rightLetter: 'A', rightText: 'What’s the street like?' },
      { leftText: 'Thứ tự 4', rightLetter: 'G', rightText: 'It’s a busy street. Many people sell and buy things there. How about you?' },
      { leftText: 'Thứ tự 5', rightLetter: 'B', rightText: 'I live in a village in the north of Viet Nam.' },
      { leftText: 'Thứ tự 6', rightLetter: 'D', rightText: 'What is the village like?' },
      { leftText: 'Thứ tự 7', rightLetter: 'F', rightText: 'It is quiet and beautiful. People are friendly and the weather is very nice.' },
    ],
    grammarPoint: 'Dialogue Ordering',
    explanationVi: 'Thứ tự đúng: 1-C → 2-E → 3-A → 4-G → 5-B → 6-D → 7-F.',
  }),

  // Ex.13: Reading True/False (5 items)
  ...(
    [
      { num: 1, st: 'Ho Chi Minh City is in the north of Viet Nam.', t: false, vi: 'Bài đọc ghi "in the southern part of Viet Nam" (miền Nam) → False.' },
      { num: 2, st: 'It’s crowded and busy.', t: true, vi: 'Bài đọc ghi "it’s very crowded and busy" → True.' },
      { num: 3, st: 'There are a lot of places to visit there.', t: true, vi: 'Có rất nhiều điểm tham quan như chợ Bến Thành, phố đi bộ Nguyễn Huệ... → True.' },
      { num: 4, st: 'There aren’t many people there.', t: false, vi: 'Bài đọc ghi "with millions of people" (hàng triệu người) → False.' },
      { num: 5, st: 'It has almost everything you need.', t: true, vi: 'Bài đọc ghi "can have almost all of the things that we want" → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs2-u11-ex13-${it.num}`,
      unitId: 'unit-11',
      part: 'reading',
      passageId: 'lcs2-u11-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.13',
      page: 14,
      num: it.num,
      sourceDocument: SRC,
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Read and complete sentences (5 items)
  ...(
    [
      { num: 1, q: 'Her name is _________.', ans: ['Joana'], vi: 'Đoạn văn mở đầu: "My name is Joana."' },
      { num: 2, q: 'She lives in _______________________.', ans: ['New York City', 'a small flat in New York City', 'a small flat with her parents in New York City'], vi: 'Cô ấy sống ở thành phố New York (New York City).' },
      { num: 3, q: 'Manhattan Street is _______________.', ans: ['very busy', 'busy'], vi: 'Bài đọc ghi: "The street is very busy."' },
      { num: 4, q: 'Her aunt lives _______________________.', ans: ['in a big house', 'in a big house with a fantastic garden and a pond in a village', 'in a village'], vi: 'Cô của Joana sống trong một ngôi nhà to (in a big house).' },
      { num: 5, q: 'The village is _______________.', ans: ['peaceful'], vi: 'Bài đọc ghi: "The village is peaceful."' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u11-ex14-${it.num}`,
      unitId: 'unit-11',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u11-p2',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 11 · Ex.14',
      page: 15,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Joana và điền từ hoàn thành câu (Read and complete the sentences).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 12: JOBS (Luyện chuyên sâu Tập 2, tr. 18–24)
  // =========================================================================
  // Ex.1: Phonics ar or ur
  ...(
    [
      { num: 1, tpl: 'f__mer', miss: ['ar'], ans: 'farmer', img: 'wb-u12-farmer', vi: 'farmer (/ˈfɑːmə/) – nông dân, dùng ar (/ɑː/).' },
      { num: 2, tpl: 'n__se', miss: ['ur'], ans: 'nurse', img: 'wb-u12-nurse', vi: 'nurse (/nɜːs/) – y tá, dùng ur (/ɜː/).' },
      { num: 3, tpl: 'b__ger', miss: ['ur'], ans: 'burger', img: '/assets/adv-hk1/ph-burger.svg', vi: 'burger (/ˈbɜːɡə/) – bánh mì kẹp thịt, dùng ur (/ɜː/).' },
      { num: 4, tpl: 'f__m', miss: ['ar'], ans: 'farm', img: 'wb-u12-farm', vi: 'farm (/fɑːm/) – nông trại, dùng ar (/ɑː/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs2-u12-ex1-${it.num}`,
      unitId: 'unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.1',
      page: 18,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền ar hoặc ur còn thiếu (Complete the word with ar or ur).',
      questionText: `Điền ar hoặc ur vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: ar /ɑː/ vs ur /ɜː/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'My uncle is a _________. He works in the field.', ans: ['farmer'], vi: 'Làm việc trên cánh đồng là nông dân → farmer.' },
      { num: 2, q: 'My mother is a _________. She works in the hospital.', ans: ['nurse'], vi: 'Làm việc ở bệnh viện là y tá → nurse.' },
      { num: 3, q: 'My favourite food is a _________.', ans: ['burger'], vi: 'Món ăn yêu thích là bánh mì kẹp → burger.' },
      { num: 4, q: 'We grow vegetables and fruits on the _________.', ans: ['farm'], vi: 'Trồng rau quả trên nông trại → farm.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u12-ex2-${it.num}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.2',
      page: 19,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ ở Exercise 1 (farmer, nurse, burger, farm).',
      questionText: it.q,
      wordBank: ['farmer', 'nurse', 'burger', 'farm'],
      answers: [...it.ans],
      grammarPoint: 'Jobs Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Unscramble the words (8 items with exact matching pictures!)
  ...(
    [
      { num: 1, scr: 'm-e-r-f-a-r', ans: 'farmer', img: 'wb-u12-farmer', vi: 'farmer – nông dân.' },
      { num: 2, scr: 'm-a-n-l-i-c-e-p-o', ans: 'policeman', img: 'wb-u12-policeman', vi: 'policeman – chú cảnh sát.' },
      { num: 3, scr: 'i-c-e-o-f-f-k-e-r-w-o', ans: 'office worker', img: 'wb-u12-office-worker', vi: 'office worker – nhân viên văn phòng.' },
      { num: 4, scr: 't-o-r-a-c', ans: 'actor', img: 'wb-u12-actor', vi: 'actor – diễn viên.' },
      { num: 5, scr: 'o-t-d-o-c-r', ans: 'doctor', img: '/assets/adv-hk2/u12-doctor.svg', vi: 'doctor – bác sĩ.' },
      { num: 6, scr: 't-o-r-y-f-a-c', ans: 'factory', img: 'wb-u12-factory', vi: 'factory – nhà máy.' },
      { num: 7, scr: 'a-r-f-m', ans: 'farm', img: 'wb-u12-farm', vi: 'farm – nông trại.' },
      { num: 8, scr: 's-i-n-g-n-u-r-m-e-h-o', ans: 'nursing home', img: 'wb-u12-nursing-home', vi: 'nursing home – viện dưỡng lão.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs2-u12-ex3-${it.num}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.3',
      page: 19,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      scrambled: it.scr,
      answer: it.ans,
      acceptedAnswers: [it.ans, it.ans.replace(/\s+/g, '')],
      grammarPoint: 'Jobs & Workplaces Spelling',
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Odd one out (5 items)
  ...(
    [
      { num: 1, opts: ['teacher', 'farmer', 'factory', 'actor'], ans: 2, vi: 'factory là nơi làm việc; 3 từ còn lại là nghề nghiệp.' },
      { num: 2, opts: ['nurse', 'worker', 'nursing home', 'gardener'], ans: 2, vi: 'nursing home là địa điểm; 3 từ còn lại là nghề nghiệp.' },
      { num: 3, opts: ['farmer', 'teacher', 'doctor', 'school'], ans: 3, vi: 'school là địa điểm; 3 từ còn lại là nghề nghiệp.' },
      { num: 4, opts: ['nurse', 'factory', 'office', 'hospital'], ans: 0, vi: 'nurse là nghề nghiệp; 3 từ còn lại là địa điểm.' },
      { num: 5, opts: ['father', 'pupil', 'grandfather', 'brother'], ans: 1, vi: 'pupil là học sinh; 3 từ còn lại là thành viên gia đình.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u12-ex4-${it.num}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.4',
      page: it.num <= 3 ? 19 : 20,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác loại.`,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Odd One Out – Jobs & Places',
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Look at pictures and fill in blanks (6 items)
  ...(
    [
      { num: 1, q: 'My mother is a _______________.', img: 'wb-u12-nurse', ans: ['nurse'], vi: 'Tranh cô y tá → My mother is a nurse.' },
      { num: 2, q: 'She works at a _______________.', img: 'wb-u12-nursing-home', ans: ['nursing home'], vi: 'Tranh viện dưỡng lão → She works at a nursing home.' },
      { num: 3, q: 'Ms. Hoa is our _______________.', img: 'wb-teacher', ans: ['teacher'], vi: 'Tranh cô giáo đứng bảng → Ms. Hoa is our teacher.' },
      { num: 4, q: 'She works at a _______________.', img: 'wb-school', ans: ['school', 'primary school'], vi: 'Tranh trường học → She works at a school.' },
      { num: 5, q: 'I am an _______________.', img: 'wb-u12-office-worker', ans: ['office worker'], vi: 'Tranh nhân viên văn phòng (sau "an") → office worker.' },
      { num: 6, q: 'I work at a _______________.', img: 'wb-u12-factory', ans: ['factory'], vi: 'Tranh nhà máy → I work at a factory.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u12-ex5-${it.num}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.5',
      page: 20,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền nghề nghiệp hoặc nơi làm việc đúng (Look at the pictures and fill in the blanks).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Jobs & Workplaces',
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Word Bank (5 items)
  ...(
    [
      { num: 1, q: 'How many _________ are there in your family?', ans: ['people'], vi: 'Hỏi số lượng người trong gia đình: How many people...' },
      { num: 2, q: 'What _________ he do?', ans: ['does'], vi: 'Chủ ngữ he dùng trợ động từ does.' },
      { num: 3, q: 'My mother is a _________. She works at a school.', ans: ['teacher'], vi: 'Làm việc ở trường học → teacher.' },
      { num: 4, q: 'Does your sister _________ at a nursing home?', ans: ['work'], vi: 'Sau trợ động từ Does dùng động từ nguyên thể → work.' },
      { num: 5, q: '_________ does he work?', ans: ['Where', 'where'], vi: 'Hỏi nơi làm việc dùng Where.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs2-u12-ex6-${it.num}`,
      unitId: 'unit-12',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.6',
      page: 20,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung điền vào chỗ trống (does, work, where, people, teacher).',
      questionText: it.q,
      wordBank: ['does', 'work', 'where', 'people', 'teacher'],
      answers: [...it.ans],
      grammarPoint: 'Jobs & Workplaces Q&A',
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Match Q&A
  wbMatch({
    id: 'lcs2-u12-ex7',
    unitId: 'unit-12',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.7',
    page: 21,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi về gia đình, nghề nghiệp và nơi làm việc với câu trả lời tương ứng.',
    pairs: [
      { leftText: '1. What does your mother do?', rightLetter: 'D', rightText: 'She is a teacher.' },
      { leftText: '2. Does she work on a farm?', rightLetter: 'B', rightText: 'No. She works at a school.' },
      { leftText: '3. Where does he work?', rightLetter: 'A', rightText: 'He works at a nursing home.' },
      { leftText: '4. Do they work at a factory?', rightLetter: 'C', rightText: 'Yes, they do.' },
      { leftText: '5. How many people are there in your family?', rightLetter: 'E', rightText: 'There are four people.' },
    ],
    grammarPoint: 'Jobs & Workplaces Q&A',
    explanationVi: '1-D, 2-B, 3-A, 4-C, 5-E.',
  }),

  // Ex.8: MCQ (10 items)
  ...(
    [
      { num: 1, q: 'There are five _________ in my family.', opts: ['people', 'peoples', 'teacher', 'teachers'], ans: 0, vi: 'people là danh từ số nhiều không thêm s → five people.' },
      { num: 2, q: 'What _________ he do?', opts: ['do', 'does', 'is', 'done'], ans: 1, vi: 'Chủ ngữ he dùng trợ động từ does.' },
      { num: 3, q: 'What _________ you do?', opts: ['do', 'does', 'are', 'done'], ans: 0, vi: 'Chủ ngữ you dùng trợ động từ do.' },
      { num: 4, q: '_________ does he work? – He works at a factory.', opts: ['Why', 'Where', 'How', 'When'], ans: 1, vi: 'Trả lời nơi chốn (at a factory) → hỏi Where.' },
      { num: 5, q: 'Where do _________ work?', opts: ['they', 'he', 'she', 'it'], ans: 0, vi: 'Trợ động từ do đi với chủ ngữ số nhiều → they.' },
      { num: 6, q: 'My mother _________ at a primary school.', opts: ['work', 'works', 'is work', 'working'], ans: 1, vi: 'My mother là ngôi 3 số ít → works.' },
      { num: 7, q: 'My grandparents _________ teachers.', opts: ['work', 'works', 'is', 'are'], ans: 3, vi: 'My grandparents (số nhiều) đi với động từ to be are.' },
      { num: 8, q: 'Does your aunt work _________ a farm?', opts: ['from', 'in', 'on', 'to'], ans: 2, vi: 'Làm việc trên nông trại dùng giới từ on a farm.' },
      { num: 9, q: 'She works _________ a hospital.', opts: ['from', 'in', 'on', 'of'], ans: 1, vi: 'Làm việc trong bệnh viện dùng in a hospital.' },
      { num: 10, q: 'We are _________.', opts: ['students', 'student', 'pupiles', 'pupil'], ans: 0, vi: 'Chủ ngữ We số nhiều → students.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u12-ex8-${it.num}`,
      unitId: 'unit-12',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.8',
      page: it.num <= 8 ? 21 : 22,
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

  // Ex.9: Find mistakes and correct (5 items)
  ...(
    [
      { num: 1, s: 'My brother is a office worker.', w: 'a', rep: ['an'], corr: 'My brother is an office worker.', vi: 'Trước nguyên âm o (office worker) dùng mạo từ an.' },
      { num: 2, s: 'He is a gardeners.', w: 'gardeners.', rep: ['gardener', 'gardener.'], corr: 'He is a gardener.', vi: 'Sau mạo từ a dùng danh từ số ít → gardener.' },
      { num: 3, s: 'My aunt is a teacher. She work at a primary school.', w: 'work', rep: ['works'], corr: 'My aunt is a teacher. She works at a primary school.', vi: 'Chủ ngữ She ngôi 3 số ít → works.' },
      { num: 4, s: 'Our father are a nurse. He works at a nursing home.', w: 'are', rep: ['is'], corr: 'Our father is a nurse. He works at a nursing home.', vi: 'Our father (số ít) đi với is.' },
      { num: 5, s: 'My mother is a farmer. She works at a farm.', w: 'at', rep: ['on'], corr: 'My mother is a farmer. She works on a farm.', vi: 'Làm việc trên nông trại dùng giới từ on a farm.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs2-u12-ex9-${it.num}`,
      unitId: 'unit-12',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.9',
      page: 22,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['My', 'a', 'nurse', 'is', 'mother', '.'], ans: ['My mother is a nurse.'], vi: 'My mother is a nurse.' },
      { num: 2, tokens: ['What', 'she', 'do', 'does', '?'], ans: ['What does she do?'], vi: 'What does she do?' },
      { num: 3, tokens: ['My', 'factory worker', 'is', 'father', 'a', '.'], ans: ['My father is a factory worker.'], vi: 'My father is a factory worker.' },
      { num: 4, tokens: ['Mr. Long', 'Ms. Hoa', 'are', 'teachers', 'and', 'my', '.'], ans: ['Mr. Long and Ms. Hoa are my teachers.', 'Ms. Hoa and Mr. Long are my teachers.'], vi: 'Mr. Long and Ms. Hoa are my teachers.' },
      { num: 5, tokens: ['I', 'a', 'pupil', 'am', '.', 'study', 'at', 'I', 'primary', 'a', 'school', '.'], ans: ['I am a pupil. I study at a primary school.'], vi: 'I am a pupil. I study at a primary school.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs2-u12-ex10-${it.num}`,
      unitId: 'unit-12',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.10',
      page: it.num <= 4 ? 22 : 23,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reading True/False (Jennifer's family, 5 items)
  ...(
    [
      { num: 1, st: 'Jennifer has a big family.', t: false, vi: 'Bài đọc ghi "I do not have a big family" → False.' },
      { num: 2, st: 'She lives with her mother and her brother.', t: true, vi: 'Bài đọc ghi "I live in a small house with my mother and my brother" → True.' },
      { num: 3, st: 'Her mother is a worker.', t: false, vi: 'Mẹ cô ấy là giáo viên ("She is a teacher") → False.' },
      { num: 4, st: 'Her brother is twenty years old.', t: true, vi: 'Bài đọc ghi "My brother is 20 years old" → True.' },
      { num: 5, st: 'He studies at the university.', t: true, vi: 'Bài đọc ghi "he is studying medicine at the university" → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs2-u12-ex11-${it.num}`,
      unitId: 'unit-12',
      part: 'reading',
      passageId: 'lcs2-u12-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.11',
      page: 23,
      num: it.num,
      sourceDocument: SRC,
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read Ex.11 text and answer (5 items)
  ...(
    [
      { num: 1, q: 'How many members are there in Jennifer’s family?', ans: ['There are three members.', 'There are three.', 'There are 3 members.', 'Three', '3'], vi: 'Gia đình Jennifer có 3 người: Jennifer, mẹ và anh trai.' },
      { num: 2, q: 'Is her mother Vietnamese?', ans: ['Yes, she is.', 'Yes'], vi: 'Bài đọc ghi "My mother is Vietnamese" → Yes, she is.' },
      { num: 3, q: 'What does her mother do?', ans: ['She is a teacher.', 'Her mother is a teacher.', "She's a teacher.", 'A teacher'], vi: 'Mẹ cô ấy là giáo viên → Her mother is a teacher.' },
      { num: 4, q: 'Where does her mother work?', ans: ['She works at Ba Dinh Primary School.', 'At Ba Dinh Primary School.', 'Ba Dinh Primary School'], vi: 'Cô ấy làm việc tại Trường Tiểu học Ba Đình → She works at Ba Dinh Primary School.' },
      { num: 5, q: 'What does her brother do?', ans: ['He is a student.', "He's a student.", 'A student'], vi: 'Anh trai cô ấy là sinh viên → He is a student.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u12-ex12-${it.num}`,
      unitId: 'unit-12',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u12-p1',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.12',
      page: 23,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về gia đình Jennifer và trả lời câu hỏi (Read and answer the questions).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Cloze MCQ (Vy's family, 5 items)
  ...(
    [
      { num: 1, q: 'Chỗ trống (1): My father’s (1)_________ is Minh.', opts: ['job', 'work', 'name', 'family'], ans: 2, vi: 'Tên bố tôi là Minh → My father’s name is Minh.' },
      { num: 2, q: 'Chỗ trống (2): He is a worker. He works in a (2)_________.', opts: ['factory', 'hospital', 'school', 'office'], ans: 0, vi: 'Công nhân làm việc ở nhà máy → factory.' },
      { num: 3, q: 'Chỗ trống (3): She’s a (3)_________. She works at a nursing home.', opts: ['office worker', 'teacher', 'nurse', 'farmer'], ans: 2, vi: 'Làm việc tại viện dưỡng lão → nurse.' },
      { num: 4, q: 'Chỗ trống (4): My younger brother is 14 years old. He’s a (4)_________.', opts: ['student', 'gardener', 'policeman', 'driver'], ans: 0, vi: 'Em trai 14 tuổi là học sinh → student.' },
      { num: 5, q: 'Chỗ trống (5): Every day, we have dinner and (5)_________ TV together.', opts: ['see', 'watch', 'look', 'glance'], ans: 1, vi: 'Xem TV dùng động từ watch TV.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs2-u12-ex13-${it.num}`,
      unitId: 'unit-12',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'lcs2-u12-p2',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.13',
      page: 24,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về gia đình Vy và chọn từ đúng điền vào chỗ trống (1)–(5).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Reading Cloze – Family & Jobs',
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Look at table and write sentences (4 items)
  ...(
    [
      {
        num: 1,
        q: 'Viết câu theo bảng về bố và mẹ của Lan (Father: teacher / school | Mother: cook / restaurant).',
        ans: [
          "Lan's father is a teacher. He works at school. Her mother is a cook. She works in a restaurant.",
          "Lan's father is a teacher. He works at a school. Her mother is a cook. She works in a restaurant.",
          "Lan's father is a teacher. He works in a school. Her mother is a cook. She works in a restaurant.",
        ],
        vi: "Lan's father is a teacher. He works at school. Her mother is a cook. She works in a restaurant.",
      },
      {
        num: 2,
        q: 'Viết câu theo bảng về bố và mẹ của Ben (Father: office worker / office | Mother: accountant / company).',
        ans: [
          "Ben's father is an office worker. He works in an office. His mother is an accountant. She works in a company.",
          "Ben's father is an office worker. He works in an office. Her mother is an accountant. She works in a company.",
        ],
        vi: "Ben's father is an office worker. He works in an office. His mother is an accountant. She works in a company.",
      },
      {
        num: 3,
        q: 'Viết câu theo bảng về bố và mẹ của Amy (Father: policeman / police station | Mother: factory worker / factory).',
        ans: [
          "Amy's father is a policeman. He works in a police station. Her mother is a factory worker. She works in a factory.",
          "Amy's father is a policeman. He works at a police station. Her mother is a factory worker. She works at a factory.",
        ],
        vi: "Amy's father is a policeman. He works in a police station. Her mother is a factory worker. She works in a factory.",
      },
      {
        num: 4,
        q: 'Viết câu theo bảng về bố và mẹ của Henry (Father: farmer / farm | Mother: nurse / hospital).',
        ans: [
          "Henry's father is a farmer. He works on a farm. His mother is a nurse. She works in a hospital.",
          "Henry's father is a farmer. He works on a farm. Her mother is a nurse. She works in a hospital.",
        ],
        vi: "Henry's father is a farmer. He works on a farm. His mother is a nurse. She works in a hospital.",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs2-u12-ex14-${it.num}`,
      unitId: 'unit-12',
      part: 'writing',
      skillId: 'writing',
      passageId: 'lcs2-u12-p3',
      exerciseLabel: 'Chuyên sâu HK2 · Unit 12 · Ex.14',
      page: it.num <= 2 ? 24 : 25,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Quan sát bảng và viết câu miêu tả nghề nghiệp cùng nơi làm việc theo mẫu (Ví dụ: Minh’s father is a doctor. He works in a hospital. His mother is a nurse. She works in a nursing home.).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Guided Writing – Jobs & Workplaces',
      explanationVi: it.vi,
    })
  ),
];
