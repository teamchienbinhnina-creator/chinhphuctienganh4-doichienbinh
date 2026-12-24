import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { INTENSIVE_HK1_WORKBOOK_SOURCE_DOC } from './catalog';
import {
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
} from './helpers';

const SRC = INTENSIVE_HK1_WORKBOOK_SOURCE_DOC;

export const INTENSIVE_HK1_U9_U10_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs1-u9-p1',
    title: 'Unit 9 (Luyện chuyên sâu) – Ex.12: Annual School Sports Day',
    page: 99,
    sourceDocument: SRC,
    imageAsset: 'wb-sports',
    content:
      'In every school, the most exciting activity is the annual school sports. It is held once a year, around the month of December. Winter afternoon is an ideal time for having school sports. Our school is quite famous for this event. This year, our school sports day is on 15th December. It lasts for two days. The first day is the junior sports day from class 1 to 5. The second day is for the senior students from classes 6 to 12. It is held in our school playground. Our families also join the competition. It is so much fun.',
  }),
  wbPassage({
    id: 'lcs1-u9-p2',
    title: 'Unit 9 (Luyện chuyên sâu) – Ex.13 & Ex.14: Sports Day in November',
    page: 100,
    sourceDocument: SRC,
    imageAsset: 'wb-badminton',
    content:
      'Our sports day is in November. It is in the school playground. There are many pupils and teachers. We play different sports and games. The boys play badminton. The girls play football. The teachers play basketball. It is a lot of fun!',
  }),
  wbPassage({
    id: 'lcs1-u10-p1',
    title: 'Unit 10 (Luyện chuyên sâu) – Ex.13: Sofia’s Summer Holiday in Da Nang',
    page: 109,
    sourceDocument: SRC,
    imageAsset: 'scene-beach',
    content:
      'My name is Sofia. Last summer holiday, I went to Da Nang Beach with my family by plane. We went jogging on the beach and went swimming. After that, we ate seafood then we visited Ba Na Hills and played the games there. We bought some souvenirs for our friends. In the evening, we saw Rong Bridge and ate some local food. The weather was very cool, the sky had many stars and the moon was very bright. We took a minibus around Da Nang City at night. Our last summer holiday was very wonderful.',
  }),
  wbPassage({
    id: 'lcs1-u10-p2',
    title: 'Unit 10 (Luyện chuyên sâu) – Ex.14: Bảng địa điểm kỳ nghỉ (Linda, Jim, Alex, Rose, John, Ted and Clover)',
    page: 110,
    sourceDocument: SRC,
    imageAsset: 'wb-lm-bigben',
    content:
      'Bảng thông tin địa điểm & thời gian:\n• On the beach: Linda (yesterday), Jim (last month)\n• At the zoo: Alex (last summer)\n• In London: Rose (last weekend)\n• At the campsite: John (yesterday)\n• In Tokyo: Ted and Clover (last month)',
  }),
  wbPassage({
    id: 'lcs1-ty2-p1',
    title: 'Test Yourself II (Luyện chuyên sâu) – Part VII: Lucy at Rose Primary School',
    page: 114,
    sourceDocument: SRC,
    imageAsset: 'p22-english',
    content:
      "My name is Lucy. I'm nine years old. I'm a student at Rose Primary School. Today is Tuesday. It's a school day. I have Vietnamese, Maths and Music today. My favourite subject is English. I like practising English with my friends in my free time. Sometimes, I write letters to my pen friends in English. I like this subject because I want to be an English teacher in the future and I can travel all over the world by myself.",
  }),
];

