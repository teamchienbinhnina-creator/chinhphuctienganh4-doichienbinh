import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK2_SOURCE_DOC } from './workbookBank/catalog';
import {
  wbError,
  wbFillBlank,
  wbLetterReorder,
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

function wbErrorExact(
  cfg: Parameters<typeof wbError>[0] & {
    customTokens?: string[];
    wrongTokenIndexOverride?: number;
  }
): QuestionItem {
  const q = wbError(cfg);
  if (q.errorCorrection && (cfg.customTokens || cfg.wrongTokenIndexOverride !== undefined)) {
    q.errorCorrection = {
      ...q.errorCorrection,
      sentenceTokens: cfg.customTokens ?? q.errorCorrection.sentenceTokens,
      wrongTokenIndex: cfg.wrongTokenIndexOverride ?? q.errorCorrection.wrongTokenIndex,
    };
  }
  return q;
}

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs2-u19-p1-cloze',
    title: 'Unit 19 (Luyện chuyên sâu) – Ex.9: Tokyo (Điền từ vào đoạn văn)',
    page: 117,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u19-tokyo.svg',
    content:
      "Tokyo is the capital city of (1) ___. It's a big and fantastic city. It's about 3700 kilometres (2) ___ Ha Noi to Tokyo, so you can get there by plane. In Tokyo, you can (3) ___ lots of beautiful places. You can visit the famous Senso-ji Temple. It's in the Asakusa area. And you can (4) ___ up the Tokyo Skytree. It's very high - 634 metres! There are also many (5) ___ things to do. You can go shopping in the famous Shibuya area. You can also visit the Tsukiji Fish Market. It's one of the biggest fish markets in the world! You can eat (6) ___ sushi there. Tokyo is an ideal place to visit during the holiday. Do you want to visit this city?",
  }),
  wbPassage({
    id: 'g5-lcs2-u19-p1',
    title: 'Unit 19 (Luyện chuyên sâu) – Ex.10: Tokyo (Đọc hiểu Đúng / Sai)',
    page: 117,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u19-tokyo.svg',
    content:
      "Tokyo is the capital city of Japan. It's a big and fantastic city. It's about 3700 kilometres from Ha Noi to Tokyo, so you can get there by plane. In Tokyo, you can see lots of beautiful places. You can visit the famous Senso-ji Temple. It's in the Asakusa area. And you can go up the Tokyo Skytree. It's very high - 634 metres! There are also many exciting things to do. You can go shopping in the famous Shibuya area. You can also visit the Tsukiji Fish Market. It's one of the biggest fish markets in the world! You can eat delicious sushi there. Tokyo is an ideal place to visit during the holiday. Do you want to visit this city?",
  }),
  wbPassage({
    id: 'g5-lcs2-u20-p1',
    title: 'Unit 20 (Luyện chuyên sâu) – Ex.9 & Ex.10: Phuong’s Summer Trip to Quang Ninh Province',
    page: 131,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u20-ha-long-bay.svg',
    content:
      'My name is Phuong. Last summer, I went to Ho Chi Minh City. I had a wonderful time there. This summer, I am going to spend my holidays in Quang Ninh Province. I am going to travel there by car with my family. Firstly, we are going to visit Ha Long Bay. The bay is famous for its beautiful scenery and limestone islands. We are going to take a boat tour around the bay to see the stunning caves. After that, we are going to try some delicious seafood at the local restaurants. In the afternoon, we are going to visit the Quang Ninh Museum to learn about the history and culture of the region. I am really excited about this trip. I cannot wait to make unforgettable memories with my family in Quang Ninh Province!',
  }),
];

export const G5_INTENSIVE_HK2_U19_U20_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const U19_EX2_BANK = ['pity', 'fantastic', 'about', 'think', 'kilometre'];
const U19_EX6_BANK = [
  'Ban Gioc Waterfall',
  'Petronas Twin Towers',
  'Sydney Opera House',
  'Hoi An Ancient Town',
  'Ba Be Lake',
  'Huong Pagoda',
  'Mui Ne Beach',
  'Dau Go Cave',
];

