import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK1_SOURCE_DOC } from './workbookBank/catalog';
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
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK1_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs1-u1-p1',
    title: 'Unit 1 (Luyện chuyên sâu) – Ex.10 & Ex.11: Minh’s Self-Introduction',
    page: 14,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u1-table-tennis.svg',
    content:
      "Hi, everyone. Let me introduce myself. My name's Minh. I'm a new pupil in Class 5A. I live in a small city with my parents. My favourite sport is table tennis. I often play it with my classmates in the school playground. My favourite subject is English. Learning English is difficult but fun. My favourite food is salad. It's yummy and healthy. That's all about me!",
  }),
  wbPassage({
    id: 'g5-lcs1-u1-p2',
    title: 'Unit 1 (Luyện chuyên sâu) – Ex.12: Adam & Duong',
    page: 15,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u1-big-fan.svg',
    content:
      "Adam: Hi, I'm Adam. I'm in Class 5C. I live in the mountains. My favourite colour is black. My favourite subject is Art. My favourite animals are cats and dolphins. I love playing football. I'm a big fan of Manchester United.\n\nDuong: Hello, my name is Duong. I'm in Grade 5. I live in the countryside. I like singing so Music is my favourite subject. Chess is my favourite sport. My favourite animals are dolphins and pandas. My favourite colour is pink.",
  }),
  wbPassage({
    id: 'g5-lcs1-u2-p1',
    title: 'Unit 2 (Luyện chuyên sâu) – Ex.10 & Ex.11: Ngan’s Family Homes',
    page: 27,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u2-hometown-view.svg',
    content:
      "Hi, my name is Ngan. I live in Ho Chi Minh City. It's a large city in Viet Nam. I live in a house with my parents. My address is 30 Bui Vien Street. I have a sister and a brother. My sister lives in a small flat in Ha Noi. My brother lives in a building in Da Nang. They're both far from us.",
  }),
];

