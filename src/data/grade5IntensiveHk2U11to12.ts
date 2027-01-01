import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK2_SOURCE_DOC } from './workbookBank/catalog';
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
  wbWordHighlight,
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK2_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs2-u11-p1',
    title: 'Unit 11 (Luyện chuyên sâu) – Ex.10 & Ex.11: Thao’s Weekend in Ninh Binh',
    page: 14,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u11-boat-trip.svg',
    content:
      "Last weekend, Thao and her parents traveled to Ninh Binh. There were several interesting things here and the people were very nice. Thao's family stayed in a small village. On Saturday, they took a boat trip and explored the caves there. The nature here was amazing. Thao took many photos of the mountains and rivers. Her parents bought lots of souvenirs for their friends. On Sunday, they visited a forest and saw many flowers.",
  }),
  wbPassage({
    id: 'g5-lcs2-u12-p1',
    title: 'Unit 12 (Luyện chuyên sâu) – Ex.10 & Ex.11: Nam’s Tet Holiday',
    page: 27,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u12-peach-blossoms.svg',
    content:
      "Hello, I'm Nam. Tet is coming soon, and I am very excited. I love Tet because this is a big festival in Viet Nam. For Tet, my father will clean the house. My sister and I will plant trees in the garden. My mother will do the shopping and buy a lot of things. Our house will have a beautiful branch of peach blossoms. My family will visit our grandparents in the village and have a big meal with delicious food. We will have a lot of fun at Tet.",
  }),
];

export const G5_INTENSIVE_HK2_U11_U12_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

