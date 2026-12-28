import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_ADV_HK1_SOURCE_DOC } from './workbookBank/catalog';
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
  // Unit 7 Passages
  wbPassage({
    id: 'g5-adv1-u7-p1',
    title: 'Unit 7 (Bổ trợ & Nâng cao) – Reading Ex.1: My Favourite Art Class',
    page: 94,
    sourceDocument: SRC,
    imageAsset: 'wb-art',
    content:
      'One of my favourite school (1) ______ is joining our art class. I truly enjoy the creative freedom that art gives us. (2) ______ art class, I can share my ideas through sketching, painting, and making crafts, which lets my imagination grow. I like trying out different (3) ______ and art supplies to create original pictures. Turning a plain sheet of paper into a colourful painting feels wonderful. Art class also lets me work alongside classmates, exchange creative tips, and learn from (4) ______ other’s artwork. Seeing everyone’s different projects is always exciting. Art not only helps me (5) ______ and have a great time, but also teaches me to appreciate beauty and creativity.',
  }),
  wbPassage({
    id: 'g5-adv1-u7-p2',
    title: 'Unit 7 (Bổ trợ & Nâng cao) – Reading Ex.2: Science Experiments',
    page: 94,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Doing science experiments is our favourite school activity. We love it because it helps us discover new facts in an exciting, hands-on way. During experiments, we enjoy using a variety of safe materials and simple lab tools, which makes every lesson thrilling. It is awesome to test our ideas and watch surprising reactions happen right in front of us. Working together in small groups is fun too, since we can share thoughts and help one another. Our teachers always make sure every experiment is enjoyable and clear to follow. Science class is truly one of the best parts of our school day because we learn and have fun at the same time.',
  }),
  wbPassage({
    id: 'g5-adv1-u7-p3',
    title: 'Unit 7 (Bổ trợ & Nâng cao) – Reading Ex.3: Sarah’s Weekly Timetable',
    page: 95,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Hi everyone, my name is Sarah! I study at a primary school in a lively town and I am in class 5E. I go to school five days a week, from Monday to Friday. On Mondays, I have music and art classes, which I really enjoy. On Tuesdays, my timetable includes maths and science, while Wednesdays feature science and English. On Thursdays I have maths, and on Fridays I have English. In addition, we have Vietnamese every single school day! Today is Wednesday, so my lessons today are science, Vietnamese, and English. I look forward to my classes because each day brings fresh skills and fun challenges.',
  }),

  // Unit 8 Passages
  wbPassage({
    id: 'g5-adv1-u8-p1',
    title: 'Unit 8 (Bổ trợ & Nâng cao) – Reading Ex.1: Lan and Jane',
    page: 105,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Hello! My name is Lan. I am (1) ______ Viet Nam. This is my good friend Jane. We study in the (2) ______ class — class 5E! Our primary school is (3) ______ the city. All of our teachers are warm, patient, and friendly. My (4) ______ subject at school is Physical Education, while Jane’s is (5) ______. How about you?',
  }),
  wbPassage({
    id: 'g5-adv1-u8-p2',
    title: 'Unit 8 (Bổ trợ & Nâng cao) – Reading Ex.2: Our Bright Classroom',
    page: 106,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Welcome to our cheerful and bright classroom! Right at the front of the room, there is a big board where our teacher writes notes with coloured chalk. Sitting on the teacher’s desk is a globe that helps us explore countries around the world. Every pupil has their own desk, and inside our school bags we keep handy study items such as a glue stick for craft projects, a highlighter to mark key ideas in our books, and a ruler to draw neat straight lines. Our classroom walls are decorated with colourful pictures and drawings that make the room welcoming. We love learning together and using our school supplies to discover new things every day!',
  }),
  wbPassage({
    id: 'g5-adv1-u8-p3',
    title: 'Unit 8 (Bổ trợ & Nâng cao) – Reading Ex.3: Martha’s Classroom',
    page: 107,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Hello, I am Martha and I am ten years old. I study at Saint Julian’s School in the 5th grade.\nThere are twenty-four pupils in my class: fourteen girls and ten boys. Our homeroom teacher is Miss Rachel.\nOur classroom is spacious and neat, with colourful posters and pictures on the walls, plus a computer and a blackboard.\nAll the desks are green and all the chairs are blue. On my desk sits my bright pencil case. Inside my pencil case, I keep a red sharpener, two pencils, a rubber, three markers, glue, and a purple pen.\nEvery morning, I travel to school by bus with my best friend, Tina. We both love our school because it has three playgrounds, two computer rooms, a large gym, and a wonderful music room filled with musical instruments.',
  }),
];

