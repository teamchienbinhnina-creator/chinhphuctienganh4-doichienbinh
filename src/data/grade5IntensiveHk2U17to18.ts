import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK2_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbError,
  wbFillBlank,
  wbMatch,
  wbMcq,
  wbMultiBlank,
  wbPassage,
  wbTrueFalse,
  wbWordBank,
  wbWordForm,
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK2_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs2-u17-p1',
    title: 'Unit 17 (Luyện chuyên sâu) – Ex.9 & Ex.10: Lan’s Favourite Story (The Hare and the Tortoise)',
    page: 91,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u17-tortoise.svg',
    content:
      "Hi, I'm Lan. I like reading stories in my free time. My favourite story is The Hare and the Tortoise. The hare was very fast, but the tortoise was slow. They decided to have a race. The hare ran quickly and soon was far ahead of the tortoise. But the hare became overconfident and decided to sleep under a tree. Meanwhile, the tortoise kept going slowly but steadily. When the hare woke up, the tortoise was near the finish line. The hare ran as fast as it could, but it was too late. The tortoise won the race. From this story, I can learn that we should keep trying and never give up.",
  }),
  wbPassage({
    id: 'g5-lcs2-u18-p1',
    title: 'Unit 18 (Luyện chuyên sâu) – Ex.10 & Ex.11: Minh’s Trip to Da Nang',
    page: 106,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u18-dragon-bridge.svg',
    content:
      'My name is Minh. My family and I will travel to Da Nang by plane next month. Firstly, we will go to Ba Na Hills by taxi. We will visit the French Village there. It looks like a village in France! We can walk around, eat at cafes, and maybe buy some souvenirs. After that, our family will go to My Khe Beach by motorbike. My Khe Beach is one of the most beautiful beaches in Viet Nam. I will swim and relax there. Next, we will walk to Dragon Bridge. I want to take photos with the dragon. In the evening, we will have dinner in a restaurant near Dragon Bridge. The seafood here will be very delicious! I hope the trip will be enjoyable and memorable!',
  }),
];