// Helper for ErrorCorrection with explicit wrongTokenIndex or custom phrase token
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
  // UNIT 11: FAMILY TIME (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 10–18)
  // =========================================================================

  // Exercise 1 (tr. 10–11): Mark the sentence stress (') on the words (6 câu chuẩn đáp án tr. 138)
  ...(
    [
      {
        num: 1,
        sentence: 'What did they do in Thailand?',
        targets: ['What', 'do', 'Thailand'],
        vi: "Đáp án: 'What did they 'do in 'Thailand? — Nhấn từ để hỏi (What), động từ chính (do) và danh từ riêng (Thailand).",
      },
      {
        num: 2,
        sentence: 'When did Mary go to London?',
        targets: ['When', 'go', 'London'],
        vi: "Đáp án: 'When did Mary 'go to 'London? — Nhấn từ để hỏi (When), động từ chính (go) và địa danh (London).",
      },
      {
        num: 3,
        sentence: 'When did she go to Britain?',
        targets: ['When', 'go', 'Britain'],
        vi: "Đáp án: 'When did she 'go to 'Britain? — Nhấn When, go, Britain.",
      },
      {
        num: 4,
        sentence: 'I swam with my brother.',
        targets: ['swam', 'brother'],
        vi: "Đáp án: I 'swam with my 'brother. — Nhấn động từ chính (swam) và danh từ (brother).",
      },
      {
        num: 5,
        sentence: 'They took lots of photos.',
        targets: ['took', 'photos'],
        vi: "Đáp án: They 'took lots of 'photos. — Nhấn động từ chính (took) và danh từ chính (photos).",
      },
      {
        num: 6,
        sentence: 'We went there in January.',
        targets: ['went', 'there', 'January'],
        vi: "Đáp án: We 'went 'there in 'January. — Nhấn động từ (went), trạng từ nơi chốn (there) và tên tháng (January).",
      },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u11-ex1-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.1 (Sentence Stress)',
      page: 10,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Đánh dấu trọng âm câu (') bằng cách nhấn chọn các từ được nhấn mạnh trong câu.",
      questionText: `Mark the sentence stress: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhấn trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress & Rhythm (Trọng âm câu Unit 11)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 11): Read and complete the sentence. Then say the sentences aloud. (4 câu, 5 từ)
  wbMultiBlank({
    id: 'g5-lcs2-u11-ex2-1',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.2 (Complete & Read Aloud)',
    page: 11,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung điền vào chỗ trống rồi luyện đọc to câu đúng nhịp điệu.',
    questionText: 'When did you ___ to Ha Long Bay? – I went there ___ summer.',
    segments: ['When did you ', ' to Ha Long Bay? – I went there ', ' summer.'],
    blanks: [{ answers: ['go'] }, { answers: ['last'] }],
    wordBank: ['beach', 'mother', 'yesterday', 'go', 'last'],
    grammarPoint: 'Past Simple & Sentence Rhythm',
    explanationVi: 'Sau "did you" dùng động từ nguyên thể "go"; "last summer" = mùa hè năm ngoái.',
  }),
  ...(
    [
      {
        num: 2,
        q: 'What did you do in Paris? – I swam with my ___.',
        ans: 'mother',
        vi: 'swam with my mother = đã bơi cùng mẹ tôi.',
      },
      {
        num: 3,
        q: 'Where did your family go last Sunday? – We went to the ___.',
        ans: 'beach',
        vi: 'go to the beach = đi ra bãi biển.',
      },
      {
        num: 4,
        q: 'Did you swim ___? – Yes, we did.',
        ans: 'yesterday',
        vi: 'yesterday = hôm qua (dấu hiệu thì Quá khứ đơn).',
      },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u11-ex2-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.2 (Complete & Read Aloud)',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung điền vào chỗ trống rồi đọc to câu đúng trọng âm.',
      questionText: it.q,
      wordBank: ['beach', 'mother', 'yesterday', 'go', 'last'],
      answers: [it.ans],
      grammarPoint: 'Past Simple & Sentence Rhythm',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 11): Look at the pictures and complete the words with the missing letters (8 tranh)
  ...(
    [
      { num: 1, tpl: 'po_t_ar_', ans: 'postcard', img: '/assets/g5-intensive-hk2/u11-postcard.svg', vi: 'postcard (bưu thiếp).' },
      { num: 2, tpl: 's___ood', ans: 'seafood', img: '/assets/g5-intensive-hk2/u11-seafood.svg', vi: 'seafood (hải sản).' },
      { num: 3, tpl: 'so_v_n_rs', ans: 'souvenirs', img: '/assets/g5-intensive-hk2/u11-souvenirs.svg', vi: 'souvenirs (quà lưu niệm).' },
      { num: 4, tpl: 'seas__l_s', ans: 'seashells', img: '/assets/g5-intensive-hk2/u11-seashells.svg', vi: 'seashells (vỏ sò, vỏ ốc).' },
      { num: 5, tpl: 'su_ba_h_', ans: 'sunbathe', img: '/assets/g5-intensive-hk2/u11-sunbathe.svg', vi: 'sunbathe (tắm nắng).' },
      { num: 6, tpl: '__i_', ans: 'swim', img: '/assets/g5-intensive-hk2/u20-swimming.svg', vi: 'swim (bơi lội).' },
      { num: 7, tpl: 'p__t_s', ans: 'photos', img: '/assets/g5-intensive-hk2/u11-photos.svg', vi: 'photos (những bức ảnh).' },
      { num: 8, tpl: 'b__t tri_', ans: 'boat trip', img: '/assets/g5-intensive-hk2/u11-boat-trip.svg', vi: 'boat trip (chuyến đi thuyền).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs2-u11-ex3-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.3 (Missing Letters)',
      page: 11,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      grammarPoint: 'Unit 11 Family Time Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 11–12): Complete the sentences with the words you've found in exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'Jenny went to Mexico last week. She bought many ___ for her friends.', ans: 'souvenirs', vi: 'buy souvenirs = mua quà lưu niệm.' },
      { num: 2, q: "My brother can't ride a bike. But he can ___ well.", ans: 'swim', vi: 'can + V nguyên thể -> swim (bơi).' },
      { num: 3, q: 'My sister likes collecting ___ on the beach.', ans: 'seashells', vi: 'collect seashells = nhặt vỏ sò.' },
      { num: 4, q: 'Last Sunday, my family took a ___ and explored Ha Long Bay.', ans: 'boat trip', vi: 'take a boat trip = đi du thuyền/chuyến đi thuyền.' },
      { num: 5, q: 'I saw many interesting places in Hoi An and took lots of ___ there.', ans: 'photos', vi: 'take lots of photos = chụp nhiều ảnh.' },
      { num: 6, q: 'They ___ on the beach once a month.', ans: 'sunbathe', vi: 'sunbathe on the beach = tắm nắng trên bãi biển.' },
      { num: 7, q: 'I like this ___ because there is a picture of New York on it.', ans: 'postcard', vi: 'postcard = tấm bưu thiếp.' },
      { num: 8, q: 'My mother likes cooking and eating ___ like fish, crabs, etc.', ans: 'seafood', vi: 'seafood = hải sản (cá, cua...).' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u11-ex4-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.4 (Vocabulary in Context)',
      page: it.num <= 6 ? 11 : 12,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu bằng các từ đã tìm được ở Exercise 3.',
      questionText: it.q,
      wordBank: ['postcard', 'seafood', 'souvenirs', 'seashells', 'sunbathe', 'swim', 'photos', 'boat trip'],
      answers: [it.ans],
      grammarPoint: 'Unit 11 Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 12): Look at the pictures and write the correct phrase below each picture (9 tranh)
  ...(
    [
      { num: 1, ans: 'swim in the sea', img: '/assets/g5-intensive-hk2/u20-swimming.svg', vi: 'swim in the sea = bơi ở biển.' },
      { num: 2, ans: 'eat seafood', img: '/assets/g5-intensive-hk2/u11-seafood.svg', vi: 'eat seafood = ăn hải sản.' },
      { num: 3, ans: 'explore the caves', img: '/assets/g5-intensive-hk2/u11-explore-caves.svg', vi: 'explore the caves = khám phá hang động.' },
      { num: 4, ans: 'take photos', img: '/assets/g5-intensive-hk2/u11-photos.svg', vi: 'take photos = chụp ảnh.' },
      { num: 5, ans: 'walk on the beach', img: '/assets/g5-intensive-hk2/u11-walk-beach.svg', vi: 'walk on the beach = đi dạo trên bãi biển.' },
      { num: 6, ans: 'take a boat trip', img: '/assets/g5-intensive-hk2/u11-boat-trip.svg', vi: 'take a boat trip = đi thuyền.' },
      { num: 7, ans: 'collect seashells', img: '/assets/g5-intensive-hk2/u11-seashells.svg', vi: 'collect seashells = nhặt vỏ sò.' },
      { num: 8, ans: 'see some interesting places', img: '/assets/g5-intensive-hk2/u11-interesting-places.svg', vi: 'see some interesting places = tham quan những địa điểm thú vị.' },
      { num: 9, ans: 'buy souvenirs', img: '/assets/g5-intensive-hk2/u11-souvenirs.svg', vi: 'buy souvenirs = mua quà lưu niệm.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u11-ex5-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.5 (Picture Phrases)',
      page: 12,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn cụm từ chỉ hoạt động phù hợp nhất.',
      questionText: `Picture ${it.num}: Chọn cụm từ đúng mô tả bức tranh.`,
      wordBank: [
        'walk on the beach',
        'take a boat trip',
        'see some interesting places',
        'collect seashells',
        'eat seafood',
        'take photos',
        'buy souvenirs',
        'explore the caves',
        'swim in the sea',
      ],
      answers: [it.ans],
      grammarPoint: 'Holiday Activity Collocations',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 13): Choose the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['cave', 'bay', 'beach', 'swim'], ci: 3, vi: 'swim là động từ; cave, bay, beach là danh từ chỉ địa danh tự nhiên.' },
      { num: 2, opts: ['boat', 'bike', 'plane', 'travel'], ci: 3, vi: 'travel là động từ; boat, bike, plane là danh từ chỉ phương tiện.' },
      { num: 3, opts: ['Paris', 'Sydney', 'Finland', 'London'], ci: 2, vi: 'Finland là tên quốc gia (Phần Lan); Paris, Sydney, London là tên thành phố.' },
      { num: 4, opts: ['sea', 'buy', 'eat', 'walk'], ci: 0, vi: 'sea là danh từ (biển); buy, eat, walk là động từ.' },
      { num: 5, opts: ['yesterday', 'places', 'weekend', 'today'], ci: 1, vi: 'places là danh từ chỉ địa điểm; yesterday, weekend, today chỉ thời gian.' },
      { num: 6, opts: ['brother', 'sister', 'journey', 'father'], ci: 2, vi: 'journey (chuyến hành trình) khác nhóm thành viên gia đình (brother, sister, father).' },
      { num: 7, opts: ['explored', 'went', 'want', 'visited'], ci: 2, vi: 'want là động từ nguyên thể (hiện tại); explored, went, visited ở thì Quá khứ đơn.' },
      { num: 8, opts: ['Big Ben', 'Ha Long Bay', 'Nha Trang', 'Places'], ci: 3, vi: 'Places là danh từ chung; Big Ben, Ha Long Bay, Nha Trang là tên địa danh cụ thể.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u11-ex6-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.6 (Odd One Out)',
      page: 13,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Choose the odd one out).',
      questionText: 'Choose the odd one out.',
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Word Categories & Past Tense',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 13–14): Choose the correct option to complete the sentence (10 câu)
  ...(
    [
      { num: 1, page: 13, q: "Where did John's family ___ last weekend?", opts: ['go', 'going', 'went', 'to go'], ci: 0, vi: 'Sau trợ động từ "did", động từ để nguyên thể -> go.' },
      { num: 2, page: 13, q: '___ did they visit Ninh Binh? – Last Saturday.', opts: ['What', 'When', 'Where', 'How'], ci: 1, vi: 'Câu trả lời chỉ thời gian (Last Saturday) -> hỏi bằng When.' },
      { num: 3, page: 13, q: 'The journey ___ a long time, but we had lots of fun.', opts: ['made', 'went', 'took', 'did'], ci: 2, vi: 'Cụm cố định: take a long time -> quá khứ là took.' },
      { num: 4, page: 13, q: 'On Sunday, Linda and her friends took a boat trip ___ the bay.', opts: ['under', 'with', 'between', 'around'], ci: 3, vi: 'take a boat trip around the bay = đi thuyền vòng quanh vịnh.' },
      { num: 5, page: 13, q: 'We visited Phu Quoc and took some photos ___ the island.', opts: ['on', 'about', 'of', 'to'], ci: 2, vi: 'take photos of + N = chụp ảnh về cái gì.' },
      { num: 6, page: 13, q: 'Yesterday, Jack ___ in the sea with his brother.', opts: ['swam', 'explored', 'collected', 'bought'], ci: 0, vi: 'swim in the sea -> quá khứ đơn là swam.' },
      { num: 7, page: 13, q: '___ did she do in the US? – She bought lots of souvenirs.', opts: ['What', 'When', 'Where', 'How'], ci: 0, vi: 'Hỏi hoạt động đã làm -> What did she do...?' },
      { num: 8, page: 13, q: 'Last summer, Lisa went to Da Nang and ___ a lot of seafood there.', opts: ['visited', 'ate', 'stayed', 'walked'], ci: 1, vi: 'eat seafood -> quá khứ đơn là ate.' },
      { num: 9, page: 13, q: 'He visited Nha Trang and ___ many beautiful places there.', opts: ['saw', 'bought', 'went', 'took'], ci: 0, vi: 'see beautiful places -> quá khứ đơn là saw.' },
      { num: 10, page: 14, q: 'Joey went to Ha Long Bay yesterday and ___ the caves there.', opts: ['bought', 'sunbathed', 'explored', 'ate'], ci: 2, vi: 'explore the caves = khám phá hang động -> quá khứ explored.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u11-ex7-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.7 (Grammar MCQ)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Past Simple & Travel Collocations',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 14): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u11-ex8-1',
    unitId: 'g5-unit-11',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.8 (Conversation Cloze)',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa John và Daisy.',
    questionText: 'Complete the conversation between John and Daisy with the words in the box.',
    segments: [
      'John: Hi, Daisy. Where did your family go last week?\nDaisy: Hello, John. We (1) ',
      ' to Quang Ninh and had lots of fun.\nJohn: That’s great. Did you see many (2) ',
      ' places there?\nDaisy: Yes, we (3) ',
      '. We saw many beaches, islands, (4) ',
      ', and caves.\nJohn: That sounds nice! What did you do at the beach?\nDaisy: I sunbathed on the (5) ',
      ' and ate lots of seafood. We also bought some (6) ',
      ' for our friends.\nJohn: Amazing!',
    ],
    blanks: [
      { answers: ['went'] },
      { answers: ['interesting'] },
      { answers: ['did'] },
      { answers: ['bays'] },
      { answers: ['beach'] },
      { answers: ['postcards'] },
    ],
    wordBank: ['did', 'interesting', 'bays', 'postcards', 'beach', 'went'],
    grammarPoint: 'Past Simple Conversation',
    explanationVi: '(1) went to Quang Ninh; (2) interesting places; (3) Yes, we did; (4) bays; (5) on the beach; (6) some postcards.',
  }),

  // Exercise 9 (tr. 14): Match the sentences in column A with column B (6 cặp)
  wbMatch({
    id: 'g5-lcs2-u11-ex9-1',
    unitId: 'g5-unit-11',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.9 (Q&A Matching)',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. When did you go to London?', rightLetter: 'C', rightText: 'We went there last weekend.' },
      { leftText: '2. Did you take photos of the town?', rightLetter: 'F', rightText: "No, I didn't." },
      { leftText: '3. What did you do there?', rightLetter: 'D', rightText: 'I took a boat trip around the island.' },
      { leftText: '4. Where did your parents go last Saturday?', rightLetter: 'A', rightText: 'They went to Hoa Binh.' },
      { leftText: '5. Did your friends go to Singapore last summer?', rightLetter: 'B', rightText: 'Yes, they did.' },
      { leftText: '6. What did Anne do in Sa Pa?', rightLetter: 'E', rightText: 'She visited her grandparents there.' },
    ],
    grammarPoint: 'Past Simple Wh- & Yes/No Questions',
    explanationVi: '1-C (When -> last weekend), 2-F (Did you -> No, I didn’t), 3-D (What did you do), 4-A (Where -> Hoa Binh), 5-B (Did your friends -> Yes, they did), 6-E (Anne -> She).',
  }),

  // Exercise 10 (tr. 14–15): Read the text and decide True or False (5 câu)
  ...(
    [
      { num: 1, s: "Thao's family stayed in a hotel in Ninh Binh last weekend.", t: false, vi: 'False — Trong bài: "Thao\'s family stayed in a small village" (làng nhỏ, không phải khách sạn).' },
      { num: 2, s: 'The nature in Ninh Binh was amazing.', t: true, vi: 'True — Trong bài: "The nature here was amazing."' },
      { num: 3, s: "Thao's mother took photos of the rivers.", t: false, vi: 'False — Trong bài: "Thao took many photos of the mountains and rivers" (Thảo chụp, không phải mẹ).' },
      { num: 4, s: "Thao's family visited a forest last Sunday.", t: true, vi: 'True — Trong bài: "On Sunday, they visited a forest and saw many flowers."' },
      { num: 5, s: "Thao's family has three members.", t: true, vi: 'True — "Thao and her parents" gồm Thảo + bố + mẹ = 3 thành viên.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u11-ex10-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      passageId: 'g5-lcs2-u11-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.10 (Reading True/False)',
      page: 15,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 15): Read the text again and answer the questions (5 câu)
  ...(
    [
      {
        num: 1,
        q: 'Where did Thao go last weekend?',
        ans: ['She went to Ninh Binh.', 'She traveled to Ninh Binh.', 'Thao went to Ninh Binh.', 'Ninh Binh'],
        vi: 'Đáp án: She went to Ninh Binh.',
      },
      {
        num: 2,
        q: 'What did her family do last Saturday?',
        ans: [
          'They took a boat trip and explored the caves.',
          'They took a boat trip and explored the caves in Ninh Binh.',
          'They took a boat trip and explored the caves there.',
        ],
        vi: 'Đáp án: They took a boat trip and explored the caves (in Ninh Binh).',
      },
      {
        num: 3,
        q: 'Did Thao go swimming in the rivers?',
        ans: ["No, she didn't.", 'No, she did not.'],
        vi: "Đáp án: No, she didn't. (Thảo chỉ chụp ảnh núi và sông, không bơi).",
      },
      {
        num: 4,
        q: "Did Thao's parents buy souvenirs there?",
        ans: ['Yes, they did.'],
        vi: 'Đáp án: Yes, they did. ("Her parents bought lots of souvenirs for their friends.")',
      },
      {
        num: 5,
        q: 'What did her family do last Sunday?',
        ans: ['They visited a forest and saw many flowers.'],
        vi: 'Đáp án: They visited a forest and saw many flowers.',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u11-ex11-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      passageId: 'g5-lcs2-u11-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.11 (Reading Q&A)',
      page: 15,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lại bài đọc ở Ex.10 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Comprehension – Past Simple',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 15–16): Read and write the correct place they visited last summer (5 câu)
  ...(
    [
      {
        num: 1,
        page: 15,
        q: 'Long: "I went there with my brothers and sisters. We ate lots of seafood there. We also took a boat trip around the bay and watched the caves." → Place: ___',
        ans: 'Ha Long Bay',
        vi: 'bay + caves + seafood -> Ha Long Bay.',
      },
      {
        num: 2,
        page: 15,
        q: 'Nhu: "I traveled there to visit my grandparents. I took many photos and bought postcards for my parents. There was a picture of Big Ben on the postcards. It was an amazing journey." → Place: ___',
        ans: 'London',
        vi: 'Big Ben là tháp đồng hồ nổi tiếng ở London.',
      },
      {
        num: 3,
        page: 16,
        q: 'Linh: "My family and I went there because we loved France. We saw many interesting things and took photos of the Eiffel Tower. We had lots of fun." → Place: ___',
        ans: 'Paris',
        vi: 'France + Eiffel Tower -> Paris.',
      },
      {
        num: 4,
        page: 16,
        q: 'Tam: "My sisters and I stayed in a big hotel in Kuala Lumpur. We visited many places and bought many souvenirs. Things here were quite cheap." → Place: ___',
        ans: 'Malaysia',
        vi: 'Kuala Lumpur là thủ đô của Malaysia.',
      },
      {
        num: 5,
        page: 16,
        q: 'Tung: "My parents and I saw many animals there. We loved the kangaroos and koalas because they were very cute. We also visited the Sydney Opera House. We had lots of fun there." → Place: ___',
        ans: 'Australia',
        vi: 'kangaroos, koalas, Sydney Opera House -> Australia.',
      },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u11-ex12-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.12 (Reading Places)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc mô tả chuyến đi mùa hè năm ngoái và chọn đúng địa danh họ đã đến.',
      questionText: it.q,
      wordBank: ['Paris', 'London', 'Australia', 'Ha Long Bay', 'Malaysia'],
      answers: [it.ans],
      grammarPoint: 'Reading Clues – Famous Places',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 16): Read and number the sentences in the correct order (7 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u11-ex13-1',
    unitId: 'g5-unit-11',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.13 (Dialogue Order)',
    page: 16,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại theo đúng thứ tự từ 1 đến 7 (Câu 1 là C đã cho sẵn làm gợi ý).',
    questionText: 'Nối số thứ tự (1 → 7) với đúng lời thoại A–G.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'C', rightText: "Lan: Hey, look at Hong's family in New York." },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: "Mai: It's a nice photo. When did they visit there?" },
      { leftText: 'Thứ tự 3', rightLetter: 'G', rightText: 'Lan: They went there last Saturday.' },
      { leftText: 'Thứ tự 4', rightLetter: 'A', rightText: 'Mai: Amazing. What about your family? Did you go anywhere last weekend?' },
      { leftText: 'Thứ tự 5', rightLetter: 'F', rightText: 'Lan: Yes, we did. We went to Phu Quoc last Sunday.' },
      { leftText: 'Thứ tự 6', rightLetter: 'D', rightText: 'Lan: What did you do there?' },
      { leftText: 'Thứ tự 7 (kết thúc)', rightLetter: 'B', rightText: 'Mai: We took a boat trip around the island.' },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 139: 1.C → 2.E → 3.G → 4.A → 5.F → 6.D → 7.B.',
  }),

  // Exercise 14 (tr. 16–17): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-1',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 16,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Where was you last weekend?',
    wrongToken: 'was',
    replacements: ['were'],
    correctedSentence: 'Where were you last weekend?',
    explanationVi: 'Chủ ngữ "you" đi với "were", không dùng "was".',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-2',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 16,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Did you collected many seashells on the beach?',
    wrongToken: 'collected',
    replacements: ['collect'],
    correctedSentence: 'Did you collect many seashells on the beach?',
    explanationVi: 'Sau trợ động từ "Did", động từ phải ở dạng nguyên thể -> collect.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-3',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 16,
    num: 3,
    sourceDocument: SRC,
    sentence: 'We are in Ha Long Bay last summer.',
    wrongToken: 'are',
    replacements: ['were'],
    correctedSentence: 'We were in Ha Long Bay last summer.',
    explanationVi: 'Có "last summer" (quá khứ đơn) -> đổi "are" thành "were".',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-4',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 16,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Last Sunday, my family eat lots of seafood in Quang Ninh.',
    wrongToken: 'eat',
    replacements: ['ate'],
    correctedSentence: 'Last Sunday, my family ate lots of seafood in Quang Ninh.',
    explanationVi: 'Có "Last Sunday" -> chia quá khứ đơn: eat → ate.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-5',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 16,
    num: 5,
    sourceDocument: SRC,
    sentence: 'We walked in the beach and took many photos.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'We walked on the beach and took many photos.',
    explanationVi: 'Cụm đúng: walk on the beach (đi dạo trên bãi biển) -> in → on.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-6',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 17,
    num: 6,
    sourceDocument: SRC,
    sentence: 'We went a boat trip around the island and had lots of fun.',
    wrongToken: 'went',
    replacements: ['took'],
    correctedSentence: 'We took a boat trip around the island and had lots of fun.',
    explanationVi: 'Cụm cố định: take a boat trip -> quá khứ là took (không dùng went).',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-7',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 17,
    num: 7,
    sourceDocument: SRC,
    sentence: 'I bought some postcard for my friends.',
    wrongToken: 'postcard',
    replacements: ['postcards'],
    correctedSentence: 'I bought some postcards for my friends.',
    explanationVi: 'Sau "some" + danh từ đếm được số nhiều -> postcard → postcards.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-8',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 17,
    num: 8,
    sourceDocument: SRC,
    sentence: 'We saw some interesting place in Nha Trang.',
    wrongToken: 'place',
    replacements: ['places'],
    correctedSentence: 'We saw some interesting places in Nha Trang.',
    explanationVi: 'Sau "some" + danh từ số nhiều -> place → places.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-9',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 17,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Did you visit a village there? – Yes, I was.',
    wrongToken: 'was',
    replacements: ['did', 'did.'],
    correctedSentence: 'Did you visit a village there? – Yes, I did.',
    explanationVi: 'Câu hỏi bắt đầu bằng "Did you..." trả lời ngắn "Yes, I did." -> was → did.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u11-ex14-10',
    unitId: 'g5-unit-11',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.14 (Error Correction)',
    page: 17,
    num: 10,
    sourceDocument: SRC,
    sentence: 'What did you did there? – We swam in the sea.',
    wrongToken: 'did',
    wrongTokenIndexOverride: 3,
    replacements: ['do'],
    correctedSentence: 'What did you do there? – We swam in the sea.',
    explanationVi: 'Sau trợ động từ "did", động từ chính phải ở dạng nguyên thể -> did (thứ hai) → do.',
  }),

  // Exercise 15 (tr. 17–18): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      {
        num: 1,
        page: 17,
        tokens: ['His', 'souvenirs', 'parents', 'some', 'bought'],
        ans: ['His parents bought some souvenirs.', 'His parents bought some souvenirs'],
        vi: 'His parents bought some souvenirs.',
      },
      {
        num: 2,
        page: 17,
        tokens: ['did', 'Sydney', 'your', 'travel', 'When', 'to', 'friends'],
        ans: ['When did your friends travel to Sydney?', 'When did your friends travel to Sydney'],
        vi: 'When did your friends travel to Sydney?',
      },
      {
        num: 3,
        page: 17,
        tokens: ['We', "didn't", 'weekend', 'go', 'Hai Phong', 'to', 'last'],
        ans: ["We didn't go to Hai Phong last weekend.", "We didn't go to Hai Phong last weekend"],
        vi: "We didn't go to Hai Phong last weekend.",
      },
      {
        num: 4,
        page: 17,
        tokens: ['in', 'a', 'near', 'sisters', 'beach', 'hotel', 'Their', 'the', 'stayed'],
        ans: ['Their sisters stayed in a hotel near the beach.', 'Their sisters stayed in a hotel near the beach'],
        vi: 'Their sisters stayed in a hotel near the beach.',
      },
      {
        num: 5,
        page: 17,
        tokens: ['The', 'a', 'long', 'journey', 'took', 'time'],
        ans: ['The journey took a long time.', 'The journey took a long time'],
        vi: 'The journey took a long time.',
      },
      {
        num: 6,
        page: 17,
        tokens: ['did', 'go', 'last', 'family', "Tim's", 'winter', 'Where'],
        ans: ["Where did Tim's family go last winter?", "Where did Tim's family go last winter"],
        vi: "Where did Tim's family go last winter?",
      },
      {
        num: 7,
        page: 17,
        tokens: ['beach', 'collect', 'they', 'When', 'seashells', 'the', 'did', 'on'],
        ans: ['When did they collect seashells on the beach?', 'When did they collect seashells on the beach'],
        vi: 'When did they collect seashells on the beach?',
      },
      {
        num: 8,
        page: 17,
        tokens: ['What', 'family', 'your', 'did', 'Lang Co', 'do', 'Beach', 'at'],
        ans: ['What did your family do at Lang Co Beach?', 'What did your family do at Lang Co Beach'],
        vi: 'What did your family do at Lang Co Beach?',
      },
      {
        num: 9,
        page: 18,
        tokens: ['brother', 'did', 'John', 'his', 'What', 'and', 'buy'],
        ans: ['What did John and his brother buy?', 'What did John and his brother buy'],
        vi: 'What did John and his brother buy?',
      },
      {
        num: 10,
        page: 18,
        tokens: ['They', 'photos', 'the', 'there', 'of', 'mountains', 'took'],
        ans: ['They took photos of the mountains there.', 'They took photos of the mountains there'],
        vi: 'They took photos of the mountains there.',
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u11-ex15-${it.num}`,
      unitId: 'g5-unit-11',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ex.15 (Word Reorder)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Past Simple Sentence Structure',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 12: OUR TET HOLIDAY (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 22–30)
  // =========================================================================

  // Exercise 1 (tr. 22): Mark the sentence stress (') on the words (6 câu chuẩn đáp án tr. 140)
  ...(
    [
      {
        num: 1,
        sentence: "We'll decorate our house for Tet.",
        targets: ['decorate', 'house', 'Tet'],
        vi: "Đáp án: We'll 'decorate our 'house for 'Tet. — Nhấn động từ (decorate) và danh từ (house, Tet).",
      },
      {
        num: 2,
        sentence: "She'll make spring rolls at Tet.",
        targets: ['make', 'spring', 'rolls', 'Tet'],
        vi: "Đáp án: She'll 'make 'spring 'rolls at 'Tet.",
      },
      {
        num: 3,
        sentence: "He'll plant trees in the garden.",
        targets: ['plant', 'trees', 'garden'],
        vi: "Đáp án: He'll 'plant 'trees in the 'garden.",
      },
      {
        num: 4,
        sentence: "I'll do the shopping at the supermarket.",
        targets: ['do', 'shopping', 'supermarket'],
        vi: "Đáp án: I'll 'do the 'shopping at the 'supermarket.",
      },
      {
        num: 5,
        sentence: "You'll visit my grandparents in the countryside.",
        targets: ['visit', 'grandparents', 'countryside'],
        vi: "Đáp án: You'll 'visit my 'grandparents in the 'countryside.",
      },
      {
        num: 6,
        sentence: "They'll buy new flowers for Tet.",
        targets: ['buy', 'new', 'flowers', 'Tet'],
        vi: "Đáp án: They'll 'buy 'new 'flowers for 'Tet.",
      },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u12-ex1-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.1 (Sentence Stress)',
      page: 22,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Đánh dấu trọng âm câu (') bằng cách nhấn chọn các từ được nhấn mạnh trong câu.",
      questionText: `Mark the sentence stress: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhấn trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress & Rhythm (Trọng âm câu Unit 12)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 22): Read and complete the sentence. Then say the sentences aloud. (6 câu)
  ...(
    [
      { num: 1, q: 'Tet is a happy time for ___.', ans: 'everybody', vi: 'Tet is a happy time for everybody (mọi người).' },
      { num: 2, q: 'Will you make ___ rolls for Tet? – Yes, we will.', ans: 'spring', vi: 'spring rolls = nem rán / chả giò.' },
      { num: 3, q: 'Peach ___ will bring good luck to your family at Tet.', ans: 'blossoms', vi: 'peach blossoms = hoa đào.' },
      { num: 4, q: 'Where will you go at Tet? – I’ll go to a flower ___.', ans: 'festival', vi: 'flower festival = lễ hội hoa.' },
      { num: 5, q: "She'll ___ the party with pictures.", ans: 'decorate', vi: 'decorate ... with pictures = trang trí bằng tranh ảnh.' },
      { num: 6, q: "We'll have a wonderful ___ at Tet.", ans: 'time', vi: 'have a wonderful time = có khoảng thời gian tuyệt vời.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u12-ex2-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.2 (Complete & Read Aloud)',
      page: 22,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung điền vào chỗ trống rồi đọc to câu đúng trọng âm.',
      questionText: it.q,
      wordBank: ['spring', 'decorate', 'everybody', 'festival', 'time', 'blossoms'],
      answers: [it.ans],
      grammarPoint: 'Tet Vocabulary & Sentence Rhythm',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 22–23): Look at the pictures and complete the words with the missing letters (8 tranh)
  ...(
    [
      { num: 1, page: 22, tpl: 'sp_ing r__ls', ans: 'spring rolls', img: '/assets/g5-intensive-hk2/u12-spring-rolls.svg', vi: 'spring rolls (nem rán).' },
      { num: 2, page: 22, tpl: 'f__ti_al', ans: 'festival', img: '/assets/g5-intensive-hk2/u12-flower-festival.svg', vi: 'festival (lễ hội).' },
      { num: 3, page: 22, tpl: 'f__ewo_ks', ans: 'fireworks', img: '/assets/g5-intensive-hk2/u12-fireworks.svg', vi: 'fireworks (pháo hoa).' },
      { num: 4, page: 22, tpl: 'peach bl__so_s', ans: 'peach blossoms', img: '/assets/g5-intensive-hk2/u12-peach-blossoms.svg', vi: 'peach blossoms (hoa đào).' },
      { num: 5, page: 23, tpl: '__op_ing', ans: 'shopping', img: '/assets/g5-intensive-hk2/u12-shopping.svg', vi: 'shopping (mua sắm).' },
      { num: 6, page: 23, tpl: 'p___y', ans: 'party', img: '/assets/illustrations/wb-party.png', vi: 'party (bữa tiệc).' },
      { num: 7, page: 23, tpl: 'co_ntr_si_e', ans: 'countryside', img: '/assets/g5-intensive-hk2/u12-grandparents-house.svg', vi: 'countryside (miền quê).' },
      { num: 8, page: 23, tpl: 'd__o_ate', ans: 'decorate', img: '/assets/g5-intensive-hk2/u12-decorate-house.svg', vi: 'decorate (trang trí).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs2-u12-ex3-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.3 (Missing Letters)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      grammarPoint: 'Unit 12 Tet Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 23): Complete the sentences with the words you've found in exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'My grandfather and I are buying a branch of ___. It will bring good luck to our family.', ans: 'peach blossoms', vi: 'a branch of peach blossoms = một cành hoa đào.' },
      { num: 2, q: 'Lisa is doing the ___ at the supermarket to buy some food and drinks.', ans: 'shopping', vi: 'do the shopping = đi mua sắm.' },
      { num: 3, q: 'My mother often makes delicious food at Tet such as ___ and banh chung.', ans: 'spring rolls', vi: 'spring rolls and banh chung = nem rán và bánh chưng.' },
      { num: 4, q: 'Last week, my brothers and I went to the ___ and visited our grandparents.', ans: 'countryside', vi: 'go to the countryside = về quê.' },
      { num: 5, q: 'Their children love watching a ___ show because it is colourful.', ans: 'fireworks', vi: 'a fireworks show = màn bắn pháo hoa.' },
      { num: 6, q: 'We went to a flower ___ in Da Lat last month and saw a lot of beautiful flowers.', ans: 'festival', vi: 'a flower festival = lễ hội hoa.' },
      { num: 7, q: 'They will have a birthday ___ on Saturday.', ans: 'party', vi: 'birthday party = tiệc sinh nhật.' },
      { num: 8, q: "The students clean and ___ the classroom for Teachers' Day.", ans: 'decorate', vi: 'clean and decorate = dọn dẹp và trang trí.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u12-ex4-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.4 (Vocabulary in Context)',
      page: 23,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu bằng các từ đã tìm được ở Exercise 3.',
      questionText: it.q,
      wordBank: ['spring rolls', 'festival', 'fireworks', 'peach blossoms', 'shopping', 'party', 'countryside', 'decorate'],
      answers: [it.ans],
      grammarPoint: 'Unit 12 Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 23): Choose the odd one out (10 câu)
  ...(
    [
      { num: 1, opts: ['Tet', 'Christmas', 'holiday', 'New Year'], ci: 2, vi: 'holiday là danh từ chung (kỳ nghỉ/ngày lễ); Tet, Christmas, New Year là tên ngày lễ cụ thể.' },
      { num: 2, opts: ['wear', 'eat', 'visit', 'party'], ci: 3, vi: 'party là danh từ; wear, eat, visit là động từ.' },
      { num: 3, opts: ['festival', 'countryside', 'house', 'decorate'], ci: 3, vi: 'decorate là động từ; festival, countryside, house là danh từ.' },
      { num: 4, opts: ['flowers', 'roses', 'delicious', 'trees'], ci: 2, vi: 'delicious là tính từ (ngon); flowers, roses, trees là danh từ.' },
      { num: 5, opts: ['seafood', 'chicken', 'good luck', 'spring rolls'], ci: 2, vi: 'good luck (sự may mắn) khác nhóm đồ ăn (seafood, chicken, spring rolls).' },
      { num: 6, opts: ['family', 'grandparents', 'brothers', 'parents'], ci: 0, vi: 'family là danh từ tập hợp (gia đình); grandparents, brothers, parents là thành viên số nhiều.' },
      { num: 7, opts: ['buy', 'went', 'have', 'make'], ci: 1, vi: 'went ở thì Quá khứ đơn; buy, have, make là động từ nguyên thể.' },
      { num: 8, opts: ['coming', 'cleaning', 'decorating', 'morning'], ci: 3, vi: 'morning là danh từ chỉ buổi sáng; coming, cleaning, decorating là dạng V-ing.' },
      { num: 9, opts: ['wear', 'T-shirt', 'jacket', 'dress'], ci: 0, vi: 'wear là động từ (mặc); T-shirt, jacket, dress là danh từ chỉ quần áo.' },
      { num: 10, opts: ['spring', 'winter', 'summer', 'weather'], ci: 3, vi: 'weather (thời tiết) khác nhóm các mùa trong năm (spring, winter, summer).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u12-ex5-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.5 (Odd One Out)',
      page: 23,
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

  // Exercise 6 (tr. 24–25): Look at the pictures and complete the sentences (8 tranh Q&A)
  ...(
    [
      {
        num: 1,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-fireworks.svg',
        q: '– Will you go to a New Year party? (No)\n– ___',
        ans: ["No, I won't.", "No, I won't. I will watch a fireworks show.", "No, I won't. I'll watch a fireworks show.", 'No, I will not.'],
        vi: "Đáp án chuẩn tr. 140: No, I won't. (Tranh pháo hoa).",
      },
      {
        num: 2,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-february.svg',
        q: '– When is Tet? (February)\n– ___',
        ans: ["It's in February.", 'It is in February.', 'Tet is in February.'],
        vi: "Đáp án: It's in February.",
      },
      {
        num: 3,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-decorate-house.svg',
        q: '– What are you doing? (decorate)\n– ___',
        ans: ['I am decorating the house.', "I'm decorating the house.", 'I am decorating my house.', "I'm decorating my house."],
        vi: 'Đáp án: I am decorating the house.',
      },
      {
        num: 4,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-spring-rolls.svg',
        q: '– What food will you eat at Tet? (Spring rolls)\n– ___',
        ans: ['I will eat spring rolls.', 'I will eat spring rolls at Tet.', "I'll eat spring rolls.", "I'll eat spring rolls at Tet."],
        vi: 'Đáp án: I will eat spring rolls (at Tet).',
      },
      {
        num: 5,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-shopping.svg',
        q: '– Will you do the shopping for Tet? (Yes)\n– ___',
        ans: ['Yes, I will.'],
        vi: 'Đáp án: Yes, I will.',
      },
      {
        num: 6,
        page: 24,
        img: '/assets/g5-intensive-hk2/u12-flower-festival.svg',
        q: '– Where will you go at Tet? (Flower festival)\n– ___',
        ans: ['I will go to a flower festival.', "I'll go to a flower festival."],
        vi: 'Đáp án: I will go to a flower festival.',
      },
      {
        num: 7,
        page: 25,
        img: '/assets/g5-intensive-hk2/u12-peach-blossoms.svg',
        q: '– Will you buy roses for Tet holiday? (No)\n– ___',
        ans: ["No, I won't.", "No, I won't. I will buy peach blossoms.", "No, I won't. I will buy a branch of peach blossoms.", 'No, I will not.'],
        vi: "Đáp án chuẩn tr. 140: No, I won't. (Tranh cành hoa đào).",
      },
      {
        num: 8,
        page: 25,
        img: '/assets/g5-intensive-hk2/u12-banh-chung.svg',
        q: '– Will you make fried chicken for Tet? (No)\n– ___',
        ans: ["No, I won't.", "No, I won't. I will make banh chung.", 'No, I will not.'],
        vi: "Đáp án chuẩn tr. 140: No, I won't. (Tranh bánh chưng).",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u12-ex6-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.6 (Picture Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và gợi ý trong ngoặc để viết câu trả lời hoàn chỉnh.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Future Simple (will) & Present Continuous',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 25): Choose the correct option to complete the sentence (10 câu)
  ...(
    [
      { num: 1, q: 'Will you plant trees for Tet? – Yes, I ___.', opts: ['will', 'do', 'am', 'plant'], ci: 0, vi: 'Câu hỏi "Will you...?" -> trả lời "Yes, I will."' },
      { num: 2, q: '___ will you go next week? – I will go to Hue.', opts: ['What', 'When', 'Where', 'How'], ci: 2, vi: 'Trả lời địa điểm (to Hue) -> hỏi bằng Where.' },
      { num: 3, q: 'Next month, my class will ___ a party and have a lot of fun.', opts: ['have', 'go', 'visit', 'make'], ci: 0, vi: 'have a party = tổ chức bữa tiệc.' },
      { num: 4, q: 'Nam likes ___ fireworks shows because they are exciting.', opts: ['watching', 'buying', 'wearing', 'eating'], ci: 0, vi: 'watch a fireworks show = xem bắn pháo hoa; sau likes + V-ing -> watching.' },
      { num: 5, q: '___ Mary travel to Da Nang with her family tomorrow? – Yes, she will.', opts: ['Does', 'Is', 'Did', 'Will'], ci: 3, vi: 'Có "tomorrow" và trả lời "Yes, she will" -> dùng Will.' },
      { num: 6, q: 'I think Tet holiday is a ___ time for family and friends.', opts: ['delicious', 'happy', 'exciting', 'luck'], ci: 1, vi: 'a happy time = khoảng thời gian hạnh phúc (trước danh từ cần tính từ, đứng sau mạo từ "a" -> happy).' },
      { num: 7, q: 'In Viet Nam, Tet is our New Year ___.', opts: ['spring', 'countryside', 'festival', 'show'], ci: 2, vi: 'New Year festival = lễ hội Năm mới.' },
      { num: 8, q: 'My mother often ___ flowers to decorate our house for Tet.', opts: ['cooks', 'watches', 'buys', 'cleans'], ci: 2, vi: 'buy flowers = mua hoa (chủ ngữ số ít my mother -> buys).' },
      { num: 9, q: 'Last month, we visited Nha Trang and ate delicious ___ there.', opts: ['blossoms', 'food', 'clothes', 'branch'], ci: 1, vi: 'eat delicious food = ăn đồ ăn ngon.' },
      { num: 10, q: 'You should wear beautiful ___ when going to the festival.', opts: ['clothes', 'fireworks', 'pictures', 'flowers'], ci: 0, vi: 'wear beautiful clothes = mặc quần áo đẹp.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u12-ex7-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.7 (Grammar MCQ)',
      page: 25,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Future Simple (will) & Tet Collocations',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 26): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u12-ex8-1',
    unitId: 'g5-unit-12',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.8 (Conversation Cloze)',
    page: 26,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Mark và Linda.',
    questionText: 'Complete the conversation between Mark and Linda with the words in the box.',
    segments: [
      'Mark: Do you like Tet, Linda?\nLinda: Yes, I love it. I think Tet is a (1) ',
      ' time.\nMark: Me too. I love Tet because I can eat (2) ',
      ' spring rolls and visit many interesting (3) ',
      '.\nLinda: Amazing! What will you do at Tet?\nMark: My family and I will (4) ',
      ' our grandparents in Hai Duong. What about you, Linda?\nLinda: I will go to a flower (5) ',
      ' with my friends.\nMark: Nice! Will you (6) ',
      ' a fireworks show too?\nLinda: Yes, of course. We will have so much fun.',
    ],
    blanks: [
      { answers: ['wonderful'] },
      { answers: ['delicious'] },
      { answers: ['places'] },
      { answers: ['visit'] },
      { answers: ['festival'] },
      { answers: ['watch'] },
    ],
    wordBank: ['delicious', 'visit', 'festival', 'wonderful', 'watch', 'places'],
    grammarPoint: 'Tet Conversation Cloze',
    explanationVi: '(1) wonderful time; (2) delicious spring rolls; (3) interesting places; (4) visit our grandparents; (5) flower festival; (6) watch a fireworks show.',
  }),

  // Exercise 9 (tr. 26): Match the sentences in column A with column B (8 cặp)
  wbMatch({
    id: 'g5-lcs2-u12-ex9-1',
    unitId: 'g5-unit-12',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.9 (Q&A Matching)',
    page: 26,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. Will you buy roses for Tet?', rightLetter: 'F', rightText: "No, I won't. I want to buy peach blossoms for Tet." },
      { leftText: '2. Do you like Tet?', rightLetter: 'E', rightText: 'Yes, I do.' },
      { leftText: '3. When will Tet be next year?', rightLetter: 'A', rightText: 'It will be in February.' },
      { leftText: '4. What will you do this Saturday?', rightLetter: 'C', rightText: 'I will do the shopping with my mother.' },
      { leftText: '5. Will you make spring rolls this weekend?', rightLetter: 'D', rightText: 'Yes, I will. I often make spring rolls on Sunday.' },
      { leftText: '6. Where will they go this summer?', rightLetter: 'H', rightText: 'They will go to a village in Ninh Binh.' },
      { leftText: '7. What are you doing?', rightLetter: 'B', rightText: 'I am eating banh chung with my classmates.' },
      { leftText: '8. What is your sister doing?', rightLetter: 'G', rightText: 'She is cleaning and decorating her room.' },
    ],
    grammarPoint: 'Tenses Q&A Matching',
    explanationVi: 'Đáp án chuẩn tr. 140: 1-F, 2-E, 3-A, 4-C, 5-D, 6-H, 7-B, 8-G.',
  }),

  // Exercise 10 (tr. 27): Read the text and decide True or False (5 câu)
  ...(
    [
      { num: 1, s: 'Nam likes Tet.', t: true, vi: 'True — "I love Tet because this is a big festival in Viet Nam."' },
      { num: 2, s: 'Tet is a small festival in Viet Nam.', t: false, vi: 'False — Trong bài: "this is a big festival in Viet Nam" (lễ hội lớn, không phải nhỏ).' },
      { num: 3, s: "Nam's mother will buy many things at Tet.", t: true, vi: 'True — "My mother will do the shopping and buy a lot of things."' },
      { num: 4, s: "Nam's house will have peach blossoms at Tet.", t: true, vi: 'True — "Our house will have a beautiful branch of peach blossoms."' },
      { num: 5, s: "Nam's grandparents live in a village.", t: true, vi: 'True — "My family will visit our grandparents in the village."' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u12-ex10-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'reading',
      passageId: 'g5-lcs2-u12-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.10 (Reading True/False)',
      page: 27,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 27): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, q: "What will Nam's father do for Tet?", ans: ['He will clean the house.', "Nam's father will clean the house.", "He'll clean the house."], vi: 'Đáp án: He will clean the house.' },
      { num: 2, q: 'What will Nam do for Tet?', ans: ['He will plant trees in the garden.', 'He will plant trees.', "He'll plant trees in the garden."], vi: 'Đáp án: He will plant trees in the garden.' },
      { num: 3, q: "Will Nam's house have flowers at Tet?", ans: ['Yes, it will.'], vi: 'Đáp án: Yes, it will. (Có cành hoa đào - peach blossoms).' },
      { num: 4, q: 'Who will Nam visit at Tet?', ans: ['He will visit his grandparents.', 'His grandparents.', "He'll visit his grandparents."], vi: 'Đáp án: He will visit his grandparents.' },
      { num: 5, q: "Will Nam's family eat delicious food at Tet?", ans: ['Yes, they will.'], vi: 'Đáp án: Yes, they will. ("have a big meal with delicious food").' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u12-ex11-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'reading',
      passageId: 'g5-lcs2-u12-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.11 (Reading Q&A)',
      page: 27,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lại bài đọc ở Ex.10 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Comprehension – Future Simple',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 27–28): Read and number the sentences in the correct order (7 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u12-ex12-1',
    unitId: 'g5-unit-12',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.12 (Dialogue Order)',
    page: 27,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại giữa Đức và Uyên theo đúng thứ tự từ 1 đến 7 (Câu 1 là A).',
    questionText: 'Nối số thứ tự (1 → 7) với đúng lời thoại A–G.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'A', rightText: 'Duc: Hi, Uyen. What are you doing?' },
      { leftText: 'Thứ tự 2', rightLetter: 'C', rightText: 'Uyen: I am going shopping to buy things for Tet holiday.' },
      { leftText: 'Thứ tự 3', rightLetter: 'F', rightText: 'Duc: Oh, yes. Tet is coming. Where will you go at Tet?' },
      { leftText: 'Thứ tự 4', rightLetter: 'B', rightText: 'Uyen: I think I will go to a flower festival in Da Lat. What about you?' },
      { leftText: 'Thứ tự 5', rightLetter: 'G', rightText: 'Duc: I will go to a fireworks show. Will you watch fireworks too?' },
      { leftText: 'Thứ tự 6', rightLetter: 'E', rightText: "Uyen: No, I won't. I will watch Tet shows on TV." },
      { leftText: 'Thứ tự 7 (kết thúc)', rightLetter: 'D', rightText: 'Duc: Great. We will have a lot of fun!' },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 141: 1.A → 2.C → 3.F → 4.B → 5.G → 6.E → 7.D.',
  }),

  // Exercise 13 (tr. 28): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-1',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Where will they going next summer, Khoa?',
    wrongToken: 'going',
    replacements: ['go'],
    correctedSentence: 'Where will they go next summer, Khoa?',
    explanationVi: 'Sau "will" dùng động từ nguyên thể -> going → go.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-2',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 2,
    sourceDocument: SRC,
    sentence: 'In Tet, my family will travel to Da Nang and visit our friends.',
    wrongToken: 'In',
    replacements: ['At', 'at'],
    correctedSentence: 'At Tet, my family will travel to Da Nang and visit our friends.',
    explanationVi: 'Trước dịp lễ "Tet" dùng giới từ "At" -> At Tet.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-3',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Do your sisters go the shopping on Saturday?',
    wrongToken: 'go',
    replacements: ['do'],
    correctedSentence: 'Do your sisters do the shopping on Saturday?',
    explanationVi: 'Cụm cố định: do the shopping (không dùng go the shopping).',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-4',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 4,
    sourceDocument: SRC,
    sentence: 'My house always has a branch with peach blossoms for Tet.',
    wrongToken: 'with',
    replacements: ['of'],
    correctedSentence: 'My house always has a branch of peach blossoms for Tet.',
    explanationVi: 'Cụm cố định: a branch of peach blossoms -> with → of.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-5',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 5,
    sourceDocument: SRC,
    sentence: 'I will clean and decorated my house for Tet.',
    wrongToken: 'decorated',
    replacements: ['decorate'],
    correctedSentence: 'I will clean and decorate my house for Tet.',
    explanationVi: 'Sau "will" cả hai động từ đều nguyên thể -> decorated → decorate.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-6',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Peach blossoms will bring good luck of your family.',
    wrongToken: 'of',
    replacements: ['to'],
    correctedSentence: 'Peach blossoms will bring good luck to your family.',
    explanationVi: 'Cụm cố định: bring good luck to somebody -> of → to.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-7',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 7,
    sourceDocument: SRC,
    sentence: "His family usually goes to his grandparents's house on Saturday.",
    wrongToken: "grandparents's",
    replacements: ["grandparents'"],
    correctedSentence: "His family usually goes to his grandparents' house on Saturday.",
    explanationVi: "Danh từ số nhiều tận cùng bằng -s chỉ thêm dấu nháy đơn -> grandparents'.",
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-8',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 8,
    sourceDocument: SRC,
    sentence: 'We will have a party this Sunday with a lot of food delicious.',
    wrongToken: 'food',
    customTokens: ['We', 'will', 'have', 'a', 'party', 'this', 'Sunday', 'with', 'a', 'lot', 'of', 'food delicious.'],
    wrongTokenIndexOverride: 11,
    replacements: ['delicious food', 'delicious food.'],
    correctedSentence: 'We will have a party this Sunday with a lot of delicious food.',
    explanationVi: 'Tính từ đứng trước danh từ trong tiếng Anh -> food delicious → delicious food.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-9',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 9,
    sourceDocument: SRC,
    sentence: 'My classmates will visit a temple at the countryside next weekend.',
    wrongToken: 'at',
    replacements: ['in'],
    correctedSentence: 'My classmates will visit a temple in the countryside next weekend.',
    explanationVi: 'Cụm cố định: in the countryside (ở miền quê) -> at → in.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u12-ex13-10',
    unitId: 'g5-unit-12',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.13 (Error Correction)',
    page: 28,
    num: 10,
    sourceDocument: SRC,
    sentence: "Will you watch a fireworks show next week? – No, I don't.",
    wrongToken: "don't.",
    replacements: ["won't", "won't."],
    correctedSentence: "Will you watch a fireworks show next week? – No, I won't.",
    explanationVi: "Câu hỏi bắt đầu bằng \"Will you...?\" trả lời phủ định là \"No, I won't.\".",
  }),

  // Exercise 14 (tr. 29): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      {
        num: 1,
        tokens: ['holiday', 'is', 'a', 'great', 'our', 'Tet', 'in', 'country'],
        ans: ['Tet is a great holiday in our country.', 'Tet is a great holiday in our country'],
        vi: 'Tet is a great holiday in our country.',
      },
      {
        num: 2,
        tokens: ['family', 'fireworks', 'My', 'will', 'watch', 'at', 'Tet'],
        ans: ['My family will watch fireworks at Tet.', 'My family will watch fireworks at Tet'],
        vi: 'My family will watch fireworks at Tet.',
      },
      {
        num: 3,
        tokens: ['Where', 'go', 'will', 'this', 'you', 'summer'],
        ans: ['Where will you go this summer?', 'Where will you go this summer'],
        vi: 'Where will you go this summer?',
      },
      {
        num: 4,
        tokens: ['do', 'the', 'a', 'my', 'with', 'shopping', 'I', 'twice', 'sister', 'month'],
        ans: ['I do the shopping with my sister twice a month.', 'I do the shopping with my sister twice a month'],
        vi: 'I do the shopping with my sister twice a month.',
      },
      {
        num: 5,
        tokens: ['She', 'beautiful', 'wears', 'clothes', 'at', 'always', 'weekend', 'the'],
        ans: ['She always wears beautiful clothes at the weekend.', 'She always wears beautiful clothes at the weekend'],
        vi: 'She always wears beautiful clothes at the weekend.',
      },
      {
        num: 6,
        tokens: ['their', 'will', 'room', 'decorate', 'They', 'with', 'flowers'],
        ans: ['They will decorate their room with flowers.', 'They will decorate their room with flowers'],
        vi: 'They will decorate their room with flowers.',
      },
      {
        num: 7,
        tokens: ['Will', 'chung', 'he', 'make', 'banh', 'for', 'Tet'],
        ans: ['Will he make banh chung for Tet?', 'Will he make banh chung for Tet'],
        vi: 'Will he make banh chung for Tet?',
      },
      {
        num: 8,
        tokens: ['Will', 'Year', 'go', 'New', 'a', 'to', 'she', 'party'],
        ans: ['Will she go to a New Year party?', 'Will she go to a New Year party'],
        vi: 'Will she go to a New Year party?',
      },
      {
        num: 9,
        tokens: ['Tet', 'wonderful', 'a', 'is', 'everybody', 'for', 'time'],
        ans: ['Tet is a wonderful time for everybody.', 'Tet is a wonderful time for everybody'],
        vi: 'Tet is a wonderful time for everybody.',
      },
      {
        num: 10,
        tokens: ['I', 'spring', 'eating', 'are', 'they', 'rolls', 'like', 'delicious', 'because'],
        ans: ['I like eating spring rolls because they are delicious.', 'I like eating spring rolls because they are delicious'],
        vi: 'I like eating spring rolls because they are delicious.',
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u12-ex14-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.14 (Word Reorder)',
      page: 29,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Future Simple & Present Simple Word Order',
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 29–30): Look at the table then write questions and answers about Tet activities (câu 2–8, câu 1 là ví dụ)
  ...(
    [
      {
        num: 2,
        name: 'Nhu',
        act: 'wear beautiful clothes',
        qw: 'What',
        qAns: ['What will Nhu do at Tet?'],
        aAns: ['She will wear beautiful clothes.', "She'll wear beautiful clothes."],
        vi: 'What will Nhu do at Tet? – She will wear beautiful clothes.',
      },
      {
        num: 3,
        name: 'Don',
        act: 'buy trees and flowers',
        qw: 'What',
        qAns: ['What will Don do at Tet?'],
        aAns: ['He will buy trees and flowers.', "He'll buy trees and flowers."],
        vi: 'What will Don do at Tet? – He will buy trees and flowers.',
      },
      {
        num: 4,
        name: 'Harry',
        act: 'a New Year party',
        qw: 'Where',
        qAns: ['Where will Harry go at Tet?'],
        aAns: ['He will go to a New Year party.', "He'll go to a New Year party."],
        vi: 'Where will Harry go at Tet? – He will go to a New Year party.',
      },
      {
        num: 5,
        name: 'Lisa',
        act: 'see some interesting places',
        qw: 'What',
        qAns: ['What will Lisa do at Tet?'],
        aAns: ['She will see some interesting places.', "She'll see some interesting places."],
        vi: 'What will Lisa do at Tet? – She will see some interesting places.',
      },
      {
        num: 6,
        name: 'Peter',
        act: 'make spring rolls',
        qw: 'What',
        qAns: ['What will Peter do at Tet?'],
        aAns: ['He will make spring rolls.', "He'll make spring rolls."],
        vi: 'What will Peter do at Tet? – He will make spring rolls.',
      },
      {
        num: 7,
        name: 'Jennie',
        act: 'a fireworks show',
        qw: 'Where',
        qAns: ['Where will Jennie go at Tet?'],
        aAns: ['She will go to a fireworks show.', "She'll go to a fireworks show."],
        vi: 'Where will Jennie go at Tet? – She will go to a fireworks show.',
      },
      {
        num: 8,
        name: 'Mary',
        act: 'the countryside',
        qw: 'Where',
        qAns: ['Where will Mary go at Tet?'],
        aAns: ['She will go to the countryside.', "She'll go to the countryside."],
        vi: 'Where will Mary go at Tet? – She will go to the countryside.',
      },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u12-ex15-${it.num}`,
      unitId: 'g5-unit-12',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ex.15 (Table Q&A Writing)',
      page: 30,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng thông tin (Mẫu 1: Linh / her parents’ house / Where → Where will Linh go at Tet? – She will go to her parents’ house.), viết câu hỏi và câu trả lời.',
      questionText: `Name: ${it.name} | Activity/Place: ${it.act} | Question word: ${it.qw}`,
      segments: ['Question: ', '\nAnswer: ', ''],
      blanks: [{ answers: [...it.qAns] }, { answers: [...it.aAns] }],
      grammarPoint: 'Writing Questions & Answers with Will',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // PHONICS STUDIO BONUS (Unit 11 & Unit 12 — Odd Sound & Word Stress cho Cổng Ngữ âm)
  // =========================================================================
  wbMcq({
    id: 'g5-lcs2-u11-ph-1',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Ngữ âm (Odd Sound)',
    page: 10,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['s**ea**food', 'b**ea**ch', 's**ea**shell', 'br**ea**d'],
    correctIndex: 3,
    grammarPoint: 'Vowel Pair /iː/ vs /e/ (ea)',
    explanationVi: 'bread phát âm /e/; seafood, beach, seashell phát âm /iː/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u11-ph-2',
    unitId: 'g5-unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 11 · Trọng âm từ (Word Stress)',
    page: 10,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['souvenir', 'seafood', 'postcard', 'seashell'],
    correctIndex: 0,
    grammarPoint: 'Word Stress (Unit 11 Vocabulary)',
    explanationVi: "souve'nir nhấn âm 3; 'seafood, 'postcard, 'seashell nhấn âm 1.",
  }),
  wbMcq({
    id: 'g5-lcs2-u12-ph-1',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Ngữ âm (Odd Sound)',
    page: 22,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['f**i**reworks', 'v**i**sit', 'spr**i**ng', 'w**i**sh'],
    correctIndex: 0,
    grammarPoint: 'Vowel Pair /aɪ/ vs /ɪ/',
    explanationVi: 'fireworks phát âm /aɪ/; visit, spring, wish phát âm /ɪ/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u12-ph-2',
    unitId: 'g5-unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 12 · Trọng âm từ (Word Stress)',
    page: 22,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['decorate', 'festival', 'delicious', 'fireworks'],
    correctIndex: 2,
    grammarPoint: 'Word Stress (Unit 12 Vocabulary)',
    explanationVi: "de'licious nhấn âm 2; 'decorate, 'festival, 'fireworks nhấn âm 1.",
  }),
];

export const G5_INTENSIVE_HK2_U11_U12_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
