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
    id: 'g5-lcs2-u13-p1',
    title: 'Unit 13 (Luyện chuyên sâu) – Ex.10 & Ex.11: Hoai’s Mid-Autumn Festival Letter',
    page: 39,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u13-mid-autumn.svg',
    content:
      "Dear Kien,\nHow are you? Our Mid-Autumn (1) [Festival] will be next Saturday. My family will have a party at our home on that day. Will you (2) [come] to my party? The party will (3) [have] chips, pizzas, and vegetables. There'll (4) [be] orange juice, lemonade, and milk tea too. In the evening, we'll watch the moon and play interesting (5) [games] such as Charades and Bingo. It'll be so much fun! I (6) [hope] you'll come! Please write to me soon!\nHoai",
  }),
  wbPassage({
    id: 'g5-lcs2-u13-p1-cloze',
    title: 'Unit 13 (Luyện chuyên sâu) – Ex.10 (Cloze Text): Hoai’s Letter',
    page: 39,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u13-mid-autumn.svg',
    content:
      "Dear Kien,\nHow are you? Our Mid-Autumn (1) _______ will be next Saturday. My family will have a party at our home on that day. Will you (2) _______ to my party? The party will (3) _______ chips, pizzas, and vegetables. There'll (4) _______ orange juice, lemonade, and milk tea too. In the evening, we'll watch the moon and play interesting (5) _______ such as Charades and Bingo. It'll be so much fun! I (6) _______ you'll come! Please write to me soon!\nHoai",
  }),
  wbPassage({
    id: 'g5-lcs2-u14-p1-cloze',
    title: 'Unit 14 (Luyện chuyên sâu) – Ex.10 (Cloze Text): Tom and Linda’s Healthy Lifestyle',
    page: 51,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u14-morning-exercise.svg',
    content:
      'There are many ways to have a healthy (1) _______. For example, my friend Tom is a super healthy kid. He does morning (2) _______ every day and plays sports regularly. On Monday and Thursday, Tom (3) _______ badminton with his brother. At the weekend, he (4) _______ with his classmates. My sister Linda is also very healthy. She eats a lot of (5) _______ and drinks juice daily. She also enjoys (6) _______ yoga in her free time.',
  }),
  wbPassage({
    id: 'g5-lcs2-u14-p1',
    title: 'Unit 14 (Luyện chuyên sâu) – Ex.11: Tom and Linda’s Healthy Lifestyle',
    page: 51,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u14-morning-exercise.svg',
    content:
      'There are many ways to have a healthy lifestyle. For example, my friend Tom is a super healthy kid. He does morning exercise every day and plays sports regularly. On Monday and Thursday, Tom plays badminton with his brother. At the weekend, he swims with his classmates. My sister Linda is also very healthy. She eats a lot of vegetables and drinks juice daily. She also enjoys doing yoga in her free time.',
  }),
];