export const G5_INTENSIVE_HK2_U17_U18_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 17: STORIES FOR CHILDREN (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 86–95)
  // =========================================================================

  // Exercise 1 (tr. 86–87): Mark the sentence intonation (↘ Falling) or (↗ Rising) (8 câu)
  ...(
    [
      { num: 1, page: 86, s: 'What are you reading?', ci: 0, vi: 'Câu hỏi Wh- (What...?) → Xuống giọng (↘ Falling).' },
      { num: 2, page: 86, s: 'Is it your storybook?', ci: 1, vi: 'Câu hỏi Yes/No (Is it...?) → Lên giọng (↗ Rising).' },
      { num: 3, page: 86, s: 'Do you like the ant?', ci: 1, vi: 'Câu hỏi Yes/No (Do you...?) → Lên giọng (↗ Rising).' },
      { num: 4, page: 86, s: "I'm reading The Hare and The Tortoise.", ci: 0, vi: 'Câu trần thuật → Xuống giọng (↘ Falling).' },
      { num: 5, page: 86, s: 'My favourite character is Snow White.', ci: 0, vi: 'Câu trần thuật → Xuống giọng (↘ Falling).' },
      { num: 6, page: 87, s: 'Are you reading a story?', ci: 1, vi: 'Câu hỏi Yes/No (Are you...?) → Lên giọng (↗ Rising).' },
      { num: 7, page: 87, s: 'Was the princess kind and beautiful?', ci: 1, vi: 'Câu hỏi Yes/No (Was...?) → Lên giọng (↗ Rising).' },
      { num: 8, page: 87, s: 'Did the tortoise run fast?', ci: 1, vi: 'Câu hỏi Yes/No (Did...?) → Lên giọng (↗ Rising).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u17-ex1-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.1 (Intonation ↘ / ↗)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn ngữ điệu đúng ở cuối câu: Xuống giọng (↘ Falling) hay Lên giọng (↗ Rising).',
      questionText: `Mark the sentence intonation: "${it.s}"`,
      options: ['↘ Xuống giọng (Falling intonation)', '↗ Lên giọng (Rising intonation)'],
      correctIndex: it.ci,
      grammarPoint: 'Rising & Falling Intonation (Ngữ điệu Unit 17)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 87): Read and complete. Then say the sentences aloud (6 tranh)
  ...(
    [
      { num: 1, img: '/assets/g5-intensive-hk2/u17-grasshopper.svg', q: "A: Who are the main characters in the story?\nB: They're the ant and the ___.", ans: ['grasshopper'], vi: 'Tranh Kiến và Châu chấu -> grasshopper.' },
      { num: 2, img: '/assets/g5-intensive-hk2/u17-hare.svg', q: 'A: How did the hare run?\nB: He ___ fast.', ans: ['ran'], vi: 'Câu hỏi Quá khứ đơn (did) -> động từ run chia thành ran.' },
      { num: 3, img: '/assets/g5-intensive-hk2/u17-aladdin.svg', q: 'A: Is Aladdin the main ___ in this story?\nB: Yes, he is.', ans: ['character'], vi: 'the main character = nhân vật chính.' },
      { num: 4, img: '/assets/g5-intensive-hk2/u17-reading-book.svg', q: "A: What are you ___?\nB: I'm reading a fairy tale.", ans: ['reading'], vi: 'What are you reading? = Bạn đang đọc gì vậy?' },
      { num: 5, img: '/assets/g5-intensive-hk2/u17-crow.svg', q: 'A: Do you like the fox or the ___?\nB: I like the fox.', ans: ['crow'], vi: 'Tranh Cáo và Quạ -> crow.' },
      { num: 6, img: '/assets/g5-intensive-hk2/u17-cinderella.svg', q: 'A: How ___ she work?\nB: She worked very hard.', ans: ['did'], vi: 'Câu trả lời Quá khứ đơn (worked) -> trợ động từ did.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u17-ex2-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.2 (Picture Dialogue Completion)',
      page: 87,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền 1 từ phù hợp vào chỗ trống rồi đọc to đúng ngữ điệu.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Stories Vocabulary & Intonation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 88): Look at the photos and write the correct word/phrase in the box under each photo (8 tranh)
  ...(
    [
      { num: 1, ans: 'crow', img: '/assets/g5-intensive-hk2/u17-crow.svg', vi: 'crow (con quạ).' },
      { num: 2, ans: 'Snow White', img: '/assets/g5-intensive-hk2/u17-snow-white.svg', vi: 'Snow White (Bạch Tuyết).' },
      { num: 3, ans: 'grasshopper', img: '/assets/g5-intensive-hk2/u17-grasshopper.svg', vi: 'grasshopper (con châu chấu).' },
      { num: 4, ans: 'ant', img: '/assets/g5-intensive-hk2/u17-ant.svg', vi: 'ant (con kiến).' },
      { num: 5, ans: 'seven dwarfs', img: '/assets/g5-intensive-hk2/u17-seven-dwarfs.svg', vi: 'seven dwarfs (bảy chú lùn).' },
      { num: 6, ans: 'tortoise', img: '/assets/g5-intensive-hk2/u17-tortoise.svg', vi: 'tortoise (con rùa).' },
      { num: 7, ans: 'hare', img: '/assets/g5-intensive-hk2/u17-hare.svg', vi: 'hare (con thỏ rừng).' },
      { num: 8, ans: 'fox', img: '/assets/g5-intensive-hk2/u17-fox.svg', vi: 'fox (con cáo).' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u17-ex3-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.3 (Story Characters)',
      page: 88,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn đúng tên nhân vật trong khung.',
      questionText: `Photo ${it.num}: Tên nhân vật trong tranh là gì?`,
      wordBank: ['ant', 'seven dwarfs', 'fox', 'Snow White', 'hare', 'grasshopper', 'crow', 'tortoise'],
      answers: [it.ans, it.ans.toLowerCase()],
      grammarPoint: 'Story Characters Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 89): Complete the sentence with the words in the box (10 câu)
  ...(
    [
      { num: 1, q: 'Linda is a chef. She can ___ well.', ans: 'cook', vi: 'Đầu bếp (chef) biết nấu ăn (cook) ngon.' },
      { num: 2, q: 'My brother can run very ___.', ans: 'fast', vi: 'run very fast = chạy rất nhanh.' },
      { num: 3, q: "Emily's favourite ___ is The Ant and the Grasshopper.", ans: 'story', vi: 'favourite story = câu chuyện yêu thích.' },
      { num: 4, q: 'Linh is ___. She usually helps her friends.', ans: 'kind', vi: 'kind = tốt bụng (hay giúp đỡ bạn bè).' },
      { num: 5, q: "I like the ___ because they're hard-working.", ans: 'seven dwarfs', vi: 'the seven dwarfs = bảy chú lùn (số nhiều -> they’re).' },
      { num: 6, q: "Who are the ___ characters in this story? – They're Tam and Cam.", ans: 'main', vi: 'main characters = các nhân vật chính.' },
      { num: 7, q: 'The tortoise still ___ the race even though it was slow.', ans: 'won', vi: 'win the race -> quá khứ là won.' },
      { num: 8, q: 'The bird in our garden sings ___ every morning.', ans: 'beautifully', vi: 'sings beautifully = hót hay (trạng từ bổ nghĩa cho động từ sings).' },
      { num: 9, q: 'Elsa is the ___ that I like most because she has magical powers.', ans: 'character', vi: 'character = nhân vật.' },
      { num: 10, q: 'A ___ is a large black bird.', ans: 'crow', vi: 'A crow is a large black bird (con quạ là loài chim lớn màu đen).' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u17-ex4-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.4 (Vocabulary Cloze)',
      page: 89,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung để hoàn thành câu.',
      questionText: it.q,
      wordBank: ['crow', 'main', 'kind', 'beautifully', 'fast', 'character', 'story', 'cook', 'won', 'seven dwarfs'],
      answers: [it.ans],
      grammarPoint: 'Stories Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 89): Choose the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['grasshopper', 'tortoise', 'lion', 'run'], ci: 3, vi: 'run là động từ; grasshopper, tortoise, lion là danh từ chỉ con vật.' },
      { num: 2, opts: ['kind', 'brave', 'clever', 'forest'], ci: 3, vi: 'forest là danh từ (khu rừng); kind, brave, clever là tính từ chỉ tính cách.' },
      { num: 3, opts: ['friendly', 'quickly', 'beautifully', 'slowly'], ci: 0, vi: 'friendly là tính từ (thân thiện); quickly, beautifully, slowly là trạng từ chỉ cách thức.' },
      { num: 4, opts: ['ran', 'cook', 'swam', 'sang'], ci: 1, vi: 'cook là động từ nguyên thể; ran, swam, sang ở thì Quá khứ đơn.' },
      { num: 5, opts: ['near', 'work', 'fly', 'stop'], ci: 0, vi: 'near là giới từ/tính từ (gần); work, fly, stop là động từ.' },
      { num: 6, opts: ['ant', 'fox', 'race', 'crow'], ci: 2, vi: 'race (cuộc đua) khác nhóm con vật (ant, fox, crow).' },
      { num: 7, opts: ['prefer', 'main', 'like', 'enjoy'], ci: 1, vi: 'main là tính từ (chính); prefer, like, enjoy là động từ chỉ sở thích.' },
      { num: 8, opts: ['said', 'fell', 'saw', 'take'], ci: 3, vi: 'take là động từ nguyên thể; said, fell, saw ở thì Quá khứ đơn.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u17-ex5-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.5 (Odd One Out)',
      page: 89,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Choose the odd one out).',
      questionText: 'Choose the odd one out.',
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Word Categories & Adverbs',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 89–90): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, page: 89, q: "___ are the main characters in the story? – They're the fox and the crow.", opts: ['Where', 'Who', 'When', 'Why'], ci: 1, vi: 'Hỏi nhân vật là ai -> Who.' },
      { num: 2, page: 89, q: 'How ___ he run? – He ran fast.', opts: ['did', 'does', 'will', 'are'], ci: 0, vi: 'Câu trả lời ở Quá khứ đơn (ran) -> trợ động từ did.' },
      { num: 3, page: 89, q: 'Which ___ do you like? – I like Cinderella.', opts: ['animal', 'colour', 'song', 'character'], ci: 3, vi: 'Cinderella là nhân vật (character).' },
      { num: 4, page: 89, q: 'Mai can sing ___. She wants to be a singer in the future.', opts: ['beauty', 'beautiful', 'beautifully', 'beautify'], ci: 2, vi: 'Bổ nghĩa cho động từ "sing" dùng trạng từ -> beautifully.' },
      { num: 5, page: 90, q: 'How did Snow White cook? – She ___ well.', opts: ['cooks', 'cooked', 'will cook', 'is cooking'], ci: 1, vi: 'Câu hỏi Quá khứ đơn (did) -> trả lời dùng cooked.' },
      { num: 6, page: 90, q: 'Are you ___ a funny story? – Yes, I am.', opts: ['reading', 'read', 'to read', 'reads'], ci: 0, vi: 'Hiện tại tiếp diễn: Are you + V-ing -> reading.' },
      { num: 7, page: 90, q: 'Did the hare win the race? – No, he ___.', opts: ["don't", 'was', "didn't", 'did'], ci: 2, vi: "Câu hỏi \"Did...?\" trả lời phủ định là \"No, he didn't.\"." },
      { num: 8, page: 90, q: '___ you like Doraemon? – Yes. I like him very much.', opts: ['Are', 'Did', 'Does', 'Do'], ci: 3, vi: 'Câu trả lời hiện tại đơn "I like" -> Do you like...?' },
      { num: 9, page: 90, q: 'How did he ___? – He ___ hard.', opts: ['works - worked', 'work - worked', 'working - works', 'work - work'], ci: 1, vi: 'Sau "did" động từ nguyên thể (work); câu trả lời Quá khứ đơn (worked).' },
      { num: 10, page: 90, q: 'I like Tam because she ___ kind and hard-working.', opts: ['did', 'are', 'were', 'was'], ci: 3, vi: 'Chủ ngữ số ít "she" + tính từ ở quá khứ -> was.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u17-ex6-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.6 (Grammar MCQ)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Past Simple & Adverbs of Manner',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 90): Write the correct form of the words in brackets (10 câu Adverbs of Manner)
  ...(
    [
      { num: 1, q: 'Anna sang ___ at the concert last night.', base: 'beautiful', ans: ['beautifully'], vi: 'beautiful → beautifully (trạng từ bổ nghĩa cho động từ sang).' },
      { num: 2, q: 'The boy is running ___ to catch the bus.', base: 'fast', ans: ['fast'], vi: 'fast là trạng từ bất quy tắc, giữ nguyên là fast (không có fastly).' },
      { num: 3, q: 'My sister wants to learn how to cook ___.', base: 'good', ans: ['well'], vi: 'good → well (trạng từ bất quy tắc).' },
      { num: 4, q: 'The teacher speaks ___ so everyone can understand.', base: 'slow', ans: ['slowly'], vi: 'slow → slowly (chậm rãi).' },
      { num: 5, q: 'The ants work ___ to gather food for the winter.', base: 'hard', ans: ['hard'], vi: 'work hard = làm việc chăm chỉ (trạng từ là hard, không dùng hardly).' },
      { num: 6, q: 'The cat moves ___ to catch the mouse.', base: 'quick', ans: ['quickly'], vi: 'quick → quickly (nhanh chóng).' },
      { num: 7, q: 'The lions roared ___ when I was at the zoo.', base: 'loud', ans: ['loudly'], vi: 'loud → loudly (to tiếng).' },
      { num: 8, q: 'We ___ watch a movie together on Friday nights.', base: 'usual', ans: ['usually'], vi: 'usual → usually (thường xuyên).' },
      { num: 9, q: 'Sarah smiled ___ when she saw her friends.', base: 'happy', ans: ['happily'], vi: 'happy → đổi y thành i rồi thêm -ly → happily.' },
      { num: 10, q: 'My brother can solve maths problems ___ with a little practice.', base: 'easy', ans: ['easily'], vi: 'easy → đổi y thành i rồi thêm -ly → easily.' },
    ] as const
  ).map((it) =>
    wbWordForm({
      id: `g5-lcs2-u17-ex7-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.7 (Word Form – Adverbs)',
      page: 90,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết dạng đúng (trạng từ) của từ cho trong ngoặc để hoàn thành câu.',
      questionText: it.q,
      baseWord: it.base,
      answers: [...it.ans],
      grammarPoint: 'Adverbs of Manner (Adj → Adv)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 90–91): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u17-ex8-1',
    unitId: 'g5-unit-17',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.8 (Conversation Cloze)',
    page: 90,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Mark và Ngọc.',
    questionText: 'Complete the conversation between Mark and Ngoc with the words in the box.',
    segments: [
      'Mark: Are you (1) ',
      " your homework, Ngoc?\nNgoc: No, I'm not. I'm (2) ",
      ' a folk tale.\nMark: Really? Who are the main characters in that (3) ',
      "?\nNgoc: They're Tam and Cam.\nMark: Which character do you (4) ",
      '?\nNgoc: I prefer Tam. She was (5) ',
      ". She worked hard every day.\nMark: Do you like Cam?\nNgoc: No, I don't. She was (6) ",
      ' and mean.',
    ],
    blanks: [
      { answers: ['doing'] },
      { answers: ['reading'] },
      { answers: ['story'] },
      { answers: ['prefer'] },
      { answers: ['kind'] },
      { answers: ['lazy'] },
    ],
    wordBank: ['reading', 'prefer', 'lazy', 'kind', 'doing', 'story'],
    grammarPoint: 'Stories Dialogue Cloze',
    explanationVi: '(1) doing your homework; (2) reading a folk tale; (3) that story; (4) prefer; (5) kind; (6) lazy.',
  }),

  // Exercise 9 (tr. 91): Read the text and choose the correct options (5 câu MCQ)
  ...(
    [
      { num: 1, q: "What is Lan's favourite story?", opts: ['The Lion and the Mouse', 'The Hare and the Tortoise', 'Cinderella', 'Little Red Riding Hood'], ci: 1, vi: 'Trong bài: "My favourite story is The Hare and the Tortoise."' },
      { num: 2, q: 'The tortoise was ___.', opts: ['fast', 'big', 'slow', 'tall'], ci: 2, vi: 'Trong bài: "the tortoise was slow."' },
      { num: 3, q: 'What did the hare do during the race?', opts: ['Slept under a tree', 'Ran steadily', 'Waited for the tortoise', 'Worked hard'], ci: 0, vi: 'Trong bài: "decided to sleep under a tree."' },
      { num: 4, q: 'Who reached the finish line first?', opts: ['The hare', 'The tortoise', 'The ant', 'The crow'], ci: 1, vi: 'Trong bài: "The tortoise won the race."' },
      { num: 5, q: 'What lesson did Lan learn from the story?', opts: ['Be fast and confident', 'Sleep during races', 'Keep trying and never give up', 'Always be overconfident'], ci: 2, vi: 'Trong bài: "we should keep trying and never give up."' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u17-ex9-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'reading',
      passageId: 'g5-lcs2-u17-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.9 (Reading MCQ)',
      page: 91,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về câu chuyện yêu thích của Lan và chọn đáp án đúng.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Comprehension – Fables',
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 91–92): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, page: 91, q: 'What does Lan like doing in her free time?', ans: ['She likes reading stories in her free time.', 'She likes reading stories.'], vi: 'Đáp án: She likes reading stories in her free time.' },
      { num: 2, page: 91, q: 'Who are the main characters in the story?', ans: ["They're the hare and the tortoise.", 'They are the hare and the tortoise.', 'The hare and the tortoise.'], vi: "Đáp án: They're the hare and the tortoise." },
      { num: 3, page: 92, q: 'How did the hare run?', ans: ['He ran fast.', 'He ran quickly.', 'It ran fast.', 'It ran quickly.'], vi: 'Đáp án: He ran fast. / He ran quickly.' },
      { num: 4, page: 92, q: 'Where did the hare sleep during the race?', ans: ['He slept under a tree.', 'It slept under a tree.', 'Under a tree.'], vi: 'Đáp án: He slept under a tree.' },
      { num: 5, page: 92, q: 'How did the tortoise run?', ans: ['He ran slowly but steadily.', 'It ran slowly but steadily.', 'He kept going slowly but steadily.', 'He ran slowly.'], vi: 'Đáp án: He ran slowly but steadily.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u17-ex10-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'reading',
      passageId: 'g5-lcs2-u17-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.10 (Reading Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lại bài đọc ở Ex.9 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Comprehension – Past Simple',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 92): Look at the photos and answer the questions (6 tranh)
  ...(
    [
      {
        num: 1,
        img: '/assets/g5-intensive-hk2/u17-seven-dwarfs.svg',
        q: "What's her favourite story?",
        ans: ['Her favourite story is Snow White and the Seven Dwarfs.', "It's Snow White and the Seven Dwarfs.", 'Snow White and the Seven Dwarfs.'],
        vi: 'Tranh Bạch Tuyết và Bảy chú lùn → Her favourite story is Snow White and the Seven Dwarfs.',
      },
      {
        num: 2,
        img: '/assets/g5-intensive-hk2/u17-lion-mouse.svg',
        q: 'Who are the main characters in the story?',
        ans: ["They're the lion and the mouse.", 'They are the lion and the mouse.', 'The lion and the mouse.'],
        vi: "Tranh Sư tử và Chuột → They're the lion and the mouse.",
      },
      {
        num: 3,
        img: '/assets/g5-intensive-hk2/u17-crow.svg',
        q: 'How did he sing?',
        ans: ['He sang beautifully.', 'The crow sang beautifully.'],
        vi: 'Tranh con quạ hót với các nốt nhạc → He sang beautifully.',
      },
      {
        num: 4,
        img: '/assets/g5-intensive-hk2/u17-watching-tv.svg',
        q: 'Is he reading a folk tale?',
        ans: ["No, he isn't.", 'No, he is not.'],
        vi: "Tranh bạn trai đang xem TV (không phải đọc truyện) → No, he isn't.",
      },
      {
        num: 5,
        img: '/assets/g5-intensive-hk2/u17-fox.svg',
        q: 'Which character do you prefer?',
        ans: ['I prefer the fox.', 'I like the fox.'],
        vi: 'Tranh con cáo → I prefer the fox.',
      },
      {
        num: 6,
        img: '/assets/g5-intensive-hk2/u17-grasshopper.svg',
        q: 'Did the grasshopper work hard? (Gợi ý trong tranh: NO)',
        ans: ["No, he didn't.", "No, it didn't.", 'No, he did not.'],
        vi: "Tranh châu chấu kéo đàn có chữ NO → No, he didn't.",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u17-ex11-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.11 (Picture Q&A)',
      page: 92,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và viết câu trả lời hoàn chỉnh cho câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Stories Q&A',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 93): Write questions for the underlined parts (8 câu)
  ...(
    [
      { num: 1, q: "Jennie's favourite story is [Little Red Riding Hood].", ans: ["What is Jennie's favourite story?", "What's Jennie's favourite story?"], vi: "Đáp án: What is Jennie's favourite story?" },
      { num: 2, q: '[The ant and the grasshopper] are the main characters in the story.', ans: ['Who are the main characters in the story?'], vi: 'Đáp án: Who are the main characters in the story?' },
      { num: 3, q: 'Snow White was kind. She cooked [very well].', ans: ['How did Snow White cook?', 'How did she cook?'], vi: 'Đáp án: How did Snow White cook?' },
      { num: 4, q: 'My favourite character is [Tam].', ans: ["Who's your favourite character?", 'Who is your favourite character?'], vi: "Đáp án: Who's your favourite character?" },
      { num: 5, q: 'The crow sang [beautifully].', ans: ['How did the crow sing?'], vi: 'Đáp án: How did the crow sing?' },
      { num: 6, q: 'Harry is reading [a ghost story].', ans: ["What's Harry reading?", 'What is Harry reading?'], vi: "Đáp án: What's Harry reading?" },
      { num: 7, q: 'The monkey can [swing quickly from tree to tree].', ans: ['What can the monkey do?'], vi: 'Đáp án: What can the monkey do?' },
      { num: 8, q: 'The fox and the crow lived [in a big forest].', ans: ['Where did the fox and the crow live?'], vi: 'Đáp án: Where did the fox and the crow live?' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u17-ex12-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.12 (Make Questions)',
      page: 93,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đặt câu hỏi cho phần được đặt trong dấu ngoặc vuông [ ] (phần gạch chân trong sách).',
      questionText: `${it.q} → ___`,
      answers: [...it.ans],
      grammarPoint: 'Wh- Questions Formation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 93): Match the questions in column A with column B (8 cặp)
  wbMatch({
    id: 'g5-lcs2-u17-ex13-1',
    unitId: 'g5-unit-17',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.13 (Q&A Matching)',
    page: 93,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. What are you reading?', rightLetter: 'E', rightText: "I'm reading a story about Halloween." },
      { leftText: '2. Who are the main characters in the story?', rightLetter: 'C', rightText: "They're Hansel and Gretel." },
      { leftText: '3. How did Cinderella work?', rightLetter: 'A', rightText: 'She worked very hard.' },
      { leftText: '4. Does Jane like the grasshopper?', rightLetter: 'B', rightText: "No, she doesn't." },
      { leftText: '5. How did the lion roar?', rightLetter: 'F', rightText: 'He roared loudly.' },
      { leftText: '6. Which character does Jim like?', rightLetter: 'D', rightText: 'He likes Conan.' },
      { leftText: '7. Was the knight brave?', rightLetter: 'H', rightText: 'Yes, he was.' },
      { leftText: '8. Did the tortoise run fast?', rightLetter: 'G', rightText: "No, he didn't." },
    ],
    grammarPoint: 'Stories Q&A Matching',
    explanationVi: 'Đáp án chuẩn tr. 151: 1-E, 2-C, 3-A, 4-B, 5-F, 6-D, 7-H, 8-G.',
  }),

  // Exercise 14 (tr. 94): Underline the mistake in each sentence and correct it (6 câu)
  wbError({
    id: 'g5-lcs2-u17-ex14-1',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 1,
    sourceDocument: SRC,
    sentence: 'The main characters in the story is Mai An Tiem.',
    wrongToken: 'characters',
    replacements: ['character'],
    correctedSentence: 'The main character in the story is Mai An Tiem.',
    explanationVi: 'Động từ là "is" và chỉ có 1 nhân vật (Mai An Tiem) -> characters → character.',
  }),
  wbError({
    id: 'g5-lcs2-u17-ex14-2',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 2,
    sourceDocument: SRC,
    sentence: 'My brother is reads a folk tale.',
    wrongToken: 'reads',
    replacements: ['reading'],
    correctedSentence: 'My brother is reading a folk tale.',
    explanationVi: 'Sau to be "is" ở Hiện tại tiếp diễn dùng V-ing -> reads → reading.',
  }),
  wbError({
    id: 'g5-lcs2-u17-ex14-3',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 3,
    sourceDocument: SRC,
    sentence: 'The peacock danced beautiful when I was at the zoo.',
    wrongToken: 'beautiful',
    replacements: ['beautifully'],
    correctedSentence: 'The peacock danced beautifully when I was at the zoo.',
    explanationVi: 'Bổ nghĩa cho động từ "danced" phải dùng trạng từ -> beautiful → beautifully.',
  }),
  wbError({
    id: 'g5-lcs2-u17-ex14-4',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Once upon a time, there were a lion and a mouse.',
    wrongToken: 'were',
    replacements: ['was'],
    correctedSentence: 'Once upon a time, there was a lion and a mouse.',
    explanationVi: 'Theo đáp án chuẩn tr. 151 (danh từ đứng gần nhất "a lion" là số ít): were → was.',
  }),
  wbError({
    id: 'g5-lcs2-u17-ex14-5',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Was the princess gentle? – Yes, she did.',
    wrongToken: 'did.',
    replacements: ['was', 'was.'],
    correctedSentence: 'Was the princess gentle? – Yes, she was.',
    explanationVi: 'Câu hỏi bắt đầu bằng "Was..." trả lời ngắn "Yes, she was." -> did → was.',
  }),
  wbError({
    id: 'g5-lcs2-u17-ex14-6',
    unitId: 'g5-unit-17',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.14 (Error Correction)',
    page: 94,
    num: 6,
    sourceDocument: SRC,
    sentence: 'The ant worked hardly to gather food for the winter.',
    wrongToken: 'hardly',
    replacements: ['hard'],
    correctedSentence: 'The ant worked hard to gather food for the winter.',
    explanationVi: '"hardly" nghĩa là "hầu như không"; chăm chỉ phải dùng "hard" -> worked hard.',
  }),

  // Exercise 15 (tr. 94): Reorder the words to have correct sentences (6 câu)
  ...(
    [
      { num: 1, tokens: ['Are', 'reading', 'you', 'tale?', 'a', 'fairy'], ans: ['Are you reading a fairy tale?', 'Are you reading a fairy tale'], vi: 'Are you reading a fairy tale?' },
      { num: 2, tokens: ['the', 'story', 'is', 'and', 'The', 'fox', 'crow.', 'the', 'about'], ans: ['The story is about the fox and the crow.', 'The story is about the crow and the fox.'], vi: 'The story is about the fox and the crow.' },
      { num: 3, tokens: ['cooked meals', 'Snow White', 'for', 'seven', 'every day', 'the', 'dwarfs.'], ans: ['Snow White cooked meals every day for the seven dwarfs.', 'Snow White cooked meals for the seven dwarfs every day.'], vi: 'Snow White cooked meals every day for the seven dwarfs.' },
      { num: 4, tokens: ['The', 'could', 'fast.', 'run', 'very', 'hare'], ans: ['The hare could run very fast.', 'The hare could run very fast'], vi: 'The hare could run very fast.' },
      { num: 5, tokens: ['I', "don't", 'grasshopper', 'lazy.', 'because', 'like', 'he', 'is', 'the'], ans: ["I don't like the grasshopper because he is lazy.", "I don't like the grasshopper because he is lazy"], vi: "I don't like the grasshopper because he is lazy." },
      { num: 6, tokens: ['the', 'Are', 'and Cam', 'Tam', 'characters', 'in', 'main', 'that story?'], ans: ['Are Tam and Cam the main characters in that story?', 'Are Tam and Cam the main characters in that story'], vi: 'Are Tam and Cam the main characters in that story?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u17-ex15-${it.num}`,
      unitId: 'g5-unit-17',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ex.15 (Word Reorder)',
      page: 94,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Stories Sentence Structure',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 18: MEANS OF TRANSPORT (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 101–110)
  // =========================================================================

  // Exercise 1 (tr. 101): Mark the sentence intonation (↘ Falling) or (↗ Rising) (10 câu)
  ...(
    [
      { num: 1, s: 'Is it time for a trip?', ci: 1, vi: 'Câu hỏi Yes/No (Is it...?) → Lên giọng (↗ Rising).' },
      { num: 2, s: 'Would you like to go somewhere this afternoon?', ci: 1, vi: 'Câu hỏi Yes/No (Would you...?) → Lên giọng (↗ Rising).' },
      { num: 3, s: 'I want to visit Hoan Kiem Lake.', ci: 0, vi: 'Câu trần thuật → Xuống giọng (↘ Falling).' },
      { num: 4, s: 'Where do you want to visit?', ci: 0, vi: 'Câu hỏi Wh- (Where...?) → Xuống giọng (↘ Falling).' },
      { num: 5, s: 'The museum is not far from here.', ci: 0, vi: 'Câu trần thuật → Xuống giọng (↘ Falling).' },
      { num: 6, s: 'Can I get there by motorbike?', ci: 1, vi: 'Câu hỏi Yes/No (Can I...?) → Lên giọng (↗ Rising).' },
      { num: 7, s: 'The bus stop is over there.', ci: 0, vi: 'Câu trần thuật → Xuống giọng (↘ Falling).' },
      { num: 8, s: 'Is it far from here?', ci: 1, vi: 'Câu hỏi Yes/No (Is it...?) → Lên giọng (↗ Rising).' },
      { num: 9, s: 'Will we go to Dragon Bridge?', ci: 1, vi: 'Câu hỏi Yes/No (Will we...?) → Lên giọng (↗ Rising).' },
      { num: 10, s: 'Do you want to visit the water park?', ci: 1, vi: 'Câu hỏi Yes/No (Do you...?) → Lên giọng (↗ Rising).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex1-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.1 (Intonation ↘ / ↗)',
      page: 101,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn ngữ điệu đúng ở cuối câu: Xuống giọng (↘ Falling) hay Lên giọng (↗ Rising).',
      questionText: `Mark the sentence intonation: "${it.s}"`,
      options: ['↘ Xuống giọng (Falling intonation)', '↗ Lên giọng (Rising intonation)'],
      correctIndex: it.ci,
      grammarPoint: 'Rising & Falling Intonation (Ngữ điệu Unit 18)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 101): Read and complete. Then say the sentences aloud (6 câu)
  ...(
    [
      { num: 1, q: 'Kim: Is Thien Mu Pagoda ___ from here?\nLam: Yes, it is.', ans: 'far', vi: 'far from here = xa nơi này.' },
      { num: 2, q: 'Mark: How can I get to Sydney Opera House?\nAnna: You can get there by ___.', ans: 'car', vi: 'by car = bằng ô tô.' },
      { num: 3, q: 'John: Where do you want to visit?\nLucy: I want to visit a ___.', ans: 'temple', vi: 'a temple = một ngôi đền.' },
      { num: 4, q: "Jane: Can I get to Thu Le Zoo on ___?\nNgoc: Yes, you can. It's near here.", ans: 'foot', vi: 'on foot = đi bộ.' },
      { num: 5, q: "Daisy: Is it ___ for a trip?\nTom: Great idea! Let's go somewhere.", ans: 'time', vi: 'Is it time for a trip? = Đã đến lúc đi du lịch chưa?' },
      { num: 6, q: 'Manh: I want to ___ Ngo Mon Square. Is it near here?\nNghia: Yes, it is. You can walk there.', ans: 'visit', vi: 'want to visit = muốn tham quan.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u18-ex2-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.2 (Complete & Read Aloud)',
      page: 101,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung điền vào chỗ trống rồi đọc to đúng ngữ điệu.',
      questionText: it.q,
      wordBank: ['temple', 'visit', 'time', 'far', 'foot', 'car'],
      answers: [it.ans],
      grammarPoint: 'Transport & Landmarks Intonation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 102): Look and match the photos with the correct words (8 địa danh có hình minh họa)
  wbMatch({
    id: 'g5-lcs2-u18-ex3-1',
    unitId: 'g5-unit-18',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.3 (Photo Landmarks Matching)',
    page: 102,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Quan sát 8 bức ảnh địa danh nổi tiếng ở Việt Nam và nối với đúng tên gọi A–H.',
    questionText: 'Match the 8 photos with the correct landmarks.',
    pairs: [
      { leftText: 'Photo 1', leftImageAsset: '/assets/g5-intensive-hk2/u18-hanoi-opera.svg', rightLetter: 'C', rightText: 'Ha Noi Opera House' },
      { leftText: 'Photo 2', leftImageAsset: '/assets/g5-intensive-hk2/u18-dragon-bridge.svg', rightLetter: 'A', rightText: 'Dragon Bridge' },
      { leftText: 'Photo 3', leftImageAsset: '/assets/g5-intensive-hk2/u18-hoan-kiem.svg', rightLetter: 'H', rightText: 'Hoan Kiem Lake' },
      { leftText: 'Photo 4', leftImageAsset: '/assets/g5-intensive-hk2/u18-hcmc-museum.svg', rightLetter: 'B', rightText: 'Ho Chi Minh City Museum' },
      { leftText: 'Photo 5', leftImageAsset: '/assets/g5-intensive-hk2/u18-ngo-mon.svg', rightLetter: 'G', rightText: 'Ngo Mon Square' },
      { leftText: 'Photo 6', leftImageAsset: '/assets/g5-intensive-hk2/u18-dam-sen.svg', rightLetter: 'E', rightText: 'Dam Sen Water Park' },
      { leftText: 'Photo 7', leftImageAsset: '/assets/g5-intensive-hk2/u18-thien-mu.svg', rightLetter: 'F', rightText: 'Thien Mu Pagoda' },
      { leftText: 'Photo 8', leftImageAsset: '/assets/g5-intensive-hk2/u18-golden-bridge.svg', rightLetter: 'D', rightText: 'Golden Bridge' },
    ],
    grammarPoint: 'Vietnamese Landmarks Vocabulary',
    explanationVi: 'Đáp án chuẩn tr. 152: 1-C, 2-A, 3-H, 4-B, 5-G, 6-E, 7-F, 8-D.',
  }),

  // Exercise 4 (tr. 102): Choose the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['museum', 'bridge', 'pagoda', 'interesting'], ci: 3, vi: 'interesting là tính từ; museum, bridge, pagoda là danh từ chỉ địa danh.' },
      { num: 2, opts: ['walk', 'car', 'bus', 'train'], ci: 0, vi: 'walk là động từ; car, bus, train là danh từ chỉ phương tiện.' },
      { num: 3, opts: ['island', 'aquarium', 'bicycle', 'temple'], ci: 2, vi: 'bicycle là phương tiện; island, aquarium, temple là địa điểm.' },
      { num: 4, opts: ['transport', 'attractive', 'beautiful', 'interesting'], ci: 0, vi: 'transport là danh từ; attractive, beautiful, interesting là tính từ.' },
      { num: 5, opts: ['lake', 'park', 'zoo', 'near'], ci: 3, vi: 'near là giới từ/tính từ (gần); lake, park, zoo là danh từ chỉ địa điểm.' },
      { num: 6, opts: ['taxi', 'plane', 'city', 'ferry'], ci: 2, vi: 'city (thành phố) khác nhóm phương tiện giao thông (taxi, plane, ferry).' },
      { num: 7, opts: ['explore', 'sunset', 'visit', 'enjoy'], ci: 1, vi: 'sunset là danh từ (hoàng hôn); explore, visit, enjoy là động từ.' },
      { num: 8, opts: ['by', 'for', 'to', 'get'], ci: 3, vi: 'get là động từ; by, for, to là giới từ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex4-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.4 (Odd One Out)',
      page: 102,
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

  // Exercise 5 (tr. 102–103): Choose the correct options to complete the sentences (8 câu)
  ...(
    [
      { num: 1, page: 102, q: '___ do you want to visit? – Hoi An Ancient Town.', opts: ['Where', 'Why', 'How', 'When'], ci: 0, vi: 'Hỏi địa điểm muốn thăm -> Where do you want to visit?' },
      { num: 2, page: 102, q: 'You can ___ to the supermarket by bicycle.', opts: ['getting', 'got', 'get', 'gets'], ci: 2, vi: 'Sau "can" dùng động từ nguyên thể -> get.' },
      { num: 3, page: 103, q: 'We ___ Bai Dinh pagoda tomorrow.', opts: ['visit', 'will visit', 'visited', 'have visited'], ci: 1, vi: 'Có "tomorrow" (ngày mai) -> thì Tương lai đơn: will visit.' },
      { num: 4, page: 103, q: "The aquarium isn't ___ from my house, just about 500 metres.", opts: ['far', 'near', 'next', 'under'], ci: 0, vi: 'Cụm cố định: far from + địa điểm.' },
      { num: 5, page: 103, q: '___ can I get to Ngo Mon Square? – By bus.', opts: ['Which', 'Why', 'When', 'How'], ci: 3, vi: 'Hỏi đi bằng phương tiện gì -> How can I get to...?' },
      { num: 6, page: 103, q: 'There ___ many interesting places in Ha Noi.', opts: ['be', 'am', 'is', 'are'], ci: 3, vi: 'Danh từ số nhiều "many interesting places" -> There are.' },
      { num: 7, page: 103, q: 'My parents want ___ the famous bridge in Da Nang.', opts: ['see', 'to see', 'seeing', 'saw'], ci: 1, vi: 'Cấu trúc: want + to V -> to see.' },
      { num: 8, page: 103, q: "Trang is ___. She can't find her way back to the hotel.", opts: ['losed', 'loses', 'lost', 'lose'], ci: 2, vi: 'be lost = bị lạc đường.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex5-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.5 (Grammar MCQ)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Means of Transport & Travel Grammar',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 103–104): Look, read and put a tick (✓) or cross (✗) (8 tranh)
  ...(
    [
      { num: 1, page: 103, s: 'My sister wants to visit Dam Sen Water Park.', img: '/assets/g5-intensive-hk2/u18-dam-sen.svg', ok: true, vi: 'Tick (✓) — Đúng tranh Công viên nước Đầm Sen.' },
      { num: 2, page: 103, s: 'Elsa gets to the cinema by taxi.', img: '/assets/g5-intensive-hk2/u18-motorbike.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ đi xe máy (motorbike), không phải taxi.' },
      { num: 3, page: 103, s: 'My family will go to Ha Long Bay this summer.', img: '/assets/g5-intensive-hk2/u11-boat-trip.svg', ok: true, vi: 'Tick (✓) — Đúng tranh Vịnh Hạ Long (Hòn Trống Mái).' },
      { num: 4, page: 104, s: 'Peter will get to Phu Quoc Island by boat.', img: '/assets/g5-intensive-hk2/u18-plane.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ máy bay (plane), không phải thuyền (boat).' },
      { num: 5, page: 104, s: 'Ha Noi is very far from Ho Chi Minh City.', img: '/assets/g5-intensive-hk2/u18-distance-hn-hcmc.svg', ok: true, vi: 'Tick (✓) — Sơ đồ ghi khoảng cách 1.723 km (rất xa).' },
      { num: 6, page: 104, s: 'The Golden Bridge in Da Nang is very beautiful.', img: '/assets/g5-intensive-hk2/u18-dragon-bridge.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ Cầu Rồng (Dragon Bridge), không phải Cầu Vàng.' },
      { num: 7, page: 104, s: 'You can get to Ben Thanh Market on foot.', img: '/assets/g5-intensive-hk2/u18-on-foot.svg', ok: true, vi: 'Tick (✓) — Đúng tranh đi bộ (on foot).' },
      { num: 8, page: 104, s: "Linda's grandparents would like to visit Thien Mu Pagoda.", img: '/assets/g5-intensive-hk2/u18-one-pillar.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ Chùa Một Cột (One Pillar Pagoda), không phải Chùa Thiên Mụ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex6-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.6 (Tick or Cross)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh, đọc câu và chọn ✓ (Đúng với tranh) hoặc ✗ (Sai với tranh).',
      questionText: it.s,
      options: ['✓ Tick (Đúng với tranh)', '✗ Cross (Sai với tranh)'],
      correctIndex: it.ok ? 0 : 1,
      grammarPoint: 'Landmarks & Transport Recognition',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 104): Choose the correct prepositions to fill in the blanks (6 câu)
  ...(
    [
      { num: 1, q: 'My friends want ___ visit West Lake.', opts: ['to', 'in', 'on'], ci: 0, vi: 'want + to V -> to.' },
      { num: 2, q: 'The shopping mall is far ___ my house.', opts: ['at', 'to', 'from'], ci: 2, vi: 'far from = xa khỏi.' },
      { num: 3, q: 'Alice can get to the Ho Chi Minh City Museum ___ bus.', opts: ['in', 'by', 'at'], ci: 1, vi: 'by + phương tiện (by bus).' },
      { num: 4, q: 'Dong Xuan Market is near here so you can get there ___ foot.', opts: ['of', 'in', 'on'], ci: 2, vi: 'on foot = đi bộ.' },
      { num: 5, q: 'We will travel ___ Europe next year.', opts: ['by', 'to', 'of'], ci: 1, vi: 'travel to + địa điểm -> to.' },
      { num: 6, q: 'There are many animals ___ Thu Le Zoo.', opts: ['on', 'for', 'in'], ci: 2, vi: 'in Thu Le Zoo = trong vườn thú Thủ Lệ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex7-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.7 (Prepositions)',
      page: 104,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn giới từ đúng điền vào chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Prepositions of Transport & Place',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 105): Read and choose the suitable means of transport (6 câu)
  ...(
    [
      { num: 1, q: 'Nam lives in Viet Nam. His cousin lives in Brazil. Nam visits his cousin by ___.', ci: 2, vi: 'Từ Việt Nam sang Brazil rất xa -> đi bằng máy bay (Plane).' },
      { num: 2, q: 'We will visit the zoo which is in another district. We will get there by ___.', ci: 3, vi: 'Đi sang quận khác trong thành phố -> Taxi.' },
      { num: 3, q: "It's raining heavily, and I need to go to the library. I will go to the library by ___.", ci: 3, vi: 'Trời mưa to cần đi thư viện -> Taxi.' },
      { num: 4, q: 'We see beautiful fish when we explore the river by ___.', ci: 0, vi: 'Khám phá trên sông (river) -> đi bằng thuyền (Boat).' },
      { num: 5, q: 'The airport is far from here. You need to go there by ___.', ci: 3, vi: 'Đi ra sân bay xa -> Taxi.' },
      { num: 6, q: 'My father goes to work by ___ to stay healthy.', ci: 1, vi: 'Đi làm để giữ sức khỏe -> đi xe đạp (Bicycle).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex8-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.8 (Suitable Transport)',
      page: 105,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc tình huống và chọn phương tiện giao thông phù hợp nhất (Boat / Bicycle / Plane / Taxi).',
      questionText: it.q,
      options: ['Boat', 'Bicycle', 'Plane', 'Taxi'],
      correctIndex: it.ci,
      grammarPoint: 'Means of Transport in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9 (tr. 105–106): Look at the photos and answer the questions (8 tranh)
  ...(
    [
      { num: 1, page: 105, img: '/assets/g5-intensive-hk2/u18-ngo-mon.svg', q: 'Where does she want to visit?', ans: ['She wants to visit Ngo Mon Square.', 'Ngo Mon Square.'], vi: 'Tranh Quảng trường Ngọ Môn → She wants to visit Ngo Mon Square.' },
      { num: 2, page: 105, img: '/assets/g5-intensive-hk2/u18-hanoi-opera.svg', q: 'Which place would he like to visit?', ans: ['He would like to visit Ha Noi Opera House.', "He'd like to visit Ha Noi Opera House.", 'Ha Noi Opera House.'], vi: 'Tranh Nhà hát Lớn Hà Nội → He would like to visit Ha Noi Opera House.' },
      { num: 3, page: 105, img: '/assets/g5-intensive-hk2/u18-bus.svg', q: 'How can Nam get to Hoan Kiem Lake?', ans: ['He can get there by bus.', 'Nam can get there by bus.', 'By bus.'], vi: 'Tranh xe buýt → He can get there by bus.' },
      { num: 4, page: 106, img: '/assets/g5-intensive-hk2/u18-on-foot.svg', q: 'How can Linh get to Hoi An Ancient Town?', ans: ['She can get there on foot.', 'Linh can get there on foot.', 'On foot.'], vi: 'Tranh đi bộ → She can get there on foot.' },
      { num: 5, page: 106, img: '/assets/g5-intensive-hk2/u18-plane.svg', q: 'How can they get to Tokyo, Japan?', ans: ['They can get there by plane.', 'By plane.'], vi: 'Tranh máy bay → They can get there by plane.' },
      { num: 6, page: 106, img: '/assets/g5-intensive-hk2/u20-aquarium.svg', q: 'Will she go to Thien Mu Pagoda tomorrow?', ans: ["No, she won't.", 'No, she will not.'], vi: "Tranh Thủy cung (Aquarium), không phải Chùa Thiên Mụ → No, she won't." },
      { num: 7, page: 106, img: '/assets/g5-intensive-hk2/u18-distance-sapa-hue.svg', q: 'Is Sa Pa near Hue?', ans: ["No, it isn't.", 'No, it is not.'], vi: "Sơ đồ ghi 1.000 km (rất xa) → No, it isn't." },
      { num: 8, page: 106, img: '/assets/g5-intensive-hk2/u18-hcmc-museum.svg', q: 'Do you want to visit Dam Sen Water Park?', ans: ["No, I don't.", 'No, I do not.'], vi: "Tranh Bảo tàng TP. HCM (không phải Đầm Sen) → No, I don't." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u18-ex9-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.9 (Picture Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và viết câu trả lời hoàn chỉnh cho câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Asking About Destinations & Transport',
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 106–107): Read the following text and choose the correct options (6 câu MCQ)
  ...(
    [
      { num: 1, q: 'Where will Minh and his family travel next month?', opts: ['Ha Noi', 'Da Nang', 'Ho Chi Minh City', 'Hue'], ci: 1, vi: 'Trong bài: "travel to Da Nang by plane next month."' },
      { num: 2, q: 'What will Minh and his family visit at Ba Na Hills?', opts: ['My Khe Beach', 'Dragon Bridge', 'Ngo Mon Square', 'French Village'], ci: 3, vi: 'Trong bài: "We will visit the French Village there."' },
      { num: 3, q: 'Where will Minh go after visiting the French Village?', opts: ['Marble Mountains', 'My Khe Beach', 'Dragon Bridge', 'Linh Ung Pagoda'], ci: 1, vi: 'Trong bài: "After that, our family will go to My Khe Beach by motorbike."' },
      { num: 4, q: 'How will Minh and his family go to My Khe Beach?', opts: ['By motorbike', 'By taxi', 'By bicycle', 'By bus'], ci: 0, vi: 'Trong bài: "go to My Khe Beach by motorbike."' },
      { num: 5, q: 'What does Minh want to do at Dragon Bridge?', opts: ['Swim and relax', 'Visit the French Village', 'Take photos with the dragon', 'Buy some souvenirs'], ci: 2, vi: 'Trong bài: "I want to take photos with the dragon."' },
      { num: 6, q: 'Where will Minh have dinner in the evening?', opts: ['At a restaurant near Dragon Bridge', 'At a restaurant near Golden Bridge', 'At a restaurant near Ba Na Hills', 'At a restaurant near Thien Mu Pagoda'], ci: 0, vi: 'Trong bài: "have dinner in a restaurant near Dragon Bridge."' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u18-ex10-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'reading',
      passageId: 'g5-lcs2-u18-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.10 (Reading MCQ)',
      page: 107,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về chuyến đi Đà Nẵng của Minh và chọn đáp án đúng.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Comprehension – Travel Plans',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 107): Read the text again and decide True or False (6 câu)
  ...(
    [
      { num: 1, s: 'Minh and his family will go to Ba Na Hills by taxi.', t: true, vi: 'True — "Firstly, we will go to Ba Na Hills by taxi."' },
      { num: 2, s: 'The French Village is like a village in Canada.', t: false, vi: 'False — "It looks like a village in France" (nước Pháp, không phải Canada).' },
      { num: 3, s: 'My Khe Beach is a beautiful beach in Viet Nam.', t: true, vi: 'True — "My Khe Beach is one of the most beautiful beaches in Viet Nam."' },
      { num: 4, s: 'Minh plans to take photos with the dragon at My Khe Beach.', t: false, vi: 'False — Chụp ảnh với rồng ở Dragon Bridge, không phải ở Mỹ Khê.' },
      { num: 5, s: 'They will get to Dragon Bridge on foot.', t: true, vi: 'True — "Next, we will walk to Dragon Bridge" (walk = on foot).' },
      { num: 6, s: 'They will have dinner at Ba Na Hills in the evening.', t: false, vi: 'False — Ăn tối tại nhà hàng gần Dragon Bridge, không phải Ba Na Hills.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u18-ex11-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'reading',
      passageId: 'g5-lcs2-u18-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.11 (Reading True/False)',
      page: 107,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 108): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u18-ex12-1',
    unitId: 'g5-unit-18',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.12 (Conversation Cloze)',
    page: 108,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Alice và Thư.',
    questionText: 'Complete the conversation between Alice and Thu with the words in the box.',
    segments: [
      "Alice: Are you free tomorrow, Thu?\nThu: Yes, I am.\nAlice: Great! Let's (1) ",
      ' somewhere.\nThu: (2) ',
      ' do you want to visit?\nAlice: I want to visit Ha Noi Opera House.\nThu: Good choice! It’s not very (3) ',
      ' from here.\nAlice: Really? (4) ',
      ' can we get there?\nThu: We can take a bus, or we can go by (5) ',
      ".\nAlice: Awesome! I can't (6) ",
      ' to go. See you tomorrow!',
    ],
    blanks: [
      { answers: ['go'] },
      { answers: ['Where'] },
      { answers: ['far'] },
      { answers: ['How'] },
      { answers: ['bicycle'] },
      { answers: ['wait'] },
    ],
    wordBank: ['How', 'far', 'bicycle', 'wait', 'go', 'Where'],
    grammarPoint: 'Transport Dialogue Cloze',
    explanationVi: '(1) Let’s go; (2) Where; (3) far from here; (4) How; (5) by bicycle; (6) can’t wait.',
  }),

  // Exercise 13 (tr. 108): Match the sentences in column A with column B (5 cặp)
  wbMatch({
    id: 'g5-lcs2-u18-ex13-1',
    unitId: 'g5-unit-18',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.13 (Q&A Matching)',
    page: 108,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. Where does Lily want to visit?', rightLetter: 'E', rightText: 'She wants to visit Hoa Lu Temple.' },
      { leftText: '2. Is the post office near here?', rightLetter: 'A', rightText: "No, it isn't." },
      { leftText: '3. Can I get to Dam Sen Water Park by car?', rightLetter: 'D', rightText: 'Yes, you can.' },
      { leftText: '4. How can Kevin get to Ngo Mon Square?', rightLetter: 'B', rightText: 'He can get there by bus.' },
      { leftText: '5. Would you like to go somewhere today?', rightLetter: 'C', rightText: "Yes, I'd love to." },
    ],
    grammarPoint: 'Transport & Directions Q&A',
    explanationVi: 'Đáp án chuẩn tr. 152: 1-E, 2-A, 3-D, 4-B, 5-C.',
  }),

  // Exercise 14 (tr. 108–109): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      { num: 1, page: 108, tokens: ['Can', 'to', 'by', 'get', 'Golden Bridge', 'I', 'train?'], ans: ['Can I get to Golden Bridge by train?', 'Can I get to Golden Bridge by train'], vi: 'Can I get to Golden Bridge by train?' },
      { num: 2, page: 108, tokens: ['to', 'want', 'visit', 'My grandparents', 'Pagoda.', 'Thien Mu'], ans: ['My grandparents want to visit Thien Mu Pagoda.', 'My grandparents want to visit Thien Mu Pagoda'], vi: 'My grandparents want to visit Thien Mu Pagoda.' },
      { num: 3, page: 108, tokens: ['to', 'Lam', 'get', 'car.', 'the aquarium', 'by', 'will'], ans: ['Lam will get to the aquarium by car.', 'Lam will get to the aquarium by car'], vi: 'Lam will get to the aquarium by car.' },
      { num: 4, page: 108, tokens: ['are', 'London.', 'many', 'interesting', 'There', 'in', 'places'], ans: ['There are many interesting places in London.', 'There are many interesting places in London'], vi: 'There are many interesting places in London.' },
      { num: 5, page: 109, tokens: ['Hoan Kiem', 'Is', 'Lake', 'near', 'house?', 'your'], ans: ['Is Hoan Kiem Lake near your house?', 'Is Hoan Kiem Lake near your house'], vi: 'Is Hoan Kiem Lake near your house?' },
      { num: 6, page: 109, tokens: ['How', 'to', 'Cat Ba', 'get', 'can', 'I', 'Island?'], ans: ['How can I get to Cat Ba Island?', 'How can I get to Cat Ba Island'], vi: 'How can I get to Cat Ba Island?' },
      { num: 7, page: 109, tokens: ['by', 'city centre', 'Tomorrow,', 'explore', 'the', 'Kai', 'will', 'bus.'], ans: ['Tomorrow, Kai will explore the city centre by bus.', 'Tomorrow, Kai will explore the city centre by bus'], vi: 'Tomorrow, Kai will explore the city centre by bus.' },
      { num: 8, page: 109, tokens: ['Opera House', 'is', 'The', 'not', 'Sydney', 'far', 'from', 'here.'], ans: ['The Sydney Opera House is not far from here.', 'The Sydney Opera House is not far from here'], vi: 'The Sydney Opera House is not far from here.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u18-ex14-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.14 (Word Reorder)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Transport Sentence Structure',
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 109): Underline the mistake in each sentence and correct it (6 câu)
  wbError({
    id: 'g5-lcs2-u18-ex15-1',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Where does he want to visiting?',
    wrongToken: 'visiting?',
    replacements: ['visit', 'visit?'],
    correctedSentence: 'Where does he want to visit?',
    explanationVi: 'Sau "want to" dùng động từ nguyên thể -> visiting → visit.',
  }),
  wbError({
    id: 'g5-lcs2-u18-ex15-2',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Hannah will visits the Eiffel Tower next Sunday.',
    wrongToken: 'visits',
    replacements: ['visit'],
    correctedSentence: 'Hannah will visit the Eiffel Tower next Sunday.',
    explanationVi: 'Sau "will" dùng động từ nguyên thể -> visits → visit.',
  }),
  wbError({
    id: 'g5-lcs2-u18-ex15-3',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 3,
    sourceDocument: SRC,
    sentence: 'I usually go to school in foot.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'I usually go to school on foot.',
    explanationVi: 'Cụm cố định: on foot (đi bộ) -> in → on.',
  }),
  wbError({
    id: 'g5-lcs2-u18-ex15-4',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 4,
    sourceDocument: SRC,
    sentence: 'The square is very far to our school.',
    wrongToken: 'to',
    replacements: ['from'],
    correctedSentence: 'The square is very far from our school.',
    explanationVi: 'Cụm cố định: far from + địa điểm -> to → from.',
  }),
  wbError({
    id: 'g5-lcs2-u18-ex15-5',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Can we got to Dong Xuan Market by taxi? – Yes, you can.',
    wrongToken: 'got',
    replacements: ['get'],
    correctedSentence: 'Can we get to Dong Xuan Market by taxi? – Yes, you can.',
    explanationVi: 'Sau "Can" dùng động từ nguyên thể -> got → get.',
  }),
  wbError({
    id: 'g5-lcs2-u18-ex15-6',
    unitId: 'g5-unit-18',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.15 (Error Correction)',
    page: 109,
    num: 6,
    sourceDocument: SRC,
    sentence: "Would you like to going to Nha Trang Vinpearl Land? – Yes, I'd love to.",
    wrongToken: 'going',
    replacements: ['go'],
    correctedSentence: "Would you like to go to Nha Trang Vinpearl Land? – Yes, I'd love to.",
    explanationVi: 'Sau "Would you like to" dùng động từ nguyên thể -> going → go.',
  }),

  // Exercise 16 (tr. 109–110): Make sentences using given words (5 câu theo mẫu 0: 2 cặp hỏi-đáp mỗi câu)
  ...(
    [
      {
        num: 1,
        cue: 'Phuong / Ly Son Island / boat',
        b1: ['Where does Phuong want to visit?'],
        b2: ['She wants to visit Ly Son Island.'],
        b3: ['How can she get to Ly Son Island?'],
        b4: ['She can get there by boat.'],
        vi: 'Where does Phuong want to visit? → She wants to visit Ly Son Island. How can she get to Ly Son Island? → She can get there by boat.',
      },
      {
        num: 2,
        cue: 'Peter / Ngoc Son Temple / bicycle',
        b1: ['Where does Peter want to visit?'],
        b2: ['He wants to visit Ngoc Son Temple.'],
        b3: ['How can he get to Ngoc Son Temple?'],
        b4: ['He can get there by bicycle.'],
        vi: 'Where does Peter want to visit? → He wants to visit Ngoc Son Temple. How can he get to Ngoc Son Temple? → He can get there by bicycle.',
      },
      {
        num: 3,
        cue: 'Linda / Hyde Park / bus',
        b1: ['Where does Linda want to visit?'],
        b2: ['She wants to visit Hyde Park.'],
        b3: ['How can she get to Hyde Park?'],
        b4: ['She can get there by bus.'],
        vi: 'Where does Linda want to visit? → She wants to visit Hyde Park. How can she get to Hyde Park? → She can get there by bus.',
      },
      {
        num: 4,
        cue: 'Trang / Bangkok / plane',
        b1: ['Where does Trang want to visit?'],
        b2: ['She wants to visit Bangkok.'],
        b3: ['How can she get to Bangkok?'],
        b4: ['She can get there by plane.'],
        vi: 'Where does Trang want to visit? → She wants to visit Bangkok. How can she get to Bangkok? → She can get there by plane.',
      },
      {
        num: 5,
        cue: 'Tuan / Cat Ba Island / ferry',
        b1: ['Where does Tuan want to visit?'],
        b2: ['He wants to visit Cat Ba Island.'],
        b3: ['How can he get to Cat Ba Island?'],
        b4: ['He can get there by ferry.'],
        vi: 'Where does Tuan want to visit? → He wants to visit Cat Ba Island. How can he get to Cat Ba Island? → He can get there by ferry.',
      },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u18-ex16-${it.num}`,
      unitId: 'g5-unit-18',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ex.16 (Guided Dialogue Writing)',
      page: 110,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết 2 cặp hỏi – đáp theo mẫu 0 (Lucy / Big Ben / taxi → Where does Lucy want to visit? ⇒ She wants to visit Big Ben. How can she get to Big Ben? ⇒ She can get there by taxi.).',
      questionText: `Từ gợi ý: ${it.cue}`,
      segments: ['Q1: ', '\nA1: ', '\nQ2: ', '\nA2: ', ''],
      blanks: [
        { answers: [...it.b1] },
        { answers: [...it.b2] },
        { answers: [...it.b3] },
        { answers: [...it.b4] },
      ],
      grammarPoint: 'Guided Q&A – Destinations & Transport',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // PHONICS STUDIO BONUS (Unit 17 & Unit 18 — Odd Sound & Word Stress)
  // =========================================================================
  wbMcq({
    id: 'g5-lcs2-u17-ph-1',
    unitId: 'g5-unit-17',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Ngữ âm (Odd Sound)',
    page: 86,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['cr**ow**', 'sn**ow**', 'sl**ow**', 'h**ow**'],
    correctIndex: 3,
    grammarPoint: 'Diphthong /əʊ/ vs /aʊ/ (ow)',
    explanationVi: 'how phát âm /aʊ/; crow, snow, slow phát âm /əʊ/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u17-ph-2',
    unitId: 'g5-unit-17',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 17 · Trọng âm từ (Word Stress)',
    page: 86,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['tortoise', 'character', 'prefer', 'grasshopper'],
    correctIndex: 2,
    grammarPoint: 'Word Stress (Unit 17 Vocabulary)',
    explanationVi: "pre'fer nhấn âm 2; 'tortoise, 'character, 'grasshopper nhấn âm 1.",
  }),
  wbMcq({
    id: 'g5-lcs2-u18-ph-1',
    unitId: 'g5-unit-18',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Ngữ âm (Odd Sound)',
    page: 101,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['b**u**s', 's**u**bway', 'm**u**seum', 's**u**nset'],
    correctIndex: 2,
    grammarPoint: 'Vowel /juː/ vs /ʌ/ (u)',
    explanationVi: 'museum phát âm /juː/; bus, subway, sunset phát âm /ʌ/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u18-ph-2',
    unitId: 'g5-unit-18',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 18 · Trọng âm từ (Word Stress)',
    page: 101,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['pagoda', 'bicycle', 'opera', 'ferry'],
    correctIndex: 0,
    grammarPoint: 'Word Stress (Unit 18 Vocabulary)',
    explanationVi: "pa'goda nhấn âm 2; 'bicycle, 'opera, 'ferry nhấn âm 1.",
  }),
];

export const G5_INTENSIVE_HK2_U17_U18_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
