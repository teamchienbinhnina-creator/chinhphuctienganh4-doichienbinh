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
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK1_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs1-u7-p1',
    title: 'Unit 7 (Luyện chuyên sâu) – Ex.9 & Ex.10: Nhung, Mai & Hung',
    page: 83,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-adv-hk1/u7-group-work.svg',
    content:
      'Nhung has two best friends, Mai and Hung. They study (1) _______ the same class, yet each enjoys a different school activity. Nhung loves reading books because it (2) _______ her discover new things. Mai enjoys (3) _______ badminton to stay healthy. Hung loves (4) _______ Maths problems because he finds it useful. None of them enjoys playing chess — they think (5) _______ complex and boring.',
  }),
  wbPassage({
    id: 'g5-lcs1-u8-p1',
    title: 'Unit 8 (Luyện chuyên sâu) – Ex.10 & Ex.11: Quang & Trung',
    page: 95,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk1/u8-study-corner.svg',
    content:
      'Quang keeps his school things in many spots around his room: his school bag sits on the bed, his notebooks are inside the school bag, his pencil case is beside the clock, his rulers lie under the desk, and his crayons sit in front of the lamp. His brother Trung is very different and super tidy — all of Trung’s school things stay inside his school bag, which he puts neatly on the chair.',
  }),
];

