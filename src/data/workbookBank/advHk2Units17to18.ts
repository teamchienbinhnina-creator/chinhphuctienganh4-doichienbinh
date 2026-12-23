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

export const ADV_HK2_U17_U18_PASSAGES: PassageItem[] = [
  // ================= UNIT 17 PASSAGES =================
  wbPassage({
    id: 'adv-u17-p1',
    title: 'Unit 17 – Reading Ex.1: Asking the way to the food stall',
    page: 98,
    imageAsset: 'wb-u17-road-sign',
    sourceDocument: SRC,
    content:
      "You: Excuse me, (1) _____ you show me the way to the food stall, please? I want (2) _____ some food.\nPasser-by: Certainly. Go straight, and then walk past the traffic (3) _____. After that, turn right onto La Thanh Road; the food stall is (4) _____ the left. It's (5) _____ the cinema.\nYou: Thank you for your help.\nPasser-by: You're welcome.",
  }),
  wbPassage({
    id: 'adv-u17-p2',
    title: 'Unit 17 – Reading Ex.2: City Map (Summer Street, Main Street, Smith Street, Pine Street)',
    page: 98,
    imageAsset: '/assets/adv-hk2/u17-city-map.svg',
    sourceDocument: SRC,
    content:
      'Quan sát kỹ bản đồ thành phố bên trên (các tuyến đường: Summer Street, Main Street, Smith Street, Pine Street và các địa điểm: Bakery, Bank, Grocery Store, Bus Stop, Hospital, Park, Library, Gas Station, Shopping Mall) rồi chọn True (Đúng) hoặc False (Sai).',
  }),
  wbPassage({
    id: 'adv-u17-p3',
    title: 'Unit 17 – Reading Ex.3: How John gets to the bookshop',
    page: 99,
    imageAsset: 'wb-u16-bookshop',
    sourceDocument: SRC,
    content:
      "My friend, John, wants to buy some new pens. The bookshop is in Ngoc Khanh Street. How can he get there? He can go straight and turn round at the cinema. The bookshop is on the right. It's between the food stall and the hospital.",
  }),

  // ================= UNIT 18 PASSAGES =================
  wbPassage({
    id: 'adv-u18-p1',
    title: 'Unit 18 – Reading Ex.1: Lan and her friend Jane',
    page: 112,
    imageAsset: 'wb-school',
    sourceDocument: SRC,
    content:
      "Hi! My name is Lan. I am (1) _____ Viet Nam. This is Jane. She is my friend. We are students in the (2) _____ class. We are in class 4E. Our school is (3) _____ the city. Our teachers are very nice and friendly. My (4) _____ subject is Physical Education, and Jane's is (5) _____. What about you?",
  }),
  wbPassage({
    id: 'adv-u18-p2',
    title: 'Unit 18 – Reading Ex.2: Buying a T-shirt at the shop',
    page: 113,
    imageAsset: 'wb-u18-tshirt',
    sourceDocument: SRC,
    content:
      "The boy: Can I have a look at that T-shirt?\nThe shopkeeper: Which one do you want? The green one or the blue one?\nThe boy: The green one.\nThe shopkeeper: Here you are.\nThe boy: Oh, it's very big for my mother. Can I see the blue one?\nThe shopkeeper: Sure. Here you are.\nThe boy: I think this is OK. How much is it?\nThe shopkeeper: It's 72,000 VND.\nThe boy: OK, I take it.",
  }),
  wbPassage({
    id: 'adv-u18-p3',
    title: "Unit 18 – Reading Ex.3: Linh's school subjects",
    page: 113,
    imageAsset: 'wb-sing',
    sourceDocument: SRC,
    content:
      "I'm Linh. I'm nine years old. It's Friday today. I have Art, Music, Maths and English at school. My favourite subject is music. I like it because I want to be a singer when I grow up. I also like English because I like singing English songs. However, I don't like Art because I'm not good at it.",
  }),
];

