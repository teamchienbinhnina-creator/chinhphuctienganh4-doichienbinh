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

export const INTENSIVE_HK1_U6_U8_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'lcs1-u6-p1',
    title: 'Unit 6 (Luyện chuyên sâu) – Ex.13: Our School in a Small Village',
    page: 68,
    sourceDocument: SRC,
    imageAsset: 'wb-village',
    content:
      'Our school is in a small village. It’s big and beautiful. There are four buildings and a garden at our school. During break time, we play sports in the playground. We can play badminton, football, and other sports. Moreover, we also have a small library and two computer rooms in the new building. I love my school so much.',
  }),
  wbPassage({
    id: 'lcs1-u6-p2',
    title: 'Unit 6 (Luyện chuyên sâu) – Ex.14: Peter’s School (Experimental Primary School)',
    page: 68,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'I’m Peter. I am 9 years old and I study at Experimental Primary School. I have been learning at this school for nearly 4 years. It is in the centre of my city and next to Lotte Tower. There are many trees around the schoolyard. Next to the yard is a building where we study. It has five floors and my classroom is on the second floor. On the fourth floor, there is a library with many kinds of books. We have two modern computer rooms on the first floor. Unfortunately, there is no garden in my school but there’s one playground. After school, I often go to the library to read comic books with my best friend. At the weekend, my classmates and I often go to school and play outdoor games in the playground together. I love my school so much.',
  }),
  wbPassage({
    id: 'lcs1-u7-p1',
    title: 'Unit 7 (Luyện chuyên sâu) – Ex.11 & Ex.12: Bảng thời khóa biểu (Lily, Andrew, Mary, Minh)',
    page: 77,
    sourceDocument: SRC,
    imageAsset: 'wb-timetable',
    content:
      'Thời khóa biểu từ Thứ Hai (Mon) đến Thứ Sáu (Fri):\n• Lily: Mon – Science | Tue – Vietnamese | Wed – Music | Thu – Maths | Fri – Art\n• Andrew: Mon – Maths | Tue – Art | Wed – English | Thu – Science | Fri – Music\n• Mary: Mon – Music | Tue – Science | Wed – Maths | Thu – Art | Fri – History and Geography\n• Minh: Mon – Science | Tue – Art | Wed – Maths | Thu – History and Geography | Fri – Music',
  }),
  wbPassage({
    id: 'lcs1-u7-p2',
    title: 'Unit 7 (Luyện chuyên sâu) – Ex.13: Linda’s Timetable at Thanh Thai Primary School',
    page: 78,
    sourceDocument: SRC,
    imageAsset: 'wb-classroom',
    content:
      'My name is Linda. I am 9 years old. I study at Thanh Thai Primary School. There are many subjects that I study from Monday to Friday. I have (1) _________ and Maths every school day. (2) _________ Mondays, I have Vietnamese, Maths and Music. I have Art on Tuesdays and Fridays. I learn Science once a week on Thursdays. I usually have four lessons in the morning and three lessons in the afternoon. On Tuesdays (3) _________, I have (4) _________ and Geography. It is very interesting because I can learn more about the past. However, it is not my favourite subject. My favourite (5) _________ is English. I have it three times a week. It is on Tuesdays, Wednesdays and Fridays.',
  }),
  wbPassage({
    id: 'lcs1-u7-p3',
    title: 'Unit 7 (Luyện chuyên sâu) – Ex.14: Sofia and Her Friends’ Timetable',
    page: 79,
    sourceDocument: SRC,
    imageAsset: 'wb-timetable',
    content:
      'Bảng thời khóa biểu của Sofia và các bạn:\n• Mon: Sofia (Vietnamese, Music, Maths) | Friends (English, Maths, Art)\n• Tue: Sofia (English, Vietnamese, Geography and History) | Friends (Music, Vietnamese, Science)\n• Wed: Sofia (Art, Maths, Science) | Friends (Vietnamese, English, Music)\n• Thu: Sofia (Vietnamese, English, Art) | Friends (Art, Science, Maths)\n• Fri: Sofia (Music, English, Maths) | Friends (English, Vietnamese, Geography and History)',
  }),
  wbPassage({
    id: 'lcs1-u8-p1',
    title: 'Unit 8 (Luyện chuyên sâu) – Ex.12: Andy Loves Maths',
    page: 89,
    sourceDocument: SRC,
    imageAsset: 'p22-maths',
    content:
      'My name is Andy. Maths is one of my favourite subjects. I like it because I want to become an excellent Maths teacher. I am keen on Maths. Mathematics helps me to develop my ability to think logically and to train for reflection. I can think faster and react better to numbers thanks to Maths. I always spend a lot of time reading books about Mathematics. I also join the Maths club at school so I can improve my knowledge. On the other hand, I want to exchange knowledge of Mathematics with people who love this subject like me.',
  }),
];

