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

export const ADV_HK2_U19_U20_PASSAGES: PassageItem[] = [
  // ================= UNIT 19 PASSAGES =================
  wbPassage({
    id: 'adv-u19-p1',
    title: "Unit 19 – Reading Ex.1: Thang's Children's Day at the zoo",
    page: 126,
    imageAsset: 'wb-u19-zoo',
    sourceDocument: SRC,
    content:
      "Hi, my name's Thang. Today is Children's Day. I am (1) _____ the zoo with my younger brother. Look! Those (2) _____ are so hungry, they are eating leaves. My brother gives some (3) _____ to them. I can see a big lion over there. It is roaring (4) _____. It's not fun. So, we go to see the peacocks. Wow, they are so colourful. They are (5) _____ beautifully. We have a lot of time to see the zoo animals today.",
  }),
  wbPassage({
    id: 'adv-u19-p2',
    title: "Unit 19 – Reading Ex.2: Alex's family at the zoo",
    page: 126,
    imageAsset: 'scene-zoo',
    sourceDocument: SRC,
    content:
      'Hello! My name is Alex. I am at the zoo with my family. There are a lot of animals at the zoo. I want to see the monkeys. They like eating bananas. My sister says: "They are so funny." My brother likes giraffes because they are tall. My mother likes lions because they are very strong and brave. My father likes birds because they sing very merrily.',
  }),
  wbPassage({
    id: 'adv-u19-p3',
    title: 'Unit 19 – Reading Ex.3: Kangaroos in Australia',
    page: 127,
    imageAsset: 'wb-kangaroo',
    sourceDocument: SRC,
    content:
      'Kangaroos live in Australia. They have long, strong tails and two small front legs. People call them "big foot". They can jump nine metres high. They kick when they are angry. Baby kangaroos are called joeys. Small joeys are as small as grapes. Kangaroos like eating grass, carrots and bananas.',
  }),

  // ================= UNIT 20 PASSAGES =================
  wbPassage({
    id: 'adv-u20-p1',
    title: 'Unit 20 – Reading Ex.1: Planning a camping trip',
    page: 141,
    imageAsset: 'wb-u20-dance-campfire',
    sourceDocument: SRC,
    content:
      "Susan: It's Sunday tomorrow. I want to go camping. Let's go to the (1) _____.\nAnna: Great idea! (2) _____ should we bring?\nSusan: I think we should bring (3) _____ tent, burgers, 2 bottles of lemonade, a pack of cards and some comics.\nAnna: OK! I'll invite some more friends to have fun. What about (4) _____ a campfire?\nSusan: Let's do it. We can sing and (5) _____ around the campfire together.\nAnna: Wonderful! So, see you tomorrow!\nSusan: Bye!",
  }),
  wbPassage({
    id: 'adv-u20-p2',
    title: "Unit 20 – Reading Ex.2: Trang's family at the campsite",
    page: 141,
    imageAsset: 'wb-u17-campsite',
    sourceDocument: SRC,
    content:
      "My name's Trang. It's Saturday today. My family and I are at the campsite near the lake. My mother is making some burgers. My father and my brother are fishing. My sister is singing songs, and I am taking some nice photos. We are having a lot of fun.",
  }),
  wbPassage({
    id: 'adv-u20-p3',
    title: 'Unit 20 – Reading Ex.3: NOTICE – Summer Camp (Vinhomes Ocean Park)',
    page: 142,
    imageAsset: 'scene-campsite',
    sourceDocument: SRC,
    content:
      'NOTICE: Summer Camp – Girls and Boys (Aged 7–10)\nDate: Sat, 05/08\nTime: 8 a.m – 9 p.m\nPlace: Vinhomes Ocean Park\nActivities:\n• 8 a.m – 10 a.m: Playing sports\n• 11 a.m – 1 p.m: Having lunch\n• 3 p.m – 5 p.m: Joining the Singing Contest\n• 5.30 p.m – 7 p.m: Having dinner\n• 7 p.m – 9 p.m: Building a campfire and telling stories',
  }),
];

