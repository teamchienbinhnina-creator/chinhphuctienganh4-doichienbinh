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
  wbWordReorder,
} from './helpers';

const SRC = ADV_WORKBOOK_SOURCE_DOC;

export const ADV_HK2_U11_U12_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'adv-u11-p1',
    title: 'Unit 11 (Nâng cao) – Reading Ex.1: My House and My Grandparents’ House',
    page: 14,
    sourceDocument: SRC,
    content:
      "I live in a big house (1) ______ my parents and two sisters. It's at 22 Nguyen Chi Thanh Street. The street (2) ______ very busy. I usually go swimming at the weekend. Sometimes I go to my (3) ______ house. There isn't a garden in their house (4) ______ it's quite small. They live (5) ______ a quiet neighbourhood.",
  }),
  wbPassage({
    id: 'adv-u11-p2',
    title: 'Unit 11 (Nâng cao) – Reading Ex.2: Sophia’s Sweet Home',
    page: 15,
    sourceDocument: SRC,
    imageAsset: 'wb-u11-flat',
    content:
      "I'm Sophia. I'm 11 years old, and I live in a family of 4 members: dad, mum, brother and me. We live in a big flat in a busy street. The flat has three bedrooms, a kitchen, two bathrooms, and a living room. There isn't a garden, but there is a nice balcony where I grow some flowers. I love my sweet home.",
  }),
  wbPassage({
    id: 'adv-u11-p3',
    title: 'Unit 11 (Nâng cao) – Reading Ex.3: Peter’s House in a Quiet Village',
    page: 15,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      "Hi, I'm Peter. This is my house. I live here with my parents and my sister, Anna. It's a big white house in a quiet village. We watch TV in the living room in the evening. We usually have our meals in the kitchen. On Sundays, we visit our grandparents and have dinner together. I love my family very much.",
  }),
  wbPassage({
    id: 'adv-u12-p1',
    title: 'Unit 12 (Nâng cao) – Reading Ex.1: Gardeners',
    page: 28,
    sourceDocument: SRC,
    imageAsset: 'wb-gardener',
    content:
      'Gardeners usually (1) ______ outdoors. They can work alone or (2) ______ others. They work with hoses, special pots, and special tools. They take (3) ______ of flowers and trees. They plant and water (4) ______ regularly. They are very close to nature. They can make our home even more (5) ______.',
  }),
  wbPassage({
    id: 'adv-u12-p2',
    title: 'Unit 12 (Nâng cao) – Reading Ex.2: My Aunt Lucy',
    page: 29,
    sourceDocument: SRC,
    imageAsset: 'wb-u12-nurse',
    content:
      "This is my aunt, Lucy. My aunt's thirty years old. She lives in a flat in the city centre. She's a nurse at a nursing home. She usually works from Monday to Saturday. She leaves home at 7 o'clock in the morning and goes home at 6 o'clock in the evening. She's very busy, but she loves her job because she can help old people.",
  }),
  wbPassage({
    id: 'adv-u12-p3',
    title: 'Unit 12 (Nâng cao) – Reading Ex.3: Sarah’s Family',
    page: 29,
    sourceDocument: SRC,
    imageAsset: 'wb-family',
    content:
      "My name is Sarah. My family has five people. We live in a house in Quang Trung Street. The street is very busy. My father is a policeman. My mother is a teacher. She works at a primary school near our house. My brother is a dentist, and my younger sister is a pupil. I'm an office worker. We are very busy, so we sometimes visit our grandparents at the weekend and have a good time together.",
  }),
];

const U11_WORD_BANK = ['road', 'visit', 'big', 'quiet', 'Where', 'flat', 'lives', 'beautiful', 'in', 'like'];
const U12_WORD_BANK = ['a', 'are', 'What', 'is', 'nursing', 'My', 'Where', 'farm', 'job', 'at'];

