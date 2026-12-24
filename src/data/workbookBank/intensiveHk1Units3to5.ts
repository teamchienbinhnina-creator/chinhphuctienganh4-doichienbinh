import type { PassageItem, QuestionItem } from '../../types/curriculum';
import { INTENSIVE_HK1_WORKBOOK_SOURCE_DOC } from './catalog';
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
} from './helpers';

const SRC = INTENSIVE_HK1_WORKBOOK_SOURCE_DOC;

export const INTENSIVE_HK1_U3_U5_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs1-u3-p1',
    title: 'Unit 3 (Luyện chuyên sâu) – Ex.12: Weekly Schedule',
    page: 32,
    sourceDocument: SRC,
    imageAsset: 'wb-week',
    content:
      'In the morning, I go to school from Monday to Friday. On Wednesday afternoons, I have a Maths class. I play chess with my friends on Tuesdays and Thursdays. On Friday afternoons, I play badminton with my friends. On Sundays, I help my parents with the housework in the morning and in the afternoon, I visit my grandparents.',
  }),
  wbPassage({
    id: 'lcs1-u3-p2',
    title: 'Unit 3 (Luyện chuyên sâu) – Ex.13: Lina’s Week',
    page: 33,
    sourceDocument: SRC,
    imageAsset: 'wb-volleyball',
    content:
      "This is my friend, Lina. She's in class 4C. She goes to school five days a week, from Monday to Friday. After school, she plays volleyball with her friends. In the evening, she usually does homework and listens to music. She doesn't go to school on Saturdays and Sundays so she and her family have breakfast at 7 a.m. Then they read books together in the morning. In the afternoon, she goes swimming with her younger brother.",
  }),
  wbPassage({
    id: 'lcs1-u4-p1',
    title: 'Unit 4 (Luyện chuyên sâu) – Ex.12: Minh’s Birthday Letter',
    page: 43,
    sourceDocument: SRC,
    imageAsset: 'wb-birthday',
    content:
      "Dear Alex,\nMy name's Minh. I'm from Ho Chi Minh City, Viet Nam. It's the last week of April now. I am so happy because it's my birthday soon. My birthday is in May. My mother buys me and my friends a lot of food and drink such as grapes, chips and lemonade. We will make a birthday hat together then we will eat a birthday cake. What about you? When's your birthday?\nWrite to me soon.\nMinh",
  }),
  wbPassage({
    id: 'lcs1-u5-p1',
    title: 'Unit 5 (Luyện chuyên sâu) – Ex.14: Ability Table (Lucy, Ben, Akiko, Mary, Hoa)',
    page: 55,
    sourceDocument: SRC,
    imageAsset: 'wb-guitar',
    content:
      'Bảng kỹ năng (✓ = có thể làm):\n• cook: Lucy (✓), Akiko (✓)\n• swim: Mary (✓), Hoa (✓)\n• roller skate: Ben (✓)\n• draw: Akiko (✓), Hoa (✓)\n• play the guitar: Lucy (✓), Ben (✓), Mary (✓)',
  }),
  wbPassage({
    id: 'lcs1-u5-p2',
    title: 'Unit 5 (Luyện chuyên sâu) – Ex.15: Tony, Hoa and Minh',
    page: 55,
    sourceDocument: SRC,
    imageAsset: 'wb-football',
    content:
      "My name's Tony. These are my friends, Hoa and Minh. I like sports very much. I can play football, but I can't play volleyball. I can play chess, but I can't swim. My friend Hoa loves sports, too. She can play badminton, but she cannot play volleyball, too. She can ride a bike, but she can't swim as well. Minh doesn't like sports. He likes playing the piano. He can play chess, but he can't fly a kite. We usually spend time together after school.",
  }),
  wbPassage({
    id: 'lcs1-ty1-p1',
    title: 'Test Yourself I (Luyện chuyên sâu) – Part VII: Nancy and Her Family',
    page: 59,
    sourceDocument: SRC,
    imageAsset: 'wb-sing',
    content:
      "My name is Nancy. I'm nine years old. I like listening to music in my free time. I can sing and dance very well, but I can't play the guitar. I have one brother and one sister. My brother, Nam, likes playing sports. He can play football and badminton, but he can't play table tennis and basketball. My little sister can draw and play the piano, but she can't ride a bike.",
  }),
];