export const ADV_HK2_U19_U20_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 19: THE ANIMAL WORLD (tr. 119–130)
  // =========================================================================

  // --- PART 1. PHONETICS ---
  wbColumnSort({
    id: 'adv-u19-ph-1',
    unitId: 'unit-19',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 119,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các trạng từ sau vào cột 1 âm tiết hoặc 2 âm tiết.',
    questionText: 'Sắp xếp 10 trạng từ sau vào đúng cột số âm tiết:',
    columns: [
      { id: 'col-1syl', title: '1-syllable adverbs', subtitle: 'Trạng từ 1 âm tiết (late, near...)' },
      { id: 'col-2syl', title: '2-syllable adverbs', subtitle: 'Trạng từ 2 âm tiết (quickly, slowly...)' },
    ],
    items: [
      { text: 'late', correctColumnId: 'col-1syl', ipa: '/leɪt/' },
      { text: 'quickly', correctColumnId: 'col-2syl', ipa: '/ˈkwɪkli/' },
      { text: 'near', correctColumnId: 'col-1syl', ipa: '/nɪə/' },
      { text: 'slowly', correctColumnId: 'col-2syl', ipa: '/ˈsləʊli/' },
      { text: 'long', correctColumnId: 'col-1syl', ipa: '/lɒŋ/' },
      { text: 'hard', correctColumnId: 'col-1syl', ipa: '/hɑːd/' },
      { text: 'loudly', correctColumnId: 'col-2syl', ipa: '/ˈlaʊdli/' },
      { text: 'well', correctColumnId: 'col-1syl', ipa: '/wel/' },
      { text: 'sometimes', correctColumnId: 'col-2syl', ipa: '/ˈsʌmtaɪmz/' },
      { text: 'often', correctColumnId: 'col-2syl', ipa: '/ˈɒfn/' },
    ],
    explanationVi: '1 âm tiết: late, near, long, hard, well. 2 âm tiết: quickly, slowly, loudly, sometimes, often.',
    grammarPoint: 'Syllables: 1-syllable vs 2-syllable adverbs',
  }),

  // Part 1 Ex.2: Odd sound MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['l[u]i[/u]on', 'h[u]i[/u]ppo', 'g[u]i[/u]raffe', 'an[u]i[/u]mal'], ans: 0, exp: 'A. lion phát âm là /aɪ/; hippo, giraffe, animal phát âm là /ɪ/ (hoặc /ə/).' },
      { n: 2, opts: ['l[u]e[/u]g', 'n[u]e[/u]ck', 'th[u]e[/u]se', 'm[u]e[/u]rrily'], ans: 2, exp: 'C. these phát âm là /iː/; leg, neck, merrily phát âm là /e/.' },
      { n: 3, opts: ['h[u]ea[/u]d', 'm[u]ea[/u]t', 'p[u]ea[/u]cock', 't[u]ea[/u]'], ans: 0, exp: 'A. head phát âm là /e/; meat, peacock, tea phát âm là /iː/.' },
      { n: 4, opts: ['br[u]a[/u]ve', 'd[u]a[/u]nce', 'f[u]a[/u]ce', 'b[u]a[/u]ke'], ans: 1, exp: 'B. dance phát âm là /ɑː/; brave, face, bake phát âm là /eɪ/.' },
      { n: 5, opts: ['s[u]i[/u]ng', 'h[u]i[/u]s', 'b[u]i[/u]rd', 'qu[u]i[/u]ckly'], ans: 2, exp: 'C. bird phát âm là /ɜː/; sing, his, quickly phát âm là /ɪ/.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-ph-2-${item.n}`,
      unitId: 'unit-19',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: 120,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với ba từ còn lại.',
      questionText: `Câu ${item.n}: Chọn từ có phần gạch chân phát âm khác:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Pronunciation Odd One Out',
    })
  ),

  // Part 1 Ex.3: Put a stress mark (') before the stressed syllable (10 items)
  ...(
    [
      { n: 1, w: 'badly', ans: "'badly", exp: "'badly nhấn âm tiết thứ nhất." },
      { n: 2, w: 'never', ans: "'never", exp: "'never nhấn âm tiết thứ nhất." },
      { n: 3, w: 'quickly', ans: "'quickly", exp: "'quickly nhấn âm tiết thứ nhất." },
      { n: 4, w: 'loudly', ans: "'loudly", exp: "'loudly nhấn âm tiết thứ nhất." },
      { n: 5, w: 'again', ans: "a'gain", exp: "a'gain nhấn âm tiết thứ hai." },
      { n: 6, w: 'lately', ans: "'lately", exp: "'lately nhấn âm tiết thứ nhất." },
      { n: 7, w: 'slowly', ans: "'slowly", exp: "'slowly nhấn âm tiết thứ nhất." },
      { n: 8, w: 'today', ans: "to'day", exp: "to'day nhấn âm tiết thứ hai." },
      { n: 9, w: 'softly', ans: "'softly", exp: "'softly nhấn âm tiết thứ nhất." },
      { n: 10, w: 'rarely', ans: "'rarely", exp: "'rarely nhấn âm tiết thứ nhất." },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u19-ph-3-${item.n}`,
      unitId: 'unit-19',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 120,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: "Đặt dấu trọng âm (') trước âm tiết được nhấn mạnh (Ví dụ: 'quickly, a'gain).",
      questionText: `Đánh dấu trọng âm cho từ: ${item.w}`,
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Word Stress (Adverbs)',
      tags: [item.w],
    })
  ),

  // --- PART 2. I. VOCABULARY ---
  // Vocab Ex.1: Look at the pictures and fill in the blanks (12 items)
  ...(
    [
      { n: 1, p: 120, tpl: '_IR_F_E', ans: 'GIRAFFE', img: 'wb-u19-giraffe', vi: 'hươu cao cổ' },
      { n: 2, p: 120, tpl: 'H_P_O', ans: 'HIPPO', img: 'wb-u19-hippo', vi: 'hà mã' },
      { n: 3, p: 120, tpl: 'P_A_OC_', ans: 'PEACOCK', img: 'wb-u19-peacock', vi: 'con công' },
      { n: 4, p: 120, tpl: 'L_O_', ans: 'LION', img: 'wb-u19-lion', vi: 'sư tử' },
      { n: 5, p: 120, tpl: 'C_O_O_IL_', ans: 'CROCODILE', img: 'wb-u19-crocodile', vi: 'cá sấu' },
      { n: 6, p: 120, tpl: '_I_D', ans: 'BIRD', img: 'wb-u19-bird', vi: 'con chim' },
      { n: 7, p: 121, tpl: 'A_IM_LS', ans: 'ANIMALS', img: 'wb-u19-zoo', vi: 'các loài động vật' },
      { n: 8, p: 121, tpl: 'R_I_O', ans: 'RHINO', img: '/assets/adv-hk2/u19-rhino.svg', vi: 'tê giác' },
      { n: 9, p: 121, tpl: 'T_G_R', ans: 'TIGER', img: 'wb-tiger', vi: 'con hổ' },
      { n: 10, p: 121, tpl: 'S_N_', ans: 'SING', img: 'wb-u19-sing-merrily', vi: 'hót / hát' },
      { n: 11, p: 121, tpl: 'R_A_', ans: 'ROAR', img: 'wb-u19-roar-loudly', vi: 'gầm rống' },
      { n: 12, p: 121, tpl: 'N__K', ans: 'NECK', img: '/assets/adv-hk2/u19-neck.svg', vi: 'cái cổ' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u19-voc-1-${item.n}`,
      unitId: 'unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Hoàn thành từ theo tranh (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Đáp án đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex.2: Look at the pictures and choose the best answers (10 items)
  ...(
    [
      { n: 1, p: 121, img: 'wb-u19-giraffe', opts: ['zebra', 'giraffe', 'goat'], ans: 1, exp: 'Tranh vẽ hươu cao cổ → B. giraffe.' },
      { n: 2, p: 121, img: 'wb-snake', opts: ['snake', 'monkey', 'turtle'], ans: 0, exp: 'Tranh vẽ con rắn → A. snake.' },
      { n: 3, p: 121, img: '/assets/adv-hk2/u19-rhino.svg', opts: ['rhino', 'buffalo', 'cow'], ans: 0, exp: 'Tranh vẽ con tê giác → A. rhino.' },
      { n: 4, p: 121, img: 'wb-u12-turtle', opts: ['snake', 'frog', 'turtle'], ans: 2, exp: 'Tranh vẽ con rùa → C. turtle.' },
      { n: 5, p: 121, img: 'wb-u19-crocodile', opts: ['hippo', 'tortoise', 'crocodile'], ans: 2, exp: 'Tranh vẽ con cá sấu → C. crocodile.' },
      { n: 6, p: 121, img: 'wb-u19-bird', opts: ['bird', 'owl', 'peacock'], ans: 0, exp: 'Tranh vẽ chú chim → A. bird.' },
      { n: 7, p: 121, img: 'wb-horse', opts: ['zebra', 'horse', 'donkey'], ans: 1, exp: 'Tranh vẽ con ngựa → B. horse.' },
      { n: 8, p: 121, img: 'wb-panda', opts: ['elephant', 'panda', 'rhino'], ans: 1, exp: 'Tranh vẽ gấu trúc → B. panda.' },
      { n: 9, p: 122, img: 'wb-monkey', opts: ['monkey', 'turtle', 'tiger'], ans: 0, exp: 'Tranh vẽ con khỉ → A. monkey.' },
      { n: 10, p: 122, img: 'wb-elephant', opts: ['bear', 'elephant', 'dog'], ans: 1, exp: 'Tranh vẽ con voi → B. elephant.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-voc-2-${item.n}`,
      unitId: 'unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và chọn tên con vật đúng (Look at the pictures and choose).',
      questionText: `Câu ${item.n}: Con vật trong tranh là gì?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Animals Picture Vocabulary',
    })
  ),

  // Vocab Ex.3: Match words with meanings (10 pairs)
  wbMatch({
    id: 'adv-u19-voc-3',
    unitId: 'unit-19',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 122,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ ở cột A với định nghĩa tương ứng ở cột B.',
    questionText: 'Nối 10 từ vựng chủ đề thế giới động vật với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Roar', rightLetter: 'G', rightText: 'to make a long, loud, deep sound' },
      { leftText: '2. Merrily', rightLetter: 'C', rightText: 'in a happy, cheerful way' },
      { leftText: '3. Loudly', rightLetter: 'I', rightText: 'at a high volume' },
      { leftText: '4. Quickly', rightLetter: 'A', rightText: 'at a fast speed' },
      { leftText: '5. Beautifully', rightLetter: 'F', rightText: 'in a way that is very attractive and wonderful' },
      { leftText: '6. Strong', rightLetter: 'J', rightText: 'to have a lot of physical power' },
      { leftText: '7. Brave', rightLetter: 'D', rightText: 'to not be afraid' },
      { leftText: '8. Move', rightLetter: 'B', rightText: 'to go from one place or position to another' },
      { leftText: '9. Run', rightLetter: 'E', rightText: 'to move along, faster than walk' },
      { leftText: '10. Animal', rightLetter: 'H', rightText: 'a living creature such as a dog, lion, or rabbit' },
    ],
    explanationVi: '1-G, 2-C, 3-I, 4-A, 5-F, 6-J, 7-D, 8-B, 9-E, 10-H.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, p: 122, opts: ['elephant', 'peacock', 'animal', 'lion'], ans: 2, exp: 'animal là danh từ chung (động vật); elephant, peacock, lion là tên con vật cụ thể.' },
      { n: 2, p: 122, opts: ['run', 'move', 'zoo', 'roar'], ans: 2, exp: 'zoo là danh từ (sở thú); run, move, roar là động từ.' },
      { n: 3, p: 122, opts: ['merrily', 'lovely', 'loudly', 'quickly'], ans: 1, exp: 'lovely là tính từ (dễ thương); merrily, loudly, quickly là trạng từ chỉ cách thức.' },
      { n: 4, p: 122, opts: ['dear', 'dance', 'sing', 'climb'], ans: 0, exp: 'dear là tính từ; dance, sing, climb là động từ.' },
      { n: 5, p: 122, opts: ['brave', 'funny', 'strong', 'want'], ans: 3, exp: 'want là động từ; brave, funny, strong là tính từ.' },
      { n: 6, p: 122, opts: ['wing', 'leg', 'see', 'neck'], ans: 2, exp: 'see là động từ; wing, leg, neck là bộ phận cơ thể.' },
      { n: 7, p: 123, opts: ['giraffe', 'pupil', 'bird', 'hippo'], ans: 1, exp: 'pupil là người (học sinh); giraffe, bird, hippo là động vật.' },
      { n: 8, p: 123, opts: ['today', 'because', 'and', 'but'], ans: 0, exp: 'today là trạng từ chỉ thời gian; because, and, but là liên từ.' },
      { n: 9, p: 123, opts: ['roaring', 'morning', 'running', 'moving'], ans: 1, exp: 'morning là buổi sáng (danh từ); roaring, running, moving là động từ đuôi -ing.' },
      { n: 10, p: 123, opts: ['look', 'see', 'watch', 'guess'], ans: 3, exp: 'guess nghĩa là đoán; look, see, watch đều liên quan đến thị giác (nhìn/xem).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-voc-4-${item.n}`,
      unitId: 'unit-19',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${item.n}: Chọn từ khác loại với ba từ còn lại:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Odd One Out',
    })
  ),

  // --- PART 2. II. GRAMMAR ---
  // Grammar Ex.1: Complete the table (Adjectives <-> Adverbs, 10 items)
  ...(
    [
      { n: 1, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "loudly":', ans: 'loud', exp: 'loud (tính từ) → loudly (trạng từ).' },
      { n: 2, q: 'Viết TRẠNG TỪ (Adverb) tương ứng với tính từ "quick":', ans: 'quickly', exp: 'quick → quickly.' },
      { n: 3, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "fast":', ans: 'fast', exp: 'fast vừa là tính từ vừa là trạng từ (không thêm -ly).' },
      { n: 4, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "beautifully":', ans: 'beautiful', exp: 'beautiful → beautifully.' },
      { n: 5, q: 'Viết TRẠNG TỪ (Adverb) tương ứng với tính từ "strong":', ans: 'strongly', exp: 'strong → strongly.' },
      { n: 6, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "bravely":', ans: 'brave', exp: 'brave → bravely.' },
      { n: 7, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "happily":', ans: 'happy', exp: 'happy (đổi y thành i + ly) → happily.' },
      { n: 8, q: 'Viết TRẠNG TỪ (Adverb) tương ứng với tính từ "slow":', ans: 'slowly', exp: 'slow → slowly.' },
      { n: 9, q: 'Viết TÍNH TỪ (Adjective) tương ứng với trạng từ "noisily":', ans: 'noisy', exp: 'noisy (đổi y thành i + ly) → noisily.' },
      { n: 10, q: 'Viết TRẠNG TỪ (Adverb) tương ứng với tính từ "quiet":', ans: 'quietly', exp: 'quiet → quietly.' },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u19-gr-1-${item.n}`,
      unitId: 'unit-19',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: 123,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Hoàn thành bảng chuyển đổi giữa Tính từ (Adjectives) và Trạng từ (Adverbs).',
      questionText: item.q,
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Adjectives & Adverbs of Manner',
    })
  ),

  // Grammar Ex.2: Fill in the blank with the suitable word from the table (10 items)
  ...(
    [
      { n: 1, p: 123, q: 'I like hippos _______ they are strong.', ans: 'because', exp: 'Nêu lý do → dùng liên từ "because" (bởi vì).' },
      { n: 2, p: 123, q: 'What are _______ animals? – They are elephants.', ans: 'these', exp: '"animals" số nhiều → What are these animals?' },
      { n: 3, p: 123, q: '_______ you like snakes?', ans: 'Do', exp: 'Câu hỏi Yes/No với chủ ngữ "you" → Do you like snakes?' },
      { n: 4, p: 123, q: 'Giraffes can _______ quickly.', ans: 'run', exp: 'run quickly: chạy nhanh.' },
      { n: 5, p: 124, q: 'Do peacocks _______ beautifully?', ans: 'dance', exp: 'dance beautifully: múa đẹp.' },
      { n: 6, p: 124, q: 'What animals have _______ necks and legs?', ans: 'long', exp: 'long necks and legs: cổ và chân dài.' },
      { n: 7, p: 124, q: 'Those animals are _______ loudly.', ans: 'roaring', exp: 'are roaring loudly: đang gầm to.' },
      { n: 8, p: 124, q: 'My friend _______ lions.', ans: 'loves', exp: 'Chủ ngữ số ít "My friend" → chia động từ "loves".' },
      { n: 9, p: 124, q: 'Can birds sing _______?', ans: 'merrily', exp: 'sing merrily: hót líu lo vui vẻ.' },
      { n: 10, p: 124, q: '_______ does your sister like parrots?', ans: 'Why', exp: 'Hỏi lý do tại sao → Why does your sister like parrots?' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u19-gr-2-${item.n}`,
      unitId: 'unit-19',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn một từ thích hợp trong bảng để điền vào chỗ trống.',
      questionText: item.q,
      wordBank: ['run', 'roaring', 'merrily', 'because', 'Why', 'long', 'these', 'dance', 'loves', 'Do'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Unit 19 Core Patterns',
    })
  ),

  // Grammar Ex.3: Correct form of the verbs in brackets (10 items)
  wbWordForm({
    id: 'adv-u19-gr-3-1',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Monkeys like (eat) _______ bananas.',
    baseWord: 'eat',
    answers: ['eating'],
    explanationVi: 'Sau "like" dùng V-ing: like eating.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-2',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Can birds (fly) _______ high?',
    baseWord: 'fly',
    answers: ['fly'],
    explanationVi: 'Sau "Can" dùng động từ nguyên mẫu "fly".',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-3',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 3,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Those tigers (roar) _______ loudly now.',
    baseWord: 'roar',
    answers: ['are roaring'],
    explanationVi: 'Có "now" (hiện tại tiếp diễn) + chủ ngữ số nhiều "Those tigers" → are roaring.',
  }),
  wbMultiBlank({
    id: 'adv-u19-gr-3-4',
    unitId: 'unit-19',
    part: 'grammar',
    skillId: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 4,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của 2 động từ trong ngoặc.',
    questionText: 'My sister (like) ___ birds because they (sing) ___ merrily.',
    segments: ['My sister (like) ', ' birds because they (sing) ', ' merrily.'],
    blanks: [{ answers: ['likes'] }, { answers: ['sing'] }],
    explanationVi: '"My sister" số ít → likes; "they" số nhiều → sing.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-5',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 5,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Lions (be) _______ brave.',
    baseWord: 'be',
    answers: ['are'],
    explanationVi: 'Chủ ngữ số nhiều "Lions" → are.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-6',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 6,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'I want (see) _______ animals at the zoo.',
    baseWord: 'see',
    answers: ['to see'],
    explanationVi: 'Cấu trúc want + to V: want to see.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-7',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 7,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'The peacocks (dance) _______ at the moment.',
    baseWord: 'dance',
    answers: ['are dancing'],
    explanationVi: 'Có "at the moment" (hiện tại tiếp diễn) + "The peacocks" số nhiều → are dancing.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-8',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 8,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'Hippos (have) _______ short legs.',
    baseWord: 'have',
    answers: ['have'],
    explanationVi: 'Chủ ngữ số nhiều "Hippos" → have.',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-9',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 9,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: "Birds can't (swim) _______.",
    baseWord: 'swim',
    answers: ['swim'],
    explanationVi: 'Sau "can\'t" dùng động từ nguyên mẫu "swim".',
  }),
  wbWordForm({
    id: 'adv-u19-gr-3-10',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
    page: 124,
    num: 10,
    sourceDocument: SRC,
    instruction: 'Chia dạng đúng của động từ trong ngoặc.',
    questionText: 'They (not be) _______ crocodiles.',
    baseWord: 'not be',
    answers: ["aren't", 'are not'],
    explanationVi: 'Phủ định hiện tại với chủ ngữ "They" → aren\'t / are not.',
  }),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, p: 124, q: 'Horses can run _______.', opts: ['slow', 'quick', 'fast', 'fastly'], ans: 2, exp: 'Trạng từ của "fast" là "fast" (không có "fastly").' },
      { n: 2, p: 124, q: 'What are _______ animals, mum?', opts: ['an', 'these', 'this', 'a'], ans: 1, exp: '"animals" số nhiều → dùng "these".' },
      { n: 3, p: 124, q: 'Those are _______.', opts: ['hippos', 'hippo', 'hippoes', 'a hippo'], ans: 0, exp: 'Số nhiều của "hippo" là "hippos".' },
      { n: 4, p: 124, q: 'Lions look _______.', opts: ['bravely', 'brave', 'strongly', 'quickly'], ans: 1, exp: 'Sau động từ nối "look" (trông có vẻ) dùng tính từ → brave.' },
      { n: 5, p: 124, q: 'I like peacocks _______ they can dance beautifully.', opts: ['or', 'so', 'because', 'but'], ans: 2, exp: 'Giải thích lý do → dùng "because".' },
      { n: 6, p: 125, q: 'Those birds are singing _______.', opts: ['slow', 'merrily', 'merry', 'happy'], ans: 1, exp: 'Bổ nghĩa cho động từ "singing" cần trạng từ → merrily.' },
      { n: 7, p: 125, q: 'Why _______ you like crocodiles?', opts: ['do', 'are', 'is', 'x'], ans: 0, exp: 'Câu hỏi hiện tại đơn với động từ thường "like" và chủ ngữ "you" → do.' },
      { n: 8, p: 125, q: '_______ are they? – They are monkeys.', opts: ['Who', 'Which', 'What', 'Where'], ans: 2, exp: 'Hỏi loài động vật dùng "What": What are they?' },
      { n: 9, p: 125, q: 'Those giraffes are _______ quickly.', opts: ['flying', 'singing', 'roaring', 'moving'], ans: 3, exp: 'Hươu cao cổ đang di chuyển nhanh: are moving quickly.' },
      { n: 10, p: 125, q: "We want to see animals. Let's go to the _______.", opts: ['swimming pool', 'zoo', 'bookshop', 'clothes shop'], ans: 1, exp: 'Xem động vật → đi tới zoo (sở thú).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-gr-4-${item.n}`,
      unitId: 'unit-19',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Unit 19 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u19-gr-5-1',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Who are those animals?',
    wrongToken: 'Who',
    replacements: ['What'],
    correctedSentence: 'What are those animals?',
    explanationVi: 'Hỏi loài động vật dùng "What", không dùng "Who".',
  }),
  wbError({
    id: 'adv-u19-gr-5-2',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 2,
    sourceDocument: SRC,
    sentence: 'They are hippo.',
    wrongToken: 'hippo',
    replacements: ['hippos'],
    correctedSentence: 'They are hippos.',
    explanationVi: 'Chủ ngữ số nhiều "They are..." → danh từ phải ở dạng số nhiều "hippos".',
  }),
  wbError({
    id: 'adv-u19-gr-5-3',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Peacocks dance beautiful.',
    wrongToken: 'beautiful',
    replacements: ['beautifully'],
    correctedSentence: 'Peacocks dance beautifully.',
    explanationVi: 'Bổ nghĩa cho động từ thường "dance" cần dùng trạng từ "beautifully".',
  }),
  wbError({
    id: 'adv-u19-gr-5-4',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 4,
    sourceDocument: SRC,
    sentence: 'We love lions so they are very strong.',
    wrongToken: 'so',
    replacements: ['because'],
    correctedSentence: 'We love lions because they are very strong.',
    explanationVi: 'Vế sau chỉ nguyên nhân → đổi "so" thành "because".',
  }),
  wbError({
    id: 'adv-u19-gr-5-5',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Why are they like monkeys?',
    wrongToken: 'are',
    replacements: ['do'],
    correctedSentence: 'Why do they like monkeys?',
    explanationVi: 'Câu hỏi với động từ thường "like" phải mượn trợ động từ "do", không dùng "are".',
  }),
  wbError({
    id: 'adv-u19-gr-5-6',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 6,
    sourceDocument: SRC,
    sentence: 'My friends and I am at the zoo.',
    wrongToken: 'am',
    replacements: ['are'],
    correctedSentence: 'My friends and I are at the zoo.',
    explanationVi: '"My friends and I" là chủ ngữ số nhiều (= We) → dùng "are".',
  }),
  wbError({
    id: 'adv-u19-gr-5-7',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 7,
    sourceDocument: SRC,
    sentence: 'That lion is roar loudly now.',
    wrongToken: 'roar',
    replacements: ['roaring'],
    correctedSentence: 'That lion is roaring loudly now.',
    explanationVi: 'Thì hiện tại tiếp diễn (is + V-ing) → roaring.',
  }),
  wbError({
    id: 'adv-u19-gr-5-8',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 8,
    sourceDocument: SRC,
    sentence: "Crocodiles can't running.",
    wrongToken: 'running',
    replacements: ['run'],
    correctedSentence: "Crocodiles can't run.",
    explanationVi: 'Sau "can\'t" dùng động từ nguyên mẫu "run".',
  }),
  wbError({
    id: 'adv-u19-gr-5-9',
    unitId: 'unit-19',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 9,
    sourceDocument: SRC,
    sentence: 'Birds sings very merrily.',
    wrongToken: 'sings',
    replacements: ['sing'],
    correctedSentence: 'Birds sing very merrily.',
    explanationVi: 'Chủ ngữ số nhiều "Birds" → động từ giữ nguyên "sing".',
  }),
  wbFillBlank({
    id: 'adv-u19-gr-5-10',
    unitId: 'unit-19',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 125,
    num: 10,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai về vị trí tính từ trong câu sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "Giraffes have necks long." → Viết lại câu đúng:',
    answers: ['Giraffes have long necks.'],
    explanationVi: 'Tính từ "long" phải đứng trước danh từ "necks": Giraffes have long necks.',
    grammarPoint: 'Error Correction (Adjective Position)',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['in', 'on', 'at', 'next'], ans: 2, exp: 'at the zoo: ở sở thú.' },
      { n: 2, opts: ['giraffes', 'giraffe', 'giraffies', 'girrafes'], ans: 0, exp: 'Sau "Those" dùng danh từ số nhiều: giraffes.' },
      { n: 3, opts: ['leafves', 'leafs', 'leaf', 'leaves'], ans: 3, exp: 'Số nhiều của "leaf" là "leaves" (đổi f thành ves).' },
      { n: 4, opts: ['louder', 'loudly', 'loud', 'loudily'], ans: 1, exp: 'Bổ nghĩa cho động từ "roaring" dùng trạng từ "loudly".' },
      { n: 5, opts: ['dances', 'dance', 'dancing', 'to dance'], ans: 2, exp: 'Hiện tại tiếp diễn "They are + V-ing" → dancing.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-rd-1-${item.n}`,
      unitId: 'unit-19',
      part: 'reading',
      passageId: 'adv-u19-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: 126,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: `Chỗ trống (${item.n}) cần điền từ nào?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.2: True / False (5 items)
  ...(
    [
      { n: 1, st: 'Alex is at the park with his friends.', isT: false, exp: 'Sai. Alex đang ở sở thú với gia đình ("at the zoo with my family").' },
      { n: 2, st: "There aren't any animals at the zoo.", isT: false, exp: 'Sai. Bài đọc ghi "There are a lot of animals at the zoo."' },
      { n: 3, st: 'His sister says that monkeys are funny.', isT: true, exp: 'Đúng. Bài đọc ghi: My sister says: "They are so funny."' },
      { n: 4, st: "His brother doesn't like giraffes.", isT: false, exp: 'Sai. Anh/em trai của Alex thích hươu cao cổ ("My brother likes giraffes because they are tall.").' },
      { n: 5, st: 'His father likes birds because they sing merrily.', isT: true, exp: 'Đúng. Bài đọc ghi "My father likes birds because they sing very merrily."' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u19-rd-2-${item.n}`,
      unitId: 'unit-19',
      part: 'reading',
      passageId: 'adv-u19-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 126,
      num: item.n,
      sourceDocument: SRC,
      statement: item.st,
      isTrue: item.isT,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.3: Kangaroos MCQ (5 items)
  ...(
    [
      { n: 1, q: 'Where do kangaroos live?', opts: ['In England', 'In Australia', 'In Thailand', 'In Japan'], ans: 1, exp: 'Bài đọc ghi "Kangaroos live in Australia."' },
      { n: 2, q: 'Kangaroos have two _______ front legs.', opts: ['big', 'long', 'small', 'strong'], ans: 2, exp: 'Bài đọc ghi "two small front legs".' },
      { n: 3, q: 'How high can they jump?', opts: ['9 centimetres', '90 centimetres', '19 metres', '9 metres'], ans: 3, exp: 'Bài đọc ghi "They can jump nine metres high."' },
      { n: 4, q: '_______ are baby kangaroos.', opts: ['Joeys', 'Cubs', 'Puppies', 'Kittens'], ans: 0, exp: 'Bài đọc ghi "Baby kangaroos are called joeys."' },
      { n: 5, q: 'Kangaroos like eating _______.', opts: ['grapes', 'grass and bananas', 'meat', 'insects'], ans: 1, exp: 'Bài đọc ghi "Kangaroos like eating grass, carrots and bananas."' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u19-rd-3-${item.n}`,
      unitId: 'unit-19',
      part: 'reading',
      passageId: 'adv-u19-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: 127,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn văn về chuột túi Kangaroo và chọn đáp án đúng.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // --- PART 2. IV. WRITING ---
  // Writing Ex.1: Reorder to make complete sentences (5 items)
  ...(
    [
      {
        n: 1,
        p: 127,
        tokens: ['My', 'sister', 'likes', 'peacocks', 'because', 'they', 'dance', 'beautifully', '.'],
        ans: ['My sister likes peacocks because they dance beautifully.'],
        exp: 'My sister likes peacocks because they dance beautifully.',
      },
      {
        n: 2,
        p: 127,
        tokens: ['We', 'can', 'see', 'many', 'animals', 'at', 'the', 'zoo', '.'],
        ans: ['We can see many animals at the zoo.'],
        exp: 'We can see many animals at the zoo.',
      },
      {
        n: 3,
        p: 127,
        tokens: ['Do', 'those', 'giraffes', 'run', 'quickly', '?'],
        ans: ['Do those giraffes run quickly?'],
        exp: 'Do those giraffes run quickly? (Những con hươu cao cổ kia có chạy nhanh không?)',
      },
      {
        n: 4,
        p: 127,
        tokens: ['Lions', 'look', 'brave,', 'but', 'I', "don't", 'like', 'them', '.'],
        ans: ["Lions look brave, but I don't like them."],
        exp: "Lions look brave, but I don't like them.",
      },
      {
        n: 5,
        p: 128,
        tokens: ['What', 'are', 'those', 'funny', 'animals', 'over', 'there,', 'dad', '?'],
        ans: ['What are those funny animals over there, dad?'],
        exp: 'What are those funny animals over there, dad?',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u19-wr-1-${item.n}`,
      unitId: 'unit-19',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: What are those/these animals? (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'What / those animals?  |  They / rabbits. They / eat / carrots.',
        b: [
          ['What are those animals?'],
          ['They are rabbits. They are eating carrots.', "They're rabbits. They're eating carrots."],
        ],
        exp: 'What are those animals? – They are rabbits. They are eating carrots.',
      },
      {
        n: 2,
        prompt: 'What / these animals?  |  They / crocodiles. They / swim / slowly.',
        b: [
          ['What are these animals?'],
          ['They are crocodiles. They are swimming slowly.', "They're crocodiles. They're swimming slowly."],
        ],
        exp: 'What are these animals? – They are crocodiles. They are swimming slowly.',
      },
      {
        n: 3,
        prompt: 'What / those animals?  |  They / peacocks. They / dance / beautifully.',
        b: [
          ['What are those animals?'],
          ['They are peacocks. They are dancing beautifully.', "They're peacocks. They're dancing beautifully."],
        ],
        exp: 'What are those animals? – They are peacocks. They are dancing beautifully.',
      },
      {
        n: 4,
        prompt: 'What / that animal?  |  It / giraffe. It / eat / leaves.',
        b: [
          ['What is that animal?', "What's that animal?"],
          ['It is a giraffe. It is eating leaves.', "It's a giraffe. It's eating leaves."],
        ],
        exp: 'What is that animal? – It is a giraffe. It is eating leaves.',
      },
      {
        n: 5,
        prompt: 'What / those animals?  |  They / lions. They / roar / loudly.',
        b: [
          ['What are those animals?'],
          ['They are lions. They are roaring loudly.', "They're lions. They're roaring loudly."],
        ],
        exp: 'What are those animals? – They are lions. They are roaring loudly.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u19-wr-2-t1-${item.n}`,
      unitId: 'unit-19',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: 128,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi và câu trả lời hoàn chỉnh dựa vào từ gợi ý (Ví dụ: What are those animals? – They are monkeys. They are eating bananas.).',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Describing Zoo Animals',
    })
  ),

  // Writing Ex.2 Task 2: Why do/does ... like ...? (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'Why / you / like / rabbits?  |  Because / they / cute.',
        b: [['Why do you like rabbits?'], ['Because they are cute.', "Because they're cute."]],
        exp: 'Why do you like rabbits? – Because they are cute.',
      },
      {
        n: 2,
        prompt: 'Why / she / like / lions?  |  Because / they / brave.',
        b: [['Why does she like lions?'], ['Because they are brave.', "Because they're brave."]],
        exp: 'Why does she like lions? – Because they are brave.',
      },
      {
        n: 3,
        prompt: 'Why / he / like / hippos?  |  Because / they / strong.',
        b: [['Why does he like hippos?'], ['Because they are strong.', "Because they're strong."]],
        exp: 'Why does he like hippos? – Because they are strong.',
      },
      {
        n: 4,
        prompt: 'Why / they / like / parrots?  |  Because / they / can / talk.',
        b: [['Why do they like parrots?'], ['Because they can talk.']],
        exp: 'Why do they like parrots? – Because they can talk.',
      },
      {
        n: 5,
        prompt: 'Why / you / like / giraffes?  |  Because / they / run / quickly.',
        b: [['Why do you like giraffes?'], ['Because they run quickly.']],
        exp: 'Why do you like giraffes? – Because they run quickly.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u19-wr-2-t2-${item.n}`,
      unitId: 'unit-19',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: 129,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi với "Why" và câu trả lời với "Because" dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Giving Reasons (Why / Because)',
    })
  ),

  // =========================================================================
  // UNIT 20: AT SUMMER CAMP (tr. 134–145)
  // =========================================================================

  // --- PART 1. PHONETICS ---
  wbColumnSort({
    id: 'adv-u20-ph-1',
    unitId: 'unit-20',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Part 1 - Ex.1 (Bổ trợ & Nâng cao)',
    page: 134,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Phân loại các động từ sau vào cột 1 âm tiết hoặc 2 âm tiết.',
    questionText: 'Sắp xếp 10 động từ sau vào đúng cột số âm tiết:',
    columns: [
      { id: 'col-1syl', title: '1-syllable verbs', subtitle: 'Động từ 1 âm tiết (build, put...)' },
      { id: 'col-2syl', title: '2-syllable verbs', subtitle: 'Động từ 2 âm tiết (visit, email...)' },
    ],
    items: [
      { text: 'build', correctColumnId: 'col-1syl', ipa: '/bɪld/' },
      { text: 'visit', correctColumnId: 'col-2syl', ipa: '/ˈvɪzɪt/' },
      { text: 'put', correctColumnId: 'col-1syl', ipa: '/pʊt/' },
      { text: 'email', correctColumnId: 'col-2syl', ipa: '/ˈiːmeɪl/' },
      { text: 'answer', correctColumnId: 'col-2syl', ipa: '/ˈɑːnsə/' },
      { text: 'tell', correctColumnId: 'col-1syl', ipa: '/tel/' },
      { text: 'dance', correctColumnId: 'col-1syl', ipa: '/dɑːns/' },
      { text: 'prepare', correctColumnId: 'col-2syl', ipa: '/prɪˈpeə/' },
      { text: 'take', correctColumnId: 'col-1syl', ipa: '/teɪk/' },
      { text: 'listen', correctColumnId: 'col-2syl', ipa: '/ˈlɪsn/' },
    ],
    explanationVi: '1 âm tiết: build, put, tell, dance, take. 2 âm tiết: visit, email, answer, prepare, listen.',
    grammarPoint: 'Syllables: 1-syllable vs 2-syllable verbs',
  }),

  // Part 1 Ex.2: Odd sound MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['s[u]u[/u]mmer', 't[u]u[/u]g', 'S[u]u[/u]nday', 'p[u]u[/u]t'], ans: 3, exp: 'D. put phát âm là /ʊ/; summer, tug, Sunday phát âm là /ʌ/.' },
      { n: 2, opts: ['st[u]o[/u]ry', 'ph[u]o[/u]to', 'g[u]o[/u]', 'n[u]o[/u]'], ans: 0, exp: 'A. story phát âm là /ɔː/; photo, go, no phát âm là /əʊ/.' },
      { n: 3, opts: ['week[u]e[/u]nd', '[u]e[/u]mail', 't[u]e[/u]nt', 'qu[u]e[/u]stion'], ans: 1, exp: 'B. email phát âm là /iː/; weekend, tent, question phát âm là /e/.' },
      { n: 4, opts: ['v[u]i[/u]sit', 'th[u]i[/u]nk', 'camps[u]i[/u]te', 's[u]i[/u]ng'], ans: 2, exp: 'C. campsite phát âm là /aɪ/; visit, think, sing phát âm là /ɪ/.' },
      { n: 5, opts: ['gr[u]a[/u]ndparent', 'c[u]a[/u]mp', 'd[u]a[/u]nce', 'c[u]a[/u]rd'], ans: 3, exp: 'Trong đáp án sách (5. D): card /kɑːd/ có tổ hợp "ar" (còn grandparent, camp phát âm /æ/; dance ở Anh-Mỹ /æ/).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-ph-2-${item.n}`,
      unitId: 'unit-20',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.2 (Bổ trợ & Nâng cao)',
      page: 134,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ có phần gạch chân phát âm khác với ba từ còn lại.',
      questionText: `Câu ${item.n}: Chọn từ có phần gạch chân phát âm khác:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Pronunciation Odd One Out',
    })
  ),

  // Part 1 Ex.3: Put a stress mark (') before the stressed syllable (10 items)
  ...(
    [
      { n: 1, w: 'visit', ans: "'visit", exp: "'visit nhấn âm tiết thứ nhất." },
      { n: 2, w: 'listen', ans: "'listen", exp: "'listen nhấn âm tiết thứ nhất." },
      { n: 3, w: 'decide', ans: "de'cide", exp: "de'cide nhấn âm tiết thứ hai." },
      { n: 4, w: 'become', ans: "be'come", exp: "be'come nhấn âm tiết thứ hai." },
      { n: 5, w: 'open', ans: "'open", exp: "'open nhấn âm tiết thứ nhất." },
      { n: 6, w: 'believe', ans: "be'lieve", exp: "be'lieve nhấn âm tiết thứ hai." },
      { n: 7, w: 'enter', ans: "'enter", exp: "'enter nhấn âm tiết thứ nhất." },
      { n: 8, w: 'begin', ans: "be'gin", exp: "be'gin nhấn âm tiết thứ hai." },
      { n: 9, w: 'study', ans: "'study", exp: "'study nhấn âm tiết thứ nhất." },
      { n: 10, w: 'forget', ans: "for'get", exp: "for'get nhấn âm tiết thứ hai." },
    ] as const
  ).map((item) =>
    wbFillBlank({
      id: `adv-u20-ph-3-${item.n}`,
      unitId: 'unit-20',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Part 1 - Ex.3 (Bổ trợ & Nâng cao)',
      page: 134,
      num: item.n,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: "Đặt dấu trọng âm (') trước âm tiết được nhấn mạnh (Ví dụ: 'visit, de'cide).",
      questionText: `Đánh dấu trọng âm cho từ: ${item.w}`,
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Word Stress (2-syllable verbs)',
      tags: [item.w],
    })
  ),

  // --- PART 2. I. VOCABULARY ---
  // Vocab Ex.1: Look at the pictures and fill in the blanks (12 items)
  ...(
    [
      { n: 1, tpl: 'C_M_F_RE', ans: 'CAMPFIRE', img: 'wb-u20-campfire', vi: 'lửa trại' },
      { n: 2, tpl: 'P_O_O', ans: 'PHOTO', img: 'wb-u20-photo', vi: 'bức ảnh' },
      { n: 3, tpl: '_E_T', ans: 'TENT', img: 'wb-u20-tent', vi: 'cái lều' },
      { n: 4, tpl: 'S_O_Y', ans: 'STORY', img: 'wb-u20-story', vi: 'câu chuyện' },
      { n: 5, tpl: 'C_M_SI_E', ans: 'CAMPSITE', img: 'wb-u17-campsite', vi: 'khu cắm trại' },
      { n: 6, tpl: 'F_IE_D_', ans: 'FRIENDS', img: 'wb-u20-friends', vi: 'bạn bè' },
      { n: 7, tpl: 'C_R_S', ans: 'CARDS', img: 'wb-u20-card', vi: 'bộ bài / thẻ bài' },
      { n: 8, tpl: 'T_G OF _A_', ans: 'TUG OF WAR', img: 'wb-u20-tug-of-war', vi: 'kéo co' },
      { n: 9, tpl: 'S_N_', ans: 'SING', img: 'wb-u20-sing', vi: 'ca hát' },
      { n: 10, tpl: 'D_N_E', ans: 'DANCE', img: 'wb-u20-dance', vi: 'nhảy múa' },
      { n: 11, tpl: 'B_I_D', ans: 'BUILD', img: '/assets/adv-hk2/u20-build.svg', vi: 'xây dựng' },
      { n: 12, tpl: 'S_M_E_', ans: 'SUMMER', img: 'wb-summer', vi: 'mùa hè' },
    ] as const
  ).map((item) =>
    wbFillLetters({
      id: `adv-u20-voc-1-${item.n}`,
      unitId: 'unit-20',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.1 (Bổ trợ & Nâng cao)',
      page: 135,
      num: item.n,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ.',
      questionText: `Hoàn thành từ theo tranh (${item.vi}):`,
      template: item.tpl,
      answer: item.ans,
      explanationVi: `Đáp án đúng là ${item.ans} (${item.vi}).`,
    })
  ),

  // Vocab Ex.2: Fill in the blanks with the verbs in the table (10 items)
  ...(
    [
      { n: 1, p: 135, q: '_______ English songs', ans: 'sing', exp: 'sing English songs: hát các bài hát tiếng Anh.' },
      { n: 2, p: 135, q: '_______ some sandwiches', ans: 'make', exp: 'make some sandwiches: làm bánh mì kẹp.' },
      { n: 3, p: 136, q: '_______ a campfire', ans: 'build', exp: 'build a campfire: đốt / dựng lửa trại.' },
      { n: 4, p: 136, q: '_______ a story', ans: 'tell', exp: 'tell a story: kể một câu chuyện.' },
      { n: 5, p: 136, q: '_______ up a tent', ans: 'put', exp: 'put up a tent: dựng lều.' },
      { n: 6, p: 136, q: '_______ card games', ans: 'play', exp: 'play card games: chơi bài / trò chơi thẻ bài.' },
      { n: 7, p: 136, q: '_______ the floor', ans: 'clean', exp: 'clean the floor: lau sàn nhà.' },
      { n: 8, p: 136, q: '_______ to music', ans: 'listen', exp: 'listen to music: nghe nhạc.' },
      { n: 9, p: 136, q: '_______ the dishes', ans: 'wash', exp: 'wash the dishes: rửa bát đĩa.' },
      { n: 10, p: 136, q: '_______ some fruit', ans: 'buy', exp: 'buy some fruit: mua một ít trái cây.' },
    ] as const
  ).map((item) =>
    wbWordBank({
      id: `adv-u20-voc-2-${item.n}`,
      unitId: 'unit-20',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn động từ thích hợp trong bảng để tạo cụm từ đúng nghĩa.',
      questionText: item.q,
      wordBank: ['play', 'put', 'listen', 'wash', 'tell', 'make', 'buy', 'sing', 'build', 'clean'],
      answers: [item.ans],
      explanationVi: item.exp,
      grammarPoint: 'Summer Camp Verb Collocations',
    })
  ),

  // Vocab Ex.3: Match words with meanings (10 pairs)
  wbMatch({
    id: 'adv-u20-voc-3',
    unitId: 'unit-20',
    part: 'vocabulary',
    skillId: 'vocabulary',
    exerciseLabel: 'Part 2.I - Ex.3 (Bổ trợ & Nâng cao)',
    page: 136,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối các từ ở cột A với định nghĩa tương ứng ở cột B.',
    questionText: 'Nối 10 từ vựng chủ đề cắm trại mùa hè với nghĩa tiếng Anh phù hợp:',
    pairs: [
      { leftText: '1. Put up', rightLetter: 'I', rightText: 'to raise something' },
      { leftText: '2. Tent', rightLetter: 'A', rightText: 'a portable shelter (as of canvas or nylon) stretched and supported by poles' },
      { leftText: '3. Campfire', rightLetter: 'G', rightText: 'a fire built outdoors as at a camp or a picnic' },
      { leftText: '4. Story', rightLetter: 'H', rightText: 'a narrative about people and events, usually including an interesting plot' },
      { leftText: '5. Campsite', rightLetter: 'E', rightText: 'a place that is usually far away from cities and that has tents, small houses, etc., that people can live in for a short period of time' },
      { leftText: '6. Email', rightLetter: 'C', rightText: 'to send messages using electronic devices' },
      { leftText: '7. Visit', rightLetter: 'D', rightText: 'to see a person or a place for a period of time' },
      { leftText: '8. Build', rightLetter: 'J', rightText: 'to make something by putting together materials, parts' },
      { leftText: '9. Tug of war', rightLetter: 'B', rightText: 'a game or contest in which two teams pull hard on the opposite ends of a long rope' },
      { leftText: '10. Summer', rightLetter: 'F', rightText: 'the season of the year between spring and autumn when the weather is warmest' },
    ],
    explanationVi: '1-I, 2-A, 3-G, 4-H, 5-E, 6-C, 7-D, 8-J, 9-B, 10-F.',
    grammarPoint: 'Vocabulary Definitions',
  }),

  // Vocab Ex.4: Circle the odd one out (10 items)
  ...(
    [
      { n: 1, opts: ['campsite', 'zoo', 'park', 'place'], ans: 3, exp: 'place là danh từ chung (nơi chốn); campsite, zoo, park là địa điểm cụ thể.' },
      { n: 2, opts: ['take', 'card', 'tent', 'photo'], ans: 0, exp: 'take là động từ; card, tent, photo là danh từ.' },
      { n: 3, opts: ['play', 'campfire', 'dance', 'take'], ans: 1, exp: 'campfire là danh từ; play, dance, take là động từ.' },
      { n: 4, opts: ['song', 'tell', 'story', 'game'], ans: 1, exp: 'tell là động từ; song, story, game là danh từ.' },
      { n: 5, opts: ['visit', 'email', 'friend', 'ask'], ans: 2, exp: 'friend là danh từ (người bạn); visit, email, ask là động từ.' },
      { n: 6, opts: ['weekend', 'summer', 'winter', 'autumn'], ans: 0, exp: 'weekend là cuối tuần; summer, winter, autumn là các mùa trong năm.' },
      { n: 7, opts: ['in', 'on', 'around', 'fun'], ans: 3, exp: 'fun là danh từ; in, on, around là giới từ.' },
      { n: 8, opts: ['our', 'put', 'tell', 'build'], ans: 0, exp: 'our là tính từ sở hữu; put, tell, build là động từ.' },
      { n: 9, opts: ['mother', 'camp', 'father', 'grandparent'], ans: 1, exp: 'camp không phải thành viên gia đình như mother, father, grandparent.' },
      { n: 10, opts: ['sunny', 'question', 'windy', 'rainy'], ans: 1, exp: 'question là danh từ; sunny, windy, rainy là tính từ thời tiết.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-voc-4-${item.n}`,
      unitId: 'unit-20',
      part: 'vocabulary',
      exerciseLabel: 'Part 2.I - Ex.4 (Bổ trợ & Nâng cao)',
      page: 137,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại (Circle the odd one out).',
      questionText: `Câu ${item.n}: Chọn từ khác loại với ba từ còn lại:`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Odd One Out',
    })
  ),

  // --- PART 2. II. GRAMMAR ---
  // Grammar Ex.1: Complete the table (V -> V-ing, 20 items)
  ...(
    [
      { n: 1, v: 'tell', ing: 'telling', exp: 'Thêm -ing bình thường: tell → telling.' },
      { n: 2, v: 'put', ing: 'putting', exp: 'Gấp đôi phụ âm cuối "t" trước khi thêm -ing: put → putting.' },
      { n: 3, v: 'play', ing: 'playing', exp: 'Thêm -ing bình thường: play → playing.' },
      { n: 4, v: 'talk', ing: 'talking', exp: 'Thêm -ing bình thường: talk → talking.' },
      { n: 5, v: 'see', ing: 'seeing', exp: 'Kết thúc bằng -ee giữ nguyên rồi thêm -ing: see → seeing.' },
      { n: 6, v: 'make', ing: 'making', exp: 'Bỏ chữ "e" câm ở cuối rồi thêm -ing: make → making.' },
      { n: 7, v: 'wash', ing: 'washing', exp: 'Thêm -ing bình thường: wash → washing.' },
      { n: 8, v: 'do', ing: 'doing', exp: 'Thêm -ing bình thường: do → doing.' },
      { n: 9, v: 'sit', ing: 'sitting', exp: 'Gấp đôi phụ âm cuối "t": sit → sitting.' },
      { n: 10, v: 'watch', ing: 'watching', exp: 'Thêm -ing bình thường: watch → watching.' },
      { n: 11, v: 'look', ing: 'looking', exp: 'Thêm -ing bình thường: look → looking.' },
      { n: 12, v: 'meet', ing: 'meeting', exp: 'Thêm -ing bình thường: meet → meeting.' },
      { n: 13, v: 'visit', ing: 'visiting', exp: 'Trọng âm rơi âm 1 nên không gấp đôi "t": visit → visiting.' },
      { n: 14, v: 'dance', ing: 'dancing', exp: 'Bỏ chữ "e" cuối rồi thêm -ing: dance → dancing.' },
      { n: 15, v: 'sing', ing: 'singing', exp: 'Thêm -ing bình thường: sing → singing.' },
      { n: 16, v: 'take', ing: 'taking', exp: 'Bỏ chữ "e" cuối rồi thêm -ing: take → taking.' },
      { n: 17, v: 'have', ing: 'having', exp: 'Bỏ chữ "e" cuối rồi thêm -ing: have → having.' },
      { n: 18, v: 'run', ing: 'running', exp: 'Gấp đôi phụ âm cuối "n": run → running.' },
      { n: 19, v: 'email', ing: 'emailing', exp: 'Thêm -ing bình thường: email → emailing.' },
      { n: 20, v: 'build', ing: 'building', exp: 'Thêm -ing bình thường: build → building.' },
    ] as const
  ).map((item) =>
    wbWordForm({
      id: `adv-u20-gr-1-${item.n}`,
      unitId: 'unit-20',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.1 (Bổ trợ & Nâng cao)',
      page: 137,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết dạng V-ing của động từ (Present Participle spelling).',
      questionText: `Chuyển động từ "${item.v}" sang dạng V-ing:`,
      baseWord: item.v,
      answers: [item.ing],
      explanationVi: item.exp,
      grammarPoint: 'V-ing Spelling Rules',
    })
  ),

  // Grammar Ex.2: Choose the best answer (10 two-choice items)
  ...(
    [
      { n: 1, q: 'She _______ singing a song.', opts: ['is', 'am'], ans: 0, exp: 'Chủ ngữ "She" đi với "is".' },
      { n: 2, q: 'We _______ dancing.', opts: ['are', 'is'], ans: 0, exp: 'Chủ ngữ "We" đi với "are".' },
      { n: 3, q: 'She _______ eating an ice cream.', opts: ['is', 'am'], ans: 0, exp: 'Chủ ngữ "She" đi với "is".' },
      { n: 4, q: '_______ they playing tug of war?', opts: ['Are', 'Am'], ans: 0, exp: 'Chủ ngữ "they" đi với "Are".' },
      { n: 5, q: '_______ you sleeping?', opts: ['Are', 'Is'], ans: 0, exp: 'Chủ ngữ "you" đi với "Are".' },
      { n: 6, q: 'He _______ putting up a tent.', opts: ["isn't", "doesn't"], ans: 0, exp: 'Phủ định hiện tại tiếp diễn (be not + V-ing) → isn\'t.' },
      { n: 7, q: 'We _______ emailing our friends.', opts: ["aren't", "isn't"], ans: 0, exp: 'Chủ ngữ "We" → aren\'t.' },
      { n: 8, q: 'He _______ at the campsite.', opts: ["isn't", "doesn't be"], ans: 0, exp: 'Phủ định với to be → isn\'t (không dùng doesn\'t be).' },
      { n: 9, q: 'I _______ telling a story.', opts: ['am', 'is'], ans: 0, exp: 'Chủ ngữ "I" luôn đi với "am".' },
      { n: 10, q: 'We _______ building a campfire.', opts: ['is', 'are'], ans: 1, exp: 'Chủ ngữ "We" đi với "are".' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-gr-2-${item.n}`,
      unitId: 'unit-20',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.2 (Bổ trợ & Nâng cao)',
      page: 138,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng giữa hai lựa chọn (Choose the best answer).',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Present Continuous (am / is / are)',
    })
  ),

  // Grammar Ex.3: Turn the following sentences into negative (-) and interrogative (?) ones (10 items)
  ...(
    [
      {
        n: 1,
        p: 138,
        sent: 'She is speaking English.',
        neg: ["She isn't speaking English.", 'She is not speaking English.'],
        q: ['Is she speaking English?'],
        exp: "(-) She isn't speaking English. | (?) Is she speaking English?",
      },
      {
        n: 2,
        p: 138,
        sent: 'They are flying kites.',
        neg: ["They aren't flying kites.", 'They are not flying kites.'],
        q: ['Are they flying kites?'],
        exp: "(-) They aren't flying kites. | (?) Are they flying kites?",
      },
      {
        n: 3,
        p: 138,
        sent: 'He is singing.',
        neg: ["He isn't singing.", 'He is not singing.'],
        q: ['Is he singing?'],
        exp: "(-) He isn't singing. | (?) Is he singing?",
      },
      {
        n: 4,
        p: 138,
        sent: 'We are playing tug of war.',
        neg: ["We aren't playing tug of war.", 'We are not playing tug of war.'],
        q: ['Are we playing tug of war?', 'Are you playing tug of war?'],
        exp: "(-) We aren't playing tug of war. | (?) Are we / you playing tug of war?",
      },
      {
        n: 5,
        p: 139,
        sent: 'They are dancing around the campfire.',
        neg: ["They aren't dancing around the campfire.", 'They are not dancing around the campfire.'],
        q: ['Are they dancing around the campfire?'],
        exp: "(-) They aren't dancing around the campfire. | (?) Are they dancing around the campfire?",
      },
      {
        n: 6,
        p: 139,
        sent: 'My sister is watching TV.',
        neg: ["My sister isn't watching TV.", 'My sister is not watching TV.'],
        q: ['Is your sister watching TV?', 'Is my sister watching TV?'],
        exp: "(-) My sister isn't watching TV. | (?) Is your sister watching TV?",
      },
      {
        n: 7,
        p: 139,
        sent: 'My mother is taking some photos.',
        neg: ["My mother isn't taking some photos.", 'My mother is not taking some photos.', "My mother isn't taking any photos.", 'My mother is not taking any photos.'],
        q: ['Is your mother taking some photos?', 'Is my mother taking some photos?', 'Is your mother taking any photos?'],
        exp: "(-) My mother isn't taking some photos. | (?) Is your mother taking some photos?",
      },
      {
        n: 8,
        p: 139,
        sent: 'Her grandmother is cooking in the kitchen.',
        neg: ["Her grandmother isn't cooking in the kitchen.", 'Her grandmother is not cooking in the kitchen.'],
        q: ['Is her grandmother cooking in the kitchen?'],
        exp: "(-) Her grandmother isn't cooking in the kitchen. | (?) Is her grandmother cooking in the kitchen?",
      },
      {
        n: 9,
        p: 139,
        sent: "I'm swimming in the pool.",
        neg: ["I'm not swimming in the pool.", 'I am not swimming in the pool.'],
        q: ['Are you swimming in the pool?', 'Am I swimming in the pool?'],
        exp: "(-) I'm not swimming in the pool. | (?) Are you swimming in the pool?",
      },
      {
        n: 10,
        p: 139,
        sent: 'They are playing card games.',
        neg: ["They aren't playing card games.", 'They are not playing card games.'],
        q: ['Are they playing card games?'],
        exp: "(-) They aren't playing card games. | (?) Are they playing card games?",
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u20-gr-3-${item.n}`,
      unitId: 'unit-20',
      part: 'grammar',
      skillId: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.3 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chuyển câu khẳng định sau sang câu phủ định (-) và câu nghi vấn (?).',
      questionText: `Câu gốc: "${item.sent}"`,
      segments: ['(-) ', '   |   (?) ', ''],
      blanks: [{ answers: [...item.neg] }, { answers: [...item.q] }],
      explanationVi: item.exp,
      grammarPoint: 'Present Continuous Transformations',
    })
  ),

  // Grammar Ex.4: Circle the correct answers (10 items)
  ...(
    [
      { n: 1, p: 139, q: 'Jane and her friends _______ at the campsite.', opts: ['be', 'is', 'are', 'am'], ans: 2, exp: '"Jane and her friends" là chủ ngữ số nhiều → are.' },
      { n: 2, p: 139, q: 'What are they _______?', opts: ['does', 'doing', 'do', 'to do'], ans: 1, exp: 'Hiện tại tiếp diễn: What are they doing?' },
      { n: 3, p: 139, q: 'My friend _______ telling a story. She _______ singing a song.', opts: ["doesn't / is", "isn't / does", "isn't / is", "isn't be / is"], ans: 2, exp: 'Cả hai vế đều dùng hiện tại tiếp diễn với chủ ngữ số ít → isn\'t / is.' },
      { n: 4, p: 139, q: "Let's _______ tug of war.", opts: ['playing', 'play', 'plays', 'plaiing'], ans: 1, exp: 'Sau Let\'s + V nguyên mẫu: Let\'s play tug of war.' },
      { n: 5, p: 139, q: 'We are _______ card games.', opts: ['saying', 'doing', 'playing', 'making'], ans: 2, exp: 'play card games → are playing card games.' },
      { n: 6, p: 140, q: 'Do you want _______ a campfire?', opts: ['builds', 'building', 'build', 'to build'], ans: 3, exp: 'want + to V: Do you want to build a campfire?' },
      { n: 7, p: 140, q: '_______ she doing at the campsite?', opts: ["What's", 'What', 'Where', 'When'], ans: 0, exp: "What's (= What is) she doing at the campsite?" },
      { n: 8, p: 140, q: 'My father is _______ up a tent.', opts: ['speaking', 'making', 'putting', 'getting'], ans: 2, exp: 'put up a tent → is putting up a tent.' },
      { n: 9, p: 140, q: 'Is he building a campfire? – Yes, he _______.', opts: ["isn't", 'is', 'does', "doesn't"], ans: 1, exp: 'Câu hỏi "Is he...?" → trả lời khẳng định "Yes, he is."' },
      { n: 10, p: 140, q: 'We _______ our grandparents every weekend.', opts: ['are visiting', 'visit', 'visits', 'visiting'], ans: 1, exp: 'Có "every weekend" (thói quen lặp lại, hiện tại đơn) + chủ ngữ "We" → visit.' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-gr-4-${item.n}`,
      unitId: 'unit-20',
      part: 'grammar',
      exerciseLabel: 'Part 2.II - Ex.4 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
      grammarPoint: 'Unit 20 Grammar Review',
    })
  ),

  // Grammar Ex.5: Underline and correct the mistake in each sentence (10 items)
  wbError({
    id: 'adv-u20-gr-5-1',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 1,
    sourceDocument: SRC,
    sentence: 'What she doing there?',
    wrongToken: 'she',
    replacements: ['is she'],
    correctedSentence: 'What is she doing there?',
    explanationVi: 'Câu hỏi hiện tại tiếp diễn thiếu động từ to be "is": What is she doing there?',
  }),
  wbError({
    id: 'adv-u20-gr-5-2',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Is she email her friend now?',
    wrongToken: 'email',
    replacements: ['emailing'],
    correctedSentence: 'Is she emailing her friend now?',
    explanationVi: 'Có "now" và "Is she..." (hiện tại tiếp diễn) → phải chia V-ing "emailing".',
  }),
  wbError({
    id: 'adv-u20-gr-5-3',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 3,
    sourceDocument: SRC,
    sentence: "Mai doesn't telling a story at the moment.",
    wrongToken: "doesn't",
    replacements: ["isn't", 'is not'],
    correctedSentence: "Mai isn't telling a story at the moment.",
    explanationVi: 'Phủ định thì hiện tại tiếp diễn (at the moment + telling) dùng "isn\'t".',
  }),
  wbError({
    id: 'adv-u20-gr-5-4',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 4,
    sourceDocument: SRC,
    sentence: "I'm take a photo.",
    wrongToken: 'take',
    replacements: ['taking'],
    correctedSentence: "I'm taking a photo.",
    explanationVi: 'Sau "I\'m" (I am) phải dùng V-ing: taking.',
  }),
  wbFillBlank({
    id: 'adv-u20-gr-5-5',
    unitId: 'unit-20',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 5,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai trong câu sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "They are playing game card." → Viết lại câu đúng:',
    answers: ['They are playing card games.'],
    explanationVi: 'Cụm từ đúng là "card games" (trò chơi bài/thẻ bài): They are playing card games.',
    grammarPoint: 'Error Correction',
  }),
  wbError({
    id: 'adv-u20-gr-5-6',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Does he singing now?',
    wrongToken: 'Does',
    replacements: ['Is'],
    correctedSentence: 'Is he singing now?',
    explanationVi: 'Câu hỏi hiện tại tiếp diễn (singing now) dùng "Is", không dùng "Does".',
  }),
  wbError({
    id: 'adv-u20-gr-5-7',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 7,
    sourceDocument: SRC,
    sentence: 'What is Jane? – She is at the campsite.',
    wrongToken: 'What',
    replacements: ['Where'],
    correctedSentence: 'Where is Jane? – She is at the campsite.',
    explanationVi: 'Câu trả lời chỉ địa điểm ("at the campsite") → đổi "What" thành "Where".',
  }),
  wbFillBlank({
    id: 'adv-u20-gr-5-8',
    unitId: 'unit-20',
    part: 'grammar',
    skillId: 'error-correction',
    questionType: 'ReadingComprehension',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 8,
    sourceDocument: SRC,
    difficulty: 3,
    instruction: 'Tìm lỗi sai về trật tự từ trong câu hỏi sau và viết lại câu hoàn chỉnh đúng ngữ pháp.',
    questionText: 'Câu sai: "What they are doing?" → Viết lại câu đúng:',
    answers: ['What are they doing?'],
    explanationVi: 'Trong câu hỏi hiện tại tiếp diễn phải đảo "are" lên trước chủ ngữ "they": What are they doing?',
    grammarPoint: 'Error Correction (Question Order)',
  }),
  wbError({
    id: 'adv-u20-gr-5-9',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 9,
    sourceDocument: SRC,
    sentence: 'I visit my parents in Sundays.',
    wrongToken: 'in',
    replacements: ['on'],
    correctedSentence: 'I visit my parents on Sundays.',
    explanationVi: 'Trước các thứ trong tuần (Sundays) dùng giới từ "on".',
  }),
  wbError({
    id: 'adv-u20-gr-5-10',
    unitId: 'unit-20',
    part: 'grammar',
    exerciseLabel: 'Part 2.II - Ex.5 (Bổ trợ & Nâng cao)',
    page: 140,
    num: 10,
    sourceDocument: SRC,
    sentence: 'What are your teacher doing?',
    wrongToken: 'are',
    replacements: ['is'],
    correctedSentence: 'What is your teacher doing?',
    explanationVi: '"your teacher" là chủ ngữ số ít → đổi "are" thành "is".',
  }),

  // --- PART 2. III. READING ---
  // Reading Ex.1: Cloze MCQ (5 items)
  ...(
    [
      { n: 1, opts: ['school', 'campsite', 'swimming pool', 'zoo'], ans: 1, exp: 'Muốn đi cắm trại (go camping) → go to the campsite.' },
      { n: 2, opts: ['Who', 'Where', 'What', 'How'], ans: 2, exp: 'What should we bring? (Chúng ta nên mang theo gì?)' },
      { n: 3, opts: ['a', 'an', 'the', 'x'], ans: 0, exp: 'a tent: một chiếc lều.' },
      { n: 4, opts: ['playing', 'doing', 'putting', 'building'], ans: 3, exp: 'build a campfire (sau "What about" dùng V-ing) → building.' },
      { n: 5, opts: ['dancing', 'dance', 'dances', 'to dance'], ans: 1, exp: 'Sau "We can sing and ..." dùng động từ nguyên mẫu "dance".' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-rd-1-${item.n}`,
      unitId: 'unit-20',
      part: 'reading',
      passageId: 'adv-u20-p1',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.1 (Bổ trợ & Nâng cao)',
      page: 141,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc đoạn hội thoại và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: `Chỗ trống (${item.n}) cần điền từ nào?`,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.2: True / False (5 items)
  ...(
    [
      { n: 1, st: "It's Sunday today.", isT: false, exp: 'Sai. Bài đọc ghi "It\'s Saturday today."' },
      { n: 2, st: "Trang's at the campsite with her friends.", isT: false, exp: 'Sai. Trang đi cắm trại với gia đình ("My family and I are at the campsite").' },
      { n: 3, st: 'Her mother is telling a story.', isT: false, exp: 'Sai. Mẹ bạn ấy đang làm bánh burger ("My mother is making some burgers.").' },
      { n: 4, st: 'Her brother is fishing.', isT: true, exp: 'Đúng. Bài đọc ghi "My father and my brother are fishing."' },
      { n: 5, st: "Trang's sister is singing.", isT: true, exp: 'Đúng. Bài đọc ghi "My sister is singing songs".' },
    ] as const
  ).map((item) =>
    wbTrueFalse({
      id: `adv-u20-rd-2-${item.n}`,
      unitId: 'unit-20',
      part: 'reading',
      passageId: 'adv-u20-p2',
      exerciseLabel: 'Part 2.III - Ex.2 (Bổ trợ & Nâng cao)',
      page: 141,
      num: item.n,
      sourceDocument: SRC,
      statement: item.st,
      isTrue: item.isT,
      explanationVi: item.exp,
    })
  ),

  // Reading Ex.3: Read the notice and choose the best answer (5 MCQ)
  ...(
    [
      { n: 1, p: 142, q: 'Who can join the Summer Camp?', opts: ['Children from 7 to 10 years old', 'Children under 7 years old', 'Everyone', "Parents' students"], ans: 0, exp: 'Thông báo ghi "Girls and Boys (Aged 7-10)" → trẻ em từ 7 đến 10 tuổi.' },
      { n: 2, p: 142, q: 'What time does the Summer Camp start?', opts: ['At eight in the evening', 'At eight in the morning', 'At nine in the evening', 'At nine in the morning'], ans: 1, exp: 'Thông báo ghi "Time: 8 a.m - 9 p.m" → bắt đầu lúc 8 giờ sáng.' },
      { n: 3, p: 143, q: 'Where is the Summer Camp?', opts: ['At school', 'At home', 'At Vinhomes Ocean Park', 'At the zoo'], ans: 2, exp: 'Thông báo ghi "Place: Vinhomes Ocean Park".' },
      { n: 4, p: 143, q: 'The students are playing sports at _______.', opts: ['4 p.m', '11 a.m', '9 a.m', '9 p.m'], ans: 2, exp: 'Hoạt động chơi thể thao diễn ra từ 8 a.m – 10 a.m → lúc 9 a.m học sinh đang chơi thể thao.' },
      { n: 5, p: 143, q: "Which activity ISN'T mentioned?", opts: ['Joining the Singing Contest', 'Building a campfire', 'Telling stories', 'Putting up tents'], ans: 3, exp: 'Thông báo không nhắc đến hoạt động dựng lều (Putting up tents).' },
    ] as const
  ).map((item) =>
    wbMcq({
      id: `adv-u20-rd-3-${item.n}`,
      unitId: 'unit-20',
      part: 'reading',
      passageId: 'adv-u20-p3',
      questionType: 'ReadingComprehension',
      exerciseLabel: 'Part 2.III - Ex.3 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Đọc thông báo trại hè (Summer Camp Notice) và chọn đáp án đúng.',
      questionText: item.q,
      options: [...item.opts],
      correctIndex: item.ans,
      explanationVi: item.exp,
    })
  ),

  // --- PART 2. IV. WRITING ---
  // Writing Ex.1: Reorder to make complete sentences (5 items)
  ...(
    [
      {
        n: 1,
        tokens: ["Let's", 'go', 'to', 'the', 'campsite', 'this', 'weekend', '.'],
        ans: ["Let's go to the campsite this weekend."],
        exp: "Let's go to the campsite this weekend.",
      },
      {
        n: 2,
        tokens: ['Do', 'you', 'like', 'playing', 'tug', 'of', 'war', '?'],
        ans: ['Do you like playing tug of war?'],
        exp: 'Do you like playing tug of war?',
      },
      {
        n: 3,
        tokens: ['They', "aren't", 'dancing', 'around', 'the', 'campfire', '.'],
        ans: ["They aren't dancing around the campfire."],
        exp: "They aren't dancing around the campfire.",
      },
      {
        n: 4,
        tokens: ['My', 'friend', 'is', 'taking', 'some', 'photos', 'of', 'animals', '.'],
        ans: ['My friend is taking some photos of animals.'],
        exp: 'My friend is taking some photos of animals.',
      },
      {
        n: 5,
        tokens: ['My', 'brother', 'wants', 'to', 'play', 'card', 'games', 'at', 'the', 'campsite', '.'],
        ans: ['My brother wants to play card games at the campsite.'],
        exp: 'My brother wants to play card games at the campsite.',
      },
    ] as const
  ).map((item) =>
    wbWordReorder({
      id: `adv-u20-wr-1-${item.n}`,
      unitId: 'unit-20',
      part: 'writing',
      exerciseLabel: 'Part 2.IV - Ex.1 (Bổ trợ & Nâng cao)',
      page: 143,
      num: item.n,
      sourceDocument: SRC,
      tokens: [...item.tokens],
      answers: [...item.ans],
      explanationVi: item.exp,
    })
  ),

  // Writing Ex.2 Task 1: Where are/is ...? They are ... (5 items)
  ...(
    [
      {
        n: 1,
        prompt: 'Where / they?  |  They / swimming pool. They / swim.',
        b: [
          ['Where are they?'],
          ['They are in the swimming pool. They are swimming.', 'They are at the swimming pool. They are swimming.', "They're in the swimming pool. They're swimming."],
        ],
        exp: 'Where are they? – They are in the swimming pool. They are swimming.',
      },
      {
        n: 2,
        prompt: 'Where / she?  |  She / bookshop. She / buy / some notebooks.',
        b: [
          ['Where is she?', "Where's she?"],
          ['She is at the bookshop. She is buying some notebooks.', "She's at the bookshop. She's buying some notebooks."],
        ],
        exp: 'Where is she? – She is at the bookshop. She is buying some notebooks.',
      },
      {
        n: 3,
        prompt: 'Where / you?  |  I / pet shop. I / buy / food / for my cat.',
        b: [
          ['Where are you?'],
          ['I am at the pet shop. I am buying food for my cat.', "I'm at the pet shop. I'm buying food for my cat."],
        ],
        exp: 'Where are you? – I am at the pet shop. I am buying food for my cat.',
      },
      {
        n: 4,
        prompt: 'Where / he?  |  He / gift shop. He / look for / gift / for his sister.',
        b: [
          ['Where is he?', "Where's he?"],
          ['He is at the gift shop. He is looking for a gift for his sister.', "He's at the gift shop. He's looking for a gift for his sister."],
        ],
        exp: 'Where is he? – He is at the gift shop. He is looking for a gift for his sister.',
      },
      {
        n: 5,
        prompt: 'Where / they?  |  They / sports shop. They / buy / T-shirts.',
        b: [
          ['Where are they?'],
          ['They are at the sports shop. They are buying T-shirts.', "They're at the sports shop. They're buying T-shirts."],
        ],
        exp: 'Where are they? – They are at the sports shop. They are buying T-shirts.',
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u20-wr-2-t1-${item.n}`,
      unitId: 'unit-20',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 1 (Bổ trợ & Nâng cao)',
      page: 144,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi vị trí và 2 câu trả lời hoàn chỉnh (ở đâu + đang làm gì) dựa vào từ gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Present Continuous & Locations',
    })
  ),

  // Writing Ex.2 Task 2: Yes/No Present Continuous Q&A (5 items)
  ...(
    [
      {
        n: 1,
        p: 144,
        prompt: 'they / sing / songs? – No',
        b: [['Are they singing songs?'], ["No, they aren't.", 'No, they are not.']],
        exp: "Are they singing songs? – No, they aren't.",
      },
      {
        n: 2,
        p: 144,
        prompt: 'she / tell / story? – Yes',
        b: [['Is she telling a story?'], ['Yes, she is.']],
        exp: 'Is she telling a story? – Yes, she is.',
      },
      {
        n: 3,
        p: 144,
        prompt: 'he / eat / sandwich? – No',
        b: [['Is he eating a sandwich?'], ["No, he isn't.", 'No, he is not.']],
        exp: "Is he eating a sandwich? – No, he isn't.",
      },
      {
        n: 4,
        p: 145,
        prompt: 'they / play / tug of war? – Yes',
        b: [['Are they playing tug of war?'], ['Yes, they are.']],
        exp: 'Are they playing tug of war? – Yes, they are.',
      },
      {
        n: 5,
        p: 145,
        prompt: 'he / take / photos? – No',
        b: [['Is he taking photos?'], ["No, he isn't.", 'No, he is not.']],
        exp: "Is he taking photos? – No, he isn't.",
      },
    ] as const
  ).map((item) =>
    wbMultiBlank({
      id: `adv-u20-wr-2-t2-${item.n}`,
      unitId: 'unit-20',
      part: 'writing',
      skillId: 'sentence-order',
      exerciseLabel: 'Part 2.IV - Ex.2 Task 2 (Bổ trợ & Nâng cao)',
      page: item.p,
      num: item.n,
      sourceDocument: SRC,
      instruction: 'Viết câu hỏi Yes/No ở thì hiện tại tiếp diễn và câu trả lời ngắn dựa vào gợi ý.',
      questionText: `Gợi ý: ${item.prompt}`,
      segments: ['Câu hỏi: ', '  →  Câu trả lời: ', ''],
      blanks: item.b.map((arr) => ({ answers: [...arr] })),
      explanationVi: item.exp,
      grammarPoint: 'Guided Writing: Present Continuous Yes/No',
    })
  ),
];