export const INTENSIVE_HK1_U9_U10_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 9: OUR SPORTS DAY (Luyện chuyên sâu Tập 1, tr. 94–100)
  // =========================================================================
  // Ex.1: Phonics letter y (/i/ vs /aɪ/)
  ...(
    [
      { num: 1, tpl: 'Februar_', ans: 'February', img: '/assets/adv-hk1/u9-month-2.svg', vi: 'February (/ˈfebruəri/) có chữ y đọc là /i/.' },
      { num: 2, tpl: 'Ma_', ans: 'May', img: '/assets/adv-hk1/u9-month-5.svg', vi: 'May (/meɪ/) – tháng Năm, có chữ cái cuối là y.' },
      { num: 3, tpl: 'Jul_', ans: 'July', img: '/assets/adv-hk1/u9-month-7.svg', vi: 'July (/dʒuˈlaɪ/) có chữ y đọc là /aɪ/.' },
      { num: 4, tpl: 'fl_', ans: 'fly', img: 'wb-plane', vi: 'fly (/flaɪ/) có chữ y đọc là /aɪ/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u9-ex1-${it.num}`,
      unitId: 'unit-9',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.1',
      page: 94,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái y còn thiếu (Complete the word with the missing letter y).',
      questionText: `Điền chữ cái y vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: ['y'],
      answer: it.ans,
      grammarPoint: 'Phonics: y /i/ vs /aɪ/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: "Our sports day is in _________. It's the second month of the year, after January and before March.", ans: ['February'], vi: 'Tháng thứ hai trong năm là tháng Hai (February).' },
      { num: 2, q: '_________ comes after April.', ans: ['May'], vi: 'Sau tháng Tư là tháng Năm (May).' },
      { num: 3, q: "It's _________ now. It's our summer time.", ans: ['July'], vi: 'Mùa hè → tháng Bảy (July).' },
      { num: 4, q: 'We _________ a kite in the field.', ans: ['fly'], vi: 'fly a kite: thả diều.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u9-ex2-${it.num}`,
      unitId: 'unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.2',
      page: 94,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ vừa tìm được ở Exercise 1 (February, May, July, fly).',
      questionText: it.q,
      wordBank: ['February', 'May', 'July', 'fly'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Match months to calendar pictures (8 items)
  wbMatch({
    id: 'lcs1-u9-ex3',
    unitId: 'unit-9',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.3',
    page: 94,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối tên các tháng bằng tiếng Anh với tờ lịch tương ứng (Read and match).',
    questionText: 'Nối 8 tháng (June, September, November, December, October, August, April, July) với tờ lịch đúng.',
    pairs: [
      { leftText: '1. June', rightLetter: 'A', rightText: 'Tháng 6', rightImageAsset: '/assets/adv-hk1/u9-month-6.svg' },
      { leftText: '2. September', rightLetter: 'B', rightText: 'Tháng 9', rightImageAsset: '/assets/adv-hk1/u9-month-9.svg' },
      { leftText: '3. November', rightLetter: 'C', rightText: 'Tháng 11', rightImageAsset: '/assets/adv-hk1/u9-month-11.svg' },
      { leftText: '4. December', rightLetter: 'D', rightText: 'Tháng 12', rightImageAsset: '/assets/adv-hk1/u9-month-12.svg' },
      { leftText: '5. October', rightLetter: 'E', rightText: 'Tháng 10', rightImageAsset: '/assets/adv-hk1/u9-month-10.svg' },
      { leftText: '6. August', rightLetter: 'F', rightText: 'Tháng 8', rightImageAsset: '/assets/adv-hk1/u9-month-8.svg' },
      { leftText: '7. April', rightLetter: 'G', rightText: 'Tháng 4', rightImageAsset: '/assets/adv-hk1/u9-month-4.svg' },
      { leftText: '8. July', rightLetter: 'H', rightText: 'Tháng 7', rightImageAsset: '/assets/adv-hk1/u9-month-7.svg' },
    ],
    explanationVi: 'April (T4), June (T6), July (T7), August (T8), September (T9), October (T10), November (T11), December (T12).',
  }),

  // Ex.4: Write missing letters (14 items)
  ...(
    [
      { num: 1, tpl: 'A_g_st', ans: 'August', vi: 'August: tháng Tám.' },
      { num: 2, tpl: 'b_dmin_on', ans: 'badminton', vi: 'badminton: cầu lông.' },
      { num: 3, tpl: 'J_n_', ans: 'June', vi: 'June: tháng Sáu.' },
      { num: 4, tpl: 'f__tball', ans: 'football', vi: 'football: bóng đá.' },
      { num: 5, tpl: 'Ju__', ans: 'July', vi: 'July: tháng Bảy.' },
      { num: 6, tpl: 'Oc_ob_r', ans: 'October', vi: 'October: tháng Mười.' },
      { num: 7, tpl: 'sp_rt', ans: 'sport', vi: 'sport: thể thao.' },
      { num: 8, tpl: 'De_emb_r', ans: 'December', vi: 'December: tháng Mười Hai.' },
      { num: 9, tpl: 'bask_tb_ll', ans: 'basketball', vi: 'basketball: bóng rổ.' },
      { num: 10, tpl: 'g_m', ans: 'gym', vi: 'gym: phòng thể chất / phòng gym.' },
      { num: 11, tpl: 'Se_tembe_', ans: 'September', vi: 'September: tháng Chín.' },
      { num: 12, tpl: 'g_m_s', ans: 'games', vi: 'games: các trò chơi.' },
      { num: 13, tpl: 'cycl_ng', ans: 'cycling', vi: 'cycling: đạp xe.' },
      { num: 14, tpl: 'N_vemb_r', ans: 'November', vi: 'November: tháng Mười Một.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u9-ex4-${it.num}`,
      unitId: 'unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.4',
      page: 95,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền chữ cái còn thiếu để hoàn thành từ vựng tháng và thể thao.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Unscramble words (2-10)
  ...(
    [
      { num: 2, sc: 'g-u-s-t-A-u', ans: 'August', vi: 'August: tháng Tám.' },
      { num: 3, sc: 'u-n-J-e', ans: 'June', vi: 'June: tháng Sáu.' },
      { num: 4, sc: 'v-e-m-N-o-b-e-r', ans: 'November', vi: 'November: tháng Mười Một.' },
      { num: 5, sc: 'l-y-J-u', ans: 'July', vi: 'July: tháng Bảy.' },
      { num: 6, sc: 'c-e-m-b-e-r-D-e', ans: 'December', vi: 'December: tháng Mười Hai.' },
      { num: 7, sc: 'S-e-p-b-e-r-t-e-m', ans: 'September', vi: 'September: tháng Chín.' },
      { num: 8, sc: 't-o-b-e-r-O-c', ans: 'October', vi: 'October: tháng Mười.' },
      { num: 9, sc: 's-p-t-o-r', ans: 'sport', vi: 'sport: thể thao.' },
      { num: 10, sc: 'p-r-i-l-A', ans: 'April', vi: 'April: tháng Tư.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u9-ex5-${it.num}`,
      unitId: 'unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.5',
      page: 95,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Circle odd one out
  ...(
    [
      { num: 1, opts: ['June', 'month', 'January', 'October'], c: 1, vi: '"month" là danh từ chung (tháng), còn lại là tên tháng cụ thể.' },
      { num: 2, opts: ['August', 'December', 'day', 'November'], c: 2, vi: '"day" (ngày) khác nhóm với các tháng trong năm.' },
      { num: 3, opts: ['badminton', 'basketball', 'football', 'sport'], c: 3, vi: '"sport" là danh từ chung (thể thao), còn lại là tên môn thể thao.' },
      { num: 4, opts: ['Monday', 'July', 'Tuesday', 'Sunday'], c: 1, vi: '"July" là tháng Bảy, còn lại là các thứ trong tuần.' },
      { num: 5, opts: ['July', 'Thursday', 'November', 'March'], c: 1, vi: '"Thursday" là thứ Năm, còn lại là tên các tháng.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u9-ex6-${it.num}`,
      unitId: 'unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.6',
      page: 96,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Read and answer (2-8)
  ...(
    [
      { num: 2, q: 'Which month is after November?', ans: ['December'], vi: 'Sau tháng 11 là tháng 12 (December).' },
      { num: 3, q: 'Which month is between June and August?', ans: ['July'], vi: 'Giữa tháng 6 và tháng 8 là tháng 7 (July).' },
      { num: 4, q: 'Which month is before July?', ans: ['June'], vi: 'Trước tháng 7 là tháng 6 (June).' },
      { num: 5, q: 'Which month is before December?', ans: ['November'], vi: 'Trước tháng 12 là tháng 11 (November).' },
      { num: 6, q: 'Which month is after July?', ans: ['August'], vi: 'Sau tháng 7 là tháng 8 (August).' },
      { num: 7, q: 'Which month is after August?', ans: ['September'], vi: 'Sau tháng 8 là tháng 9 (September).' },
      { num: 8, q: 'Which month is between September and November?', ans: ['October'], vi: 'Giữa tháng 9 và tháng 11 là tháng 10 (October).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u9-ex7-${it.num}`,
      unitId: 'unit-9',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.7',
      page: 96,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc câu hỏi về thứ tự 12 tháng và viết tên tháng bằng tiếng Anh.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.8: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: 'Is your sports day _________ June?', opts: ['in', 'on', 'at', 'from'], c: 0, vi: 'Trước tháng dùng giới từ in.' },
      { num: 2, q: '_________ is your sports day?', opts: ['What', 'When', 'Where', 'Why'], c: 1, vi: 'Hỏi ngày hội thể thao khi nào dùng When.' },
      { num: 3, q: 'Is their sports day in May? – _________, it is.', opts: ['Yes', 'No', 'Too', 'Do'], c: 0, vi: 'it is (khẳng định) → Yes, it is.' },
      { num: 4, q: 'Is his sports day in September? – No, it _________.', opts: ['is', 'are', "isn't", "aren't"], c: 2, vi: "Trả lời phủ định: No, it isn't." },
      { num: 5, q: 'When is _________ sports day?', opts: ['her', 'she', 'he', 'him'], c: 0, vi: 'Trước danh từ sports day dùng tính từ sở hữu her.' },
      { num: 6, q: 'When is _________ sports day?', opts: ['they', 'we', 'their', 'us'], c: 2, vi: 'their sports day: ngày hội thể thao của họ.' },
      { num: 7, q: "When is your sports day? – It's in _________.", opts: ['Monday', 'Wednesday', 'October', 'month'], c: 2, vi: 'Sau in là tên tháng cụ thể: October.' },
      { num: 8, q: 'Is her _________ day in January?', opts: ['sport', 'sports', 'month', 'months'], c: 1, vi: 'Cụm từ chuẩn: sports day (ngày hội thể thao).' },
      { num: 9, q: 'Is her sports day in May? – Yes, it _________.', opts: ['is', 'are', "isn't", "aren't"], c: 0, vi: 'Yes, it is.' },
      { num: 10, q: 'Is his sports day in May? – No, it _________.', opts: ['is', 'are', "isn't", "aren't"], c: 2, vi: "No, it isn't." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u9-ex8-${it.num}`,
      unitId: 'unit-9',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.8',
      page: 96,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Look at calendar pictures and answer (2-10)
  ...(
    [
      { num: 2, q: 'When is her sports day?', ans: ["It's in October.", 'It is in October.'], img: '/assets/adv-hk1/u9-month-10.svg', vi: 'Tháng 10 → It\'s in October.' },
      { num: 3, q: 'When is his sports day?', ans: ["It's in June.", 'It is in June.'], img: '/assets/adv-hk1/u9-month-6.svg', vi: 'Tháng 6 → It\'s in June.' },
      { num: 4, q: 'When is their sports day?', ans: ["It's in September.", 'It is in September.'], img: '/assets/adv-hk1/u9-month-9.svg', vi: 'Tháng 9 → It\'s in September.' },
      { num: 5, q: 'When is your sports day?', ans: ["It's in December.", 'It is in December.'], img: '/assets/adv-hk1/u9-month-12.svg', vi: 'Tháng 12 → It\'s in December.' },
      { num: 6, q: 'When is their sports day?', ans: ["It's in July.", 'It is in July.'], img: '/assets/adv-hk1/u9-month-7.svg', vi: 'Tháng 7 → It\'s in July.' },
      { num: 7, q: 'Is his sports day in May?', ans: ["No, it isn't. It's in August.", "No, it isn't."], img: '/assets/adv-hk1/u9-month-8.svg', vi: 'Lịch tháng 8 → No, it isn\'t. It\'s in August.' },
      { num: 8, q: 'Is her sports day in December?', ans: ["No, it isn't. It's in November.", "No, it isn't."], img: '/assets/adv-hk1/u9-month-11.svg', vi: 'Lịch tháng 11 → No, it isn\'t. It\'s in November.' },
      { num: 9, q: 'Is your sports day in November?', ans: ["No, it isn't. It's in December.", "No, it isn't."], img: '/assets/adv-hk1/u9-month-12.svg', vi: 'Lịch tháng 12 → No, it isn\'t. It\'s in December.' },
      { num: 10, q: 'Is their sports day in July?', ans: ['Yes, it is.', 'Yes'], img: '/assets/adv-hk1/u9-month-7.svg', vi: 'Lịch tháng 7 → Yes, it is.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u9-ex9-${it.num}`,
      unitId: 'unit-9',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.9',
      page: 97,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Quan sát tờ lịch tháng và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Order dialogue (B-D-F-A-E-C)
  wbMatch({
    id: 'lcs1-u9-ex10',
    unitId: 'unit-9',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.10',
    page: 99,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng của đoạn hội thoại từ câu 1 đến câu 6.',
    questionText: 'Ghép số thứ tự (Câu 1 → Câu 6) cho cuộc trò chuyện giữa Peter và Nana.',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'B', rightText: 'Peter: Hi. Where are you going?' },
      { leftText: 'Câu 2', rightLetter: 'D', rightText: 'Nana: Hello. I am going to school now.' },
      { leftText: 'Câu 3', rightLetter: 'F', rightText: 'Peter: Oh! You bring goggles. Is your sports day today?' },
      { leftText: 'Câu 4', rightLetter: 'A', rightText: 'Nana: Yes. I will join a swimming competition. When is your sports day?' },
      { leftText: 'Câu 5', rightLetter: 'E', rightText: "Peter: It's in June. I need to go now. See you tomorrow." },
      { leftText: 'Câu 6', rightLetter: 'C', rightText: 'Nana: Goodbye.' },
    ],
    explanationVi: 'Thứ tự hội thoại: B → D → F → A → E → C.',
  }),

  // Ex.11: Reorder words
  ...(
    [
      { num: 1, tokens: ['your', 'sports', 'When', 'is', 'day', '?'], ans: ['When is your sports day?'], vi: 'When is your sports day?' },
      { num: 2, tokens: ['My', 'May', 'is', 'sports', 'in', 'day', '.'], ans: ['My sports day is in May.'], vi: 'My sports day is in May.' },
      { num: 3, tokens: ['sports', 'Is', "Linda's", 'day', 'September', 'in', '?'], ans: ["Is Linda's sports day in September?"], vi: "Is Linda's sports day in September?" },
      { num: 4, tokens: ['It', 'in', 'is', 'June', 'No,', "isn't", 'it', '.', '.'], ans: ["No, it isn't. It is in June."], vi: "No, it isn't. It is in June." },
      { num: 5, tokens: ['his', 'When', 'is', 'day', 'sports', '?'], ans: ['When is his sports day?'], vi: 'When is his sports day?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u9-ex11-${it.num}`,
      unitId: 'unit-9',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.11',
      page: 99,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read and circle correct answer
  ...(
    [
      { num: 1, q: 'The sports day is in _________ this year.', opts: ['June', 'December', 'October', 'September'], c: 1, vi: 'This year, our school sports day is on 15th December.' },
      { num: 2, q: 'It lasts for _________ days.', opts: ['one', 'two', 'three', 'four'], c: 1, vi: 'It lasts for two days.' },
      { num: 3, q: 'The second day is for classes from _________.', opts: ['1 to 5', '6 to 9', '9 to 12', '6 to 12'], c: 3, vi: 'The second day is for the senior students from classes 6 to 12.' },
      { num: 4, q: 'The sports day is held in the school _________.', opts: ['garden', 'swimming pool', 'playground', 'gym'], c: 2, vi: 'It is held in our school playground.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u9-ex12-${it.num}`,
      unitId: 'unit-9',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.12',
      page: 99,
      num: it.num,
      passageId: 'lcs1-u9-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Ngày hội thể thao và chọn đáp án đúng.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Fill blanks (sports, are, play)
  wbMultiBlank({
    id: 'lcs1-u9-ex13',
    unitId: 'unit-9',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.13',
    page: 100,
    num: 1,
    sourceDocument: SRC,
    imageAsset: 'wb-badminton',
    instruction: 'Điền 3 từ thích hợp (sports, are, play) để hoàn thành đoạn văn về Ngày hội thể thao.',
    questionText: 'Hoàn thành đoạn văn về ngày hội thể thao tháng 11.',
    segments: [
      'Our ',
      ' day is in November. It is in the school playground. There ',
      ' many pupils and teachers. We play different sports and games. The boys ',
      ' badminton. The girls play football. The teachers play basketball. It is a lot of fun!',
    ],
    blanks: [{ answers: ['sports'] }, { answers: ['are'] }, { answers: ['play'] }],
    wordBank: ['sports', 'are', 'play'],
    explanationVi: '(1) sports (sports day), (2) are (There are many pupils...), (3) play (play badminton).',
  }),

  // Ex.14: Read Ex.13 and answer
  ...(
    [
      { num: 1, q: 'When is the sports day?', ans: ["It's in November.", 'It is in November.', 'In November'], vi: 'Our sports day is in November.' },
      { num: 2, q: 'Is it in the school playground?', ans: ['Yes, it is.', 'Yes'], vi: 'It is in the school playground → Yes, it is.' },
      { num: 3, q: 'Do they play the same sports and games?', ans: ["No, they don't.", 'No'], vi: 'We play different sports and games → No, they don\'t.' },
      { num: 4, q: 'What do the girls do on sports day?', ans: ['They play football.', 'The girls play football.'], vi: 'The girls play football.' },
      { num: 5, q: 'What do the teachers do on sports day?', ans: ['They play basketball.', 'The teachers play basketball.'], vi: 'The teachers play basketball.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u9-ex14-${it.num}`,
      unitId: 'unit-9',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 9 · Ex.14',
      page: 100,
      num: it.num,
      passageId: 'lcs1-u9-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn ở Exercise 13 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 10: OUR SUMMER HOLIDAYS (Luyện chuyên sâu Tập 1, tr. 104–110)
  // =========================================================================
  // Ex.1: Phonics ere (/ɜː/ vs /eə/)
  ...(
    [
      { num: 1, tpl: 'w___', ans: 'were', img: 'scene-beach', vi: 'were (/wɜː/) có cụm ere đọc là /ɜː/.' },
      { num: 2, tpl: 'wh___', ans: 'where', img: '/assets/adv-hk1/u1-where.svg', vi: 'where (/weə/) có cụm ere đọc là /eə/.' },
      { num: 3, tpl: 'th___', ans: 'there', img: 'scene-campsite', vi: 'there (/ðeə/) có cụm ere đọc là /eə/.' },
      { num: 4, tpl: 'anywh___', ans: 'anywhere', img: '/assets/intensive-hk1/ph-anywhere.svg', vi: 'anywhere (/ˈeniweə/) có cụm ere đọc là /eə/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u10-ex1-${it.num}`,
      unitId: 'unit-10',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.1',
      page: 104,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Điền cụm chữ cái ere vào chỗ trống rồi phân biệt âm /ɜː/ (were) và /eə/ (where, there, anywhere).',
      questionText: `Điền ere vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: ['ere'],
      answer: it.ans,
      grammarPoint: 'Phonics: ere /ɜː/ vs /eə/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'They _________ on the beach last summer.', ans: ['were'], vi: 'They were on the beach last summer.' },
      { num: 2, q: '_________ were you last weekend?', ans: ['Where'], vi: 'Where were you last weekend?' },
      { num: 3, q: '_________ was a garden in front of my house.', ans: ['There'], vi: 'There was a garden in front of my house.' },
      { num: 4, q: 'We can go _________ together.', ans: ['anywhere'], vi: 'We can go anywhere together. (Chúng ta có thể đi bất cứ đâu cùng nhau.)' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u10-ex2-${it.num}`,
      unitId: 'unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.2',
      page: 104,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ vừa tìm được ở Exercise 1 (were, Where, There, anywhere).',
      questionText: it.q,
      wordBank: ['were', 'Where', 'There', 'anywhere'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Look at picture and tick or cross (10 items)
  ...(
    [
      { num: 1, s: 'on the beach', ok: true, img: 'scene-beach', vi: 'Đúng (Tick): Hình bãi biển có cây dừa và cát vàng.' },
      { num: 2, s: 'at the amusement park', ok: true, img: '/assets/intensive-hk1/u10-amusement-park.svg', vi: 'Đúng (Tick): Hình công viên giải trí có vòng quay đu quay.' },
      { num: 3, s: 'in the countryside', ok: true, img: 'scene-countryside', vi: 'Đúng (Tick): Hình miền quê xanh mát yên bình.' },
      { num: 4, s: 'in the mountains', ok: false, img: 'scene-zoo', vi: 'Sai (Cross): Hình sở thú có hươu cao cổ (at the zoo), không phải trên núi.' },
      { num: 5, s: 'at the campsite', ok: true, img: 'scene-campsite', vi: 'Đúng (Tick): Hình khu cắm trại với lều trại.' },
      { num: 6, s: 'in London', ok: true, img: 'wb-lm-bigben', vi: 'Đúng (Tick): Tháp đồng hồ Big Ben là biểu tượng của London.' },
      { num: 7, s: 'in Sydney', ok: true, img: 'wb-lm-opera', vi: 'Đúng (Tick): Nhà hát Con Sò (Sydney Opera House) ở Sydney.' },
      { num: 8, s: 'in Tokyo', ok: false, img: '/assets/intensive-hk1/u10-merlion.svg', vi: 'Sai (Cross): Tượng Sư tử biển Merlion ở Singapore, không phải Tokyo.' },
      { num: 9, s: 'in Bangkok', ok: true, img: '/assets/adv-hk1/u10-bangkok.svg', vi: 'Đúng (Tick): Hoàng cung / chùa vàng là biểu tượng của Bangkok (Thái Lan).' },
      { num: 10, s: 'in New York', ok: true, img: 'wb-lm-liberty', vi: 'Đúng (Tick): Tượng Nữ thần Tự do ở New York.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u10-ex3-${it.num}`,
      unitId: 'unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.3',
      page: 104,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và chọn True (Tick ✓) hoặc False (Cross ✗).',
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Unscramble words (2-10)
  ...(
    [
      { num: 2, sc: 't-r-y-s-i-d-e-c-o-u-n', ans: 'countryside', vi: 'countryside: miền quê.' },
      { num: 3, sc: 'o-o-z', ans: 'zoo', vi: 'zoo: sở thú.' },
      { num: 4, sc: 'e-a-c-h-b', ans: 'beach', vi: 'beach: bãi biển.' },
      { num: 5, sc: 's-i-t-e-c-m-p-a', ans: 'campsite', vi: 'campsite: khu cắm trại.' },
      { num: 6, sc: 't-a-i-n-m-o-u-s-n', ans: 'mountains', vi: 'mountains: vùng núi.' },
      { num: 7, sc: 'd-o-n-L-o-n', ans: 'London', vi: 'London: thủ đô Luân Đôn.' },
      { num: 8, sc: 'n-e-y-S-y-d', ans: 'Sydney', vi: 'Sydney: thành phố Sydney (Úc).' },
      { num: 9, sc: 'k-y-o-T-o', ans: 'Tokyo', vi: 'Tokyo: thủ đô Tokyo (Nhật Bản).' },
      { num: 10, sc: 'k-o-k-B-a-n-g', ans: 'Bangkok', vi: 'Bangkok: thủ đô Băng Cốc (Thái Lan).' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u10-ex4-${it.num}`,
      unitId: 'unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.4',
      page: 105,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Match prepositions with places (in / on / at)
  wbMatch({
    id: 'lcs1-u10-ex5',
    unitId: 'unit-10',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.5',
    page: 106,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối địa điểm với giới từ đi kèm đúng (in / on / at).',
    questionText: 'Ghép 6 địa điểm với đúng giới từ vị trí.',
    pairs: [
      { leftText: '1. the beach', rightLetter: 'A', rightText: 'on (on the beach)' },
      { leftText: '2. the zoo', rightLetter: 'B', rightText: 'at (at the zoo)' },
      { leftText: '3. the campsite', rightLetter: 'C', rightText: 'at (at the campsite)' },
      { leftText: '4. the countryside', rightLetter: 'D', rightText: 'in (in the countryside)' },
      { leftText: '5. the mountains', rightLetter: 'E', rightText: 'in (in the mountains)' },
      { leftText: '6. Sydney', rightLetter: 'F', rightText: 'in (in Sydney)' },
    ],
    grammarPoint: 'Prepositions of Place (in / on / at)',
    explanationVi: 'on the beach; at the zoo / at the campsite; in the countryside / in the mountains / in Sydney.',
  }),

  // Ex.6: Odd one out
  ...(
    [
      { num: 1, opts: ['London', 'beach', 'Sydney', 'New York'], c: 1, vi: '"beach" là danh từ chung (bãi biển), còn lại là tên các thành phố lớn.' },
      { num: 2, opts: ['were', 'is', 'am', 'are'], c: 0, vi: '"were" là thì quá khứ đơn, còn lại là hiện tại đơn.' },
      { num: 3, opts: ['summer', 'zoo', 'countryside', 'campsite'], c: 0, vi: '"summer" là mùa hè (thời gian), còn lại là địa điểm.' },
      { num: 4, opts: ['summer', 'holiday', 'play', 'beach'], c: 2, vi: '"play" là động từ, còn lại là danh từ.' },
      { num: 5, opts: ['yesterday', 'last weekend', 'today', 'last summer'], c: 2, vi: '"today" chỉ hiện tại (hôm nay), còn lại chỉ thời gian quá khứ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u10-ex6-${it.num}`,
      unitId: 'unit-10',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.6',
      page: 106,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Match Q&A
  wbMatch({
    id: 'lcs1-u10-ex7',
    unitId: 'unit-10',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.7',
    page: 106,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi về kỳ nghỉ hè với câu trả lời phù hợp.',
    questionText: 'Nối 5 câu hỏi thì quá khứ đơn (was / were) với đáp án đúng.',
    pairs: [
      { leftText: '1. Were you on the beach last summer?', rightLetter: 'E', rightText: 'Yes, I was.' },
      { leftText: '2. Where were you last weekend?', rightLetter: 'D', rightText: 'I was at the zoo.' },
      { leftText: '3. Was she at the campsite yesterday?', rightLetter: 'A', rightText: "No, she wasn't." },
      { leftText: '4. Where was Tony last summer?', rightLetter: 'B', rightText: 'He was in Sydney.' },
      { leftText: '5. How was your holiday?', rightLetter: 'C', rightText: 'It was great.' },
    ],
    explanationVi: '1-E, 2-D, 3-A, 4-B, 5-C.',
  }),

  // Ex.8: Read, look and write (5 dual-blank place sentences)
  ...(
    [
      { num: 1, segs: ["I wasn't ", ', but I was ', ' last summer.'], b1: ['on the beach'], b2: ['in the countryside'], img: 'scene-countryside', vi: "I wasn't on the beach, but I was in the countryside last summer." },
      { num: 2, segs: ["Peter wasn't ", ', but he was ', ' yesterday.'], b1: ['at the zoo'], b2: ['at school'], img: 'wb-school', vi: "Peter wasn't at the zoo, but he was at school yesterday." },
      { num: 3, segs: ["Amy and Mie weren't ", ', but they were ', ' last summer.'], b1: ['at the campsite'], b2: ['in the mountains'], img: 'wb-mountain', vi: "Amy and Mie weren't at the campsite, but they were in the mountains last summer." },
      { num: 4, segs: ["My father wasn't ", ', but he was ', ' last week.'], b1: ['in Tokyo'], b2: ['in Bangkok'], img: '/assets/adv-hk1/u10-bangkok.svg', vi: "My father wasn't in Tokyo, but he was in Bangkok last week." },
      { num: 5, segs: ["My friends weren't ", ', but they were ', ' yesterday.'], b1: ['at the campsite'], b2: ['at the zoo'], img: 'scene-zoo', vi: "My friends weren't at the campsite, but they were at the zoo yesterday." },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `lcs1-u10-ex8-${it.num}`,
      unitId: 'unit-10',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.8',
      page: 107,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Điền 2 cụm địa điểm thích hợp (có giới từ in / on / at) để hoàn thành câu quá khứ đơn.',
      questionText: `Hoàn thành câu: ${it.segs[0]}___${it.segs[1]}___${it.segs[2]}`,
      segments: [...it.segs],
      blanks: [{ answers: [...it.b1] }, { answers: [...it.b2] }],
      wordBank: [it.b1[0], it.b2[0]],
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: '_________ you on the beach last summer?', opts: ['Was', 'Were', 'Is', 'Are'], c: 1, vi: 'Quá khứ đơn (last summer) với chủ ngữ you dùng Were.' },
      { num: 2, q: '_________ she at the campsite yesterday?', opts: ['Was', 'Were', 'Is', 'Are'], c: 0, vi: 'Quá khứ đơn (yesterday) với chủ ngữ she dùng Was.' },
      { num: 3, q: 'Was he _________ the zoo last weekend?', opts: ['in', 'on', 'at', 'from'], c: 2, vi: 'at the zoo: ở sở thú.' },
      { num: 4, q: 'Were you _________ the countryside last summer?', opts: ['in', 'on', 'at', 'from'], c: 0, vi: 'in the countryside: ở miền quê.' },
      { num: 5, q: '_________ were you last summer?', opts: ['Where', 'When', 'What', 'Which'], c: 0, vi: 'Hỏi địa điểm dùng Where.' },
      { num: 6, q: 'Where was _________ last summer?', opts: ['they', 'he', 'we', 'her'], c: 1, vi: 'was đi với chủ ngữ ngôi 3 số ít → he.' },
      { num: 7, q: 'Where were _________ last summer?', opts: ['she', 'he', 'Linda', 'they'], c: 3, vi: 'were đi với chủ ngữ số nhiều → they.' },
      { num: 8, q: 'Were you in the mountains last weekend? – _________, I was.', opts: ['Yes', 'No', 'Do', "Don't"], c: 0, vi: 'I was (khẳng định) → Yes, I was.' },
      { num: 9, q: "Was John in the mountains last weekend? – _________, he wasn't.", opts: ['Yes', 'No', 'Do', "Don't"], c: 1, vi: "he wasn't (phủ định) → No, he wasn't." },
      { num: 10, q: 'I _________ in the countryside last weekend.', opts: ['was', 'were', 'is', 'are'], c: 0, vi: 'Quá khứ đơn với I dùng was.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u10-ex9-${it.num}`,
      unitId: 'unit-10',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.9',
      page: 107,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Reorder words
  ...(
    [
      { num: 1, tokens: ['you', 'the', 'countryside', 'in', 'Were', 'summer', 'last', '?'], ans: ['Were you in the countryside last summer?'], vi: 'Were you in the countryside last summer?' },
      { num: 2, tokens: ['beach', 'on', 'was', 'I', 'the', '.'], ans: ['I was on the beach.'], vi: 'I was on the beach.' },
      { num: 3, tokens: ['Mary', 'campsite', 'at', 'was', 'the', 'yesterday', '.'], ans: ['Mary was at the campsite yesterday.'], vi: 'Mary was at the campsite yesterday.' },
      { num: 4, tokens: ['you', 'were', 'weekend', 'Where', 'last', '?'], ans: ['Where were you last weekend?'], vi: 'Where were you last weekend?' },
      { num: 5, tokens: ['holiday', 'was', 'great', 'My', '.'], ans: ['My holiday was great.'], vi: 'My holiday was great.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u10-ex10-${it.num}`,
      unitId: 'unit-10',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.10',
      page: 108,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Fill in blanks with words given (summer, were, beautiful, countryside, wasn't)
  wbMultiBlank({
    id: 'lcs1-u10-ex11',
    unitId: 'unit-10',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.11',
    page: 108,
    num: 1,
    sourceDocument: SRC,
    imageAsset: '/assets/adv-hk1/u10-bay.svg',
    instruction: 'Chọn từ trong khung (summer, Were, beautiful, countryside, wasn\'t) điền vào 5 chỗ trống.',
    questionText: 'Hoàn thành đoạn hội thoại giữa Tony và Mai về kỳ nghỉ hè.',
    segments: [
      'Tony: Long time no see. Where were you last ',
      '?\nMai: I was in the ',
      ' with my family.\nTony: That’s great.\nMai: ',
      ' you in the mountain last summer?\nTony: No, I ',
      '. I was on the beach. I visited Ha Long Bay.\nMai: Wow. How was it?\nTony: It was very nice. The bay was ',
      '. People were friendly.\nMai: Oh, it’s wonderful.',
    ],
    blanks: [
      { answers: ['summer'] },
      { answers: ['countryside'] },
      { answers: ['Were', 'were'] },
      { answers: ["wasn't"] },
      { answers: ['beautiful'] },
    ],
    wordBank: ['summer', 'Were', 'beautiful', 'countryside', "wasn't"],
    explanationVi: "(1) summer, (2) countryside, (3) Were, (4) wasn't, (5) beautiful.",
  }),

  // Ex.12: Find mistakes and correct (2-10)
  ...(
    [
      { num: 2, s: 'I was at the beach last summer.', wrong: 'at', rep: ['on'], corr: 'I was on the beach last summer.', vi: 'Trên bãi biển dùng giới từ on: on the beach.' },
      { num: 3, s: 'They was at the campsite last weekend.', wrong: 'was', rep: ['were'], corr: 'They were at the campsite last weekend.', vi: 'Chủ ngữ số nhiều They đi với were.' },
      { num: 4, s: 'Were Andy at the zoo yesterday?', wrong: 'Were', rep: ['Was'], corr: 'Was Andy at the zoo yesterday?', vi: 'Andy là số ít → dùng Was.' },
      { num: 5, s: 'Where are you last weekend?', wrong: 'are', rep: ['were'], corr: 'Where were you last weekend?', vi: 'last weekend (quá khứ) → dùng were.' },
      { num: 6, s: 'I am in the mountains last week.', wrong: 'am', rep: ['was'], corr: 'I was in the mountains last week.', vi: 'last week (quá khứ) → am đổi thành was.' },
      { num: 7, s: 'Where was they last summer holiday?', wrong: 'was', rep: ['were'], corr: 'Where were they last summer holiday?', vi: 'Chủ ngữ they đi với were.' },
      { num: 8, s: 'Was your parents in London last month?', wrong: 'Was', rep: ['Were'], corr: 'Were your parents in London last month?', vi: 'your parents (bố mẹ) là số nhiều → dùng Were.' },
      { num: 9, s: "Yes, they wasn't.", wrong: "wasn't.", rep: ['were.'], corr: 'Yes, they were.', vi: 'Câu khẳng định với Yes và chủ ngữ they phải dùng Yes, they were.' },
      { num: 10, s: "No, he wasn't. He is at the campsite.", wrong: 'is', rep: ['was'], corr: "No, he wasn't. He was at the campsite.", vi: 'Cùng ngữ cảnh quá khứ với wasn\'t → He was at the campsite.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-u10-ex12-${it.num}`,
      unitId: 'unit-10',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.12',
      page: 109,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.wrong,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Read and answer (Sofia in Da Nang)
  ...(
    [
      { num: 1, q: 'Where was she last summer holiday?', ans: ['She was at Da Nang Beach.', 'She went to Da Nang Beach.', 'Da Nang Beach', 'In Da Nang'], vi: 'Last summer holiday, I went to Da Nang Beach.' },
      { num: 2, q: 'Who did she go with?', ans: ['She went with her family.', 'Her family', 'With her family'], vi: 'with my family → She went with her family.' },
      { num: 3, q: 'How did she get there?', ans: ['By plane.', 'She got there by plane.', 'She went there by plane.'], vi: 'by plane → đi bằng máy bay.' },
      { num: 4, q: 'Did she visit Ba Na Hills?', ans: ['Yes, she did.', 'Yes'], vi: 'we visited Ba Na Hills → Yes, she did.' },
      { num: 5, q: 'How was the holiday?', ans: ['It was very wonderful.', 'It was wonderful.', 'Wonderful'], vi: 'Our last summer holiday was very wonderful.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u10-ex13-${it.num}`,
      unitId: 'unit-10',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.13',
      page: 109,
      num: it.num,
      passageId: 'lcs1-u10-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về kỳ nghỉ của Sofia ở Đà Nẵng và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Look at table and make sentences (1-4)
  ...(
    [
      { num: 1, q: 'Viết câu về Jim theo bảng thông tin:', ans: ['Jim was on the beach last month.'], vi: 'Jim – On the beach – last month → Jim was on the beach last month.' },
      { num: 2, q: 'Viết câu về Alex theo bảng thông tin:', ans: ['Alex was at the zoo last summer.'], vi: 'Alex – At the zoo – last summer → Alex was at the zoo last summer.' },
      { num: 3, q: 'Viết câu về Rose theo bảng thông tin:', ans: ['Rose was in London last weekend.'], vi: 'Rose – In London – last weekend → Rose was in London last weekend.' },
      { num: 4, q: 'Viết câu về Ted and Clover theo bảng thông tin:', ans: ['Ted and Clover were in Tokyo last month.'], vi: 'Ted and Clover (số nhiều) → Ted and Clover were in Tokyo last month.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u10-ex14-${it.num}`,
      unitId: 'unit-10',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 10 · Ex.14',
      page: 110,
      num: it.num,
      passageId: 'lcs1-u10-p2',
      sourceDocument: SRC,
      instruction: 'Quan sát bảng thông tin và viết câu hoàn chỉnh (dùng was / were).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // TEST YOURSELF II (Review 2: Units 6–10, tr. 112–114)
  // =========================================================================
  // Part I: Phonics – Odd underlined sound out (auto-syncs to Phonics Studio!)
  ...(
    [
      { num: 1, opts: ['mountain[u]s[/u]', 'town[u]s[/u]', 'playground[u]s[/u]', 'book[u]s[/u]'], c: 3, vi: 'books có -s sau âm vô thanh /k/ nên đọc là /s/, còn mountains, towns, playgrounds đọc là /z/.' },
      { num: 2, opts: ['bi[u]ke[/u]', 'li[u]ke[/u]', 'stri[u]ke[/u]', '[u]k[/u]eyboard'], c: 3, vi: 'bike, like, strike đều có vần -ike (/aɪk/), còn keyboard có chữ k đứng đầu phát âm /kiː/.' },
      { num: 3, opts: ['Scien[u]ce[/u]', '[u]ce[/u]lebrate', 'fa[u]ce[/u]', 'fen[u]ce[/u]'], c: 1, vi: 'celebrate có "ce" đọc là /se/ ở đầu từ, còn Science, face, fence có -ce đọc là /s/ ở cuối từ.' },
      { num: 4, opts: ['Ma[u]y[/u]', 'fl[u]y[/u]', 'm[u]y[/u]', 'Jul[u]y[/u]'], c: 0, vi: 'May có -ay đọc là /eɪ/, còn fly, my, July có chữ y đọc là /aɪ/.' },
      { num: 5, opts: ['wh[u]ere[/u]', 'w[u]ere[/u]', 'th[u]ere[/u]', 'anywh[u]ere[/u]'], c: 1, vi: 'were có ere đọc là /ɜː/, còn where, there, anywhere có ere đọc là /eə/.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-ty2-p1-${it.num}`,
      unitId: 'review-2',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part I',
      page: 112,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại (Circle the word that has an underlined part different from others).',
      questionText: `Câu ${it.num}: Chọn từ có phần gạch chân phát âm khác.`,
      options: [...it.opts],
      correctIndex: it.c,
      grammarPoint: 'Review 2 Phonics (Units 6–10)',
      explanationVi: it.vi,
    })
  ),

  // Part II: Odd one out
  ...(
    [
      { num: 1, opts: ['city', 'library', 'village', 'town'], c: 1, vi: 'library (thư viện) là phòng trong trường, còn lại là khu vực địa lý.' },
      { num: 2, opts: ['Music', 'Art', 'Maths', 'subject'], c: 3, vi: 'subject là danh từ chung (môn học), còn lại là tên môn học cụ thể.' },
      { num: 3, opts: ['Maths', 'teacher', 'painter', 'singer'], c: 0, vi: 'Maths là môn học, còn lại là nghề nghiệp.' },
      { num: 4, opts: ['August', 'December', 'March', 'Sunday'], c: 3, vi: 'Sunday là thứ trong tuần, còn lại là tên các tháng.' },
      { num: 5, opts: ['Bangkok', 'Tokyo', 'London', 'Viet Nam'], c: 3, vi: 'Viet Nam là tên quốc gia, còn lại là tên thủ đô.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-ty2-p2-${it.num}`,
      unitId: 'review-2',
      part: 'review',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part II',
      page: 112,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Part III: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: 'Where is _________ school?', opts: ['she', 'him', 'his', 'hers'], c: 2, vi: 'his school: trường học của anh ấy.' },
      { num: 2, q: 'How many _________ are there in your school?', opts: ['building', 'buildinges', 'classroom', 'classrooms'], c: 3, vi: 'Sau How many dùng danh từ số nhiều: classrooms.' },
      { num: 3, q: 'When _________ you have Maths?', opts: ['do', 'does', 'did', 'done'], c: 0, vi: 'Chủ ngữ you ở hiện tại đơn dùng do.' },
      { num: 4, q: 'Brian _________ Vietnamese, English, and Art today.', opts: ['have', 'has', 'had', 'haves'], c: 1, vi: 'Brian là ngôi 3 số ít → has.' },
      { num: 5, q: '_________ is her favourite subject?', opts: ['When', 'What', 'Where', 'Why'], c: 1, vi: 'What is her favourite subject?' },
      { num: 6, q: 'Because my sister _________ to be a Maths teacher.', opts: ['want', 'wants', 'wanted', 'wanting'], c: 1, vi: 'my sister là ngôi 3 số ít → wants.' },
      { num: 7, q: 'Is your sports day _________ August?', opts: ['in', 'on', 'at', 'from'], c: 0, vi: 'Trước tháng dùng giới từ in.' },
      { num: 8, q: 'Is her sports day in May? – Yes, it _________.', opts: ['is', 'are', "isn't", "aren't"], c: 0, vi: 'Yes, it is.' },
      { num: 9, q: '_________ you on the beach last summer?', opts: ['Was', 'Were', 'Is', 'Are'], c: 1, vi: 'Quá khứ đơn với chủ ngữ you dùng Were.' },
      { num: 10, q: '_________ were you last summer?', opts: ['Where', 'When', 'What', 'Which'], c: 0, vi: 'Where were you last summer?' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-ty2-p3-${it.num}`,
      unitId: 'review-2',
      part: 'review',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part III',
      page: 112,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất (Read and circle the best answer).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Part IV: Match Q&A
  wbMatch({
    id: 'lcs1-ty2-p4',
    unitId: 'review-2',
    part: 'review',
    exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part IV',
    page: 113,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp.',
    questionText: 'Nối 5 câu hỏi tổng hợp Unit 6–10 với đáp án đúng.',
    pairs: [
      { leftText: '1. Is there a gym at your school?', rightLetter: 'D', rightText: 'Yes, there is.' },
      { leftText: '2. Were you on the beach last summer?', rightLetter: 'E', rightText: 'Yes, I was.' },
      { leftText: '3. Why do you like Art?', rightLetter: 'C', rightText: 'Because I want to be a painter.' },
      { leftText: '4. Do you have Maths on Mondays?', rightLetter: 'A', rightText: "No, I don't." },
      { leftText: '5. Where was Andy last summer?', rightLetter: 'B', rightText: 'He was in Tokyo.' },
    ],
    explanationVi: '1-D, 2-E, 3-C, 4-A, 5-B.',
  }),

  // Part V: Find mistakes and correct (5 items)
  ...(
    [
      { num: 1, s: 'There are one garden at my school.', wrong: 'are', rep: ['is'], corr: 'There is one garden at my school.', vi: 'one garden (số ít) → There is.' },
      { num: 2, s: 'Music and History is my favourite subjects.', wrong: 'is', rep: ['are'], corr: 'Music and History are my favourite subjects.', vi: 'Music and History (2 môn) → dùng are.' },
      { num: 3, s: 'English are my favourite subject.', wrong: 'are', rep: ['is'], corr: 'English is my favourite subject.', vi: 'English (1 môn học) → dùng is.' },
      { num: 4, s: 'Are his sports day in September?', wrong: 'Are', rep: ['Is'], corr: 'Is his sports day in September?', vi: 'his sports day (số ít) → dùng Is.' },
      { num: 5, s: 'They was at the zoo last weekend.', wrong: 'was', rep: ['were'], corr: 'They were at the zoo last weekend.', vi: 'Chủ ngữ số nhiều They đi với were.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-ty2-p5-${it.num}`,
      unitId: 'review-2',
      part: 'review',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part V',
      page: 113,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.wrong,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Part VI: Reorder words (5 items)
  ...(
    [
      { num: 1, tokens: ['rooms', 'many', 'How', 'there', 'are', 'computer', 'school', 'at', 'her', '?'], ans: ['How many computer rooms are there at her school?'], vi: 'How many computer rooms are there at her school?' },
      { num: 2, tokens: ['and', 'on', 'Mondays', 'do', 'I', 'not', 'have', 'Music', 'Vietnamese', '.'], ans: ['I do not have Music and Vietnamese on Mondays.', 'I do not have Vietnamese and Music on Mondays.'], vi: 'I do not have Music and Vietnamese on Mondays.' },
      { num: 3, tokens: ['like', 'Vietnamese', 'I', 'want', 'be', 'to', 'I', 'a', 'Vietnamese teacher', 'because', '.'], ans: ['I like Vietnamese because I want to be a Vietnamese teacher.'], vi: 'I like Vietnamese because I want to be a Vietnamese teacher.' },
      { num: 4, tokens: ['school', 'your', 'When', 'is', 'day', 'sports', '?'], ans: ['When is your school sports day?'], vi: 'When is your school sports day?' },
      { num: 5, tokens: ['Victoria', 'campsite', 'at', 'was', 'the', 'yesterday', '.'], ans: ['Victoria was at the campsite yesterday.'], vi: 'Victoria was at the campsite yesterday.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-ty2-p6-${it.num}`,
      unitId: 'review-2',
      part: 'review',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part VI',
      page: 114,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Part VII: Read and answer (Lucy)
  ...(
    [
      { num: 1, q: 'What day is it today?', ans: ['Today is Tuesday.', "It's Tuesday.", 'Tuesday'], vi: 'Today is Tuesday.' },
      { num: 2, q: 'What subjects does she have today?', ans: ['She has Vietnamese, Maths and Music.', 'Vietnamese, Maths and Music'], vi: 'I have Vietnamese, Maths and Music today.' },
      { num: 3, q: 'What is her favourite subject?', ans: ['Her favourite subject is English.', 'English', "It's English."], vi: 'My favourite subject is English.' },
      { num: 4, q: 'Why does she like English?', ans: ['Because she wants to be an English teacher in the future and she can travel all over the world by herself.', 'Because she wants to be an English teacher.'], vi: 'Because she wants to be an English teacher in the future and travel all over the world.' },
      { num: 5, q: 'Does she practise English with her friends in her free time?', ans: ['Yes, she does.', 'Yes'], vi: 'I like practising English with my friends in my free time → Yes, she does.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-ty2-p7-${it.num}`,
      unitId: 'review-2',
      part: 'review',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself II · Part VII',
      page: 114,
      num: it.num,
      passageId: 'lcs1-ty2-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Lucy và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];