export const ADV_HK2_U11_U12_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 11: MY HOME (Bài tập Bổ trợ & Nâng cao Tập 2, tr. 8–18)
  // =========================================================================
  // PART 1. PHONETICS
  wbColumnSort({
    id: 'adv-u11-ph1',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.1',
    page: 8,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp các từ sau vào đúng cột phát âm /ɪ/ hoặc /iː/ (Put the words into the correct columns).',
    questionText: 'Phân loại 10 từ theo nguyên âm ngắn /ɪ/ và nguyên âm dài /iː/.',
    columns: [
      { id: 'short-i', title: 'Âm ngắn /ɪ/', subtitle: 'live, big, sit...' },
      { id: 'long-i', title: 'Âm dài /iː/', subtitle: 'meat, street, see...' },
    ],
    items: [
      { text: 'meat', correctColumnId: 'long-i', ipa: '/miːt/' },
      { text: 'live', correctColumnId: 'short-i', ipa: '/lɪv/' },
      { text: 'street', correctColumnId: 'long-i', ipa: '/striːt/' },
      { text: 'big', correctColumnId: 'short-i', ipa: '/bɪɡ/' },
      { text: 'busy', correctColumnId: 'short-i', ipa: '/ˈbɪzi/' },
      { text: 'need', correctColumnId: 'long-i', ipa: '/niːd/' },
      { text: 'sit', correctColumnId: 'short-i', ipa: '/sɪt/' },
      { text: 'he', correctColumnId: 'long-i', ipa: '/hiː/' },
      { text: 'in', correctColumnId: 'short-i', ipa: '/ɪn/' },
      { text: 'see', correctColumnId: 'long-i', ipa: '/siː/' },
    ],
    grammarPoint: 'Phonics: /ɪ/ vs /iː/',
    explanationVi: 'Nhóm /ɪ/: live, big, busy, sit, in. Nhóm /iː/: meat, street, need, he, see.',
  }),
  wbMcq({
    id: 'adv-u11-ph2-1',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 8,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['qu[u]i[/u]et', 'l[u]i[/u]ve', 'tr[u]i[/u]p', 'th[u]i[/u]n'],
    correctIndex: 0,
    grammarPoint: 'Phonics: /aɪ/ vs /ɪ/',
    explanationVi: 'quiet phát âm là /aɪ/, còn live, trip, thin phát âm là /ɪ/.',
  }),
  wbMcq({
    id: 'adv-u11-ph2-2',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 8,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['tr[u]ee[/u]', 'f[u]ee[/u]d', 'kn[u]ee[/u]', 'p[u]ee[/u]r'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /iː/ vs /ɪə/',
    explanationVi: 'peer phát âm là /ɪə/, còn tree, feed, knee phát âm là /iː/.',
  }),
  wbMcq({
    id: 'adv-u11-ph2-3',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 9,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['v[u]i[/u]llage', 'l[u]i[/u]ke', 'c[u]i[/u]ty', 'b[u]i[/u]g'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /ɪ/ vs /aɪ/',
    explanationVi: 'like phát âm là /aɪ/, còn village, city, big phát âm là /ɪ/.',
  }),
  wbMcq({
    id: 'adv-u11-ph2-4',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 9,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['cr[u]ow[/u]d', 'kn[u]ow[/u]', 'br[u]ow[/u]n', 't[u]ow[/u]n'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /aʊ/ vs /əʊ/',
    explanationVi: 'know phát âm là /əʊ/, còn crowd, brown, town phát âm là /aʊ/.',
  }),
  wbMcq({
    id: 'adv-u11-ph2-5',
    unitId: 'unit-11',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 9,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['m[u]y[/u]', 'bus[u]y[/u]', 'nois[u]y[/u]', 'part[u]y[/u]'],
    correctIndex: 0,
    grammarPoint: 'Phonics: /aɪ/ vs /i/',
    explanationVi: 'my phát âm là /aɪ/, còn busy, noisy, party có đuôi -y phát âm là /i/.',
  }),
  // Part 1 Ex.3: IPA transcription -> word
  ...[
    { n: 1, ipa: '/striːt/', ans: ['street'], vi: 'con phố' },
    { n: 2, ipa: '/lɪv/', ans: ['live'], vi: 'sống' },
    { n: 3, ipa: '/miːt/', ans: ['meet', 'meat'], vi: 'gặp gỡ / thịt' },
    { n: 4, ipa: '/siː/', ans: ['see', 'sea'], vi: 'nhìn thấy / biển' },
    { n: 5, ipa: "/ˈsɪti/", ans: ['city'], vi: 'thành phố' },
    { n: 6, ipa: "/ˈbɪldɪŋ/", ans: ['building'], vi: 'tòa nhà' },
    { n: 7, ipa: "/ˈpɑːti/", ans: ['party'], vi: 'bữa tiệc' },
    { n: 8, ipa: "/ˈbɪzi/", ans: ['busy'], vi: 'đông đúc, bận rộn' },
    { n: 9, ipa: '/bɪɡ/', ans: ['big'], vi: 'to lớn' },
    { n: 10, ipa: "/ˈnɔɪzi/", ans: ['noisy'], vi: 'ồn ào' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u11-ph3-${it.n}`,
      unitId: 'unit-11',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Nâng cao · Part 1 · Ex.3',
      page: 9,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Đọc phiên âm IPA và viết từ tiếng Anh tương ứng (Write the word next to its phonetic transcription).',
      questionText: `${it.ipa} → ______`,
      answers: it.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `${it.ipa} là phiên âm của từ "${it.ans.join(' / ')}" (${it.vi}).`,
    })
  ),

  // PART 2. I. VOCABULARY
  ...[
    { n: 1, tpl: 'C_T_', ans: 'CITY', img: 'wb-u11-city', vi: 'thành phố', p: 9 },
    { n: 2, tpl: 'R_A_', ans: 'ROAD', img: 'wb-u13-road', vi: 'con đường', p: 9 },
    { n: 3, tpl: 'H_U_E', ans: 'HOUSE', img: 'wb-u11-small-house', vi: 'ngôi nhà', p: 9 },
    { n: 4, tpl: 'S_R_E_', ans: 'STREET', img: 'wb-u11-street', vi: 'con phố', p: 9 },
    { n: 5, tpl: '_O_EL', ans: 'HOTEL', img: 'wb-hotel', vi: 'khách sạn', p: 9 },
    { n: 6, tpl: 'F_A_', ans: 'FLAT', img: 'wb-u11-flat', vi: 'căn hộ chung cư', p: 9 },
    { n: 7, tpl: 'T_W_', ans: 'TOWN', img: '/assets/adv-hk2/u11-town.svg', vi: 'thị trấn', p: 10 },
    { n: 8, tpl: 'V_L_A_E', ans: 'VILLAGE', img: 'wb-u11-village', vi: 'ngôi làng', p: 10 },
    { n: 9, tpl: 'P_R_Y', ans: 'PARTY', img: 'wb-party', vi: 'bữa tiệc', p: 10 },
    { n: 10, tpl: 'AD_R_S_', ans: 'ADDRESS', img: '/assets/adv-hk2/u11-address.svg', vi: 'địa chỉ', p: 10 },
    { n: 11, tpl: 'G_RD_N', ans: 'GARDEN', img: 'wb-u11-beautiful-garden', vi: 'khu vườn', p: 10 },
    { n: 12, tpl: 'GR_ND_AR_N_S', ans: 'GRANDPARENTS', img: '/assets/adv-hk2/u11-grandparents.svg', vi: 'ông bà', p: 10 },
  ].map((it) =>
    wbFillLetters({
      id: `adv-u11-v1-${it.n}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.1',
      page: it.p,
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

  // Vocab Ex.2: Opposites
  ...[
    { n: 1, given: 'noisy', ans: ['quiet'], vi: 'ồn ào ↔ yên tĩnh' },
    { n: 2, given: 'big', ans: ['small', 'little'], vi: 'to ↔ nhỏ' },
    { n: 3, given: 'busy', ans: ['free', 'quiet'], vi: 'bận rộn ↔ rảnh rỗi' },
    { n: 4, given: 'short', ans: ['tall', 'high', 'long'], vi: 'thấp/ngắn ↔ cao/dài' },
    { n: 5, given: 'narrow', ans: ['large', 'wide'], vi: 'hẹp ↔ rộng lớn' },
    { n: 6, given: 'young', ans: ['old'], vi: 'trẻ ↔ già' },
    { n: 7, given: 'beautiful', ans: ['ugly'], vi: 'đẹp ↔ xấu' },
    { n: 8, given: 'white', ans: ['black'], vi: 'trắng ↔ đen' },
    { n: 9, given: 'village', ans: ['city', 'town'], vi: 'ngôi làng ↔ thành phố' },
    { n: 10, given: 'happy', ans: ['sad', 'unhappy'], vi: 'vui ↔ buồn' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u11-v2-${it.n}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.2',
      page: 10,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết từ trái nghĩa với từ cho sẵn (Write the opposite word in meaning).',
      questionText: `Từ trái nghĩa của "${it.given}": ______ ↔ ${it.given}`,
      answers: it.ans,
      grammarPoint: 'Opposites (Antonyms)',
      explanationVi: `Từ trái nghĩa với "${it.given}" là "${it.ans[0]}" (${it.vi}).`,
    })
  ),

  // Vocab Ex.3: Match words with definitions
  wbMatch({
    id: 'adv-u11-v3',
    unitId: 'unit-11',
    part: 'vocabulary',
    exerciseLabel: 'Nâng cao · Vocab · Ex.3',
    page: 10,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối từ ở cột trái với định nghĩa tiếng Anh phù hợp ở cột phải.',
    questionText: 'Nối 10 từ vựng Unit 11 với giải nghĩa đúng.',
    pairs: [
      { leftText: '1. beautiful', rightLetter: 'E', rightText: 'E. be pretty' },
      { leftText: '2. quiet', rightLetter: 'I', rightText: 'I. to make no noise' },
      { leftText: '3. noisy', rightLetter: 'A', rightText: 'A. to make a lot of noise' },
      { leftText: '4. flat', rightLetter: 'G', rightText: 'G. a set of rooms for living in, usually on one floor of a building' },
      { leftText: '5. street', rightLetter: 'B', rightText: 'B. a public road in a city or town' },
      { leftText: '6. hotel', rightLetter: 'C', rightText: 'C. a building where you pay to have a room to sleep in' },
      { leftText: '7. village', rightLetter: 'J', rightText: 'J. a group of houses, stores, and other buildings which is smaller than a town' },
      { leftText: '8. visit', rightLetter: 'D', rightText: 'D. to go to see a person or a place for a period of time' },
      { leftText: '9. live', rightLetter: 'H', rightText: 'H. to be alive or to have your home in a particular place' },
      { leftText: '10. road', rightLetter: 'F', rightText: 'F. a long, hard surface built for vehicles to travel along' },
    ],
    explanationVi: '1-E, 2-I, 3-A, 4-G, 5-B, 6-C, 7-J, 8-D, 9-H, 10-F.',
  }),

  // Vocab Ex.4: Odd one out (10)
  ...[
    { n: 1, opts: ['flat', 'house', 'hotel', 'live'], ci: 3, ex: 'live là động từ; các từ khác là danh từ chỉ nơi ở/tòa nhà.' },
    { n: 2, opts: ['city', 'road', 'town', 'village'], ci: 1, ex: 'road (con đường) khác với các khu vực sinh sống (city, town, village).' },
    { n: 3, opts: ['big', 'small', 'street', 'large'], ci: 2, ex: 'street là danh từ; big, small, large là tính từ chỉ kích cỡ.' },
    { n: 4, opts: ['where', 'at', 'on', 'in'], ci: 0, ex: 'where là từ để hỏi; at, on, in là giới từ.' },
    { n: 5, opts: ['busy', 'very', 'quiet', 'beautiful'], ci: 1, ex: 'very là trạng từ chỉ mức độ; các từ khác là tính từ miêu tả.' },
    { n: 6, opts: ['parent', 'grandparent', 'home', 'children'], ci: 2, ex: 'home là nơi chốn; các từ khác chỉ thành viên gia đình.' },
    { n: 7, opts: ['live', 'weekend', 'visit', 'love'], ci: 1, ex: 'weekend là danh từ chỉ thời gian; các từ khác là động từ.' },
    { n: 8, opts: ['yard', 'garden', 'many', 'balcony'], ci: 2, ex: 'many là lượng từ; yard, garden, balcony là khu vực của ngôi nhà.' },
    { n: 9, opts: ['make', 'or', 'but', 'and'], ci: 0, ex: 'make là động từ; or, but, and là liên từ.' },
    { n: 10, opts: ['what', 'where', 'like', 'when'], ci: 2, ex: 'like không phải từ để hỏi Wh- như what, where, when.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u11-v4-${it.n}`,
      unitId: 'unit-11',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.4',
      page: 11,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: 'Choose the odd one out:',
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Odd One Out',
      explanationVi: it.ex,
    })
  ),

  // PART 2. II. GRAMMAR
  // Grammar Ex.1: Binary choice (10)
  ...[
    { n: 1, q: 'Where ______ she live?', opts: ['do', 'does'], ci: 1, p: 11, ex: 'Chủ ngữ "she" dùng trợ động từ does.' },
    { n: 2, q: 'They ______ in London Street.', opts: ['live', 'lives'], ci: 0, p: 11, ex: 'Chủ ngữ số nhiều "They" dùng động từ nguyên mẫu live.' },
    { n: 3, q: 'Where ______ you live?', opts: ['do', 'does'], ci: 0, p: 12, ex: 'Chủ ngữ "you" dùng trợ động từ do.' },
    { n: 4, q: 'Jane ______ at 30 Cau Giay.', opts: ['live', 'lives'], ci: 1, p: 12, ex: 'Chủ ngữ ngôi 3 số ít "Jane" thêm -s: lives.' },
    { n: 5, q: 'We ______ in the city.', opts: ['live', 'lives'], ci: 0, p: 12, ex: 'Chủ ngữ "We" dùng live.' },
    { n: 6, q: 'Where ______ he live?', opts: ['do', 'does'], ci: 1, p: 12, ex: 'Chủ ngữ "he" dùng does.' },
    { n: 7, q: 'They ______ near their school.', opts: ['live', 'lives'], ci: 0, p: 12, ex: 'Chủ ngữ "They" dùng live.' },
    { n: 8, q: '______ you live in a village?', opts: ['Do', 'Does'], ci: 0, p: 12, ex: 'Chủ ngữ "you" dùng Do.' },
    { n: 9, q: 'Where ______ John live?', opts: ['does', 'is'], ci: 0, p: 12, ex: 'Động từ thường "live" đi với trợ động từ does.' },
    { n: 10, q: 'They ______ not live in the town.', opts: ['do', "don't"], ci: 0, p: 12, ex: 'Đã có "not" phía sau nên chọn do (do not live).' },
  ].map((it) =>
    wbMcq({
      id: `adv-u11-g1-${it.n}`,
      unitId: 'unit-11',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.1',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng để hoàn thành câu (Choose the correct answer).',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Present Simple: live / lives / do / does',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.2: Word bank (10)
  ...[
    { n: 1, q: 'My friends live ______ Tran Hung Dao Street.', ans: ['in'], ex: 'Sống trên đường (không có số nhà) dùng "in".' },
    { n: 2, q: '______ do they live?', ans: ['Where'], ex: 'Hỏi nơi ở dùng "Where".' },
    { n: 3, q: 'This is my friend. She ______ at 15 Quang Trung Road.', ans: ['lives'], ex: 'Chủ ngữ "She" chia động từ lives.' },
    { n: 4, q: "What's the street ______? – It's a busy street.", ans: ['like'], ex: 'Cấu trúc hỏi đặc điểm: What is ... like?' },
    { n: 5, q: 'Is it a noisy ______?', ans: ['road'], ex: 'a noisy road (một con đường ồn ào).' },
    { n: 6, q: 'My family lives in a ______ city.', ans: ['big'], ex: 'a big city (một thành phố lớn).' },
    { n: 7, q: 'At the weekend, we ______ our grandparents.', ans: ['visit'], ex: 'visit our grandparents (thăm ông bà).' },
    { n: 8, q: 'They live in a house with a ______ garden.', ans: ['beautiful'], ex: 'a beautiful garden (khu vườn đẹp).' },
    { n: 9, q: 'The village is very ______.', ans: ['quiet'], ex: 'Ngôi làng rất yên tĩnh (quiet).' },
    { n: 10, q: "They live in a big ______. It's white.", ans: ['flat'], ex: 'a big flat (một căn hộ lớn).' },
  ].map((it) =>
    wbWordBank({
      id: `adv-u11-g2-${it.n}`,
      unitId: 'unit-11',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.2',
      page: 12,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ thích hợp trong bảng để điền vào chỗ trống.',
      questionText: it.q,
      wordBank: U11_WORD_BANK,
      answers: it.ans,
      grammarPoint: 'Unit 11 Vocabulary & Grammar in Context',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.3: Match Q&A (10 pairs)
  wbMatch({
    id: 'adv-u11-g3',
    unitId: 'unit-11',
    part: 'grammar',
    exerciseLabel: 'Nâng cao · Grammar · Ex.3',
    page: 12,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột trái với câu trả lời phù hợp ở cột phải.',
    questionText: 'Nối 10 câu hỏi và câu trả lời về nơi ở.',
    pairs: [
      { leftText: '1. Where does she live?', rightLetter: 'F', rightText: 'f. She lives in a big house.' },
      { leftText: "2. What's the street like?", rightLetter: 'D', rightText: "d. It's a noisy street." },
      { leftText: '3. Does she live in a village?', rightLetter: 'I', rightText: 'i. Yes, she does.' },
      { leftText: '4. Where is he?', rightLetter: 'A', rightText: "a. He's in a big hotel." },
      { leftText: '5. Where do they live?', rightLetter: 'K', rightText: 'k. They live at 24 Green Street.' },
      { leftText: '6. Does your house have a garden?', rightLetter: 'B', rightText: "b. No, it doesn't." },
      { leftText: '7. Is it a quiet street?', rightLetter: 'H', rightText: "h. No, it isn't." },
      { leftText: '8. Do you live in Hai Ba Trung Street?', rightLetter: 'E', rightText: 'e. Yes, I do.' },
      { leftText: '9. Is there a pond in your house?', rightLetter: 'G', rightText: 'g. Yes, there is.' },
      { leftText: '10. Where does he live?', rightLetter: 'C', rightText: 'c. He lives at 19 Quang Trung Road.' },
    ],
    explanationVi: '1-f, 2-d, 3-i, 4-a, 5-k, 6-b, 7-h, 8-e, 9-g, 10-c.',
  }),

  // Grammar Ex.4: MCQ (10)
  ...[
    { n: 1, q: 'Where ______ you live?', opts: ['does', 'do', 'am', 'are'], ci: 1, p: 13, ex: 'Where do you live?' },
    { n: 2, q: '______ you come to my party? – Yes, I can.', opts: ['Am', 'Are', 'Can', 'Do'], ci: 2, p: 13, ex: 'Câu trả lời "Yes, I can" → hỏi bằng Can.' },
    { n: 3, q: 'My friend lives ______ 12 Tran Hung Dao Street.', opts: ['on', 'at', 'in', 'of'], ci: 1, p: 13, ex: 'Có số nhà (12...) dùng giới từ at.' },
    { n: 4, q: 'Does she ______ in the city?', opts: ['live', 'lives', 'living', 'to live'], ci: 0, p: 13, ex: 'Sau trợ động từ Does dùng động từ nguyên mẫu live.' },
    { n: 5, q: "______ is the street like? – It's a busy street.", opts: ['Where', 'How', 'When', 'What'], ci: 3, p: 13, ex: 'What is the street like?' },
    { n: 6, q: 'We live in a big ______.', opts: ['way', 'house', 'road', 'street'], ci: 1, p: 13, ex: 'live in a big house (sống trong một ngôi nhà lớn).' },
    { n: 7, q: 'They live ______ their parents.', opts: ['to', 'on', 'by', 'with'], ci: 3, p: 13, ex: 'live with someone (sống cùng ai).' },
    { n: 8, q: 'The village ______ very beautiful.', opts: ['are', 'x', 'is', 'does'], ci: 2, p: 13, ex: 'Chủ ngữ số ít "The village" đi với động từ to be "is".' },
    { n: 9, q: 'Thang Long Street is ______ busy.', opts: ['very', 'many', 'quiet', 'no'], ci: 0, p: 13, ex: 'very busy (rất đông đúc).' },
    { n: 10, q: 'We love our ______.', opts: ['a house', 'home', 'live', 'stay'], ci: 1, p: 14, ex: 'Sau tính từ sở hữu "our" dùng danh từ không kèm mạo từ: our home.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u11-g4-${it.n}`,
      unitId: 'unit-11',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.4',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất A, B, C hoặc D.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Unit 11 Core Grammar',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.5: Error Correction (10)
  ...[
    { n: 1, s: 'I lives in Quang Trung Road.', w: 'lives', rep: ['live'], corr: 'I live in Quang Trung Road.', ex: 'Chủ ngữ "I" dùng live.' },
    { n: 2, s: 'They live in 50 Hai Ba Trung Street.', w: 'in', rep: ['at'], corr: 'They live at 50 Hai Ba Trung Street.', ex: 'Địa chỉ có số nhà dùng "at".' },
    { n: 3, s: 'What does she live?', w: 'What', rep: ['Where'], corr: 'Where does she live?', ex: 'Hỏi nơi ở dùng "Where".' },
    { n: 4, s: 'This street very quiet.', w: 'street', rep: ['street is'], corr: 'This street is very quiet.', ex: 'Thiếu động từ to be "is" sau "This street".' },
    { n: 5, s: 'John live in a village.', w: 'live', rep: ['lives'], corr: 'John lives in a village.', ex: 'Chủ ngữ số ít "John" chia "lives".' },
    { n: 6, s: 'Are your grandparents live in a city?', w: 'Are', rep: ['Do'], corr: 'Do your grandparents live in a city?', ex: 'Động từ thường "live" với chủ ngữ số nhiều dùng trợ động từ "Do".' },
    { n: 7, s: 'My house is at Le Lai Street.', w: 'at', rep: ['in', 'on'], corr: 'My house is in Le Lai Street.', ex: 'Tên đường không có số nhà dùng "in".' },
    { n: 8, s: 'How is the street like?', w: 'How', rep: ['What'], corr: 'What is the street like?', ex: 'Cấu trúc hỏi đặc điểm: What is ... like?' },
    { n: 9, s: 'Where she live?', w: 'she', rep: ['does she'], corr: 'Where does she live?', ex: 'Thiếu trợ động từ "does" trước "she".' },
    { n: 10, s: 'My birthday party is in Friday.', w: 'in', rep: ['on'], corr: 'My birthday party is on Friday.', ex: 'Trước thứ trong tuần dùng giới từ "on".' },
  ].map((it) =>
    wbError({
      id: `adv-u11-g5-${it.n}`,
      unitId: 'unit-11',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.5',
      page: 14,
      num: it.n,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: it.rep,
      correctedSentence: it.corr,
      explanationVi: it.ex,
    })
  ),

  // PART 2. III. READING
  // Reading Ex.1: Cloze (5)
  ...[
    { n: 1, opts: ['next', 'to', 'with', 'by'], ci: 2, ex: 'live with my parents (sống cùng bố mẹ).' },
    { n: 2, opts: ['are', 'is', 'am', 'does'], ci: 1, ex: 'The street is very busy.' },
    { n: 3, opts: ['grandparent', 'grandparents', "grandparents's", "grandparents'"], ci: 3, ex: "Sở hữu cách số nhiều tận cùng -s: grandparents' house." },
    { n: 4, opts: ['because', 'but', 'so', 'or'], ci: 0, ex: 'Nêu nguyên nhân dùng "because".' },
    { n: 5, opts: ['under', 'at', 'in', 'on'], ci: 2, ex: 'live in a quiet neighbourhood.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u11-r1-${it.n}`,
      unitId: 'unit-11',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.1',
      page: 14,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u11-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn và chọn đáp án đúng cho chỗ trống.',
      questionText: `Chọn từ điền vào chỗ trống (${it.n}):`,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.2: True/False (5)
  ...[
    { n: 1, st: "There are 4 people in Sophia's family.", t: true, ex: 'Đúng: "I live in a family of 4 members".' },
    { n: 2, st: "Sophia's brother is 11 years old.", t: false, ex: 'Sai: Sophia 11 tuổi ("I\'m 11 years old"), không phải anh/em trai.' },
    { n: 3, st: 'Their flat is in a quiet street.', t: false, ex: 'Sai: "We live in a big flat in a busy street."' },
    { n: 4, st: 'The flat has 7 rooms.', t: true, ex: 'Đúng: 3 bedrooms + 1 kitchen + 2 bathrooms + 1 living room = 7 rooms.' },
    { n: 5, st: 'There is a nice garden with flowers in the flat.', t: false, ex: 'Sai: "There isn\'t a garden, but there is a nice balcony..."' },
  ].map((it) =>
    wbTrueFalse({
      id: `adv-u11-r2-${it.n}`,
      unitId: 'unit-11',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.2',
      page: 15,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u11-p2',
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.3: Answer questions (5)
  ...[
    { n: 1, q: 'Who does Peter live with?', ans: ['He lives with his parents and his sister.', 'He lives with his parents and his sister, Anna.', 'His parents and his sister.'], p: 15, ex: 'Trong bài: "I live here with my parents and my sister, Anna."' },
    { n: 2, q: 'What colour is his house?', ans: ["It's white.", 'It is white.', 'White.'], p: 15, ex: 'Trong bài: "It\'s a big white house..."' },
    { n: 3, q: "What's the village like?", ans: ["It's a quiet village.", 'It is a quiet village.', "It's quiet.", 'It is quiet.'], p: 15, ex: 'Trong bài: "...in a quiet village."' },
    { n: 4, q: 'What do they do in the evening?', ans: ['They watch TV in the living room in the evening.', 'They watch TV in the living room.', 'They watch TV.'], p: 15, ex: 'Trong bài: "We watch TV in the living room in the evening."' },
    { n: 5, q: 'What do they do on Sundays?', ans: ['On Sundays, they visit their grandparents and have dinner together.', 'They visit their grandparents and have dinner together.'], p: 16, ex: 'Trong bài: "On Sundays, we visit our grandparents and have dinner together."' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u11-r3-${it.n}`,
      unitId: 'unit-11',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.3',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u11-p3',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lá thư của Peter và trả lời câu hỏi.',
      questionText: it.q,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),

  // PART 2. IV. WRITING
  // Writing Ex.1: Reorder (5)
  ...[
    { n: 1, t: ['live', 'in', 'We', 'house', 'a', 'a', 'village.', 'in', 'big', 'with', 'beautiful', 'garden', 'a'], a: ['We live in a big house with a beautiful garden in a village.'] },
    { n: 2, t: ['live?', 'do', 'Where', 'your', 'grandparents'], a: ['Where do your grandparents live?'] },
    { n: 3, t: ['They', 'in', 'live', 'quiet', 'village.', 'a', 'small', 'and'], a: ['They live in a small and quiet village.', 'They live in a quiet and small village.'] },
    { n: 4, t: ['the', 'is', 'What', 'like?', 'town'], a: ['What is the town like?'] },
    { n: 5, t: ['my', 'come', 'party', 'weekend?', 'this', "brother's", 'to', 'you', 'Can'], a: ["Can you come to my brother's party this weekend?"] },
  ].map((it) =>
    wbWordReorder({
      id: `adv-u11-w1-${it.n}`,
      unitId: 'unit-11',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.1',
      page: 16,
      num: it.n,
      sourceDocument: SRC,
      tokens: it.t,
      answers: it.a,
      explanationVi: `Câu đúng: ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 1 (5 Q&A pairs)
  ...[
    { n: 1, prompt: 'Where / she / live? | She / live / 29 Hoang Quoc Viet Street.', q: ['Where does she live?'], a: ['She lives at 29 Hoang Quoc Viet Street.'], p: 16 },
    { n: 2, prompt: 'Where / they / live? | They / live / Xa Dan Street.', q: ['Where do they live?'], a: ['They live in Xa Dan Street.'], p: 16 },
    { n: 3, prompt: 'Where / he / live? | He / live / Cau Dien Road.', q: ['Where does he live?'], a: ['He lives in Cau Dien Road.'], p: 17 },
    { n: 4, prompt: 'Where / Kate / live? | She / live / 18 Kim Ma Street.', q: ['Where does Kate live?'], a: ['She lives at 18 Kim Ma Street.'], p: 17 },
    { n: 5, prompt: 'Where / Tom and Ben / live? | They / live / Hoang Cau Street.', q: ['Where do Tom and Ben live?'], a: ['They live in Hoang Cau Street.'], p: 17 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u11-w2-t1-${it.n}`,
      unitId: 'unit-11',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 1)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời hoàn chỉnh từ gợi ý (chú ý giới từ in / at).',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 2 (4 Q&A pairs)
  ...[
    { n: 1, prompt: 'What / village / like? | It / quiet / village.', q: ['What is the village like?', "What's the village like?"], a: ['It is a quiet village.', "It's a quiet village."], p: 17 },
    { n: 2, prompt: 'What / road / like? | It / noisy / road.', q: ['What is the road like?', "What's the road like?"], a: ['It is a noisy road.', "It's a noisy road."], p: 17 },
    { n: 3, prompt: 'What / city / like? | It / big / city.', q: ['What is the city like?', "What's the city like?"], a: ['It is a big city.', "It's a big city."], p: 17 },
    { n: 4, prompt: 'What / town / like? | It / small / town.', q: ['What is the town like?', "What's the town like?"], a: ['It is a small town.', "It's a small town."], p: 18 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u11-w2-t2-${it.n}`,
      unitId: 'unit-11',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 2)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời theo mẫu (What is the ... like? – It is a ...).',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 3 (5 Yes/No Q&A)
  ...[
    { n: 1, prompt: 'She / live / small / town? – Yes', q: ['Does she live in a small town?'], a: ['Yes, she does.'] },
    { n: 2, prompt: 'He / live / his grandparents? – No', q: ['Does he live with his grandparents?'], a: ["No, he doesn't.", 'No, he does not.'] },
    { n: 3, prompt: 'They / live / big / city? – Yes', q: ['Do they live in a big city?'], a: ['Yes, they do.'] },
    { n: 4, prompt: 'You / live / nice / house? – No', q: ['Do you live in a nice house?'], a: ["No, I don't.", "No, we don't.", 'No, I do not.', 'No, we do not.'] },
    { n: 5, prompt: 'You / live / small / flat? – Yes', q: ['Do you live in a small flat?'], a: ['Yes, I do.', 'Yes, we do.'] },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u11-w2-t3-${it.n}`,
      unitId: 'unit-11',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 3)',
      page: 18,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi Yes/No và câu trả lời ngắn dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' – Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} – ${it.a[0]}`,
    })
  ),

  // =========================================================================
  // UNIT 12: JOBS (Bài tập Bổ trợ & Nâng cao Tập 2, tr. 21–32)
  // =========================================================================
  // PART 1. PHONETICS
  wbColumnSort({
    id: 'adv-u12-ph1',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.1',
    page: 21,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp các từ sau vào đúng cột phát âm /ɑː/ hoặc /ɜː/ (Put the words into the correct columns).',
    questionText: 'Phân loại 10 từ theo âm /ɑː/ và âm /ɜː/.',
    columns: [
      { id: 'ar-sound', title: 'Âm /ɑː/', subtitle: 'farmer, car, park...' },
      { id: 'ur-sound', title: 'Âm /ɜː/', subtitle: 'worker, nurse, shirt...' },
    ],
    items: [
      { text: 'farmer', correctColumnId: 'ar-sound', ipa: '/ˈfɑːmə/' },
      { text: 'worker', correctColumnId: 'ur-sound', ipa: '/ˈwɜːkə/' },
      { text: 'nurse', correctColumnId: 'ur-sound', ipa: '/nɜːs/' },
      { text: 'gardener', correctColumnId: 'ar-sound', ipa: '/ˈɡɑːdnə/' },
      { text: 'car', correctColumnId: 'ar-sound', ipa: '/kɑː/' },
      { text: 'shirt', correctColumnId: 'ur-sound', ipa: '/ʃɜːt/' },
      { text: 'father', correctColumnId: 'ar-sound', ipa: '/ˈfɑːðə/' },
      { text: 'third', correctColumnId: 'ur-sound', ipa: '/θɜːd/' },
      { text: 'park', correctColumnId: 'ar-sound', ipa: '/pɑːk/' },
      { text: 'Thursday', correctColumnId: 'ur-sound', ipa: '/ˈθɜːzdeɪ/' },
    ],
    grammarPoint: 'Phonics: /ɑː/ vs /ɜː/',
    explanationVi: 'Âm /ɑː/: farmer, gardener, car, father, park. Âm /ɜː/: worker, nurse, shirt, third, Thursday.',
  }),
  wbMcq({
    id: 'adv-u12-ph2-1',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 22,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['f[u]a[/u]r', 'f[u]a[/u]rm', 'f[u]a[/u]mily', 'b[u]a[/u]throom'],
    correctIndex: 2,
    grammarPoint: 'Phonics: /ɑː/ vs /æ/',
    explanationVi: 'family phát âm là /æ/, còn far, farm, bathroom phát âm là /ɑː/.',
  }),
  wbMcq({
    id: 'adv-u12-ph2-2',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 22,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['S[u]u[/u]nday', 'n[u]u[/u]rse', '[u]u[/u]p', 'st[u]u[/u]dy'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /ʌ/ vs /ɜː/',
    explanationVi: 'nurse phát âm là /ɜː/, còn Sunday, up, study phát âm là /ʌ/.',
  }),
  wbMcq({
    id: 'adv-u12-ph2-3',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 22,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['c[u]o[/u]me', 'br[u]o[/u]ther', 'm[u]o[/u]ther', 'w[u]o[/u]rker'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /ʌ/ vs /ɜː/',
    explanationVi: 'worker phát âm là /ɜː/, còn come, brother, mother phát âm là /ʌ/.',
  }),
  wbMcq({
    id: 'adv-u12-ph2-4',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 22,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['f[u]a[/u]ctory', 'prim[u]a[/u]ry', 'f[u]a[/u]mily', '[u]a[/u]ctor'],
    correctIndex: 1,
    grammarPoint: 'Phonics: /æ/ vs /ə/',
    explanationVi: 'primary có chữ a phát âm là /ə/, còn factory, family, actor phát âm là /æ/.',
  }),
  wbMcq({
    id: 'adv-u12-ph2-5',
    unitId: 'unit-12',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Nâng cao · Part 1 · Ex.2',
    page: 22,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently:',
    options: ['[u]o[/u]ffice', 'j[u]o[/u]b', 'd[u]o[/u]ctor', 'ph[u]o[/u]to'],
    correctIndex: 3,
    grammarPoint: 'Phonics: /ɒ/ vs /əʊ/',
    explanationVi: 'photo phát âm là /əʊ/, còn office, job, doctor phát âm là /ɒ/.',
  }),
  // Part 1 Ex.3: IPA transcription -> word
  ...[
    { n: 1, ipa: '/ɑːt/', ans: ['art'], vi: 'mỹ thuật' },
    { n: 2, ipa: '/fɜːst/', ans: ['first'], vi: 'thứ nhất' },
    { n: 3, ipa: '/wɜːk/', ans: ['work'], vi: 'làm việc' },
    { n: 4, ipa: '/fɑːm/', ans: ['farm'], vi: 'nông trại' },
    { n: 5, ipa: "/ˈnɜːsɪŋ/", ans: ['nursing'], vi: 'điều dưỡng' },
    { n: 6, ipa: '/lɑːdʒ/', ans: ['large'], vi: 'rộng lớn' },
    { n: 7, ipa: '/tɜːn/', ans: ['turn'], vi: 'rẽ, xoay' },
    { n: 8, ipa: '/skɜːt/', ans: ['skirt'], vi: 'chân váy' },
    { n: 9, ipa: '/ɡlɑːs/', ans: ['glass'], vi: 'cái ly, kính' },
    { n: 10, ipa: '/lɜːn/', ans: ['learn'], vi: 'học tập' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u12-ph3-${it.n}`,
      unitId: 'unit-12',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Nâng cao · Part 1 · Ex.3',
      page: 22,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Đọc phiên âm IPA và viết từ tiếng Anh tương ứng.',
      questionText: `${it.ipa} → ______`,
      answers: it.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `${it.ipa} là phiên âm của từ "${it.ans[0]}" (${it.vi}).`,
    })
  ),

  // PART 2. I. VOCABULARY
  ...[
    { n: 1, tpl: 'F_R_E_', ans: 'FARMER', img: 'wb-u12-farmer', vi: 'nông dân' },
    { n: 2, tpl: 'G_R_E_E_', ans: 'GARDENER', img: 'wb-gardener', vi: 'người làm vườn' },
    { n: 3, tpl: 'P_LI_EM_N', ans: 'POLICEMAN', img: 'wb-u12-policeman', vi: 'cảnh sát' },
    { n: 4, tpl: 'F_C_O_Y', ans: 'FACTORY', img: 'wb-u12-factory', vi: 'nhà máy' },
    { n: 5, tpl: 'O_F_C_ WO_K_R', ans: 'OFFICE WORKER', img: 'wb-u12-office-worker', vi: 'nhân viên văn phòng' },
    { n: 6, tpl: '_C_O_', ans: 'ACTOR', img: 'wb-u12-actor', vi: 'diễn viên' },
    { n: 7, tpl: 'P_P_L', ans: 'PUPIL', img: '/assets/adv-hk2/u12-pupil.svg', vi: 'học sinh' },
    { n: 8, tpl: 'N_R_E', ans: 'NURSE', img: 'wb-u12-nurse', vi: 'y tá' },
    { n: 9, tpl: 'NU_S_N_ H_M_', ans: 'NURSING HOME', img: 'wb-u12-nursing-home', vi: 'viện dưỡng lão' },
    { n: 10, tpl: 'T_A_H_R', ans: 'TEACHER', img: 'wb-teacher', vi: 'giáo viên' },
    { n: 11, tpl: 'E_G_NE_R', ans: 'ENGINEER', img: 'wb-engineer', vi: 'kỹ sư' },
    { n: 12, tpl: 'D_C_O_', ans: 'DOCTOR', img: '/assets/adv-hk2/u12-doctor.svg', vi: 'bác sĩ' },
  ].map((it) =>
    wbFillLetters({
      id: `adv-u12-v1-${it.n}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.1',
      page: 23,
      num: it.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và điền chữ cái còn thiếu để hoàn thành từ nghề nghiệp / nơi làm việc.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: `${it.ans} (${it.vi}).`,
    })
  ),

  // Vocab Ex.2: Underline the correct answer (10)
  ...[
    { n: 1, q: 'A farmer works on a ______.', opts: ['factory', 'farm'], ci: 1, p: 23, ex: 'Nông dân làm việc trên nông trại (farm).' },
    { n: 2, q: 'A ______ works at a nursing home.', opts: ['policeman', 'nurse'], ci: 1, p: 23, ex: 'Y tá (nurse) làm việc ở viện dưỡng lão.' },
    { n: 3, q: 'A teacher works at a ______.', opts: ['school', 'station'], ci: 0, p: 23, ex: 'Giáo viên làm việc ở trường học (school).' },
    { n: 4, q: 'A(n) ______ works at an office.', opts: ['office worker', 'doctor'], ci: 0, p: 23, ex: 'Nhân viên văn phòng (office worker) làm việc ở văn phòng.' },
    { n: 5, q: 'A ______ studies at school.', opts: ['pupil', 'worker'], ci: 0, p: 24, ex: 'Học sinh (pupil) học tập ở trường.' },
    { n: 6, q: 'A ______ works in a garden.', opts: ['baker', 'gardener'], ci: 1, p: 24, ex: 'Người làm vườn (gardener) làm việc trong vườn.' },
    { n: 7, q: 'A ______ flies a plane.', opts: ['pilot', 'singer'], ci: 0, p: 24, ex: 'Phi công (pilot) lái máy bay.' },
    { n: 8, q: "A(n) ______ fixes people's teeth.", opts: ['actor', 'dentist'], ci: 1, p: 24, ex: 'Nha sĩ (dentist) khám chữa răng.' },
    { n: 9, q: 'A ______ drives a car.', opts: ['waiter', 'driver'], ci: 1, p: 24, ex: 'Tài xế (driver) lái xe ô tô.' },
    { n: 10, q: 'A ______ helps sick animals.', opts: ['florist', 'vet'], ci: 1, p: 24, ex: 'Bác sĩ thú y (vet) chữa bệnh cho động vật.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-v2-${it.n}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.2',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ đúng để hoàn thành câu định nghĩa nghề nghiệp.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Jobs & Workplaces',
      explanationVi: it.ex,
    })
  ),

  // Vocab Ex.3: Match words with meanings (10)
  wbMatch({
    id: 'adv-u12-v3',
    unitId: 'unit-12',
    part: 'vocabulary',
    exerciseLabel: 'Nâng cao · Vocab · Ex.3',
    page: 24,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối từ nghề nghiệp / nơi làm việc với giải nghĩa tiếng Anh đúng.',
    questionText: 'Nối 10 từ vựng Unit 12 với giải nghĩa tương ứng.',
    pairs: [
      { leftText: '1. Job', rightLetter: 'E', rightText: 'E. a regular work that a person does to earn money' },
      { leftText: '2. Farm', rightLetter: 'H', rightText: 'H. an area of land, together with the buildings on it, that is used for growing crops or raising animals' },
      { leftText: '3. Worker', rightLetter: 'F', rightText: 'F. a person who works for a company or organisation' },
      { leftText: '4. School', rightLetter: 'B', rightText: 'B. a place where children study' },
      { leftText: '5. Gardener', rightLetter: 'A', rightText: 'A. a person who works in a garden, growing and taking care of plants' },
      { leftText: '6. Pupil', rightLetter: 'I', rightText: 'I. a student at school' },
      { leftText: '7. Nurse', rightLetter: 'C', rightText: 'C. a person who takes care of sick or injured people, usually in a hospital' },
      { leftText: '8. Factory', rightLetter: 'G', rightText: 'G. a building where workers use machines to make things for sale' },
      { leftText: '9. Farmer', rightLetter: 'J', rightText: 'J. a person who works on a farm' },
      { leftText: '10. Policeman', rightLetter: 'D', rightText: 'D. a member of a police force' },
    ],
    explanationVi: '1-E, 2-H, 3-F, 4-B, 5-A, 6-I, 7-C, 8-G, 9-J, 10-D.',
  }),

  // Vocab Ex.4: Odd one out (10)
  ...[
    { n: 1, opts: ['farm', 'factory', 'home', 'hospital'], ci: 2, p: 24, ex: 'home là nhà ở; farm, factory, hospital là nơi làm việc.' },
    { n: 2, opts: ['nurse', 'teach', 'doctor', 'dentist'], ci: 1, p: 24, ex: 'teach là động từ; nurse, doctor, dentist là danh từ nghề nghiệp y tế.' },
    { n: 3, opts: ['gardener', 'farmer', 'work', 'driver'], ci: 2, p: 24, ex: 'work là động từ; các từ khác là danh từ chỉ nghề nghiệp.' },
    { n: 4, opts: ['school', 'teacher', 'student', 'pupil'], ci: 0, p: 25, ex: 'school là địa điểm; teacher, student, pupil là chỉ người.' },
    { n: 5, opts: ['father', 'family', 'mother', 'brother'], ci: 1, p: 25, ex: 'family (gia đình) là tập hợp; father, mother, brother là từng thành viên.' },
    { n: 6, opts: ['actor', 'garden', 'classroom', 'house'], ci: 0, p: 25, ex: 'actor chỉ người/nghề nghiệp; garden, classroom, house là nơi chốn.' },
    { n: 7, opts: ['dancer', 'job', 'singer', 'policeman'], ci: 1, p: 25, ex: 'job là danh từ chung "nghề nghiệp"; các từ khác là tên nghề cụ thể.' },
    { n: 8, opts: ['work', 'look', 'photo', 'study'], ci: 2, p: 25, ex: 'photo là danh từ; work, look, study là động từ.' },
    { n: 9, opts: ['on', 'at', 'of', 'a'], ci: 3, p: 25, ex: 'a là mạo từ; on, at, of là giới từ.' },
    { n: 10, opts: ['he', 'where', 'she', 'I'], ci: 1, p: 25, ex: 'where là từ để hỏi; he, she, I là đại từ nhân xưng.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-v4-${it.n}`,
      unitId: 'unit-12',
      part: 'vocabulary',
      exerciseLabel: 'Nâng cao · Vocab · Ex.4',
      page: it.p,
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
  // Grammar Ex.1: 10 picture binary choices
  ...[
    { n: 1, q: '______ is a doctor.', opts: ['He', 'She'], ci: 0, img: '/assets/adv-hk2/u12-doctor.svg', p: 25, ex: 'Trong tranh là bác sĩ nam → He is a doctor.' },
    { n: 2, q: '______ am a pupil.', opts: ['I', 'We'], ci: 0, img: '/assets/adv-hk2/u12-pupil.svg', p: 25, ex: 'Động từ "am" luôn đi với chủ ngữ I.' },
    { n: 3, q: "He's ______ pilot.", opts: ['a', 'an'], ci: 0, img: '/assets/adv-hk2/u12-pilot.svg', p: 25, ex: 'pilot bắt đầu bằng phụ âm /p/ → dùng a.' },
    { n: 4, q: '______ is a painter.', opts: ['They', 'He'], ci: 1, img: '/assets/adv-hk2/u12-painter.svg', p: 25, ex: '1 cậu bé họa sĩ + động từ "is" → He.' },
    { n: 5, q: 'She ______ a florist.', opts: ['is', 'does'], ci: 0, img: '/assets/adv-hk2/u12-florist.svg', p: 25, ex: 'Giới thiệu nghề nghiệp dùng động từ to be: She is a florist.' },
    { n: 6, q: 'She ______ a driver.', opts: ["isn't", "doesn't"], ci: 0, img: 'wb-dentist', p: 25, ex: 'Cô ấy là nha sĩ, không phải tài xế → She isn\'t a driver.' },
    { n: 7, q: 'They ______ farmers.', opts: ['are', 'is'], ci: 0, img: '/assets/adv-hk2/u12-farmers-couple.svg', p: 25, ex: 'Chủ ngữ số nhiều "They" đi với are.' },
    { n: 8, q: "He's ______ actor.", opts: ['a', 'an'], ci: 1, img: 'wb-u12-actor', p: 25, ex: 'actor bắt đầu bằng nguyên âm /æ/ → dùng an.' },
    { n: 9, q: 'What ______ she do?', opts: ['does', 'is'], ci: 0, img: '/assets/adv-hk2/u12-girl-guitar.svg', p: 26, ex: 'Hỏi nghề nghiệp: What does she do?' },
    { n: 10, q: 'They ______ singers.', opts: ['is', 'are'], ci: 1, img: '/assets/adv-hk2/u12-singers.svg', p: 26, ex: 'Chủ ngữ số nhiều "They" đi với are.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-g1-${it.n}`,
      unitId: 'unit-12',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.1',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn đáp án đúng.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Asking & Answering about Jobs',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.2: 10 picture binary choices
  ...[
    { n: 1, q: 'He ______ on a farm.', opts: ['work', 'works'], ci: 1, img: 'wb-u12-farm', ex: 'Chủ ngữ "He" chia động từ works.' },
    { n: 2, q: 'He works ______ a factory.', opts: ['on', 'at'], ci: 1, img: 'wb-u12-factory', ex: 'Làm việc tại nhà máy: at a factory.' },
    { n: 3, q: 'She works ______ a garden.', opts: ['in', 'at'], ci: 0, img: 'wb-gardener', ex: 'Làm việc trong vườn: in a garden.' },
    { n: 4, q: 'What ______ he do?', opts: ['do', 'does'], ci: 1, img: 'wb-cook', ex: 'Chủ ngữ "he" dùng trợ động từ does.' },
    { n: 5, q: 'She ______ at a school.', opts: ['work', 'works'], ci: 1, img: 'wb-teacher', ex: 'Chủ ngữ "She" chia works.' },
    { n: 6, q: '______ is his job?', opts: ['Where', 'What'], ci: 1, img: 'wb-u12-nursing-home', ex: 'Hỏi nghề nghiệp: What is his job?' },
    { n: 7, q: 'What does she ______?', opts: ['do', 'does'], ci: 0, img: 'wb-act-draw', ex: 'Sau trợ động từ "does" dùng động từ nguyên mẫu do.' },
    { n: 8, q: "He's ______ actor.", opts: ['a', 'an'], ci: 1, img: 'wb-u12-actor', ex: 'actor bắt đầu bằng nguyên âm → an actor.' },
    { n: 9, q: '______ he a worker?', opts: ['Does', 'Is'], ci: 1, img: 'wb-u12-office-worker', ex: 'Câu không có động từ thường → dùng động từ to be Is.' },
    { n: 10, q: 'He ______ at school.', opts: ['works', 'studies'], ci: 1, img: '/assets/adv-hk2/u12-boy-studying.svg', ex: 'Cậu bé học sinh đang học ở trường → studies at school.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-g2-${it.n}`,
      unitId: 'unit-12',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.2',
      page: 26,
      num: it.n,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn đáp án đúng.',
      questionText: it.q,
      options: it.opts,
      correctIndex: it.ci,
      grammarPoint: 'Jobs & Workplaces Grammar',
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.3: Word bank (10)
  ...[
    { n: 1, q: "______ does he do? – He's an actor.", ans: ['What'], ex: 'Hỏi nghề nghiệp dùng What.' },
    { n: 2, q: '______ does she work? – She works in a hospital.', ans: ['Where'], ex: 'Hỏi nơi làm việc dùng Where.' },
    { n: 3, q: 'They work ______ a factory.', ans: ['at'], ex: 'work at a factory.' },
    { n: 4, q: "What's your ______? – I'm an office worker.", ans: ['job'], ex: "What's your job?" },
    { n: 5, q: 'My mother is ______ doctor.', ans: ['a'], ex: 'a doctor.' },
    { n: 6, q: 'We ______ pupils.', ans: ['are'], ex: 'We are pupils.' },
    { n: 7, q: 'My aunt works at a ______ home.', ans: ['nursing'], ex: 'a nursing home (viện dưỡng lão).' },
    { n: 8, q: 'Mr. Cruise works on a ______.', ans: ['farm'], ex: 'work on a farm.' },
    { n: 9, q: 'He ______ a policeman.', ans: ['is'], ex: 'He is a policeman.' },
    { n: 10, q: '______ father is a worker.', ans: ['My'], ex: 'My father (bố của tôi).' },
  ].map((it) =>
    wbWordBank({
      id: `adv-u12-g3-${it.n}`,
      unitId: 'unit-12',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.3',
      page: 27,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ thích hợp trong khung để điền vào chỗ trống.',
      questionText: it.q,
      wordBank: U12_WORD_BANK,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),

  // Grammar Ex.4: MCQ (10)
  ...[
    { n: 1, q: 'What ______ you do?', opts: ['are', 'do', 'does', 'is'], ci: 1, p: 27, ex: 'What do you do?' },
    { n: 2, q: 'My sister ______ at a school.', opts: ['does', 'do', 'work', 'works'], ci: 3, p: 27, ex: 'Chủ ngữ số ít "My sister" chia works.' },
    { n: 3, q: '______ do they work? – On a farm.', opts: ['What', 'How', 'Where', 'When'], ci: 2, p: 27, ex: 'Hỏi nơi chốn dùng Where.' },
    { n: 4, q: 'Does he work ______ a factory?', opts: ['at', 'on', 'by', 'with'], ci: 0, p: 27, ex: 'work at a factory.' },
    { n: 5, q: '______ she a teacher?', opts: ['Is', 'Does', 'Are', 'Do'], ci: 0, p: 27, ex: 'Is she a teacher?' },
    { n: 6, q: 'My mother is ______ nurse.', opts: ['x', 'the', 'a', 'an'], ci: 2, p: 27, ex: 'a nurse.' },
    { n: 7, q: '______ father is a policeman.', opts: ['I', 'us', 'We', 'Our'], ci: 3, p: 27, ex: 'Tính từ sở hữu Our đứng trước danh từ father.' },
    { n: 8, q: 'I ______ work at a factory.', opts: ["aren't", "don't", 'am not', "isn't"], ci: 1, p: 28, ex: 'Phủ định với động từ thường "work" và chủ ngữ "I": don\'t.' },
    { n: 9, q: 'My brother is a pupil. He studies at ______.', opts: ['station', 'nursing home', 'factory', 'school'], ci: 3, p: 28, ex: 'Học sinh học ở school.' },
    { n: 10, q: 'What does ______ do?', opts: ['we', 'she', 'they', 'you'], ci: 1, p: 28, ex: 'Trợ động từ "does" đi với ngôi 3 số ít: she.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-g4-${it.n}`,
      unitId: 'unit-12',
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
    { n: 1, s: 'Where is she work?', w: 'is', rep: ['does'], corr: 'Where does she work?', ex: 'Động từ thường "work" đi với trợ động từ does.' },
    { n: 2, s: 'I works at a nursing home.', w: 'works', rep: ['work'], corr: 'I work at a nursing home.', ex: 'Chủ ngữ "I" dùng động từ nguyên mẫu work.' },
    { n: 3, s: "What are you do? – I'm a farmer.", w: 'are', rep: ['do'], corr: "What do you do? – I'm a farmer.", ex: 'Cấu trúc hỏi nghề: What do you do?' },
    { n: 4, s: 'My mother is an doctor.', w: 'an', rep: ['a'], corr: 'My mother is a doctor.', ex: 'doctor bắt đầu bằng phụ âm → dùng a.' },
    { n: 5, s: "Her isn't a gardener.", w: 'Her', rep: ['She'], corr: "She isn't a gardener.", ex: 'Vị trí chủ ngữ dùng đại từ nhân xưng She.' },
    { n: 6, s: "They aren't work at a factory.", w: "aren't", rep: ["don't", 'do not'], corr: "They don't work at a factory.", ex: 'Phủ định với động từ thường "work" dùng don\'t.' },
    { n: 7, s: 'Her sister an office worker.', w: 'sister', rep: ['sister is', "sister's"], corr: 'Her sister is an office worker.', ex: 'Thiếu động từ to be "is" sau "Her sister".' },
    { n: 8, s: 'Is Jane a singer? – Yes, she does.', w: 'does', rep: ['is'], corr: 'Is Jane a singer? – Yes, she is.', ex: 'Hỏi bằng Is thì trả lời bằng is.' },
    { n: 9, s: 'What is he job?', w: 'he', rep: ['his'], corr: 'What is his job?', ex: 'Trước danh từ "job" dùng tính từ sở hữu his.' },
    { n: 10, s: 'My father work on a farm.', w: 'work', rep: ['works'], corr: 'My father works on a farm.', ex: 'Chủ ngữ số ít "My father" chia works.' },
  ].map((it) =>
    wbError({
      id: `adv-u12-g5-${it.n}`,
      unitId: 'unit-12',
      part: 'grammar',
      exerciseLabel: 'Nâng cao · Grammar · Ex.5',
      page: 28,
      num: it.n,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.w,
      replacements: it.rep,
      correctedSentence: it.corr,
      explanationVi: it.ex,
    })
  ),

  // PART 2. III. READING
  // Reading Ex.1: Cloze (5)
  ...[
    { n: 1, opts: ['worked', 'work', 'works', 'working'], ci: 1, ex: 'Chủ ngữ số nhiều "Gardeners" + usually → work.' },
    { n: 2, opts: ['without', 'of', 'by', 'with'], ci: 3, ex: 'work with others (làm việc cùng người khác).' },
    { n: 3, opts: ['care', 'careful', 'careless', 'caring'], ci: 0, ex: 'Cụm từ cố định: take care of (chăm sóc).' },
    { n: 4, opts: ['it', 'her', 'them', 'him'], ci: 2, ex: 'Thay thế cho "flowers and trees" (số nhiều) dùng them.' },
    { n: 5, opts: ['beautify', 'beautifully', 'beauty', 'beautiful'], ci: 3, ex: 'make + O + adj: make our home even more beautiful.' },
  ].map((it) =>
    wbMcq({
      id: `adv-u12-r1-${it.n}`,
      unitId: 'unit-12',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.1',
      page: 29,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u12-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn "Gardeners" và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: `Chọn từ điền vào chỗ trống (${it.n}):`,
      options: it.opts,
      correctIndex: it.ci,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.2: True/False (5)
  ...[
    { n: 1, st: 'Lucy is 13 years old.', t: false, ex: 'Sai: Cô ấy 30 tuổi ("thirty years old"), không phải 13.' },
    { n: 2, st: 'She lives in a village.', t: false, ex: 'Sai: "She lives in a flat in the city centre."' },
    { n: 3, st: 'She works at a nursing home.', t: true, ex: 'Đúng: "She\'s a nurse at a nursing home."' },
    { n: 4, st: 'She works seven days a week.', t: false, ex: 'Sai: Cô ấy làm từ thứ Hai đến thứ Bảy (6 ngày).' },
    { n: 5, st: "She doesn't like her job because she's very busy.", t: false, ex: 'Sai: "she loves her job because she can help old people."' },
  ].map((it) =>
    wbTrueFalse({
      id: `adv-u12-r2-${it.n}`,
      unitId: 'unit-12',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.2',
      page: 29,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u12-p2',
      statement: it.st,
      isTrue: it.t,
      explanationVi: it.ex,
    })
  ),

  // Reading Ex.3: Answer questions (5)
  ...[
    { n: 1, q: "How many people are there in Sarah's family?", ans: ['There are five people in her family.', 'There are five people.', 'Five people.', 'Five.'], p: 29, ex: '"My family has five people."' },
    { n: 2, q: 'Is her house in a busy street?', ans: ['Yes, it is.'], p: 29, ex: '"We live in a house in Quang Trung Street. The street is very busy."' },
    { n: 3, q: 'What does her father do?', ans: ['He is a policeman.', "He's a policeman.", 'A policeman.'], p: 30, ex: '"My father is a policeman."' },
    { n: 4, q: 'Where does her mother work?', ans: ['She works at a primary school near their house.', 'She works at a primary school near her house.', 'She works at a primary school.', 'At a primary school.'], p: 30, ex: '"She works at a primary school near our house."' },
    { n: 5, q: 'Whom do they sometimes visit at the weekend?', ans: ['They sometimes visit their grandparents at the weekend.', 'They sometimes visit their grandparents.', 'Their grandparents.'], p: 30, ex: '"we sometimes visit our grandparents at the weekend".' },
  ].map((it) =>
    wbFillBlank({
      id: `adv-u12-r3-${it.n}`,
      unitId: 'unit-12',
      part: 'reading',
      exerciseLabel: 'Nâng cao · Reading · Ex.3',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      passageId: 'adv-u12-p3',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc đoạn văn về gia đình Sarah và trả lời câu hỏi.',
      questionText: it.q,
      answers: it.ans,
      explanationVi: it.ex,
    })
  ),

  // PART 2. IV. WRITING
  // Writing Ex.1: Reorder (5)
  ...[
    { n: 1, t: ['work?', 'does', 'Where', 'your', 'father'], a: ['Where does your father work?'] },
    { n: 2, t: ['home.', 'at', 'mother', 'My', 'nursing', 'a', 'works'], a: ['My mother works at a nursing home.'] },
    { n: 3, t: ['does', 'What', 'your', 'sister', 'do?'], a: ['What does your sister do?'] },
    { n: 4, t: ['a', 'wants', 'to', 'brother', 'become', 'My', 'policeman.'], a: ['My brother wants to become a policeman.'] },
    { n: 5, t: ['hospital.', 'doctor', 'A', 'in', 'works', 'a'], a: ['A doctor works in a hospital.'] },
  ].map((it) =>
    wbWordReorder({
      id: `adv-u12-w1-${it.n}`,
      unitId: 'unit-12',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.1',
      page: 30,
      num: it.n,
      sourceDocument: SRC,
      tokens: it.t,
      answers: it.a,
      explanationVi: `Câu đúng: ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 1 (5)
  ...[
    { n: 1, prompt: 'What / his brother / do? | He / worker.', q: ['What does his brother do?'], a: ['He is a worker.', "He's a worker."], p: 30 },
    { n: 2, prompt: 'What / your father / do? | He / policeman.', q: ['What does your father do?'], a: ['He is a policeman.', "He's a policeman."], p: 31 },
    { n: 3, prompt: 'What / they / do? | They / pupils.', q: ['What do they do?'], a: ['They are pupils.', "They're pupils."], p: 31 },
    { n: 4, prompt: 'What / she / do? | She / gardener.', q: ['What does she do?'], a: ['She is a gardener.', "She's a gardener."], p: 31 },
    { n: 5, prompt: 'What / he / do? | He / engineer.', q: ['What does he do?'], a: ['He is an engineer.', "He's an engineer."], p: 31 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u12-w2-t1-${it.n}`,
      unitId: 'unit-12',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 1)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời về nghề nghiệp dựa trên từ gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 2 (5)
  ...[
    { n: 1, prompt: 'Where / your mother / work? | She / work / nursing home.', q: ['Where does your mother work?'], a: ['She works at a nursing home.', 'She works in a nursing home.'], p: 31 },
    { n: 2, prompt: 'Where / your father / work? | He / work / factory.', q: ['Where does your father work?'], a: ['He works at a factory.', 'He works in a factory.'], p: 31 },
    { n: 3, prompt: 'Where / they / work? | They / work / farm.', q: ['Where do they work?'], a: ['They work on a farm.'], p: 32 },
    { n: 4, prompt: 'Where / she / work? | She / work / hospital.', q: ['Where does she work?'], a: ['She works in a hospital.', 'She works at a hospital.'], p: 32 },
    { n: 5, prompt: 'Where / you / work? | I / work / field.', q: ['Where do you work?'], a: ['I work in a field.', 'I work on a field.'], p: 32 },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u12-w2-t2-${it.n}`,
      unitId: 'unit-12',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 2)',
      page: it.p,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời về nơi làm việc từ gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' — Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} — ${it.a[0]}`,
    })
  ),

  // Writing Ex.2 Task 3 (5)
  ...[
    { n: 1, prompt: 'he / work / factory? – Yes', q: ['Does he work in a factory?', 'Does he work at a factory?'], a: ['Yes, he does.'] },
    { n: 2, prompt: 'your brother / actor? – Yes', q: ['Is your brother an actor?'], a: ['Yes, he is.'] },
    { n: 3, prompt: 'they / work / school? – No', q: ['Do they work at a school?', 'Do they work in a school?'], a: ["No, they don't.", 'No, they do not.'] },
    { n: 4, prompt: 'her father / policeman? – Yes', q: ['Is her father a policeman?'], a: ['Yes, he is.'] },
    { n: 5, prompt: 'she / work / hospital? – No', q: ['Does she work in a hospital?', 'Does she work at a hospital?'], a: ["No, she doesn't.", 'No, she does not.'] },
  ].map((it) =>
    wbMultiBlank({
      id: `adv-u12-w2-t3-${it.n}`,
      unitId: 'unit-12',
      part: 'writing',
      exerciseLabel: 'Nâng cao · Writing · Ex.2 (Task 3)',
      page: 32,
      num: it.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi Yes/No và câu trả lời ngắn từ gợi ý.',
      questionText: `Gợi ý: ${it.prompt}`,
      segments: ['Câu hỏi: ', ' – Trả lời: ', ''],
      blanks: [{ answers: it.q }, { answers: it.a }],
      explanationVi: `${it.q[0]} – ${it.a[0]}`,
    })
  ),
];