export const INTENSIVE_HK1_U3_U5_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 3: MY WEEK (Luyện chuyên sâu Tập 1, tr. 28–33)
  // =========================================================================
  // Ex.1: Phonics letter u (/juː/ vs /ʌ/)
  ...(
    [
      { num: 1, tpl: 'm_sic', ans: 'music', img: 'p22-music', vi: 'music (/ˈmjuːzɪk/) có chữ u đọc là /juː/.' },
      { num: 2, tpl: 'S_nday', ans: 'Sunday', img: 'wb-family', vi: 'Sunday (/ˈsʌndeɪ/) có chữ u đọc là /ʌ/.' },
      { num: 3, tpl: 'st_dy', ans: 'study', img: 'wb-study', vi: 'study (/ˈstʌdi/) có chữ u đọc là /ʌ/.' },
      { num: 4, tpl: 'T_esday', ans: 'Tuesday', img: 'wb-timetable', vi: 'Tuesday (/ˈtjuːzdeɪ/) có chữ u đọc là /juː/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u3-ex1-${it.num}`,
      unitId: 'unit-3',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.1',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái u còn thiếu rồi đọc đúng âm /juː/ hoặc /ʌ/.',
      questionText: `Điền chữ cái u vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: ['u'],
      answer: it.ans,
      grammarPoint: 'Phonics: u /juː/ vs /ʌ/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'I love _________.', ans: ['music'], vi: 'I love music. (Mình yêu âm nhạc.)' },
      { num: 2, q: 'Nam goes to school on _________.', ans: ['Tuesday', 'Tuesdays'], vi: 'Nam đi học vào thứ Ba (Tuesday).' },
      { num: 3, q: 'We _________ in the library.', ans: ['study'], vi: 'We study in the library. (Chúng mình học ở thư viện.)' },
      { num: 4, q: "My parents don't go to work on _________.", ans: ['Sunday', 'Sundays'], vi: 'Bố mẹ không đi làm vào Chủ Nhật (Sunday).' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u3-ex2-${it.num}`,
      unitId: 'unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.2',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ ở Exercise 1 (music, Sunday, study, Tuesday).',
      questionText: it.q,
      wordBank: ['music', 'Tuesday', 'study', 'Sunday'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Write missing letters (items 2-8; 1 is example Tuesday)
  ...(
    [
      { num: 2, tpl: 'M_nd_y', ans: 'Monday', vi: 'Monday: thứ Hai.' },
      { num: 3, tpl: 'S_nda_', ans: 'Sunday', vi: 'Sunday: Chủ Nhật.' },
      { num: 4, tpl: 'w_ekd_y', ans: 'weekday', vi: 'weekday: ngày trong tuần (thứ 2 – thứ 6).' },
      { num: 5, tpl: '_hur_day', ans: 'Thursday', vi: 'Thursday: thứ Năm.' },
      { num: 6, tpl: '_eek_nd', ans: 'weekend', vi: 'weekend: cuối tuần.' },
      { num: 7, tpl: 'We_ne_day', ans: 'Wednesday', vi: 'Wednesday: thứ Tư.' },
      { num: 8, tpl: 'Sa_ur_ay', ans: 'Saturday', vi: 'Saturday: thứ Bảy.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u3-ex3-${it.num}`,
      unitId: 'unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.3',
      page: 28,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền các chữ cái còn thiếu để hoàn thành từ chỉ các ngày trong tuần.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Put words in the right column (Days of the week vs Activities)
  wbColumnSort({
    id: 'lcs1-u3-ex4',
    unitId: 'unit-3',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.4',
    page: 28,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp 12 từ/cụm từ vào đúng cột: Days of the week (Các thứ trong tuần) hoặc Activities (Hoạt động).',
    questionText: 'Phân loại các thứ trong tuần và hoạt động.',
    columns: [
      { id: 'days', title: 'Days of the week', subtitle: 'Monday, Sunday...' },
      { id: 'acts', title: 'Activities', subtitle: 'do housework, play chess...' },
    ],
    items: [
      { text: 'do housework', correctColumnId: 'acts' },
      { text: 'Sunday', correctColumnId: 'days' },
      { text: 'Wednesday', correctColumnId: 'days' },
      { text: 'play chess', correctColumnId: 'acts' },
      { text: 'Monday', correctColumnId: 'days' },
      { text: 'study at school', correctColumnId: 'acts' },
      { text: 'listen to music', correctColumnId: 'acts' },
      { text: 'Thursday', correctColumnId: 'days' },
      { text: 'Saturday', correctColumnId: 'days' },
      { text: 'stay at home', correctColumnId: 'acts' },
      { text: 'watch TV', correctColumnId: 'acts' },
      { text: 'Tuesday', correctColumnId: 'days' },
    ],
    grammarPoint: 'Days vs Activities',
    explanationVi: 'Days of the week: Monday, Tuesday, Wednesday, Thursday, Saturday, Sunday. Activities: do housework, play chess, study at school, listen to music, stay at home, watch TV.',
  }),

  // Ex.5: Unscramble words (2-8)
  ...(
    [
      { num: 2, sc: 'r-d-s-u-h-T-a-y', ans: 'Thursday', vi: 'Thursday: thứ Năm.' },
      { num: 3, sc: 'r-i-d-F-y-a', ans: 'Friday', vi: 'Friday: thứ Sáu.' },
      { num: 4, sc: 'd-e-W-s-e-n-a-y-d', ans: 'Wednesday', vi: 'Wednesday: thứ Tư.' },
      { num: 5, sc: 'a-y-d-r-t-a-S-u', ans: 'Saturday', vi: 'Saturday: thứ Bảy.' },
      { num: 6, sc: 'e-s-u-T-d-a-y', ans: 'Tuesday', vi: 'Tuesday: thứ Ba.' },
      { num: 7, sc: 'e-e-k-d-e-n-w', ans: 'weekend', vi: 'weekend: cuối tuần.' },
      { num: 8, sc: 'u-n-S-y-a-d', ans: 'Sunday', vi: 'Sunday: Chủ Nhật.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u3-ex5-${it.num}`,
      unitId: 'unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.5',
      page: 29,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Look at the picture and fill in the blank (8 activities)
  ...(
    [
      { num: 1, q: '_________ to school', ans: ['go'], img: 'wb-gotoschool', vi: 'go to school: đi học.' },
      { num: 2, q: '_________ at home', ans: ['stay'], img: 'wb-family', vi: 'stay at home: ở nhà.' },
      { num: 3, q: 'do _________', ans: ['homework'], img: 'wb-act-homework', vi: 'do homework: làm bài tập về nhà.' },
      { num: 4, q: 'play _________', ans: ['chess'], img: 'wb-chess', vi: 'play chess: chơi cờ vua.' },
      { num: 5, q: '_________ TV', ans: ['watch'], img: 'wb-act-watchtv', vi: 'watch TV: xem ti-vi.' },
      { num: 6, q: 'do _________', ans: ['housework'], img: 'wb-housework', vi: 'do housework: làm việc nhà.' },
      { num: 7, q: 'listen to _________', ans: ['music'], img: 'wb-act-listen', vi: 'listen to music: nghe nhạc.' },
      { num: 8, q: 'play _________', ans: ['football', 'soccer'], img: 'wb-football', vi: 'play football: chơi bóng đá.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u3-ex6-${it.num}`,
      unitId: 'unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.6',
      page: 29,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền từ còn thiếu để tạo thành cụm hoạt động đúng.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Circle odd one out
  ...(
    [
      { num: 1, opts: ['Monday', 'Sunday', 'today', 'Friday'], c: 2, vi: '"today" nghĩa là hôm nay, còn lại là các thứ trong tuần.' },
      { num: 2, opts: ['evening', 'morning', 'afternoon', 'Wednesday'], c: 3, vi: '"Wednesday" là thứ Tư, còn lại là các buổi trong ngày.' },
      { num: 3, opts: ['afternoon', 'Thursday', 'Saturday', 'Tuesday'], c: 0, vi: '"afternoon" là buổi chiều, còn lại là các thứ trong tuần.' },
      { num: 4, opts: ['listen to music', 'do housework', 'weekend', 'stay at home'], c: 2, vi: '"weekend" là danh từ chỉ cuối tuần, còn lại là cụm động từ hoạt động.' },
      { num: 5, opts: ['Sunday', 'Wednesday', 'study at school', 'Friday'], c: 2, vi: '"study at school" là hoạt động, còn lại là các thứ trong tuần.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u3-ex7-${it.num}`,
      unitId: 'unit-3',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.7',
      page: 30,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.8: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: '_________, Tuesday, Wednesday.', opts: ['Sunday', 'Monday', 'Thursday', 'Saturday'], c: 1, vi: 'Thứ tự: Monday, Tuesday, Wednesday.' },
      { num: 2, q: 'Thursday, Friday, _________.', opts: ['Saturday', 'Sunday', 'Thursday', 'Wednesday'], c: 0, vi: 'Sau thứ Sáu là thứ Bảy (Saturday).' },
      { num: 3, q: 'Sunday, Saturday, _________.', opts: ['Monday', 'Friday', 'Tuesday', 'Wednesday'], c: 1, vi: 'Đếm ngược: Sunday, Saturday, Friday.' },
      { num: 4, q: 'Monday, _________, Wednesday.', opts: ['Friday', 'weekend', 'Thursday', 'Tuesday'], c: 3, vi: 'Giữa thứ Hai và thứ Tư là thứ Ba (Tuesday).' },
      { num: 5, q: '_________ is after Tuesday.', opts: ['Sunday', 'Monday', 'Wednesday', 'Thursday'], c: 2, vi: 'Sau thứ Ba là thứ Tư (Wednesday).' },
      { num: 6, q: '_________ is before Sunday.', opts: ['Saturday', 'Monday', 'Friday', 'weekday'], c: 0, vi: 'Trước Chủ Nhật là thứ Bảy (Saturday).' },
      { num: 7, q: '_________ is between Friday and Sunday.', opts: ['Thursday', 'Monday', 'Saturday', 'Wednesday'], c: 2, vi: 'Giữa thứ Sáu và Chủ Nhật là thứ Bảy (Saturday).' },
      { num: 8, q: "What day is it today? – It's _________.", opts: ['weekend', 'today', 'Sunday', 'morning'], c: 2, vi: 'Trả lời thứ trong tuần: It\'s Sunday.' },
      { num: 9, q: 'What do you do on Sundays? – I _________ housework.', opts: ['go', 'do', 'help', 'study'], c: 1, vi: 'do housework: làm việc nhà.' },
      { num: 10, q: 'What do you do _________ Mondays?', opts: ['in', 'on', 'at', 'from'], c: 1, vi: 'Trước các thứ trong tuần dùng giới từ on.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u3-ex8-${it.num}`,
      unitId: 'unit-3',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.8',
      page: 30,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất (Read and circle the best answer).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Fill in the blank (10 items)
  ...(
    [
      { num: 1, q: 'What _________ is it today, Minh?', ans: ['day'], vi: 'What day is it today? (Hôm nay là thứ mấy?)' },
      { num: 2, q: '_________ is Friday.', ans: ['Today', 'It'], vi: 'Today is Friday. / It is Friday.' },
      { num: 3, q: 'She _________ the piano on Sundays.', ans: ['plays'], vi: 'Chủ ngữ She → plays the piano.' },
      { num: 4, q: '_________ the morning, I go to school.', ans: ['In'], vi: 'In the morning: vào buổi sáng.' },
      { num: 5, q: '_________ Saturdays, John does housework.', ans: ['On'], vi: 'Trước thứ trong tuần dùng On.' },
      { num: 6, q: 'I usually go to the library _________ the weekend.', ans: ['at', 'on'], vi: 'at the weekend / on the weekend: vào cuối tuần.' },
      { num: 7, q: 'What _________ you do on Thursdays?', ans: ['do'], vi: 'Chủ ngữ you → What do you do...?' },
      { num: 8, q: 'What day _________ it today?', ans: ['is'], vi: 'What day is it today?' },
      { num: 9, q: '_________ he go to school on Wednesdays?', ans: ['Does'], vi: 'Chủ ngữ he → Does he go...?' },
      { num: 10, q: 'I visit my grandparents _________ Sundays.', ans: ['on'], vi: 'on Sundays: vào các ngày Chủ Nhật.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u3-ex9-${it.num}`,
      unitId: 'unit-3',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.9',
      page: 31,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền 1 từ thích hợp vào chỗ trống để hoàn thành câu.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Find mistakes and correct (items 2-10; 1 is example)
  ...(
    [
      { num: 2, s: 'We goes to school on Tuesdays.', wrong: 'goes', rep: ['go'], corr: 'We go to school on Tuesdays.', vi: 'Chủ ngữ We là số nhiều → dùng go.' },
      { num: 3, s: 'Linda study at school from Monday to Friday.', wrong: 'study', rep: ['studies'], corr: 'Linda studies at school from Monday to Friday.', vi: 'Linda là ngôi 3 số ít → study đổi thành studies.' },
      { num: 4, s: 'My mother does housework on the evening.', wrong: 'on', rep: ['in'], corr: 'My mother does housework in the evening.', vi: 'Buổi trong ngày dùng in: in the evening.' },
      { num: 5, s: 'What do Brian do on Sundays?', wrong: 'do', rep: ['does'], corr: 'What does Brian do on Sundays?', vi: 'Brian là ngôi 3 số ít → dùng trợ động từ does.' },
      { num: 6, s: 'When do you do on Mondays?', wrong: 'When', rep: ['What'], corr: 'What do you do on Mondays?', vi: 'Hỏi làm gì dùng What (không dùng When).' },
      { num: 7, s: 'Hoa and Minh listen to music in Thursday afternoon.', wrong: 'in', rep: ['on'], corr: 'Hoa and Minh listen to music on Thursday afternoon.', vi: 'Có tên thứ (Thursday afternoon) phải dùng giới từ on.' },
      { num: 8, s: 'What day are it today?', wrong: 'are', rep: ['is'], corr: 'What day is it today?', vi: 'Chủ ngữ it đi với is.' },
      { num: 9, s: 'Does you clean your teeth in the evening?', wrong: 'Does', rep: ['Do'], corr: 'Do you clean your teeth in the evening?', vi: 'Chủ ngữ you đi với trợ động từ Do.' },
      { num: 10, s: 'My aunt chat with friends every weekend.', wrong: 'chat', rep: ['chats'], corr: 'My aunt chats with friends every weekend.', vi: 'My aunt là ngôi 3 số ít → chats.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-u3-ex10-${it.num}`,
      unitId: 'unit-3',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.10',
      page: 31,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.wrong,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reorder words
  ...(
    [
      { num: 1, tokens: ['do', 'Sundays,', 'on', 'what', 'do', 'you', 'Giang', '?'], ans: ['What do you do on Sundays, Giang?'], vi: 'What do you do on Sundays, Giang?' },
      { num: 2, tokens: ['on', 'What', 'do', 'you', 'do', 'Mondays', '?'], ans: ['What do you do on Mondays?'], vi: 'What do you do on Mondays?' },
      { num: 3, tokens: ['go', 'I', 'swimming', 'afternoon', 'the', 'in', '.'], ans: ['I go swimming in the afternoon.'], vi: 'I go swimming in the afternoon.' },
      { num: 4, tokens: ['from', 'Monday', 'Friday', 'to', 'go', 'We', 'to', 'school', '.'], ans: ['We go to school from Monday to Friday.'], vi: 'We go to school from Monday to Friday.' },
      { num: 5, tokens: ['do', 'What', 'do', 'you', 'at', 'weekend', 'the', '?'], ans: ['What do you do at the weekend?'], vi: 'What do you do at the weekend?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u3-ex11-${it.num}`,
      unitId: 'unit-3',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.11',
      page: 32,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Reading schedule questions
  ...(
    [
      { num: 1, q: 'What does the writer do in the morning from Monday to Friday?', ans: ['go to school', 'goes to school'], vi: 'Từ thứ Hai đến thứ Sáu buổi sáng bạn ấy đi học (go to school).' },
      { num: 2, q: 'What does the writer do on Wednesday afternoons?', ans: ['have a Maths class', 'has a Maths class', 'Maths class'], vi: 'On Wednesday afternoons, I have a Maths class.' },
      { num: 3, q: 'When does the writer play chess with friends?', ans: ['on Tuesdays and Thursdays', 'Tuesdays and Thursdays'], vi: 'I play chess with my friends on Tuesdays and Thursdays.' },
      { num: 4, q: 'What does the writer do on Friday afternoons?', ans: ['play badminton', 'plays badminton', 'play badminton with friends'], vi: 'On Friday afternoons, I play badminton with my friends.' },
      { num: 5, q: 'What does the writer do on Sunday afternoons?', ans: ['visit grandparents', 'visit my grandparents', 'visits grandparents'], vi: 'On Sunday afternoons, I visit my grandparents.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u3-ex12-${it.num}`,
      unitId: 'unit-3',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.12',
      page: 32,
      num: it.num,
      passageId: 'lcs1-u3-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về lịch tuần và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Reading Q&A (Lina)
  ...(
    [
      { num: 1, q: 'Does Lina go to school on Thursdays?', ans: ['Yes, she does.', 'Yes'], vi: 'Lina đi học từ thứ Hai đến thứ Sáu → Yes, she does.' },
      { num: 2, q: 'What does she do after school?', ans: ['She plays volleyball with her friends.', 'She plays volleyball.'], vi: 'After school, she plays volleyball with her friends.' },
      { num: 3, q: 'What does she do in the evening?', ans: ['She usually does homework and listens to music.', 'She does homework and listens to music.'], vi: 'In the evening, she usually does homework and listens to music.' },
      { num: 4, q: 'Does she read books on the weekend?', ans: ['Yes, she does.', 'Yes'], vi: 'Cuối tuần sáng họ đọc sách cùng nhau → Yes, she does.' },
      { num: 5, q: 'Does she go swimming with her parents on Sundays?', ans: ["No, she doesn't.", 'No'], vi: 'Bạn ấy đi bơi với em trai (her younger brother), không phải với bố mẹ → No, she doesn\'t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u3-ex13-${it.num}`,
      unitId: 'unit-3',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.13',
      page: 33,
      num: it.num,
      passageId: 'lcs1-u3-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Lina và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Make Q&A from given words
  ...(
    [
      { num: 1, cue: 'Tuesday afternoon / Jenny / play chess', ans: ['What does Jenny do on Tuesday afternoons? She plays chess.', 'What does Jenny do on Tuesday afternoon? She plays chess.'], vi: 'What does Jenny do on Tuesday afternoons? – She plays chess.' },
      { num: 2, cue: 'Wednesday / He / studies at school', ans: ['What does he do on Wednesdays? He studies at school.', 'What does he do on Wednesday? He studies at school.'], vi: 'What does he do on Wednesdays? – He studies at school.' },
      { num: 3, cue: 'Thursday afternoon / My cousin / goes swimming', ans: ['What does your cousin do on Thursday afternoons? My cousin goes swimming.', 'What does your cousin do on Thursday afternoon? He goes swimming.', 'What does your cousin do on Thursday afternoons? He goes swimming.'], vi: 'What does your cousin do on Thursday afternoons? – My cousin goes swimming.' },
      { num: 4, cue: 'Saturday / My father / reads books', ans: ['What does your father do on Saturdays? My father reads books.', 'What does your father do on Saturdays? He reads books.'], vi: 'What does your father do on Saturdays? – He reads books.' },
      { num: 5, cue: 'Sunday / I / listen to music', ans: ['What do you do on Sundays? I listen to music.', 'What do you do on Sunday? I listen to music.'], vi: 'What do you do on Sundays? – I listen to music.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u3-ex14-${it.num}`,
      unitId: 'unit-3',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 3 · Ex.14',
      page: 33,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đặt câu hỏi và câu trả lời hoàn chỉnh từ các từ gợi ý.',
      questionText: `Gợi ý: ${it.cue}`,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 4: MY BIRTHDAY PARTY (Luyện chuyên sâu Tập 1, tr. 37–43)
  // =========================================================================
  // Ex.1: Phonics j or w
  ...(
    [
      { num: 1, tpl: '_am', miss: ['j'], ans: 'jam', img: '/assets/adv-hk1/u4-jam.svg', vi: 'jam (/dʒæm/) bắt đầu bằng âm /dʒ/.' },
      { num: 2, tpl: '_ater', miss: ['w'], ans: 'water', img: 'wb-water', vi: 'water (/ˈwɔːtə/) bắt đầu bằng âm /w/.' },
      { num: 3, tpl: '_uice', miss: ['j'], ans: 'juice', img: 'wb-juice', vi: 'juice (/dʒuːs/) bắt đầu bằng âm /dʒ/.' },
      { num: 4, tpl: '_ant', miss: ['w'], ans: 'want', img: '/assets/intensive-hk1/ph-want.svg', vi: 'want (/wɒnt/) bắt đầu bằng âm /w/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u4-ex1-${it.num}`,
      unitId: 'unit-4',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.1',
      page: 37,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái j hoặc w còn thiếu (Complete the word with j or w).',
      questionText: `Điền j hoặc w vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: j /dʒ/ vs w /w/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'I like eating bread with _________.', ans: ['jam'], vi: 'eat bread with jam: ăn bánh mì với mứt.' },
      { num: 2, q: 'Drinking 2 litres of _________ every day is good for your health.', ans: ['water'], vi: 'Uống 2 lít nước lọc (water) mỗi ngày rất tốt cho sức khỏe.' },
      { num: 3, q: 'Orange _________ is my favourite drink.', ans: ['juice'], vi: 'Orange juice: nước ép cam.' },
      { num: 4, q: 'I _________ a glass of milk, please.', ans: ['want'], vi: 'I want a glass of milk, please.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u4-ex2-${it.num}`,
      unitId: 'unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.2',
      page: 37,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ vừa tìm được ở Exercise 1 (jam, water, juice, want).',
      questionText: it.q,
      wordBank: ['jam', 'water', 'juice', 'want'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Match word to picture (8 items)
  wbMatch({
    id: 'lcs1-u4-ex3',
    unitId: 'unit-4',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.3',
    page: 38,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các tháng và đồ ăn sinh nhật với hình minh họa đúng (Read and match).',
    questionText: 'Nối 8 từ (January, June, chips, jam, February, grapes, April, May) với hình đúng.',
    pairs: [
      { leftText: '1. January', rightLetter: 'A', rightText: 'Tháng 1', rightImageAsset: '/assets/adv-hk1/u9-month-1.svg' },
      { leftText: '2. June', rightLetter: 'B', rightText: 'Tháng 6', rightImageAsset: '/assets/adv-hk1/u9-month-6.svg' },
      { leftText: '3. chips', rightLetter: 'C', rightText: 'Khoai tây chiên', rightImageAsset: 'wb-chips' },
      { leftText: '4. jam', rightLetter: 'D', rightText: 'Hũ mứt', rightImageAsset: '/assets/adv-hk1/u4-jam.svg' },
      { leftText: '5. February', rightLetter: 'E', rightText: 'Tháng 2', rightImageAsset: '/assets/adv-hk1/u9-month-2.svg' },
      { leftText: '6. grapes', rightLetter: 'F', rightText: 'Chùm nho', rightImageAsset: '/assets/adv-hk1/u4-grapes.svg' },
      { leftText: '7. April', rightLetter: 'G', rightText: 'Tháng 4', rightImageAsset: '/assets/adv-hk1/u9-month-4.svg' },
      { leftText: '8. May', rightLetter: 'H', rightText: 'Tháng 5', rightImageAsset: '/assets/adv-hk1/u9-month-5.svg' },
    ],
    explanationVi: 'January (T1), February (T2), April (T4), May (T5), June (T6), chips (khoai tây chiên), jam (mứt), grapes (nho).',
  }),

  // Ex.4: Write missing letters (14 items)
  ...(
    [
      { num: 1, tpl: 'j_m', ans: 'jam', vi: 'jam: mứt.' },
      { num: 2, tpl: 'p_rt_', ans: 'party', vi: 'party: bữa tiệc.' },
      { num: 3, tpl: 'b_rthd_y', ans: 'birthday', vi: 'birthday: sinh nhật.' },
      { num: 4, tpl: 'h_t', ans: 'hat', vi: 'hat: cái mũ.' },
      { num: 5, tpl: '_arch', ans: 'March', vi: 'March: tháng Ba.' },
      { num: 6, tpl: 'w_ter', ans: 'water', vi: 'water: nước lọc.' },
      { num: 7, tpl: 'j_ic_', ans: 'juice', vi: 'juice: nước ép.' },
      { num: 8, tpl: 'M_y', ans: 'May', vi: 'May: tháng Năm.' },
      { num: 9, tpl: '_anua_y', ans: 'January', vi: 'January: tháng Một.' },
      { num: 10, tpl: 'F_bru_r_', ans: 'February', vi: 'February: tháng Hai.' },
      { num: 11, tpl: 'dr_nk', ans: 'drink', vi: 'drink: uống.' },
      { num: 12, tpl: 'Ap__l', ans: 'April', vi: 'April: tháng Tư.' },
      { num: 13, tpl: 'l_mon_de', ans: 'lemonade', vi: 'lemonade: nước chanh.' },
      { num: 14, tpl: 'e_t', ans: 'eat', vi: 'eat: ăn.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u4-ex4-${it.num}`,
      unitId: 'unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.4',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền chữ cái còn thiếu để hoàn thành từ vựng Unit 4.',
      questionText: `Hoàn thành từ: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Unscramble words (2-10)
  ...(
    [
      { num: 2, sc: 't-a-e', ans: 'eat', vi: 'eat: ăn.' },
      { num: 3, sc: 'r-y-b-r-u-a-F-e', ans: 'February', vi: 'February: tháng Hai.' },
      { num: 4, sc: 'a-r-t-y-p', ans: 'party', vi: 'party: bữa tiệc.' },
      { num: 5, sc: 't-h-d-y-a-b-i-r', ans: 'birthday', vi: 'birthday: sinh nhật.' },
      { num: 6, sc: 'a-n-u-a-r-y-J', ans: 'January', vi: 'January: tháng Một.' },
      { num: 7, sc: 'k-n-i-d-r', ans: 'drink', vi: 'drink: uống.' },
      { num: 8, sc: 'l-A-p-i-r', ans: 'April', vi: 'April: tháng Tư.' },
      { num: 9, sc: 'm-o-n-l-e-a-d-e', ans: 'lemonade', vi: 'lemonade: nước chanh.' },
      { num: 10, sc: 'c-h-a-r-M', ans: 'March', vi: 'March: tháng Ba.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u4-ex5-${it.num}`,
      unitId: 'unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.5',
      page: 39,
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
      { num: 1, opts: ['Monday', 'May', 'January', 'March'], c: 0, vi: '"Monday" là thứ trong tuần, còn lại là tháng.' },
      { num: 2, opts: ['chips', 'grapes', 'cakes', 'water'], c: 3, vi: '"water" là đồ uống, còn lại là đồ ăn.' },
      { num: 3, opts: ['lemonade', 'milk', 'juice', 'jam'], c: 3, vi: '"jam" là đồ ăn (mứt), còn lại là đồ uống.' },
      { num: 4, opts: ['Tuesday', 'April', 'Sunday', 'Friday'], c: 1, vi: '"April" là tháng Tư, còn lại là các thứ trong tuần.' },
      { num: 5, opts: ['February', 'eat', 'drink', 'make'], c: 0, vi: '"February" là danh từ chỉ tháng, còn lại là động từ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u4-ex6-${it.num}`,
      unitId: 'unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.6',
      page: 39,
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
      { num: 2, q: 'Which month is after April?', ans: ['May'], vi: 'Sau tháng Tư là tháng Năm (May).' },
      { num: 3, q: 'Which month is between January and March?', ans: ['February'], vi: 'Giữa tháng Một và tháng Ba là tháng Hai (February).' },
      { num: 4, q: 'Which month is before April?', ans: ['March'], vi: 'Trước tháng Tư là tháng Ba (March).' },
      { num: 5, q: 'Which month is before May?', ans: ['April'], vi: 'Trước tháng Năm là tháng Tư (April).' },
      { num: 6, q: 'Which one can you drink, grapes or juice?', ans: ['juice'], vi: 'Nước ép (juice) là đồ uống.' },
      { num: 7, q: 'Which one can you eat, water or chips?', ans: ['chips'], vi: 'Khoai tây chiên (chips) là đồ ăn.' },
      { num: 8, q: 'Which one can you eat, lemonade or jam?', ans: ['jam'], vi: 'Mứt (jam) là đồ ăn.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u4-ex7-${it.num}`,
      unitId: 'unit-4',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.7',
      page: 39,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc câu hỏi và điền 1 từ trả lời đúng (Read and answer the question).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.8: Read and circle best answer (10 MCQs)
  ...(
    [
      { num: 1, q: "_________'s your birthday?", opts: ['What', 'Who', 'How', 'When'], c: 3, vi: "Hỏi sinh nhật khi nào dùng When's your birthday?" },
      { num: 2, q: 'When _________ your birthday?', opts: ['are', 'is', 'am', 'be'], c: 1, vi: 'your birthday là danh từ số ít → is.' },
      { num: 3, q: 'When is _________ birthday?', opts: ['he', 'she', 'hers', 'his'], c: 3, vi: 'Trước danh từ birthday dùng tính từ sở hữu his.' },
      { num: 4, q: 'When is _________ birthday?', opts: ['my', 'I', 'mine', 'me'], c: 0, vi: 'Trước danh từ birthday dùng tính từ sở hữu my.' },
      { num: 5, q: 'When is _________ birthday?', opts: ['they', 'we', 'us', 'their'], c: 3, vi: 'their birthday: sinh nhật của họ.' },
      { num: 6, q: "It's _________ January.", opts: ['in', 'on', 'at', 'from'], c: 0, vi: 'Trước tháng dùng giới từ in.' },
      { num: 7, q: 'What _________ you want to eat?', opts: ['does', 'do', 'are', 'is'], c: 1, vi: 'Chủ ngữ you dùng trợ động từ do.' },
      { num: 8, q: 'What _________ Tammy want to drink?', opts: ['does', 'do', 'are', 'is'], c: 0, vi: 'Tammy là ngôi 3 số ít → does.' },
      { num: 9, q: 'What do you want to eat?', opts: ['water', 'chips', 'lemonade', 'juice'], c: 1, vi: 'eat (ăn) → chọn đồ ăn: chips.' },
      { num: 10, q: 'What does he want to drink?', opts: ['juice', 'grapes', 'jam', 'cake'], c: 0, vi: 'drink (uống) → chọn đồ uống: juice.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u4-ex8-${it.num}`,
      unitId: 'unit-4',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.8',
      page: 40,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Look at picture and answer (2-10)
  ...(
    [
      { num: 2, q: 'When is his birthday?', ans: ["It's in April.", 'It is in April.', 'His birthday is in April.'], img: '/assets/adv-hk1/u9-month-4.svg', vi: 'Tờ lịch tháng 4 → It\'s in April.' },
      { num: 3, q: 'When is his birthday?', ans: ["It's in March.", 'It is in March.', 'His birthday is in March.'], img: '/assets/adv-hk1/u9-month-3.svg', vi: 'Tờ lịch tháng 3 → It\'s in March.' },
      { num: 4, q: 'Is her birthday in May?', ans: ['Yes, it is.', 'Yes'], img: '/assets/adv-hk1/u9-month-5.svg', vi: 'Tờ lịch tháng 5 → Yes, it is.' },
      { num: 5, q: 'Is his birthday in January?', ans: ["No, it isn't. It's in February.", "No, it isn't."], img: '/assets/adv-hk1/u9-month-2.svg', vi: 'Tờ lịch tháng 2 → No, it isn\'t. It\'s in February.' },
      { num: 6, q: 'What do you want to eat?', ans: ['I want some chips.', 'I want chips.'], img: 'wb-chips', vi: 'Hình khoai tây chiên → I want some chips.' },
      { num: 7, q: 'What does he want to drink?', ans: ['He wants some lemonade.', 'He wants lemonade.'], img: 'wb-lemonade', vi: 'Hình nước chanh → He wants some lemonade.' },
      { num: 8, q: 'What does Linda want to eat?', ans: ['She wants some grapes.', 'Linda wants some grapes.', 'She wants grapes.'], img: '/assets/adv-hk1/u4-grapes.svg', vi: 'Hình chùm nho → She wants some grapes.' },
      { num: 9, q: 'What do they want to drink?', ans: ['They want some water.', 'They want water.'], img: 'wb-bottle', vi: 'Hình chai nước lọc → They want some water.' },
      { num: 10, q: 'What do your friends want to eat?', ans: ['They want some jam.', 'They want jam.'], img: '/assets/adv-hk1/u4-jam.svg', vi: 'Hình hũ mứt → They want some jam.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u4-ex9-${it.num}`,
      unitId: 'unit-4',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.9',
      page: 41,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và viết câu trả lời hoàn chỉnh (Look at the picture and answer).',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Number dialogue sentences (E-A-B-D-F-C)
  wbMatch({
    id: 'lcs1-u4-ex10',
    unitId: 'unit-4',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.10',
    page: 42,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng của đoạn hội thoại từ câu 1 đến câu 6.',
    questionText: 'Ghép thứ tự (Câu 1 → Câu 6) cho hội thoại giữa Peter và Nana.',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'E', rightText: 'Peter: What are you doing, Nana?' },
      { leftText: 'Câu 2', rightLetter: 'A', rightText: "Nana: I'm making a hat for my birthday party." },
      { leftText: 'Câu 3', rightLetter: 'B', rightText: "Peter: When's your birthday?" },
      { leftText: 'Câu 4', rightLetter: 'D', rightText: 'Nana: My birthday is in April. What do you want to eat?' },
      { leftText: 'Câu 5', rightLetter: 'F', rightText: 'Peter: I want some grapes and something to drink.' },
      { leftText: 'Câu 6', rightLetter: 'C', rightText: 'Nana: Nice, my mother will buy some juice for my birthday.' },
    ],
    explanationVi: 'Thứ tự hội thoại: E → A → B → D → F → C.',
  }),

  // Ex.11: Reorder words
  ...(
    [
      { num: 1, tokens: ['your', 'birthday', 'When', 'is', '?'], ans: ['When is your birthday?'], vi: 'When is your birthday?' },
      { num: 2, tokens: ['My', 'May', 'is', 'birthday', 'in', '.'], ans: ['My birthday is in May.'], vi: 'My birthday is in May.' },
      { num: 3, tokens: ['chips', 'wants', 'Long', 'some', 'and', 'grapes', '.'], ans: ['Long wants some chips and grapes.', 'Long wants some grapes and chips.'], vi: 'Long wants some chips and grapes.' },
      { num: 4, tokens: ['drink', 'does', 'she', 'What', 'to', 'want', 'eat', 'and', '?'], ans: ['What does she want to eat and drink?', 'What does she want to drink and eat?'], vi: 'What does she want to eat and drink?' },
      { num: 5, tokens: ['Is', 'January', 'birthday', 'in', 'your', '?'], ans: ['Is your birthday in January?'], vi: 'Is your birthday in January?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u4-ex11-${it.num}`,
      unitId: 'unit-4',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.11',
      page: 42,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read letter & circle correct answer
  ...(
    [
      { num: 1, q: 'Minh is from _________.', opts: ['America', 'Australia', 'Thailand', 'Viet Nam'], c: 3, vi: "I'm from Ho Chi Minh City, Viet Nam." },
      { num: 2, q: "His birthday's in _________.", opts: ['April', 'May', 'February', 'March'], c: 1, vi: 'My birthday is in May.' },
      { num: 3, q: 'His _________ will buy food and drink for his birthday party.', opts: ['father', 'brother', 'mother', 'sister'], c: 2, vi: 'My mother buys me and my friends a lot of food and drink...' },
      { num: 4, q: 'Minh and his friend will make a _________ together.', opts: ['cake', 'chips', 'grape', 'hat'], c: 3, vi: 'We will make a birthday hat together.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u4-ex12-${it.num}`,
      unitId: 'unit-4',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 4 · Ex.12',
      page: 43,
      num: it.num,
      passageId: 'lcs1-u4-p1',
      sourceDocument: SRC,
      instruction: 'Đọc lá thư của Minh và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 5: THINGS WE CAN DO (Luyện chuyên sâu Tập 1, tr. 47–56)
  // =========================================================================
  // Ex.1: Phonics y or n
  ...(
    [
      { num: 1, tpl: '_ard', miss: ['y'], ans: 'yard', img: 'wb-u12-yard', vi: 'yard (/jɑːd/) – cái sân, bắt đầu bằng âm /j/.' },
      { num: 2, tpl: '_es', miss: ['y'], ans: 'yes', img: 'wb-can-bike-yes', vi: 'yes (/jes/) bắt đầu bằng âm /j/.' },
      { num: 3, tpl: '_o', miss: ['n'], ans: 'no', img: 'wb-can-swim-no', vi: 'no (/nəʊ/) bắt đầu bằng âm /n/.' },
      { num: 4, tpl: '_ut', miss: ['n'], ans: 'nut', img: '/assets/adv-hk1/ph-nut.svg', vi: 'nut (/nʌt/) – hạt khô, bắt đầu bằng âm /n/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u5-ex1-${it.num}`,
      unitId: 'unit-5',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.1',
      page: 47,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái y hoặc n còn thiếu (Complete the word with y or n).',
      questionText: `Điền y hoặc n vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: y /j/ vs n /n/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'My school has a big _________.', ans: ['yard'], vi: 'Trường mình có một cái sân lớn (yard).' },
      { num: 2, q: 'Can you swim, Tony? – _________. I can swim.', ans: ['Yes'], vi: 'I can swim → trả lời khẳng định Yes.' },
      { num: 3, q: '_________ are my favourite food.', ans: ['Nuts'], vi: 'Động từ are số nhiều → Nuts (các loại hạt).' },
      { num: 4, q: "Can Mary play the piano? – _________. She can't play the piano.", ans: ['No'], vi: "She can't play → trả lời phủ định No." },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u5-ex2-${it.num}`,
      unitId: 'unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.2',
      page: 48,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ tìm được ở Exercise 1 (biến đổi dạng từ nếu cần).',
      questionText: it.q,
      wordBank: ['yard', 'Yes', 'Nuts', 'No'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Look at picture and tick or cross (10 items)
  ...(
    [
      { num: 1, s: 'I can play the piano.', ok: false, img: 'wb-guitar', vi: 'Sai (Cross): Bạn nhỏ đang chơi đàn ghi-ta (guitar), không phải piano.' },
      { num: 2, s: 'Linda can fly a kite.', ok: true, img: 'wb-kite', vi: 'Đúng (Tick): Linda đang thả diều.' },
      { num: 3, s: 'They can play football.', ok: true, img: 'wb-football', vi: 'Đúng (Tick): Hai bạn đang đá bóng.' },
      { num: 4, s: 'He can ride a bike.', ok: false, img: '/assets/adv-hk1/u5-cant-bike.svg', vi: 'Sai (Cross): Cậu bé bị ngã xe đạp, không đi được.' },
      { num: 5, s: 'I can swim.', ok: false, img: 'wb-can-swim-no', vi: 'Sai (Cross): Bạn nhỏ đang sợ hãi trong nước, không biết bơi.' },
      { num: 6, s: 'My mother can cook.', ok: true, img: 'wb-cook', vi: 'Đúng (Tick): Mẹ đang nấu ăn rất khéo.' },
      { num: 7, s: "My sister can't roller skate.", ok: false, img: 'wb-rollerskate', vi: 'Sai (Cross): Chị ấy trượt pa-tanh rất giỏi (can, không phải can\'t).' },
      { num: 8, s: 'My grandpa can ride a horse.', ok: true, img: 'wb-horse', vi: 'Đúng (Tick): Ông đang cưỡi ngựa.' },
      { num: 9, s: 'Hoa can skip.', ok: true, img: '/assets/intensive-hk1/u5-skip.svg', vi: 'Đúng (Tick): Hoa đang nhảy dây.' },
      { num: 10, s: 'He can draw.', ok: false, img: '/assets/intensive-hk1/u5-cant-draw.svg', vi: 'Sai (Cross): Cậu bé vò giấy nháp, không vẽ được.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u5-ex3-${it.num}`,
      unitId: 'unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.3',
      page: 48,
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
      { num: 2, sc: 'k-i-p-s', ans: 'skip', vi: 'skip: nhảy dây.' },
      { num: 3, sc: 'p-a-l-y', ans: 'play', vi: 'play: chơi.' },
      { num: 4, sc: 'm-s-i-w', ans: 'swim', vi: 'swim: bơi.' },
      { num: 5, sc: 'o-o-k-c', ans: 'cook', vi: 'cook: nấu ăn.' },
      { num: 6, sc: 'w-d-a-r', ans: 'draw', vi: 'draw: vẽ.' },
      { num: 7, sc: 's-e-h-o-r', ans: 'horse', vi: 'horse: con ngựa.' },
      { num: 8, sc: 't-i-e-k', ans: 'kite', vi: 'kite: con diều.' },
      { num: 9, sc: 'y-l-f', ans: 'fly', vi: 'fly: thả / bay.' },
      { num: 10, sc: 'e-d-r-i', ans: 'ride', vi: 'ride: lái / cưỡi.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u5-ex4-${it.num}`,
      unitId: 'unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.4',
      page: 49,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Match words that go together (7 collocations)
  wbMatch({
    id: 'lcs1-u5-ex5',
    unitId: 'unit-5',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.5',
    page: 50,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối động từ với danh từ tạo thành cụm từ đúng (Match the words that go together).',
    questionText: 'Nối 7 động từ (play, ride, fly, cook, read, draw, skip) với cụm từ đi kèm đúng.',
    pairs: [
      { leftText: '1. play', rightLetter: 'A', rightText: 'badminton' },
      { leftText: '2. ride', rightLetter: 'G', rightText: 'a bike' },
      { leftText: '3. fly', rightLetter: 'F', rightText: 'a kite' },
      { leftText: '4. cook', rightLetter: 'E', rightText: 'a meal' },
      { leftText: '5. read', rightLetter: 'D', rightText: 'a book' },
      { leftText: '6. draw', rightLetter: 'C', rightText: 'a picture' },
      { leftText: '7. skip', rightLetter: 'B', rightText: 'a rope' },
    ],
    grammarPoint: 'Verb–Noun Collocations',
    explanationVi: 'play badminton, ride a bike, fly a kite, cook a meal, read a book, draw a picture, skip a rope.',
  }),

  // Ex.6: Odd one out
  ...(
    [
      { num: 1, opts: ['football', 'piano', 'badminton', 'tennis'], c: 1, vi: '"piano" là nhạc cụ, còn lại là môn thể thao.' },
      { num: 2, opts: ['swim', 'draw', 'skip', 'picture'], c: 3, vi: '"picture" là danh từ, còn lại là động từ.' },
      { num: 3, opts: ['horse', 'book', 'fly', 'kite'], c: 2, vi: '"fly" là động từ, còn lại là danh từ.' },
      { num: 4, opts: ['piano', 'guitar', 'violin', 'ride'], c: 3, vi: '"ride" là động từ, còn lại là nhạc cụ.' },
      { num: 5, opts: ['play', 'kite', 'ball', 'bike'], c: 0, vi: '"play" là động từ, còn lại là danh từ đồ vật.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u5-ex6-${it.num}`,
      unitId: 'unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.6',
      page: 50,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Look and write what they can do (8 items)
  ...(
    [
      { num: 1, q: '_________ a bike', ans: ['ride'], img: 'wb-act-bike', vi: 'ride a bike: đi xe đạp.' },
      { num: 2, q: '_________ the piano', ans: ['play'], img: 'wb-act-piano', vi: 'play the piano: chơi đàn dương cầm.' },
      { num: 3, q: '_________ chess', ans: ['play'], img: 'wb-chess', vi: 'play chess: chơi cờ vua.' },
      { num: 4, q: '_________ dinner', ans: ['cook'], img: 'wb-act-cook', vi: 'cook dinner: nấu bữa tối.' },
      { num: 5, q: '_________ a book', ans: ['read'], img: 'wb-readbook', vi: 'read a book: đọc sách.' },
      { num: 6, q: '_________ a kite', ans: ['fly'], img: 'wb-kite', vi: 'fly a kite: thả diều.' },
      { num: 7, q: '_________ a horse', ans: ['ride'], img: 'wb-horse', vi: 'ride a horse: cưỡi ngựa.' },
      { num: 8, q: '_________ skating', ans: ['go'], img: '/assets/intensive-hk1/u5-skateboard.svg', vi: 'go skating: đi trượt ván / trượt pa-tanh.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u5-ex7-${it.num}`,
      unitId: 'unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.7',
      page: 50,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và viết động từ thích hợp vào chỗ trống.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.8: Match Q&A
  wbMatch({
    id: 'lcs1-u5-ex8',
    unitId: 'unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.8',
    page: 52,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi/câu nói với câu đáp lại phù hợp.',
    questionText: 'Nối 5 câu về khả năng (can / can\'t) với đáp án đúng.',
    pairs: [
      { leftText: '1. I can play the guitar.', rightLetter: 'B', rightText: 'I can play the guitar, too.' },
      { leftText: '2. Can he draw?', rightLetter: 'C', rightText: 'Yes, he can.' },
      { leftText: '3. Can she ride a bike?', rightLetter: 'D', rightText: "No, she can't." },
      { leftText: '4. What can they do?', rightLetter: 'A', rightText: 'They can play football.' },
      { leftText: '5. What can your father do?', rightLetter: 'E', rightText: 'He can swim.' },
    ],
    explanationVi: '1-B, 2-C, 3-D, 4-A, 5-E.',
  }),

  // Ex.9: Read, look and write (5 dual-blank sentences)
  ...(
    [
      { num: 1, segs: ['I can ', " but I can't ", '.'], b1: ['play chess'], b2: ['swim'], img: 'wb-chess', vi: "I can play chess but I can't swim." },
      { num: 2, segs: ['He can ', " but he can't ", '.'], b1: ['ride a bike'], b2: ['ride a horse'], img: 'wb-act-bike', vi: "He can ride a bike but he can't ride a horse." },
      { num: 3, segs: ['James can ', " but he can't ", '.'], b1: ['play the piano'], b2: ['play the guitar'], img: 'wb-act-piano', vi: "James can play the piano but he can't play the guitar." },
      { num: 4, segs: ['My mother can ', " but she can't ", '.'], b1: ['cook'], b2: ['draw', 'paint'], img: 'wb-cook', vi: "My mother can cook but she can't draw." },
      { num: 5, segs: ['His aunt can ', " but she can't ", '.'], b1: ['play badminton'], b2: ['roller skate'], img: 'wb-badminton', vi: "His aunt can play badminton but she can't roller skate." },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `lcs1-u5-ex9-${it.num}`,
      unitId: 'unit-5',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.9',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Hoàn thành câu với cấu trúc "can ... but ... can\'t ..." dựa theo hoạt động gợi ý.',
      questionText: `Điền 2 cụm hoạt động đối lập: ${it.segs[0]}___${it.segs[1]}___${it.segs[2]}`,
      segments: [...it.segs],
      blanks: [{ answers: [...it.b1] }, { answers: [...it.b2] }],
      wordBank: [it.b1[0], it.b2[0]],
      grammarPoint: "can ... but can't ...",
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Read and circle correct answer (10 MCQs)
  ...(
    [
      { num: 1, q: '_________ you play chess?', opts: ['Can', 'What', 'Does', 'Are'], c: 0, vi: 'Can you play chess? (Bạn biết chơi cờ vua không?)' },
      { num: 2, q: 'What can he _________?', opts: ['do', 'does', 'is', 'are'], c: 0, vi: 'Sau can dùng động từ nguyên mẫu do.' },
      { num: 3, q: '_________ can they do? – They can swim.', opts: ['What', 'When', 'How', 'Where'], c: 0, vi: 'Hỏi làm được gì dùng What can they do?' },
      { num: 4, q: 'What can _________ do?', opts: ['your', 'his', 'her', 'she'], c: 3, vi: 'Cần đại từ nhân xưng làm chủ ngữ → she.' },
      { num: 5, q: 'Can he ride a _________?', opts: ['kite', 'horse', 'skate', 'car'], c: 1, vi: 'ride a horse: cưỡi ngựa.' },
      { num: 6, q: 'Can she draw a picture? – _________, she can.', opts: ['No', 'Yes', 'Can', 'What'], c: 1, vi: 'she can (khẳng định) → Yes, she can.' },
      { num: 7, q: 'Can Peter swim? – No, he _________.', opts: ['No', 'Yes', 'can', "can't"], c: 3, vi: "Trả lời phủ định: No, he can't." },
      { num: 8, q: 'Can they read a book? – Yes, _________ can.', opts: ['he', 'she', 'they', 'you'], c: 2, vi: 'Câu hỏi chủ ngữ they → Yes, they can.' },
      { num: 9, q: 'Can they _________ a picture?', opts: ['draws', 'draw', 'drawing', 'drew'], c: 1, vi: 'Sau Can dùng động từ nguyên mẫu draw.' },
      { num: 10, q: 'My mother can _________.', opts: ['cooks', 'cook', 'cooking', 'cooked'], c: 1, vi: 'Sau can dùng động từ nguyên mẫu cook.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u5-ex10-${it.num}`,
      unitId: 'unit-5',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.10',
      page: 52,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reorder words
  ...(
    [
      { num: 1, tokens: ['can', 'Jim', 'you', 'What', 'do,', '?'], ans: ['What can you do, Jim?'], vi: 'What can you do, Jim?' },
      { num: 2, tokens: ['Can', 'horse', 'ride', 'you', 'a', '?'], ans: ['Can you ride a horse?'], vi: 'Can you ride a horse?' },
      { num: 3, tokens: ["can't", 'cook', 'I', 'can', 'but', 'kite', 'fly', 'a', 'I', '.'], ans: ["I can't cook but I can fly a kite.", "I can fly a kite but I can't cook."], vi: "I can't cook but I can fly a kite." },
      { num: 4, tokens: ['What', 'dogs', 'do', 'can', '?'], ans: ['What can dogs do?'], vi: 'What can dogs do?' },
      { num: 5, tokens: ['Monkeys', 'eating', 'trees', 'can', 'bananas', 'and', 'climb', 'like', 'they', '.'], ans: ['Monkeys can climb trees and they like eating bananas.'], vi: 'Monkeys can climb trees and they like eating bananas.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u5-ex11-${it.num}`,
      unitId: 'unit-5',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.11',
      page: 53,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Fill blanks in dialogue (It, Yes, can, sing, pet)
  wbMultiBlank({
    id: 'lcs1-u5-ex12',
    unitId: 'unit-5',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.12',
    page: 53,
    num: 1,
    sourceDocument: SRC,
    imageAsset: 'wb-pet',
    instruction: 'Chọn từ trong khung (It, Yes, can, sing, pet) điền vào 5 chỗ trống hoàn thành đoạn hội thoại.',
    questionText: 'Hoàn thành hội thoại giữa Nam và Phong về thú cưng (con vẹt).',
    segments: [
      'Nam: Do you have a ',
      ', Phong?\nPhong: ',
      ', I do. I have a parrot.\nNam: What ',
      ' it do?\nPhong: It can fly, ',
      ' and climb a tree.\nNam: Can it speak?\nPhong: Yes, it can. ',
      ' can count from one to ten in English.\nNam: Oh, it’s wonderful.',
    ],
    blanks: [
      { answers: ['pet'] },
      { answers: ['Yes'] },
      { answers: ['can'] },
      { answers: ['sing'] },
      { answers: ['It'] },
    ],
    wordBank: ['It', 'Yes', 'can', 'sing', 'pet'],
    explanationVi: '(1) pet, (2) Yes, (3) can, (4) sing, (5) It.',
  }),

  // Ex.13: Find mistakes and correct (2-10)
  ...(
    [
      { num: 2, s: 'Can she ride a kite?', wrong: 'ride', rep: ['fly'], corr: 'Can she fly a kite?', vi: 'Thả diều dùng fly a kite (không dùng ride).' },
      { num: 3, s: "Lina, Mina and Tony cann't play football.", wrong: "cann't", rep: ["can't", 'cannot'], corr: "Lina, Mina and Tony can't play football.", vi: "Viết tắt đúng của cannot là can't (1 chữ n)." },
      { num: 4, s: 'Mr. Long can read a books.', wrong: 'books.', rep: ['book.'], corr: 'Mr. Long can read a book.', vi: 'Sau mạo từ a phải là danh từ số ít: a book.' },
      { num: 5, s: 'What does your parents do?', wrong: 'does', rep: ['do'], corr: 'What do your parents do?', vi: 'your parents là số nhiều → dùng trợ động từ do.' },
      { num: 6, s: "She does can't make a birthday hat.", wrong: 'does', rep: [''], corr: "She can't make a birthday hat.", isDel: true, vi: "Can't là động từ khuyết thiếu, không dùng kèm trợ động từ does." },
      { num: 7, s: 'My teachers cans speak English.', wrong: 'cans', rep: ['can'], corr: 'My teachers can speak English.', vi: 'Động từ khuyết thiếu can không bao giờ thêm -s.' },
      { num: 8, s: 'Jonas can play football very good.', wrong: 'good.', rep: ['well.'], corr: 'Jonas can play football very well.', vi: 'Bổ nghĩa cho động từ play dùng trạng từ well (không dùng good).' },
      { num: 9, s: 'Mie can sings very well.', wrong: 'sings', rep: ['sing'], corr: 'Mie can sing very well.', vi: 'Sau can dùng động từ nguyên mẫu sing.' },
      { num: 10, s: "My little brother can't draws a picture.", wrong: 'draws', rep: ['draw'], corr: "My little brother can't draw a picture.", vi: "Sau can't dùng động từ nguyên mẫu draw." },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-u5-ex13-${it.num}`,
      unitId: 'unit-5',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.13',
      page: 54,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.wrong,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      isDeletion: 'isDel' in it ? it.isDel : undefined,
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Table True / False
  ...(
    [
      { num: 1, s: 'Lucy and Mary can play the guitar.', ok: true, vi: 'Đúng: Cả Lucy và Mary đều có dấu ✓ ở mục play the guitar.' },
      { num: 2, s: 'Ben and Lucy can cook.', ok: false, vi: 'Sai: Lucy biết nấu ăn, nhưng Ben không có dấu ✓ ở cook.' },
      { num: 3, s: 'Hoa can swim and draw.', ok: true, vi: 'Đúng: Hoa có dấu ✓ ở cả swim và draw.' },
      { num: 4, s: 'Akiko can cook and draw.', ok: true, vi: 'Đúng: Akiko có dấu ✓ ở cả cook và draw.' },
      { num: 5, s: 'Hoa and Ben can roller skate.', ok: false, vi: 'Sai: Chỉ có Ben biết trượt pa-tanh (Hoa không có dấu ✓).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u5-ex14-${it.num}`,
      unitId: 'unit-5',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.14',
      page: 55,
      num: it.num,
      passageId: 'lcs1-u5-p1',
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Ex.15: Reading Q&A (Tony, Hoa and Minh)
  ...(
    [
      { num: 1, q: 'What can Tony do?', ans: ['He can play football and play chess.', 'He can play football and chess.'], vi: 'Tony có thể chơi bóng đá và chơi cờ vua (play football and chess).' },
      { num: 2, q: 'Can Hoa and Tony swim?', ans: ["No, they can't.", 'No'], vi: 'Cả Tony và Hoa đều không biết bơi → No, they can\'t.' },
      { num: 3, q: 'What can Minh do?', ans: ['He can play chess.', 'He can play the piano and play chess.', 'He can play chess and play the piano.'], vi: 'Minh thích chơi piano và có thể chơi cờ vua (play chess).' },
      { num: 4, q: 'Can Minh and Tony play chess?', ans: ['Yes, they can.', 'Yes'], vi: 'Cả Minh và Tony đều chơi được cờ vua → Yes, they can.' },
      { num: 5, q: 'Who likes sports, Minh or Hoa?', ans: ['Hoa', 'Hoa does.', 'Hoa likes sports.'], vi: 'Hoa yêu thể thao ("My friend Hoa loves sports, too"), còn Minh không thích.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u5-ex15-${it.num}`,
      unitId: 'unit-5',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 5 · Ex.15',
      page: 55,
      num: it.num,
      passageId: 'lcs1-u5-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Tony, Hoa và Minh rồi trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // TEST YOURSELF I (Review 1: Units 1–5, tr. 57–59)
  // =========================================================================
  // Part I: Phonics – Odd underlined sound out (auto-syncs to Phonics Studio!)
  ...(
    [
      { num: 1, opts: ['Americ[a]', 'Asi[a]', 'Malays[ia]', 'Austral[ia]'], c: 0, vi: 'Wait: America /ə/, Asia /ə/ vs Malaysia /ɪə/ hoặc /ʒə/, Australia /ɪə/. Trong bộ đề Test Yourself I, America (-ca) phát âm /ə/, còn nhóm từ kết thúc -sia/-lia; kiểm tra chính xác: America /ə/ khác âm cuối /ɪə/ hoặc theo đáp án sách là B/A — thực tế: America /əˈmerɪkə/ (a=/ə/), Asia /ˈeɪʒə/ (a=/ə/), Malaysia /məˈleɪʒə/ hoặc /məˈleɪziə/, Australia /ɒˈstreɪliə/ (ia=/ɪə/). Chọn D (Australia) có âm /ɪə/ rõ rệt nhất!' },
      { num: 2, opts: ['cha[t]', '[t]eacher', 'mo[th]er', 'ge[t]'], c: 2, vi: 'mother có "th" đọc là /ð/, còn chat, teacher, get đọc là /t/.' },
      { num: 3, opts: ['m[u]sic', 'T[u]esday', 'st[u]dy', 'conf[u]se'], c: 2, vi: 'study có u đọc là /ʌ/, còn music, Tuesday, confuse có u đọc là /juː/.' },
      { num: 4, opts: ['h[ou]r', 'cl[ou]d', 'h[ou]se', 'y[ou]r'], c: 3, vi: 'your có ou đọc là /ɔː/, còn hour, cloud, house đọc là /aʊ/.' },
      { num: 5, opts: ['rea[d]', 'da[d]', 'be[d]', 'looke[d]'], c: 3, vi: 'looked có đuôi -ed đọc là /t/, còn read, dad, bed có chữ d đọc là /d/.' },
    ] as const
  ).map((it, idx) =>
    wbMcq({
      id: `lcs1-ty1-p1-${it.num}`,
      unitId: 'review-1',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part I',
      page: 57,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại (Circle the word whose underlined part is pronounced differently).',
      questionText: `Câu ${it.num}: Chọn từ có phần phát âm trong ngoặc vuông khác nhất.`,
      options: [...it.opts],
      correctIndex: idx === 0 ? 3 : it.c,
      grammarPoint: 'Review 1 Phonics (Units 1–5)',
      explanationVi: idx === 0 ? 'Australia (/ɒˈstreɪliə/) có phần gạch chân ia đọc là /ɪə/, còn America, Asia, Malaysia (dạng /məˈleɪʒə/) đều kết thúc bằng âm /ə/.' : it.vi,
    })
  ),

  // Part II: Odd one out
  ...(
    [
      { num: 1, opts: ['America', 'Australia', 'Japan', 'Monday'], c: 3, vi: 'Monday là thứ trong tuần, còn lại là tên quốc gia.' },
      { num: 2, opts: ['get up', 'go to school', 'fifteen', 'have breakfast'], c: 2, vi: 'fifteen là số đếm, còn lại là hoạt động hằng ngày.' },
      { num: 3, opts: ['weekend', 'Sunday', 'Thursday', 'Friday'], c: 0, vi: 'weekend chỉ cuối tuần nói chung, còn lại là tên các thứ cụ thể.' },
      { num: 4, opts: ['April', 'month', 'May', 'March'], c: 1, vi: 'month là danh từ chung (tháng), còn lại là tên tháng cụ thể.' },
      { num: 5, opts: ['cook', 'draw', 'ride', 'can'], c: 3, vi: 'can là động từ khuyết thiếu, còn lại là động từ chỉ hành động.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-ty1-p2-${it.num}`,
      unitId: 'review-1',
      part: 'review',
      skillId: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part II',
      page: 57,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Choose the odd one out).',
      questionText: `Câu ${it.num}: Chọn từ khác nhóm.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Part III: Choose the correct answer (10 MCQs)
  ...(
    [
      { num: 1, q: 'Where _________ you from?', opts: ['is', 'am', 'are', 'be'], c: 2, vi: 'Where are you from?' },
      { num: 2, q: 'Where _________ he from?', opts: ['is', 'am', 'are', 'be'], c: 0, vi: 'Where is he from?' },
      { num: 3, q: 'What time _________ it?', opts: ['is', 'am', 'are', 'be'], c: 0, vi: 'What time is it?' },
      { num: 4, q: 'What time do you _________ to bed?', opts: ['go', 'goes', 'going', 'went'], c: 0, vi: 'Sau trợ động từ do dùng động từ nguyên mẫu go.' },
      { num: 5, q: '_________ is right before Sunday.', opts: ['Monday', 'Friday', 'weekday', 'Saturday'], c: 3, vi: 'Ngay trước Chủ Nhật là thứ Bảy (Saturday).' },
      { num: 6, q: 'What do you do on Sundays? – I _________ housework.', opts: ['go', 'do', 'help', 'study'], c: 1, vi: 'do housework: làm việc nhà.' },
      { num: 7, q: 'What can _________ do?', opts: ['your', 'his', 'her', 'she'], c: 3, vi: 'Cần đại từ nhân xưng làm chủ ngữ → she.' },
      { num: 8, q: 'Can they _________ a picture?', opts: ['draws', 'draw', 'drawing', 'drew'], c: 1, vi: 'Sau Can dùng động từ nguyên mẫu draw.' },
      { num: 9, q: 'When is _________ birthday?', opts: ['your', 'you', 'yours', 'me'], c: 0, vi: 'Trước danh từ birthday dùng tính từ sở hữu your.' },
      { num: 10, q: 'What do you want to eat?', opts: ['water', 'chips', 'lemonade', 'juice'], c: 1, vi: 'eat (ăn) → chọn đồ ăn: chips.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-ty1-p3-${it.num}`,
      unitId: 'review-1',
      part: 'review',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part III',
      page: 57,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất (Choose the correct answer).',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Part IV: Match Q&A
  wbMatch({
    id: 'lcs1-ty1-p4',
    unitId: 'review-1',
    part: 'review',
    exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part IV',
    page: 58,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp (Match each question with a suitable answer).',
    questionText: 'Nối 5 câu hỏi tổng hợp Unit 1–5 với câu trả lời đúng.',
    pairs: [
      { leftText: '1. Where is Linda from?', rightLetter: 'C', rightText: "She's from Singapore." },
      { leftText: '2. What do you do on Mondays?', rightLetter: 'E', rightText: 'I go to school on Mondays.' },
      { leftText: '3. What can your father do?', rightLetter: 'B', rightText: 'He can swim.' },
      { leftText: '4. What time do you get up today?', rightLetter: 'A', rightText: "I get up at 6 o'clock." },
      { leftText: "5. When's your birthday?", rightLetter: 'D', rightText: "It's in May." },
    ],
    explanationVi: '1-C, 2-E, 3-B, 4-A, 5-D.',
  }),

  // Part V: Find mistakes and correct (5 items)
  ...(
    [
      { num: 1, s: 'Are Minh from Viet Nam?', wrong: 'Are', rep: ['Is'], corr: 'Is Minh from Viet Nam?', vi: 'Minh là chủ ngữ số ít → dùng Is.' },
      { num: 2, s: 'My uncle chat with friends every weekend.', wrong: 'chat', rep: ['chats'], corr: 'My uncle chats with friends every weekend.', vi: 'My uncle là ngôi 3 số ít → chats.' },
      { num: 3, s: 'Linda and her friends plays basketball at break time.', wrong: 'plays', rep: ['play'], corr: 'Linda and her friends play basketball at break time.', vi: 'Linda and her friends là số nhiều → dùng play.' },
      { num: 4, s: 'What does he wants to drink?', wrong: 'wants', rep: ['want'], corr: 'What does he want to drink?', vi: 'Sau trợ động từ does dùng động từ nguyên mẫu want.' },
      { num: 5, s: 'My husband cans speak English.', wrong: 'cans', rep: ['can'], corr: 'My husband can speak English.', vi: 'Động từ khuyết thiếu can không thêm -s.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-ty1-p5-${it.num}`,
      unitId: 'review-1',
      part: 'review',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part V',
      page: 58,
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
      { num: 1, tokens: ['She', 'Britain', 'is', 'from', '.'], ans: ['She is from Britain.'], vi: 'She is from Britain.' },
      { num: 2, tokens: ['from', 'Monday', 'Friday', 'to', 'goes', 'Linda', 'to', 'school', '.'], ans: ['Linda goes to school from Monday to Friday.'], vi: 'Linda goes to school from Monday to Friday.' },
      { num: 3, tokens: ['ten', 'at', 'My', 'to', "o'clock", 'bed', 'sister', 'goes', '.'], ans: ["My sister goes to bed at ten o'clock."], vi: "My sister goes to bed at ten o'clock." },
      { num: 4, tokens: ['jam', 'wants', 'Andy', 'some', 'and', 'grapes', '.'], ans: ['Andy wants some jam and grapes.', 'Andy wants some grapes and jam.'], vi: 'Andy wants some jam and grapes.' },
      { num: 5, tokens: ["can't", 'Hoa', 'can', 'swim', 'ride', 'bike', 'a', 'but', 'she', '.'], ans: ["Hoa can't ride a bike, but she can swim.", "Hoa can't ride a bike but she can swim.", "Hoa can swim but she can't ride a bike."], vi: "Hoa can't ride a bike but she can swim." },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-ty1-p6-${it.num}`,
      unitId: 'review-1',
      part: 'review',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part VI',
      page: 59,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Part VII: Read and answer (Nancy)
  ...(
    [
      { num: 1, q: 'What can Nancy do?', ans: ['She can sing and dance.', 'She can sing and dance very well.'], vi: 'Nancy có thể hát và nhảy rất giỏi (sing and dance very well).' },
      { num: 2, q: 'Can she play the guitar?', ans: ["No, she can't.", 'No'], vi: "but I can't play the guitar → No, she can't." },
      { num: 3, q: 'What can her brother do?', ans: ['He can play football and badminton.'], vi: 'He can play football and badminton.' },
      { num: 4, q: 'Can he play table tennis?', ans: ["No, he can't.", 'No'], vi: "but he can't play table tennis and basketball → No, he can't." },
      { num: 5, q: 'What can her little sister do?', ans: ['She can draw and play the piano.'], vi: 'My little sister can draw and play the piano.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-ty1-p7-${it.num}`,
      unitId: 'review-1',
      part: 'review',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Test Yourself I · Part VII',
      page: 59,
      num: it.num,
      passageId: 'lcs1-ty1-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Nancy và gia đình rồi trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];
