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

export const ADV_HK2_U13_U14_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'adv-u13-p1',
    title: 'Unit 13 (Nâng cao) – Reading Ex.1: My Mother',
    page: 41,
    sourceDocument: SRC,
    imageAsset: 'wb-u12-nurse',
    content:
      "I love my mother most in (1) ______ family. She's tall and slim. She has (2) ______ oval face and long black hair. Her eyes (3) ______ small and black. She's 42 years (4) ______ now. She's a nurse. She works at a nursing home. She's very kind. Everyone (5) ______ her.",
  }),
  wbPassage({
    id: 'adv-u13-p2',
    title: 'Unit 13 (Nâng cao) – Reading Ex.2: Sue’s Younger Brother',
    page: 41,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      "Alex: Hi, Sue! Is this the picture of your family?\nSue: Yes, it is.\nAlex: Who's this?\nSue: It's my younger brother.\nAlex: What does he look like now?\nSue: He's big and tall. He has a round face.\nAlex: Wow! Which class is he in?\nSue: He's in class 9A.\nAlex: What's his favourite subject?\nSue: It's P.E. He looks very sporty.\nAlex: Yeah! I see.",
  }),
  wbPassage({
    id: 'adv-u13-p3',
    title: 'Unit 13 (Nâng cao) – Reading Ex.3: James’s Family in Boston',
    page: 42,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      "Hi. My name's James. I'm from Boston, USA. There are six people in my family: my grandparents, my parents, my sister and I. My grandparents are old but strong. My parents are tall. My father is taller than my mother. My sister is twenty-five years old. She's an office worker. She's not tall. She's shorter than my mother, but she is taller than me. I'm nine years old. I'm slim.",
  }),
  wbPassage({
    id: 'adv-u14-p1',
    title: 'Unit 14 (Nâng cao) – Reading Ex.1: My Daily Activities (Vicky)',
    page: 55,
    sourceDocument: SRC,
    imageAsset: 'wb-u14-cooking',
    content:
      "Hi, I'm Vicky. I'm twelve years old. I'm a student. I go to school from Monday (1) ______ Friday. I usually (2) ______ my mum with the cooking after school. In the evening, I (3) ______ my homework and then watch TV with my family. I clean my room three (4) ______ a week. At the weekend, I do the (5) ______ with my parents and my sister.",
  }),
  wbPassage({
    id: 'adv-u14-p2',
    title: 'Unit 14 (Nâng cao) – Reading Ex.2: Sarah’s Family on Sundays',
    page: 56,
    sourceDocument: SRC,
    imageAsset: 'scene-housework',
    content:
      "I'm Sarah, and this is my family. We often do the housework together on Sundays. I clean the floor. My father washes the car. My mother does the cooking. My sister washes the clothes. My brother washes the dishes. After that, we go to our grandparents' house. We have a big dinner and have a lot of fun.",
  }),
  wbPassage({
    id: 'adv-u14-p3',
    title: 'Unit 14 (Nâng cao) – Reading Ex.3: Luke and Brian’s Conversation',
    page: 56,
    sourceDocument: SRC,
    content:
      "Luke: Do you help your parents with the housework?\nBrian: (1) ______\nLuke: When do you clean the floor?\nBrian: (2) ______\nLuke: What do you do in the afternoon?\nBrian: (3) ______\nLuke: Do you have to wash the clothes?\nBrian: (4) ______\nLuke: (5) ______\nBrian: At 8 p.m., after I have dinner.",
  }),
];

const U14_DO_BANK = ['do', 'does', "don't", "doesn't"];
const U14_DIALOGUE_OPTS = [
  'I help my mother cook dinner at 5 p.m.',
  'No. My mother does.',
  'Yes, I do.',
  'I clean the floor before going to school.',
  'When do you do your homework?',
];