export const G5_INTENSIVE_HK1_U1_U2_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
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
  // UNIT 1: ALL ABOUT ME (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 10–18)
  // =========================================================================

  // Exercise 1 (tr. 10): Put the words into the correct column depending on the stressed syllable
  wbColumnSort({
    id: 'g5-lcs1-u1-ex1-1',
    unitId: 'g5-unit-1',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.1 (Word Stress Sort)',
    page: 10,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 10 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Put the words into the correct column depending on the stressed syllable.',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'dolphin", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: a'bout", accentColor: 'violet' },
    ],
    items: [
      { text: 'colour', correctColumnId: 's1', ipa: '/ˈkʌlə(r)/' },
      { text: 'about', correctColumnId: 's2', ipa: '/əˈbaʊt/' },
      { text: 'birthday', correctColumnId: 's1', ipa: '/ˈbɜːθdeɪ/' },
      { text: 'dolphin', correctColumnId: 's1', ipa: '/ˈdɒlfɪn/' },
      { text: 'tennis', correctColumnId: 's1', ipa: '/ˈtenɪs/' },
      { text: 'goodbye', correctColumnId: 's2', ipa: '/ˌɡʊdˈbaɪ/' },
      { text: 'swimming', correctColumnId: 's1', ipa: '/ˈswɪmɪŋ/' },
      { text: 'subject', correctColumnId: 's1', ipa: '/ˈsʌbdʒɪkt/' },
      { text: 'football', correctColumnId: 's1', ipa: '/ˈfʊtbɔːl/' },
      { text: 'yourself', correctColumnId: 's2', ipa: '/jɔːˈself/' },
    ],
    grammarPoint: 'Word Stress (Trọng âm danh từ 2 âm tiết Unit 1)',
    explanationVi: "Trọng âm 1: 'colour, 'birthday, 'dolphin, 'tennis, 'swimming, 'subject, 'football. Trọng âm 2: a'bout, good'bye, your'self.",
  }),

  // Exercise 2 (tr. 10): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['panda', 'pizza', 'sandwich', 'between'], ans: 3, vi: "between /bɪˈtwiːn/ nhấn âm 2; panda, pizza, sandwich nhấn âm 1." },
      { num: 2, opts: ['city', 'colour', 'guitar', 'tennis'], ans: 2, vi: "guitar /ɡɪˈtɑː(r)/ nhấn âm 2; city, colour, tennis nhấn âm 1." },
      { num: 3, opts: ['yellow', 'birthday', 'centre', 'giraffe'], ans: 3, vi: "giraffe /dʒəˈrɑːf/ nhấn âm 2; yellow, birthday, centre nhấn âm 1." },
      { num: 4, opts: ['July', 'August', 'April', 'England'], ans: 0, vi: "July /dʒuˈlaɪ/ nhấn âm 2; August, April, England nhấn âm 1." },
      { num: 5, opts: ['football', 'chicken', 'hello', 'village'], ans: 2, vi: "hello /həˈləʊ/ nhấn âm 2; football, chicken, village nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u1-ex2-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.2 (Odd Stress)',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có vị trí trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Trọng âm khác loại Unit 1)',
      explanationVi: it.vi,
    })
  ),

  // Phonics Studio Odd-Sound bonus (Unit 1 — no stress keywords so it feeds 'odd-sound')
  wbMcq({
    id: 'g5-lcs1-u1-ph-1',
    unitId: 'g5-unit-1',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ngữ âm (Odd Sound)',
    page: 10,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. c[i]ty   B. sw[i]m   C. ch[i]cken   D. l[i]ke',
    options: ['city', 'swim', 'chicken', 'like'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /ɪ/ vs /aɪ/',
    explanationVi: 'like phát âm /aɪ/; city, swim, chicken phát âm /ɪ/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u1-ph-2',
    unitId: 'g5-unit-1',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ngữ âm (Odd Sound)',
    page: 10,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. s[a]ndwich   B. p[a]nda   C. [a]nimal   D. b[a]ll',
    options: ['sandwich', 'panda', 'animal', 'ball'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /æ/ vs /ɔː/',
    explanationVi: 'ball phát âm /ɔː/; sandwich, panda, animal phát âm /æ/.',
  }),

  // Exercise 3 (tr. 11): Look at the pictures and complete the words with the missing letters (8 câu)
  ...(
    [
      { num: 1, tpl: 'c_t_', ans: 'city', img: '/assets/illustrations/wb-city.png', vi: 'city: thành phố (c-i-t-y).' },
      { num: 2, tpl: 'do_ph__', ans: 'dolphin', img: '/assets/illustrations/wb-dolphin.png', vi: 'dolphin: cá heo (d-o-l-p-h-i-n).' },
      { num: 3, tpl: 'c__ntr_s_de', ans: 'countryside', img: '/assets/illustrations/wb-countryside.png', vi: 'countryside: vùng nông thôn.' },
      { num: 4, tpl: 'ta_l_ t__nis', ans: 'table tennis', img: '/assets/g5-adv-hk1/u1-table-tennis.svg', vi: 'table tennis: môn bóng bàn.' },
      { num: 5, tpl: 'an_ma_', ans: 'animal', img: '/assets/g5-adv-hk1/u1-animals.svg', vi: 'animal: động vật.' },
      { num: 6, tpl: 'p_nd_', ans: 'panda', img: '/assets/illustrations/wb-panda.png', vi: 'panda: gấu trúc.' },
      { num: 7, tpl: 'c_ic_e_', ans: 'chicken', img: '/assets/illustrations/wb-chicken.png', vi: 'chicken: con gà / thịt gà.' },
      { num: 8, tpl: 's_or_', ans: 'sport', img: '/assets/illustrations/wb-sports.png', vi: 'sport: môn thể thao.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u1-ex3-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.3 (Missing Letters)',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete the word: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 11): Complete the sentences with the words you've found in Exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'My cousin lives in a big _______ in Japan. There are many tall buildings there.', ans: ['city'], vi: 'big city: thành phố lớn (có nhiều tòa nhà cao tầng).' },
      { num: 2, q: "_______ is Jane's favourite sport. She plays it every day.", ans: ['Table tennis', 'table tennis'], vi: 'Table tennis: môn bóng bàn.' },
      { num: 3, q: "My favourite _______ is a panda. I think it's very cute.", ans: ['animal'], vi: 'favourite animal: loài vật yêu thích.' },
      { num: 4, q: "What's your favourite animal? – It's a _______.", ans: ['dolphin'], vi: 'dolphin: cá heo (từ còn lại trong nhóm động vật ở Ex.3).' },
      { num: 5, q: 'The giant _______, a black-and-white bear, has a body that is typical of bears.', ans: ['panda'], vi: 'giant panda: gấu trúc khổng lồ (màu đen trắng).' },
      { num: 6, q: 'Our grandparents live in a small village in the _______.', ans: ['countryside'], vi: 'in the countryside: ở vùng nông thôn.' },
      { num: 7, q: "What's your favourite food? – It's fried _______.", ans: ['chicken'], vi: 'fried chicken: gà rán.' },
      { num: 8, q: "Baseball is my father's favourite _______.", ans: ['sport'], vi: 'favourite sport: môn thể thao yêu thích.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs1-u1-ex4-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.4 (Word Bank)',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ tìm được ở Bài 3 để hoàn thành câu.',
      questionText: it.q,
      wordBank: ['city', 'dolphin', 'countryside', 'table tennis', 'animal', 'panda', 'chicken', 'sport'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 11–12): Look at the pictures and unscramble the following words (#2–10)
  ...(
    [
      { num: 2, sc: 't-o-o-f-l-a-b-l', ans: 'football', img: '/assets/g5-intensive-hk2/u14-football.svg', vi: 'football: bóng đá.' },
      { num: 3, sc: 'w-b-o-r-n', ans: 'brown', img: '/assets/g5-intensive-hk1/u1-brown.svg', vi: 'brown: màu nâu.' },
      { num: 4, sc: 's-h-c-p-i', ans: 'chips', img: '/assets/g5-intensive-hk2/u13-pizza-chips.svg', vi: 'chips: khoai tây chiên.' },
      { num: 5, sc: 'e-n-t-t-i-k', ans: 'kitten', img: '/assets/g5-intensive-hk1/u1-kitten.svg', vi: 'kitten: mèo con.' },
      { num: 6, sc: 'm-w-s-i', ans: 'swim', img: '/assets/g5-intensive-hk2/u20-swimming.svg', vi: 'swim: bơi lội.' },
      { num: 7, sc: 'a-p-z-i-z', ans: 'pizza', img: '/assets/g5-intensive-hk1/u1-pizza.svg', vi: 'pizza: bánh pizza.' },
      { num: 8, sc: 'i-v-g-e-l-l-a', ans: 'village', img: '/assets/g5-intensive-hk1/u2-hometown-view.svg', vi: 'village: ngôi làng.' },
      { num: 9, sc: 'y-i-t-c', ans: 'city', img: '/assets/illustrations/wb-city.png', vi: 'city: thành phố.' },
      { num: 10, sc: 'm-i-n-a-l-a', ans: 'animal', img: '/assets/g5-adv-hk1/u1-animals.svg', vi: 'animal: động vật.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs1-u1-ex5-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.5 (Unscramble)',
      page: 12,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 13): Circle the odd one out (10 câu)
  ...(
    [
      { num: 1, opts: ['tiger', 'cat', 'pink', 'rabbit'], ans: 2, vi: 'pink là màu sắc; các từ còn lại là động vật.' },
      { num: 2, opts: ['bread', 'mountain', 'countryside', 'city'], ans: 0, vi: 'bread là thức ăn; các từ còn lại là địa điểm.' },
      { num: 3, opts: ['rice', 'football', 'chicken', 'hamburger'], ans: 1, vi: 'football là môn thể thao; các từ còn lại là đồ ăn.' },
      { num: 4, opts: ['basketball', 'parrot', 'volleyball', 'badminton'], ans: 1, vi: 'parrot là động vật (con vẹt); các từ còn lại là môn thể thao.' },
      { num: 5, opts: ['blue', 'white', 'class', 'yellow'], ans: 2, vi: 'class (lớp học) không phải màu sắc.' },
      { num: 6, opts: ['panda', 'Maths', 'elephant', 'peacock'], ans: 1, vi: 'Maths là môn học; các từ còn lại là động vật.' },
      { num: 7, opts: ['grey', 'play', 'swim', 'jump'], ans: 0, vi: 'grey là tính từ chỉ màu sắc; các từ còn lại là động từ.' },
      { num: 8, opts: ['beef', 'chocolate', 'sausage', 'plane'], ans: 3, vi: 'plane (máy bay) là phương tiện; các từ còn lại là đồ ăn.' },
      { num: 9, opts: ['beautifully', 'dance', 'sing', 'run'], ans: 0, vi: 'beautifully là trạng từ; các từ còn lại là động từ.' },
      { num: 10, opts: ['class', 'school', 'live', 'grade'], ans: 2, vi: 'live là động từ; các từ còn lại là danh từ về trường lớp.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u1-ex6-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.6 (Odd One Out)',
      page: 13,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại so với các từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Categories (Unit 1)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 13–14): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: "What's your favourite _______? – It's a tortoise.", opts: ['colour', 'sport', 'food', 'pet'], ans: 3, vi: 'tortoise (con rùa) là thú cưng → pet.' },
      { num: 2, q: 'Can you _______ me about yourself? – I live in the mountains.', opts: ['tell', 'telling', 'tells', 'told'], ans: 0, vi: 'Sau Can + chủ ngữ + động từ nguyên mẫu (tell).' },
      { num: 3, q: "_______'s your favourite food? – It's beef noodle soup.", opts: ['Where', 'What', 'When', 'How'], ans: 1, vi: "Hỏi món ăn yêu thích: What's your favourite food?" },
      { num: 4, q: "Ben's favourite _______ is swimming.", opts: ['colour', 'sport', 'food', 'pet'], ans: 1, vi: 'swimming (bơi lội) là môn thể thao → sport.' },
      { num: 5, q: "My name is Quang. I'm _______ Class 5D.", opts: ['to', 'up', 'on', 'in'], ans: 3, vi: 'Học lớp nào dùng giới từ in: in Class 5D.' },
      { num: 6, q: 'Andy lives in the _______. There are many rice fields in his place.', opts: ['town', 'city', 'countryside', 'city centre'], ans: 2, vi: 'Có nhiều cánh đồng lúa (rice fields) → countryside.' },
      { num: 7, q: "My sister's favourite colour is _______.", opts: ['red', 'fish', 'dog', 'tennis'], ans: 0, vi: 'colour (màu sắc) → red.' },
      { num: 8, q: "Can you tell me _______ yourself? – My name is Lan Anh. I'm in Class 5A.", opts: ['of', 'about', 'to', 'in'], ans: 1, vi: 'tell someone about something: kể cho ai về điều gì.' },
      { num: 9, q: 'Does Phuong like lions? – No, she _______.', opts: ['does', "don't", "isn't", "doesn't"], ans: 3, vi: "Câu hỏi với Does + she → phủ định: No, she doesn't." },
      { num: 10, q: "Jimmy's favourite _______ are Maths and Science.", opts: ['colours', 'sports', 'subjects', 'animals'], ans: 2, vi: 'Maths và Science là các môn học → subjects.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u1-ex7-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.7 (Multiple Choice)',
      page: it.num === 10 ? 14 : 13,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng A, B, C hoặc D để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Unit 1 Grammar & Favourites',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 14): Complete the conversation with the words in the box
  wbMultiBlank({
    id: 'g5-lcs1-u1-ex8-1',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.8 (Dialogue Completion)',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung điền vào 5 chỗ trống để hoàn thành đoạn hội thoại giữa Linh và Ngọc.',
    questionText: 'Complete the conversation between Linh and Ngoc.',
    wordBank: ['badminton', 'fried chicken', 'play', 'live', 'yourself'],
    segments: [
      'Linh: Can you tell me about (1) ',
      '?\nNgoc: My name is Ngoc. I (2) ',
      " in the city.\nLinh: What's your favourite food, Ngoc?\nNgoc: It's (3) ",
      ". It's so delicious.\nLinh: Great! What's your favourite sport?\nNgoc: It's (4) ",
      ".\nLinh: Why do you like it?\nNgoc: Because it's easy to play and I can (5) ",
      ' it with my father every day.',
    ],
    blanks: [
      { answers: ['yourself'] },
      { answers: ['live'] },
      { answers: ['fried chicken'] },
      { answers: ['badminton'] },
      { answers: ['play'] },
    ],
    grammarPoint: 'Introducing Yourself & Favourites',
    explanationVi: '(1) yourself · (2) live · (3) fried chicken · (4) badminton · (5) play.',
  }),

  // Exercise 9 (tr. 14): Match the question in column A with the suitable answer in column B (6 pairs)
  wbMatch({
    id: 'g5-lcs1-u1-ex9-1',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.9 (Q&A Matching)',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match the question in column A with the suitable answer in column B.',
    pairs: [
      { leftText: '1. Where were you yesterday?', rightLetter: 'C', rightText: 'I was in the supermarket with my mom.' },
      { leftText: '2. Do you like kittens?', rightLetter: 'E', rightText: "Yes, I do. They're cute." },
      { leftText: "3. What's your favourite subject?", rightLetter: 'A', rightText: 'My favourite subject is Art.' },
      { leftText: '4. Does your sister like black and pink?', rightLetter: 'B', rightText: 'Yes. Those are her favourite colours.' },
      { leftText: '5. Why do you like fish and chips?', rightLetter: 'D', rightText: "Because it's yummy." },
      { leftText: "6. When's your birthday?", rightLetter: 'F', rightText: "It's on the 24th of June." },
    ],
    grammarPoint: 'WH-Questions & Yes/No Questions',
    explanationVi: '1-C · 2-E · 3-A · 4-B · 5-D · 6-F.',
  }),

  // Exercise 10 (tr. 14): Read and complete the text with the words in the box
  wbMultiBlank({
    id: 'g5-lcs1-u1-ex10-1',
    unitId: 'g5-unit-1',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.10 (Reading Cloze)',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u1-table-tennis.svg',
    instruction: 'Đọc đoạn văn giới thiệu bản thân của Minh và điền từ thích hợp từ khung vào 5 chỗ trống.',
    questionText: 'Read and complete the text with the words in the box.',
    wordBank: ['sport', 'about', 'food', 'English', 'introduce'],
    segments: [
      'Hi, everyone. Let me (1) ',
      " myself. My name's Minh. I'm a new pupil in Class 5A. I live in a small city with my parents. My favourite (2) ",
      ' is table tennis. I often play it with my classmates in the school playground. My favourite subject is (3) ',
      '. Learning English is difficult but fun. My favourite (4) ',
      " is salad. It's yummy and healthy. That's all (5) ",
      ' me!',
    ],
    blanks: [
      { answers: ['introduce'] },
      { answers: ['sport'] },
      { answers: ['English'] },
      { answers: ['food'] },
      { answers: ['about'] },
    ],
    grammarPoint: 'Reading Cloze (All About Me)',
    explanationVi: '(1) introduce · (2) sport · (3) English · (4) food · (5) about.',
  }),

  // Exercise 11 (tr. 15): Read the text again and answer the questions (6 câu)
  ...(
    [
      { num: 1, q: "What's his name?", ans: ["His name is Minh.", "His name's Minh.", "Minh."], vi: "Trong bài: My name's Minh → His name is Minh." },
      { num: 2, q: 'What class is he in?', ans: ["He is in Class 5A.", "He's in Class 5A.", "Class 5A."], vi: "Trong bài: I'm a new pupil in Class 5A → He is in Class 5A." },
      { num: 3, q: 'Who does he live with?', ans: ['He lives with his parents.', 'His parents.'], vi: 'Trong bài: I live in a small city with my parents → He lives with his parents.' },
      { num: 4, q: "What's his favourite sport?", ans: ['His favourite sport is table tennis.', "It's table tennis.", 'Table tennis.'], vi: 'Trong bài: My favourite sport is table tennis.' },
      { num: 5, q: 'What does he think about learning English?', ans: ['He thinks it is difficult but fun.', 'He thinks learning English is difficult but fun.', 'It is difficult but fun.', 'Difficult but fun.'], vi: 'Trong bài: Learning English is difficult but fun.' },
      { num: 6, q: "What's his favourite food?", ans: ['His favourite food is salad.', "It's salad.", 'Salad.'], vi: 'Trong bài: My favourite food is salad.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u1-ex11-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.11 (Reading Q&A)',
      page: 15,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u1-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn về Minh và viết câu trả lời ngắn gọn, đúng ngữ pháp.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 15–16): Read the texts (Adam & Duong) and choose the right person (5 câu)
  ...(
    [
      { num: 1, q: 'Who is in Grade 5?', opts: ['Adam', 'Duong', 'Both Adam and Duong'], ans: 2, vi: 'Adam học Class 5C (lớp 5) và Duong học Grade 5 → Cả hai bạn (Both Adam and Duong).' },
      { num: 2, q: 'Who likes black?', opts: ['Adam', 'Duong', 'Both Adam and Duong'], ans: 0, vi: 'Adam: "My favourite colour is black."' },
      { num: 3, q: 'Who is a fan of Manchester United?', opts: ['Adam', 'Duong', 'Both Adam and Duong'], ans: 0, vi: 'Adam: "I\'m a big fan of Manchester United."' },
      { num: 4, q: 'Who likes dolphins?', opts: ['Adam', 'Duong', 'Both Adam and Duong'], ans: 2, vi: 'Cả Adam (cats and dolphins) và Duong (dolphins and pandas) đều thích cá heo.' },
      { num: 5, q: 'Who loves singing?', opts: ['Adam', 'Duong', 'Both Adam and Duong'], ans: 1, vi: 'Duong: "I like singing so Music is my favourite subject."' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u1-ex12-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.12 (Adam vs Duong)',
      page: it.num <= 2 ? 15 : 16,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u1-p2',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn giới thiệu của Adam và Dương rồi chọn người phù hợp (Adam, Duong hoặc cả hai).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Reading Comparison',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 16): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-1',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 1,
    sourceDocument: SRC,
    sentence: 'What do you live? - I live in a small town in Viet Nam.',
    wrongToken: 'What',
    replacements: ['Where'],
    correctedSentence: 'Where do you live? - I live in a small town in Viet Nam.',
    explanationVi: 'Hỏi nơi sinh sống dùng "Where" (Where do you live?), không dùng "What".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-2',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 2,
    sourceDocument: SRC,
    sentence: 'My favourite subject are Maths.',
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: 'My favourite subject is Maths.',
    explanationVi: 'Chủ ngữ "My favourite subject" ở số ít → dùng "is".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-3',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Can you tell me about youself?',
    wrongToken: 'youself?',
    replacements: ['yourself', 'yourself?'],
    correctedSentence: 'Can you tell me about yourself?',
    explanationVi: 'Chính tả đúng của đại từ phản thân là "yourself" (có chữ r).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-4',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Mark is a new pupil on class 5A.',
    wrongToken: 'on',
    replacements: ['in'],
    correctedSentence: 'Mark is a new pupil in class 5A.',
    explanationVi: 'Học ở lớp nào dùng giới từ "in" (in Class 5A), không dùng "on".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-5',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Her name is Lan. She favourite food is fish.',
    wrongToken: 'She',
    replacements: ['Her'],
    correctedSentence: 'Her name is Lan. Her favourite food is fish.',
    explanationVi: 'Trước danh từ "favourite food" phải dùng tính từ sở hữu "Her".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-6',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 6,
    sourceDocument: SRC,
    sentence: "My best friend's favourite sport is swim.",
    wrongToken: 'swim.',
    replacements: ['swimming', 'swimming.'],
    correctedSentence: "My best friend's favourite sport is swimming.",
    explanationVi: 'Tên môn thể thao bơi lội là danh động từ "swimming".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-7',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 7,
    sourceDocument: SRC,
    sentence: "Does they like goldfish? - No, they don't.",
    wrongToken: 'Does',
    replacements: ['Do'],
    correctedSentence: "Do they like goldfish? - No, they don't.",
    explanationVi: 'Chủ ngữ "they" đi với trợ động từ "Do", không dùng "Does".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-8',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 8,
    sourceDocument: SRC,
    sentence: "Where do you like tigers? - Because they're strong and fast.",
    wrongToken: 'Where',
    replacements: ['Why'],
    correctedSentence: "Why do you like tigers? - Because they're strong and fast.",
    explanationVi: 'Câu trả lời bắt đầu bằng "Because" nên câu hỏi lý do phải dùng "Why".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-9',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 9,
    sourceDocument: SRC,
    sentence: 'White and yellow are his favourite colour.',
    wrongToken: 'colour.',
    replacements: ['colours', 'colours.'],
    correctedSentence: 'White and yellow are his favourite colours.',
    explanationVi: 'Có 2 màu (White and yellow) và động từ "are" → danh từ số nhiều "colours".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u1-ex13-10',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.13 (Error Correction)',
    page: 16,
    num: 10,
    sourceDocument: SRC,
    sentence: 'My birthday is in the 16th of March.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'My birthday is on the 16th of March.',
    explanationVi: 'Trước ngày cụ thể (the 16th of March) phải dùng giới từ "on".',
  }),

  // Exercise 14 (tr. 16–17): Look at the pictures and answer the questions (8 câu)
  ...(
    [
      { num: 1, q: 'Where does he live?', ans: ['He lives in the mountains.', 'In the mountains.'], img: '/assets/illustrations/wb-mountain.png', vi: 'Tranh vẽ cậu bé ở vùng núi → He lives in the mountains.' },
      { num: 2, q: "What's her favourite food?", ans: ['Her favourite food is a sandwich.', 'Her favourite food is sandwich.', "It's a sandwich.", "It's sandwich."], img: '/assets/g5-adv-hk1/u1-sandwich.svg', vi: 'Tranh bánh mì kẹp → Her favourite food is a sandwich / It\'s a sandwich.' },
      { num: 3, q: "What's his favourite sport?", ans: ['His favourite sport is basketball.', "It's basketball."], img: '/assets/g5-intensive-hk2/u14-basketball.svg', vi: 'Tranh cậu bé chơi bóng rổ → His favourite sport is basketball.' },
      { num: 4, q: 'What class is she in?', ans: ["She is in Class 5A.", "She's in Class 5A."], img: '/assets/illustrations/wb-classroom.png', vi: 'Bảng ghi LỚP 5A → She is in Class 5A.' },
      { num: 5, q: "What's her favourite animal?", ans: ['Her favourite animal is a monkey.', "It's a monkey.", 'Her favourite animal is monkey.'], img: '/assets/illustrations/wb-monkey.png', vi: 'Tranh chú khỉ → Her favourite animal is a monkey.' },
      { num: 6, q: "What's his favourite subject?", ans: ['His favourite subject is Art.', "It's Art."], img: '/assets/g5-adv-hk1/u5-artist.svg', vi: 'Tranh giá vẽ và bảng màu → His favourite subject is Art.' },
      { num: 7, q: 'Does he like orange juice?', ans: ['Yes, he does.'], img: '/assets/g5-intensive-hk2/u14-orange-juice.svg', vi: 'Tranh cậu bé uống nước cam và giơ ngón cái thích thú → Yes, he does.' },
      { num: 8, q: 'Where was she last Sunday?', ans: ['She was at the zoo.', 'She was in the zoo.'], img: '/assets/g5-intensive-hk1/u10-thu-le-zoo.svg', vi: 'Tranh bạn nữ ngắm hươu cao cổ ở sở thú → She was at the zoo.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u1-ex14-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.14 (Picture Q&A)',
      page: it.num === 1 ? 16 : 17,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và viết câu trả lời đầy đủ bằng tiếng Anh.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 18): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      { num: 1, tokens: ['tell', 'yourself?', 'me', 'Can', 'about', 'you'], ans: ['Can you tell me about yourself?'], vi: 'Can you tell me about yourself? (Bạn có thể kể cho mình nghe về bản thân bạn không?)' },
      { num: 2, tokens: ['tennis.', 'My', 'sport', 'is', 'favourite', 'table'], ans: ['My favourite sport is table tennis.'], vi: 'My favourite sport is table tennis. (Môn thể thao yêu thích của mình là bóng bàn.)' },
      { num: 3, tokens: ['mother', 'like', 'your', 'peacocks?', 'Does', '-', 'she', 'Yes,', 'does.'], ans: ['Does your mother like peacocks? - Yes, she does.'], vi: 'Does your mother like peacocks? - Yes, she does.' },
      { num: 4, tokens: ['His', 'on', 'of', 'November.', 'is', 'the 11th', 'birthday'], ans: ['His birthday is on the 11th of November.'], vi: 'His birthday is on the 11th of November. (Sinh nhật anh ấy vào ngày 11 tháng 11.)' },
      { num: 5, tokens: ['live', 'big', 'We', 'and crowded', 'city.', 'a', 'in'], ans: ['We live in a big and crowded city.'], vi: 'We live in a big and crowded city. (Chúng tôi sống ở một thành phố lớn và đông đúc.)' },
      { num: 6, tokens: ['last', 'were', 'They', 'the', 'park', 'Saturday afternoon.', 'in'], ans: ['They were in the park last Saturday afternoon.'], vi: 'They were in the park last Saturday afternoon.' },
      { num: 7, tokens: ['is', 'Milk', 'his', 'drink.', 'favourite'], ans: ['Milk is his favourite drink.'], vi: 'Milk is his favourite drink. (Sữa là đồ uống yêu thích của cậu ấy.)' },
      { num: 8, tokens: ['animal', 'a', 'My', 'hippo.', 'is', 'favourite'], ans: ['My favourite animal is a hippo.'], vi: 'My favourite animal is a hippo. (Con vật yêu thích của mình là hà mã.)' },
      { num: 9, tokens: ['a', 'fan', 'is', 'Linda', 'baseball.', 'big', 'of'], ans: ['Linda is a big fan of baseball.'], vi: 'Linda is a big fan of baseball. (Linda rất hâm mộ môn bóng chày.)' },
      { num: 10, tokens: ['brother', 'in', 'My', 'Grade', 'are', '4.', 'and sister'], ans: ['My brother and sister are in Grade 4.'], vi: 'My brother and sister are in Grade 4.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u1-ex15-${it.num}`,
      unitId: 'g5-unit-1',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 1 · Ex.15 (Word Reorder)',
      page: 18,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 2: OUR HOMES (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 24–30)
  // =========================================================================

  // Exercise 1 (tr. 24): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['sixteen', 'nineteen', 'forty', 'thirteen'], ans: 2, vi: "forty /ˈfɔːti/ nhấn âm 1; sixteen, nineteen, thirteen (đuôi -teen) nhấn âm 2." },
      { num: 2, opts: ['tower', 'building', 'twenty', 'address'], ans: 3, vi: "address /əˈdres/ nhấn âm 2; tower, building, twenty nhấn âm 1." },
      { num: 3, opts: ['eighty', 'thirteen', 'fifty', 'sixty'], ans: 1, vi: "thirteen /ˌθɜːˈtiːn/ nhấn âm 2; eighty, fifty, sixty (đuôi -ty) nhấn âm 1." },
      { num: 4, opts: ['seven', 'eighteen', 'fifteen', 'eleven'], ans: 0, vi: "seven /ˈsevn/ nhấn âm 1; eighteen, fifteen, eleven nhấn âm 2." },
      { num: 5, opts: ['fourteen', 'eighty', 'thirty', 'ninety'], ans: 0, vi: "fourteen /ˌfɔːˈtiːn/ nhấn âm 2; eighty, thirty, ninety nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u2-ex1-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.1 (Odd Stress)',
      page: 24,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có vị trí trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (-teen vs -ty Numbers)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 24): Circle the part which has a stronger sound (stress position of 9 words)
  wbColumnSort({
    id: 'g5-lcs1-u2-ex2-1',
    unitId: 'g5-unit-2',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.2 (Stronger Syllable)',
    page: 24,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại 9 từ theo vị trí âm tiết mang trọng âm mạnh hơn (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Sort each word by the syllable with the stronger sound (stress).',
    columns: [
      { id: 's1', title: '1st syllable stressed (Trọng âm 1)', subtitle: "'forty · 'tower", accentColor: 'emerald' },
      { id: 's2', title: '2nd syllable stressed (Trọng âm 2)', subtitle: "nine'teen · a'gain", accentColor: 'amber' },
    ],
    items: [
      { text: 'nineteen', correctColumnId: 's2', ipa: '/ˌnaɪnˈtiːn/' },
      { text: 'forty', correctColumnId: 's1', ipa: '/ˈfɔːti/' },
      { text: 'twenty', correctColumnId: 's1', ipa: '/ˈtwenti/' },
      { text: 'fifteen', correctColumnId: 's2', ipa: '/ˌfɪfˈtiːn/' },
      { text: 'thirteen', correctColumnId: 's2', ipa: '/ˌθɜːˈtiːn/' },
      { text: 'eighty', correctColumnId: 's1', ipa: '/ˈeɪti/' },
      { text: 'tower', correctColumnId: 's1', ipa: '/ˈtaʊə(r)/' },
      { text: 'again', correctColumnId: 's2', ipa: '/əˈɡen/' },
      { text: 'building', correctColumnId: 's1', ipa: '/ˈbɪldɪŋ/' },
    ],
    grammarPoint: 'Word Stress (Trọng âm -teen vs -ty Unit 2)',
    explanationVi: "Trọng âm 1: 'forty, 'twenty, 'eighty, 'tower, 'building. Trọng âm 2: nine'teen, fif'teen, thir'teen, a'gain.",
  }),

  // Phonics Studio Odd-Sound bonus (Unit 2 — no stress keywords)
  wbMcq({
    id: 'g5-lcs1-u2-ph-1',
    unitId: 'g5-unit-2',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ngữ âm (Odd Sound)',
    page: 24,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. h[ou]se   B. m[ou]ntain   C. t[ow]n   D. r[oa]d',
    options: ['house', 'mountain', 'town', 'road'],
    correctIndex: 3,
    grammarPoint: 'Diphthongs /aʊ/ vs /əʊ/',
    explanationVi: 'road phát âm /əʊ/; house, mountain, town phát âm /aʊ/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u2-ph-2',
    unitId: 'g5-unit-2',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ngữ âm (Odd Sound)',
    page: 24,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. fl[a]t   B. l[a]ne   C. m[a]p   D. b[a]g',
    options: ['flat', 'lane', 'map', 'bag'],
    correctIndex: 1,
    grammarPoint: 'Vowel Sounds /æ/ vs /eɪ/',
    explanationVi: 'lane phát âm /eɪ/; flat, map, bag phát âm /æ/.',
  }),

  // Exercise 3 (tr. 24): Look at the pictures and complete the words with missing letters (8 câu)
  ...(
    [
      { num: 1, tpl: 'b_ild_n_', ans: 'building', img: '/assets/g5-intensive-hk1/u2-modern-flat.svg', vi: 'building: tòa nhà.' },
      { num: 2, tpl: 'h_us_', ans: 'house', img: '/assets/illustrations/wb-u11-small-house.png', vi: 'house: ngôi nhà.' },
      { num: 3, tpl: '_o_e_', ans: 'tower', img: '/assets/g5-adv-hk1/u2-tower.svg', vi: 'tower: tòa tháp.' },
      { num: 4, tpl: '_l_t', ans: 'flat', img: '/assets/g5-intensive-hk1/u2-modern-flat.svg', vi: 'flat: căn hộ.' },
      { num: 5, tpl: 'a_dre__', ans: 'address', img: '/assets/g5-adv-hk1/u2-address.svg', vi: 'address: địa chỉ.' },
      { num: 6, tpl: 'k_l_metr_', ans: 'kilometre', img: '/assets/g5-intensive-hk1/u2-kilometre.svg', vi: 'kilometre: ki-lô-mét.' },
      { num: 7, tpl: 's_re_t', ans: 'street', img: '/assets/g5-intensive-hk1/u2-crowded-street.svg', vi: 'street: con phố.' },
      { num: 8, tpl: 's_xt_e_', ans: 'sixteen', img: '/assets/g5-adv-hk1/u2-address.svg', vi: 'sixteen: số 16.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u2-ex3-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.3 (Missing Letters)',
      page: 24,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete the word: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 24–25): Complete the sentences with words from Exercise 3 (you may make changes) (8 câu)
  ...(
    [
      { num: 1, q: 'There is a beautiful garden behind my _______.', ans: ['house'], vi: 'behind my house: phía sau ngôi nhà của tôi.' },
      { num: 2, q: "What's your _______? – It's 106 Hoa Binh Street.", ans: ['address'], vi: "What's your address?: Địa chỉ của bạn là gì?" },
      { num: 3, q: 'My _______ is on the third floor of Star Tower.', ans: ['flat'], vi: 'My flat is on the third floor: Căn hộ của tôi ở tầng 3.' },
      { num: 4, q: 'There are many tall _______ in the city.', ans: ['buildings'], vi: 'Sau "many tall" cần danh từ số nhiều → buildings.' },
      { num: 5, q: 'Jane lives at _______ Oxford Street.', ans: ['sixteen', '16'], vi: 'Số nhà 16 đường Oxford → sixteen (16).' },
      { num: 6, q: 'I want to take a picture of the Eiffel _______ in Paris.', ans: ['Tower', 'tower'], vi: 'the Eiffel Tower: Tháp Eiffel ở Paris.' },
      { num: 7, q: 'My grandparents live at 183 Crown _______.', ans: ['Street', 'street'], vi: '183 Crown Street: số 183 phố Crown.' },
      { num: 8, q: 'I live about three _______ from my school.', ans: ['kilometres', 'kilometers'], vi: 'Sau số từ "three" cần danh từ số nhiều → kilometres.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u2-ex4-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.4 (Sentence Completion)',
      page: it.num <= 3 ? 24 : 25,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dùng từ tìm được ở Bài 3 (có thể đổi sang số nhiều nếu cần) để điền vào chỗ trống.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 25): Put the letters in the correct order (10 câu)
  ...(
    [
      { num: 1, sc: 'S-H-U-E-O', ans: 'house', vi: 'HOUSE: ngôi nhà.' },
      { num: 2, sc: 'E-L-I-V', ans: 'live', vi: 'LIVE: sinh sống.' },
      { num: 3, sc: 'R-E-A-N', ans: 'near', vi: 'NEAR: ở gần.' },
      { num: 4, sc: 'S-E-S-A-D-R-D', ans: 'address', vi: 'ADDRESS: địa chỉ.' },
      { num: 5, sc: 'T-E-E-S-R-T', ans: 'street', vi: 'STREET: con phố.' },
      { num: 6, sc: 'I-D-L-B-U-G-N-I', ans: 'building', vi: 'BUILDING: tòa nhà.' },
      { num: 7, sc: 'W-T-O-R-E', ans: 'tower', vi: 'TOWER: tòa tháp.' },
      { num: 8, sc: 'T-L-F-A', ans: 'flat', vi: 'FLAT: căn hộ.' },
      { num: 9, sc: 'H-I-S-T', ans: 'this', vi: 'THIS: này, đây.' },
      { num: 10, sc: 'T-R-D-S-I-C-I-T', ans: 'district', vi: 'DISTRICT: quận, huyện.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs1-u2-ex5-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.5 (Unscramble Letters)',
      page: 25,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 25): Circle the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['live', 'house', 'flat', 'street'], ans: 0, vi: 'live là động từ; các từ còn lại là danh từ chỉ nơi chốn.' },
      { num: 2, opts: ['ten', 'fifteen', 'thirty', 'address'], ans: 3, vi: 'address (địa chỉ) không phải số đếm.' },
      { num: 3, opts: ['near', 'email', 'far', 'great'], ans: 1, vi: 'email là danh từ; near, far, great là tính từ.' },
      { num: 4, opts: ['home', 'tower', 'this', 'building'], ans: 2, vi: 'this là từ chỉ định; home, tower, building là danh từ chỉ nhà ở.' },
      { num: 5, opts: ['kilometre', 'centre', 'metre', 'centimetre'], ans: 1, vi: 'centre là địa điểm; kilometre, metre, centimetre là đơn vị đo độ dài.' },
      { num: 6, opts: ['district', 'village', 'city', 'over'], ans: 3, vi: 'over là giới từ; các từ còn lại là danh từ khu vực hành chính.' },
      { num: 7, opts: ['school', 'house', 'near', 'flat'], ans: 2, vi: 'near là tính từ/giới từ; các từ còn lại là danh từ.' },
      { num: 8, opts: ['from', 'in', 'yes', 'at'], ans: 2, vi: 'yes không phải giới từ (from, in, at là giới từ).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u2-ex6-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.6 (Odd One Out)',
      page: 25,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại so với các từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Categories (Unit 2)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 25–26): Look at the pictures and complete the sentences (6 câu)
  wbFillBlank({
    id: 'g5-lcs1-u2-ex7-1',
    unitId: 'g5-unit-2',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Completion)',
    page: 25,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u2-modern-flat.svg',
    instruction: 'Quan sát tranh và điền từ/cụm từ còn thiếu để hoàn thành câu.',
    questionText: 'Loan lives in a _______.',
    answers: ['building', 'tall building'],
    explanationVi: 'Tranh tòa nhà cao tầng → Loan lives in a building.',
  }),
  wbFillBlank({
    id: 'g5-lcs1-u2-ex7-2',
    unitId: 'g5-unit-2',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Completion)',
    page: 25,
    num: 2,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u2-modern-flat.svg',
    instruction: 'Quan sát tranh (mũi tên chỉ vào 1 căn hộ) và hoàn thành câu.',
    questionText: 'Adam lives in a _______.',
    answers: ['flat'],
    explanationVi: 'Mũi tên chỉ vào một căn hộ trong tòa chung cư → Adam lives in a flat.',
  }),
  wbFillBlank({
    id: 'g5-lcs1-u2-ex7-3',
    unitId: 'g5-unit-2',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Completion)',
    page: 26,
    num: 3,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u2-tiger-street-32.svg',
    instruction: 'Quan sát biển số nhà trong tranh (32 Tiger Street) và hoàn thành câu trả lời.',
    questionText: "Hoa: What's your address?\nNgoc: It's _______.",
    answers: ['32 Tiger Street', 'thirty-two Tiger Street'],
    explanationVi: 'Biển địa chỉ trên tranh là 32 Tiger Street.',
  }),
  wbFillBlank({
    id: 'g5-lcs1-u2-ex7-4',
    unitId: 'g5-unit-2',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Completion)',
    page: 26,
    num: 4,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u2-king-street-14.svg',
    instruction: 'Quan sát biển số nhà trong tranh (14 King Street) và hoàn thành câu trả lời.',
    questionText: "Peter: What's your address?\nKelly: It's _______.",
    answers: ['14 King Street', 'fourteen King Street'],
    explanationVi: 'Biển địa chỉ trên tranh là 14 King Street.',
  }),
  wbMultiBlank({
    id: 'g5-lcs1-u2-ex7-5',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Q&A)',
    page: 26,
    num: 5,
    sourceDocument: SRC,
    imageAsset: '/assets/illustrations/wb-u11-small-house.png',
    instruction: 'Quan sát tranh (ngôi nhà + dấu chéo ✗) và hoàn thành đoạn hội thoại.',
    questionText: 'Quang: Do you live in that ___? — Ngan: ___. (✗)',
    segments: ['Quang: Do you live in that ', '?\nNgan: ', '. (✗)'],
    blanks: [
      { answers: ['house'] },
      { answers: ["No, I don't", 'No, I do not'] },
    ],
    explanationVi: "Tranh vẽ ngôi nhà (house) kèm dấu ✗ → No, I don't.",
  }),
  wbMultiBlank({
    id: 'g5-lcs1-u2-ex7-6',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.7 (Picture Q&A)',
    page: 26,
    num: 6,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u2-tower.svg',
    instruction: 'Quan sát tranh (tòa tháp + dấu tích ✓) và hoàn thành đoạn hội thoại.',
    questionText: 'Ben: Do you live in this ___? — Jack: ___. (✓)',
    segments: ['Ben: Do you live in this ', '?\nJack: ', '. (✓)'],
    blanks: [
      { answers: ['tower'] },
      { answers: ['Yes, I do'] },
    ],
    explanationVi: 'Tranh vẽ tòa tháp (tower) kèm dấu ✓ → Yes, I do.',
  }),

  // Exercise 8 (tr. 26–27): Choose the correct options (10 câu)
  ...(
    [
      { num: 1, q: 'Does she live in that tower? – No, she _______.', opts: ['do', "don't", "doesn't", 'does'], ans: 2, vi: "Câu hỏi với Does she → trả lời phủ định No, she doesn't." },
      { num: 2, q: "What's your _______? – It's 11 Tran Quang Dao Street.", opts: ['address', 'sport', 'colour', 'animal'], ans: 0, vi: '11 Tran Quang Dao Street là địa chỉ → address.' },
      { num: 3, q: 'Mark lives far _______ his school.', opts: ['of', 'from', 'in', 'on'], ans: 1, vi: 'Cụm cố định: far from (xa khỏi).' },
      { num: 4, q: '_______ do you live? – I live in District 1.', opts: ['When', 'Why', 'Where', 'What'], ans: 2, vi: 'Hỏi nơi ở dùng Where (Where do you live?).' },
      { num: 5, q: "Jane lives _______ that house. It's near her school.", opts: ['on', 'in', 'of', 'to'], ans: 1, vi: 'live in a/that house: sống trong ngôi nhà đó.' },
      { num: 6, q: 'My grandparents live _______ 62 Oxford Street.', opts: ['at', 'with', 'from', 'to'], ans: 0, vi: 'Trước địa chỉ có số nhà cụ thể (62 Oxford Street) dùng giới từ "at".' },
      { num: 7, q: 'I live in New York. Anna lives in New York, _______.', opts: ['so', 'too', 'and', 'or'], ans: 1, vi: 'too (cũng vậy) đứng cuối câu khẳng định.' },
      { num: 8, q: 'My house is about five kilometres _______ my school.', opts: ['from', 'about', 'on', 'at'], ans: 0, vi: 'khoảng cách từ... đến...: five kilometres from my school.' },
      { num: 9, q: 'Does he live in _______ building? – Yes, he does.', opts: ['these', 'they', 'those', 'that'], ans: 3, vi: 'building là danh từ số ít → dùng "that".' },
      { num: 10, q: "Linda lives in this _______. It's large and beautiful.", opts: ['food', 'subject', 'football', 'house'], ans: 3, vi: 'live in this house: sống trong ngôi nhà này.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u2-ex8-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.8 (Multiple Choice)',
      page: it.num <= 7 ? 26 : 27,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng A, B, C hoặc D để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Unit 2 Homes & Addresses',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9 (tr. 27): Match column A with column B (6 pairs)
  wbMatch({
    id: 'g5-lcs1-u2-ex9-1',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.9 (Q&A Matching)',
    page: 27,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match the question in column A with the suitable answer in column B.',
    pairs: [
      { leftText: '1. Do you live in this building?', rightLetter: 'F', rightText: 'Yes, I do.' },
      { leftText: "2. What's your address?", rightLetter: 'B', rightText: "It's 127 Cau Giay Street." },
      { leftText: '3. Is her flat far from her school?', rightLetter: 'D', rightText: "No, it isn't." },
      { leftText: '4. Where does Lan live?', rightLetter: 'A', rightText: 'Lan lives at 97 London Street.' },
      { leftText: '5. Does he live in that tower?', rightLetter: 'C', rightText: "No, he doesn't." },
      { leftText: '6. Do they live in Ba Dinh District?', rightLetter: 'E', rightText: "No, they don't. They live in Thanh Xuan District." },
    ],
    grammarPoint: 'Addresses & Living Places',
    explanationVi: '1-F · 2-B · 3-D · 4-A · 5-C · 6-E.',
  }),

  // Exercise 10 (tr. 27): Read Ngan's text and decide True/False (5 câu)
  ...(
    [
      { num: 1, s: 'Ho Chi Minh City is a small city in Viet Nam.', t: false, vi: "Sai (False). Trong bài: It's a large city in Viet Nam." },
      { num: 2, s: 'Ngan lives with her father and mother.', t: true, vi: 'Đúng (True). Trong bài: I live in a house with my parents (bố mẹ).' },
      { num: 3, s: 'Ngan has one sister and two brothers.', t: false, vi: 'Sai (False). Trong bài: I have a sister and a brother (1 anh/em trai, không phải 2).' },
      { num: 4, s: 'Her sister lives in Da Nang.', t: false, vi: 'Sai (False). Chị/em gái Ngân sống ở Hà Nội (Ha Noi), anh trai mới ở Đà Nẵng.' },
      { num: 5, s: 'Her brother lives in a building.', t: true, vi: 'Đúng (True). Trong bài: My brother lives in a building in Da Nang.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u2-ex10-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.10 (True / False)',
      page: 27,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u2-p1',
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 28): Read the text again and answer the questions (6 câu)
  ...(
    [
      { num: 1, q: "What's Ngan's address?", ans: ["It's 30 Bui Vien Street.", 'Her address is 30 Bui Vien Street.', '30 Bui Vien Street.'], vi: 'Trong bài: My address is 30 Bui Vien Street.' },
      { num: 2, q: 'Does Ngan live in a tower?', ans: ["No, she doesn't.", "No, she doesn't. She lives in a house."], vi: "Ngân sống trong một ngôi nhà (a house) → No, she doesn't." },
      { num: 3, q: 'Where does her sister live?', ans: ['She lives in Ha Noi.', 'Her sister lives in a small flat in Ha Noi.', 'In Ha Noi.'], vi: 'Trong bài: My sister lives in a small flat in Ha Noi.' },
      { num: 4, q: "Does Ngan's sister live in a flat?", ans: ['Yes, she does.'], vi: 'Trong bài: My sister lives in a small flat in Ha Noi → Yes, she does.' },
      { num: 5, q: 'Where does her brother live?', ans: ['He lives in Da Nang.', 'Her brother lives in a building in Da Nang.', 'In Da Nang.'], vi: 'Trong bài: My brother lives in a building in Da Nang.' },
      { num: 6, q: 'Does he live in a house?', ans: ["No, he doesn't.", "No, he doesn't. He lives in a building."], vi: "Anh trai sống trong một tòa nhà (a building) → No, he doesn't." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u2-ex11-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.11 (Reading Q&A)',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u2-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn về gia đình Ngân và viết câu trả lời đúng.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 28): Write questions for the underlined words (6 câu)
  ...(
    [
      {
        num: 1,
        q: 'Đặt câu hỏi cho phần in đậm: I live in **a small house**.',
        ans: ['Where do you live?', 'Do you live in a house or a flat?'],
        vi: 'Hỏi nơi ở → Where do you live?',
      },
      {
        num: 2,
        q: "Đặt câu hỏi cho phần in đậm: My address is **30 Bui Vien Street**.",
        ans: ["What's your address?", 'What is your address?'],
        vi: "Hỏi địa chỉ → What's your address? / What is your address?",
      },
      {
        num: 3,
        q: 'Đặt câu hỏi cho phần in đậm: She lives **in a flat in Ha Noi**.',
        ans: ['Where does she live?'],
        vi: 'Hỏi cô ấy sống ở đâu → Where does she live?',
      },
      {
        num: 4,
        q: 'Đặt câu hỏi cho phần in đậm: His address is **14 King Street**.',
        ans: ["What's his address?", 'What is his address?'],
        vi: "Hỏi địa chỉ của cậu ấy → What's his address? / What is his address?",
      },
      {
        num: 5,
        q: 'Đặt câu hỏi cho phần in đậm: **Yes**, I live in that building.',
        ans: ['Do you live in that building?'],
        vi: 'Câu trả lời Yes/No với động từ thường "live" → Do you live in that building?',
      },
      {
        num: 6,
        q: 'Đặt câu hỏi cho phần in đậm: **No**, he lives in a tower.',
        ans: ['Does he live in a house?', 'Does he live in a flat?'],
        vi: 'Câu trả lời No với chủ ngữ ngôi thứ 3 số ít "he" → Does he live in a house?',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u2-ex12-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.12 (Make Questions)',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi cho phần thông tin in đậm (dùng Where / What’s your address / Do / Does).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Making Questions – Homes & Addresses',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 28): Look at the table and model sentence, then write (5 câu: Kien, Hoa, Linda, Lucy, Trang)
  ...(
    [
      {
        num: 1,
        q: 'Viết theo mẫu (Ben lives in a flat. His address is 81 Oxford Street. It\'s near his school.):\n• Kien | house | 98 Ho Tung Mau Street | far',
        ans: [
          "Kien lives in a house. His address is 98 Ho Tung Mau Street. It's far from his school.",
          'Kien lives in a house. His address is 98 Ho Tung Mau Street. It is far from his school.',
        ],
        vi: "Kien lives in a house. His address is 98 Ho Tung Mau Street. It's far from his school.",
      },
      {
        num: 2,
        q: 'Viết theo mẫu:\n• Hoa | house | 154 Ba Dinh Street | near',
        ans: [
          "Hoa lives in a house. Her address is 154 Ba Dinh Street. It's near her school.",
          'Hoa lives in a house. Her address is 154 Ba Dinh Street. It is near her school.',
        ],
        vi: "Hoa lives in a house. Her address is 154 Ba Dinh Street. It's near her school.",
      },
      {
        num: 3,
        q: 'Viết theo mẫu:\n• Linda | flat | 13 London Street | near',
        ans: [
          "Linda lives in a flat. Her address is 13 London Street. It's near her school.",
          'Linda lives in a flat. Her address is 13 London Street. It is near her school.',
        ],
        vi: "Linda lives in a flat. Her address is 13 London Street. It's near her school.",
      },
      {
        num: 4,
        q: 'Viết theo mẫu:\n• Lucy | house | 98 Queen Street | far',
        ans: [
          "Lucy lives in a house. Her address is 98 Queen Street. It's far from her school.",
          'Lucy lives in a house. Her address is 98 Queen Street. It is far from her school.',
        ],
        vi: "Lucy lives in a house. Her address is 98 Queen Street. It's far from her school.",
      },
      {
        num: 5,
        q: 'Viết theo mẫu:\n• Trang | flat | 20 Tay Son Street | far',
        ans: [
          "Trang lives in a flat. Her address is 20 Tay Son Street. It's far from her school.",
          'Trang lives in a flat. Her address is 20 Tay Son Street. It is far from her school.',
        ],
        vi: "Trang lives in a flat. Her address is 20 Tay Son Street. It's far from her school.",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u2-ex13-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.13 (Guided Writing)',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng thông tin và câu mẫu, viết 3 câu hoàn chỉnh giới thiệu nơi ở và địa chỉ (chú ý far from).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 14 (tr. 29): Read and number the sentences in the correct order (1C-2E-3D-4A-5F-6B-7G)
  wbMatch({
    id: 'g5-lcs1-u2-ex14-1',
    unitId: 'g5-unit-2',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.14 (Dialogue Ordering)',
    page: 29,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng (1 → 7) cho đoạn hội thoại giữa Lan và Hoàng.',
    questionText: 'Number the sentences in the correct order to make a complete dialogue (1C đã cho sẵn).',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'C', rightText: "Lan: What's your address, Hoang?" },
      { leftText: 'Câu 2', rightLetter: 'E', rightText: "Hoang: It's 31 Tran Binh Street." },
      { leftText: 'Câu 3', rightLetter: 'D', rightText: 'Lan: Is it far from your school?' },
      { leftText: 'Câu 4', rightLetter: 'A', rightText: "Hoang: Yes, but it's near the new shopping centre. Where do you live?" },
      { leftText: 'Câu 5', rightLetter: 'F', rightText: 'Lan: I live at 89 Kim Ma Street.' },
      { leftText: 'Câu 6', rightLetter: 'B', rightText: 'Hoang: Do you live in a house or a flat?' },
      { leftText: 'Câu 7', rightLetter: 'G', rightText: 'Lan: I live in a small house with my family.' },
    ],
    grammarPoint: 'Dialogue Flow (Addresses)',
    explanationVi: 'Thứ tự hội thoại chuẩn: 1C → 2E → 3D → 4A → 5F → 6B → 7G.',
  }),

  // Exercise 15 (tr. 29): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-1',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 1,
    sourceDocument: SRC,
    sentence: "What your address? - It's 71 Crown Street.",
    wrongToken: 'What',
    replacements: ["What's", 'What is'],
    correctedSentence: "What's your address? - It's 71 Crown Street.",
    explanationVi: "Thiếu động từ to be 'is' → What's your address? / What is your address?",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-2',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Does he lives in that building?',
    wrongToken: 'lives',
    replacements: ['live'],
    correctedSentence: 'Does he live in that building?',
    explanationVi: 'Sau trợ động từ "Does", động từ chính về nguyên mẫu "live".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-3',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Where do you live? - I live of Tay Son Street.',
    wrongToken: 'of',
    replacements: ['in', 'on'],
    correctedSentence: 'Where do you live? - I live in Tay Son Street.',
    explanationVi: 'Chỉ có tên đường/phố dùng giới từ "in" hoặc "on" (không dùng "of").',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-4',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 4,
    sourceDocument: SRC,
    sentence: 'My house is far my school.',
    wrongToken: 'far',
    replacements: ['far from'],
    correctedSentence: 'My house is far from my school.',
    explanationVi: 'Cụm từ cố định: far from (xa khỏi nơi nào).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-5',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Do you live in these tower? - Yes, I do.',
    wrongToken: 'these',
    replacements: ['this', 'that'],
    correctedSentence: 'Do you live in this tower? - Yes, I do.',
    explanationVi: 'tower là danh từ số ít → dùng "this" (hoặc "that"), không dùng "these".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-6',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 6,
    sourceDocument: SRC,
    sentence: "They doesn't live in that building.",
    wrongToken: "doesn't",
    replacements: ["don't"],
    correctedSentence: "They don't live in that building.",
    explanationVi: "Chủ ngữ số nhiều 'They' đi với trợ động từ phủ định 'don't'.",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-7',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 7,
    sourceDocument: SRC,
    sentence: "Does your house near here? - No, it isn't.",
    wrongToken: 'Does',
    replacements: ['Is'],
    correctedSentence: "Is your house near here? - No, it isn't.",
    explanationVi: 'near là tính từ/giới từ (không phải động từ thường) và câu trả lời có "isn\'t" → dùng "Is".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-8',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Emily lives about two kilometre from here.',
    wrongToken: 'kilometre',
    replacements: ['kilometres'],
    correctedSentence: 'Emily lives about two kilometres from here.',
    explanationVi: 'Sau số đếm "two" (2), danh từ phải ở dạng số nhiều "kilometres".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-9',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 9,
    sourceDocument: SRC,
    sentence: 'My adress is 15 Nguyen Hue Street.',
    wrongToken: 'adress',
    replacements: ['address'],
    correctedSentence: 'My address is 15 Nguyen Hue Street.',
    explanationVi: 'Chính tả đúng của địa chỉ là "address" (hai chữ d).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u2-ex15-10',
    unitId: 'g5-unit-2',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.15 (Error Correction)',
    page: 29,
    num: 10,
    sourceDocument: SRC,
    sentence: "Robert lives in Sydney. It's great city.",
    wrongToken: 'great',
    replacements: ['a great'],
    correctedSentence: "Robert lives in Sydney. It's a great city.",
    explanationVi: "Trước cụm danh từ đếm được số ít 'great city' cần mạo từ 'a' → It's a great city.",
  }),

  // Exercise 16 (tr. 30): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      { num: 1, tokens: ['live', 'building?', 'Do', 'in', 'they', 'that'], ans: ['Do they live in that building?'], vi: 'Do they live in that building? (Họ có sống trong tòa nhà kia không?)' },
      { num: 2, tokens: ['far', 'the', 'Is', 'your house', 'centre?', 'from', 'sports'], ans: ['Is your house far from the sports centre?'], vi: 'Is your house far from the sports centre?' },
      { num: 3, tokens: ['a', 'the', 'countryside.', 'My grandparents', 'in', 'in', 'live', 'house'], ans: ['My grandparents live in a house in the countryside.'], vi: 'My grandparents live in a house in the countryside.' },
      { num: 4, tokens: ['her', "What's", 'address?', '-', 'Hai Ba Trung', '51', 'Street.', "It's"], ans: ["What's her address? - It's 51 Hai Ba Trung Street."], vi: "What's her address? - It's 51 Hai Ba Trung Street." },
      { num: 5, tokens: ['near', 'you', 'Do', 'school?', 'live', 'the'], ans: ['Do you live near the school?'], vi: 'Do you live near the school? (Bạn có sống gần trường không?)' },
      { num: 6, tokens: ['he', 'does', 'live?', 'Where', '-', 'lives', 'District 2.', 'He', 'in'], ans: ['Where does he live? - He lives in District 2.'], vi: 'Where does he live? - He lives in District 2.' },
      { num: 7, tokens: ['in', 'a', 'Elsa', 'in', 'King Street.', 'flat', 'lives'], ans: ['Elsa lives in a flat in King Street.'], vi: 'Elsa lives in a flat in King Street.' },
      { num: 8, tokens: ['is', 'three', 'here.', 'kilometres', 'My house', 'about', 'from'], ans: ['My house is about three kilometres from here.'], vi: 'My house is about three kilometres from here.' },
      { num: 9, tokens: ['live', 'this', 'Does', 'Ngoc', 'tower?', 'in', '-', "doesn't.", 'No,', 'she'], ans: ["Does Ngoc live in this tower? - No, she doesn't."], vi: "Does Ngoc live in this tower? - No, she doesn't." },
      { num: 10, tokens: ['building', 'Kevin', 'lives', 'a', 'in', 'Crown Street.', 'in', 'tall'], ans: ['Kevin lives in a tall building in Crown Street.'], vi: 'Kevin lives in a tall building in Crown Street.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u2-ex16-${it.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 2 · Ex.16 (Word Reorder)',
      page: 30,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];

export const G5_INTENSIVE_HK1_U1_U2_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
