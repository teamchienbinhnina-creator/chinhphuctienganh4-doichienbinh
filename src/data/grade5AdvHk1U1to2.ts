import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_ADV_HK1_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbError,
  wbFillBlank,
  wbFillLetters,
  wbMatch,
  wbMcq,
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
  // Unit 1 Passages
  wbPassage({
    id: 'g5-adv1-u1-p1',
    title: 'Unit 1 (Bổ trợ & Nâng cao) – Reading Ex.1: A Weekend in the Countryside',
    page: 16,
    sourceDocument: SRC,
    imageAsset: 'scene-countryside',
    content:
      "Last weekend, my close friend and I went to the countryside. We (0) visited my uncle's farm. I had been there many times before, but this (1) ______ the first visit for my friend, so he was really excited. At last, the morning (2) ______. The sky was clear and bright. We woke up early because we (3) ______ to set off right after breakfast. We travelled there by bus and arrived at noon. After a big lunch, we (4) ______ several hours exploring the quiet village and (5) ______ along the forest paths to look for birds' nests.",
  }),
  wbPassage({
    id: 'g5-adv1-u1-p2',
    title: 'Unit 1 (Bổ trợ & Nâng cao) – Reading Ex.2: Discovering Viet Nam',
    page: 17,
    sourceDocument: SRC,
    imageAsset: 'wb-flag-vietnam',
    content:
      'Viet Nam is a beautiful nation located in Southeast Asia, covering about 329,566 square kilometres. Ha Noi is the capital city, while Ho Chi Minh City is the biggest city in the country. Today, Viet Nam has a population of around 90 million people and a proud history and rich cultural heritage. It is an active member of ASEAN as well as international groups like APEC and WTO.\nViet Nam is well-known for exporting rice, coffee, and fresh agricultural products. Travellers from around the world love visiting its famous landmarks and UNESCO World Heritage Sites, including Ha Long Bay, Phong Nha Cave, Hoi An Ancient Town, and My Son Sanctuary.',
  }),
  wbPassage({
    id: 'g5-adv1-u1-p3',
    title: 'Unit 1 (Bổ trợ & Nâng cao) – Reading Ex.3: All About Lan',
    page: 17,
    sourceDocument: SRC,
    imageAsset: 'wb-students',
    content:
      'Hi everyone! My name is Lan, and I am a primary school student. I love discovering new ideas every day. My favourite subjects are Maths and Science, and I also like reading exciting adventure storybooks. At school, I enjoy joining fun activities such as sports, drawing, and music. Playing football with my friends and sketching are my top hobbies. On weekends, I go on nature walks with my family to watch birds and plants, and in my spare time I help my parents cook and water the garden. I strongly believe learning is fun and exciting, and I always try to be kind and helpful.',
  }),

  // Unit 2 Passages
  wbPassage({
    id: 'g5-adv1-u2-p1',
    title: 'Unit 2 (Bổ trợ & Nâng cao) – Reading Ex.1: A Super-Fast Charging Smartphone',
    page: 30,
    sourceDocument: SRC,
    imageAsset: 'wb-computerroom',
    content:
      'The tech brand Realme introduced a smart new phone called the GT3. It stands out (1) ______ it comes with an amazing battery.\nThe phone can fully charge (2) ______ only nine minutes, making it the quickest-charging phone in (3) ______ world. In just 80 seconds, the battery reaches 20%. Even a short 30-second charge gives you two hours of talk time, over three hours of music, or one whole TV show.\nThe maker also promises that after 1,600 charge cycles, the battery still holds 80% of its power. With its sleek (4) ______ and helpful tools, it feels truly different (5) ______ ordinary smartphones.',
  }),
  wbPassage({
    id: 'g5-adv1-u2-p2',
    title: 'Unit 2 (Bổ trợ & Nâng cao) – Reading Ex.2: A Morning TV Presenter’s Day',
    page: 31,
    sourceDocument: SRC,
    imageAsset: 'wb-morning',
    content:
      'My workday begins while the city is still asleep. From Monday to Friday, I wake up at half past three, take a quick shower, and drink a warm cup of coffee. A car picks me up at ten past four so I reach the TV studio around five o’clock. My live show, Good Morning Britain, runs from seven o’clock to nine o’clock. After finishing at the studio at a quarter past ten, I go shopping and meet up with my friends before heading home at three o’clock. A helper assists me with cleaning and ironing while I read the news and prepare notes.\nMy husband arrives home at half past five, and I make dinner for both of us. On weekday evenings, we stay indoors and watch television because I go to bed at half past eight and fall asleep by nine.\nOn weekends, I sleep in until ten o’clock. In the evening, we love meeting friends or going to the cinema before my early Monday routine begins again.',
  }),
  wbPassage({
    id: 'g5-adv1-u2-p3',
    title: 'Unit 2 (Bổ trợ & Nâng cao) – Reading Ex.3: Smart Homes of the Future',
    page: 32,
    sourceDocument: SRC,
    imageAsset: 'wb-building',
    content:
      'In the future, families will live in wonderful high-tech homes. Our houses will create clean electricity from sunshine and wind. We will not need traditional cookers, dishwashers, or washing machines because clever robots will take care of cooking dinner, washing clothes, and helping look after children. Instead of bulky computers, smart remote devices will let us browse the Internet, check messages, and order groceries right from bed.\nWe will not need big TVs or CD players either, because smartwatches will play songs, take photos, and show the time. Eco-friendly cars will run on energy from air, water, and plants rather than petrol, keeping the sky clean and fresh for everyone.',
  }),
];

