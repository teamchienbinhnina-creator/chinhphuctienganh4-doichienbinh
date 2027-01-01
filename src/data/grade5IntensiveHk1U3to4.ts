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
    id: 'g5-lcs1-u3-p1',
    title: 'Unit 3 (Luyện chuyên sâu) – Ex.9 & Ex.10: Toan’s Two New Friends',
    page: 38,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u3-classmates.svg',
    content:
      'My name is Toan. I have two new friends. They are Anna and Akari. They are both in Class 5C. Anna is from New York, America. She has curly hair and a round face. She is very clever and helpful. She always helps other students with their homework. Akari is Japanese. He has a long face and small eyes. He is a friendly and helpful boy. He likes chatting with friends in his free time. At home, he usually washes the dishes and cleans the floor.',
  }),
  wbPassage({
    id: 'g5-lcs1-u4-p1',
    title: 'Unit 4 (Luyện chuyên sâu) – Ex.9 & Ex.10: Peter’s Free-Time Activities',
    page: 50,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u4-activities.svg',
    content:
      'Peter likes playing sports in his free time. He often plays football with his friends in the school playground. Sometimes, he plays badminton with his father in the backyard. Peter likes going swimming and riding his bike, too. He usually goes to the swimming pool on Saturdays. On Sundays, he often rides his bike around the lake near his house. Peter hates watering the flowers. He never waters the flowers in his free time.',
  }),
];

