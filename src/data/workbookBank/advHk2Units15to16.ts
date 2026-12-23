import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { ADV_WORKBOOK_SOURCE_DOC } from './catalog';
import {
  wbColumnSort,
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbMatch,
  wbMcq,
  wbMultiBlank,
  wbPassage,
  wbTrueFalse,
  wbWordBank,
  wbWordForm,
  wbWordReorder,
} from './helpers';

const SRC = ADV_WORKBOOK_SOURCE_DOC;

export const ADV_HK2_U15_U16_PASSAGES: PassageItem[] = [
  // ================= UNIT 15 PASSAGES =================
  wbPassage({
    id: 'adv-u15-p1',
    title: 'Unit 15 – Reading Ex.1: My family loves sports and games',
    page: 69,
    imageAsset: 'wb-u15-play-tennis',
    sourceDocument: SRC,
    content:
      'Everyone in my family (1) _____ sports and games. My father plays table tennis (2) _____ Tuesdays and Fridays. My mother does (3) _____ every day. My sister goes (4) _____ at the weekend. My brother plays basketball on Monday afternoon. I go to (5) _____ sports centre on Saturdays.',
  }),
  wbPassage({
    id: 'adv-u15-p2',
    title: 'Unit 15 – Reading Ex.2: My friend, Julia',
    page: 70,
    imageAsset: 'wb-swim',
    sourceDocument: SRC,
    content:
      "Hi! This is my friend, Julia. She's nine years old. She's a student. After school, she helps her mother with the cooking. She does her homework at 8 p.m. She goes to the swimming pool every morning. On Sundays, she goes to the cinema to watch films with me. We have a lot of fun together.",
  }),
  wbPassage({
    id: 'adv-u15-p3',
    title: "Unit 15 – Reading Ex.3: Emma's weekend",
    page: 70,
    imageAsset: 'wb-u15-watch-films',
    sourceDocument: SRC,
    content:
      'Emma lives in the city centre. She visits her parents at the weekend. On Saturday morning, they go to the shopping centre. On Saturday afternoon, they go to the swimming pool. On Saturday evening, they have dinner at home. On Sunday morning, they go to the zoo. On Sunday afternoon, they watch a movie. On Sunday evening, she comes back to her flat. Emma is happy because she has a lovely time with her parents at the weekend.',
  }),

  // ================= UNIT 16 PASSAGES =================
  wbPassage({
    id: 'adv-u16-p1',
    title: 'Unit 16 – Reading Ex.1: Seasons in Ho Chi Minh City',
    page: 84,
    imageAsset: 'wb-u11-big-city',
    sourceDocument: SRC,
    content:
      "Hello! I'm Linh from Ho Chi Minh City in Viet Nam. There (1) _____ two seasons: dry season and rainy season. The dry season starts (2) _____ November to April. It's very hot and (3) _____. The rainy season starts from May to October. It's rainy and (4) _____, but it's still hot. I like going to the beach and (5) _____ some seafood during the dry season.",
  }),
  wbPassage({
    id: 'adv-u16-p2',
    title: "Unit 16 – Reading Ex.2: Cindy's family at the water park",
    page: 84,
    imageAsset: 'wb-u16-water-park',
    sourceDocument: SRC,
    content:
      "I'm Cindy. It's sunny today, so my family are at the water park. My father and brother are swimming. My mother, my sister and I are at the food stall. We want some sausages, bread, and apple juice. We're having a nice day.",
  }),
  wbPassage({
    id: 'adv-u16-p3',
    title: 'Unit 16 – Reading Ex.3: My friend, Pete',
    page: 85,
    imageAsset: 'wb-kite',
    sourceDocument: SRC,
    content:
      'This is my friend, Pete. He likes windy days. On these days, he goes to the park and flies a kite. Also, he can skateboard with his neighbours. Sometimes, he plays badminton with his sister. They have a lot of fun there.',
  }),
];

