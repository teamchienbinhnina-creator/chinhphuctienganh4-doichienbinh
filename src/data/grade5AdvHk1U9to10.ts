import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_ADV_HK1_SOURCE_DOC } from './workbookBank/catalog';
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
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_ADV_HK1_SOURCE_DOC;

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
  // Unit 9 Passages
  wbPassage({
    id: 'g5-adv1-u9-p1',
    title: 'Unit 9 (Bổ trợ & Nâng cao) – Reading Ex.1: Making Pottery in Bat Trang',
    page: 119,
    sourceDocument: SRC,
    imageAsset: 'wb-u12-farm',
    content:
      'Every month, our school organises (1) ______ special outdoor activity for students. One of the most exciting trips is making clay pottery (2) ______ Bat Trang village. During the visit, we learn about the long history of Vietnamese pottery and discover (3) ______ to shape a craft with our own hands. We also walk through Bat Trang pottery market, where there (4) ______ many creative ceramic items on display. Visitors love coming here to choose unique, well-crafted ceramics to decorate their homes. I really enjoy this activity (5) ______ it creates joyful and unforgettable memories.',
  }),
  wbPassage({
    id: 'g5-adv1-u9-p2',
    title: 'Unit 9 (Bổ trợ & Nâng cao) – Reading Ex.2: Outdoor Activities at School',
    page: 120,
    sourceDocument: SRC,
    imageAsset: 'scene-playground',
    content:
      'School is not only a place for studying lessons, but also a great place to build life skills. My school stands right in the centre of my city, and right next to it is a big green garden. At school, I enjoy joining outdoor activities such as planting trees, picking up litter, sorting rubbish, and recycling used paper. We also have lively sports activities on the school yard like football and basketball. Among all of them, planting trees is my favourite outdoor activity because it helps me become more creative and responsible while protecting our planet.',
  }),
  wbPassage({
    id: 'g5-adv1-u9-p3',
    title: 'Unit 9 (Bổ trợ & Nâng cao) – Reading Ex.3: Why Outdoor Activities Are Great',
    page: 120,
    sourceDocument: SRC,
    imageAsset: 'wb-sports',
    content:
      'Spending time on outdoor activities is both fun and wonderful for your health. Being outside helps you stay happy and healthy. You can take a walk in the park, play soccer with friends, or ride your bike around the neighbourhood. Outdoor activities strengthen your body and lift your mood. For instance, playing soccer helps you run fast and grow strong, while strolling through the park lets you breathe fresh air and admire beautiful trees and flowers. You can also play energetic games like tag or go on a nature hike to explore new trails. Whenever you have free time, try stepping outside to enjoy the sunshine and make new friends!',
  }),

  // Unit 10 Passages
  wbPassage({
    id: 'g5-adv1-u10-p1',
    title: 'Unit 10 (Bổ trợ & Nâng cao) – Reading Ex.1: John’s Summer Holiday',
    page: 130,
    sourceDocument: SRC,
    imageAsset: 'wb-beach',
    content:
      'Hi! My name is John and I live (1) ______ Sydney. Last summer, I (2) ______ in London visiting my friends. During my trip, I went to the beach, explored a lovely park, and swam at the swimming (3) ______. In my suitcase, I packed sunglasses, a towel, sunscreen, a sun hat, a swimsuit, and a bright beach ball. The (4) ______ there was delicious, and the local people were warm and friendly, (5) ______. Next year, I plan to travel to Japan. I truly love summer holidays!',
  }),
  wbPassage({
    id: 'g5-adv1-u10-p2',
    title: 'Unit 10 (Bổ trợ & Nâng cao) – Reading Ex.2: Our School Trip to the Zoo',
    page: 131,
    sourceDocument: SRC,
    imageAsset: 'wb-zoo',
    content:
      'Last Friday, our class went on an exciting school trip to the zoo. We arrived early in the morning and were greeted by a cheerful, friendly guide who walked us around to visit the animals. We saw majestic lions, playful monkeys, and many other fascinating wildlife species. After finishing the tour, everyone sat together in the zoo’s park to eat tasty sandwiches for lunch. The very best part of the whole day was getting the chance to feed some of the gentle animals. All of us loved the trip and returned home with wonderful memories.',
  }),
  wbPassage({
    id: 'g5-adv1-u10-p3',
    title: 'Unit 10 (Bổ trợ & Nâng cao) – Reading Ex.3: School Trip to the Science Centre',
    page: 131,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Our class trip to the science centre was an unforgettable experience. We arrived early in the morning and began with a guided tour through the main exhibits. We explored interactive displays covering outer space, robotics, and the human body, with hands-on activities at every station. Following the tour, we joined an exciting workshop where everyone built simple robots from special kits. At lunchtime, we sat in the science centre’s cafeteria and enjoyed our packed lunches. To wrap up the visit, we watched an amazing science show packed with thrilling science experiments. It was a wonderful day of discovery, and every student left feeling inspired and curious about science.',
  }),
];

