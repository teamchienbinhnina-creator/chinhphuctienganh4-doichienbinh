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
  // Unit 3 Passages
  wbPassage({
    id: 'g5-adv1-u3-p1',
    title: 'Unit 3 (Bổ trợ & Nâng cao) – Reading Ex.1: Visiting Green Park',
    page: 44,
    sourceDocument: SRC,
    imageAsset: 'wb-scene-u20-park',
    content:
      "I hope you're doing great! I wanted (1) ______ a fun tip about a lovely spot you should visit when you come to my hometown.\nIt is a peaceful park called Green Park. There are lots of tall (2) ______, colourful flowers, and a wide, calm lake. Visitors can (3) ______ a gentle walk along the shaded paths, enjoy a picnic on the grass, or simply relax by the water. The park also includes a cheerful playground (4) ______ you feel like playing games.\nEarly in the morning, you can watch birds and breathe the cool air. (5) ______ the afternoon, you can sip a drink at a cosy café nearby and watch families stroll past.\nI am sure you will love spending time there. Let me know if you need more ideas!",
  }),
  wbPassage({
    id: 'g5-adv1-u3-p2',
    title: 'Unit 3 (Bổ trợ & Nâng cao) – Reading Ex.2: Alex’s Email About Da Nang',
    page: 44,
    sourceDocument: SRC,
    imageAsset: 'wb-beach',
    content:
      "Dear friend,\nI hope you're doing well! I am so happy to hear that you plan to visit my country, and I'd love to help you prepare.\nFor an unforgettable trip, I recommend visiting Da Nang. It has gorgeous beaches, exciting activities, and famous sights like the Marble Mountains where you can explore and swim in clear blue water.\nSince the weather is usually warm, remember to pack light and comfortable clothes. Here is a handy packing list:\n• T-shirts and shorts\n• A sun hat and sunglasses\n• Sunscreen to protect your skin from the sun\n• Comfortable walking shoes (no heavy boots needed!)\n• A light jacket in case it gets cool in the evening\nAlso, bring your camera to take lots of photos and a small backpack for day trips. Have a wonderful holiday!\nBest wishes,\nAlex",
  }),

  // Unit 4 Passages
  wbPassage({
    id: 'g5-adv1-u4-p1',
    title: 'Unit 4 (Bổ trợ & Nâng cao) – Reading Ex.1: Mary’s Birthday Party',
    page: 57,
    sourceDocument: SRC,
    imageAsset: 'wb-party',
    content:
      "Today is Saturday, March 26th, and Mary's family is getting everything ready for a big celebration. Many guests are chatting (1) ______ the garden and in the living room. They are Mary's friends and cousins, and everyone looks really (2) ______. The room is bright with pink and white balloons plus vases of fresh white, yellow, and red flowers.\nNow it is 4:00 p.m. Everyone is gathering (3) ______ the dining table, where a large cake with ten pink candles stands in the centre. Everyone is (4) ______ \"Happy birthday to you, Mary\". Next, Mary blows out the candles while a friend snaps photos. She feels super joyful (5) ______ she has received so many wonderful gifts.",
  }),
  wbPassage({
    id: 'g5-adv1-u4-p2',
    title: 'Unit 4 (Bổ trợ & Nâng cao) – Reading Ex.2: Free Time on University Holiday',
    page: 58,
    sourceDocument: SRC,
    imageAsset: 'wb-readbook',
    content:
      "I am 19 years old and have just completed my first year at university. Right now I am on holiday, so I have plenty of free time. Having free time is wonderful, yet students rarely have much spare money, so staying busy can be tricky.\nEvery morning I go to the gym, which takes around two hours including walking there and showering afterwards. In the afternoons, I usually read for an hour. Because I study history, I also love watching historical documentaries—I learn so much from them, and I watch them for about an hour and a half four or five times a week (roughly 6 to 7 hours weekly).\nEven so, those activities only fill part of my day. When I feel bored, I often play video games for hours. Although gaming is enjoyable, I feel bad afterwards because it does not feel like a productive activity. Living in a small town means there aren't many events around, so I'm still looking for more productive hobbies to try.",
  }),
];