export const ADV_HK2_U13_U14_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 13: APPEARANCE (Bài tập Bổ trợ & Nâng cao Tập 2, tr. 35–44)
  // =========================================================================
  // PART 1. PHONETICS
  wbColumnSort({
    id: 'adv-u13-ph1',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.1',
    page: 35,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp các từ sau vào đúng cột phụ âm đầu /l/ hoặc /r/.',
    questionText: 'Phân loại 10 từ theo âm /l/ và âm /r/.',
    columns: [
      { id: 'l-sound', title: 'Âm /l/', subtitle: 'long, look, late...' },
      { id: 'r-sound', title: 'Âm /r/', subtitle: 'write, run, round...' },
    ],
    items: [
      { text: 'write', correctColumnId: 'r-sound', ipa: '/raɪt/' },
      { text: 'long', correctColumnId: 'l-sound', ipa: '/lɒŋ/' },
      { text: 'run', correctColumnId: 'r-sound', ipa: '/rʌn/' },
      { text: 'look', correctColumnId: 'l-sound', ipa: '/lʊk/' },
      { text: 'wrist', correctColumnId: 'r-sound', ipa: '/rɪst/' },
      { text: 'late', correctColumnId: 'l-sound', ipa: '/leɪt/' },
      { text: 'room', correctColumnId: 'r-sound', ipa: '/ruːm/' },
      { text: 'lot', correctColumnId: 'l-sound', ipa: '/lɒt/' },
      { text: 'round', correctColumnId: 'r-sound', ipa: '/raʊnd/' },
      { text: 'lip', correctColumnId: 'l-sound', ipa: '/lɪp/' },
    ],
    grammarPoint: 'Phonics: /l/ vs /r/',
    explanationVi: 'Âm /l/: long, look, late, lot, lip. Âm /r/: write, run, wrist, room, round (chữ w trong write/wrist là âm câm).',
  }),
  wbMcq({
    id: 'adv-u13-ph2-1',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 35,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]l[/u]unch', 'ta[u]l[/u]k', '[u]l[/u]ake', '[u]l[/u]amp'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /l/ vs silent l',
    explanationVi: 'talk có chữ l là âm câm (/tɔːk/), còn lunch, lake, lamp phát âm rõ /l/.',
  }),
  wbMcq({
    id: 'adv-u13-ph2-2',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 35,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['teache[u]r[/u]', '[u]r[/u]ack', '[u]r[/u]ich', '[u]r[/u]un'],
    correctIndex: 0,
    grammarPoint: 'Phonics: silent final r vs /r/',
    explanationVi: 'teacher có chữ r cuối là âm câm trong tiếng Anh-Anh (/ˈtiːtʃə/), còn rack, rich, run phát âm /r/.',
  }),
  wbMcq({
    id: 'adv-u13-ph2-3',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 35,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['b[u]i[/u]g', 'l[u]i[/u]ke', 'sl[u]i[/u]m', 's[u]i[/u]ster'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /ɪ/ vs /aɪ/',
    explanationVi: 'like phát âm là /aɪ/, còn big, slim, sister phát âm là /ɪ/.',
  }),
  wbMcq({
    id: 'adv-u13-ph2-4',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 35,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['b[u]a[/u]ll', 't[u]a[/u]ll', 'sm[u]a[/u]ll', 'f[u]a[/u]ce'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /ɔː/ vs /eɪ/',
    explanationVi: 'face phát âm là /eɪ/, còn ball, tall, small phát âm là /ɔː/.',
  }),
  wbMcq({
    id: 'adv-u13-ph2-5',
    unitId: 'unit-13',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 35,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['m[u]o[/u]ther', 'br[u]o[/u]ther', 'sh[u]o[/u]rt', 'l[u]o[/u]ve'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ʌ/ vs /ɔː/',
    explanationVi: 'short phát âm là /ɔː/, còn mother, brother, love phát âm là /ʌ/.',
  }),
  // Part 1 Ex.3: IPA transcription -> word
  ...[
    { n: 1, ipa: '/lʌv/', ans: ['love'], vi: 'yêu thương', p: 35 },
    { n: 2, ipa: '/raʊnd/', ans: ['round'], vi: 'tròn', p: 35 },
    { n: 3, ipa: '/lɒŋ/', ans: ['long'], vi: 'dài', p: 35 },
    { n: 4, ipa: '/slɪm/', ans: ['slim'], vi: 'thon thả', p: 35 },
    { n: 5, ipa: '/reɪn/', ans: ['rain'], vi: 'mưa', p: 35 },
    { n: 6, ipa: '/lʌk/', ans: ['luck'], vi: 'may mắn', p: 35 },
    { n: 7, ipa: '/ræn/', ans: ['ran'], vi: 'đã chạy', p: 36 },
    { n: 8, ipa: '/raɪt/', ans: ['right', 'write'], vi: 'đúng / viết', p: 36 },
    { n: 9, ipa: '/left/', ans: ['left'], vi: 'bên trái', p: 36 },
    { n: 10, ipa: '/red/', ans: ['red'], vi: 'màu đỏ', p: 36 },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u13-ph3-${it.n}`,
      unitId: 'unit-13',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Nâng cao · Part 1 · Ex.3',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Đọc phiên âm IPA và viết từ tiếng Anh tương ứng.',
      questionText: `${it.ipa} → ______`,
      answers: it.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `${it.ipa} là phiên âm của "${it.ans.join(' / ')}" (${it.vi}).`,
    })
  ),

  // PART 2. I. VOCABULARY
  ...[
    { n: 1, tpl: 'H_I_', ans: 'HAIR', img: 'wb-hair', vi: 'mái tóc' },
    { n: 2, tpl: 'F_C_', ans: 'FACE', img: 'wb-face', vi: 'khuôn mặt' },
    { n: 3, tpl: 'E_E_', ans: 'EYES', img: 'wb-eyes', vi: 'đôi mắt' },
    { n: 4, tpl: 'S_I_', ans: 'SLIM', img: '/assets/adv-hk2/u13-slim.svg', vi: 'thon thả' },
    { n: 5, tpl: 'S_O_T', ans: 'SHORT', img: '/assets/adv-hk2/u13-short.svg', vi: 'thấp' },
    { n: 6, tpl: '_A_L', ans: 'TALL', img: '/assets/adv-hk2/u13-tall.svg', vi: 'cao' },
    { n: 7, tpl: '_A_', ans: 'FAT', img: '/assets/adv-hk2/u13-fat.svg', vi: 'béo, mập' },
    { n: 8, tpl: 'S_A_L', ans: 'SMALL', img: '/assets/adv-hk2/u13-small.svg', vi: 'nhỏ bé' },
    { n: 9, tpl: 'R_U_D', ans: 'ROUND', img: '/assets/adv-hk2/u13-round.svg', vi: 'tròn' },
    { n: 10, tpl: 'L_N_', ans: 'LONG', img: '/assets/adv-hk2/u13-long.svg', vi: 'dài' },
    { n: 11, tpl: 'F_M_L_', ans: 'FAMILY', img: 'wb-family', vi: 'gia đình' },
    { n: 12, tpl: 'H_N_', ans: 'HAND', img: 'wb-hands', vi: 'bàn tay' },
  ].map((it) =>
    wbFillLetters({
      id: `adv-u13-v1-${it.n}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.1',
      page: 36,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền chữ cái còn thiếu để hoàn thành từ miêu tả ngoại hình.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: `${it.ans} (${it.vi}).`,
    })
  ),

  // Vocab Ex.2: Opposites (10)
  ...[
    { n: 1, given: 'small', ans: ['big', 'large'], vi: 'nhỏ ↔ to' },
    { n: 2, given: 'tall', ans: ['short'], vi: 'cao ↔ thấp' },
    { n: 3, given: 'slim', ans: ['big', 'fat', 'chubby'], vi: 'thon thả ↔ béo/to' },
    { n: 4, given: 'long', ans: ['short'], vi: 'dài ↔ ngắn' },
    { n: 5, given: 'thin', ans: ['fat', 'thick'], vi: 'gầy ↔ mập' },
    { n: 6, given: 'young', ans: ['old'], vi: 'trẻ ↔ già' },
    { n: 7, given: 'ugly', ans: ['pretty', 'beautiful', 'handsome'], vi: 'xấu ↔ xinh đẹp' },
    { n: 8, given: 'heavy', ans: ['light'], vi: 'nặng ↔ nhẹ' },
    { n: 9, given: 'straight', ans: ['curly', 'wavy'], vi: 'thẳng ↔ xoăn/gợn sóng' },
    { n: 10, given: 'blonde', ans: ['dark', 'black', 'brown'], vi: 'tóc vàng sáng ↔ tối màu / đen' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u13-v2-${it.n}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.2',
      page: 37,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết từ trái nghĩa với từ cho sẵn (Write the opposite word in meaning).',
      questionText: `Từ trái nghĩa của "${it.given}": ______ ↔ ${it.given}`,
      answers: it.ans,
      grammarPoint: 'Appearance Antonyms',
      explanationVi: `Từ trái nghĩa với "${it.given}" là "${it.ans[0]}" (${it.vi}).`,
    })
  ),

  // Vocab Ex.3: Match words with meanings (10)
  wbMatch({
    id: 'adv-u13-v3',
    unitId: 'unit-13',
    part: 'vocabulary',
    exerciseLabel: 'Nâng cao · Vocab · Ex.3',
    page: 37,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối từ vựng ngoại hình với định nghĩa tiếng Anh đúng.',
    questionText: 'Nối 10 từ vựng Unit 13 với giải nghĩa tương ứng.',
    pairs: [
      { leftText: '1. Appearance', rightLetter: 'D', rightText: 'D. the way that someone or something looks' },
      { leftText: '2. Round', rightLetter: 'G', rightText: 'G. to have a shape like a circle or a ball' },
      { leftText: '3. Slim', rightLetter: 'A', rightText: 'A. to have little flesh or fat on the body' },
      { leftText: '4. Nose', rightLetter: 'I', rightText: 'I. a part of the face or head through which a person or animal smells and breathes' },
      { leftText: '5. Straight', rightLetter: 'F', rightText: 'F. without a bend, angle, wave, or curve' },
      { leftText: '6. Short', rightLetter: 'C', rightText: 'C. to have little height' },
      { leftText: '7. Long', rightLetter: 'B', rightText: 'B. to be not short' },
      { leftText: '8. Big', rightLetter: 'J', rightText: 'J. to be large in size' },
      { leftText: '9. Hair', rightLetter: 'E', rightText: "E. thin threadlike strands growing on a person's head." },
      { leftText: '10. Small', rightLetter: 'H', rightText: 'H. to have little in size' },
    ],
    explanationVi: '1-D, 2-G, 3-A, 4-I, 5-F, 6-C, 7-B, 8-J, 9-E, 10-H.',
  }),

  // Vocab Ex.4: Odd one out (10)
  ...[
    { n: 1, opts: ['slim', 'big', 'small', 'body'], ci: 3, ex: 'body là danh từ; slim, big, small là tính từ miêu tả ngoại hình.' },
    { n: 2, opts: ['round', 'long', 'look', 'short'], ci: 2, ex: 'look là động từ; round, long, short là tính từ.' },
    { n: 3, opts: ['tall', 'face', 'eye', 'hand'], ci: 0, ex: 'tall là tính từ; face, eye, hand là bộ phận cơ thể.' },
    { n: 4, opts: ['father', 'hair', 'mother', 'sister'], ci: 1, ex: 'hair là bộ phận cơ thể; father, mother, sister là thành viên gia đình.' },
    { n: 5, opts: ['people', 'member', 'too', 'family'], ci: 2, ex: 'too là trạng từ; các từ khác là danh từ chỉ người/gia đình.' },
    { n: 6, opts: ['appearance', 'fat', 'thin', 'fit'], ci: 0, ex: 'appearance là danh từ; fat, thin, fit là tính từ chỉ vóc dáng.' },
    { n: 7, opts: ['pretty', 'young', 'old', 'like'], ci: 3, ex: 'like là động từ/giới từ; pretty, young, old là tính từ.' },
    { n: 8, opts: ['twenty', 'age', 'forty', 'ten'], ci: 1, ex: 'age là danh từ "tuổi"; twenty, forty, ten là số đếm.' },
    { n: 9, opts: ['my', 'we', 'our', 'your'], ci: 1, ex: 'we là đại từ nhân xưng; my, our, your là tính từ sở hữu.' },
    { n: 10, opts: ['have', 'play', 'got', 'love'], ci: 2, ex: 'got là quá khứ phân từ/quá khứ; have, play, love là động từ nguyên mẫu.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u13-v4-${it.n}`,
      unitId: 'unit-13',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.4',
      page: 38,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: 'Choose the odd one out:',
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // PART 2. II. GRAMMAR
  // Grammar Ex.1: have / has (10)
  ...[
    { n: 1, q: 'My father ______ black hair.', ans: ['has'], ex: 'Chủ ngữ số ít "My father" dùng has.' },
    { n: 2, q: 'My children ______ big eyes.', ans: ['have'], ex: 'Chủ ngữ số nhiều "My children" dùng have.' },
    { n: 3, q: 'She ______ straight hair.', ans: ['has'], ex: 'Chủ ngữ "She" dùng has.' },
    { n: 4, q: "They don't ______ round faces.", ans: ['have'], ex: 'Sau "don\'t" luôn dùng động từ nguyên mẫu have.' },
    { n: 5, q: 'His brother ______ long hands.', ans: ['has'], ex: 'Chủ ngữ số ít "His brother" dùng has.' },
    { n: 6, q: 'Jane ______ blonde hair.', ans: ['has'], ex: 'Chủ ngữ "Jane" dùng has.' },
    { n: 7, q: 'You ______ green eyes.', ans: ['have'], ex: 'Chủ ngữ "You" dùng have.' },
    { n: 8, q: 'Brian ______ round eyes.', ans: ['has'], ex: 'Chủ ngữ "Brian" dùng has.' },
    { n: 9, q: 'My sister and I ______ curly hair.', ans: ['have'], ex: 'Chủ ngữ số nhiều "My sister and I" dùng have.' },
    { n: 10, q: 'Do you ______ a cousin?', ans: ['have'], ex: 'Sau trợ động từ "Do" dùng nguyên mẫu have.' },
  ].map((it) =>
    wbWordBank({
      id: `adv-u13-g1-${it.n}`,
      unitId: 'unit-13',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.1',
      page: 38,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Điền "have" hoặc "has" vào chỗ trống.',
      questionText: it.q,
      wordBank: ['have', 'has'],
      answers: it.ans,
      grammarPoint: 'Have vs Has',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.2: Verb form in brackets (10)
  ...[
    { n: 1, q: 'What does he ______ like?', base: 'look', ans: ['look'], p: 38, ex: 'Sau trợ động từ "does" dùng nguyên mẫu look.' },
    { n: 2, q: 'My sister ______ slim.', base: 'be', ans: ['is'], p: 38, ex: 'Chủ ngữ số ít "My sister" chia is.' },
    { n: 3, q: 'Their eyes ______ brown.', base: 'not be', ans: ["aren't", 'are not'], p: 38, ex: 'Chủ ngữ số nhiều "Their eyes" ở dạng phủ định: aren\'t / are not.' },
    { n: 4, q: 'My brother ______ dark hair.', base: 'have', ans: ['has'], p: 38, ex: 'Chủ ngữ số ít "My brother" chia has.' },
    { n: 5, q: 'They ______ very tall.', base: 'be', ans: ['are'], p: 39, ex: 'Chủ ngữ "They" chia are.' },
    { n: 6, q: '______ his hands long?', base: 'be', ans: ['Are'], p: 39, ex: 'Danh từ số nhiều "his hands" dùng Are ở đầu câu.' },
    { n: 7, q: 'My grandparents ______ big.', base: 'be', ans: ['are'], p: 39, ex: 'Chủ ngữ số nhiều "My grandparents" chia are.' },
    { n: 8, q: 'Jane ______ her family.', base: 'love', ans: ['loves'], p: 39, ex: 'Chủ ngữ số ít "Jane" thêm -s: loves.' },
    { n: 9, q: 'I ______ a sister.', base: 'not have', ans: ["don't have", 'do not have'], p: 39, ex: 'Phủ định động từ "have" với chủ ngữ "I": don\'t have.' },
    { n: 10, q: 'My aunt ______ young.', base: 'be', ans: ['is'], p: 39, ex: 'Chủ ngữ số ít "My aunt" chia is.' },
  ].map((it) =>
    wbWordForm({
      id: `adv-u13-g2-${it.n}`,
      unitId: 'unit-13',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.2',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chia dạng đúng của động từ trong ngoặc.',
      questionText: it.q,
      baseWord: it.base,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.3: Match sentences (10 pairs)
  wbMatch({
    id: 'adv-u13-g3',
    unitId: 'unit-13',
    part: 'grammar',
    exerciseLabel: 'Nâng cao · Grammar · Ex.3',
    page: 39,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột trái với câu trả lời phù hợp ở cột phải.',
    questionText: 'Nối 10 câu hỏi và câu trả lời tổng hợp.',
    pairs: [
      { leftText: '1. What day is it today?', rightLetter: 'G', rightText: "g. It's Friday." },
      { leftText: '2. When is your birthday?', rightLetter: 'E', rightText: "e. It's on the fifth of May." },
      { leftText: '3. What subjects do you have on Mondays?', rightLetter: 'I', rightText: 'i. I have English and P.E.' },
      { leftText: '4. What do your parents look like?', rightLetter: 'A', rightText: "a. They're tall." },
      { leftText: '5. What does your mother do?', rightLetter: 'K', rightText: "k. She's an English teacher." },
      { leftText: '6. Where does Chloe work?', rightLetter: 'B', rightText: 'b. She works at a nursing home.' },
      { leftText: '7. Is the street busy?', rightLetter: 'F', rightText: "f. No, it isn't." },
      { leftText: '8. What time do you have dinner?', rightLetter: 'D', rightText: 'd. At 7 p.m.' },
      { leftText: '9. Where do they live?', rightLetter: 'H', rightText: 'h. They live at 16 Hoang Hoa Tham Street.' },
      { leftText: '10. Is she a dentist?', rightLetter: 'C', rightText: 'c. Yes, she is.' },
    ],
    explanationVi: '1-g, 2-e, 3-i, 4-a, 5-k, 6-b, 7-f, 8-d, 9-h, 10-c.',
  }),

  // Grammar Ex.4: MCQ (10)
  ...[
    { n: 1, q: "What does she look like? – She's ______ a round face.", opts: ['get', 'getting', 'gets', 'got'], ci: 3, p: 39, ex: "Cấu trúc 'has got' (She's got = She has got)." },
    { n: 2, q: 'Linh ______ slim.', opts: ["isn't", 'not is', 'be not', "doesn't"], ci: 0, p: 39, ex: 'Phủ định với tính từ slim dùng isn\'t.' },
    { n: 3, q: '______ Kate have a sister?', opts: ['Do', 'Does', 'Is', 'How'], ci: 1, p: 39, ex: 'Câu hỏi với động từ thường "have" và chủ ngữ số ít "Kate" dùng Does.' },
    { n: 4, q: 'My daughter has big ______.', opts: ['eyes', 'eye', 'an eye', 'eyees'], ci: 0, p: 40, ex: 'Đôi mắt số nhiều: big eyes.' },
    { n: 5, q: 'Lucy ______ have black hair.', opts: ['not', "isn't", "doesn't", "don't"], ci: 2, p: 40, ex: 'Phủ định với "Lucy" và động từ "have": doesn\'t.' },
    { n: 6, q: 'Alex ______ got short hair.', opts: ['has', 'have', 'is', 'does'], ci: 0, p: 40, ex: 'Chủ ngữ số ít "Alex" dùng has got.' },
    { n: 7, q: 'My friend has ______ oval face.', opts: ['the', 'a', 'x', 'an'], ci: 3, p: 40, ex: 'oval bắt đầu bằng nguyên âm /əʊ/ → dùng an.' },
    { n: 8, q: 'Do you have a son? – Yes, I ______.', opts: ["don't", 'have', 'do', 'am'], ci: 2, p: 40, ex: 'Câu hỏi "Do you...?" trả lời "Yes, I do."' },
    { n: 9, q: 'My sister has a ______ face.', opts: ['black', 'round', 'tall', 'short'], ci: 1, p: 40, ex: 'a round face (khuôn mặt tròn).' },
    { n: 10, q: "______ is your grandmother? – She's 80 years old.", opts: ['Where', 'What', 'How', 'How old'], ci: 3, p: 40, ex: 'Hỏi tuổi dùng How old.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u13-g4-${it.n}`,
      unitId: 'unit-13',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.4',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất A, B, C hoặc D.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.5: Error Correction (10)
  ...[
    { n: 1, s: 'Her eyes big.', w: 'eyes', rep: ['eyes are'], corr: 'Her eyes are big.', ex: 'Thiếu động từ to be "are" sau chủ ngữ số nhiều "Her eyes".' },
    { n: 2, s: 'What does she looks like?', w: 'looks', rep: ['look'], corr: 'What does she look like?', ex: 'Sau "does" dùng động từ nguyên mẫu look.' },
    { n: 3, s: 'He has round face.', w: 'round', rep: ['a round'], corr: 'He has a round face.', ex: 'Danh từ đếm được số ít "round face" cần mạo từ "a".' },
    { n: 4, s: 'My brother not short.', w: 'not', rep: ['is not', "isn't"], corr: "My brother isn't short.", ex: 'Thiếu động từ to be "is" trước "not".' },
    { n: 5, s: 'How does he look like?', w: 'How', rep: ['What'], corr: 'What does he look like?', ex: 'Hỏi ngoại hình dùng "What ... look like?".' },
    { n: 6, s: "Bob hasn't long hair.", w: "hasn't", rep: ["doesn't have", "hasn't got"], corr: "Bob doesn't have long hair.", ex: 'Phủ định của "has" là "doesn\'t have" hoặc "hasn\'t got".' },
    { n: 7, s: 'He eyes are brown.', w: 'He', rep: ['His'], corr: 'His eyes are brown.', ex: 'Trước danh từ "eyes" dùng tính từ sở hữu His.' },
    { n: 8, s: 'Jack have thin lips.', w: 'have', rep: ['has'], corr: 'Jack has thin lips.', ex: 'Chủ ngữ số ít "Jack" chia has.' },
    { n: 9, s: 'Do you have a dark hair?', w: 'a', rep: [], corr: 'Do you have dark hair?', isDel: true, ex: 'hair là danh từ không đếm được nên bỏ mạo từ "a".' },
    { n: 10, s: 'What do he look like?', w: 'do', rep: ['does'], corr: 'What does he look like?', ex: 'Chủ ngữ "he" dùng trợ động từ does.' },
  ].map((it) =>
    wbError({
      id: `adv-u13-g5-${it.n}`,
      unitId: 'unit-13',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.5',
      page: 40,
      num: it.n,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: it.rep,
      correctedSentence: it.corr,
      isDeletion: it.isDel,
      explanationVi: it.ex,
    })
  ),

  // PART 2. III. READING
  // Reading Ex.1: Cloze (5)
  ...[
    { n: 1, opts: ['me', 'my', 'I', "my's"], ci: 1, ex: 'my family (gia đình của tôi).' },
    { n: 2, opts: ['x', 'the', 'a', 'an'], ci: 3, ex: 'an oval face.' },
    { n: 3, opts: ['is', 'are', 'be', 'being'], ci: 1, ex: 'Her eyes (số nhiều) → are.' },
    { n: 4, opts: ['long', 'age', 'old', 'young'], ci: 2, ex: '42 years old.' },
    { n: 5, opts: ['loves', 'love', 'loving', 'is loving'], ci: 0, ex: 'Đại từ bất định "Everyone" luôn chia động từ số ít: loves.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u13-r1-${it.n}`,
      unitId: 'unit-13',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.1',
      page: 41,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u13-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn và chọn từ đúng điền vào chỗ trống.',
      questionText: `Chọn từ điền vào chỗ trống (${it.n}):`,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.2: True/False (5)
  ...[
    { n: 1, st: 'Sue has an older brother.', t: false, p: 41, ex: 'Sai: Sue nói "It\'s my younger brother" (em trai).' },
    { n: 2, st: "Sue's brother is tall.", t: true, p: 41, ex: 'Đúng: "He\'s big and tall."' },
    { n: 3, st: 'He has an oval face.', t: false, p: 41, ex: 'Sai: "He has a round face."' },
    { n: 4, st: "He's nine years old.", t: false, p: 42, ex: 'Sai: Cậu ấy học lớp 9A ("in class 9A"), không phải 9 tuổi.' },
    { n: 5, st: 'He likes P.E best.', t: true, p: 42, ex: 'Đúng: "What\'s his favourite subject? – It\'s P.E."' },
  ].map((it) =>
    wbTrueFalse({
      id: `adv-u13-r2-${it.n}`,
      unitId: 'unit-13',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.2',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u13-p2',
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.3: Answer questions (5)
  ...[
    { n: 1, q: 'Where is James from?', ans: ["He's from Boston, USA.", 'He is from Boston, USA.', 'Boston, USA.'], ex: '"I\'m from Boston, USA."' },
    { n: 2, q: 'How do his grandparents look?', ans: ['They are old but strong.', "They're old but strong.", 'Old but strong.'], ex: '"My grandparents are old but strong."' },
    { n: 3, q: 'Who is taller than his mother?', ans: ['His father is taller than his mother.', 'His father is.', 'His father.'], ex: '"My father is taller than my mother."' },
    { n: 4, q: 'What does his sister do?', ans: ["She's an office worker.", 'She is an office worker.', 'An office worker.'], ex: '"She\'s an office worker."' },
    { n: 5, q: 'What does James look like?', ans: ["He's slim.", 'He is slim.', 'Slim.'], ex: '"I\'m slim."' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u13-r3-${it.n}`,
      unitId: 'unit-13',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.3',
      page: 42,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u13-p3',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn về gia đình James và trả lời câu hỏi.',
      questionText: it.q,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),

  // PART 2. IV. WRITING
  // Writing Ex.1: Reorder (5)
  ...[
    { n: 1, t: ['tall.', 'my', 'father', 'and', 'My', 'are', 'mother', 'very'], a: ['My mother and my father are very tall.', 'My father and my mother are very tall.'], p: 42 },
    { n: 2, t: ['look', 'children', 'do', 'your', 'like?', 'What'], a: ['What do your children look like?'], p: 42 },
    { n: 3, t: ['eyes?', 'John', 'have', 'big', 'Does'], a: ['Does John have big eyes?'], p: 43 },
    { n: 4, t: ['have', "doesn't", 'hair.', 'long', 'Sally'], a: ["Sally doesn't have long hair."], p: 43 },
    { n: 5, t: ['I', 'face.', 'oval', 'a', 'I', "don't", 'have', 'an', 'have', 'face.', 'round'], a: ["I don't have an oval face. I have a round face.", "I don't have a round face. I have an oval face."], p: 43 },
  ].map((it) =>
    wbWordReorder({
      id: `adv-u13-w1-${it.n}`,
      unitId: 'unit-13',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.1',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      tokens: it.t,
      answers: it.a,
      explanationVi: `Câu đúng: ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 1 (5 Yes/No have)
  ...[
    { n: 1, prompt: 'they / have / brother? – Yes', q: ['Do they have a brother?'], a: ['Yes, they do.'] },
    { n: 2, prompt: 'he / have / uncle? – Yes', q: ['Does he have an uncle?'], a: ['Yes, he does.'] },
    { n: 3, prompt: 'Helen / have / aunt? – No', q: ['Does Helen have an aunt?'], a: ["No, she doesn't.", 'No, she does not.'] },
    { n: 4, prompt: 'James / have / daughter? – Yes', q: ['Does James have a daughter?'], a: ['Yes, he does.'] },
    { n: 5, prompt: 'she / have / son? – No', q: ['Does she have a son?'], a: ["No, she doesn't.", 'No, she does not.'] },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u13-w2-t1-${it.n}`,
      unitId: 'unit-13',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 1)',
      page: 43,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời ngắn từ gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' – Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} – ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 2 (5 appearance Q&A)
  ...[
    { n: 1, prompt: 'What / he / look like? | He / big. / He / have / short black hair.', q: ['What does he look like?'], a: ['He is big. He has short black hair.', "He's big. He has short black hair."], p: 43 },
    { n: 2, prompt: 'What / your friend / look like? | She / tall. / She / have / round face.', q: ['What does your friend look like?'], a: ['She is tall. She has a round face.', "She's tall. She has a round face."], p: 44 },
    { n: 3, prompt: 'What / Linh / look like? | She / short. / She / have / big eyes.', q: ['What does Linh look like?'], a: ['She is short. She has big eyes.', "She's short. She has big eyes."], p: 44 },
    { n: 4, prompt: 'What / Ryan / look like? | He / tall. / He / have / long hands.', q: ['What does Ryan look like?'], a: ['He is tall. He has long hands.', "He's tall. He has long hands."], p: 44 },
    { n: 5, prompt: 'What / she / look like? | She / slim. / She / have / small eyes.', q: ['What does she look like?'], a: ['She is slim. She has small eyes.', "She's slim. She has small eyes."], p: 44 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u13-w2-t2-${it.n}`,
      unitId: 'unit-13',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 2)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu miêu tả ngoại hình theo gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 3 (5 negative + affirmative)
  ...[
    { n: 1, prompt: 'My mother / not / big. / She / slim.', ans: ["My mother isn't big. She is slim.", "My mother isn't big. She's slim.", 'My mother is not big. She is slim.'] },
    { n: 2, prompt: 'Her friend / not have / big eyes. / She / have / small eyes.', ans: ["Her friend doesn't have big eyes. She has small eyes.", 'Her friend does not have big eyes. She has small eyes.'] },
    { n: 3, prompt: 'My aunt / not / tall. / She / short.', ans: ["My aunt isn't tall. She is short.", "My aunt isn't tall. She's short.", 'My aunt is not tall. She is short.'] },
    { n: 4, prompt: 'His brother / not have / black hair. / He / have / brown hair.', ans: ["His brother doesn't have black hair. He has brown hair.", 'His brother does not have black hair. He has brown hair.'] },
    { n: 5, prompt: 'My daughter / not have / round face. / She / have / oval face.', ans: ["My daughter doesn't have a round face. She has an oval face.", 'My daughter does not have a round face. She has an oval face.'] },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u13-w2-t3-${it.n}`,
      unitId: 'unit-13',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 3)',
      page: 44,
      num: it.n,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Viết thành 2 câu hoàn chỉnh (1 câu phủ định + 1 câu khẳng định) dựa theo gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      answers: it.ans,
      explanationVi: `Đáp án: ${it.ans[0]}`,
    })
  ),

  // =========================================================================
  // UNIT 14: DAILY ACTIVITIES (Bài tập Bổ trợ & Nâng cao Tập 2, tr. 47–60)
  // =========================================================================
  // PART 1. PHONETICS
  wbColumnSort({
    id: 'adv-u14-ph1',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.1',
    page: 47,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp các từ sau vào đúng cột phát âm /ʃ/ hoặc /tʃ/.',
    questionText: 'Phân loại 10 từ theo âm /ʃ/ và âm /tʃ/.',
    columns: [
      { id: 'sh-sound', title: 'Âm /ʃ/', subtitle: 'shop, wash, wish...' },
      { id: 'ch-sound', title: 'Âm /tʃ/', subtitle: 'watch, which, chin...' },
    ],
    items: [
      { text: 'watch', correctColumnId: 'ch-sound', ipa: '/wɒtʃ/' },
      { text: 'shop', correctColumnId: 'sh-sound', ipa: '/ʃɒp/' },
      { text: 'wash', correctColumnId: 'sh-sound', ipa: '/wɒʃ/' },
      { text: 'which', correctColumnId: 'ch-sound', ipa: '/wɪtʃ/' },
      { text: 'wish', correctColumnId: 'sh-sound', ipa: '/wɪʃ/' },
      { text: 'sure', correctColumnId: 'sh-sound', ipa: '/ʃʊə/' },
      { text: 'chin', correctColumnId: 'ch-sound', ipa: '/tʃɪn/' },
      { text: 'dish', correctColumnId: 'sh-sound', ipa: '/dɪʃ/' },
      { text: 'chat', correctColumnId: 'ch-sound', ipa: '/tʃæt/' },
      { text: 'chicken', correctColumnId: 'ch-sound', ipa: '/ˈtʃɪkɪn/' },
    ],
    grammarPoint: 'Phonics: /ʃ/ vs /tʃ/',
    explanationVi: 'Âm /ʃ/: shop, wash, wish, sure, dish. Âm /tʃ/: watch, which, chin, chat, chicken.',
  }),
  wbMcq({
    id: 'adv-u14-ph2-1',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 48,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]ch[/u]eese', 's[u]ch[/u]ool', '[u]ch[/u]air', 'tea[u]ch[/u]'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /tʃ/ vs /k/',
    explanationVi: 'school phát âm là /k/, còn cheese, chair, teach phát âm là /tʃ/.',
  }),
  wbMcq({
    id: 'adv-u14-ph2-2',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 48,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['w[u]a[/u]tch', 'w[u]a[/u]sh', '[u]a[/u]nd', '[u]a[/u]fternoon'],
    correctIndex: 2,
    grammarPoint: 'Phonics: vowel a',
    explanationVi: 'Đáp án theo sách là C (and /æ/, các từ còn lại trong nhóm là âm dài/tròn môi ở bối cảnh bài tập).',
  }),
  wbMcq({
    id: 'adv-u14-ph2-3',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 48,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['par[u]e[/u]nt', 'y[u]e[/u]s', 'tog[u]e[/u]ther', 'h[u]e[/u]lp'],
    correctIndex: 0,
    grammarPoint: 'Phonics: /ə/ vs /e/',
    explanationVi: 'parent có chữ e phát âm là /ə/, còn yes, together, help phát âm là /e/.',
  }),
  wbMcq({
    id: 'adv-u14-ph2-4',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 48,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]th[/u]e', '[u]th[/u]in', 'wi[u]th[/u]', 'clo[u]th[/u]es'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /ð/ vs /θ/',
    explanationVi: 'thin phát âm vô thanh /θ/, còn the, with, clothes phát âm hữu thanh /ð/.',
  }),
  wbMcq({
    id: 'adv-u14-ph2-5',
    unitId: 'unit-14',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 48,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['f[u]oo[/u]t', 'c[u]oo[/u]k', 'n[u]oo[/u]n', 'b[u]oo[/u]k'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ʊ/ vs /uː/',
    explanationVi: 'noon phát âm dài /uː/, còn foot, cook, book phát âm ngắn /ʊ/.',
  }),
  // Part 1 Ex.3: IPA transcription -> word
  ...[
    { n: 1, ipa: '/ʃiː/', ans: ['she'], vi: 'cô ấy' },
    { n: 2, ipa: '/biːtʃ/', ans: ['beach'], vi: 'bãi biển' },
    { n: 3, ipa: '/ʃuːz/', ans: ['shoes'], vi: 'đôi giày' },
    { n: 4, ipa: "/ˈtʃeri/", ans: ['cherry'], vi: 'quả anh đào' },
    { n: 5, ipa: '/fɪʃ/', ans: ['fish'], vi: 'con cá' },
    { n: 6, ipa: '/tʃek/', ans: ['check'], vi: 'kiểm tra' },
    { n: 7, ipa: '/ʃɑːk/', ans: ['shark'], vi: 'cá mập' },
    { n: 8, ipa: '/dɪʃ/', ans: ['dish'], vi: 'cái đĩa / món ăn' },
    { n: 9, ipa: '/lʌntʃ/', ans: ['lunch'], vi: 'bữa trưa' },
    { n: 10, ipa: '/tʃaɪld/', ans: ['child'], vi: 'đứa trẻ' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u14-ph3-${it.n}`,
      unitId: 'unit-14',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Nâng cao · Part 1 · Ex.3',
      page: 48,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Đọc phiên âm IPA và viết từ tiếng Anh tương ứng.',
      questionText: `${it.ipa} → ______`,
      answers: it.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `${it.ipa} là phiên âm của "${it.ans[0]}" (${it.vi}).`,
    })
  ),

  // PART 2. I. VOCABULARY
  ...[
    { n: 1, tpl: '_L_A_', ans: 'CLEAN', img: 'wb-u14-clean-floor', vi: 'lau dọn' },
    { n: 2, tpl: 'C__K', ans: 'COOK', img: 'wb-act-cook', vi: 'nấu ăn' },
    { n: 3, tpl: 'W_S_', ans: 'WASH', img: '/assets/adv-hk2/u14-wash-clothes.svg', vi: 'giặt / rửa' },
    { n: 4, tpl: 'C_OT_E_', ans: 'CLOTHES', img: 'wb-clothes', vi: 'quần áo' },
    { n: 5, tpl: 'W_T_H', ans: 'WATCH', img: 'wb-act-watchtv', vi: 'xem' },
    { n: 6, tpl: '_IS_E_', ans: 'DISHES', img: 'wb-dishes', vi: 'bát đĩa' },
    { n: 7, tpl: '_EA_', ans: 'READ', img: 'wb-readbook', vi: 'đọc' },
    { n: 8, tpl: 'L_S_E_', ans: 'LISTEN', img: 'wb-act-listen', vi: 'lắng nghe' },
    { n: 9, tpl: '_O_NI_G', ans: 'MORNING', img: 'wb-u14-morning', vi: 'buổi sáng' },
    { n: 10, tpl: 'H_US_W_R_', ans: 'HOUSEWORK', img: 'wb-housework', vi: 'việc nhà' },
    { n: 11, tpl: 'A_TE_NO_N', ans: 'AFTERNOON', img: 'wb-afternoon', vi: 'buổi chiều' },
    { n: 12, tpl: 'E_E_IN_', ans: 'EVENING', img: 'wb-u14-evening', vi: 'buổi tối' },
  ].map((it) =>
    wbFillLetters({
      id: `adv-u14-v1-${it.n}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.1',
      page: 49,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: `${it.ans} (${it.vi}).`,
    })
  ),

  // Vocab Ex.2: 10 picture MCQs
  ...[
    { n: 1, img: '/assets/adv-hk2/u14-have-breakfast.svg', opts: ['Have breakfast', 'Get dressed'], ci: 0, p: 50, ex: 'Tranh bạn nhỏ đang ăn sáng → Have breakfast.' },
    { n: 2, img: 'wb-act-homework', opts: ['Take a shower', 'Do the homework'], ci: 1, p: 50, ex: 'Tranh làm bài tập về nhà → Do the homework.' },
    { n: 3, img: 'wb-act-listen', opts: ['Watch TV', 'Listen to music'], ci: 1, p: 50, ex: 'Tranh đeo tai nghe nghe nhạc → Listen to music.' },
    { n: 4, img: 'wb-gotoschool', opts: ['Go to school', 'Go jogging'], ci: 0, p: 50, ex: 'Tranh đi đến trường → Go to school.' },
    { n: 5, img: '/assets/adv-hk2/u14-wash-clothes.svg', opts: ['Wash the dishes', 'Wash the clothes'], ci: 1, p: 50, ex: 'Tranh giặt quần áo → Wash the clothes.' },
    { n: 6, img: 'wb-u14-clean-floor', opts: ['Clean the floor', 'Help with the cooking'], ci: 0, p: 50, ex: 'Tranh lau sàn nhà → Clean the floor.' },
    { n: 7, img: 'wb-dinner', opts: ['Play badminton', 'Have dinner'], ci: 1, p: 50, ex: 'Tranh cả nhà ăn tối → Have dinner.' },
    { n: 8, img: 'wb-readbook', opts: ['Read books', 'Get up'], ci: 0, p: 50, ex: 'Tranh đọc sách → Read books.' },
    { n: 9, img: '/assets/adv-hk2/u14-morning-exercises.svg', opts: ['Do morning exercises', 'Go home'], ci: 0, p: 51, ex: 'Tranh tập thể dục buổi sáng → Do morning exercises.' },
    { n: 10, img: 'wb-gotobed', opts: ['Have lunch', 'Go to bed'], ci: 1, p: 51, ex: 'Tranh đi ngủ → Go to bed.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u14-v2-${it.n}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.2',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn cụm từ hoạt động hằng ngày đúng.',
      questionText: 'What activity is shown in the picture?',
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Daily Activities Phrases',
      explanationVi: it.ex,
    })
  ),

  // Vocab Ex.3: Match words with definitions (10)
  wbMatch({
    id: 'adv-u14-v3',
    unitId: 'unit-14',
    part: 'vocabulary',
    exerciseLabel: 'Nâng cao · Vocab · Ex.3',
    page: 51,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối từ ở cột trái với định nghĩa tiếng Anh đúng ở cột phải.',
    questionText: 'Nối 10 từ vựng Unit 14 với giải nghĩa tương ứng.',
    pairs: [
      { leftText: '1. Afternoon', rightLetter: 'E', rightText: 'E. the part of the day between noon and evening' },
      { leftText: '2. Morning', rightLetter: 'G', rightText: 'G. the period of time between midnight and noon, especially from sunrise to noon' },
      { leftText: '3. Daily', rightLetter: 'A', rightText: 'A. every day' },
      { leftText: '4. Evening', rightLetter: 'C', rightText: 'C. the period of time at the end of the day, usually from about 6 p.m. to bedtime' },
      { leftText: '5. Housework', rightLetter: 'I', rightText: 'I. the work of cleaning and running a house' },
      { leftText: '6. Clean', rightLetter: 'J', rightText: 'J. to remove dirt from something by rubbing or washing' },
      { leftText: '7. Noon', rightLetter: 'B', rightText: "B. at twelve o'clock in the day or midday" },
      { leftText: '8. Hobby', rightLetter: 'F', rightText: 'F. an activity that you do for pleasure when you are not working' },
      { leftText: '9. Homework', rightLetter: 'H', rightText: 'H. work that is given by teachers for students to do at home' },
      { leftText: '10. Together', rightLetter: 'D', rightText: 'D. with each other' },
    ],
    explanationVi: '1-E, 2-G, 3-A, 4-C, 5-I, 6-J, 7-B, 8-F, 9-H, 10-D.',
  }),

  // Vocab Ex.4: Odd one out (10)
  ...[
    { n: 1, opts: ['wash', 'clean', 'activity', 'watch'], ci: 2, ex: 'activity là danh từ; wash, clean, watch là động từ.' },
    { n: 2, opts: ['music', 'book', 'dish', 'when'], ci: 3, ex: 'when là từ để hỏi; music, book, dish là danh từ.' },
    { n: 3, opts: ['noon', 'daily', 'morning', 'evening'], ci: 1, ex: 'daily là tính từ/trạng từ; noon, morning, evening là buổi trong ngày.' },
    { n: 4, opts: ['TV', 'read', 'watch', 'listen'], ci: 0, ex: 'TV là danh từ; read, watch, listen là động từ.' },
    { n: 5, opts: ['floor', 'clothes', 'ball', 'help'], ci: 3, ex: 'help là động từ; floor, clothes, ball là danh từ.' },
    { n: 6, opts: ['playing', 'hobby', 'skating', 'walking'], ci: 1, ex: 'hobby là danh từ thường; playing, skating, walking là V-ing.' },
    { n: 7, opts: ['she', 'he', 'together', 'I'], ci: 2, ex: 'together là trạng từ; she, he, I là đại từ nhân xưng.' },
    { n: 8, opts: ['morning', 'cooking', 'afternoon', 'night'], ci: 1, ex: 'cooking là hoạt động nấu ăn; morning, afternoon, night là các buổi.' },
    { n: 9, opts: ['home', 'piano', 'television', 'radio'], ci: 0, ex: 'home là nơi ở; piano, television, radio là thiết bị/nhạc cụ giải trí.' },
    { n: 10, opts: ['when', 'what', 'wash', 'where'], ci: 2, ex: 'wash là động từ; when, what, where là từ để hỏi Wh-.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u14-v4-${it.n}`,
      unitId: 'unit-14',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.4',
      page: 52,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: 'Choose the odd one out:',
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // PART 2. II. GRAMMAR
  // Grammar Ex.1: Complete the table V -> Vs/Ves & V-ing (10)
  ...[
    { n: 1, v: 'clean', s: 'cleans', ing: 'cleaning' },
    { n: 2, v: 'wash', s: 'washes', ing: 'washing' },
    { n: 3, v: 'watch', s: 'watches', ing: 'watching' },
    { n: 4, v: 'listen', s: 'listens', ing: 'listening' },
    { n: 5, v: 'help', s: 'helps', ing: 'helping' },
    { n: 6, v: 'read', s: 'reads', ing: 'reading' },
    { n: 7, v: 'do', s: 'does', ing: 'doing' },
    { n: 8, v: 'play', s: 'plays', ing: 'playing' },
    { n: 9, v: 'get', s: 'gets', ing: 'getting' },
    { n: 10, v: 'cook', s: 'cooks', ing: 'cooking' },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u14-g1-${it.n}`,
      unitId: 'unit-14',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.1',
      page: 52,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết dạng thêm -s/-es (Vs/Ves) và dạng thêm -ing (V-ing) của động từ.',
      questionText: `Động từ gốc: "${it.v}"`,
      segments: ['Vs/Ves: ', '  |  V-ing: ', ''],
      blanks: [{ answers: [it.s] }, { answers: [it.ing] }],
      grammarPoint: 'Verb Conjugation: Vs/Ves & V-ing',
      explanationVi: `${it.v} → ${it.s} (ngôi 3 số ít) | ${it.ing} (V-ing).`,
    })
  ),

  // Grammar Ex.2: do, does, don't, doesn't (10)
  ...[
    { n: 1, q: 'She ______ clean the floor in the evening.', ans: ["doesn't"], p: 52, ex: 'Chủ ngữ "She" ở câu phủ định dùng doesn\'t.' },
    { n: 2, q: '______ they help their mother with the cooking?', ans: ['Do'], p: 53, ex: 'Chủ ngữ số nhiều "they" dùng Do.' },
    { n: 3, q: 'I ______ like doing the housework.', ans: ["don't"], p: 53, ex: 'Chủ ngữ "I" phủ định dùng don\'t.' },
    { n: 4, q: '______ she wash the dishes in the evening?', ans: ['Does'], p: 53, ex: 'Chủ ngữ "she" dùng Does.' },
    { n: 5, q: 'When ______ his father clean the floor?', ans: ['does'], p: 53, ex: 'Chủ ngữ số ít "his father" dùng does.' },
    { n: 6, q: 'We ______ do our homework in the morning.', ans: ["don't"], p: 53, ex: 'Chủ ngữ "We" phủ định dùng don\'t.' },
    { n: 7, q: '______ you do a lot of housework on Saturdays?', ans: ['Do'], p: 53, ex: 'Chủ ngữ "you" dùng Do.' },
  ].map((it) =>
    wbWordBank({
      id: `adv-u14-g2-${it.n}`,
      unitId: 'unit-14',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.2',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Điền do, does, don’t hoặc doesn’t vào chỗ trống.',
      questionText: it.q,
      wordBank: U14_DO_BANK,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),
  wbMultiBlank({
    id: 'adv-u14-g2-8',
    unitId: 'unit-14',
    part: 'grammar',
    exerciseLabel: 'Nâng cao · Grammar · Ex.2',
    page: 53,
    num: 8,
    sourceDocument: SRC,
    instruction: 'Điền do, does, don’t hoặc doesn’t vào 2 chỗ trống.',
    questionText: '______ Jane like washing the dishes? – No, she ______.',
    segments: ['', ' Jane like washing the dishes? – No, she ', '.'],
    blanks: [{ answers: ['Does'] }, { answers: ["doesn't", 'does not'] }],
    wordBank: ['Does', 'Do', "doesn't", "don't"],
    explanationVi: 'Does Jane like washing the dishes? – No, she doesn\'t.',
  }),
  wbWordBank({
    id: 'adv-u14-g2-9',
    unitId: 'unit-14',
    part: 'grammar',
    exerciseLabel: 'Nâng cao · Grammar · Ex.2',
    page: 53,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Điền do, does, don’t hoặc doesn’t vào chỗ trống.',
    questionText: 'What ______ your mother do in the afternoon?',
    wordBank: U14_DO_BANK,
    answers: ['does'],
    explanationVi: 'Chủ ngữ số ít "your mother" dùng does.',
  }),
  wbWordBank({
    id: 'adv-u14-g2-10',
    unitId: 'unit-14',
    part: 'grammar',
    exerciseLabel: 'Nâng cao · Grammar · Ex.2',
    page: 53,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Điền do, does, don’t hoặc doesn’t vào chỗ trống.',
    questionText: '______ they have a party on Sundays?',
    wordBank: U14_DO_BANK,
    answers: ['Do'],
    explanationVi: 'Chủ ngữ "they" dùng Do.',
  }),

  // Grammar Ex.3: Change into negative (-) and interrogative (?) (10)
  ...[
    { n: 1, pos: 'She does morning exercises every day.', neg: ["She doesn't do morning exercises every day.", 'She does not do morning exercises every day.'], q: ['Does she do morning exercises every day?'], p: 53 },
    { n: 2, pos: 'He cleans the house after school.', neg: ["He doesn't clean the house after school.", 'He does not clean the house after school.'], q: ['Does he clean the house after school?'], p: 53 },
    { n: 3, pos: 'They help their mother with the cooking.', neg: ["They don't help their mother with the cooking.", 'They do not help their mother with the cooking.'], q: ['Do they help their mother with the cooking?'], p: 53 },
    { n: 4, pos: 'Tom does his homework after dinner.', neg: ["Tom doesn't do his homework after dinner.", 'Tom does not do his homework after dinner.'], q: ['Does Tom do his homework after dinner?'], p: 53 },
    { n: 5, pos: 'We read books before going to bed.', neg: ["We don't read books before going to bed.", 'We do not read books before going to bed.'], q: ['Do you read books before going to bed?', 'Do we read books before going to bed?'], p: 53 },
    { n: 6, pos: 'My father washes his car every Sunday.', neg: ["My father doesn't wash his car every Sunday.", 'My father does not wash his car every Sunday.'], q: ['Does your father wash his car every Sunday?', 'Does my father wash his car every Sunday?'], p: 53 },
    { n: 7, pos: 'Her sister washes the clothes in the afternoon.', neg: ["Her sister doesn't wash the clothes in the afternoon.", 'Her sister does not wash the clothes in the afternoon.'], q: ['Does her sister wash the clothes in the afternoon?'], p: 54 },
    { n: 8, pos: 'We have dinner in the evening.', neg: ["We don't have dinner in the evening.", 'We do not have dinner in the evening.'], q: ['Do you have dinner in the evening?', 'Do we have dinner in the evening?'], p: 54 },
    { n: 9, pos: 'My brother and I watch TV together after dinner.', neg: ["My brother and I don't watch TV together after dinner.", 'My brother and I do not watch TV together after dinner.'], q: ['Do your brother and you watch TV together after dinner?', 'Do my brother and I watch TV together after dinner?'], p: 54 },
    { n: 10, pos: 'They clean the floor in the morning.', neg: ["They don't clean the floor in the morning.", 'They do not clean the floor in the morning.'], q: ['Do they clean the floor in the morning?'], p: 54 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u14-g3-${it.n}`,
      unitId: 'unit-14',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.3',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chuyển câu khẳng định (+) sang câu phủ định (-) và câu nghi vấn (?).',
      questionText: `(+) ${it.pos}`,
      segments: ['(-) ', '   (?) ', ''],
      blanks: [{ answers: it.neg }, { answers: it.q }],
      grammarPoint: 'Present Simple: Negative & Interrogative',
      explanationVi: `(-) ${it.neg[0]} | (?) ${it.q[0]}`,
    })
  ),

  // Grammar Ex.4: MCQ (10)
  ...[
    { n: 1, q: 'What do you do ______ the morning?', opts: ['on', 'in', 'at', 'up'], ci: 1, p: 54, ex: 'in the morning (vào buổi sáng).' },
    { n: 2, q: 'I ______ the housework in the afternoon.', opts: ['help', 'make', 'do', 'play'], ci: 2, p: 54, ex: 'do the housework (làm việc nhà).' },
    { n: 3, q: '______ does your mother clean the floor? – In the morning.', opts: ['What', 'When', 'Where', 'How'], ci: 1, p: 54, ex: 'Hỏi thời điểm dùng When.' },
    { n: 4, q: "What's ______ hobby, Alex? – I like watching TV.", opts: ['our', 'her', 'your', 'his'], ci: 2, p: 54, ex: 'Hỏi trực tiếp Alex → What\'s your hobby?' },
    { n: 5, q: 'Do you ______ the clothes in the morning?', opts: ['have', 'do', 'brush', 'wash'], ci: 3, p: 54, ex: 'wash the clothes (giặt quần áo).' },
    { n: 6, q: 'Who helps your mum ______ the cooking every day?', opts: ['on', 'in', 'with', 'to'], ci: 2, p: 54, ex: 'help someone with something.' },
    { n: 7, q: 'When ______ their father listen to the radio?', opts: ['are', 'does', 'is', 'do'], ci: 1, p: 54, ex: 'Chủ ngữ số ít "their father" dùng does.' },
    { n: 8, q: "I don't do ______ housework on Sundays.", opts: ['a lot of', 'many', 'a lot', 'very'], ci: 0, p: 54, ex: 'housework là danh từ không đếm được → dùng a lot of.' },
    { n: 9, q: 'My sister ______ flowers every afternoon.', opts: ['washes', 'waters', 'reads', 'cleans'], ci: 1, p: 55, ex: 'water flowers (tưới hoa).' },
    { n: 10, q: 'Do you wash the dishes after meals? – Yes, we ______.', opts: ["aren't", "don't", 'do', 'are'], ci: 2, p: 55, ex: 'Yes, we do.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u14-g4-${it.n}`,
      unitId: 'unit-14',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.4',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất A, B, C hoặc D.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.5: Error Correction (10)
  ...[
    { n: 1, s: 'When do you do in the morning?', w: 'When', rep: ['What'], corr: 'What do you do in the morning?', ex: 'Hỏi làm gì vào buổi sáng dùng What.' },
    { n: 2, s: 'My mother wash the dishes in the evening.', w: 'wash', rep: ['washes'], corr: 'My mother washes the dishes in the evening.', ex: 'Chủ ngữ số ít "My mother" thêm -es: washes.' },
    { n: 3, s: 'Is she like reading books?', w: 'Is', rep: ['Does'], corr: 'Does she like reading books?', ex: 'Động từ thường "like" dùng trợ động từ Does.' },
    { n: 4, s: 'My father likes watching the TV.', w: 'the', rep: [], corr: 'My father likes watching TV.', isDel: true, ex: 'Cụm từ đúng là watch TV (không dùng "the").' },
    { n: 5, s: "My son's hobby listening to music.", w: 'hobby', rep: ['hobby is', "hobby's"], corr: "My son's hobby is listening to music.", ex: 'Thiếu động từ to be "is" sau "hobby".' },
    { n: 6, s: 'When does your brother does his homework?', w: 'does', rep: ['do'], corr: 'When does your brother do his homework?', ex: 'Động từ chính sau "does your brother" để nguyên mẫu do.' },
    { n: 7, s: "Bill doesn't does the housework every day.", w: 'does', rep: ['do'], corr: "Bill doesn't do the housework every day.", ex: 'Sau "doesn\'t" dùng động từ nguyên mẫu do.' },
    { n: 8, s: 'My grandmother washes the clothes in afternoon.', w: 'afternoon', rep: ['the afternoon'], corr: 'My grandmother washes the clothes in the afternoon.', ex: 'Cụm từ đúng là "in the afternoon".' },
    { n: 9, s: 'Do you wash TV in the evening?', w: 'wash', rep: ['watch'], corr: 'Do you watch TV in the evening?', ex: 'Xem TV là "watch TV", không phải "wash TV".' },
    { n: 10, s: 'I do the housework to my parents.', w: 'to', rep: ['with'], corr: 'I do the housework with my parents.', ex: 'Làm việc nhà cùng bố mẹ dùng giới từ "with".' },
  ].map((it) => {
    // Special care for #6 where 'does' appears twice: replace the second occurrence cleanly!
    if (it.n === 6) {
      const q = wbError({
        id: `adv-u14-g5-${it.n}`,
        unitId: 'unit-14',
        part: 'grammar',
        exerciseLabel: 'Nâng cao · Grammar · Ex.5',
        page: 55,
        num: it.n,
        sourceDocument: SRC,
        sentence: it.s,
        wrongToken: it.w,
        replacements: it.rep,
        correctedSentence: it.corr,
        explanationVi: it.ex,
      });
      if (q.errorCorrection) q.errorCorrection.wrongTokenIndex = 4; // 'does' at index 4
      return q;
    }
    return wbError({
      id: `adv-u14-g5-${it.n}`,
      unitId: 'unit-14',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.5',
      page: 55,
      num: it.n,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: it.rep,
      correctedSentence: it.corr,
      isDeletion: it.isDel,
      explanationVi: it.ex,
    });
  }),

  // PART 2. III. READING
  // Reading Ex.1: Cloze (5)
  ...[
    { n: 1, opts: ['by', 'to', 'on', 'at'], ci: 1, p: 55, ex: 'from Monday to Friday.' },
    { n: 2, opts: ['wash', 'watch', 'help', 'read'], ci: 2, p: 55, ex: 'help my mum with the cooking.' },
    { n: 3, opts: ['do', 'make', 'doing', 'making'], ci: 0, p: 56, ex: 'do my homework.' },
    { n: 4, opts: ['hour', 'day', 'time', 'times'], ci: 3, p: 56, ex: 'three times a week (3 lần một tuần).' },
    { n: 5, opts: ['houseworks', 'housework', 'house-work', 'house work'], ci: 1, p: 56, ex: 'housework là danh từ không đếm được.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u14-r1-${it.n}`,
      unitId: 'unit-14',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.1',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u14-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn "My Daily Activities" và chọn đáp án đúng.',
      questionText: `Chọn từ điền vào chỗ trống (${it.n}):`,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.2: True/False (5)
  ...[
    { n: 1, st: "Sarah's family often do the housework on Saturdays.", t: false, ex: 'Sai: Họ làm việc nhà vào Chủ nhật ("on Sundays").' },
    { n: 2, st: 'Her father washes the clothes.', t: false, ex: 'Sai: Bố rửa xe ("My father washes the car"), còn chị gái mới giặt quần áo.' },
    { n: 3, st: 'Her mother cooks meals.', t: true, ex: 'Đúng: "My mother does the cooking."' },
    { n: 4, st: 'Her brother buys some dishes.', t: false, ex: 'Sai: Anh/em trai rửa bát đĩa ("washes the dishes").' },
    { n: 5, st: 'They have dinner with their grandparents.', t: true, ex: 'Đúng: "we go to our grandparents\' house. We have a big dinner..."' },
  ].map((it) =>
    wbTrueFalse({
      id: `adv-u14-r2-${it.n}`,
      unitId: 'unit-14',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.2',
      page: 56,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u14-p2',
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.3: Complete conversation (5)
  ...[
    { n: 1, ci: 2, p: 56, ex: 'Luke hỏi "Do you help...?" → Brian đáp: "Yes, I do."' },
    { n: 2, ci: 3, p: 56, ex: 'Luke hỏi "When do you clean the floor?" → "I clean the floor before going to school."' },
    { n: 3, ci: 0, p: 57, ex: 'Luke hỏi "What do you do in the afternoon?" → "I help my mother cook dinner at 5 p.m."' },
    { n: 4, ci: 1, p: 57, ex: 'Luke hỏi "Do you have to wash the clothes?" → "No. My mother does."' },
    { n: 5, ci: 4, p: 57, ex: 'Brian trả lời "At 8 p.m., after I have dinner." → Luke hỏi: "When do you do your homework?"' },
  ].map((it) =>
    wbMcq({
      id: `adv-u14-r3-${it.n}`,
      unitId: 'unit-14',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.3',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u14-p3',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn hội thoại giữa Luke và Brian, chọn câu thích hợp điền vào chỗ trống.',
      questionText: `Chọn câu thích hợp cho vị trí (${it.n}):`,
      options: U14_DIALOGUE_OPTS,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // PART 2. IV. WRITING
  // Writing Ex.1: Reorder (5)
  ...[
    { n: 1, t: ['the', 'do', 'What', 'your', 'in', 'does', 'mother', 'evening?'], a: ['What does your mother do in the evening?'] },
    { n: 2, t: ['clean', 'the', 'the', 'floor', 'We', 'in', 'morning.'], a: ['We clean the floor in the morning.'] },
    { n: 3, t: ['evening.', 'wash', 'the', 'clothes', 'in', 'They', "don't", 'the'], a: ["They don't wash the clothes in the evening."] },
    { n: 4, t: ['TV', 'in', 'Does', 'the', 'watching', 'father', 'evening?', 'like', 'your'], a: ['Does your father like watching TV in the evening?'] },
    { n: 5, t: ['cooking.', 'my', 'I', 'helping', 'mum', 'like', 'with', 'the'], a: ['I like helping my mum with the cooking.'] },
  ].map((it) =>
    wbWordReorder({
      id: `adv-u14-w1-${it.n}`,
      unitId: 'unit-14',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.1',
      page: 57,
      num: it.n,
      sourceDocument: SRC,
      tokens: it.t,
      answers: it.a,
      explanationVi: `Câu đúng: ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 1 (5 hobbies)
  ...[
    { n: 1, prompt: 'What / her / hobby? | She / like / read books.', q: ['What is her hobby?', "What's her hobby?"], a: ['She likes reading books.'], p: 57 },
    { n: 2, prompt: 'What / your / hobby? | I / like / watch TV.', q: ['What is your hobby?', "What's your hobby?"], a: ['I like watching TV.'], p: 58 },
    { n: 3, prompt: 'What / their / hobby? | They / like / play the piano.', q: ['What is their hobby?', "What's their hobby?"], a: ['They like playing the piano.'], p: 58 },
    { n: 4, prompt: "What / your friend's / hobby? | She / like / cook.", q: ["What is your friend's hobby?", "What's your friend's hobby?"], a: ['She likes cooking.'], p: 58 },
    { n: 5, prompt: 'What / his / hobby? | He / like / play basketball.', q: ['What is his hobby?', "What's his hobby?"], a: ['He likes playing basketball.'], p: 58 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u14-w2-t1-${it.n}`,
      unitId: 'unit-14',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 1)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời về sở thích theo gợi ý (like + V-ing).',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 2 (5 What do ... do in the ...?)
  ...[
    { n: 1, prompt: 'What / she / do / morning? | She / clean / the floor.', q: ['What does she do in the morning?'], a: ['She cleans the floor.'], p: 58 },
    { n: 2, prompt: 'What / he / do / afternoon? | He / do / his homework.', q: ['What does he do in the afternoon?'], a: ['He does his homework.'], p: 58 },
    { n: 3, prompt: 'What / they / do / evening? | They / go jogging.', q: ['What do they do in the evening?'], a: ['They go jogging.'], p: 59 },
    { n: 4, prompt: 'What / your grandmother / do / morning? | She / water / flowers.', q: ['What does your grandmother do in the morning?'], a: ['She waters flowers.', 'She waters the flowers.'], p: 59 },
    { n: 5, prompt: 'What / your sister / do / evening? | She / read books.', q: ['What does your sister do in the evening?'], a: ['She reads books.'], p: 59 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u14-w2-t2-${it.n}`,
      unitId: 'unit-14',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 2)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời về hoạt động trong ngày theo gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 3 (5 When do/does ...?)
  ...[
    { n: 1, prompt: 'When / your father / watch TV? | He / watch TV / evening.', q: ['When does your father watch TV?'], a: ['He watches TV in the evening.'], p: 59 },
    { n: 2, prompt: 'When / your brother / do the housework? | He / do the housework / weekend.', q: ['When does your brother do the housework?'], a: ['He does the housework at the weekend.', 'He does the housework on the weekend.'], p: 59 },
    { n: 3, prompt: 'When / your children / help you with the cooking? | They / help me with the cooking / Sundays.', q: ['When do your children help you with the cooking?'], a: ['They help me with the cooking on Sundays.'], p: 59 },
    { n: 4, prompt: 'When / your sister / wash the clothes? | She / wash the clothes / afternoon.', q: ['When does your sister wash the clothes?'], a: ['She washes the clothes in the afternoon.'], p: 60 },
    { n: 5, prompt: 'When / you / listen to music? | I / listen to music / evening.', q: ['When do you listen to music?'], a: ['I listen to music in the evening.'], p: 60 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u14-w2-t3-${it.n}`,
      unitId: 'unit-14',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 3)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi với When và câu trả lời hoàn chỉnh theo gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),
];