export const INTENSIVE_HK1_U6_U8_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 6: OUR SCHOOL FACILITIES (Luyện chuyên sâu Tập 1, tr. 62–69)
  // =========================================================================
  // Ex.1: Phonics s or es
  ...(
    [
      { num: 1, tpl: 'mountain_', miss: ['s'], ans: 'mountains', img: 'wb-mountain', vi: 'mountains (/ˈmaʊntənz/) thêm -s đọc là /z/.' },
      { num: 2, tpl: 'villag__', miss: ['es'], ans: 'villages', img: 'wb-village', vi: 'villages (/ˈvɪlɪdʒɪz/) tận cùng -ge + s đọc là /ɪz/.' },
      { num: 3, tpl: 'town_', miss: ['s'], ans: 'towns', img: 'wb-hometown', vi: 'towns (/taʊnz/) thêm -s đọc là /z/.' },
      { num: 4, tpl: 'hors__', miss: ['es'], ans: 'horses', img: 'wb-horse', vi: 'horses (/ˈhɔːsɪz/) tận cùng -se + s đọc là /ɪz/.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u6-ex1-${it.num}`,
      unitId: 'unit-6',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.1',
      page: 62,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền s hoặc es để hoàn thành danh từ số nhiều.',
      questionText: `Điền s hoặc es vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: -s /z/ vs -es /ɪz/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'They spend a week walking in the m_________.', ans: ['mountains'], vi: 'in the mountains: ở vùng núi.' },
      { num: 2, q: 'We visit towns and v_________ all over Spain.', ans: ['villages'], vi: 'towns and villages: các thị trấn và ngôi làng.' },
      { num: 3, q: 'They live in a small t_________.', ans: ['town'], vi: 'a small town: một thị trấn nhỏ (số ít sau "a").' },
      { num: 4, q: 'Lucy can ride a h_________.', ans: ['horse'], vi: 'ride a horse: cưỡi ngựa (số ít sau "a").' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u6-ex2-${it.num}`,
      unitId: 'unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.2',
      page: 62,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ từ Exercise 1 (chú ý số ít / số nhiều).',
      questionText: it.q,
      wordBank: ['mountains', 'villages', 'town', 'horse'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Look at pictures and fill in blanks (8 items)
  ...(
    [
      { num: 1, tpl: 'v_llag_', ans: 'village', img: 'wb-village', vi: 'village: ngôi làng.' },
      { num: 2, tpl: 't__n', ans: 'town', img: 'wb-hometown', vi: 'town: thị trấn.' },
      { num: 3, tpl: 'c_t_', ans: 'city', img: 'wb-city', vi: 'city: thành phố.' },
      { num: 4, tpl: 'm_unt_in', ans: 'mountain', img: 'wb-mountain', vi: 'mountain: ngọn núi.' },
      { num: 5, tpl: 'sch__l', ans: 'school', img: 'wb-school', vi: 'school: trường học.' },
      { num: 6, tpl: 'g_rd_n', ans: 'garden', img: 'wb-garden', vi: 'garden: khu vườn.' },
      { num: 7, tpl: 'comp_ter roo_', ans: 'computer room', img: 'wb-computerroom', vi: 'computer room: phòng tin học.' },
      { num: 8, tpl: 'b_ild_ng', ans: 'building', img: 'wb-building', vi: 'building: tòa nhà.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u6-ex3-${it.num}`,
      unitId: 'unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.3',
      page: 62,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Circle the wrong words (misspelled)
  ...(
    [
      { num: 1, opts: ['moitain', 'town', 'city', 'village'], c: 0, vi: '"moitain" viết sai chính tả → đúng là mountain.' },
      { num: 2, opts: ['library', 'classroom', 'buiding', 'playground'], c: 2, vi: '"buiding" thiếu chữ l → đúng là building.' },
      { num: 3, opts: ['garden', 'computer room', 'librery', 'village'], c: 2, vi: '"librery" viết sai → đúng là library.' },
      { num: 4, opts: ['tawn', 'city', 'classroom', 'garden'], c: 0, vi: '"tawn" viết sai → đúng là town.' },
      { num: 5, opts: ['school', 'classroom', 'playgraond', 'library'], c: 2, vi: '"playgraond" viết sai → đúng là playground.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u6-ex4-${it.num}`,
      unitId: 'unit-6',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.4',
      page: 63,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ viết SAI chính tả (Circle the wrong word).',
      questionText: `Câu ${it.num}: Chọn từ viết sai chính tả.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Look at picture and tick or cross (6 items)
  ...(
    [
      { num: 1, s: 'My school is in the city.', ok: false, img: 'wb-village', vi: 'Sai (Cross): Trường ở vùng quê yên bình có nhiều cây cối (village), không phải thành phố.' },
      { num: 2, s: 'My house is in the mountains.', ok: true, img: 'wb-mountain', vi: 'Đúng (Tick): Ngôi nhà nằm trên ngọn núi.' },
      { num: 3, s: 'We live in the city.', ok: true, img: 'wb-city', vi: 'Đúng (Tick): Khu phố có nhiều tòa nhà cao tầng trong thành phố.' },
      { num: 4, s: 'There are two buildings at my school.', ok: false, img: '/assets/intensive-hk1/u6-one-building.svg', vi: 'Sai (Cross): Trong hình chỉ có 1 tòa nhà (one building), không phải two.' },
      { num: 5, s: 'There is one garden in front of my house.', ok: true, img: 'wb-garden', vi: 'Đúng (Tick): Có 1 khu vườn hoa trước nhà.' },
      { num: 6, s: 'There are ten classrooms.', ok: false, img: '/assets/intensive-hk1/u6-two-classrooms.svg', vi: 'Sai (Cross): Trong hình chỉ có 2 phòng học (two classrooms), không phải ten.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u6-ex5-${it.num}`,
      unitId: 'unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.5',
      page: 64,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và chọn True (Tick ✓) hoặc False (Cross ✗).',
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Unscramble words (2-10)
  ...(
    [
      { num: 2, sc: 'o-u-n-t-a-i-n-m', ans: 'mountain', vi: 'mountain: ngọn núi.' },
      { num: 3, sc: 'l-l-a-g-e-v-i', ans: 'village', vi: 'village: ngôi làng.' },
      { num: 4, sc: 't-y-c-i', ans: 'city', vi: 'city: thành phố.' },
      { num: 5, sc: 'o-w-t-n', ans: 'town', vi: 'town: thị trấn.' },
      { num: 6, sc: 'y-p-l-a-g-n-d-o-u-r', ans: 'playground', vi: 'playground: sân chơi.' },
      { num: 7, sc: 'c-o-m-t-e-r-p-u-r-o-m-o', ans: 'computer room', accepted: ['computer room', 'computerroom'], vi: 'computer room: phòng máy tính.' },
      { num: 8, sc: 'b-l-d-u-i-i-n-g', ans: 'building', vi: 'building: tòa nhà.' },
      { num: 9, sc: 'd-e-n-g-r-a', ans: 'garden', vi: 'garden: khu vườn.' },
      { num: 10, sc: 'b-r-a-r-y-l-i', ans: 'library', vi: 'library: thư viện.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u6-ex6-${it.num}`,
      unitId: 'unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.6',
      page: 65,
      num: it.num,
      sourceDocument: SRC,
      scrambled: it.sc,
      answer: it.ans,
      acceptedAnswers: 'accepted' in it ? [...it.accepted] : undefined,
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Match Q&A
  wbMatch({
    id: 'lcs1-u6-ex7',
    unitId: 'unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.7',
    page: 65,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp.',
    questionText: 'Nối 5 câu hỏi về trường học và số lượng cơ sở vật chất.',
    pairs: [
      { leftText: '1. Where is your school?', rightLetter: 'D', rightText: "It's in the village." },
      { leftText: '2. How many buildings are there?', rightLetter: 'B', rightText: "There's one." },
      { leftText: '3. Where is her school?', rightLetter: 'E', rightText: 'Her school is in the city.' },
      { leftText: '4. Is there a garden at your school?', rightLetter: 'A', rightText: 'Yes, there is.' },
      { leftText: '5. Are there two playgrounds?', rightLetter: 'C', rightText: "No, there aren't. There are three." },
    ],
    explanationVi: '1-D, 2-B, 3-E, 4-A, 5-C.',
  }),

  // Ex.8: Look at picture and answer (8 items)
  ...(
    [
      { num: 1, q: "Where is your school? – It's in the _________.", ans: ['city'], img: 'wb-city', vi: 'Trường nằm giữa các tòa nhà cao tầng trong thành phố → city.' },
      { num: 2, q: 'Where is her school? – Her school is in the _________.', ans: ['mountains', 'mountain'], img: 'wb-mountain', vi: 'Trường nằm cạnh dãy núi → mountains.' },
      { num: 3, q: "Where is his school? – It's in the _________.", ans: ['village'], img: 'wb-village', vi: 'Trường nằm ở làng quê → village.' },
      { num: 4, q: 'Where is their school? – Their school is in the _________.', ans: ['town'], img: 'wb-hometown', vi: 'Trường nằm ở thị trấn → town.' },
      { num: 5, q: 'How many buildings are there at your school? – There are _________.', ans: ['three buildings', 'three', '3 buildings', '3'], img: '/assets/intensive-hk1/u6-three-buildings.svg', vi: 'Có 3 tòa nhà → There are three buildings.' },
      { num: 6, q: 'How many playgrounds are there at your school? – There is a _________.', ans: ['playground'], img: 'scene-playground', vi: 'Có 1 sân chơi → There is a playground.' },
      { num: 7, q: 'How many computer rooms are there at your school? – There _________.', ans: ['is one', 'is one computer room', 'is a computer room'], img: 'wb-computerroom', vi: 'Có 1 phòng máy tính → There is one / There is one computer room.' },
      { num: 8, q: 'How many gardens are there at your school? – There _________.', ans: ['are three gardens', 'are three'], img: '/assets/intensive-hk1/u6-three-gardens.svg', vi: 'Có 3 khu vườn → There are three gardens.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u6-ex8-${it.num}`,
      unitId: 'unit-6',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.8',
      page: 65,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và hoàn thành câu trả lời.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Fill in blanks with "is" or "are"
  ...(
    [
      { num: 1, q: 'There _________ two buildings at my school.', ans: ['are'], vi: 'two buildings (số nhiều) → are.' },
      { num: 2, q: 'There _________ one garden at my school.', ans: ['is'], vi: 'one garden (số ít) → is.' },
      { num: 3, q: 'There _________ ten classrooms at my school.', ans: ['are'], vi: 'ten classrooms (số nhiều) → are.' },
      { num: 4, q: 'There _________ a library at my school.', ans: ['is'], vi: 'a library (số ít) → is.' },
      { num: 5, q: 'There _________ one playground at my school.', ans: ['is'], vi: 'one playground (số ít) → is.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u6-ex9-${it.num}`,
      unitId: 'unit-6',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.9',
      page: 66,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền "is" hoặc "are" vào chỗ trống.',
      questionText: it.q,
      wordBank: ['is', 'are'],
      answers: [...it.ans],
      grammarPoint: 'There is vs There are',
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Choose correct answer (10 MCQs)
  ...(
    [
      { num: 1, q: '_________ is your school?', opts: ['What', 'When', 'Where', 'Why'], c: 2, vi: 'Hỏi vị trí dùng Where.' },
      { num: 2, q: 'Where is _________ school?', opts: ['she', 'him', 'his', 'hers'], c: 2, vi: 'Trước danh từ school dùng tính từ sở hữu his.' },
      { num: 3, q: 'Where is _________ school?', opts: ['them', 'they', 'her', 'he'], c: 2, vi: 'her school: trường học của cô ấy.' },
      { num: 4, q: 'Our school is _________ the city.', opts: ['on', 'in', 'at', 'from'], c: 1, vi: 'in the city: ở trong thành phố.' },
      { num: 5, q: 'How many _________ are there at your school?', opts: ['building', 'buildings', 'classroom', 'classroomes'], c: 1, vi: 'Sau How many là danh từ số nhiều viết đúng chính tả: buildings.' },
      { num: 6, q: 'How many _________ are there at his school?', opts: ['gardens', 'garden', 'playground', 'playgroundes'], c: 0, vi: 'Sau How many dùng danh từ số nhiều: gardens.' },
      { num: 7, q: 'There _________ a library at my school.', opts: ['is', 'are', 'have', 'has'], c: 0, vi: 'There is + danh từ số ít (a library).' },
      { num: 8, q: 'There _________ some classrooms at my school.', opts: ['is', 'are', 'have', 'has'], c: 1, vi: 'There are + danh từ số nhiều (some classrooms).' },
      { num: 9, q: 'Is there a _________ at your school?', opts: ['computer room', 'gardens', 'playgrounds', 'classrooms'], c: 0, vi: 'Sau mạo từ a phải là danh từ số ít: computer room.' },
      { num: 10, q: 'Are there five _________ in your village?', opts: ['schools', 'city', 'library', 'house'], c: 0, vi: 'Sau five dùng danh từ số nhiều: schools.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u6-ex10-${it.num}`,
      unitId: 'unit-6',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.10',
      page: 67,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Reorder words
  ...(
    [
      { num: 1, tokens: ['is', 'Where', 'your', 'school', '?'], ans: ['Where is your school?'], vi: 'Where is your school?' },
      { num: 2, tokens: ['city', 'It', 'is', 'the', 'in', '.'], ans: ['It is in the city.'], vi: 'It is in the city.' },
      { num: 3, tokens: ['four', 'There', 'are', 'buildings', 'my', 'at', 'school', '.'], ans: ['There are four buildings at my school.'], vi: 'There are four buildings at my school.' },
      { num: 4, tokens: ['many', 'How', 'there', 'are', 'gardens', 'school', 'at', 'her', '?'], ans: ['How many gardens are there at her school?'], vi: 'How many gardens are there at her school?' },
      { num: 5, tokens: ['Is', 'school', 'your', 'mountains', 'the', 'in', '?'], ans: ['Is your school in the mountains?'], vi: 'Is your school in the mountains?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u6-ex11-${it.num}`,
      unitId: 'unit-6',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.11',
      page: 67,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Order dialogue (A-F-B-C-E-D-G)
  wbMatch({
    id: 'lcs1-u6-ex12',
    unitId: 'unit-6',
    part: 'reading',
    skillId: 'reading',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.12',
    page: 68,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng của đoạn hội thoại từ câu 1 đến câu 7.',
    questionText: 'Ghép số thứ tự (Câu 1 → Câu 7) cho cuộc trò chuyện với Hoa.',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'A', rightText: 'Hello, Hoa. Where are you going?' },
      { leftText: 'Câu 2', rightLetter: 'F', rightText: "I'm going to school." },
      { leftText: 'Câu 3', rightLetter: 'B', rightText: 'Where is your school?' },
      { leftText: 'Câu 4', rightLetter: 'C', rightText: "My school is in the town. It's near Alpha Primary School." },
      { leftText: 'Câu 5', rightLetter: 'E', rightText: "Oh! That's my school. My school has two buildings. How about your school?" },
      { leftText: 'Câu 6', rightLetter: 'D', rightText: "There are 4 buildings. It's 7 a.m., we should hurry up. See you later." },
      { leftText: 'Câu 7', rightLetter: 'G', rightText: 'Goodbye.' },
    ],
    explanationVi: 'Thứ tự đúng: A → F → B → C → E → D → G.',
  }),

  // Ex.13: Reading True / False
  ...(
    [
      { num: 1, s: 'There are three buildings at their school.', ok: false, vi: 'Sai: "There are four buildings and a garden at our school."' },
      { num: 2, s: 'There are two gardens.', ok: false, vi: 'Sai: Chỉ có 1 khu vườn ("a garden").' },
      { num: 3, s: 'Their school is in the big city.', ok: false, vi: 'Sai: "Our school is in a small village."' },
      { num: 4, s: 'There is a large library in the old building.', ok: false, vi: 'Sai: Có một thư viện nhỏ ở tòa nhà mới ("a small library... in the new building").' },
      { num: 5, s: 'Their school has two computer rooms.', ok: true, vi: 'Đúng: "we also have a small library and two computer rooms..."' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u6-ex13-${it.num}`,
      unitId: 'unit-6',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.13',
      page: 68,
      num: it.num,
      passageId: 'lcs1-u6-p1',
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Read and complete answers (Peter's school)
  ...(
    [
      { num: 1, q: "The school's name is _________.", ans: ['Experimental Primary School'], vi: 'I study at Experimental Primary School.' },
      { num: 2, q: 'The building has _________ floors.', ans: ['five', '5'], vi: 'It has five floors.' },
      { num: 3, q: 'There is a _________ on the fourth floor.', ans: ['library'], vi: 'On the fourth floor, there is a library.' },
      { num: 4, q: 'There are two _________ on the first floor.', ans: ['computer rooms', 'modern computer rooms'], vi: 'We have two modern computer rooms on the first floor.' },
      { num: 5, q: 'Students can play outdoor games in the _________ at the weekend.', ans: ['playground'], vi: 'play outdoor games in the playground together.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u6-ex14-${it.num}`,
      unitId: 'unit-6',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 6 · Ex.14',
      page: 69,
      num: it.num,
      passageId: 'lcs1-u6-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về trường của Peter và hoàn thành câu.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 7: OUR TIMETABLES (Luyện chuyên sâu Tập 1, tr. 72–79)
  // =========================================================================
  // Ex.1: Phonics se or ce
  ...(
    [
      { num: 1, tpl: 'Vietname__', miss: ['se'], ans: 'Vietnamese', img: 'p22-vietnamese', vi: 'Vietnamese (/ˌviːetnəˈmiːz/) kết thúc bằng -se (/z/).' },
      { num: 2, tpl: 'Scien__', miss: ['ce'], ans: 'Science', img: 'p22-science', vi: 'Science (/ˈsaɪəns/) kết thúc bằng -ce (/s/).' },
      { num: 3, tpl: 'fen__', miss: ['ce'], ans: 'fence', img: '/assets/intensive-hk1/ph-fence.svg', vi: 'fence (/fens/) – hàng rào, kết thúc bằng -ce (/s/).' },
      { num: 4, tpl: 'Japane__', miss: ['se'], ans: 'Japanese', img: 'wb-flag-japan', vi: 'Japanese (/ˌdʒæpəˈniːz/) kết thúc bằng -se (/z/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u7-ex1-${it.num}`,
      unitId: 'unit-7',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.1',
      page: 72,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền se hoặc ce còn thiếu (Complete the word with se or ce).',
      questionText: `Điền se hoặc ce vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: -se /z/ vs -ce /s/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'We have _________ from Mondays to Fridays.', ans: ['Vietnamese'], vi: 'Học môn Tiếng Việt (Vietnamese) từ thứ Hai đến thứ Sáu.' },
      { num: 2, q: 'I learn about plants and animals in _________.', ans: ['Science'], vi: 'Học về thực vật và động vật trong môn Khoa học (Science).' },
      { num: 3, q: 'My classmate is from Japan so she is _________.', ans: ['Japanese'], vi: 'Bạn cùng lớp đến từ Nhật Bản nên cô ấy là người Nhật (Japanese).' },
      { num: 4, q: 'There is a white _________ around my house.', ans: ['fence'], vi: 'Có một hàng rào màu trắng (white fence) quanh nhà.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u7-ex2-${it.num}`,
      unitId: 'unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.2',
      page: 72,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ ở Exercise 1 (Vietnamese, Science, fence, Japanese).',
      questionText: it.q,
      wordBank: ['Vietnamese', 'Science', 'fence', 'Japanese'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Circle wrong words
  ...(
    [
      { num: 1, opts: ['Subject', 'Vietnamese', 'English', 'Art'], c: 0, vi: '"Subject" là danh từ chung (môn học), còn lại là tên môn học cụ thể.' },
      { num: 2, opts: ['Science', 'Muzic', 'Geography', 'class'], c: 1, vi: '"Muzic" viết sai chính tả → đúng là Music.' },
      { num: 3, opts: ['History', 'Monday', 'building', 'Vietnames'], c: 3, vi: '"Vietnames" thiếu chữ e → đúng là Vietnamese.' },
      { num: 4, opts: ['Maths', 'subject', 'Englisth', 'Music'], c: 2, vi: '"Englisth" thừa chữ t → đúng là English.' },
      { num: 5, opts: ['Geography', 'Histori', 'Maths', 'Art'], c: 1, vi: '"Histori" viết sai chính tả → đúng là History.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u7-ex3-${it.num}`,
      unitId: 'unit-7',
      part: 'vocabulary',
      skillId: 'spelling',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.3',
      page: 72,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ viết sai chính tả / sai quy cách (Circle the wrong word).',
      questionText: `Câu ${it.num}: Chọn đáp án sai.`,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Unscramble school subjects (2-7)
  ...(
    [
      { num: 2, sc: 'a-t-h-M-s', ans: 'Maths', img: 'p22-maths', vi: 'Maths: môn Toán.' },
      { num: 3, sc: 'n-a-m-i-e-t-V-e-s-e', ans: 'Vietnamese', img: 'p22-vietnamese', vi: 'Vietnamese: môn Tiếng Việt.' },
      { num: 4, sc: 'l-i-s-h-E-g-n', ans: 'English', img: 'p22-english', vi: 'English: môn Tiếng Anh.' },
      { num: 5, sc: 'c-i-e-n-c-e-S', ans: 'Science', img: 'p22-science', vi: 'Science: môn Khoa học.' },
      { num: 6, sc: 'H-i-s-t-o-r-y', ans: 'History', img: 'p22-history', vi: 'History: môn Lịch sử (History and Geography).' },
      { num: 7, sc: 'r-A-t', ans: 'Art', img: 'p22-art', vi: 'Art: môn Mỹ thuật.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u7-ex4-${it.num}`,
      unitId: 'unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.4',
      page: 73,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.5: Look at pictures and fill in blanks (7 items)
  ...(
    [
      { num: 1, q: 'I have _________ on Mondays.', ans: ['English'], img: 'p22-english', vi: 'Sách Tiếng Anh → English.' },
      { num: 2, q: 'Linda has _________ on Wednesdays.', ans: ['Maths', 'Mathematics'], img: 'p22-maths', vi: 'Sách Toán → Maths.' },
      { num: 3, q: 'We have English and _________ on Fridays.', ans: ['Art'], img: 'p22-art', vi: 'Sách Mĩ thuật → Art.' },
      { num: 4, q: 'When do you have _________?', ans: ['Science'], img: 'p22-science', vi: 'Sách Khoa học → Science.' },
      { num: 7, q: "They don't have _________ today.", ans: ['History and Geography', 'Geography and History'], img: 'p22-history', vi: 'Sách Lịch sử và Địa lí → History and Geography.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u7-ex5-${it.num}`,
      unitId: 'unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.5',
      page: 73,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình môn học và điền tên môn học bằng tiếng Anh.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
  wbMultiBlank({
    id: 'lcs1-u7-ex5-5',
    unitId: 'unit-7',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.5',
    page: 74,
    num: 5,
    sourceDocument: SRC,
    imageAsset: 'p22-music',
    instruction: 'Điền tên môn học (Âm nhạc) và thứ trong tuần (Thứ Ba) vào chỗ trống.',
    questionText: "Carol doesn't have _________ on _________.",
    segments: ["Carol doesn't have ", ' on ', '.'],
    blanks: [{ answers: ['Music'] }, { answers: ['Tuesdays', 'Tuesday'] }],
    wordBank: ['Music', 'Tuesdays', 'Vietnamese', 'Mondays'],
    explanationVi: "Carol doesn't have Music on Tuesdays.",
  }),
  wbMultiBlank({
    id: 'lcs1-u7-ex5-6',
    unitId: 'unit-7',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.5',
    page: 74,
    num: 6,
    sourceDocument: SRC,
    imageAsset: 'p22-vietnamese',
    instruction: 'Điền tên môn học (Tiếng Việt) và thứ trong tuần (Thứ Hai) vào chỗ trống.',
    questionText: "I don't have _________ on _________.",
    segments: ["I don't have ", ' on ', '.'],
    blanks: [{ answers: ['Vietnamese'] }, { answers: ['Mondays', 'Monday'] }],
    wordBank: ['Vietnamese', 'Mondays', 'Music', 'Tuesdays'],
    explanationVi: "I don't have Vietnamese on Mondays.",
  }),

  // Ex.6: Fill blanks using words in box (English, subject, History, Music, Art)
  ...(
    [
      { num: 1, q: 'What _________ do you have today?', ans: ['subject'], vi: 'What subject do you have today?' },
      { num: 2, q: 'I have _________. We will learn some new words today.', ans: ['English'], vi: 'Học từ mới tiếng Anh → English.' },
      { num: 3, q: 'Jenny has _________ on Wednesdays. She learns to sing Vietnamese songs.', ans: ['Music'], vi: 'Học hát các bài hát Việt Nam → Music.' },
      { num: 4, q: 'We have _________ on Mondays and Fridays. We learn how to draw.', ans: ['Art'], vi: 'Học vẽ → Art.' },
      { num: 5, q: 'Bob and Brian have _________ on Thursdays. They learn about events in the past.', ans: ['History'], vi: 'Tìm hiểu sự kiện trong quá khứ → History.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u7-ex6-${it.num}`,
      unitId: 'unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.6',
      page: 74,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ trong khung (English, subject, History, Music, Art) điền vào chỗ trống.',
      questionText: it.q,
      wordBank: ['English', 'subject', 'History', 'Music', 'Art'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Match Q&A
  wbMatch({
    id: 'lcs1-u7-ex7',
    unitId: 'unit-7',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.7',
    page: 75,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi với câu trả lời phù hợp.',
    questionText: 'Nối 5 câu hỏi về thời khóa biểu với đáp án đúng.',
    pairs: [
      { leftText: '1. What subjects do you have today?', rightLetter: 'B', rightText: 'I have History and Vietnamese.' },
      { leftText: '2. When do you have English?', rightLetter: 'C', rightText: 'I have it on Tuesdays and Fridays.' },
      { leftText: '3. When does Mia have Art?', rightLetter: 'D', rightText: 'She has it on Wednesdays.' },
      { leftText: '4. Do you have Maths on Mondays?', rightLetter: 'E', rightText: "No, I don't." },
      { leftText: '5. Does Harry have Music today?', rightLetter: 'A', rightText: 'Yes, he does.' },
    ],
    explanationVi: '1-B, 2-C, 3-D, 4-E, 5-A.',
  }),

  // Ex.8: Choose correct answer (10 MCQs)
  ...(
    [
      { num: 1, q: 'What _________ do you have today?', opts: ['subject', 'Maths', 'Math', 'subjects'], c: 3, vi: 'Hỏi các môn học hôm nay dùng dạng số nhiều: What subjects do you have today?' },
      { num: 2, q: 'I have _________ today.', opts: ['Japan', 'Australia', 'Vietnamese', 'America'], c: 2, vi: 'Vietnamese là môn học (Tiếng Việt), các đáp án khác là tên nước.' },
      { num: 3, q: 'When _________ you have English?', opts: ['do', 'does', 'did', 'done'], c: 0, vi: 'Chủ ngữ you ở hiện tại đơn dùng trợ động từ do.' },
      { num: 4, q: 'What subjects does Bob have _________ Tuesdays?', opts: ['in', 'on', 'at', 'from'], c: 1, vi: 'Trước thứ trong tuần dùng giới từ on.' },
      { num: 5, q: 'When _________ Lina have English?', opts: ['do', 'does', 'has', 'done'], c: 1, vi: 'Lina là ngôi 3 số ít → trợ động từ does.' },
      { num: 6, q: 'They _________ Maths today.', opts: ['have', 'has', "doesn't", 'does'], c: 0, vi: 'Chủ ngữ They đi với have.' },
      { num: 7, q: 'Giang _________ Music on Thursdays.', opts: ['have', 'has', "doesn't", 'does'], c: 1, vi: 'Giang là ngôi 3 số ít → has.' },
      { num: 8, q: 'I _________ Science on Tuesdays.', opts: ['have', 'has', 'had', 'haves'], c: 0, vi: 'Chủ ngữ I đi với have.' },
      { num: 9, q: 'Ryan _________ Vietnamese, Maths, and Art today.', opts: ['have', 'has', 'had', 'haves'], c: 1, vi: 'Ryan là ngôi 3 số ít → has.' },
      { num: 10, q: 'We _________ English, History and Geography, and Music on Mondays.', opts: ['have', 'has', 'had', 'haves'], c: 0, vi: 'Chủ ngữ We đi với have.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u7-ex8-${it.num}`,
      unitId: 'unit-7',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.8',
      page: 75,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Find mistake and correct (2-6)
  ...(
    [
      { num: 2, s: 'She have Science, Art and English.', wrong: 'have', rep: ['has'], corr: 'She has Science, Art and English.', vi: 'Chủ ngữ She đi với has.' },
      { num: 3, s: "She doesn't has Maths on Tuesday.", wrong: 'has', rep: ['have'], corr: "She doesn't have Maths on Tuesday.", vi: "Sau trợ động từ doesn't dùng động từ nguyên mẫu have." },
      { num: 4, s: 'Music and Art is my favourite subjects.', wrong: 'is', rep: ['are'], corr: 'Music and Art are my favourite subjects.', vi: 'Music and Art (2 môn) là chủ ngữ số nhiều → dùng are.' },
      { num: 5, s: 'When do she have Science? - She has it on Mondays and Wednesdays.', wrong: 'do', rep: ['does'], corr: 'When does she have Science? - She has it on Mondays and Wednesdays.', vi: 'Chủ ngữ she dùng trợ động từ does.' },
      { num: 6, s: 'What subjects does you have today?', wrong: 'does', rep: ['do'], corr: 'What subjects do you have today?', vi: 'Chủ ngữ you dùng trợ động từ do.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-u7-ex9-${it.num}`,
      unitId: 'unit-7',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.9',
      page: 76,
      num: it.num,
      sourceDocument: SRC,
      sentence: it.s,
      wrongToken: it.wrong,
      replacements: [...it.rep],
      correctedSentence: it.corr,
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Reorder words
  ...(
    [
      { num: 1, tokens: ['subjects', 'do', 'have', 'What', 'Friday', 'on', 'you', '?'], ans: ['What subjects do you have on Friday?'], vi: 'What subjects do you have on Friday?' },
      { num: 2, tokens: ['has', 'John', 'Geography and History', 'today', '.'], ans: ['John has Geography and History today.'], vi: 'John has Geography and History today.' },
      { num: 3, tokens: ['Do', 'today', 'Vietnamese', 'you', 'have', '?'], ans: ['Do you have Vietnamese today?'], vi: 'Do you have Vietnamese today?' },
      { num: 4, tokens: ['and', 'on', 'Mondays', 'do', 'I', 'not', 'have', 'Music', 'Art', '.'], ans: ['I do not have Music and Art on Mondays.', 'I do not have Art and Music on Mondays.'], vi: 'I do not have Music and Art on Mondays.' },
      { num: 5, tokens: ['favourite', 'my', 'Maths', 'is', 'subject', '.'], ans: ['Maths is my favourite subject.', 'My favourite subject is Maths.'], vi: 'Maths is my favourite subject.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u7-ex10-${it.num}`,
      unitId: 'unit-7',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.10',
      page: 76,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.11: Timetable True / False
  ...(
    [
      { num: 1, s: 'Lily has Science on Mondays.', ok: true, vi: 'Đúng: Thứ Hai Lily có môn Khoa học (Science).' },
      { num: 2, s: 'Minh and Mary have Maths on Wednesdays.', ok: true, vi: 'Đúng: Thứ Tư cả Minh và Mary đều có Toán (Maths).' },
      { num: 3, s: "Andrew doesn't have Geography on Thursdays.", ok: true, vi: 'Đúng: Thứ Năm Andrew có Khoa học (Science), không có Địa lý.' },
      { num: 4, s: 'Mary has Music on Thursdays.', ok: false, vi: 'Sai: Thứ Năm Mary có Mĩ thuật (Art), còn Âm nhạc vào Thứ Hai.' },
      { num: 5, s: 'Minh has Geography and History on Fridays.', ok: false, vi: 'Sai: Minh có Lịch sử và Địa lý vào Thứ Năm, còn Thứ Sáu có Âm nhạc.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `lcs1-u7-ex11-${it.num}`,
      unitId: 'unit-7',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.11',
      page: 77,
      num: it.num,
      passageId: 'lcs1-u7-p1',
      sourceDocument: SRC,
      statement: it.s,
      isTrue: it.ok,
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Answer questions from timetable
  ...(
    [
      { num: 1, q: 'What subjects does Lily have on Tuesdays?', ans: ['She has Vietnamese.', 'Vietnamese'], vi: 'Thứ Ba Lily có môn Tiếng Việt (She has Vietnamese).' },
      { num: 2, q: 'What subjects does Mary have on Fridays?', ans: ['She has History and Geography.', 'History and Geography', 'Geography and History'], vi: 'Thứ Sáu Mary có Lịch sử và Địa lý (History and Geography).' },
      { num: 3, q: 'When do Minh and Mary have Maths?', ans: ['They have it on Wednesdays.', 'On Wednesdays', 'Wednesdays'], vi: 'Cả hai đều có Toán vào thứ Tư (on Wednesdays).' },
      { num: 4, q: 'When do Minh and Andrew have Art?', ans: ['They have it on Tuesdays.', 'On Tuesdays', 'Tuesdays'], vi: 'Cả hai đều có Mĩ thuật vào thứ Ba (on Tuesdays).' },
      { num: 5, q: 'Does Mary have Science on Mondays?', ans: ["No, she doesn't.", 'No'], vi: 'Thứ Hai Mary có Music, còn Science vào thứ Ba → No, she doesn\'t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u7-ex12-${it.num}`,
      unitId: 'unit-7',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.12',
      page: 77,
      num: it.num,
      passageId: 'lcs1-u7-p1',
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng thời khóa biểu ở Exercise 11 và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.13: Cloze reading MCQ (Linda)
  ...(
    [
      { num: 1, q: 'Chỗ trống (1): I have (1) _________ and Maths every school day.', opts: ['subject', 'Vietnamese', 'when', 'what'], c: 1, vi: 'Cần tên môn học song song với Maths → Vietnamese.' },
      { num: 2, q: 'Chỗ trống (2): (2) _________ Mondays, I have Vietnamese, Maths and Music.', opts: ['In', 'On', 'At', 'From'], c: 1, vi: 'Trước thứ trong tuần dùng On.' },
      { num: 3, q: 'Chỗ trống (3): On Tuesdays (3) _________, I have...', opts: ['day', 'break time', 'lunch', 'afternoon'], c: 3, vi: 'Vào chiều thứ Ba → afternoon.' },
      { num: 4, q: 'Chỗ trống (4): ...I have (4) _________ and Geography. It is very interesting because I can learn more about the past.', opts: ['History', 'Music', 'Art', 'Science'], c: 0, vi: 'Học về quá khứ (the past) là môn Lịch sử (History).' },
      { num: 5, q: 'Chỗ trống (5): My favourite (5) _________ is English.', opts: ['Maths', 'English', 'subject', 'Art'], c: 2, vi: 'My favourite subject is English.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u7-ex13-${it.num}`,
      unitId: 'unit-7',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.13',
      page: 78,
      num: it.num,
      passageId: 'lcs1-u7-p2',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Linda và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.14: Look at timetable and write what Sofia has (Tue-Fri)
  ...(
    [
      { num: 1, q: 'Viết câu cho Sofia vào thứ Ba (Tue): Sofia _________ on Tuesdays.', ans: ['has English, Vietnamese, Geography and History', 'has English, Vietnamese and Geography and History'], vi: 'Sofia has English, Vietnamese, Geography and History on Tuesdays.' },
      { num: 2, q: 'Viết câu cho Sofia vào thứ Tư (Wed): Sofia _________ on Wednesdays.', ans: ['has Art, Maths and Science', 'has Art, Maths, and Science'], vi: 'Sofia has Art, Maths and Science on Wednesdays.' },
      { num: 3, q: 'Viết câu cho Sofia vào thứ Năm (Thu): Sofia _________ on Thursdays.', ans: ['has Vietnamese, English and Art', 'has Vietnamese, English, and Art'], vi: 'Sofia has Vietnamese, English and Art on Thursdays.' },
      { num: 4, q: 'Viết câu cho Sofia vào thứ Sáu (Fri): Sofia _________ on Fridays.', ans: ['has Music, English and Maths', 'has Music, English, and Maths'], vi: 'Sofia has Music, English and Maths on Fridays.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u7-ex14-${it.num}`,
      unitId: 'unit-7',
      part: 'writing',
      skillId: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 7 · Ex.14',
      page: 79,
      num: it.num,
      passageId: 'lcs1-u7-p3',
      sourceDocument: SRC,
      instruction: 'Quan sát bảng thời khóa biểu của Sofia và hoàn thành câu (dùng "has ...").',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // =========================================================================
  // UNIT 8: MY FAVOURITE SUBJECTS (Luyện chuyên sâu Tập 1, tr. 83–90)
  // =========================================================================
  // Ex.1: Phonics ke or te
  ...(
    [
      { num: 1, tpl: 'li__', miss: ['ke'], ans: 'like', img: '/assets/intensive-hk1/ph-like.svg', vi: 'like (/laɪk/) kết thúc bằng -ke (/k/).' },
      { num: 2, tpl: 'wri__', miss: ['te'], ans: 'write', img: '/assets/intensive-hk1/ph-write.svg', vi: 'write (/raɪt/) kết thúc bằng -te (/t/).' },
      { num: 3, tpl: 'bi__', miss: ['ke'], ans: 'bike', img: 'wb-act-bike', vi: 'bike (/baɪk/) kết thúc bằng -ke (/k/).' },
      { num: 4, tpl: 'ki__', miss: ['te'], ans: 'kite', img: 'wb-kite', vi: 'kite (/kaɪt/) kết thúc bằng -te (/t/).' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u8-ex1-${it.num}`,
      unitId: 'unit-8',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.1',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình và điền ke hoặc te còn thiếu (Complete the word with ke or te).',
      questionText: `Điền ke hoặc te vào chỗ trống: ${it.tpl}`,
      template: it.tpl,
      missingLetters: [...it.miss],
      answer: it.ans,
      grammarPoint: 'Phonics: -ke /k/ vs -te /t/',
      explanationVi: it.vi,
    })
  ),

  // Ex.2: Complete sentences with words from Ex.1
  ...(
    [
      { num: 1, q: 'We learn how to read and _________ in Vietnamese.', ans: ['write'], vi: 'read and write: đọc và viết.' },
      { num: 2, q: 'My father can ride a _________.', ans: ['bike'], vi: 'ride a bike: đạp xe.' },
      { num: 3, q: "I don't know how to fly a _________.", ans: ['kite'], vi: 'fly a kite: thả diều.' },
      { num: 4, q: 'I _________ Maths.', ans: ['like'], vi: 'I like Maths: Mình thích môn Toán.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `lcs1-u8-ex2-${it.num}`,
      unitId: 'unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.2',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Hoàn thành câu với các từ từ Exercise 1 (like, write, bike, kite).',
      questionText: it.q,
      wordBank: ['like', 'write', 'bike', 'kite'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.3: Write missing letters (2-7)
  ...(
    [
      { num: 2, tpl: 's_bj_ct', ans: 'subject', vi: 'subject: môn học.' },
      { num: 3, tpl: 'f_vour_te', ans: 'favourite', vi: 'favourite: yêu thích.' },
      { num: 4, tpl: 'c_mput_r', ans: 'computer', vi: 'computer: máy tính.' },
      { num: 5, tpl: 't_ach_r', ans: 'teacher', vi: 'teacher: giáo viên.' },
      { num: 6, tpl: 'p_inte_', ans: 'painter', vi: 'painter: họa sĩ.' },
      { num: 7, tpl: 's_ng_r', ans: 'singer', vi: 'singer: ca sĩ.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `lcs1-u8-ex3-${it.num}`,
      unitId: 'unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.3',
      page: 83,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền các chữ cái còn thiếu để hoàn thành từ vựng Unit 8.',
      questionText: `Điền chữ cái còn thiếu: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.4: Put words in right column (Subjects vs Jobs)
  wbColumnSort({
    id: 'lcs1-u8-ex4',
    unitId: 'unit-8',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.4',
    page: 84,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Xếp 12 từ vào đúng cột: Subjects (Môn học) hoặc Jobs (Nghề nghiệp / Vai trò).',
    questionText: 'Phân loại Môn học và Nghề nghiệp.',
    columns: [
      { id: 'subjects', title: 'Subjects (Môn học)', subtitle: 'Maths, IT, PE...' },
      { id: 'jobs', title: 'Jobs (Nghề nghiệp)', subtitle: 'teacher, painter, singer...' },
    ],
    items: [
      { text: 'Maths', correctColumnId: 'subjects' },
      { text: 'teacher', correctColumnId: 'jobs' },
      { text: 'Vietnamese', correctColumnId: 'subjects' },
      { text: 'English teacher', correctColumnId: 'jobs' },
      { text: 'singer', correctColumnId: 'jobs' },
      { text: 'IT', correctColumnId: 'subjects' },
      { text: 'painter', correctColumnId: 'jobs' },
      { text: 'student', correctColumnId: 'jobs' },
      { text: 'Science', correctColumnId: 'subjects' },
      { text: 'Maths teacher', correctColumnId: 'jobs' },
      { text: 'English', correctColumnId: 'subjects' },
      { text: 'PE', correctColumnId: 'subjects' },
    ],
    explanationVi: 'Subjects: Maths, Vietnamese, IT, Science, English, PE. Jobs: teacher, English teacher, singer, painter, student, Maths teacher.',
  }),

  // Ex.5: Look at pictures and unscramble (2-8)
  ...(
    [
      { num: 2, sc: 'T-I', ans: 'IT', img: 'wb-computerroom', vi: 'IT: môn Tin học.' },
      { num: 3, sc: 'E-P', ans: 'PE', img: 'wb-pe', vi: 'PE: môn Thể dục.' },
      { num: 4, sc: 'a-c-h-e-t-e-r', ans: 'teacher', img: 'wb-teacher', vi: 'teacher: giáo viên.' },
      { num: 5, sc: 'a-i-n-p-t-e-r', ans: 'painter', img: 'wb-paint', vi: 'painter: họa sĩ.' },
      { num: 6, sc: 'e-r-s-i-n-g', ans: 'singer', img: 'wb-sing', vi: 'singer: ca sĩ.' },
      { num: 7, sc: 'r-i-w-t-e-r', ans: 'writer', img: '/assets/adv-hk1/u8-writer.svg', vi: 'writer: nhà văn.' },
      { num: 8, sc: 'p-u-t-e-r-c-o-m', ans: 'computer', img: 'wb-computerroom', vi: 'computer: máy tính.' },
    ] as const
  ).map((it) =>
    wbLetterReorder({
      id: `lcs1-u8-ex5-${it.num}`,
      unitId: 'unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.5',
      page: 84,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      scrambled: it.sc,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Ex.6: Look at picture and fill blank (8 jobs)
  ...(
    [
      { num: 1, q: 'I want to be a _________ teacher.', ans: ['music', 'Music'], img: '/assets/intensive-hk1/u8-music-teacher.svg', vi: 'Thầy giáo đang chơi đàn ghi-ta dạy nhạc → music teacher.' },
      { num: 2, q: 'She wants to be an _________ teacher.', ans: ['art', 'Art'], img: '/assets/intensive-hk1/u8-art-teacher.svg', vi: 'Giáo viên dạy vẽ trên giá vẽ → art teacher.' },
      { num: 3, q: 'He wants to be an _________.', ans: ['English teacher'], img: '/assets/intensive-hk1/u8-english-teacher.svg', vi: 'Thầy giáo dạy tiếng Anh → English teacher.' },
      { num: 4, q: 'Why do you want to be a _________?', ans: ['PE teacher'], img: '/assets/intensive-hk1/u8-pe-teacher.svg', vi: 'Thầy giáo hướng dẫn thể dục ngoài sân → PE teacher.' },
      { num: 5, q: 'Why does he want to be a _________?', ans: ['Maths teacher'], img: '/assets/intensive-hk1/u8-maths-teacher.svg', vi: 'Thầy giáo dạy phép tính trên bảng → Maths teacher.' },
      { num: 6, q: 'I want to be a _________.', ans: ['painter'], img: 'wb-paint', vi: 'Bạn nhỏ vẽ tranh với bảng màu → painter.' },
      { num: 7, q: 'He wants to be a _________.', ans: ['writer'], img: '/assets/adv-hk1/u8-writer.svg', vi: 'Người đang viết sách → writer.' },
      { num: 8, q: 'Amy wants to be a _________.', ans: ['Vietnamese teacher'], img: '/assets/intensive-hk1/u8-vn-teacher.svg', vi: 'Cô giáo giảng bảng chữ cái A Ă Â B C D Đ → Vietnamese teacher.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u8-ex6-${it.num}`,
      unitId: 'unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.6',
      page: 85,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn hình nghề nghiệp và điền từ/cụm từ thích hợp vào chỗ trống.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.7: Odd one out
  ...(
    [
      { num: 1, opts: ['Maths', 'Science', 'painter', 'Vietnamese'], c: 2, vi: '"painter" là nghề nghiệp (họa sĩ), còn lại là môn học.' },
      { num: 2, opts: ['singer', 'IT', 'Art', 'PE'], c: 0, vi: '"singer" là nghề nghiệp (ca sĩ), còn lại là môn học.' },
      { num: 3, opts: ['History', 'painter', 'singer', 'teacher'], c: 0, vi: '"History" là môn học, còn lại là nghề nghiệp.' },
      { num: 4, opts: ['Science', 'computer', 'Geography', 'English'], c: 1, vi: '"computer" là đồ vật (máy tính), còn lại là môn học.' },
      { num: 5, opts: ['like', 'love', 'enjoy', 'Maths'], c: 3, vi: '"Maths" là danh từ chỉ môn học, còn lại là động từ chỉ sự yêu thích.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u8-ex7-${it.num}`,
      unitId: 'unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.7',
      page: 86,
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
      { num: 1, q: 'What _________ do you have today?', opts: ['subjects', 'favourite', 'teacher', 'singer'], c: 0, vi: 'What subjects do you have today?' },
      { num: 2, q: '_________ is your favourite subject?', opts: ['When', 'What', 'Where', 'Why'], c: 1, vi: 'Hỏi môn học yêu thích là gì dùng What.' },
      { num: 3, q: 'What are her favourite _________?', opts: ['Maths', 'English', 'subjects', 'subject'], c: 2, vi: 'Động từ to be là are → danh từ số nhiều subjects.' },
      { num: 4, q: 'What is _________ favourite subject?', opts: ['she', 'her', 'him', 'he'], c: 1, vi: 'Trước cụm danh từ favourite subject dùng tính từ sở hữu her.' },
      { num: 5, q: 'What _________ your favourite subject?', opts: ['is', 'am', 'are', 'tobe'], c: 0, vi: 'your favourite subject (số ít) → is.' },
      { num: 6, q: '_________ do you like Art?', opts: ['Which', 'What', 'Where', 'Why'], c: 3, vi: 'Hỏi lý do tại sao dùng Why.' },
      { num: 7, q: 'Why _________ Hoa like Music?', opts: ['do', 'does', 'done', 'did'], c: 1, vi: 'Hoa là ngôi 3 số ít → trợ động từ does.' },
      { num: 8, q: 'Why _________ you like English?', opts: ['do', 'does', 'done', 'did'], c: 0, vi: 'Chủ ngữ you dùng trợ động từ do.' },
      { num: 9, q: 'Because I _________ to be a singer.', opts: ['want', 'wants', 'wanted', 'wanting'], c: 0, vi: 'Chủ ngữ I đi với want.' },
      { num: 10, q: 'Because my brother _________ to be a Maths teacher.', opts: ['want', 'wants', 'wanted', 'wanting'], c: 1, vi: 'my brother là ngôi 3 số ít → wants.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `lcs1-u8-ex8-${it.num}`,
      unitId: 'unit-8',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.8',
      page: 86,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Đọc và chọn đáp án đúng nhất.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.c,
      explanationVi: it.vi,
    })
  ),

  // Ex.9: Complete sentences by filling blank (10 items)
  ...(
    [
      { num: 1, q: 'What is your _________ subject?', ans: ['favourite', 'favorite'], vi: 'What is your favourite subject?' },
      { num: 2, q: '_________ is her favourite subject?', ans: ['What'], vi: 'What is her favourite subject?' },
      { num: 3, q: 'His _________ subject is English.', ans: ['favourite', 'favorite'], vi: 'His favourite subject is English.' },
      { num: 4, q: '_________ does Huy like Maths?', ans: ['Why'], vi: 'Why does Huy like Maths? (Tại sao Huy thích Toán?)' },
      { num: 5, q: 'She wants to be a _________ because she likes drawing.', ans: ['painter'], vi: 'Thích vẽ (likes drawing) → muốn trở thành họa sĩ (painter).' },
      { num: 6, q: 'Music is my _________ subject.', ans: ['favourite', 'favorite'], vi: 'Music is my favourite subject.' },
      { num: 7, q: 'We learn how to use computers in _________ lessons.', ans: ['IT'], vi: 'Học dùng máy tính trong tiết Tin học (IT).' },
      { num: 8, q: 'Science is my favourite _________.', ans: ['subject'], vi: 'Science is my favourite subject.' },
      { num: 9, q: 'Ms. Hoa is my _________ teacher. She teaches us how to read and write in Vietnamese.', ans: ['Vietnamese'], vi: 'Dạy đọc viết tiếng Việt → Vietnamese teacher.' },
      { num: 10, q: 'Mr. Long is my favourite _________.', ans: ['teacher'], vi: 'Thầy Long là giáo viên yêu thích của mình → teacher.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u8-ex9-${it.num}`,
      unitId: 'unit-8',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.9',
      page: 87,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền 1 từ thích hợp vào chỗ trống để hoàn thành câu.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.10: Find mistake and correct (2-10)
  ...(
    [
      { num: 2, s: 'What is you favourite subject?', wrong: 'you', rep: ['your'], corr: 'What is your favourite subject?', vi: 'Trước danh từ dùng tính từ sở hữu your (không dùng you).' },
      { num: 3, s: 'Why is her favourite subject?', wrong: 'Why', rep: ['What'], corr: 'What is her favourite subject?', vi: 'Hỏi môn học yêu thích là gì dùng What.' },
      { num: 4, s: 'What are his favourite subject?', wrong: 'are', rep: ['is'], corr: 'What is his favourite subject?', vi: 'his favourite subject (số ít) → dùng is.' },
      { num: 5, s: 'It are English.', wrong: 'are', rep: ['is'], corr: 'It is English.', vi: 'Chủ ngữ It đi với is.' },
      { num: 6, s: 'He favourite subject is Maths.', wrong: 'He', rep: ['His'], corr: 'His favourite subject is Maths.', vi: 'Trước favourite subject dùng tính từ sở hữu His.' },
      { num: 7, s: 'English are my favourite subject.', wrong: 'are', rep: ['is'], corr: 'English is my favourite subject.', vi: 'Tên 1 môn học (English) đi với is.' },
      { num: 8, s: 'Why does you like Science?', wrong: 'does', rep: ['do'], corr: 'Why do you like Science?', vi: 'Chủ ngữ you dùng trợ động từ do.' },
      { num: 9, s: 'Because he want to be a painter.', wrong: 'want', rep: ['wants'], corr: 'Because he wants to be a painter.', vi: 'Chủ ngữ he (ngôi 3 số ít) → wants.' },
      { num: 10, s: 'Why does Lina likes Music?', wrong: 'likes', rep: ['like'], corr: 'Why does Lina like Music?', vi: 'Sau trợ động từ does dùng động từ nguyên mẫu like.' },
    ] as const
  ).map((it) =>
    wbError({
      id: `lcs1-u8-ex10-${it.num}`,
      unitId: 'unit-8',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.10',
      page: 87,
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
      { num: 1, tokens: ['her', 'subject', 'What', 'is', 'favourite', '?'], ans: ['What is her favourite subject?'], vi: 'What is her favourite subject?' },
      { num: 2, tokens: ['subject', 'Music', 'is', 'favourite', 'My', '.'], ans: ['My favourite subject is Music.', 'Music is my favourite subject.'], vi: 'My favourite subject is Music.' },
      { num: 3, tokens: ['do', 'Kris', 'Tina', 'Why', 'and', 'like', 'Art', '?'], ans: ['Why do Kris and Tina like Art?', 'Why do Tina and Kris like Art?'], vi: 'Why do Kris and Tina like Art?' },
      { num: 4, tokens: ['want', 'to', 'Because', 'they', 'painters', 'be', '.'], ans: ['Because they want to be painters.'], vi: 'Because they want to be painters.' },
      { num: 5, tokens: ['like', 'Maths', 'I', 'want', 'to', 'be', 'I', 'a', 'Maths teacher', 'because', '.'], ans: ['I like Maths because I want to be a Maths teacher.'], vi: 'I like Maths because I want to be a Maths teacher.' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `lcs1-u8-ex11-${it.num}`,
      unitId: 'unit-8',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.11',
      page: 88,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.12: Read and answer (Andy)
  ...(
    [
      { num: 1, q: 'What is his name?', ans: ['His name is Andy.', 'Andy'], vi: 'My name is Andy.' },
      { num: 2, q: 'What is his favourite subject?', ans: ['His favourite subject is Maths.', 'Maths', 'Mathematics'], vi: 'Maths is one of my favourite subjects.' },
      { num: 3, q: 'Why does he like it?', ans: ['Because he wants to become an excellent Maths teacher.', 'Because he wants to be a Maths teacher.', 'Because he wants to be an excellent Maths teacher.'], vi: 'Because he wants to become an excellent Maths teacher.' },
      { num: 4, q: 'Does he spend lots of time reading books about Maths?', ans: ['Yes, he does.', 'Yes'], vi: 'I always spend a lot of time reading books about Mathematics → Yes, he does.' },
      { num: 5, q: 'Does he join the Maths club at school?', ans: ['Yes, he does.', 'Yes'], vi: 'I also join the Maths club at school → Yes, he does.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `lcs1-u8-ex12-${it.num}`,
      unitId: 'unit-8',
      part: 'reading',
      skillId: 'reading',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.12',
      page: 89,
      num: it.num,
      passageId: 'lcs1-u8-p1',
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về Andy và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Ex.15: Fill in blanks (Jenny's favourite subject)
  wbMultiBlank({
    id: 'lcs1-u8-ex15',
    unitId: 'unit-8',
    part: 'writing',
    skillId: 'grammar',
    exerciseLabel: 'Chuyên sâu HK1 · Unit 8 · Ex.15',
    page: 90,
    num: 1,
    sourceDocument: SRC,
    imageAsset: 'wb-sing',
    instruction: 'Điền 4 từ thích hợp (name, favourite, Maths, Music) để hoàn thành đoạn văn về Jenny.',
    questionText: 'Hoàn thành đoạn văn giới thiệu môn học yêu thích của Jenny.',
    segments: [
      'My ',
      ' is Jenny. It is Wednesday today. I have English, IT, Music, Science and Maths at school. My ',
      ' subject is Maths. I like it because I want to be a ',
      ' teacher. I also like ',
      " because I want to be a singer, too. I don't like Science because I am not good at it.",
    ],
    blanks: [
      { answers: ['name'] },
      { answers: ['favourite', 'favorite'] },
      { answers: ['Maths'] },
      { answers: ['Music'] },
    ],
    wordBank: ['name', 'favourite', 'Maths', 'Music'],
    explanationVi: '(1) name, (2) favourite, (3) Maths, (4) Music.',
  }),
];
