import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_ADV_HK2_SOURCE_DOC } from './workbookBank/catalog';
import {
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
  wbWordHighlight,
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_ADV_HK2_SOURCE_DOC;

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

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-adv2-u11-p1',
    title: 'Unit 11 (Bổ trợ & Nâng cao) – Reading Ex.1: Macca’s Letter to Cherry',
    page: 13,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u11-photos.svg',
    content:
      "Dear Cherry,\nI hope you are all doing well. Last weekend, I (1) ______ on a trip to the mountains. It was (2) ______ very nice and quiet place. The weather was great, and the views were beautiful. I went hiking and enjoyed the fresh air. I also (3) ______ some nice pictures that I will share with you soon.\nI had time to relax and think. I met some nice people, and we talked (4) ______ our trips. It was a good break from my (5) ______ routine.\nI missed you all and can't wait to see you soon.\nLove,\nMacca",
  }),
  wbPassage({
    id: 'g5-adv2-u11-p2',
    title: 'Unit 11 (Bổ trợ & Nâng cao) – Reading Ex.2: A Memorable Family Trip to Da Nang',
    page: 13,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u11-seashells.svg',
    content:
      'Last summer, my family and I went to Da Nang, a beautiful city in Vietnam. We went with my mom, dad, and my little sister. We spent five days there, enjoying the warm weather and the sea.\nDuring the trip, we visited My Khe Beach almost every day. We swam in the ocean, built sandcastles, and collected seashells. We also visited Ba Na Hills, where we rode a cable car up the mountain. The view was amazing, and we took lots of photos. At night, we tried delicious seafood at different restaurants.\nThis trip was memorable because it was the first time we all went to Da Nang together. My sister and I had so much fun playing in the sand and the water. It felt special to spend time as a family, with no school or work.\nI felt very happy and relaxed during the trip. It was a great time to bond with my family, and I hope we can visit Da Nang again someday.',
  }),
  wbPassage({
    id: 'g5-adv2-u11-p3',
    title: 'Unit 11 (Bổ trợ & Nâng cao) – Reading Ex.3: Why Family Time Is Important',
    page: 14,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      'Spending time with family is very important. It makes us feel happy and safe. When we are with our family, we can talk about our day and share our feelings. We can also play games, watch movies, or go for a walk together. Doing things like this helps us feel close to each other. Family time helps us learn good things like being kind, sharing, and listening to others. It is also a time to relax and have fun. When we spend time with our family, we make good memories that we can remember forever. Family time is special, and it makes everyone feel loved.',
  }),
  wbPassage({
    id: 'g5-adv2-u12-p1',
    title: 'Unit 12 (Bổ trợ & Nâng cao) – Reading Ex.1: Tet Holiday in Vietnam',
    page: 25,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u12-peach-blossoms.svg',
    content:
      'Tet holiday, or Lunar New Year, is a big celebration in Vietnam. It (1) ______ in late January or (2) ______ February. Before Tet, people clean (3) ______ homes and decorate them with flowers like peach blossoms and kumquat trees. Families also make special foods, such as "Banh Chung" (sticky rice cake).\nDuring Tet, people visit families and (4) ______ lucky money to children. They wish each other good health and happiness for the new year. Some people go to temples to pray for good luck. Tet is a happy time (5) ______ families gather, eat together, and enjoy a fresh start for the year.',
  }),
  wbPassage({
    id: 'g5-adv2-u12-p2',
    title: 'Unit 12 (Bổ trợ & Nâng cao) – Reading Ex.2: Chi’s Letter to Lucy About Tet',
    page: 26,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u12-decorate-house.svg',
    content:
      "Dear Lucy,\nI hope you're doing well! I want to tell you about how my family is getting ready for Tet, our special New Year holiday in Vietnam.\nWe will clean the whole house soon to welcome the new year with good luck. My parents will decorate the living room with peach blossoms and kumquat trees. These flowers are important for Tet because they mean happiness and good fortune.\nMy mom will make traditional foods like banh chung, a special rice cake. My dad will go shopping for fresh fruit, sweets, and other treats. My grandparents will prepare lucky money in red envelopes to give to us and the younger children.\nAt Tet, we will visit relatives and go to the temple to pray for a happy year. I'm very excited and hope it will be a wonderful time for my family.\nWish you could join us one day!\nBest wishes,\nChi",
  }),
  wbPassage({
    id: 'g5-adv2-u12-p3',
    title: 'Unit 12 (Bổ trợ & Nâng cao) – Reading Ex.3: My Favorite Things About Tet',
    page: 26,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk2/u12-lucky-money.svg',
    content:
      'My favorite thing about Tet holiday is getting lucky money. On the first day of Tet, my family visits my grandparents and other family members. After we say good wishes, they give us red envelopes with money inside. This lucky money means good luck for the new year, and I feel very happy to get it.\nI also like helping my family decorate the house. We put flowers and small trees in the house to make it look nice and ready for the new year. The decorations make the house feel fresh and happy.\nAnother fun part of Tet is eating tasty food like banh chung (rice cake). Tet is a special time because the whole family is together, and we make good memories. I always look forward to Tet for these happy moments.',
  }),
];