export const G5_INTENSIVE_HK2_U13_U14_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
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
  // UNIT 13: OUR SPECIAL DAYS (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 34–42)
  // =========================================================================

  // Exercise 1 (tr. 34): Mark the sentence stress (') on the words (6 câu)
  ...(
    [
      {
        num: 1,
        sentence: 'What food will you have at the party?',
        targets: ['What', 'food', 'have', 'party'],
        vi: "Đáp án: 'What 'food will you 'have at the 'party?",
      },
      {
        num: 2,
        sentence: 'What drinks will we have at the birthday party?',
        targets: ['What', 'drinks', 'have', 'birthday', 'party'],
        vi: "Đáp án: 'What 'drinks will we 'have at the 'birthday 'party?",
      },
      {
        num: 3,
        sentence: 'What food will they eat at the festival?',
        targets: ['What', 'food', 'eat', 'festival'],
        vi: "Đáp án: 'What 'food will they 'eat at the 'festival?",
      },
      {
        num: 4,
        sentence: 'What will he do at the festival?',
        targets: ['What', 'do', 'festival'],
        vi: "Đáp án: 'What will he 'do at the 'festival?",
      },
      {
        num: 5,
        sentence: 'What drinks will she have at the party?',
        targets: ['What', 'drinks', 'have', 'party'],
        vi: "Đáp án: 'What 'drinks will she 'have at the 'party?",
      },
      {
        num: 6,
        sentence: 'What will you do at their party?',
        targets: ['What', 'do', 'party'],
        vi: "Đáp án: 'What will you 'do at their 'party?",
      },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u13-ex1-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.1 (Sentence Stress)',
      page: 34,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Đánh dấu trọng âm câu (') bằng cách nhấn chọn các từ mang trọng âm trong câu.",
      questionText: `Mark the sentence stress: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhấn trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress & Rhythm (Trọng âm câu Unit 13)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 34–35): Underline one more stressed word in the following sentences (6 câu)
  ...(
    [
      { num: 1, page: 34, given: 'What, have, party', sentence: 'What drinks will they have at the party?', target: 'drinks', vi: 'Đã gạch sẵn What, have, party → từ mang trọng âm còn lại cần chọn là: drinks.' },
      { num: 2, page: 34, given: 'do, festival', sentence: 'What will she do at their festival?', target: 'What', vi: 'Đã gạch sẵn do, festival → từ mang trọng âm còn lại là: What.' },
      { num: 3, page: 35, given: 'What, food, festival', sentence: 'What food will we eat at the festival?', target: 'eat', vi: 'Đã gạch sẵn What, food, festival → động từ chính mang trọng âm còn lại là: eat.' },
      { num: 4, page: 35, given: 'What, food, have', sentence: 'What food will they have at the party?', target: 'party', vi: 'Đã gạch sẵn What, food, have → danh từ mang trọng âm còn lại là: party.' },
      { num: 5, page: 35, given: 'students, festival', sentence: 'What will the students do at the festival?', target: 'What', vi: 'Đáp án chuẩn tr. 142: chọn thêm từ để hỏi What (đã gạch sẵn students, festival).' },
      { num: 6, page: 35, given: 'What, do', sentence: 'What will you do at the party?', target: 'party', vi: 'Đã gạch sẵn What, do → danh từ mang trọng âm còn lại là: party.' },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u13-ex2-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.2 (One More Stressed Word)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: `Các từ đã gạch sẵn trọng âm: (${it.given}). Nhấn chọn THÊM 1 TỪ mang trọng âm câu còn thiếu.`,
      questionText: `Underline ONE MORE stressed word (đã có: ${it.given}): "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: '1 từ nhấn trọng âm còn thiếu',
      targetWords: [it.target],
      grammarPoint: 'Sentence Stress Identification',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 35): Look at the pictures and complete the words with the missing letters (8 tranh)
  ...(
    [
      { num: 1, tpl: '_u_t_r', ans: 'guitar', img: '/assets/g5-intensive-hk2/u13-guitar.svg', vi: 'guitar (đàn ghi-ta).' },
      { num: 2, tpl: '_a_mi_ton', ans: 'badminton', img: '/assets/g5-intensive-hk2/u13-badminton.svg', vi: 'badminton (cầu lông).' },
      { num: 3, tpl: 'veg_t_b_es', ans: 'vegetables', img: '/assets/g5-intensive-hk2/u13-vegetables.svg', vi: 'vegetables (rau củ).' },
      { num: 4, tpl: 'l_m_na_e', ans: 'lemonade', img: '/assets/g5-intensive-hk2/u13-lemonade.svg', vi: 'lemonade (nước chanh).' },
      { num: 5, tpl: 'm___', ans: 'menu', img: '/assets/g5-intensive-hk2/u13-menu.svg', vi: 'menu (thực đơn).' },
      { num: 6, tpl: '__o_ts', ans: 'sports', img: '/assets/g5-intensive-hk2/u13-sports.svg', vi: 'sports (thể thao).' },
      { num: 7, tpl: 'd___e', ans: 'dance', img: '/assets/g5-intensive-hk2/u13-dance.svg', vi: 'dance (nhảy múa).' },
      { num: 8, tpl: 'cha___es', ans: 'charades', img: '/assets/g5-intensive-hk2/u13-charades.svg', vi: 'charades (trò chơi đoán chữ qua hành động).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs2-u13-ex3-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.3 (Missing Letters)',
      page: 35,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Look at the picture and complete: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      grammarPoint: 'Unit 13 Special Days Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 35): Complete the sentences with the words you've found in exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: 'Lisa loves music, and she often plays the ___ in her free time.', ans: 'guitar', vi: 'play the guitar = chơi đàn ghi-ta.' },
      { num: 2, q: 'We should do exercise regularly and eat a lot of ___.', ans: 'vegetables', vi: 'eat a lot of vegetables = ăn nhiều rau củ.' },
      { num: 3, q: 'At the birthday party, Mark will ___ and sing a song.', ans: 'dance', vi: 'dance and sing a song = nhảy múa và hát.' },
      { num: 4, q: 'I play many ___ such as football, basketball, and tennis.', ans: 'sports', vi: 'play many sports = chơi nhiều môn thể thao.' },
      { num: 5, q: 'They will drink ___ at the festival next week.', ans: 'lemonade', vi: 'drink lemonade = uống nước chanh.' },
      { num: 6, q: 'The party ___ has a lot of delicious food: chicken, pizzas, burgers.', ans: 'menu', vi: 'party menu = thực đơn bữa tiệc.' },
      { num: 7, q: 'Our students play a lot of exciting games in their free time such as Tic-tac-toe, Bingo, and ___.', ans: 'Charades', vi: 'Charades = trò chơi đố chữ bằng hành động.' },
      { num: 8, q: "My classmate's favourite sport is ___.", ans: 'badminton', vi: 'badminton = môn cầu lông.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u13-ex4-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.4 (Vocabulary in Context)',
      page: 35,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu bằng các từ đã tìm được ở Exercise 3.',
      questionText: it.q,
      wordBank: ['guitar', 'badminton', 'vegetables', 'lemonade', 'menu', 'sports', 'dance', 'Charades'],
      answers: [it.ans, it.ans.toLowerCase()],
      grammarPoint: 'Unit 13 Vocabulary in Context',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 35–36): Choose the odd one out (10 câu)
  ...(
    [
      { num: 1, page: 35, opts: ['chicken', 'rice', 'fish', 'drink'], ci: 3, vi: 'drink là đồ uống/động từ uống; chicken, rice, fish là đồ ăn.' },
      { num: 2, page: 35, opts: ['mango', 'grape', 'milk', 'banana'], ci: 2, vi: 'milk là đồ uống (sữa); mango, grape, banana là trái cây.' },
      { num: 3, page: 36, opts: ['sing', 'game', 'dance', 'play'], ci: 1, vi: 'game là danh từ; sing, dance, play là động từ.' },
      { num: 4, page: 36, opts: ['badminton', 'football', 'piano', 'tennis'], ci: 2, vi: 'piano là nhạc cụ; badminton, football, tennis là môn thể thao.' },
      { num: 5, page: 36, opts: ['Sports Day', "Teachers' Day", 'Birthday', 'Special'], ci: 3, vi: 'Special là tính từ; các phương án còn lại là tên ngày lễ/dịp đặc biệt.' },
      { num: 6, page: 36, opts: ['burger', 'juice', 'milk', 'tea'], ci: 0, vi: 'burger là đồ ăn; juice, milk, tea là đồ uống.' },
      { num: 7, page: 36, opts: ['cakes', 'sweets', 'chips', 'festivals'], ci: 3, vi: 'festivals (lễ hội) khác nhóm đồ ăn vặt (cakes, sweets, chips).' },
      { num: 8, page: 36, opts: ['fun', 'come', 'make', 'listen'], ci: 0, vi: 'fun là danh từ/tính từ; come, make, listen là động từ.' },
      { num: 9, page: 36, opts: ['day', 'soon', 'month', 'year'], ci: 1, vi: 'soon là trạng từ (sớm); day, month, year là đơn vị thời gian.' },
      { num: 10, page: 36, opts: ['milk tea', 'apple juice', 'menu', 'lemonade'], ci: 2, vi: 'menu (thực đơn) khác nhóm đồ uống (milk tea, apple juice, lemonade).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u13-ex5-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.5 (Odd One Out)',
      page: it.page,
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

  // Exercise 6 (tr. 36–37): Look at the pictures and complete the sentences (8 tranh)
  ...(
    [
      {
        num: 1,
        page: 36,
        img: '/assets/g5-intensive-hk2/u13-burgers-juice.svg',
        q: '– What food will you have at the party?\n– ___ (burgers)',
        ans: ['I will have burgers.', 'We will have burgers.', "I'll have burgers.", "We'll have burgers."],
        vi: 'Đáp án: I / We will have burgers.',
      },
      {
        num: 2,
        page: 36,
        img: '/assets/g5-intensive-hk2/u13-milk-tea.svg',
        q: '– What drinks will Ms. Ly have at the festival?\n– ___ (milk tea)',
        ans: ['She will have milk tea.', "She'll have milk tea."],
        vi: 'Đáp án: She will have milk tea.',
      },
      {
        num: 3,
        page: 36,
        img: '/assets/g5-intensive-hk2/u13-badminton.svg',
        q: '– What will they do on Sports Day?\n– ___ (badminton)',
        ans: ['They will play badminton.', "They'll play badminton."],
        vi: 'Đáp án: They will play badminton.',
      },
      {
        num: 4,
        page: 36,
        img: '/assets/g5-intensive-hk2/u13-piano.svg',
        q: "– What will she do on Teachers' Day?\n– ___ (piano)",
        ans: ['She will play the piano.', "She'll play the piano."],
        vi: 'Đáp án: She will play the piano.',
      },
      {
        num: 5,
        page: 36,
        img: '/assets/g5-intensive-hk2/u13-pizza-chips.svg',
        q: '– What food will he have at the party?\n– ___ (pizzas)',
        ans: ['He will have pizzas.', "He'll have pizzas."],
        vi: 'Đáp án: He will have pizzas.',
      },
      {
        num: 6,
        page: 37,
        img: '/assets/g5-intensive-hk2/u13-childrens-day.svg',
        q: '– What will your students do on ___?\n– They will have delicious fruits.',
        ans: ["Children's Day", 'Childrens Day'],
        vi: "Tranh Happy Children's Day -> điền Children's Day.",
      },
      {
        num: 7,
        page: 37,
        img: '/assets/g5-intensive-hk2/u13-teachers-day.svg',
        q: '– What will you do on ___?\n– I will sing and dance.',
        ans: ["Teachers' Day", "Teacher's Day", 'Teachers Day'],
        vi: "Tranh Teachers' Day -> điền Teachers' Day.",
      },
      {
        num: 8,
        page: 37,
        img: '/assets/g5-intensive-hk2/u13-grape-juice.svg',
        q: '– What drinks will he have at the party?\n– ___ (grape juice)',
        ans: ['He will have grape juice.', "He'll have grape juice."],
        vi: 'Đáp án: He will have grape juice.',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u13-ex6-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.6 (Picture Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và từ gợi ý để hoàn thành câu hỏi/câu trả lời.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Future Simple (will) – Party Food & Activities',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 37–38): Choose the correct option to complete the sentence (10 câu)
  ...(
    [
      { num: 1, page: 37, q: 'Will you come to my birthday party next Friday? – Yes, I ___.', opts: ['will', 'do', 'am', 'plant'], ci: 0, vi: 'Câu hỏi "Will you...?" -> trả lời "Yes, I will."' },
      { num: 2, page: 37, q: 'What ___ will John have? – He will have lemonade.', opts: ['drinks', 'food', 'clothes', 'fruits'], ci: 0, vi: 'lemonade là đồ uống -> What drinks...?' },
      { num: 3, page: 37, q: '___ I bring some fruits to the party? – Yes, please.', opts: ['Shall', 'Am', 'Does', 'Did'], ci: 0, vi: 'Câu đề nghị lịch sự: Shall I + V...?' },
      { num: 4, page: 37, q: "What food ___ we have at our class party? – We'll have fish and chips.", opts: ['do', 'are', 'will', 'can'], ci: 2, vi: 'Câu trả lời dùng "We’ll have" -> câu hỏi dùng "will".' },
      { num: 5, page: 37, q: 'What will your classmates ___ after the birthday party?', opts: ['doing', 'did', 'to do', 'do'], ci: 3, vi: 'Sau "will" dùng động từ nguyên thể -> do.' },
      { num: 6, page: 37, q: "___ will you eat at the festival? – I'll eat chicken and chips.", opts: ['When', 'How', 'What', 'Where'], ci: 2, vi: 'Hỏi ăn món gì -> What will you eat...?' },
      { num: 7, page: 37, q: "They'll ___ the piano and sing English songs next weekend.", opts: ['do', 'play', 'make', 'have'], ci: 1, vi: 'play the piano = chơi đàn piano.' },
      { num: 8, page: 38, q: 'What else ___ your sisters do next Saturday?', opts: ['do', 'does', 'will', 'are'], ci: 2, vi: 'Có "next Saturday" (tương lai) -> dùng will.' },
      { num: 9, page: 38, q: 'Will your friends ___ a party on their birthday?', opts: ['make', 'have', 'making', 'having'], ci: 1, vi: 'have a party = tổ chức tiệc; sau will dùng nguyên thể -> have.' },
      { num: 10, page: 38, q: 'I like eating fruits such as apples, bananas, oranges, and ___.', opts: ['mangoes', 'juice', 'pizzas', 'flowers'], ci: 0, vi: 'mangoes (xoài) thuộc nhóm trái cây (fruits).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u13-ex7-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.7 (Grammar MCQ)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Future Simple & Special Days Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 38): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u13-ex8-1',
    unitId: 'g5-unit-13',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.8 (Conversation Cloze)',
    page: 38,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Mary và Rose.',
    questionText: 'Complete the conversation between Mary and Rose with the words in the box.',
    segments: [
      'Mary: Hi, Rose. Sports Day is coming. Are you excited?\nRose: Yes, I love Sports Day. What will you do (1) ',
      " this special day?\nMary: I'll play (2) ",
      " with my classmates. What about you?\nRose: I think I'll play football with my (3) ",
      '. Our school will also have a (4) ',
      ' in the playground.\nMary: That sounds nice! What food will we have (5) ',
      " the party?\nRose: We'll have pizzas, (6) ",
      ", and chicken. For drinks, we'll also have milk tea, juice, and milk.\nMary: Amazing!",
    ],
    blanks: [
      { answers: ['on'] },
      { answers: ['badminton'] },
      { answers: ['friends'] },
      { answers: ['party'] },
      { answers: ['at'] },
      { answers: ['burgers'] },
    ],
    wordBank: ['on', 'burgers', 'party', 'badminton', 'friends', 'at'],
    grammarPoint: 'Prepositions (on / at) & Sports Day Vocabulary',
    explanationVi: '(1) on this special day; (2) play badminton; (3) with my friends; (4) have a party; (5) at the party; (6) pizzas, burgers, and chicken.',
  }),

  // Exercise 9 (tr. 38): Match the sentences in column A with column B (8 cặp)
  wbMatch({
    id: 'g5-lcs2-u13-ex9-1',
    unitId: 'g5-unit-13',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.9 (Q&A Matching)',
    page: 38,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. When is his birthday?', rightLetter: 'E', rightText: "It's on Saturday." },
      { leftText: '2. Where is the party?', rightLetter: 'H', rightText: "It's at Mary's house." },
      { leftText: '3. What food will we have at the party?', rightLetter: 'G', rightText: "We'll have pizzas and chicken." },
      { leftText: '4. What will they do after the festival?', rightLetter: 'B', rightText: "They'll play Bingo and Tic-tac-toe." },
      { leftText: '5. Shall I bring some sweets and candies?', rightLetter: 'D', rightText: 'Yes, please!' },
      { leftText: '6. What will he do at the party?', rightLetter: 'C', rightText: "He'll play the piano." },
      { leftText: '7. What drinks will we have at the party?', rightLetter: 'A', rightText: "We'll have juice and milk tea." },
      { leftText: '8. Will you come to my party next Sunday?', rightLetter: 'F', rightText: 'Yes, I will. Thanks!' },
    ],
    grammarPoint: 'Special Days Q&A',
    explanationVi: 'Đáp án chuẩn tr. 143: 1-E, 2-H, 3-G, 4-B, 5-D, 6-C, 7-A, 8-F.',
  }),

  // Exercise 10 (tr. 39): Complete the text with the correct options (6 câu MCQ đọc hiểu điền từ)
  ...(
    [
      { num: 1, q: 'Blank (1): Our Mid-Autumn (1) ___ will be next Saturday.', opts: ['Festival', 'Birthday', 'Menu', 'Special'], ci: 0, vi: 'Mid-Autumn Festival = Tết Trung thu.' },
      { num: 2, q: 'Blank (2): Will you (2) ___ to my party?', opts: ['take', 'come', 'visit', 'play'], ci: 1, vi: 'come to my party = đến dự tiệc của tôi.' },
      { num: 3, q: 'Blank (3): The party will (3) ___ chips, pizzas, and vegetables.', opts: ['buy', 'do', 'have', 'stay'], ci: 2, vi: 'The party will have... = Bữa tiệc sẽ có...' },
      { num: 4, q: "Blank (4): There'll (4) ___ orange juice, lemonade, and milk tea too.", opts: ['is', 'are', 'have', 'be'], ci: 3, vi: "Sau There'll (There will) + be nguyên thể -> be." },
      { num: 5, q: "Blank (5): In the evening, we'll watch the moon and play interesting (5) ___ such as Charades and Bingo.", opts: ['clothes', 'drinks', 'parties', 'games'], ci: 3, vi: 'play interesting games (Charades, Bingo).' },
      { num: 6, q: "Blank (6): I (6) ___ you'll come! Please write to me soon!", opts: ['hope', 'have', 'should', 'can'], ci: 0, vi: "I hope you'll come = Tôi hy vọng bạn sẽ đến." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u13-ex10-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'reading',
      passageId: 'g5-lcs2-u13-p1-cloze',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.10 (Cloze Reading)',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lá thư của Hoài và chọn đáp án đúng điền vào từng chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Cloze – Mid-Autumn Festival',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 39): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, q: 'Where will the party be?', ans: ["It'll be at Hoai's home.", "It will be at Hoai's home.", "At Hoai's home."], vi: "Đáp án: It'll be at Hoai's home." },
      { num: 2, q: 'What food will Hoai have at the party?', ans: ["She'll have chips, pizzas, and vegetables.", 'She will have chips, pizzas, and vegetables.', 'Chips, pizzas, and vegetables.'], vi: "Đáp án: She'll have chips, pizzas, and vegetables." },
      { num: 3, q: 'Will the party have vegetables?', ans: ['Yes, it will.'], vi: 'Đáp án: Yes, it will.' },
      { num: 4, q: 'Will the party have milk?', ans: ["No, it won't.", 'No, it will not.'], vi: "Đáp án: No, it won't. (Bữa tiệc có orange juice, lemonade và milk tea — không có sữa tươi milk)." },
      { num: 5, q: 'What will Hoai do in the evening?', ans: ["She'll watch the moon and play interesting games.", 'She will watch the moon and play interesting games.', "She'll watch the moon and play interesting games such as Charades and Bingo."], vi: "Đáp án: She'll watch the moon and play interesting games." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u13-ex11-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'reading',
      passageId: 'g5-lcs2-u13-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.11 (Reading Q&A)',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc lại lá thư ở Ex.10 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Comprehension – Future Simple',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 40): Read and write the correct special day (5 câu)
  ...(
    [
      {
        num: 1,
        q: '"Last year, I was only 8 years old. On this day, I turn 9 years old. A lot of my friends come to my party. At the party, we eat a big cake. My parents also buy me many toys." → Special day: ___',
        ans: 'Birthday',
        vi: 'turn 9 years old + big cake + toys -> Birthday.',
      },
      {
        num: 2,
        q: '"On this day, my classmate and I play many exciting sports. Lisa and Mina play badminton in the playground. Tim and I play football. We also play basketball and tennis." → Special day: ___',
        ans: 'Sports Day',
        vi: 'play sports (badminton, football, basketball, tennis) -> Sports Day.',
      },
      {
        num: 3,
        q: '"On this day, my class says thank you to our teachers. We give them postcards and gifts too. We dance and sing a song to our teachers and have a party in our classroom." → Special day: ___',
        ans: "Teachers' Day",
        vi: "say thank you to our teachers -> Teachers' Day.",
      },
      {
        num: 4,
        q: '"On this day, I eat delicious mooncakes. In the evening, my family and I look at the full moon in the sky. We chat and have so much fun." → Special day: ___',
        ans: 'Mid-Autumn Festival',
        vi: 'mooncakes + full moon -> Mid-Autumn Festival.',
      },
      {
        num: 5,
        q: '"On this day, my brothers and I play many games, do fun things, and have so much fun. Our parents give us many presents too. We love being children." → Special day: ___',
        ans: "Children's Day",
        vi: "We love being children -> Children's Day.",
      },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u13-ex12-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.12 (Reading Special Days)',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc mô tả hoạt động và chọn đúng tên ngày lễ / dịp đặc biệt.',
      questionText: it.q,
      wordBank: ["Children's Day", "Teachers' Day", 'Birthday', 'Sports Day', 'Mid-Autumn Festival'],
      answers: [it.ans],
      grammarPoint: 'Reading Clues – Special Days',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 40): Read and number the sentences in the correct order (7 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u13-ex13-1',
    unitId: 'g5-unit-13',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.13 (Dialogue Order)',
    page: 40,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại giữa Tâm và Mai theo đúng thứ tự từ 1 đến 7 (Câu 1 là C).',
    questionText: 'Nối số thứ tự (1 → 7) với đúng lời thoại A–G.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'C', rightText: "Tam: Hello, Mai. Does your country have Teachers' Day?" },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: "Mai: Yes, we do. It's on Saturday." },
      { leftText: 'Thứ tự 3', rightLetter: 'G', rightText: 'Tam: Nice! What will you do on that day?' },
      { leftText: 'Thứ tự 4', rightLetter: 'A', rightText: "Mai: I think we'll have a party with delicious food and drinks." },
      { leftText: 'Thứ tự 5', rightLetter: 'D', rightText: 'Tam: What drinks will you have at the party?' },
      { leftText: 'Thứ tự 6', rightLetter: 'B', rightText: "Mai: I'll have grape juice, milk tea, and orange juice." },
      { leftText: 'Thứ tự 7 (kết thúc)', rightLetter: 'F', rightText: "Tam: Amazing. I hope you'll have so much fun!" },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 143: 1.C → 2.E → 3.G → 4.A → 5.D → 6.B → 7.F.',
  }),

  // Exercise 14 (tr. 40–41): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-1',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 40,
    num: 1,
    sourceDocument: SRC,
    sentence: "They will play a piano on Children's Day.",
    wrongToken: 'a',
    replacements: ['the'],
    correctedSentence: "They will play the piano on Children's Day.",
    explanationVi: 'Trước tên nhạc cụ dùng mạo từ "the" -> play the piano.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-2',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 40,
    num: 2,
    sourceDocument: SRC,
    sentence: 'What food will you have at the party birthday?',
    wrongToken: 'party',
    customTokens: ['What', 'food', 'will', 'you', 'have', 'at', 'the', 'party birthday?'],
    wrongTokenIndexOverride: 7,
    replacements: ['birthday party', 'birthday party?'],
    correctedSentence: 'What food will you have at the birthday party?',
    explanationVi: 'Trật tự danh từ ghép đúng là "birthday party" (tiệc sinh nhật).',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-3',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 3,
    sourceDocument: SRC,
    sentence: 'What will your sister to do after the festival?',
    wrongToken: 'to',
    customTokens: ['What', 'will', 'your', 'sister', 'to do', 'after', 'the', 'festival?'],
    wrongTokenIndexOverride: 4,
    replacements: ['do'],
    correctedSentence: 'What will your sister do after the festival?',
    explanationVi: 'Sau "will" dùng động từ nguyên thể không có "to" -> to do → do.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-4',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 4,
    sourceDocument: SRC,
    sentence: "She'll dance and sing many songs on the Mid-Autumn Festival.",
    wrongToken: 'on',
    replacements: ['at'],
    correctedSentence: "She'll dance and sing many songs at the Mid-Autumn Festival.",
    explanationVi: 'Trước tên lễ hội (Mid-Autumn Festival) dùng giới từ "at" -> on → at.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-5',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 5,
    sourceDocument: SRC,
    sentence: "We'll having fruit juice and milk tea at the party.",
    wrongToken: 'having',
    replacements: ['have'],
    correctedSentence: "We'll have fruit juice and milk tea at the party.",
    explanationVi: 'Sau "We’ll (will)" dùng động từ nguyên thể -> having → have.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-6',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 6,
    sourceDocument: SRC,
    sentence: "He'll listen music and play games at the festival.",
    wrongToken: 'listen',
    customTokens: ["He'll", 'listen music', 'and', 'play', 'games', 'at', 'the', 'festival.'],
    wrongTokenIndexOverride: 1,
    replacements: ['listen to music'],
    correctedSentence: "He'll listen to music and play games at the festival.",
    explanationVi: 'Cụm cố định: listen to music -> listen music → listen to music.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-7',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 7,
    sourceDocument: SRC,
    sentence: "I hope you'll coming to my party next week.",
    wrongToken: 'coming',
    replacements: ['come'],
    correctedSentence: "I hope you'll come to my party next week.",
    explanationVi: 'Sau "you’ll (will)" dùng động từ nguyên thể -> coming → come.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-8',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 8,
    sourceDocument: SRC,
    sentence: 'There will burgers, chips, and orange juice.',
    wrongToken: 'will',
    replacements: ['will be'],
    correctedSentence: 'There will be burgers, chips, and orange juice.',
    explanationVi: 'Cấu trúc "sẽ có": There will be + N -> will → will be.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-9',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 9,
    sourceDocument: SRC,
    sentence: 'What drinks we will have at the festival?',
    wrongToken: 'we',
    customTokens: ['What', 'drinks', 'we will', 'have', 'at', 'the', 'festival?'],
    wrongTokenIndexOverride: 2,
    replacements: ['will we'],
    correctedSentence: 'What drinks will we have at the festival?',
    explanationVi: 'Câu hỏi phải đảo trợ động từ "will" lên trước chủ ngữ -> we will → will we.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u13-ex14-10',
    unitId: 'g5-unit-13',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.14 (Error Correction)',
    page: 41,
    num: 10,
    sourceDocument: SRC,
    sentence: 'The party will at my home at 99 Quang Trung Street.',
    wrongToken: 'will',
    replacements: ['will be'],
    correctedSentence: 'The party will be at my home at 99 Quang Trung Street.',
    explanationVi: 'Thiếu động từ to be sau "will" -> will → will be.',
  }),

  // Exercise 15 (tr. 41–42): Look at the table then write questions and answers about activities on special days (câu 2–8)
  ...(
    [
      {
        num: 2,
        name: 'Your teachers',
        act: 'play badminton',
        day: 'Sports Day',
        qAns: ['What will your teachers do on Sports Day?'],
        aAns: ["They'll play badminton.", 'They will play badminton.'],
        vi: "What will your teachers do on Sports Day? – They'll play badminton.",
      },
      {
        num: 3,
        name: 'Long',
        act: 'dance and play games',
        day: "Children's Day",
        qAns: ["What will Long do on Children's Day?"],
        aAns: ["He'll dance and play games.", 'He will dance and play games.'],
        vi: "What will Long do on Children's Day? – He'll dance and play games.",
      },
      {
        num: 4,
        name: 'His sisters',
        act: 'play the piano',
        day: 'Mid-Autumn Festival',
        qAns: ['What will his sisters do at the Mid-Autumn Festival?', 'What will his sisters do at Mid-Autumn Festival?'],
        aAns: ["They'll play the piano.", 'They will play the piano.'],
        vi: "What will his sisters do at the Mid-Autumn Festival? – They'll play the piano.",
      },
      {
        num: 5,
        name: 'Ly',
        act: 'have a party',
        day: "Children's Day",
        qAns: ["What will Ly do on Children's Day?"],
        aAns: ["She'll have a party.", 'She will have a party.'],
        vi: "What will Ly do on Children's Day? – She'll have a party.",
      },
      {
        num: 6,
        name: 'Lien and Linh',
        act: 'sing an English song',
        day: "Teachers' Day",
        qAns: ["What will Lien and Linh do on Teachers' Day?"],
        aAns: ["They'll sing an English song.", 'They will sing an English song.'],
        vi: "What will Lien and Linh do on Teachers' Day? – They'll sing an English song.",
      },
      {
        num: 7,
        name: 'Lucy',
        act: 'have fruit juice',
        day: 'her birthday',
        qAns: ['What will Lucy do on her birthday?'],
        aAns: ["She'll have fruit juice.", 'She will have fruit juice.'],
        vi: "What will Lucy do on her birthday? – She'll have fruit juice.",
      },
      {
        num: 8,
        name: 'Their friends',
        act: 'eat mangoes and grapes',
        day: 'Sports Day',
        qAns: ['What will their friends do on Sports Day?'],
        aAns: ["They'll eat mangoes and grapes.", 'They will eat mangoes and grapes.'],
        vi: "What will their friends do on Sports Day? – They'll eat mangoes and grapes.",
      },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u13-ex15-${it.num}`,
      unitId: 'g5-unit-13',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ex.15 (Table Q&A Writing)',
      page: 42,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Dựa vào bảng thông tin (Mẫu 1: Minh / have pizzas and burgers / Teachers' Day → What will Minh do on Teachers' Day? – He'll have pizzas and burgers.), viết câu hỏi và câu trả lời.",
      questionText: `Name: ${it.name} | Activities: ${it.act} | Special Day: ${it.day}`,
      segments: ['Question: ', '\nAnswer: ', ''],
      blanks: [{ answers: [...it.qAns] }, { answers: [...it.aAns] }],
      grammarPoint: 'Writing Future Simple Q&A',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 14: STAYING HEALTHY (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 45–55)
  // =========================================================================

  // Exercise 1 (tr. 45–46): Mark the sentence stress (') on the words (6 câu)
  ...(
    [
      { num: 1, page: 45, sentence: 'Does he eat a lot of mangoes?', targets: ['eat', 'lot', 'mangoes'], vi: "Đáp án: Does he 'eat a 'lot of 'mangoes?" },
      { num: 2, page: 45, sentence: 'Is your sister a strong swimmer?', targets: ['sister', 'strong', 'swimmer'], vi: "Đáp án: Is your 'sister a 'strong 'swimmer?" },
      { num: 3, page: 45, sentence: 'Does your sister swim once a week?', targets: ['sister', 'swim', 'once', 'week'], vi: "Đáp án: Does your 'sister 'swim 'once a 'week?" },
      { num: 4, page: 45, sentence: 'Did she have bread and juice?', targets: ['have', 'bread', 'juice'], vi: "Đáp án: Did she 'have 'bread and 'juice?" },
      { num: 5, page: 46, sentence: 'Will your brother eat fish and chips?', targets: ['brother', 'eat', 'fish', 'chips'], vi: "Đáp án: Will your 'brother 'eat 'fish and 'chips?" },
      { num: 6, page: 46, sentence: 'Is your uncle a good teacher?', targets: ['uncle', 'good', 'teacher'], vi: "Đáp án: Is your 'uncle a 'good 'teacher?" },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u14-ex1-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.1 (Sentence Stress)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: "Đánh dấu trọng âm câu (') bằng cách nhấn chọn các từ mang trọng âm trong câu.",
      questionText: `Mark the sentence stress: "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: 'Từ nhấn trọng âm câu (Sentence Stress)',
      targetWords: [...it.targets],
      grammarPoint: 'Sentence Stress & Rhythm (Trọng âm câu Unit 14)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 46): Underline one more stressed word in the following sentences (6 câu)
  ...(
    [
      { num: 1, given: 'drink, lemonade', sentence: 'Do they drink a lot of lemonade?', target: 'lot', vi: 'Đã gạch sẵn drink, lemonade → chọn thêm từ mang trọng âm: lot.' },
      { num: 2, given: 'great, student', sentence: 'Is your classmate a great student?', target: 'classmate', vi: 'Đã gạch sẵn great, student → chọn thêm danh từ: classmate.' },
      { num: 3, given: 'exercise, twice', sentence: 'Does she exercise twice a week?', target: 'week', vi: 'Đã gạch sẵn exercise, twice → chọn thêm danh từ: week.' },
      { num: 4, given: 'teacher, eat, vegetables', sentence: 'Will your teacher eat burgers and vegetables?', target: 'burgers', vi: 'Đã gạch sẵn teacher, eat, vegetables → chọn thêm danh từ: burgers.' },
      { num: 5, given: 'eat, pizzas, salads', sentence: 'Did your mother eat pizzas and salads?', target: 'mother', vi: 'Đã gạch sẵn eat, pizzas, salads → chọn thêm danh từ: mother.' },
      { num: 6, given: 'friend, once, week', sentence: 'Does your friend dance once a week?', target: 'dance', vi: 'Đã gạch sẵn friend, once, week → chọn thêm động từ chính: dance.' },
    ] as const
  ).map((it) =>
    wbWordHighlight({
      id: `g5-lcs2-u14-ex2-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.2 (One More Stressed Word)',
      page: 46,
      num: it.num,
      sourceDocument: SRC,
      instruction: `Các từ đã gạch sẵn trọng âm: (${it.given}). Nhấn chọn THÊM 1 TỪ mang trọng âm câu còn thiếu.`,
      questionText: `Underline ONE MORE stressed word (đã có: ${it.given}): "${it.sentence}"`,
      sentence: it.sentence,
      targetLabel: '1 từ nhấn trọng âm còn thiếu',
      targetWords: [it.target],
      grammarPoint: 'Sentence Stress Identification',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 46–47): Look at the pictures and tick ✓ or cross ✗ (8 tranh)
  ...(
    [
      { num: 1, page: 46, label: 'drink fresh juice', img: '/assets/g5-intensive-hk2/u14-soda.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ bạn nhỏ uống nước ngọt có ga (cola), không phải nước ép tươi.' },
      { num: 2, page: 46, label: 'play badminton', img: '/assets/g5-intensive-hk2/u14-basketball.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ chơi bóng rổ (play basketball), không phải cầu lông.' },
      { num: 3, page: 46, label: 'do morning exercise', img: '/assets/g5-intensive-hk2/u14-morning-exercise.svg', ok: true, vi: 'Tick (✓) — Đúng tranh tập thể dục buổi sáng.' },
      { num: 4, page: 47, label: 'eat healthy food', img: '/assets/g5-intensive-hk2/u14-fast-food.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ đồ ăn nhanh (pizza, burger), không phải đồ ăn lành mạnh.' },
      { num: 5, page: 47, label: 'swim', img: '/assets/g5-intensive-hk2/u20-swimming.svg', ok: true, vi: 'Tick (✓) — Đúng tranh bơi lội (swim).' },
      { num: 6, page: 47, label: 'play sports', img: '/assets/g5-intensive-hk2/u14-video-games.svg', ok: false, vi: 'Cross (✗) — Tranh vẽ chơi điện tử (play video games), không phải chơi thể thao.' },
      { num: 7, page: 47, label: 'eat vegetables', img: '/assets/g5-intensive-hk2/u13-vegetables.svg', ok: true, vi: 'Tick (✓) — Đúng tranh ăn rau củ (eat vegetables).' },
      { num: 8, page: 47, label: 'do judo', img: '/assets/g5-intensive-hk2/u14-judo.svg', ok: true, vi: 'Tick (✓) — Đúng tranh tập võ judo (do judo).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u14-ex3-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.3 (Tick or Cross)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn ✓ (Đúng với cụm từ) hoặc ✗ (Sai với cụm từ).',
      questionText: `Cụm từ: "${it.label}" — Tranh minh họa có khớp không?`,
      options: ['✓ Tick', '✗ Cross'],
      correctIndex: it.ok ? 0 : 1,
      grammarPoint: 'Healthy Habits Vocabulary',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 47–48): Pick out a redundant letter to make the correct word (8 từ)
  ...(
    [
      { num: 1, page: 47, bad: 'healsthy', ans: 'healthy', extra: 's', vi: 'Bỏ chữ "s" thừa → healthy (khỏe mạnh).' },
      { num: 2, page: 47, bad: 'aesrobics', ans: 'aerobics', extra: 's', vi: 'Bỏ chữ "s" thứ nhất → aerobics (thể dục nhịp điệu).' },
      { num: 3, page: 48, bad: 'youga', ans: 'yoga', extra: 'u', vi: 'Bỏ chữ "u" thừa → yoga.' },
      { num: 4, page: 48, bad: 'vegettables', ans: 'vegetables', extra: 't', vi: 'Bỏ 1 chữ "t" thừa → vegetables (rau củ).' },
      { num: 5, page: 48, bad: 'swimmrer', ans: 'swimmer', extra: 'r', vi: 'Bỏ 1 chữ "r" thừa → swimmer (người bơi).' },
      { num: 6, page: 48, bad: 'exerxcise', ans: 'exercise', extra: 'x', vi: 'Bỏ chữ "x" thứ hai → exercise (tập thể dục).' },
      { num: 7, page: 48, bad: 'memeber', ans: 'member', extra: 'e', vi: 'Bỏ chữ "e" thừa → member (thành viên).' },
      { num: 8, page: 48, bad: 'lifevstyle', ans: 'lifestyle', extra: 'v', vi: 'Bỏ chữ "v" thừa → lifestyle (lối sống).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u14-ex4-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.4 (Redundant Letter)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Bỏ 1 chữ cái bị thừa và viết lại từ tiếng Anh đúng chính tả.',
      questionText: `${it.bad} → ___`,
      answers: [it.ans],
      grammarPoint: 'Unit 14 Spelling',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 48): Choose the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['water', 'juice', 'fresh', 'milk'], ci: 2, vi: 'fresh là tính từ (tươi); water, juice, milk là danh từ chỉ đồ uống.' },
      { num: 2, opts: ['healthy', 'swim', 'cycle', 'play'], ci: 0, vi: 'healthy là tính từ; swim, cycle, play là động từ.' },
      { num: 3, opts: ['football', 'basketball', 'badminton', 'sports'], ci: 3, vi: 'sports là danh từ chung (các môn thể thao); 3 từ còn lại là môn cụ thể.' },
      { num: 4, opts: ['strong', 'active', 'healthy', 'habit'], ci: 3, vi: 'habit là danh từ (thói quen); strong, active, healthy là tính từ.' },
      { num: 5, opts: ['apples', 'mangoes', 'sandwiches', 'bananas'], ci: 2, vi: 'sandwiches (bánh mì kẹp) khác nhóm trái cây (apples, mangoes, bananas).' },
      { num: 6, opts: ['lunch', 'dinner', 'breakfast', 'exercise'], ci: 3, vi: 'exercise (tập thể dục) khác nhóm các bữa ăn (lunch, dinner, breakfast).' },
      { num: 7, opts: ['day', 'once', 'week', 'year'], ci: 1, vi: 'once (một lần) khác nhóm đơn vị thời gian (day, week, year).' },
      { num: 8, opts: ['aerobics', 'regularly', 'judo', 'yoga'], ci: 1, vi: 'regularly là trạng từ tần suất; aerobics, judo, yoga là môn tập.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u14-ex5-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.5 (Odd One Out)',
      page: 48,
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

  // Exercise 6 (tr. 48–49): Look at the pictures and complete the sentences. Use the words in the brackets (8 tranh)
  ...(
    [
      { num: 1, page: 48, img: '/assets/g5-intensive-hk2/u20-swimming.svg', q: '– How does your brother stay healthy?\n– (regularly; swim) ___', ans: ['He swims regularly.'], vi: 'Đáp án: He swims regularly.' },
      { num: 2, page: 48, img: '/assets/g5-intensive-hk2/u14-yoga.svg', q: '– How does your mother stay healthy?\n– (every day; do yoga) ___', ans: ['She does yoga every day.'], vi: 'Đáp án: She does yoga every day.' },
      { num: 3, page: 48, img: '/assets/g5-intensive-hk2/u14-orange-juice.svg', q: '– How does he stay healthy?\n– (twice a week; drink orange juice) ___', ans: ['He drinks orange juice twice a week.'], vi: 'Đáp án: He drinks orange juice twice a week.' },
      { num: 4, page: 49, img: '/assets/g5-intensive-hk2/u14-morning-exercise.svg', q: '– How does your grandfather stay healthy?\n– (every day; do morning exercise) ___', ans: ['He does morning exercise every day.'], vi: 'Đáp án: He does morning exercise every day.' },
      { num: 5, page: 49, img: '/assets/g5-intensive-hk2/u13-badminton.svg', q: '– How does your classmate stay healthy?\n– (regularly; play badminton) ___', ans: ['She plays badminton regularly.', 'He plays badminton regularly.'], vi: 'Đáp án: She plays badminton regularly.' },
      { num: 6, page: 49, img: '/assets/g5-intensive-hk2/u14-football.svg', q: '– How does your cousin stay healthy?\n– (once a week; play football) ___', ans: ['He plays football once a week.'], vi: 'Đáp án: He plays football once a week.' },
      { num: 7, page: 49, img: '/assets/g5-intensive-hk2/u14-healthy-salad.svg', q: '– Does your friend eat healthy food?\n– (Yes) ___', ans: ['Yes, she does.', 'Yes, he does.'], vi: 'Đáp án: Yes, she does.' },
      { num: 8, page: 49, img: '/assets/g5-intensive-hk2/u14-basketball.svg', q: '– Does your sister play badminton?\n– (No) ___', ans: ["No, she doesn't.", 'No, she does not.'], vi: "Đáp án: No, she doesn't. (Tranh chơi bóng rổ)." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u14-ex6-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.6 (Picture Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và dùng từ gợi ý trong ngoặc để viết câu trả lời hoàn chỉnh.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Present Simple (3rd Person Singular) & Frequency',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 50): Choose the correct option to complete the sentence (10 câu)
  ...(
    [
      { num: 1, q: '___ does your brother stay healthy? – He drinks a lot of juice.', opts: ['What', 'When', 'How', 'Where'], ci: 2, vi: 'How does he stay healthy? = Anh ấy giữ sức khỏe như thế nào?' },
      { num: 2, q: '___ does your classmate drink grape juice? – Four times a week.', opts: ['How', 'What', 'How often', 'When'], ci: 2, vi: 'Trả lời tần suất (Four times a week) -> hỏi bằng How often.' },
      { num: 3, q: 'Does your father have a healthy lifestyle? – Yes, he ___.', opts: ['has', 'does', 'is', 'do'], ci: 1, vi: 'Câu hỏi "Does your father...?" -> trả lời "Yes, he does."' },
      { num: 4, q: 'My friend is a ___ of the aerobics club at our school.', opts: ['member', 'family', 'habit', 'lifestyle'], ci: 0, vi: 'a member of the club = thành viên của câu lạc bộ.' },
      { num: 5, q: '___ your cousin eat healthy food every day, Minh?', opts: ['Does', 'Is', 'Do', 'Are'], ci: 0, vi: 'Động từ thường "eat", chủ ngữ số ít "your cousin" -> Does.' },
      { num: 6, q: 'Tommy has a lot of healthy habits. He really ___ a great example for all of his friends.', opts: ['does', 'has', 'takes', 'sets'], ci: 3, vi: 'Cụm cố định: set a great example = làm tấm gương tốt.' },
      { num: 7, q: 'Her kids ___ judo with their friends twice a month.', opts: ['does', 'plays', 'do', 'play'], ci: 2, vi: 'do judo; chủ ngữ số nhiều "Her kids" -> do.' },
      { num: 8, q: 'How often does your mother do yoga? – She does yoga ___.', opts: ['regular', 'on Monday', 'once a week', 'at home'], ci: 2, vi: 'Trả lời câu hỏi How often -> cụm chỉ tần suất: once a week.' },
      { num: 9, q: 'Your friend swims very fast. He is a ___ swimmer.', opts: ['strong', 'weak', 'bad', 'active'], ci: 0, vi: 'a strong swimmer = vận động viên bơi giỏi/khỏe.' },
      { num: 10, q: 'How does Minh stay healthy? – He ___ morning exercise every day.', opts: ['goes', 'does', 'plays', 'has'], ci: 1, vi: 'do morning exercise -> chủ ngữ He chia là does.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u14-ex7-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.7 (Grammar MCQ)',
      page: 50,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Present Simple & Healthy Lifestyle Collocations',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 50–51): Complete the conversation with the words in the box (8 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u14-ex8-1',
    unitId: 'g5-unit-14',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.8 (Conversation Cloze)',
    page: 50,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Matt và Liz.',
    questionText: 'Complete the conversation between Matt and Liz with the words in the box.',
    segments: [
      'Matt: Hey, you look really healthy and (1) ',
      '. How do you do it?\nLiz: Thanks! I just make sure to (2) ',
      ' lots of fruits and exercise regularly.\nMatt: That sounds so easy!\nLiz: True. And you should have healthy habits too. For example, I do (3) ',
      ' five times a week and swim with my friends at the weekend.\nMatt: Yeah, I want to (4) ',
      " healthy too. But sometimes I feel lazy and don't (5) ",
      ' to exercise.\nLiz: Well, you can find interesting (6) ',
      " to do. These healthy habits can help you be more active.\nMatt: I don't really enjoy playing (7) ",
      " like badminton or football.\nLiz: It's okay! You can try something else like dancing or (8) ",
      ".\nMatt: That's right! Thanks a lot.",
    ],
    blanks: [
      { answers: ['strong'] },
      { answers: ['eat'] },
      { answers: ['aerobics'] },
      { answers: ['stay'] },
      { answers: ['want'] },
      { answers: ['activities'] },
      { answers: ['sports'] },
      { answers: ['cycling'] },
    ],
    wordBank: ['want', 'strong', 'eat', 'cycling', 'sports', 'aerobics', 'activities', 'stay'],
    grammarPoint: 'Healthy Habits Conversation',
    explanationVi: '(1) strong; (2) eat; (3) aerobics; (4) stay; (5) want; (6) activities; (7) sports; (8) cycling.',
  }),

  // Exercise 9 (tr. 51): Match the sentences in column A with column B (8 cặp)
  wbMatch({
    id: 'g5-lcs2-u14-ex9-1',
    unitId: 'g5-unit-14',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.9 (Q&A Matching)',
    page: 51,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B.',
    questionText: 'Match column A with column B.',
    pairs: [
      { leftText: '1. Does your brother have a healthy lifestyle?', rightLetter: 'H', rightText: "No, he doesn't. He always goes to bed very late." },
      { leftText: '2. How often does your uncle drink orange juice?', rightLetter: 'G', rightText: 'Three times a week.' },
      { leftText: '3. Does your grandmother eat healthy food?', rightLetter: 'F', rightText: 'Yes, she does. She eats a lot of vegetables and fish.' },
      { leftText: '4. Is Mr. Peter a strong swimmer?', rightLetter: 'C', rightText: 'Yes, he is.' },
      { leftText: '5. Does your sister play sports?', rightLetter: 'D', rightText: 'Yes, she does. She plays badminton and basketball.' },
      { leftText: '6. When does your classmate swim?', rightLetter: 'B', rightText: 'At the weekend.' },
      { leftText: '7. How does your teacher stay healthy?', rightLetter: 'E', rightText: 'He eats a lot of fruits and does exercise regularly.' },
      { leftText: '8. Is your sister an active student?', rightLetter: 'A', rightText: "No, she isn't." },
    ],
    grammarPoint: 'Present Simple & Frequency Q&A',
    explanationVi: 'Đáp án chuẩn tr. 145: 1-H, 2-G, 3-F, 4-C, 5-D, 6-B, 7-E, 8-A.',
  }),

  // Exercise 10 (tr. 51–52): Complete the text with the correct options (6 câu MCQ)
  ...(
    [
      { num: 1, q: 'Blank (1): There are many ways to have a healthy (1) ___.', opts: ['lifestyle', 'live', 'active', 'member'], ci: 0, vi: 'a healthy lifestyle = lối sống lành mạnh.' },
      { num: 2, q: 'Blank (2): He does morning (2) ___ every day and plays sports regularly.', opts: ['exercise', 'habit', 'activity', 'work'], ci: 0, vi: 'do morning exercise = tập thể dục buổi sáng.' },
      { num: 3, q: 'Blank (3): On Monday and Thursday, Tom (3) ___ badminton with his brother.', opts: ['does', 'plays', 'has', 'makes'], ci: 1, vi: 'play badminton -> Tom chia là plays.' },
      { num: 4, q: 'Blank (4): At the weekend, he (4) ___ with his classmates.', opts: ['swimming', 'swim', 'swimmer', 'swims'], ci: 3, vi: 'Chủ ngữ "he" thì Hiện tại đơn -> swims.' },
      { num: 5, q: 'Blank (5): She eats a lot of (5) ___ and drinks juice daily.', opts: ['burgers', 'vegetables', 'pizzas', 'milk'], ci: 1, vi: 'Linda rất khỏe mạnh nên ăn nhiều vegetables (rau củ).' },
      { num: 6, q: 'Blank (6): She also enjoys (6) ___ yoga in her free time.', opts: ['playing', 'to play', 'doing', 'to do'], ci: 2, vi: 'enjoy + V-ing và cụm do yoga -> doing.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u14-ex10-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'reading',
      passageId: 'g5-lcs2-u14-p1-cloze',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.10 (Cloze Reading)',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng điền vào từng chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Cloze – Staying Healthy',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 52): Read the text again and decide True or False (6 câu)
  ...(
    [
      { num: 1, s: 'There is only one way to stay healthy.', t: false, vi: 'False — Trong bài: "There are many ways to have a healthy lifestyle."' },
      { num: 2, s: "Tom doesn't usually do exercise.", t: false, vi: 'False — "He does morning exercise every day and plays sports regularly."' },
      { num: 3, s: 'On Monday, Tom and his brother play badminton.', t: true, vi: 'True — "On Monday and Thursday, Tom plays badminton with his brother."' },
      { num: 4, s: "Tom's classmates swim on Friday.", t: false, vi: 'False — "At the weekend, he swims with his classmates" (cuối tuần, không phải thứ Sáu).' },
      { num: 5, s: 'Linda drinks juice five times a week.', t: false, vi: 'False — "drinks juice daily" (hàng ngày = every day, không phải 5 lần/tuần).' },
      { num: 6, s: 'Both Tom and Linda have a healthy lifestyle.', t: true, vi: 'True — Cả Tom và Linda đều có lối sống rất lành mạnh.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u14-ex11-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'reading',
      passageId: 'g5-lcs2-u14-p1',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.11 (Reading True/False)',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.t,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 52): Read and number the sentences in the correct order (7 lượt hội thoại)
  wbMatch({
    id: 'g5-lcs2-u14-ex12-1',
    unitId: 'g5-unit-14',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.12 (Dialogue Order)',
    page: 52,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp đoạn hội thoại giữa Nam và Minh theo đúng thứ tự từ 1 đến 7 (Câu 1 là A).',
    questionText: 'Nối số thứ tự (1 → 7) với đúng lời thoại A–G.',
    pairs: [
      { leftText: 'Thứ tự 1 (mở đầu)', rightLetter: 'A', rightText: 'Nam: Hello, Minh. What are you doing?' },
      { leftText: 'Thứ tự 2', rightLetter: 'E', rightText: 'Minh: I am playing badminton with my classmates. We want to have a healthy lifestyle.' },
      { leftText: 'Thứ tự 3', rightLetter: 'G', rightText: 'Nam: Great! How often do you play badminton?' },
      { leftText: 'Thứ tự 4', rightLetter: 'C', rightText: 'Minh: Twice a week. What about you? How do you stay healthy?' },
      { leftText: 'Thứ tự 5', rightLetter: 'F', rightText: 'Nam: I often eat vegetables and drink a lot of water.' },
      { leftText: 'Thứ tự 6', rightLetter: 'B', rightText: 'Minh: Amazing! Do you play any sports or do exercise?' },
      { leftText: 'Thứ tự 7 (kết thúc)', rightLetter: 'D', rightText: 'Nam: Yes. I play basketball with my friends at the weekend.' },
    ],
    grammarPoint: 'Dialogue Coherence',
    explanationVi: 'Thứ tự chuẩn đáp án tr. 145: 1.A → 2.E → 3.G → 4.C → 5.F → 6.B → 7.D.',
  }),

  // Exercise 13 (tr. 52–53): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-1',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 52,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Does your brother play badminton once time a week?',
    wrongToken: 'once',
    customTokens: ['Does', 'your', 'brother', 'play', 'badminton', 'once time', 'a', 'week?'],
    wrongTokenIndexOverride: 5,
    replacements: ['once'],
    correctedSentence: 'Does your brother play badminton once a week?',
    explanationVi: '"once" đã có nghĩa là "một lần", không thêm "time" -> once time → once.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-2',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 52,
    num: 2,
    sourceDocument: SRC,
    sentence: 'We want to staying healthy.',
    wrongToken: 'staying',
    replacements: ['stay'],
    correctedSentence: 'We want to stay healthy.',
    explanationVi: 'Sau "want to" dùng động từ nguyên thể -> staying → stay.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-3',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 3,
    sourceDocument: SRC,
    sentence: 'What often do your sisters eat vegetables?',
    wrongToken: 'What',
    replacements: ['How'],
    correctedSentence: 'How often do your sisters eat vegetables?',
    explanationVi: 'Hỏi mức độ thường xuyên dùng "How often" -> What → How.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-4',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 4,
    sourceDocument: SRC,
    sentence: 'How does your grandfather stays healthy?',
    wrongToken: 'stays',
    replacements: ['stay'],
    correctedSentence: 'How does your grandfather stay healthy?',
    explanationVi: 'Sau trợ động từ "does", động từ chính để nguyên thể -> stays → stay.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-5',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Does their sister a strong swimmer of the club?',
    wrongToken: 'Does',
    replacements: ['Is'],
    correctedSentence: 'Is their sister a strong swimmer of the club?',
    explanationVi: 'Không có động từ thường (chỉ có danh từ "a strong swimmer") -> dùng động từ to be "Is".',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-6',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 6,
    sourceDocument: SRC,
    sentence: 'My brother drinks a lot of vegetables and fruits to stay healthy.',
    wrongToken: 'drinks',
    replacements: ['eats'],
    correctedSentence: 'My brother eats a lot of vegetables and fruits to stay healthy.',
    explanationVi: 'Rau củ và trái cây phải "ăn" (eats), không phải "uống" (drinks).',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-7',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 7,
    sourceDocument: SRC,
    sentence: 'My grandmother does exercise three time a week.',
    wrongToken: 'time',
    replacements: ['times'],
    correctedSentence: 'My grandmother does exercise three times a week.',
    explanationVi: 'Từ 3 lần trở lên dùng số nhiều "times" -> three times a week.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-8',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Our friend plays sports every days to stay healthy.',
    wrongToken: 'days',
    replacements: ['day'],
    correctedSentence: 'Our friend plays sports every day to stay healthy.',
    explanationVi: 'Sau "every" dùng danh từ số ít -> every day.',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-9',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Her friend does exercise morning every day.',
    wrongToken: 'exercise',
    customTokens: ['Her', 'friend', 'does', 'exercise morning', 'every', 'day.'],
    wrongTokenIndexOverride: 3,
    replacements: ['morning exercise'],
    correctedSentence: 'Her friend does morning exercise every day.',
    explanationVi: 'Trật tự đúng: morning exercise (thể dục buổi sáng).',
  }),
  wbErrorExact({
    id: 'g5-lcs2-u14-ex13-10',
    unitId: 'g5-unit-14',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.13 (Error Correction)',
    page: 53,
    num: 10,
    sourceDocument: SRC,
    sentence: 'His aunt does aerobic once a month.',
    wrongToken: 'aerobic',
    replacements: ['aerobics'],
    correctedSentence: 'His aunt does aerobics once a month.',
    explanationVi: 'Môn thể dục nhịp điệu viết đầy đủ là "aerobics" (luôn có -s).',
  }),

  // Exercise 14 (tr. 53–54): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      {
        num: 1,
        page: 53,
        tokens: ['school', 'wants', 'club', 'join', 'the', 'football', 'Tim', 'to', 'his', 'at'],
        ans: ['Tim wants to join the football club at his school.', 'Tim wants to join the football club at his school'],
        vi: 'Tim wants to join the football club at his school.',
      },
      {
        num: 2,
        page: 53,
        tokens: ['does', 'often', 'judo', 'your', 'teacher', 'How', 'do'],
        ans: ['How often does your teacher do judo?', 'How often does your teacher do judo'],
        vi: 'How often does your teacher do judo?',
      },
      {
        num: 3,
        page: 53,
        tokens: ['Tony', 'a', 'drinks', 'fruit', 'juice', 'week', 'twice'],
        ans: ['Tony drinks fruit juice twice a week.', 'Tony drinks fruit juice twice a week'],
        vi: 'Tony drinks fruit juice twice a week.',
      },
      {
        num: 4,
        page: 53,
        tokens: ['Does', 'times', 'uncle', 'swim', 'three', 'a', 'week', 'your'],
        ans: ['Does your uncle swim three times a week?', 'Does your uncle swim three times a week'],
        vi: 'Does your uncle swim three times a week?',
      },
      {
        num: 5,
        page: 53,
        tokens: ['healthy', 'does', 'your', 'friend', 'stay', 'How'],
        ans: ['How does your friend stay healthy?', 'How does your friend stay healthy'],
        vi: 'How does your friend stay healthy?',
      },
      {
        num: 6,
        page: 54,
        tokens: ['eats', 'She', 'juice', 'Sunday', 'vegetables', 'and', 'drinks', 'every'],
        ans: ['She eats vegetables and drinks juice every Sunday.', 'She eats vegetables and drinks juice every Sunday'],
        vi: 'She eats vegetables and drinks juice every Sunday.',
      },
      {
        num: 7,
        page: 54,
        tokens: ['is', 'a', 'swimmer', 'strong', 'friend', 'My'],
        ans: ['My friend is a strong swimmer.', 'My friend is a strong swimmer'],
        vi: 'My friend is a strong swimmer.',
      },
      {
        num: 8,
        page: 54,
        tokens: ['week', 'My', 'brothers', 'morning', 'do', 'exercise', 'a', 'once'],
        ans: ['My brothers do morning exercise once a week.', 'My brothers do morning exercise once a week'],
        vi: 'My brothers do morning exercise once a week.',
      },
      {
        num: 9,
        page: 54,
        tokens: ['play', 'your', 'Does', 'badminton', 'brother', 'regularly'],
        ans: ['Does your brother play badminton regularly?', 'Does your brother play badminton regularly'],
        vi: 'Does your brother play badminton regularly?',
      },
      {
        num: 10,
        page: 54,
        tokens: ['My', 'aunt', 'is', 'member', 'aerobics', 'the', 'club', 'a', 'of'],
        ans: ['My aunt is a member of the aerobics club.', 'My aunt is a member of the aerobics club'],
        vi: 'My aunt is a member of the aerobics club.',
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u14-ex14-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.14 (Word Reorder)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Present Simple & Frequency Word Order',
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 54–55): Look at the table then write correct sentences about how to stay healthy (câu 2–8)
  ...(
    [
      { num: 2, page: 54, cue: 'They / join the aerobics club / usually', ans: ['They usually join the aerobics club.'], vi: 'Trạng từ tần suất "usually" đứng trước động từ thường: They usually join the aerobics club.' },
      { num: 3, page: 54, cue: "Tom's father / eat healthy food / every day", ans: ["Tom's father eats healthy food every day."], vi: "Chủ ngữ số ít Tom's father -> eats: Tom's father eats healthy food every day." },
      { num: 4, page: 54, cue: 'James / play badminton / four times a week', ans: ['James plays badminton four times a week.'], vi: 'James plays badminton four times a week.' },
      { num: 5, page: 54, cue: "Rose's aunts / do morning exercise / regularly", ans: ["Rose's aunts do morning exercise regularly."], vi: "Chủ ngữ số nhiều Rose's aunts -> do: Rose's aunts do morning exercise regularly." },
      { num: 6, page: 54, cue: 'Parker / do yoga and play sports / often', ans: ['Parker often does yoga and plays sports.'], vi: 'Chủ ngữ số ít Parker -> often does ... and plays ...: Parker often does yoga and plays sports.' },
      { num: 7, page: 55, cue: 'Their brother / go to bed late / never', ans: ['Their brother never goes to bed late.'], vi: 'Chủ ngữ số ít Their brother -> never goes: Their brother never goes to bed late.' },
      { num: 8, page: 55, cue: 'Our classmates / swim in the sea / twice a month', ans: ['Our classmates swim in the sea twice a month.'], vi: 'Chủ ngữ số nhiều Our classmates -> swim: Our classmates swim in the sea twice a month.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u14-ex15-${it.num}`,
      unitId: 'g5-unit-14',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ex.15 (Table Sentence Writing)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng (Mẫu 1: My sister / do judo with friends / once a week → My sister does judo with friends once a week.), viết câu hoàn chỉnh.',
      questionText: `${it.cue} → ___`,
      answers: [...it.ans],
      grammarPoint: 'Present Simple & Adverbs of Frequency',
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // PHONICS STUDIO BONUS (Unit 13 & Unit 14 — Odd Sound & Word Stress)
  // =========================================================================
  wbMcq({
    id: 'g5-lcs2-u13-ph-1',
    unitId: 'g5-unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Ngữ âm (Odd Sound)',
    page: 34,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['**ch**ips', '**ch**icken', '**ch**ildren', '**ch**arades'],
    correctIndex: 3,
    grammarPoint: 'Consonant Digraph /tʃ/ vs /ʃ/ (ch)',
    explanationVi: 'charades phát âm /ʃ/; chips, chicken, children phát âm /tʃ/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u13-ph-2',
    unitId: 'g5-unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 13 · Trọng âm từ (Word Stress)',
    page: 34,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['badminton', 'festival', 'lemonade', 'vegetable'],
    correctIndex: 2,
    grammarPoint: 'Word Stress (Unit 13 Vocabulary)',
    explanationVi: "lemo'nade nhấn âm 3; 'badminton, 'festival, 'vegetable nhấn âm 1.",
  }),
  wbMcq({
    id: 'g5-lcs2-u14-ph-1',
    unitId: 'g5-unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Ngữ âm (Odd Sound)',
    page: 45,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently.',
    options: ['h**ea**lthy', 'br**ea**d', 'br**ea**kfast', '**ea**t'],
    correctIndex: 3,
    grammarPoint: 'Vowel Pair /e/ vs /iː/ (ea)',
    explanationVi: 'eat phát âm /iː/; healthy, bread, breakfast phát âm /e/.',
  }),
  wbMcq({
    id: 'g5-lcs2-u14-ph-2',
    unitId: 'g5-unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 14 · Trọng âm từ (Word Stress)',
    page: 45,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
    questionText: 'Choose the word with a different stress pattern.',
    options: ['exercise', 'aerobics', 'lifestyle', 'healthy'],
    correctIndex: 1,
    grammarPoint: 'Word Stress (Unit 14 Vocabulary)',
    explanationVi: "ae'robics nhấn âm 2; 'exercise, 'lifestyle, 'healthy nhấn âm 1.",
  }),
];

export const G5_INTENSIVE_HK2_U13_U14_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