export const G5_ADV_HK1_U3_U4_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 3: MY FOREIGN FRIENDS (Tập 1, tr. 35–47)
  // =========================================================================

  // PART 1. PHONETICS — Ex.1 (5 MCQ)
  ...[
    { num: 1, q: 'Which word has stress on the first syllable?', opts: ['Active', 'Alone', 'Polite', 'Correct'], ans: 0, exp: "active /ˈæktɪv/ nhấn âm 1; alone, polite, correct là các ngoại lệ tính từ 2 âm tiết nhấn âm 2." },
    { num: 2, q: 'Which word has stress on the second syllable?', opts: ['Friendly', 'Clever', 'Intense', 'Helpful'], ans: 2, exp: "intense /ɪnˈtens/ nhấn âm 2; friendly, clever, helpful nhấn âm 1." },
    { num: 3, q: 'Which word does NOT follow the typical stress pattern for two-syllable adjectives?', opts: ['Helpful', 'Secure', 'Active', 'Friendly'], ans: 1, exp: "secure /sɪˈkjʊə(r)/ nhấn âm 2 (ngoại lệ), trong khi đa số tính từ 2 âm tiết nhấn âm 1." },
    { num: 4, q: 'Which word has stress on the first syllable?', opts: ['Polite', 'Clever', 'Intense', 'Mature'], ans: 1, exp: "clever /ˈklevə(r)/ nhấn âm 1; polite, intense, mature nhấn âm 2." },
    { num: 5, q: 'Which word has stress on the second syllable?', opts: ['Friendly', 'Active', 'Secure', 'Helpful'], ans: 2, exp: "secure /sɪˈkjʊə(r)/ nhấn âm 2; friendly, active, helpful nhấn âm 1." },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u3-ph1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 1 · Ex.1',
      page: 38,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer about adjective word stress.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress: Two-syllable Adjectives',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.2 (10 MCQ different stress)
  ...[
    { num: 1, opts: ['Active', 'Friendly', 'Alone', 'Clever'], ans: 2, exp: 'alone nhấn âm 2; active, friendly, clever nhấn âm 1.' },
    { num: 2, opts: ['Helpful', 'Polite', 'Clever', 'Friendly'], ans: 1, exp: 'polite nhấn âm 2; helpful, clever, friendly nhấn âm 1.' },
    { num: 3, opts: ['Intense', 'Active', 'Friendly', 'Helpful'], ans: 0, exp: 'intense nhấn âm 2; active, friendly, helpful nhấn âm 1.' },
    { num: 4, opts: ['Mature', 'Correct', 'Alone', 'Friendly'], ans: 3, exp: 'friendly nhấn âm 1; mature, correct, alone nhấn âm 2.' },
    { num: 5, opts: ['Secure', 'Active', 'Friendly', 'Clever'], ans: 0, exp: 'secure nhấn âm 2; active, friendly, clever nhấn âm 1.' },
    { num: 6, opts: ['Intense', 'Correct', 'Clever', 'Alone'], ans: 2, exp: 'clever nhấn âm 1; intense, correct, alone nhấn âm 2.' },
    { num: 7, opts: ['Active', 'Alone', 'Intense', 'Polite'], ans: 0, exp: 'active nhấn âm 1; alone, intense, polite nhấn âm 2.' },
    { num: 8, opts: ['Secure', 'Correct', 'Active', 'Polite'], ans: 2, exp: 'active nhấn âm 1; secure, correct, polite nhấn âm 2.' },
    { num: 9, opts: ['Active', 'Friendly', 'Helpful', 'Mature'], ans: 3, exp: 'mature nhấn âm 2; active, friendly, helpful nhấn âm 1.' },
    { num: 10, opts: ['Clever', 'Secure', 'Helpful', 'Friendly'], ans: 1, exp: 'secure nhấn âm 2; clever, helpful, friendly nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u3-ph2-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 1 · Ex.2',
      page: item.num <= 5 ? 38 : 39,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the word with a different stress pattern from the others.',
      questionText: 'Choose the word with a different stress pattern:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress: Two-syllable Adjectives',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.3 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ˈfɒrən/', ans: ['foreign'], vi: '(thuộc) nước ngoài' },
    { num: 2, ipa: '/lænd/', ans: ['land'], vi: 'đất liền' },
    { num: 3, ipa: '/ˈrɪvə(r)/', ans: ['river'], vi: 'con sông' },
    { num: 4, ipa: '/ˈpjuːpl/', ans: ['pupil'], vi: 'học sinh' },
    { num: 5, ipa: '/ˈfrendli/', ans: ['friendly'], vi: 'thân thiện' },
    { num: 6, ipa: '/ˈsʌndeɪ/', ans: ['Sunday', 'sunday'], vi: 'Chủ nhật' },
    { num: 7, ipa: '/ˈæktɪv/', ans: ['active'], vi: 'năng động' },
    { num: 8, ipa: '/ˈklɑːsmeɪt/', ans: ['classmate'], vi: 'bạn cùng lớp' },
    { num: 9, ipa: '/ɪnˈvaɪt/', ans: ['invite'], vi: 'mời' },
    { num: 10, ipa: '/leɪk/', ans: ['lake'], vi: 'cái hồ' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u3-ph3-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 1 · Ex.3',
      page: 39,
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
    { num: 1, tpl: 'P___', ans: 'PARK', img: 'wb-scene-u20-park', vi: 'công viên' },
    { num: 2, tpl: 'C_________', ans: 'CLASSMATES', img: '/assets/g5-adv-hk1/u3-classmates.svg', vi: 'bạn cùng lớp' },
    { num: 3, tpl: '__E', ans: 'SEE', img: '/assets/g5-adv-hk1/u3-see.svg', vi: 'nhìn thấy' },
    { num: 4, tpl: '____F__', ans: 'HELPFUL', img: '/assets/g5-adv-hk1/u3-helpful.svg', vi: 'hay giúp đỡ' },
    { num: 5, tpl: 'W___', ans: 'WASH', img: 'wb-washhands', vi: 'rửa' },
    { num: 6, tpl: 'M_______', ans: 'MALAYSIA', img: 'wb-flag-malaysia', vi: 'nước Malaysia' },
    { num: 7, tpl: 'V______', ans: 'VIETNAM', img: 'wb-flag-vietnam', vi: 'nước Việt Nam' },
    { num: 8, tpl: 'S________', ans: 'SINGAPORE', img: 'wb-flag-singapore', vi: 'nước Singapore' },
    { num: 9, tpl: 'C____', ans: 'CHINA', img: 'wb-flag-china', vi: 'nước Trung Quốc' },
    { num: 10, tpl: 'I____', ans: 'INDIA', img: '/assets/g5-adv-hk1/u3-flag-india.svg', vi: 'nước Ấn Độ' },
    { num: 11, tpl: 'T_______', ans: 'THAILAND', img: 'wb-flag-thailand', vi: 'nước Thái Lan' },
    { num: 12, tpl: 'J____', ans: 'JAPAN', img: 'wb-flag-japan', vi: 'nước Nhật Bản' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u3-v1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.I · Ex.1',
      page: item.num <= 6 ? 39 : 40,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: 'Complete the word shown in the picture:',
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Từ đúng là "${item.ans.charAt(0) + item.ans.slice(1).toLowerCase()}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.2 (10 word bank completion)
  ...[
    { num: 1, q: 'She enjoys learning about ______ cultures and traditions.', ans: ['foreign'], exp: '"foreign cultures" = các nền văn hóa nước ngoài.' },
    { num: 2, q: "It's easy to ______ when you join a club or a team.", ans: ['make friends'], exp: '"make friends" = kết bạn.' },
    { num: 3, q: 'His ______ changed a lot after he started working out regularly.', ans: ['appearance'], exp: '"appearance" = ngoại hình, diện mạo.' },
    { num: 4, q: 'I will ______ all my classmates to my birthday party next week.', ans: ['invite'], exp: '"invite ... to a party" = mời ai tới bữa tiệc.' },
    { num: 5, q: 'The ______ raised her hand to ask a question during the lesson.', ans: ['pupil'], exp: '"pupil" = học sinh.' },
    { num: 6, q: 'We had a picnic by the ______ last Sunday.', ans: ['river'], exp: '"by the river" = bên bờ sông.' },
    { num: 7, q: 'Despite their different ______, they became close friends.', ans: ['nationality'], exp: '"different nationality" = quốc tịch khác nhau.' },
    { num: 8, q: 'The new student was very ______ and soon got along with everyone.', ans: ['friendly'], exp: '"friendly" = thân thiện.' },
    { num: 9, q: 'She is very ______ and always gets high marks in her exams.', ans: ['clever'], exp: '"clever" = thông minh.' },
    { num: 10, q: 'He is an ______ child who loves playing sports and running around.', ans: ['active'], exp: '"active" = năng động (đi sau mạo từ "an").' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u3-v2-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.I · Ex.2',
      page: 40,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Complete the sentence using the correct word or phrase from the word bank.',
      questionText: item.q,
      wordBank: ['invite', 'active', 'appearance', 'nationality', 'river', 'pupil', 'foreign', 'make friends', 'clever', 'friendly'],
      answers: item.ans,
      grammarPoint: 'Unit 3 Vocabulary in Context',
      explanationVi: item.exp,
    })
  ),

  // PART 2.I VOCABULARY — Ex.3 (10 matching)
  wbMatch({
    id: 'g5-adv1-u3-v3-1',
    unitId: 'g5-unit-3',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.I · Ex.3',
    page: 41,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its meaning on the right.',
    questionText: 'Match the words with their definitions:',
    pairs: [
      { leftText: '1. from', rightLetter: 'F', rightText: 'The starting place or point.' },
      { leftText: '2. new', rightLetter: 'J', rightText: 'Recently made or discovered.' },
      { leftText: '3. help', rightLetter: 'A', rightText: 'To assist someone.' },
      { leftText: '4. cook', rightLetter: 'C', rightText: 'To prepare food by heating it.' },
      { leftText: '5. age', rightLetter: 'B', rightText: 'How many years someone has lived.' },
      { leftText: '6. name', rightLetter: 'I', rightText: 'The word someone or something is called.' },
      { leftText: '7. helpful', rightLetter: 'D', rightText: 'Giving help or useful.' },
      { leftText: '8. friendly', rightLetter: 'H', rightText: 'Kind and nice to others.' },
      { leftText: '9. about', rightLetter: 'G', rightText: 'Related to a subject or topic.' },
      { leftText: '10. this', rightLetter: 'E', rightText: 'Referring to something near or present.' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 3)',
    explanationVi: 'Đáp án: 1-F, 2-J, 3-A, 4-C, 5-B, 6-I, 7-D, 8-H, 9-G, 10-E.',
  }),

  // PART 2.I VOCABULARY — Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['Japan', 'Italian', 'France', 'Germany'], ans: 1, exp: 'Italian là quốc tịch (người Ý); Japan, France, Germany là tên quốc gia.' },
    { num: 2, opts: ['Shirt', 'Pants', 'Pizza', 'Dress'], ans: 2, exp: 'Pizza là đồ ăn; Shirt, Pants, Dress là quần áo.' },
    { num: 3, opts: ['Spanish', 'English', 'Canada', 'French'], ans: 2, exp: 'Canada là tên quốc gia; Spanish, English, French là ngôn ngữ/quốc tịch.' },
    { num: 4, opts: ['Beach', 'Library', 'Park', 'Garden'], ans: 1, exp: 'Library (thư viện) là không gian trong nhà; Beach, Park, Garden là địa điểm ngoài trời.' },
    { num: 5, opts: ['Chinese', 'Japanese', 'Brazil', 'Italian'], ans: 2, exp: 'Brazil là tên quốc gia; Chinese, Japanese, Italian là quốc tịch.' },
    { num: 6, opts: ['Soccer', 'Tea', 'Basketball', 'Tennis'], ans: 1, exp: 'Tea là đồ uống; Soccer, Basketball, Tennis là môn thể thao.' },
    { num: 7, opts: ['Summer', 'Winter', 'Spring', 'July'], ans: 3, exp: 'July là tháng trong năm; Summer, Winter, Spring là các mùa.' },
    { num: 8, opts: ['Orange', 'Banana', 'Apple', 'Fish'], ans: 3, exp: 'Fish là cá (động vật/thực phẩm); Orange, Banana, Apple là trái cây.' },
    { num: 9, opts: ['Friend', 'Dog', 'Classmate', 'Neighbor'], ans: 1, exp: 'Dog là con vật; Friend, Classmate, Neighbor đều chỉ người.' },
    { num: 10, opts: ['Chair', 'Table', 'Bed', 'Room'], ans: 3, exp: 'Room là căn phòng; Chair, Table, Bed là đồ nội thất.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u3-v4-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.I · Ex.4',
      page: 41,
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

  // PART 2.II GRAMMAR — Ex.1 (10 There is / There are)
  ...[
    { num: 1, q: '______ a book on the table.', ans: ['There is'], exp: '"a book" là danh từ số ít → "There is".' },
    { num: 2, q: '______ three apples in the basket.', ans: ['There are'], exp: '"three apples" số nhiều → "There are".' },
    { num: 3, q: '______ a cat under the chair.', ans: ['There is'], exp: '"a cat" số ít → "There is".' },
    { num: 4, q: '______ five students in the classroom.', ans: ['There are'], exp: '"five students" số nhiều → "There are".' },
    { num: 5, q: '______ a computer on the desk.', ans: ['There is'], exp: '"a computer" số ít → "There is".' },
    { num: 6, q: '______ two dogs in the yard.', ans: ['There are'], exp: '"two dogs" số nhiều → "There are".' },
    { num: 7, q: '______ a picture on the wall.', ans: ['There is'], exp: '"a picture" số ít → "There is".' },
    { num: 8, q: '______ many flowers in the garden.', ans: ['There are'], exp: '"many flowers" số nhiều → "There are".' },
    { num: 9, q: '______ a car parked outside.', ans: ['There is'], exp: '"a car" số ít → "There is".' },
    { num: 10, q: '______ seven days in a week.', ans: ['There are'], exp: '"seven days" số nhiều → "There are".' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u3-g1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.1',
      page: item.num <= 3 ? 41 : 42,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with "There is" or "There are".',
      questionText: item.q,
      wordBank: ['There is', 'There are'],
      answers: item.ans,
      grammarPoint: 'There is / There are',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.2 (10 matching Q&A)
  wbMatch({
    id: 'g5-adv1-u3-g2-1',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.2',
    page: 42,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each question with the correct answer.',
    questionText: 'Match the questions in column A with the answers in column B:',
    pairs: [
      { leftText: '1. How are you?', rightLetter: 'D', rightText: "I'm fine, thanks." },
      { leftText: '2. Where are you from?', rightLetter: 'H', rightText: "I'm from America." },
      { leftText: '3. What nationality is she?', rightLetter: 'J', rightText: "She's Australian." },
      { leftText: '4. What nationality are you?', rightLetter: 'E', rightText: "I'm Korean." },
      { leftText: '5. What do you do on Friday?', rightLetter: 'I', rightText: 'I go out with friends.' },
      { leftText: "6. What's your name?", rightLetter: 'C', rightText: 'My name is Alex.' },
      { leftText: "7. What's she like?", rightLetter: 'F', rightText: "She's kind." },
      { leftText: '8. How old is your son?', rightLetter: 'G', rightText: "He's five." },
      { leftText: '9. When do you play football?', rightLetter: 'A', rightText: 'On Saturdays.' },
      { leftText: '10. Do you get up at 6 a.m.?', rightLetter: 'B', rightText: "No, I don't." },
    ],
    grammarPoint: 'Communication Q&A (Unit 3)',
    explanationVi: 'Đáp án: 1-D, 2-H, 3-J, 4-E, 5-I, 6-C, 7-F, 8-G, 9-A, 10-B.',
  }),

  // PART 2.II GRAMMAR — Ex.3 (10 am/is/are Present Continuous)
  ...[
    { num: 1, q: 'He ______ playing soccer with his friends.', ans: ['is'], exp: 'He + is + V-ing.' },
    { num: 2, q: 'She ______ learning English online.', ans: ['is'], exp: 'She + is + V-ing.' },
    { num: 3, q: 'They ______ visiting a museum in the city.', ans: ['are'], exp: 'They + are + V-ing.' },
    { num: 4, q: 'My friend ______ reading a book in the library.', ans: ['is'], exp: 'My friend (số ít) + is + V-ing.' },
    { num: 5, q: '______ he playing soccer with his friends?', ans: ['Is'], exp: 'Câu hỏi hiện tại tiếp diễn với "he" → "Is".' },
    { num: 6, q: '______ she learning English online?', ans: ['Is'], exp: 'Câu hỏi với "she" → "Is".' },
    { num: 7, q: 'They ______ traveling to France this summer.', ans: ['are'], exp: 'They + are + V-ing.' },
    { num: 8, q: 'We ______ eating lunch at a Japanese restaurant.', ans: ['are'], exp: 'We + are + V-ing.' },
    { num: 9, q: 'I ______ listening to music now.', ans: ['am'], exp: 'I + am + V-ing.' },
    { num: 10, q: 'My friend ______ not reading a book in the library.', ans: ['is'], exp: 'My friend (số ít) + is not + V-ing.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u3-g3-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.3',
      page: 42,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with "am", "is", or "are".',
      questionText: item.q,
      wordBank: ['am', 'is', 'are'],
      answers: item.ans,
      grammarPoint: 'Present Continuous (am/is/are + V-ing)',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.4 (10 MCQ)
  ...[
    { num: 1, q: 'What nationality is she? – ______', opts: ["She's Vietnamese.", "She's France.", "She's America.", "She's Japan."], ans: 0, exp: 'Trả lời câu hỏi quốc tịch phải dùng tính từ chỉ quốc tịch: "She\'s Vietnamese."' },
    { num: 2, q: "What's he like? – ______", opts: ["He's kind and friendly.", "He's not very talkative.", "He's a good student.", 'All of the above.'], ans: 3, exp: 'Cả 3 đáp án A, B, C đều mô tả tính cách/đặc điểm phù hợp với câu hỏi "What\'s he like?"' },
    { num: 3, q: 'There ______ two cats in the box.', opts: ['is', 'are', 'am', 'be'], ans: 1, exp: '"two cats" số nhiều → "There are".' },
    { num: 4, q: 'I ______ my homework at the moment.', opts: ['am doing', 'do', 'does', 'is doing'], ans: 0, exp: '"at the moment" là dấu hiệu Hiện tại tiếp diễn → "I am doing".' },
    { num: 5, q: 'She ______ always complaining about her job.', opts: ['is', 'are', 'am', 'be'], ans: 0, exp: 'Cấu trúc phàn nàn: S + be + always + V-ing → "She is".' },
    { num: 6, q: 'Look! The plane is ______ off.', opts: ['take', 'takes', 'taking', 'takeing'], ans: 2, exp: 'Động từ tận cùng -e bỏ e thêm -ing: take → taking.' },
    { num: 7, q: 'Where ______ your friends?', opts: ['is', 'are', 'am', 'be'], ans: 1, exp: '"your friends" số nhiều → dùng "are".' },
    { num: 8, q: '______ you going to the cinema tonight?', opts: ['Are', 'Is', 'Am', 'Be'], ans: 0, exp: 'Chủ ngữ "you" đi với "Are".' },
    { num: 9, q: 'I ______ not very interested in football.', opts: ['am', 'is', 'are', 'be'], ans: 0, exp: 'Chủ ngữ "I" đi với "am".' },
    { num: 10, q: 'The cat ______ lying on the couch.', opts: ['is', 'are', 'am', 'be'], ans: 0, exp: '"The cat" số ít đi với "is".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u3-g4-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.4',
      page: 43,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 3 Grammar Practice',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.5 (10 Error Correction)
  wbErrorExact({
    id: 'g5-adv1-u3-g5-1',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 43,
    num: 1,
    sourceDocument: SRC,
    sentence: "What's nationality is your teacher?",
    wrongToken: "What's",
    replacements: ['What'],
    correctedSentence: 'What nationality is your teacher?',
    explanationVi: 'Đã có động từ "is" nên đầu câu chỉ dùng "What", không dùng "What\'s".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-2',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 43,
    num: 2,
    sourceDocument: SRC,
    sentence: "What's your sister likes?",
    wrongToken: 'likes?',
    replacements: ['like', 'like?'],
    correctedSentence: "What's your sister like?",
    explanationVi: 'Mẫu câu hỏi tính cách dùng giới từ "like" (không thêm -s): "What\'s your sister like?"',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-3',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 43,
    num: 3,
    sourceDocument: SRC,
    sentence: 'There is many students in my class.',
    wrongToken: 'is',
    replacements: ['are'],
    correctedSentence: 'There are many students in my class.',
    explanationVi: '"many students" là danh từ số nhiều nên dùng "There are".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-4',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 43,
    num: 4,
    sourceDocument: SRC,
    sentence: 'I am watch a movie right now.',
    wrongToken: 'watch',
    replacements: ['watching'],
    correctedSentence: 'I am watching a movie right now.',
    explanationVi: 'Thì Hiện tại tiếp diễn (right now): am/is/are + V-ing → "watching".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-5',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 5,
    sourceDocument: SRC,
    sentence: 'She likes help her classmates.',
    wrongToken: 'help',
    replacements: ['helping', 'to help'],
    correctedSentence: 'She likes helping her classmates.',
    explanationVi: 'Sau động từ "like" dùng V-ing hoặc to V → "helping".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-6',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 6,
    sourceDocument: SRC,
    sentence: 'What day it today?',
    wrongToken: 'it',
    replacements: ['is it'],
    correctedSentence: 'What day is it today?',
    explanationVi: 'Câu hỏi thứ trong tuần thiếu động từ "is": "What day is it today?"',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-7',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 7,
    sourceDocument: SRC,
    sentence: 'Look! The plane is takeing off.',
    wrongToken: 'takeing',
    replacements: ['taking'],
    correctedSentence: 'Look! The plane is taking off.',
    explanationVi: 'Động từ tận cùng -e câm bỏ e trước khi thêm -ing: take → taking.',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-8',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 8,
    sourceDocument: SRC,
    sentence: 'My brother is fixxing the fan.',
    wrongToken: 'fixxing',
    replacements: ['fixing'],
    correctedSentence: 'My brother is fixing the fan.',
    explanationVi: 'Động từ tận cùng bằng "x" không gấp đôi phụ âm khi thêm -ing: fix → fixing.',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-9',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 9,
    sourceDocument: SRC,
    sentence: 'I go swim every Monday.',
    wrongToken: 'swim',
    replacements: ['swimming'],
    correctedSentence: 'I go swimming every Monday.',
    explanationVi: 'Cụm từ cố định: "go swimming" (đi bơi).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u3-g5-10',
    unitId: 'g5-unit-3',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.II · Ex.5',
    page: 44,
    num: 10,
    sourceDocument: SRC,
    sentence: 'He is from Kuala Lumpur?',
    customTokens: ['He is', 'from', 'Kuala', 'Lumpur?'],
    wrongToken: 'He is',
    wrongTokenIndexOverride: 0,
    replacements: ['Is he'],
    correctedSentence: 'Is he from Kuala Lumpur?',
    explanationVi: 'Câu hỏi nghi vấn phải đảo động từ "Is" lên trước chủ ngữ "he" → "Is he".',
  }),

  // PART 2.III READING — Ex.1 (5 cloze MCQ, passage g5-adv1-u3-p1)
  ...[
    { num: 1, q: 'Blank (1): "I wanted (1) ______ a fun tip about a lovely spot..."', opts: ['share', 'to share', 'sharing', 'to sharing'], ans: 1, exp: 'Cấu trúc: want + to V → "to share".' },
    { num: 2, q: 'Blank (2): "There are lots of tall (2) ______, colourful flowers, and a wide, calm lake."', opts: ['phones', 'buses', 'trees', 'money'], ans: 2, exp: 'Trong công viên có nhiều cây xanh cao lớn ("tall trees").' },
    { num: 3, q: 'Blank (3): "Visitors can (3) ______ a gentle walk along the shaded paths..."', opts: ['do', 'make', 'go', 'take'], ans: 3, exp: 'Cụm từ cố định: "take a walk" (đi dạo).' },
    { num: 4, q: 'Blank (4): "The park also includes a cheerful playground (4) ______ you feel like playing games."', opts: ['if', 'so', 'and', 'but'], ans: 0, exp: '"if" (nếu) mở đầu mệnh đề điều kiện.' },
    { num: 5, q: 'Blank (5): "(5) ______ the afternoon, you can sip a drink at a cosy café nearby..."', opts: ['In', 'On', 'At', 'With'], ans: 0, exp: 'Cụm chỉ buổi trong ngày: "In the afternoon".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u3-r1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'reading',
      passageId: 'g5-adv1-u3-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.III · Ex.1',
      page: 44,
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

  // PART 2.III READING — Ex.2 Task 1 (5 T/F, passage g5-adv1-u3-p2)
  ...[
    { num: 1, s: 'Da Nang has beautiful beaches and exciting activities.', t: true, exp: 'Đúng (True) – Alex giới thiệu Đà Nẵng có bãi biển đẹp và nhiều hoạt động thú vị.' },
    { num: 2, s: 'You should pack warm clothes for your trip to Da Nang.', t: false, exp: 'Sai (False) – Thời tiết ấm áp nên nên mang quần áo nhẹ, thoáng mát (light and comfortable clothes).' },
    { num: 3, s: 'A light jacket is recommended for the evenings in Da Nang.', t: true, exp: 'Đúng (True) – Cần mang một chiếc áo khoác mỏng phòng buổi tối trời se lạnh.' },
    { num: 4, s: 'You should bring a camera to take lots of pictures.', t: true, exp: 'Đúng (True) – Email khuyên mang máy ảnh để chụp thật nhiều ảnh.' },
    { num: 5, s: 'The email suggests bringing heavy boots for walking.', t: false, exp: 'Sai (False) – Email khuyên mang giày đi bộ thoải mái, không cần ủng nặng.' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u3-r2t1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'reading',
      passageId: 'g5-adv1-u3-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.III · Ex.2 · Task 1',
      page: 45,
      num: item.num,
      sourceDocument: SRC,
      statement: item.s,
      isTrue: item.t,
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.2 Task 2 (5 Q&A, passage g5-adv1-u3-p2)
  ...[
    { num: 1, q: 'What place is suggested for a visit in the email?', ans: ['Da Nang', 'Da Nang.'], exp: 'Alex gợi ý đến thăm Đà Nẵng (Da Nang).' },
    { num: 2, q: 'What should you pack to protect your skin from the sun?', ans: ['Sunscreen', 'Sunscreen.', 'You should pack sunscreen.'], exp: 'Cần mang kem chống nắng (Sunscreen) để bảo vệ da.' },
    { num: 3, q: 'Why might you need a light jacket for your trip to Da Nang?', ans: ['In case it gets cool in the evening.', 'Because it might get cool in the evening.', 'In case it gets cool in the evening'], exp: 'Phòng trường hợp buổi tối trời trở mát (In case it gets cool in the evening).' },
    { num: 4, q: 'What type of clothes are recommended for the warm weather in Da Nang?', ans: ['Light and comfortable clothes like T-shirts and shorts.', 'Light and comfortable clothes.', 'T-shirts and shorts.'], exp: 'Quần áo nhẹ và thoải mái như áo phông và quần short.' },
    { num: 5, q: 'What additional item is suggested for day trips?', ans: ['A small backpack', 'A small backpack.'], exp: 'Một chiếc ba lô nhỏ cho các chuyến đi trong ngày (A small backpack).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u3-r2t2-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'reading',
      passageId: 'g5-adv1-u3-p2',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.III · Ex.2 · Task 2',
      page: 45,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the email and answer the question.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Reading Comprehension Q&A',
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['What', 'is', 'she?', 'nationality'], answers: ['What nationality is she?'], exp: 'Mẫu câu hỏi quốc tịch: "What nationality is she?"' },
    { num: 2, tokens: ['on', 'is', 'pen', 'the', 'a', 'desk.', 'There'], answers: ['There is a pen on the desk.'], exp: 'Sắp xếp đúng: "There is a pen on the desk."' },
    { num: 3, tokens: ['classmate', 'What', 'your', 'like?', 'is'], answers: ['What is your classmate like?'], exp: 'Mẫu câu hỏi tính cách: "What is your classmate like?"' },
    { num: 4, tokens: ['right', 'She', 'a', 'reading', 'book', 'now.', 'is'], answers: ['She is reading a book right now.'], exp: 'Thì Hiện tại tiếp diễn: "She is reading a book right now."' },
    { num: 5, tokens: ['in', 'There', 'many', 'the', 'students', 'classroom.', 'are'], answers: ['There are many students in the classroom.'], exp: 'Sắp xếp đúng: "There are many students in the classroom."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u3-w1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.IV · Ex.1',
      page: 46,
      num: item.num,
      sourceDocument: SRC,
      tokens: item.tokens,
      answers: item.answers,
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.2 Task 1 (5 Rewrite using There is/are)
  ...[
    { num: 1, q: 'The school has a modern computer lab.', ans: ['There is a modern computer lab in the school.'], exp: 'Đổi "has" → "There is a modern computer lab in the school."' },
    { num: 2, q: 'The library has many interesting books.', ans: ['There are many interesting books in the library.'], exp: '"many interesting books" số nhiều → "There are many interesting books in the library."' },
    { num: 3, q: 'The restaurant has a cozy atmosphere.', ans: ['There is a cozy atmosphere in the restaurant.'], exp: 'Đổi sang "There is a cozy atmosphere in the restaurant."' },
    { num: 4, q: 'Our neighbourhood has a lovely garden.', ans: ['There is a lovely garden in our neighbourhood.', 'There is a lovely garden in our neighborhood.'], exp: 'Đổi sang "There is a lovely garden in our neighbourhood."' },
    { num: 5, q: 'My bedroom has a pretty wallpaper.', ans: ['There is pretty wallpaper in my bedroom.', 'There is a pretty wallpaper in my bedroom.'], exp: 'Đổi sang "There is pretty wallpaper in my bedroom."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u3-w2t1-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.IV · Ex.2 · Task 1',
      page: 46,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence using "There is / There are + N(s) + in ...".',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Sentence Transformation: Have → There is/are',
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.2 Task 2 (5 Change into + / - / ?)
  ...[
    { num: 1, q: "My friend isn't visiting the museum today. → Change into positive (+):", ans: ['My friend is visiting the museum today.'], exp: 'Thể khẳng định (+): "My friend is visiting the museum today."' },
    { num: 2, q: 'Is she taking pictures of the landmarks? → Change into negative (-):', ans: ["She isn't taking pictures of the landmarks.", 'She is not taking pictures of the landmarks.'], exp: 'Thể phủ định (-): "She isn\'t taking pictures of the landmarks."' },
    { num: 3, q: 'My foreign friends are trying local food at the market. → Change into negative (-):', ans: ["My foreign friends aren't trying local food at the market.", 'My foreign friends are not trying local food at the market.'], exp: 'Thể phủ định (-): "My foreign friends aren\'t trying local food at the market."' },
    { num: 4, q: 'Are they enjoying the food festival? → Change into positive (+):', ans: ['They are enjoying the food festival.'], exp: 'Thể khẳng định (+): "They are enjoying the food festival."' },
    { num: 5, q: 'My friend is learning the local language this week. → Change into interrogative (?):', ans: ['Is my friend learning the local language this week?'], exp: 'Thể nghi vấn (?): "Is my friend learning the local language this week?"' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u3-w2t2-${item.num}`,
      unitId: 'g5-unit-3',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 3 · Part 2.IV · Ex.2 · Task 2',
      page: item.num === 1 ? 46 : 47,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Change the sentence into the positive (+), negative (-), or interrogative (?) form as requested.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Present Continuous Forms (+ / - / ?)',
      explanationVi: item.exp,
    })
  ),

  // =========================================================================
  // UNIT 4: OUR FREE-TIME ACTIVITIES (Tập 1, tr. 48–60)
  // =========================================================================

  // PART 1. PHONETICS — Ex.1 (5 MCQ different stress)
  ...[
    { num: 1, opts: ['Always', 'Usually', 'Rarely', 'Cartoon'], ans: 3, exp: 'cartoon /kɑːˈtuːn/ nhấn âm 2; always, usually, rarely nhấn âm 1.' },
    { num: 2, opts: ['Often', 'Frequently', 'Sometimes', 'Enjoy'], ans: 3, exp: 'enjoy /ɪnˈdʒɔɪ/ nhấn âm 2; often, frequently, sometimes nhấn âm 1.' },
    { num: 3, opts: ['Generally', 'Normally', 'Regularly', 'Tonight'], ans: 3, exp: 'tonight /təˈnaɪt/ nhấn âm 2; generally, normally, regularly nhấn âm 1.' },
    { num: 4, opts: ['Seldom', 'Again', 'Usually', 'Water'], ans: 1, exp: 'again /əˈɡen/ nhấn âm 2; seldom, usually, water nhấn âm 1.' },
    { num: 5, opts: ['Rarely', 'Sometimes', 'Always', 'Disease'], ans: 3, exp: 'disease /dɪˈziːz/ nhấn âm 2; rarely, sometimes, always nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-ph1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 1 · Ex.1',
      page: 51,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the word with a different stress pattern from the others.',
      questionText: 'Choose the word with a different stress pattern:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress: Adverbs of Frequency',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.2 (5 MCQ different underlined sound)
  ...[
    { num: 1, opts: ['pref[u]er[/u]', 'bett[u]er[/u]', 'teach[u]er[/u]', 'speak[u]er[/u]'], ans: 0, exp: 'prefer có phần "er" đọc là /ɜː(r)/; better, teacher, speaker đọc là /ə(r)/.' },
    { num: 2, opts: ['fl[u]ow[/u]n', 'cl[u]ow[/u]n', 'dr[u]ow[/u]n', 'cr[u]ow[/u]n'], ans: 0, exp: 'flown có "ow" đọc là /əʊ/; clown, drown, crown đọc là /aʊ/.' },
    { num: 3, opts: ['wi[u]th[/u]', 'nor[u]th[/u]ern', 'sunba[u]th[/u]', 'sunba[u]th[/u]e'], ans: 2, exp: 'sunbath có "th" đọc là /θ/ (âm vô thanh); with, northern, sunbathe đọc là /ð/.' },
    { num: 4, opts: ['ex[u]i[/u]st', 'publ[u]i[/u]c', 'desp[u]i[/u]te', 'm[u]i[/u]neral'], ans: 2, exp: 'despite có "i" đọc là /aɪ/; exist, public, mineral đọc là /ɪ/.' },
    { num: 5, opts: ['[u]ch[/u]opstick', '[u]ch[/u]arity', '[u]ch[/u]ildren', '[u]Ch[/u]ristmas'], ans: 3, exp: 'Christmas có "ch" đọc là /k/; chopstick, charity, children đọc là /tʃ/.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-ph2-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 1 · Ex.2',
      page: 51,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the word whose underlined part is pronounced differently from the others.',
      questionText: 'Choose the word with a different underlined sound:',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Phonics: Different Underlined Sound',
      explanationVi: item.exp,
    })
  ),

  // PART 1. PHONETICS — Ex.3 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/əˈɡen/', ans: ['again'], vi: 'lại, lần nữa' },
    { num: 2, ipa: '/kɑːˈtuːn/', ans: ['cartoon'], vi: 'phim hoạt hình' },
    { num: 3, ipa: '/ˌentəˈteɪn/', ans: ['entertain'], vi: 'giải trí' },
    { num: 4, ipa: '/wɔːk/', ans: ['walk'], vi: 'đi bộ' },
    { num: 5, ipa: '/ˈmjuːzɪk/', ans: ['music'], vi: 'âm nhạc' },
    { num: 6, ipa: '/pɑːk/', ans: ['park'], vi: 'công viên' },
    { num: 7, ipa: '/taɪp/', ans: ['type'], vi: 'kiểu, loại' },
    { num: 8, ipa: '/sɜːf/', ans: ['surf'], vi: 'lướt (mạng/sóng)' },
    { num: 9, ipa: '/ˈsaɪkl/', ans: ['cycle'], vi: 'đạp xe' },
    { num: 10, ipa: '/ˈskeɪtɪŋ/', ans: ['skating'], vi: 'trượt pa-tin/băng' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u4-ph3-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 1 · Ex.3',
      page: 51,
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
    { num: 1, tpl: 'C__T___', ans: 'CARTOON', img: '/assets/g5-adv-hk1/u4-cartoon.svg', vi: 'hoạt hình' },
    { num: 2, tpl: 'R_____ S______', ans: 'ROLLER SKATING', img: 'wb-rollerskate', vi: 'trượt pa-tin' },
    { num: 3, tpl: 'G_ S_______', ans: 'GO SHOPPING', img: 'wb-shopping', vi: 'đi mua sắm' },
    { num: 4, tpl: 'V_____', ans: 'VIOLIN', img: '/assets/g5-adv-hk1/u4-violin.svg', vi: 'đàn vi-ô-lông' },
    { num: 5, tpl: 'S_____', ans: 'SPORTS', img: 'wb-sports', vi: 'thể thao' },
    { num: 6, tpl: 'T_____', ans: 'TENNIS', img: 'wb-tennis', vi: 'quần vợt' },
    { num: 7, tpl: 'S___ T__ I_______', ans: 'SURF THE INTERNET', img: '/assets/g5-adv-hk1/u4-surf-internet.svg', vi: 'lướt mạng Internet' },
    { num: 8, tpl: 'R___ S______', ans: 'READ STORIES', img: 'wb-readbook', vi: 'đọc truyện' },
    { num: 9, tpl: 'C___', ans: 'COOK', img: 'wb-act-cook', vi: 'nấu ăn' },
    { num: 10, tpl: 'M____', ans: 'MUSIC', img: 'wb-music', vi: 'âm nhạc' },
    { num: 11, tpl: 'A_________', ans: 'ACTIVITIES', img: '/assets/g5-adv-hk1/u4-activities.svg', vi: 'các hoạt động' },
    { num: 12, tpl: 'P___', ans: 'PLAY', img: 'scene-football', vi: 'chơi' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u4-v1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.I · Ex.1',
      page: 52,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: 'Complete the word or phrase shown in the picture:',
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Từ đúng là "${item.ans.toLowerCase()}" (${item.vi}).`,
    })
  ),

  // PART 2.I VOCABULARY — Ex.2 (10 MCQ)
  ...[
    { num: 1, q: 'I need to ______ the flowers before they wilt.', opts: ['play', 'water', 'do'], ans: 1, exp: '"water the flowers" = tưới hoa.' },
    { num: 2, q: 'After a long day of work, I like to ______ to music to relax.', opts: ['write', 'hit', 'listen'], ans: 2, exp: '"listen to music" = nghe nhạc.' },
    { num: 3, q: 'We went to the ______ to buy groceries for dinner.', opts: ['market', 'park', 'cartoon'], ans: 0, exp: 'Mua thực phẩm ở chợ ("market").' },
    { num: 4, q: 'My brother enjoys ______ on the weekends.', opts: ['doing', 'cycling', 'planning'], ans: 1, exp: '"enjoys cycling" = thích đạp xe.' },
    { num: 5, q: 'She curled up on the couch with a good ______ to read.', opts: ['actor', 'story', 'exercise'], ans: 1, exp: 'Đọc một câu chuyện hay ("a good story").' },
    { num: 6, q: 'The ______ match was an exciting back-and-forth battle.', opts: ['table tennis', 'transport', 'sound'], ans: 0, exp: '"table tennis match" = trận đấu bóng bàn.' },
    { num: 7, q: 'I sent my ______ to my friend for her birthday.', opts: ['best wishes', 'again', 'sport'], ans: 0, exp: '"best wishes" = những lời chúc tốt đẹp nhất.' },
    { num: 8, q: 'The ______ came alive with colourful characters and funny antics.', opts: ['smell', 'cartoon', 'good luck'], ans: 1, exp: '"cartoon" = phim hoạt hình.' },
    { num: 9, q: 'We would like to ______ at the weekends. We want to buy new items.', opts: ['watch TV', 'play games', 'do the shopping'], ans: 2, exp: 'Mua đồ mới → "do the shopping" (đi mua sắm).' },
    { num: 10, q: 'We took a walk in the ______ and enjoyed the fresh air.', opts: ['park', 'factory', 'dump'], ans: 0, exp: 'Đi dạo hít thở không khí trong lành ở công viên ("park").' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-v2-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.I · Ex.2',
      page: 53,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the best word or phrase to fill in the blank.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 4 Vocabulary in Context',
      explanationVi: item.exp,
    })
  ),

  // PART 2.I VOCABULARY — Ex.3 (10 matching)
  wbMatch({
    id: 'g5-adv1-u4-v3-1',
    unitId: 'g5-unit-4',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.I · Ex.3',
    page: 53,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its meaning on the right.',
    questionText: 'Match the words with their definitions:',
    pairs: [
      { leftText: '1. Date', rightLetter: 'D', rightText: 'a particular day of the month' },
      { leftText: '2. Month', rightLetter: 'I', rightText: 'a period of about four weeks' },
      { leftText: '3. Lemonade', rightLetter: 'G', rightText: 'a drink made with the juice of lemons, water, and sugar' },
      { leftText: '4. Invitation', rightLetter: 'A', rightText: 'the written or spoken form with which a person is invited' },
      { leftText: '5. Birthday', rightLetter: 'J', rightText: 'the day that is exactly a year or number of years after a person was born' },
      { leftText: '6. Cake', rightLetter: 'B', rightText: 'a sweet food made with a mixture of flour, eggs, fat, and sugar' },
      { leftText: '7. Candle', rightLetter: 'H', rightText: 'a stick of wax burned to give light' },
      { leftText: '8. Party', rightLetter: 'C', rightText: 'a social event in which entertainment, food, and drinks are provided' },
      { leftText: '9. Drinks', rightLetter: 'E', rightText: 'liquid that is taken into the body through the mouth' },
      { leftText: '10. Food', rightLetter: 'F', rightText: 'anything that you can eat and digest' },
    ],
    grammarPoint: 'Vocabulary Definitions (Unit 4)',
    explanationVi: 'Đáp án: 1-D, 2-I, 3-G, 4-A, 5-J, 6-B, 7-H, 8-C, 9-E, 10-F.',
  }),

  // PART 2.I VOCABULARY — Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['January', 'May', 'Monday', 'March'], ans: 2, exp: 'Monday là thứ trong tuần; January, May, March là các tháng.' },
    { num: 2, opts: ['day', 'month', 'year', 'birthday'], ans: 3, exp: 'birthday là ngày sinh nhật (dịp đặc biệt); day, month, year là đơn vị thời gian.' },
    { num: 3, opts: ['chips', 'juice', 'chicken', 'burger'], ans: 1, exp: 'juice là đồ uống; chips, chicken, burger là đồ ăn.' },
    { num: 4, opts: ['jam', 'lemonade', 'water', 'milk'], ans: 0, exp: 'jam (mứt) là đồ ăn; lemonade, water, milk là đồ uống.' },
    { num: 5, opts: ['grape', 'pear', 'fruit', 'watermelon'], ans: 2, exp: 'fruit là danh từ chung (trái cây); grape, pear, watermelon là tên quả cụ thể.' },
    { num: 6, opts: ['want', 'drink', 'eat', 'invitation'], ans: 3, exp: 'invitation là danh từ (thiệp mời); want, drink, eat là động từ.' },
    { num: 7, opts: ['she', 'my', 'his', 'her'], ans: 0, exp: 'she là đại từ nhân xưng chủ ngữ; my, his, her là tính từ sở hữu.' },
    { num: 8, opts: ['table', 'date', 'hat', 'candle'], ans: 1, exp: 'date là ngày tháng (khái niệm thời gian); table, hat, candle là đồ vật.' },
    { num: 9, opts: ['June', 'month', 'December', 'January'], ans: 1, exp: 'month là danh từ chung (tháng); June, December, January là tên tháng cụ thể.' },
    { num: 10, opts: ['cake', 'candy', 'biscuit', 'sugar'], ans: 3, exp: 'sugar (đường) là nguyên liệu không đếm được; cake, candy, biscuit là bánh kẹo thành phẩm.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-v4-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.I · Ex.4',
      page: 54,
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

  // PART 2.II GRAMMAR — Ex.1 (10 adverbs of frequency position)
  ...[
    { num: 1, q: 'She is on time for meetings. (always)', ans: ['She is always on time for meetings.'], exp: '"always" đứng sau động từ to be "is".' },
    { num: 2, q: 'I skip breakfast. (never)', ans: ['I never skip breakfast.'], exp: '"never" đứng trước động từ thường "skip".' },
    { num: 3, q: 'He goes to the gym after work. (usually)', ans: ['He usually goes to the gym after work.'], exp: '"usually" đứng trước động từ thường "goes".' },
    { num: 4, q: 'He is available on weekends. (seldom)', ans: ['He is seldom available on weekends.'], exp: '"seldom" đứng sau động từ to be "is".' },
    { num: 5, q: 'She is ready for meetings. (always)', ans: ['She is always ready for meetings.'], exp: '"always" đứng sau động từ to be "is".' },
    { num: 6, q: 'He eats fast food. (rarely)', ans: ['He rarely eats fast food.'], exp: '"rarely" đứng trước động từ thường "eats".' },
    { num: 7, q: 'They visit their grandparents on weekends. (often)', ans: ['They often visit their grandparents on weekends.'], exp: '"often" đứng trước động từ thường "visit".' },
    { num: 8, q: 'We watch movies on Friday nights. (sometimes)', ans: ['We sometimes watch movies on Friday nights.'], exp: '"sometimes" đứng trước động từ thường "watch".' },
    { num: 9, q: 'They are busy on weekdays. (often)', ans: ['They are often busy on weekdays.'], exp: '"often" đứng sau động từ to be "are".' },
    { num: 10, q: 'We are late for class. (sometimes)', ans: ['We are sometimes late for class.'], exp: '"sometimes" đứng sau động từ to be "are".' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u4-g1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.1',
      page: item.num <= 3 ? 54 : 55,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence with the adverb of frequency in brackets in the correct position.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Position of Adverbs of Frequency',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.2 (10 Choose correct option)
  ...[
    { num: 1, q: '______ do you like doing in your free time?', opts: ['What', 'When'], ans: 0, exp: 'Hỏi hoạt động thích làm dùng "What".' },
    { num: 2, q: 'What do you do ______ the weekend?', opts: ['at', 'in'], ans: 0, exp: 'Cụm từ đúng: "at the weekend" (hoặc "on the weekend").' },
    { num: 3, q: 'What does ______ like doing in her free time?', opts: ['he', 'she'], ans: 1, exp: 'Vế sau có "her free time" nên chủ ngữ là "she".' },
    { num: 4, q: '______ your birthday?', opts: ["When's", "Where's"], ans: 0, exp: 'Hỏi ngày sinh nhật dùng "When\'s your birthday?"' },
    { num: 5, q: 'Do you ______ to school on Sundays?', opts: ['go', 'play'], ans: 0, exp: 'Cụm từ "go to school" (đi học).' },
    { num: 6, q: 'What ______ you do on Mondays?', opts: ['do', 'does'], ans: 0, exp: 'Chủ ngữ "you" dùng trợ động từ "do".' },
    { num: 7, q: 'Is her birthday ______ September?', opts: ['in', 'on'], ans: 0, exp: 'Trước tên tháng đứng một mình dùng giới từ "in" (in September).' },
    { num: 8, q: 'What nationality ______ Hien?', opts: ['is', 'are'], ans: 0, exp: '"Hien" là ngôi 3 số ít nên dùng "is".' },
    { num: 9, q: 'What is the ______ today?', opts: ['month', 'date'], ans: 1, exp: 'Hỏi hôm nay ngày bao nhiêu: "What is the date today?"' },
    { num: 10, q: 'What does she like doing in her ______ time?', opts: ['spare', 'space'], ans: 0, exp: '"spare time" = "free time" (thời gian rảnh).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-g2-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.2',
      page: 55,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct word to complete the sentence.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 4 Grammar Choice',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.3 (5 matching sentence halves)
  wbMatch({
    id: 'g5-adv1-u4-g3-1',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.3',
    page: 55,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match the two halves to make complete sentences.',
    questionText: 'Match column A with column B:',
    pairs: [
      { leftText: '1. She is often tired', rightLetter: 'B', rightText: 'after work.' },
      { leftText: '2. He is never late for', rightLetter: 'A', rightText: 'meetings.' },
      { leftText: '3. What do you like doing in your', rightLetter: 'D', rightText: 'free time?' },
      { leftText: '4. What does', rightLetter: 'E', rightText: 'she do at the weekend?' },
      { leftText: '5. He likes', rightLetter: 'C', rightText: 'playing soccer.' },
    ],
    grammarPoint: 'Sentence Halves Matching',
    explanationVi: 'Đáp án: 1-B, 2-A, 3-D, 4-E, 5-C.',
  }),

  // PART 2.II GRAMMAR — Ex.4 (10 MCQ)
  ...[
    { num: 1, q: "What's your ______ of birth?", opts: ['week', 'time', 'day', 'date'], ans: 3, exp: '"date of birth" = ngày tháng năm sinh.' },
    { num: 2, q: "It's the twenty-ninth ______ January.", opts: ['in', 'to', 'of', 'on'], ans: 2, exp: 'Cách viết ngày trong tháng: "the + số thứ tự + of + tháng" → "the twenty-ninth of January".' },
    { num: 3, q: 'What do you want ______?', opts: ['drinking', 'drinks', 'drink', 'to drink'], ans: 3, exp: 'Cấu trúc: want + to V → "to drink".' },
    { num: 4, q: '______ is the date today?', opts: ['What', 'When', 'Where', 'How'], ans: 0, exp: 'Hỏi ngày hôm nay: "What is the date today?"' },
    { num: 5, q: 'Her ______ is on the twentieth of April.', opts: ['day', 'birthday', 'date', 'birth'], ans: 1, exp: '"Her birthday is on..." (Sinh nhật của cô ấy vào ngày...).' },
    { num: 6, q: 'His birthday is ______ the twenty-first of October.', opts: ['on', 'in', 'of', 'to'], ans: 0, exp: 'Trước ngày cụ thể dùng giới từ "on".' },
    { num: 7, q: "It's the ______ of December.", opts: ['first', 'one', 'once', 'oneth'], ans: 0, exp: 'Ngày mùng 1 dùng số thứ tự "first".' },
    { num: 8, q: "When's your birthday? – ______", opts: ["It's Monday.", "It's the second of December.", "It's on the fifth of May.", 'Happy birthday to you!'], ans: 2, exp: 'Trả lời ngày sinh nhật dùng "It\'s on the + số thứ tự + of + tháng."' },
    { num: 9, q: "When's ______ birthday?", opts: ['he', 'his', 'him', 'you'], ans: 1, exp: 'Trước danh từ "birthday" dùng tính từ sở hữu "his".' },
    { num: 10, q: 'He ______ some lemonade.', opts: ['to want', 'wanting', 'want', 'wants'], ans: 3, exp: 'Chủ ngữ ngôi 3 số ít "He" → thêm -s: "wants".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-g4-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.4',
      page: 56,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Unit 4 Grammar Practice',
      explanationVi: item.exp,
    })
  ),

  // PART 2.II GRAMMAR — Ex.5 (10 Error Correction)
  wbErrorExact({
    id: 'g5-adv1-u4-g5-1',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 1,
    sourceDocument: SRC,
    sentence: 'My classmate always is late for classes.',
    customTokens: ['My', 'classmate', 'always is', 'late', 'for', 'classes.'],
    wrongToken: 'always is',
    wrongTokenIndexOverride: 2,
    replacements: ['is always'],
    correctedSentence: 'My classmate is always late for classes.',
    explanationVi: 'Trạng từ tần suất "always" đứng SAU động từ to be → "is always".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-2',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 2,
    sourceDocument: SRC,
    sentence: 'What do you like do in your free time?',
    wrongToken: 'do',
    replacements: ['doing', 'to do'],
    correctedSentence: 'What do you like doing in your free time?',
    explanationVi: 'Sau "like" dùng V-ing → "doing".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-3',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 3,
    sourceDocument: SRC,
    sentence: 'What do you want drink? - I want some milk.',
    wrongToken: 'drink?',
    replacements: ['to drink', 'to drink?'],
    correctedSentence: 'What do you want to drink? - I want some milk.',
    explanationVi: 'Cấu trúc: want + to V → "to drink".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-4',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 4,
    sourceDocument: SRC,
    sentence: 'What do you do in the weekend?',
    wrongToken: 'in',
    replacements: ['at', 'on'],
    correctedSentence: 'What do you do at the weekend?',
    explanationVi: 'Cụm từ đúng là "at the weekend" hoặc "on the weekend", không dùng "in".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-5',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 5,
    sourceDocument: SRC,
    sentence: 'He reads always books.',
    customTokens: ['He', 'reads always', 'books.'],
    wrongToken: 'reads always',
    wrongTokenIndexOverride: 1,
    replacements: ['always reads'],
    correctedSentence: 'He always reads books.',
    explanationVi: 'Trạng từ tần suất "always" đứng TRƯỚC động từ thường → "always reads".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-6',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 6,
    sourceDocument: SRC,
    sentence: 'My birthday is on March.',
    wrongToken: 'on',
    replacements: ['in'],
    correctedSentence: 'My birthday is in March.',
    explanationVi: 'Trước tên tháng đứng riêng dùng giới từ "in" (in March).',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-7',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 7,
    sourceDocument: SRC,
    sentence: 'She drinks always coffee in the morning.',
    customTokens: ['She', 'drinks always', 'coffee', 'in', 'the', 'morning.'],
    wrongToken: 'drinks always',
    wrongTokenIndexOverride: 1,
    replacements: ['always drinks'],
    correctedSentence: 'She always drinks coffee in the morning.',
    explanationVi: '"always" đứng trước động từ thường → "always drinks".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-8',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 8,
    sourceDocument: SRC,
    sentence: 'He sometimes is late for class.',
    customTokens: ['He', 'sometimes is', 'late', 'for', 'class.'],
    wrongToken: 'sometimes is',
    wrongTokenIndexOverride: 1,
    replacements: ['is sometimes'],
    correctedSentence: 'He is sometimes late for class.',
    explanationVi: '"sometimes" đứng sau động từ to be → "is sometimes".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-9',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 9,
    sourceDocument: SRC,
    sentence: 'What does he likes doing in his free time?',
    wrongToken: 'likes',
    replacements: ['like'],
    correctedSentence: 'What does he like doing in his free time?',
    explanationVi: 'Sau trợ động từ "does", động từ chính để nguyên thể không -s → "like".',
  }),
  wbErrorExact({
    id: 'g5-adv1-u4-g5-10',
    unitId: 'g5-unit-4',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.II · Ex.5',
    page: 57,
    num: 10,
    sourceDocument: SRC,
    sentence: 'She likes listening music.',
    wrongToken: 'music.',
    replacements: ['to music', 'to music.'],
    correctedSentence: 'She likes listening to music.',
    explanationVi: 'Cụm từ đúng là "listen to music" → sửa "music" thành "to music".',
  }),

  // PART 2.III READING — Ex.1 (5 cloze MCQ, passage g5-adv1-u4-p1)
  ...[
    { num: 1, q: 'Blank (1): "Many guests are chatting (1) ______ the garden and in the living room."', opts: ['by', 'in', 'on', 'at'], ans: 1, exp: '"in the garden" = ở trong vườn.' },
    { num: 2, q: 'Blank (2): "They are Mary\'s friends and cousins, and everyone looks really (2) ______."', opts: ['unhappy', 'happiness', 'happily', 'happy'], ans: 3, exp: 'Sau động từ liên kết "looks" / "is" dùng tính từ "happy".' },
    { num: 3, q: 'Blank (3): "Everyone is gathering (3) ______ the dining table..."', opts: ['around', 'on', 'under', 'in'], ans: 0, exp: 'Quây quần quanh bàn ăn: "around the dining table".' },
    { num: 4, q: 'Blank (4): "Everyone is (4) ______ \\"Happy birthday to you, Mary\\"."', opts: ['sing', 'sings', 'to sing', 'singing'], ans: 3, exp: 'Thì Hiện tại tiếp diễn (is + V-ing) → "singing".' },
    { num: 5, q: 'Blank (5): "She feels super joyful (5) ______ she has received so many wonderful gifts."', opts: ['but', 'or', 'because', 'so'], ans: 2, exp: '"because" (bởi vì) giải thích nguyên nhân Mary rất vui.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-r1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'reading',
      passageId: 'g5-adv1-u4-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.III · Ex.1',
      page: 57,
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

  // PART 2.III READING — Ex.2 Task 1 (5 T/F, passage g5-adv1-u4-p2)
  ...[
    { num: 1, s: 'The student is on holiday and has a lot of free time.', t: true, exp: 'Đúng (True) – Sinh viên đang trong kỳ nghỉ và có rất nhiều thời gian rảnh.' },
    { num: 2, s: 'The student spends three hours at the gym every morning.', t: false, exp: 'Sai (False) – Đi tập gym chỉ mất khoảng 2 giờ (around two hours), không phải 3 giờ.' },
    { num: 3, s: 'The student watches historical documentaries because they study history and enjoy learning from them.', t: true, exp: 'Đúng (True) – Người viết học lịch sử và rất thích học từ phim tài liệu lịch sử.' },
    { num: 4, s: 'The student lives in a big city with many activities to do.', t: false, exp: 'Sai (False) – Người viết sống ở một thị trấn nhỏ (small town), không có nhiều hoạt động.' },
    { num: 5, s: "The student feels bad when they play video games for a long time because they don't think it's a productive activity.", t: true, exp: 'Đúng (True) – Đoạn cuối nêu rõ người viết thấy áy náy vì chơi game lâu không phải hoạt động hữu ích.' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u4-r2t1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'reading',
      passageId: 'g5-adv1-u4-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.III · Ex.2 · Task 1',
      page: 58,
      num: item.num,
      sourceDocument: SRC,
      statement: item.s,
      isTrue: item.t,
      explanationVi: item.exp,
    })
  ),

  // PART 2.III READING — Ex.2 Task 2 (5 MCQ, passage g5-adv1-u4-p2)
  ...[
    { num: 1, q: 'How old is the writer?', opts: ['18', '19', '20', '21'], ans: 1, exp: 'Câu đầu tiên nêu: "I am 19 years old."' },
    { num: 2, q: 'What is one activity the writer does every morning?', opts: ['Reading', 'Playing video games', 'Going to the gym', 'Watching documentaries'], ans: 2, exp: 'Mỗi buổi sáng người viết đi tập gym ("Every morning I go to the gym").' },
    { num: 3, q: 'How long does the writer watch documentaries each week?', opts: ['4 to 5 hours', '5 to 6 hours', '6 to 7 hours', '8 to 10 hours'], ans: 2, exp: '1,5 giờ × 4–5 lần/tuần ≈ 6 đến 7 giờ mỗi tuần (6 to 7 hours).' },
    { num: 4, q: 'What does the writer think about playing video games for a long time?', opts: ['It is a productive activity.', 'It is enjoyable but makes them feel bad.', 'It is a waste of time.', 'It is their favourite hobby.'], ans: 1, exp: 'Người viết thấy chơi game vui nhưng lại cảm thấy không tốt sau đó (enjoyable but makes them feel bad).' },
    { num: 5, q: 'What is the writer looking for?', opts: ['More video games', 'More time at the gym', 'More productive activities to do', 'More historical documentaries'], ans: 2, exp: 'Người viết đang tìm thêm các hoạt động hữu ích hơn (more productive hobbies/activities).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u4-r2t2-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'reading',
      passageId: 'g5-adv1-u4-p2',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.III · Ex.2 · Task 2',
      page: item.num <= 3 ? 58 : 59,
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

  // PART 2.IV WRITING — Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['What', 'you', 'at', 'do', 'the', 'do', 'weekend?'], answers: ['What do you do at the weekend?'], exp: 'Sắp xếp đúng: "What do you do at the weekend?"' },
    { num: 2, tokens: ['I', 'visit', 'grandparents', 'my', 'sometimes.'], answers: ['I sometimes visit my grandparents.'], exp: 'Trạng từ tần suất đứng trước động từ thường: "I sometimes visit my grandparents."' },
    { num: 3, tokens: ['often', 'She', 'attends', 'classes', 'yoga.'], answers: ['She often attends yoga classes.'], exp: 'Sắp xếp đúng: "She often attends yoga classes."' },
    { num: 4, tokens: ['like', 'video', 'playing', 'games', 'I.'], answers: ['I like playing video games.'], exp: 'Sắp xếp đúng: "I like playing video games."' },
    { num: 5, tokens: ['He', 'at', 'never', 'tired', 'a', 'is', 'long', 'after', 'day', 'work.'], answers: ['He is never tired after a long day at work.'], exp: 'Trạng từ "never" đứng sau "is": "He is never tired after a long day at work."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u4-w1-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.IV · Ex.1',
      page: 59,
      num: item.num,
      sourceDocument: SRC,
      tokens: item.tokens,
      answers: item.answers,
      explanationVi: item.exp,
    })
  ),

  // PART 2.IV WRITING — Ex.2 (10 Answer "How often...?" with frequency chart SVG)
  ...[
    { num: 1, q: 'How often do you exercise at the gym? (0%)', ans: ['I never exercise at the gym.'], exp: '0% = never → "I never exercise at the gym."' },
    { num: 2, q: 'How often does she go to the cinema? (5%)', ans: ['She rarely goes to the cinema.'], exp: '5% = rarely, chia "goes" với "She" → "She rarely goes to the cinema."' },
    { num: 3, q: 'How often do they have team meetings? (30%)', ans: ['They occasionally have team meetings.'], exp: '30% = occasionally → "They occasionally have team meetings."' },
    { num: 4, q: 'How often do you read books? (80%)', ans: ['I generally read books.'], exp: '80% = generally → "I generally read books."' },
    { num: 5, q: 'How often does he check his email? (15%)', ans: ['He seldom checks his email.'], exp: '15% = seldom, chia "checks" với "He" → "He seldom checks his email."' },
    { num: 6, q: 'How often do we have to submit reports? (50%)', ans: ['We sometimes have to submit reports.'], exp: '50% = sometimes → "We sometimes have to submit reports."' },
    { num: 7, q: 'How often do you eat out at restaurants? (100%)', ans: ['I always eat out at restaurants.'], exp: '100% = always → "I always eat out at restaurants."' },
    { num: 8, q: 'How often does your family go on vacation? (90%)', ans: ['My family usually goes on vacation.'], exp: '90% = usually → "My family usually goes on vacation."' },
    { num: 9, q: 'How often do you clean your house? (70%)', ans: ['I often clean my house.'], exp: '70% = often → "I often clean my house."' },
    { num: 10, q: 'How often does the bus arrive at your stop? (100%)', ans: ['The bus always arrives at my stop.'], exp: '100% = always → "The bus always arrives at my stop."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u4-w2-${item.num}`,
      unitId: 'g5-unit-4',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 4 · Part 2.IV · Ex.2',
      page: 60,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: '/assets/g5-adv-hk1/u4-freq-chart-map.svg',
      instruction: 'Look at the frequency chart and write a full sentence answering the question using the matching adverb of frequency.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Adverbs of Frequency Scale (0%–100%)',
      explanationVi: item.exp,
    })
  ),
];

export const G5_ADV_HK1_U3_U4_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