export const G5_ADV_HK2_U11_U12_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 11: FAMILY TIME (Bài tập Bổ trợ & Nâng cao Tiếng Anh 5 Tập 2, tr. 5–16)
  // =========================================================================

  // PART 1. PHONETICS — Exercise 1 (tr. 6–7): Choose the word whose underlined part is pronounced differently
  wbMcq({
    id: 'g5-adv2-u11-ph1-1',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.1',
    page: 6,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['t[u]a[/u]ke', 'b[u]a[/u]y', 'w[u]a[/u]lk', 'pl[u]a[/u]ce'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ɔː/ vs /eɪ/',
    explanationVi: 'walk có âm "a" đọc là /ɔː/ (/wɔːk/), còn take, bay, place đọc là /eɪ/.',
  }),
  wbMcq({
    id: 'g5-adv2-u11-ph1-2',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.1',
    page: 6,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]e[/u]xplore', 'sunbath[u]e[/u]', 'journ[u]e[/u]y', 'pr[u]e[/u]tty'],
    correctIndex: 1,
    grammarPoint: 'Phonics: silent e vs /ɪ/ & /i/',
    explanationVi: 'sunbathe có chữ "e" cuối là âm câm (/ˈsʌnbeɪð/), còn explore, journey, pretty có âm /ɪ/ hoặc /i/.',
  }),
  wbMcq({
    id: 'g5-adv2-u11-ph1-3',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.1',
    page: 6,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['ph[u]o[/u]to', 'c[u]o[/u]llect', 'p[u]o[/u]stcard', 'r[u]o[/u]se'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /ə/ vs /əʊ/',
    explanationVi: 'collect có âm "o" đọc là /ə/ (/kəˈlekt/), còn photo, postcard, rose đọc là /əʊ/.',
  }),
  wbMcq({
    id: 'g5-adv2-u11-ph1-4',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.1',
    page: 7,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]s[/u]eashell', '[u]s[/u]tay', 'la[u]s[/u]t', 'vi[u]s[/u]it'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /z/ vs /s/',
    explanationVi: 'visit có chữ "s" đọc là /z/ (/ˈvɪzɪt/), còn seashell, stay, last đọc là /s/.',
  }),
  wbMcq({
    id: 'g5-adv2-u11-ph1-5',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.1',
    page: 7,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['mo[u]th[/u]er', '[u]th[/u]is', 'sunba[u]th[/u]', '[u]th[/u]ere'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /θ/ vs /ð/',
    explanationVi: 'sunbath có "th" đọc vô thanh /θ/ (/ˈsʌnbɑːθ/), còn mother, this, there đọc hữu thanh /ð/.',
  }),

  // PART 1. PHONETICS — Exercise 2 (tr. 7): Underline the stressed words in each question (5 câu)
  ...(
    [
      {
        num: 1,
        sentence: 'When did you go to Sydney?',
        targets: ['When', 'go', 'Sydney'],
        vi: 'Đáp án: When / go / Sydney được nhấn trọng âm câu trong câu hỏi Wh-.',
      },
      {
        num: 2,
        sentence: 'What did he do in Paris?',
        targets: ['What', 'do', 'Paris'],
        vi: 'Đáp án: What / do / Paris là các từ mang nội dung chính được nhấn mạnh.',
      },
      {
        num: 3,
        sentence: 'When did she go to England?',
        targets: ['When', 'go', 'England'],
        vi: 'Đáp án: When / go / England được nhấn trọng âm câu.',
      },
      {
        num: 4,
        sentence: 'What did they do in Thailand?',
        targets: ['What', 'do', 'Thailand'],
        vi: 'Đáp án: What / do / Thailand là các từ nội dung được nhấn mạnh.',
      },
      {
        num: 5,
        sentence: 'What did your family do in Ha Long Bay?',
        targets: ['What', 'do', 'Ha', 'Long', 'Bay'],
        vi: 'Đáp án chuẩn sách: What / do / Ha Long Bay được nhấn mạnh nhịp điệu câu.',
      },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-adv2-u11-ph2-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.2 (Sentence Stress)',
      page: 7,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Nhấn chọn các từ được nhấn trọng âm câu (Underline the stressed words in each question).',
      questionText: `Underline the stressed words: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhận trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress (Trọng âm câu Unit 11)',
      explanationVi: it.vi,
    })
  ),

  // PART 1. PHONETICS — Exercise 3 (tr. 7): Write words next to their phonetic transcription (10 câu)
  ...(
    [
      [1, '/ˌwiːkˈend/', 'weekend', 'cuối tuần'],
      [2, '/ˈpɪktʃə(r)/', 'picture', 'bức tranh'],
      [3, '/keɪv/', 'cave', 'hang động'],
      [4, '/lɪv/', 'live', 'sống (lâu dài)'],
      [5, '/ˌsuːvəˈnɪə(r)/', 'souvenir', 'quà lưu niệm'],
      [6, '/swɪm/', 'swim', 'bơi'],
      [7, '/teɪk/', 'take', 'chụp / đi / lấy'],
      [8, '/ˈjestədeɪ/', 'yesterday', 'hôm qua'],
      [9, '/ðeə(r)/', 'there', 'ở đó'],
      [10, '/ˈsʌmə(r)/', 'summer', 'mùa hè'],
    ] as const
  ).map(([num, ipa, word, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u11-ph3-${num}`,
      unitId: 'g5-unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Part 1 · Ex.3 (IPA)',
      page: 7,
      num,
      sourceDocument: SRC,
      difficulty: 2,
      instruction: 'Đọc phiên âm IPA sau và viết từ tiếng Anh tương ứng (Write words next to their phonetic transcription).',
      questionText: `Phiên âm IPA: ${ipa} → ___`,
      answers: [word],
      grammarPoint: 'Phiên âm IPA (Phonetic Transcription)',
      explanationVi: `${ipa} là phiên âm của từ "${word}" (${vi}).`,
      tags: [word],
    })
  ),

  // PART 2. I. VOCABULARY — Exercise 1 (tr. 7–8): Look at the pictures and fill in the blanks (12 câu có hình ảnh)
  ...(
    [
      [1, 'T _ _ _  P _ _ _ _ _', 'TAKE PHOTOS', '/assets/g5-intensive-hk2/u11-photos.svg', 'chụp ảnh'],
      [2, 'B _ _  S _ _ _ _ _ _ _ _', 'BUY SOUVENIRS', '/assets/g5-intensive-hk2/u11-souvenirs.svg', 'mua quà lưu niệm'],
      [3, 'C _ _ _ _ _ _  S _ _ _ _ _ _ _ _', 'COLLECT SEASHELLS', '/assets/g5-intensive-hk2/u11-seashells.svg', 'nhặt vỏ sò'],
      [4, 'W _ _ _ _ _ _', 'WEEKDAY', '/assets/g5-adv-hk2/u11-weekday.svg', 'ngày trong tuần'],
      [5, 'W _ _ _ _ _ _', 'WEEKEND', '/assets/g5-adv-hk2/u11-weekend.svg', 'cuối tuần (Saturday, Sunday)'],
      [6, 'S _ _ _ _ _ _ _', 'SUNBATHE', '/assets/g5-intensive-hk2/u11-sunbathe.svg', 'tắm nắng'],
      [7, 'C _ _ _', 'CAVE', '/assets/g5-intensive-hk2/u11-explore-caves.svg', 'hang động'],
      [8, 'P _ _ _ _ _ _', 'PICTURE', 'wb-draw', 'bức tranh'],
      [9, 'P _ _ _ _ _ _ _', 'POSTCARD', '/assets/g5-intensive-hk2/u11-postcard.svg', 'bưu thiếp'],
      [10, 'T _ _ _  A  B _ _ _  T _ _ _', 'TAKE A BOAT TRIP', '/assets/g5-intensive-hk2/u11-boat-trip.svg', 'đi chuyến du thuyền'],
      [11, 'W _ _ _  ON  T _ _  B _ _ _ _', 'WALK ON THE BEACH', '/assets/g5-intensive-hk2/u11-walk-beach.svg', 'đi dạo trên bãi biển'],
      [12, 'S _ _ _', 'SWIM', 'wb-swim', 'bơi lội'],
    ] as const
  ).map(([num, tpl, ans, img, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u11-v1-${num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Vocab Ex.1 (Pictures)',
      page: num <= 2 ? 7 : 8,
      num,
      sourceDocument: SRC,
      difficulty: 1,
      imageAsset: img,
      instruction: 'Quan sát tranh minh họa và viết đầy đủ từ/cụm từ tiếng Anh theo gợi ý chữ cái.',
      questionText: `Look at the picture and complete: ${tpl}`,
      answers: [ans.toLowerCase(), ans],
      grammarPoint: 'Vocabulary & Picture Spelling (Unit 11)',
      explanationVi: `Tranh minh họa "${ans.toLowerCase()}" (${vi}).`,
      tags: [ans.toLowerCase()],
    })
  ),

  // PART 2. I. VOCABULARY — Exercise 2 (tr. 9): Match words/phrases with their meanings (10 cặp)
  wbMatch({
    id: 'g5-adv2-u11-v2',
    unitId: 'g5-unit-11',
    part: 'vocabulary',
    skillId: 'matching',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Vocab Ex.2',
    page: 9,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ/cụm từ ở cột A với giải nghĩa tiếng Anh đúng ở cột B.',
    questionText: 'Match the words or phrases on the left with their meaning on the right:',
    pairs: [
      { leftText: '1. Painting', rightLetter: 'E', rightText: 'A picture made with paint.' },
      { leftText: '2. Bay', rightLetter: 'J', rightText: 'A place where the sea goes into the land.' },
      { leftText: '3. Visit', rightLetter: 'A', rightText: 'To go see a place or person.' },
      { leftText: '4. Buy', rightLetter: 'G', rightText: 'To get something by paying money.' },
      { leftText: '5. Explore', rightLetter: 'B', rightText: 'To look around a place to learn about it.' },
      { leftText: '6. Stay', rightLetter: 'H', rightText: 'To be in a place for some time.' },
      { leftText: '7. Live', rightLetter: 'C', rightText: 'To have your home in a place.' },
      { leftText: '8. Sunbathe', rightLetter: 'I', rightText: 'To sit or lie in the sun.' },
      { leftText: '9. Interesting', rightLetter: 'D', rightText: 'Something that makes you want to know more.' },
      { leftText: '10. Collect', rightLetter: 'F', rightText: 'To gather things, often as a hobby.' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 11)',
    explanationVi: 'Đáp án: 1-E, 2-J, 3-A, 4-G, 5-B, 6-H, 7-C, 8-I, 9-D, 10-F.',
  }),

  // PART 2. I. VOCABULARY — Exercise 3 (tr. 9): Fill in blanks using words from Ex.2 (10 câu)
  ...(
    [
      [1, 'We visited a beautiful ___ on our family trip.', 'bay', 'Chúng tôi đã thăm một vịnh (bay) đẹp trong chuyến đi gia đình.'],
      [2, 'My sister and I ___ seashells whenever we go to the beach.', 'collect', 'Cụm từ chuẩn: collect seashells (thu nhặt vỏ sò).'],
      [3, 'We ___ at a cozy cabin during family vacations.', 'stay', 'Ở tạm thời tại cabin khi đi nghỉ mát dùng động từ "stay".'],
      [4, 'Every summer, we ___ our grandparents.', 'visit', 'Thăm ông bà mỗi mùa hè → "visit".'],
      [5, 'On holidays, we ___ new places as a family.', 'explore', 'Khám phá những địa điểm mới → "explore".'],
      [6, 'My family and I ___ in a small town.', 'live', 'Sinh sống lâu dài ở một thị trấn nhỏ → "live".'],
      [7, 'On sunny days, we ___ together at the beach.', 'sunbathe', 'Tắm nắng trên bãi biển vào ngày nắng → "sunbathe".'],
      [8, 'My family likes ___ pictures together on Sunday afternoons.', 'painting', 'Sau "like" dùng V-ing → "painting pictures" (vẽ tranh).'],
      [9, 'My parents ___ snacks for our family movie nights.', 'buy', 'Bố mẹ mua đồ ăn vặt → "buy snacks".'],
      [10, 'Our family finds hiking very ___.', 'interesting', 'Cấu trúc "find + N/V-ing + adj" → "interesting" (thú vị).'],
    ] as const
  ).map(([num, text, ans, vi]) =>
    wbWordBank({
      id: `g5-adv2-u11-v3-${num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      skillId: 'word-bank',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Vocab Ex.3',
      page: 9,
      num,
      sourceDocument: SRC,
      instruction: 'Chọn từ phù hợp từ danh sách Exercise 2 để hoàn thành câu.',
      questionText: text,
      wordBank: ['painting', 'bay', 'visit', 'buy', 'explore', 'stay', 'live', 'sunbathe', 'interesting', 'collect'],
      answers: [ans],
      grammarPoint: 'Vocabulary in Context (Unit 11)',
      explanationVi: vi,
    })
  ),

  // PART 2. I. VOCABULARY — Exercise 4 (tr. 10): Circle the odd one out (10 câu)
  ...(
    [
      [1, ['bay', 'walk', 'swim', 'sing'], 0, 'bay là danh từ (vịnh), còn walk, swim, sing là động từ.'],
      [2, ['stay', 'live', 'cave', 'run'], 2, 'cave là danh từ (hang động), còn stay, live, run là động từ.'],
      [3, ['sunbath', 'picture', 'postcard', 'visit'], 3, 'visit là động từ (thăm), còn sunbath, picture, postcard là danh từ.'],
      [4, ['what', 'white', 'when', 'where'], 1, 'white là tính từ màu sắc, còn what, when, where là từ để hỏi Wh-.'],
      [5, ['went', 'ate', 'did', 'dance'], 3, 'dance là động từ nguyên mẫu, còn went, ate, did là động từ quá khứ bất quy tắc.'],
      [6, ['photo', 'trip', 'journey', 'tour'], 0, 'photo là bức ảnh, còn trip, journey, tour đều chỉ chuyến đi/hành trình.'],
      [7, ['am', 'a', 'an', 'the'], 0, 'am là động từ to be, còn a, an, the là mạo từ.'],
      [8, ['beach', 'seashell', 'sand', 'explore'], 3, 'explore là động từ, còn beach, seashell, sand là danh từ vùng biển.'],
      [9, ['did', 'in', 'on', 'to'], 0, 'did là trợ động từ quá khứ, còn in, on, to là giới từ.'],
      [10, ['yesterday', 'tomorrow', 'in 2020', 'two days ago'], 1, 'tomorrow chỉ tương lai, còn yesterday, in 2020, two days ago chỉ quá khứ.'],
    ] as const
  ).map(([num, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u11-v4-${num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Vocab Ex.4 (Odd One Out)',
      page: 10,
      num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với các từ còn lại (Circle the odd one out).',
      questionText: 'Circle the odd one out:',
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Odd One Out — Word Categories',
      explanationVi: vi,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 1 (tr. 10): Complete the table with verbs in past simple (10 câu)
  ...(
    [
      [1, 'be', ['was/were', 'was / were', 'was, were', 'was', 'were'], 'Quá khứ đơn của động từ "be" là "was / were".'],
      [2, 'play', ['played'], 'Động từ có quy tắc: play → played.'],
      [3, 'go', ['went'], 'Động từ bất quy tắc: go → went.'],
      [4, 'do', ['did'], 'Động từ bất quy tắc: do → did.'],
      [5, 'eat', ['ate'], 'Động từ bất quy tắc: eat → ate.'],
      [6, 'drink', ['drank'], 'Động từ bất quy tắc: drink → drank.'],
      [7, 'run', ['ran'], 'Động từ bất quy tắc: run → ran.'],
      [8, 'visit', ['visited'], 'Động từ có quy tắc: visit → visited.'],
      [9, 'take', ['took'], 'Động từ bất quy tắc: take → took.'],
      [10, 'collect', ['collected'], 'Động từ có quy tắc: collect → collected.'],
    ] as const
  ).map(([num, base, answers, vi]) =>
    wbWordForm({
      id: `g5-adv2-u11-g1-${num}`,
      unitId: 'g5-unit-11',
      part: 'grammar',
      skillId: 'word-form',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Grammar Ex.1',
      page: 10,
      num,
      sourceDocument: SRC,
      difficulty: 1,
      instruction: 'Viết dạng Quá khứ đơn (Past Simple) của động từ sau:',
      questionText: `Verb (infinitive): "${base}" → Past Simple: ___`,
      baseWord: base,
      answers: [...answers],
      grammarPoint: 'Past Simple Verb Forms',
      explanationVi: vi,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 2 (tr. 10–11): Choose was / were (10 câu)
  ...(
    [
      [1, 'Last weekend, she ___ at the beach.', 0, 'Chủ ngữ số ít "she" → dùng "was".'],
      [2, 'My mom ___ very happy to spend time with us.', 0, 'Chủ ngữ số ít "My mom" → dùng "was".'],
      [3, 'We ___ excited about the family picnic.', 1, 'Chủ ngữ số nhiều "We" → dùng "were".'],
      [4, 'My dad ___ in charge of the barbecue.', 0, 'Chủ ngữ số ít "My dad" → dùng "was".'],
      [5, 'The kids ___ playing games in the yard.', 1, 'Chủ ngữ số nhiều "The kids" → dùng "were".'],
      [6, 'My grandparents ___ happy to see everyone.', 1, 'Chủ ngữ số nhiều "My grandparents" → dùng "were".'],
      [7, 'The weather ___ perfect for our family day.', 0, '"The weather" là danh từ không đếm được (số ít) → dùng "was".'],
      [8, 'Our dog ___ running around with us.', 0, 'Chủ ngữ số ít "Our dog" → dùng "was".'],
      [9, 'My sister and I ___ collecting seashells by the shore.', 1, '"My sister and I" là 2 người (số nhiều) → dùng "were".'],
      [10, 'It ___ a great day.', 0, 'Chủ ngữ số ít "It" → dùng "was".'],
    ] as const
  ).map(([num, text, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u11-g2-${num}`,
      unitId: 'g5-unit-11',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Grammar Ex.2',
      page: num === 1 ? 10 : 11,
      num,
      sourceDocument: SRC,
      instruction: 'Chọn động từ to be quá khứ đúng (was / were).',
      questionText: text,
      options: ['was', 'were'],
      correctIndex: idx,
      grammarPoint: 'Past Simple: was vs were',
      explanationVi: vi,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 3 (tr. 11): Choose the correct past simple forms (10 câu)
  ...(
    [
      [1, 'Where did your family ___ on vacation?', ['go', 'went', 'goed'], 0, 'Sau trợ động từ "did", động từ giữ nguyên mẫu → "go".'],
      [2, 'We ___ in the sand last weekend.', ['play', 'played', 'did play'], 1, '"last weekend" → thì Quá khứ đơn khẳng định: "played".'],
      [3, 'Where ___ your dad go yesterday?', ['do', 'does', 'did'], 2, '"yesterday" → câu hỏi Quá khứ đơn dùng trợ động từ "did".'],
      [4, 'What did you ___ in the park with your family?', ['do', 'did', 'does'], 0, 'Sau "did you" dùng động từ nguyên mẫu "do".'],
      [5, 'We ___ to a pizza restaurant two days ago.', ['go', 'went', 'did go'], 1, '"two days ago" → Quá khứ đơn của "go" là "went".'],
      [6, 'We ___ a BBQ last Sunday.', ['had', 'have', 'has'], 0, '"last Sunday" → Quá khứ đơn của "have" là "had".'],
      [7, 'What ___ your mom do at the mall?', ['do', 'does', 'did'], 2, 'Hỏi hành động đã xảy ra trong quá khứ dùng "did".'],
      [8, 'We ___ camping last summer.', ['go', 'goed', "didn't go"], 2, 'Phủ định Quá khứ đơn: "didn’t go" ("goed" sai ngữ pháp).'],
      [9, 'We ___ our grandparents last month.', ['visit', 'visited', 'did visit'], 1, '"last month" → Quá khứ đơn có quy tắc: "visited".'],
      [10, 'She ___ new clothes yesterday.', ['buy', 'bought', 'did buy'], 1, '"yesterday" → Quá khứ bất quy tắc của "buy" là "bought".'],
    ] as const
  ).map(([num, text, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u11-g3-${num}`,
      unitId: 'g5-unit-11',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Grammar Ex.3',
      page: 11,
      num,
      sourceDocument: SRC,
      instruction: 'Chọn dạng động từ Quá khứ đơn đúng để hoàn thành câu.',
      questionText: text,
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Past Simple Tense Forms',
      explanationVi: vi,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 4 (tr. 12): Match the questions with the answers (5 cặp)
  wbMatch({
    id: 'g5-adv2-u11-g4',
    unitId: 'g5-unit-11',
    part: 'grammar',
    skillId: 'matching',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Grammar Ex.4',
    page: 12,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi Quá khứ đơn với câu trả lời tương ứng.',
    questionText: 'Match the questions with the answers:',
    pairs: [
      { leftText: '1. Where did your friends go last weekend?', rightLetter: 'D', rightText: 'They went to the amusement park.' },
      { leftText: '2. When did your brother visit your grandparents?', rightLetter: 'A', rightText: 'He visited them two days ago.' },
      { leftText: '3. What did your cousin do at the farm?', rightLetter: 'E', rightText: 'She fed the animals.' },
      { leftText: '4. What did your grandparents do in the garden?', rightLetter: 'C', rightText: 'They planted flowers.' },
      { leftText: '5. Where did your teacher go during the summer holiday?', rightLetter: 'B', rightText: 'She went to France.' },
    ],
    grammarPoint: 'Past Simple Wh-Questions & Answers',
    explanationVi: 'Đáp án: 1-D (Where → amusement park), 2-A (When → two days ago), 3-E (cousin/farm → fed animals), 4-C (grandparents/garden → planted flowers), 5-B (Where/teacher → France).',
  }),

  // PART 2. II. GRAMMAR — Exercise 5 (tr. 12): Underline and correct the mistakes (10 câu)
  ...(
    [
      [1, 'We wented to Ha Long Bay last weekend.', 'wented', ['went'], 'We went to Ha Long Bay last weekend.', '"go" là động từ bất quy tắc, quá khứ là "went" (không có "wented").'],
      [2, 'Where did her family go on a road trip? – They went on a road trip last Friday.', 'Where', ['When'], 'When did her family go on a road trip? – They went on a road trip last Friday.', 'Câu trả lời chỉ thời gian "last Friday" → đổi từ để hỏi "Where" thành "When".'],
      [3, 'What did you does in Nha Trang?', 'does', ['do'], 'What did you do in Nha Trang?', 'Sau trợ động từ "did", động từ chính phải ở dạng nguyên mẫu "do".'],
      [4, 'He travels to the city last weekend.', 'travels', ['travelled', 'traveled'], 'He travelled to the city last weekend.', '"last weekend" → chia động từ ở Quá khứ đơn "travelled / traveled".'],
      [5, 'She and I was at home yesterday.', 'was', ['were'], 'She and I were at home yesterday.', 'Chủ ngữ số nhiều "She and I" → dùng "were" thay cho "was".'],
      [6, 'Was he go to Ha Noi three months ago?', 'Was', ['Did'], 'Did he go to Ha Noi three months ago?', 'Có động từ thường "go" nên phải dùng trợ động từ "Did", không dùng "Was".'],
      [7, 'When did your mom do at the mall? – She bought new clothes.', 'When', ['What'], 'What did your mom do at the mall? – She bought new clothes.', 'Câu trả lời nêu hoạt động "bought new clothes" → đổi "When" thành "What".'],
      [8, 'Where was you yesterday?', 'was', ['were'], 'Where were you yesterday?', 'Chủ ngữ "you" luôn đi với "were".'],
      [9, 'What does your neighbors do at the community center last Monday?', 'does', ['did'], 'What did your neighbors do at the community center last Monday?', '"last Monday" là quá khứ → đổi "does" thành "did".'],
      [10, 'Where did your aunt go last month? – She goes to visit her family.', 'goes', ['went'], 'Where did your aunt go last month? – She went to visit her family.', 'Câu hỏi thì Quá khứ đơn → câu trả lời dùng "went" thay cho "goes".'],
    ] as const
  ).map(([num, sentence, wrongToken, replacements, correctedSentence, vi]) =>
    wbErrorExact({
      id: `g5-adv2-u11-g5-${num}`,
      unitId: 'g5-unit-11',
      part: 'grammar',
      skillId: 'error-correction',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Grammar Ex.5 (Error Correction)',
      page: 12,
      num,
      sourceDocument: SRC,
      sentence,
      wrongToken,
      replacements: [...replacements],
      correctedSentence,
      grammarPoint: 'Past Simple Error Correction',
      explanationVi: vi,
    })
  ),

  // PART 2. III. READING — Exercise 1 (tr. 13): Cloze letter (5 câu)
  ...(
    [
      [1, 'Last weekend, I (1) ___ on a trip to the mountains.', ['went', 'go', 'did go', 'goed'], 0, '"Last weekend" → Quá khứ đơn: "went on a trip".'],
      [2, 'It was (2) ___ very nice and quiet place.', ['a', 'an', 'the', 'x (no article)'], 0, 'Trước cụm danh từ số ít đếm được bắt đầu bằng phụ âm "very" dùng mạo từ "a".'],
      [3, 'I also (3) ___ some nice pictures that I will share with you soon.', ['made', 'did', 'took', 'gave'], 2, 'Cụm từ chuẩn: take pictures → Quá khứ: "took some nice pictures".'],
      [4, 'I met some nice people, and we talked (4) ___ our trips.', ['of', 'about', 'for', 'with'], 1, 'Cấu trúc: talk about something (nói chuyện về điều gì).'],
      [5, 'It was a good break from my (5) ___ routine.', ['postcard', 'bay', 'journey', 'daily'], 3, 'Cụm từ chuẩn: daily routine (thói quen hằng ngày).'],
    ] as const
  ).map(([num, text, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u11-r1-${num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'g5-adv2-u11-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Reading Ex.1',
      page: 13,
      num,
      sourceDocument: SRC,
      instruction: 'Đọc lá thư của Macca và chọn đáp án đúng cho chỗ trống.',
      questionText: text,
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Reading Cloze (Past Simple)',
      explanationVi: vi,
    })
  ),

  // PART 2. III. READING — Exercise 2 (tr. 13–14): Da Nang trip MCQ (5 câu)
  ...(
    [
      [1, 'How many days did the family spend in Da Nang?', ['Three days', 'Four days', 'Five days', 'Six days'], 2, 'Đoạn 1 ghi: "We spent five days there" → C. Five days.'],
      [2, 'Which of the following activities did the family do at My Khe Beach?', ['Swim, build sandcastles, and collect seashells', 'Go shopping', 'Visit a museum', 'Ride bikes'], 0, 'Đoạn 2 ghi: "We swam in the ocean, built sandcastles, and collected seashells." → A.'],
      [3, 'Why was this trip to Da Nang special?', ['It was their first time visiting Vietnam.', 'It was the first time the whole family went to Da Nang together.', 'They stayed for a month.', 'They only visited Ba Na Hills.'], 1, 'Đoạn 3 ghi: "because it was the first time we all went to Da Nang together." → B.'],
      [4, 'What did the family do at Ba Na Hills?', ['Rode a cable car up the mountain', 'Went hiking', 'Took a bus tour', 'Rode a boat'], 0, 'Đoạn 2 ghi: "We also visited Ba Na Hills, where we rode a cable car up the mountain." → A.'],
      [5, 'What is the closest meaning of the word "memorable" in the passage?', ['Unforgettable', 'Boring', 'Difficult', 'Short'], 0, '"memorable" (đáng nhớ) đồng nghĩa với "Unforgettable" (không thể quên) → A.'],
    ] as const
  ).map(([num, text, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u11-r2-${num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'g5-adv2-u11-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Reading Ex.2',
      page: 14,
      num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về chuyến đi Đà Nẵng và chọn đáp án đúng.',
      questionText: text,
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Reading Comprehension (Holiday)',
      explanationVi: vi,
    })
  ),

  // PART 2. III. READING — Exercise 3 (tr. 14–15): Family time Q&A (5 câu)
  ...(
    [
      [1, 'How does spending time with family make us feel?', ['It makes us feel happy and safe.', 'Happy and safe.', 'It makes us feel happy and safe'], 'Câu 2 ghi: "It makes us feel happy and safe."'],
      [2, 'What can families do together?', ['They can talk, play games, watch movies, or go for walks.', 'They can talk, play games, watch movies, or go for a walk together.', 'Talk, play games, watch movies, or go for walks'], 'Đoạn văn nêu: talk about our day, play games, watch movies, or go for a walk together.'],
      [3, 'What can we learn from family time?', ['We can learn good things like being kind, sharing, and listening to others.', 'Good things like being kind, sharing, and listening to others.', 'Being kind, sharing, and listening to others'], 'Bài đọc ghi: "Family time helps us learn good things like being kind, sharing, and listening to others."'],
      [4, 'Does family time make us feel relaxed?', ['Yes, it does.', 'Yes, it does'], 'Bài đọc ghi: "It is also a time to relax and have fun." → Yes, it does.'],
      [5, 'What do we create by spending time with our family?', ['We create good memories.', 'We make good memories.', 'Good memories'], 'Bài đọc ghi: "we make good memories that we can remember forever."'],
    ] as const
  ).map(([num, qText, answers, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u11-r3-${num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'g5-adv2-u11-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Reading Ex.3',
      page: 15,
      num,
      sourceDocument: SRC,
      difficulty: 2,
      instruction: 'Đọc đoạn văn trên và viết câu trả lời chính xác.',
      questionText: qText,
      answers: [...answers],
      grammarPoint: 'Reading Short Answer',
      explanationVi: vi,
    })
  ),

  // PART 2. IV. WRITING — Exercise 1 (tr. 15): Complete the questions based on the given words (5 câu)
  ...(
    [
      [1, '(your family / go / last weekend)\n— We went to the mountains.', ['Where did your family go last weekend?'], 'Câu trả lời chỉ địa điểm "to the mountains" → dùng "Where did your family go last weekend?".'],
      [2, '(you / visit / the park)\n— I visited the park last Saturday.', ['When did you visit the park?'], 'Câu trả lời chỉ thời gian "last Saturday" → dùng "When did you visit the park?".'],
      [3, '(you / do / in the city / last summer)\n— I went sightseeing and took photos.', ['What did you do in the city last summer?'], 'Câu trả lời chỉ hoạt động → "What did you do in the city last summer?".'],
      [4, '(you / go / on your holiday)\n— I went to the beach.', ['Where did you go on your holiday?'], 'Câu trả lời chỉ địa điểm "the beach" → "Where did you go on your holiday?".'],
      [5, '(you / eat / in the restaurant / yesterday)\n— I ate pizza.', ['What did you eat in the restaurant yesterday?'], 'Câu trả lời chỉ món ăn "pizza" → "What did you eat in the restaurant yesterday?".'],
    ] as const
  ).map(([num, prompt, answers, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u11-w1-${num}`,
      unitId: 'g5-unit-11',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Writing Ex.1',
      page: 15,
      num,
      sourceDocument: SRC,
      difficulty: 3,
      instruction: 'Dựa vào từ gợi ý và câu trả lời, viết câu hỏi Quá khứ đơn hoàn chỉnh.',
      questionText: prompt,
      answers: [...answers],
      grammarPoint: 'Past Simple Wh-Question Formation',
      explanationVi: vi,
    })
  ),

  // PART 2. IV. WRITING — Exercise 2 (tr. 16): Complete conversation questions (3 câu)
  ...(
    [
      [1, 'Mai: Hi, Lan. (1) ___\nLan: Hi, Mai. Last weekend, I went to the beach with my family.', ['Where did you go last weekend?', 'What did you do last weekend?'], 'Lan trả lời nơi đã đi cuối tuần trước → "Where did you go last weekend?".'],
      [2, 'Mai: (2) ___\nLan: I swam, played in the sand, and built sandcastles.', ['What did you do at the beach?', 'What did you do there?'], 'Lan kể các hoạt động ở bãi biển → "What did you do at the beach?".'],
      [3, "Mai: That's wonderful! (3) ___\nLan: Of course! I took many beautiful pictures.", ['Did you take any photos?', 'Did you take any pictures?', 'Did you take photos?'], 'Lan trả lời "Of course! I took many beautiful pictures." → "Did you take any photos / pictures?".'],
    ] as const
  ).map(([num, prompt, answers, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u11-w2-${num}`,
      unitId: 'g5-unit-11',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Writing Ex.2',
      page: 16,
      num,
      sourceDocument: SRC,
      difficulty: 3,
      instruction: 'Viết câu hỏi thích hợp để hoàn thành đoạn hội thoại giữa Mai và Lan.',
      questionText: prompt,
      answers: [...answers],
      grammarPoint: 'Dialogue Question Writing',
      explanationVi: vi,
    })
  ),

  // PART 2. IV. WRITING — Exercise 3 (tr. 16): Guided writing cloze with word bank
  wbMultiBlank({
    id: 'g5-adv2-u11-w3',
    unitId: 'g5-unit-11',
    part: 'writing',
    skillId: 'word-bank',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 11 · Writing Ex.3 (Let’s Write)',
    page: 16,
    num: 1,
    sourceDocument: SRC,
    difficulty: 2,
    imageAsset: '/assets/g5-intensive-hk2/u11-walk-beach.svg',
    instruction: 'Chọn cụm từ gợi ý để hoàn thành đoạn văn kể về kỳ nghỉ hè cùng gia đình.',
    questionText: 'Complete the summer holiday paragraph:',
    segments: [
      'Last summer, I went on holiday with my family to ',
      '. We stayed for ',
      ' in a small house near ',
      '. The weather was ',
      ', perfect for swimming and playing outside. Every day, we went to the beach to swim in the ocean and build sandcastles. I also collected seashells and ',
      '. In the evenings, we walked along the beach and ate ice cream. It was ',
      ' time, and I felt happy to spend time with my family.',
    ],
    blanks: [
      { answers: ['the beach'] },
      { answers: ['one week'] },
      { answers: ['the sea'] },
      { answers: ['hot and sunny'] },
      { answers: ['took many photos'] },
      { answers: ['a very relaxing'] },
    ],
    wordBank: ['the beach', 'one week', 'the sea', 'hot and sunny', 'took many photos', 'a very relaxing'],
    grammarPoint: 'Guided Holiday Paragraph Writing',
    explanationVi: 'Đáp án gợi ý chuẩn sách (tr. 135): (1) the beach, (2) one week, (3) the sea, (4) hot and sunny, (5) took many photos, (6) a very relaxing.',
  }),

  // =========================================================================
  // UNIT 12: OUR TET HOLIDAY (Bài tập Bổ trợ & Nâng cao Tiếng Anh 5 Tập 2, tr. 17–28)
  // =========================================================================

  // PART 1. PHONETICS — Exercise 1 (tr. 20): Odd pronunciation (5 câu)
  wbMcq({
    id: 'g5-adv2-u12-ph1-1',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.1',
    page: 20,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]a[/u]pricot', 'gr[u]a[/u]pefruit', 'm[u]a[/u]terial', 'd[u]a[/u]y'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ə/ vs /eɪ/',
    explanationVi: 'material có chữ "a" đọc là /ə/ (/məˈtɪəriəl/), còn apricot, grapefruit, day đọc là /eɪ/.',
  }),
  wbMcq({
    id: 'g5-adv2-u12-ph1-2',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.1',
    page: 20,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['h[u]ea[/u]t', 'p[u]ea[/u]ch', '[u]ea[/u]ger', 'h[u]ea[/u]rt'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /ɑː/ vs /iː/',
    explanationVi: 'heart có "ea" đọc là /ɑː/ (/hɑːt/), còn heat, peach, eager đọc là /iː/.',
  }),
  wbMcq({
    id: 'g5-adv2-u12-ph1-3',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.1',
    page: 20,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['worksh[u]o[/u]p', 'r[u]o[/u]ll', 'r[u]o[/u]se', 'sh[u]o[/u]w'],
    correctIndex: 0,
    grammarPoint: 'Phonics: /ɒ/ vs /əʊ/',
    explanationVi: 'workshop có chữ "o" ở "-shop" đọc là /ɒ/ (/ˈwɜːkʃɒp/), còn roll, rose, show đọc là /əʊ/.',
  }),
  wbMcq({
    id: 'g5-adv2-u12-ph1-4',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.1',
    page: 20,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['clo[u]th[/u]s', 'sunba[u]th[/u]', 'wi[u]th[/u]', 'tee[u]th[/u]'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ð/ vs /θ/',
    explanationVi: 'with có "th" đọc hữu thanh /ð/ (/wɪð/), còn cloths, sunbath, teeth đọc vô thanh /θ/.',
  }),
  wbMcq({
    id: 'g5-adv2-u12-ph1-5',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.1',
    page: 20,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['deli[u]c[/u]ious', 'de[u]c[/u]orate', 's[u]ch[/u]ool', '[u]ch[/u]orus'],
    correctIndex: 0,
    grammarPoint: 'Phonics: /ʃ/ vs /k/',
    explanationVi: 'delicious có "c" đọc là /ʃ/ (/dɪˈlɪʃəs/), còn decorate, school, chorus đọc là /k/.',
  }),

  // PART 1. PHONETICS — Exercise 2 (tr. 20): Underline the stressed words (5 câu)
  ...(
    [
      {
        num: 1,
        sentence: "I'll do the shopping for Tet.",
        targets: ['do', 'shopping', 'Tet'],
        vi: "Đáp án: I'll do the shopping for Tet. — Nhấn mạnh: do, shopping, Tet.",
      },
      {
        num: 2,
        sentence: "We'll decorate our house with flowers.",
        targets: ['decorate', 'house', 'flowers'],
        vi: "Đáp án: We'll decorate our house with flowers. — Nhấn mạnh: decorate, house, flowers.",
      },
      {
        num: 3,
        sentence: "He'll watch a fireworks show.",
        targets: ['watch', 'fireworks', 'show'],
        vi: "Đáp án: He'll watch a fireworks show. — Nhấn mạnh: watch, fireworks, show.",
      },
      {
        num: 4,
        sentence: "She'll buy flowers for Tet.",
        targets: ['buy', 'flowers', 'Tet'],
        vi: "Đáp án: She'll buy flowers for Tet. — Nhấn mạnh: buy, flowers, Tet.",
      },
      {
        num: 5,
        sentence: "We'll eat spring rolls at Tet.",
        targets: ['eat', 'spring', 'rolls', 'Tet'],
        vi: "Đáp án: We'll eat spring rolls at Tet. — Nhấn mạnh: eat, spring rolls, Tet.",
      },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-adv2-u12-ph2-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.2 (Sentence Stress)',
      page: 20,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Nhấn chọn các từ được nhấn trọng âm câu (Underline the stressed words in each sentence).',
      questionText: `Underline the stressed words: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhận trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress (Trọng âm câu Unit 12)',
      explanationVi: it.vi,
    })
  ),

  // PART 1. PHONETICS — Exercise 3 (tr. 20): IPA -> Word (10 câu)
  ...(
    [
      [1, '/brɑːntʃ/', 'branch', 'cành, nhánh'],
      [2, '/kləʊðz/', 'clothes', 'quần áo'],
      [3, '/ˈpɑːti/', 'party', 'bữa tiệc'],
      [4, '/sel/', 'sell', 'bán'],
      [5, '/weə(r)/', 'wear', 'mặc'],
      [6, '/ˈfestɪvl/', 'festival', 'lễ hội'],
      [7, '/ˈdekəreɪt/', 'decorate', 'trang trí'],
      [8, '/treɪ/', 'tray', 'cái mâm, khay'],
      [9, '/dɪˈlɪʃəs/', 'delicious', 'ngon miệng'],
      [10, '/ˈflaʊə(r)/', 'flower', 'bông hoa'],
    ] as const
  ).map(([num, ipa, word, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u12-ph3-${num}`,
      unitId: 'g5-unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Part 1 · Ex.3 (IPA)',
      page: 20,
      num,
      sourceDocument: SRC,
      difficulty: 2,
      instruction: 'Đọc phiên âm IPA sau và viết từ tiếng Anh tương ứng.',
      questionText: `Phiên âm IPA: ${ipa} → ___`,
      answers: [word],
      grammarPoint: 'Phiên âm IPA (Phonetic Transcription)',
      explanationVi: `${ipa} là phiên âm của từ "${word}" (${vi}).`,
      tags: [word],
    })
  ),

  // PART 2. I. VOCABULARY — Exercise 1 (tr. 21–22): 12 Pictures
  ...(
    [
      [1, 'P _ _ _ _  B _ _ _ _ _ _', ['peach blossom', 'peach blossoms'], '/assets/g5-intensive-hk2/u12-peach-blossoms.svg', 'hoa đào'],
      [2, 'D _ _ _ _ _ _ _  T _ _  H _ _ _ _', ['decorate the house'], '/assets/g5-intensive-hk2/u12-decorate-house.svg', 'trang trí nhà cửa'],
      [3, 'D _  T _ _  S _ _ _ _ _ _ _', ['do the shopping'], '/assets/g5-intensive-hk2/u12-shopping.svg', 'đi mua sắm'],
      [4, 'M _ _ _  S _ _ _ _ _  R _ _ _ _', ['make spring rolls'], '/assets/g5-intensive-hk2/u12-spring-rolls.svg', 'làm nem rán'],
      [5, 'A  F _ _ _ _ _ _ _ _  S _ _ _', ['a fireworks show', 'fireworks show'], '/assets/g5-intensive-hk2/u12-fireworks.svg', 'màn bắn pháo hoa'],
      [6, 'W _ _ _  N _ _  C _ _ _ _ _ _', ['wear new clothes'], '/assets/g5-adv-hk2/u12-new-clothes.svg', 'mặc quần áo mới'],
      [7, 'E _ _ _ _ _ _', ['excited'], '/assets/g5-adv-hk2/u12-excited.svg', 'hào hứng, phấn khởi'],
      [8, 'G _ _ _ _ _ _ _ _ _', ['grapefruit'], '/assets/g5-adv-hk2/u12-grapefruit.svg', 'quả bưởi'],
      [9, 'P _ _ _ _', ['party'], 'wb-party', 'bữa tiệc'],
      [10, 'F _ _ _ _ _ _ _', ['festival'], '/assets/g5-intensive-hk2/u12-flower-festival.svg', 'lễ hội'],
      [11, 'B _ _  R _ _ _ _', ['buy roses'], '/assets/g5-intensive-hk2/u12-buy-roses.svg', 'mua hoa hồng'],
      [12, 'P _ _ _ _  T _ _ _ _', ['plant trees'], '/assets/g5-adv-hk2/u12-plant-trees.svg', 'trồng cây'],
    ] as const
  ).map(([num, tpl, answers, img, vi]) =>
    wbFillBlank({
      id: `g5-adv2-u12-v1-${num}`,
      unitId: 'g5-unit-12',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Vocab Ex.1 (Pictures)',
      page: num <= 8 ? 21 : 22,
      num,
      sourceDocument: SRC,
      difficulty: 1,
      imageAsset: img,
      instruction: 'Quan sát tranh minh họa và viết đầy đủ từ/cụm từ tiếng Anh theo gợi ý chữ cái.',
      questionText: `Look at the picture and complete: ${tpl}`,
      answers: [...answers],
      grammarPoint: 'Vocabulary & Picture Spelling (Unit 12)',
      explanationVi: `Tranh minh họa "${answers[0]}" (${vi}).`,
      tags: [answers[0]],
    })
  ),

  // PART 2. I. VOCABULARY — Exercise 2 (tr. 22): Match words/phrases with meanings (10 cặp)
  wbMatch({
    id: 'g5-adv2-u12-v2',
    unitId: 'g5-unit-12',
    part: 'vocabulary',
    skillId: 'matching',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Vocab Ex.2',
    page: 22,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối từ/cụm từ ở cột A với nghĩa tiếng Anh đúng ở cột B.',
    questionText: 'Match the words or phrases on the left with their meaning on the right:',
    pairs: [
      { leftText: '1. Buy', rightLetter: 'G', rightText: 'To pay money to get something' },
      { leftText: '2. Wear', rightLetter: 'J', rightText: 'To have clothes or accessories on your body' },
      { leftText: '3. Sell', rightLetter: 'C', rightText: 'To give something in exchange for money' },
      { leftText: '4. Material', rightLetter: 'A', rightText: 'What something is made from' },
      { leftText: '5. Show', rightLetter: 'F', rightText: 'To let someone see something' },
      { leftText: '6. A lot of', rightLetter: 'D', rightText: 'Many or much' },
      { leftText: '7. Time', rightLetter: 'H', rightText: 'A period in which things happen' },
      { leftText: '8. Countryside', rightLetter: 'B', rightText: 'Land outside the city with farms and nature' },
      { leftText: '9. Good luck', rightLetter: 'E', rightText: 'Hope for success or good things' },
      { leftText: '10. Visit', rightLetter: 'I', rightText: 'To go see a person or place' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 12)',
    explanationVi: 'Đáp án: 1-G, 2-J, 3-C, 4-A, 5-F, 6-D, 7-H, 8-B, 9-E, 10-I.',
  }),

  // PART 2. I. VOCABULARY — Exercise 3 (tr. 22–23): Odd one out (10 câu)
  ...(
    [
      [1, ['a lot of', 'many', 'much', 'little'], 3, 'little nghĩa là "rất ít", còn a lot of, many, much đều nghĩa là "nhiều".'],
      [2, ['wear', 'buy', 'luck', 'sell'], 2, 'luck là danh từ (vận may), còn wear, buy, sell là động từ.'],
      [3, ['times', 'news', 'clothes', 'houses'], 1, 'news là danh từ không đếm được (số ít), còn times, clothes, houses là số nhiều.'],
      [4, ['festival', 'show', 'concert', 'apricot'], 3, 'apricot là tên loài hoa/quả (mai/mơ), còn festival, show, concert là sự kiện/buổi biểu diễn.'],
      [5, ['decorate', 'delicious', 'beautiful', 'wonderful'], 0, 'decorate là động từ, còn delicious, beautiful, wonderful là tính từ.'],
      [6, ['rose', 'spring rolls', 'sunflower', 'daisy'], 1, 'spring rolls là món ăn (nem rán), còn rose, sunflower, daisy là các loài hoa.'],
      [7, ['a branch of', 'a carton of', 'a bar of', 'a lot of'], 3, 'a lot of là lượng từ chung (nhiều), còn a branch/carton/bar of là danh từ đơn vị đo lường.'],
      [8, ['pretty', 'good', 'awful', 'excellent'], 2, 'awful mang nghĩa tiêu cực (tệ hại), còn pretty, good, excellent mang nghĩa tích cực.'],
      [9, ['next month', 'soon', 'in 2040', 'yesterday'], 3, 'yesterday chỉ quá khứ, còn next month, soon, in 2040 chỉ tương lai.'],
      [10, ['watch', 'see', 'look', 'swim'], 3, 'swim là bơi lội, còn watch, see, look đều là động từ chỉ hành động nhìn/xem.'],
    ] as const
  ).map(([num, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u12-v3-${num}`,
      unitId: 'g5-unit-12',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Vocab Ex.3 (Odd One Out)',
      page: num <= 3 ? 22 : 23,
      num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với các từ còn lại (Circle the odd one out).',
      questionText: 'Circle the odd one out:',
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Odd One Out (Unit 12)',
      explanationVi: vi,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 1 (tr. 23): Simple future affirmative (10 câu)
  ...(
    [
      [1, 'I (help) ___ my mom clean the house before Tet.', 'help', ['will help', 'shall help']],
      [2, 'My sister (wear) ___ a new dress for Tet.', 'wear', ['will wear']],
      [3, 'My grandparents (give) ___ us lucky money in red envelopes.', 'give', ['will give']],
      [4, 'My parents (prepare) ___ traditional food like sticky rice cakes.', 'prepare', ['will prepare']],
      [5, 'My friends (visit) ___ me during the Tet holiday.', 'visit', ['will visit']],
      [6, 'Our neighbors (decorate) ___ their house with peach blossoms.', 'decorate', ['will decorate']],
      [7, 'My uncle (tell) ___ funny stories at our Tet gathering.', 'tell', ['will tell']],
      [8, 'My cousin (make) ___ beautiful Tet decorations.', 'make', ['will make']],
      [9, 'We (watch) ___ the fireworks on Tet Eve.', 'watch', ['will watch', 'shall watch']],
      [10, 'The children (enjoy) ___ playing games during the holiday.', 'enjoy', ['will enjoy']],
    ] as const
  ).map(([num, text, base, answers]) =>
    wbWordForm({
      id: `g5-adv2-u12-g1-${num}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      skillId: 'word-form',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Grammar Ex.1',
      page: 23,
      num,
      sourceDocument: SRC,
      instruction: 'Chia động từ trong ngoặc ở thì Tương lai đơn khẳng định (will + V).',
      questionText: text,
      baseWord: base,
      answers: [...answers],
      grammarPoint: 'Simple Future Affirmative (will + V)',
      explanationVi: `Thì Tương lai đơn khẳng định: S + will + V nguyên mẫu → "${answers[0]}".`,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 2 (tr. 23): Simple future negative (10 câu)
  ...(
    [
      [1, 'I (not go) ___ to school during Tet.', 'not go', ["won't go", 'will not go']],
      [2, 'My family (not travel) ___ far for Tet this year.', 'not travel', ["won't travel", 'will not travel']],
      [3, 'My sister (not wear) ___ traditional clothes for Tet.', 'not wear', ["won't wear", 'will not wear']],
      [4, "My grandparents (not cook) ___ this Tet; we'll do it for them.", 'not cook', ["won't cook", 'will not cook']],
      [5, 'My parents (not buy) ___ too many decorations this time.', 'not buy', ["won't buy", 'will not buy']],
      [6, 'My friends (not stay) ___ overnight during Tet.', 'not stay', ["won't stay", 'will not stay']],
      [7, 'Our neighbors (not organize) ___ a big Tet party this year.', 'not organize', ["won't organize", 'will not organize']],
      [8, 'My uncle (not give) ___ us as much lucky money as last year.', 'not give', ["won't give", 'will not give']],
      [9, 'We (not go) ___ to the beach during the Tet holiday.', 'not go', ["won't go", 'will not go']],
      [10, 'The children (not play) ___ noisy games in the house.', 'not play', ["won't play", 'will not play']],
    ] as const
  ).map(([num, text, base, answers]) =>
    wbWordForm({
      id: `g5-adv2-u12-g2-${num}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      skillId: 'word-form',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Grammar Ex.2',
      page: 23,
      num,
      sourceDocument: SRC,
      instruction: "Chia động từ trong ngoặc ở thì Tương lai đơn phủ định (won't / will not + V).",
      questionText: text,
      baseWord: base,
      answers: [...answers],
      grammarPoint: "Simple Future Negative (won't + V)",
      explanationVi: `Phủ định Tương lai đơn: S + won't / will not + V → "${answers[0]}".`,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 3 (tr. 24): Simple future questions (10 câu)
  ...(
    [
      [1, '(you / visit) ___ your relatives during Tet?', 'you / visit', ['Will you visit']],
      [2, '(your family / make) ___ banh chung for Tet?', 'your family / make', ['Will your family make']],
      [3, '(your grandparents / give) ___ you lucky money?', 'your grandparents / give', ['Will your grandparents give']],
      [4, '(they / decorate) ___ their house with peach blossoms?', 'they / decorate', ['Will they decorate']],
      [5, '(your friends / come) ___ over for Tet celebrations?', 'your friends / come', ['Will your friends come']],
      [6, '(your parents / cook) ___ traditional dishes for Tet?', 'your parents / cook', ['Will your parents cook']],
      [7, '(your neighbors / have) ___ a big party for Tet?', 'your neighbors / have', ['Will your neighbors have']],
      [8, '(the children / wear) ___ new clothes for Tet?', 'the children / wear', ['Will the children wear']],
      [9, '(you / go) ___ to the pagoda on the first day of Tet?', 'you / go', ['Will you go']],
      [10, '(there / be) ___ fireworks in your city for Tet?', 'there / be', ['Will there be']],
    ] as const
  ).map(([num, text, base, answers]) =>
    wbWordForm({
      id: `g5-adv2-u12-g3-${num}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      skillId: 'word-form',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Grammar Ex.3',
      page: 24,
      num,
      sourceDocument: SRC,
      instruction: 'Chia dạng câu hỏi thì Tương lai đơn (Will + S + V?).',
      questionText: text,
      baseWord: base,
      answers: [...answers],
      grammarPoint: 'Simple Future Questions (Will + S + V?)',
      explanationVi: `Câu hỏi Tương lai đơn: Will + S + V nguyên mẫu → "${answers[0]}".`,
    })
  ),

  // PART 2. II. GRAMMAR — Exercise 4 (tr. 24): Match the sentences (10 cặp)
  wbMatch({
    id: 'g5-adv2-u12-g4',
    unitId: 'g5-unit-12',
    part: 'grammar',
    skillId: 'matching',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Grammar Ex.4',
    page: 24,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối vế câu ở cột trái với vế hoàn chỉnh ở cột phải.',
    questionText: 'Match the two halves of the sentences:',
    pairs: [
      { leftText: '1. Will you visit your', rightLetter: 'G', rightText: 'grandparents at Tet?' },
      { leftText: '2. Where will your family', rightLetter: 'A', rightText: 'go for Tet?' },
      { leftText: '3. I think it will be', rightLetter: 'J', rightText: 'very crowded during Tet.' },
      { leftText: '4. Will they decorate the', rightLetter: 'C', rightText: 'house with flowers for Tet?' },
      { leftText: '5. Maybe we will buy', rightLetter: 'B', rightText: 'new clothes for Tet.' },
      { leftText: '6. Will your mom make', rightLetter: 'F', rightText: 'traditional food for Tet?' },
      { leftText: '7. I hope it will be sunny during', rightLetter: 'E', rightText: 'the Tet holiday.' },
      { leftText: '8. Where will you and your', rightLetter: 'D', rightText: 'friends celebrate Tet?' },
      { leftText: '9. Will there', rightLetter: 'H', rightText: 'be a fireworks show at Tet?' },
      { leftText: '10. My family will probably clean the house', rightLetter: 'I', rightText: 'and prepare decorations for Tet.' },
    ],
    grammarPoint: 'Simple Future Sentence Halves',
    explanationVi: 'Đáp án: 1-G, 2-A, 3-J, 4-C, 5-B, 6-F, 7-E, 8-D, 9-H, 10-I.',
  }),

  // PART 2. II. GRAMMAR — Exercise 5 (tr. 25): Underline and correct the mistakes (10 câu)
  ...(
    [
      [1, 'We will decorates our house with peach blossoms for Tet.', 'decorates', ['decorate'], 'We will decorate our house with peach blossoms for Tet.', 'Sau "will" dùng động từ nguyên mẫu "decorate".'],
      [2, 'Shall you buy a kumquat tree for Tet?', 'Shall', ['Will'], 'Will you buy a kumquat tree for Tet?', '"Shall" chỉ dùng cho I/We; với "you" dùng "Will".'],
      [3, 'They will eat spring rolls and other food delicious during Tet.', 'food delicious', ['delicious food'], 'They will eat spring rolls and other delicious food during Tet.', 'Tính từ "delicious" đứng TRƯỚC danh từ "food" → "delicious food".', ['They', 'will', 'eat', 'spring', 'rolls', 'and', 'other', 'food delicious', 'during', 'Tet.'], 7],
      [4, 'My family will prepare a five-fruit trays to bring good luck.', 'trays', ['tray'], 'My family will prepare a five-fruit tray to bring good luck.', 'Có mạo từ số ít "a" nên dùng danh từ số ít "tray".'],
      [5, "I hope it willn't rain on the day of the fireworks show.", "willn't", ["won't", 'will not'], "I hope it won't rain on the day of the fireworks show.", 'Dạng viết tắt phủ định của "will not" là "won’t" (không phải "willn’t").'],
      [6, "Will your family has a big party on New Year's Eve?", 'has', ['have'], "Will your family have a big party on New Year's Eve?", 'Sau "Will + S", động từ trở về nguyên mẫu "have".'],
      [7, 'She shall wear new clothes for the festival.', 'shall', ['will'], 'She will wear new clothes for the festival.', 'Chủ ngữ "She" đi với "will", không dùng "shall".'],
      [8, 'My parents will do shopping to buy some decorations for Tet.', 'do', ['go', 'do the'], 'My parents will go shopping to buy some decorations for Tet.', 'Cụm từ đúng là "go shopping" hoặc "do the shopping" (có "the").'],
      [9, 'We will visit our grandparents to wish her good luck in the new year.', 'her', ['them'], 'We will visit our grandparents to wish them good luck in the new year.', '"our grandparents" là số nhiều nên dùng đại từ tân ngữ "them".'],
      [10, 'When will you go at Tet this year?', 'When', ['Where'], 'Where will you go at Tet this year?', 'Hỏi địa điểm đi đâu vào dịp Tết dùng "Where" (vì đã có thời gian "at Tet").'],
    ] as const
  ).map((row) =>
    wbErrorExact({
      id: `g5-adv2-u12-g5-${row[0]}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      skillId: 'error-correction',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Grammar Ex.5 (Error Correction)',
      page: 25,
      num: row[0],
      sourceDocument: SRC,
      sentence: row[1],
      wrongToken: row[2],
      replacements: [...row[3]],
      correctedSentence: row[4],
      explanationVi: row[5],
      customTokens: row[6] ? [...row[6]] : undefined,
      wrongTokenIndexOverride: row[7],
      grammarPoint: 'Simple Future Error Correction',
    })
  ),

  // PART 2. III. READING — Exercise 1 (tr. 25): Word bank passage (5 chỗ trống)
  wbMultiBlank({
    id: 'g5-adv2-u12-r1',
    unitId: 'g5-unit-12',
    part: 'reading',
    skillId: 'reading',
    passageId: 'g5-adv2-u12-p1',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Reading Ex.1',
    page: 25,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn 5 từ trong khung điền vào các chỗ trống trong bài đọc về Tết.',
    questionText: 'Complete the passage about Tet holiday with the words given:',
    segments: [
      'Tet holiday, or Lunar New Year, is a big celebration in Vietnam. It ',
      ' in late January or ',
      ' February. Before Tet, people clean ',
      ' homes and decorate them with flowers like peach blossoms and kumquat trees. During Tet, people visit families and ',
      ' lucky money to children. Tet is a happy time ',
      ' families gather, eat together, and enjoy a fresh start for the year.',
    ],
    blanks: [
      { answers: ['happens'] },
      { answers: ['early'] },
      { answers: ['their'] },
      { answers: ['give'] },
      { answers: ['when'] },
    ],
    wordBank: ['their', 'happens', 'when', 'early', 'give'],
    grammarPoint: 'Reading Cloze (Tet Holiday)',
    explanationVi: 'Đáp án: (1) happens, (2) early, (3) their, (4) give, (5) when.',
  }),

  // PART 2. III. READING — Exercise 2 (tr. 26): Chi's letter T/F (5 câu)
  ...(
    [
      [1, "Chi's family will clean the whole house to bring good luck for the new year.", true, 'Đoạn 2 ghi: "We will clean the whole house soon to welcome the new year with good luck." → True.'],
      [2, "Chi's parents will decorate the living room with apricot blossoms and kumquat trees.", false, 'Bài viết ghi "peach blossoms and kumquat trees", KHÔNG phải "apricot blossoms" → False.'],
      [3, "Chi's mom will prepare a special rice cake called banh chung for Tet.", true, 'Đoạn 3 ghi: "My mom will make traditional foods like banh chung, a special rice cake." → True.'],
      [4, "Chi's family will give lucky money in blue envelopes to younger children.", false, 'Bài đọc ghi "in red envelopes" (phong bao màu đỏ), không phải màu xanh → False.'],
      [5, "Chi's family will visit relatives and go to the temple to pray during Tet.", true, 'Đoạn 4 ghi: "At Tet, we will visit relatives and go to the temple to pray for a happy year." → True.'],
    ] as const
  ).map(([num, statement, isTrue, vi]) =>
    wbTrueFalse({
      id: `g5-adv2-u12-r2-${num}`,
      unitId: 'g5-unit-12',
      part: 'reading',
      passageId: 'g5-adv2-u12-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Reading Ex.2',
      page: 26,
      num,
      sourceDocument: SRC,
      statement,
      isTrue,
      explanationVi: vi,
    })
  ),

  // PART 2. III. READING — Exercise 3 (tr. 26–27): MCQ (5 câu)
  ...(
    [
      [1, 'What does the writer enjoy the most about Tet holiday?', ['Decorating the house', 'Eating special foods', 'Getting lucky money', 'Going to school'], 2, 'Câu đầu tiên ghi: "My favorite thing about Tet holiday is getting lucky money." → C.'],
      [2, "Who does the writer's family visit on the first day of Tet?", ['Friends', 'Neighbors', 'Grandparents and family members', 'Teachers'], 2, 'Đoạn 1 ghi: "my family visits my grandparents and other family members." → C.'],
      [3, 'Why does the writer feel happy to receive lucky money?', ['Because it brings good luck for the new year.', 'Because it is a new tradition.', 'Because it comes with flowers.', 'Because it is a gift from friends.'], 0, 'Bài viết ghi: "This lucky money means good luck for the new year, and I feel very happy to get it." → A.'],
      [4, "What decorations does the writer's family use for Tet?", ['Pictures and posters', 'Balloons and banners', 'Flowers and small trees', 'Lanterns'], 2, 'Đoạn 2 ghi: "We put flowers and small trees in the house" → C.'],
      [5, 'Why is Tet special for the writer?', ['Because he/ she gets to visit a new place.', 'Because he/ she makes good memories with the family.', 'Because he/ she learns new traditions.', 'Because he/ she receives gifts from neighbors.'], 1, 'Đoạn 3 ghi: "because the whole family is together, and we make good memories." → B.'],
    ] as const
  ).map(([num, text, opts, idx, vi]) =>
    wbMcq({
      id: `g5-adv2-u12-r3-${num}`,
      unitId: 'g5-unit-12',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      passageId: 'g5-adv2-u12-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Reading Ex.3',
      page: 27,
      num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng.',
      questionText: text,
      options: [...opts],
      correctIndex: idx,
      grammarPoint: 'Reading Comprehension (Tet)',
      explanationVi: vi,
    })
  ),

  // PART 2. IV. WRITING — Exercise 1 (tr. 27–28): Change into negative (-) and interrogative (?) (5 cặp = 10 câu)
  ...(
    [
      [1, 'neg', 'My family will clean the house to welcome the new year.', ['My family will not clean the house to welcome the new year.', "My family won't clean the house to welcome the new year."]],
      [1, 'q', 'My family will clean the house to welcome the new year.', ['Will your family clean the house to welcome the new year?', 'Will my family clean the house to welcome the new year?']],
      [2, 'neg', 'We will decorate our home with peach blossoms and kumquat trees.', ['We will not decorate our home with peach blossoms and kumquat trees.', "We won't decorate our home with peach blossoms and kumquat trees."]],
      [2, 'q', 'We will decorate our home with peach blossoms and kumquat trees.', ['Will we decorate our home with peach blossoms and kumquat trees?', 'Will you decorate your home with peach blossoms and kumquat trees?']],
      [3, 'neg', 'My parents will buy new clothes for everyone.', ['My parents will not buy new clothes for everyone.', "My parents won't buy new clothes for everyone."]],
      [3, 'q', 'My parents will buy new clothes for everyone.', ['Will your parents buy new clothes for everyone?', 'Will my parents buy new clothes for everyone?']],
      [4, 'neg', 'We will visit our relatives and give them good wishes.', ['We will not visit our relatives and give them good wishes.', "We won't visit our relatives and give them good wishes."]],
      [4, 'q', 'We will visit our relatives and give them good wishes.', ['Will we visit our relatives and give them good wishes?', 'Will you visit your relatives and give them good wishes?']],
      [5, 'neg', 'My grandparents will give me lucky money in red envelopes.', ['My grandparents will not give me lucky money in red envelopes.', "My grandparents won't give me lucky money in red envelopes."]],
      [5, 'q', 'My grandparents will give me lucky money in red envelopes.', ['Will your grandparents give you lucky money in red envelopes?', 'Will my grandparents give me lucky money in red envelopes?']],
    ] as const
  ).map(([num, mode, orig, answers], i) =>
    wbFillBlank({
      id: `g5-adv2-u12-w1-${num}-${mode}`,
      unitId: 'g5-unit-12',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: `Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Writing Ex.1 (${mode === 'neg' ? 'Phủ định' : 'Nghi vấn'})`,
      page: num <= 3 ? 27 : 28,
      num: i + 1,
      sourceDocument: SRC,
      difficulty: 3,
      instruction:
        mode === 'neg'
          ? 'Chuyển câu sau sang thể PHỦ ĐỊNH (–) của thì Tương lai đơn:'
          : 'Chuyển câu sau sang thể NGHI VẤN (?) của thì Tương lai đơn:',
      questionText: `${mode === 'neg' ? '(–)' : '(?)'} ${orig}`,
      answers: [...answers],
      grammarPoint: 'Simple Future Transformation',
      explanationVi: `Đáp án chuẩn: ${answers[0]}`,
    })
  ),

  // PART 2. IV. WRITING — Exercise 2 (tr. 28): Reorder words (5 câu)
  ...(
    [
      [1, ['will', 'We', 'prepare', 'Tet', 'foods', 'special', 'for.'], ['We will prepare special foods for Tet.']],
      [2, ['My', "won't", 'sister', 'to', 'the', 'go', 'market', 'flowers', 'to', 'this', 'buy', 'year.'], ["My sister won't go to the market to buy flowers this year."]],
      [3, ['Will', 'visit', 'you', 'your', 'at', 'grandparents', 'Tet?'], ['Will you visit your grandparents at Tet?']],
      [4, ['My', 'will', 'family', 'not', 'far', 'during', 'travel', 'Tet', 'holiday.'], ['My family will not travel far during Tet holiday.']],
      [5, ['Will', 'parents', 'your', 'decorate', 'house', 'the', 'trees', 'with', 'kumquat?'], ['Will your parents decorate the house with kumquat trees?']],
    ] as const
  ).map(([num, tokens, answers]) =>
    wbWordReorder({
      id: `g5-adv2-u12-w2-${num}`,
      unitId: 'g5-unit-12',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Writing Ex.2',
      page: 28,
      num,
      sourceDocument: SRC,
      tokens: [...tokens],
      answers: [...answers],
      grammarPoint: 'Simple Future Sentence Order',
      explanationVi: `Câu hoàn chỉnh: ${answers[0]}`,
    })
  ),

  // PART 2. IV. WRITING — Exercise 3 (tr. 28): Picture-cue passage (NO MORE THAN THREE WORDS)
  wbMultiBlank({
    id: 'g5-adv2-u12-w3',
    unitId: 'g5-unit-12',
    part: 'writing',
    skillId: 'word-bank',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK2 · Unit 12 · Writing Ex.3 (Picture Cues)',
    page: 28,
    num: 1,
    sourceDocument: SRC,
    difficulty: 2,
    imageAsset: '/assets/g5-adv-hk2/u12-tet-passage-cues.svg',
    instruction: 'Quan sát tranh gợi ý và điền KHÔNG QUÁ 3 TỪ vào mỗi chỗ trống để hoàn thành đoạn văn về Tết.',
    questionText: 'Fill in each blank with NO MORE THAN THREE WORDS using the picture cues:',
    segments: [
      'During ',
      ' holiday, my family and I prepare a lot of things to welcome the new year. We ',
      '. We also decorate our house with flowers like ',
      ' and ',
      '. My mom cooks special foods, such as banh chung and ',
      ', which we enjoy together. On the first day of Tet, we ',
      ' and give them good wishes. They give us ',
      ' in red envelopes. I feel very ',
      ' because Tet is a time to celebrate and be with family.',
    ],
    blanks: [
      { answers: ['Tet', 'Tet holiday'] },
      { answers: ['clean the house'] },
      { answers: ['peach blossoms', 'peach blossom'] },
      { answers: ['kumquat trees', 'kumquat tree'] },
      { answers: ['spring rolls'] },
      { answers: ['visit our grandparents', 'visit grandparents'] },
      { answers: ['lucky money'] },
      { answers: ['happy', 'excited'] },
    ],
    wordBank: [
      'Tet',
      'clean the house',
      'peach blossoms',
      'kumquat trees',
      'spring rolls',
      'visit our grandparents',
      'lucky money',
      'happy',
    ],
    grammarPoint: 'Picture-Cued Paragraph Writing (Tet)',
    explanationVi:
      'Đáp án chuẩn sách (tr. 137): Tet (holiday) → clean the house → peach blossoms → kumquat trees → spring rolls → visit our grandparents → lucky money → happy.',
  }),
];

export const G5_ADV_HK2_U11_U12_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
