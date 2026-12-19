import type { PassageItem, QuestionItem } from '../../types/curriculum';
import {
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbLetterReorder,
  wbMatch,
  wbMcq,
  wbMultiBlank,
  wbPassage,
  wbWordBank,
  wbWordForm,
  wbWordReorder,
} from './helpers';

export const HK2_PART2_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'wb-u18-p1',
    title: 'Unit 18 · Reading Ex 3: COOL CLOTHES FOR KIDS Catalogue',
    page: 236,
    imageAsset: 'wb-scene-u18-catalogue',
    content:
      '• Jeans ($20): These tight jeans look great with one of our colorful T-shirts. We have got them in blue. They are so cool.\n• T-shirt ($10): This T-shirt looks great with jeans. We have got lots of different colors: pink, blue, orange and green.\n• Hat ($10): This hat is so nice. You can wear it all day. We have got lots of different colors: white, blue, and green.',
  }),
  wbPassage({
    id: 'wb-u20-p1',
    title: 'Unit 20 · Reading Ex 1: Summer Park Scene (Look & Answer)',
    page: 259,
    imageAsset: 'wb-scene-u20-park',
    content:
      'Quan sát bức tranh màu sinh động công viên mùa hè với 9 bạn nhỏ được ghi tên rõ ràng (Mai, Nhi, Hoa, Lan, Tom, Nam, Bao, Jack, An) để trả lời đầy đủ 10 câu hỏi ở thì Hiện tại tiếp diễn (Present Continuous).',
  }),
];