export const G5_INTENSIVE_HK1_U7_U8_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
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
  // UNIT 7: OUR FAVOURITE SCHOOL ACTIVITIES (tr. 81–87)
  // =========================================================================

  wbColumnSort({
    id: 'g5-lcs1-u7-ex1-1',
    unitId: 'g5-unit-7',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.1 (Word Stress Sort)',
    page: 81,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 10 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Sort each word into the correct stressed-syllable column.',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'swimming, 'reading", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: be'fore, de'cide", accentColor: 'violet' },
    ],
    items: [
      { text: 'swimming', correctColumnId: 's1', ipa: '/ˈswɪmɪŋ/' },
      { text: 'writing', correctColumnId: 's1', ipa: '/ˈraɪtɪŋ/' },
      { text: 'problem', correctColumnId: 's1', ipa: '/ˈprɒbləm/' },
      { text: 'before', correctColumnId: 's2', ipa: '/bɪˈfɔː(r)/' },
      { text: 'dancing', correctColumnId: 's1', ipa: '/ˈdɑːnsɪŋ/' },
      { text: 'project', correctColumnId: 's1', ipa: '/ˈprɒdʒekt/' },
      { text: 'decide', correctColumnId: 's2', ipa: '/dɪˈsaɪd/' },
      { text: 'correct', correctColumnId: 's2', ipa: '/kəˈrekt/' },
      { text: 'singing', correctColumnId: 's1', ipa: '/ˈsɪŋɪŋ/' },
      { text: 'between', correctColumnId: 's2', ipa: '/bɪˈtwiːn/' },
    ],
    grammarPoint: 'Word Stress (V-ing Gerunds Unit 7)',
    explanationVi: "Trọng âm 1: 'swimming, 'writing, 'problem, 'dancing, 'project, 'singing. Trọng âm 2: be'fore, de'cide, co'rrect, be'tween.",
  }),

  ...(
    [
      { num: 1, opts: ['solving', 'playing', 'reading', 'guitar'], ans: 3, vi: "guitar /ɡɪˈtɑː(r)/ nhấn âm 2; solving, playing, reading nhấn âm 1." },
      { num: 2, opts: ['project', 'problem', 'enjoy', 'football'], ans: 2, vi: "enjoy /ɪnˈdʒɔɪ/ nhấn âm 2; project, problem, football nhấn âm 1." },
      { num: 3, opts: ['because', 'dancing', 'painting', 'singing'], ans: 0, vi: "because /bɪˈkɒz/ nhấn âm 2; dancing, painting, singing nhấn âm 1." },
      { num: 4, opts: ['swimming', 'before', 'writing', 'reading'], ans: 1, vi: "before /bɪˈfɔː(r)/ nhấn âm 2; swimming, writing, reading nhấn âm 1." },
      { num: 5, opts: ['upstairs', 'champion', 'famous', 'useful'], ans: 0, vi: "upstairs /ˌʌpˈsteəz/ nhấn âm 2; champion, famous, useful nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u7-ex2-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.2 (Odd Stress)',
      page: 81,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Choose the word with a different stress pattern.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Unit 7)',
      explanationVi: it.vi,
    })
  ),

  wbMcq({
    id: 'g5-lcs1-u7-ph-1',
    unitId: 'g5-unit-7',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ngữ âm (Odd Sound)',
    page: 80,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. pl[ay]   B. p[ai]nt   C. g[a]me   D. m[a]ths',
    options: ['play', 'paint', 'game', 'maths'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /eɪ/ vs /æ/',
    explanationVi: 'maths phát âm /æ/; play, paint, game phát âm /eɪ/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u7-ph-2',
    unitId: 'g5-unit-7',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ngữ âm (Odd Sound)',
    page: 80,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. r[ea]d   B. t[ea]ch   C. sp[ea]k   D. br[ea]k',
    options: ['read', 'teach', 'speak', 'break'],
    correctIndex: 3,
    grammarPoint: 'Vowel Digraph ea: /iː/ vs /eɪ/',
    explanationVi: 'break phát âm /eɪ/; read, teach, speak phát âm /iː/.',
  }),

  ...(
    [
      { num: 1, tpl: 'd_ pr_jec_s', ans: 'do projects', img: '/assets/g5-intensive-hk1/u7-do-projects.svg', vi: 'do projects: làm dự án.' },
      { num: 2, tpl: 'p_ay g_m_s', ans: 'play games', img: '/assets/illustrations/wb-u15-game.png', vi: 'play games: chơi trò chơi.' },
      { num: 3, tpl: 's_lve Ma_hs prob_ems', ans: 'solve Maths problems', img: '/assets/g5-intensive-hk1/u7-solve-maths.svg', vi: 'solve Maths problems: giải bài toán.' },
      { num: 4, tpl: 'r__d bo__s', ans: 'read books', img: '/assets/g5-intensive-hk2/u17-reading-book.svg', vi: 'read books: đọc sách.' },
      { num: 5, tpl: 'pla_ ch_s_', ans: 'play chess', img: '/assets/illustrations/wb-chess.png', vi: 'play chess: chơi cờ vua.' },
      { num: 6, tpl: 'f__', ans: 'fun', img: '/assets/adv-hk1/ph-happy.svg', vi: 'fun: vui vẻ.' },
      { num: 7, tpl: 'g_o_p wor_', ans: 'group work', img: '/assets/g5-adv-hk1/u7-group-work.svg', vi: 'group work: làm việc nhóm.' },
      { num: 8, tpl: 'i_ter_stin_', ans: 'interesting', img: '/assets/g5-adv-hk1/u7-enjoy.svg', vi: 'interesting: thú vị.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u7-ex3-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.3 (Missing Letters)',
      page: 81,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ/cụm từ.',
      questionText: `Look at the picture and complete the word: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, bad: 'atctivity', ans: 'activity', vi: 'Bỏ chữ "t" thừa → activity (hoạt động).' },
      { num: 2, bad: 'propblem', ans: 'problem', vi: 'Bỏ chữ "p" thừa → problem (vấn đề, bài toán).' },
      { num: 3, bad: 'usseful', ans: 'useful', vi: 'Bỏ 1 chữ "s" thừa → useful (hữu ích).' },
      { num: 4, bad: 'fuun', ans: 'fun', vi: 'Bỏ 1 chữ "u" thừa → fun (vui vẻ).' },
      { num: 5, bad: 'sieng', ans: 'sing', vi: 'Bỏ chữ "e" thừa → sing (hát).' },
      { num: 6, bad: 'Macths', ans: 'Maths', vi: 'Bỏ chữ "c" thừa → Maths (môn Toán).' },
      { num: 7, bad: 'thintk', ans: 'think', vi: 'Bỏ chữ "t" thứ hai → think (nghĩ).' },
      { num: 8, bad: 'readimng', ans: 'reading', vi: 'Bỏ chữ "m" thừa → reading (đọc sách).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u7-ex4-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.4 (Remove Extra Letter)',
      page: 82,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Bỏ 1 chữ cái bị thừa và viết lại từ tiếng Anh đúng.',
      questionText: `Remove one extra letter: "${it.bad}" → _______`,
      answers: [it.ans, it.ans.toLowerCase()],
      grammarPoint: 'Spelling (Unit 7)',
      explanationVi: it.vi,
    })
  ),

  wbMatch({
    id: 'g5-lcs1-u7-ex5-1',
    unitId: 'g5-unit-7',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.5 (Collocation Matching)',
    page: 82,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối động từ ở cột A với danh từ/cụm danh từ phù hợp ở cột B.',
    questionText: 'Match the verbs with the correct nouns or noun phrases.',
    pairs: [
      { leftText: '1. solve', rightLetter: 'D', rightText: 'Maths problems' },
      { leftText: '2. read', rightLetter: 'E', rightText: 'books' },
      { leftText: '3. play', rightLetter: 'A', rightText: 'games' },
      { leftText: '4. do', rightLetter: 'C', rightText: 'projects' },
      { leftText: '5. paint', rightLetter: 'B', rightText: 'pictures' },
    ],
    grammarPoint: 'Verb + Noun Collocations (Unit 7)',
    explanationVi: 'Đáp án chuẩn: 1–D, 2–E, 3–A, 4–C, 5–B.',
  }),

  ...(
    [
      { num: 1, sc: 'p-j-t-e-o-r-c', ans: 'project', vi: 'project: dự án.' },
      { num: 2, sc: 'l-e-v-s-o', ans: 'solve', vi: 'solve: giải quyết.' },
      { num: 3, sc: 'r-p-u-g-o', ans: 'group', vi: 'group: nhóm.' },
      { num: 4, sc: 'l-s-u-e-f-u', ans: 'useful', vi: 'useful: hữu ích.' },
      { num: 5, sc: 'p-e-m-b-o-r-l', ans: 'problem', vi: 'problem: bài toán, vấn đề.' },
      { num: 6, sc: 't-y-c-i-a-i-v-t', ans: 'activity', vi: 'activity: hoạt động.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs1-u7-ex6-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.6 (Unscramble)',
      page: 82,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, q: 'What school _______ do you like? – I like reading books.', opts: ['subject', 'activity', 'sport', 'room'], ans: 1, vi: 'reading books là hoạt động ở trường → activity.' },
      { num: 2, q: "Does Linda like _______? – No, she doesn't.", opts: ['singing', 'sing', 'sang', 'sings'], ans: 0, vi: 'like + V-ing → singing.' },
      { num: 3, q: 'Why do you like playing games? – Because I think _______ fun.', opts: ['its', 'it', 'it does', "it's"], ans: 3, vi: "Because I think it's fun." },
      { num: 4, q: 'Linh thinks doing projects is good _______ group work.', opts: ['at', 'on', 'for', 'of'], ans: 2, vi: 'be good for...: tốt cho...' },
      { num: 5, q: 'His favourite school activity is _______ Maths problems.', opts: ['solving', 'playing', 'dancing', 'painting'], ans: 0, vi: 'solve Maths problems → solving.' },
      { num: 6, q: 'My brother thinks reading books _______ interesting.', opts: ['are', 'is', 'were', 'am'], ans: 1, vi: 'Chủ ngữ V-ing chia động từ số ít → is.' },
      { num: 7, q: "What's Tom doing? – He _______ the guitar.", opts: ['is playing', 'plays', 'playing', 'played'], ans: 0, vi: 'Hiện tại tiếp diễn → is playing.' },
      { num: 8, q: 'Why does he like playing football? – _______ he wants to be a famous footballer.', opts: ['Very', 'Though', 'Because', 'So'], ans: 2, vi: 'Trả lời Why dùng Because.' },
      { num: 9, q: 'My classmates have _______ favourite school activities.', opts: ['differ', 'differently', 'difference', 'different'], ans: 3, vi: 'Tính từ trước danh từ → different.' },
      { num: 10, q: "Lan doesn't like _______ books. She likes _______ projects.", opts: ['reading - doing', 'read - doing', 'read - do', 'reading - do'], ans: 0, vi: 'like + V-ing → reading - doing.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u7-ex7-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.7 (Grammar MCQ)',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'School Activities & Reasons',
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, opts: ['play', 'read', 'solve', 'game'], ans: 3, vi: 'game là danh từ; play, read, solve là động từ.' },
      { num: 2, opts: ['singing', 'interesting', 'dancing', 'painting'], ans: 1, vi: 'interesting là tính từ; các từ còn lại là hoạt động (V-ing).' },
      { num: 3, opts: ['football', 'singer', 'scientist', 'teacher'], ans: 0, vi: 'football là môn thể thao; các từ còn lại là nghề nghiệp.' },
      { num: 4, opts: ['good', 'group', 'interesting', 'useful'], ans: 1, vi: 'group là danh từ; good, interesting, useful là tính từ.' },
      { num: 5, opts: ['like', 'love', 'enjoy', 'Maths'], ans: 3, vi: 'Maths là môn học; like, love, enjoy là động từ chỉ sở thích.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u7-ex8-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.8 (Odd One Out)',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 7)',
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, q: 'Chỗ trống (1): They study (1) _______ the same class.', opts: ['to', 'of', 'on', 'in'], ans: 3, vi: 'in the same class: học cùng lớp.' },
      { num: 2, q: 'Chỗ trống (2): ...because it (2) _______ her learn new things.', opts: ['helps', 'help', 'helping', 'to help'], ans: 0, vi: 'Chủ ngữ số ít "it" → helps.' },
      { num: 3, q: 'Chỗ trống (3): Mai enjoys (3) _______ badminton.', opts: ['play', 'playing', 'played', 'plays'], ans: 1, vi: 'enjoy + V-ing → playing.' },
      { num: 4, q: 'Chỗ trống (4): Hung loves (4) _______ Maths problems.', opts: ['swimming', 'painting', 'solving', 'singing'], ans: 2, vi: 'solve Maths problems → solving.' },
      { num: 5, q: 'Chỗ trống (5): They think (5) _______ complex and boring.', opts: ['are they', 'it is', 'is it', 'they are'], ans: 1, vi: 'playing chess (số ít) → it is.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u7-ex9-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.9 (Cloze MCQ)',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u7-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, st: 'Nhung, Mai and Hung study in different classes.', isTrue: false, vi: 'Cả ba học cùng lớp (in the same class) → False.' },
      { num: 2, st: "Nhung's favourite activity is reading books.", isTrue: true, vi: 'Nhung thích đọc sách → True.' },
      { num: 3, st: "Mai loves playing football because it's good for her health.", isTrue: false, vi: 'Mai thích chơi cầu lông (badminton) → False.' },
      { num: 4, st: 'Hung thinks solving Maths problems is complex and boring.', isTrue: false, vi: 'Hung thấy giải Toán hữu ích (useful) → False.' },
      { num: 5, st: 'Nhung, Mai and Hung hate playing chess.', isTrue: true, vi: 'Cả ba đều không thích chơi cờ vua → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u7-ex10-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.10 (Reading True/False)',
      page: 84,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u7-p1',
      statement: it.st,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  wbMatch({
    id: 'g5-lcs1-u7-ex11-1',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.11 (Q&A Matching)',
    page: 84,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match each question with its suitable answer.',
    pairs: [
      { leftText: '1. What school activity does your brother like?', rightLetter: 'C', rightText: 'He likes doing projects.' },
      { leftText: '2. Why does he like playing games?', rightLetter: 'D', rightText: "Because he thinks it's fun." },
      { leftText: '3. Does she like singing and dancing?', rightLetter: 'A', rightText: 'Yes, she does.' },
      { leftText: "4. What school activity doesn't he like?", rightLetter: 'E', rightText: "He doesn't like solving Maths problems." },
      { leftText: "5. Why doesn't she like reading books?", rightLetter: 'B', rightText: "Because she thinks it isn't interesting." },
    ],
    grammarPoint: 'Questions & Answers (Unit 7)',
    explanationVi: 'Đáp án chuẩn: 1–C, 2–D, 3–A, 4–E, 5–B.',
  }),

  // Exercise 12 (tr. 85): Look at the cues and write questions & answers about school activities (6 câu)
  ...(
    [
      {
        num: 1,
        cue: 'he / do projects / good for group work',
        qAns: ['What school activity does he like?'],
        aAns: [
          "He likes doing projects because he thinks it's good for group work.",
          'He likes doing projects because he thinks it is good for group work.',
        ],
        vi: "What school activity does he like? — He likes doing projects because he thinks it's good for group work.",
      },
      {
        num: 2,
        cue: 'she / read books / interesting',
        qAns: ['What school activity does she like?'],
        aAns: [
          "She likes reading books because she thinks it's interesting.",
          'She likes reading books because she thinks it is interesting.',
        ],
        vi: "What school activity does she like? — She likes reading books because she thinks it's interesting.",
      },
      {
        num: 3,
        cue: 'your brother / solve maths problems / useful',
        qAns: ['What school activity does your brother like?'],
        aAns: [
          "He likes solving maths problems because he thinks it's useful.",
          'He likes solving maths problems because he thinks it is useful.',
        ],
        vi: "What school activity does your brother like? — He likes solving maths problems because he thinks it's useful.",
      },
      {
        num: 4,
        cue: 'Mai / play games / fun',
        qAns: ['What school activity does Mai like?'],
        aAns: [
          "She likes playing games because she thinks it's fun.",
          'She likes playing games because she thinks it is fun.',
        ],
        vi: "What school activity does Mai like? — She likes playing games because she thinks it's fun.",
      },
      {
        num: 5,
        cue: 'Nam / play chess / clever and fun',
        qAns: ['What school activity does Nam like?'],
        aAns: [
          "He likes playing chess because he thinks it's clever and fun.",
          'He likes playing chess because he thinks it is clever and fun.',
        ],
        vi: "What school activity does Nam like? — He likes playing chess because he thinks it's clever and fun.",
      },
      {
        num: 6,
        cue: 'your sister / sing and dance / exciting',
        qAns: ['What school activity does your sister like?'],
        aAns: [
          "She likes singing and dancing because she thinks it's exciting.",
          'She likes singing and dancing because she thinks it is exciting.',
        ],
        vi: "What school activity does your sister like? — She likes singing and dancing because she thinks it's exciting.",
      },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u7-ex12-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.12 (Cue Q&A)',
      page: 85,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào từ gợi ý, viết câu hỏi "What school activity does ... like?" và câu trả lời kèm lý do "because ... thinks it\'s ...".',
      questionText: `Gợi ý ${it.num}: ${it.cue}`,
      segments: ['Question: ', '\nAnswer: ', ''],
      blanks: [
        { answers: [...it.qAns] },
        { answers: [...it.aAns] },
      ],
      grammarPoint: 'What school activity does ... like? / Why ...? – Because ...',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 85): Write questions for the underlined words (5 câu)
  ...(
    [
      {
        num: 1,
        q: 'Đặt câu hỏi cho phần in đậm: He likes **playing games** at school.',
        ans: ['What school activity does he like?', 'What does he like doing at school?'],
        vi: 'Hỏi hoạt động yêu thích ở trường → What school activity does he like?',
      },
      {
        num: 2,
        q: "Đặt câu hỏi cho phần in đậm: She likes solving maths problems **because she thinks it's useful**.",
        ans: ['Why does she like solving maths problems?'],
        vi: 'Hỏi lý do (because...) → Why does she like solving maths problems?',
      },
      {
        num: 3,
        q: 'Đặt câu hỏi cho phần in đậm: **Yes**, he likes reading books.',
        ans: ['Does he like reading books?'],
        vi: 'Câu trả lời Yes với chủ ngữ "he" → Does he like reading books?',
      },
      {
        num: 4,
        q: "Đặt câu hỏi cho phần in đậm: They like doing projects **because they think it's good for group work**.",
        ans: ['Why do they like doing projects?'],
        vi: 'Hỏi lý do với chủ ngữ số nhiều "they" → Why do they like doing projects?',
      },
      {
        num: 5,
        q: 'Đặt câu hỏi cho phần in đậm: My favourite school activity is **dancing**.',
        ans: ["What's your favourite school activity?", 'What is your favourite school activity?'],
        vi: "Hỏi hoạt động yêu thích nhất → What's your favourite school activity?",
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u7-ex13-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.13 (Make Questions)',
      page: 85,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi phù hợp cho phần in đậm.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Making Questions – School Activities & Reasons',
      explanationVi: it.vi,
    })
  ),

  wbMatch({
    id: 'g5-lcs1-u7-ex14-1',
    unitId: 'g5-unit-7',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.14 (Dialogue Ordering)',
    page: 85,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng (1 → 7) cho đoạn hội thoại giữa Ben và Luna.',
    questionText: 'Order the sentences to form a logical dialogue (1F đã cho sẵn).',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'F', rightText: "Ben: Where's Harry? I don't see him in the classroom." },
      { leftText: 'Câu 2', rightLetter: 'C', rightText: "Luna: He's playing volleyball in the school gym." },
      { leftText: 'Câu 3', rightLetter: 'A', rightText: 'Ben: Why does he like it?' },
      { leftText: 'Câu 4', rightLetter: 'E', rightText: 'Luna: Because he wants to be a famous volleyball player in the future.' },
      { leftText: 'Câu 5', rightLetter: 'B', rightText: "Ben: That's great! Do you like playing volleyball?" },
      { leftText: 'Câu 6', rightLetter: 'D', rightText: "Luna: No, I don't. I'm not good at playing sports." },
      { leftText: 'Câu 7', rightLetter: 'G', rightText: "Ben: Well, I think you should try. It's fun and it can help you stay fit." },
    ],
    grammarPoint: 'Dialogue Flow (Unit 7)',
    explanationVi: 'Thứ tự chuẩn: 1–F → 2–C → 3–A → 4–E → 5–B → 6–D → 7–G.',
  }),

  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-1',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 1,
    sourceDocument: SRC,
    sentence: 'What school activity does your sister likes?',
    wrongToken: 'likes?',
    replacements: ['like', 'like?'],
    correctedSentence: 'What school activity does your sister like?',
    explanationVi: 'Sau "does" động từ về nguyên mẫu → like.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-2',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Playing games are his favourite activity.',
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: 'Playing games is his favourite activity.',
    explanationVi: 'Chủ ngữ V-ing chia số ít → is.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-3',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 3,
    sourceDocument: SRC,
    sentence: "Why they don't like reading stories?",
    customTokens: ['Why', "they don't", 'like', 'reading', 'stories?'],
    wrongToken: "they don't",
    wrongTokenIndexOverride: 1,
    replacements: ["don't they"],
    correctedSentence: "Why don't they like reading stories?",
    explanationVi: "Đảo trợ động từ lên trước chủ ngữ → Why don't they...?",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-4',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Kim likes playing the guitar and paint pictures.',
    wrongToken: 'paint',
    replacements: ['painting'],
    correctedSentence: 'Kim likes playing the guitar and painting pictures.',
    explanationVi: 'Song song sau "likes" dùng V-ing → painting.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-5',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 5,
    sourceDocument: SRC,
    sentence: "Nancy's solves Maths problems in the library.",
    wrongToken: 'solves',
    replacements: ['solving'],
    correctedSentence: "Nancy's solving Maths problems in the library.",
    explanationVi: "Sau \"Nancy's\" (= Nancy is) dùng V-ing → solving.",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-6',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Quang thinks playing football is very interest.',
    wrongToken: 'interest.',
    replacements: ['interesting', 'interesting.'],
    correctedSentence: 'Quang thinks playing football is very interesting.',
    explanationVi: 'Cần tính từ → interesting.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-7',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 7,
    sourceDocument: SRC,
    sentence: "She likes dancing because she think it's fun.",
    wrongToken: 'think',
    replacements: ['thinks'],
    correctedSentence: "She likes dancing because she thinks it's fun.",
    explanationVi: 'Chủ ngữ ngôi 3 số ít "she" → thinks.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u7-ex15-8',
    unitId: 'g5-unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.15 (Error Correction)',
    page: 86,
    num: 8,
    sourceDocument: SRC,
    sentence: 'My favourite school activity are drawing and swimming.',
    wrongToken: 'activity',
    replacements: ['activities'],
    correctedSentence: 'My favourite school activities are drawing and swimming.',
    explanationVi: 'Có 2 hoạt động và động từ "are" → activities.',
  }),

  ...(
    [
      { num: 1, tokens: ['does', 'school', 'he', 'What', 'activities', 'like?'], ans: ['What school activities does he like?'], vi: 'What school activities does he like?' },
      { num: 2, tokens: ['problems', 'is', 'activity.', 'Maths', 'my', 'Solving', 'favourite'], ans: ['Solving Maths problems is my favourite activity.'], vi: 'Solving Maths problems is my favourite activity.' },
      { num: 3, tokens: ['your', 'Why', 'like', "doesn't", 'playing', 'chess?', 'sister'], ans: ["Why doesn't your sister like playing chess?"], vi: "Why doesn't your sister like playing chess?" },
      { num: 4, tokens: ['not', 'thinks', 'fun.', 'painting', 'Mark', 'is'], ans: ['Mark thinks painting is not fun.'], vi: 'Mark thinks painting is not fun.' },
      { num: 5, tokens: ['have', 'activities.', 'and John', 'favourite', 'Emily', 'different'], ans: ['Emily and John have different favourite activities.'], vi: 'Emily and John have different favourite activities.' },
      { num: 6, tokens: ['doing', 'group work.', 'think', 'is', 'for', 'We', 'good', 'projects'], ans: ['We think doing projects is good for group work.'], vi: 'We think doing projects is good for group work.' },
      { num: 7, tokens: ['thinks', 'not', 'reading', 'Trang', 'interesting.', 'is'], ans: ['Trang thinks reading is not interesting.'], vi: 'Trang thinks reading is not interesting.' },
      { num: 8, tokens: ['like', 'because', 'They', 'think', "it's", 'swimming', 'useful.', 'they'], ans: ["They like swimming because they think it's useful."], vi: "They like swimming because they think it's useful." },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u7-ex16-${it.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 7 · Ex.16 (Word Reorder)',
      page: 86,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 8: IN OUR CLASSROOM (tr. 92–98)
  // =========================================================================

  ...(
    [
      { num: 1, opts: ['above', 'beside', 'over', 'between'], ans: 2, vi: "over /ˈəʊvə(r)/ nhấn âm 1; above, beside, between nhấn âm 2." },
      { num: 2, opts: ['pencil', 'under', 'behind', 'ruler'], ans: 2, vi: "behind /bɪˈhaɪnd/ nhấn âm 2; pencil, under, ruler nhấn âm 1." },
      { num: 3, opts: ['beside', 'window', 'crayon', 'picture'], ans: 0, vi: "beside /bɪˈsaɪd/ nhấn âm 2; window, crayon, picture nhấn âm 1." },
      { num: 4, opts: ['bookcase', 'eraser', 'notebook', 'photo'], ans: 1, vi: "eraser /ɪˈreɪzə(r)/ nhấn âm 2; bookcase, notebook, photo nhấn âm 1." },
      { num: 5, opts: ['computer', 'classroom', 'table', 'after'], ans: 0, vi: "computer /kəmˈpjuːtə(r)/ nhấn âm 2; classroom, table, after nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u8-ex1-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.1 (Odd Stress)',
      page: 92,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Choose the word with a different stress pattern.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Prepositions & Classroom Objects)',
      explanationVi: it.vi,
    })
  ),

  wbColumnSort({
    id: 'g5-lcs1-u8-ex2-1',
    unitId: 'g5-unit-8',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.2 (Word Stress Sort)',
    page: 92,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 9 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: "Sort the words by their stressed syllable (0. a'bove là ví dụ).",
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'under, 'crayon", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: a'bove, be'side", accentColor: 'violet' },
    ],
    items: [
      { text: 'under', correctColumnId: 's1', ipa: '/ˈʌndə(r)/' },
      { text: 'picture', correctColumnId: 's1', ipa: '/ˈpɪktʃə(r)/' },
      { text: 'window', correctColumnId: 's1', ipa: '/ˈwɪndəʊ/' },
      { text: 'crayon', correctColumnId: 's1', ipa: '/ˈkreɪən/' },
      { text: 'beside', correctColumnId: 's2', ipa: '/bɪˈsaɪd/' },
      { text: 'table', correctColumnId: 's1', ipa: '/ˈteɪbl/' },
      { text: 'behind', correctColumnId: 's2', ipa: '/bɪˈhaɪnd/' },
      { text: 'tidy', correctColumnId: 's1', ipa: '/ˈtaɪdi/' },
      { text: 'notebook', correctColumnId: 's1', ipa: '/ˈnəʊtbʊk/' },
    ],
    grammarPoint: 'Word Stress (Unit 8)',
    explanationVi: "Trọng âm 1: 'under, 'picture, 'window, 'crayon, 'table, 'tidy, 'notebook. Trọng âm 2: be'side, be'hind.",
  }),

  wbMcq({
    id: 'g5-lcs1-u8-ph-1',
    unitId: 'g5-unit-8',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ngữ âm (Odd Sound)',
    page: 91,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. gl[ue]   B. r[u]ler   C. bl[ue]   D. [u]nder',
    options: ['glue', 'ruler', 'blue', 'under'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /uː/ vs /ʌ/',
    explanationVi: 'under phát âm /ʌ/; glue, ruler, blue phát âm /uː/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u8-ph-2',
    unitId: 'g5-unit-8',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ngữ âm (Odd Sound)',
    page: 91,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. m[a]p   B. b[a]g   C. l[a]mp   D. cr[a]yon',
    options: ['map', 'bag', 'lamp', 'crayon'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /æ/ vs /eɪ/',
    explanationVi: 'crayon phát âm /eɪ/; map, bag, lamp phát âm /æ/.',
  }),

  ...(
    [
      { num: 1, tpl: 'e_as__', ans: 'eraser', img: '/assets/g5-adv-hk1/u2-dem4-eraser-map.svg', vi: 'eraser: cục tẩy.' },
      { num: 2, tpl: 'cr_y__', ans: 'crayon', img: '/assets/g5-adv-hk1/u8-crayon.svg', vi: 'crayon: bút sáp màu.' },
      { num: 3, tpl: 's_t s_u_re', ans: 'set square', img: '/assets/g5-adv-hk1/u8-set-square.svg', vi: 'set square: thước ê-ke.' },
      { num: 4, tpl: 'gl__ stic_', ans: 'glue stick', img: '/assets/g5-adv-hk1/u8-glue-stick.svg', vi: 'glue stick: hồ dán khô.' },
      { num: 5, tpl: '_es_d_', ans: 'beside', img: '/assets/adv-hk2/u18-prep-beside.svg', vi: 'beside: ở bên cạnh.' },
      { num: 6, tpl: 'u_d__', ans: 'under', img: '/assets/adv-hk2/u18-prep-under.svg', vi: 'under: ở bên dưới.' },
      { num: 7, tpl: '_b_ve', ans: 'above', img: '/assets/g5-intensive-hk1/u8-above-prep.svg', vi: 'above: ở phía trên.' },
      { num: 8, tpl: '_n _ront o_', ans: 'in front of', img: '/assets/g5-intensive-hk1/u8-in-front-of.svg', vi: 'in front of: ở phía trước.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u8-ex3-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.3 (Missing Letters)',
      page: 92,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ/cụm từ.',
      questionText: `Look at the picture and complete the word: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, sc: 'U-N-R-D-E', ans: 'under', vi: 'under: ở bên dưới.' },
      { num: 2, sc: 'V-O-A-B-E', ans: 'above', vi: 'above: ở bên trên.' },
      { num: 3, sc: 'K-C-O-L-C', ans: 'clock', vi: 'clock: đồng hồ.' },
      { num: 4, sc: 'S-I-B-E-E-D', ans: 'beside', vi: 'beside: ở bên cạnh.' },
      { num: 5, sc: 'W-W-D-O-N-I', ans: 'window', vi: 'window: cửa sổ.' },
      { num: 6, sc: 'O-C-A-Y-R-N', ans: 'crayon', vi: 'crayon: bút sáp màu.' },
      { num: 7, sc: 'L-P-N-E-I-C', ans: 'pencil', vi: 'pencil: bút chì.' },
      { num: 8, sc: 'K-O-O-N-O-E-T-B', ans: 'notebook', vi: 'notebook: quyển vở.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs1-u8-ex4-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.4 (Unscramble)',
      page: 92,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, q: 'The _______ is in front of the pencil case.', ans: ['glue stick'], vi: 'Lọ hồ dán (glue stick) ở phía trước hộp bút.' },
      { num: 2, q: 'The set squares are _______ the table.', ans: ['under'], vi: 'Hai thước ê-ke nằm dưới bàn → under.' },
      { num: 3, q: 'The crayons are _______ the ruler.', ans: ['beside', 'next to'], vi: 'Bút sáp màu nằm bên cạnh thước kẻ → beside.' },
      { num: 4, q: 'The pencil case is _______ the table.', ans: ['on'], vi: 'Hộp bút nằm trên mặt bàn → on.' },
      { num: 5, q: 'The ruler is _______ the set squares.', ans: ['above'], vi: 'Thước kẻ ở phía trên hai chiếc ê-ke → above.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u8-ex5-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.5 (Desk Picture Cloze)',
      page: 93,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: '/assets/g5-intensive-hk1/u8-desk-scene.svg',
      instruction: 'Quan sát tranh chiếc bàn học với đồ dùng học tập và điền từ thích hợp.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Prepositions of Place',
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, opts: ['under', 'behind', 'picture', 'above'], ans: 2, vi: 'picture là danh từ; under, behind, above là giới từ.' },
      { num: 2, opts: ['ruler', 'notebook', 'pencil', 'beside'], ans: 3, vi: 'beside là giới từ; ruler, notebook, pencil là đồ dùng học tập.' },
      { num: 3, opts: ['eraser', 'in front of', 'clock', 'window'], ans: 1, vi: 'in front of là giới từ; eraser, clock, window là danh từ.' },
      { num: 4, opts: ['read', 'map', 'board', 'desk'], ans: 0, vi: 'read là động từ; map, board, desk là đồ vật trong lớp.' },
      { num: 5, opts: ['what', 'whose', 'window', 'where'], ans: 2, vi: 'window là danh từ; what, whose, where là từ để hỏi.' },
      { num: 6, opts: ['set square', 'school bag', 'crayon', 'new'], ans: 3, vi: 'new là tính từ; các từ còn lại là đồ dùng học tập.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u8-ex6-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.6 (Odd One Out)',
      page: 93,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 8)',
      explanationVi: it.vi,
    })
  ),

  wbMatch({
    id: 'g5-lcs1-u8-ex7-1',
    unitId: 'g5-unit-8',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.7 (Picture-Sentence Matching)',
    page: 93,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối 8 câu mô tả vị trí đồ vật với hình ảnh tương ứng.',
    questionText: 'Match each sentence with its matching picture.',
    pairs: [
      { leftText: '1. The books are under the desk.', rightLetter: 'E', rightText: 'Hình E (sách dưới bàn)', rightImageAsset: '/assets/g5-adv-hk1/u8-dem4-books-map.svg' },
      { leftText: '2. The clock is above the photos.', rightLetter: 'H', rightText: 'Hình H (đồng hồ trên ảnh)', rightImageAsset: '/assets/g5-intensive-hk1/u8-above-prep.svg' },
      { leftText: '3. The glue sticks are in front of the pencil case.', rightLetter: 'F', rightText: 'Hình F (hồ dán trước hộp bút)', rightImageAsset: '/assets/g5-adv-hk1/u8-dem10-gluesticks-map.svg' },
      { leftText: '4. The set square is beside the notebook.', rightLetter: 'D', rightText: 'Hình D (ê-ke cạnh quyển vở)', rightImageAsset: '/assets/g5-adv-hk1/u8-set-square.svg' },
      { leftText: '5. The school bag is under the chair.', rightLetter: 'G', rightText: 'Hình G (cặp sách dưới ghế)', rightImageAsset: '/assets/illustrations/wb-r4-school-bag.png' },
      { leftText: '6. The notebook is in the school bag.', rightLetter: 'B', rightText: 'Hình B (vở trong cặp sách)', rightImageAsset: '/assets/g5-adv-hk1/u8-notebook.svg' },
      { leftText: '7. The lamp is on the desk.', rightLetter: 'C', rightText: 'Hình C (đèn trên bàn học)', rightImageAsset: '/assets/g5-intensive-hk1/u8-study-corner.svg' },
      { leftText: '8. The map is beside the board.', rightLetter: 'A', rightText: 'Hình A (bản đồ cạnh bảng)', rightImageAsset: '/assets/g5-adv-hk1/u8-map.svg' },
    ],
    grammarPoint: 'Prepositions of Place',
    explanationVi: 'Đáp án chuẩn: 1–E, 2–H, 3–F, 4–D, 5–G, 6–B, 7–C, 8–A.',
  }),

  wbMatch({
    id: 'g5-lcs1-u8-ex8-1',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.8 (Q&A Matching)',
    page: 94,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match each question with its suitable answer.',
    pairs: [
      { leftText: '1. Is this your pencil sharpener?', rightLetter: 'C', rightText: "No, it isn't. My pencil sharpener's here." },
      { leftText: '2. Where are the rulers?', rightLetter: 'A', rightText: "They're beside the notebooks." },
      { leftText: '3. Where is the picture?', rightLetter: 'D', rightText: "It's above the bookcase." },
      { leftText: '4. Whose set square is this?', rightLetter: 'B', rightText: "It's Helen's." },
      { leftText: '5. Are they your crayons?', rightLetter: 'E', rightText: 'Yes, they are.' },
    ],
    grammarPoint: 'Where is/are & Whose',
    explanationVi: 'Đáp án chuẩn: 1–C, 2–A, 3–D, 4–B, 5–E.',
  }),

  ...(
    [
      { num: 1, q: "_______ are the pens? – They're in the pencil case.", opts: ['What', 'Where', 'When', 'Whose'], ans: 1, vi: 'Hỏi vị trí → Where.' },
      { num: 2, q: "_______ glue stick is this? – It's Mai Anh's.", opts: ['Whose', 'Where', 'Who', 'How'], ans: 0, vi: 'Hỏi quyền sở hữu → Whose.' },
      { num: 3, q: 'My school bag is _______ front of the computer.', opts: ['of', 'from', 'in', 'on'], ans: 2, vi: 'in front of: ở phía trước.' },
      { num: 4, q: "It isn't my set square. It's _______.", opts: ['Peters', 'Peter is', 'Peter', "Peter's"], ans: 3, vi: "Sở hữu cách → Peter's." },
      { num: 5, q: 'Where are the crayons? – _______ on the desk.', opts: ["You're", "They're", "It's", "We're"], ans: 1, vi: "the crayons (số nhiều) → They're." },
      { num: 6, q: "Whose pencil sharpener _______? – It's Oliver's.", opts: ['is this', 'is those', 'are they', 'they are'], ans: 0, vi: 'Số ít → is this.' },
      { num: 7, q: "Are they Lan's rulers? – _______.", opts: ["No, it isn't.", 'Yes, it is.', 'Yes, they are.', 'No, they are.'], ans: 2, vi: 'Are they...? → Yes, they are.' },
      { num: 8, q: 'The clock is behind the pencil case. The pencil case is _______ the clock.', opts: ['in front of', 'beside', 'on', 'in'], ans: 0, vi: 'Đồng hồ ở sau hộp bút ⇔ Hộp bút ở trước đồng hồ (in front of).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u8-ex9-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.9 (Grammar MCQ)',
      page: 94,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Prepositions & Possessive Case',
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, st: 'Quang keeps his school things in one place.', isTrue: false, vi: 'Quang để đồ dùng ở nhiều chỗ khác nhau → False.' },
      { num: 2, st: "Quang's pencil case is behind the clock.", isTrue: false, vi: 'Hộp bút ở bên cạnh (beside) đồng hồ → False.' },
      { num: 3, st: "Quang's rulers are under the desk.", isTrue: true, vi: 'Thước kẻ của Quang ở dưới bàn → True.' },
      { num: 4, st: 'Trung is very tidy.', isTrue: true, vi: 'Trung rất gọn gàng → True.' },
      { num: 5, st: "Trung's school things are in his school bag.", isTrue: true, vi: 'Tất cả đồ dùng của Trung đều ở trong cặp → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u8-ex10-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.10 (Reading True/False)',
      page: 95,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u8-p1',
      statement: it.st,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, q: "Where are Quang's notebooks?", ans: ["They're in Quang's school bag.", 'They are in his school bag.', "They're in the school bag.", "They're in his school bag."], vi: "They're in Quang's school bag." },
      { num: 2, q: "Where's Quang's pencil case?", ans: ["It's beside the clock.", 'It is beside the clock.'], vi: "It's beside the clock." },
      { num: 3, q: "Where are Quang's crayons?", ans: ["They're in front of the lamp.", 'They are in front of the lamp.'], vi: "They're in front of the lamp." },
      { num: 4, q: 'Is Trung different from Quang?', ans: ['Yes, he is.'], vi: 'Yes, he is.' },
      { num: 5, q: 'Whose school bag is on the chair?', ans: ["It's Trung's.", "It is Trung's.", "Trung's.", "It's Trung's school bag."], vi: "It's Trung's." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u8-ex11-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.11 (Reading Q&A)',
      page: 95,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u8-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  ...(
    [
      { num: 1, cue: 'Tim / set squares / in front of / pencil case', qAns: ["Where are Tim's set squares"], aAns: ["They're in front of the pencil case", 'They are in front of the pencil case'] },
      { num: 2, cue: 'Linda / crayons / beside / notebooks', qAns: ["Where are Linda's crayons"], aAns: ["They're beside the notebooks", 'They are beside the notebooks'] },
      { num: 3, cue: 'Tommy / glue sticks / under / chair', qAns: ["Where are Tommy's glue sticks"], aAns: ["They're under the chair", 'They are under the chair'] },
      { num: 4, cue: 'John / school bag / on / desk', qAns: ["Where's John's school bag", "Where is John's school bag"], aAns: ["It's on the desk", 'It is on the desk'] },
      { num: 5, cue: 'Lisa / rulers / in front of / pencil sharpener', qAns: ["Where are Lisa's rulers"], aAns: ["They're in front of the pencil sharpener", 'They are in front of the pencil sharpener'] },
      { num: 6, cue: 'Hanh / storybook / beside / computer', qAns: ["Where's Hanh's storybook", "Where is Hanh's storybook"], aAns: ["It's beside the computer", 'It is beside the computer'] },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u8-ex12-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.12 (Cue Q&A)',
      page: 96,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào từ gợi ý, viết câu hỏi vị trí và câu trả lời đầy đủ.',
      questionText: `Từ gợi ý: ${it.cue}`,
      segments: ['Q: ', '?\nA: ', '.'],
      blanks: [{ answers: [...it.qAns] }, { answers: [...it.aAns] }],
      grammarPoint: 'Where is/are + Possessive?',
      explanationVi: `${it.qAns[0]}? → ${it.aAns[0]}.`,
    })
  ),

  ...(
    [
      { num: 1, q: "Anna's crayons are [beside the pencil case]. → Đặt câu hỏi cho phần trong ngoặc:", ans: ["Where are Anna's crayons?"], vi: "Where are Anna's crayons?" },
      { num: 2, q: "This is [Toan's] notebook. → Đặt câu hỏi cho phần trong ngoặc:", ans: ['Whose notebook is this?'], vi: 'Whose notebook is this?' },
      { num: 3, q: 'The picture is [above the bookcase]. → Đặt câu hỏi cho phần trong ngoặc:', ans: ["Where's the picture?", 'Where is the picture?'], vi: "Where's the picture?" },
      { num: 4, q: "[Lien's] set squares are under the bed. → Đặt câu hỏi cho phần trong ngoặc:", ans: ['Whose set squares are under the bed?'], vi: 'Whose set squares are under the bed?' },
      { num: 5, q: "Harry's pencil sharpeners are [on the brown desk]. → Đặt câu hỏi cho phần trong ngoặc:", ans: ["Where are Harry's pencil sharpeners?"], vi: "Where are Harry's pencil sharpeners?" },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u8-ex13-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.13 (Make Questions)',
      page: 96,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi cho phần thông tin trong ngoặc [ ].',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Where / Whose Questions',
      explanationVi: it.vi,
    })
  ),

  wbMatch({
    id: 'g5-lcs1-u8-ex14-1',
    unitId: 'g5-unit-8',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.14 (Dialogue Ordering)',
    page: 97,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng (1 → 7) cho đoạn hội thoại giữa Ngân và Thành.',
    questionText: 'Order the sentences to form a logical dialogue (1F đã cho sẵn).',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'F', rightText: "Ngan: There's a blue pencil case on my desk. Is this your pencil case, Thanh?" },
      { leftText: 'Câu 2', rightLetter: 'C', rightText: "Thanh: No, it isn't. My pencil case is yellow." },
      { leftText: 'Câu 3', rightLetter: 'B', rightText: 'Ngan: Then whose pencil case is this?' },
      { leftText: 'Câu 4', rightLetter: 'G', rightText: "Thanh: I think it's Linh's." },
      { leftText: 'Câu 5', rightLetter: 'E', rightText: "Ngan: Okay. I'll give it to her later. And where's my pencil case?" },
      { leftText: 'Câu 6', rightLetter: 'D', rightText: "Thanh: It's there, under the chair." },
      { leftText: 'Câu 7', rightLetter: 'A', rightText: 'Ngan: Oh I see. Thank you, Thanh.' },
    ],
    grammarPoint: 'Dialogue Flow (Unit 8)',
    explanationVi: 'Thứ tự chuẩn: 1–F → 2–C → 3–B → 4–G → 5–E → 6–D → 7–A.',
  }),

  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-1',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 97,
    num: 1,
    sourceDocument: SRC,
    sentence: "Where are the erasers? - It's beside the rulers.",
    wrongToken: "It's",
    replacements: ["They're", 'They are'],
    correctedSentence: "Where are the erasers? - They're beside the rulers.",
    explanationVi: "the erasers (số nhiều) → They're.",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-2',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 97,
    num: 2,
    sourceDocument: SRC,
    sentence: "Who school bag is this? - It's Huong's.",
    wrongToken: 'Who',
    replacements: ['Whose'],
    correctedSentence: "Whose school bag is this? - It's Huong's.",
    explanationVi: 'Hỏi của ai dùng "Whose".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-3',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 97,
    num: 3,
    sourceDocument: SRC,
    sentence: 'The notebooks are in front on the clock.',
    wrongToken: 'on',
    replacements: ['of'],
    correctedSentence: 'The notebooks are in front of the clock.',
    explanationVi: 'Cụm giới từ chuẩn: in front of.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-4',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 97,
    num: 4,
    sourceDocument: SRC,
    sentence: "It's not my glue stick. It's Thu.",
    wrongToken: 'Thu.',
    replacements: ["Thu's", "Thu's."],
    correctedSentence: "It's not my glue stick. It's Thu's.",
    explanationVi: "Cần sở hữu cách 's → Thu's.",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-5',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 97,
    num: 5,
    sourceDocument: SRC,
    sentence: "What is these? - They're maps.",
    wrongToken: 'is',
    replacements: ['are'],
    correctedSentence: "What are these? - They're maps.",
    explanationVi: 'these (số nhiều) đi với "are".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-6',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 98,
    num: 6,
    sourceDocument: SRC,
    sentence: 'The picture does above the window.',
    wrongToken: 'does',
    replacements: ['is'],
    correctedSentence: 'The picture is above the window.',
    explanationVi: 'Chỉ vị trí dùng động từ to be "is".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-7',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 98,
    num: 7,
    sourceDocument: SRC,
    sentence: "It is your ruler? - No, it isn't.",
    customTokens: ['It is', 'your', 'ruler?', '-', 'No,', 'it', "isn't."],
    wrongToken: 'It is',
    wrongTokenIndexOverride: 0,
    replacements: ['Is it'],
    correctedSentence: "Is it your ruler? - No, it isn't.",
    explanationVi: 'Câu hỏi Yes/No đảo động từ to be lên đầu → Is it.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-8',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 98,
    num: 8,
    sourceDocument: SRC,
    sentence: "Whose set square this is? - It's my sister's.",
    customTokens: ['Whose', 'set', 'square', 'this is?', '-', "It's", 'my', "sister's."],
    wrongToken: 'this is?',
    wrongTokenIndexOverride: 3,
    replacements: ['is this?', 'is this'],
    correctedSentence: "Whose set square is this? - It's my sister's.",
    explanationVi: 'Đảo "is" lên trước "this" → Whose set square is this?',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-9',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 98,
    num: 9,
    sourceDocument: SRC,
    sentence: "Where my pen? - It's there, beside the eraser.",
    wrongToken: 'Where',
    replacements: ["Where's", 'Where is'],
    correctedSentence: "Where's my pen? - It's there, beside the eraser.",
    explanationVi: "Thiếu 'is' → Where's my pen?",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u8-ex15-10',
    unitId: 'g5-unit-8',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.15 (Error Correction)',
    page: 98,
    num: 10,
    sourceDocument: SRC,
    sentence: "I have a new pencil case. It's in me school bag.",
    wrongToken: 'me',
    replacements: ['my'],
    correctedSentence: "I have a new pencil case. It's in my school bag.",
    explanationVi: 'Trước danh từ dùng tính từ sở hữu "my".',
  }),

  ...(
    [
      { num: 1, tokens: ['is', 'Whose', 'sharpener', 'pencil', 'this?'], ans: ['Whose pencil sharpener is this?'], vi: 'Whose pencil sharpener is this?' },
      { num: 2, tokens: ['picture.', 'The', 'fan', 'above', 'the', 'is'], ans: ['The fan is above the picture.'], vi: 'The fan is above the picture.' },
      { num: 3, tokens: ['are', 'front', 'My', 'in', 'erasers.', 'of', 'my', 'pencils'], ans: ['My pencils are in front of my erasers.'], vi: 'My pencils are in front of my erasers.' },
      { num: 4, tokens: ['set', 'Are', "Nhung's", 'they', 'squares?'], ans: ["Are they Nhung's set squares?"], vi: "Are they Nhung's set squares?" },
      { num: 5, tokens: ['my', 'Where', 'are', 'books?', '-', 'on', "They're", 'bookcase.', 'the'], ans: ["Where are my books? - They're on the bookcase."], vi: "Where are my books? - They're on the bookcase." },
      { num: 6, tokens: ['crayon', 'this?', 'Whose', 'is', '-', "Katy's.", "It's"], ans: ["Whose crayon is this? - It's Katy's."], vi: "Whose crayon is this? - It's Katy's." },
      { num: 7, tokens: ['that', 'Is', 'glue', "Taylor's", 'stick?', '-', "isn't.", 'it', 'No,'], ans: ["Is that Taylor's glue stick? - No, it isn't."], vi: "Is that Taylor's glue stick? - No, it isn't." },
      { num: 8, tokens: ['new', 'My sister', 'case.', 'and', 'a', 'a', 'pencil', 'ruler', 'has', 'new'], ans: ['My sister has a new ruler and a new pencil case.', 'My sister has a new pencil case and a new ruler.'], vi: 'My sister has a new ruler and a new pencil case.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u8-ex16-${it.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 8 · Ex.16 (Word Reorder)',
      page: 98,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];

export const G5_INTENSIVE_HK1_U7_U8_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