export const G5_ADV_HK1_U9_U10_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 9: OUR OUTDOOR ACTIVITIES (pp. 110–122)
  // =========================================================================

  // Unit 9 · Part 1 · Phonetics · Ex.1 (10 MCQ primary stress)
  ...[
    { num: 1, opts: ['addict (v)', 'affect', 'balance', 'exist'], ans: 2, exp: 'balance (/ˈbæləns/) nhấn âm 1; addict (v), affect, exist nhấn âm 2.' },
    { num: 2, opts: ['comic', 'improve', 'bracelet', 'cruel'], ans: 1, exp: 'improve (/ɪmˈpruːv/) nhấn âm 2; comic, bracelet, cruel nhấn âm 1.' },
    { num: 3, opts: ['advertise', 'melody', 'existence', 'organise'], ans: 2, exp: 'existence (/ɪɡˈzɪstəns/) nhấn âm 2 (trước -ence); advertise, melody, organise nhấn âm 1.' },
    { num: 4, opts: ['harmful', 'data', 'effect', 'leisure'], ans: 2, exp: 'effect (/ɪˈfekt/) nhấn âm 2; harmful, data, leisure nhấn âm 1.' },
    { num: 5, opts: ['relax', 'muscle', 'message', 'puzzle'], ans: 0, exp: 'relax (/rɪˈlæks/) nhấn âm 2; muscle, message, puzzle nhấn âm 1.' },
    { num: 6, opts: ['cattle', 'ferry', 'harvest', 'explore'], ans: 3, exp: 'explore (/ɪkˈsplɔː(r)/) nhấn âm 2; cattle, ferry, harvest nhấn âm 1.' },
    { num: 7, opts: ['atmosphere', 'convenient', 'cultivate', 'furniture'], ans: 1, exp: 'convenient (/kənˈviːniənt/) nhấn âm 2; atmosphere, cultivate, furniture nhấn âm 1.' },
    { num: 8, opts: ['collect', 'pasture', 'canal', 'donate'], ans: 1, exp: 'pasture (/ˈpɑːstʃə(r)/) nhấn âm 1; collect, canal, donate nhấn âm 2.' },
    { num: 9, opts: ['discover', 'equipment', 'mountainous', 'experience'], ans: 2, exp: 'mountainous (/ˈmaʊntənəs/) nhấn âm 1; discover, equipment, experience nhấn âm 2.' },
    { num: 10, opts: ['remote', 'orchard', 'household', 'lighthouse'], ans: 0, exp: 'remote (/rɪˈməʊt/) nhấn âm 2; orchard, household, lighthouse nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u9-ph1-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 1 · Ex.1',
      page: item.num <= 6 ? 113 : 114,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word that differs from the others in the position of primary stress.',
      questionText: 'Which word has a different primary stress position?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Three-Syllable & Two-Syllable Word Stress',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/fɑːm/', ans: ['farm'], exp: '/fɑːm/ = farm (trang trại).' },
    { num: 2, ipa: '/ˈfʌnfeə(r)/', ans: ['funfair'], exp: '/ˈfʌnfeə(r)/ = funfair (hội chợ vui chơi).' },
    { num: 3, ipa: '/ˈbeɪkəri/', ans: ['bakery'], exp: '/ˈbeɪkəri/ = bakery (tiệm bánh).' },
    { num: 4, ipa: '/ˈkʌzn/', ans: ['cousin'], exp: '/ˈkʌzn/ = cousin (anh/chị/em họ).' },
    { num: 5, ipa: '/pəˈɡəʊdə/', ans: ['pagoda'], exp: '/pəˈɡəʊdə/ = pagoda (chùa).' },
    { num: 6, ipa: '/ˈlesn/', ans: ['lesson'], exp: '/ˈlesn/ = lesson (bài học).' },
    { num: 7, ipa: '/ˈsteɪdiəm/', ans: ['stadium'], exp: '/ˈsteɪdiəm/ = stadium (sân vận động).' },
    { num: 8, ipa: '/ˈθɪətə(r)/', ans: ['theatre', 'theater'], exp: '/ˈθɪətə(r)/ = theatre / theater (nhà hát, rạp hát).' },
    { num: 9, ipa: '/ˈsɪblɪŋ/', ans: ['sibling'], exp: '/ˈsɪblɪŋ/ = sibling (anh/chị/em ruột).' },
    { num: 10, ipa: '/ˈpɑːti/', ans: ['party'], exp: '/ˈpɑːti/ = party (bữa tiệc).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u9-ph2-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 1 · Ex.2',
      page: 114,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'IPA – Outdoor Places & Activities',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.I · Vocabulary · Ex.1 (12 picture FillMissingLetters)
  ...[
    { num: 1, tpl: 'A_______', ans: 'AQUARIUM', img: '/assets/g5-adv-hk1/u9-aquarium.svg', exp: 'aquarium (thuỷ cung).' },
    { num: 2, tpl: 'B_____', ans: 'BAKERY', img: 'wb-bakery', exp: 'bakery (tiệm bánh).' },
    { num: 3, tpl: 'C___S___', ans: 'CAMPSITE', img: 'wb-campsite', exp: 'campsite (điểm cắm trại).' },
    { num: 4, tpl: 'C_____', ans: 'CINEMA', img: 'wb-cinema', exp: 'cinema (rạp chiếu phim).' },
    { num: 5, tpl: 'H____', ans: 'HORSE', img: 'wb-horse', exp: 'horse (con ngựa).' },
    { num: 6, tpl: 'F_____R', ans: 'FUNFAIR', img: '/assets/g5-adv-hk1/u9-funfair.svg', exp: 'funfair (hội chợ vui chơi).' },
    { num: 7, tpl: 'S______', ans: 'STADIUM', img: '/assets/g5-adv-hk1/u9-stadium.svg', exp: 'stadium (sân vận động).' },
    { num: 8, tpl: 'P_____', ans: 'PAGODA', img: 'wb-lm-pagoda', exp: 'pagoda (ngôi chùa).' },
    { num: 9, tpl: 'T___T__', ans: 'THEATRE', img: '/assets/g5-adv-hk1/u9-theatre.svg', exp: 'theatre (rạp hát, nhà hát).' },
    { num: 10, tpl: 'F___', ans: 'FARM', img: 'wb-u12-farm', exp: 'farm (trang trại).' },
    { num: 11, tpl: 'C___F___', ans: 'CAMPFIRE', img: 'wb-u20-campfire', exp: 'campfire (lửa trại).' },
    { num: 12, tpl: 'S______', ans: 'SIBLING', img: '/assets/g5-adv-hk1/u9-sibling.svg', exp: 'sibling (anh chị em ruột).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u9-v1-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.I · Ex.1',
      page: item.num <= 6 ? 114 : 115,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the word shown in the picture: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'Outdoor Places & Activities Spelling',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.I · Vocabulary · Ex.2 (10 WordBank)
  ...[
    { num: 1, q: 'The cake my mum made is so ______ that I want to eat it all.', ans: ['delicious'], exp: 'delicious = rất ngon miệng.' },
    { num: 2, q: 'There are many beautiful flowers ______ the garden.', ans: ['around'], exp: 'around the garden = xung quanh khu vườn.' },
    { num: 3, q: 'We ______ a lot of fun when we play games at the park.', ans: ['have'], exp: 'Cụm cố định: have a lot of fun (có nhiều niềm vui).' },
    { num: 4, q: 'When it rains, we do ______ activities like puzzles and board games.', ans: ['indoor'], exp: 'Trời mưa thì chơi hoạt động trong nhà → indoor activities.' },
    { num: 5, q: 'My ______ and I like to read books together before bedtime.', ans: ['sibling'], exp: 'sibling = anh/chị/em ruột (đọc sách cùng nhau trước khi đi ngủ).' },
    { num: 6, q: 'On weekends, we ______ a film together as a family.', ans: ['watch'], exp: 'watch a film = xem phim.' },
    { num: 7, q: 'Every morning, I ______ around the lake to stay healthy.', ans: ['jog'], exp: 'jog around the lake = chạy bộ quanh hồ.' },
    { num: 8, q: 'Our ______ has a big swimming pool and a basketball court.', ans: ['sports centre'], exp: 'sports centre = trung tâm thể thao.' },
    { num: 9, q: 'My teacher helps us learn ______ to spell new words every day.', ans: ['how'], exp: 'learn how to V = học cách làm gì.' },
    { num: 10, q: 'I share my lunch with my ______ during break time.', ans: ['classmate'], exp: 'classmate = bạn cùng lớp (ăn trưa cùng vào giờ giải lao).' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u9-v2-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.I · Ex.2',
      page: 115,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with the correct word or phrase from the word bank.',
      questionText: item.q,
      wordBank: ['delicious', 'jog', 'have', 'sports centre', 'indoor', 'how', 'sibling', 'watch', 'around', 'classmate'],
      answers: item.ans,
      grammarPoint: 'Unit 9 Vocabulary in Context',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u9-v3-1',
    unitId: 'g5-unit-9',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.I · Ex.3',
    page: 116,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 9 words with their definitions.',
    pairs: [
      { leftText: '1. tasty', rightLetter: 'F', rightText: 'Having a good flavour; delicious.' },
      { leftText: '2. pagoda', rightLetter: 'A', rightText: 'A tall, tower-like building found in Asia, often used for religious purposes.' },
      { leftText: '3. visit', rightLetter: 'J', rightText: 'To go to a place to spend time with someone or see something.' },
      { leftText: '4. together', rightLetter: 'B', rightText: 'Being with someone else or in the same place; not alone.' },
      { leftText: '5. yesterday', rightLetter: 'I', rightText: 'The day before today.' },
      { leftText: '6. chess', rightLetter: 'C', rightText: 'A board game for two players with pieces like kings, queens, and knights.' },
      { leftText: '7. plant', rightLetter: 'H', rightText: 'A living thing that grows in the ground, like a tree or flower.' },
      { leftText: '8. want', rightLetter: 'E', rightText: 'To have a desire to have or do something.' },
      { leftText: '9. wonderful', rightLetter: 'G', rightText: 'Very good or amazing; causing delight or pleasure.' },
      { leftText: '10. jog', rightLetter: 'D', rightText: 'To run at a slow and steady pace.' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-F, 2-A, 3-J, 4-B, 5-I, 6-C, 7-H, 8-E, 9-G, 10-D.',
  }),

  // Unit 9 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['badminton', 'sports', 'volleyball', 'basketball'], ans: 1, exp: 'sports là danh từ bao quát (thể thao), còn badminton/volleyball/basketball là tên các môn cụ thể.' },
    { num: 2, opts: ['bakery', 'cinema', 'cousin', 'stadium'], ans: 2, exp: 'cousin chỉ người (anh/chị/em họ), còn bakery/cinema/stadium là địa điểm.' },
    { num: 3, opts: ['have', 'yummy', 'ride', 'dance'], ans: 1, exp: 'yummy là tính từ, còn have/ride/dance là động từ.' },
    { num: 4, opts: ['horse', 'pagoda', 'church', 'temple'], ans: 0, exp: 'horse là động vật, còn pagoda/church/temple là công trình tôn giáo.' },
    { num: 5, opts: ['sibling', 'cousin', 'parents', 'cooker'], ans: 3, exp: 'cooker là đồ dùng (nồi/bếp), còn sibling/cousin/parents là người thân.' },
    { num: 6, opts: ['lake', 'delicious', 'ocean', 'river'], ans: 1, exp: 'delicious là tính từ, còn lake/ocean/river là danh từ chỉ vùng nước.' },
    { num: 7, opts: ['want', 'family', 'party', 'centre'], ans: 0, exp: 'want là động từ, còn family/party/centre là danh từ.' },
    { num: 8, opts: ['watch', 'campsite', 'farm', 'funfair'], ans: 0, exp: 'watch là động từ, còn campsite/farm/funfair là địa điểm ngoài trời.' },
    { num: 9, opts: ['dance', 'jog', 'like', 'yesterday'], ans: 3, exp: 'yesterday là trạng từ chỉ thời gian, còn dance/jog/like là động từ.' },
    { num: 10, opts: ['swim', 'cycle', 'interesting', 'buy'], ans: 2, exp: 'interesting là tính từ, còn swim/cycle/buy là động từ.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u9-v4-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.I · Ex.4',
      page: 116,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the odd one out.',
      questionText: 'Which word does NOT belong to the same group?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Classification',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.II · Grammar · Ex.1 (10 fill was/were)
  ...[
    { num: 1, q: 'She ______ the best student in her class last year.', ans: ['was'], exp: 'Chủ ngữ số ít "She" → was.' },
    { num: 2, q: 'They ______ excited about the upcoming trip.', ans: ['were'], exp: 'Chủ ngữ số nhiều "They" → were.' },
    { num: 3, q: 'The weather ______ perfect for a picnic yesterday.', ans: ['was'], exp: '"The weather" không đếm được → was.' },
    { num: 4, q: 'We ______ all surprised by the sudden announcement.', ans: ['were'], exp: 'Chủ ngữ "We" → were.' },
    { num: 5, q: 'The children ______ playing in the park all afternoon.', ans: ['were'], exp: '"The children" số nhiều → were.' },
    { num: 6, q: 'He ______ very tired after the long journey.', ans: ['was'], exp: 'Chủ ngữ "He" → was.' },
    { num: 7, q: 'The cake ______ delicious and everyone loved it.', ans: ['was'], exp: '"The cake" số ít → was.' },
    { num: 8, q: 'There ______ a strange noise coming from the attic.', ans: ['was'], exp: '"a strange noise" số ít → There was.' },
    { num: 9, q: 'You ______ right about the movie; it was fantastic.', ans: ['were'], exp: 'Chủ ngữ "You" luôn đi với "were".' },
    { num: 10, q: 'The book ______ on the table when I last saw it.', ans: ['was'], exp: '"The book" số ít → was.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u9-g1-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.II · Ex.1',
      page: 117,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with "was" or "were".',
      questionText: item.q,
      wordBank: ['was', 'were'],
      answers: item.ans,
      grammarPoint: 'Past Simple of "to be" (was / were)',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.II · Grammar · Ex.2 (20 Irregular Past Simple WordForm)
  ...[
    { num: 1, base: 'become', ans: 'became' },
    { num: 2, base: 'begin', ans: 'began' },
    { num: 3, base: 'catch', ans: 'caught' },
    { num: 4, base: 'choose', ans: 'chose' },
    { num: 5, base: 'do', ans: 'did' },
    { num: 6, base: 'draw', ans: 'drew' },
    { num: 7, base: 'get', ans: 'got' },
    { num: 8, base: 'grow', ans: 'grew' },
    { num: 9, base: 'have', ans: 'had' },
    { num: 10, base: 'hear', ans: 'heard' },
    { num: 11, base: 'keep', ans: 'kept' },
    { num: 12, base: 'leave', ans: 'left' },
    { num: 13, base: 'lend', ans: 'lent' },
    { num: 14, base: 'meet', ans: 'met' },
    { num: 15, base: 'put', ans: 'put' },
    { num: 16, base: 'run', ans: 'ran' },
    { num: 17, base: 'say', ans: 'said' },
    { num: 18, base: 'speak', ans: 'spoke' },
    { num: 19, base: 'tell', ans: 'told' },
    { num: 20, base: 'write', ans: 'wrote' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u9-g2-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.II · Ex.2',
      page: 117,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write the Past Simple (V2) form of the irregular verb.',
      questionText: `Past Simple of "${item.base}": ______`,
      baseWord: item.base,
      answers: [item.ans],
      grammarPoint: 'Irregular Verbs (Past Simple)',
      explanationVi: `Quá khứ đơn của động từ bất quy tắc "${item.base}" là "${item.ans}".`,
    })
  ),

  // Unit 9 · Part 2.II · Grammar · Ex.3 (10 Past Simple WordForm)
  ...[
    { num: 1, q: 'We ______ up the mountain last summer.', base: 'hike', ans: ['hiked'], exp: 'hike tận cùng "e" → thêm "d" = hiked.' },
    { num: 2, q: 'She ______ camping by the lake last weekend.', base: 'go', ans: ['went'], exp: 'Quá khứ bất quy tắc của "go" là "went".' },
    { num: 3, q: 'They ______ soccer in the park on Saturday.', base: 'play', ans: ['played'], exp: 'play + ed = played.' },
    { num: 4, q: 'He ______ down the river last month.', base: 'kayak', ans: ['kayaked'], exp: 'kayak + ed = kayaked.' },
    { num: 5, q: 'I ______ a bike ride through the countryside yesterday.', base: 'take', ans: ['took'], exp: 'Quá khứ bất quy tắc của "take" là "took".' },
    { num: 6, q: 'We ______ a picnic in the park last Friday.', base: 'have', ans: ['had'], exp: 'Quá khứ bất quy tắc của "have" là "had".' },
    { num: 7, q: 'She ______ a rock wall during our trip to the adventure park.', base: 'climb', ans: ['climbed'], exp: 'climb + ed = climbed.' },
    { num: 8, q: 'They ______ in the lake during their vacation.', base: 'fish', ans: ['fished'], exp: 'fish + ed = fished.' },
    { num: 9, q: 'He ______ the forest trails last autumn.', base: 'explore', ans: ['explored'], exp: 'explore tận cùng "e" → thêm "d" = explored.' },
    { num: 10, q: 'I ______ around the lake early this morning.', base: 'jog', ans: ['jogged'], exp: 'jog (CVC 1 âm tiết) → gấp đôi "g" + ed = jogged.' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u9-g3-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.II · Ex.3',
      page: item.num <= 5 ? 117 : 118,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Put the verb in brackets into the Past Simple tense.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'Past Simple Tense (Regular & Irregular)',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.II · Grammar · Ex.4 (10 MCQ)
  ...[
    { num: 1, q: 'Which sentence is in the simple past tense?', opts: ['I am reading a book.', 'They visited the museum last week.', 'She will cook dinner.', 'He is playing soccer.'], ans: 1, exp: '"visited ... last week" là thì quá khứ đơn.' },
    { num: 2, q: 'How do you form a negative sentence in the simple past tense with an action verb?', opts: ['S + was/were + not + V', "S + didn't + V", 'S + does not + V', 'S + is + not + V'], ans: 1, exp: 'Phủ định quá khứ đơn với động từ thường: S + didn\'t + V (nguyên thể).' },
    { num: 3, q: 'What is the correct form of the verb in: "She ______ (go) to the park yesterday."?', opts: ['goes', 'went', 'going', 'go'], ans: 1, exp: '"yesterday" → quá khứ đơn của "go" là "went".' },
    { num: 4, q: 'Where were you yesterday? – ______', opts: ['I was at the office.', 'I am at the office.', 'I will be at the office.', 'I being at the office.'], ans: 0, exp: 'Câu hỏi quá khứ "Where were you...?" → trả lời "I was at the office."' },
    { num: 5, q: 'What did they do yesterday? – ______', opts: ['They are swimming in the pool.', 'They swims in the pool.', 'They swim in the pool.', 'They swam in the pool.'], ans: 3, exp: 'Quá khứ đơn của "swim" là "swam".' },
    { num: 6, q: 'Was he at home yesterday? – ______', opts: ['Yes, he is.', 'Yes, he was.', 'No, he was.', "No, he didn't."], ans: 1, exp: 'Hỏi "Was he...?" → trả lời "Yes, he was." hoặc "No, he wasn\'t."' },
    { num: 7, q: 'Which sentence is NOT in the simple past tense?', opts: ['We ate dinner at 7 p.m. last night.', 'They have finished their homework.', 'I walked to school yesterday.', 'She watched a movie last weekend.'], ans: 1, exp: '"They have finished..." là thì hiện tại hoàn thành, không phải quá khứ đơn.' },
    { num: 8, q: 'How do you ask about an activity someone did yesterday?', opts: ['What did you do yesterday?', 'What do you do yesterday?', 'What do you did yesterday?', 'What you did yesterday?'], ans: 0, exp: 'Mẫu câu chuẩn: "What did you do yesterday?"' },
    { num: 9, q: 'Fill in the blank: "They ______ (travel) to Paris two years ago."', opts: ['travel', 'traveled', 'traveling', 'travels'], ans: 1, exp: '"two years ago" → quá khứ đơn: traveled (AE) / travelled (BE).' },
    { num: 10, q: 'Were they on the beach yesterday? – ______', opts: ['Yes, they was.', "No, they weren't.", 'Yes, they did.', "No, they don't."], ans: 1, exp: 'Hỏi "Were they...?" → trả lời "No, they weren\'t."' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u9-g4-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.II · Ex.4',
      page: item.num <= 8 ? 118 : 119,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Simple Past Tense Review',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.II · Grammar · Ex.5 (10 Error Correction)
  ...[
    { num: 1, sent: 'Did you visited your friends last weekend?', wrong: 'visited', repl: ['visit'], corr: 'Did you visit your friends last weekend?', exp: 'Sau trợ động từ "Did" động từ trở về nguyên thể "visit".' },
    { num: 2, sent: 'Where was you yesterday?', wrong: 'was', repl: ['were'], corr: 'Where were you yesterday?', exp: 'Chủ ngữ "you" đi với "were", không dùng "was".' },
    { num: 3, sent: 'What were you do yesterday afternoon?', wrong: 'were', repl: ['did'], corr: 'What did you do yesterday afternoon?', exp: 'Với động từ thường "do" ở thì quá khứ đơn dùng trợ động từ "did".' },
    { num: 4, sent: "She didn't called me yesterday because she was busy.", wrong: 'called', repl: ['call'], corr: "She didn't call me yesterday because she was busy.", exp: 'Sau "didn\'t" dùng động từ nguyên thể "call".' },
    { num: 5, sent: 'He was on the library when it started raining.', wrong: 'on', repl: ['in', 'at'], corr: 'He was in the library when it started raining.', exp: 'Ở trong thư viện dùng "in the library" (hoặc "at the library").' },
    { num: 6, sent: 'I buyed a new book when I was in town last month.', wrong: 'buyed', repl: ['bought'], corr: 'I bought a new book when I was in town last month.', exp: 'Động từ bất quy tắc "buy" chuyển sang quá khứ là "bought".' },
    { num: 7, sent: "They were n't at the party last Friday.", wrong: "n't", repl: ['not'], corr: 'They were not at the party last Friday.', exp: 'Viết tách phải là "were not" (hoặc viết liền "weren\'t").' },
    { num: 8, sent: 'Where did you do yesterday? – I went to the gym and then cooked dinner.', wrong: 'Where', repl: ['What'], corr: 'What did you do yesterday? – I went to the gym and then cooked dinner.', exp: 'Hỏi đã làm gì dùng "What did you do...?", không dùng "Where".' },
    { num: 9, sent: 'She watch a movie at home yesterday.', wrong: 'watch', repl: ['watched'], corr: 'She watched a movie at home yesterday.', exp: '"yesterday" → động từ chia quá khứ đơn "watched".' },
    { num: 10, sent: 'He was graduated from college last year.', wrong: 'was', repl: [''], corr: 'He graduated from college last year.', isDeletion: true, exp: '"graduate" là nội động từ chủ động → bỏ "was", chỉ dùng "He graduated from college last year."' },
  ].map((item) =>
    wbError({
      id: `g5-adv1-u9-g5-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.II · Ex.5',
      page: 119,
      num: item.num,
      sourceDocument: SRC,
      sentence: item.sent,
      wrongToken: item.wrong,
      replacements: item.repl,
      correctedSentence: item.corr,
      isDeletion: item.isDeletion,
      grammarPoint: 'Error Correction – Past Simple',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): Every month, our school organises (1) ______ special outdoor activity.', opts: ['a', 'an', 'the', 'x (No article)'], ans: 0, exp: '"special" bắt đầu bằng phụ âm /s/ → dùng mạo từ "a".' },
    { num: 2, q: 'Blank (2): One of the most exciting trips is making clay pottery (2) ______ Bat Trang village.', opts: ['in', 'on', 'at', 'of'], ans: 0, exp: 'Ở trong một ngôi làng dùng giới từ "in" (in Bat Trang village).' },
    { num: 3, q: 'Blank (3): ...discover (3) ______ to shape a craft with our own hands.', opts: ['when', 'what', 'how', 'why'], ans: 2, exp: '"how to + V" = cách làm một món đồ thủ công.' },
    { num: 4, q: 'Blank (4): ...where there (4) ______ many creative ceramic items on display.', opts: ['is', 'are', 'was', 'were'], ans: 1, exp: '"many creative ceramic items" số nhiều, thì hiện tại đơn → "are".' },
    { num: 5, q: 'Blank (5): I really enjoy this activity (5) ______ it creates joyful and unforgettable memories.', opts: ['because', 'so', 'but', 'however'], ans: 0, exp: 'Chỉ nguyên nhân → liên từ "because".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u9-r1-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'reading',
      passageId: 'g5-adv1-u9-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.III · Ex.1',
      page: item.num <= 2 ? 119 : 120,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and choose the correct answer for each blank.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Cloze',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.III · Reading · Ex.2 (5 True/False)
  ...[
    { num: 1, stmt: 'The school is located in the centre of the city.', isTrue: true, exp: 'Đúng: "My school stands right in the centre of my city."' },
    { num: 2, stmt: 'There is a small garden next to the school.', isTrue: false, exp: 'Sai: Bên cạnh trường có một khu vườn LỚN ("a big green garden").' },
    { num: 3, stmt: 'The student takes part in activities like sorting rubbish and recycling used paper.', isTrue: true, exp: 'Đúng: Học sinh tham gia phân loại rác và tái chế giấy cũ.' },
    { num: 4, stmt: 'Football and basketball are not included in the outdoor activities at the school.', isTrue: false, exp: 'Sai: Trường có cả bóng đá và bóng rổ ("sports activities ... like football and basketball").' },
    { num: 5, stmt: "Planting trees is described as the student's least favourite outdoor activity.", isTrue: false, exp: 'Sai: Trồng cây là hoạt động yêu thích NHẤT ("my favourite outdoor activity").' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u9-r2-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'reading',
      passageId: 'g5-adv1-u9-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.III · Ex.2',
      page: 120,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and decide if each statement is True (T) or False (F).',
      statement: item.stmt,
      isTrue: item.isTrue,
      grammarPoint: 'Reading True/False',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.III · Reading · Ex.3 (5 MCQ)
  ...[
    { num: 1, q: 'What can you do during outdoor activities according to the text?', opts: ['Go shopping in the mall', 'Play soccer with friends', 'Watch TV at home', 'Take a nap indoors'], ans: 1, exp: 'Bài đọc gợi ý: "play soccer with friends".' },
    { num: 2, q: 'How do outdoor activities make you feel?', opts: ['Tired and bored', 'Happy and healthy', 'Sad and sleepy', 'Anxious and stressed'], ans: 1, exp: 'Bài đọc nêu: "Being outside helps you stay happy and healthy."' },
    { num: 3, q: 'What is an example of an outdoor activity mentioned in the text?', opts: ['Playing video games', 'Going to the library', 'Riding your bike around the neighbourhood', 'Reading a book'], ans: 2, exp: 'Bài đọc nêu: "ride your bike around the neighbourhood".' },
    { num: 4, q: 'Why is playing soccer beneficial according to the text?', opts: ['It helps you relax.', 'It helps you run fast and grow strong.', 'It improves your cooking skills.', 'It helps you learn new languages.'], ans: 1, exp: 'Bài đọc nêu: "playing soccer helps you run fast and grow strong."' },
    { num: 5, q: 'What can you enjoy while walking in the park?', opts: ['Watching TV shows.', 'Seeing beautiful trees and flowers.', 'Playing video games.', 'Listening to music indoors.'], ans: 1, exp: 'Bài đọc nêu: "strolling through the park lets you breathe fresh air and admire beautiful trees and flowers."' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u9-r3-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'reading',
      passageId: 'g5-adv1-u9-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.III · Ex.3',
      page: item.num === 1 ? 120 : 121,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Comprehension MCQ',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.IV · Writing · Ex.1 (5 Questions for underlined parts)
  ...[
    { num: 1, q: 'She visited her grandparents [u]yesterday[/u].', ans: ['When did she visit her grandparents?'], exp: 'Hỏi về thời gian (yesterday) → "When did she visit her grandparents?"' },
    { num: 2, q: 'I saw [u]a peacock[/u] last summer.', ans: ['What did you see last summer?'], exp: 'Hỏi về con vật đã nhìn thấy (a peacock) → "What did you see last summer?"' },
    { num: 3, q: '[u]She[/u] used to work as a doctor.', ans: ['Who used to work as a doctor?'], exp: 'Hỏi về chủ ngữ chỉ người (She) → "Who used to work as a doctor?"' },
    { num: 4, q: 'They jogged [u]in the park[/u] yesterday.', ans: ['Where did they jog yesterday?'], exp: 'Hỏi về địa điểm (in the park) → "Where did they jog yesterday?"' },
    { num: 5, q: 'They [u]met him[/u] at a party last year.', ans: ['What did they do at a party last year?', 'Who did they meet at a party last year?'], exp: 'Hỏi về hành động đã làm (met him) → "What did they do at a party last year?"' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u9-w1-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.IV · Ex.1',
      page: 121,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a Wh-question for the underlined part of the sentence.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Wh-Questions in Past Simple',
      explanationVi: item.exp,
    })
  ),

  // Unit 9 · Part 2.IV · Writing · Ex.2 (10 Negative & Interrogative via wbMultiBlank)
  ...[
    { num: 1, pos: 'I was at the park yesterday.', neg: ["I wasn't at the park yesterday.", 'I was not at the park yesterday.'], q: ['Were you at the park yesterday?', 'Was I at the park yesterday?'], exp: "(-) I wasn't at the park yesterday. / (?) Were you at the park yesterday?" },
    { num: 2, pos: 'She was very happy with her results.', neg: ["She wasn't very happy with her results.", 'She was not very happy with her results.'], q: ['Was she very happy with her results?'], exp: "(-) She wasn't very happy with her results. / (?) Was she very happy with her results?" },
    { num: 3, pos: 'They were excited about the new movie.', neg: ["They weren't excited about the new movie.", 'They were not excited about the new movie.'], q: ['Were they excited about the new movie?'], exp: "(-) They weren't excited about the new movie. / (?) Were they excited about the new movie?" },
    { num: 4, pos: 'He did his homework last night.', neg: ["He didn't do his homework last night.", 'He did not do his homework last night.'], q: ['Did he do his homework last night?'], exp: "(-) He didn't do his homework last night. / (?) Did he do his homework last night?" },
    { num: 5, pos: 'We went to the museum last weekend.', neg: ["We didn't go to the museum last weekend.", 'We did not go to the museum last weekend.'], q: ['Did we go to the museum last weekend?', 'Did you go to the museum last weekend?'], exp: "(-) We didn't go to the museum last weekend. / (?) Did we/you go to the museum last weekend?" },
    { num: 6, pos: 'The party was amazing last Saturday.', neg: ["The party wasn't amazing last Saturday.", 'The party was not amazing last Saturday.'], q: ['Was the party amazing last Saturday?'], exp: "(-) The party wasn't amazing last Saturday. / (?) Was the party amazing last Saturday?" },
    { num: 7, pos: 'My brother did well on his exam.', neg: ["My brother didn't do well on his exam.", 'My brother did not do well on his exam.'], q: ['Did your brother do well on his exam?', 'Did my brother do well on his exam?'], exp: "(-) My brother didn't do well on his exam. / (?) Did your/my brother do well on his exam?" },
    { num: 8, pos: 'She was the best player on the team.', neg: ["She wasn't the best player on the team.", 'She was not the best player on the team.'], q: ['Was she the best player on the team?'], exp: "(-) She wasn't the best player on the team. / (?) Was she the best player on the team?" },
    { num: 9, pos: 'They saw the new art exhibit.', neg: ["They didn't see the new art exhibit.", 'They did not see the new art exhibit.'], q: ['Did they see the new art exhibit?'], exp: "(-) They didn't see the new art exhibit. / (?) Did they see the new art exhibit?" },
    { num: 10, pos: 'We were at the beach all day last Sunday.', neg: ["We weren't at the beach all day last Sunday.", 'We were not at the beach all day last Sunday.'], q: ['Were we at the beach all day last Sunday?', 'Were you at the beach all day last Sunday?'], exp: "(-) We weren't at the beach all day last Sunday. / (?) Were we/you at the beach all day last Sunday?" },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u9-w2-${item.num}`,
      unitId: 'g5-unit-9',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 9 · Part 2.IV · Ex.2',
      page: item.num <= 2 ? 121 : 122,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Change the positive sentence into negative (-) and interrogative (?) forms.',
      questionText: `(+) ${item.pos}`,
      segments: ['(-) ', '   (?) ', ''],
      blanks: [{ answers: item.neg }, { answers: item.q }],
      grammarPoint: 'Past Simple Negative & Interrogative Forms',
      explanationVi: item.exp,
    })
  ),

  // =========================================================================
  // UNIT 10: OUR SCHOOL TRIP (pp. 123–134)
  // =========================================================================

  // Unit 10 · Part 1 · Phonetics · Ex.1 (10 MCQ primary stress)
  ...[
    { num: 1, opts: ['festival', 'contestant', 'atmosphere', 'family'], ans: 1, exp: 'contestant (/kənˈtestənt/) nhấn âm 2; festival, atmosphere, family nhấn âm 1.' },
    { num: 2, opts: ['village', 'bamboo', 'away', 'obey'], ans: 0, exp: 'village (/ˈvɪlɪdʒ/) nhấn âm 1; bamboo, away, obey nhấn âm 2.' },
    { num: 3, opts: ['custom', 'worship', 'maintain', 'midnight'], ans: 2, exp: 'maintain (/meɪnˈteɪn/) nhấn âm 2; custom, worship, midnight nhấn âm 1.' },
    { num: 4, opts: ['holiday', 'decorate', 'offering', 'addition'], ans: 3, exp: 'addition (/əˈdɪʃn/) nhấn âm 2 (trước -tion); holiday, decorate, offering nhấn âm 1.' },
    { num: 5, opts: ['laughter', 'prepare', 'chopstick', 'heaven'], ans: 1, exp: 'prepare (/prɪˈpeə(r)/) nhấn âm 2; laughter, chopstick, heaven nhấn âm 1.' },
    { num: 6, opts: ['famous', 'common', 'staple', 'avoid'], ans: 3, exp: 'avoid (/əˈvɔɪd/) nhấn âm 2; famous, common, staple nhấn âm 1.' },
    { num: 7, opts: ['occasion', 'disagree', 'tradition', 'expensive'], ans: 1, exp: 'disagree (/ˌdɪsəˈɡriː/) nhấn âm 3 (đuôi -ee); occasion, tradition, expensive nhấn âm 2.' },
    { num: 8, opts: ['harmful', 'maintain', 'lifestyle', 'freedom'], ans: 1, exp: 'maintain (/meɪnˈteɪn/) nhấn âm 2; harmful, lifestyle, freedom nhấn âm 1.' },
    { num: 9, opts: ['healthy', 'hurry', 'online', 'modern'], ans: 2, exp: 'online (/ˌɒnˈlaɪn/) nhấn âm 2; healthy, hurry, modern nhấn âm 1.' },
    { num: 10, opts: ['improve', 'habit', 'native', 'famous'], ans: 0, exp: 'improve (/ɪmˈpruːv/) nhấn âm 2; habit, native, famous nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u10-ph1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 1 · Ex.1',
      page: 125,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word that differs from the others in the position of primary stress.',
      questionText: 'Which word has a different primary stress position?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress Patterns',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ˌwiːkˈend/', ans: ['weekend'], exp: '/ˌwiːkˈend/ = weekend (cuối tuần).' },
    { num: 2, ipa: '/bɪˈɡɪn/', ans: ['begin'], exp: '/bɪˈɡɪn/ = begin (bắt đầu).' },
    { num: 3, ipa: '/əˈraɪv/', ans: ['arrive'], exp: '/əˈraɪv/ = arrive (đến nơi).' },
    { num: 4, ipa: '/ˈmɑːkɪt/', ans: ['market'], exp: '/ˈmɑːkɪt/ = market (chợ).' },
    { num: 5, ipa: '/ˈvɪzɪt/', ans: ['visit'], exp: '/ˈvɪzɪt/ = visit (thăm quan).' },
    { num: 6, ipa: '/ɪnˈdʒɔɪ/', ans: ['enjoy'], exp: '/ɪnˈdʒɔɪ/ = enjoy (tận hưởng).' },
    { num: 7, ipa: '/pəˈɡəʊdə/', ans: ['pagoda'], exp: '/pəˈɡəʊdə/ = pagoda (ngôi chùa).' },
    { num: 8, ipa: '/ˈfeɪməs/', ans: ['famous'], exp: '/ˈfeɪməs/ = famous (nổi tiếng).' },
    { num: 9, ipa: '/əˈraʊnd/', ans: ['around'], exp: '/əˈraʊnd/ = around (xung quanh).' },
    { num: 10, ipa: '/ˈwiːkdeɪ/', ans: ['weekday'], exp: '/ˈwiːkdeɪ/ = weekday (ngày trong tuần).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u10-ph2-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 1 · Ex.2',
      page: 125,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'IPA – School Trip Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.I · Vocabulary · Ex.1 (12 calendar FillMissingLetters)
  ...[
    { num: 1, tpl: 'NO_E_B_R', ans: 'NOVEMBER', img: '/assets/g5-adv-hk1/u10-cal-nov.svg', exp: 'NOV = NOVEMBER (Tháng 11).' },
    { num: 2, tpl: '_C_O_E_', ans: 'OCTOBER', img: '/assets/g5-adv-hk1/u10-cal-oct.svg', exp: 'OCT = OCTOBER (Tháng 10).' },
    { num: 3, tpl: '_U_Y', ans: 'JULY', img: '/assets/g5-adv-hk1/u10-cal-jul.svg', exp: 'JUL = JULY (Tháng 7).' },
    { num: 4, tpl: 'J_N_A_Y', ans: 'JANUARY', img: '/assets/g5-adv-hk1/u10-cal-jan.svg', exp: 'JAN = JANUARY (Tháng 1).' },
    { num: 5, tpl: 'M_Y', ans: 'MAY', img: '/assets/g5-adv-hk1/u10-cal-may.svg', exp: 'MAY = MAY (Tháng 5).' },
    { num: 6, tpl: 'S_PT_M_ER', ans: 'SEPTEMBER', img: '/assets/g5-adv-hk1/u10-cal-sep.svg', exp: 'SEP = SEPTEMBER (Tháng 9).' },
    { num: 7, tpl: 'A_R_L', ans: 'APRIL', img: '/assets/g5-adv-hk1/u10-cal-apr.svg', exp: 'APR = APRIL (Tháng 4).' },
    { num: 8, tpl: 'D_CE_BE_', ans: 'DECEMBER', img: '/assets/g5-adv-hk1/u10-cal-dec.svg', exp: 'DEC = DECEMBER (Tháng 12).' },
    { num: 9, tpl: 'F_BR_A_Y', ans: 'FEBRUARY', img: '/assets/g5-adv-hk1/u10-cal-feb.svg', exp: 'FEB = FEBRUARY (Tháng 2).' },
    { num: 10, tpl: 'M_R_H', ans: 'MARCH', img: '/assets/g5-adv-hk1/u10-cal-mar.svg', exp: 'MAR = MARCH (Tháng 3).' },
    { num: 11, tpl: 'J_N_', ans: 'JUNE', img: '/assets/g5-adv-hk1/u10-cal-jun.svg', exp: 'JUN = JUNE (Tháng 6).' },
    { num: 12, tpl: 'A_G_S_', ans: 'AUGUST', img: '/assets/g5-adv-hk1/u10-cal-aug.svg', exp: 'AUG = AUGUST (Tháng 8).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u10-v1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.I · Ex.1',
      page: 126,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the calendar abbreviation and fill in the missing letters of the month.',
      questionText: `Complete the month shown on the calendar: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'Months of the Year Spelling',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.I · Vocabulary · Ex.2 (10 fill correct month)
  ...[
    { num: 1, q: '______ comes between August and October.', ans: ['September'], exp: 'Giữa tháng 8 và tháng 10 là tháng 9 (September).' },
    { num: 2, q: '______ comes between February and April.', ans: ['March'], exp: 'Giữa tháng 2 và tháng 4 là tháng 3 (March).' },
    { num: 3, q: '______ comes after March.', ans: ['April'], exp: 'Sau tháng 3 là tháng 4 (April).' },
    { num: 4, q: '______ comes after November.', ans: ['December'], exp: 'Sau tháng 11 là tháng 12 (December).' },
    { num: 5, q: '______ comes after May.', ans: ['June'], exp: 'Sau tháng 5 là tháng 6 (June).' },
    { num: 6, q: '______ is the eleventh month of the year.', ans: ['November'], exp: 'Tháng thứ 11 trong năm là tháng 11 (November).' },
    { num: 7, q: '______ comes before August.', ans: ['July'], exp: 'Trước tháng 8 là tháng 7 (July).' },
    { num: 8, q: '______ is the shortest month.', ans: ['February'], exp: 'Tháng ngắn nhất (28 hoặc 29 ngày) là tháng 2 (February).' },
    { num: 9, q: '______ comes before February.', ans: ['January'], exp: 'Trước tháng 2 là tháng 1 (January).' },
    { num: 10, q: '______ comes after April.', ans: ['May'], exp: 'Sau tháng 4 là tháng 5 (May).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u10-v2-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.I · Ex.2',
      page: 127,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with the correct month of the year.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Months of the Year Order',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u10-v3-1',
    unitId: 'g5-unit-10',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.I · Ex.3',
    page: 127,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word or phrase on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 10 words and phrases with their meanings.',
    pairs: [
      { leftText: '1. enjoy', rightLetter: 'H', rightText: 'To like or be happy about something.' },
      { leftText: '2. eco-tour', rightLetter: 'A', rightText: 'A trip to nature that helps protect the environment.' },
      { leftText: '3. arrive', rightLetter: 'C', rightText: 'To get to a place.' },
      { leftText: '4. building', rightLetter: 'F', rightText: 'A structure with walls and a roof, like a house.' },
      { leftText: '5. start', rightLetter: 'J', rightText: 'To begin doing something.' },
      { leftText: '6. hilly', rightLetter: 'B', rightText: 'Covered with or having many hills.' },
      { leftText: '7. weekend', rightLetter: 'G', rightText: 'Saturday and Sunday, the end of the week.' },
      { leftText: '8. school trip', rightLetter: 'I', rightText: 'A journey or outing with school.' },
      { leftText: '9. pagoda', rightLetter: 'D', rightText: 'A tall, tower-like building often found in Asia.' },
      { leftText: '10. market', rightLetter: 'E', rightText: 'A place where people buy and sell things.' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-H, 2-A, 3-C, 4-F, 5-J, 6-B, 7-G, 8-I, 9-D, 10-E.',
  }),

  // Unit 10 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['Pagoda', 'Market', 'School trip', 'Plant trees'], ans: 3, exp: 'Plant trees là cụm động từ, còn Pagoda/Market/School trip là danh từ.' },
    { num: 2, opts: ['Weekday', 'July', 'September', 'Visit'], ans: 3, exp: 'Visit là động từ, còn Weekday/July/September chỉ thời gian.' },
    { num: 3, opts: ['December', 'August', 'June', 'Building'], ans: 3, exp: 'Building là công trình, còn December/August/June là các tháng trong năm.' },
    { num: 4, opts: ['Eco-tour', 'Visit', 'Arrive', 'Enjoy'], ans: 0, exp: 'Eco-tour là danh từ, còn Visit/Arrive/Enjoy là động từ.' },
    { num: 5, opts: ['School trip', 'Visit', 'Market', 'Farm'], ans: 1, exp: 'Visit là động từ, còn School trip/Market/Farm là danh từ.' },
    { num: 6, opts: ['Weekend', 'January', 'September', 'Enjoy'], ans: 3, exp: 'Enjoy là động từ, còn Weekend/January/September chỉ thời gian.' },
    { num: 7, opts: ['Market', 'Pagoda', 'Farm', 'Old'], ans: 3, exp: 'Old là tính từ, còn Market/Pagoda/Farm là danh từ chỉ địa điểm.' },
    { num: 8, opts: ['Weekend', 'February', 'November', 'Building'], ans: 3, exp: 'Building là công trình, còn Weekend/February/November chỉ thời gian.' },
    { num: 9, opts: ['Old buildings', 'Famous', 'Eco-tour', 'Theme park'], ans: 1, exp: 'Famous là tính từ, còn Old buildings/Eco-tour/Theme park là danh từ.' },
    { num: 10, opts: ['Summer', 'Winter', 'Weekend', 'Pagoda'], ans: 3, exp: 'Pagoda là địa điểm, còn Summer/Winter/Weekend chỉ thời gian.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u10-v4-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.I · Ex.4',
      page: item.num <= 5 ? 127 : 128,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the odd one out.',
      questionText: 'Which word does NOT belong to the same group?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Classification',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.II · Grammar · Ex.1 (8 Past Simple WordForm)
  ...[
    { num: 1, q: 'We ______ to the zoo on our school trip.', base: 'go', ans: ['went'], exp: 'Quá khứ của "go" là "went".' },
    { num: 2, q: 'The students ______ many animals.', base: 'see', ans: ['saw'], exp: 'Quá khứ của "see" là "saw".' },
    { num: 3, q: 'Our teacher ______ us about the animals.', base: 'tell', ans: ['told'], exp: 'Quá khứ của "tell" là "told".' },
    { num: 4, q: 'We ______ pictures of the lions.', base: 'draw', ans: ['drew'], exp: 'Quá khứ của "draw" là "drew".' },
    { num: 5, q: 'Everyone ______ lunch in the picnic area.', base: 'not eat', ans: ["didn't eat", 'did not eat'], exp: 'Phủ định quá khứ đơn: "didn\'t eat" / "did not eat".' },
    { num: 6, q: 'The bus ______ the school early in the morning.', base: 'leave', ans: ['left'], exp: 'Quá khứ của "leave" là "left".' },
    { num: 7, q: 'We ______ games on the bus.', base: 'play', ans: ['played'], exp: 'play + ed = played.' },
    { num: 8, q: 'The weather ______ sunny and nice.', base: 'be', ans: ['was'], exp: '"The weather" không đếm được → quá khứ của "be" là "was".' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u10-g1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.II · Ex.1',
      page: 128,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with the Past Simple form of the verb in brackets.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'Past Simple – School Trip Verbs',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.II · Grammar · Ex.2 (10 WordBank)
  ...[
    { num: 1, q: '______ the people there friendly?', ans: ['Were'], exp: '"the people" số nhiều → Were.' },
    { num: 2, q: 'I loved the food. It was ______.', ans: ['delicious'], exp: 'Đồ ăn rất ngon → delicious.' },
    { num: 3, q: 'Was she in London last Tuesday? – ______, she was.', ans: ['Yes'], exp: 'Trả lời khẳng định → Yes, she was.' },
    { num: 4, q: 'The host was very ______.', ans: ['friendly'], exp: 'Chủ nhà rất thân thiện → friendly.' },
    { num: 5, q: 'He was in the ______ last month.', ans: ['city'], exp: 'in the city = ở thành phố.' },
    { num: 6, q: 'Our holiday was ______ nice.', ans: ['really'], exp: 'Trạng từ bổ nghĩa tính từ "nice" → really nice.' },
    { num: 7, q: 'My mother ______ in New York. She was in Washington yesterday.', ans: ["wasn't"], exp: 'Phủ định số ít quá khứ → wasn\'t.' },
    { num: 8, q: 'Were you in Ha Long Bay last ______?', ans: ['week'], exp: 'last week = tuần trước.' },
    { num: 9, q: '______ were his friends two days ago?', ans: ['Where'], exp: 'Hỏi vị trí → Where were his friends...?' },
    { num: 10, q: 'Who was at the ______ yesterday afternoon?', ans: ['party'], exp: 'at the party = ở bữa tiệc.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u10-g2-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.II · Ex.2',
      page: 128,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with the correct word from the word bank.',
      questionText: item.q,
      wordBank: ['friendly', 'Were', 'week', 'really', "wasn't", 'delicious', 'city', 'Yes', 'Where', 'party'],
      answers: item.ans,
      grammarPoint: 'Past Simple of "to be" in Context',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.II · Grammar · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u10-g3-1',
    unitId: 'g5-unit-10',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.II · Ex.3',
    page: 129,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match Column A with Column B to make 10 complete past-tense sentences.',
    questionText: 'Match the beginning of each sentence on the left with its correct ending on the right.',
    pairs: [
      { leftText: '1. She was cooking dinner', rightLetter: 'D', rightText: 'at 7 p.m. last night.' },
      { leftText: '2. He was driving to work when', rightLetter: 'E', rightText: 'his car broke down.' },
      { leftText: '3. While I was walking home,', rightLetter: 'A', rightText: 'it started raining heavily.' },
      { leftText: '4. He went to the gym after', rightLetter: 'H', rightText: 'work yesterday.' },
      { leftText: '5. While they were waiting', rightLetter: 'I', rightText: 'for the bus, they saw their friend across the street.' },
      { leftText: '6. She saw her favourite band in the concert', rightLetter: 'B', rightText: 'last weekend.' },
      { leftText: '7. When I was in high school,', rightLetter: 'F', rightText: 'I played basketball every day after classes.' },
      { leftText: '8. She met her best friend at', rightLetter: 'J', rightText: 'the café last Saturday.' },
      { leftText: '9. While I was cleaning the house, my', rightLetter: 'C', rightText: 'sister was doing her homework.' },
      { leftText: '10. She went to bed early last night', rightLetter: 'G', rightText: "because she wasn't feeling well." },
    ],
    grammarPoint: 'Past Simple & Past Continuous Sentence Matching',
    explanationVi: '1-D, 2-E, 3-A, 4-H, 5-I, 6-B, 7-F, 8-J, 9-C, 10-G.',
  }),

  // Unit 10 · Part 2.II · Grammar · Ex.4 (10 MCQ)
  ...[
    { num: 1, q: 'She ______ her grandparents yesterday.', opts: ['visit', 'visits', 'visited', 'was visiting'], ans: 2, exp: '"yesterday" → quá khứ đơn: visited.' },
    { num: 2, q: 'He ______ at the airport, checked in his luggage, and then went through security.', opts: ['arrive', 'arrives', 'arrived', 'was arriving'], ans: 2, exp: 'Chuỗi hành động liên tiếp trong quá khứ (checked, went) → arrived.' },
    { num: 3, q: 'She ______ with her grandmother as a child.', opts: ['live', 'lives', 'lived', 'was living'], ans: 2, exp: 'Kỷ niệm thời thơ ấu đã qua ("as a child") → lived.' },
    { num: 4, q: 'While we were having dinner, the power ______ out.', opts: ['go', 'goes', 'went', 'were living'], ans: 2, exp: 'Hành động cắt ngang khi đang ăn tối → quá khứ đơn "went".' },
    { num: 5, q: 'She ______ into the room while her friend was playing the guitar.', opts: ['come', 'comes', 'came', 'was coming'], ans: 2, exp: 'Hành động xen vào ("came") khi hành động khác đang diễn ra ("was playing").' },
    { num: 6, q: 'I ______ a new phone last month.', opts: ['buy', 'buys', 'bought', 'were buying'], ans: 2, exp: '"last month" → quá khứ của "buy" là "bought".' },
    { num: 7, q: 'They ______ dinner at that restaurant last weekend.', opts: ['have', 'has', 'had', 'were having'], ans: 2, exp: '"last weekend" → quá khứ của "have" là "had".' },
    { num: 8, q: 'He was talking on the phone when the doorbell ______.', opts: ['ring', 'rings', 'rung', 'rang'], ans: 3, exp: 'Quá khứ đơn của "ring" là "rang" (hành động xen vào).' },
    { num: 9, q: 'She ______ from university in 2015.', opts: ['graduate', 'graduates', 'graduated', 'was graduated'], ans: 2, exp: '"in 2015" → quá khứ đơn chủ động "graduated".' },
    { num: 10, q: 'She ______ her grandparents last weekend.', opts: ['visit', 'visits', 'has visited', 'visited'], ans: 3, exp: '"last weekend" → quá khứ đơn "visited".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u10-g4-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.II · Ex.4',
      page: item.num <= 5 ? 129 : 130,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Past Simple Tense (Completed & Interrupted Actions)',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.II · Grammar · Ex.5 (10 Error Correction)
  ...[
    { num: 1, sent: 'Last summer, Tony is in London.', wrong: 'is', repl: ['was'], corr: 'Last summer, Tony was in London.', exp: '"Last summer" là quá khứ → đổi "is" thành "was".' },
    { num: 2, sent: 'The people at Ha Long are friendly.', wrong: 'at', repl: ['in'], corr: 'The people in Ha Long are friendly.', exp: 'Với tên thành phố/vùng rộng (Ha Long) dùng giới từ "in".' },
    {
      num: 3,
      sent: 'Where you were last month?',
      wrong: 'you were',
      repl: ['were you'],
      corr: 'Where were you last month?',
      customTokens: ['Where', 'you were', 'last', 'month?'],
      wrongTokenIndexOverride: 1,
      exp: 'Câu hỏi với "to be" phải đảo "were" lên trước chủ ngữ "you" → "Where were you".',
    },
    { num: 4, sent: "My sister isn't at the zoo yesterday.", wrong: "isn't", repl: ["wasn't", 'was not'], corr: "My sister wasn't at the zoo yesterday.", exp: '"yesterday" là quá khứ → đổi "isn\'t" thành "wasn\'t".' },
    { num: 5, sent: 'They were for the mountains.', wrong: 'for', repl: ['in'], corr: 'They were in the mountains.', exp: 'Cụm chỉ địa điểm là "in the mountains" (ở vùng núi).' },
    { num: 6, sent: 'Are you in the countryside last weekend?', wrong: 'Are', repl: ['Were'], corr: 'Were you in the countryside last weekend?', exp: '"last weekend" là quá khứ → đổi "Are" thành "Were".' },
    { num: 7, sent: "Was he at the campsite last week? – No, he isn't.", wrong: "isn't", repl: ["wasn't", 'was not'], corr: "Was he at the campsite last week? – No, he wasn't.", exp: 'Câu hỏi quá khứ "Was he...?" → trả lời "No, he wasn\'t."' },
    { num: 8, sent: "I didn't my homework.", wrong: "didn't", repl: ["didn't do", 'did not do'], corr: "I didn't do my homework.", exp: 'Sau trợ động từ "didn\'t" cần động từ chính "do" → "didn\'t do".' },
    { num: 9, sent: 'Did you bought a shirt last weekend?', wrong: 'bought', repl: ['buy'], corr: 'Did you buy a shirt last weekend?', exp: 'Sau "Did" động từ phải ở dạng nguyên thể "buy".' },
    { num: 10, sent: 'She didnot call her friend 2 hours ago.', wrong: 'didnot', repl: ["didn't", 'did not'], corr: "She didn't call her friend 2 hours ago.", exp: 'Viết đúng là "didn\'t" hoặc tách 2 từ "did not", không viết liền "didnot".' },
  ].map((item) =>
    wbErrorExact({
      id: `g5-adv1-u10-g5-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.II · Ex.5',
      page: 130,
      num: item.num,
      sourceDocument: SRC,
      sentence: item.sent,
      wrongToken: item.wrong,
      replacements: item.repl,
      correctedSentence: item.corr,
      customTokens: item.customTokens,
      wrongTokenIndexOverride: item.wrongTokenIndexOverride,
      grammarPoint: 'Error Correction – Past Simple & Prepositions',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): My name is John and I live (1) ______ Sydney.', opts: ['on', 'in', 'at', 'of'], ans: 1, exp: 'Trước tên thành phố (Sydney) dùng giới từ "in".' },
    { num: 2, q: 'Blank (2): Last summer, I (2) ______ in London visiting my friends.', opts: ['were', 'am', 'is', 'was'], ans: 3, exp: '"Last summer" + chủ ngữ "I" → "was".' },
    { num: 3, q: 'Blank (3): ...swam at the swimming (3) ______.', opts: ['lake', 'pool', 'tank', 'hole'], ans: 1, exp: 'swimming pool = hồ bơi.' },
    { num: 4, q: 'Blank (4): The (4) ______ there was delicious.', opts: ['clothes', 'beaches', 'people', 'food'], ans: 3, exp: 'Động từ số ít "was" và tính từ "delicious" (ngon) → "food".' },
    { num: 5, q: 'Blank (5): ...and the local people were warm and friendly, (5) ______.', opts: ['too', 'to', 'two', 'onto'], ans: 0, exp: '"too" ở cuối câu khẳng định nghĩa là "cũng vậy".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u10-r1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'reading',
      passageId: 'g5-adv1-u10-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.III · Ex.1',
      page: 131,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and choose the correct answer for each blank.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Cloze',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.III · Reading · Ex.2 (5 True/False)
  ...[
    { num: 1, stmt: 'The school trip to the zoo happened last Friday.', isTrue: true, exp: 'Đúng: "Last Friday, our class went on an exciting school trip to the zoo."' },
    { num: 2, stmt: "The guide was unfriendly and didn't show the students around.", isTrue: false, exp: 'Sai: Hướng dẫn viên rất vui vẻ, thân thiện và dẫn cả lớp đi tham quan.' },
    { num: 3, stmt: 'The students saw lions and monkeys during the zoo trip.', isTrue: true, exp: 'Đúng: "We saw majestic lions, playful monkeys, and many other fascinating wildlife species."' },
    { num: 4, stmt: "The students had lunch in the zoo's park and ate sandwiches.", isTrue: true, exp: 'Đúng: Cả lớp ngồi ở công viên trong sở thú ăn bánh sandwich.' },
    { num: 5, stmt: 'The best part of the trip was visiting a museum.', isTrue: false, exp: 'Sai: Phần tuyệt nhất là được cho một số loài thú hiền lành ăn ("feed some of the gentle animals").' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u10-r2-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'reading',
      passageId: 'g5-adv1-u10-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.III · Ex.2',
      page: 131,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and choose True (T) or False (F).',
      statement: item.stmt,
      isTrue: item.isTrue,
      grammarPoint: 'Reading True/False',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.III · Reading · Ex.3 (5 MCQ)
  ...[
    { num: 1, q: 'What was the first activity the students did at the science centre?', opts: ['They attended a workshop.', 'They had lunch.', 'They went on a guided tour.', 'They watched a science show.'], ans: 2, exp: 'Hoạt động đầu tiên là chuyến tham quan có hướng dẫn ("began with a guided tour").' },
    { num: 2, q: 'What did the students build during the workshop?', opts: ['They built simple robots.', 'They built model rockets.', 'They built solar panels.', 'They built weather stations.'], ans: 0, exp: 'Bài đọc nêu: "everyone built simple robots from special kits."' },
    { num: 3, q: 'Where did the students eat their lunch?', opts: ['They ate at the farm.', 'They ate in the park.', "They ate in the science centre's cafeteria.", 'They ate on the bus.'], ans: 2, exp: 'Bài đọc nêu: "we sat in the science centre\'s cafeteria and enjoyed our packed lunches."' },
    { num: 4, q: 'What did the science show feature?', opts: ['The science show featured cooking demonstrations.', 'The science show featured science experiments.', 'The science show featured history lectures.', 'The science show featured art displays.'], ans: 1, exp: 'Bài đọc nêu: "an amazing science show packed with thrilling science experiments."' },
    { num: 5, q: 'How did the students feel after the trip?', opts: ['They felt bored and tired.', 'They felt inspired and curious.', 'They felt confused and lost.', 'They felt upset and disappointed.'], ans: 1, exp: 'Bài đọc nêu: "every student left feeling inspired and curious about science."' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u10-r3-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'reading',
      passageId: 'g5-adv1-u10-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.III · Ex.3',
      page: item.num === 1 ? 131 : 132,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Comprehension MCQ',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.IV · Writing · Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['holiday', 'was', 'last', 'in', 'Bangkok', 'summer.', 'I'], ans: ['I was in Bangkok last summer holiday.', 'Last summer holiday I was in Bangkok.'], exp: '"I was in Bangkok last summer holiday."' },
    { num: 2, tokens: ['beach', 'there', 'and', 'The', 'clean', 'beautiful.', 'was'], ans: ['The beach there was clean and beautiful.', 'The beach there was beautiful and clean.'], exp: '"The beach there was clean and beautiful."' },
    { num: 3, tokens: ['your', 'Where', 'winter?', 'were', 'last', 'and', 'you', 'family'], ans: ['Where were you and your family last winter?'], exp: '"Where were you and your family last winter?"' },
    { num: 4, tokens: ['Were', 'at', 'campsite', 'friendly?', 'the', 'the', 'people'], ans: ['Were the people at the campsite friendly?'], exp: '"Were the people at the campsite friendly?"' },
    { num: 5, tokens: ['in', 'countryside.', 'were', 'the', 'They'], ans: ['They were in the countryside.'], exp: '"They were in the countryside."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u10-w1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.IV · Ex.1',
      page: 132,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Reorder the words to make a complete sentence.',
      tokens: item.tokens,
      answers: item.ans,
      grammarPoint: 'Past Simple Sentence Order',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.IV · Writing · Ex.2 · Task 1 (5 Where were... Q&A via wbMultiBlank)
  ...[
    { num: 1, cues: 'Where / you / last week? – I / London.', qAns: ['Where were you last week?'], aAns: ['I was in London.'], exp: 'Where were you last week? — I was in London.' },
    { num: 2, cues: 'Where / you / last year? – I / Sydney.', qAns: ['Where were you last year?'], aAns: ['I was in Sydney.'], exp: 'Where were you last year? — I was in Sydney.' },
    { num: 3, cues: 'Where / they / last Monday? – They / Tokyo.', qAns: ['Where were they last Monday?'], aAns: ['They were in Tokyo.'], exp: 'Where were they last Monday? — They were in Tokyo.' },
    { num: 4, cues: 'Where / she / yesterday? – She / Ha Noi.', qAns: ['Where was she yesterday?'], aAns: ['She was in Ha Noi.'], exp: 'Where was she yesterday? — She was in Ha Noi.' },
    { num: 5, cues: 'Where / he / last autumn? – He / Bangkok.', qAns: ['Where was he last autumn?'], aAns: ['He was in Bangkok.'], exp: 'Where was he last autumn? — He was in Bangkok.' },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u10-w2t1-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.IV · Ex.2 (Task 1)',
      page: 133,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete "Where was/were...?" question and answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Where was/were + S + past time?',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.IV · Writing · Ex.2 · Task 2 (5 Were/Was... Yes/No via wbMultiBlank)
  ...[
    { num: 1, cues: 'you / beach / last summer? – No', qAns: ['Were you on the beach last summer?', 'Were you at the beach last summer?'], aAns: ["No, I wasn't.", 'No, I was not.'], exp: "Were you on the beach last summer? — No, I wasn't." },
    { num: 2, cues: 'she / campsite / last weekend? – Yes', qAns: ['Was she at the campsite last weekend?'], aAns: ['Yes, she was.'], exp: 'Was she at the campsite last weekend? — Yes, she was.' },
    { num: 3, cues: 'they / countryside / yesterday? – No', qAns: ['Were they in the countryside yesterday?'], aAns: ["No, they weren't.", 'No, they were not.'], exp: "Were they in the countryside yesterday? — No, they weren't." },
    { num: 4, cues: 'you / Da Nang / last month? – Yes', qAns: ['Were you in Da Nang last month?'], aAns: ['Yes, I was.'], exp: 'Were you in Da Nang last month? — Yes, I was.' },
    { num: 5, cues: 'he / mountains / last spring? – No', qAns: ['Was he in the mountains last spring?'], aAns: ["No, he wasn't.", 'No, he was not.'], exp: "Was he in the mountains last spring? — No, he wasn't." },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u10-w2t2-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.IV · Ex.2 (Task 2)',
      page: item.num <= 3 ? 133 : 134,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete Yes/No question with "Was/Were" and a short answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Was/Were + S + place + past time?',
      explanationVi: item.exp,
    })
  ),

  // Unit 10 · Part 2.IV · Writing · Ex.2 · Task 3 (5 How was/were... via wbMultiBlank)
  ...[
    { num: 1, cues: 'How / zoo / last weekend? – It / great.', qAns: ['How was the zoo last weekend?'], aAns: ['It was great.'], exp: 'How was the zoo last weekend? — It was great.' },
    { num: 2, cues: 'How / Ha Long Bay / last summer holiday? – It / amazing.', qAns: ['How was Ha Long Bay last summer holiday?'], aAns: ['It was amazing.'], exp: 'How was Ha Long Bay last summer holiday? — It was amazing.' },
    { num: 3, cues: 'How / Bangkok / last summer holiday? – It / busy / hot.', qAns: ['How was Bangkok last summer holiday?'], aAns: ['It was busy and hot.', 'It was hot and busy.'], exp: 'How was Bangkok last summer holiday? — It was busy and hot.' },
    { num: 4, cues: 'How / people / Ha Noi / last summer holiday? – They / friendly / helpful.', qAns: ['How were the people in Ha Noi last summer holiday?'], aAns: ['They were friendly and helpful.', 'They were helpful and friendly.'], exp: 'How were the people in Ha Noi last summer holiday? — They were friendly and helpful.' },
    { num: 5, cues: 'How / food / Nha Trang / last summer holiday? – It / delicious.', qAns: ['How was the food in Nha Trang last summer holiday?'], aAns: ['It was delicious.'], exp: 'How was the food in Nha Trang last summer holiday? — It was delicious.' },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u10-w2t3-${item.num}`,
      unitId: 'g5-unit-10',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 10 · Part 2.IV · Ex.2 (Task 3)',
      page: 134,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete "How was/were...?" question and answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'How was/were + N + past time?',
      explanationVi: item.exp,
    })
  ),
];

export const G5_ADV_HK1_U9_U10_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