export const HK2_PART2_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 16: WEATHER
  // =========================================================================
  // Phonetics Ex 1: 1-syllable vs 2-syllable words
  ...[
    { n: 1, w: 'slow', c: 0, s: '1 âm tiết (1-syllable)' },
    { n: 2, w: 'heavy', c: 1, s: '2 âm tiết (2-syllable)' },
    { n: 3, w: 'tall', c: 0, s: '1 âm tiết (1-syllable)' },
    { n: 4, w: 'happy', c: 1, s: '2 âm tiết (2-syllable)' },
    { n: 5, w: 'sweet', c: 0, s: '1 âm tiết (1-syllable)' },
    { n: 6, w: 'noble', c: 1, s: '2 âm tiết (2-syllable)' },
  ].map((item) =>
    wbMcq({
      id: `wb-u16-p1-${item.n}`,
      unitId: 'unit-16',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 1 (Syllables)',
      page: 209,
      num: item.n,
      instruction: 'Phân loại từ có 1 âm tiết hay 2 âm tiết.',
      questionText: `Từ "${item.w}" thuộc nhóm mấy âm tiết?`,
      options: ['1-syllable word (1 âm tiết)', '2-syllable word (2 âm tiết)'],
      correctIndex: item.c,
      explanationVi: `Từ "${item.w}" có ${item.s}.`,
      grammarPoint: 'Word Syllables',
    })
  ),

  // Phonetics Ex 2: Syllable Claps 👏 (normalized cloudy = 2 claps)
  ...[
    { n: 1, w: 'bookshop', c: 1, exp: 'book-shop → 👏👏 2 claps.' },
    { n: 2, w: 'water', c: 1, exp: 'wa-ter → 👏👏 2 claps.' },
    { n: 3, w: 'cake', c: 0, exp: 'cake → 👏 1 clap.' },
    { n: 4, w: 'sunny', c: 1, exp: 'sun-ny → 👏👏 2 claps.' },
    { n: 5, w: 'cloudy', c: 1, exp: 'clou-dy → 👏👏 2 claps.' },
    { n: 6, w: 'weather', c: 1, exp: 'wea-ther → 👏👏 2 claps.' },
    { n: 7, w: 'hot', c: 0, exp: 'hot → 👏 1 clap.' },
    { n: 8, w: 'cold', c: 0, exp: 'cold → 👏 1 clap.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u16-p2-${item.n}`,
      unitId: 'unit-16',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 2 (Claps 👏)',
      page: 209,
      num: item.n,
      instruction: 'Đếm số nhịp vỗ tay (âm tiết) khi đọc to từ sau.',
      questionText: `Từ "${item.w}" có mấy nhịp vỗ tay (claps)?`,
      options: ['👏 1 clap', '👏👏 2 claps', '👏👏👏 3 claps'],
      correctIndex: item.c,
      explanationVi: item.exp,
      grammarPoint: 'Syllable Claps',
    })
  ),

  // Phonetics Ex 3: Word Stress
  ...[
    { n: 1, w: 'rainbow /ˈreɪnbəʊ/', c: 0, exp: 'rainbow nhấn trọng âm vào âm tiết thứ 1.' },
    { n: 2, w: 'weather /ˈweðə/', c: 0, exp: 'weather nhấn trọng âm vào âm tiết thứ 1.' },
    { n: 3, w: 'today /təˈdeɪ/', c: 1, exp: 'today nhấn trọng âm vào âm tiết thứ 2 (/təˈdeɪ/).' },
    { n: 4, w: 'bookshop /ˈbʊkʃɒp/', c: 0, exp: 'bookshop nhấn trọng âm vào âm tiết thứ 1.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u16-p3-${item.n}`,
      unitId: 'unit-16',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 3 (Word Stress)',
      page: 209,
      num: item.n,
      instruction: 'Xác định trọng âm chính (stressed syllable) của từ sau.',
      questionText: `Từ "${item.w.split(' ')[0]}" nhấn trọng âm vào âm tiết thứ mấy?`,
      options: ['Âm tiết thứ 1 (1st syllable)', 'Âm tiết thứ 2 (2nd syllable)'],
      correctIndex: item.c,
      explanationVi: item.exp,
      grammarPoint: 'Word Stress',
    })
  ),

  // Vocab Ex 1: 6 Picture word completions
  ...[
    { n: 1, img: 'wb-chicken', tpl: 'C______', ans: 'CHICKEN', vi: 'thịt gà' },
    { n: 2, img: 'wb-bread', tpl: 'B____', ans: 'BREAD', vi: 'bánh mì' },
    { n: 3, img: 'wb-sunny', tpl: 'S____', ans: 'SUNNY', vi: 'có nắng' },
    { n: 4, img: 'wb-windy', tpl: 'W____', ans: 'WINDY', vi: 'có gió' },
    { n: 5, img: 'wb-rainy', tpl: 'R____', ans: 'RAINY', vi: 'có mưa' },
    { n: 6, img: 'wb-cloudy', tpl: 'C_____', ans: 'CLOUDY', vi: 'có mây' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-u16-v1-${item.n}`,
      unitId: 'unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 1',
      page: 210,
      num: item.n,
      instruction: 'Nhìn tranh màu và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Quan sát hình minh họa và điền từ (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Grammar Ex 1: was / were
  ...[
    { n: 1, q: 'What ______ the weather like in Ha Noi yesterday? - It was rainy.', ans: 'was', exp: 'the weather là danh từ không đếm được (số ít) → was.' },
    { n: 2, q: 'We ______ at the bakery yesterday afternoon.', ans: 'were', exp: 'Chủ ngữ "We" ở thì quá khứ đi với "were".' },
    { n: 3, q: 'It ______ sunny and warm last weekend.', ans: 'was', exp: 'Chủ ngữ "It" đi với "was".' },
    { n: 4, q: 'They ______ at the bookshop on Sunday.', ans: 'were', exp: 'Chủ ngữ "They" đi với "were".' },
  ].map((item) =>
    wbWordBank({
      id: `wb-u16-g1-${item.n}`,
      unitId: 'unit-16',
      part: 'grammar',
      exerciseLabel: 'Part 2 · Grammar · Ex 1',
      page: 211,
      num: item.n,
      instruction: 'Điền "was" hoặc "were" vào chỗ trống.',
      questionText: item.q,
      wordBank: ['was', 'were'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Past Simple Weather (was / were)',
    })
  ),

  // Reading Ex 3: Weather Word Bank Cloze (exact from p_212 / AK p.36)
  wbMultiBlank({
    id: 'wb-u16-r3-1',
    unitId: 'unit-16',
    part: 'reading',
    exerciseLabel: 'Part 2 · Reading · Ex 3',
    page: 213,
    num: 1,
    imageAsset: 'wb-sunny',
    instruction: 'Chọn 5 từ trong khung điền vào chỗ trống để hoàn thành đoạn văn về Thời tiết.',
    questionText: 'Fill in the blanks with the suitable words in the box:',
    segments: [
      'Weather (1) ',
      ' everywhere, and it can be very (2) ',
      ' to learn about! Sometimes the Sun (3) ',
      ' bright and warm outside; other times, it’s cloudy and rainy. When it’s cold outside, we must wear warm clothes like (4) ',
      ', hats, and mittens. We can also see beautiful rainbows after a rainstorm. It’s important to be aware of the (5) ',
      ' so we can dress and play appropriately.',
    ],
    blanks: [
      { answers: ['is'] },
      { answers: ['interesting'] },
      { answers: ['shines'] },
      { answers: ['jackets'] },
      { answers: ['weather'] },
    ],
    wordBank: ['weather', 'interesting', 'jackets', 'shines', 'is'],
    explanationVi: 'Thứ tự điền đúng: (1) is, (2) interesting, (3) shines, (4) jackets, (5) weather.',
  }),

  // Writing Ex 3: Word Reorder
  wbWordReorder({
    id: 'wb-u16-w3-1',
    unitId: 'unit-16',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 216,
    num: 1,
    tokens: ['What', 'was', 'the weather', 'like', 'in', 'Hoi An', 'last weekend?', '-', 'It', 'was', 'windy.'],
    answers: ['What was the weather like in Hoi An last weekend? - It was windy.'],
    explanationVi: 'What was the weather like in Hoi An last weekend? - It was windy.',
  }),
  wbWordReorder({
    id: 'wb-u16-w3-2',
    unitId: 'unit-16',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 216,
    num: 2,
    tokens: ['Do', 'you', 'want', 'to go', 'to', 'the', 'bakery?', '-', 'No,', 'I', "don't."],
    answers: ["Do you want to go to the bakery? - No, I don't."],
    explanationVi: "Do you want to go to the bakery? - No, I don't.",
  }),
  wbWordReorder({
    id: 'wb-u16-w3-3',
    unitId: 'unit-16',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 216,
    num: 3,
    tokens: ['I', 'like', 'sunny', 'and', 'windy', 'weather.'],
    answers: ['I like sunny and windy weather.'],
    explanationVi: 'I like sunny and windy weather.',
  }),

  // =========================================================================
  // UNIT 17: IN THE CITY
  // =========================================================================
  // Phonetics Ex 1: 1-syllable vs 2-syllable
  ...[
    { n: 1, w: 'home', c: 0, s: '1 âm tiết' },
    { n: 2, w: 'mother', c: 1, s: '2 âm tiết' },
    { n: 3, w: 'room', c: 0, s: '1 âm tiết' },
    { n: 4, w: 'story', c: 1, s: '2 âm tiết' },
  ].map((item) =>
    wbMcq({
      id: `wb-u17-p1-${item.n}`,
      unitId: 'unit-17',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 1 (Syllables)',
      page: 220,
      num: item.n,
      instruction: 'Phân loại từ có 1 âm tiết hay 2 âm tiết.',
      questionText: `Từ "${item.w}" thuộc nhóm mấy âm tiết?`,
      options: ['1-syllable word (1 âm tiết)', '2-syllable word (2 âm tiết)'],
      correctIndex: item.c,
      explanationVi: `Từ "${item.w}" có ${item.s}.`,
    })
  ),

  // Phonetics Ex 2: Syllable Claps 👏
  ...[
    { n: 1, w: 'road', c: 0, exp: 'road → 👏 1 clap.' },
    { n: 2, w: 'airport', c: 1, exp: 'air-port → 👏👏 2 claps.' },
    { n: 3, w: 'station', c: 1, exp: 'sta-tion → 👏👏 2 claps.' },
    { n: 4, w: 'signpost', c: 1, exp: 'sign-post → 👏👏 2 claps.' },
    { n: 5, w: 'vehicle', c: 2, exp: 've-hi-cle → 👏👏👏 3 claps.' },
    { n: 6, w: 'pavement', c: 1, exp: 'pave-ment → 👏👏 2 claps.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u17-p2-${item.n}`,
      unitId: 'unit-17',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 2 (Claps 👏)',
      page: 220,
      num: item.n,
      instruction: 'Đếm số nhịp vỗ tay (âm tiết) của từ sau.',
      questionText: `Từ "${item.w}" có mấy nhịp vỗ tay (claps)?`,
      options: ['👏 1 clap', '👏👏 2 claps', '👏👏👏 3 claps'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Phonetics Ex 3: Word Stress
  ...[
    { n: 1, w: 'city', c: 0, exp: 'city /ˈsɪti/ nhấn trọng âm âm tiết 1.' },
    { n: 2, w: 'apartment', c: 1, exp: 'apartment /əˈpɑːtmənt/ nhấn trọng âm âm tiết 2.' },
    { n: 3, w: 'supermarket', c: 0, exp: 'supermarket /ˈsuːpəmɑːrkɪt/ nhấn trọng âm âm tiết 1.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u17-p3-${item.n}`,
      unitId: 'unit-17',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 3 (Word Stress)',
      page: 220,
      num: item.n,
      instruction: 'Chọn vị trí trọng âm chính của từ sau.',
      questionText: `Từ "${item.w}" nhấn trọng âm vào âm tiết thứ mấy?`,
      options: ['Âm tiết thứ 1 (1st syllable)', 'Âm tiết thứ 2 (2nd syllable)'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Vocab Ex 1: 6 Picture word completions
  ...[
    { n: 1, img: 'wb-road', tpl: 'R___', ans: 'ROAD', vi: 'con đường' },
    { n: 2, img: 'wb-city', tpl: 'C___', ans: 'CITY', vi: 'thành phố' },
    { n: 3, img: 'wb-library', tpl: 'L______', ans: 'LIBRARY', vi: 'thư viện' },
    { n: 4, img: 'wb-campsite', tpl: 'C_______', ans: 'CAMPSITE', vi: 'khu cắm trại' },
    { n: 5, img: 'wb-shop', tpl: 'S___', ans: 'SHOP', vi: 'cửa hàng' },
    { n: 6, img: 'wb-village', tpl: 'V______', ans: 'VILLAGE', vi: 'ngôi làng' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-u17-v1-${item.n}`,
      unitId: 'unit-17',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 1',
      page: 221,
      num: item.n,
      instruction: 'Nhìn tranh màu và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Quan sát hình minh họa và điền từ (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Grammar Ex 4: Directions Error correction
  wbError({
    id: 'wb-u17-g4-1',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 223,
    num: 1,
    sentence: 'What can I get to the bookshop? - Go straight.',
    wrongToken: 'What',
    replacements: ['How'],
    correctedSentence: 'How can I get to the bookshop? - Go straight.',
    explanationVi: 'Hỏi chỉ đường dùng "How can I get to ...?" thay cho "What".',
  }),
  wbError({
    id: 'wb-u17-g4-2',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 223,
    num: 2,
    sentence: 'Goes straight and turn right.',
    wrongToken: 'Goes',
    replacements: ['Go'],
    correctedSentence: 'Go straight and turn right.',
    explanationVi: 'Câu mệnh lệnh chỉ đường bắt đầu bằng động từ nguyên thể "Go".',
  }),
  wbError({
    id: 'wb-u17-g4-3',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 223,
    num: 3,
    sentence: 'How can I gets to the supermarket?',
    wrongToken: 'gets',
    replacements: ['get'],
    correctedSentence: 'How can I get to the supermarket?',
    explanationVi: 'Sau động từ khuyết thiếu "can", động từ giữ nguyên thể "get".',
  }),

  // Writing Ex 3: Word Reorder
  wbWordReorder({
    id: 'wb-u17-w3-1',
    unitId: 'unit-17',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 226,
    num: 1,
    tokens: ['How', 'can', 'I', 'get', 'to', 'the', 'station?', '-', 'Go', 'straight', 'and', 'turn', 'right.'],
    answers: ['How can I get to the station? - Go straight and turn right.'],
    explanationVi: 'How can I get to the station? - Go straight and turn right.',
  }),
  wbWordReorder({
    id: 'wb-u17-w3-2',
    unitId: 'unit-17',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 226,
    num: 2,
    tokens: ['Go', 'straight', 'and', 'turn', 'right.', 'The', 'bakery', 'is', 'on', 'the', 'right.'],
    answers: ['Go straight and turn right. The bakery is on the right.'],
    explanationVi: 'Go straight and turn right. The bakery is on the right.',
  }),
  wbWordReorder({
    id: 'wb-u17-w3-3',
    unitId: 'unit-17',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 226,
    num: 3,
    tokens: ['There', 'is', 'a', 'bookshop', 'in', 'Hoa Binh Street.'],
    answers: ['There is a bookshop in Hoa Binh Street.'],
    explanationVi: 'There is a bookshop in Hoa Binh Street.',
  }),

  // =========================================================================
  // UNIT 18: AT THE SHOPPING CENTRE
  // =========================================================================
  // Phonetics Ex 2: Syllable Claps 👏 (1, 2, and 4 claps!)
  ...[
    { n: 1, w: 'shop', c: 0, exp: 'shop → 👏 1 clap.' },
    { n: 2, w: 'cashier', c: 1, exp: 'ca-shier → 👏👏 2 claps.' },
    { n: 3, w: 'trolley', c: 1, exp: 'trol-ley → 👏👏 2 claps.' },
    { n: 4, w: 'counter', c: 1, exp: 'coun-ter → 👏👏 2 claps.' },
    { n: 5, w: 'mall', c: 0, exp: 'mall → 👏 1 clap.' },
    { n: 6, w: 'checkout', c: 1, exp: 'check-out → 👏👏 2 claps.' },
    { n: 7, w: 'supermarket', c: 3, exp: 'su-per-mar-ket → 👏👏👏👏 4 claps.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u18-p2-${item.n}`,
      unitId: 'unit-18',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 2 (Claps 👏)',
      page: 230,
      num: item.n,
      instruction: 'Đếm số nhịp vỗ tay (âm tiết) của từ sau.',
      questionText: `Từ "${item.w}" có mấy nhịp vỗ tay (claps)?`,
      options: ['👏 1 clap', '👏👏 2 claps', '👏👏👏 3 claps', '👏👏👏👏 4 claps'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Phonetics Ex 3: Word Stress
  ...[
    { n: 1, w: 'thousand', c: 0, exp: 'thousand /ˈθaʊznd/ nhấn trọng âm âm tiết 1.' },
    { n: 2, w: 'behind', c: 1, exp: 'behind /bɪˈhaɪnd/ nhấn trọng âm âm tiết 2.' },
    { n: 3, w: 'between', c: 1, exp: 'between /bɪˈtwiːn/ nhấn trọng âm âm tiết 2.' },
    { n: 4, w: 'under', c: 0, exp: 'under /ˈʌndər/ nhấn trọng âm âm tiết 1.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u18-p3-${item.n}`,
      unitId: 'unit-18',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 3 (Word Stress)',
      page: 230,
      num: item.n,
      instruction: 'Chọn vị trí trọng âm chính của từ sau.',
      questionText: `Từ "${item.w}" nhấn trọng âm vào âm tiết thứ mấy?`,
      options: ['Âm tiết thứ 1 (1st syllable)', 'Âm tiết thứ 2 (2nd syllable)'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Vocab Ex 1: 6 Picture word completions
  ...[
    { n: 1, img: 'wb-gift', tpl: 'G___', ans: 'GIFT', vi: 'món quà' },
    { n: 2, img: 'wb-pet', tpl: 'P__', ans: 'PET', vi: 'thú cưng' },
    { n: 3, img: 'wb-ball', tpl: 'B___', ans: 'BALL', vi: 'quả bóng' },
    { n: 4, img: 'wb-doll', tpl: 'D___', ans: 'DOLL', vi: 'búp bê' },
    { n: 5, img: 'wb-icecream', tpl: 'I__ C____', ans: 'ICE CREAM', vi: 'que kem' },
    { n: 6, img: 'wb-bag', tpl: 'B__', ans: 'BAG', vi: 'túi / cặp sách' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-u18-v1-${item.n}`,
      unitId: 'unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 1',
      page: 231,
      num: item.n,
      instruction: 'Nhìn tranh màu và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Quan sát hình minh họa và điền từ (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Grammar Ex 1: How much vs How many (exact from p_232 / AK p.40)
  ...[
    { n: 4, q: '______ dolls does Anna have?', ans: 'How many', exp: 'dolls là danh từ đếm được số nhiều → How many.' },
    { n: 5, q: '______ sugar did Mary put into the coffee?', ans: 'How much', exp: 'sugar là danh từ không đếm được → How much.' },
    { n: 6, q: '______ bread left?', ans: 'How much', exp: 'bread là danh từ không đếm được → How much.' },
    { n: 7, q: '______ flowers in the vase?', ans: 'How many', exp: 'flowers đếm được số nhiều → How many.' },
    { n: 8, q: '______ bananas are there on the table?', ans: 'How many', exp: 'bananas đếm được số nhiều → How many.' },
    { n: 9, q: '______ eggs are there in the fridge?', ans: 'How many', exp: 'eggs đếm được số nhiều → How many.' },
    { n: 10, q: '______ does it cost?', ans: 'How much', exp: 'Hỏi giá tiền dùng "How much".' },
  ].map((item) =>
    wbWordBank({
      id: `wb-u18-g1-${item.n}`,
      unitId: 'unit-18',
      part: 'grammar',
      exerciseLabel: 'Part 2 · Grammar · Ex 1',
      page: 233,
      num: item.n,
      instruction: 'Chọn "How much" hoặc "How many" để hoàn thành câu hỏi.',
      questionText: item.q,
      wordBank: ['How much', 'How many'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'How much vs How many',
    })
  ),

  // Grammar Ex 2: MCQ (exact from p_232 / AK p.40)
  ...[
    { n: 1, q: "How much ______ the scarf? - It's 10,000 VND.", opts: ['is', 'are', 'do', 'does'], c: 0, exp: 'the scarf là số ít → How much is...' },
    { n: 2, q: "How ______ are the trousers? - They're 98,000 VND.", opts: ['more', 'old', 'much', 'many'], c: 2, exp: 'Hỏi giá tiền dùng "How much".' },
    { n: 3, q: 'How much is the blouse? - ______ 70,000 VND.', opts: ["They're", "It's", "He's", "She's"], c: 1, exp: 'the blouse là 1 đồ vật số ít → It\'s.' },
    { n: 4, q: "How much ______ the jeans? - They're 75,000 VND.", opts: ['were', 'is', 'are', 'do'], c: 2, exp: 'the jeans luôn ở dạng số nhiều → are.' },
    { n: 7, q: "How much is the skirt? - It's ______.", opts: ['nice', 'red', 'big', '60,000 VND'], c: 3, exp: 'Trả lời câu hỏi giá tiền (How much) bằng số tiền: 60,000 VND.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u18-g2-${item.n}`,
      unitId: 'unit-18',
      part: 'grammar',
      exerciseLabel: 'Part 2 · Grammar · Ex 2',
      page: 233,
      num: item.n,
      instruction: 'Khoanh tròn đáp án đúng (A, B, C hoặc D).',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex 3: COOL CLOTHES FOR KIDS Catalogue (exact from p_235 / AK p.40)
  ...[
    { n: 1, q: '1. How much are the jeans?', opts: ['$ 20', '$ 15', '$ 10'], c: 0, exp: 'Trong tờ rơi màu, quần jeans giá $20.' },
    { n: 2, q: '2. How many T-shirts can you buy for $ 30?', opts: ['one T-shirt', 'two T-shirts', 'three T-shirts'], c: 2, exp: 'Mỗi áo T-shirt giá $10 nên với $30 mua được 3 áo (three T-shirts) — lưu ý: sách in đáp án B nhưng $30 / $10 = 3 chiếc; hãy xem giá $10 × 3 = $30!' },
    { n: 3, q: '3. How much is one hat?', opts: ['$ 20', '$ 15', '$ 10'], c: 2, exp: 'Trong tờ rơi màu, mũ lưỡi trai (hat) giá $10.' },
    { n: 4, q: '4. Can you buy yellow jeans?', opts: ['Yes, I do.', "No, I can't.", 'Yes, I can.'], c: 1, exp: 'Quần jeans chỉ có màu xanh dương ("We have got them in blue") nên không mua được màu vàng: No, I can\'t.' },
    { n: 5, q: '5. How much are two hats?', opts: ['$ 20', '$ 15', '$ 10'], c: 0, exp: '1 chiếc mũ giá $10 → 2 chiếc mũ giá $20.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u18-r3-${item.n}`,
      unitId: 'unit-18',
      part: 'reading',
      exerciseLabel: 'Part 2 · Reading · Ex 3 (Clothes Catalogue)',
      page: 236,
      num: item.n,
      passageId: 'wb-u18-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc bảng giá tờ rơi màu "COOL CLOTHES FOR KIDS" ở bên trái và chọn đáp án đúng.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Writing Ex 3: Word Reorder
  wbWordReorder({
    id: 'wb-u18-w3-1',
    unitId: 'unit-18',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 238,
    num: 1,
    tokens: ['How', 'much', 'is', 'the', 'hat?', '-', "It's", 'fifty thousand VND.'],
    answers: ["How much is the hat? - It's fifty thousand VND."],
    explanationVi: "How much is the hat? - It's fifty thousand VND.",
  }),
  wbWordReorder({
    id: 'wb-u18-w3-2',
    unitId: 'unit-18',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 238,
    num: 2,
    tokens: ['Where', 'is', 'the', 'pet shop,', 'please?', '-', "It's", 'between', 'the', 'gift shop', 'and', 'the', 'sports center.'],
    answers: ["Where is the pet shop, please? - It's between the gift shop and the sports center."],
    explanationVi: "Where is the pet shop, please? - It's between the gift shop and the sports center.",
  }),
  wbWordReorder({
    id: 'wb-u18-w3-3',
    unitId: 'unit-18',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 238,
    num: 3,
    tokens: ['The', 'bakery', 'is', 'behind', 'the', 'bookshop.'],
    answers: ['The bakery is behind the bookshop.'],
    explanationVi: 'The bakery is behind the bookshop.',
  }),

  // =========================================================================
  // UNIT 19: THE ANIMAL WORLD
  // =========================================================================
  // Phonetics Ex 2: Syllable Claps 👏
  ...[
    { n: 1, w: 'lion', c: 1, exp: 'li-on → 👏👏 2 claps.' },
    { n: 2, w: 'tiger', c: 1, exp: 'ti-ger → 👏👏 2 claps.' },
    { n: 3, w: 'hippo', c: 1, exp: 'hip-po → 👏👏 2 claps.' },
    { n: 4, w: 'zoo', c: 0, exp: 'zoo → 👏 1 clap.' },
    { n: 5, w: 'octopus', c: 2, exp: 'oc-to-pus → 👏👏👏 3 claps.' },
    { n: 6, w: 'bear', c: 0, exp: 'bear → 👏 1 clap.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u19-p2-${item.n}`,
      unitId: 'unit-19',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 2 (Claps 👏)',
      page: 242,
      num: item.n,
      instruction: 'Đếm số nhịp vỗ tay (âm tiết) của tên con vật sau.',
      questionText: `Từ "${item.w}" có mấy nhịp vỗ tay (claps)?`,
      options: ['👏 1 clap', '👏👏 2 claps', '👏👏👏 3 claps'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Vocab Ex 1: 6 Picture word completions (exact from p_243 / AK p.42)
  ...[
    { n: 1, img: 'wb-lion', tpl: 'L___', ans: 'LION', vi: 'sư tử' },
    { n: 2, img: 'wb-hippo', tpl: 'H____', ans: 'HIPPO', vi: 'hà mã' },
    { n: 3, img: 'wb-giraffe', tpl: 'G______', ans: 'GIRAFFE', vi: 'hươu cao cổ' },
    { n: 4, img: 'wb-bird', tpl: 'B___', ans: 'BIRD', vi: 'con chim' },
    { n: 5, img: 'wb-peacock', tpl: 'P______', ans: 'PEACOCK', vi: 'con công' },
    { n: 6, img: 'wb-zoo', tpl: 'Z__', ans: 'ZOO', vi: 'sở thú' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-u19-v1-${item.n}`,
      unitId: 'unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 1',
      page: 244,
      num: item.n,
      instruction: 'Nhìn tranh màu và điền các chữ cái còn thiếu để hoàn thành tên động vật.',
      questionText: `Quan sát hình minh họa và điền từ (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex 2: Reorder letters
  ...[
    { n: 1, scr: 'A-L-N-M-I-A', ans: 'ANIMAL', vi: 'động vật' },
    { n: 2, scr: 'D-C-E-A-N', ans: 'DANCE', vi: 'nhảy múa' },
    { n: 3, scr: 'Q-I-K-L-Y-U-C', ans: 'QUICKLY', vi: 'nhanh chóng' },
    { n: 4, scr: 'R-R-O-A', ans: 'ROAR', vi: 'gầm rống' },
    { n: 5, scr: 'L-L-D-O-U-Y', ans: 'LOUDLY', vi: 'to tiếng' },
  ].map((item) =>
    wbLetterReorder({
      id: `wb-u19-v2-${item.n}`,
      unitId: 'unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 2',
      page: 244,
      num: item.n,
      scrambled: item.scr,
      answer: item.ans,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex 3: 8-pair Animal Picture to Description Matching (exact from p_243 & p_244 / AK p.42)
  wbMatch({
    id: 'wb-u19-v3-1',
    unitId: 'unit-19',
    part: 'vocabulary',
    exerciseLabel: 'Part 2 · Vocabulary · Ex 3 (Animal Riddles)',
    page: 244,
    num: 1,
    instruction: 'Nối 8 hình con vật màu sắc ở cột trái với đoạn mô tả đúng về con vật đó ở cột phải.',
    questionText: 'Match the animal to its corresponding description:',
    pairs: [
      {
        leftText: 'Con vật 1',
        leftImageAsset: 'wb-polarbear',
        rightLetter: 'C',
        rightText: 'I live in the Arctic. I have black skin and white fur.',
      },
      {
        leftText: 'Con vật 2',
        leftImageAsset: 'wb-penguin',
        rightLetter: 'D',
        rightText: "I'm black and white. I can't fly but I use my small wings to swim.",
      },
      {
        leftText: 'Con vật 3',
        leftImageAsset: 'wb-tiger',
        rightLetter: 'F',
        rightText: 'I have orange fur with black lines and I live in the jungle.',
      },
      {
        leftText: 'Con vật 4',
        leftImageAsset: 'wb-monkey',
        rightLetter: 'H',
        rightText: 'I live in hot countries, I have a long tail, and I climb trees. I like eating bananas.',
      },
      {
        leftText: 'Con vật 5',
        leftImageAsset: 'wb-snake',
        rightLetter: 'E',
        rightText: 'I have a long body and no legs. My bite can be poisonous.',
      },
      {
        leftText: 'Con vật 6',
        leftImageAsset: 'wb-lion',
        rightLetter: 'B',
        rightText: "I'm yellow. I eat other animals. I have a mane. I live in grassland.",
      },
      {
        leftText: 'Con vật 7',
        leftImageAsset: 'wb-bat',
        rightLetter: 'A',
        rightText: "I'm black. I eat fruit. I can fly and I live in trees. I give milk to my babies.",
      },
      {
        leftText: 'Con vật 8',
        leftImageAsset: 'wb-ostrich',
        rightLetter: 'G',
        rightText: "I'm from Africa. I'm very large. I'm a bird but I can't fly.",
      },
    ],
    explanationVi: 'Đáp án nối đúng: 1-c (Gấu Bắc Cực), 2-d (Chim cánh cụt), 3-f (Hổ), 4-h (Khỉ), 5-e (Rắn), 6-b (Sư tử), 7-a (Dơi), 8-g (Đà điểu).',
  }),

  // Grammar Ex 1: 6-pair Wh-word Matching (exact from p_244 / AK p.42)
  wbMatch({
    id: 'wb-u19-g1-1',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 1 (Wh-Words)',
    page: 245,
    num: 1,
    instruction: 'Nối 6 từ để hỏi (Wh-words) với chức năng sử dụng đúng.',
    questionText: 'Match the question words with their meanings:',
    pairs: [
      { leftText: '1. What', rightLetter: 'B', rightText: 'ask for information or to clarify something' },
      { leftText: '2. When', rightLetter: 'D', rightText: 'used to ask about a time or date' },
      { leftText: '3. Who', rightLetter: 'C', rightText: 'ask about a person' },
      { leftText: '4. Why', rightLetter: 'A', rightText: 'ask about a reason or cause' },
      { leftText: '5. Where', rightLetter: 'F', rightText: 'ask about a location or place' },
      { leftText: '6. How', rightLetter: 'E', rightText: 'ask about a process or method' },
    ],
    explanationVi: 'Đáp án nối đúng: 1-B, 2-D, 3-C, 4-A, 5-F, 6-E.',
  }),

  // Grammar Ex 2: MCQ (exact from p_244 / AK p.42)
  ...[
    { n: 1, q: 'What animal do you want to see? - I want ______ kangaroos.', opts: ['to see', 'see', 'saw', 'seeing'], c: 0, exp: 'Cấu trúc: want + to V (want to see).' },
    { n: 2, q: 'I like kangaroos because ______ fast.', opts: ['we are', 'it is', 'they are', 'he is'], c: 2, exp: 'kangaroos là số nhiều nên dùng "they are".' },
    { n: 3, q: 'What animal does she ______ to see? - She wants to see crocodiles.', opts: ['wants', 'wanted', 'wanting', 'want'], c: 3, exp: 'Sau trợ động từ "does", động từ giữ nguyên thể "want".' },
    { n: 4, q: 'I ______ like tigers because they are scary.', opts: ['am not', "don't", "doesn't", "aren't"], c: 1, exp: 'Phủ định động từ thường với chủ ngữ "I": don\'t like.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u19-g2-${item.n}`,
      unitId: 'unit-19',
      part: 'grammar',
      exerciseLabel: 'Part 2 · Grammar · Ex 2',
      page: 245,
      num: item.n,
      instruction: 'Khoanh tròn đáp án đúng (A, B, C hoặc D).',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Writing Ex 3: Word Reorder
  wbWordReorder({
    id: 'wb-u19-w3-1',
    unitId: 'unit-19',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 250,
    num: 1,
    tokens: ['The', 'birds', 'sing', 'merrily.'],
    answers: ['The birds sing merrily.'],
    explanationVi: 'The birds sing merrily. (Những chú chim hót líu lo vui vẻ.)',
  }),
  wbWordReorder({
    id: 'wb-u19-w3-2',
    unitId: 'unit-19',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 250,
    num: 2,
    tokens: ['Why', 'do', 'you', 'like', 'peacocks?', '-', 'Because', 'they', 'dance', 'beautifully.'],
    answers: ['Why do you like peacocks? - Because they dance beautifully.'],
    explanationVi: 'Why do you like peacocks? - Because they dance beautifully.',
  }),
  wbWordReorder({
    id: 'wb-u19-w3-3',
    unitId: 'unit-19',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 250,
    num: 3,
    tokens: ['The', 'lions', 'can', 'roar', 'loudly.'],
    answers: ['The lions can roar loudly.'],
    explanationVi: 'The lions can roar loudly.',
  }),

  // =========================================================================
  // UNIT 20: AT SUMMER CAMP
  // =========================================================================
  // Phonetics Ex 2: Syllable Claps 👏 (normalized email = 2 claps)
  ...[
    { n: 1, w: 'blood', c: 0, exp: 'blood → 👏 1 clap.' },
    { n: 2, w: 'carefully', c: 2, exp: 'care-ful-ly → 👏👏👏 3 claps.' },
    { n: 3, w: 'photo', c: 1, exp: 'pho-to → 👏👏 2 claps.' },
    { n: 4, w: 'family', c: 2, exp: 'fa-mi-ly → 👏👏👏 3 claps.' },
    { n: 5, w: 'beautiful', c: 2, exp: 'beau-ti-ful → 👏👏👏 3 claps.' },
    { n: 6, w: 'email', c: 1, exp: 'e-mail → 👏👏 2 claps.' },
  ].map((item) =>
    wbMcq({
      id: `wb-u20-p2-${item.n}`,
      unitId: 'unit-20',
      part: 'phonetics',
      exerciseLabel: 'Part 1 · Phonetics · Ex 2 (Claps 👏)',
      page: 254,
      num: item.n,
      instruction: 'Đếm số nhịp vỗ tay (âm tiết) của từ sau.',
      questionText: `Từ "${item.w}" có mấy nhịp vỗ tay (claps)?`,
      options: ['👏 1 clap', '👏👏 2 claps', '👏👏👏 3 claps'],
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Vocab Ex 1: 6 Picture word completions
  ...[
    { n: 1, img: 'wb-summer', tpl: 'S_____', ans: 'SUMMER', vi: 'mùa hè' },
    { n: 2, img: 'wb-campsite', tpl: 'C_______', ans: 'CAMPSITE', vi: 'khu cắm trại' },
    { n: 3, img: 'wb-photo', tpl: 'P____', ans: 'PHOTO', vi: 'bức ảnh' },
    { n: 4, img: 'wb-tent', tpl: 'T___', ans: 'TENT', vi: 'cái lều' },
    { n: 5, img: 'wb-sing', tpl: 'S___', ans: 'SING', vi: 'ca hát' },
    { n: 6, img: 'wb-email', tpl: 'E____', ans: 'EMAIL', vi: 'thư điện tử' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-u20-v1-${item.n}`,
      unitId: 'unit-20',
      part: 'vocabulary',
      exerciseLabel: 'Part 2 · Vocabulary · Ex 1',
      page: 255,
      num: item.n,
      instruction: 'Nhìn tranh màu và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Quan sát hình minh họa và điền từ (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Grammar Ex 1: Verb + ing spelling
  ...[
    { n: 1, base: 'swim', ans: 'swimming', exp: 'swim kết thúc 1 nguyên âm + 1 phụ âm → gấp đôi m: swimming.' },
    { n: 2, base: 'dance', ans: 'dancing', exp: 'dance kết thúc bằng -e câm → bỏ e thêm -ing: dancing.' },
    { n: 3, base: 'write', ans: 'writing', exp: 'write bỏ e thêm -ing → writing.' },
    { n: 4, base: 'run', ans: 'running', exp: 'run gấp đôi n thêm -ing → running.' },
    { n: 5, base: 'jog', ans: 'jogging', exp: 'jog gấp đôi g thêm -ing → jogging.' },
  ].map((item) =>
    wbWordForm({
      id: `wb-u20-g1-${item.n}`,
      unitId: 'unit-20',
      part: 'grammar',
      exerciseLabel: 'Part 2 · Grammar · Ex 1 (V-ing)',
      page: 256,
      num: item.n,
      instruction: 'Viết dạng V-ing đúng của động từ trong ngoặc.',
      questionText: `Viết dạng V-ing của động từ (${item.base}): ______`,
      baseWord: item.base,
      answers: [item.ans, item.ans.charAt(0).toUpperCase() + item.ans.slice(1)],
      explanationVi: item.exp,
      grammarPoint: 'Present Continuous (V-ing spelling)',
    })
  ),

  // Grammar Ex 4: Error Correction (exact from p_257 / AK p.45)
  wbError({
    id: 'wb-u20-g4-1',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 258,
    num: 1,
    sentence: "What are you doing on the campsite? - I'm playing card games with my friends.",
    wrongToken: 'on',
    replacements: ['at'],
    correctedSentence: "What are you doing at the campsite? - I'm playing card games with my friends.",
    explanationVi: 'Cụm từ đúng: at the campsite (tại khu cắm trại).',
  }),
  wbError({
    id: 'wb-u20-g4-2',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 258,
    num: 2,
    sentence: 'We are play tug of war at the campsite.',
    wrongToken: 'play',
    replacements: ['playing'],
    correctedSentence: 'We are playing tug of war at the campsite.',
    explanationVi: 'Thì Hiện tại tiếp diễn: are + V-ing → playing.',
  }),
  wbError({
    id: 'wb-u20-g4-3',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 258,
    num: 3,
    sentence: 'Mary and Lucy is singing songs and dancing around the campfire.',
    wrongToken: 'is',
    replacements: ['are'],
    correctedSentence: 'Mary and Lucy are singing songs and dancing around the campfire.',
    explanationVi: 'Mary and Lucy là 2 người (số nhiều) → dùng "are".',
  }),
  wbError({
    id: 'wb-u20-g4-8',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 258,
    num: 8,
    sentence: "What's Nam doing? - He's put up a tent.",
    wrongToken: 'put',
    replacements: ['putting'],
    correctedSentence: "What's Nam doing? - He's putting up a tent.",
    explanationVi: 'Thì Hiện tại tiếp diễn: He\'s putting up a tent.',
  }),
  wbError({
    id: 'wb-u20-g4-9',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2 · Grammar · Ex 4',
    page: 258,
    num: 9,
    sentence: "What do you doing? - I'm building a campfire.",
    wrongToken: 'do',
    replacements: ['are'],
    correctedSentence: "What are you doing? - I'm building a campfire.",
    explanationVi: 'Câu hỏi Hiện tại tiếp diễn dùng trợ động từ "are": What are you doing?',
  }),

  // Reading Ex 1: Summer Park Scene (ALL 10 exact Q&As from p_258 / AK p.45!)
  ...[
    { n: 1, q: '1. What is Lan doing?', ans: ['She is flying a kite.', "She's flying a kite."] },
    { n: 2, q: '2. What are Tom and Nam doing?', ans: ['They are playing soccer.', "They're playing soccer.", 'They are playing football.', "They're playing football."] },
    { n: 3, q: '3. What is Hoa doing?', ans: ['She is reading a book.', "She's reading a book."] },
    { n: 4, q: '4. What are Mai and Nhi doing?', ans: ['They are playing badminton.', "They're playing badminton."] },
    { n: 5, q: '5. What is An doing?', ans: ['He is skipping rope.', "He's skipping rope.", 'He is skipping.', "He's skipping."] },
    { n: 6, q: '6. Is Nhi making a kite?', ans: ["No, she isn't."] },
    { n: 7, q: '7. What is Bao doing?', ans: ['He is drawing a picture.', "He's drawing a picture.", 'He is painting a picture.', "He's painting a picture."] },
    { n: 8, q: '8. What is Jack doing?', ans: ['He is riding a bike.', "He's riding a bike."] },
    { n: 9, q: '9. Is Lan flying a kite?', ans: ['Yes, she is.'] },
    { n: 10, q: '10. Are they happy there?', ans: ['Yes, they are.'] },
  ].map((item) =>
    wbFillBlank({
      id: `wb-u20-r1-${item.n}`,
      unitId: 'unit-20',
      part: 'reading',
      exerciseLabel: 'Part 2 · Reading · Ex 1 (Summer Park Scene)',
      page: 259,
      num: item.n,
      passageId: 'wb-u20-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Quan sát tranh màu công viên mùa hè (bên trái) và viết câu trả lời hoàn chỉnh bằng Tiếng Anh.',
      questionText: item.q,
      answers: item.ans,
      explanationVi: `Đáp án theo tranh: ${item.ans[0]}`,
      grammarPoint: 'Present Continuous',
    })
  ),

  // Reading Ex 2: Ben's Dinner Word Bank Cloze (exact from p_258 / AK p.45)
  wbMultiBlank({
    id: 'wb-u20-r2-1',
    unitId: 'unit-20',
    part: 'reading',
    exerciseLabel: 'Part 2 · Reading · Ex 2',
    page: 259,
    num: 1,
    imageAsset: 'wb-dinner',
    instruction: 'Chọn 5 từ trong khung điền vào chỗ trống để hoàn thành đoạn hội thoại của Ben.',
    questionText: 'Read the text and fill in the blanks with the suitable words in the box:',
    segments: [
      'My name is Ben. This is our house. I am in the hall now. I am (1) ',
      ' to the kitchen. My mother is there. She is (2) ',
      ' dinner. But I am very hungry. So I want to eat some things before dinner.\n- Hi, mommy. Is dinner ready?\n- Hi, Ben. Yes, (3) ',
      ' is ready. What is Emma doing?\n- I don’t know.\n- Can you call her and your father for dinner?\nEmma is my sister. She is sleeping at the (4) ',
      '.\n- Emma! Are you still sleeping? Wake up! Dinner is ready.\n- Be quick, Emma, we are (5) ',
      ' for you.',
    ],
    blanks: [
      { answers: ['going'] },
      { answers: ['making'] },
      { answers: ['dinner'] },
      { answers: ['moment'] },
      { answers: ['waiting'] },
    ],
    wordBank: ['moment', 'making', 'waiting', 'dinner', 'going'],
    explanationVi: 'Thứ tự điền đúng: (1) going, (2) making, (3) dinner, (4) moment, (5) waiting.',
  }),

  // Writing Ex 3: Word Reorder
  wbWordReorder({
    id: 'wb-u20-w3-1',
    unitId: 'unit-20',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 262,
    num: 1,
    tokens: ['Linda', 'and', 'her friends', 'are', 'dancing', 'around', 'the', 'campfire.'],
    answers: ['Linda and her friends are dancing around the campfire.'],
    explanationVi: 'Linda and her friends are dancing around the campfire.',
  }),
  wbWordReorder({
    id: 'wb-u20-w3-2',
    unitId: 'unit-20',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 262,
    num: 2,
    tokens: ['What', 'are', 'they', 'doing?', '-', "They're", 'playing', 'tug of war.'],
    answers: ["What are they doing? - They're playing tug of war."],
    explanationVi: "What are they doing? - They're playing tug of war.",
  }),
  wbWordReorder({
    id: 'wb-u20-w3-3',
    unitId: 'unit-20',
    part: 'writing',
    exerciseLabel: 'Part 2 · Writing · Ex 3',
    page: 262,
    num: 3,
    tokens: ['She', 'likes', 'taking photos', 'at', 'the', 'campsite.'],
    answers: ['She likes taking photos at the campsite.'],
    explanationVi: 'She likes taking photos at the campsite.',
  }),

  // =========================================================================
  // REVIEW 4 (UNITS 16–20)
  // =========================================================================
  // Ex 1: Word Stress classification (1st vs 2nd syllable, exact from p_263 / AK p.47)
  ...[
    { n: 1, w: 'jacket', c: 0, s: 'âm tiết thứ 1 (/ˈdʒækɪt/)' },
    { n: 2, w: 'advice', c: 1, s: 'âm tiết thứ 2 (/ədˈvaɪs/)' },
    { n: 3, w: 'bamboo', c: 1, s: 'âm tiết thứ 2 (/bæmˈbuː/)' },
    { n: 4, w: 'handbag', c: 0, s: 'âm tiết thứ 1 (/ˈhændbæɡ/)' },
    { n: 5, w: 'hotel', c: 1, s: 'âm tiết thứ 2 (/həʊˈtel/)' },
    { n: 6, w: 'trousers', c: 0, s: 'âm tiết thứ 1 (/ˈtraʊzəz/)' },
    { n: 7, w: 'balloon', c: 1, s: 'âm tiết thứ 2 (/bəˈluːn/)' },
    { n: 8, w: 'sweater', c: 0, s: 'âm tiết thứ 1 (/ˈswetə/)' },
    { n: 9, w: 'mistake', c: 1, s: 'âm tiết thứ 2 (/mɪˈsteɪk/)' },
  ].map((item) =>
    wbMcq({
      id: `wb-r4-e1-${item.n}`,
      unitId: 'review-4',
      part: 'review',
      exerciseLabel: 'Review 4 · Exercise 1 (Word Stress)',
      page: 264,
      num: item.n,
      instruction: 'Xếp từ sau vào đúng nhóm trọng âm (Stress on the 1st / 2nd syllable).',
      questionText: `Từ "${item.w}" nhấn trọng âm vào âm tiết thứ mấy?`,
      options: ['Stress on the 1st syllable (Âm tiết 1)', 'Stress on the 2nd syllable (Âm tiết 2)'],
      correctIndex: item.c,
      explanationVi: `Từ "${item.w}" nhấn trọng âm ở ${item.s}.`,
      grammarPoint: 'Word Stress',
    })
  ),

  // Ex 2: 10-pair Clothes Picture Matching (exact from p_263 & p_264 / AK p.47)
  wbMatch({
    id: 'wb-r4-e2-1',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 2 (Clothes Matching)',
    page: 264,
    num: 1,
    instruction: 'Nối 10 hình trang phục đầy màu sắc với từ tiếng Anh tương ứng.',
    questionText: 'Match the words with the pictures:',
    pairs: [
      { leftText: 'Hình 1', leftImageAsset: 'wb-dress', rightLetter: 'C', rightText: 'dress' },
      { leftText: 'Hình 2', leftImageAsset: 'wb-coat', rightLetter: 'E', rightText: 'coat' },
      { leftText: 'Hình 3', leftImageAsset: 'wb-shoes', rightLetter: 'H', rightText: 'shoes' },
      { leftText: 'Hình 4', leftImageAsset: 'wb-tshirt', rightLetter: 'B', rightText: 'T-shirt' },
      { leftText: 'Hình 5', leftImageAsset: 'wb-skirt', rightLetter: 'D', rightText: 'skirt' },
      { leftText: 'Hình 6', leftImageAsset: 'wb-shorts', rightLetter: 'G', rightText: 'shorts' },
      { leftText: 'Hình 7', leftImageAsset: 'wb-socks', rightLetter: 'A', rightText: 'sock' },
      { leftText: 'Hình 8', leftImageAsset: 'wb-trousers', rightLetter: 'F', rightText: 'trousers' },
      { leftText: 'Hình 9', leftImageAsset: 'wb-scarf', rightLetter: 'I', rightText: 'scarf' },
      { leftText: 'Hình 10', leftImageAsset: 'wb-glasses', rightLetter: 'K', rightText: 'glasses' },
    ],
    explanationVi: 'Đáp án nối đúng: 1-c, 2-e, 3-h, 4-b, 5-d, 6-g, 7-a, 8-f, 9-i, 10-k.',
  }),

  // Ex 3: ALL 10 Animal Picture Word Completions (exact from p_264 / AK p.47)
  ...[
    { n: 1, img: 'wb-camel', tpl: 'C____', ans: 'CAMEL', vi: 'lạc đà' },
    { n: 2, img: 'wb-crocodile', tpl: 'C________', ans: 'CROCODILE', vi: 'cá sấu' },
    { n: 3, img: 'wb-dolphin', tpl: 'D______', ans: 'DOLPHIN', vi: 'cá heo' },
    { n: 4, img: 'wb-elephant', tpl: 'E_______', ans: 'ELEPHANT', vi: 'con voi' },
    { n: 5, img: 'wb-giraffe', tpl: 'G______', ans: 'GIRAFFE', vi: 'hươu cao cổ' },
    { n: 6, img: 'wb-horse', tpl: 'H____', ans: 'HORSE', vi: 'con ngựa' },
    { n: 7, img: 'wb-kangaroo', tpl: 'K_______', ans: 'KANGAROO', vi: 'chuột túi' },
    { n: 8, img: 'wb-monkey', tpl: 'M_____', ans: 'MONKEY', vi: 'con khỉ' },
    { n: 9, img: 'wb-octopus', tpl: 'O______', ans: 'OCTOPUS', vi: 'bạch tuộc' },
    { n: 10, img: 'wb-panda', tpl: 'P____', ans: 'PANDA', vi: 'gấu trúc' },
  ].map((item) =>
    wbFillLetters({
      id: `wb-r4-e3-${item.n}`,
      unitId: 'review-4',
      part: 'review',
      exerciseLabel: 'Review 4 · Exercise 3 (Animal Pictures)',
      page: 265,
      num: item.n,
      instruction: 'Nhìn tranh con vật màu sắc và điền chữ cái còn thiếu để hoàn thành tên con vật.',
      questionText: `Quan sát hình minh họa và điền tên con vật (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      imageAsset: item.img,
      explanationVi: `Từ đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Ex 4: MCQ (exact from p_265 / AK p.47)
  ...[
    { n: 1, q: 'The doll ______ seventy thousand VND.', opts: ['are', 'is', 'be', 'am'], c: 1, exp: 'The doll là số ít → is.' },
    { n: 2, q: 'How much is the ruler? - ______ eight thousand VND.', opts: ["They're", 'It is not', "It's", 'It'], c: 2, exp: 'the ruler là số ít → It\'s.' },
    { n: 3, q: 'There are many ______ in the shopping center.', opts: ['shops', 'shop', 'shopping', 'shopes'], c: 0, exp: 'Sau many dùng danh từ số nhiều: shops.' },
    { n: 4, q: 'I like ______ to the shopping center. There are many things here.', opts: ['go', 'goes', 'went', 'going'], c: 3, exp: 'Cấu trúc: like + V-ing (like going).' },
    { n: 7, q: "How ______ is the school bag? - It's two hundred thousand VND.", opts: ['many', 'old', 'much', 'long'], c: 2, exp: 'Hỏi giá tiền dùng "How much".' },
    { n: 8, q: "Excuse ______, where's the bookshop? - It's near the bakery.", opts: ['I', 'me', 'my', 'mine'], c: 1, exp: 'Cụm lịch sự: Excuse me (Xin lỗi cho tôi hỏi).' },
  ].map((item) =>
    wbMcq({
      id: `wb-r4-e4-${item.n}`,
      unitId: 'review-4',
      part: 'review',
      exerciseLabel: 'Review 4 · Exercise 4',
      page: 266,
      num: item.n,
      instruction: 'Khoanh tròn đáp án đúng (A, B, C hoặc D).',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.c,
      explanationVi: item.exp,
    })
  ),

  // Ex 5: ALL 10 Prepositions of Place with exact full-color SVG scenes (p_265 & p_266 / AK p.47)
  ...[
    { n: 1, img: 'wb-prep-bird-in-cage', q: 'The bird is ______ the cage.', ans: 'in', exp: 'Con chim đang ở bên trong lồng → in.' },
    { n: 2, img: 'wb-prep-dog-under-desk', q: 'The dog is sleeping ______ the desk.', ans: 'under', exp: 'Chú chó đang ngủ ở bên dưới bàn → under.' },
    { n: 3, img: 'wb-prep-wolf-behind-tree', q: 'The wolf is hiding ______ the tree.', ans: 'behind', exp: 'Con sói đang trốn phía sau cái cây → behind.' },
    { n: 4, img: 'wb-prep-dog-next-house', q: 'The dog is ______ its house.', ans: 'next to', exp: 'Chú chó đang đứng ngay bên cạnh chuồng của nó → next to.' },
    { n: 5, img: 'wb-prep-cat-in-box', q: 'The black cat is sitting ______ the box.', ans: 'in', exp: 'Chú mèo đen ngồi bên trong chiếc hộp → in.' },
    { n: 6, img: 'wb-prep-cat-on-desk', q: 'The cat is ______ the desk.', ans: 'on', exp: 'Chú mèo nằm ở trên mặt bàn → on.' },
    { n: 7, img: 'wb-prep-eggs-in-basket', q: 'The eggs are ______ the basket.', ans: 'in', exp: 'Những quả trứng nằm bên trong giỏ → in.' },
    { n: 8, img: 'wb-prep-ball-in-box', q: 'The ball is ______ the box.', ans: 'in', exp: 'Quả bóng nằm bên trong chiếc hộp → in.' },
    { n: 9, img: 'wb-prep-cat-on-armchair', q: 'The cat is ______ the armchair.', ans: 'on', exp: 'Chú mèo nằm trên ghế bành → on.' },
    { n: 10, img: 'wb-prep-kite-under-sofa', q: 'My kite is ______ the sofa.', ans: 'under', exp: 'Chiếc diều nằm ở dưới ghế sô-pha → under.' },
  ].map((item) =>
    wbWordBank({
      id: `wb-r4-e5-${item.n}`,
      unitId: 'review-4',
      part: 'review',
      exerciseLabel: 'Review 4 · Exercise 5 (Prepositions of Place)',
      page: 266,
      num: item.n,
      imageAsset: item.img,
      instruction: 'Quan sát hình minh họa màu và chọn giới từ chỉ vị trí đúng (on, under, in, next to, in front of, behind).',
      questionText: item.q,
      wordBank: ['in', 'on', 'under', 'next to', 'in front of', 'behind'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Prepositions of Place',
    })
  ),

  // Ex 6: 10-pair Action Picture-to-Sentence Matching (exact from p_267 / AK p.47)
  wbMatch({
    id: 'wb-r4-e6-1',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 6 (Action Matching)',
    page: 268,
    num: 1,
    instruction: 'Nối 10 hình minh họa màu về các hoạt động đang diễn ra với câu tiếng Anh mô tả đúng.',
    questionText: 'Match the sentences with the pictures:',
    pairs: [
      { leftText: 'Hình 1', leftImageAsset: 'wb-act-listen', rightLetter: 'D', rightText: "I'm listening to music." },
      { leftText: 'Hình 2', leftImageAsset: 'wb-act-piano', rightLetter: 'C', rightText: 'She is playing the piano.' },
      { leftText: 'Hình 3', leftImageAsset: 'wb-act-bike', rightLetter: 'B', rightText: 'He is riding a bike.' },
      { leftText: 'Hình 4', leftImageAsset: 'wb-act-draw', rightLetter: 'G', rightText: "I'm drawing a picture." },
      { leftText: 'Hình 5', leftImageAsset: 'wb-act-read', rightLetter: 'F', rightText: 'He is reading a book.' },
      { leftText: 'Hình 6', leftImageAsset: 'wb-act-cleanfloor', rightLetter: 'A', rightText: 'We are cleaning the floor.' },
      { leftText: 'Hình 7', leftImageAsset: 'wb-act-homework', rightLetter: 'H', rightText: 'She is doing her homework.' },
      { leftText: 'Hình 8', leftImageAsset: 'wb-act-watchtv', rightLetter: 'E', rightText: 'They are watching television now.' },
      { leftText: 'Hình 9', leftImageAsset: 'wb-act-dance', rightLetter: 'I', rightText: 'We are dancing.' },
      { leftText: 'Hình 10', leftImageAsset: 'wb-act-cook', rightLetter: 'K', rightText: 'She is cooking in the kitchen.' },
    ],
    explanationVi: 'Đáp án nối đúng: 1-d, 2-c, 3-b, 4-g, 5-f, 6-a, 7-h, 8-e, 9-i, 10-k.',
  }),

  // Ex 9: Present Continuous Verb Form (exact from p_269 / AK p.47)
  wbWordForm({
    id: 'wb-r4-e9-1',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 1,
    instruction: 'Chia động từ trong ngoặc ở thì Hiện tại tiếp diễn (am / is / are + V-ing).',
    questionText: 'She ______ (play) the guitar for her friends.',
    baseWord: 'play',
    answers: ['is playing', "'s playing"],
    explanationVi: 'Chủ ngữ "She" → is playing.',
  }),
  wbWordForm({
    id: 'wb-r4-e9-2',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 2,
    instruction: 'Chia động từ trong ngoặc ở thì Hiện tại tiếp diễn (am / is / are + V-ing).',
    questionText: 'The birds ______ (chirp) outside the window.',
    baseWord: 'chirp',
    answers: ['are chirping'],
    explanationVi: 'The birds là số nhiều → are chirping.',
  }),
  wbWordForm({
    id: 'wb-r4-e9-3',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 3,
    instruction: 'Chia động từ phủ định trong ngoặc ở thì Hiện tại tiếp diễn.',
    questionText: 'We ______ (not watch) our favorite TV show.',
    baseWord: 'not watch',
    answers: ["aren't watching", 'are not watching'],
    explanationVi: 'Phủ định với "We": aren\'t watching / are not watching.',
  }),
  wbMultiBlank({
    id: 'wb-r4-e9-4',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 4,
    instruction: 'Điền trợ động từ và dạng V-ing cho câu hỏi ở thì Hiện tại tiếp diễn (từ gốc: water).',
    questionText: '______ he ______ (water) the plants in the garden?',
    segments: ['', ' he ', ' the plants in the garden?'],
    blanks: [{ answers: ['Is'] }, { answers: ['watering'] }],
    explanationVi: 'Câu hỏi với "he": Is he watering...?',
  }),
  wbWordForm({
    id: 'wb-r4-e9-5',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 5,
    instruction: 'Chia động từ trong ngoặc ở thì Hiện tại tiếp diễn.',
    questionText: 'The construction workers ______ (build) a new house.',
    baseWord: 'build',
    answers: ['are building'],
    explanationVi: 'The construction workers là số nhiều → are building.',
  }),
  wbWordForm({
    id: 'wb-r4-e9-9',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 9,
    instruction: 'Chia động từ trong ngoặc ở thì Hiện tại tiếp diễn.',
    questionText: 'The baby ______ (sleep) peacefully in the crib.',
    baseWord: 'sleep',
    answers: ['is sleeping'],
    explanationVi: 'The baby là số ít → is sleeping.',
  }),
  wbMultiBlank({
    id: 'wb-r4-e9-10',
    unitId: 'review-4',
    part: 'review',
    exerciseLabel: 'Review 4 · Exercise 9 (Present Continuous)',
    page: 270,
    num: 10,
    instruction: 'Điền trợ động từ và dạng V-ing cho câu hỏi ở thì Hiện tại tiếp diễn (từ gốc: plan).',
    questionText: '______ you ______ (plan) your upcoming vacation?',
    segments: ['', ' you ', ' your upcoming vacation?'],
    blanks: [{ answers: ['Are'] }, { answers: ['planning'] }],
    explanationVi: 'Câu hỏi với "you": Are you planning...? (gấp đôi chữ n).',
  }),
];