const U20_EX3_BANK = [
  'join a music club',
  'visit a forest',
  'grow vegetables',
  'practise swimming',
  'learn a new language',
  'go camping',
];

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 19: PLACES OF INTEREST (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 113–122)
  // =========================================================================

  // Exercise 1 (tr. 113–114): Mark the sentence intonation (↘ Falling) or (↗ Rising) (8 câu)
  ...(
    [
      { num: 1, page: 113, s: 'What do you think of Do Son Beach?', ci: 0, vi: 'Câu hỏi Wh- (What...?) → Xuống giọng cuối câu (↘ Falling).' },
      { num: 2, page: 113, s: 'How far is it from Sa Pa to Ho Chi Minh City?', ci: 0, vi: 'Câu hỏi Wh- (How far...?) → Xuống giọng cuối câu (↘ Falling).' },
      { num: 3, page: 114, s: "We're going to Hoi An Ancient Town this weekend.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 4, page: 114, s: 'Do you think Ba Be Lake is peaceful?', ci: 1, vi: 'Câu hỏi Yes/No (Do you...?) → Lên giọng cuối câu (↗ Rising).' },
      { num: 5, page: 114, s: 'I think Ha Long Bay is beautiful.', ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 6, page: 114, s: "It's about one kilometre from our school to the theatre.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 7, page: 114, s: 'Is Huong Pagoda beautiful and exciting?', ci: 1, vi: 'Câu hỏi Yes/No (Is...?) → Lên giọng cuối câu (↗ Rising).' },
      { num: 8, page: 114, s: 'Do you want to go to Ban Gioc Waterfall with us?', ci: 1, vi: 'Câu hỏi Yes/No (Do you...?) → Lên giọng cuối câu (↗ Rising).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u19-ex1-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.1 (Intonation ↘ / ↗)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn ngữ điệu đúng ở cuối câu: Xuống giọng (↘ Falling) hay Lên giọng (↗ Rising).',
      questionText: `Mark the sentence intonation: "${it.s}"`,
      options: ['Falling intonation (↘)', 'Rising intonation (↗)'],
      correctIndex: it.ci,
      grammarPoint: 'Falling ↘ & Rising ↗ Intonation (Unit 19)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 114): Read and complete from word bank (5 câu)
  ...(
    [
      {
        num: 1,
        q: "Judy: What do you think of the Hanoi Opera House?\nLinda: I think it's ___.",
        ans: ['fantastic'],
        vi: 'I think it’s fantastic = Tớ nghĩ nó thật tuyệt vời.',
      },
      {
        num: 2,
        q: "Kien: How far is it from your house to your school?\nHiep: It's about one ___.",
        ans: ['kilometre'],
        vi: 'one kilometre = khoảng một ki-lô-mét (số ít sau one).',
      },
      {
        num: 3,
        q: "Rose: It's a ___ you didn't come to Hyde Park with us.\nLisa: I had to look after my sister.",
        ans: ['pity'],
        vi: 'It’s a pity... = Thật đáng tiếc vì...',
      },
      {
        num: 4,
        q: "Kevin: Is Ho Guom Walking Streets far from here?\nHuong: Yes, it is. It's ___ ten kilometres.",
        ans: ['about'],
        vi: 'It’s about ten kilometres = Khoảng 10 ki-lô-mét.',
      },
      {
        num: 5,
        q: "John: Do you ___ Dam Sen Water Park is peaceful?\nAlan: No, I don't.",
        ans: ['think'],
        vi: 'Do you think ...? = Cậu có nghĩ rằng ... không?',
      },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u19-ex2-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.2 (Read, Complete & Read Aloud)',
      page: 114,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong hộp (pity, fantastic, about, think, kilometre) hoàn thành hội thoại rồi luyện đọc to đúng ngữ điệu.',
      questionText: it.q,
      wordBank: [...U19_EX2_BANK],
      answers: [...it.ans],
      grammarPoint: 'Unit 19 Key Words & Sentence Intonation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 114): Pick out a redundant letter to make the correct word (10 câu)
  ...(
    [
      { num: 1, raw: 'peacecful', ans: 'peaceful', extra: 'c', vi: 'Bỏ chữ thừa "c" → peaceful (yên bình).' },
      { num: 2, raw: 'exsciting', ans: 'exciting', extra: 's', vi: 'Bỏ chữ thừa "s" → exciting (thú vị, hào hứng).' },
      { num: 3, raw: 'waterfaoll', ans: 'waterfall', extra: 'o', vi: 'Bỏ chữ thừa "o" → waterfall (thác nước).' },
      { num: 4, raw: 'famntastic', ans: 'fantastic', extra: 'm', vi: 'Bỏ chữ thừa "m" → fantastic (tuyệt vời).' },
      { num: 5, raw: 'beautifull', ans: 'beautiful', extra: 'l', vi: 'Bỏ chữ thừa "l" → beautiful (xinh đẹp).' },
      { num: 6, raw: 'pagooda', ans: 'pagoda', extra: 'o', vi: 'Bỏ chữ thừa "o" → pagoda (ngôi chùa).' },
      { num: 7, raw: 'kiloumetre', ans: 'kilometre', extra: 'u', vi: 'Bỏ chữ thừa "u" → kilometre (ki-lô-mét).' },
      { num: 8, raw: 'famouse', ans: 'famous', extra: 'e', vi: 'Bỏ chữ thừa "e" → famous (nổi tiếng).' },
      { num: 9, raw: 'interessting', ans: 'interesting', extra: 's', vi: 'Bỏ chữ thừa "s" → interesting (thú vị).' },
      { num: 10, raw: 'differeont', ans: 'different', extra: 'o', vi: 'Bỏ chữ thừa "o" → different (khác nhau).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u19-ex3-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.3 (Remove Redundant Letter)',
      page: 114,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Bỏ 1 chữ cái thừa để viết lại từ tiếng Anh đúng chính tả (Unit 19).',
      questionText: `Bỏ 1 chữ cái thừa trong "${it.raw}" → ___`,
      answers: [it.ans],
      grammarPoint: 'Unit 19 Spelling Accuracy',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 115): Circle the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['island', 'museum', 'cave', 'weekend'], ci: 3, vi: 'weekend là thời gian (cuối tuần); island, museum, cave là địa điểm.' },
      { num: 2, opts: ['beauty', 'exciting', 'fantastic', 'peaceful'], ci: 0, vi: 'beauty là danh từ (vẻ đẹp); exciting, fantastic, peaceful là tính từ.' },
      { num: 3, opts: ['place', 'enjoy', 'food', 'hotel'], ci: 1, vi: 'enjoy là động từ (tận hưởng); place, food, hotel là danh từ.' },
      { num: 4, opts: ['eat', 'build', 'come', 'sea'], ci: 3, vi: 'sea là danh từ (biển); eat, build, come là động từ.' },
      { num: 5, opts: ['sandcastle', 'famous', 'interesting', 'pretty'], ci: 0, vi: 'sandcastle là danh từ (lâu đài cát); famous, interesting, pretty là tính từ.' },
      { num: 6, opts: ['lake', 'park', 'think', 'beach'], ci: 2, vi: 'think là động từ (nghĩ); lake, park, beach là địa điểm.' },
      { num: 7, opts: ['kilometre', 'centre', 'metre', 'centimetre'], ci: 1, vi: 'centre là danh từ chỉ trung tâm; kilometre, metre, centimetre là đơn vị đo độ dài.' },
      { num: 8, opts: ['visit', 'summer', 'winter', 'autumn'], ci: 0, vi: 'visit là động từ (thăm); summer, winter, autumn là các mùa trong năm.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u19-ex4-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.4 (Odd One Out)',
      page: 115,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại so với 3 từ còn lại (Circle the odd one out).',
      questionText: `Choose the odd one out (Câu ${it.num}):`,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Vocabulary Categorization (Unit 19)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 115): Rearrange the letters to make meaningful words (8 câu)
  ...(
    [
      { num: 1, scrambled: 'a-t-t-a-c-f-i-s-n', ans: 'fantastic', vi: 'fantastic = tuyệt vời (bắt đầu bằng chữ f).' },
      { num: 2, scrambled: 'u-i-a-l-u-b-e-f-t', ans: 'beautiful', vi: 'beautiful = xinh đẹp (bắt đầu bằng chữ b).' },
      { num: 3, scrambled: 'a-l-l-e-w-f-a-t-r', ans: 'waterfall', vi: 'waterfall = thác nước (bắt đầu bằng chữ w).' },
      { num: 4, scrambled: 'i-c-x-n-e-g-t-i', ans: 'exciting', vi: 'exciting = hào hứng, sôi động (bắt đầu bằng chữ e).' },
      { num: 5, scrambled: 'r-p-e-y-t-t', ans: 'pretty', vi: 'pretty = xinh xắn (bắt đầu bằng chữ p).' },
      { num: 6, scrambled: 'e-d-t-i-f-r-n-e-f', ans: 'different', vi: 'different = khác nhau (bắt đầu bằng chữ d).' },
      { num: 7, scrambled: 'p-e-c-l-a-f-u-e', ans: 'peaceful', vi: 'peaceful = yên bình (bắt đầu bằng chữ p).' },
      { num: 8, scrambled: 'f-a-s-m-o-u', ans: 'famous', vi: 'famous = nổi tiếng (bắt đầu bằng chữ f).' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `g5-lcs2-u19-ex5-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.5 (Rearrange Letters)',
      page: 115,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.scrambled,
      answer: it.ans,
      grammarPoint: 'Unit 19 Adjectives & Places Spelling',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 115–116): Look at the pictures and write the correct phrase in the box (8 tranh)
  ...(
    [
      { num: 1, page: 115, ans: 'Dau Go Cave', img: '/assets/g5-intensive-hk2/u19-dau-go-cave.svg', vi: 'Tranh Hang Đầu Gỗ ở vịnh Hạ Long → Dau Go Cave.' },
      { num: 2, page: 115, ans: 'Sydney Opera House', img: '/assets/g5-intensive-hk2/u19-sydney-opera.svg', vi: 'Tranh Nhà hát Con Sò ở Sydney (Úc) → Sydney Opera House.' },
      { num: 3, page: 116, ans: 'Ba Be Lake', img: '/assets/g5-intensive-hk2/u19-ba-be-lake.svg', vi: 'Tranh Hồ Ba Bể (Bắc Kạn) → Ba Be Lake.' },
      { num: 4, page: 116, ans: 'Ban Gioc Waterfall', img: '/assets/g5-intensive-hk2/u19-ban-gioc.svg', vi: 'Tranh Thác Bản Giốc (Cao Bằng) → Ban Gioc Waterfall.' },
      { num: 5, page: 116, ans: 'Huong Pagoda', img: '/assets/g5-intensive-hk2/u19-huong-pagoda.svg', vi: 'Tranh Chùa Hương (Hà Nội) → Huong Pagoda.' },
      { num: 6, page: 116, ans: 'Hoi An Ancient Town', img: '/assets/g5-intensive-hk2/u19-hoi-an.svg', vi: 'Tranh Phố cổ Hội An (Quảng Nam) → Hoi An Ancient Town.' },
      { num: 7, page: 116, ans: 'Petronas Twin Towers', img: '/assets/g5-intensive-hk2/u19-petronas.svg', vi: 'Tranh Tháp Đôi Petronas (Malaysia) → Petronas Twin Towers.' },
      { num: 8, page: 116, ans: 'Mui Ne Beach', img: '/assets/g5-intensive-hk2/u19-mui-ne.svg', vi: 'Tranh Biển Mũi Né (Bình Thuận) → Mui Ne Beach.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u19-ex6-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.6 (Look & Write Places)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh thắng cảnh nổi tiếng và chọn đúng tên địa danh trong hộp.',
      questionText: `Tranh ${it.num}: Tên địa danh nổi tiếng trong hình là ___`,
      wordBank: [...U19_EX6_BANK],
      answers: [it.ans],
      grammarPoint: 'Famous Places of Interest (Unit 19)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 116–117): Choose the correct options to complete the sentences (8 câu)
  ...(
    [
      { num: 1, page: 116, q: 'What do your parents think ___ Sam Son Beach?', opts: ['of', 'in', 'by', 'to'], ci: 0, vi: 'Cấu trúc hỏi cảm nhận: What do/does + S + think of + địa điểm?' },
      { num: 2, page: 116, q: '___ about 500 metres from our school to Hoan Kiem Lake.', opts: ["They're", "There's", "It's", 'There are'], ci: 2, vi: 'Nói khoảng cách luôn dùng chủ ngữ giả "It’s about ... from A to B."' },
      { num: 3, page: 116, q: 'Cuc Phuong National Park ___ beautiful and peaceful.', opts: ['are', 'is', 'does', 'have'], ci: 1, vi: 'Cuc Phuong National Park là danh từ số ít + tính từ → dùng "is".' },
      { num: 4, page: 116, q: 'Do you want to go to Huong Pagoda ___ us? - Yes, I do.', opts: ['to', 'on', 'in', 'with'], ci: 3, vi: 'go with us = đi cùng chúng tôi.' },
      { num: 5, page: 116, q: 'Phu Quoc Island is a famous ___ in Viet Nam.', opts: ['song', 'food', 'place', 'hotel'], ci: 2, vi: 'a famous place = một địa điểm nổi tiếng.' },
      { num: 6, page: 117, q: 'You can ___ different street foods in Bangkok, Thailand.', opts: ['eat', 'stay', 'swim', 'build'], ci: 0, vi: 'eat different street foods = ăn nhiều món ăn đường phố khác nhau.' },
      { num: 7, page: 117, q: 'How ___ is it from Ha Noi to Da Nang? - About 760 kilometres.', opts: ['many', 'much', 'often', 'far'], ci: 3, vi: 'Hỏi khoảng cách: How far is it from A to B?' },
      { num: 8, page: 117, q: 'There are many interesting things ___ in Seoul.', opts: ['did', 'to do', 'does', 'to doing'], ci: 1, vi: 'things to do = nhiều việc để làm.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u19-ex7-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.7 (Grammar MCQ)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất (A, B, C hoặc D) để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Opinions & Distances (Unit 19)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 117): Match column A with column B (6 cặp)
  wbMatch({
    id: 'g5-lcs2-u19-ex8-1',
    unitId: 'g5-unit-19',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.8 (Match A & B)',
    page: 117,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B (6 cặp).',
    questionText: 'Nối câu hỏi và câu trả lời về các địa danh nổi tiếng:',
    pairs: [
      { leftText: '1. What do you think of Ha Long Bay?', rightLetter: 'B', rightText: "I think it's attractive." },
      { leftText: '2. Do you think London is exciting?', rightLetter: 'E', rightText: "Yes, I do. I think it's exciting and pretty." },
      { leftText: '3. How far is it from Ba Na Hills to Hoi An Ancient Town?', rightLetter: 'F', rightText: "It's about 60 kilometres." },
      { leftText: '4. What are the Petronas Twin Towers like?', rightLetter: 'A', rightText: "They're fantastic." },
      { leftText: '5. Is the Sydney Opera House near here?', rightLetter: 'D', rightText: 'Yes, it is. About 400 metres.' },
      { leftText: '6. What can you do at My Khe Beach?', rightLetter: 'C', rightText: 'I can swim in the sea and build sandcastles.' },
    ],
    grammarPoint: 'Unit 19 Q&A Matching',
    explanationVi: 'Đáp án SGK: 1-B, 2-E, 3-F, 4-A, 5-D, 6-C.',
  }),

  // Exercise 9 (tr. 117–118): Choose the correct options to fill in the blanks (Tokyo passage, 6 câu)
  ...(
    [
      { num: 1, page: 117, opts: ['America', 'Viet Nam', 'China', 'Japan'], ci: 3, vi: 'Tokyo là thủ đô của Nhật Bản (Japan).' },
      { num: 2, page: 117, opts: ['to', 'on', 'from', 'of'], ci: 2, vi: 'Cấu trúc khoảng cách: from Ha Noi to Tokyo.' },
      { num: 3, page: 117, opts: ['see', 'do', 'eat', 'swim'], ci: 0, vi: 'see lots of beautiful places = ngắm nhiều địa điểm đẹp.' },
      { num: 4, page: 118, opts: ['goes', 'went', 'go', 'going'], ci: 2, vi: 'Sau "can" dùng động từ nguyên mẫu → can go up.' },
      { num: 5, page: 118, opts: ['excite', 'excitement', 'excitingly', 'exciting'], ci: 3, vi: 'Trước danh từ "things" cần tính từ → exciting things.' },
      { num: 6, page: 118, opts: ['delicious', 'friendly', 'noisy', 'strong'], ci: 0, vi: 'eat delicious sushi = ăn món sushi ngon tuyệt.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u19-ex9-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.9 (Cloze Reading: Tokyo)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs2-u19-p1-cloze',
      instruction: 'Đọc đoạn văn về thành phố Tokyo và chọn đáp án đúng cho chỗ trống.',
      questionText: `Chọn đáp án đúng cho chỗ trống (${it.num}):`,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Cloze (Tokyo)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 118): Read the text again and decide True or False (6 câu)
  ...(
    [
      { num: 1, stmt: 'Tokyo is a small and peaceful city.', isTrue: false, vi: 'Sai — Trong bài: "It’s a big and fantastic city."' },
      { num: 2, stmt: 'Ha Noi is very near Tokyo.', isTrue: false, vi: 'Sai — Cách khoảng 3700 km nên phải đi máy bay, không hề gần.' },
      { num: 3, stmt: 'Senso-ji Temple is a famous temple in the Asakusa area.', isTrue: true, vi: 'Đúng — "You can visit the famous Senso-ji Temple. It’s in the Asakusa area."' },
      { num: 4, stmt: "The Tokyo Skytree's height is 634 metres.", isTrue: true, vi: 'Đúng — "Tokyo Skytree. It’s very high - 634 metres!"' },
      { num: 5, stmt: 'There are a lot of things to do in Tokyo.', isTrue: true, vi: 'Đúng — "There are also many exciting things to do."' },
      { num: 6, stmt: 'The Tsukiji Fish Market is the smallest fish market in Japan.', isTrue: false, vi: 'Sai — "It’s one of the biggest fish markets in the world!" (lớn nhất, không phải nhỏ nhất).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u19-ex10-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.10 (Reading True / False)',
      page: 118,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs2-u19-p1',
      statement: it.stmt,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 118–119): Make questions and answers using the given words (8 câu)
  ...(
    [
      {
        num: 1,
        page: 118,
        cue: 'Huong Pagoda / quiet and peaceful',
        qAns: ['What do you think of Huong Pagoda?'],
        aAns: ["I think it's quiet and peaceful.", 'I think it is quiet and peaceful.'],
        vi: 'What do you think of Huong Pagoda? → I think it’s quiet and peaceful.',
      },
      {
        num: 2,
        page: 118,
        cue: 'the Petronas Twin Towers / pretty and fantastic',
        qAns: ['What do you think of the Petronas Twin Towers?'],
        aAns: ["I think they're pretty and fantastic.", 'I think they are pretty and fantastic.'],
        vi: 'the Petronas Twin Towers (số nhiều) → I think they’re pretty and fantastic.',
      },
      {
        num: 3,
        page: 118,
        cue: 'Hoi An Ancient Town / exciting',
        qAns: ['What do you think of Hoi An Ancient Town?'],
        aAns: ["I think it's exciting.", 'I think it is exciting.'],
        vi: 'What do you think of Hoi An Ancient Town? → I think it’s exciting.',
      },
      {
        num: 4,
        page: 118,
        cue: 'Cua Lo Beach / noisy and interesting',
        qAns: ['What do you think of Cua Lo Beach?'],
        aAns: ["I think it's noisy and interesting.", 'I think it is noisy and interesting.'],
        vi: 'What do you think of Cua Lo Beach? → I think it’s noisy and interesting.',
      },
      {
        num: 5,
        page: 119,
        cue: 'Ban Gioc Waterfall / attractive and peaceful',
        qAns: ['What do you think of Ban Gioc Waterfall?'],
        aAns: ["I think it's attractive and peaceful.", 'I think it is attractive and peaceful.'],
        vi: 'What do you think of Ban Gioc Waterfall? → I think it’s attractive and peaceful.',
      },
      {
        num: 6,
        page: 119,
        cue: 'New York / large and busy',
        qAns: ['What do you think of New York?'],
        aAns: ["I think it's large and busy.", 'I think it is large and busy.'],
        vi: 'What do you think of New York? → I think it’s large and busy.',
      },
      {
        num: 7,
        page: 119,
        cue: 'the Sydney Opera House / beautiful',
        qAns: ['What do you think of the Sydney Opera House?'],
        aAns: ["I think it's beautiful.", 'I think it is beautiful.'],
        vi: 'What do you think of the Sydney Opera House? → I think it’s beautiful.',
      },
      {
        num: 8,
        page: 119,
        cue: 'Ba Na Hills / fantastic and exciting',
        qAns: ['What do you think of Ba Na Hills?'],
        aAns: ["I think it's fantastic and exciting.", 'I think it is fantastic and exciting.', "I think they're fantastic and exciting."],
        vi: 'What do you think of Ba Na Hills? → I think it’s fantastic and exciting.',
      },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u19-ex11-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.11 (Make Q&A)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào từ gợi ý, viết câu hỏi "What do you think of ...?" và câu trả lời "I think it’s / they’re ...".',
      questionText: `Gợi ý ${it.num}: ${it.cue}`,
      segments: ['Question: ', '\nAnswer: ', ''],
      blanks: [{ answers: [...it.qAns] }, { answers: [...it.aAns] }],
      grammarPoint: 'What do you think of ...? — I think it’s/they’re ...',
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 119): Read and fill in the blanks (Anna & Hoa dialogue, 6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u19-ex12-1',
    unitId: 'g5-unit-19',
    part: 'reading',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.12 (Dialogue Cloze)',
    page: 119,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u19-mui-ne.svg',
    instruction: 'Điền 1 từ thích hợp vào mỗi chỗ trống để hoàn thành đoạn hội thoại giữa Anna và Hoa.',
    questionText: 'Hoàn thành đoạn hội thoại về chuyến đi đảo Cát Bà:',
    segments: [
      'Anna: Where (1) ',
      ' you go last weekend, Hoa?\nHoa: I went to Cat Ba Island (2) ',
      ' my family.\nAnna: (3) ',
      " far is it from Ha Noi to Cat Ba Island?\nHoa: It's about 150 kilometres.\nAnna: So how did you get there?\nHoa: We went to Hai Phong City (4) ",
      ' car, then we took a ferry to Cat Ba Island.\nAnna: Great! (5) ',
      " do you think of Cat Ba Island?\nHoa: I think it's attractive (6) ",
      " exciting. It's a great place to visit during summer.",
    ],
    blanks: [
      { answers: ['did'] },
      { answers: ['with'] },
      { answers: ['How', 'how'] },
      { answers: ['by'] },
      { answers: ['What', 'what'] },
      { answers: ['and'] },
    ],
    grammarPoint: 'Unit 19 Dialogue Completion',
    explanationVi: 'Đáp án SGK: (1) did, (2) with, (3) How, (4) by, (5) What, (6) and.',
  }),

  // Exercise 13 (tr. 119–120): Look at the table and write questions and answers about distance (7 câu #1–7)
  ...(
    [
      { num: 1, p1: 'London', p2: 'Paris', dist: '344' },
      { num: 2, p1: 'Thu Le Zoo', p2: 'West Lake', dist: '9' },
      { num: 3, p1: 'Ha Noi', p2: 'Hai Phong', dist: '120' },
      { num: 4, p1: 'Ha Long Bay', p2: 'Hue', dist: '790' },
      { num: 5, p1: 'Da Nang', p2: 'Hoi An', dist: '29' },
      { num: 6, p1: 'Hyde Park', p2: 'Central London', dist: '3' },
      { num: 7, p1: 'your house', p2: 'Ba Vi National Park', dist: '5' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u19-ex13-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.13 (Distance Q&A Table)',
      page: 120,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Nhìn thông tin khoảng cách trong bảng, viết câu hỏi "How far is it from ... to ...?" và câu trả lời "It’s about ... kilometres.".',
      questionText: `Bảng dòng ${it.num}: Place 1: ${it.p1} | Place 2: ${it.p2} | Distance: ${it.dist} km`,
      segments: ['Question: ', '\nAnswer: ', ''],
      blanks: [
        { answers: [`How far is it from ${it.p1} to ${it.p2}?`] },
        {
          answers: [
            `It's about ${it.dist} kilometres.`,
            `It is about ${it.dist} kilometres.`,
            `It's about ${it.dist} kilometers.`,
            `It is about ${it.dist} kilometers.`,
            `It's about ${it.dist} km.`,
          ],
        },
      ],
      grammarPoint: 'How far is it from A to B? — It’s about ... kilometres.',
      explanationVi: `How far is it from ${it.p1} to ${it.p2}? → It’s about ${it.dist} kilometres.`,
    })
  ),

  // Exercise 14 (tr. 120): Write questions for the underlined words (6 câu)
  ...(
    [
      {
        num: 1,
        q: "Đặt câu hỏi cho phần in đậm: I think Ban Gioc Waterfall is **fantastic**.",
        ans: ['What do you think of Ban Gioc Waterfall?'],
        vi: 'Hỏi cảm nhận về địa danh → What do you think of Ban Gioc Waterfall?',
      },
      {
        num: 2,
        q: "Đặt câu hỏi cho phần in đậm: It's about **29 kilometres** from Da Nang to Hoi An.",
        ans: ['How far is it from Da Nang to Hoi An?'],
        vi: 'Hỏi khoảng cách giữa hai nơi → How far is it from Da Nang to Hoi An?',
      },
      {
        num: 3,
        q: 'Đặt câu hỏi cho phần in đậm: She thinks Hoi An Old Town is **peaceful and beautiful**.',
        ans: ['What does she think of Hoi An Old Town?'],
        vi: 'Hỏi cảm nhận của ngôi 3 số ít "she" → What does she think of Hoi An Old Town?',
      },
      {
        num: 4,
        q: "Đặt câu hỏi cho phần in đậm: It's about **120 kilometres** from Ha Noi to Hai Phong.",
        ans: ['How far is it from Ha Noi to Hai Phong?'],
        vi: 'Hỏi khoảng cách từ Hà Nội đến Hải Phòng → How far is it from Ha Noi to Hai Phong?',
      },
      {
        num: 5,
        q: 'Đặt câu hỏi cho phần in đậm: They think Sydney Opera House is **exciting**.',
        ans: ['What do they think of Sydney Opera House?'],
        vi: 'Hỏi cảm nhận của "they" → What do they think of Sydney Opera House?',
      },
      {
        num: 6,
        q: 'Đặt câu hỏi cho phần in đậm: I went to **Ba Be Lake** last summer.',
        ans: ['Where did you go last summer?'],
        vi: 'Hỏi địa điểm đã đi trong quá khứ (last summer) → Where did you go last summer?',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u19-ex14-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.14 (Make Questions)',
      page: 120,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi cho phần in đậm về cảm nhận địa danh và khoảng cách.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'What do you think of ...? / How far is it from ... to ...?',
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 121): Underline the mistake in each sentence and correct it (8 câu)
  ...(
    [
      {
        num: 1,
        sentence: 'My sister think Bai Dinh Pagoda is peaceful.',
        wrong: 'think',
        reps: ['thinks'],
        fixed: 'My sister thinks Bai Dinh Pagoda is peaceful.',
        vi: 'Chủ ngữ ngôi 3 số ít "My sister" → chia động từ "thinks".',
      },
      {
        num: 2,
        sentence: "How far it is from Linh's house to the aquarium?",
        wrong: 'it is',
        reps: ['is it'],
        fixed: "How far is it from Linh's house to the aquarium?",
        customTokens: ['How', 'far', 'it is', 'from', "Linh's", 'house', 'to', 'the', 'aquarium?'],
        wrongIdx: 2,
        vi: 'Trong câu hỏi phải đảo "is" lên trước "it" → How far is it...?',
      },
      {
        num: 3,
        sentence: "It's about 10 kilometre from here.",
        wrong: 'kilometre',
        reps: ['kilometres'],
        fixed: "It's about 10 kilometres from here.",
        vi: 'Số lượng 10 (> 1) phải dùng danh từ số nhiều "kilometres".',
      },
      {
        num: 4,
        sentence: 'There are many interesting thing to see in Beijing.',
        wrong: 'thing',
        reps: ['things'],
        fixed: 'There are many interesting things to see in Beijing.',
        vi: 'Sau "many" phải dùng danh từ số nhiều → things.',
      },
      {
        num: 5,
        sentence: 'Hoi An Ancient Town is an famous place in Viet Nam.',
        wrong: 'an',
        reps: ['a'],
        fixed: 'Hoi An Ancient Town is a famous place in Viet Nam.',
        vi: '"famous" bắt đầu bằng phụ âm /f/ → dùng mạo từ "a".',
      },
      {
        num: 6,
        sentence: "Duong's go to Ngo Mon Square this weekend.",
        wrong: 'go',
        reps: ['going'],
        fixed: "Duong's going to Ngo Mon Square this weekend.",
        vi: 'Sau "Duong’s (= Duong is)" dùng V-ing chỉ kế hoạch → going.',
      },
      {
        num: 7,
        sentence: 'There are about 300 kilometres from my house to Da Lat.',
        wrong: 'There are',
        reps: ['It is', "It's"],
        fixed: 'It is about 300 kilometres from my house to Da Lat.',
        customTokens: ['There are', 'about', '300', 'kilometres', 'from', 'my', 'house', 'to', 'Da', 'Lat.'],
        wrongIdx: 0,
        vi: 'Chỉ khoảng cách dùng chủ ngữ giả "It is" (không dùng "There are").',
      },
      {
        num: 8,
        sentence: 'You can building sandcastles on the beach in the afternoon.',
        wrong: 'building',
        reps: ['build'],
        fixed: 'You can build sandcastles on the beach in the afternoon.',
        vi: 'Sau động từ khuyết thiếu "can" luôn dùng V nguyên mẫu → build.',
      },
    ] as const
  ).map((it) =>
    wbErrorExact({
      id: `g5-lcs2-u19-ex15-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.15 (Error Correction)',
      page: 121,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.sentence,
      wrongToken: it.wrong,
      replacements: [...it.reps],
      correctedSentence: it.fixed,
      customTokens: 'customTokens' in it ? [...it.customTokens] : undefined,
      wrongTokenIndexOverride: 'wrongIdx' in it ? it.wrongIdx : undefined,
      grammarPoint: 'Unit 19 Error Correction',
      explanationVi: it.vi,
    })
  ),

  // Exercise 16 (tr. 122): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      {
        num: 1,
        tokens: ['think', 'do', 'Waterfall?', 'of', 'you', 'Giang Dien', 'What'],
        ans: ['What do you think of Giang Dien Waterfall?'],
        vi: 'What do you think of Giang Dien Waterfall?',
      },
      {
        num: 2,
        tokens: ['pretty', 'Palawan Beach', 'thinks', 'Elsa', 'is', 'exciting.', 'and'],
        ans: ['Elsa thinks Palawan Beach is pretty and exciting.', 'Elsa thinks Palawan Beach is exciting and pretty.'],
        vi: 'Elsa thinks Palawan Beach is pretty and exciting.',
      },
      {
        num: 3,
        tokens: ['It', '4', 'about', 'is', 'here', 'My Dinh Stadium.', 'to', 'kilometres', 'from'],
        ans: ['It is about 4 kilometres from here to My Dinh Stadium.'],
        vi: 'It is about 4 kilometres from here to My Dinh Stadium.',
      },
      {
        num: 4,
        tokens: ['Sa Pa', 'winter.', 'is', 'a', 'fantastic', 'in', 'visit', 'to', 'place'],
        ans: ['Sa Pa is a fantastic place to visit in winter.'],
        vi: 'Sa Pa is a fantastic place to visit in winter.',
      },
      {
        num: 5,
        tokens: ['Sunday.', "We're", 'Ba Be Lake', 'to', 'this', 'going'],
        ans: ["We're going to Ba Be Lake this Sunday."],
        vi: 'We’re going to Ba Be Lake this Sunday.',
      },
      {
        num: 6,
        tokens: ['Dau Go Cave', 'you', 'Do', 'is', 'fantastic?', 'think'],
        ans: ['Do you think Dau Go Cave is fantastic?'],
        vi: 'Do you think Dau Go Cave is fantastic?',
      },
      {
        num: 7,
        tokens: ['How', 'it', 'is', 'far', 'from', 'the', 'to', 'Ha Noi Museum?', 'our school'],
        ans: ['How far is it from our school to the Ha Noi Museum?'],
        vi: 'How far is it from our school to the Ha Noi Museum?',
      },
      {
        num: 8,
        tokens: ['with', 'to', 'Linda', 'go', 'wants', 'Dam Sen Water Park', 'to', 'us.'],
        ans: ['Linda wants to go to Dam Sen Water Park with us.'],
        vi: 'Linda wants to go to Dam Sen Water Park with us.',
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u19-ex16-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Ex.16 (Reorder Words)',
      page: 122,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Unit 19 Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Unit 19 Phonics Studio Bonus (2 câu: Phát âm + Trọng âm đồng bộ Cổng Phonics)
  ...(
    [
      {
        num: 1,
        instr: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
        q: 'Chọn từ có phần gạch chân phát âm KHÁC các từ còn lại:',
        opts: ['p[ea]ceful', 'b[ea]ch', 's[ea]', 'gr[ea]t'],
        ci: 3,
        gp: 'Phonics: ea /iː/ vs /eɪ/ (Unit 19)',
        vi: 'great đọc /ɡreɪt/; peaceful, beach, sea đọc /iː/.',
      },
      {
        num: 2,
        instr: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
        q: 'Chọn từ có TRỌNG ÂM CHÍNH khác với các từ còn lại:',
        opts: ['peaceful', 'beautiful', 'waterfall', 'fantastic'],
        ci: 3,
        gp: 'Word Stress (Trọng âm Unit 19)',
        vi: 'fantastic (/fænˈtæstɪk/) nhấn âm 2; peaceful, beautiful, waterfall nhấn âm 1.',
      },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u19-ph-${it.num}`,
      unitId: 'g5-unit-19',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 19 · Phonics Studio (Âm & Trọng âm)',
      page: 113,
      num: it.num,
      sourceDocument: SRC,
      instruction: it.instr,
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: it.gp,
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 20: OUR SUMMER HOLIDAYS (100% Đề & Đáp án SGK Luyện chuyên sâu 5 – Tập 2, tr. 126–136)
  // =========================================================================

  // Exercise 1 (tr. 126): Mark the sentence intonation (↘ Falling) or (↗ Rising) (8 câu)
  ...(
    [
      { num: 1, s: 'Where are you going to visit this summer?', ci: 0, vi: 'Câu hỏi Wh- (Where...?) → Xuống giọng cuối câu (↘ Falling).' },
      { num: 2, s: 'Did you visit Phong Nha Cave last summer?', ci: 1, vi: 'Câu hỏi Yes/No (Did you...?) → Lên giọng cuối câu (↗ Rising).' },
      { num: 3, s: "Linda's going to join a music club this summer.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 4, s: "My brother's going to learn to play the guitar.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 5, s: 'What are you going to do this summer?', ci: 0, vi: 'Câu hỏi Wh- (What...?) → Xuống giọng cuối câu (↘ Falling).' },
      { num: 6, s: "I'm excited to explore the local food in Sa Pa.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 7, s: "They're going to visit Huong River this weekend.", ci: 0, vi: 'Câu trần thuật → Xuống giọng cuối câu (↘ Falling).' },
      { num: 8, s: 'Is Nam going to practise swimming this summer?', ci: 1, vi: 'Câu hỏi Yes/No (Is Nam...?) → Lên giọng cuối câu (↗ Rising).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u20-ex1-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.1 (Intonation ↘ / ↗)',
      page: 126,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn ngữ điệu đúng ở cuối câu: Xuống giọng (↘ Falling) hay Lên giọng (↗ Rising).',
      questionText: `Mark the sentence intonation: "${it.s}"`,
      options: ['Falling intonation (↘)', 'Rising intonation (↗)'],
      correctIndex: it.ci,
      grammarPoint: 'Falling ↘ & Rising ↗ Intonation (Unit 20)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 126–127): Read and complete. Then say the sentences aloud (6 tranh)
  ...(
    [
      {
        num: 1,
        page: 126,
        q: "A: Where are you going to visit this summer?\nB: I'm going to visit Dam Sen ___.",
        ans: ['Aquarium', 'aquarium'],
        img: '/assets/g5-intensive-hk2/u20-aquarium.svg',
        vi: 'Tranh Thủy cung Đầm Sen → Dam Sen Aquarium.',
      },
      {
        num: 2,
        page: 126,
        q: "A: What are they going to do this weekend?\nB: They're going to go ___.",
        ans: ['camping'],
        img: '/assets/g5-intensive-hk2/u20-camping.svg',
        vi: 'Tranh các bạn nhỏ cắm trại bên lều → go camping.',
      },
      {
        num: 3,
        page: 126,
        q: 'A: Is she going to visit Phong Nha ___?\nB: Yes, she is.',
        ans: ['Cave', 'cave'],
        img: '/assets/g5-intensive-hk2/u20-phong-nha.svg',
        vi: 'Tranh Động Phong Nha → Phong Nha Cave.',
      },
      {
        num: 4,
        page: 127,
        q: "A: What are you going to do this summer?\nB: I'm going to take some ___ lessons.",
        ans: ['piano'],
        img: '/assets/g5-intensive-hk2/u13-piano.svg',
        vi: 'Tranh bạn nữ chơi đàn piano → take some piano lessons.',
      },
      {
        num: 5,
        page: 127,
        q: "A: What is he going to do this summer?\nB: He's going to join a ___ club.",
        ans: ['judo'],
        img: '/assets/g5-intensive-hk2/u14-judo.svg',
        vi: 'Tranh CLB võ Judo → join a judo club.',
      },
      {
        num: 6,
        page: 127,
        q: 'A: What did you do last Sunday?\nB: I ___ vegetables on a farm.',
        ans: ['grew'],
        img: '/assets/g5-intensive-hk2/u20-grow-vegetables.svg',
        vi: 'Câu hỏi ở quá khứ (last Sunday) → quá khứ của grow là "grew".',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u20-ex2-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.2 (Look, Read & Read Aloud)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền 1 từ thích hợp hoàn thành hội thoại, rồi luyện đọc to đúng ngữ điệu.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Summer Holiday Places & Sentence Intonation',
      explanationVi: it.vi,
    })
  ),

  // Exercise 3 (tr. 127–128): Look at the photos and write the correct word/phrase in the box (6 tranh)
  ...(
    [
      { num: 1, page: 127, ans: 'grow vegetables', img: '/assets/g5-intensive-hk2/u20-grow-vegetables.svg', vi: 'Tranh trồng cây/rau → grow vegetables.' },
      { num: 2, page: 127, ans: 'practise swimming', img: '/assets/g5-intensive-hk2/u20-swimming.svg', vi: 'Tranh bạn nhỏ tập bơi → practise swimming.' },
      { num: 3, page: 128, ans: 'go camping', img: '/assets/g5-intensive-hk2/u20-camping.svg', vi: 'Tranh cắm trại quanh lửa trại → go camping.' },
      { num: 4, page: 128, ans: 'join a music club', img: '/assets/g5-intensive-hk2/u20-music-club.svg', vi: 'Tranh tham gia câu lạc bộ âm nhạc → join a music club.' },
      { num: 5, page: 128, ans: 'learn a new language', img: '/assets/g5-intensive-hk2/u20-new-language.svg', vi: 'Tranh học ngoại ngữ mới → learn a new language.' },
      { num: 6, page: 128, ans: 'visit a forest', img: '/assets/g5-intensive-hk2/u20-forest.svg', vi: 'Tranh khám phá khu rừng → visit a forest.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs2-u20-ex3-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.3 (Look & Write Phrases)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh hoạt động mùa hè và chọn đúng cụm từ trong hộp.',
      questionText: `Tranh ${it.num}: Hoạt động trong hình là ___`,
      wordBank: [...U20_EX3_BANK],
      answers: [it.ans],
      grammarPoint: 'Summer Holiday Activities (Unit 20)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 128–129): Look, read and put a tick (✓) or cross (×) (8 tranh)
  ...(
    [
      {
        num: 1,
        page: 128,
        stmt: "Quynh's going to visit Huong River this summer.",
        isTrue: false,
        img: '/assets/g5-intensive-hk2/u19-huong-pagoda.svg',
        vi: 'Sai (×) — Tranh vẽ Chùa Hương (Huong Pagoda), không phải Sông Hương.',
      },
      {
        num: 2,
        page: 128,
        stmt: "Nam's going to join a science club.",
        isTrue: false,
        img: '/assets/g5-intensive-hk2/u20-art-club.svg',
        vi: 'Sai (×) — Tranh vẽ bạn nhỏ đang vẽ tranh (art club), không phải science club.',
      },
      {
        num: 3,
        page: 129,
        stmt: "We're going to visit Mui Ne Beach this weekend.",
        isTrue: true,
        img: '/assets/g5-intensive-hk2/u19-mui-ne.svg',
        vi: 'Đúng (✓) — Tranh biển Mũi Né (Mui Ne Beach).',
      },
      {
        num: 4,
        page: 129,
        stmt: "I'm going to learn to play the piano.",
        isTrue: true,
        img: '/assets/g5-intensive-hk2/u13-piano.svg',
        vi: 'Đúng (✓) — Tranh bạn nhỏ đang chơi đàn piano.',
      },
      {
        num: 5,
        page: 129,
        stmt: "Trung's going to play volleyball on the beach.",
        isTrue: false,
        img: '/assets/g5-intensive-hk2/u20-sandcastle.svg',
        vi: 'Sai (×) — Tranh vẽ bạn nhỏ xây lâu đài cát (build sandcastles), không phải chơi bóng chuyền.',
      },
      {
        num: 6,
        page: 129,
        stmt: "My sister's going to stay at home this weekend.",
        isTrue: true,
        img: '/assets/g5-intensive-hk2/u17-watching-tv.svg',
        vi: 'Đúng (✓) — Tranh bạn nhỏ ở nhà xem tivi (stay at home).',
      },
      {
        num: 7,
        page: 129,
        stmt: 'Peter visited an eco-farm last month.',
        isTrue: false,
        img: '/assets/g5-intensive-hk2/u20-aquarium.svg',
        vi: 'Sai (×) — Tranh là Thủy cung (Aquarium), không phải nông trại sinh thái (eco-farm).',
      },
      {
        num: 8,
        page: 129,
        stmt: 'My parents are going to visit Phong Nha Cave next week.',
        isTrue: true,
        img: '/assets/g5-intensive-hk2/u20-phong-nha.svg',
        vi: 'Đúng (✓) — Tranh Động Phong Nha (Phong Nha Cave).',
      },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs2-u20-ex4-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.4 (Look, Tick or Cross)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tranh và chọn True (✓ Đúng) hoặc False (× Sai).',
      statement: it.stmt,
      isTrue: it.isTrue,
      grammarPoint: 'Summer Holiday Plans Recognition',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 130): Choose the odd one out (8 câu)
  ...(
    [
      { num: 1, opts: ['river', 'summer', 'island', 'lake'], ci: 1, vi: 'summer là mùa trong năm; river, island, lake là địa hình tự nhiên.' },
      { num: 2, opts: ['went', 'grew', 'did', 'plan'], ci: 3, vi: 'plan ở dạng nguyên mẫu; went, grew, did là động từ quá khứ bất quy tắc.' },
      { num: 3, opts: ['forest', 'farm', 'language', 'mountain'], ci: 2, vi: 'language là ngôn ngữ; forest, farm, mountain là địa điểm.' },
      { num: 4, opts: ['excited', 'explore', 'interested', 'wonderful'], ci: 1, vi: 'explore là động từ (khám phá); excited, interested, wonderful là tính từ.' },
      { num: 5, opts: ['morning', 'coming', 'going', 'doing'], ci: 0, vi: 'morning là danh từ (buổi sáng); coming, going, doing là động từ đuôi -ing.' },
      { num: 6, opts: ['like', 'time', 'enjoy', 'love'], ci: 1, vi: 'time là danh từ (thời gian); like, enjoy, love là động từ chỉ sự yêu thích.' },
      { num: 7, opts: ['great', 'good', 'perfect', 'lesson'], ci: 3, vi: 'lesson là danh từ (bài học); great, good, perfect là tính từ.' },
      { num: 8, opts: ['waterfall', 'forest', 'practise', 'cave'], ci: 2, vi: 'practise là động từ (luyện tập); waterfall, forest, cave là danh từ địa điểm.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u20-ex5-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'vocabulary',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.5 (Odd One Out)',
      page: 130,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại so với 3 từ còn lại (Choose the odd one out).',
      questionText: `Choose the odd one out (Câu ${it.num}):`,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Vocabulary Categorization (Unit 20)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 130): Choose the correct options to complete the sentences (6 câu)
  ...(
    [
      { num: 1, q: 'Jane is ___ to visit the Eiffel Tower next week.', opts: ['gone', 'going', 'goes', 'go'], ci: 1, vi: 'Cấu trúc Tương lai gần: be + going to + V → is going to visit.' },
      { num: 2, q: 'Where did you go last summer? - I ___ to Phu Quoc Island.', opts: ['went', 'go', 'goed', 'going'], ci: 0, vi: 'Có "last summer" → chia Quá khứ đơn: went.' },
      { num: 3, q: 'My mother is going to ___ a farm this summer.', opts: ['play', 'practise', 'grow', 'visit'], ci: 3, vi: 'visit a farm = thăm một nông trại.' },
      { num: 4, q: 'Ngoc is going to ___ Korean this summer.', opts: ['learning', 'learned', 'learn', 'learns'], ci: 2, vi: 'Sau "be going to" dùng động từ nguyên mẫu → learn.' },
      { num: 5, q: "She's going to visit ___ aquarium and ___ water park.", opts: ['an - a', 'an - an', 'a - a', 'a - an'], ci: 0, vi: 'aquarium bắt đầu bằng nguyên âm → "an aquarium"; water park bắt đầu bằng phụ âm → "a water park".' },
      { num: 6, q: 'Are they going to join a music club? - No, they ___.', opts: ["isn't", "didn't", "don't", "aren't"], ci: 3, vi: 'Câu hỏi "Are they...?" → trả lời phủ định "No, they aren’t."' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u20-ex6-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'grammar',
      skillId: 'g5-future-going-to',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.6 (Grammar MCQ)',
      page: 130,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất (A, B, C hoặc D) để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Near Future Tense (be going to) & Review',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 130–131): Write the correct form of the verbs in brackets using "be going to" (12 câu)
  ...(
    [
      { num: 1, page: 130, q: 'Ngoc ___ (watch) a movie tonight.', base: 'watch', ans: ['is going to watch', "'s going to watch"], vi: 'Chủ ngữ số ít "Ngoc" → is going to watch.' },
      { num: 2, page: 130, q: 'Elsa and Anna ___ (visit) their grandparents next weekend.', base: 'visit', ans: ['are going to visit'], vi: 'Chủ ngữ số nhiều "Elsa and Anna" → are going to visit.' },
      { num: 3, page: 130, q: 'My friends and I ___ (have) a picnic in the garden.', base: 'have', ans: ['are going to have'], vi: 'Chủ ngữ số nhiều "My friends and I" → are going to have.' },
      { num: 4, page: 130, q: 'I ___ (swim) at the beach this afternoon.', base: 'swim', ans: ['am going to swim', "'m going to swim"], vi: 'Chủ ngữ "I" → am going to swim.' },
      { num: 5, page: 130, q: 'They ___ (clean) their house on Saturday morning.', base: 'clean', ans: ['are going to clean', "'re going to clean"], vi: 'Chủ ngữ "They" → are going to clean.' },
      { num: 6, page: 131, q: "My sister ___ (bake) a cake for her friend's birthday.", base: 'bake', ans: ['is going to bake', "'s going to bake"], vi: 'Chủ ngữ số ít "My sister" → is going to bake.' },
      { num: 7, page: 131, q: 'We ___ (go) shopping for groceries tomorrow.', base: 'go', ans: ['are going to go', "'re going to go"], vi: 'Chủ ngữ "We" → are going to go.' },
      { num: 8, page: 131, q: 'Oscar ___ (play) video games with his friends this evening.', base: 'play', ans: ['is going to play', "'s going to play"], vi: 'Chủ ngữ số ít "Oscar" → is going to play.' },
      { num: 9, page: 131, q: 'My mother ___ (take) a yoga class on Monday.', base: 'take', ans: ['is going to take', "'s going to take"], vi: 'Chủ ngữ số ít "My mother" → is going to take.' },
      { num: 10, page: 131, q: 'Ann ___ (buy) a new dress for the party.', base: 'buy', ans: ['is going to buy', "'s going to buy"], vi: 'Chủ ngữ số ít "Ann" → is going to buy.' },
      { num: 11, page: 131, q: 'My classmates ___ (attend) a concert in the city centre.', base: 'attend', ans: ['are going to attend'], vi: 'Chủ ngữ số nhiều "My classmates" → are going to attend.' },
      { num: 12, page: 131, q: 'Oliver ___ (volunteer) at the animal shelter next week.', base: 'volunteer', ans: ['is going to volunteer', "'s going to volunteer"], vi: 'Chủ ngữ số ít "Oliver" → is going to volunteer.' },
    ] as const
  ).map((it) =>
    wbWordForm({
      id: `g5-lcs2-u20-ex7-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.7 (Be Going To Verb Form)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chia động từ trong ngoặc theo thì Tương lai gần (am / is / are + going to + V).',
      questionText: it.q,
      baseWord: it.base,
      answers: [...it.ans],
      grammarPoint: 'Near Future Tense: S + am/is/are + going to + V',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 131): Complete the conversation with the words in the box (6 chỗ trống)
  wbMultiBlank({
    id: 'g5-lcs2-u20-ex8-1',
    unitId: 'g5-unit-20',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.8 (Conversation Cloze)',
    page: 131,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/g5-intensive-hk2/u20-eco-farm.svg',
    instruction: 'Chọn từ trong hộp (spend, countryside, amazing, planting, holidays, going) để hoàn thành đoạn hội thoại.',
    questionText: 'Hoàn thành đoạn hội thoại giữa John và Sarah về kế hoạch nghỉ hè:',
    segments: [
      'John: Hey, Sarah! Have you got a plan for the summer (1) ',
      "?\nSarah: Hi, John! Yes, I have. I'm going to visit my grandparents in the countryside. What about you?\nJohn: That sounds nice! I'm going to go to the beach with my family. We're going to (2) ",
      " a week there.\nSarah: That sounds like a lot of fun! What are you going to do at the beach?\nJohn: We're (3) ",
      ' to swim, build sandcastles, and maybe even try surfing!\nSarah: Cool! I wish I could go to the beach too, but I love spending time with my grandparents.\nJohn: What are you going to do in the (4) ',
      "?\nSarah: I'm going to help my grandparents with gardening. They have a big garden, and I love (5) ",
      ' flowers with them.\nJohn: Sounds (6) ',
      "! I hope you have a great time there.\nSarah: Thanks, John! You too. Can't wait to hear all about your beach trip.",
    ],
    blanks: [
      { answers: ['holidays'] },
      { answers: ['spend'] },
      { answers: ['going'] },
      { answers: ['countryside'] },
      { answers: ['planting'] },
      { answers: ['amazing'] },
    ],
    wordBank: ['spend', 'countryside', 'amazing', 'planting', 'holidays', 'going'],
    grammarPoint: 'Summer Holiday Conversation Cloze',
    explanationVi: 'Đáp án SGK: (1) holidays, (2) spend, (3) going, (4) countryside, (5) planting, (6) amazing.',
  }),

  // Exercise 9 (tr. 131–132): Read the text and choose the correct options (5 câu)
  ...(
    [
      {
        num: 1,
        q: 'Where did Phuong visit last summer?',
        opts: ['Ha Noi', 'Quang Ninh Province', 'Ho Chi Minh City', 'Da Lat'],
        ci: 2,
        vi: 'Trong bài: "Last summer, I went to Ho Chi Minh City."',
      },
      {
        num: 2,
        q: 'What is Ha Long Bay famous for?',
        opts: ['Stunning scenery', 'Large forests', 'Limestone islands', 'Both A&C are correct.'],
        ci: 3,
        vi: 'Trong bài: "famous for its beautiful scenery and limestone islands" → Cả A và C đều đúng.',
      },
      {
        num: 3,
        q: 'What is Phuong going to do in the afternoon?',
        opts: ['Go swimming', 'Visit the Quang Ninh Museum', 'Have a picnic', 'Play volleyball'],
        ci: 1,
        vi: 'Trong bài: "In the afternoon, we are going to visit the Quang Ninh Museum..."',
      },
      {
        num: 4,
        q: 'What does Phuong want to learn about at the Quang Ninh Museum?',
        opts: ['History and culture of the region', 'Traditional dance', 'Cooking techniques', 'Famous landmarks'],
        ci: 0,
        vi: 'Trong bài: "...to learn about the history and culture of the region."',
      },
      {
        num: 5,
        q: 'How does Phuong feel about the trip to Quang Ninh Province?',
        opts: ['Bored', 'Worried', 'Excited', 'Sleepy'],
        ci: 2,
        vi: 'Trong bài: "I am really excited about this trip."',
      },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u20-ex9-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.9 (Reading MCQ)',
      page: 132,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs2-u20-p1',
      instruction: 'Đọc đoạn văn về chuyến du lịch Quảng Ninh của Phương và chọn đáp án đúng.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: 'Reading Comprehension (Quang Ninh Trip)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 132): Read the text again and answer the questions (5 câu)
  ...(
    [
      {
        num: 1,
        q: 'Did Phuong have a great time in Ho Chi Minh City?',
        ans: ['Yes, she did.'],
        vi: 'Trong bài: "I had a wonderful time there." → Yes, she did.',
      },
      {
        num: 2,
        q: 'Where is Phuong going to visit this summer?',
        ans: [
          "She's going to visit Quang Ninh Province.",
          'She is going to visit Quang Ninh Province.',
          'Quang Ninh Province.',
        ],
        vi: 'Đáp án SGK: She’s going to visit Quang Ninh Province.',
      },
      {
        num: 3,
        q: 'How is she going to get there?',
        ans: [
          "She's going to get there by car.",
          'She is going to get there by car.',
          "She's going to travel there by car.",
          'By car.',
        ],
        vi: 'Đáp án SGK: She’s going to get there by car.',
      },
      {
        num: 4,
        q: 'What are Phuong and her family going to do at Ha Long Bay?',
        ans: [
          'They are going to take a boat tour around the bay to see the stunning caves.',
          "They're going to take a boat tour around the bay to see the stunning caves.",
          'They are going to take a boat tour around the bay.',
        ],
        vi: 'Đáp án SGK: They are going to take a boat tour around the bay to see the stunning caves.',
      },
      {
        num: 5,
        q: 'Where are they going to visit in the afternoon?',
        ans: [
          'They are going to visit the Quang Ninh Museum in the afternoon.',
          "They're going to visit the Quang Ninh Museum in the afternoon.",
          'They are going to visit the Quang Ninh Museum.',
          'The Quang Ninh Museum.',
        ],
        vi: 'Đáp án SGK: They are going to visit the Quang Ninh Museum in the afternoon.',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u20-ex10-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.10 (Reading Q&A)',
      page: 132,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs2-u20-p1',
      instruction: 'Đọc lại đoạn văn về Phương và viết câu trả lời đầy đủ cho câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: 'Reading Short Answer (Unit 20)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 133–134): Make questions and answers using the given words (6 câu #1–6, mỗi câu 2 cặp Hỏi–Đáp)
  ...(
    [
      { num: 1, page: 133, name: 'Ngoc', pron: 'she', pronCap: 'She', place: 'My Khe Beach', act: 'build sandcastles' },
      { num: 2, page: 133, name: 'Quang', pron: 'he', pronCap: 'He', place: 'Phong Nha Cave', act: 'explore the caves' },
      { num: 3, page: 133, name: 'John', pron: 'he', pronCap: 'He', place: 'Hyde Park', act: 'have a picnic' },
      { num: 4, page: 133, name: 'Huy', pron: 'he', pronCap: 'He', place: 'West Lake', act: 'cycle around the lake' },
      { num: 5, page: 134, name: 'Hoa', pron: 'she', pronCap: 'She', place: 'Ben Thanh Market', act: 'buy some clothes' },
      { num: 6, page: 134, name: 'Mary', pron: 'she', pronCap: 'She', place: 'Cat Ba Island', act: 'eat delicious seafood' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs2-u20-ex11-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'writing',
      skillId: 'g5-future-going-to',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.11 (Guided Q&A Dialogue)',
      page: it.page,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Viết 2 cặp Hỏi–Đáp (Where is ... going to visit this weekend? / What is he/she going to do there?) theo mẫu số 0.',
      questionText: `Gợi ý ${it.num}: ${it.name} / ${it.place} / ${it.act}`,
      segments: ['Q1: ', '\nA1: ', '\nQ2: ', '\nA2: ', ''],
      blanks: [
        { answers: [`Where is ${it.name} going to visit this weekend?`] },
        { answers: [`${it.pronCap}'s going to visit ${it.place}.`, `${it.pronCap} is going to visit ${it.place}.`] },
        { answers: [`What is ${it.pron} going to do there?`] },
        { answers: [`${it.pronCap}'s going to ${it.act}.`, `${it.pronCap} is going to ${it.act}.`] },
      ],
      grammarPoint: 'Where is ... going to visit? / What is ... going to do?',
      explanationVi: `Where is ${it.name} going to visit this weekend? → ${it.pronCap}’s going to visit ${it.place}. What is ${it.pron} going to do there? → ${it.pronCap}’s going to ${it.act}.`,
    })
  ),

  // Exercise 12 (tr. 134): Write questions for the underlined part (6 câu)
  ...(
    [
      {
        num: 1,
        q: "I'm going to visit [Huong River] this weekend.",
        ans: ['Where are you going to visit this weekend?'],
        vi: 'Gạch chân địa điểm "Huong River" → hỏi "Where are you going to visit this weekend?"',
      },
      {
        num: 2,
        q: 'Emily is going to [practise swimming] this summer.',
        ans: ['What is Emily going to do this summer?'],
        vi: 'Gạch chân hoạt động "practise swimming" → hỏi "What is Emily going to do this summer?"',
      },
      {
        num: 3,
        q: 'Roy is going to learn to play [the guitar].',
        ans: ['What is Roy going to learn to play?'],
        vi: 'Gạch chân nhạc cụ "the guitar" → hỏi "What is Roy going to learn to play?"',
      },
      {
        num: 4,
        q: 'We went to [Dam Sen Aquarium] last Sunday.',
        ans: ['Where did you go last Sunday?'],
        vi: 'Quá khứ đơn + địa điểm "Dam Sen Aquarium" → hỏi "Where did you go last Sunday?"',
      },
      {
        num: 5,
        q: 'You can get to Thu Le Zoo [by bus].',
        ans: ['How can I get to Thu Le Zoo?', 'How can we get to Thu Le Zoo?'],
        vi: 'Gạch chân phương tiện "by bus" → hỏi "How can I get to Thu Le Zoo?"',
      },
      {
        num: 6,
        q: 'Jennie is going to [visit an eco-farm] this summer.',
        ans: ['What is Jennie going to do this summer?'],
        vi: 'Gạch chân hoạt động "visit an eco-farm" → hỏi "What is Jennie going to do this summer?"',
      },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs2-u20-ex12-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.12 (Make Questions)',
      page: 134,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đặt câu hỏi cho phần được đặt trong dấu ngoặc vuông [ ] (tương ứng phần gạch chân trong sách).',
      questionText: `Đặt câu hỏi cho: "${it.q}"`,
      answers: [...it.ans],
      grammarPoint: 'Wh-Questions (Where / What / How)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 135): Match the sentences in column A with column B (6 cặp)
  wbMatch({
    id: 'g5-lcs2-u20-ex13-1',
    unitId: 'g5-unit-20',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.13 (Match A & B)',
    page: 135,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời đúng ở cột B (6 cặp).',
    questionText: 'Nối câu hỏi và câu trả lời về kế hoạch hè và hoạt động quá khứ:',
    pairs: [
      { leftText: '1. Where is Kevin going to visit this summer?', rightLetter: 'F', rightText: "He's going to visit Da Lat this summer." },
      { leftText: '2. Were Linh and Trang at Thien Mu Pagoda last Saturday?', rightLetter: 'D', rightText: "No, they weren't." },
      { leftText: '3. What is Nancy going to do this summer?', rightLetter: 'A', rightText: "She's going to join a karate club." },
      { leftText: '4. What did you do yesterday?', rightLetter: 'E', rightText: 'I played badminton with my father.' },
      { leftText: '5. Are they going to go camping in Thong Nhat Park?', rightLetter: 'B', rightText: 'Yes, they are.' },
      { leftText: '6. Where did you go yesterday evening?', rightLetter: 'C', rightText: 'I went to Hoan Kiem Lake Walking Street.' },
    ],
    grammarPoint: 'Unit 20 Q&A Matching',
    explanationVi: 'Đáp án SGK: 1-F, 2-D, 3-A, 4-E, 5-B, 6-C.',
  }),

  // Exercise 14 (tr. 135): Underline the mistake in each sentence and correct it (6 câu)
  ...(
    [
      {
        num: 1,
        sentence: "I'm going to learning Italian this summer.",
        wrong: 'learning',
        reps: ['learn'],
        fixed: "I'm going to learn Italian this summer.",
        vi: 'Sau "be going to" dùng động từ nguyên mẫu → learn.',
      },
      {
        num: 2,
        sentence: 'Is he going to visit a aquarium this weekend?',
        wrong: 'a',
        reps: ['an'],
        fixed: 'Is he going to visit an aquarium this weekend?',
        vi: '"aquarium" bắt đầu bằng nguyên âm /ə/ → dùng mạo từ "an".',
      },
      {
        num: 3,
        sentence: 'Lien joins a music club last month.',
        wrong: 'joins',
        reps: ['joined'],
        fixed: 'Lien joined a music club last month.',
        vi: 'Có "last month" → chia Quá khứ đơn: joined.',
      },
      {
        num: 4,
        sentence: 'Trang are going to learn how to swim this summer.',
        wrong: 'are',
        reps: ['is'],
        fixed: 'Trang is going to learn how to swim this summer.',
        vi: 'Chủ ngữ số ít "Trang" → dùng "is".',
      },
      {
        num: 5,
        sentence: 'They are going building a new shopping mall this year.',
        wrong: 'building',
        reps: ['to build'],
        fixed: 'They are going to build a new shopping mall this year.',
        vi: 'Cấu trúc Tương lai gần: be going + to V → to build.',
      },
      {
        num: 6,
        sentence: 'Did you went to Hoi An Ancient Town last summer?',
        wrong: 'went',
        reps: ['go'],
        fixed: 'Did you go to Hoi An Ancient Town last summer?',
        vi: 'Sau trợ động từ "Did" luôn dùng động từ nguyên mẫu → go.',
      },
    ] as const
  ).map((it) =>
    wbError({
      id: `g5-lcs2-u20-ex14-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.14 (Error Correction)',
      page: 135,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.sentence,
      wrongToken: it.wrong,
      replacements: [...it.reps],
      correctedSentence: it.fixed,
      grammarPoint: 'Unit 20 Error Correction',
      explanationVi: it.vi,
    })
  ),

  // Exercise 15 (tr. 136): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      {
        num: 1,
        tokens: ['Where', 'going', 'you', 'summer?', 'to', 'this', 'visit', 'are'],
        ans: ['Where are you going to visit this summer?'],
        vi: 'Where are you going to visit this summer?',
      },
      {
        num: 2,
        tokens: ['this', 'is', 'going', 'take', 'piano lessons', 'some', 'summer.', 'Kim', 'to'],
        ans: ['Kim is going to take some piano lessons this summer.'],
        vi: 'Kim is going to take some piano lessons this summer.',
      },
      {
        num: 3,
        tokens: ['Last', 'went', 'our', 'Moc Chau.', 'family', 'to', 'winter,'],
        ans: ['Last winter, our family went to Moc Chau.'],
        vi: 'Last winter, our family went to Moc Chau.',
      },
      {
        num: 4,
        tokens: ["I'm", 'the city', 'explore', 'excited to', 'famous landmarks.', 'and visit'],
        ans: ["I'm excited to explore the city and visit famous landmarks."],
        vi: 'I’m excited to explore the city and visit famous landmarks.',
      },
      {
        num: 5,
        tokens: ['visit', 'going', 'Ba Na', 'to', 'this', "We're", 'Hills', 'weekend.'],
        ans: ["We're going to visit Ba Na Hills this weekend."],
        vi: 'We’re going to visit Ba Na Hills this weekend.',
      },
      {
        num: 6,
        tokens: ['I', 'classmates', 'camping', 'went', 'my', 'with', 'Saturday.', 'last'],
        ans: ['I went camping with my classmates last Saturday.'],
        vi: 'I went camping with my classmates last Saturday.',
      },
      {
        num: 7,
        tokens: ['summer.', 'friends', 'going', 'are', 'this', 'stay', 'at', 'to', 'My', 'home'],
        ans: ['My friends are going to stay at home this summer.'],
        vi: 'My friends are going to stay at home this summer.',
      },
      {
        num: 8,
        tokens: ['an', 'is', 'going', 'month.', 'eco-farm', 'visit', 'to', 'next', 'Lan'],
        ans: ['Lan is going to visit an eco-farm next month.'],
        vi: 'Lan is going to visit an eco-farm next month.',
      },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs2-u20-ex15-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Ex.15 (Reorder Words)',
      page: 136,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      grammarPoint: 'Unit 20 Sentence Order',
      explanationVi: it.vi,
    })
  ),

  // Unit 20 Phonics Studio Bonus (2 câu: Phát âm + Trọng âm đồng bộ Cổng Phonics)
  ...(
    [
      {
        num: 1,
        instr: 'Chọn từ có phần gạch chân phát âm KHÁC với các từ còn lại.',
        q: 'Chọn từ có phần gạch chân phát âm KHÁC các từ còn lại:',
        opts: ['s[u]mmer', 'cl[u]b', 's[u]nny', 'm[u]sic'],
        ci: 3,
        gp: 'Phonics: u /ʌ/ vs /juː/ (Unit 20)',
        vi: 'music đọc /ˈmjuːzɪk/; summer, club, sunny đọc /ʌ/.',
      },
      {
        num: 2,
        instr: 'Chọn từ có trọng âm chính rơi vào âm tiết KHÁC với các từ còn lại.',
        q: 'Chọn từ có TRỌNG ÂM CHÍNH khác với các từ còn lại:',
        opts: ['mountain', 'language', 'aquarium', 'foreign'],
        ci: 2,
        gp: 'Word Stress (Trọng âm Unit 20)',
        vi: 'aquarium (/əˈkweəriəm/) nhấn âm 2; mountain, language, foreign nhấn âm 1.',
      },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs2-u20-ph-${it.num}`,
      unitId: 'g5-unit-20',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK2 · Unit 20 · Phonics Studio (Âm & Trọng âm)',
      page: 126,
      num: it.num,
      sourceDocument: SRC,
      instruction: it.instr,
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ci,
      grammarPoint: it.gp,
      explanationVi: it.vi,
    })
  ),
];

export const G5_INTENSIVE_HK2_U19_U20_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