export const G5_ADV_HK1_U7_U8_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 7: OUR FAVOURITE SCHOOL ACTIVITIES (pp. 85–96)
  // =========================================================================

  // Unit 7 · Part 1 · Phonetics · Ex.1 (10 MCQ different stress)
  ...[
    { num: 1, opts: ['Artist', 'Famous', 'Hotel', 'Dancing'], ans: 2, exp: 'Hotel (/həʊˈtel/) nhấn âm 2; Artist, Famous, Dancing nhấn âm 1.' },
    { num: 2, opts: ['Borrow', 'Follow', 'Allow', 'Hollow'], ans: 2, exp: 'Allow (/əˈlaʊ/) là ngoại lệ đuôi -ow nhấn âm 2; Borrow, Follow, Hollow nhấn âm 1.' },
    { num: 3, opts: ['Somehow', 'Anywhere', 'Somewhere', 'However'], ans: 3, exp: 'However (/haʊˈevə(r)/) tận cùng -ever nhấn âm 2; Somehow, Anywhere, Somewhere nhấn âm 1.' },
    { num: 4, opts: ['Vanish', 'Manage', 'Listen', 'Perform'], ans: 3, exp: 'Perform (/pəˈfɔːm/) nhấn âm 2; Vanish, Manage, Listen là động từ ngoại lệ nhấn âm 1.' },
    { num: 5, opts: ['Forever', 'However', 'Whoever', 'Artist'], ans: 3, exp: 'Artist (/ˈɑːtɪst/) nhấn âm 1; Forever, However, Whoever nhấn âm 2 (-ever).' },
    { num: 6, opts: ['Alive', 'Again', 'Achieve', 'Answer'], ans: 3, exp: 'Answer (/ˈɑːnsə(r)/) nhấn âm 1; Alive, Again, Achieve bắt đầu bằng /ə/ nên nhấn âm 2.' },
    { num: 7, opts: ['Myself', 'Himself', 'Themselves', 'Manager'], ans: 3, exp: 'Manager (/ˈmænɪdʒə(r)/) nhấn âm 1; đại từ phản thân Myself, Himself, Themselves nhấn âm 2.' },
    { num: 8, opts: ['Campaign', 'Mistake', 'Today', 'Reading'], ans: 3, exp: 'Reading (/ˈriːdɪŋ/) nhấn âm 1; Campaign, Mistake, Today nhấn âm 2.' },
    { num: 9, opts: ['Solving', 'Reading', 'Dancing', 'Decide'], ans: 3, exp: 'Decide (/dɪˈsaɪd/) nhấn âm 2; Solving, Reading, Dancing tận cùng -ing nhấn âm 1.' },
    { num: 10, opts: ['Balloon', 'Bamboo', 'Estate', 'Manage'], ans: 3, exp: 'Manage (/ˈmænɪdʒ/) nhấn âm 1; Balloon, Bamboo, Estate nhấn âm 2.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u7-ph1-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 1 · Ex.1',
      page: 88,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word whose main stress is different from the others.',
      questionText: 'Which word has a different stress pattern?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress – 1st vs 2nd Syllable Rules',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ækˈtɪvəti/', ans: ['activity'], exp: '/ækˈtɪvəti/ = activity (hoạt động).' },
    { num: 2, ipa: '/ˈtʃæmpiən/', ans: ['champion'], exp: '/ˈtʃæmpiən/ = champion (nhà vô địch).' },
    { num: 3, ipa: '/ɪnˈdʒɔɪ/', ans: ['enjoy'], exp: '/ɪnˈdʒɔɪ/ = enjoy (tận hưởng, thích thú).' },
    { num: 4, ipa: '/ˈhɪstri/', ans: ['history'], exp: '/ˈhɪstri/ = history (môn Lịch sử).' },
    { num: 5, ipa: '/nəʊ/', ans: ['no', 'know'], exp: '/nəʊ/ = no hoặc know (đồng âm).' },
    { num: 6, ipa: '/seɪm/', ans: ['same'], exp: '/seɪm/ = same (giống nhau).' },
    { num: 7, ipa: '/nek/', ans: ['neck'], exp: '/nek/ = neck (cái cổ).' },
    { num: 8, ipa: '/θɪŋk/', ans: ['think'], exp: '/θɪŋk/ = think (suy nghĩ).' },
    { num: 9, ipa: '/sɒlv/', ans: ['solve'], exp: '/sɒlv/ = solve (giải quyết).' },
    { num: 10, ipa: '/ˈjuːsləs/', ans: ['useless'], exp: '/ˈjuːsləs/ = useless (vô ích).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u7-ph2-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 1 · Ex.2',
      page: 88,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'IPA Phonetic Transcription',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.I · Vocabulary · Ex.1 (12 picture FillMissingLetters)
  ...[
    { num: 1, tpl: 'C____ F____D', ans: 'CLOSE FRIEND', img: '/assets/g5-adv-hk1/u7-close-friend.svg', exp: 'close friend (bạn thân).' },
    { num: 2, tpl: 'G__G_____', ans: 'GEOGRAPHY', img: 'wb-geography', exp: 'geography (môn Địa lí).' },
    { num: 3, tpl: 'H______', ans: 'HISTORY', img: 'wb-history', exp: 'history (môn Lịch sử).' },
    { num: 4, tpl: 'L__E_A____', ans: 'LITERATURE', img: '/assets/g5-adv-hk1/u7-literature.svg', exp: 'literature (môn Văn học).' },
    { num: 5, tpl: 'S____T___', ans: 'SCIENTIST', img: '/assets/g5-adv-hk1/u7-scientist.svg', exp: 'scientist (nhà khoa học).' },
    { num: 6, tpl: '____K', ans: 'THINK', img: '/assets/g5-adv-hk1/u7-think.svg', exp: 'think (suy nghĩ).' },
    { num: 7, tpl: 'G____ W___', ans: 'GROUP WORK', img: '/assets/g5-adv-hk1/u7-group-work.svg', exp: 'group work (làm việc nhóm).' },
    { num: 8, tpl: 'E____', ans: 'ENJOY', img: '/assets/g5-adv-hk1/u7-enjoy.svg', exp: 'enjoy (tận hưởng, thích thú).' },
    { num: 9, tpl: 'F_____', ans: 'FAMOUS', img: '/assets/g5-adv-hk1/u7-famous.svg', exp: 'famous (nổi tiếng).' },
    { num: 10, tpl: 'C_______', ans: 'CHAMPION', img: '/assets/g5-adv-hk1/u7-champion.svg', exp: 'champion (nhà vô địch).' },
    { num: 11, tpl: 'M____', ans: 'MATHS', img: 'wb-maths', exp: 'maths (môn Toán).' },
    { num: 12, tpl: 'S___', ans: 'SAME', img: '/assets/g5-adv-hk1/u7-same.svg', exp: 'same (giống nhau).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u7-v1-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.I · Ex.1',
      page: 89,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the word shown in the picture: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'School Subjects & Activities Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.I · Vocabulary · Ex.2 (10 paired subject icons via wbMultiBlank)
  ...[
    { num: 1, segs: ['I have ', ' and ', ' on Monday.'], b1: ['maths', 'math'], b2: ['music'], exp: 'Biểu tượng Toán (maths) và Âm nhạc (music).' },
    { num: 2, segs: ['I have ', ' and ', ' on Tuesday.'], b1: ['Vietnamese'], b2: ['science'], exp: 'Biểu tượng Tiếng Việt (Vietnamese) và Khoa học (science).' },
    { num: 3, segs: ['I have ', ' and ', ' on Wednesday.'], b1: ['art'], b2: ['English'], exp: 'Biểu tượng Mỹ thuật (art) và Tiếng Anh (English).' },
    { num: 4, segs: ['I have ', ' and ', ' on Thursday.'], b1: ['Vietnamese'], b2: ['maths', 'math'], exp: 'Biểu tượng Tiếng Việt (Vietnamese) và Toán (maths).' },
    { num: 5, segs: ['I have ', ' and ', ' on Friday.'], b1: ['science'], b2: ['music'], exp: 'Biểu tượng Khoa học (science) và Âm nhạc (music).' },
    { num: 6, segs: ['She has ', ' and ', ' twice a week.'], b1: ['music'], b2: ['art'], exp: 'Biểu tượng Âm nhạc (music) và Mỹ thuật (art).' },
    { num: 7, segs: ['They have ', ' and ', ' every day.'], b1: ['English'], b2: ['Vietnamese'], exp: 'Biểu tượng Tiếng Anh (English) và Tiếng Việt (Vietnamese).' },
    { num: 8, segs: ['We have ', ' and ', ' four times a week.'], b1: ['maths', 'math'], b2: ['science'], exp: 'Biểu tượng Toán (maths) và Khoa học (science).' },
    { num: 9, segs: ['She never has ', ' and ', ' on Wednesday.'], b1: ['music'], b2: ['maths', 'math'], exp: 'Biểu tượng Âm nhạc (music) và Toán (maths).' },
    { num: 10, segs: ['You have ', ' and ', ' on Monday.'], b1: ['Vietnamese'], b2: ['art'], exp: 'Biểu tượng Tiếng Việt (Vietnamese) và Mỹ thuật (art).' },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u7-v2-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.I · Ex.2',
      page: 90,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: `/assets/g5-adv-hk1/u7-pair${item.num}-map.svg`,
      instruction: 'Look at the two subject icons and write the missing school subjects.',
      questionText: `${item.segs[0]}______${item.segs[1]}______${item.segs[2]}`,
      segments: item.segs,
      blanks: [{ answers: item.b1 }, { answers: item.b2 }],
      grammarPoint: 'School Subjects Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u7-v3-1',
    unitId: 'g5-unit-7',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.I · Ex.3',
    page: 90,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 7 words with their definitions.',
    pairs: [
      { leftText: '1. before', rightLetter: 'E', rightText: 'Earlier in time.' },
      { leftText: '2. useful', rightLetter: 'I', rightText: 'Helpful or good for a purpose.' },
      { leftText: '3. solve', rightLetter: 'G', rightText: 'To find an answer or fix a problem.' },
      { leftText: '4. good', rightLetter: 'A', rightText: 'Nice or acceptable.' },
      { leftText: '5. well-known', rightLetter: 'B', rightText: 'Known by many people.' },
      { leftText: '6. similar', rightLetter: 'C', rightText: 'Almost the same or alike.' },
      { leftText: '7. close', rightLetter: 'F', rightText: 'Near or not far away.' },
      { leftText: '8. championship', rightLetter: 'H', rightText: 'A contest to find the best player or team.' },
      { leftText: '9. activity', rightLetter: 'J', rightText: 'Something you do, like a task or game.' },
      { leftText: '10. project', rightLetter: 'D', rightText: 'A plan or task you work on to achieve something.' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-E, 2-I, 3-G, 4-A, 5-B, 6-C, 7-F, 8-H, 9-J, 10-D.',
  }),

  // Unit 7 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['German', 'Vietnam', 'Italy', 'Japan'], ans: 0, exp: 'German là quốc tịch/ngôn ngữ, còn Vietnam, Italy, Japan là tên quốc gia.' },
    { num: 2, opts: ['before', 'when', 'therefore', 'after'], ans: 2, exp: 'therefore nghĩa là "do đó" (chỉ kết quả), còn before/when/after chỉ thời gian.' },
    { num: 3, opts: ['champion', 'subject', 'project', 'issue'], ans: 0, exp: 'champion chỉ người (nhà vô địch), còn subject/project/issue chỉ sự vật/vấn đề.' },
    { num: 4, opts: ['solve', 'think', 'do', 'active'], ans: 3, exp: 'active là tính từ, còn solve/think/do là động từ.' },
    { num: 5, opts: ['from', 'similar', 'close', 'different'], ans: 0, exp: 'from là giới từ, còn similar/close/different là tính từ.' },
    { num: 6, opts: ['Sunday', 'maths', 'history', 'chemistry'], ans: 0, exp: 'Sunday là thứ trong tuần, còn maths/history/chemistry là môn học.' },
    { num: 7, opts: ['work', 'problem', 'love', 'advice'], ans: 1, exp: 'problem là danh từ đếm được (a problem / problems), còn work/love/advice thường là danh từ không đếm được.' },
    { num: 8, opts: ['solving', 'boring', 'reading', 'dancing'], ans: 1, exp: 'boring là tính từ (nhàm chán), còn solving/reading/dancing là danh động từ chỉ hoạt động.' },
    { num: 9, opts: ['activity', 'want', 'like', 'achieve'], ans: 0, exp: 'activity là danh từ, còn want/like/achieve là động từ.' },
    { num: 10, opts: ['hate', 'like', 'love', 'adore'], ans: 0, exp: 'hate nghĩa là "ghét", trái nghĩa với like/love/adore (yêu thích).' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u7-v4-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.I · Ex.4',
      page: 91,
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

  // Unit 7 · Part 2.II · Grammar · Ex.1 (10 MCQ)
  ...[
    { num: 1, q: "What's the favourite school activity ______ your friend?", opts: ['of', 'from', 'for', 'to'], ans: 0, exp: 'Cấu trúc "the favourite school activity of + someone".' },
    { num: 2, q: 'She is ______ on writing stories.', opts: ['fond', 'keen', 'crazy', 'into'], ans: 1, exp: 'Cụm "be keen on + V-ing" (say mê làm gì).' },
    { num: 3, q: 'I would like to learn ______ to play the guitar.', opts: ['how', 'when', 'why', 'how far'], ans: 0, exp: 'Cấu trúc "learn how to V" (học cách làm gì).' },
    { num: 4, q: 'They are crazy ______ playing video games.', opts: ['of', 'on', 'about', 'from'], ans: 2, exp: 'Cụm "be crazy about + V-ing" (rất mê làm gì).' },
    { num: 5, q: 'Why does he ______ painting?', opts: ['like', 'liking', 'to like', 'likes'], ans: 0, exp: 'Sau trợ động từ "does" dùng động từ nguyên thể "like".' },
    { num: 6, q: '______ school activity does he like?', opts: ['What', 'Who', 'Why', 'When'], ans: 0, exp: 'Hỏi hoạt động trường học nào → "What school activity...?"' },
    { num: 7, q: 'She is fond of ______ books.', opts: ['read', 'to read', 'reading', 'to reading'], ans: 2, exp: 'Sau giới từ "of" (fond of) dùng V-ing → "reading".' },
    { num: 8, q: '______ likes painting.', opts: ['We', 'They', 'I', 'He'], ans: 3, exp: 'Động từ chia số ít "likes" → chủ ngữ ngôi 3 số ít "He".' },
    { num: 9, q: 'She wants to start a new ______.', opts: ['hobby', 'useless', 'same', 'friend'], ans: 0, exp: '"start a new hobby" = bắt đầu một sở thích mới.' },
    { num: 10, q: 'What school activity does ______ classmate like?', opts: ['you', 'your', 'yours', 'yourself'], ans: 1, exp: 'Trước danh từ "classmate" dùng tính từ sở hữu "your".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u7-g1-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.II · Ex.1',
      page: item.num <= 8 ? 91 : 92,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the best answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Expressing Favourite School Activities',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.II · Grammar · Ex.2 (3 chart MCQ)
  ...[
    {
      num: 1,
      q: 'What school activity does Anna like?',
      opts: ['She likes singing.', 'She likes reading books.', 'She likes painting and playing sports.'],
      ans: 1,
      exp: 'Theo bảng: Anna có dấu ✓ ở painting và reading books (✗ ở singing, playing sports) → B đúng.',
    },
    {
      num: 2,
      q: 'What school activity does Charles like?',
      opts: ['He likes painting.', 'He likes singing.', 'He likes reading books.'],
      ans: 1,
      exp: 'Theo bảng: Charles có dấu ✓ ở singing và playing sports → B đúng.',
    },
    {
      num: 3,
      q: 'What school activity does David like?',
      opts: ['He likes painting.', 'He likes singing.', 'He likes reading books.'],
      ans: 0,
      exp: 'Theo bảng: David có dấu ✓ ở painting và playing sports → A đúng.',
    },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u7-g2-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.II · Ex.2',
      page: 92,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: '/assets/g5-adv-hk1/u7-activity-chart-map.svg',
      instruction: 'Look at the school activities chart and choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Activity Charts',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.II · Grammar · Ex.3 (10 V-ing WordForm)
  ...[
    { num: 1, q: 'I love ______ books in the library.', base: 'read', ans: ['reading'], exp: 'love + V-ing → reading.' },
    { num: 2, q: 'She likes ______ pictures in art class.', base: 'draw', ans: ['drawing'], exp: 'like + V-ing → drawing.' },
    { num: 3, q: 'He hates ______ maths homework.', base: 'do', ans: ['doing'], exp: 'hate + V-ing → doing.' },
    { num: 4, q: 'We love ______ soccer during gym class.', base: 'play', ans: ['playing'], exp: 'love + V-ing → playing.' },
    { num: 5, q: 'They like ______ in the school choir.', base: 'sing', ans: ['singing'], exp: 'like + V-ing → singing.' },
    { num: 6, q: 'I hate ______ long tests.', base: 'take', ans: ['taking'], exp: 'take tận cùng "e" → bỏ "e" thêm "-ing" = taking.' },
    { num: 7, q: 'My friend loves ______ history.', base: 'study', ans: ['studying'], exp: 'study + -ing → studying (giữ nguyên y).' },
    { num: 8, q: 'She likes ______ to music while studying.', base: 'listen', ans: ['listening'], exp: 'listen + -ing → listening.' },
    { num: 9, q: 'He hates ______ essays.', base: 'write', ans: ['writing'], exp: 'write tận cùng "e" → bỏ "e" thêm "-ing" = writing.' },
    { num: 10, q: 'We love ______ in school plays.', base: 'participate', ans: ['participating'], exp: 'participate tận cùng "e" → bỏ "e" thêm "-ing" = participating.' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u7-g3-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.II · Ex.3',
      page: item.num <= 7 ? 92 : 93,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Complete the sentence with the V-ing form of the verb in brackets.',
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: 'Gerunds (love / like / hate + V-ing)',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.II · Grammar · Ex.4 (10 WordBank like/likes/don't like/doesn't like)
  ...[
    { num: 1, q: 'I ______ studying science in class. (I, ✓)', ans: ['like'], exp: 'Chủ ngữ "I", khẳng định (✓) → like.' },
    { num: 2, q: 'She ______ doing experiments in the lab. (She, ✓)', ans: ['likes'], exp: 'Chủ ngữ "She", khẳng định (✓) → likes.' },
    { num: 3, q: 'He ______ reading novels in English class. (He, ✗)', ans: ["doesn't like", 'does not like'], exp: 'Chủ ngữ "He", phủ định (✗) → doesn\'t like.' },
    { num: 4, q: 'They ______ playing basketball after school. (They, ✓)', ans: ['like'], exp: 'Chủ ngữ "They", khẳng định (✓) → like.' },
    { num: 5, q: 'We ______ doing extra homework on weekends. (We, ✗)', ans: ["don't like", 'do not like'], exp: 'Chủ ngữ "We", phủ định (✗) → don\'t like.' },
    { num: 6, q: 'My teacher ______ giving us fun projects. (My teacher, ✓)', ans: ['likes'], exp: '"My teacher" số ít, khẳng định (✓) → likes.' },
    { num: 7, q: 'She ______ taking long exams. (She, ✗)', ans: ["doesn't like", 'does not like'], exp: 'Chủ ngữ "She", phủ định (✗) → doesn\'t like.' },
    { num: 8, q: 'He ______ drawing during art class. (He, ✓)', ans: ['likes'], exp: 'Chủ ngữ "He", khẳng định (✓) → likes.' },
    { num: 9, q: 'I ______ working in groups for assignments. (I, ✗)', ans: ["don't like", 'do not like'], exp: 'Chủ ngữ "I", phủ định (✗) → don\'t like.' },
    { num: 10, q: 'They ______ attending school events and activities. (They, ✓)', ans: ['like'], exp: 'Chủ ngữ "They", khẳng định (✓) → like.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u7-g4-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.II · Ex.4',
      page: 93,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Complete the sentence with "like", "likes", "don\'t like", or "doesn\'t like".',
      questionText: item.q,
      wordBank: ['like', 'likes', "don't like", "doesn't like"],
      answers: item.ans,
      grammarPoint: 'Present Simple: like / likes / don\'t like / doesn\'t like',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.II · Grammar · Ex.5 (10 Error Correction)
  ...[
    { num: 1, sent: 'What the favourite school activity of your friend?', wrong: 'What', repl: ["What's", 'What is'], corr: "What's the favourite school activity of your friend?", exp: 'Thiếu động từ to be "is" → "What\'s / What is".' },
    { num: 2, sent: 'They loves participating in science experiments.', wrong: 'loves', repl: ['love'], corr: 'They love participating in science experiments.', exp: 'Chủ ngữ số nhiều "They" → dùng "love" nguyên thể.' },
    { num: 3, sent: 'Why does he likes solving maths problems?', wrong: 'likes', repl: ['like'], corr: 'Why does he like solving maths problems?', exp: 'Sau trợ động từ "does" động từ phải ở dạng nguyên thể "like".' },
    { num: 4, sent: 'My friend would like joining the school play.', wrong: 'joining', repl: ['to join'], corr: 'My friend would like to join the school play.', exp: 'Cấu trúc "would like + to V" → "to join".' },
    { num: 5, sent: 'She is fond on studying History.', wrong: 'on', repl: ['of'], corr: 'She is fond of studying History.', exp: 'Cụm cố định là "be fond of", không dùng "fond on".' },
    {
      num: 6,
      sent: 'She does like attending school clubs?',
      wrong: 'She does',
      repl: ['Does she'],
      corr: 'Does she like attending school clubs?',
      customTokens: ['She does', 'like', 'attending', 'school', 'clubs?'],
      wrongTokenIndexOverride: 0,
      exp: 'Câu hỏi Yes/No thì hiện tại đơn phải đảo trợ động từ "Does" lên trước chủ ngữ "she" → "Does she".',
    },
    { num: 7, sent: 'When does Bill and Simon have Vietnamese?', wrong: 'does', repl: ['do'], corr: 'When do Bill and Simon have Vietnamese?', exp: '"Bill and Simon" là chủ ngữ số nhiều (2 người) → dùng trợ động từ "do".' },
    { num: 8, sent: 'My brother wants learn more about Geography.', wrong: 'learn', repl: ['to learn'], corr: 'My brother wants to learn more about Geography.', exp: 'Cấu trúc "want + to V" → "to learn".' },
    { num: 9, sent: 'I not have Vietnamese on Wednesdays.', wrong: 'not', repl: ["don't", 'do not'], corr: "I don't have Vietnamese on Wednesdays.", exp: 'Phủ định với động từ thường ở thì hiện tại đơn cần trợ động từ "don\'t" / "do not".' },
    { num: 10, sent: 'I am different to my sister.', wrong: 'to', repl: ['from'], corr: 'I am different from my sister.', exp: 'Cụm cố định theo SGK Global Success: "different from" (khác với).' },
  ].map((item) =>
    wbErrorExact({
      id: `g5-adv1-u7-g5-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.II · Ex.5',
      page: 93,
      num: item.num,
      sourceDocument: SRC,
      sentence: item.sent,
      wrongToken: item.wrong,
      replacements: item.repl,
      correctedSentence: item.corr,
      customTokens: item.customTokens,
      wrongTokenIndexOverride: item.wrongTokenIndexOverride,
      grammarPoint: 'Error Correction – Likes & School Activities',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): One of my favourite school (1) ______ is joining our art class.', opts: ['activities', 'champions', 'projects', 'subjects'], ans: 0, exp: '"One of my favourite school activities" = Một trong những hoạt động trường học yêu thích của tôi.' },
    { num: 2, q: 'Blank (2): (2) ______ art class, I can share my ideas through sketching and painting.', opts: ['Above', 'On', 'In', 'Under'], ans: 2, exp: '"In art class" = Trong giờ học mỹ thuật.' },
    { num: 3, q: 'Blank (3): I like trying out different (3) ______ and art supplies.', opts: ['problems', 'colours', 'scientists', 'same'], ans: 1, exp: 'Trong giờ mỹ thuật thử nghiệm nhiều màu sắc khác nhau → "colours".' },
    { num: 4, q: 'Blank (4): ...and learn from (4) ______ other’s artwork.', opts: ['every', 'either', 'both', 'each'], ans: 3, exp: 'Cụm đại từ hỗ tương "each other\'s" (của lẫn nhau).' },
    { num: 5, q: 'Blank (5): Art not only helps me (5) ______ and have a great time...', opts: ['relax', 'relaxing', 'relaxxing', 'to relaxing'], ans: 0, exp: 'Cấu trúc "help + O + V (nguyên thể)" → "helps me relax".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u7-r1-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'reading',
      passageId: 'g5-adv1-u7-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.III · Ex.1',
      page: 94,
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

  // Unit 7 · Part 2.III · Reading · Ex.2 (5 True/False)
  ...[
    { num: 1, stmt: 'The favourite school activity is doing science experiments.', isTrue: true, exp: 'Đúng: "Doing science experiments is our favourite school activity."' },
    { num: 2, stmt: 'The students dislike using different materials and tools in science experiments.', isTrue: false, exp: 'Sai: Các bạn rất thích sử dụng các dụng cụ và vật liệu đa dạng ("enjoy using a variety of safe materials and simple lab tools").' },
    { num: 3, stmt: 'The students work in groups during science experiments.', isTrue: true, exp: 'Đúng: "Working together in small groups is fun too."' },
    { num: 4, stmt: 'Science class is not considered one of the best parts of the school day.', isTrue: false, exp: 'Sai: "Science class is truly one of the best parts of our school day."' },
    { num: 5, stmt: 'The teachers make sure the experiments are fun and easy to understand.', isTrue: true, exp: 'Đúng: "Our teachers always make sure every experiment is enjoyable and clear to follow."' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u7-r2-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'reading',
      passageId: 'g5-adv1-u7-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.III · Ex.2',
      page: 94,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and choose True (T) or False (F).',
      statement: item.stmt,
      isTrue: item.isTrue,
      grammarPoint: 'Reading True/False',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.III · Reading · Ex.3 (5 Q&A)
  ...[
    { num: 1, q: "What is Sarah's class?", ans: ["Sarah's class is 5E.", 'She is in class 5E.', 'Class 5E.', '5E'], exp: 'Trong bài đọc: "I am in class 5E."' },
    { num: 2, q: 'How many days a week does Sarah go to school?', ans: ['Sarah goes to school five days a week.', 'She goes to school five days a week.', 'Five days a week.', 'Five days.', '5 days'], exp: 'Trong bài đọc: "I go to school five days a week, from Monday to Friday."' },
    { num: 3, q: 'Which subjects does Sarah have on Mondays?', ans: ['She has Vietnamese, music, and art.', 'Vietnamese, music, and art.', 'Music, art, and Vietnamese.', 'She has music, art, and Vietnamese.'], exp: 'Thứ Hai có music, art và Vietnamese (vì môn Tiếng Việt học mỗi ngày).' },
    { num: 4, q: 'What classes does Sarah have on Wednesdays?', ans: ['She has science, Vietnamese, and English.', 'Science, Vietnamese, and English.'], exp: 'Trong bài đọc: "Today is Wednesday, so my lessons today are science, Vietnamese, and English."' },
    { num: 5, q: 'Is Vietnamese taught every school day?', ans: ['Yes, it is.', 'Yes.'], exp: 'Trong bài đọc: "we have Vietnamese every single school day!"' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u7-r3-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'reading',
      passageId: 'g5-adv1-u7-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.III · Ex.3',
      page: 95,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and answer the question.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Reading Q&A – Timetable',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.IV · Writing · Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['music', 'Fridays?', 'Do', 'on', 'and', 'maths,', 'English,', 'we', 'have'], ans: ['Do we have maths, English, and music on Fridays?', 'Do we have English, maths, and music on Fridays?'], exp: '"Do we have maths, English, and music on Fridays?"' },
    { num: 2, tokens: ['your', 'have', 'What', 'today?', 'subjects', 'son', 'does'], ans: ['What subjects does your son have today?'], exp: '"What subjects does your son have today?"' },
    { num: 3, tokens: ['We', 'art', 'Mondays.', 'have', 'on', "don't"], ans: ["We don't have art on Mondays."], exp: '"We don\'t have art on Mondays."' },
    { num: 4, tokens: ['have', 'and', 'science', 'I', 'maths,', 'art', 'on', 'Thursday.'], ans: ['I have maths, art and science on Thursday.', 'I have maths, science and art on Thursday.'], exp: '"I have maths, art and science on Thursday."' },
    { num: 5, tokens: ['seven', 'classes', 'every', 'We', 'day.', 'have'], ans: ['We have seven classes every day.'], exp: '"We have seven classes every day."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u7-w1-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.IV · Ex.1',
      page: item.num <= 4 ? 95 : 96,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Reorder the words to make a complete sentence.',
      tokens: item.tokens,
      answers: item.ans,
      grammarPoint: 'Timetable Sentence Order',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.IV · Writing · Ex.2 (5 Q&A via wbMultiBlank)
  ...[
    {
      num: 1,
      cues: 'she / like / play sports? (✗)',
      qAns: ['Does she like playing sports?'],
      aAns: ["No, she doesn't.", 'No, she does not.'],
      exp: 'Does she like playing sports? — No, she doesn\'t.',
    },
    {
      num: 2,
      cues: 'they / like / eat pizza? (✗)',
      qAns: ['Do they like eating pizza?'],
      aAns: ["No, they don't.", 'No, they do not.'],
      exp: 'Do they like eating pizza? — No, they don\'t.',
    },
    {
      num: 3,
      cues: 'you / like / do volunteer work? (✗)',
      qAns: ['Do you like doing volunteer work?', 'Do you like doing volunteer?'],
      aAns: ["No, I don't.", 'No, I do not.'],
      exp: 'Do you like doing volunteer work? — No, I don\'t.',
    },
    {
      num: 4,
      cues: 'he / like / collect stamps? (✗)',
      qAns: ['Does he like collecting stamps?'],
      aAns: ["No, he doesn't.", 'No, he does not.'],
      exp: 'Does he like collecting stamps? — No, he doesn\'t.',
    },
    {
      num: 5,
      cues: 'Mary and Susan / like / do projects? (✓)',
      qAns: ['Do Mary and Susan like doing projects?'],
      aAns: ['Yes, they do.'],
      exp: 'Do Mary and Susan like doing projects? — Yes, they do.',
    },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u7-w2-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.IV · Ex.2',
      page: 96,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a Yes/No question with "like + V-ing" and a short answer based on the cues (Example: Does he like reading books? — Yes, he does.).',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Do/Does + S + like + V-ing?',
      explanationVi: item.exp,
    })
  ),

  // Unit 7 · Part 2.IV · Writing · Ex.3 (5 Rewrite sentences)
  ...[
    { num: 1, q: 'I like reading in class. → Rewrite using "fond".', ans: ['I am fond of reading in class.', "I'm fond of reading in class."], exp: 'like + V-ing = be fond of + V-ing → "I am fond of reading in class."' },
    { num: 2, q: 'She loves drawing in art. → Rewrite using "keen".', ans: ['She is keen on drawing in art.', "She's keen on drawing in art."], exp: 'love + V-ing = be keen on + V-ing → "She is keen on drawing in art."' },
    { num: 3, q: 'They like doing science experiments. → Rewrite using "crazy".', ans: ['They are crazy about doing science experiments.', "They're crazy about doing science experiments."], exp: 'like + V-ing = be crazy about + V-ing → "They are crazy about doing science experiments."' },
    { num: 4, q: 'He loves solving maths problems. → Rewrite using "fan".', ans: ['He is a big fan of solving maths problems.', 'He is a fan of solving maths problems.', "He's a fan of solving maths problems."], exp: 'love + V-ing = be a (big) fan of + V-ing → "He is a fan of solving maths problems."' },
    { num: 5, q: 'We like participating in school plays. → Rewrite using "into".', ans: ['We are into participating in school plays.', "We're into participating in school plays."], exp: 'like + V-ing = be into + V-ing → "We are into participating in school plays."' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u7-w3-${item.num}`,
      unitId: 'g5-unit-7',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 7 · Part 2.IV · Ex.3',
      page: 96,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence without changing its meaning using the given word.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Paraphrasing Likes (fond of / keen on / crazy about / a fan of / into)',
      explanationVi: item.exp,
    })
  ),

  // =========================================================================
  // UNIT 8: IN OUR CLASSROOM (pp. 97–109)
  // =========================================================================

  // Unit 8 · Part 1 · Phonetics · Ex.1 (10 MCQ different stress)
  ...[
    { num: 1, opts: ['Above', 'Beside', 'Below', 'Over'], ans: 3, exp: 'Over (/ˈəʊvə(r)/) nhấn âm 1; Above, Beside, Below nhấn âm 2.' },
    { num: 2, opts: ['Inside', 'Outside', 'Under', 'Between'], ans: 2, exp: 'Under (/ˈʌndə(r)/) nhấn âm 1; Inside, Outside, Between nhấn âm 2.' },
    { num: 3, opts: ['Behind', 'Under', 'Beside', 'Below'], ans: 1, exp: 'Under (/ˈʌndə(r)/) nhấn âm 1; Behind, Beside, Below nhấn âm 2.' },
    { num: 4, opts: ['Inside', 'Outside', 'Under', 'Above'], ans: 2, exp: 'Under (/ˈʌndə(r)/) nhấn âm 1; Inside, Outside, Above nhấn âm 2.' },
    { num: 5, opts: ['Between', 'Among', 'Behind', 'Middle'], ans: 3, exp: 'Middle (/ˈmɪdl/) nhấn âm 1; Between, Among, Behind nhấn âm 2.' },
    { num: 6, opts: ['Over', 'Under', 'Middle', 'Inside'], ans: 3, exp: 'Inside (/ˌɪnˈsaɪd/) nhấn âm 2; Over, Under, Middle nhấn âm 1.' },
    { num: 7, opts: ['Over', 'Middle', 'Behind', 'Under'], ans: 2, exp: 'Behind (/bɪˈhaɪnd/) nhấn âm 2; Over, Middle, Under nhấn âm 1.' },
    { num: 8, opts: ['Among', 'Below', 'Middle', 'Beside'], ans: 2, exp: 'Middle (/ˈmɪdl/) nhấn âm 1; Among, Below, Beside nhấn âm 2.' },
    { num: 9, opts: ['Inside', 'Outside', 'Between', 'Middle'], ans: 3, exp: 'Middle (/ˈmɪdl/) nhấn âm 1; Inside, Outside, Between nhấn âm 2.' },
    { num: 10, opts: ['Opposite', 'Behind', 'Under', 'Over'], ans: 1, exp: 'Behind (/bɪˈhaɪnd/) nhấn âm 2; Opposite, Under, Over nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u8-ph1-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 1 · Ex.1',
      page: item.num <= 6 ? 100 : 101,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word that has a different stress pattern.',
      questionText: 'Which preposition or place word has a different stress pattern?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Stress of Prepositions & Adverbs of Place',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ˈpensl/', ans: ['pencil'], exp: '/ˈpensl/ = pencil (bút chì).' },
    { num: 2, ipa: '/ˈnəʊtbʊk/', ans: ['notebook'], exp: '/ˈnəʊtbʊk/ = notebook (quyển vở).' },
    { num: 3, ipa: '/ˈtekstbʊk/', ans: ['textbook'], exp: '/ˈtekstbʊk/ = textbook (sách giáo khoa).' },
    { num: 4, ipa: '/ˈpælət/', ans: ['palette'], exp: '/ˈpælət/ = palette (bảng pha màu).' },
    { num: 5, ipa: '/ɡləʊb/', ans: ['globe'], exp: '/ɡləʊb/ = globe (quả địa cầu).' },
    { num: 6, ipa: '/mæp/', ans: ['map'], exp: '/mæp/ = map (bản đồ).' },
    { num: 7, ipa: '/ˈkreɪɒn/', ans: ['crayon'], exp: '/ˈkreɪɒn/ = crayon (bút sáp màu).' },
    { num: 8, ipa: '/ˈkʌmpəs/', ans: ['compass'], exp: '/ˈkʌmpəs/ = compass (com-pa / la bàn).' },
    { num: 9, ipa: '/ˈhaɪlaɪtə(r)/', ans: ['highlighter'], exp: '/ˈhaɪlaɪtə(r)/ = highlighter (bút dạ quang).' },
    { num: 10, ipa: '/ˈbʊkkeɪs/', ans: ['bookcase'], exp: '/ˈbʊkkeɪs/ = bookcase (kệ sách).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u8-ph2-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 1 · Ex.2',
      page: 101,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'IPA – Classroom Objects',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.I · Vocabulary · Ex.1 (12 picture FillMissingLetters)
  ...[
    { num: 1, tpl: 'B___C___', ans: 'BOOKCASE', img: '/assets/g5-adv-hk1/u8-bookcase.svg', exp: 'bookcase (kệ sách).' },
    { num: 2, tpl: 'C____L____', ans: 'CALCULATOR', img: '/assets/g5-adv-hk1/u8-calculator.svg', exp: 'calculator (máy tính cầm tay).' },
    { num: 3, tpl: 'M__', ans: 'MAP', img: '/assets/g5-adv-hk1/u8-map.svg', exp: 'map (bản đồ).' },
    { num: 4, tpl: 'H___L____E_', ans: 'HIGHLIGHTER', img: '/assets/g5-adv-hk1/u8-highlighter.svg', exp: 'highlighter (bút dạ quang).' },
    { num: 5, tpl: 'D____ P____', ans: 'DRAFT PAPER', img: '/assets/g5-adv-hk1/u8-draft-paper.svg', exp: 'draft paper (giấy nháp).' },
    { num: 6, tpl: 'C_____', ans: 'CRAYON', img: '/assets/g5-adv-hk1/u8-crayon.svg', exp: 'crayon (bút sáp màu).' },
    { num: 7, tpl: 'G____', ans: 'GLOBE', img: '/assets/g5-adv-hk1/u8-globe.svg', exp: 'globe (quả địa cầu).' },
    { num: 8, tpl: 'G___ S____', ans: 'GLUE STICK', img: '/assets/g5-adv-hk1/u8-glue-stick.svg', exp: 'glue stick (keo dán thỏi).' },
    { num: 9, tpl: 'P_____ S___P____', ans: 'PENCIL SHARPENER', img: '/assets/g5-adv-hk1/u8-pencil-sharpener.svg', exp: 'pencil sharpener (gọt bút chì).' },
    { num: 10, tpl: 'S_____B__K', ans: 'SKETCHBOOK', img: '/assets/g5-adv-hk1/u8-sketchbook.svg', exp: 'sketchbook (vở vẽ).' },
    { num: 11, tpl: 'S__ S_____', ans: 'SET SQUARE', img: '/assets/g5-adv-hk1/u8-set-square.svg', exp: 'set square (thước ê-ke).' },
    { num: 12, tpl: 'N___B___', ans: 'NOTEBOOK', img: '/assets/g5-adv-hk1/u8-notebook.svg', exp: 'notebook (quyển vở).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u8-v1-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.I · Ex.1',
      page: item.num <= 6 ? 101 : 102,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the classroom item shown in the picture: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'Classroom Objects Spelling',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.I · Vocabulary · Ex.2 (10 MCQ definitions)
  ...[
    { num: 1, q: 'Which item would you use to find a country or city location?', opts: ['Globe', 'Crayon', 'Calculator', 'Palette'], ans: 0, exp: 'Globe (quả địa cầu) dùng để tìm vị trí các quốc gia và thành phố.' },
    { num: 2, q: 'What do you call a book that contains stories about magical creatures?', opts: ['Textbook', 'Science book', 'Fairy tale', 'Sketchbook'], ans: 2, exp: 'Fairy tale = truyện cổ tích (có các sinh vật phép thuật).' },
    { num: 3, q: 'What tool do you use to measure angles in geometry?', opts: ['Protractor', 'Compass', 'Draft paper', 'Highlighter'], ans: 0, exp: 'Protractor (thước đo độ) dùng để đo góc trong hình học.' },
    { num: 4, q: 'Which of the following is used to erase pencil marks?', opts: ['Glue stick', 'Notebook', 'Calculator', 'Eraser'], ans: 3, exp: 'Eraser (cục tẩy) dùng để tẩy nét bút chì.' },
    { num: 5, q: 'What is a tool used to make pencils sharp?', opts: ['Pencil sharpener', 'Crayon', 'Highlighter', 'Sketchpad'], ans: 0, exp: 'Pencil sharpener = đồ gọt bút chì.' },
    { num: 6, q: 'Which item is used to draw or highlight text in bright colours?', opts: ['Crayon', 'Palette', 'Highlighter', 'Glue stick'], ans: 2, exp: 'Highlighter (bút dạ quang) dùng để đánh dấu chữ bằng màu sáng.' },
    { num: 7, q: 'Which item do artists use to mix paints?', opts: ['Compass', 'Palette', 'Globe', 'Bookcase'], ans: 1, exp: 'Palette = bảng pha màu của hoạ sĩ.' },
    { num: 8, q: 'What would you use to hold and organise books?', opts: ['Bookcase', 'Notebook', 'Map', 'Glue stick'], ans: 0, exp: 'Bookcase = kệ sách, dùng để sắp xếp và cất sách.' },
    { num: 9, q: 'Which of the following words means "neat and organised"?', opts: ['Untidy', 'Tidy', 'Draft paper', 'Together'], ans: 1, exp: 'Tidy = gọn gàng, ngăn nắp.' },
    { num: 10, q: 'Which item is used to keep pages together without staples?', opts: ['Notebook', 'Glue stick', 'Sketchpad', 'Calculator'], ans: 1, exp: 'Glue stick (keo dán) dùng để dán giấy mà không cần ghim bấm.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u8-v2-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.I · Ex.2',
      page: item.num <= 6 ? 102 : 103,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'School Supplies Definitions',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u8-v3-1',
    unitId: 'g5-unit-8',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.I · Ex.3',
    page: 103,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 8 words with their definitions.',
    pairs: [
      { leftText: '1. together', rightLetter: 'E', rightText: 'With others; in the same place.' },
      { leftText: '2. untidy', rightLetter: 'H', rightText: 'Messy; not organised.' },
      { leftText: '3. fairy tale', rightLetter: 'J', rightText: 'A magical story for children.' },
      { leftText: '4. especially', rightLetter: 'A', rightText: 'More than usual; particularly.' },
      { leftText: '5. textbook', rightLetter: 'B', rightText: 'A school book for studying.' },
      { leftText: '6. compass', rightLetter: 'I', rightText: 'A tool for drawing circles or finding directions.' },
      { leftText: '7. beside', rightLetter: 'C', rightText: 'Next to; by the side of.' },
      { leftText: '8. sketchpad', rightLetter: 'G', rightText: 'A book with blank pages for drawing.' },
      { leftText: '9. crayon', rightLetter: 'F', rightText: 'A coloured stick for drawing.' },
      { leftText: '10. stick', rightLetter: 'D', rightText: 'A thin piece of wood; to attach things.' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-E, 2-H, 3-J, 4-A, 5-B, 6-I, 7-C, 8-G, 9-F, 10-D.',
  }),

  // Unit 8 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['Calculator', 'Globe', 'Crayon', 'Especially'], ans: 3, exp: 'Especially là trạng từ, còn Calculator/Globe/Crayon là đồ dùng học tập.' },
    { num: 2, opts: ['Map', 'Campus', 'Bookcase', 'Highlighter'], ans: 1, exp: 'Campus là khuôn viên trường, còn Map/Bookcase/Highlighter là vật dụng trong lớp.' },
    { num: 3, opts: ['Sketchbook', 'Draft paper', 'Palette', 'Dessert'], ans: 3, exp: 'Dessert là món tráng miệng, còn Sketchbook/Draft paper/Palette là dụng cụ vẽ.' },
    { num: 4, opts: ['Set square', 'Pencil', 'Glue stick', 'Fairy tale'], ans: 3, exp: 'Fairy tale là truyện cổ tích, còn Set square/Pencil/Glue stick là dụng cụ học tập.' },
    { num: 5, opts: ['Tidy', 'Untidy', 'Together', 'Spacious'], ans: 2, exp: 'Together là trạng từ, còn Tidy/Untidy/Spacious là tính từ.' },
    { num: 6, opts: ['Bookcase', 'Textbook', 'Sketchpad', 'Untidy'], ans: 3, exp: 'Untidy là tính từ, còn Bookcase/Textbook/Sketchpad là danh từ.' },
    { num: 7, opts: ['Paint', 'Sing', 'Pen', 'Draw'], ans: 2, exp: 'Pen là danh từ (cây bút), còn Paint/Sing/Draw là động từ.' },
    { num: 8, opts: ['Teacher', 'Student', 'Principal', 'Calculator'], ans: 3, exp: 'Calculator là đồ vật, còn Teacher/Student/Principal là người ở trường.' },
    { num: 9, opts: ['Fairy tale', 'Storybook', 'Highlighter', 'Novel'], ans: 2, exp: 'Highlighter là cây bút, còn Fairy tale/Storybook/Novel là các thể loại sách truyện.' },
    { num: 10, opts: ['Bat', 'Crayon', 'Map', 'Pencil'], ans: 0, exp: 'Bat (con dơi / gậy đánh bóng) không thuộc nhóm đồ dùng lớp học như Crayon/Map/Pencil.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u8-v4-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.I · Ex.4',
      page: item.num <= 6 ? 103 : 104,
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

  // Unit 8 · Part 2.II · Grammar · Ex.1 (10 picture fill this/that/these/those)
  ...[
    { num: 1, img: '/assets/g5-adv-hk1/u8-dem1-pencil-map.svg', q: '______ pencil is mine.', ans: ['This'], exp: '1 cây bút chì ở gần → This.' },
    { num: 2, img: '/assets/g5-adv-hk1/u8-dem2-globe-map.svg', q: '______ globe is dusty.', ans: ['That'], exp: '1 quả địa cầu ở xa → That.' },
    { num: 3, img: '/assets/g5-adv-hk1/u8-dem3-crayons-map.svg', q: '______ crayons are colourful.', ans: ['These'], exp: 'Nhiều bút sáp màu ở gần → These.' },
    { num: 4, img: '/assets/g5-adv-hk1/u8-dem4-books-map.svg', q: '______ books are old.', ans: ['Those'], exp: 'Chồng sách số nhiều ở xa → Those.' },
    { num: 5, img: '/assets/g5-adv-hk1/u8-dem5-calculator-map.svg', q: 'I need ______ calculator.', ans: ['this'], exp: '1 chiếc máy tính ở gần → this.' },
    { num: 6, img: '/assets/g5-adv-hk1/u8-dem6-bookcase-map.svg', q: '______ bookcase is tall.', ans: ['That'], exp: '1 chiếc kệ sách ở xa → That.' },
    { num: 7, img: '/assets/g5-adv-hk1/u8-dem7-notebooks-map.svg', q: '______ notebooks are new.', ans: ['These'], exp: 'Nhiều quyển vở ở gần → These.' },
    { num: 8, img: '/assets/g5-adv-hk1/u8-dem8-highlighters-map.svg', q: '______ highlighters are bright.', ans: ['Those'], exp: 'Nhiều bút dạ quang ở xa → Those.' },
    { num: 9, img: '/assets/g5-adv-hk1/u8-dem9-ruler-map.svg', q: '______ ruler is broken.', ans: ['That'], exp: '1 chiếc thước gãy ở xa → That.' },
    { num: 10, img: '/assets/g5-adv-hk1/u8-dem10-gluesticks-map.svg', q: '______ glue sticks are empty.', ans: ['These'], exp: 'Nhiều thỏi keo dán ở gần → These.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u8-g1-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.II · Ex.1',
      page: 104,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and complete the sentence with "this", "that", "these", or "those".',
      questionText: item.q,
      wordBank: item.num === 5 ? ['this', 'that', 'these', 'those'] : ['This', 'That', 'These', 'Those'],
      answers: item.ans,
      grammarPoint: 'Demonstratives: This / That / These / Those',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.II · Grammar · Ex.2 (10 MCQ in/on/at)
  ...[
    { num: 1, q: 'My keys are ______ the room on the desk.', ans: 0, exp: 'Ở bên trong phòng (không gian kín) → in the room.' },
    { num: 2, q: 'She prefers travelling ______ a car rather than taking the bus.', ans: 0, exp: 'Đi bằng ô tô/taxi dùng giới từ "in" (in a car).' },
    { num: 3, q: "The restaurant we're meeting ______ is on Nguyen Hue Street.", ans: 2, exp: 'Gặp nhau tại một địa điểm cụ thể (nhà hàng) → meet at.' },
    { num: 4, q: 'The book I need is ______ the top shelf in the library.', ans: 1, exp: 'Trên bề mặt giá sách → on the top shelf.' },
    { num: 5, q: "We'll meet ______ the station to catch the train.", ans: 2, exp: 'Tại nhà ga (địa điểm cụ thể) → at the station.' },
    { num: 6, q: 'The conference is at the convention centre ______ the east wing.', ans: 0, exp: 'Ở trong khu cánh Đông → in the east wing.' },
    { num: 7, q: 'The painting ______ the wall in the living room is beautiful.', ans: 1, exp: 'Treo trên bề mặt bức tường → on the wall.' },
    { num: 8, q: "He's waiting for you at the cinema ______ the left side.", ans: 1, exp: 'Ở phía bên trái → on the left side.' },
    { num: 9, q: 'The event will take place at the hotel ______ the conference room.', ans: 0, exp: 'Bên trong phòng hội nghị → in the conference room.' },
    { num: 10, q: 'The vase ______ the table in the dining room is an antique.', ans: 1, exp: 'Đặt trên bề mặt bàn → on the table.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u8-g2-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.II · Ex.2',
      page: 104,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct preposition of place (in, on, or at).',
      questionText: item.q,
      options: ['in', 'on', 'at'],
      correctIndex: item.ans,
      grammarPoint: 'Prepositions of Place (in / on / at)',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.II · Grammar · Ex.3 (10 Possessive case WordForm)
  ...[
    { num: 1, q: 'This is ______ laptop.', base: 'Mary', ans: ["Mary's"], exp: 'Danh từ riêng số ít thêm \'s → Mary\'s.' },
    { num: 2, q: 'The ______ playground is newly built.', base: 'children', ans: ["children's"], exp: 'Số nhiều bất quy tắc không tận cùng "s" thêm \'s → children\'s.' },
    { num: 3, q: '______ pets are different; Tom has a cat, and Susan has a dog.', base: 'Tom and Susan', ans: ["Tom's and Susan's"], exp: 'Sở hữu riêng biệt (mỗi người nuôi thú cưng khác nhau) → thêm \'s vào cả 2 tên: Tom\'s and Susan\'s.' },
    { num: 4, q: 'The ______ lounge is on the second floor.', base: 'teachers', ans: ["teachers'"], exp: 'Danh từ số nhiều tận cùng "s" chỉ thêm dấu nháy đơn → teachers\'.' },
    { num: 5, q: '______ book is on the table.', base: 'Emma', ans: ["Emma's"], exp: 'Danh từ số ít → Emma\'s.' },
    { num: 6, q: 'The ______ soccer game was exciting.', base: 'boys', ans: ["boys'"], exp: 'Số nhiều tận cùng "s" → boys\'.' },
    { num: 7, q: '______ car is parked outside.', base: 'Jack and Emily', ans: ["Jack and Emily's"], exp: 'Cùng sở hữu chung 1 chiếc ô tô → chỉ thêm \'s ở tên cuối: Jack and Emily\'s.' },
    { num: 8, q: 'The ______ restroom is to the left.', base: 'men', ans: ["men's"], exp: 'Số nhiều bất quy tắc không có "s" → men\'s.' },
    { num: 9, q: '______ rooms are on different floors.', base: 'Rachel and Mike', ans: ["Rachel's and Mike's"], exp: 'Hai phòng riêng ở các tầng khác nhau → Rachel\'s and Mike\'s.' },
    { num: 10, q: 'The ______ tail wagged happily.', base: 'dog', ans: ["dog's"], exp: 'Danh từ số ít → dog\'s.' },
  ].map((item) =>
    wbWordForm({
      id: `g5-adv1-u8-g3-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.II · Ex.3',
      page: 105,
      num: item.num,
      sourceDocument: SRC,
      instruction: "Fill in the blank with the correct possessive form ('s or s').",
      questionText: item.q,
      baseWord: item.base,
      answers: item.ans,
      grammarPoint: "Possessive Case ('s / s')",
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.II · Grammar · Ex.4 (10 Error Correction)
  ...[
    { num: 1, sent: 'The picture hangs on the fireplace.', wrong: 'on', repl: ['above'], corr: 'The picture hangs above the fireplace.', exp: 'Tranh treo ở phía trên lò sưởi (không chạm lên lò sưởi) → "above".' },
    { num: 2, sent: 'This is a beautiful gardens.', wrong: 'gardens', repl: ['garden'], corr: 'This is a beautiful garden.', exp: 'Có mạo từ "a" → danh từ phải ở dạng số ít "garden".' },
    { num: 3, sent: 'There is a bench in front for the house.', wrong: 'for', repl: ['of'], corr: 'There is a bench in front of the house.', exp: 'Cụm giới từ cố định "in front of" (ở phía trước).' },
    { num: 4, sent: "The teachers' meeting are scheduled for tomorrow.", wrong: 'are', repl: ['is'], corr: "The teachers' meeting is scheduled for tomorrow.", exp: 'Chủ ngữ chính là "meeting" (số ít) → dùng "is".' },
    { num: 5, sent: "Mike's and Anna's house is very cosy.", wrong: "Mike's", repl: ['Mike'], corr: "Mike and Anna's house is very cosy.", exp: 'Sở hữu chung 1 ngôi nhà (house số ít) → chỉ thêm \'s vào người thứ hai: "Mike and Anna\'s".' },
    { num: 6, sent: 'She is waiting in the bus stop.', wrong: 'in', repl: ['at'], corr: 'She is waiting at the bus stop.', exp: 'Tại điểm dừng xe buýt dùng giới từ "at" (at the bus stop).' },
    { num: 7, sent: 'The cookies are on the jar.', wrong: 'on', repl: ['in'], corr: 'The cookies are in the jar.', exp: 'Bánh quy nằm ở bên trong cái lọ → "in the jar".' },
    { num: 8, sent: "Ben's and Lisa desks are in separate rooms.", wrong: 'Lisa', repl: ["Lisa's"], corr: "Ben's and Lisa's desks are in separate rooms.", exp: 'Hai chiếc bàn riêng ở hai phòng khác nhau → cả 2 tên đều có \'s: "Ben\'s and Lisa\'s".' },
    { num: 9, sent: 'My favourite subject are English and maths.', wrong: 'subject', repl: ['subjects'], corr: 'My favourite subjects are English and maths.', exp: 'Động từ "are" và có 2 môn học → danh từ số nhiều "subjects".' },
    { num: 10, sent: 'That flowers are beautiful.', wrong: 'That', repl: ['Those'], corr: 'Those flowers are beautiful.', exp: '"flowers" số nhiều ở xa → dùng "Those".' },
  ].map((item) =>
    wbError({
      id: `g5-adv1-u8-g4-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.II · Ex.4',
      page: 105,
      num: item.num,
      sourceDocument: SRC,
      sentence: item.sent,
      wrongToken: item.wrong,
      replacements: item.repl,
      correctedSentence: item.corr,
      grammarPoint: 'Error Correction – Prepositions & Possessives',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): I am (1) ______ Viet Nam.', opts: ['to', 'from', 'on', 'at'], ans: 1, exp: '"be from + quốc gia" = đến từ.' },
    { num: 2, q: 'Blank (2): We study in the (2) ______ class — class 5E!', opts: ['similar', 'other', 'different', 'same'], ans: 3, exp: 'Cụm "in the same class" = học cùng một lớp.' },
    { num: 3, q: 'Blank (3): Our primary school is (3) ______ the city.', opts: ['in', 'on', 'at', 'of'], ans: 0, exp: '"in the city" = ở trong thành phố.' },
    { num: 4, q: 'Blank (4): My (4) ______ subject at school is Physical Education.', opts: ['need', 'want', 'favourite', 'like'], ans: 2, exp: '"My favourite subject" = môn học yêu thích của tôi.' },
    { num: 5, q: "Blank (5): ...while Jane's is (5) ______.", opts: ['Vietnam', 'Vietnamese', 'Viet Nam', 'Viet Namese'], ans: 1, exp: 'Tên môn học Tiếng Việt là "Vietnamese".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u8-r1-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'reading',
      passageId: 'g5-adv1-u8-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.III · Ex.1',
      page: item.num <= 2 ? 105 : 106,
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

  // Unit 8 · Part 2.III · Reading · Ex.2 · Task 1 (ColumnSort — mentioned vs not mentioned)
  wbColumnSort({
    id: 'g5-adv1-u8-r2t1-1',
    unitId: 'g5-unit-8',
    part: 'reading',
    passageId: 'g5-adv1-u8-p2',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.III · Ex.2 (Task 1)',
    page: 106,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Read the passage carefully and sort each school object into "Mentioned in the passage" or "Not mentioned".',
    questionText: 'Which of these classroom objects are mentioned in the passage?',
    columns: [
      { id: 'mentioned', title: 'Mentioned in the passage', subtitle: 'Có nhắc tới trong bài đọc' },
      { id: 'not-mentioned', title: 'Not mentioned', subtitle: 'Không nhắc tới trong bài đọc' },
    ],
    items: [
      { text: 'globe', correctColumnId: 'mentioned', imageAsset: '/assets/g5-adv-hk1/u8-globe.svg' },
      { text: 'glue stick', correctColumnId: 'mentioned', imageAsset: '/assets/g5-adv-hk1/u8-glue-stick.svg' },
      { text: 'highlighter', correctColumnId: 'mentioned', imageAsset: '/assets/g5-adv-hk1/u8-highlighter.svg' },
      { text: 'ruler', correctColumnId: 'mentioned' },
      { text: 'school bag', correctColumnId: 'mentioned' },
      { text: 'board', correctColumnId: 'mentioned' },
      { text: 'pencil case', correctColumnId: 'not-mentioned' },
      { text: 'pencil sharpener', correctColumnId: 'not-mentioned', imageAsset: '/assets/g5-adv-hk1/u8-pencil-sharpener.svg' },
      { text: 'pen', correctColumnId: 'not-mentioned' },
      { text: 'computer', correctColumnId: 'not-mentioned' },
      { text: 'chair', correctColumnId: 'not-mentioned' },
      { text: 'eraser', correctColumnId: 'not-mentioned' },
      { text: 'notebook', correctColumnId: 'not-mentioned', imageAsset: '/assets/g5-adv-hk1/u8-notebook.svg' },
    ],
    grammarPoint: 'Reading Scanning – Identifying Mentioned Items',
    explanationVi: 'Các đồ vật được nhắc tới trong bài gồm: board, globe, school bag, glue stick, highlighter và ruler (6 đồ vật).',
  }),

  // Unit 8 · Part 2.III · Reading · Ex.2 · Task 2 (5 True/False)
  ...[
    { num: 1, stmt: 'There is a big board at the front of the classroom.', isTrue: true, exp: 'Đúng: "Right at the front of the room, there is a big board."' },
    { num: 2, stmt: 'Students have their own desks in the classroom.', isTrue: true, exp: 'Đúng: "Every pupil has their own desk."' },
    { num: 3, stmt: 'The classroom walls have pictures and drawings.', isTrue: true, exp: 'Đúng: "Our classroom walls are decorated with colourful pictures and drawings."' },
    { num: 4, stmt: 'Students use highlighters to draw straight lines.', isTrue: false, exp: 'Sai: Học sinh dùng thước kẻ (ruler) để kẻ đường thẳng, còn bút dạ quang (highlighter) để đánh dấu ý chính.' },
    { num: 5, stmt: "There is a globe on the teacher's desk.", isTrue: true, exp: 'Đúng: "Sitting on the teacher\'s desk is a globe."' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u8-r2t2-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'reading',
      passageId: 'g5-adv1-u8-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.III · Ex.2 (Task 2)',
      page: 106,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and decide whether each statement is True (T) or False (F).',
      statement: item.stmt,
      isTrue: item.isTrue,
      grammarPoint: 'Reading True/False',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.III · Reading · Ex.3 (5 Q&A)
  ...[
    { num: 1, q: "How many students are in Martha's class?", ans: ["There are 24 students in Martha's class.", 'There are twenty-four students in her class.', 'There are 24 students.', '24 students.', '24'], exp: 'Bài đọc nêu: "There are twenty-four pupils in my class: fourteen girls and ten boys."' },
    { num: 2, q: 'What colour are the chairs in the classroom?', ans: ['The chairs are blue.', 'They are blue.', 'Blue.'], exp: 'Bài đọc nêu: "All the desks are green and all the chairs are blue."' },
    { num: 3, q: 'What does Martha have in her pencil case?', ans: ['She has a red sharpener, two pencils, a rubber, three markers, glue, and a purple pen.', 'A red sharpener, two pencils, a rubber, three markers, glue, and a purple pen.'], exp: 'Trong hộp bút của Martha có: a red sharpener, two pencils, a rubber, three markers, glue, and a purple pen.' },
    { num: 4, q: 'How does Martha go to school?', ans: ['She goes to school by bus.', 'Martha goes to school by bus.', 'By bus.'], exp: 'Bài đọc nêu: "I travel to school by bus with my best friend, Tina."' },
    { num: 5, q: 'Why do Martha and Tina like their school?', ans: ['Because there are three playgrounds, two computer rooms, a large gym, and a wonderful music room.', 'Because it has three playgrounds, two computer rooms, a large gym, and a wonderful music room with many musical instruments.'], exp: 'Hai bạn yêu trường vì có 3 sân chơi, 2 phòng máy tính, 1 phòng gym lớn và phòng âm nhạc tuyệt vời.' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u8-r3-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'reading',
      passageId: 'g5-adv1-u8-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.III · Ex.3',
      page: 107,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and answer the question.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Reading Q&A',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.IV · Writing · Ex.1 (5 WordReorder)
  ...[
    { num: 1, tokens: ['Our', 'is', 'and', 'big', 'bright', 'classroom.'], ans: ['Our classroom is big and bright.', 'Our classroom is bright and big.'], exp: '"Our classroom is big and bright."' },
    { num: 2, tokens: ['drawer', 'Each', 'has', 'books', 'a', 'for', 'desk.'], ans: ['Each desk has a drawer for books.'], exp: '"Each desk has a drawer for books." (Mỗi chiếc bàn có một ngăn kéo đựng sách.)' },
    { num: 3, tokens: ['There', 'a', 'reading', 'is', 'area', 'with', 'books', 'small.'], ans: ['There is a small reading area with books.'], exp: '"There is a small reading area with books."' },
    { num: 4, tokens: ['The', 'have', 'colourful', 'walls', 'charts', 'maps', 'and.'], ans: ['The walls have colourful charts and maps.', 'The walls have colourful maps and charts.'], exp: '"The walls have colourful charts and maps."' },
    { num: 5, tokens: ['We', 'a', 'the', 'have', 'whiteboard', 'the', 'at', 'of', 'front', 'room.'], ans: ['We have a whiteboard at the front of the room.'], exp: '"We have a whiteboard at the front of the room."' },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u8-w1-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.IV · Ex.1',
      page: item.num <= 3 ? 107 : 108,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Reorder the words to make a complete sentence.',
      tokens: item.tokens,
      answers: item.ans,
      grammarPoint: 'Describing a Classroom',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.IV · Writing · Ex.2 (5 Why/Because Q&A via wbMultiBlank)
  ...[
    { num: 1, cues: 'Why / he / like / music? – Because / he / want / be / singer.', qAns: ['Why does he like music?'], aAns: ['Because he wants to be a singer.'], exp: 'Why does he like music? — Because he wants to be a singer.' },
    { num: 2, cues: 'Why / you / like / maths? – Because / I / want / be / maths teacher.', qAns: ['Why do you like maths?'], aAns: ['Because I want to be a maths teacher.'], exp: 'Why do you like maths? — Because I want to be a maths teacher.' },
    { num: 3, cues: 'Why / she / like / science? – Because / she / want / be / scientist.', qAns: ['Why does she like science?'], aAns: ['Because she wants to be a scientist.'], exp: 'Why does she like science? — Because she wants to be a scientist.' },
    { num: 4, cues: 'Why / you / like / IT? – Because / I / want / be / IT teacher.', qAns: ['Why do you like IT?'], aAns: ['Because I want to be an IT teacher.'], exp: 'IT bắt đầu bằng âm nguyên âm /aɪ/ → dùng mạo từ "an" (an IT teacher).' },
    { num: 5, cues: 'Why / she / like / art? – Because / she / want / be / painter.', qAns: ['Why does she like art?'], aAns: ['Because she wants to be a painter.'], exp: 'Why does she like art? — Because she wants to be a painter.' },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u8-w2-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.IV · Ex.2',
      page: 108,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete "Why...?" question and "Because..." answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Why do/does + S + like ...? – Because ... want(s) to be a/an ...',
      explanationVi: item.exp,
    })
  ),

  // Unit 8 · Part 2.IV · Writing · Ex.3 (5 Where/It is/They are Q&A via wbMultiBlank)
  ...[
    { num: 1, cues: 'Where / your notebooks? – be / in the drawers.', qAns: ['Where are your notebooks?'], aAns: ['They are in the drawers.', "They're in the drawers."], exp: '"notebooks" số nhiều → Where are ...? / They are in the drawers.' },
    { num: 2, cues: 'Where / your pen? – be / in the pencil case.', qAns: ['Where is your pen?', "Where's your pen?"], aAns: ['It is in the pencil case.', "It's in the pencil case."], exp: '"pen" số ít → Where is ...? / It is in the pencil case.' },
    { num: 3, cues: 'Where / your crayons? – be / in my bag.', qAns: ['Where are your crayons?'], aAns: ['They are in my bag.', "They're in my bag."], exp: '"crayons" số nhiều → Where are ...? / They are in my bag.' },
    { num: 4, cues: 'Where / your glue stick? – be / next to the globe.', qAns: ['Where is your glue stick?', "Where's your glue stick?"], aAns: ['It is next to the globe.', "It's next to the globe."], exp: '"glue stick" số ít → Where is ...? / It is next to the globe.' },
    { num: 5, cues: 'Where / your ruler? – be / under the textbook.', qAns: ['Where is your ruler?', "Where's your ruler?"], aAns: ['It is under the textbook.', "It's under the textbook."], exp: '"ruler" số ít → Where is ...? / It is under the textbook.' },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u8-w3-${item.num}`,
      unitId: 'g5-unit-8',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 8 · Part 2.IV · Ex.3',
      page: 109,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete "Where is/are...?" question and answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Asking & Answering Object Locations',
      explanationVi: item.exp,
    })
  ),
];

export const G5_ADV_HK1_U7_U8_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