export const ADV_HK2_U15_U16_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 15: FAMILY'S WEEKENDS (tr. 63–74)
  // =========================================================================

  // --- PART 1. PHONETICS ---
  wbColumnSort({
    id: 'adv-u15-ph-1',
    unitId: 'unit-15',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 63,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các từ sau vào đúng cột âm /g/ hoặc âm /ʒ/ (Put the words into the correct columns).',
    questionText: 'Kéo hoặc chọn cột đúng cho 10 từ chứa âm /g/ và âm /ʒ/:',
    columns: [
      { id: 'col-g', title: 'Âm /g/', subtitle: 'go, girl...' },
      { id: 'col-zh', title: 'Âm /ʒ/', subtitle: 'vision, usual...' },
    ],
    items: [
      { text: 'go', correctColumnId: 'col-g', ipa: '/ɡəʊ/' },
      { text: 'vision', correctColumnId: 'col-zh', ipa: '/ˈvɪʒn/' },
      { text: 'girl', correctColumnId: 'col-g', ipa: '/ɡɜːl/' },
      { text: 'usual', correctColumnId: 'col-zh', ipa: '/ˈjuːʒuəl/' },
      { text: 'massage', correctColumnId: 'col-zh', ipa: '/ˈmæsɑːʒ/' },
      { text: 'gate', correctColumnId: 'col-g', ipa: '/ɡeɪt/' },
      { text: 'garage', correctColumnId: 'col-g', ipa: '/ˈɡærɑːʒ/' },
      { text: 'measure', correctColumnId: 'col-zh', ipa: '/ˈmeʒə/' },
      { text: 'gift', correctColumnId: 'col-g', ipa: '/ɡɪft/' },
      { text: 'casual', correctColumnId: 'col-zh', ipa: '/ˈkæʒuəl/' },
    ],
    explanationVi: 'Âm /g/: go, girl, gate, garage (chữ g đầu), gift. Âm /ʒ/: vision, usual, massage, measure, casual.',
    grammarPoint: 'Phonics: /g/ vs /ʒ/',
  }),

  // Part 1 Ex.2: Choose the word whose underlined part differs
  ...(
    [
      {
        n: 1,
        opts: ['televi[u]s[/u]ion', '[u]s[/u]ay', '[u]s[/u]ing', '[u]s[/u]ick'],
        ans: 0,
        exp: 'A. television phát âm là /ʒ/; các từ còn lại (say, sing, sick) phát âm là /s/.',
      },
      {
        n: 2,
        opts: ['[u]g[/u]ame', '[u]g[/u]rade', '[u]g[/u]et', 'oran[u]g[/u]e'],
        ans: 3,
        exp: 'D. orange phát âm là /dʒ/; các từ còn lại (game, grade, get) phát âm là /g/.',
      },
      {
        n: 3,
        opts: ['h[u]o[/u]me', 'sh[u]o[/u]p', '[u]o[/u]n', 'l[u]o[/u]t'],
        ans: 0,
        exp: 'A. home phát âm là /əʊ/; các từ còn lại (shop, on, lot) phát âm là /ɒ/.',
      },
      {
        n: 4,
        opts: ['c[u]i[/u]nema', 'fam[u]i[/u]ly', 'f[u]i[/u]lm', 's[u]i[/u]ster'],
        ans: 1,
        exp: 'B. family có chữ i phát âm nhẹ /ə/ (hoặc lược âm /ˈfæm(ə)li/); cinema, film, sister phát âm là /ɪ/.',
      },
      {
        n: 5,
        opts: ['[u]e[/u]vening', 'week[u]e[/u]nd', 't[u]e[/u]nnis', 'c[u]e[/u]ntre'],
        ans: 0,
        exp: 'A. evening phát âm là /iː/; các từ còn lại (weekend, tennis, centre) có chữ e gạch chân phát âm là /e/.',
      },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u15-ph-2-${item.n}`,
      unitId: 'unit-15',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: 64,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại (Choose the odd sound).',
      questionText: `Câu ${item.n}: Chọn từ có phần gạch chân phát âm khác:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Pronunciation Odd One Out',
    })
  ),

  // Part 1 Ex.3: Write words next to their phonetic transcription
  ...(
    [
      { n: 1, ipa: '/ɡəʊ/', ans: 'go', vi: 'đi' },
      { n: 2, ipa: '/ˈjəʊɡə/', ans: 'yoga', vi: 'môn yoga' },
      { n: 3, ipa: '/ˈtelɪvɪʒən/', ans: 'television', vi: 'ti vi' },
      { n: 4, ipa: '/ɡeɪm/', ans: 'game', vi: 'trò chơi' },
      { n: 5, ipa: '/ɡɪft/', ans: 'gift', vi: 'món quà' },
      { n: 6, ipa: '/ˈpleʒə/', ans: 'pleasure', vi: 'niềm vui thích' },
      { n: 7, ipa: '/ɡɒlf/', ans: 'golf', vi: 'môn đánh gôn' },
      { n: 8, ipa: '/ɡɪv/', ans: 'give', vi: 'đưa, tặng' },
      { n: 9, ipa: '/ˈvɪʒuəl/', ans: 'visual', vi: 'thuộc thị giác' },
      { n: 10, ipa: '/ɡəʊt/', ans: 'goat', vi: 'con dê' },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u15-ph-3-${item.n}`,
      unitId: 'unit-15',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 64,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Viết từ tiếng Anh tương ứng với phiên âm quốc tế (Write the word next to its phonetic transcription).',
      questionText: `Phiên âm: ${item.ipa}  →  Từ tiếng Anh là gì?`,
      answers: [item.ans],
      explanationVi: `${item.ipa} là phiên âm của từ "${item.ans}" (${item.vi}).`,
      grammarPoint: 'IPA Phonetic Transcription',
      tags: [item.ans],
    })
  ),

  // --- PART 2. I. VOCABULARY ---
  // Vocab Ex.1: Look at the pictures and fill in the blanks (12 items)
  ...(
    [
      { n: 1, tpl: 'T_N_I_', ans: 'TENNIS', img: 'wb-u15-play-tennis', vi: 'quần vợt' },
      { n: 2, tpl: 'S_O_TS _E_T_E', ans: 'SPORTS CENTRE', img: 'wb-u15-sports-centre', vi: 'trung tâm thể thao' },
      { n: 3, tpl: '_O_A', ans: 'YOGA', img: 'wb-u15-do-yoga', vi: 'môn yoga' },
      { n: 4, tpl: 'G_M', ans: 'GYM', img: 'wb-gym', vi: 'phòng tập thể dục' },
      { n: 5, tpl: 'T_LE_IS_O_', ans: 'TELEVISION', img: 'wb-u15-television', vi: 'ti vi' },
      { n: 6, tpl: 'S_O_P_N_', ans: 'SHOPPING', img: 'wb-shopping', vi: 'mua sắm' },
      { n: 7, tpl: 'C_N_M_', ans: 'CINEMA', img: 'wb-u15-cinema', vi: 'rạp chiếu phim' },
      { n: 8, tpl: 'M_A_', ans: 'MEAL', img: 'wb-dinner', vi: 'bữa ăn' },
      { n: 9, tpl: 'T_B_E T_N_I_', ans: 'TABLE TENNIS', img: '/assets/adv-hk2/u15-table-tennis.svg', vi: 'bóng bàn' },
      { n: 10, tpl: '_OO_', ans: 'COOK', img: 'wb-u15-cook-meals', vi: 'nấu ăn' },
      { n: 11, tpl: 'F_L_S', ans: 'FILMS', img: '/assets/adv-hk2/u15-films.svg', vi: 'phim ảnh' },
      { n: 12, tpl: 'S_IM_IN_ P__L', ans: 'SWIMMING POOL', img: 'wb-u15-swimming-pool', vi: 'hồ bơi' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u15-voc-1-${item.n}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.n <= 3 ? 64 : 65,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ (Look at the pictures and fill in the blanks).',
      questionText: `Hoàn thành từ theo tranh (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Đáp án đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex.2: Fill in the blanks with go, play, do, watch, cook (10 items)
  ...(
    [
      { n: 1, text: '_______ table tennis', ans: 'play', exp: 'play table tennis: chơi bóng bàn.' },
      { n: 2, text: '_______ yoga', ans: 'do', exp: 'do yoga: tập yoga.' },
      { n: 3, text: '_______ television', ans: 'watch', exp: 'watch television: xem ti vi.' },
      { n: 4, text: '_______ meals', ans: 'cook', exp: 'cook meals: nấu ăn / nấu các bữa ăn.' },
      { n: 5, text: '_______ to the gym', ans: 'go', exp: 'go to the gym: đi đến phòng tập thể dục.' },
      { n: 6, text: '_______ karate', ans: 'do', exp: 'do karate: tập võ karate.' },
      { n: 7, text: '_______ tennis', ans: 'play', exp: 'play tennis: chơi quần vợt.' },
      { n: 8, text: '_______ shopping', ans: 'go', exp: 'go shopping: đi mua sắm.' },
      { n: 9, text: '_______ films', ans: 'watch', exp: 'watch films: xem phim.' },
      { n: 10, text: '_______ to the sports centre', ans: 'go', exp: 'go to the sports centre: đi đến trung tâm thể thao.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u15-voc-2-${item.n}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
      page: 65,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Điền động từ thích hợp: go, play, do, watch, cook (Fill in the blanks with "go, play, do, watch, cook").',
      questionText: item.text,
      wordBank: ['go', 'play', 'do', 'watch', 'cook'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Weekend Activity Collocations',
    })
  ),

  // Vocab Ex.3: Match the words/phrases on the left with their meaning on the right
  wbMatch({
    id: 'adv-u15-voc-3',
    unitId: 'unit-15',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 66,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ/cụm từ ở cột A với định nghĩa tương ứng ở cột B (Match the words with their meanings).',
    questionText: 'Nối 10 từ vựng chủ đề hoạt động cuối tuần với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Meal', rightLetter: 'F', rightText: 'an occasion when people eat food' },
      { leftText: '2. Yoga', rightLetter: 'H', rightText: 'a set of physical and mental exercises, originally from India' },
      { leftText: '3. Television', rightLetter: 'B', rightText: 'an electronic device that receives television signals and displays them on a screen' },
      { leftText: '4. Shop', rightLetter: 'J', rightText: 'to buy things in shops' },
      { leftText: '5. Cinema', rightLetter: 'C', rightText: 'a theatre where people pay to watch films' },
      { leftText: '6. Gym', rightLetter: 'A', rightText: 'a place or club where you can go to exercise using machines, weights, and other equipment' },
      { leftText: '7. Table tennis', rightLetter: 'I', rightText: 'a game like tennis with bats and a small plastic ball on a table with a net across it' },
      { leftText: '8. Sports centre', rightLetter: 'E', rightText: 'a building where the public can go to play many different kinds of sports, swim, etc.' },
      { leftText: '9. Swimming pool', rightLetter: 'G', rightText: 'a large structure that is filled with water for swimming' },
      { leftText: '10. Tennis', rightLetter: 'D', rightText: 'a game played by two or four players on a rectangular court' },
    ],
    explanationVi: '1-F, 2-H, 3-B, 4-J, 5-C, 6-A, 7-I, 8-E, 9-G, 10-D.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, opts: ['gym', 'go', 'cinema', 'park'], ans: 1, p: 66, exp: 'go là động từ; gym, cinema, park đều là danh từ chỉ địa điểm.' },
      { n: 2, opts: ['cook', 'activity', 'play', 'watch'], ans: 1, p: 66, exp: 'activity là danh từ; cook, play, watch là động từ.' },
      { n: 3, opts: ['nice', 'film', 'television', 'meal'], ans: 0, p: 66, exp: 'nice là tính từ; film, television, meal là danh từ.' },
      { n: 4, opts: ['yoga', 'do', 'tennis', 'basketball'], ans: 1, p: 66, exp: 'do là động từ; yoga, tennis, basketball là môn thể thao.' },
      { n: 5, opts: ['shopping', 'swimming', 'evening', 'cooking'], ans: 2, p: 66, exp: 'evening là buổi trong ngày; shopping, swimming, cooking là hoạt động đuôi -ing.' },
      { n: 6, opts: ['family', 'father', 'mother', 'sister'], ans: 0, p: 66, exp: 'family là danh từ chung chỉ cả gia đình; father, mother, sister là từng thành viên.' },
      { n: 7, opts: ['pool', 'game', 'weekend', 'sport'], ans: 2, p: 67, exp: 'weekend chỉ thời gian (cuối tuần); pool, game, sport liên quan đến thể thao.' },
      { n: 8, opts: ['with', 'in', 'to', 'together'], ans: 3, p: 67, exp: 'together là trạng từ; with, in, to là giới từ.' },
      { n: 9, opts: ['Friday', 'today', 'Monday', 'Sunday'], ans: 1, p: 67, exp: 'today nghĩa là hôm nay; Friday, Monday, Sunday là các thứ trong tuần.' },
      { n: 10, opts: ['Where', 'When', 'What', 'on'], ans: 3, p: 67, exp: 'on là giới từ; Where, When, What là từ để hỏi (Wh-words).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u15-voc-4-${item.n}`,
      unitId: 'unit-15',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${item.n}: Chọn từ khác loại với ba từ còn lại:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Odd One Out',
    })
  ),

  // --- PART 2. II. GRAMMAR ---
  // Grammar Ex.1: Fill in the blanks with Where / When / What (10 items)
  ...(
    [
      { n: 1, q: '_______ does your aunt go to the shopping centre? – On Thursdays.', ans: 'When', exp: 'Câu trả lời chỉ thời gian (On Thursdays) → dùng When.' },
      { n: 2, q: '_______ do you do on Mondays?', ans: 'What', exp: 'Hỏi làm gì (What do you do...?) → dùng What.' },
      { n: 3, q: '_______ does your uncle go on Sundays? – He goes to the sports centre.', ans: 'Where', exp: 'Câu trả lời chỉ địa điểm (to the sports centre) → dùng Where.' },
      { n: 4, q: '_______ do you cook meals? – In the evening.', ans: 'When', exp: 'Câu trả lời chỉ thời điểm (In the evening) → dùng When.' },
      { n: 5, q: '_______ is your hobby?', ans: 'What', exp: 'Hỏi sở thích là gì → What is your hobby?' },
      { n: 6, q: '_______ is your mother’s birthday?', ans: 'When', exp: 'Hỏi ngày sinh nhật khi nào → When is your mother’s birthday?' },
      { n: 7, q: '_______ does she do yoga? – At home.', ans: 'Where', exp: 'Câu trả lời chỉ nơi chốn (At home) → dùng Where.' },
      { n: 8, q: '_______ does your brother go to the swimming pool? – On Fridays and Sundays.', ans: 'When', exp: 'Câu trả lời chỉ ngày (On Fridays and Sundays) → dùng When.' },
      { n: 9, q: '_______ sports do you like?', ans: 'What', exp: 'Hỏi thích môn thể thao nào → What sports do you like?' },
      { n: 10, q: '_______ do they play table tennis? – Every Tuesday afternoon.', ans: 'When', exp: 'Câu trả lời chỉ thời gian (Every Tuesday afternoon) → dùng When.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u15-gr-1-${item.n}`,
      unitId: 'unit-15',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: 67,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Điền từ để hỏi thích hợp: Where / When / What.',
      questionText: item.q,
      wordBank: ['Where', 'When', 'What'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Wh-questions (Where / When / What)',
    })
  ),

  // Grammar Ex.2: Fill in each blank with an appropriate word from the box (10 items)
  ...(
    [
      { n: 1, q: '_______ does he play tennis every afternoon?', ans: 'Where', p: 67, exp: 'Đã có "every afternoon" nên hỏi nơi chốn: Where does he play tennis...?' },
      { n: 2, q: 'Do you go _______ the swimming pool every morning?', ans: 'to', p: 67, exp: 'go to the swimming pool: đi đến hồ bơi.' },
      { n: 3, q: 'They go to the gym on _______.', ans: 'Sundays', p: 67, exp: 'on Sundays: vào các ngày Chủ nhật.' },
      { n: 4, q: 'He _______ to the cinema on Fridays.', ans: 'goes', p: 67, exp: 'Chủ ngữ số ít "He" → chia động từ "goes".' },
      { n: 5, q: '_______ does James go to the cinema? – On Saturdays.', ans: 'When', p: 67, exp: 'Câu trả lời "On Saturdays" chỉ thời gian → dùng When.' },
      { n: 6, q: 'When do you watch _______ with your family?', ans: 'television', p: 67, exp: 'watch television: xem ti vi.' },
      { n: 7, q: 'They play badminton _______ Thursdays.', ans: 'on', p: 67, exp: 'Trước các thứ trong tuần dùng giới từ "on".' },
      { n: 8, q: '_______ your father cook meals every day?', ans: 'Does', p: 68, exp: 'Câu hỏi Yes/No với chủ ngữ ngôi thứ ba số ít "your father" → dùng Does.' },
      { n: 9, q: 'We like having dinner _______.', ans: 'together', p: 68, exp: 'have dinner together: ăn tối cùng nhau.' },
      { n: 10, q: 'When does your older brother go to the _______ centre?', ans: 'sports', p: 68, exp: 'sports centre: trung tâm thể thao.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u15-gr-2-${item.n}`,
      unitId: 'unit-15',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn một từ thích hợp trong hộp để điền vào chỗ trống (Fill in each blank with a word from the box).',
      questionText: item.q,
      wordBank: ['When', 'Does', 'together', 'Where', 'Sundays', 'sports', 'to', 'on', 'goes', 'television'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Present Simple & Prepositions',
    })
  ),

  // Grammar Ex.3: Fill in the blanks with the correct form of the verbs in brackets (10 items)
  wbWordForm({
    id: 'adv-u15-gr-3-1',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'My grandmother (cook) _______ meals every day.',
    baseWord: 'cook',
    answers: ['cooks'],
    explanationVi: 'Chủ ngữ số ít "My grandmother" ở thì hiện tại đơn → cooks.',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-2',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'His father (not play) _______ tennis on Fridays.',
    baseWord: 'not play',
    answers: ["doesn't play", 'does not play'],
    explanationVi: 'Phủ định thì hiện tại đơn với chủ ngữ số ít "His father" → doesn\'t play / does not play.',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-3',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'My sister (go) _______ to the shopping centre at the weekend.',
    baseWord: 'go',
    answers: ['goes'],
    explanationVi: 'Chủ ngữ số ít "My sister" → go thêm -es thành goes.',
  }),
  wbMultiBlank({
    id: 'adv-u15-gr-3-4',
    unitId: 'unit-15',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc vào 2 chỗ trống.',
    questionText: 'What (do) ___ she do there? – She (do) ___ yoga.',
    segments: ['What (do) ', ' she do there? – She (do) ', ' yoga.'],
    blanks: [{ answers: ['does'] }, { answers: ['does'] }],
    explanationVi: 'Với chủ ngữ "she", trợ động từ là "does" và động từ chính "do" cũng chia thành "does".',
    grammarPoint: 'Present Simple with He/She',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-5',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'Where (be) _______ your mother on Thursdays?',
    baseWord: 'be',
    answers: ['is'],
    explanationVi: 'Chủ ngữ số ít "your mother" đi với động từ to be là "is".',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-6',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 6,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'We (watch) _______ TV in the evening.',
    baseWord: 'watch',
    answers: ['watch'],
    explanationVi: 'Chủ ngữ số nhiều "We" → giữ nguyên động từ "watch".',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-7',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 7,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'My children (go) _______ to the cinema on Sundays.',
    baseWord: 'go',
    answers: ['go'],
    explanationVi: 'Chủ ngữ số nhiều "My children" (các con của tôi) → giữ nguyên "go".',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-8',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 8,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'I (go) _______ shopping with my friends.',
    baseWord: 'go',
    answers: ['go'],
    explanationVi: 'Chủ ngữ "I" → giữ nguyên động từ "go".',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-9',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'Ben (stay) _______ at home on Fridays.',
    baseWord: 'stay',
    answers: ['stays'],
    explanationVi: 'Chủ ngữ số ít "Ben" → thêm -s thành "stays".',
  }),
  wbWordForm({
    id: 'adv-u15-gr-3-10',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 68,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc (Correct form of the verb).',
    questionText: 'My daughter likes (swim) _______.',
    baseWord: 'swim',
    answers: ['swimming'],
    explanationVi: 'Sau động từ "like" dùng V-ing: like swimming (gấp đôi phụ âm m).',
  }),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, p: 68, q: 'Do your friends go to the _______ centre on Sundays?', opts: ['sporting', 'sports', 'sport', 'sporty'], ans: 1, exp: 'Cụm từ cố định: sports centre (trung tâm thể thao).' },
      { n: 2, p: 68, q: '_______ do you do at home at the weekend?', opts: ['Who', 'When', 'Where', 'What'], ans: 3, exp: 'What do you do...? (Bạn làm gì...?).' },
      { n: 3, p: 68, q: 'We watch _______ at the cinema on Saturdays.', opts: ['stories', 'films', 'television', 'books'], ans: 1, exp: 'watch films at the cinema: xem phim ở rạp chiếu phim.' },
      { n: 4, p: 68, q: 'His mother goes to the _______ centre on Wednesdays.', opts: ['shopping', 'shop', 'shops', 'shopes'], ans: 0, exp: 'shopping centre: trung tâm mua sắm.' },
      { n: 5, p: 68, q: '_______ the evening, we have a nice meal together.', opts: ['About', 'In', 'On', 'At'], ans: 1, exp: 'In the evening: vào buổi tối.' },
      { n: 6, p: 68, q: 'John goes to the sports centre and _______ tennis on Thursdays.', opts: ['does', 'plays', 'cooks', 'watches'], ans: 1, exp: 'play tennis (chia số ít theo John → plays).' },
      { n: 7, p: 68, q: 'Where _______ you on Sundays?', opts: ['do', 'does', 'is', 'are'], ans: 3, exp: 'Không có động từ thường trong câu, chủ ngữ "you" → dùng to be "are".' },
      { n: 8, p: 69, q: 'What does she do on Mondays? – She does _______.', opts: ['films', 'tennis', 'yoga', 'television'], ans: 2, exp: 'do yoga: tập yoga.' },
      { n: 9, p: 69, q: 'Where does your sister _______ on Tuesdays? – To the swimming pool.', opts: ['stay', 'do', 'cook', 'go'], ans: 3, exp: 'Where does ... go? (Đi đâu?) trả lời "To the swimming pool".' },
      { n: 10, p: 69, q: 'What does _______ do there?', opts: ['he', 'you', 'they', 'we'], ans: 0, exp: 'Trợ động từ "does" đi với chủ ngữ ngôi thứ ba số ít "he".' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u15-gr-4-${item.n}`,
      unitId: 'unit-15',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu (Circle the correct answers).',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Unit 15 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u15-gr-5-1',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 1,
    sourceDocument: SRC,
    sentence: 'He plays football in Sundays.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'He plays football on Sundays.',
    explanationVi: 'Trước các thứ trong tuần (Sundays) phải dùng giới từ "on", không dùng "in".',
  }),
  wbError({
    id: 'adv-u15-gr-5-2',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 2,
    sourceDocument: SRC,
    sentence: 'My mother plays yoga every afternoon.',
    wrongToken: 'plays',
    replacements: ['does'],
    correctedSentence: 'My mother does yoga every afternoon.',
    explanationVi: 'Đi với "yoga" dùng động từ "do" → chia số ít là "does".',
  }),
  wbFillBlank({
    id: 'adv-u15-gr-5-3',
    unitId: 'unit-15',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 3,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai trong câu sau và viết lại câu hoàn chỉnh đúng ngữ pháp (Find and correct the mistake).',
    questionText: 'Câu sai: "When she goes to the gym?" → Viết lại câu đúng:',
    answers: ['When does she go to the gym?'],
    explanationVi: 'Câu hỏi thì hiện tại đơn phải mượn trợ động từ "does" và đưa động từ về nguyên mẫu: "When does she go to the gym?"',
    grammarPoint: 'Error Correction',
  }),
  wbError({
    id: 'adv-u15-gr-5-4',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 4,
    sourceDocument: SRC,
    sentence: "We aren't go to the swimming pool on Mondays.",
    wrongToken: "aren't",
    replacements: ["don't", 'do not'],
    correctedSentence: "We don't go to the swimming pool on Mondays.",
    explanationVi: 'Phủ định với động từ thường "go" và chủ ngữ "We" phải dùng "don\'t", không dùng "aren\'t".',
  }),
  wbError({
    id: 'adv-u15-gr-5-5',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 5,
    sourceDocument: SRC,
    sentence: 'What does him do on Saturdays?',
    wrongToken: 'him',
    replacements: ['he'],
    correctedSentence: 'What does he do on Saturdays?',
    explanationVi: 'Vị trí chủ ngữ phải dùng đại từ nhân xưng "he", không dùng tân ngữ "him".',
  }),
  wbError({
    id: 'adv-u15-gr-5-6',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Our father goes the sports centre every morning.',
    wrongToken: 'goes',
    replacements: ['goes to'],
    correctedSentence: 'Our father goes to the sports centre every morning.',
    explanationVi: 'Cấu trúc đi đến đâu phải có giới từ "to": goes to the sports centre.',
  }),
  wbError({
    id: 'adv-u15-gr-5-7',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 7,
    sourceDocument: SRC,
    sentence: 'I see television in the evening.',
    wrongToken: 'see',
    replacements: ['watch'],
    correctedSentence: 'I watch television in the evening.',
    explanationVi: 'Xem ti vi dùng "watch television", không dùng "see television".',
  }),
  wbError({
    id: 'adv-u15-gr-5-8',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 8,
    sourceDocument: SRC,
    sentence: 'We watch films on the cinema.',
    wrongToken: 'on',
    replacements: ['at'],
    correctedSentence: 'We watch films at the cinema.',
    explanationVi: 'Ở rạp chiếu phim dùng giới từ "at": at the cinema.',
  }),
  wbError({
    id: 'adv-u15-gr-5-9',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 9,
    sourceDocument: SRC,
    sentence: 'She goes to the gym and do yoga.',
    wrongToken: 'do',
    replacements: ['does'],
    correctedSentence: 'She goes to the gym and does yoga.',
    explanationVi: 'Hai động từ nối bằng "and" cùng chủ ngữ "She" đều phải chia số ít: goes ... and does.',
  }),
  wbError({
    id: 'adv-u15-gr-5-10',
    unitId: 'unit-15',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 69,
    num: 10,
    sourceDocument: SRC,
    sentence: 'Do you like shopping? – Yes, I am.',
    wrongToken: 'am',
    replacements: ['do'],
    correctedSentence: 'Do you like shopping? – Yes, I do.',
    explanationVi: 'Câu hỏi bắt đầu bằng "Do you...?" thì trả lời là "Yes, I do."',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['to love', 'loves', 'love', 'loving'], ans: 1, exp: '"Everyone" là chủ ngữ số ít → động từ chia "loves".' },
      { n: 2, opts: ['at', 'from', 'in', 'on'], ans: 3, exp: 'Trước các thứ trong tuần (Tuesdays and Fridays) dùng giới từ "on".' },
      { n: 3, opts: ['yoga', 'shop', 'films', 'television'], ans: 0, exp: 'do yoga: tập yoga.' },
      { n: 4, opts: ['swam', 'swims', 'swimming', 'swim'], ans: 2, exp: 'go swimming: đi bơi.' },
      { n: 5, opts: ['a', 'x', 'an', 'the'], ans: 3, exp: 'go to the sports centre: đi đến trung tâm thể thao.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u15-rd-1-${item.n}`,
      unitId: 'unit-15',
      part: 'reading',
      passageId: 'adv-u15-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: 70,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng cho mỗi chỗ trống (Read and choose).',
      questionText: `Chỗ trống (${item.n}) cần điền từ nào?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.2: True / False (5 items)
  ...(
    [
      { n: 1, st: "Julia's 19 years old.", isT: false, exp: 'Sai. Bài đọc ghi "She\'s nine years old" (9 tuổi, không phải 19).' },
      { n: 2, st: "She doesn't help her mother.", isT: false, exp: 'Sai. Bài đọc ghi "After school, she helps her mother with the cooking."' },
      { n: 3, st: 'She does her homework at 8.00 in the evening.', isT: true, exp: 'Đúng. Bài đọc ghi "She does her homework at 8 p.m." (8 giờ tối).' },
      { n: 4, st: 'She goes to the swimming pool every morning.', isT: true, exp: 'Đúng. Bài đọc ghi rõ "She goes to the swimming pool every morning."' },
      { n: 5, st: 'She goes to the cinema with her father.', isT: false, exp: 'Sai. Bạn ấy đi xem phim với người kể chuyện ("with me"), không phải với bố.' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u15-rd-2-${item.n}`,
      unitId: 'unit-15',
      part: 'reading',
      passageId: 'adv-u15-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 70,
      num: item.n,
      sourceDocument: SRC,
      statement: item.st,
      isTrue: item.isT,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.3: 3-option MCQ (5 items)
  ...(
    [
      { n: 1, p: 70, q: 'Where does Emma live? – She lives _______.', opts: ['in the village', 'in the city', 'in a town'], ans: 1, exp: 'Bài đọc ghi "Emma lives in the city centre."' },
      { n: 2, p: 71, q: 'When does she visit her parents?', opts: ['Every day', 'On weekdays', 'At the weekend'], ans: 2, exp: 'Bài đọc ghi "She visits her parents at the weekend."' },
      { n: 3, p: 71, q: 'They go to the swimming pool on _______.', opts: ['Saturday afternoon', 'Sunday afternoon', 'On Sunday morning'], ans: 0, exp: 'Bài đọc ghi "On Saturday afternoon, they go to the swimming pool."' },
      { n: 4, p: 71, q: 'Which sentence is TRUE?', opts: ['They go out for dinner.', 'They go to the zoo on Sunday morning.', 'She comes back to her flat on Sunday afternoon.'], ans: 1, exp: 'Bài đọc ghi "On Sunday morning, they go to the zoo."' },
      { n: 5, p: 71, q: 'Why is Emma happy?', opts: ['Because she has a flat.', "Because they don't live together.", 'Because they spend time together and have a nice weekend.'], ans: 2, exp: 'Bài đọc ghi "Emma is happy because she has a lovely time with her parents at the weekend."' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u15-rd-3-${item.n}`,
      unitId: 'unit-15',
      part: 'reading',
      passageId: 'adv-u15-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng (Read the passage and circle the correct answers).',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // --- PART 2. IV. WRITING ---
  // Writing Ex.1: Reorder to make complete sentences (5 items)
  ...(
    [
      {
        n: 1,
        tokens: ['What', 'does', 'your', 'mother', 'do', 'in', 'the', 'sports', 'centre', '?'],
        ans: ['What does your mother do in the sports centre?'],
        exp: 'What does your mother do in the sports centre? (Mẹ bạn làm gì ở trung tâm thể thao?)',
      },
      {
        n: 2,
        tokens: ['Does', 'your', 'father', 'play', 'table', 'tennis', 'on', 'Sundays', '?'],
        ans: ['Does your father play table tennis on Sundays?'],
        exp: 'Does your father play table tennis on Sundays? (Bố bạn có chơi bóng bàn vào các ngày Chủ nhật không?)',
      },
      {
        n: 3,
        tokens: ['When', 'does', 'Jake', 'watch', 'films', 'at', 'the', 'cinema', '?'],
        ans: ['When does Jake watch films at the cinema?'],
        exp: 'When does Jake watch films at the cinema? (Khi nào Jake xem phim ở rạp chiếu phim?)',
      },
      {
        n: 4,
        tokens: ['Where', 'does', 'she', 'do', 'yoga', '?'],
        ans: ['Where does she do yoga?'],
        exp: 'Where does she do yoga? (Cô ấy tập yoga ở đâu?)',
      },
      {
        n: 5,
        tokens: ['My', 'sister', 'cooks', 'meals', 'at', 'home', 'every', 'day', '.'],
        ans: ['My sister cooks meals at home every day.'],
        exp: 'My sister cooks meals at home every day. (Chị gái tôi nấu ăn ở nhà mỗi ngày.)',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u15-wr-1-${item.n}`,
      unitId: 'unit-15',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: 71,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: Complete the sentences based on given words (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'Where / your mother / go / Saturdays?  |  She / go / shopping centre.',
        qAns: ['Where does your mother go on Saturdays?'],
        aAns: ['She goes to the shopping centre.'],
        exp: 'Where does your mother go on Saturdays? – She goes to the shopping centre.',
      },
      {
        n: 2,
        prompt: 'Where / your sister / go / Fridays?  |  She / go / gym.',
        qAns: ['Where does your sister go on Fridays?'],
        aAns: ['She goes to the gym.'],
        exp: 'Where does your sister go on Fridays? – She goes to the gym.',
      },
      {
        n: 3,
        prompt: 'Where / your friend / go / Sundays?  |  He / go / sports centre.',
        qAns: ['Where does your friend go on Sundays?'],
        aAns: ['He goes to the sports centre.'],
        exp: 'Where does your friend go on Sundays? – He goes to the sports centre.',
      },
      {
        n: 4,
        prompt: 'Where / your brother / go / Thursdays?  |  He / go / cinema.',
        qAns: ['Where does your brother go on Thursdays?'],
        aAns: ['He goes to the cinema.'],
        exp: 'Where does your brother go on Thursdays? – He goes to the cinema.',
      },
      {
        n: 5,
        prompt: 'Where / your children / go / Mondays?  |  They / go / library.',
        qAns: ['Where do your children go on Mondays?'],
        aAns: ['They go to the library.'],
        exp: 'Where do your children go on Mondays? – They go to the library.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u15-wr-2-t1-${item.n}`,
      unitId: 'unit-15',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: 72,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời hoàn chỉnh dựa vào từ gợi ý (Ví dụ: Where does your brother go on Sundays? – He goes to the swimming pool.).',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [{ answers: [...item.qAns] }, { answers: [...item.aAns] }],
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Where does ... go?',
    })
  ),

  // Writing Ex.2 Task 2: What do/does ... do ...? (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'What / she / do / every evening?  |  She / cook / meals.',
        qAns: ['What does she do every evening?'],
        aAns: ['She cooks meals.'],
        exp: 'What does she do every evening? – She cooks meals.',
      },
      {
        n: 2,
        prompt: 'What / he / do / Sundays?  |  He / play / tennis.',
        qAns: ['What does he do on Sundays?'],
        aAns: ['He plays tennis.'],
        exp: 'What does he do on Sundays? – He plays tennis.',
      },
      {
        n: 3,
        prompt: 'What / they / do / weekend?  |  They / watch / films.',
        qAns: ['What do they do at the weekend?', 'What do they do on the weekend?'],
        aAns: ['They watch films.'],
        exp: 'What do they do at the weekend? – They watch films.',
      },
      {
        n: 4,
        prompt: 'What / your father / do / Saturdays?  |  He / play / table tennis.',
        qAns: ['What does your father do on Saturdays?'],
        aAns: ['He plays table tennis.'],
        exp: 'What does your father do on Saturdays? – He plays table tennis.',
      },
      {
        n: 5,
        prompt: 'What / your sister / do / Thursdays?  |  She / do / the shopping.',
        qAns: ['What does your sister do on Thursdays?'],
        aAns: ['She does the shopping.'],
        exp: 'What does your sister do on Thursdays? – She does the shopping.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u15-wr-2-t2-${item.n}`,
      unitId: 'unit-15',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: 73,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời hoàn chỉnh dựa vào từ gợi ý (Ví dụ: What do you do on Fridays? – I do yoga.).',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [{ answers: [...item.qAns] }, { answers: [...item.aAns] }],
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: What does ... do?',
    })
  ),

  // Writing Ex.2 Task 3: Look at the table and write questions & answers (5 items)
  ...(
    [
      {
        n: 1,
        info: 'Minh (nam) | Hoạt động: Swim | Thời gian: Saturdays',
        qAns: ['When does Minh swim?'],
        aAns: ['He swims on Saturdays.', 'Minh swims on Saturdays.'],
        exp: 'When does Minh swim? – He swims on Saturdays.',
      },
      {
        n: 2,
        info: 'Bao (nam) | Hoạt động: Watch films | Thời gian: Sundays',
        qAns: ['When does Bao watch films?'],
        aAns: ['He watches films on Sundays.', 'Bao watches films on Sundays.'],
        exp: 'When does Bao watch films? – He watches films on Sundays.',
      },
      {
        n: 3,
        info: 'Thao (nữ) | Hoạt động: Cook meals | Thời gian: every day',
        qAns: ['When does Thao cook meals?'],
        aAns: ['She cooks meals every day.', 'Thao cooks meals every day.'],
        exp: 'When does Thao cook meals? – She cooks meals every day.',
      },
      {
        n: 4,
        info: 'Hang (nữ) | Hoạt động: Do yoga | Thời gian: Wednesdays',
        qAns: ['When does Hang do yoga?'],
        aAns: ['She does yoga on Wednesdays.', 'Hang does yoga on Wednesdays.'],
        exp: 'When does Hang do yoga? – She does yoga on Wednesdays.',
      },
      {
        n: 5,
        info: 'Tuan (nam) | Hoạt động: Play tennis | Thời gian: Thursdays',
        qAns: ['When does Tuan play tennis?'],
        aAns: ['He plays tennis on Thursdays.', 'Tuan plays tennis on Thursdays.'],
        exp: 'When does Tuan play tennis? – He plays tennis on Thursdays.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u15-wr-2-t3-${item.n}`,
      unitId: 'unit-15',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 3 (Bổ trợ & Nâng cao)',
      page: 74,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng lịch hoạt động, viết câu hỏi với "When" và câu trả lời (Ví dụ: Han | Do yoga | Mondays → When does Han do yoga? – She does yoga on Mondays.).',
      questionText: `Thông tin bảng: ${item.info}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [{ answers: [...item.qAns] }, { answers: [...item.aAns] }],
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: When does ...?',
    })
  ),

  // =========================================================================
  // UNIT 16: WEATHER (tr. 77–89)
  // =========================================================================

  // --- PART 1. PHONETICS AND STRESS ---
  wbColumnSort({
    id: 'adv-u16-ph-1',
    unitId: 'unit-16',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 77,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các tính từ sau vào cột 1 âm tiết hoặc 2 âm tiết (Put the words into the correct columns).',
    questionText: 'Sắp xếp 10 tính từ sau vào đúng cột số âm tiết:',
    columns: [
      { id: 'col-1syl', title: '1-syllable adjectives', subtitle: 'Tính từ 1 âm tiết (hot, cold...)' },
      { id: 'col-2syl', title: '2-syllable adjectives', subtitle: 'Tính từ 2 âm tiết (sunny, windy...)' },
    ],
    items: [
      { text: 'sunny', correctColumnId: 'col-2syl', ipa: '/ˈsʌni/' },
      { text: 'hot', correctColumnId: 'col-1syl', ipa: '/hɒt/' },
      { text: 'windy', correctColumnId: 'col-2syl', ipa: '/ˈwɪndi/' },
      { text: 'cold', correctColumnId: 'col-1syl', ipa: '/kəʊld/' },
      { text: 'rainy', correctColumnId: 'col-2syl', ipa: '/ˈreɪni/' },
      { text: 'cool', correctColumnId: 'col-1syl', ipa: '/kuːl/' },
      { text: 'great', correctColumnId: 'col-1syl', ipa: '/ɡreɪt/' },
      { text: 'cloudy', correctColumnId: 'col-2syl', ipa: '/ˈklaʊdi/' },
      { text: 'nice', correctColumnId: 'col-1syl', ipa: '/naɪs/' },
      { text: 'happy', correctColumnId: 'col-2syl', ipa: '/ˈhæpi/' },
    ],
    explanationVi: '1 âm tiết: hot, cold, cool, great, nice. 2 âm tiết: sunny, windy, rainy, cloudy, happy.',
    grammarPoint: 'Syllables: 1-syllable vs 2-syllable adjectives',
  }),

  // Part 1 Ex.2: Odd sound MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['l[u]a[/u]st', 'p[u]a[/u]rk', 'w[u]a[/u]nt', 'm[u]a[/u]rket'], ans: 2, exp: 'C. want phát âm là /ɒ/; last, park, market phát âm là /ɑː/.' },
      { n: 2, opts: ['m[u]oo[/u]n', 'b[u]oo[/u]kshop', 'sch[u]oo[/u]l', 'f[u]oo[/u]d'], ans: 1, exp: 'B. bookshop phát âm là /ʊ/ ngắn; moon, school, food phát âm là /uː/ dài.' },
      { n: 3, opts: ['mo[u]th[/u]er', 'wea[u]th[/u]er', 'fa[u]th[/u]er', '[u]th[/u]under'], ans: 3, exp: 'D. thunder phát âm là /θ/; mother, weather, father phát âm là /ð/.' },
      { n: 4, opts: ['s[u]o[/u]me', 's[u]o[/u]n', 'sh[u]o[/u]p', 'l[u]o[/u]vely'], ans: 2, exp: 'C. shop phát âm là /ɒ/; some, son, lovely phát âm là /ʌ/.' },
      { n: 5, opts: ['c[u]e[/u]ntre', 'bak[u]e[/u]ry', 'y[u]e[/u]sterday', 'y[u]e[/u]s'], ans: 1, exp: 'B. bakery có chữ e phát âm là /ə/; centre, yesterday, yes phát âm là /e/.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u16-ph-2-${item.n}`,
      unitId: 'unit-16',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: 78,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với ba từ còn lại.',
      questionText: `Câu ${item.n}: Chọn từ có phần gạch chân phát âm khác:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Pronunciation Odd One Out',
    })
  ),

  // Part 1 Ex.3: Put a stress mark (') before the stressed syllable (10 items)
  ...(
    [
      { n: 1, w: 'sunny', ans: "'sunny", exp: "'sunny nhấn âm tiết thứ nhất." },
      { n: 2, w: 'weather', ans: "'weather", exp: "'weather nhấn âm tiết thứ nhất." },
      { n: 3, w: 'quiet', ans: "'quiet", exp: "'quiet nhấn âm tiết thứ nhất." },
      { n: 4, w: 'today', ans: "to'day", exp: "to'day nhấn âm tiết thứ hai." },
      { n: 5, w: 'centre', ans: "'centre", exp: "'centre nhấn âm tiết thứ nhất." },
      { n: 6, w: 'happy', ans: "'happy", exp: "'happy nhấn âm tiết thứ nhất." },
      { n: 7, w: 'water', ans: "'water", exp: "'water nhấn âm tiết thứ nhất." },
      { n: 8, w: 'homework', ans: "'homework", exp: "'homework nhấn âm tiết thứ nhất." },
      { n: 9, w: 'chicken', ans: "'chicken", exp: "'chicken nhấn âm tiết thứ nhất." },
      { n: 10, w: 'cloudy', ans: "'cloudy", exp: "'cloudy nhấn âm tiết thứ nhất." },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u16-ph-3-${item.n}`,
      unitId: 'unit-16',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 78,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: "Đặt dấu trọng âm (') trước âm tiết được nhấn mạnh (Ví dụ: 'sunny, to'day).",
      questionText: `Đánh dấu trọng âm cho từ: ${item.w}`,
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Word Stress (2-syllable words)',
      tags: [item.w],
    })
  ),

  // --- PART 2. I. VOCABULARY ---
  // Vocab Ex.1: Look at the pictures and fill in the blanks (12 items)
  ...(
    [
      { n: 1, p: 78, tpl: 'R_I_Y', ans: 'RAINY', img: 'wb-u16-rainy', vi: 'có mưa' },
      { n: 2, p: 78, tpl: 'CL_U_Y', ans: 'CLOUDY', img: 'wb-u16-cloudy', vi: 'có mây' },
      { n: 3, p: 78, tpl: '_U_N_', ans: 'SUNNY', img: 'wb-u16-sunny', vi: 'có nắng' },
      { n: 4, p: 79, tpl: 'P_R_', ans: 'PARK', img: 'wb-u12-park', vi: 'công viên' },
      { n: 5, p: 79, tpl: 'B__KS_O_', ans: 'BOOKSHOP', img: 'wb-u16-bookshop', vi: 'hiệu sách' },
      { n: 6, p: 79, tpl: 'F__D S_AL_S', ans: 'FOOD STALLS', img: 'wb-u16-food-stall', vi: 'quầy bán đồ ăn' },
      { n: 7, p: 79, tpl: 'S_P_RM_R_E_', ans: 'SUPERMARKET', img: 'wb-u16-supermarket', vi: 'siêu thị' },
      { n: 8, p: 79, tpl: 'W_N_Y', ans: 'WINDY', img: 'wb-u16-windy', vi: 'có gió' },
      { n: 9, p: 79, tpl: '_A_E_Y', ans: 'BAKERY', img: 'wb-u16-bakery', vi: 'tiệm bánh mì' },
      { n: 10, p: 79, tpl: 'W_T_R P_R_', ans: 'WATER PARK', img: 'wb-u16-water-park', vi: 'công viên nước' },
      { n: 11, p: 79, tpl: '_N_W_', ans: 'SNOWY', img: '/assets/adv-hk2/u16-snowy.svg', vi: 'có tuyết' },
      { n: 12, p: 79, tpl: '_T_R_Y', ans: 'STORMY', img: '/assets/adv-hk2/u16-stormy.svg', vi: 'có bão' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u16-voc-1-${item.n}`,
      unitId: 'unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Hoàn thành từ theo tranh (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Đáp án đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex.2: Look at the pictures and choose the correct answers (10 items)
  ...(
    [
      { n: 1, p: 79, img: 'wb-u16-sunny', opts: ['Sun', 'clouds', 'wind'], ans: 0, exp: 'Tranh vẽ mặt trời → A. Sun.' },
      { n: 2, p: 79, img: '/assets/adv-hk2/u16-stormy.svg', opts: ['rainy', 'stormy', 'foggy'], ans: 1, exp: 'Tranh vẽ trời mưa giông bão và sét → B. stormy.' },
      { n: 3, p: 79, img: 'wb-u16-water-park', opts: ['water park', 'zoo', 'gym'], ans: 0, exp: 'Tranh vẽ công viên nước có cầu trượt → A. water park.' },
      { n: 4, p: 79, img: 'wb-u16-food-stall', opts: ['shopping centre', 'book shop', 'food stall'], ans: 2, exp: 'Tranh vẽ quầy bán đồ ăn → C. food stall.' },
      { n: 5, p: 79, img: 'wb-u16-bakery', opts: ['bakery', 'kitchen', 'dining room'], ans: 0, exp: 'Tranh vẽ tiệm bánh → A. bakery.' },
      { n: 6, p: 79, img: 'wb-chicken', opts: ['chicken', 'bread', 'cakes'], ans: 0, exp: 'Tranh vẽ món gà → A. chicken.' },
      { n: 7, p: 80, img: 'wb-u16-rainy', opts: ['windy', 'sunny', 'rainy'], ans: 2, exp: 'Tranh vẽ đám mây đang mưa → C. rainy.' },
      { n: 8, p: 80, img: 'wb-u16-supermarket', opts: ['supermarket', 'bookshop', 'park'], ans: 0, exp: 'Tranh vẽ siêu thị → A. supermarket.' },
      { n: 9, p: 80, img: 'scene-playground', opts: ['sport centre', 'playground', 'food stall'], ans: 1, exp: 'Tranh vẽ sân chơi có xích đu và cầu trượt → B. playground.' },
      { n: 10, p: 80, img: '/assets/adv-hk2/u16-hot.svg', opts: ['windy', 'stormy', 'hot'], ans: 2, exp: 'Tranh vẽ cậu bé nóng nực đổ mồ hôi đang quạt → C. hot.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u16-voc-2-${item.n}`,
      unitId: 'unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và chọn đáp án đúng (Look at the pictures and choose the correct answers).',
      questionText: `Câu ${item.n}: Bức tranh minh họa từ nào sau đây?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Picture Vocabulary',
    })
  ),

  // Vocab Ex.3: Match words with meanings (10 pairs)
  wbMatch({
    id: 'adv-u16-voc-3',
    unitId: 'unit-16',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 80,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ/cụm từ ở cột A với định nghĩa tương ứng ở cột B.',
    questionText: 'Nối 10 từ vựng chủ đề thời tiết và địa điểm với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Weather', rightLetter: 'F', rightText: 'the state of the atmosphere with respect to wind, temperature, cloudiness, moisture, pressure, etc.' },
      { leftText: '2. Cloudy', rightLetter: 'D', rightText: 'to be covered with clouds' },
      { leftText: '3. Rainy', rightLetter: 'I', rightText: 'to rain a lot' },
      { leftText: '4. Sunny', rightLetter: 'A', rightText: 'full of sunshine' },
      { leftText: '5. Windy', rightLetter: 'J', rightText: 'with a lot of wind' },
      { leftText: '6. Food stall', rightLetter: 'G', rightText: 'a large table or a small shop with an open front from where they sell goods in a public place' },
      { leftText: '7. Bakery', rightLetter: 'C', rightText: 'a place where they make or sell bread and cakes' },
      { leftText: '8. Bookshop', rightLetter: 'E', rightText: 'a shop where they sell books' },
      { leftText: '9. Supermarket', rightLetter: 'H', rightText: 'a large store where people can buy many different foods and other goods.' },
      { leftText: '10. Water park', rightLetter: 'B', rightText: 'an outdoor area with swimming pools and equipment for activities involving water' },
    ],
    explanationVi: '1-F, 2-D, 3-I, 4-A, 5-J, 6-G, 7-C, 8-E, 9-H, 10-B.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, opts: ['rainy', 'sun', 'windy', 'cloudy'], ans: 1, exp: 'sun là danh từ; rainy, windy, cloudy là tính từ thời tiết.' },
      { n: 2, opts: ['supermarket', 'bakery', 'bookshop', 'buy'], ans: 3, exp: 'buy là động từ; supermarket, bakery, bookshop là địa điểm mua sắm.' },
      { n: 3, opts: ['wind', 'cloud', 'weather', 'fog'], ans: 2, exp: 'weather là danh từ chung chỉ thời tiết; wind, cloud, fog là hiện tượng cụ thể.' },
      { n: 4, opts: ['chicken', 'homework', 'bread', 'water'], ans: 1, exp: 'homework là bài tập về nhà; chicken, bread, water là đồ ăn thức uống.' },
      { n: 5, opts: ['some', 'nice', 'happy', 'great'], ans: 0, exp: 'some là từ chỉ định lượng; nice, happy, great là tính từ miêu tả.' },
      { n: 6, opts: ['buy', 'sell', 'today', 'want'], ans: 2, exp: 'today là trạng từ chỉ thời gian; buy, sell, want là động từ.' },
      { n: 7, opts: ['books', 'stall', 'food', 'fruit'], ans: 1, exp: 'stall là quầy hàng (địa điểm); books, food, fruit là hàng hóa được bán.' },
      { n: 8, opts: ['today', 'yesterday', 'time', 'tomorrow'], ans: 2, exp: 'time là danh từ chung (thời gian); today, yesterday, tomorrow chỉ các ngày cụ thể.' },
      { n: 9, opts: ['city', 'playground', 'zoo', 'park'], ans: 0, exp: 'city là thành phố lớn; playground, zoo, park là khu vui chơi cụ thể.' },
      { n: 10, opts: ['like', 'love', 'hate', 'lovely'], ans: 3, exp: 'lovely là tính từ; like, love, hate là động từ chỉ cảm xúc.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u16-voc-4-${item.n}`,
      unitId: 'unit-16',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: 81,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${item.n}: Chọn từ khác loại với ba từ còn lại:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Odd One Out',
    })
  ),

  // --- PART 2. II. GRAMMAR ---
  // Grammar Ex.1: Fill in the blank with is / are / am / was / were (10 items)
  ...(
    [
      { n: 1, q: 'What _______ the weather like today?', ans: 'is', exp: 'Hỏi thời tiết hôm nay (today) → dùng thì hiện tại đơn "is".' },
      { n: 2, q: 'It _______ sunny yesterday.', ans: 'was', exp: 'Có "yesterday" (hôm qua) + chủ ngữ "It" → dùng quá khứ "was".' },
      { n: 3, q: '_______ it cloudy in Ha Noi today?', ans: 'Is', exp: 'Câu hỏi hiện tại (today) với "it" → Is.' },
      { n: 4, q: 'It _______ not rainy today.', ans: 'is', exp: 'Thì hiện tại (today) với "It" → is.' },
      { n: 5, q: '_______ it hot yesterday afternoon?', ans: 'Was', exp: 'Câu hỏi quá khứ (yesterday afternoon) với "it" → Was.' },
      { n: 6, q: 'What _______ the weather like yesterday?', ans: 'was', exp: 'Hỏi thời tiết hôm qua (yesterday) → was.' },
      { n: 7, q: 'How _______ the weather in Nha Trang now?', ans: 'is', exp: 'Có "now" (hiện tại) + "the weather" số ít → is.' },
      { n: 8, q: 'We _______ doing our homework at the moment.', ans: 'are', exp: 'Hiện tại tiếp diễn với chủ ngữ "We" → are.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u16-gr-1-${item.n}`,
      unitId: 'unit-16',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: 81,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Điền động từ to be thích hợp: is / are / am / was / were.',
      questionText: item.q,
      wordBank: ['is', 'are', 'am', 'was', 'were'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'To be (Present vs Past)',
    })
  ),
  wbMultiBlank({
    id: 'adv-u16-gr-1-9',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
    page: 81,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Điền động từ to be thích hợp (is / are / am / was / were) vào 2 chỗ trống.',
    questionText: 'Because it ___ rainy yesterday, we ___ at home.',
    segments: ['Because it ', ' rainy yesterday, we ', ' at home.'],
    blanks: [{ answers: ['was'] }, { answers: ['were'] }],
    wordBank: ['is', 'are', 'am', 'was', 'were'],
    explanationVi: 'Có "yesterday" (quá khứ): "it" đi với "was", "we" đi với "were".',
    grammarPoint: 'Past Simple of To be (was / were)',
  }),
  wbWordBank({
    id: 'adv-u16-gr-1-10',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
    page: 81,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Điền động từ to be thích hợp: is / are / am / was / were.',
    questionText: 'I _______ at the bakery now.',
    wordBank: ['is', 'are', 'am', 'was', 'were'],
    answers: ['am'],
    explanationVi: 'Chủ ngữ "I" ở hiện tại (now) → dùng "am".',
    grammarPoint: 'To be (Present vs Past)',
  }),

  // Grammar Ex.2: Fill in the blank with a suitable word (10 items)
  ...(
    [
      { n: 1, p: 81, q: '_______ is the weather like in Da Nang today?', ans: ['What'], exp: 'What is the weather like ...? (Thời tiết ở ... như thế nào?)' },
      { n: 2, p: 81, q: 'Do you want to go to the water park _______ me?', ans: ['with'], exp: 'go ... with me: đi cùng với mình.' },
      { n: 3, p: 81, q: "It's sunny _______ Ho Chi Minh City.", ans: ['in'], exp: 'Trước tên thành phố dùng giới từ "in".' },
      { n: 4, p: 81, q: 'I _______ like cloudy days.', ans: ["don't", 'do not'], exp: 'I don\'t like cloudy days: Tôi không thích những ngày nhiều mây.' },
      { n: 5, p: 82, q: 'My children are _______ the food stall.', ans: ['at'], exp: 'at the food stall: ở quầy bán đồ ăn.' },
      { n: 6, p: 82, q: 'Where _______ your family go?', ans: ['do', 'does'], exp: 'Where do (hoặc does) your family go? (Đáp án sách: do).' },
      { n: 7, p: 82, q: 'What was the weather _______ yesterday?', ans: ['like'], exp: 'Cấu trúc hỏi thời tiết: What was the weather like ...?' },
      { n: 8, p: 82, q: 'It was stormy in Ha Noi _______ weekend.', ans: ['last'], exp: 'Thì quá khứ (was) → last weekend (cuối tuần trước).' },
      { n: 9, p: 82, q: 'Where _______ you last Sunday?', ans: ['were'], exp: 'Quá khứ (last Sunday) với chủ ngữ "you" → were.' },
      { n: 10, p: 82, q: 'We are at _______ shopping centre.', ans: ['the'], exp: 'at the shopping centre: ở trung tâm mua sắm.' },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u16-gr-2-${item.n}`,
      unitId: 'unit-16',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Điền một từ thích hợp vào chỗ trống (Fill in the blank with a suitable word).',
      questionText: item.q,
      answers: [...item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Unit 16 Sentence Patterns',
    })
  ),

  // Grammar Ex.3: Correct form of the verbs in brackets (10 items)
  wbWordForm({
    id: 'adv-u16-gr-3-1',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Do you want (go) _______ to the bookshop?',
    baseWord: 'go',
    answers: ['to go'],
    explanationVi: 'Cấu trúc want + to V: Do you want to go...?',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-2',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'We (be) _______ at the shopping centre yesterday.',
    baseWord: 'be',
    answers: ['were'],
    explanationVi: 'Quá khứ (yesterday) với chủ ngữ "We" → were.',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-3',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'My sister (do) _______ her homework now.',
    baseWord: 'do',
    answers: ['is doing'],
    explanationVi: 'Có "now" (hiện tại tiếp diễn) + chủ ngữ số ít "My sister" → is doing.',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-4',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: "Let's (go) _______ to the water park.",
    baseWord: 'go',
    answers: ['go'],
    explanationVi: 'Sau Let\'s dùng động từ nguyên mẫu không "to": Let\'s go.',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-5',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'It (be) _______ stormy today.',
    baseWord: 'be',
    answers: ['is'],
    explanationVi: 'Hiện tại (today) + chủ ngữ "It" → is.',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-6',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 6,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'How (be) _______ the weather in Hue last Saturday?',
    baseWord: 'be',
    answers: ['was'],
    explanationVi: 'Quá khứ (last Saturday) + "the weather" số ít → was.',
  }),
  wbWordForm({
    id: 'adv-u16-gr-3-7',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 7,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'It (not be) _______ rainy yesterday.',
    baseWord: 'not be',
    answers: ["wasn't", 'was not'],
    explanationVi: 'Phủ định quá khứ (yesterday) với "It" → wasn\'t / was not.',
  }),
  wbMultiBlank({
    id: 'adv-u16-gr-3-8',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 8,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc vào 2 chỗ trống.',
    questionText: '(be) ___ you in Sa Pa last weekend? – No, I (not be) ___.',
    segments: ['(be) ', ' you in Sa Pa last weekend? – No, I (not be) ', '.'],
    blanks: [{ answers: ['Were'] }, { answers: ["wasn't", 'was not'] }],
    explanationVi: 'Chủ ngữ "you" quá khứ dùng "Were"; trả lời phủ định với "I" dùng "wasn\'t".',
    grammarPoint: 'Past Simple of To be',
  }),
  wbMultiBlank({
    id: 'adv-u16-gr-3-9',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc vào 2 chỗ trống.',
    questionText: 'We (be) ___ at home because the weather (be) ___ bad yesterday afternoon.',
    segments: ['We (be) ', ' at home because the weather (be) ', ' bad yesterday afternoon.'],
    blanks: [{ answers: ['were'] }, { answers: ['was'] }],
    explanationVi: 'Quá khứ (yesterday afternoon): "We" đi với "were", "the weather" số ít đi với "was".',
    grammarPoint: 'Past Simple of To be',
  }),
  wbMultiBlank({
    id: 'adv-u16-gr-3-10',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 82,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc vào 2 chỗ trống.',
    questionText: 'Do you feel like (go) ___ to the bakery? – I want (buy) ___ some bread.',
    segments: ['Do you feel like (go) ', ' to the bakery? – I want (buy) ', ' some bread.'],
    blanks: [{ answers: ['going'] }, { answers: ['to buy'] }],
    explanationVi: 'Sau "feel like" dùng V-ing (going); sau "want" dùng to V (to buy).',
    grammarPoint: 'Verb Patterns (feel like V-ing / want to V)',
  }),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, p: 82, q: 'My friend _______ like rainy weather.', opts: ["isn't", "don't", "doesn't", "aren't"], ans: 2, exp: 'Phủ định với động từ thường "like" và chủ ngữ số ít "My friend" → doesn\'t.' },
      { n: 2, p: 82, q: 'Do you like _______ days?', opts: ['cloud', 'clouds', 'clouding', 'cloudy'], ans: 3, exp: 'Trước danh từ "days" cần tính từ "cloudy" (những ngày nhiều mây).' },
      { n: 3, p: 82, q: 'What _______ the weather like today?', opts: ['are', 'does', 'is', 'was'], ans: 2, exp: 'Hỏi thời tiết hôm nay (today) → What is the weather like today?' },
      { n: 4, p: 82, q: 'My mother wants _______ some bread.', opts: ['to buy', 'buy', 'buys', 'buying'], ans: 0, exp: 'Cấu trúc want + to V: wants to buy.' },
      { n: 5, p: 83, q: 'We _______ at the bakery now.', opts: ['is', 'were', 'are', 'being'], ans: 2, exp: 'Hiện tại (now) với chủ ngữ "We" → are.' },
      { n: 6, p: 83, q: 'It _______ sunny today.', opts: ["doesn't", "isn't", 'to be', "doesn't be"], ans: 1, exp: 'Phủ định với tính từ "sunny" dùng to be: It isn\'t sunny today.' },
      { n: 7, p: 83, q: '_______ you want to go to the food stall?', opts: ['Are', 'Does', 'Do', 'Were'], ans: 2, exp: 'Câu hỏi Yes/No với động từ thường "want" và chủ ngữ "you" → Do.' },
      { n: 8, p: 83, q: 'What is the weather _______ in Ha Noi today?', opts: ['likes', 'like', 'liking', 'to like'], ans: 1, exp: 'Mẫu câu cố định: What is the weather like ...?' },
      { n: 9, p: 83, q: "Let's _______ to the bookshop. I want to buy some books and comics.", opts: ['to go', 'goes', 'go', 'going'], ans: 2, exp: 'Sau Let\'s + V nguyên mẫu: Let\'s go.' },
      { n: 10, p: 83, q: 'Does he want to go to the bakery? – Yes, he _______.', opts: ['wants', 'is', 'was', 'does'], ans: 3, exp: 'Câu hỏi "Does he...?" → trả lời "Yes, he does."' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u16-gr-4-${item.n}`,
      unitId: 'unit-16',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Unit 16 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u16-gr-5-1',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 1,
    sourceDocument: SRC,
    sentence: 'How is the weather like today?',
    wrongToken: 'How',
    replacements: ['What'],
    correctedSentence: 'What is the weather like today?',
    explanationVi: 'Có "like" ở cuối nên phải dùng từ để hỏi "What" (What is the weather like today?), hoặc bỏ "like" nếu dùng "How".',
  }),
  wbError({
    id: 'adv-u16-gr-5-2',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Is it sun now?',
    wrongToken: 'sun',
    replacements: ['sunny'],
    correctedSentence: 'Is it sunny now?',
    explanationVi: 'Sau "Is it..." cần tính từ chỉ thời tiết "sunny", không dùng danh từ "sun".',
  }),
  wbError({
    id: 'adv-u16-gr-5-3',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 3,
    sourceDocument: SRC,
    sentence: 'We not like rainy days.',
    wrongToken: 'not',
    replacements: ["don't", 'do not'],
    correctedSentence: "We don't like rainy days.",
    explanationVi: 'Phủ định với động từ thường "like" cần mượn trợ động từ: "don\'t" / "do not".',
  }),
  wbError({
    id: 'adv-u16-gr-5-4',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Are you want to go to the water park?',
    wrongToken: 'Are',
    replacements: ['Do'],
    correctedSentence: 'Do you want to go to the water park?',
    explanationVi: 'Câu hỏi với động từ thường "want" dùng trợ động từ "Do", không dùng "Are".',
  }),
  wbError({
    id: 'adv-u16-gr-5-5',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 5,
    sourceDocument: SRC,
    sentence: "Let's going to the zoo.",
    wrongToken: 'going',
    replacements: ['go'],
    correctedSentence: "Let's go to the zoo.",
    explanationVi: 'Sau Let\'s dùng động từ nguyên mẫu "go".',
  }),
  wbError({
    id: 'adv-u16-gr-5-6',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 6,
    sourceDocument: SRC,
    sentence: 'It is windy yesterday.',
    wrongToken: 'is',
    replacements: ['was'],
    correctedSentence: 'It was windy yesterday.',
    explanationVi: 'Có trạng từ quá khứ "yesterday" → đổi "is" thành "was".',
  }),
  wbFillBlank({
    id: 'adv-u16-gr-5-7',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 7,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai về trật tự từ trong câu sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "We have a shopping day happy." → Viết lại câu đúng:',
    answers: ['We have a happy shopping day.'],
    explanationVi: 'Tính từ "happy" phải đứng trước cụm danh từ "shopping day": "We have a happy shopping day."',
    grammarPoint: 'Error Correction (Adjective Order)',
  }),
  wbError({
    id: 'adv-u16-gr-5-8',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 8,
    sourceDocument: SRC,
    sentence: 'What do you want buy?',
    wrongToken: 'buy',
    replacements: ['to buy'],
    correctedSentence: 'What do you want to buy?',
    explanationVi: 'Sau "want" phải dùng "to + V": want to buy.',
  }),
  wbFillBlank({
    id: 'adv-u16-gr-5-9',
    unitId: 'unit-16',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 9,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai trong câu hỏi sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "Where you were last summer?" → Viết lại câu đúng:',
    answers: ['Where were you last summer?'],
    explanationVi: 'Trong câu hỏi với to be, phải đảo "were" lên trước chủ ngữ "you": "Where were you last summer?"',
    grammarPoint: 'Error Correction (Question Word Order)',
  }),
  wbError({
    id: 'adv-u16-gr-5-10',
    unitId: 'unit-16',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 83,
    num: 10,
    sourceDocument: SRC,
    sentence: "It's was cloudy in Sa Pa yesterday.",
    wrongToken: "It's",
    replacements: ['It'],
    correctedSentence: 'It was cloudy in Sa Pa yesterday.',
    explanationVi: 'Đã có động từ to be quá khứ "was" nên không dùng "It\'s" (It is), sửa thành "It".',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['be', 'was', 'are', 'is'], ans: 2, exp: '"two seasons" là số nhiều ở hiện tại → There are.' },
      { n: 2, opts: ['from', 'in', 'on', 'at'], ans: 0, exp: 'Cấu trúc from ... to ... (từ tháng 11 đến tháng 4).' },
      { n: 3, opts: ['sunlight', 'sunshine', 'sun', 'sunny'], ans: 3, exp: 'Song song với tính từ "hot" → dùng tính từ "sunny".' },
      { n: 4, opts: ['storming', 'stormy', 'storm', 'storms'], ans: 1, exp: 'Song song với tính từ "rainy" → dùng tính từ "stormy".' },
      { n: 5, opts: ['eatting', 'eats', 'eat', 'eating'], ans: 3, exp: 'Sau "like going ... and ..." dùng V-ing → eating.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u16-rd-1-${item.n}`,
      unitId: 'unit-16',
      part: 'reading',
      passageId: 'adv-u16-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: 84,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: `Chỗ trống (${item.n}) cần điền từ nào?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.2: True / False (5 items)
  ...(
    [
      { n: 1, st: "It's not sunny today.", isT: false, exp: 'Sai. Bài đọc ghi "It\'s sunny today".' },
      { n: 2, st: "Cindy's family was at the water park yesterday.", isT: false, exp: 'Sai. Gia đình Cindy đang ở công viên nước hôm nay ("today"), không phải hôm qua.' },
      { n: 3, st: 'Her brother is swimming.', isT: true, exp: 'Đúng. Bài đọc ghi "My father and brother are swimming."' },
      { n: 4, st: 'Her sister is at the food stall.', isT: true, exp: 'Đúng. Bài đọc ghi "My mother, my sister and I are at the food stall."' },
      { n: 5, st: 'They want to sell some sausages.', isT: false, exp: 'Sai. Họ muốn mua/ăn xúc xích ("We want some sausages..."), không phải bán.' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u16-rd-2-${item.n}`,
      unitId: 'unit-16',
      part: 'reading',
      passageId: 'adv-u16-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 84,
      num: item.n,
      sourceDocument: SRC,
      statement: item.st,
      isTrue: item.isT,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.3: Read and answer the questions (5 items)
  ...(
    [
      { n: 1, q: 'Does Pete like windy days?', ans: ['Yes, he does.'], exp: 'Bài đọc ghi "He likes windy days." → Yes, he does.' },
      { n: 2, q: 'Where does he go on windy days?', ans: ['On windy days, he goes to the park.', 'He goes to the park.', 'He goes to the park on windy days.'], exp: 'Bài đọc ghi "On these days, he goes to the park..."' },
      { n: 3, q: 'What can he do at the park?', ans: ['He can fly a kite, skateboard, and play badminton.', 'He can fly a kite, skateboard and play badminton.'], exp: 'Ở công viên bạn ấy có thể thả diều, trượt ván và chơi cầu lông.' },
      { n: 4, q: 'Who does Pete skateboard with?', ans: ['He skateboards with his neighbours.', 'He can skateboard with his neighbours.', 'With his neighbours.'], exp: 'Bài đọc ghi "he can skateboard with his neighbours."' },
      { n: 5, q: 'What sports does he play with his sister?', ans: ['He plays badminton with his sister.', 'Badminton.', 'He plays badminton.'], exp: 'Bài đọc ghi "Sometimes, he plays badminton with his sister."' },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u16-rd-3-${item.n}`,
      unitId: 'unit-16',
      part: 'reading',
      passageId: 'adv-u16-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: 85,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và viết câu trả lời đầy đủ cho câu hỏi (Read and answer the questions).',
      questionText: item.q,
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // --- PART 2. IV. WRITING ---
  // Writing Ex.1: Reorder to make complete sentences (5 items)
  ...(
    [
      {
        n: 1,
        tokens: ['My', 'family', 'want', 'to', 'go', 'to', 'the', 'food', 'stall', 'and', 'have', 'dinner', 'there', '.'],
        ans: ['My family want to go to the food stall and have dinner there.'],
        exp: 'My family want to go to the food stall and have dinner there.',
      },
      {
        n: 2,
        tokens: ['What', 'was', 'the', 'weather', 'like', 'in', 'Da Nang', 'last', 'Sunday', '?'],
        ans: ['What was the weather like in Da Nang last Sunday?'],
        exp: 'What was the weather like in Da Nang last Sunday?',
      },
      {
        n: 3,
        tokens: ['I', 'want', 'to', 'buy', 'some', 'new', 'books', 'at', 'the', 'bookshop', '.'],
        ans: ['I want to buy some new books at the bookshop.'],
        exp: 'I want to buy some new books at the bookshop.',
      },
      {
        n: 4,
        tokens: ['My', 'sister', "doesn't", 'like', 'rainy', 'days', '.'],
        ans: ["My sister doesn't like rainy days."],
        exp: "My sister doesn't like rainy days.",
      },
      {
        n: 5,
        tokens: ['Do', 'you', 'want', 'to', 'go', 'to', 'the', 'bakery', 'with', 'us', '?'],
        ans: ['Do you want to go to the bakery with us?'],
        exp: 'Do you want to go to the bakery with us?',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u16-wr-1-${item.n}`,
      unitId: 'unit-16',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: 85,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: 4-line dialogue based on given words (5 items)
  ...(
    [
      {
        n: 1,
        p: 86,
        prompt: 'Where / you / last Monday? | We / in Nha Trang. | What / weather / like / there? | It / windy / cloudy.',
        b: [
          ['Where were you last Monday?'],
          ['We were in Nha Trang.'],
          ['What was the weather like there?'],
          ['It was windy and cloudy.'],
        ],
        exp: 'Where were you last Monday? – We were in Nha Trang. – What was the weather like there? – It was windy and cloudy.',
      },
      {
        n: 2,
        p: 86,
        prompt: 'Where / you / now? | We / in Ho Chi Minh City. | What / weather / like / there? | It / sunny / hot.',
        b: [
          ['Where are you now?'],
          ['We are in Ho Chi Minh City.'],
          ['What is the weather like there?', "What's the weather like there?"],
          ['It is sunny and hot.', "It's sunny and hot."],
        ],
        exp: 'Where are you now? – We are in Ho Chi Minh City. – What is the weather like there? – It is sunny and hot.',
      },
      {
        n: 3,
        p: 86,
        prompt: 'Where / he / last weekend? | He / in Australia. | What / weather / like / there? | It / rainy.',
        b: [
          ['Where was he last weekend?'],
          ['He was in Australia.'],
          ['What was the weather like there?'],
          ['It was rainy.'],
        ],
        exp: 'Where was he last weekend? – He was in Australia. – What was the weather like there? – It was rainy.',
      },
      {
        n: 4,
        p: 87,
        prompt: 'Where / she / two days ago? | She / in Da Lat. | What / weather / like / there? | It / windy / cool.',
        b: [
          ['Where was she two days ago?'],
          ['She was in Da Lat.'],
          ['What was the weather like there?'],
          ['It was windy and cool.'],
        ],
        exp: 'Where was she two days ago? – She was in Da Lat. – What was the weather like there? – It was windy and cool.',
      },
      {
        n: 5,
        p: 87,
        prompt: 'Where / you / now? | I / in Ha Noi. | What / weather / like / today? | It / stormy.',
        b: [
          ['Where are you now?'],
          ['I am in Ha Noi.', "I'm in Ha Noi."],
          ['What is the weather like today?', "What's the weather like today?"],
          ['It is stormy.', "It's stormy."],
        ],
        exp: 'Where are you now? – I am in Ha Noi. – What is the weather like today? – It is stormy.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u16-wr-2-t1-${item.n}`,
      unitId: 'unit-16',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết đoạn hội thoại 4 câu dựa vào từ gợi ý (chú ý thì hiện tại với "now/today" và thì quá khứ với "last.../ago").',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['1. ', '  |  2. ', '  |  3. ', '  |  4. ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Weather & Location Dialogue',
    })
  ),

  // Writing Ex.2 Task 2: 3-line invitation dialogue (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'The weather / lovely / today. | you / want / go / camping site / me? | Yes! Let / go.',
        b: [
          ['The weather is lovely today.'],
          ['Do you want to go to the camping site with me?'],
          ["Yes! Let's go.", 'Yes! Let us go.'],
        ],
        exp: "The weather is lovely today. Do you want to go to the camping site with me? Yes! Let's go.",
      },
      {
        n: 2,
        prompt: "The weather / windy / today. | you / want / go / bookshop / me? | Sorry, I can't. I / clean / floor.",
        b: [
          ['The weather is windy today.'],
          ['Do you want to go to the bookshop with me?'],
          ["Sorry, I can't. I am cleaning the floor.", "Sorry, I can't. I'm cleaning the floor."],
        ],
        exp: "The weather is windy today. Do you want to go to the bookshop with me? Sorry, I can't. I am cleaning the floor.",
      },
      {
        n: 3,
        prompt: 'The weather / sunny / today. | you / want / go / swimming pool / us? | Yes! Let / go.',
        b: [
          ['The weather is sunny today.'],
          ['Do you want to go to the swimming pool with us?'],
          ["Yes! Let's go.", 'Yes! Let us go.'],
        ],
        exp: "The weather is sunny today. Do you want to go to the swimming pool with us? Yes! Let's go.",
      },
      {
        n: 4,
        prompt: 'The weather / rainy / today. | you / want / watch / film / television / me? | Yes! Let / do it.',
        b: [
          ['The weather is rainy today.'],
          ['Do you want to watch a film on television with me?'],
          ["Yes! Let's do it.", 'Yes! Let us do it.'],
        ],
        exp: "The weather is rainy today. Do you want to watch a film on television with me? Yes! Let's do it.",
      },
      {
        n: 5,
        prompt: "The weather / cool / today. | you / want / go / water park / me? | Sorry, I can't. I / cook / kitchen.",
        b: [
          ['The weather is cool today.'],
          ['Do you want to go to the water park with me?'],
          ["Sorry, I can't. I'm cooking in the kitchen.", "Sorry, I can't. I am cooking in the kitchen."],
        ],
        exp: "The weather is cool today. Do you want to go to the water park with me? Sorry, I can't. I'm cooking in the kitchen.",
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u16-wr-2-t2-${item.n}`,
      unitId: 'unit-16',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: 88,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết 3 câu hoàn chỉnh theo gợi ý (rủ bạn đi chơi theo thời tiết).',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['1. ', '  |  2. ', '  |  3. ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Making & Responding to Suggestions',
    })
  ),
];