export const G5_INTENSIVE_HK1_U3_U4_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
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
  // UNIT 3: MY FOREIGN FRIENDS (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 35–42)
  // =========================================================================

  // Exercise 1 (tr. 35): Put the words into the correct column depending on the stressed syllable
  wbColumnSort({
    id: 'g5-lcs1-u3-ex1-1',
    unitId: 'g5-unit-3',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.1 (Word Stress Sort)',
    page: 35,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 10 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Put the words into the correct column depending on the stressed syllable.',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'active, 'helpful", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: fif'teen, in'vite", accentColor: 'violet' },
    ],
    items: [
      { text: 'active', correctColumnId: 's1', ipa: '/ˈæktɪv/' },
      { text: 'fifteen', correctColumnId: 's2', ipa: '/ˌfɪfˈtiːn/' },
      { text: 'country', correctColumnId: 's1', ipa: '/ˈkʌntri/' },
      { text: 'helpful', correctColumnId: 's1', ipa: '/ˈhelpfl/' },
      { text: 'clever', correctColumnId: 's1', ipa: '/ˈklevə(r)/' },
      { text: 'thirteen', correctColumnId: 's2', ipa: '/ˌθɜːˈtiːn/' },
      { text: 'English', correctColumnId: 's1', ipa: '/ˈɪŋɡlɪʃ/' },
      { text: 'friendly', correctColumnId: 's1', ipa: '/ˈfrendli/' },
      { text: 'invite', correctColumnId: 's2', ipa: '/ɪnˈvaɪt/' },
      { text: 'pupil', correctColumnId: 's1', ipa: '/ˈpjuːpl/' },
    ],
    grammarPoint: 'Word Stress (Tính từ 2 âm tiết Unit 3)',
    explanationVi: "Trọng âm 1: 'active, 'country, 'helpful, 'clever, 'English, 'friendly, 'pupil. Trọng âm 2: fif'teen, thir'teen, in'vite.",
  }),

  // Exercise 2 (tr. 35): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['active', 'clever', 'helpful', 'thirteen'], ans: 3, vi: "thirteen /ˌθɜːˈtiːn/ nhấn âm 2; active, clever, helpful nhấn âm 1." },
      { num: 2, opts: ['pupil', 'friendly', 'behind', 'foreign'], ans: 2, vi: "behind /bɪˈhaɪnd/ nhấn âm 2; pupil, friendly, foreign nhấn âm 1." },
      { num: 3, opts: ['British', 'Chinese', 'Sydney', 'India'], ans: 1, vi: "Chinese /ˌtʃaɪˈniːz/ nhấn âm 2; British, Sydney, India nhấn âm 1." },
      { num: 4, opts: ['pretty', 'teacher', 'active', 'about'], ans: 3, vi: "about /əˈbaʊt/ nhấn âm 2; pretty, teacher, active nhấn âm 1." },
      { num: 5, opts: ['helpful', 'invite', 'classmate', 'other'], ans: 1, vi: "invite /ɪnˈvaɪt/ nhấn âm 2; helpful, classmate, other nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u3-ex2-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.2 (Odd Stress)',
      page: 35,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Unit 3)',
      explanationVi: it.vi,
    })
  ),

  // Phonics Studio Odd-Sound bonus for Unit 3 (2 câu)
  wbMcq({
    id: 'g5-lcs1-u3-ph-1',
    unitId: 'g5-unit-3',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ngữ âm (Odd Sound)',
    page: 34,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. cl[e]ver   B. h[e]lpful   C. fr[ie]ndly   D. Ch[i]nese',
    options: ['clever', 'helpful', 'friendly', 'Chinese'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /e/ vs /aɪ/',
    explanationVi: 'Chinese (phần i) phát âm /aɪ/; clever, helpful, friendly phát âm /e/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u3-ph-2',
    unitId: 'g5-unit-3',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ngữ âm (Odd Sound)',
    page: 34,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. [a]ctive   B. J[a]pan   C. f[a]mily   D. M[a]laysian',
    options: ['active', 'Japan', 'family', 'Malaysian'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /æ/ vs /eɪ/',
    explanationVi: 'Malaysian (/məˈleɪʒn/ – âm a thứ 2 /eɪ/ hoặc âm đầu /ə/) khác hẳn âm /æ/ rõ ở active, Japan (a thứ 2), family; chữ a đầu của Malaysian phát âm /ə/ còn active, family phát âm /æ/.',
  }),

  // Exercise 3 (tr. 35–36): Look at the pictures and complete the words with the missing letters (8 câu)
  ...(
    [
      { num: 1, tpl: 'Am_ric__', ans: 'American', img: '/assets/illustrations/wb-flag-america.png', vi: 'American: người Mỹ / quốc tịch Mỹ.' },
      { num: 2, tpl: '__str_li_n', ans: 'Australian', img: '/assets/illustrations/wb-flag-australia.png', vi: 'Australian: người Úc / quốc tịch Úc.' },
      { num: 3, tpl: 'J_p_n_se', ans: 'Japanese', img: '/assets/illustrations/wb-flag-japan.png', vi: 'Japanese: người Nhật Bản.' },
      { num: 4, tpl: 'M__ay_ia_', ans: 'Malaysian', img: '/assets/illustrations/wb-flag-malaysia.png', vi: 'Malaysian: người Malaysia.' },
      { num: 5, tpl: 'h_l_f_l', ans: 'helpful', img: '/assets/g5-adv-hk1/u3-helpful.svg', vi: 'helpful: hay giúp đỡ.' },
      { num: 6, tpl: '_le__r', ans: 'clever', img: '/assets/g5-intensive-hk1/u3-clever-student.svg', vi: 'clever: thông minh, nhanh trí.' },
      { num: 7, tpl: 'f_ien_l_', ans: 'friendly', img: '/assets/g5-intensive-hk1/u3-friendly-wave.svg', vi: 'friendly: thân thiện.' },
      { num: 8, tpl: '_ct__e', ans: 'active', img: '/assets/g5-intensive-hk1/u3-active-kids.svg', vi: 'active: năng động, hoạt bát.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u3-ex3-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.3 (Missing Letters)',
      page: 35,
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

  // Exercise 4 (tr. 36): Complete the sentences using the words in Exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: "Akiko comes from Japan. She's _______.", ans: ['Japanese'], vi: 'Đến từ Japan (Nhật Bản) → quốc tịch Japanese.' },
      { num: 2, q: 'John is _______. He likes running and playing outside.', ans: ['active'], vi: 'Thích chạy và chơi ngoài trời → active (năng động).' },
      { num: 3, q: 'My sister is very _______. She can answer hard questions quickly.', ans: ['clever'], vi: 'Trả lời câu hỏi khó rất nhanh → clever (thông minh).' },
      { num: 4, q: 'Aisha is _______. She lives in Kuala Lumpur with her parents.', ans: ['Malaysian'], vi: 'Kuala Lumpur là thủ đô Malaysia → Malaysian.' },
      { num: 5, q: "Kim likes making new friends. She's very _______.", ans: ['friendly'], vi: 'Thích kết bạn mới → friendly (thân thiện).' },
      { num: 6, q: 'Mark is _______. His hometown is in New York, America.', ans: ['American'], vi: 'Quê ở New York, America → American (người Mỹ).' },
      { num: 7, q: 'Nam is a _______ boy. He often helps his mother with the housework.', ans: ['helpful'], vi: 'Thường giúp mẹ làm việc nhà → helpful (hay giúp đỡ).' },
      { num: 8, q: "This is Oliver. He's from Australia. He's _______.", ans: ['Australian'], vi: 'Đến từ Australia (Úc) → Australian.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs1-u3-ex4-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.4 (Word Bank)',
      page: 36,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ tìm được ở Bài 3 để hoàn thành câu.',
      questionText: it.q,
      wordBank: ['American', 'Australian', 'Japanese', 'Malaysian', 'helpful', 'clever', 'friendly', 'active'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 36): Circle the odd one out (10 câu)
  ...(
    [
      { num: 1, opts: ['Britain', 'America', 'Japan', 'Sydney'], ans: 3, vi: 'Sydney là tên thành phố; Britain, America, Japan là tên quốc gia.' },
      { num: 2, opts: ['help', 'clever', 'active', 'friendly'], ans: 0, vi: 'help là động từ; clever, active, friendly là tính từ chỉ tính cách.' },
      { num: 3, opts: ['Vietnamese', 'Australia', 'Chinese', 'Malaysian'], ans: 1, vi: 'Australia là tên quốc gia; Vietnamese, Chinese, Malaysian là quốc tịch.' },
      { num: 4, opts: ['quickly', 'beautifully', 'friendly', 'loudly'], ans: 2, vi: 'friendly là tính từ (thân thiện); quickly, beautifully, loudly là trạng từ.' },
      { num: 5, opts: ['long', 'help', 'cook', 'wash'], ans: 0, vi: 'long là tính từ; help, cook, wash là động từ.' },
      { num: 6, opts: ['hair', 'eye', 'big', 'nose'], ans: 2, vi: 'big là tính từ; hair, eye, nose là danh từ chỉ bộ phận cơ thể.' },
      { num: 7, opts: ['friend', 'invite', 'teacher', 'mother'], ans: 1, vi: 'invite là động từ (mời); friend, teacher, mother là danh từ chỉ người.' },
      { num: 8, opts: ['Beijing', 'Japanese', 'American', 'Australian'], ans: 0, vi: 'Beijing (Bắc Kinh) là tên thành phố; các từ còn lại là quốc tịch.' },
      { num: 9, opts: ['new', 'long', 'big', 'girl'], ans: 3, vi: 'girl là danh từ; new, long, big là tính từ.' },
      { num: 10, opts: ['Tokyo', 'India', 'Ha Noi', 'London'], ans: 1, vi: 'India là tên quốc gia; Tokyo, Ha Noi, London là tên thủ đô.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u3-ex5-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.5 (Odd One Out)',
      page: 36,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại (Odd one out).',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 3)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 37): Look at the pictures and complete the sentences (5 câu)
  ...(
    [
      { num: 1, q: "What nationality is she? – She's _______.", ans: ['Vietnamese'], img: '/assets/illustrations/wb-flag-vietnam.png', vi: "Quốc kỳ Việt Nam → She's Vietnamese." },
      { num: 2, q: "What's he like? – He's _______.", ans: ['helpful'], img: '/assets/g5-adv-hk1/u3-helpful.svg', vi: "Bạn nam quét nhà giúp đỡ → He's helpful." },
      { num: 3, q: "What's she like? – She's _______.", ans: ['clever'], img: '/assets/g5-intensive-hk1/u3-clever-student.svg', vi: "Bạn nữ thông minh nảy ra ý tưởng → She's clever." },
      { num: 4, q: "Where are they from? – They're from _______.", ans: ['Australia'], img: '/assets/illustrations/wb-flag-australia.png', vi: "Hỏi Where ... from? trả lời tên nước → They're from Australia." },
      { num: 5, q: "What's he like? – He's _______.", ans: ['active'], img: '/assets/g5-intensive-hk1/u3-active-kids.svg', vi: "Bạn nam chạy nhảy năng động → He's active." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u3-ex6-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.6 (Picture Completion)',
      page: 37,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền 1 từ thích hợp vào chỗ trống.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Nationalities & Personalities',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 37–38): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: "What _______ are you? – I'm American.", opts: ['nationality', 'national', 'nations', 'nation'], ans: 0, vi: 'Mẫu câu hỏi quốc tịch: What nationality are you?' },
      { num: 2, q: "Kaylynne's very _______. She likes playing basketball.", opts: ['helpful', 'active', 'friendly', 'lazy'], ans: 1, vi: 'Thích chơi bóng rổ → active (năng động).' },
      { num: 3, q: "Are they _______ Britain? – No, they aren't.", opts: ['down', 'to', 'on', 'from'], ans: 3, vi: 'be from + tên nước: đến từ đâu.' },
      { num: 4, q: "What's Lan Anh _______? – She's kind and friendly.", opts: ['likes', 'liked', 'like', 'liking'], ans: 2, vi: "Hỏi tính cách: What's + S + like?" },
      { num: 5, q: 'Is Minh active and clever? – Yes, he _______.', opts: ['is', "isn't", 'are', 'does'], ans: 0, vi: 'Câu hỏi bắt đầu bằng "Is Minh...?" → Yes, he is.' },
      { num: 6, q: 'Mandy is a helpful girl. She likes _______ others.', opts: ['helpful', 'helps', 'help', 'helping'], ans: 3, vi: 'like + V-ing: thích làm gì → likes helping others.' },
      { num: 7, q: "This is my best friend, Krish. He's _______.", opts: ['Indian', 'Korea', 'China', 'Japan'], ans: 0, vi: "Sau 'He's' (không có from) cần tính từ chỉ quốc tịch → Indian." },
      { num: 8, q: "I'm from _______. You can see the Sydney Opera House there.", opts: ['America', 'Malaysia', 'Britain', 'Australia'], ans: 3, vi: 'Nhà hát Opera Sydney nằm ở Australia (nước Úc).' },
      { num: 9, q: 'Is she _______? – Yes, she is. She can solve difficult puzzles easily.', opts: ['pretty', 'helpful', 'clever', 'tall'], ans: 2, vi: 'Giải câu đố khó dễ dàng → clever (thông minh).' },
      { num: 10, q: "I have a lot _______ friends. They're from different countries.", opts: ['in', 'of', 'to', 'on'], ans: 1, vi: 'Cụm từ cố định: a lot of + danh từ (rất nhiều).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u3-ex7-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.7 (Grammar MCQ)',
      page: 37,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'What nationality / What is ... like?',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 38): Complete the conversation with the words in the box
  wbMultiBlank({
    id: 'g5-lcs1-u3-ex8-1',
    unitId: 'g5-unit-3',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.8 (Dialogue Cloze)',
    page: 38,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn các từ trong khung để hoàn thành đoạn hội thoại giữa Hoa và Lan.',
    questionText: 'Complete the conversation between Hoa and Lan using the words in the box.',
    wordBank: ['active', 'smiles', 'pupil', 'friendly', 'British'],
    segments: [
      'Hoa: Look! Is that a new (1) ',
      ' in our school?\nLan: Yes, it is. His name is William. He is in Class 5A.\nHoa: What nationality is he?\nLan: He is (2) ',
      '. He comes from London, Britain.\nHoa: What is he like?\nLan: He is very (3) ',
      '. He likes playing sports.\nHoa: Is he (4) ',
      '?\nLan: Yes, he is. He always (5) ',
      ' and talks nicely to everyone.',
    ],
    blanks: [
      { answers: ['pupil'] },
      { answers: ['British'] },
      { answers: ['active'] },
      { answers: ['friendly'] },
      { answers: ['smiles'] },
    ],
    grammarPoint: 'Dialogue Completion (Unit 3)',
    explanationVi: '(1) new pupil (học sinh mới); (2) British (người Anh – đến từ London); (3) active (năng động – thích chơi thể thao); (4) friendly (thân thiện); (5) smiles (luôn mỉm cười).',
  }),

  // Exercise 9 (tr. 38–39): Read the passage and tick True or False (5 câu)
  ...(
    [
      { num: 1, st: "Toan's new friends are Anna and Akari.", isTrue: true, vi: 'Đoạn văn: "I have two new friends. They are Anna and Akari." → True.' },
      { num: 2, st: 'Anna and Akari are in Class 5D.', isTrue: false, vi: 'Đoạn văn: "They are both in Class 5C." (không phải 5D) → False.' },
      { num: 3, st: 'Akari has curly hair and a round face.', isTrue: false, vi: 'Anna mới có tóc xoăn và mặt tròn; Akari có mặt dài và mắt nhỏ → False.' },
      { num: 4, st: 'Anna is active and friendly.', isTrue: false, vi: 'Đoạn văn: "She is very clever and helpful." → False.' },
      { num: 5, st: 'Akari likes chatting with friends in his free time.', isTrue: true, vi: 'Đoạn văn: "He likes chatting with friends in his free time." → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u3-ex9-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.9 (Reading True/False)',
      page: 38,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u3-p1',
      statement: it.st,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 39): Read the text again and answer the questions (6 câu)
  ...(
    [
      { num: 1, q: 'How many new friends does Toan have?', ans: ['He has two new friends.', 'Two new friends.', 'Two.', 'He has 2 new friends.'], vi: 'Toan có 2 người bạn mới: He has two new friends.' },
      { num: 2, q: 'What nationality is Anna?', ans: ["She's American.", 'She is American.', 'American.'], vi: "Anna đến từ Mỹ → She's American." },
      { num: 3, q: 'Does Anna always help other students with their homework?', ans: ['Yes, she does.'], vi: 'Đoạn văn: "She always helps other students with their homework." → Yes, she does.' },
      { num: 4, q: 'What does Akari look like?', ans: ['He has a long face and small eyes.', 'He has small eyes and a long face.'], vi: 'Đoạn văn: "He has a long face and small eyes."' },
      { num: 5, q: 'Are Anna and Akari helpful?', ans: ['Yes, they are.'], vi: 'Cả Anna và Akari đều "helpful" → Yes, they are.' },
      { num: 6, q: 'What does Akari usually do at home?', ans: ['He usually washes the dishes and cleans the floor.'], vi: 'Đoạn văn: "At home, he usually washes the dishes and cleans the floor."' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u3-ex10-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.10 (Reading Q&A)',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u3-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn và viết câu trả lời cho câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 39): Match the question in column A with the suitable answer in column B
  wbMatch({
    id: 'g5-lcs1-u3-ex11-1',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.11 (Q&A Matching)',
    page: 39,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match the question in column A with the suitable answer in column B.',
    pairs: [
      { leftText: "1. What's he like?", rightLetter: 'E', rightText: "He's clever and friendly." },
      { leftText: '2. What nationality are they?', rightLetter: 'A', rightText: "They're Australian." },
      { leftText: '3. What does she look like?', rightLetter: 'F', rightText: 'She has long straight hair and big eyes.' },
      { leftText: '4. Is Linda kind and active?', rightLetter: 'B', rightText: "No, she isn't." },
      { leftText: '5. Do you have a new Malaysian friend?', rightLetter: 'D', rightText: 'Yes, I do.' },
      { leftText: "6. Where's he from?", rightLetter: 'C', rightText: "He's from Cao Bang, Viet Nam." },
    ],
    grammarPoint: 'Questions & Answers (Unit 3)',
    explanationVi: 'Đáp án chuẩn: 1–E, 2–A, 3–F, 4–B, 5–D, 6–C.',
  }),

  // Exercise 12 (tr. 40): Write questions for the underlined parts (6 câu)
  ...(
    [
      { num: 1, q: "Jimmy is from America. He's [American]. → Đặt câu hỏi cho phần [American]:", ans: ['What nationality is Jimmy?', 'What nationality is he?'], vi: 'Hỏi quốc tịch: What nationality is Jimmy? / What nationality is he?' },
      { num: 2, q: "That is my new friend, Lam. She's very [active]. → Đặt câu hỏi cho phần [active]:", ans: ["What's Lam like?", 'What is Lam like?', "What's she like?", 'What is she like?'], vi: "Hỏi tính cách: What's Lam like? / What is she like?" },
      { num: 3, q: 'Susan is from [India]. → Đặt câu hỏi cho phần [India]:', ans: ["Where's Susan from?", 'Where is Susan from?'], vi: "Hỏi quê quán: Where's Susan from? / Where is Susan from?" },
      { num: 4, q: 'Truong [has short hair and small eyes]. → Đặt câu hỏi cho phần trong ngoặc:', ans: ['What does Truong look like?'], vi: 'Hỏi ngoại hình: What does Truong look like?' },
      { num: 5, q: 'At school, Sarah likes [playing sports with her classmates]. → Đặt câu hỏi cho phần trong ngoặc:', ans: ['What does Sarah like doing at school?'], vi: 'Hỏi hoạt động yêu thích ở trường: What does Sarah like doing at school?' },
      { num: 6, q: 'Lucas is [clever]. He can learn new things very fast. → Đặt câu hỏi cho phần [clever]:', ans: ["What's Lucas like?", 'What is Lucas like?'], vi: "Hỏi tính cách: What's Lucas like? / What is Lucas like?" },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u3-ex12-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.12 (Make Questions)',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi cho phần thông tin được đánh dấu trong ngoặc [ ].',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Wh-Questions (Unit 3)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 40–41): Look at the table then write questions and answers (5 bảng = 5 câu MultiBlank)
  ...(
    [
      { num: 1, name: 'Ying', nat: 'Chinese', pron: 'she', Pron: 'She', pers: 'active' },
      { num: 2, name: 'Kai', nat: 'Japanese', pron: 'he', Pron: 'He', pers: 'clever' },
      { num: 3, name: 'Ngoc', nat: 'Vietnamese', pron: 'she', Pron: 'She', pers: 'kind and helpful' },
      { num: 4, name: 'Luke', nat: 'Australian', pron: 'he', Pron: 'He', pers: 'friendly and clever' },
      { num: 5, name: 'Harris', nat: 'Malaysian', pron: 'he', Pron: 'He', pers: 'active and helpful' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u3-ex13-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.13 (Table Q&A)',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào thông tin bảng (Tên · Quốc tịch · Tính cách), hoàn thành cặp hỏi – đáp về từng bạn.',
      questionText: `Bảng thông tin: Name: ${it.name} | Nationality: ${it.nat} | Personality: ${it.pers}`,
      segments: [
        `Q1: What nationality is ${it.name}? → A1: `,
        `.\nQ2: What's ${it.pron} like? → A2: `,
        '.',
      ],
      blanks: [
        { answers: [`${it.Pron}'s ${it.nat}`, `${it.Pron} is ${it.nat}`] },
        { answers: [`${it.Pron}'s ${it.pers}`, `${it.Pron} is ${it.pers}`] },
      ],
      grammarPoint: 'Nationality & Personality Q&A',
      explanationVi: `What nationality is ${it.name}? → ${it.Pron}'s ${it.nat}. What's ${it.pron} like? → ${it.Pron}'s ${it.pers}.`,
    })
  ),

  // Exercise 14 (tr. 41): Underline the mistake in each sentence and correct it (10 câu)
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-1',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 1,
    sourceDocument: SRC,
    sentence: "What nationality you are? - I'm Vietnamese.",
    customTokens: ['What', 'nationality', 'you are?', '-', "I'm", 'Vietnamese.'],
    wrongToken: 'you are?',
    wrongTokenIndexOverride: 2,
    replacements: ['are you?', 'are you'],
    correctedSentence: "What nationality are you? - I'm Vietnamese.",
    explanationVi: 'Trong câu hỏi cần đảo động từ to be lên trước chủ ngữ: What nationality are you?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-2',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Trang and Linh is active and friendly.',
    wrongToken: 'is',
    replacements: ['are'],
    correctedSentence: 'Trang and Linh are active and friendly.',
    explanationVi: 'Chủ ngữ số nhiều (Trang and Linh) đi với động từ to be "are".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-3',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 3,
    sourceDocument: SRC,
    sentence: 'What is she look like? - She has brown hair and an oval face.',
    wrongToken: 'is',
    replacements: ['does'],
    correctedSentence: 'What does she look like? - She has brown hair and an oval face.',
    explanationVi: 'Hỏi ngoại hình dùng trợ động từ does: What does she look like?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-4',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 4,
    sourceDocument: SRC,
    sentence: "What is he from? - He's from India.",
    wrongToken: 'What',
    replacements: ['Where'],
    correctedSentence: "Where is he from? - He's from India.",
    explanationVi: 'Hỏi đến từ đâu dùng "Where": Where is he from?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-5',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 5,
    sourceDocument: SRC,
    sentence: 'At school, Thu likes help her classmates.',
    wrongToken: 'help',
    replacements: ['helping'],
    correctedSentence: 'At school, Thu likes helping her classmates.',
    explanationVi: 'Sau "likes" dùng động từ đuôi -ing → likes helping.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-6',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Are they clever? - Yes, they is.',
    wrongToken: 'is.',
    replacements: ['are', 'are.'],
    correctedSentence: 'Are they clever? - Yes, they are.',
    explanationVi: 'Chủ ngữ "they" đi với "are" → Yes, they are.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-7',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 7,
    sourceDocument: SRC,
    sentence: "What are Ngan like? - She's very helpful.",
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: "What is Ngan like? - She's very helpful.",
    explanationVi: 'Chủ ngữ số ít "Ngan" đi với "is" → What is Ngan like?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-8',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 8,
    sourceDocument: SRC,
    sentence: 'My cousin is from Sydney, Australian.',
    wrongToken: 'Australian.',
    replacements: ['Australia', 'Australia.'],
    correctedSentence: 'My cousin is from Sydney, Australia.',
    explanationVi: 'Sau "from" là tên quốc gia → Australia (không phải quốc tịch Australian).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-9',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Nghia is nice and friend. Everyone in my class loves him.',
    wrongToken: 'friend.',
    replacements: ['friendly', 'friendly.'],
    correctedSentence: 'Nghia is nice and friendly. Everyone in my class loves him.',
    explanationVi: 'Cần tính từ song song với "nice" → friendly (thân thiện).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u3-ex14-10',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.14 (Error Correction)',
    page: 41,
    num: 10,
    sourceDocument: SRC,
    sentence: "Are you Japan? - No, I'm Chinese.",
    wrongToken: 'Japan?',
    replacements: ['Japanese', 'Japanese?'],
    correctedSentence: "Are you Japanese? - No, I'm Chinese.",
    explanationVi: 'Sau "Are you" (không có from) cần tính từ chỉ quốc tịch → Japanese.',
  }),

  // Exercise 15 (tr. 41–42): Reorder the words to have correct sentences (10 câu)
  ...(
    [
      { num: 1, tokens: ['new', 'Do', 'a', 'have', 'you', 'teacher?', 'English'], ans: ['Do you have a new English teacher?'], vi: 'Do you have a new English teacher?' },
      { num: 2, tokens: ['nationality', 'they?', 'are', 'What'], ans: ['What nationality are they?'], vi: 'What nationality are they?' },
      { num: 3, tokens: ['Thailand?', 'Is', 'from', 'he', '-', 'No,', "isn't.", 'he'], ans: ["Is he from Thailand? - No, he isn't."], vi: "Is he from Thailand? - No, he isn't." },
      { num: 4, tokens: ["What's", 'like?', 'she', '-', 'clever.', "She's"], ans: ["What's she like? - She's clever."], vi: "What's she like? - She's clever." },
      { num: 5, tokens: ['a', 'of', 'has', 'Minh', 'friends.', 'lot'], ans: ['Minh has a lot of friends.'], vi: 'Minh has a lot of friends.' },
      { num: 6, tokens: ['from?', "Where's", 'Kim', '-', 'Viet Nam.', 'from', "She's"], ans: ["Where's Kim from? - She's from Viet Nam."], vi: "Where's Kim from? - She's from Viet Nam." },
      { num: 7, tokens: ['hair', 'has', 'and', 'She', 'big', 'blond', 'eyes.'], ans: ['She has blond hair and big eyes.', 'She has big eyes and blond hair.'], vi: 'She has blond hair and big eyes.' },
      { num: 8, tokens: ['active', 'Oliver', 'boy.', 'is', 'an'], ans: ['Oliver is an active boy.'], vi: 'Oliver is an active boy.' },
      { num: 9, tokens: ['often', 'home.', 'I', 'my', 'at', 'help', 'parents'], ans: ['I often help my parents at home.'], vi: 'I often help my parents at home.' },
      { num: 10, tokens: ['new', 'There', 'in', 'a', 'pupil', 'is', 'our class.'], ans: ['There is a new pupil in our class.'], vi: 'There is a new pupil in our class.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u3-ex15-${it.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.15 (Word Reorder)',
      page: 41,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 16 (tr. 42): Guided paragraph writing about Kevin
  wbMultiBlank({
    id: 'g5-lcs1-u3-ex16-1',
    unitId: 'g5-unit-3',
    part: 'writing',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 3 · Ex.16 (Guided Writing)',
    page: 42,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u3-foreigner.svg',
    instruction: 'Dựa vào bảng thông tin về Kevin, điền từ còn thiếu để hoàn thành đoạn văn giới thiệu bạn nước ngoài.',
    questionText: 'Profile: Name: Kevin | Nationality: Australian | Appearance: short hair, small face | Personality: active, clever | Favourite subject: Science | Hobby: playing basketball.',
    wordBank: ['Australian', 'short hair', 'active', 'clever', 'Science', 'basketball'],
    segments: [
      'This is my new foreign friend. His name is Kevin. He is (1) ',
      '. Kevin has (2) ',
      " and a small face. He's (3) ",
      ' and (4) ',
      '. His favourite subject is (5) ',
      '. He likes playing (6) ',
      '.',
    ],
    blanks: [
      { answers: ['Australian'] },
      { answers: ['short hair'] },
      { answers: ['active'] },
      { answers: ['clever'] },
      { answers: ['Science'] },
      { answers: ['basketball'] },
    ],
    grammarPoint: 'Guided Paragraph Writing (Unit 3)',
    explanationVi: 'Đoạn văn mẫu chuẩn (tr. 128): Kevin is Australian, has short hair and a small face, is active and clever, likes Science and playing basketball.',
  }),

  // =========================================================================
  // UNIT 4: OUR FREE-TIME ACTIVITIES (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 47–54)
  // =========================================================================

  // Exercise 1 (tr. 47): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['always', 'often', 'sometimes', 'enjoy'], ans: 3, vi: "enjoy /ɪnˈdʒɔɪ/ nhấn âm 2; always, often, sometimes nhấn âm 1." },
      { num: 2, opts: ['never', 'music', 'cartoon', 'tennis'], ans: 2, vi: "cartoon /kɑːˈtuːn/ nhấn âm 2; never, music, tennis nhấn âm 1." },
      { num: 3, opts: ['water', 'guitar', 'rarely', 'flower'], ans: 1, vi: "guitar /ɡɪˈtɑː(r)/ nhấn âm 2; water, rarely, flower nhấn âm 1." },
      { num: 4, opts: ['again', 'story', 'never', 'listen'], ans: 0, vi: "again /əˈɡen/ nhấn âm 2; story, never, listen nhấn âm 1." },
      { num: 5, opts: ['tonight', 'address', 'collect', 'cooking'], ans: 3, vi: "cooking /ˈkʊkɪŋ/ nhấn âm 1; tonight, address, collect nhấn âm 2." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u4-ex1-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.1 (Odd Stress)',
      page: 47,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Unit 4)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 47): Mark the stress of the words in the box (ColumnSort 9 words)
  wbColumnSort({
    id: 'g5-lcs1-u4-ex2-1',
    unitId: 'g5-unit-4',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.2 (Word Stress Sort)',
    page: 47,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 9 từ vào đúng cột trọng âm (theo đáp án chuẩn tr. 129).',
    questionText: 'Mark the stress of the words in the box (1st syllable vs 2nd syllable).',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'always, 'often", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: en'joy, car'toon", accentColor: 'violet' },
    ],
    items: [
      { text: 'often', correctColumnId: 's1', ipa: '/ˈɒfn/' },
      { text: 'never', correctColumnId: 's1', ipa: '/ˈnevə(r)/' },
      { text: 'swimming', correctColumnId: 's1', ipa: '/ˈswɪmɪŋ/' },
      { text: 'weekend', correctColumnId: 's2', ipa: '/ˌwiːkˈend/' },
      { text: 'sometimes', correctColumnId: 's1', ipa: '/ˈsʌmtaɪmz/' },
      { text: 'enjoy', correctColumnId: 's2', ipa: '/ɪnˈdʒɔɪ/' },
      { text: 'cartoon', correctColumnId: 's2', ipa: '/kɑːˈtuːn/' },
      { text: 'rarely', correctColumnId: 's1', ipa: '/ˈreəli/' },
      { text: 'photo', correctColumnId: 's1', ipa: '/ˈfəʊtəʊ/' },
    ],
    grammarPoint: 'Word Stress (Trạng từ tần suất & Hoạt động Unit 4)',
    explanationVi: "Trọng âm 1: 'often, 'never, 'swimming, 'sometimes, 'rarely, 'photo. Trọng âm 2 (Anh-Anh chuẩn SGK): week'end, en'joy, car'toon.",
  }),

  // Phonics Studio Odd-Sound bonus for Unit 4 (2 câu)
  wbMcq({
    id: 'g5-lcs1-u4-ph-1',
    unitId: 'g5-unit-4',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ngữ âm (Odd Sound)',
    page: 47,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. r[ea]d   B. cl[ea]n   C. t[ea]   D. br[ea]d',
    options: ['read', 'clean', 'tea', 'bread'],
    correctIndex: 3,
    grammarPoint: 'Vowel Digraph ea: /iː/ vs /e/',
    explanationVi: 'bread phát âm /e/; read, clean, tea phát âm /iː/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u4-ph-2',
    unitId: 'g5-unit-4',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ngữ âm (Odd Sound)',
    page: 47,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. b[i]ke   B. r[i]de   C. viol[i]n   D. f[i]lm',
    options: ['bike', 'ride', 'violin', 'film'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /aɪ/ vs /ɪ/',
    explanationVi: 'film phát âm /ɪ/; bike, ride (và âm i đầu của violin) phát âm /aɪ/.',
  }),

  // Exercise 3 (tr. 48): Look at the pictures and complete the words with missing letters (8 câu)
  ...(
    [
      { num: 1, tpl: 'v_ol_n', ans: 'violin', img: '/assets/g5-adv-hk1/u4-violin.svg', vi: 'violin: đàn vi-ô-lông.' },
      { num: 2, tpl: '_a_e_', ans: 'water', img: '/assets/illustrations/wb-water.png', vi: 'water: nước / tưới nước.' },
      { num: 3, tpl: 'I_te_n_t', ans: 'Internet', img: '/assets/g5-adv-hk1/u4-surf-internet.svg', vi: 'Internet: mạng Internet.' },
      { num: 4, tpl: 'ca_t__n', ans: 'cartoon', img: '/assets/g5-adv-hk1/u4-cartoon.svg', vi: 'cartoon: phim hoạt hình.' },
      { num: 5, tpl: 'a__ay_', ans: 'always', img: '/assets/g5-intensive-hk1/u4-freq-always.svg', vi: 'always: luôn luôn (100%).' },
      { num: 6, tpl: '_a_e_y', ans: 'rarely', img: '/assets/g5-intensive-hk1/u4-freq-rarely.svg', vi: 'rarely: hiếm khi.' },
      { num: 7, tpl: 'u__al_y', ans: 'usually', img: '/assets/g5-intensive-hk1/u4-freq-usually.svg', vi: 'usually: thường xuyên.' },
      { num: 8, tpl: 's_me_ime_', ans: 'sometimes', img: '/assets/g5-intensive-hk1/u4-freq-sometimes.svg', vi: 'sometimes: thỉnh thoảng.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u4-ex3-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.3 (Missing Letters)',
      page: 48,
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

  // Exercise 4 (tr. 48): Circle the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['read', 'surf', 'flower', 'listen'], ans: 2, vi: 'flower là danh từ (bông hoa); read, surf, listen là động từ.' },
      { num: 2, opts: ['often', 'bike', 'story', 'film'], ans: 0, vi: 'often là trạng từ tần suất; bike, story, film là danh từ.' },
      { num: 3, opts: ['always', 'never', 'violin', 'usually'], ans: 2, vi: 'violin là danh từ (nhạc cụ); always, never, usually là trạng từ tần suất.' },
      { num: 4, opts: ['swim', 'play', 'watch', 'rarely'], ans: 3, vi: 'rarely là trạng từ tần suất; swim, play, watch là động từ.' },
      { num: 5, opts: ['cooking', 'morning', 'watering', 'shopping'], ans: 1, vi: 'morning là danh từ chỉ buổi; cooking, watering, shopping là V-ing chỉ hoạt động.' },
      { num: 6, opts: ['bike', 'tennis', 'car', 'plane'], ans: 1, vi: 'tennis là môn thể thao; bike, car, plane là phương tiện giao thông.' },
      { num: 7, opts: ['sometimes', 'piano', 'violin', 'guitar'], ans: 0, vi: 'sometimes là trạng từ tần suất; piano, violin, guitar là nhạc cụ.' },
      { num: 8, opts: ['Sunday', 'Monday', 'Thursday', 'Internet'], ans: 3, vi: 'Internet là mạng máy tính; Sunday, Monday, Thursday là các thứ trong tuần.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u4-ex4-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.4 (Odd One Out)',
      page: 48,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 4)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 48–49): Look at the pictures and choose the correct phrase from the box (9 câu)
  ...(
    [
      { num: 1, ans: 'help with the cooking', img: '/assets/illustrations/wb-u14-cooking.png', vi: 'help with the cooking: phụ giúp nấu ăn.' },
      { num: 2, ans: 'watch cartoons', img: '/assets/g5-adv-hk1/u4-cartoon.svg', vi: 'watch cartoons: xem phim hoạt hình.' },
      { num: 3, ans: 'read stories', img: '/assets/illustrations/wb-readbook.png', vi: 'read stories: đọc truyện.' },
      { num: 4, ans: 'go for a walk', img: '/assets/g5-intensive-hk2/u18-on-foot.svg', vi: 'go for a walk: đi dạo.' },
      { num: 5, ans: 'go shopping', img: '/assets/illustrations/wb-shopping.png', vi: 'go shopping: đi mua sắm.' },
      { num: 6, ans: 'surf the Internet', img: '/assets/g5-adv-hk1/u4-surf-internet.svg', vi: 'surf the Internet: lướt mạng.' },
      { num: 7, ans: 'play the violin', img: '/assets/g5-adv-hk1/u4-violin.svg', vi: 'play the violin: chơi đàn vi-ô-lông.' },
      { num: 8, ans: 'water the flowers', img: '/assets/illustrations/wb-waterflowers.png', vi: 'water the flowers: tưới hoa.' },
      { num: 9, ans: 'ride a bike', img: '/assets/illustrations/wb-ridebike.png', vi: 'ride a bike: đạp xe.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs1-u4-ex5-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.5 (Picture Phrase Bank)',
      page: 49,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và chọn cụm từ chỉ hoạt động phù hợp trong khung.',
      questionText: `Look at Picture ${it.num} and choose the correct phrase: _______`,
      wordBank: [
        'go for a walk',
        'surf the Internet',
        'watch cartoons',
        'water the flowers',
        'play the violin',
        'ride a bike',
        'read stories',
        'help with the cooking',
        'go shopping',
      ],
      answers: [it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 49): Put the letters in the correct order (10 câu)
  ...(
    [
      { num: 1, sc: 'R-S-U-F', ans: 'surf', vi: 'surf: lướt (mạng / sóng).' },
      { num: 2, sc: 'R-F-E-E', ans: 'free', vi: 'free: rảnh rỗi.' },
      { num: 3, sc: 'W-L-K-A', ans: 'walk', vi: 'walk: đi bộ, đi dạo.' },
      { num: 4, sc: 'O-V-I-N-L-I', ans: 'violin', vi: 'violin: đàn vi-ô-lông.' },
      { num: 5, sc: 'T-W-A-R-E', ans: 'water', vi: 'water: tưới nước / nước.' },
      { num: 6, sc: 'K-B-I-E', ans: 'bike', vi: 'bike: xe đạp.' },
      { num: 7, sc: 'E-N-V-E-R', ans: 'never', vi: 'never: không bao giờ.' },
      { num: 8, sc: 'T-E-O-N-F', ans: 'often', vi: 'often: thường xuyên.' },
      { num: 9, sc: 'Y-L-R-R-A-E', ans: 'rarely', vi: 'rarely: hiếm khi.' },
      { num: 10, sc: 'L-W-A-Y-A-S', ans: 'always', vi: 'always: luôn luôn.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs1-u4-ex6-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.6 (Unscramble)',
      page: 49,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 49–50): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: 'Jane likes _______ the violin in her free time.', opts: ['played', 'playing', 'play', 'plays'], ans: 1, vi: 'like + V-ing → likes playing the violin.' },
      { num: 2, q: 'Do you like _______ the flowers? – Yes, I do.', opts: ['singing', 'playing', 'reading', 'watering'], ans: 3, vi: 'water the flowers: tưới hoa → watering.' },
      { num: 3, q: 'What do you do at the weekend? – I _______ read stories.', opts: ['often', 'sometime', 'rare', 'usual'], ans: 0, vi: 'Cần trạng từ tần suất đứng trước động từ "read" → often.' },
      { num: 4, q: 'My father never _______ the Internet at the weekend.', opts: ['to surf', 'surf', 'surfs', 'surfing'], ans: 2, vi: 'Chủ ngữ số ít "My father" ở hiện tại đơn → surfs.' },
      { num: 5, q: '_______ do they like doing in their free time? – They like watching TV.', opts: ['Why', 'Where', 'What', 'When'], ans: 2, vi: 'Hỏi thích làm gì → What do they like doing...?' },
      { num: 6, q: 'My grandparents like going _______ a walk in their free time.', opts: ['for', 'of', 'to', 'at'], ans: 0, vi: 'Cụm từ cố định: go for a walk (đi dạo).' },
      { num: 7, q: 'I always ride my _______ in the park on Sundays.', opts: ['violin', 'film', 'flower', 'bike'], ans: 3, vi: 'ride my bike: đạp xe.' },
      { num: 8, q: "Linh doesn't like the violin so she _______ plays it.", opts: ['often', 'usually', 'never', 'always'], ans: 2, vi: 'Không thích đàn vi-ô-lông nên không bao giờ chơi → never.' },
      { num: 9, q: 'Does he _______ to music on Fridays? – Yes, he does.', opts: ['listen often', 'often listen', 'often listening', 'listening often'], ans: 1, vi: 'Trạng từ tần suất đứng trước động từ thường, sau Does dùng V nguyên mẫu → often listen.' },
      { num: 10, q: 'Kim likes swimming. She _______ goes swimming in her free time.', opts: ['sometimes', 'rarely', 'usually', 'never'], ans: 2, vi: 'Kim thích bơi nên cô ấy thường xuyên đi bơi → usually.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u4-ex7-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.7 (Grammar MCQ)',
      page: 49,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Like + V-ing & Adverbs of Frequency',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 50): Complete the dialogue with the words in the box
  wbMultiBlank({
    id: 'g5-lcs1-u4-ex8-1',
    unitId: 'g5-unit-4',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.8 (Dialogue Cloze)',
    page: 50,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa John và Daisy.',
    questionText: 'Complete the dialogue between John and Daisy.',
    wordBank: ['watering', 'never', 'surf', 'usually', 'doing', 'walk'],
    segments: [
      'John: What do you like (1) ',
      ' in your free time, Daisy?\nDaisy: I like (2) ',
      ' the flowers in my garden. What about you?\nJohn: I like going for a (3) ',
      ' in the park.\nDaisy: Do you play the violin at the weekend?\nJohn: No, I (4) ',
      ' play it. I (5) ',
      ' watch cartoons and (6) ',
      ' the Internet.',
    ],
    blanks: [
      { answers: ['doing'] },
      { answers: ['watering'] },
      { answers: ['walk'] },
      { answers: ['never'] },
      { answers: ['usually'] },
      { answers: ['surf'] },
    ],
    grammarPoint: 'Dialogue Completion (Unit 4)',
    explanationVi: '(1) doing; (2) watering; (3) walk; (4) never; (5) usually; (6) surf.',
  }),

  // Exercise 9 (tr. 50–51): Fill in the blanks with the words in the box (Peter's free time)
  wbMultiBlank({
    id: 'g5-lcs1-u4-ex9-1',
    unitId: 'g5-unit-4',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.9 (Passage Cloze)',
    page: 50,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u4-activities.svg',
    instruction: 'Chọn từ trong khung để hoàn thành đoạn văn về hoạt động lúc rảnh của Peter.',
    questionText: 'Complete the passage about Peter with the words in the box.',
    wordBank: ['riding', 'often', 'never', 'plays', 'watering', 'goes'],
    segments: [
      'Peter likes playing sports in his free time. He (1) ',
      ' plays football with his friends in the school playground. Sometimes, he (2) ',
      ' badminton with his father in the backyard. Peter likes going swimming and (3) ',
      ' his bike, too. He usually (4) ',
      ' to the swimming pool on Saturdays. On Sundays, he often rides his bike around the lake near his house. Peter hates (5) ',
      ' the flowers. He (6) ',
      ' waters the flowers in his free time.',
    ],
    blanks: [
      { answers: ['often'] },
      { answers: ['plays'] },
      { answers: ['riding'] },
      { answers: ['goes'] },
      { answers: ['watering'] },
      { answers: ['never'] },
    ],
    grammarPoint: 'Present Simple & Adverbs of Frequency',
    explanationVi: '(1) often; (2) plays; (3) riding; (4) goes; (5) watering; (6) never.',
  }),

  // Exercise 10 (tr. 51): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, q: 'What does Peter like doing in his free time?', ans: ['He likes playing sports in his free time.', 'He likes playing sports, going swimming and riding his bike.'], vi: 'Đoạn văn: "Peter likes playing sports in his free time."' },
      { num: 2, q: 'Who does he sometimes play badminton with?', ans: ['He sometimes plays badminton with his father.', 'With his father.', 'His father.'], vi: 'Đoạn văn: "Sometimes, he plays badminton with his father in the backyard."' },
      { num: 3, q: 'Does Peter like going swimming?', ans: ['Yes, he does.'], vi: 'Đoạn văn: "Peter likes going swimming..." → Yes, he does.' },
      { num: 4, q: 'When does he often ride his bike around the lake near his house?', ans: ['He often rides his bike around the lake near his house on Sundays.', 'On Sundays.'], vi: 'Đoạn văn: "On Sundays, he often rides his bike around the lake near his house."' },
      { num: 5, q: 'Does Peter usually water the flowers in his free time?', ans: ["No, he doesn't."], vi: 'Đoạn văn: "He never waters the flowers in his free time." → No, he doesn\'t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u4-ex10-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.10 (Reading Q&A)',
      page: 51,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u4-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn về Peter và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 51–52): Look at the pictures and answer the questions (8 câu)
  ...(
    [
      { num: 1, q: 'What does she like doing in her free time?', ans: ['She likes playing the violin.'], img: '/assets/g5-adv-hk1/u4-violin.svg', vi: 'She likes playing the violin.' },
      { num: 2, q: 'What does he like doing in his free time?', ans: ['He likes surfing the Internet.'], img: '/assets/g5-adv-hk1/u4-surf-internet.svg', vi: 'He likes surfing the Internet.' },
      { num: 3, q: 'What does he like doing in his free time?', ans: ['He likes listening to music.'], img: '/assets/illustrations/scene-listen-music.png', vi: 'He likes listening to music.' },
      { num: 4, q: 'What does she like doing in her free time?', ans: ['She likes playing volleyball.'], img: '/assets/illustrations/wb-volleyball.png', vi: 'She likes playing volleyball.' },
      { num: 5, q: 'What does he like doing in his free time?', ans: ['He likes taking photos.'], img: '/assets/illustrations/wb-u20-take-photo.png', vi: 'He likes taking photos.' },
      { num: 6, q: 'What does she like doing in her free time?', ans: ['She likes roller skating.'], img: '/assets/illustrations/wb-rollerskate.png', vi: 'She likes roller skating.' },
      { num: 7, q: 'What does he like doing in his free time?', ans: ['He likes playing the guitar.'], img: '/assets/illustrations/wb-guitar.png', vi: 'He likes playing the guitar.' },
      { num: 8, q: 'What does she like doing in her free time?', ans: ['She likes going for a walk.'], img: '/assets/g5-intensive-hk2/u18-on-foot.svg', vi: 'She likes going for a walk.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u4-ex11-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.11 (Picture Q&A)',
      page: 51,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và viết câu trả lời đầy đủ (He/She likes + V-ing...).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Like + V-ing',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 52): Look at the table then write questions and answers (#2–8)
  ...(
    [
      { num: 2, name: 'Hoa', pron: 'She', adv: 'usually', vp: 'helps with the cooking', cue: 'Hoa | help with the cooking | usually' },
      { num: 3, name: 'Ron', pron: 'He', adv: 'always', vp: 'reads stories', cue: 'Ron | read stories | always' },
      { num: 4, name: 'Harry', pron: 'He', adv: 'sometimes', vp: 'rides his bike', cue: 'Harry | ride his bike | sometimes' },
      { num: 5, name: 'Mandy', pron: 'She', adv: 'usually', vp: 'plays chess', cue: 'Mandy | play chess | usually' },
      { num: 6, name: 'Anna', pron: 'She', adv: 'always', vp: 'waters the flowers', cue: 'Anna | water the flowers | always' },
      { num: 7, name: 'Quang', pron: 'He', adv: 'often', vp: 'watches cartoons', cue: 'Quang | watch cartoons | often' },
      { num: 8, name: 'Mary', pron: 'She', adv: 'usually', vp: 'goes shopping', cue: 'Mary | go shopping | usually' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u4-ex12-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.12 (Table Q&A)',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng gợi ý, hoàn thành câu hỏi và câu trả lời về hoạt động cuối tuần.',
      questionText: `Bảng gợi ý: ${it.cue}`,
      segments: ['Q: ', '?\nA: ', '.'],
      blanks: [
        { answers: [`What does ${it.name} do at the weekend`] },
        { answers: [`${it.pron} ${it.adv} ${it.vp}`] },
      ],
      grammarPoint: 'What does ... do at the weekend?',
      explanationVi: `What does ${it.name} do at the weekend? – ${it.pron} ${it.adv} ${it.vp}.`,
    })
  ),

  // Exercise 13 (tr. 53): Match the question in column A with the suitable answer in column B
  wbMatch({
    id: 'g5-lcs1-u4-ex13-1',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.13 (Q&A Matching)',
    page: 53,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match the question in column A with the suitable answer in column B.',
    pairs: [
      { leftText: '1. What do you like doing in your free time?', rightLetter: 'D', rightText: 'I like playing football with my friends.' },
      { leftText: '2. What do you do at the weekend?', rightLetter: 'A', rightText: 'I usually water the flowers.' },
      { leftText: '3. Does your sister like reading stories?', rightLetter: 'F', rightText: 'Yes, she does.' },
      { leftText: '4. What does your father do on Sundays?', rightLetter: 'B', rightText: 'He often goes for a walk in the park.' },
      { leftText: '5. Do you like playing the violin?', rightLetter: 'C', rightText: "No, I don't. I like playing the guitar." },
      { leftText: '6. What does she like doing in her free time?', rightLetter: 'E', rightText: 'She likes surfing the Internet.' },
    ],
    grammarPoint: 'Questions & Answers (Unit 4)',
    explanationVi: 'Đáp án chuẩn: 1–D, 2–A, 3–F, 4–B, 5–C, 6–E.',
  }),

  // Exercise 14 (tr. 53): Underline the mistake in each sentence and correct it (8 câu)
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-1',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 1,
    sourceDocument: SRC,
    sentence: 'What do you like do in your free time?',
    wrongToken: 'do',
    wrongTokenIndexOverride: 4,
    replacements: ['doing'],
    correctedSentence: 'What do you like doing in your free time?',
    explanationVi: 'Sau "like" dùng V-ing → What do you like doing in your free time?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-2',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Kim rare goes camping at the weekend.',
    wrongToken: 'rare',
    replacements: ['rarely'],
    correctedSentence: 'Kim rarely goes camping at the weekend.',
    explanationVi: 'Cần trạng từ tần suất "rarely" (hiếm khi) đứng trước động từ "goes".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-3',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Ngoc sometimes play the piano to entertain her family.',
    wrongToken: 'play',
    replacements: ['plays'],
    correctedSentence: 'Ngoc sometimes plays the piano to entertain her family.',
    explanationVi: 'Chủ ngữ số ít "Ngoc" ở hiện tại đơn → plays.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-4',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 4,
    sourceDocument: SRC,
    sentence: "Are you like riding your bike in the park? - No, I don't.",
    wrongToken: 'Are',
    replacements: ['Do'],
    correctedSentence: "Do you like riding your bike in the park? - No, I don't.",
    explanationVi: 'Câu hỏi với động từ thường "like" dùng trợ động từ "Do".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-5',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 5,
    sourceDocument: SRC,
    sentence: 'I always play table tennis with my brother in Sundays.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'I always play table tennis with my brother on Sundays.',
    explanationVi: 'Trước thứ trong tuần dùng giới từ "on" → on Sundays.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-6',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Peter likes surfing the Internet on his free time.',
    wrongToken: 'on',
    replacements: ['in'],
    correctedSentence: 'Peter likes surfing the Internet in his free time.',
    explanationVi: 'Cụm từ cố định: in his free time (trong thời gian rảnh).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-7',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 7,
    sourceDocument: SRC,
    sentence: 'Does she always helps her mother with the cooking?',
    wrongToken: 'helps',
    replacements: ['help'],
    correctedSentence: 'Does she always help her mother with the cooking?',
    explanationVi: 'Sau trợ động từ "Does", động từ chính về nguyên mẫu → help.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u4-ex14-8',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.14 (Error Correction)',
    page: 53,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Linda listens usually to music in her free time.',
    customTokens: ['Linda', 'listens usually', 'to', 'music', 'in', 'her', 'free', 'time.'],
    wrongToken: 'listens usually',
    wrongTokenIndexOverride: 1,
    replacements: ['usually listens'],
    correctedSentence: 'Linda usually listens to music in her free time.',
    explanationVi: 'Trạng từ tần suất "usually" đứng TRƯỚC động từ thường → usually listens.',
  }),

  // Exercise 15 (tr. 54): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      { num: 1, tokens: ['doing', 'What', 'like', 'he', 'does', 'in', 'free time?', 'his'], ans: ['What does he like doing in his free time?'], vi: 'What does he like doing in his free time?' },
      { num: 2, tokens: ['shopping', 'I', 'with', 'go', 'often', 'at', 'my mother', 'the weekend.'], ans: ['I often go shopping with my mother at the weekend.'], vi: 'I often go shopping with my mother at the weekend.' },
      { num: 3, tokens: ['reads', 'Oliver', 'on', 'stories', 'sometimes', 'Mondays.'], ans: ['Oliver sometimes reads stories on Mondays.'], vi: 'Oliver sometimes reads stories on Mondays.' },
      { num: 4, tokens: ['for', 'likes', 'going', 'She', 'a', 'walk', 'in', 'her free time.'], ans: ['She likes going for a walk in her free time.'], vi: 'She likes going for a walk in her free time.' },
      { num: 5, tokens: ['usually', 'Kevin', 'photos', 'takes', 'at', 'the weekend.'], ans: ['Kevin usually takes photos at the weekend.'], vi: 'Kevin usually takes photos at the weekend.' },
      { num: 6, tokens: ['like', 'Do', 'the', 'watering', 'they', 'flowers', 'in', 'their free time?'], ans: ['Do they like watering the flowers in their free time?'], vi: 'Do they like watering the flowers in their free time?' },
      { num: 7, tokens: ['chess', 'Sofia', 'plays', 'never', 'on', 'Sundays.'], ans: ['Sofia never plays chess on Sundays.'], vi: 'Sofia never plays chess on Sundays.' },
      { num: 8, tokens: ['films', 'What', 'of', 'type', 'do', 'like', 'you', 'watching?'], ans: ['What type of films do you like watching?'], vi: 'What type of films do you like watching?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u4-ex15-${it.num}`,
      unitId: 'g5-unit-4',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 4 · Ex.15 (Word Reorder)',
      page: 54,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];

export const G5_INTENSIVE_HK1_U3_U4_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