export const ADV_HK2_U17_U18_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 17: IN THE CITY (tr. 92–103)
  // =========================================================================

  // --- PART 1. PHONETICS ---
  wbColumnSort({
    id: 'adv-u17-ph-1',
    unitId: 'unit-17',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 92,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các danh từ sau vào cột 1 âm tiết hoặc 2 âm tiết (Put the words into the correct columns).',
    questionText: 'Sắp xếp 10 danh từ sau vào đúng cột số âm tiết:',
    columns: [
      { id: 'col-1syl', title: '1-syllable nouns', subtitle: 'Danh từ 1 âm tiết (road, light...)' },
      { id: 'col-2syl', title: '2-syllable nouns', subtitle: 'Danh từ 2 âm tiết (city, bookshop...)' },
    ],
    items: [
      { text: 'road', correctColumnId: 'col-1syl', ipa: '/rəʊd/' },
      { text: 'city', correctColumnId: 'col-2syl', ipa: '/ˈsɪti/' },
      { text: 'light', correctColumnId: 'col-1syl', ipa: '/laɪt/' },
      { text: 'bookshop', correctColumnId: 'col-2syl', ipa: '/ˈbʊkʃɒp/' },
      { text: 'campsite', correctColumnId: 'col-2syl', ipa: '/ˈkæmpsaɪt/' },
      { text: 'street', correctColumnId: 'col-1syl', ipa: '/striːt/' },
      { text: 'lesson', correctColumnId: 'col-2syl', ipa: '/ˈlesn/' },
      { text: 'bread', correctColumnId: 'col-1syl', ipa: '/bred/' },
      { text: 'village', correctColumnId: 'col-2syl', ipa: '/ˈvɪlɪdʒ/' },
      { text: 'park', correctColumnId: 'col-1syl', ipa: '/pɑːk/' },
    ],
    explanationVi: 'Danh từ 1 âm tiết: road, light, street, bread, park. Danh từ 2 âm tiết: city, bookshop, campsite, lesson, village.',
    grammarPoint: 'Syllables: 1-syllable vs 2-syllable nouns',
  }),

  // Part 1 Ex.2: Odd sound MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['r[u]i[/u]ght', 'l[u]i[/u]ght', 'camps[u]i[/u]te', 'th[u]i[/u]nk'], ans: 3, exp: 'D. think phát âm là /ɪ/; right, light, campsite phát âm là /aɪ/.' },
      { n: 2, opts: ['st[u]o[/u]p', 'g[u]o[/u]', 'cr[u]o[/u]ss', 'n[u]o[/u]t'], ans: 1, exp: 'B. go phát âm là /əʊ/; stop, cross, not phát âm là /ɒ/.' },
      { n: 3, opts: ['r[u]e[/u]d', 'g[u]e[/u]t', 'list[u]e[/u]n', 'l[u]e[/u]ft'], ans: 2, exp: 'C. listen có chữ e âm yếu /ə/ (hoặc lược âm /ˈlɪsn/); red, get, left phát âm là /e/.' },
      { n: 4, opts: ['t[u]u[/u]rn', 'm[u]u[/u]ch', 'b[u]u[/u]t', 's[u]u[/u]nny'], ans: 0, exp: 'A. turn phát âm là /ɜː/; much, but, sunny phát âm là /ʌ/.' },
      { n: 5, opts: ['c[u]a[/u]mp', 'h[u]a[/u]ppy', 'th[u]a[/u]nk', 'b[u]a[/u]kery'], ans: 3, exp: 'D. bakery phát âm là /eɪ/; camp, happy, thank phát âm là /æ/.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-ph-2-${item.n}`,
      unitId: 'unit-17',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: 93,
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
      { n: 1, w: 'campsite', ans: "'campsite", exp: "'campsite nhấn âm tiết thứ nhất." },
      { n: 2, w: 'bookshop', ans: "'bookshop", exp: "'bookshop nhấn âm tiết thứ nhất." },
      { n: 3, w: 'shopping', ans: "'shopping", exp: "'shopping nhấn âm tiết thứ nhất." },
      { n: 4, w: 'Sunday', ans: "'Sunday", exp: "'Sunday nhấn âm tiết thứ nhất." },
      { n: 5, w: 'listen', ans: "'listen", exp: "'listen nhấn âm tiết thứ nhất." },
      { n: 6, w: 'city', ans: "'city", exp: "'city nhấn âm tiết thứ nhất." },
      { n: 7, w: 'complete', ans: "com'plete", exp: "com'plete nhấn âm tiết thứ hai." },
      { n: 8, w: 'village', ans: "'village", exp: "'village nhấn âm tiết thứ nhất." },
      { n: 9, w: 'repeat', ans: "re'peat", exp: "re'peat nhấn âm tiết thứ hai." },
      { n: 10, w: 'market', ans: "'market", exp: "'market nhấn âm tiết thứ nhất." },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u17-ph-3-${item.n}`,
      unitId: 'unit-17',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 93,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: "Đặt dấu trọng âm (') trước âm tiết được nhấn mạnh (Ví dụ: 'campsite, com'plete).",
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
      { n: 1, p: 93, tpl: 'L_F_', ans: 'LEFT', img: 'wb-u17-turn-left', vi: 'bên trái' },
      { n: 2, p: 93, tpl: 'R_G_T', ans: 'RIGHT', img: 'wb-u17-turn-right', vi: 'bên phải' },
      { n: 3, p: 93, tpl: 'S_R_I_H_', ans: 'STRAIGHT', img: 'wb-u17-go-straight', vi: 'đi thẳng' },
      { n: 4, p: 93, tpl: 'S_O_', ans: 'STOP', img: '/assets/adv-hk2/u17-stop-boy.svg', vi: 'dừng lại' },
      { n: 5, p: 93, tpl: 'T_A_F_C L_G_T', ans: 'TRAFFIC LIGHT', img: '/assets/adv-hk2/u17-traffic-light.svg', vi: 'đèn giao thông' },
      { n: 6, p: 93, tpl: 'C_M_S_T_', ans: 'CAMPSITE', img: 'wb-u17-campsite', vi: 'khu cắm trại' },
      { n: 7, p: 94, tpl: 'C_O_S', ans: 'CROSS', img: '/assets/adv-hk2/u17-cross-road.svg', vi: 'băng qua đường' },
      { n: 8, p: 94, tpl: '_IN_M_', ans: 'CINEMA', img: 'wb-u15-cinema', vi: 'rạp chiếu phim' },
      { n: 9, p: 94, tpl: 'T_R_ _R_U_D', ans: 'TURN AROUND', img: 'wb-u17-turn-round', vi: 'quay đầu lại' },
      { n: 10, p: 94, tpl: 'T_I_K', ans: 'THINK', img: '/assets/adv-hk2/u17-think.svg', vi: 'suy nghĩ' },
      { n: 11, p: 94, tpl: 'L_S_E_', ans: 'LISTEN', img: '/assets/adv-hk2/u17-listen.svg', vi: 'lắng nghe' },
      { n: 12, p: 94, tpl: 'L__K', ans: 'LOOK', img: '/assets/adv-hk2/u17-look.svg', vi: 'nhìn, quan sát' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u17-voc-1-${item.n}`,
      unitId: 'unit-17',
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

  // Vocab Ex.2: Put the words from the table into the correct column (3 columns)
  wbColumnSort({
    id: 'adv-u17-voc-2',
    unitId: 'unit-17',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
    page: 94,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại 15 từ sau vào 3 nhóm: Places (Địa điểm), Directions (Phương hướng), Verbs (Động từ).',
    questionText: 'Sắp xếp các từ vào đúng nhóm từ loại / chủ đề:',
    columns: [
      { id: 'col-places', title: 'Places', subtitle: 'Địa điểm (bakery, cinema...)' },
      { id: 'col-dirs', title: 'Directions', subtitle: 'Phương hướng (right, left...)' },
      { id: 'col-verbs', title: 'Verbs', subtitle: 'Động từ (listen, look...)' },
    ],
    items: [
      { text: 'bakery', correctColumnId: 'col-places' },
      { text: 'right', correctColumnId: 'col-dirs' },
      { text: 'campsite', correctColumnId: 'col-places' },
      { text: 'listen', correctColumnId: 'col-verbs' },
      { text: 'left', correctColumnId: 'col-dirs' },
      { text: 'look', correctColumnId: 'col-verbs' },
      { text: 'cinema', correctColumnId: 'col-places' },
      { text: 'straight', correctColumnId: 'col-dirs' },
      { text: 'bookshop', correctColumnId: 'col-places' },
      { text: 'think', correctColumnId: 'col-verbs' },
      { text: 'round', correctColumnId: 'col-dirs' },
      { text: 'turn', correctColumnId: 'col-verbs' },
      { text: 'library', correctColumnId: 'col-places' },
      { text: 'along', correctColumnId: 'col-dirs' },
      { text: 'stop', correctColumnId: 'col-verbs' },
    ],
    explanationVi: 'Places: bakery, campsite, cinema, bookshop, library. Directions: right, left, straight, round, along. Verbs: listen, look, think, turn, stop.',
    grammarPoint: 'Vocabulary Categorization',
  }),

  // Vocab Ex.3: Match words with meanings (10 pairs)
  wbMatch({
    id: 'adv-u17-voc-3',
    unitId: 'unit-17',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 94,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ ở cột A với định nghĩa tương ứng ở cột B.',
    questionText: 'Nối 10 từ vựng chỉ đường và hành động với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Stop', rightLetter: 'F', rightText: 'to not move' },
      { leftText: '2. Look', rightLetter: 'C', rightText: "to turn one's eyes toward something or in some direction in order to see" },
      { leftText: '3. Listen', rightLetter: 'I', rightText: 'to pay attention to what someone is saying or to a sound that you can hear' },
      { leftText: '4. Think', rightLetter: 'A', rightText: 'to form or have in the mind' },
      { leftText: '5. Cross', rightLetter: 'H', rightText: 'to go across from one side of something to the other' },
      { leftText: '6. Turn', rightLetter: 'B', rightText: 'to move in a circular direction' },
      { leftText: '7. Campsite', rightLetter: 'E', rightText: 'a place used for camping' },
      { leftText: '8. Straight', rightLetter: 'J', rightText: 'not curved' },
      { leftText: '9. Left', rightLetter: 'G', rightText: 'the left side or direction' },
      { leftText: '10. Right', rightLetter: 'D', rightText: 'the right side or direction' },
    ],
    explanationVi: '1-F, 2-C, 3-I, 4-A, 5-H, 6-B, 7-E, 8-J, 9-G, 10-D.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, opts: ['left', 'turn', 'right', 'straight'], ans: 1, exp: 'turn là động từ; left, right, straight chỉ phương hướng.' },
      { n: 2, opts: ['cross', 'stop', 'go', 'street'], ans: 3, exp: 'street là danh từ (con đường); cross, stop, go là động từ.' },
      { n: 3, opts: ['get', 'campsite', 'park', 'zoo'], ans: 0, exp: 'get là động từ; campsite, park, zoo là địa điểm.' },
      { n: 4, opts: ['red', 'green', 'light', 'yellow'], ans: 2, exp: 'light là danh từ (đèn); red, green, yellow là màu sắc.' },
      { n: 5, opts: ['cinema', 'way', 'bakery', 'supermarket'], ans: 1, exp: 'way là con đường/lối đi; cinema, bakery, supermarket là các địa điểm/cửa hàng.' },
      { n: 6, opts: ['listen', 'look', 'think', 'road'], ans: 3, exp: 'road là danh từ; listen, look, think là động từ.' },
      { n: 7, opts: ['say', 'much', 'thank', 'help'], ans: 1, exp: 'much là từ định lượng; say, thank, help là động từ.' },
      { n: 8, opts: ['on', 'in', 'how', 'at'], ans: 2, exp: 'how là từ để hỏi; on, in, at là giới từ.' },
      { n: 9, opts: ['some', 'much', 'any', 'round'], ans: 3, exp: 'round chỉ hướng (quay vòng); some, much, any là từ định lượng.' },
      { n: 10, opts: ['library', 'bookshop', 'can', 'market'], ans: 2, exp: 'can là động từ khuyết thiếu; library, bookshop, market là địa điểm.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-voc-4-${item.n}`,
      unitId: 'unit-17',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: 95,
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
  // Grammar Ex.1: Look at the pictures and choose the correct answers (6 items)
  ...(
    [
      { n: 1, p: 95, img: 'wb-u17-turn-right', opts: ['Go straight', 'Turn left', 'Turn right'], ans: 2, exp: 'Biển mũi tên rẽ sang phải → C. Turn right.' },
      { n: 2, p: 95, img: 'wb-u17-turn-round', opts: ['Stop', 'Turn left', 'Turn round'], ans: 2, exp: 'Biển mũi tên quay đầu → C. Turn round.' },
      { n: 3, p: 96, img: 'wb-u17-go-straight', opts: ['Go straight', 'Stop', 'Turn right'], ans: 0, exp: 'Biển mũi tên đi thẳng → A. Go straight.' },
      { n: 4, p: 96, img: '/assets/adv-hk2/u17-sign-stop.svg', opts: ['Go straight', 'Go up', "You can't go"], ans: 2, exp: 'Biển báo STOP nghĩa là dừng lại / không được đi → C. You can\'t go.' },
      { n: 5, p: 96, img: '/assets/adv-hk2/u17-sign-slow-down.svg', opts: ["Don't go fast", 'Go faster', 'Go down'], ans: 0, exp: 'Biển "SLOW DOWN IN SCHOOL ZONES" nghĩa là đi chậm lại / không đi nhanh → A. Don\'t go fast.' },
      { n: 6, p: 96, img: '/assets/adv-hk2/u17-sign-cross.svg', opts: ['Go along', 'Cross the street', "Don't cross the street"], ans: 1, exp: 'Biển người đi bộ qua vạch kẻ đường → B. Cross the street.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-gr-1-${item.n}`,
      unitId: 'unit-17',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Quan sát biển báo giao thông và chọn ý nghĩa đúng (Look at the pictures and choose).',
      questionText: `Biển báo ${item.n} có ý nghĩa là gì?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Road Signs & Directions',
    })
  ),

  // Grammar Ex.2: Fill in the blanks with the correct words from the box (10 blanks)
  wbMultiBlank({
    id: 'adv-u17-gr-2',
    unitId: 'unit-17',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn các từ trong khung để điền vào 10 chỗ trống trong đoạn quy tắc an toàn giao thông.',
    questionText: 'Hoàn thành các câu hướng dẫn khi đi xe đạp trong thị trấn:',
    wordBank: ['sign', 'this', 'left', 'stop', 'bike', 'see', 'light', 'red', 'When', "mustn't"],
    segments: [
      'You should be careful when you ride a ',
      ' in the town. When you see this ',
      ', turn right. ',
      ' you see this sign, turn ',
      '. When you ',
      ' this sign, you ',
      ' go. When you see ',
      ' sign, stop. When the ',
      ' is green, go. When the light is ',
      ', ',
      '.',
    ],
    blanks: [
      { answers: ['bike'] },
      { answers: ['sign'] },
      { answers: ['When'] },
      { answers: ['left'] },
      { answers: ['see'] },
      { answers: ["mustn't"] },
      { answers: ['this'] },
      { answers: ['light'] },
      { answers: ['red'] },
      { answers: ['stop'] },
    ],
    explanationVi: '1. bike, 2. sign, 3. When, 4. left, 5. see, 6. mustn\'t, 7. this, 8. light, 9. red, 10. stop.',
    grammarPoint: 'Traffic Rules Cloze',
  }),

  // Grammar Ex.3: Correct form of the verbs in brackets (10 items)
  wbWordForm({
    id: 'adv-u17-gr-3-1',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'How can I (get) _______ to the bookshop?',
    baseWord: 'get',
    answers: ['get'],
    explanationVi: 'Sau động từ khuyết thiếu "can" dùng động từ nguyên mẫu "get".',
  }),
  wbWordForm({
    id: 'adv-u17-gr-3-2',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'The cinema (be) _______ on the right.',
    baseWord: 'be',
    answers: ['is'],
    explanationVi: 'Chủ ngữ số ít "The cinema" đi với "is".',
  }),
  wbMultiBlank({
    id: 'adv-u17-gr-3-3',
    unitId: 'unit-17',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của 2 động từ trong ngoặc.',
    questionText: 'My daughter (want) ___ (buy) ___ a film ticket.',
    segments: ['My daughter (want) ', ' (buy) ', ' a film ticket.'],
    blanks: [{ answers: ['wants'] }, { answers: ['to buy'] }],
    explanationVi: '"My daughter" số ít → wants; sau "want" dùng "to V" → to buy.',
  }),
  wbMultiBlank({
    id: 'adv-u17-gr-3-4',
    unitId: 'unit-17',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của 2 động từ trong ngoặc.',
    questionText: 'You can (go) ___ along this street (get) ___ to the bakery.',
    segments: ['You can (go) ', ' along this street (get) ', ' to the bakery.'],
    blanks: [{ answers: ['go'] }, { answers: ['to get'] }],
    explanationVi: 'Sau "can" dùng "go"; chỉ mục đích ("để đến...") dùng "to get".',
  }),
  wbWordForm({
    id: 'adv-u17-gr-3-5',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: '(Turn) _______ left at the park.',
    baseWord: 'Turn',
    answers: ['Turn'],
    explanationVi: 'Câu mệnh lệnh chỉ đường bắt đầu bằng động từ nguyên mẫu "Turn".',
  }),
  wbWordForm({
    id: 'adv-u17-gr-3-6',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 6,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: '_______ (be) there a water park near here?',
    baseWord: 'be',
    answers: ['Is'],
    explanationVi: '"a water park" là danh từ số ít → Is there...?',
  }),
  wbMultiBlank({
    id: 'adv-u17-gr-3-7',
    unitId: 'unit-17',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 7,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của 2 động từ trong ngoặc.',
    questionText: "You can't (go) ___ straight when the light (be) ___ red.",
    segments: ["You can't (go) ", ' straight when the light (be) ', ' red.'],
    blanks: [{ answers: ['go'] }, { answers: ['is'] }],
    explanationVi: 'Sau "can\'t" dùng động từ nguyên mẫu "go"; "the light" số ít đi với "is".',
  }),
  wbMultiBlank({
    id: 'adv-u17-gr-3-8',
    unitId: 'unit-17',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 8,
    sourceDocument: SRC,
    instruction: 'Điền trợ động từ và chia động từ trong ngoặc vào 2 chỗ trống.',
    questionText: 'What ___ the sign (say) ___?',
    segments: ['What ', ' the sign (say) ', '?'],
    blanks: [{ answers: ['does'] }, { answers: ['say'] }],
    explanationVi: 'Câu hỏi hiện tại đơn với chủ ngữ số ít "the sign": What does the sign say?',
  }),
  wbWordForm({
    id: 'adv-u17-gr-3-9',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 96,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'When you (cross) _______ the road, look left and right.',
    baseWord: 'cross',
    answers: ['cross'],
    explanationVi: 'Chủ ngữ "you" ở hiện tại đơn → giữ nguyên động từ "cross".',
  }),
  wbWordForm({
    id: 'adv-u17-gr-3-10',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'The sign (say) _______ "Stop".',
    baseWord: 'say',
    answers: ['says'],
    explanationVi: 'Chủ ngữ số ít "The sign" → chia động từ "says".',
  }),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, q: 'When the _______ is green, you can go.', opts: ['candle', 'torch', 'lamp', 'light'], ans: 3, exp: 'traffic light / the light is green (đèn xanh).' },
      { n: 2, q: '_______ does that sign say?', opts: ['When', 'Who', 'What', 'How'], ans: 2, exp: 'What does that sign say? (Biển báo đó nói gì?)' },
      { n: 3, q: '_______ left at the traffic light.', opts: ['To turn', 'Turn', 'Turns', 'Turning'], ans: 1, exp: 'Câu mệnh lệnh chỉ đường dùng động từ nguyên mẫu: Turn left at the traffic light.' },
      { n: 4, q: '_______ can I get to the museum?', opts: ['When', 'Who', 'What', 'How'], ans: 3, exp: 'Hỏi đường: How can I get to ...?' },
      { n: 5, q: 'Turn right _______ the supermarket.', opts: ['at', 'in', 'on', 'with'], ans: 0, exp: 'Turn right at the supermarket (Rẽ phải tại siêu thị).' },
      { n: 6, q: "Let's go to the bakery. I want _______ some cakes.", opts: ['buying', 'buys', 'buy', 'to buy'], ans: 3, exp: 'want + to V: I want to buy some cakes.' },
      { n: 7, q: 'The bookshop is _______ the right.', opts: ['to', 'on', 'with', 'by'], ans: 1, exp: 'Cụm cố định: on the right (ở bên phải).' },
      { n: 8, q: 'Thank you very much _______ your help.', opts: ['on', 'by', 'for', 'with'], ans: 2, exp: 'Thank you for ... (Cảm ơn vì ...).' },
      { n: 9, q: 'Can you show me the _______ to the nearest campsite?', opts: ['way', 'street', 'road', 'form'], ans: 0, exp: 'show someone the way to ... (chỉ đường tới ...).' },
      { n: 10, q: "There's a cinema _______ Cau Giay Street.", opts: ['at', 'in', 'on', 'with'], ans: 1, exp: 'Trước tên đường không có số nhà dùng "in" (in Cau Giay Street).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-gr-4-${item.n}`,
      unitId: 'unit-17',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.4 (Bổ trợ & Nâng cao)',
      page: 97,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Unit 17 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u17-gr-5-1',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 1,
    sourceDocument: SRC,
    sentence: 'To turn left at the cinema.',
    wrongToken: 'To',
    replacements: [''],
    isDeletion: true,
    correctedSentence: 'Turn left at the cinema.',
    explanationVi: 'Câu mệnh lệnh chỉ đường bỏ "To", bắt đầu bằng động từ nguyên mẫu: Turn left at the cinema.',
  }),
  wbError({
    id: 'adv-u17-gr-5-2',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 2,
    sourceDocument: SRC,
    sentence: 'What can I get to the bakery?',
    wrongToken: 'What',
    replacements: ['How'],
    correctedSentence: 'How can I get to the bakery?',
    explanationVi: 'Hỏi cách đi đến đâu dùng "How", không dùng "What": How can I get to the bakery?',
  }),
  wbError({
    id: 'adv-u17-gr-5-3',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 3,
    sourceDocument: SRC,
    sentence: 'My school is to the right.',
    wrongToken: 'to',
    replacements: ['on'],
    correctedSentence: 'My school is on the right.',
    explanationVi: 'Ở bên phải dùng giới từ "on": on the right.',
  }),
  wbError({
    id: 'adv-u17-gr-5-4',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 4,
    sourceDocument: SRC,
    sentence: "When the light is green, you can't go.",
    wrongToken: "can't",
    replacements: ['can'],
    correctedSentence: 'When the light is green, you can go.',
    explanationVi: 'Khi đèn xanh bạn ĐƯỢC PHÉP đi → đổi "can\'t" thành "can".',
  }),
  wbError({
    id: 'adv-u17-gr-5-5',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 97,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Should I to turn round here?',
    wrongToken: 'to',
    replacements: [''],
    isDeletion: true,
    correctedSentence: 'Should I turn round here?',
    explanationVi: 'Sau động từ khuyết thiếu "Should" dùng động từ nguyên mẫu không "to" → bỏ từ "to".',
  }),
  wbError({
    id: 'adv-u17-gr-5-6',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 98,
    num: 6,
    sourceDocument: SRC,
    sentence: 'What does the sign says?',
    wrongToken: 'says',
    replacements: ['say'],
    correctedSentence: 'What does the sign say?',
    explanationVi: 'Đã có trợ động từ "does" nên động từ chính phải để nguyên mẫu "say".',
  }),
  wbError({
    id: 'adv-u17-gr-5-7',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 98,
    num: 7,
    sourceDocument: SRC,
    sentence: 'He can goes straight and turn round.',
    wrongToken: 'goes',
    replacements: ['go'],
    correctedSentence: 'He can go straight and turn round.',
    explanationVi: 'Sau "can" dùng động từ nguyên mẫu "go", không chia "goes".',
  }),
  wbError({
    id: 'adv-u17-gr-5-8',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 98,
    num: 8,
    sourceDocument: SRC,
    sentence: 'The campsite is at Nguyen Hue Street.',
    wrongToken: 'at',
    replacements: ['in'],
    correctedSentence: 'The campsite is in Nguyen Hue Street.',
    explanationVi: 'Trước tên đường không có số nhà dùng giới từ "in": in Nguyen Hue Street.',
  }),
  wbError({
    id: 'adv-u17-gr-5-9',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 98,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Turn right getting to the food stall.',
    wrongToken: 'getting',
    replacements: ['to get'],
    correctedSentence: 'Turn right to get to the food stall.',
    explanationVi: 'Chỉ mục đích ("để đi tới...") dùng "to + V": to get.',
  }),
  wbError({
    id: 'adv-u17-gr-5-10',
    unitId: 'unit-17',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 98,
    num: 10,
    sourceDocument: SRC,
    sentence: 'Who do you want to buy at the bookshop?',
    wrongToken: 'Who',
    replacements: ['What'],
    correctedSentence: 'What do you want to buy at the bookshop?',
    explanationVi: 'Hỏi muốn mua CÁI GÌ dùng "What", không dùng "Who".',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['Are', 'Could', 'Do', 'How'], ans: 1, exp: 'Lời nhờ vả lịch sự: Could you show me the way...?' },
      { n: 2, opts: ['buys', 'buy', 'to buy', 'buying'], ans: 2, exp: 'want + to V: I want to buy some food.' },
      { n: 3, opts: ['light', 'jam', 'rule', 'way'], ans: 0, exp: 'traffic light: đèn giao thông.' },
      { n: 4, opts: ['to', 'at', 'on', 'round'], ans: 2, exp: 'on the left: ở bên trái.' },
      { n: 5, opts: ['right', 'left', 'between', 'next to'], ans: 3, exp: 'next to the cinema: ở bên cạnh rạp chiếu phim.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-rd-1-${item.n}`,
      unitId: 'unit-17',
      part: 'reading',
      passageId: 'adv-u17-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: 98,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn hội thoại và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: `Chỗ trống (${item.n}) cần điền từ nào?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.2: Read the map and tick True or False (5 items)
  ...(
    [
      { n: 1, st: 'The library is in Smith Street.', isT: true, exp: 'Đúng. Trên bản đồ, Library nằm ngay góc đường Smith Street.' },
      { n: 2, st: 'The park is next to the bank.', isT: false, exp: 'Sai. Park nằm cạnh Hospital, còn Bank nằm giữa Bakery và Grocery Store.' },
      { n: 3, st: 'Go along Summer Street. The bakery is on the right.', isT: true, exp: 'Đúng. Đi dọc theo Summer Street (từ dưới lên), Bakery nằm ở phía bên phải.' },
      { n: 4, st: 'The shopping centre is opposite the park.', isT: true, exp: 'Đúng. Shopping Mall (shopping centre) nằm đối diện Park qua Main Street.' },
      { n: 5, st: 'The hospital is in Pine Street.', isT: false, exp: 'Sai. Hospital nằm trên Main Street (ở giữa, cạnh Park), không phải trên Pine Street.' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u17-rd-2-${item.n}`,
      unitId: 'unit-17',
      part: 'reading',
      passageId: 'adv-u17-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 99,
      num: item.n,
      sourceDocument: SRC,
      statement: item.st,
      isTrue: item.isT,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.3: Read the passage and answer the questions (5 MCQ)
  ...(
    [
      { n: 1, q: 'What does John want to buy?', opts: ['some bread', 'some pens', 'some books', 'a ticket'], ans: 1, exp: 'Bài đọc ghi "My friend, John, wants to buy some new pens."' },
      { n: 2, q: 'Where is the bookshop?', opts: ["It's in Ngoc Khanh Street.", "It's the cinema", "It's near Ngoc Khanh Street.", "It's at 15 Ngoc Khanh Street."], ans: 0, exp: 'Bài đọc ghi "The bookshop is in Ngoc Khanh Street."' },
      { n: 3, q: 'How can he get there?', opts: ['He can go straight and turn left at the food stall.', 'He can go straight and turn round at the hospital', 'He can turn right at the cinema.', 'He can go straight and turn round at the cinema.'], ans: 3, exp: 'Bài đọc ghi "He can go straight and turn round at the cinema."' },
      { n: 4, q: 'The bookshop is _______.', opts: ['at the traffic light', 'on the right', 'on the left', 'opposite the cinema'], ans: 1, exp: 'Bài đọc ghi "The bookshop is on the right."' },
      { n: 5, q: 'The bookshop is between the _______ and the food stall.', opts: ['cinema', 'park', 'hospital', 'supermarket'], ans: 2, exp: 'Bài đọc ghi "It\'s between the food stall and the hospital."' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u17-rd-3-${item.n}`,
      unitId: 'unit-17',
      part: 'reading',
      passageId: 'adv-u17-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: 99,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng.',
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
        tokens: ['I', 'want', 'to', 'go', 'to', 'the', 'food', 'stall', 'to', 'buy', 'some', 'fried', 'chicken', '.'],
        ans: ['I want to go to the food stall to buy some fried chicken.'],
        exp: 'I want to go to the food stall to buy some fried chicken.',
      },
      {
        n: 2,
        tokens: ['How', 'can', 'I', 'get', 'to', 'the', 'cinema', '?'],
        ans: ['How can I get to the cinema?'],
        exp: 'How can I get to the cinema?',
      },
      {
        n: 3,
        tokens: ['Could', 'you', 'show', 'me', 'the', 'way', 'to', 'the', 'park', '?'],
        ans: ['Could you show me the way to the park?'],
        exp: 'Could you show me the way to the park?',
      },
      {
        n: 4,
        tokens: ['You', 'can', 'go', 'straight', 'and', 'turn', 'left', 'at', 'the', 'bakery', '.'],
        ans: ['You can go straight and turn left at the bakery.'],
        exp: 'You can go straight and turn left at the bakery.',
      },
      {
        n: 5,
        tokens: ['The', 'bookshop', 'is', 'in', 'Pine', 'Street', '.'],
        ans: ['The bookshop is in Pine Street.'],
        exp: 'The bookshop is in Pine Street.',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u17-wr-1-${item.n}`,
      unitId: 'unit-17',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: 100,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: What does it say? (5 items)
  ...(
    [
      { n: 1, p: 100, phrase: 'Go straight', img: 'wb-u17-go-straight' },
      { n: 2, p: 100, phrase: 'Turn right', img: 'wb-u17-turn-right' },
      { n: 3, p: 100, phrase: 'Turn round', img: 'wb-u17-turn-round' },
      { n: 4, p: 101, phrase: 'Cross the road', img: '/assets/adv-hk2/u17-sign-cross.svg' },
      { n: 5, p: 101, phrase: 'Stop', img: '/assets/adv-hk2/u17-sign-stop.svg' },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u17-wr-2-t1-${item.n}`,
      unitId: 'unit-17',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Viết câu hỏi và câu trả lời hoàn chỉnh dựa vào từ gợi ý (Ví dụ: What does it say? – It says "Turn left".).',
      questionText: `Gợi ý: What / it / say?  |  It / say / "${item.phrase}".`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [
        { answers: ['What does it say?'] },
        { answers: [`It says "${item.phrase}".`, `It says '${item.phrase}'.`, `It says ${item.phrase}.`] },
      ],
      explanationVi: `What does it say? – It says "${item.phrase}".`,
      grammarPoint: 'Guided Writing: What does it say?',
    })
  ),

  // Writing Ex.2 Task 2: 4-line asking directions dialogue (5 items)
  ...(
    [
      {
        n: 1,
        p: 101,
        prompt: 'there / food stall / near here? | There / food stall / Hoang Quoc Viet Street. | How can / I / get / there? | straight / and / left.',
        b: [
          ['Is there a food stall near here?'],
          ["There's a food stall in Hoang Quoc Viet Street.", 'There is a food stall in Hoang Quoc Viet Street.'],
          ['How can I get there?'],
          ['Go straight and turn left.'],
        ],
        exp: "Is there a food stall near here? – There's a food stall in Hoang Quoc Viet Street. – How can I get there? – Go straight and turn left.",
      },
      {
        n: 2,
        p: 102,
        prompt: 'there / supermarket / near here? | There / supermarket / Le Duc Tho Street. | How can / I / get / there? | left / at / bakery.',
        b: [
          ['Is there a supermarket near here?'],
          ["There's a supermarket in Le Duc Tho Street.", 'There is a supermarket in Le Duc Tho Street.'],
          ['How can I get there?'],
          ['Turn left at the bakery.'],
        ],
        exp: "Is there a supermarket near here? – There's a supermarket in Le Duc Tho Street. – How can I get there? – Turn left at the bakery.",
      },
      {
        n: 3,
        p: 102,
        prompt: 'there / cinema / near here? | There / cinema / Pham Hung Street. | How can / I / get / there? | straight / and / left.',
        b: [
          ['Is there a cinema near here?'],
          ["There's a cinema in Pham Hung Street.", 'There is a cinema in Pham Hung Street.'],
          ['How can I get there?'],
          ['Go straight and turn left.'],
        ],
        exp: "Is there a cinema near here? – There's a cinema in Pham Hung Street. – How can I get there? – Go straight and turn left.",
      },
      {
        n: 4,
        p: 102,
        prompt: 'there / zoo / near here? | There / zoo / Nguyen Chi Thanh Street. | How can / I / get / there? | straight / and / round / at / traffic light.',
        b: [
          ['Is there a zoo near here?'],
          ["There's a zoo in Nguyen Chi Thanh Street.", 'There is a zoo in Nguyen Chi Thanh Street.'],
          ['How can I get there?'],
          ['Go straight and turn round at the traffic light.'],
        ],
        exp: "Is there a zoo near here? – There's a zoo in Nguyen Chi Thanh Street. – How can I get there? – Go straight and turn round at the traffic light.",
      },
      {
        n: 5,
        p: 102,
        prompt: 'there / bakery / near here? | There / bakery / Hoang Dao Thuy Street. | How can / I / get / there? | right / at / supermarket. It / your left.',
        b: [
          ['Is there a bakery near here?'],
          ["There's a bakery in Hoang Dao Thuy Street.", 'There is a bakery in Hoang Dao Thuy Street.'],
          ['How can I get there?'],
          ['Turn right at the supermarket. It is on your left.', "Turn right at the supermarket. It's on your left."],
        ],
        exp: "Is there a bakery near here? – There's a bakery in Hoang Dao Thuy Street. – How can I get there? – Turn right at the supermarket. It is on your left.",
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u17-wr-2-t2-${item.n}`,
      unitId: 'unit-17',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết đoạn hội thoại hỏi và chỉ đường 4 câu dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['1. ', '  |  2. ', '  |  3. ', '  |  4. ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Asking & Giving Directions',
    })
  ),

  // =========================================================================
  // UNIT 18: AT THE SHOPPING CENTRE (tr. 106–116)
  // =========================================================================

  // --- PART 1. PHONETICS ---
  wbColumnSort({
    id: 'adv-u18-ph-1',
    unitId: 'unit-18',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 106,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các giới từ sau vào cột 1 âm tiết hoặc 2 âm tiết.',
    questionText: 'Sắp xếp 10 giới từ sau vào đúng cột số âm tiết:',
    columns: [
      { id: 'col-1syl', title: '1-syllable prepositions', subtitle: 'Giới từ 1 âm tiết (on, up...)' },
      { id: 'col-2syl', title: '2-syllable prepositions', subtitle: 'Giới từ 2 âm tiết (between, under...)' },
    ],
    items: [
      { text: 'between', correctColumnId: 'col-2syl', ipa: '/bɪˈtwiːn/' },
      { text: 'on', correctColumnId: 'col-1syl', ipa: '/ɒn/' },
      { text: 'under', correctColumnId: 'col-2syl', ipa: '/ˈʌndə/' },
      { text: 'up', correctColumnId: 'col-1syl', ipa: '/ʌp/' },
      { text: 'behind', correctColumnId: 'col-2syl', ipa: '/bɪˈhaɪnd/' },
      { text: 'down', correctColumnId: 'col-1syl', ipa: '/daʊn/' },
      { text: 'across', correctColumnId: 'col-2syl', ipa: '/əˈkrɒs/' },
      { text: 'in', correctColumnId: 'col-1syl', ipa: '/ɪn/' },
      { text: 'beside', correctColumnId: 'col-2syl', ipa: '/bɪˈsaɪd/' },
      { text: 'to', correctColumnId: 'col-1syl', ipa: '/tuː/' },
    ],
    explanationVi: '1 âm tiết: on, up, down, in, to. 2 âm tiết: between, under, behind, across, beside.',
    grammarPoint: 'Syllables: 1-syllable vs 2-syllable prepositions',
  }),

  // Part 1 Ex.2: Odd sound MCQ (5 items)
  ...(
    [
      { n: 1, p: 106, opts: ['[u]th[/u]ousand', '[u]th[/u]is', '[u]th[/u]at', '[u]th[/u]e'], ans: 0, exp: 'A. thousand phát âm là /θ/; this, that, the phát âm là /ð/.' },
      { n: 2, p: 106, opts: ['g[u]i[/u]ft', 'k[u]i[/u]nd', 'beh[u]i[/u]nd', '[u]i[/u]ce'], ans: 0, exp: 'A. gift phát âm là /ɪ/; kind, behind, ice phát âm là /aɪ/.' },
      { n: 3, p: 106, opts: ['s[u]ee[/u]', 'd[u]ee[/u]r', 'betw[u]ee[/u]n', 'm[u]ee[/u]t'], ans: 1, exp: 'B. deer phát âm là /ɪə/; see, between, meet phát âm là /iː/.' },
      { n: 4, p: 107, opts: ['th[u]a[/u]nk', 'b[u]a[/u]g', 'm[u]a[/u]ny', '[u]a[/u]nd'], ans: 2, exp: 'C. many phát âm là /e/; thank, bag, and phát âm là /æ/.' },
      { n: 5, p: 107, opts: ['s[u]i[/u]xty', 'sk[u]i[/u]rt', 'sh[u]i[/u]rt', 'b[u]i[/u]rd'], ans: 0, exp: 'A. sixty phát âm là /ɪ/; skirt, shirt, bird phát âm là /ɜː/.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u18-ph-2-${item.n}`,
      unitId: 'unit-18',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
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
      { n: 1, w: 'around', ans: ["a'round"], exp: "a'round nhấn âm tiết thứ hai." },
      { n: 2, w: 'between', ans: ["be'tween", "bet'ween"], exp: "be'tween nhấn âm tiết thứ hai." },
      { n: 3, w: 'beside', ans: ["be'side"], exp: "be'side nhấn âm tiết thứ hai." },
      { n: 4, w: 'under', ans: ["'under"], exp: "'under nhấn âm tiết thứ nhất." },
      { n: 5, w: 'among', ans: ["a'mong"], exp: "a'mong nhấn âm tiết thứ hai." },
      { n: 6, w: 'after', ans: ["'after"], exp: "'after nhấn âm tiết thứ nhất." },
      { n: 7, w: 'over', ans: ["'over"], exp: "'over nhấn âm tiết thứ nhất." },
      { n: 8, w: 'before', ans: ["be'fore"], exp: "be'fore nhấn âm tiết thứ hai." },
      { n: 9, w: 'outside', ans: ["out'side"], exp: "out'side nhấn âm tiết thứ hai." },
      { n: 10, w: 'into', ans: ["'into"], exp: "'into nhấn âm tiết thứ nhất." },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u18-ph-3-${item.n}`,
      unitId: 'unit-18',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 107,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: "Đặt dấu trọng âm (') trước âm tiết được nhấn mạnh (Ví dụ: 'under, be'tween).",
      questionText: `Đánh dấu trọng âm cho từ: ${item.w}`,
      answers: [...item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Word Stress (Prepositions)',
      tags: [item.w],
    })
  ),

  // --- PART 2. I. VOCABULARY ---
  // Vocab Ex.1: Look at the pictures and fill in the blanks (12 items)
  ...(
    [
      { n: 1, p: 107, tpl: 'P_T S_O_', ans: 'PET SHOP', img: '/assets/adv-hk2/u18-pet-shop.svg', vi: 'cửa hàng thú cưng' },
      { n: 2, p: 107, tpl: '_I_T _H_P', ans: 'GIFT SHOP', img: 'wb-u18-gift-shop', vi: 'cửa hàng quà tặng' },
      { n: 3, p: 107, tpl: 'B_HI_D', ans: 'BEHIND', img: '/assets/adv-hk2/u18-prep-behind.svg', vi: 'ở phía sau' },
      { n: 4, p: 107, tpl: 'N_A_', ans: 'NEAR', img: '/assets/adv-hk2/u18-prep-near.svg', vi: 'ở gần' },
      { n: 5, p: 107, tpl: 'O_P_SI_E', ans: 'OPPOSITE', img: '/assets/adv-hk2/u18-prep-opposite.svg', vi: 'đối diện' },
      { n: 6, p: 107, tpl: 'B_T_E_N', ans: 'BETWEEN', img: '/assets/adv-hk2/u18-prep-between.svg', vi: 'ở giữa' },
      { n: 7, p: 107, tpl: 'S_I_T', ans: 'SKIRT', img: 'wb-u18-skirt', vi: 'chân váy' },
      { n: 8, p: 107, tpl: 'T-_HI_T', ans: 'T-SHIRT', img: 'wb-u18-tshirt', vi: 'áo phông' },
      { n: 9, p: 107, tpl: 'D__L', ans: 'DOLL', img: 'wb-u18-doll', vi: 'búp bê' },
      { n: 10, p: 108, tpl: 'S_H_O_ B_G', ans: 'SCHOOL BAG', img: 'wb-u18-school-bag', vi: 'cặp sách' },
      { n: 11, p: 108, tpl: 'S_O_T_ S_O_', ans: 'SPORTS SHOP', img: '/assets/adv-hk2/u18-sports-shop.svg', vi: 'cửa hàng đồ thể thao' },
      { n: 12, p: 108, tpl: 'C_P', ans: 'CAP', img: 'wb-u18-cap', vi: 'mũ lưỡi trai' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u18-voc-1-${item.n}`,
      unitId: 'unit-18',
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

  // Vocab Ex.2: Fill in the blank with the correct place from the table (10 items)
  ...(
    [
      { n: 1, q: "I want to buy a skirt. – Let's go to the _______.", ans: 'clothes shop', exp: 'Mua chân váy (skirt) → đi đến clothes shop (cửa hàng quần áo).' },
      { n: 2, q: "I want to buy a pen and books. – Let's go to the _______.", ans: 'bookshop', exp: 'Mua bút và sách → đi đến bookshop (hiệu sách).' },
      { n: 3, q: "I want to buy some bread. – Let's go to the _______.", ans: 'bakery', exp: 'Mua bánh mì → đi đến bakery (tiệm bánh).' },
      { n: 4, q: "I want to buy a nice gift for my mother. – Let's go to the _______.", ans: 'gift shop', exp: 'Mua quà tặng → đi đến gift shop (cửa hàng quà tặng).' },
      { n: 5, q: "I want to buy some food and drinks. – Let's go to the _______.", ans: 'food shop', exp: 'Mua đồ ăn và đồ uống → đi đến food shop (cửa hàng thực phẩm).' },
      { n: 6, q: "I want to buy trainers. – Let's go to the _______.", ans: 'sports shop', exp: 'Mua giày thể thao (trainers) → đi đến sports shop (cửa hàng đồ thể thao).' },
      { n: 7, q: "I want to buy food for my puppy. – Let's go to the _______.", ans: 'pet shop', exp: 'Mua thức ăn cho cún con → đi đến pet shop (cửa hàng thú cưng).' },
      { n: 8, q: "I want to buy a doll. – Let's go to the _______.", ans: 'toy shop', exp: 'Mua búp bê → đi đến toy shop (cửa hàng đồ chơi).' },
      { n: 9, q: "I want to buy a movie ticket. – Let's go to the _______.", ans: 'cinema', exp: 'Mua vé xem phim → đi đến cinema (rạp chiếu phim).' },
      { n: 10, q: "I want to see animals. – Let's go to the _______.", ans: 'zoo', exp: 'Xem các loài động vật → đi đến zoo (sở thú).' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u18-voc-2-${item.n}`,
      unitId: 'unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
      page: 108,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn tên cửa hàng / địa điểm thích hợp trong khung để điền vào chỗ trống.',
      questionText: item.q,
      wordBank: ['zoo', 'gift shop', 'cinema', 'bookshop', 'sports shop', 'pet shop', 'food shop', 'toy shop', 'clothes shop', 'bakery'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Shops & Places Vocabulary',
    })
  ),

  // Vocab Ex.3: Match words with meanings (10 pairs)
  wbMatch({
    id: 'adv-u18-voc-3',
    unitId: 'unit-18',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 108,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ ở cột A với định nghĩa tương ứng ở cột B.',
    questionText: 'Nối 10 từ vựng chủ đề mua sắm và vị trí với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Price', rightLetter: 'C', rightText: 'the amount of money needed to buy something' },
      { leftText: '2. Guess', rightLetter: 'G', rightText: 'to give an answer about something when you do not know much or anything about it' },
      { leftText: '3. Ice cream', rightLetter: 'E', rightText: 'a very cold, sweet food made from frozen milk or cream, sugar, and a flavour' },
      { leftText: '4. Thousand', rightLetter: 'I', rightText: 'the number 1000' },
      { leftText: '5. Between', rightLetter: 'A', rightText: 'in or through the space that separates two things / people' },
      { leftText: '6. Opposite', rightLetter: 'J', rightText: 'to be in a position on the other side' },
      { leftText: '7. Skirt', rightLetter: 'H', rightText: 'a piece of clothing that fastens at the waist and hangs down around the legs' },
      { leftText: '8. Shirt', rightLetter: 'F', rightText: 'a long- or short-sleeved piece of clothing for the upper part of the body' },
      { leftText: '9. Gift', rightLetter: 'D', rightText: 'a thing that you give to somebody' },
      { leftText: '10. Behind', rightLetter: 'B', rightText: 'in or to a place or situation in back of somebody / something' },
    ],
    explanationVi: '1-C, 2-G, 3-E, 4-I, 5-A, 6-J, 7-H, 8-F, 9-D, 10-B.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, opts: ['behind', 'between', 'where', 'under'], ans: 2, exp: 'where là từ để hỏi; behind, between, under là giới từ chỉ vị trí.' },
      { n: 2, opts: ['skirt', 'shop', 'cap', 't-shirt'], ans: 1, exp: 'shop là cửa hàng; skirt, cap, t-shirt là trang phục.' },
      { n: 3, opts: ['doll', 'bag', 'opposite', 'pen'], ans: 2, exp: 'opposite là giới từ; doll, bag, pen là đồ vật.' },
      { n: 4, opts: ['want', 'buy', 'sell', 'shopping'], ans: 3, exp: 'shopping là danh động từ; want, buy, sell là động từ nguyên mẫu.' },
      { n: 5, opts: ['thousand', 'ninety', 'sixty', 'thirty'], ans: 0, exp: 'thousand là hàng nghìn (1000); ninety, sixty, thirty là số hàng chục.' },
      { n: 6, opts: ['see', 'guess', 'much', 'need'], ans: 2, exp: 'much là từ định lượng; see, guess, need là động từ.' },
      { n: 7, opts: ['parrot', 'pet', 'dog', 'cat'], ans: 1, exp: 'pet là danh từ chung (thú cưng); parrot, dog, cat là con vật cụ thể.' },
      { n: 8, opts: ['where', 'how', 'what', 'over'], ans: 3, exp: 'over là giới từ/trạng từ; where, how, what là từ để hỏi.' },
      { n: 9, opts: ['doll', 'toy', 'bear', 'plane'], ans: 1, exp: 'toy là danh từ chung (đồ chơi); doll, bear, plane là món đồ chơi cụ thể.' },
      { n: 10, opts: ['far', 'near', 'next to', 'beside'], ans: 0, exp: 'far nghĩa là xa; near, next to, beside đều mang nghĩa ở gần/bên cạnh.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u18-voc-4-${item.n}`,
      unitId: 'unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: 109,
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
  // Grammar Ex.1: Look at the pictures and choose the best answers (10 preposition pictures)
  ...(
    [
      { n: 1, p: 109, img: '/assets/adv-hk2/u18-prep-in.svg', opts: ['on', 'in', 'under'], ans: 1, exp: 'Quả bóng ở BÊN TRONG chiếc hộp → B. in.' },
      { n: 2, p: 109, img: '/assets/adv-hk2/u18-prep-in-front-of.svg', opts: ['in front of', 'behind', 'between'], ans: 0, exp: 'Quả bóng ở PHÍA TRƯỚC chiếc hộp → A. in front of.' },
      { n: 3, p: 110, img: '/assets/adv-hk2/u18-prep-on.svg', opts: ['opposite', 'under', 'on'], ans: 2, exp: 'Chú mèo nằm Ở TRÊN chiếc hộp → C. on.' },
      { n: 4, p: 110, img: '/assets/adv-hk2/u18-prep-behind.svg', opts: ['behind', 'far', 'in'], ans: 0, exp: 'Quả bóng ở PHÍA SAU chiếc hộp → A. behind.' },
      { n: 5, p: 110, img: '/assets/adv-hk2/u18-prep-between.svg', opts: ['on', 'among', 'between'], ans: 2, exp: 'Quả bóng ở GIỮA hai chiếc hộp → C. between.' },
      { n: 6, p: 110, img: '/assets/adv-hk2/u18-prep-under.svg', opts: ['on', 'under', 'far'], ans: 1, exp: 'Bạn nhỏ nấp Ở DƯỚI chiếc hộp → B. under.' },
      { n: 7, p: 110, img: '/assets/adv-hk2/u18-prep-beside.svg', opts: ['beside', 'in', 'off'], ans: 0, exp: 'Bạn nhỏ ngồi đọc sách BÊN CẠNH chồng hộp → A. beside.' },
      { n: 8, p: 110, img: '/assets/adv-hk2/u18-prep-opposite.svg', opts: ['opposite', 'behind', 'far'], ans: 0, exp: 'Hai bạn nhỏ đứng ĐỐI DIỆN nhau → A. opposite.' },
      { n: 9, p: 110, img: '/assets/adv-hk2/u18-prep-near.svg', opts: ['over', 'far', 'near'], ans: 2, exp: 'Mũi tên chỉ bạn đứng Ở GẦN → C. near.' },
      { n: 10, p: 110, img: '/assets/adv-hk2/u18-prep-far.svg', opts: ['far', 'near', 'next to'], ans: 0, exp: 'Mũi tên chỉ bạn đứng Ở XA → A. far.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u18-gr-1-${item.n}`,
      unitId: 'unit-18',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và chọn giới từ chỉ vị trí đúng (Look at the pictures and choose).',
      questionText: `Câu ${item.n}: Chọn giới từ mô tả đúng vị trí trong tranh:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Prepositions of Place',
    })
  ),

  // Grammar Ex.2: Fill in the blank with the correct word from the table (10 items)
  ...(
    [
      { n: 1, q: "_______ me, where's the pet shop?", ans: 'Excuse', exp: 'Excuse me: Xin lỗi (khi muốn hỏi đường lịch sự).' },
      { n: 2, q: 'The food shop is _______ the gift shop and the bakery.', ans: 'between', exp: 'between A and B: ở giữa A và B.' },
      { n: 3, q: 'How _______ is that skirt?', ans: 'much', exp: 'Hỏi giá tiền dùng How much...?' },
      { n: 4, q: 'The cap next _______ the shirt is so nice.', ans: 'to', exp: 'next to: ở bên cạnh.' },
      { n: 5, q: 'How _______ bags are there on the shelf?', ans: 'many', exp: 'Hỏi số lượng danh từ đếm được số nhiều (bags) → How many.' },
      { n: 6, q: '_______ is the bakery?', ans: 'Where', exp: 'Hỏi vị trí: Where is the bakery?' },
      { n: 7, q: 'The bookshop is _______ the clothes shop.', ans: 'opposite', exp: 'opposite the clothes shop: đối diện cửa hàng quần áo.' },
      { n: 8, q: 'My daughter wants to _______ a doll.', ans: 'buy', exp: 'wants to buy a doll: muốn mua một con búp bê.' },
      { n: 9, q: 'That pen is ten _______ dong.', ans: 'thousand', exp: 'ten thousand dong: 10.000 đồng.' },
      { n: 10, q: 'The pet shop is _______ there.', ans: 'over', exp: 'over there: ở đằng kia.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u18-gr-2-${item.n}`,
      unitId: 'unit-18',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
      page: 110,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn một từ thích hợp trong bảng để điền vào chỗ trống.',
      questionText: item.q,
      wordBank: ['to', 'opposite', 'many', 'much', 'thousand', 'over', 'between', 'buy', 'Excuse', 'Where'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Shopping & Directions Expressions',
    })
  ),

  // Grammar Ex.3: Match the sentences (10 pairs)
  wbMatch({
    id: 'adv-u18-gr-3',
    unitId: 'unit-18',
    part: 'grammar',
    skillId: 'matching',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 111,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột trái với câu trả lời tương ứng ở cột phải (Match the sentences).',
    questionText: 'Nối 10 cặp câu hỏi – đáp quen thuộc ở Học kỳ 2:',
    pairs: [
      { leftText: '1. Where does she live?', rightLetter: 'I', rightText: 'She lives at 50 To Hieu Street.' },
      { leftText: '2. What does it say?', rightLetter: 'F', rightText: 'It says "Turn left".' },
      { leftText: '3. What does he do?', rightLetter: 'K', rightText: "He's a nurse." },
      { leftText: '4. Where does she go on Sundays?', rightLetter: 'G', rightText: 'She goes to the cinema.' },
      { leftText: "5. What's the weather like?", rightLetter: 'A', rightText: "It's cloudy and windy." },
      { leftText: '6. How can I get to the food stall?', rightLetter: 'C', rightText: 'First go straight, then turn left.' },
      { leftText: '7. When do you watch TV?', rightLetter: 'H', rightText: 'I watch TV in the evening.' },
      { leftText: '8. What does he do on Saturdays?', rightLetter: 'E', rightText: 'He plays tennis.' },
      { leftText: '9. Where is the bakery?', rightLetter: 'D', rightText: "It's next to the gift shop." },
      { leftText: '10. What does she look like?', rightLetter: 'B', rightText: "She's tall and slim." },
    ],
    explanationVi: '1-i, 2-f, 3-k, 4-g, 5-a, 6-c, 7-h, 8-e, 9-d, 10-b.',
    grammarPoint: 'Q&A Review (Units 11–18)',
  }),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, p: 111, q: 'We can see _______ shops at the shopping centre.', opts: ['any', 'a', 'much', 'many'], ans: 3, exp: '"shops" là danh từ đếm được số nhiều trong câu khẳng định → many.' },
      { n: 2, p: 111, q: '_______ 20,000 VND.', opts: ['Is it', 'It be', "It's", 'Its'], ans: 2, exp: 'Nói giá tiền: It\'s 20,000 VND.' },
      { n: 3, p: 111, q: 'The sports shop is between the bookshop _______ the food shop.', opts: ['and', 'to', 'with', 'from'], ans: 0, exp: 'between ... and ...: ở giữa ... và ...' },
      { n: 4, p: 111, q: '_______ is the school bag? – It is 300,000 VND.', opts: ['How', 'How much', 'How many', 'Where'], ans: 1, exp: 'Hỏi giá tiền dùng How much.' },
      { n: 5, p: 111, q: 'Is the cinema _______ to the supermarket?', opts: ['behind', 'beside', 'next', 'near'], ans: 2, exp: 'Có giới từ "to" phía sau → next to.' },
      { n: 6, p: 111, q: 'Guess the _______ of that cap.', opts: ['price', 'prize', 'pride', 'prise'], ans: 0, exp: 'price (giá tiền): Hãy đoán giá chiếc mũ lưỡi trai đó.' },
      { n: 7, p: 111, q: 'The park is _______ the sports centre.', opts: ['in', 'opposite', 'between', 'next'], ans: 1, exp: 'opposite (đối diện) không cần thêm "to" hay "and".' },
      { n: 8, p: 111, q: 'How much _______?', opts: ['is it', 'it is', "it's", 'it'], ans: 0, exp: 'Trật tự câu hỏi: How much is it?' },
      { n: 9, p: 112, q: "Let's go to the _______ to buy some toys.", opts: ['toy shop', 'pet shop', 'bakery', 'sports shop'], ans: 0, exp: 'Mua đồ chơi (toys) → toy shop.' },
      { n: 10, p: 112, q: 'The bakery is _______ the bookshop.', opts: ['next', 'far', 'front', 'behind'], ans: 3, exp: 'behind (ở phía sau) đi trực tiếp với danh từ; next cần "to", far cần "from", front cần "in front of".' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u18-gr-4-${item.n}`,
      unitId: 'unit-18',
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
      grammarPoint: 'Unit 18 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u18-gr-5-1',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 1,
    sourceDocument: SRC,
    sentence: 'The sports shop is next the food stall.',
    wrongToken: 'next',
    replacements: ['next to'],
    correctedSentence: 'The sports shop is next to the food stall.',
    explanationVi: 'Cụm giới từ chỉ vị trí bên cạnh là "next to".',
  }),
  wbError({
    id: 'adv-u18-gr-5-2',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 2,
    sourceDocument: SRC,
    sentence: 'How many is that cap?',
    wrongToken: 'many',
    replacements: ['much'],
    correctedSentence: 'How much is that cap?',
    explanationVi: 'Hỏi giá tiền dùng "How much", không dùng "How many".',
  }),
  wbError({
    id: 'adv-u18-gr-5-3',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Where the bakery?',
    wrongToken: 'Where',
    replacements: ["Where's", 'Where is'],
    correctedSentence: 'Where is the bakery?',
    explanationVi: 'Câu thiếu động từ to be → sửa "Where" thành "Where\'s" hoặc "Where is".',
  }),
  wbError({
    id: 'adv-u18-gr-5-4',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 4,
    sourceDocument: SRC,
    sentence: 'The clothes shop opposite the pet shop.',
    wrongToken: 'opposite',
    replacements: ['is opposite'],
    correctedSentence: 'The clothes shop is opposite the pet shop.',
    explanationVi: 'Câu thiếu động từ to be "is" trước giới từ "opposite".',
  }),
  wbError({
    id: 'adv-u18-gr-5-5',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 5,
    sourceDocument: SRC,
    sentence: "It's sixty thousands dong.",
    wrongToken: 'thousands',
    replacements: ['thousand'],
    correctedSentence: "It's sixty thousand dong.",
    explanationVi: 'Sau số đếm cụ thể (sixty), "thousand" không thêm -s → sixty thousand dong.',
  }),
  wbError({
    id: 'adv-u18-gr-5-6',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 6,
    sourceDocument: SRC,
    sentence: 'What you want to buy at the gift shop?',
    wrongToken: 'you',
    replacements: ['do you'],
    correctedSentence: 'What do you want to buy at the gift shop?',
    explanationVi: 'Câu hỏi với động từ thường "want" cần trợ động từ "do": What do you want...?',
  }),
  wbError({
    id: 'adv-u18-gr-5-7',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 7,
    sourceDocument: SRC,
    sentence: 'She want to buy an ice cream.',
    wrongToken: 'want',
    replacements: ['wants'],
    correctedSentence: 'She wants to buy an ice cream.',
    explanationVi: 'Chủ ngữ số ít "She" → chia động từ "wants".',
  }),
  wbFillBlank({
    id: 'adv-u18-gr-5-8',
    unitId: 'unit-18',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 8,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai trong câu sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "How much the skirt over there?" → Viết lại câu đúng:',
    answers: ['How much is the skirt over there?'],
    explanationVi: 'Câu thiếu động từ to be "is": How much is the skirt over there?',
    grammarPoint: 'Error Correction',
  }),
  wbError({
    id: 'adv-u18-gr-5-9',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Is there a food shop near here? – Yes, it is.',
    wrongToken: 'it',
    replacements: ['there'],
    correctedSentence: 'Is there a food shop near here? – Yes, there is.',
    explanationVi: 'Câu hỏi "Is there...?" phải trả lời "Yes, there is."',
  }),
  wbError({
    id: 'adv-u18-gr-5-10',
    unitId: 'unit-18',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 112,
    num: 10,
    sourceDocument: SRC,
    sentence: 'The toy shop is near bookshop.',
    wrongToken: 'bookshop',
    replacements: ['the bookshop'],
    correctedSentence: 'The toy shop is near the bookshop.',
    explanationVi: 'Trước danh từ chỉ địa điểm xác định cần có mạo từ "the": near the bookshop.',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, p: 112, opts: ['to', 'from', 'on', 'at'], ans: 1, exp: 'I am from Viet Nam: Tôi đến từ Việt Nam.' },
      { n: 2, p: 112, opts: ['similar', 'other', 'different', 'same'], ans: 3, exp: 'in the same class: học cùng một lớp.' },
      { n: 3, p: 113, opts: ['in', 'on', 'at', 'of'], ans: 0, exp: 'in the city: ở trong thành phố.' },
      { n: 4, p: 113, opts: ['need', 'want', 'favourite', 'like'], ans: 2, exp: 'favourite subject: môn học yêu thích.' },
      { n: 5, p: 113, opts: ['Viet nam', 'Vietnamese', 'Viet Nam', 'Viet Namese'], ans: 1, exp: 'Môn Tiếng Việt là "Vietnamese".' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u18-rd-1-${item.n}`,
      unitId: 'unit-18',
      part: 'reading',
      passageId: 'adv-u18-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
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
      { n: 1, st: 'The boy wants to buy a shirt.', isT: false, exp: 'Sai. Cậu bé muốn mua áo phông ("T-shirt"), không phải áo sơ mi ("shirt").' },
      { n: 2, st: 'The shopkeeper gives him the blue T-shirt first.', isT: false, exp: 'Sai. Người bán hàng đưa cậu bé xem chiếc áo màu xanh lá ("The green one") trước.' },
      { n: 3, st: 'The green T-shirt is very big for his mother.', isT: true, exp: 'Đúng. Cậu bé nói: "Oh, it\'s very big for my mother."' },
      { n: 4, st: 'The blue T-shirt is 80,000 VND.', isT: false, exp: 'Sai. Chiếc áo màu xanh dương có giá 72,000 VND.' },
      { n: 5, st: 'The boy takes the blue T-shirt.', isT: true, exp: 'Đúng. Cậu bé nói: "OK, I take it."' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u18-rd-2-${item.n}`,
      unitId: 'unit-18',
      part: 'reading',
      passageId: 'adv-u18-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 113,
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
      { n: 1, p: 113, q: 'How old is Linh?', ans: ["She's nine years old.", 'She is nine years old.', 'Linh is nine years old.'], exp: 'Bài đọc ghi "I\'m nine years old."' },
      { n: 2, p: 114, q: 'What subjects does she have on Fridays?', ans: ['She has Art, Music, Maths and English on Friday.', 'She has Art, Music, Maths and English on Fridays.', 'She has Art, Music, Maths and English.'], exp: 'Bài đọc ghi "It\'s Friday today. I have Art, Music, Maths and English at school."' },
      { n: 3, p: 114, q: "What's her favourite subject?", ans: ["It's music.", 'It is music.', 'Her favourite subject is music.'], exp: 'Bài đọc ghi "My favourite subject is music."' },
      { n: 4, p: 114, q: 'Why does she like music?', ans: ['Because she wants to be a singer when she grows up.', 'She likes it because she wants to be a singer when she grows up.'], exp: 'Bài đọc ghi "I like it because I want to be a singer when I grow up."' },
      { n: 5, p: 114, q: 'Does she like singing English songs?', ans: ['Yes, she does.'], exp: 'Bài đọc ghi "I also like English because I like singing English songs."' },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u18-rd-3-${item.n}`,
      unitId: 'unit-18',
      part: 'reading',
      passageId: 'adv-u18-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và viết câu trả lời đầy đủ cho câu hỏi.',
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
        tokens: ['What', 'do', 'you', 'want', 'to', 'buy', 'at', 'the', 'pet', 'shop', '?'],
        ans: ['What do you want to buy at the pet shop?'],
        exp: 'What do you want to buy at the pet shop?',
      },
      {
        n: 2,
        tokens: ['Is', 'that', 'shirt', 'over', 'there', '300,000', 'VND', '?'],
        ans: ['Is that shirt over there 300,000 VND?'],
        exp: 'Is that shirt over there 300,000 VND?',
      },
      {
        n: 3,
        tokens: ['How', 'much', 'are', 'those', 'pens', '?'],
        ans: ['How much are those pens?'],
        exp: 'How much are those pens?',
      },
      {
        n: 4,
        tokens: ['Excuse', 'me,', 'where', 'is', 'the', 'bakery', '?'],
        ans: ['Excuse me, where is the bakery?'],
        exp: 'Excuse me, where is the bakery?',
      },
      {
        n: 5,
        tokens: ['The', 'toy', 'shop', 'is', 'next', 'to', 'the', 'sports', 'shop', '.'],
        ans: ['The toy shop is next to the sports shop.', 'The sports shop is next to the toy shop.'],
        exp: 'The toy shop is next to the sports shop. (hoặc The sports shop is next to the toy shop.)',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u18-wr-1-${item.n}`,
      unitId: 'unit-18',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: 114,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: Where is the ...? (5 items)
  ...(
    [
      {
        n: 1,
        p: 114,
        prompt: 'Where / sports shop?  |  It / between / bookshop / bakery.',
        qAns: ['Where is the sports shop?', "Where's the sports shop?"],
        aAns: ['It is between the bookshop and the bakery.', "It's between the bookshop and the bakery."],
        exp: 'Where is the sports shop? – It is between the bookshop and the bakery.',
      },
      {
        n: 2,
        p: 115,
        prompt: 'Where / clothes shop?  |  It / near / gift shop.',
        qAns: ['Where is the clothes shop?', "Where's the clothes shop?"],
        aAns: ['It is near the gift shop.', "It's near the gift shop."],
        exp: 'Where is the clothes shop? – It is near the gift shop.',
      },
      {
        n: 3,
        p: 115,
        prompt: 'Where / food stall?  |  It / behind / toy shop.',
        qAns: ['Where is the food stall?', "Where's the food stall?"],
        aAns: ['It is behind the toy shop.', "It's behind the toy shop."],
        exp: 'Where is the food stall? – It is behind the toy shop.',
      },
      {
        n: 4,
        p: 115,
        prompt: 'Where / cinema?  |  It / front / supermarket.',
        qAns: ['Where is the cinema?', "Where's the cinema?"],
        aAns: ['It is in front of the supermarket.', "It's in front of the supermarket."],
        exp: 'Where is the cinema? – It is in front of the supermarket.',
      },
      {
        n: 5,
        p: 115,
        prompt: 'Where / bakery?  |  It / beside / bookshop.',
        qAns: ['Where is the bakery?', "Where's the bakery?"],
        aAns: ['It is beside the bookshop.', "It's beside the bookshop."],
        exp: 'Where is the bakery? – It is beside the bookshop.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u18-wr-2-t1-${item.n}`,
      unitId: 'unit-18',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi vị trí và câu trả lời hoàn chỉnh dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [{ answers: [...item.qAns] }, { answers: [...item.aAns] }],
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Asking Shop Locations',
    })
  ),

  // Writing Ex.2 Task 2: How much is / are ...? (5 items)
  ...(
    [
      {
        n: 1,
        p: 115,
        prompt: 'How much / this white shirt?  |  It / 500,000 dong.',
        qAns: ['How much is this white shirt?'],
        aAns: ["It's 500,000 dong.", 'It is 500,000 dong.'],
        exp: "How much is this white shirt? – It's 500,000 dong.",
      },
      {
        n: 2,
        p: 116,
        prompt: 'How much / these shoes?  |  They / 950,000 dong.',
        qAns: ['How much are these shoes?'],
        aAns: ['They are 950,000 dong.', "They're 950,000 dong."],
        exp: 'How much are these shoes? – They are 950,000 dong.',
      },
      {
        n: 3,
        p: 116,
        prompt: 'How much / doll?  |  It / 280,000 dong.',
        qAns: ['How much is the doll?'],
        aAns: ['It is 280,000 dong.', "It's 280,000 dong."],
        exp: 'How much is the doll? – It is 280,000 dong.',
      },
      {
        n: 4,
        p: 116,
        prompt: 'How much / that cap?  |  It / 80,000 dong.',
        qAns: ['How much is that cap?'],
        aAns: ['It is 80,000 dong.', "It's 80,000 dong."],
        exp: 'How much is that cap? – It is 80,000 dong.',
      },
      {
        n: 5,
        p: 116,
        prompt: 'How much / those books?  |  They / 150,000 dong.',
        qAns: ['How much are those books?'],
        aAns: ['They are 150,000 dong.', "They're 150,000 dong."],
        exp: 'How much are those books? – They are 150,000 dong.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u18-wr-2-t2-${item.n}`,
      unitId: 'unit-18',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi giá tiền và câu trả lời hoàn chỉnh dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: [{ answers: [...item.qAns] }, { answers: [...item.aAns] }],
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Asking Prices',
    })
  ),
];