export const G5_ADV_HK1_U1_U2_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 1: ALL ABOUT ME! (Tập 1, tr. 5–19)
  // =========================================================================

  // PART 1. PHONETICS — Ex.1 (10 MCQ)
  ...[
    { num: 1, q: 'Which word has the stress on the first syllable?', opts: ['Balloon', 'Children', 'Boutique', 'Disease'], ans: 1, exp: "children /ˈtʃɪldrən/ nhấn âm 1; balloon, boutique, disease đều nhấn âm 2." },
    { num: 2, q: 'Which word has the stress on the second syllable?', opts: ['Tennis', 'Dolphin', 'Bamboo', 'Children'], ans: 2, exp: "bamboo /bæmˈbuː/ là ngoại lệ danh từ 2 âm tiết nhấn âm 2; tennis, dolphin, children nhấn âm 1." },
    { num: 3, q: 'Which word has the stress on the first syllable?', opts: ['Canoe', 'Giraffe', 'Machine', 'Tennis'], ans: 3, exp: "tennis /ˈtenɪs/ nhấn âm 1; canoe, giraffe, machine nhấn âm 2." },
    { num: 4, q: 'Which word has the stress on the second syllable?', opts: ['Dolphin', 'Balloon', 'Children', 'Tennis'], ans: 1, exp: "balloon /bəˈluːn/ nhấn âm 2 vì âm hai chứa nguyên âm dài /uː/." },
    { num: 5, q: 'Which word has the stress on the first syllable?', opts: ['Bamboo', 'Hotel', 'Noodles', 'Disease'], ans: 2, exp: "noodles /ˈnuːdlz/ nhấn âm 1; bamboo, hotel, disease nhấn âm 2." },
    { num: 6, q: 'Which word has the stress on the second syllable?', opts: ['Children', 'Dolphin', 'Dessert', 'Tennis'], ans: 2, exp: "dessert /dɪˈzɜːt/ nhấn âm 2; các từ còn lại nhấn âm 1." },
    { num: 7, q: 'Which word has the stress on the second syllable?', opts: ['Mistake', 'Children', 'Dolphin', 'Tennis'], ans: 0, exp: "mistake /mɪˈsteɪk/ nhấn âm 2; children, dolphin, tennis nhấn âm 1." },
    { num: 8, q: 'Which word has the stress on the first syllable?', opts: ['Machine', 'Giraffe', 'Winter', 'Balloon'], ans: 2, exp: "winter /ˈwɪntə(r)/ nhấn âm 1; machine, giraffe, balloon nhấn âm 2." },
    { num: 9, q: 'Which word has the stress on the first syllable?', opts: ['Boutique', 'Canoe', 'Teacher', 'Hotel'], ans: 2, exp: "teacher /ˈtiːtʃə(r)/ nhấn âm 1; boutique, canoe, hotel nhấn âm 2." },
    { num: 10, q: 'Which word has the stress on the second syllable?', opts: ['Children', 'Tennis', 'Disease', 'Dolphin'], ans: 2, exp: "disease /dɪˈziːz/ nhấn âm 2; children, tennis, dolphin nhấn âm 1." },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u1-ph1-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 1 · Ex.1',
      page: 9,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer about word stress.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress: Two-syllable Nouns',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.2 (5 MCQ different stress)
  ...[
    { num: 1, opts: ['children', 'summer', 'birthday', 'hotel'], ans: 3, exp: "hotel /həʊˈtel/ nhấn âm 2; children, summer, birthday nhấn âm 1." },
    { num: 2, opts: ['city', 'centre', 'canoe', 'table'], ans: 2, exp: "canoe /kəˈnuː/ nhấn âm 2; city, centre, table nhấn âm 1." },
    { num: 3, opts: ['balloon', 'colour', 'sandwich', 'dolphin'], ans: 0, exp: "balloon /bəˈluːn/ nhấn âm 2; colour, sandwich, dolphin nhấn âm 1." },
    { num: 4, opts: ['panda', 'machine', 'football', 'subject'], ans: 1, exp: "machine /məˈʃiːn/ nhấn âm 2; panda, football, subject nhấn âm 1." },
    { num: 5, opts: ['disease', 'baseball', 'chicken', 'tennis'], ans: 0, exp: "disease /dɪˈziːz/ nhấn âm 2; baseball, chicken, tennis nhấn âm 1." },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u1-ph2-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 1 · Ex.2',
      page: item.num <= 3 ? 9 : 10,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the word with a different stress pattern from the others.',
      questionText: 'Choose the word with a different stress pattern:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress: Two-syllable Nouns',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.3 (10 IPA-to-word writing)
  ...[
    { num: 1, ipa: '/ˈænɪml/', ans: ['animal'], vi: 'động vật' },
    { num: 2, ipa: '/ˈkʌlə(r)/', ans: ['colour', 'color'], vi: 'màu sắc' },
    { num: 3, ipa: '/dɑːns/', ans: ['dance'], vi: 'nhảy, múa' },
    { num: 4, ipa: '/ˈstjuːdənt/', ans: ['student'], vi: 'học sinh' },
    { num: 5, ipa: '/dʒʌmp/', ans: ['jump'], vi: 'bật nhảy' },
    { num: 6, ipa: '/θɪŋ/', ans: ['thing'], vi: 'đồ vật' },
    { num: 7, ipa: '/tel/', ans: ['tell'], vi: 'kể, nói' },
    { num: 8, ipa: '/ɡreɪd/', ans: ['grade'], vi: 'khối lớp, điểm số' },
    { num: 9, ipa: '/ˈriːəli/', ans: ['really'], vi: 'thực sự' },
    { num: 10, ipa: '/lɪv/', ans: ['live'], vi: 'sinh sống' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-ph3-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 1 · Ex.3',
      page: 10,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Phonetic transcription: ${item.ipa} → ______`,
      answers: item.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `Phiên âm ${item.ipa} là từ "${item.ans[0]}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.1 (12 picture fill-missing-letters)
  ...[
    { num: 1, tpl: 'C___T__S___', ans: 'COUNTRYSIDE', img: 'scene-countryside', vi: 'miền quê' },
    { num: 2, tpl: 'S_____', ans: 'SPORTS', img: 'wb-sports', vi: 'thể thao' },
    { num: 3, tpl: 'S___W___', ans: 'SANDWICH', img: '/assets/g5-adv-hk1/u1-sandwich.svg', vi: 'bánh mì kẹp' },
    { num: 4, tpl: '___P', ans: 'JUMP', img: '/assets/g5-adv-hk1/u1-jump.svg', vi: 'nhảy' },
    { num: 5, tpl: '__O', ans: 'ZOO', img: 'scene-zoo', vi: 'sở thú' },
    { num: 6, tpl: 'P___', ans: 'PARK', img: 'wb-scene-u20-park', vi: 'công viên' },
    { num: 7, tpl: 'D____', ans: 'DANCE', img: 'wb-act-dance', vi: 'nhảy múa' },
    { num: 8, tpl: 'D______', ans: 'DOLPHIN', img: 'wb-dolphin', vi: 'cá heo' },
    { num: 9, tpl: '_I__', ans: 'CITY', img: 'wb-city', vi: 'thành phố' },
    { num: 10, tpl: 'G______', ans: 'GIRAFFE', img: 'wb-giraffe', vi: 'hươu cao cổ' },
    { num: 11, tpl: 'B_________', ans: 'BASKETBALL', img: 'wb-basketball', vi: 'bóng rổ' },
    { num: 12, tpl: 'A______', ans: 'ANIMALS', img: '/assets/g5-adv-hk1/u1-animals.svg', vi: 'các loài động vật' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u1-v1-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.I · Ex.1',
      page: item.num <= 6 ? 10 : 11,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the word shown in the picture:`,
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Từ đúng là "${item.ans.toLowerCase()}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.2 (10 picture write sport names)
  ...[
    { num: 1, ans: ['table tennis', 'ping-pong', 'ping pong'], img: '/assets/g5-adv-hk1/u1-table-tennis.svg', vi: 'bóng bàn' },
    { num: 2, ans: ['badminton'], img: 'wb-badminton', vi: 'cầu lông' },
    { num: 3, ans: ['basketball'], img: 'wb-basketball', vi: 'bóng rổ' },
    { num: 4, ans: ['tennis'], img: 'wb-tennis', vi: 'quần vợt' },
    { num: 5, ans: ['soccer', 'football'], img: 'wb-football', vi: 'bóng đá' },
    { num: 6, ans: ['volleyball'], img: 'wb-volleyball', vi: 'bóng chuyền' },
    { num: 7, ans: ['golf'], img: '/assets/g5-adv-hk1/u1-golf.svg', vi: 'đánh gôn' },
    { num: 8, ans: ['baseball'], img: '/assets/g5-adv-hk1/u1-baseball.svg', vi: 'bóng chày' },
    { num: 9, ans: ['rugby', 'american football'], img: '/assets/g5-adv-hk1/u1-rugby.svg', vi: 'bóng bầu dục' },
    { num: 10, ans: ['weightlifting', 'weight lifting'], img: '/assets/g5-adv-hk1/u1-weightlifting.svg', vi: 'cử tạ' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-v2-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.I · Ex.2',
      page: item.num <= 3 ? 11 : 12,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and write the name of the sport.',
      questionText: 'What sport is shown in the picture?',
      answers: item.ans,
      grammarPoint: 'Vocabulary: Sports',
      explanationVi: `Môn thể thao trong hình là "${item.ans[0]}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.3 (10 matching word <-> definition)
  wbMatch({
    id: 'g5-adv1-u1-v3-1',
    unitId: 'g5-unit-1',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.I · Ex.3',
    page: 13,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word or phrase on the left with its meaning on the right.',
    questionText: 'Match the words with their English definitions:',
    pairs: [
      { leftText: '1. nice', rightLetter: 'D', rightText: 'Pleasing, agreeable, or pleasant.' },
      { leftText: '2. class', rightLetter: 'F', rightText: 'A group of students who meet regularly to be taught a subject.' },
      { leftText: '3. tell', rightLetter: 'A', rightText: 'To communicate information to someone by speaking or writing.' },
      { leftText: '4. live', rightLetter: 'B', rightText: 'To be alive; to exist.' },
      { leftText: '5. grade', rightLetter: 'J', rightText: "A level of study or a mark indicating the quality of a student's work." },
      { leftText: '6. where', rightLetter: 'C', rightText: 'A question word used to ask about a place or location.' },
      { leftText: '7. favourite', rightLetter: 'H', rightText: 'Preferred above all others; liked the most.' },
      { leftText: '8. colour', rightLetter: 'E', rightText: 'The property of objects as perceived by the eye, based on how they reflect or emit light.' },
      { leftText: '9. sports centre', rightLetter: 'G', rightText: 'A facility designed for physical activities and sports.' },
      { leftText: '10. sure', rightLetter: 'I', rightText: 'Confident in what one thinks or knows; having no doubt.' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 1)',
    explanationVi: 'Đáp án: 1-D, 2-F, 3-A, 4-B, 5-J, 6-C, 7-H, 8-E, 9-G, 10-I.',
  }),

  // PART 2.I VOCABULARY — Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['meet', 'tell', 'live', 'sport'], ans: 3, exp: 'sport là danh từ (thể thao); meet, tell, live đều là động từ.' },
    { num: 2, opts: ['yourself', 'you', 'she', 'it'], ans: 0, exp: 'yourself là đại từ phản thân; you, she, it là đại từ nhân xưng chủ ngữ.' },
    { num: 3, opts: ['favourite', 'nice', 'happy', 'about'], ans: 3, exp: 'about là giới từ; favourite, nice, happy đều là tính từ.' },
    { num: 4, opts: ['class', 'the', 'grade', 'level'], ans: 1, exp: 'the là mạo từ; class, grade, level là danh từ.' },
    { num: 5, opts: ['boring', 'playing', 'skipping', 'jumping'], ans: 0, exp: 'boring là tính từ (nhàm chán); playing, skipping, jumping là V-ing chỉ hoạt động.' },
    { num: 6, opts: ['dolphin', 'jellyfish', 'cheetah', 'crab'], ans: 2, exp: 'cheetah (báo săn) sống trên cạn; dolphin, jellyfish, crab là động vật biển.' },
    { num: 7, opts: ['countryside', 'city', 'mountain', 'grade'], ans: 3, exp: 'grade (khối lớp/điểm) không phải địa điểm; countryside, city, mountain là nơi chốn.' },
    { num: 8, opts: ['sandwich', 'lemonade', 'hotdog', 'spinach'], ans: 1, exp: 'lemonade là đồ uống; sandwich, hotdog, spinach là đồ ăn.' },
    { num: 9, opts: ['beautifully', 'slowly', 'friendly', 'quietly'], ans: 2, exp: 'friendly là tính từ (thân thiện); beautifully, slowly, quietly là trạng từ chỉ cách thức.' },
    { num: 10, opts: ['he', 'her', 'my', 'your'], ans: 0, exp: 'he là đại từ nhân xưng chủ ngữ; her, my, your là tính từ sở hữu.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u1-v4-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.I · Ex.4',
      page: 13,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the odd one out.',
      questionText: 'Choose the odd one out:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Odd One Out',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.1 (10 fill pronouns)
  ...[
    { num: 1, q: 'This is ______ book. He really likes it.', ans: ['his'], exp: 'Chủ ngữ câu sau là "He" nên dùng tính từ sở hữu "his" trước danh từ "book".' },
    { num: 2, q: 'She forgot ______ keys at home.', ans: ['her'], exp: 'Chủ ngữ là "She" nên dùng tính từ sở hữu "her" trước "keys".' },
    { num: 3, q: 'The cat licked ______ paw.', ans: ['its'], exp: '"The cat" là động vật số ít nên dùng tính từ sở hữu "its".' },
    { num: 4, q: '______ is going to the store. He wants to buy vegetables.', ans: ['He'], exp: 'Câu sau nhắc tới "He" nên đại từ chủ ngữ là "He".' },
    { num: 5, q: '______ car is parked outside. The car belongs to them.', ans: ['Their'], exp: 'Xe thuộc về "them" nên dùng tính từ sở hữu "Their".' },
    { num: 6, q: '______ are invited to the party. They are looking forward to seeing you there.', ans: ['You'], exp: 'Câu sau có "seeing you" nên đại từ chủ ngữ đi với "are" là "You".' },
    { num: 7, q: 'Take care of ______, Anna.', ans: ['yourself'], exp: 'Lời nhắn trực tiếp cho Anna (ngôi 2 số ít) nên dùng đại từ phản thân "yourself".' },
    { num: 8, q: 'This house is ______. It belongs to my sister and me.', ans: ['ours'], exp: '"my sister and me" = we → đại từ sở hữu đứng độc lập là "ours".' },
    { num: 9, q: '______ favourite colour is blue, so I like to wear blue clothing.', ans: ['My'], exp: 'Vế sau có chủ ngữ "I" nên dùng tính từ sở hữu "My".' },
    { num: 10, q: '______ are planning a trip next month. Cat Ba Island is our destination.', ans: ['We'], exp: 'Vế sau có "our destination" nên đại từ chủ ngữ là "We".' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-g1-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.1',
      page: 14,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with a suitable pronoun or possessive adjective.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Pronouns & Possessives',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.2 (10 verb "be" present simple)
  ...[
    { num: 1, q: 'I ______ a student.', base: 'be', ans: ['am', "'m"], exp: 'I đi với "am".' },
    { num: 2, q: 'She ______ my best friend.', base: 'be', ans: ['is', "'s"], exp: 'She (ngôi 3 số ít) đi với "is".' },
    { num: 3, q: 'They ______ playing soccer in the park.', base: 'not be', ans: ['are not', "aren't"], exp: 'They đi với "are not / aren\'t".' },
    { num: 4, q: 'He ______ very good at maths.', base: 'be', ans: ['is', "'s"], exp: 'He đi với "is".' },
    { num: 5, q: 'We ______ going to the museum tomorrow.', base: 'be', ans: ['are', "'re"], exp: 'We đi với "are".' },
    { num: 6, q: '______ the book on the table?', base: 'be', ans: ['Is'], exp: '"the book" là danh từ số ít nên câu hỏi bắt đầu bằng "Is".' },
    { num: 7, q: 'You ______ welcome to join us.', base: 'be', ans: ['are', "'re"], exp: 'You đi với "are".' },
    { num: 8, q: '______ the children excited about the trip?', base: 'be', ans: ['Are'], exp: '"the children" là danh từ số nhiều nên dùng "Are".' },
    { num: 9, q: 'My favourite colour ______ blue.', base: 'be', ans: ['is'], exp: '"My favourite colour" là số ít nên dùng "is".' },
    { num: 10, q: 'I ______ feeling happy today.', base: 'be', ans: ['am', "'m"], exp: 'I đi với "am".' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u1-g2-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.2',
      page: 14,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with the correct form of the verb "be" in the present simple tense.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'To Be (Present Simple)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.3 (10 matching Q&A)
  wbMatch({
    id: 'g5-adv1-u1-g3-1',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.3',
    page: 14,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each question or greeting with the correct response.',
    questionText: 'Match the sentences in column A with column B:',
    pairs: [
      { leftText: '1. How are you?', rightLetter: 'D', rightText: 'I am fine, thank you. And you?' },
      { leftText: '2. Where are you going?', rightLetter: 'A', rightText: 'I am going to the supermarket to buy some groceries.' },
      { leftText: "3. What's your favourite food?", rightLetter: 'B', rightText: 'My favourite food is sushi.' },
      { leftText: '4. Where were you yesterday?', rightLetter: 'J', rightText: 'Yesterday, I was at the library studying for my exams.' },
      { leftText: '5. Do you like pizza?', rightLetter: 'F', rightText: "Yes, I love pizza! It's one of my favourite foods." },
      { leftText: "6. What's your favourite animal?", rightLetter: 'G', rightText: 'My favourite animal is a dog.' },
      { leftText: '7. Can you tell me about yourself?', rightLetter: 'C', rightText: "Sure. My name's Ba." },
      { leftText: '8. Where do you live?', rightLetter: 'E', rightText: 'I live in Ha Noi, Viet Nam.' },
      { leftText: '9. Nice to meet you, Lan.', rightLetter: 'I', rightText: 'Nice to meet you, too.' },
      { leftText: '10. Why do you like dolphins?', rightLetter: 'H', rightText: 'Because they jump and dance beautifully.' },
    ],
    grammarPoint: 'Communication & Sentence Matching',
    explanationVi: 'Đáp án: 1-D, 2-A, 3-B, 4-J, 5-F, 6-G, 7-C, 8-E, 9-I, 10-H.',
  }),

  // PART 2.II GRAMMAR — Ex.4 (10 MCQ)
  ...[
    { num: 1, q: 'Can you tell me about ______, David?', opts: ['himself', 'yourself', 'herself', 'themselves'], ans: 1, exp: 'Hỏi trực tiếp David → dùng đại từ phản thân "yourself".' },
    { num: 2, q: '______ to meet you.', opts: ['Nine', 'Nice', 'Night', 'Ninth'], ans: 1, exp: 'Cụm chào hỏi quen thuộc: "Nice to meet you."' },
    { num: 3, q: '______ is your favourite sport?', opts: ['What', 'Which', 'Where', 'When'], ans: 0, exp: 'Hỏi sở thích dùng "What is your favourite...?"' },
    { num: 4, q: "I want to play basketball. I'm going to the ______.", opts: ['supermarket', 'cinema', 'sports centre', 'grocery store'], ans: 2, exp: 'Chơi bóng rổ ở trung tâm thể thao (sports centre).' },
    { num: 5, q: 'Where ______ you yesterday?', opts: ['are', 'is', 'were', 'was'], ans: 2, exp: '"yesterday" là quá khứ, chủ ngữ "you" đi với "were".' },
    { num: 6, q: '______ you like a sandwich?', opts: ['Do', 'Does', 'Can', 'Could'], ans: 0, exp: 'Chủ ngữ "you" dùng trợ động từ "Do" ở thì hiện tại đơn.' },
    { num: 7, q: 'Let ______ tell you a little bit about myself.', opts: ['I', 'me', 'my', 'myself'], ans: 1, exp: 'Sau động từ "Let" dùng tân ngữ "me" (Let me + V).' },
    { num: 8, q: "I'm a big fan ______ chips.", opts: ['for', 'of', 'with', 'from'], ans: 1, exp: 'Cụm từ: "be a big fan of sth" (rất thích cái gì).' },
    { num: 9, q: 'What ______ your favourite things?', opts: ['is', 'are', 'be', 'am'], ans: 1, exp: '"things" là danh từ số nhiều nên dùng "are".' },
    { num: 10, q: 'I ______ in the countryside.', opts: ['tell', 'live', 'go', 'play'], ans: 1, exp: 'Cấu trúc: "live in the countryside" (sống ở miền quê).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u1-g4-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.4',
      page: item.num <= 8 ? 15 : 16,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 1 Grammar Practice',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.5 (10 Error Correction)
  wbErrorExact({
    id: 'g5-adv1-u1-g5-1',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Can you tell me about yours?',
    wrongToken: 'yours?',
    replacements: ['yourself', 'yourself?'],
    correctedSentence: 'Can you tell me about yourself?',
    explanationVi: 'Mẫu câu giới thiệu bản thân là "Can you tell me about yourself?" (dùng đại từ phản thân yourself).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-2',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 2,
    sourceDocument: SRC,
    sentence: "I'm in grade ninth.",
    wrongToken: 'ninth.',
    replacements: ['nine', 'nine.', '9'],
    correctedSentence: "I'm in grade nine.",
    explanationVi: 'Sau "grade" ta dùng số đếm: "grade nine" (hoặc "ninth grade").',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-3',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 3,
    sourceDocument: SRC,
    sentence: "I'm going to an cinema.",
    wrongToken: 'an',
    replacements: ['the', 'a'],
    correctedSentence: "I'm going to the cinema.",
    explanationVi: '"cinema" bắt đầu bằng phụ âm và đi với cụm "go to the cinema" (sửa an → the).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-4',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 4,
    sourceDocument: SRC,
    sentence: "What's you favourite animal?",
    wrongToken: 'you',
    replacements: ['your'],
    correctedSentence: "What's your favourite animal?",
    explanationVi: 'Trước cụm danh từ "favourite animal" phải dùng tính từ sở hữu "your".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-5',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 5,
    sourceDocument: SRC,
    sentence: 'What your nationality?',
    wrongToken: 'What',
    replacements: ["What's", 'What is'],
    correctedSentence: "What's your nationality?",
    explanationVi: 'Câu thiếu động từ "to be" → sửa "What" thành "What\'s" (What is).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-6',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 6,
    sourceDocument: SRC,
    sentence: "Who's that? - It is my friend new.",
    customTokens: ["Who's", 'that?', '-', 'It', 'is', 'my', 'friend new.'],
    wrongToken: 'friend new.',
    wrongTokenIndexOverride: 6,
    replacements: ['new friend', 'new friend.'],
    correctedSentence: "Who's that? - It is my new friend.",
    explanationVi: 'Trong tiếng Anh, tính từ đứng trước danh từ → "new friend" (không phải friend new).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-7',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 7,
    sourceDocument: SRC,
    sentence: 'Where is Trang and Linh from?',
    wrongToken: 'is',
    replacements: ['are'],
    correctedSentence: 'Where are Trang and Linh from?',
    explanationVi: '"Trang and Linh" là chủ ngữ số nhiều (2 người) nên dùng "are".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-8',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 8,
    sourceDocument: SRC,
    sentence: 'Where was you yesterday?',
    wrongToken: 'was',
    replacements: ['were'],
    correctedSentence: 'Where were you yesterday?',
    explanationVi: 'Chủ ngữ "you" ở thì quá khứ đơn luôn đi với "were".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-9',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Why does you like it?',
    wrongToken: 'does',
    replacements: ['do'],
    correctedSentence: 'Why do you like it?',
    explanationVi: 'Chủ ngữ "you" dùng trợ động từ "do", không dùng "does".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u1-g5-10',
    unitId: 'g5-unit-1',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.II · Ex.5',
    page: 16,
    num: 10,
    sourceDocument: SRC,
    sentence: "A: Where are they from? - B: They're from German.",
    wrongToken: 'German.',
    replacements: ['Germany', 'Germany.'],
    correctedSentence: "A: Where are they from? - B: They're from Germany.",
    explanationVi: 'Sau "from" là tên quốc gia "Germany" (nước Đức); còn "German" là quốc tịch (người Đức).',
  }),

  // PART 2.III READING — Ex.1 (5 cloze word-bank, passage g5-adv1-u1-p1)
  ...[
    { num: 1, q: 'Blank (1): "...but this (1) ______ the first visit for my friend..."', ans: ['was'], exp: 'Chủ ngữ "this" ở thì quá khứ đơn dùng "was".' },
    { num: 2, q: 'Blank (2): "At last, the morning (2) ______."', ans: ['came'], exp: 'Cụm "the morning came" (buổi sáng ấy đã đến).' },
    { num: 3, q: 'Blank (3): "We woke up early because we (3) ______ to set off right after breakfast."', ans: ['wanted'], exp: '"wanted to + V" diễn tả mong muốn trong quá khứ.' },
    { num: 4, q: 'Blank (4): "After a big lunch, we (4) ______ several hours exploring the quiet village..."', ans: ['spent'], exp: 'Cấu trúc "spend + thời gian + V-ing" → quá khứ là "spent".' },
    { num: 5, q: 'Blank (5): "...and (5) ______ along the forest paths to look for birds\' nests."', ans: ['walked'], exp: '"walked along the forest paths" (đi bộ dọc theo lối mòn trong rừng).' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u1-r1-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'reading',
      passageId: 'g5-adv1-u1-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.III · Ex.1',
      page: 16,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and choose the correct word from the word bank for each blank.',
      questionText: item.q,
      wordBank: ['wanted', 'was', 'came', 'spent', 'walked'],
      answers: item.ans,
      grammarPoint: 'Reading Cloze (Past Simple)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.2 (5 T/F, passage g5-adv1-u1-p2)
  ...[
    { num: 1, s: 'Viet Nam is located in Southwest Asia.', t: false, exp: 'Sai (False) – Đoạn văn ghi Việt Nam nằm ở Đông Nam Á (Southeast Asia), không phải Tây Nam Á.' },
    { num: 2, s: 'Ho Chi Minh City is the capital of Viet Nam.', t: false, exp: 'Sai (False) – Hà Nội mới là thủ đô của Việt Nam (Ha Noi is the capital city).' },
    { num: 3, s: 'Viet Nam is a member of ASEAN.', t: true, exp: 'Đúng (True) – Việt Nam là thành viên tích cực của ASEAN.' },
    { num: 4, s: 'The population of Viet Nam is about 90 million.', t: true, exp: 'Đúng (True) – Đoạn văn nêu dân số Việt Nam khoảng 90 triệu người.' },
    { num: 5, s: 'Ha Long Bay is one of the World Heritage Sites in Viet Nam.', t: true, exp: 'Đúng (True) – Vịnh Hạ Long được liệt kê trong các Di sản Thế giới UNESCO tại Việt Nam.' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u1-r2-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'reading',
      passageId: 'g5-adv1-u1-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.III · Ex.2',
      page: 17,
      num: item.num,
      sourceDocument: SRC,
      statement: item.s,
      isTrue: item.t,
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.3 (5 Q&A, passage g5-adv1-u1-p3)
  ...[
    { num: 1, q: "What's her name?", ans: ['Her name is Lan.', 'Lan', 'Her name is Lan'], exp: 'Đoạn văn mở đầu: "My name is Lan."' },
    { num: 2, q: 'What are her favourite subjects?', ans: ['Her favourite subjects are Maths and Science.', 'Maths and Science.', 'Maths and Science', 'Her favourite subjects are maths and science.'], exp: 'Môn học yêu thích của Lan là Toán và Khoa học (Maths and Science).' },
    { num: 3, q: 'What does she do?', ans: ['She is a primary school student.', "She's a primary school student.", 'A primary school student.'], exp: 'Lan là một học sinh tiểu học (a primary school student).' },
    { num: 4, q: 'At school, what does she like to do?', ans: ['At school, she likes to join activities like sports, drawing, and music.', 'She likes to join activities like sports, drawing, and music.', 'She enjoys joining fun activities such as sports, drawing, and music.'], exp: 'Ở trường, Lan thích tham gia các hoạt động như thể thao, vẽ và âm nhạc.' },
    { num: 5, q: 'Does she believe learning is fun and exciting?', ans: ['Yes, she does.', 'Yes.'], exp: 'Đoạn văn nêu: "I strongly believe learning is fun and exciting."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-r3-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'reading',
      passageId: 'g5-adv1-u1-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.III · Ex.3',
      page: item.num <= 3 ? 17 : 18,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and answer the question.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Reading Comprehension Q&A',
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['My', 'is', 'name', 'Anna,', 'I', 'and', 'am', 'years', 'ten', 'old.'], answers: ['My name is Anna, and I am ten years old.'], exp: 'Cấu trúc giới thiệu tên và tuổi: "My name is Anna, and I am ten years old."' },
    { num: 2, tokens: ['I', 'a', 'big', 'little', 'city', 'in', 'with', 'live', 'my', 'and', 'parents', 'my', 'brother.'], answers: ['I live in a big city with my parents and my little brother.'], exp: 'Sắp xếp đúng: "I live in a big city with my parents and my little brother."' },
    { num: 3, tokens: ['My', 'colour', 'favourite', 'is', 'because', 'reminds', 'it', 'me', 'the', 'of', 'ocean', 'blue.'], answers: ['My favourite colour is blue because it reminds me of the ocean.'], exp: 'Sắp xếp đúng: "My favourite colour is blue because it reminds me of the ocean."' },
    { num: 4, tokens: ['I', 'to', 'play', 'love', 'soccer', 'friends', 'with', 'after', 'my', 'school.'], answers: ['I love to play soccer with my friends after school.'], exp: 'Sắp xếp đúng: "I love to play soccer with my friends after school."' },
    { num: 5, tokens: ['My', 'subject', 'school', 'favourite', 'at', 'Science', 'is', 'because', 'enjoy', 'I', 'experiments', 'doing.'], answers: ['My favourite subject at school is Science because I enjoy doing experiments.', 'My favourite subject at school is science because I enjoy doing experiments.'], exp: 'Sắp xếp đúng: "My favourite subject at school is Science because I enjoy doing experiments."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u1-w1-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.IV · Ex.1',
      page: 18,
      num: item.num,
      sourceDocument: SRC,
      tokens: item.tokens,
      answers: item.answers,
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.2 (5 Complete sentences from cues)
  ...[
    { num: 1, cue: 'Where / be / you / yesterday?', ans: ['Where were you yesterday?'], exp: 'Quá khứ đơn với "you": "Where were you yesterday?"' },
    { num: 2, cue: 'Can / you / tell / me / yourself?', ans: ['Can you tell me about yourself?'], exp: 'Cấu trúc đầy đủ: "Can you tell me about yourself?"' },
    { num: 3, cue: 'name / be / Anna /, and / I / be / in / fifth / grade.', ans: ['My name is Anna, and I am in fifth grade.', "My name's Anna, and I'm in fifth grade."], exp: 'Thêm tính từ sở hữu "My" và chia "be" → "My name is Anna, and I am in fifth grade."' },
    { num: 4, cue: 'I / like / draw / paint / pictures.', ans: ['I like to draw and paint pictures.', 'I like drawing and painting pictures.'], exp: 'Sau "like" dùng to V hoặc V-ing: "I like to draw and paint pictures."' },
    { num: 5, cue: 'best / friend / be / Emma /, and / we / play / together / every / day.', ans: ['My best friend is Emma, and we play together every day.'], exp: 'Câu hoàn chỉnh: "My best friend is Emma, and we play together every day."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-w2-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.IV · Ex.2',
      page: 18,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Complete the sentence using the given words.',
      questionText: `Cues: ${item.cue}`,
      answers: item.ans,
      grammarPoint: 'Guided Sentence Writing',
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.3 (10 Replace underlined words with pronouns)
  ...[
    { num: 1, q: '[u]Anna[/u] is studying for [u]her exams[/u].', ans: ['She is studying for hers.', 'She is studying for them.'], exp: 'Anna → She; her exams → hers (đại từ sở hữu) hoặc them.' },
    { num: 2, q: '[u]Peter[/u] enjoys playing [u]basketball[/u] in his free time.', ans: ['He enjoys playing it in his free time.'], exp: 'Peter → He; basketball → it.' },
    { num: 3, q: '[u]Salim and I[/u] are planning [u]a trip[/u] to Europe.', ans: ['We are planning it to Europe.'], exp: 'Salim and I → We; a trip → it.' },
    { num: 4, q: '[u]David and you[/u] should attend [u]the meeting[/u] tomorrow.', ans: ['You should attend it tomorrow.'], exp: 'David and you → You; the meeting → it.' },
    { num: 5, q: '[u]You and I[/u] need to finish [u]the project[/u] by the end of the week.', ans: ['We need to finish it by the end of the week.'], exp: 'You and I → We; the project → it.' },
    { num: 6, q: '[u]Chi and Nga[/u] are going on vacation together.', ans: ['They are going on vacation together.'], exp: 'Chi and Nga → They.' },
    { num: 7, q: '[u]My sons[/u] love playing video games after school.', ans: ['They love playing video games after school.'], exp: 'My sons (số nhiều) → They.' },
    { num: 8, q: '[u]The cat[/u] is sleeping on the windowsill.', ans: ['It is sleeping on the windowsill.'], exp: 'The cat (động vật số ít) → It.' },
    { num: 9, q: '[u]Mice[/u] are known for their ability to squeeze through small spaces.', ans: ['They are known for their ability to squeeze through small spaces.'], exp: 'Mice (số nhiều của mouse) → They.' },
    { num: 10, q: '[u]This actress[/u] received an award for [u]her performance[/u] in the movie.', ans: ['She received an award for hers in the movie.', 'She received an award for it in the movie.'], exp: 'This actress → She; her performance → hers / it.' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u1-w3-${item.num}`,
      unitId: 'g5-unit-1',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 1 · Part 2.IV · Ex.3',
      page: 19,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence by replacing the underlined words with suitable pronouns.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Pronoun Substitution',
      explanationVi: item.exp,
    })
  ),

  // =========================================================================
  // UNIT 2: OUR HOMES (Tập 1, tr. 20–34)
  // =========================================================================

  // PART 1. PHONETICS — Ex.1 (5 MCQ stress rules)
  ...[
    { num: 1, q: 'Which word has the stress on the first syllable?', opts: ['Borrow', 'Allow', 'Volunteer', 'Committee'], ans: 0, exp: 'borrow /ˈbɒrəʊ/ tận cùng -ow nhấn âm 1; allow (âm 2), volunteer (âm 3), committee (âm 2).' },
    { num: 2, q: 'Which word has the stress on the second syllable?', opts: ['Anywhere', 'Somehow', 'Fifteen', 'Borrow'], ans: 2, exp: 'fifteen /ˌfɪfˈtiːn/ tận cùng -een nhấn âm 2; anywhere, somehow, borrow nhấn âm 1.' },
    { num: 3, q: 'Which word does NOT follow the rule of having stress on "-ee"?', opts: ['Committee', 'Volunteer', 'Employee', 'Fifteen'], ans: 0, exp: 'committee /kəˈmɪti/ là ngoại lệ (nhấn âm 2 "mi", không nhấn đuôi -ee).' },
    { num: 4, q: 'Which word has the stress on the first syllable despite ending in "ow"?', opts: ['Below', 'Allow', 'Endow', 'Somehow'], ans: 3, exp: 'somehow /ˈsʌmhaʊ/ tận cùng -how nhấn âm 1; below, allow, endow đều nhấn âm 2.' },
    { num: 5, q: 'Which word has the stress on the first syllable?', opts: ['Happiness', 'Disease', 'Dessert', 'Mistake'], ans: 0, exp: 'happiness /ˈhæpinəs/ (hậu tố -ness không đổi trọng âm gốc "happy" → âm 1); 3 từ còn lại nhấn âm 2.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-ph1-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 1 · Ex.1',
      page: 25,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer about word stress rules.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress Rules (Unit 2)',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.2 (10 MCQ different stress)
  ...[
    { num: 1, opts: ['Anywhere', 'Somehow', 'Follow', 'Allow'], ans: 3, exp: 'allow /əˈlaʊ/ nhấn âm 2; anywhere, somehow, follow nhấn âm 1.' },
    { num: 2, opts: ['Brigade', 'Coffee', 'Volunteer', 'Employee'], ans: 1, exp: 'coffee /ˈkɒfi/ nhấn âm 1 (ngoại lệ -ee); brigade (âm 2), volunteer & employee (âm 3 – nhấn vào đuôi).' },
    { num: 3, opts: ['Yellow', 'Fifteen', 'Elbow', 'Swallow'], ans: 1, exp: 'fifteen /ˌfɪfˈtiːn/ nhấn âm 2; yellow, elbow, swallow (đuôi -ow) nhấn âm 1.' },
    { num: 4, opts: ['Happiness', 'Japanese', 'Guarantee', 'Engineer'], ans: 0, exp: 'happiness nhấn âm 1; Japanese, guarantee, engineer nhấn âm 3 (vào đuôi -ese/-ee/-eer).' },
    { num: 5, opts: ['Follow', 'Balloon', 'Bamboo', 'Allow'], ans: 0, exp: 'follow nhấn âm 1; balloon, bamboo, allow nhấn âm 2.' },
    { num: 6, opts: ['Boutique', 'Balloon', 'Machine', 'Friendship'], ans: 3, exp: 'friendship nhấn âm 1 (-ship không đổi trọng âm); boutique, balloon, machine nhấn âm 2.' },
    { num: 7, opts: ['Lemonade', 'Coffee', 'Employee', 'Engineer'], ans: 1, exp: 'coffee nhấn âm 1; lemonade, employee, engineer nhấn âm 3.' },
    { num: 8, opts: ['Mistake', 'Happiness', 'Disease', 'Dessert'], ans: 1, exp: 'happiness nhấn âm 1; mistake, disease, dessert nhấn âm 2.' },
    { num: 9, opts: ['Somewhere', 'Borrow', 'Follow', 'Bamboo'], ans: 3, exp: 'bamboo nhấn âm 2; somewhere, borrow, follow nhấn âm 1.' },
    { num: 10, opts: ['Machine', 'Japanese', 'Committee', 'Boutique'], ans: 1, exp: 'Japanese /ˌdʒæpəˈniːz/ nhấn âm 3; machine, committee, boutique đều nhấn âm 2.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-ph2-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 1 · Ex.2',
      page: 25,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the word with a different stress pattern from the others.',
      questionText: 'Choose the word with a different stress pattern:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress Rules (Unit 2)',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.3 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ˈsɪksti/', ans: ['sixty'], vi: 'số 60' },
    { num: 2, ipa: '/ˌwiːkˈend/', ans: ['weekend'], vi: 'cuối tuần' },
    { num: 3, ipa: '/ˈbɪldɪŋ/', ans: ['building'], vi: 'toà nhà' },
    { num: 4, ipa: '/ˈdɪstrɪkt/', ans: ['district'], vi: 'quận, huyện' },
    { num: 5, ipa: '/flæt/', ans: ['flat'], vi: 'căn hộ' },
    { num: 6, ipa: '/nɪə(r)/', ans: ['near'], vi: 'gần' },
    { num: 7, ipa: '/ˈtaʊə(r)/', ans: ['tower'], vi: 'toà tháp' },
    { num: 8, ipa: '/ˌθɜːˈtiːn/', ans: ['thirteen'], vi: 'số 13' },
    { num: 9, ipa: '/ˈnaɪnti/', ans: ['ninety'], vi: 'số 90' },
    { num: 10, ipa: '/striːt/', ans: ['street'], vi: 'đường phố' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u2-ph3-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 1 · Ex.3',
      page: 25,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Phonetic transcription: ${item.ipa} → ______`,
      answers: item.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: `Phiên âm ${item.ipa} là từ "${item.ans[0]}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.1 (12 picture fill-missing-letters)
  ...[
    { num: 1, tpl: 'H____', ans: 'HOUSE', img: 'wb-u11-small-house', vi: 'ngôi nhà' },
    { num: 2, tpl: 'T____', ans: 'TOWER', img: '/assets/g5-adv-hk1/u2-tower.svg', vi: 'toà tháp' },
    { num: 3, tpl: '___L___G', ans: 'BUILDING', img: 'wb-building', vi: 'toà nhà' },
    { num: 4, tpl: 'C___T__S___', ans: 'COUNTRYSIDE', img: 'scene-countryside', vi: 'miền quê' },
    { num: 5, tpl: 'S_____', ans: 'STREET', img: 'wb-u11-street', vi: 'đường phố' },
    { num: 6, tpl: 'N_____', ans: 'NINETY', img: '/assets/g5-adv-hk1/u2-ninety.svg', vi: 'số 90' },
    { num: 7, tpl: 'S_____', ans: 'SCHOOL', img: 'wb-school', vi: 'trường học' },
    { num: 8, tpl: 'F______', ans: 'FRIENDS', img: 'wb-u20-friends', vi: 'những người bạn' },
    { num: 9, tpl: 'F___', ans: 'FLAT', img: 'wb-u11-flat', vi: 'căn hộ' },
    { num: 10, tpl: 'N___', ans: 'NEAR', img: '/assets/g5-adv-hk1/u2-near.svg', vi: 'gần' },
    { num: 11, tpl: 'F__', ans: 'FAR', img: '/assets/g5-adv-hk1/u2-far.svg', vi: 'xa' },
    { num: 12, tpl: 'A______', ans: 'ADDRESS', img: '/assets/g5-adv-hk1/u2-address.svg', vi: 'địa chỉ' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u2-v1-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.I · Ex.1',
      page: 26,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: 'Complete the word shown in the picture:',
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Từ đúng là "${item.ans.toLowerCase()}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.2 (10 matching)
  wbMatch({
    id: 'g5-adv1-u2-v2-1',
    unitId: 'g5-unit-2',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.I · Ex.2',
    page: 27,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its meaning on the right.',
    questionText: 'Match the words with their definitions:',
    pairs: [
      { leftText: '1. again', rightLetter: 'B', rightText: 'Do or happen once more.' },
      { leftText: '2. this', rightLetter: 'D', rightText: 'This one; the one close by or just mentioned.' },
      { leftText: '3. near', rightLetter: 'G', rightText: 'Not far away.' },
      { leftText: '4. your', rightLetter: 'J', rightText: 'Belonging to you.' },
      { leftText: '5. here', rightLetter: 'E', rightText: 'In this place.' },
      { leftText: '6. live', rightLetter: 'C', rightText: 'Reside in a place.' },
      { leftText: '7. great', rightLetter: 'I', rightText: 'Very good; excellent.' },
      { leftText: '8. tell', rightLetter: 'A', rightText: 'Speak to someone about something.' },
      { leftText: '9. wish', rightLetter: 'H', rightText: 'Desire or hope for something.' },
      { leftText: '10. house', rightLetter: 'F', rightText: 'A building for people to live in.' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 2)',
    explanationVi: 'Đáp án: 1-B, 2-D, 3-G, 4-J, 5-E, 6-C, 7-I, 8-A, 9-H, 10-F.',
  }),

  // PART 2.I VOCABULARY — Ex.3 (10 Odd one out)
  ...[
    { num: 1, opts: ['clean', 'wash', 'watch', 'routine'], ans: 3, exp: 'routine là danh từ (thói quen); clean, wash, watch là động từ.' },
    { num: 2, opts: ['hour', 'minute', 'second', 'time'], ans: 3, exp: 'time là khái niệm chung (thời gian); hour, minute, second là các đơn vị đo thời gian.' },
    { num: 3, opts: ['dinner', 'meal', 'breakfast', 'lunch'], ans: 1, exp: 'meal là từ chỉ chung (bữa ăn); breakfast, lunch, dinner là tên bữa ăn cụ thể.' },
    { num: 4, opts: ['up', 'to', 'get', 'out'], ans: 2, exp: 'get là động từ; up, to, out là giới từ/tiểu từ.' },
    { num: 5, opts: ['their', 'your', 'her', 'mine'], ans: 3, exp: 'mine là đại từ sở hữu; their, your, her là tính từ sở hữu.' },
    { num: 6, opts: ['in', 'for', 'about', 'far'], ans: 3, exp: 'far là tính từ/trạng từ; in, for, about là giới từ.' },
    { num: 7, opts: ['is', 'are', 'was', 'his'], ans: 3, exp: 'his là tính từ sở hữu; is, are, was là động từ "to be".' },
    { num: 8, opts: ['house', 'tower', 'street', 'building'], ans: 2, exp: 'street là con đường; house, tower, building là các công trình nhà ở/toà nhà.' },
    { num: 9, opts: ['daddy', 'do', 'does', 'did'], ans: 0, exp: 'daddy là danh từ (bố); do, does, did là trợ động từ.' },
    { num: 10, opts: ['that', 'this', 'there', 'these'], ans: 2, exp: 'there là trạng từ chỉ nơi chốn; this, that, these là đại từ chỉ định.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-v3-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.I · Ex.3',
      page: 27,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the odd one out.',
      questionText: 'Choose the odd one out:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Odd One Out',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.1 (10 picture This / That)
  ...[
    { num: 1, q: '______ is a cap.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem1-cap-map.svg', exp: 'Bàn tay chỉ ở GẦN chiếc mũ lưỡi trai (1 vật) → dùng "This".' },
    { num: 2, q: '______ is a ring.', ans: ['That'], img: '/assets/g5-adv-hk1/u2-dem2-ring-map.svg', exp: 'Bàn tay chỉ ở XA chiếc nhẫn (1 vật) → dùng "That".' },
    { num: 3, q: '______ is a fan.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem3-fan-map.svg', exp: 'Bàn tay chỉ ở GẦN chiếc quạt (1 vật) → dùng "This".' },
    { num: 4, q: '______ is an eraser.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem4-eraser-map.svg', exp: 'Bàn tay chỉ ở GẦN cục tẩy (1 vật) → dùng "This".' },
    { num: 5, q: '______ is a bat.', ans: ['That'], img: '/assets/g5-adv-hk1/u2-dem5-bat-map.svg', exp: 'Bàn tay chỉ ở XA con dơi (1 con) → dùng "That".' },
    { num: 6, q: '______ is a bike.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem6-bike-map.svg', exp: 'Bàn tay chỉ ở GẦN chiếc xe đạp (1 vật) → dùng "This".' },
    { num: 7, q: '______ is an apple.', ans: ['That'], img: '/assets/g5-adv-hk1/u2-dem7-apple-map.svg', exp: 'Bàn tay chỉ ở XA quả táo (1 vật) → dùng "That".' },
    { num: 8, q: '______ is an ant.', ans: ['That'], img: '/assets/g5-adv-hk1/u2-dem8-ant-map.svg', exp: 'Bàn tay chỉ ở XA con kiến (1 con) → dùng "That".' },
    { num: 9, q: '______ is a book.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem9-book-map.svg', exp: 'Bàn tay chỉ ở GẦN quyển sách (1 vật) → dùng "This".' },
    { num: 10, q: '______ is a ruler.', ans: ['This'], img: '/assets/g5-adv-hk1/u2-dem10-ruler-map.svg', exp: 'Bàn tay chỉ ở GẦN chiếc thước kẻ (1 vật) → dùng "This".' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u2-g1-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.II · Ex.1',
      page: 28,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the blank with "This" or "That".',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Demonstratives: This / That',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.2 (10 am / is / are)
  ...[
    { num: 1, q: 'I ______ a teacher.', ans: ['am'], exp: 'I đi với "am".' },
    { num: 2, q: 'She ______ a doctor.', ans: ['is'], exp: 'She đi với "is".' },
    { num: 3, q: 'We ______ students.', ans: ['are'], exp: 'We đi với "are".' },
    { num: 4, q: 'The book ______ on the table. I am not sure who put it there.', ans: ['is'], exp: '"The book" số ít đi với "is".' },
    { num: 5, q: 'The weather today ______ beautiful.', ans: ['is'], exp: '"The weather" không đếm được nên đi với "is".' },
    { num: 6, q: 'I ______ going to the beach tomorrow. Are you coming with me?', ans: ['am'], exp: 'I đi với "am".' },
    { num: 7, q: 'The flowers ______ blooming in the garden.', ans: ['are'], exp: '"The flowers" số nhiều đi với "are".' },
    { num: 8, q: 'My cat is very lazy. He ______ always sleeping.', ans: ['is'], exp: 'He đi với "is".' },
    { num: 9, q: 'They ______ playing in the park.', ans: ['are'], exp: 'They đi với "are".' },
    { num: 10, q: 'My friend ______ friendly.', ans: ['is'], exp: '"My friend" số ít đi với "is".' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u2-g2-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.II · Ex.2',
      page: 29,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with "am", "is", or "are".',
      questionText: item.q,
      wordBank: ['am', 'is', 'are'],
      answers: item.ans,
      grammarPoint: 'To Be (am / is / are)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.3 (10 Present Simple verb forms)
  ...[
    { num: 1, q: 'I ______ to school every day.', base: 'go', ans: ['go'], exp: 'Chủ ngữ "I" → giữ nguyên động từ "go".' },
    { num: 2, q: 'She ______ to read books.', base: 'like', ans: ['likes'], exp: 'Chủ ngữ "She" ngôi 3 số ít → thêm -s: "likes".' },
    { num: 3, q: 'We ______ soccer on Sundays.', base: 'play', ans: ['play'], exp: 'Chủ ngữ "We" → giữ nguyên "play".' },
    { num: 4, q: 'They ______ in a big city.', base: 'live', ans: ['live'], exp: 'Chủ ngữ "They" → giữ nguyên "live".' },
    { num: 5, q: 'My cat ______ all day.', base: 'sleep', ans: ['sleeps'], exp: '"My cat" số ít → thêm -s: "sleeps".' },
    { num: 6, q: 'The sun ______ in the east and sets in the west.', base: 'rise', ans: ['rises'], exp: 'Sự thật hiển nhiên, chủ ngữ "The sun" số ít → "rises".' },
    { num: 7, q: 'Water ______ at 100 degrees Celsius.', base: 'boil', ans: ['boils'], exp: 'Sự thật hiển nhiên, "Water" không đếm được → "boils".' },
    { num: 8, q: 'Plants ______ sunlight to grow.', base: 'need', ans: ['need'], exp: '"Plants" số nhiều → giữ nguyên "need".' },
    { num: 9, q: 'The Earth ______ around the Sun.', base: 'revolve', ans: ['revolves'], exp: '"The Earth" số ít → thêm -s: "revolves".' },
    { num: 10, q: 'People ______ food to stay alive.', base: 'eat', ans: ['eat'], exp: '"People" số nhiều → giữ nguyên "eat".' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u2-g3-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.II · Ex.3',
      page: 29,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Put the verb in brackets into the correct Present Simple form.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'Present Simple (Affirmative)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.4 (10 Present Simple +/-/?)
  ...[
    { num: 1, q: 'That ______ a beautiful flower.', base: 'be', ans: ['is'], exp: '"That" số ít đi với "is".' },
    { num: 2, q: 'She ______ from Viet Nam.', base: 'be not', ans: ['is not', "isn't"], exp: 'Phủ định với "She" → "is not / isn\'t".' },
    { num: 3, q: '______ she happy?', base: 'be', ans: ['Is'], exp: 'Câu hỏi với "she" → "Is".' },
    { num: 4, q: 'They ______ in a big city.', base: 'live', ans: ['live'], exp: '"They" → giữ nguyên "live".' },
    { num: 5, q: 'I ______ to school on Saturdays.', base: 'not go', ans: ['do not go', "don't go"], exp: 'Phủ định động từ thường với "I" → "do not go / don\'t go".' },
    { num: 6, q: 'My dog ______ at strangers.', base: 'not bark', ans: ['does not bark', "doesn't bark"], exp: '"My dog" số ít → "does not bark / doesn\'t bark".' },
    { num: 7, q: '______ in a hospital?', base: 'she / work', ans: ['Does she work'], exp: 'Câu hỏi ngôi 3 số ít → "Does she work".' },
    { num: 8, q: '______ to travel?', base: 'you / like', ans: ['Do you like'], exp: 'Câu hỏi với "you" → "Do you like".' },
    { num: 9, q: 'We ______ soccer on Sundays.', base: 'play', ans: ['play'], exp: '"We" → giữ nguyên "play".' },
    { num: 10, q: 'Anna ______ to cook.', base: 'not like', ans: ['does not like', "doesn't like"], exp: '"Anna" số ít → "does not like / doesn\'t like".' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u2-g4-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.II · Ex.4',
      page: item.num <= 6 ? 29 : 30,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Put the words in brackets into the correct Present Simple form.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'Present Simple (+ / - / ?)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.5 (10 MCQ)
  ...[
    { num: 1, q: '______ you live in Hanoi? – Yes, I do. I live in Tay Ho district.', opts: ['Do', 'Does', 'Am', 'Are'], ans: 0, exp: 'Động từ thường "live" với "you" dùng trợ động từ "Do".' },
    { num: 2, q: 'Do you live near the park? – No, I ______. I live quite far from the park.', opts: ['do', 'does', "don't", "doesn't"], ans: 2, exp: 'Trả lời phủ định với "No, I don\'t."' },
    { num: 3, q: 'Do you live in an apartment ______ a house?', opts: ['but', 'so', 'or', 'for'], ans: 2, exp: 'Câu hỏi lựa chọn giữa 2 phương án dùng "or".' },
    { num: 4, q: '______ is your address?', opts: ['Who', 'Which', 'How', 'What'], ans: 3, exp: 'Mẫu câu hỏi địa chỉ: "What is your address?"' },
    { num: 5, q: 'I live ______ 35 Tran Hung Dao Street, District 1, Ho Chi Minh City.', opts: ['in', 'at', 'on', 'with'], ans: 1, exp: 'Địa chỉ cụ thể có số nhà dùng giới từ "at".' },
    { num: 6, q: 'Where do you ______? – I live in Hanoi, the capital of Vietnam.', opts: ['play', 'live', 'sing', 'dance'], ans: 1, exp: 'Hỏi nơi ở: "Where do you live?"' },
    { num: 7, q: '______ play soccer on weekends.', opts: ['Us', 'Our', 'We', 'Ours'], ans: 2, exp: 'Đứng đầu câu làm chủ ngữ dùng đại từ nhân xưng "We".' },
    { num: 8, q: 'I ______ a student at Hanoi University.', opts: ['be', 'am', 'is', 'are'], ans: 1, exp: 'Chủ ngữ "I" đi với "am".' },
    { num: 9, q: 'I like to read books, ______ to music and travel.', opts: ['do', 'listen', 'hear', 'smell'], ans: 1, exp: 'Cụm từ cố định: "listen to music".' },
    { num: 10, q: '______ is my car over there.', opts: ['This', 'That', 'These', 'Those'], ans: 1, exp: '"over there" (đằng kia – ở xa) + danh từ số ít "car" → dùng "That".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-g5-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.II · Ex.5',
      page: 30,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 2 Grammar Practice',
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.1 (5 cloze MCQ, passage g5-adv1-u2-p1)
  ...[
    { num: 1, q: 'Blank (1): "It stands out (1) ______ it comes with an amazing battery."', opts: ['because', 'although', 'despite', 'however'], ans: 0, exp: '"because" (bởi vì) dùng để nêu lý do.' },
    { num: 2, q: 'Blank (2): "The phone can fully charge (2) ______ only nine minutes."', opts: ['on', 'in', 'at', 'of'], ans: 1, exp: 'Trong khoảng thời gian bao lâu dùng giới từ "in" (in only nine minutes).' },
    { num: 3, q: 'Blank (3): "...making it the quickest-charging phone in (3) ______ world."', opts: ['a', 'an', 'Ø (no article)', 'the'], ans: 3, exp: 'Cụm cố định: "in the world".' },
    { num: 4, q: 'Blank (4): "With its sleek (4) ______ and helpful tools..."', opts: ['fashion', 'market', 'design', 'pen'], ans: 2, exp: '"design" (thiết kế) phù hợp ngữ cảnh mô tả điện thoại.' },
    { num: 5, q: 'Blank (5): "...it feels truly different (5) ______ ordinary smartphones."', opts: ['to', 'with', 'for', 'from'], ans: 3, exp: 'Cấu trúc: "different from" (khác với).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-r1-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'reading',
      passageId: 'g5-adv1-u2-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.III · Ex.1',
      page: 31,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and choose the correct word for each blank.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Cloze MCQ',
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.2 (5 reading MCQ, passage g5-adv1-u2-p2)
  ...[
    { num: 1, q: 'What time does the woman typically wake up on weekdays?', opts: ['3:00 a.m.', '3:30 a.m.', '4:00 a.m.', '4:30 a.m.'], ans: 1, exp: 'Đoạn văn nói: "I wake up at half past three" (3:30 a.m.).' },
    { num: 2, q: 'How does the woman usually get to work?', opts: ['By bus', 'By train', 'By car', 'By bike'], ans: 2, exp: 'Đoạn văn nói: "A car picks me up at ten past four".' },
    { num: 3, q: "What is the name of the woman's programme?", opts: ['Good Morning Vietnam', 'Good Morning World', 'Good Morning Britain', 'Good Morning Everyone'], ans: 2, exp: 'Tên chương trình là "Good Morning Britain".' },
    { num: 4, q: 'What does the woman usually do after leaving the studio?', opts: ['She cooks dinner.', 'She watches television.', 'She goes shopping and visits friends.', 'She goes to bed.'], ans: 2, exp: 'Sau khi rời trường quay lúc 10:15, cô ấy đi mua sắm và gặp gỡ bạn bè.' },
    { num: 5, q: 'What does the woman typically do for entertainment on weekends?', opts: ['She stays home and watches TV.', 'She sees friends or goes to the cinema.', 'She reads a newspaper and does work.', 'She goes shopping and visits friends.'], ans: 1, exp: 'Cuối tuần cô ấy thích gặp bạn bè hoặc đi xem phim (meeting friends or going to the cinema).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u2-r2-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'reading',
      passageId: 'g5-adv1-u2-p2',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.III · Ex.2',
      page: item.num <= 3 ? 31 : 32,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Comprehension MCQ',
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.3 (5 T/F, passage g5-adv1-u2-p3)
  ...[
    { num: 1, s: 'Our houses will use the sun or the wind to make electricity.', t: true, exp: 'Đúng (True) – Đoạn văn nêu nhà tương lai tạo điện từ ánh nắng và gió.' },
    { num: 2, s: 'We will still use cookers, dishwashers, and washing machines.', t: false, exp: 'Sai (False) – Chúng ta sẽ không cần bếp, máy rửa bát hay máy giặt vì có robot.' },
    { num: 3, s: 'We will have robots to cook our dinner and wash our clothes.', t: true, exp: 'Đúng (True) – Robot sẽ nấu bữa tối và giặt quần áo giúp chúng ta.' },
    { num: 4, s: 'We will use computers to surf the Internet, send and receive emails, and order food.', t: false, exp: 'Sai (False) – Đoạn văn nói sẽ dùng thiết bị điều khiển thông minh thay vì máy tính cồng kềnh.' },
    { num: 5, s: 'Our cars will use energy from air, water, and plants.', t: true, exp: 'Đúng (True) – Xe hơi sẽ chạy bằng năng lượng từ không khí, nước và thực vật.' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u2-r3-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'reading',
      passageId: 'g5-adv1-u2-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.III · Ex.3',
      page: 32,
      num: item.num,
      sourceDocument: SRC,
      statement: item.s,
      isTrue: item.t,
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['Our', 'has', 'big', 'a', 'room', 'home', 'where', 'living', 'can', 'we', 'and', 'relax', 'watch', 'TV.'], answers: ['Our home has a big living room where we can relax and watch TV.'], exp: 'Sắp xếp đúng: "Our home has a big living room where we can relax and watch TV."' },
    { num: 2, tokens: ['There', 'a', 'kitchen', 'is', 'where', 'nice', 'we', 'delicious', 'cook', 'food', 'day', 'every.'], answers: ['There is a nice kitchen where we cook delicious food every day.'], exp: 'Sắp xếp đúng: "There is a nice kitchen where we cook delicious food every day."' },
    { num: 3, tokens: ['We', 'in', 'sleep', 'a', 'bedroom', 'cozy', 'with', 'bed', 'a', 'comfortable.'], answers: ['We sleep in a cozy bedroom with a comfortable bed.'], exp: 'Sắp xếp đúng: "We sleep in a cozy bedroom with a comfortable bed."' },
    { num: 4, tokens: ['The', 'has', 'a', 'bathroom', 'shower,', 'toilet,', 'a', 'and', 'sink', 'for', 'a', 'washing', 'hands.'], answers: ['The bathroom has a shower, a toilet, and a sink for washing hands.'], exp: 'Sắp xếp đúng: "The bathroom has a shower, a toilet, and a sink for washing hands."' },
    { num: 5, tokens: ['We', 'our', 'eat', 'meals', 'in', 'dining', 'together', 'room', 'the', 'with', 'large', 'a', 'table.'], answers: ['We eat our meals together in the dining room with a large table.'], exp: 'Sắp xếp đúng: "We eat our meals together in the dining room with a large table."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u2-w1-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.IV · Ex.1',
      page: item.num === 1 ? 32 : 33,
      num: item.num,
      sourceDocument: SRC,
      tokens: item.tokens,
      answers: item.answers,
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.2 (10 Insert adverbs of frequency)
  ...[
    { num: 1, q: 'I go to the gym on weekends. (often)', ans: ['I often go to the gym on weekends.'], exp: 'Trạng từ tần suất "often" đứng trước động từ thường "go".' },
    { num: 2, q: 'She is in a good mood. (usually)', ans: ['She is usually in a good mood.'], exp: 'Trạng từ tần suất "usually" đứng sau động từ "is".' },
    { num: 3, q: 'Does your brother watch TV? (never)', ans: ['Does your brother never watch TV?'], exp: 'Trong câu hỏi, "never" đứng trước động từ thường "watch".' },
    { num: 4, q: 'Is she friendly to everyone? (always)', ans: ['Is she always friendly to everyone?'], exp: 'Trong câu hỏi với "be", "always" đứng ngay sau chủ ngữ "she".' },
    { num: 5, q: 'We are not happy. (rarely)', ans: ['We are not rarely happy.', 'We are rarely not happy.'], exp: 'Trong đáp án sách: đặt "rarely" sau "are not": "We are not rarely happy."' },
    { num: 6, q: 'My brother drinks coffee. (sometimes)', ans: ['My brother sometimes drinks coffee.'], exp: '"sometimes" đứng trước động từ thường "drinks".' },
    { num: 7, q: 'Do we see our grandparents? (rarely)', ans: ['Do we rarely see our grandparents?'], exp: '"rarely" đứng trước động từ thường "see".' },
    { num: 8, q: 'My brother is afraid of anything. (never)', ans: ['My brother is never afraid of anything.'], exp: '"never" đứng sau động từ "is".' },
    { num: 9, q: 'Are you careful when driving? (always)', ans: ['Are you always careful when driving?'], exp: '"always" đứng sau chủ ngữ "you" trong câu hỏi với "be".' },
    { num: 10, q: "I don't go to parties. (often)", ans: ["I don't often go to parties.", 'I do not often go to parties.'], exp: '"often" đứng giữa trợ động từ phủ định "don\'t" và động từ chính "go".' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u2-w2-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.IV · Ex.2',
      page: 33,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence by putting the adverb of frequency in brackets in the correct position.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Position of Adverbs of Frequency',
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.3 (5 Complete Q&A from cues)
  ...[
    { num: 1, cue: 'your father / watch / TV / 7:00 / evening? – Yes', ans: ["Does your father watch TV at seven o'clock in the evening? - Yes, he does.", 'Does your father watch TV at 7:00 in the evening? - Yes, he does.'], exp: 'Câu hỏi ngôi 3 số ít: "Does your father watch TV at seven o\'clock in the evening? – Yes, he does."' },
    { num: 2, cue: 'Lan / have / bath / 5:30 / afternoon? – Yes', ans: ['Does Lan have a bath at five thirty in the afternoon? - Yes, she does.', 'Does Lan have a bath at 5:30 in the afternoon? - Yes, she does.'], exp: 'Câu hoàn chỉnh: "Does Lan have a bath at five thirty in the afternoon? – Yes, she does."' },
    { num: 3, cue: 'your sister / listen / music / 8:00 / evening? – No', ans: ["Does your sister listen to music at eight o'clock in the evening? - No, she doesn't.", "Does your sister listen to music at 8:00 in the evening? - No, she doesn't."], exp: 'Câu hoàn chỉnh: "Does your sister listen to music at eight o\'clock in the evening? – No, she doesn\'t."' },
    { num: 4, cue: 'you / do / homework / 7:30 / evening? – Yes', ans: ['Do you do your homework at seven thirty in the evening? - Yes, I do.', 'Do you do your homework at 7:30 in the evening? - Yes, I do.'], exp: 'Câu hoàn chỉnh: "Do you do your homework at seven thirty in the evening? – Yes, I do."' },
    { num: 5, cue: 'your grandmother / cook / dinner / 6:00 / evening? – No', ans: ["Does your grandmother cook dinner at six o'clock in the evening? - No, she doesn't.", "Does your grandmother cook dinner at 6:00 in the evening? - No, she doesn't."], exp: 'Câu hoàn chỉnh: "Does your grandmother cook dinner at six o\'clock in the evening? – No, she doesn\'t."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u2-w3-${item.num}`,
      unitId: 'g5-unit-2',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 2 · Part 2.IV · Ex.3',
      page: 34,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete Yes/No question and short answer using the given words. Example: you / clean / teeth / 6:00? - Yes → Do you clean your teeth at six o\'clock? - Yes, I do.',
      questionText: `Cues: ${item.cue}`,
      answers: item.ans,
      grammarPoint: 'Present Simple Yes/No Questions',
      explanationVi: item.exp,
    })
  ),
];

export const G5_ADV_HK1_U1_U2_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
