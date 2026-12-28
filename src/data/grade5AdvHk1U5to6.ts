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
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_ADV_HK1_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  // Unit 5 Passages
  wbPassage({
    id: 'g5-adv1-u5-p1',
    title: 'Unit 5 (Bổ trợ & Nâng cao) – Reading Ex.1: My Friend Amy',
    page: 69,
    sourceDocument: SRC,
    imageAsset: 'wb-music',
    content:
      'Let me tell you about my best friend, Amy. She is very musical and can play (1) ______ piano wonderfully. She goes to her music class (2) ______ Mondays. Amy also loves staying active and playing sports. She is a strong swimmer, (3) ______ she cannot roller skate yet. Every weekend, she usually (4) ______ swimming with her close friend at the community pool. In the future, she wants (5) ______ a professional swimmer because sports help her stay healthy and energetic.',
  }),
  wbPassage({
    id: 'g5-adv1-u5-p2',
    title: 'Unit 5 (Bổ trợ & Nâng cao) – Reading Ex.2: Job Descriptions',
    page: 69,
    sourceDocument: SRC,
    imageAsset: 'wb-teacher',
    content:
      'Read the five job descriptions below and match each job with the correct description:\n• A: Guides pupils to discover new knowledge, explains school lessons clearly, sets practice work, and supports them in subjects like maths, science, and English.\n• B: Prepares tasty dishes in a restaurant kitchen by planning menus, selecting fresh ingredients, and cooking meals for guests.\n• C: Responds quickly to emergencies to put out fires and rescue people from danger using fire engines and special safety tools.\n• D: Looks after gardens and green parks by watering flowers, trimming hedges, and keeping plants neat and colourful.\n• E: Uses creativity and skill to make paintings, sketches, and sculptures for people to admire.',
  }),
  wbPassage({
    id: 'g5-adv1-u5-p3',
    title: 'Unit 5 (Bổ trợ & Nâng cao) – Reading Ex.3: Teen Part-Time Jobs Board',
    page: 70,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'TEEN CLASSIFIEDS – PART-TIME JOBS:\n\n[A] Babysitter Needed\nWe are looking for a kind babysitter to care for our two young sons (ages 5 and 7) after school from 4 p.m. to 6 p.m., Monday to Friday. Pay: £40 per week. Contact Mary on 678345211.\n\n[B] Newspaper Round Before School\nEnergetic young helpers needed to deliver morning newspapers around Clanbrook village on Monday, Wednesday, and Friday mornings. The route takes 30 minutes and finishes before 8 a.m. You must own a bicycle. Ask at Clanbrook Post Office.\n\n[C] Holiday Job – City Museum Shop\nWould you like to earn extra money during the holiday? We need helpers who can speak a foreign language (French, Spanish, or German) to assist visitors in the City Museum gift shop from Tuesday to Saturday. Send your CV to citymuseum@shopjob.lkj.\n\n[D] Munchies Café – Part-Time Work\nWe need friendly breakfast and lunchtime helpers to work at our café on Saturdays only (8 a.m. – 4 p.m.). Drop in or phone Bella on 612398745 after 4 p.m.',
  }),

  // Unit 6 Passages
  wbPassage({
    id: 'g5-adv1-u6-p1',
    title: 'Unit 6 (Bổ trợ & Nâng cao) – Reading Ex.1: Our School Rooms',
    page: 81,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Our school rooms (1) ______ designed to help pupils study and collaborate happily. (2) ______ room is spacious and filled with natural sunlight from wide windows. Bright posters and clean whiteboards on the walls (3) ______ every lesson lively and engaging. Some desks are grouped for teamwork, while single desks give students quiet space to focus. (4) ______ furniture is modern and cosy, and every classroom has books, computers, and useful study supplies. This welcoming space helps pupils feel (5) ______ and enjoy learning every day.',
  }),
  wbPassage({
    id: 'g5-adv1-u6-p2',
    title: 'Unit 6 (Bổ trợ & Nâng cao) – Reading Ex.2: Lucas’s School Day',
    page: 81,
    sourceDocument: SRC,
    imageAsset: 'wb-art',
    content:
      'Lucas attends school every day of the week and has six different lessons each school day: English, art, science, mathematics, gym, and history. Every morning, his mother prepares a big backpack filled with his notebooks and lunch.\nHis first lesson is English, and he adores his English teacher. She tells Lucas that he is a fine pupil, which makes him happy because she thinks he is a good student.\nNext comes art, his favourite lesson of all. He loves drawing on paper with crayons and pencils, and sometimes uses a ruler.\nHis third class is science. Although Lucas finds science quite challenging, he enjoys doing group tasks with his classmate and close friend Kyle, who works together with him.\nAfter science, Lucas has a lunch break and always eats alongside Kyle. During lunch, the headmaster likes strolling around to chat with pupils and make sure everyone behaves well.\nThen comes mathematics (math). Kyle finds it hard to get high marks in math, but their teacher is patient and helpful. The fifth lesson is gym, where students exercise actively. History is the last class of the day; Lucas feels exhausted after gym and finds many history lessons quite dull, so it is hard for him to stay awake.',
  }),
  wbPassage({
    id: 'g5-adv1-u6-p3',
    title: 'Unit 6 (Bổ trợ & Nâng cao) – Reading Ex.3: Bao’s New School',
    page: 82,
    sourceDocument: SRC,
    imageAsset: 'wb-school',
    content:
      'Hello! I am Bao, and I want to introduce my new school. It is a large school located right in the city, with around eight hundred pupils. Not every student is Vietnamese — several of my classmates come from other countries.\nOur campus has three main buildings, and each building has four floors full of bright classrooms. We also have a library, a modern computer room, and a clean canteen. Outside, the playground is very spacious with tall shady trees, and there is a lovely flower garden too. Best of all, my classmates and I take swimming lessons in the swimming pool right next to the gym. I truly enjoy studying here.',
  }),
];

export const G5_ADV_HK1_U5_U6_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 5: MY FUTURE JOB (pp. 61–71)
  // =========================================================================

  // Unit 5 · Part 1 · Phonetics · Ex.1 (5 MCQ)
  ...[
    {
      num: 1,
      opts: ['decr[u]ea[/u]se', 'incr[u]ea[/u]se', 'h[u]ea[/u]rtbeat', 'rel[u]ea[/u]se'],
      ans: 2,
      exp: 'heartbeat (/ˈhɑːtbiːt/) có "ea" phát âm là /ɑː/, khác với decrease, increase, release (/iː/).',
    },
    {
      num: 2,
      opts: ['lis[u]t[/u]en', 'fas[u]t[/u]en', 'en[u]t[/u]er', 'sof[u]t[/u]en'],
      ans: 2,
      exp: 'enter (/ˈentə(r)/) phát âm rõ chữ "t" (/t/), còn listen, fasten, soften có "t" câm.',
    },
    {
      num: 3,
      opts: ['plum[u]b[/u]er', 'de[u]b[/u]t', 'com[u]b[/u]', '[u]b[/u]aby'],
      ans: 3,
      exp: 'baby (/ˈbeɪbi/) phát âm chữ "b" (/b/), còn plumber, debt, comb có "b" câm.',
    },
    {
      num: 4,
      opts: ['[u]o[/u]fficial', 'c[u]o[/u]llect', 'c[u]o[/u]llapse', 'c[u]o[/u]lony'],
      ans: 3,
      exp: 'colony (/ˈkɒləni/) có "o" phát âm là /ɒ/, khác với official, collect, collapse (/ə/).',
    },
    {
      num: 5,
      opts: ['f[u]oo[/u]tprint', 'sh[u]oo[/u]t', 'sm[u]oo[/u]th', 't[u]oo[/u]thache'],
      ans: 0,
      exp: 'footprint (/ˈfʊtprɪnt/) có "oo" phát âm ngắn /ʊ/, khác với shoot, smooth, toothache (/uː/).',
    },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-ph1-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 1 · Ex.1',
      page: 64,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word whose underlined part differs from the others in pronunciation.',
      questionText: 'Choose the word whose underlined part is pronounced differently.',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Phonetics – Pronunciation',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/pəˈmɪt/', ans: ['permit'], exp: '/pəˈmɪt/ = permit (v: cho phép — trọng âm âm tiết 2).' },
    { num: 2, ipa: '/ˈɪŋkriːs/', ans: ['increase'], exp: '/ˈɪŋkriːs/ = increase (n: sự tăng lên — trọng âm âm tiết 1).' },
    { num: 3, ipa: '/kənˈflɪkt/', ans: ['conflict'], exp: '/kənˈflɪkt/ = conflict (v: xung đột — trọng âm âm tiết 2).' },
    { num: 4, ipa: '/kənˈtest/', ans: ['contest'], exp: '/kənˈtest/ = contest (v: tranh tài — trọng âm âm tiết 2).' },
    { num: 5, ipa: '/ˈraɪtə(r)/', ans: ['writer'], exp: '/ˈraɪtə(r)/ = writer (nhà văn).' },
    { num: 6, ipa: '/məˈkænɪk/', ans: ['mechanic'], exp: '/məˈkænɪk/ = mechanic (thợ cơ khí).' },
    { num: 7, ipa: '/ˈfjuːtʃə(r)/', ans: ['future'], exp: '/ˈfjuːtʃə(r)/ = future (tương lai).' },
    { num: 8, ipa: '/ˈɑːtɪst/', ans: ['artist'], exp: '/ˈɑːtɪst/ = artist (hoạ sĩ).' },
    { num: 9, ipa: '/ˈdentɪst/', ans: ['dentist'], exp: '/ˈdentɪst/ = dentist (nha sĩ).' },
    { num: 10, ipa: '/ˈɡɑːdnə(r)/', ans: ['gardener'], exp: '/ˈɡɑːdnə(r)/ = gardener (người làm vườn).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u5-ph2-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 1 · Ex.2',
      page: item.num <= 2 ? 64 : 65,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'IPA & Dual-Stress Words (Noun vs Verb)',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.I · Vocabulary · Ex.1 (12 picture FillMissingLetters)
  ...[
    { num: 1, tpl: 'A_____', ans: 'ARTIST', img: '/assets/g5-adv-hk1/u5-artist.svg', exp: 'artist (hoạ sĩ).' },
    { num: 2, tpl: 'D______', ans: 'DENTIST', img: 'wb-dentist', exp: 'dentist (nha sĩ).' },
    { num: 3, tpl: 'F___ F______', ans: 'FIRE FIGHTER', img: 'wb-fireman', exp: 'firefighter / fire fighter (lính cứu hoả).' },
    { num: 4, tpl: 'G_______', ans: 'GARDENER', img: 'wb-gardener', exp: 'gardener (người làm vườn).' },
    { num: 5, tpl: 'M_______', ans: 'MECHANIC', img: '/assets/g5-adv-hk1/u5-mechanic.svg', exp: 'mechanic (thợ cơ khí).' },
    { num: 6, tpl: 'W_____', ans: 'WRITER', img: '/assets/g5-adv-hk1/u5-writer.svg', exp: 'writer (nhà văn).' },
    { num: 7, tpl: 'T____ C_______', ans: 'TEACH CHILDREN', img: 'wb-teacher', exp: 'teach children (dạy trẻ).' },
    { num: 8, tpl: 'R_____ T__ M_______', ans: 'REPAIR THE MACHINES', img: '/assets/g5-adv-hk1/u5-repair-machines.svg', exp: 'repair the machines (sửa chữa máy móc).' },
    { num: 9, tpl: 'R___ S______', ans: 'READ STORIES', img: 'wb-readbook', exp: 'read stories (đọc truyện).' },
    { num: 10, tpl: 'G___ F______', ans: 'GROW FLOWERS', img: '/assets/g5-adv-hk1/u5-grow-flowers.svg', exp: 'grow flowers (trồng hoa).' },
    { num: 11, tpl: 'J_________', ans: 'JOURNALIST', img: '/assets/g5-adv-hk1/u5-journalist.svg', exp: 'journalist (nhà báo).' },
    { num: 12, tpl: 'P____ T____', ans: 'PLANT TREES', img: '/assets/g5-adv-hk1/u5-plant-trees.svg', exp: 'plant trees (trồng cây).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u5-v1-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.I · Ex.1',
      page: item.num <= 9 ? 65 : 66,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the job or activity shown in the picture: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'Jobs & Future Activities Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.I · Vocabulary · Ex.2 (10 WordBank collocations)
  ...[
    { num: 1, q: '______ a survey', ans: ['do'], exp: 'do a survey = thực hiện một cuộc khảo sát.' },
    { num: 2, q: '______ flowers', ans: ['grow'], exp: 'grow flowers = trồng hoa.' },
    { num: 3, q: '______ stories', ans: ['read'], exp: 'read stories = đọc truyện.' },
    { num: 4, q: '______ in a team', ans: ['work'], exp: 'work in a team = làm việc trong một nhóm.' },
    { num: 5, q: '______ the machines', ans: ['repair'], exp: 'repair the machines = sửa chữa máy móc.' },
    { num: 6, q: '______ vegetables', ans: ['grow'], exp: 'grow vegetables = trồng rau củ.' },
    { num: 7, q: '______ books', ans: ['read'], exp: 'read books = đọc sách.' },
    { num: 8, q: '______ as a teacher', ans: ['work'], exp: 'work as a teacher = làm việc với tư cách giáo viên.' },
    { num: 9, q: '______ the shopping', ans: ['do'], exp: 'do the shopping = đi mua sắm.' },
    { num: 10, q: '______ the radio', ans: ['repair'], exp: 'repair the radio = sửa chiếc đài.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u5-v2-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.I · Ex.2',
      page: 66,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the right verb from the word bank to complete the phrase.',
      questionText: item.q,
      wordBank: ['do', 'grow', 'read', 'work', 'repair'],
      answers: item.ans,
      grammarPoint: 'Verb–Noun Collocations',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u5-v3-1',
    unitId: 'g5-unit-5',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.I · Ex.3',
    page: 66,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word or phrase on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 5 words and phrases with their definitions.',
    pairs: [
      { leftText: '1. Survey', rightLetter: 'C', rightText: 'A way to ask people questions to gather information.' },
      { leftText: '2. Future', rightLetter: 'F', rightText: 'The time that will come after now.' },
      { leftText: '3. Interesting', rightLetter: 'I', rightText: 'Something that grabs your attention.' },
      { leftText: '4. Put out', rightLetter: 'A', rightText: 'To stop a fire or release something.' },
      { leftText: '5. Job fair', rightLetter: 'E', rightText: 'An event where people look for jobs and companies look for employees.' },
      { leftText: '6. Sports', rightLetter: 'B', rightText: 'Games or activities involving physical effort and skill.' },
      { leftText: '7. Teach', rightLetter: 'H', rightText: 'To help someone learn something.' },
      { leftText: '8. Care', rightLetter: 'D', rightText: 'To look after someone or something.' },
      { leftText: '9. Story', rightLetter: 'J', rightText: 'A tale about events, real or imagined.' },
      { leftText: '10. Skip', rightLetter: 'G', rightText: 'To move with small jumps or to leave something out.' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-C, 2-F, 3-I, 4-A, 5-E, 6-B, 7-H, 8-D, 9-J, 10-G.',
  }),

  // Unit 5 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['in', 'on', 'during', 'under'], ans: 2, exp: 'during chỉ thời gian (trong suốt), còn in/on/under là giới từ chỉ vị trí.' },
    { num: 2, opts: ['ride', 'skate', 'fly', 'machine'], ans: 3, exp: 'machine là danh từ (máy móc), còn ride/skate/fly là động từ.' },
    { num: 3, opts: ['gardener', 'dentist', 'cooker', 'teacher'], ans: 2, exp: 'cooker là đồ vật (nồi cơm/bếp nấu), còn gardener/dentist/teacher là nghề nghiệp.' },
    { num: 4, opts: ['wash', 'housework', 'cook', 'clean'], ans: 1, exp: 'housework là danh từ (việc nhà), còn wash/cook/clean là động từ.' },
    { num: 5, opts: ['children', 'future', 'people', 'women'], ans: 1, exp: 'future là danh từ chỉ thời gian, còn children/people/women là danh từ số nhiều chỉ người.' },
    { num: 6, opts: ['bike', 'ride', 'car', 'horse'], ans: 1, exp: 'ride là động từ (lái/cưỡi), còn bike/car/horse là danh từ.' },
    { num: 7, opts: ['draw', 'paint', 'write', 'hand'], ans: 3, exp: 'hand là danh từ (bàn tay), còn draw/paint/write là động từ.' },
    { num: 8, opts: ['report', 'take', 'teach', 'team'], ans: 3, exp: 'team là danh từ (đội/nhóm), còn report/take/teach là động từ.' },
    { num: 9, opts: ['guitar', 'music', 'piano', 'violin'], ans: 1, exp: 'music là âm nhạc nói chung, còn guitar/piano/violin là nhạc cụ.' },
    { num: 10, opts: ['he', 'they', 'she', 'him'], ans: 3, exp: 'him là đại từ tân ngữ, còn he/they/she là đại từ chủ ngữ.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-v4-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.I · Ex.4',
      page: 67,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the odd one out.',
      questionText: 'Which word does NOT belong to the same group as the others?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Classification (Odd One Out)',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.II · Grammar · Ex.1 (10 fill This / That)
  ...[
    { num: 1, q: '______ pencil in my hand is yellow.', ans: ['This'], exp: '"in my hand" (ở gần) + danh từ số ít → This.' },
    { num: 2, q: '______ bird over there is flying high.', ans: ['That'], exp: '"over there" (ở xa) + danh từ số ít → That.' },
    { num: 3, q: '______ book on the table is mine.', ans: ['This'], exp: 'Quyển sách ở gần trên bàn → This.' },
    { num: 4, q: '______ tree in the distance is tall.', ans: ['That'], exp: '"in the distance" (ở đằng xa) → That.' },
    { num: 5, q: '______ person next to me is my friend.', ans: ['This'], exp: '"next to me" (ngay bên cạnh tôi) → This.' },
    { num: 6, q: '______ car across the street is red.', ans: ['That'], exp: '"across the street" (bên kia đường, ở xa) → That.' },
    { num: 7, q: '______ mountain far away looks big.', ans: ['That'], exp: '"far away" (ở rất xa) → That.' },
    { num: 8, q: '______ apple in my hand is sweet.', ans: ['This'], exp: '"in my hand" (trên tay tôi, ở gần) → This.' },
    { num: 9, q: '______ dog over there is barking loudly.', ans: ['That'], exp: '"over there" (ở đằng kia) → That.' },
    { num: 10, q: '______ hat on my head is new.', ans: ['This'], exp: '"on my head" (trên đầu tôi, ở gần) → This.' },
  ].map((item) =>
    wbWordBank({
      id: `g5-adv1-u5-g1-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.II · Ex.1',
      page: 67,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with "This" or "That".',
      questionText: item.q,
      wordBank: ['This', 'That'],
      answers: item.ans,
      grammarPoint: 'Demonstratives: This vs That',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.II · Grammar · Ex.2 (10 picture MCQ This/That/These/Those)
  ...[
    { num: 1, img: '/assets/g5-adv-hk1/u5-dem1-tomatoes-map.svg', ans: 2, q: 'Look at the pointing hand and the tomatoes. Choose the correct demonstrative.', exp: 'Nhiều quả cà chua ở gần (bàn tay ở gần) → These.' },
    { num: 2, img: '/assets/g5-adv-hk1/u5-dem2-ruler-map.svg', ans: 0, q: 'Look at the pointing hand and the ruler. Choose the correct demonstrative.', exp: 'Một chiếc thước kẻ ở gần → This.' },
    { num: 3, img: '/assets/g5-adv-hk1/u5-dem3-orange-map.svg', ans: 1, q: 'Look at the pointing hand and the orange. Choose the correct demonstrative.', exp: 'Một quả cam ở xa (mũi tên/bàn tay chỉ xa) → That.' },
    { num: 4, img: '/assets/g5-adv-hk1/u5-dem4-keys-map.svg', ans: 3, q: 'Look at the pointing hand and the keys. Choose the correct demonstrative.', exp: 'Nhiều chiếc chìa khoá ở xa → Those.' },
    { num: 5, img: '/assets/g5-adv-hk1/u5-dem5-mouse-map.svg', ans: 1, q: 'Look at the pointing hand and the mouse. Choose the correct demonstrative.', exp: 'Một con chuột ở xa → That.' },
    { num: 6, img: '/assets/g5-adv-hk1/u5-dem6-backpacks-map.svg', ans: 2, q: 'Look at the pointing hand and the backpacks. Choose the correct demonstrative.', exp: 'Hai chiếc ba lô ở gần → These.' },
    { num: 7, img: '/assets/g5-adv-hk1/u5-dem7-racket-map.svg', ans: 0, q: 'Look at the pointing hand and the tennis racket. Choose the correct demonstrative.', exp: 'Một chiếc vợt tennis ở gần → This.' },
    { num: 8, img: '/assets/g5-adv-hk1/u5-dem8-balls-map.svg', ans: 3, q: 'Look at the pointing hand and the balls. Choose the correct demonstrative.', exp: 'Nhiều quả bóng ở xa → Those.' },
    { num: 9, img: '/assets/g5-adv-hk1/u5-dem9-tshirt-map.svg', ans: 1, q: 'Look at the pointing hand and the T-shirt. Choose the correct demonstrative.', exp: 'Một chiếc áo phông ở xa → That.' },
    { num: 10, img: '/assets/g5-adv-hk1/u5-dem10-trees-map.svg', ans: 2, q: 'Look at the pointing hand and the trees. Choose the correct demonstrative.', exp: 'Nhiều cái cây ở gần → These.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-g2-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.II · Ex.2',
      page: item.num <= 2 ? 67 : 68,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and choose This, That, These, or Those.',
      questionText: item.q,
      options: ['This', 'That', 'These', 'Those'],
      correctIndex: item.ans,
      grammarPoint: 'Demonstratives: This / That / These / Those',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.II · Grammar · Ex.3 (5 fill ONE word)
  ...[
    { num: 1, q: 'What would you like ______ do in the future?', ans: ['to'], exp: 'Cấu trúc "would like to + V" → điền "to".' },
    { num: 2, q: 'Why would you like to be ______ teacher?', ans: ['a'], exp: 'Trước danh từ nghề nghiệp số ít "teacher" → mạo từ "a".' },
    { num: 3, q: 'Would you ______ to be a pilot?', ans: ['like'], exp: 'Cấu trúc câu hỏi "Would you like to be a ...?" → điền "like".' },
    { num: 4, q: '______ is his bike over there.', ans: ['That'], exp: '"over there" (ở xa) + "is his bike" (số ít) → That.' },
    { num: 5, q: 'She likes ______ swim.', ans: ['to'], exp: 'Cấu trúc "like + to V" → điền "to".' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u5-g3-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.II · Ex.3',
      page: 68,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in each blank with ONE suitable word.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Future Job Structures & Demonstratives',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.II · Grammar · Ex.4 (10 2-option MCQ demonstratives)
  ...[
    { num: 1, q: '______ is my favourite mug.', opts: ['This', 'Those'], ans: 0, exp: '"is" và "mug" là số ít → This.' },
    { num: 2, q: '______ car belongs to my neighbour.', opts: ['That', 'These'], ans: 0, exp: '"car" số ít và "belongs" → That.' },
    { num: 3, q: '______ apples are fresh and juicy.', opts: ['These', 'This'], ans: 0, exp: '"apples" số nhiều → These.' },
    { num: 4, q: '______ shoes are on sale.', opts: ['This', 'Those'], ans: 1, exp: '"shoes" số nhiều → Those.' },
    { num: 5, q: '______ is the book I was telling you about.', opts: ['This', 'Those'], ans: 0, exp: '"is the book" số ít → This.' },
    { num: 6, q: '______ building is the tallest in our town.', opts: ['That', 'These'], ans: 0, exp: '"building is" số ít → That.' },
    { num: 7, q: '______ flowers smell wonderful.', opts: ['These', 'That'], ans: 0, exp: '"flowers" số nhiều → These.' },
    { num: 8, q: '______ mountains are beautiful in the sunset.', opts: ['Those', 'This'], ans: 0, exp: '"mountains" số nhiều → Those.' },
    { num: 9, q: '______ picture was taken last summer.', opts: ['This', 'Those'], ans: 0, exp: '"picture was" số ít → This.' },
    { num: 10, q: '______ cookies were baked by my grandmother.', opts: ['This', 'Those'], ans: 1, exp: '"cookies were" số nhiều → Those.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-g4-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.II · Ex.4',
      page: item.num <= 4 ? 68 : 69,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct demonstrative to complete the sentence.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Demonstratives Agreement (Singular vs Plural)',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): She is very musical and can play (1) ______ piano wonderfully.', opts: ['x (no article)', 'an', 'a', 'the'], ans: 3, exp: 'Trước tên nhạc cụ đi với động từ "play" luôn dùng "the" (play the piano).' },
    { num: 2, q: 'Blank (2): She goes to her music class (2) ______ Mondays.', opts: ['at', 'on', 'in', 'every'], ans: 1, exp: 'Trước thứ trong tuần số nhiều (Mondays) dùng giới từ "on".' },
    { num: 3, q: 'Blank (3): She is a strong swimmer, (3) ______ she cannot roller skate yet.', opts: ['and', 'so', 'but', 'or'], ans: 2, exp: 'Hai vế đối lập (biết bơi >< chưa biết trượt patin) → dùng "but".' },
    { num: 4, q: 'Blank (4): Every weekend, she usually (4) ______ swimming with her close friend.', opts: ['drives', 'goes', 'does', 'plays'], ans: 1, exp: 'Cụm từ cố định "go swimming"; chủ ngữ "she" → "goes".' },
    { num: 5, q: 'Blank (5): In the future, she wants (5) ______ a professional swimmer.', opts: ['to become', 'become', 'becomes', 'will become'], ans: 0, exp: 'Cấu trúc "want + to V" → "wants to become".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-r1-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      passageId: 'g5-adv1-u5-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.III · Ex.1',
      page: 69,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the passage and choose the correct word for each blank.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Reading Cloze',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.III · Reading · Ex.2 (5-pair Job Matching)
  wbMatch({
    id: 'g5-adv1-u5-r2-1',
    unitId: 'g5-unit-5',
    part: 'reading',
    passageId: 'g5-adv1-u5-p2',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.III · Ex.2',
    page: 69,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Read the job descriptions and match each job with its correct description.',
    questionText: 'Match the 5 jobs (Artist, Chef, Firefighter, Teacher, Gardener) with their descriptions.',
    pairs: [
      { leftText: '1. Artist', rightLetter: 'E', rightText: 'Creates paintings, sketches, and sculptures using creativity.' },
      { leftText: '2. Chef', rightLetter: 'B', rightText: 'Plans menus and cooks tasty meals in a restaurant kitchen.' },
      { leftText: '3. Firefighter', rightLetter: 'C', rightText: 'Puts out fires and rescues people from danger.' },
      { leftText: '4. Teacher', rightLetter: 'A', rightText: 'Explains lessons and helps pupils learn school subjects.' },
      { leftText: '5. Gardener', rightLetter: 'D', rightText: 'Waters flowers, trims hedges, and cares for plants.' },
    ],
    grammarPoint: 'Reading Job Descriptions',
    explanationVi: '1-E (Artist), 2-B (Chef), 3-C (Firefighter), 4-A (Teacher), 5-D (Gardener).',
  }),

  // Unit 5 · Part 2.III · Reading · Ex.3 (5 MCQ Teen Classifieds)
  ...[
    { num: 1, q: 'In which job do you have to take care of two children?', ans: 0, exp: 'Mục A (Babysitter Needed) tuyển người trông 2 bé trai 5 tuổi và 7 tuổi.' },
    { num: 2, q: 'In which job do you work on all five weekdays (Monday to Friday)?', ans: 0, exp: 'Mục A (Babysitter Needed) làm từ Thứ Hai đến Thứ Sáu (Monday to Friday).' },
    { num: 3, q: 'In which job do you need to have your own bike?', ans: 1, exp: 'Mục B (Newspaper Round) yêu cầu phải có xe đạp riêng ("You must own a bicycle").' },
    { num: 4, q: 'In which job do you need to know how to speak a foreign language?', ans: 2, exp: 'Mục C (City Museum Shop) cần người nói tiếng Pháp, Tây Ban Nha hoặc Đức.' },
    { num: 5, q: 'In which job do you only work one day per week?', ans: 3, exp: 'Mục D (Munchies Café) chỉ làm duy nhất Thứ Bảy ("on Saturdays only").' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u5-r3-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      passageId: 'g5-adv1-u5-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.III · Ex.3',
      page: 70,
      num: item.num,
      sourceDocument: SRC,
      questionType: 'ReadingComprehension',
      instruction: 'Read the four job notices (A, B, C, D) and choose the correct answer.',
      questionText: item.q,
      options: [
        'A – Babysitter Needed',
        'B – Newspaper Round Before School',
        'C – Holiday Job (City Museum Shop)',
        'D – Munchies Café',
      ],
      correctIndex: item.ans,
      grammarPoint: 'Reading Job Advertisements',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.IV · Writing · Ex.1 (5 WordReorder)
  ...[
    {
      num: 1,
      tokens: ['would', 'What', 'you', 'to', 'like', 'do', 'the', 'in', 'future?'],
      ans: ['What would you like to do in the future?'],
      exp: 'Câu hỏi nghề nghiệp tương lai: "What would you like to do in the future?"',
    },
    {
      num: 2,
      tokens: ['I', 'Because', 'would', 'students', 'to', 'like', 'inspire.'],
      ans: ['Because I would like to inspire students.'],
      exp: 'Trả lời lý do: "Because I would like to inspire students."',
    },
    {
      num: 3,
      tokens: ['Would', 'like', 'you', 'to', 'an', 'be', 'artist?'],
      ans: ['Would you like to be an artist?'],
      exp: 'Câu hỏi Yes/No với "Would you like to be...": "Would you like to be an artist?"',
    },
    {
      num: 4,
      tokens: ['Why', 'you', 'like', 'be', 'to', 'a', 'would', 'writer?'],
      ans: ['Why would you like to be a writer?'],
      exp: 'Câu hỏi lý do: "Why would you like to be a writer?"',
    },
    {
      num: 5,
      tokens: ['would', 'Why', 'you', 'to', 'like', 'be', 'teacher', 'a?'],
      ans: ['Why would you like to be a teacher?'],
      exp: 'Câu hỏi lý do: "Why would you like to be a teacher?"',
    },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u5-w1-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.IV · Ex.1',
      page: 70,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Reorder the words to make a complete sentence.',
      tokens: item.tokens,
      answers: item.ans,
      grammarPoint: 'Future Job Sentence Order',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.IV · Writing · Ex.2 (10 Change into plural)
  ...[
    { num: 1, q: 'This is a cat.', ans: ['These are cats.'], exp: 'This → These, is → are, a cat → cats.' },
    { num: 2, q: 'That is a dog.', ans: ['Those are dogs.'], exp: 'That → Those, is → are, a dog → dogs.' },
    { num: 3, q: 'This apple is red.', ans: ['These apples are red.'], exp: 'This apple is → These apples are.' },
    { num: 4, q: 'That tree is tall.', ans: ['Those trees are tall.'], exp: 'That tree is → Those trees are.' },
    { num: 5, q: 'This chair is comfortable.', ans: ['These chairs are comfortable.'], exp: 'This chair is → These chairs are.' },
    { num: 6, q: 'That book is interesting.', ans: ['Those books are interesting.'], exp: 'That book is → Those books are.' },
    { num: 7, q: 'This is my phone.', ans: ['These are my phones.'], exp: 'This is my phone → These are my phones.' },
    { num: 8, q: 'That is his hat.', ans: ['Those are his hats.'], exp: 'That is his hat → Those are his hats.' },
    { num: 9, q: 'This pen writes smoothly.', ans: ['These pens write smoothly.'], exp: 'This pen writes → These pens write (động từ bỏ "s").' },
    { num: 10, q: 'That house is big.', ans: ['Those houses are big.'], exp: 'That house is → Those houses are.' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u5-w2-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.IV · Ex.2',
      page: 71,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Rewrite the sentence in the plural form.',
      questionText: `Change into plural: "${item.q}"`,
      answers: item.ans,
      grammarPoint: 'Singular to Plural Transformation',
      explanationVi: item.exp,
    })
  ),

  // Unit 5 · Part 2.IV · Writing · Ex.3 (5 Guided table sentences)
  ...[
    {
      num: 1,
      q: 'Linh (Draw ✓ / Skate ✗) — Example: "Kien loves to sing, but he doesn\'t love to dance."',
      ans: ["Linh loves to draw, but she doesn't love to skate.", 'Linh loves to draw, but she does not love to skate.'],
      exp: 'Theo bảng: Linh (✓ Draw, ✗ Skate) → "Linh loves to draw, but she doesn\'t love to skate."',
    },
    {
      num: 2,
      q: 'Phuong (Dance ✓ / Swim ✗) — Write a complete sentence using "loves to ... , but ... doesn\'t love to ...".',
      ans: ["Phuong loves to dance, but she doesn't love to swim.", 'Phuong loves to dance, but she does not love to swim.'],
      exp: 'Theo bảng: Phuong (✓ Dance, ✗ Swim) → "Phuong loves to dance, but she doesn\'t love to swim."',
    },
    {
      num: 3,
      q: 'Quan (Draw ✓ / Skate ✗) — Write a complete sentence using "loves to ... , but ... doesn\'t love to ...".',
      ans: ["Quan loves to draw, but he doesn't love to skate.", 'Quan loves to draw, but he does not love to skate.'],
      exp: 'Theo bảng: Quan (✓ Draw, ✗ Skate) → "Quan loves to draw, but he doesn\'t love to skate."',
    },
    {
      num: 4,
      q: 'Duc (Swim ✓ / Sing ✗) — Write a complete sentence using "loves to ... , but ... doesn\'t love to ...".',
      ans: ["Duc loves to swim, but he doesn't love to sing.", 'Duc loves to swim, but he does not love to sing.'],
      exp: 'Theo bảng: Duc (✓ Swim, ✗ Sing) → "Duc loves to swim, but he doesn\'t love to sing."',
    },
    {
      num: 5,
      q: 'Cuong (Draw ✓ / Swim ✗) — Write a complete sentence using "loves to ... , but ... doesn\'t love to ...".',
      ans: ["Cuong loves to draw, but he doesn't love to swim.", 'Cuong loves to draw, but he does not love to swim.'],
      exp: 'Theo bảng: Cuong (✓ Draw, ✗ Swim) → "Cuong loves to draw, but he doesn\'t love to swim."',
    },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u5-w3-${item.num}`,
      unitId: 'g5-unit-5',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 5 · Part 2.IV · Ex.3',
      page: 71,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: '/assets/g5-adv-hk1/u5-activity-table-map.svg',
      instruction: 'Look at the table and write a full sentence using "loves to V, but he/she doesn\'t love to V".',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Expressing Likes & Dislikes (love to V)',
      explanationVi: item.exp,
    })
  ),

  // =========================================================================
  // UNIT 6: OUR SCHOOL ROOMS (pp. 72–84)
  // =========================================================================

  // Unit 6 · Part 1 · Phonetics · Ex.1 (5 MCQ different stress)
  ...[
    { num: 1, opts: ['receive', 'install', 'cover', 'convince'], ans: 2, exp: 'cover (/ˈkʌvə(r)/) nhấn âm 1; receive, install, convince nhấn âm 2.' },
    { num: 2, opts: ['typhoon', 'nuclear', 'tragedy', 'border'], ans: 0, exp: 'typhoon (/taɪˈfuːn/) nhấn âm 2; nuclear, tragedy, border nhấn âm 1.' },
    { num: 3, opts: ['reporter', 'collector', 'gardener', 'remember'], ans: 2, exp: 'gardener (/ˈɡɑːdnə(r)/) nhấn âm 1; reporter, collector, remember nhấn âm 2.' },
    { num: 4, opts: ['suppose', 'attract', 'polite', 'silent'], ans: 3, exp: 'silent (/ˈsaɪlənt/) nhấn âm 1; suppose, attract, polite nhấn âm 2.' },
    { num: 5, opts: ['inject', 'victim', 'treatment', 'contact'], ans: 0, exp: 'inject (/ɪnˈdʒekt/) nhấn âm 2; victim, treatment, contact nhấn âm 1.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u6-ph1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 1 · Ex.1',
      page: 75,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Choose the word with a different stress pattern from the others.',
      questionText: 'Which word has a different main stress position?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'Word Stress Patterns',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 1 · Phonetics · Ex.2 (10 IPA-to-word)
  ...[
    { num: 1, ipa: '/ˌdaʊnˈsteəz/', ans: ['downstairs'], exp: '/ˌdaʊnˈsteəz/ = downstairs (tầng dưới — trạng từ ghép nhấn âm 2).' },
    { num: 2, ipa: '/ˌʌpˈsteəz/', ans: ['upstairs'], exp: '/ˌʌpˈsteəz/ = upstairs (tầng trên — trạng từ ghép nhấn âm 2).' },
    { num: 3, ipa: '/ˌɪnˈdɔːz/', ans: ['indoors'], exp: '/ˌɪnˈdɔːz/ = indoors (trong nhà — nhấn âm 2).' },
    { num: 4, ipa: '/ˌnɪəˈbaɪ/', ans: ['nearby'], exp: '/ˌnɪəˈbaɪ/ = nearby (gần đây — nhấn âm 2).' },
    { num: 5, ipa: '/ˈlaɪbrəri/', ans: ['library'], exp: '/ˈlaɪbrəri/ = library (thư viện).' },
    { num: 6, ipa: '/ˌweəˈbaɪ/', ans: ['whereby'], exp: '/ˌweəˈbaɪ/ = whereby (nhờ đó — nhấn âm 2).' },
    { num: 7, ipa: '/ˌweərˈɪn/', ans: ['wherein'], exp: '/ˌweərˈɪn/ = wherein (trong đó — nhấn âm 2).' },
    { num: 8, ipa: '/ˈlɔːndri/', ans: ['laundry'], exp: '/ˈlɔːndri/ = laundry (giặt ủi).' },
    { num: 9, ipa: '/ˈsentə(r)/', ans: ['centre', 'center'], exp: '/ˈsentə(r)/ = centre / center (trung tâm).' },
    { num: 10, ipa: '/ˈbɪzi/', ans: ['busy'], exp: '/ˈbɪzi/ = busy (bận rộn).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u6-ph2-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 1 · Ex.2',
      page: 76,
      num: item.num,
      sourceDocument: SRC,
      disableSpeaker: true,
      instruction: 'Write the English word matching the phonetic transcription.',
      questionText: `Write the word for this IPA transcription: ${item.ipa}`,
      answers: item.ans,
      grammarPoint: 'Compound Adverbs Stress & IPA',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.I · Vocabulary · Ex.1 (12 picture FillMissingLetters)
  ...[
    { num: 1, tpl: 'A__ R___', ans: 'ART ROOM', img: 'wb-art', exp: 'art room (phòng mỹ thuật).' },
    { num: 2, tpl: 'B___', ans: 'BUSY', img: '/assets/g5-adv-hk1/u6-busy.svg', exp: 'busy (bận rộn).' },
    { num: 3, tpl: 'P______', ans: 'PICTURE', img: '/assets/g5-adv-hk1/u6-picture.svg', exp: 'picture (bức tranh).' },
    { num: 4, tpl: 'C____D__', ans: 'CORRIDOR', img: '/assets/g5-adv-hk1/u6-corridor.svg', exp: 'corridor (hành lang).' },
    { num: 5, tpl: 'L_____Y', ans: 'LIBRARY', img: 'wb-library', exp: 'library (thư viện).' },
    { num: 6, tpl: 'M____ R___', ans: 'MUSIC ROOM', img: 'wb-music', exp: 'music room (phòng âm nhạc).' },
    { num: 7, tpl: 'S___', ans: 'SHOW', img: '/assets/g5-adv-hk1/u6-show.svg', exp: 'show (cho xem / trình diễn).' },
    { num: 8, tpl: 'C_____', ans: 'CENTRE', img: '/assets/g5-adv-hk1/u6-centre.svg', exp: 'centre (trung tâm — Anh-Anh).' },
    { num: 9, tpl: 'C_______ R___', ans: 'COMPUTER ROOM', img: 'wb-computerroom', exp: 'computer room (phòng máy tính).' },
    { num: 10, tpl: 'D_________', ans: 'DOWNSTAIRS', img: '/assets/g5-adv-hk1/u6-downstairs.svg', exp: 'downstairs (tầng dưới).' },
    { num: 11, tpl: 'U______S', ans: 'UPSTAIRS', img: '/assets/g5-adv-hk1/u6-upstairs.svg', exp: 'upstairs (tầng trên).' },
    { num: 12, tpl: 'S_____', ans: 'SCHOOL', img: 'wb-school', exp: 'school (trường học).' },
  ].map((item) =>
    wbFillLetters({
      id: `g5-adv1-u6-v1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.I · Ex.1',
      page: item.num <= 9 ? 76 : 77,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and fill in the missing letters.',
      questionText: `Complete the word shown in the picture: ${item.tpl}`,
      template: item.tpl,
      answer: item.ans,
      grammarPoint: 'School Rooms & Directions Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.I · Vocabulary · Ex.2 (10 picture 3-option MCQ)
  ...[
    { num: 1, img: 'wb-sports', opts: ['store', 'active', 'art room'], ans: 1, exp: 'Hình các bạn nhỏ chơi thể thao năng động → active.' },
    { num: 2, img: 'wb-mountain', opts: ['city', 'village', 'mountains'], ans: 2, exp: 'Hình những ngọn núi → mountains.' },
    { num: 3, img: 'wb-zoo', opts: ['picture', 'zoo', 'farm'], ans: 1, exp: 'Hình sở thú có voi và khách tham quan → zoo.' },
    { num: 4, img: 'wb-gym', opts: ['gym', 'art room', 'library'], ans: 0, exp: 'Hình phòng tập thể dục → gym.' },
    { num: 5, img: '/assets/g5-adv-hk1/u6-bathroom.svg', opts: ['classroom', 'bathroom', 'corridor'], ans: 1, exp: 'Hình phòng tắm/nhà vệ sinh → bathroom.' },
    { num: 6, img: '/assets/g5-adv-hk1/u6-room.svg', opts: ['room', 'town', 'lake'], ans: 0, exp: 'Hình một căn phòng học → room.' },
    { num: 7, img: '/assets/g5-adv-hk1/u6-path.svg', opts: ['street', 'path', 'hall'], ans: 1, exp: 'Hình lối đi nhỏ uốn lượn → path.' },
    { num: 8, img: '/assets/g5-adv-hk1/u6-floor.svg', opts: ['ground', 'downstairs', 'floor'], ans: 2, exp: 'Mũi tên chỉ vào sàn nhà → floor.' },
    { num: 9, img: 'scene-playground', opts: ['centre', 'playground', 'field'], ans: 1, exp: 'Hình sân chơi trường học → playground.' },
    { num: 10, img: 'scene-countryside', opts: ['city', 'countryside', 'show'], ans: 1, exp: 'Hình vùng nông thôn yên bình → countryside.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u6-v2-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.I · Ex.2',
      page: 77,
      num: item.num,
      sourceDocument: SRC,
      imageAsset: item.img,
      instruction: 'Look at the picture and choose the best answer.',
      questionText: 'Which word matches the picture?',
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'School & Places Picture Vocabulary',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.I · Vocabulary · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u6-v3-1',
    unitId: 'g5-unit-6',
    part: 'vocabulary',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.I · Ex.3',
    page: 78,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each word or phrase on the left with its correct meaning on the right.',
    questionText: 'Match the 10 Unit 6 words and phrases with their meanings.',
    pairs: [
      { leftText: '1. Active', rightLetter: 'E', rightText: 'Moving around a lot; doing things' },
      { leftText: '2. Busy', rightLetter: 'A', rightText: 'Having a lot to do; not free' },
      { leftText: '3. Go along', rightLetter: 'D', rightText: 'To move forward; to keep going' },
      { leftText: '4. Go past', rightLetter: 'I', rightText: 'To move beyond something; to pass by' },
      { leftText: '5. Favourite', rightLetter: 'G', rightText: 'Liked more than anything else' },
      { leftText: '6. Turn', rightLetter: 'B', rightText: 'To change direction or position' },
      { leftText: '7. Go upstairs', rightLetter: 'J', rightText: 'To move to a higher floor in a building' },
      { leftText: '8. Garden', rightLetter: 'C', rightText: 'A piece of land next to a house where flowers and plants are grown' },
      { leftText: '9. Far', rightLetter: 'H', rightText: 'A long distance away' },
      { leftText: '10. Near', rightLetter: 'F', rightText: 'Close by; not far' },
    ],
    grammarPoint: 'Vocabulary Definitions',
    explanationVi: '1-E, 2-A, 3-D, 4-I, 5-G, 6-B, 7-J, 8-C, 9-H, 10-F.',
  }),

  // Unit 6 · Part 2.I · Vocabulary · Ex.4 (10 Odd one out)
  ...[
    { num: 1, opts: ['time', 'loudly', 'room', 'floor'], ans: 1, exp: 'loudly là trạng từ, còn time/room/floor là danh từ.' },
    { num: 2, opts: ['garden', 'busy', 'playground', 'yard'], ans: 1, exp: 'busy là tính từ, còn garden/playground/yard là danh từ chỉ không gian ngoài trời.' },
    { num: 3, opts: ['classroom', 'computer room', 'library', 'break'], ans: 3, exp: 'break là giờ giải lao, còn classroom/computer room/library là các phòng ở trường.' },
    { num: 4, opts: ['centre', 'lake', 'river', 'mountain'], ans: 0, exp: 'centre là trung tâm, còn lake/river/mountain là địa danh tự nhiên.' },
    { num: 5, opts: ['many', 'how', 'much', 'some'], ans: 1, exp: 'how là từ để hỏi, còn many/much/some là từ chỉ số lượng.' },
    { num: 6, opts: ['road', 'street', 'active', 'lane'], ans: 2, exp: 'active là tính từ, còn road/street/lane đều chỉ đường/lối đi.' },
    { num: 7, opts: ['at', 'locate', 'have', 'meet'], ans: 0, exp: 'at là giới từ, còn locate/have/meet là động từ.' },
    { num: 8, opts: ['behind', 'near', 'far', 'between'], ans: 2, exp: 'far là tính từ (xa, thường đi với "from"), còn behind/near/between là giới từ chỉ vị trí.' },
    { num: 9, opts: ['where', 'hall', 'when', 'what'], ans: 1, exp: 'hall là danh từ (hội trường), còn where/when/what là từ để hỏi.' },
    { num: 10, opts: ['turn', 'go', 'draw', 'large'], ans: 3, exp: 'large là tính từ, còn turn/go/draw là động từ.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u6-v4-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.I · Ex.4',
      page: 78,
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

  // Unit 6 · Part 2.II · Grammar · Ex.1 (10 ordinal numbers in words)
  ...[
    { num: 1, q: 'My birthday is on the ______ of June. (5)', ans: ['fifth'], exp: 'Số thứ tự của 5 là fifth (5th).' },
    { num: 2, q: 'She won the ______ place in the race. (1)', ans: ['first'], exp: 'Số thứ tự của 1 là first (1st).' },
    { num: 3, q: 'We live on the ______ floor of the building. (2)', ans: ['second'], exp: 'Số thứ tự của 2 là second (2nd).' },
    { num: 4, q: 'He finished his homework ______. (3)', ans: ['third'], exp: 'Số thứ tự của 3 là third (3rd).' },
    { num: 5, q: 'Our team came in ______ in the competition. (4)', ans: ['fourth'], exp: 'Số thứ tự của 4 là fourth (4th).' },
    { num: 6, q: 'The library is on the ______ street on the right. (6)', ans: ['sixth'], exp: 'Số thứ tự của 6 là sixth (6th).' },
    { num: 7, q: 'Today is the ______ day of the month. (10)', ans: ['tenth'], exp: 'Số thứ tự của 10 là tenth (10th).' },
    { num: 8, q: 'She was the ______ person to arrive at the party. (7)', ans: ['seventh'], exp: 'Số thứ tự của 7 là seventh (7th).' },
    { num: 9, q: "This is the ______ time I've read this book. (8)", ans: ['eighth'], exp: 'Số thứ tự của 8 là eighth (8th — lưu ý chỉ có một chữ t).' },
    { num: 10, q: 'His office is on the ______ floor. (9)', ans: ['ninth'], exp: 'Số thứ tự của 9 là ninth (9th — bỏ chữ e ở nine).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u6-g1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.II · Ex.1',
      page: item.num <= 2 ? 78 : 79,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write the ordinal number in words to complete the sentence.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Ordinal Numbers (1st–10th)',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.II · Grammar · Ex.2 (7 fill suitable word)
  ...[
    { num: 1, q: 'Where ______ the library?', ans: ['is'], exp: '"the library" là danh từ số ít → Where is.' },
    { num: 2, q: "It's ______ the first floor.", ans: ['on'], exp: 'Dùng giới từ "on" trước số tầng (on the first floor).' },
    { num: 3, q: 'The computer lab is on ______ left.', ans: ['the'], exp: 'Cụm chỉ vị trí "on the left" (ở bên trái).' },
    { num: 4, q: 'Could you tell me the ______ to the gym?', ans: ['way'], exp: 'Mẫu câu hỏi đường: "Could you tell me the way to ...?"' },
    { num: 5, q: 'The art room is to the left ______ the library.', ans: ['of'], exp: 'Cụm chỉ vị trí: "to the left of + N" (ở bên trái của ...).' },
    { num: 6, q: 'The restroom is ______ the left as you enter the hallway.', ans: ['on'], exp: 'Cụm "on the left" → điền "on".' },
    { num: 7, q: 'Go past the museum and ______ left.', ans: ['turn'], exp: 'Cụm chỉ đường "turn left" (rẽ trái).' },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u6-g2-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.II · Ex.2',
      page: 79,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Fill in the blank with ONE suitable word.',
      questionText: item.q,
      answers: item.ans,
      grammarPoint: 'Asking for & Giving Directions',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.II · Grammar · Ex.3 (10-pair Matching)
  wbMatch({
    id: 'g5-adv1-u6-g3-1',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.II · Ex.3',
    page: 79,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Match each beginning or question on the left with the correct ending or answer on the right.',
    questionText: 'Match the 10 sentence halves / Q&A pairs about school rooms and dates.',
    pairs: [
      { leftText: '1. Where is the art room?', rightLetter: 'C', rightText: "It's on the second floor." },
      { leftText: '2. Could you tell me the way to the music room?', rightLetter: 'H', rightText: 'Go along the corridor and turn left.' },
      { leftText: '3. The art room is on the', rightLetter: 'A', rightText: 'right when you enter the building.' },
      { leftText: '4. I have English class on the first', rightLetter: 'D', rightText: 'floor every Monday.' },
      { leftText: '5. Could you tell me the way', rightLetter: 'J', rightText: 'to the music room?' },
      { leftText: '6. My classroom is on the fourth floor,', rightLetter: 'B', rightText: 'next to the art room.' },
      { leftText: '7. Where is the', rightLetter: 'E', rightText: 'gym?' },
      { leftText: '8. My favourite', rightLetter: 'F', rightText: 'room is the chemistry lab.' },
      { leftText: '9. The art competition will', rightLetter: 'G', rightText: 'be held on the fifteenth of August.' },
      { leftText: '10. My birthday is on the twentieth', rightLetter: 'I', rightText: 'of September.' },
    ],
    grammarPoint: 'School Directions & Ordinal Dates',
    explanationVi: '1-C, 2-H, 3-A, 4-D, 5-J, 6-B, 7-E, 8-F, 9-G, 10-I.',
  }),

  // Unit 6 · Part 2.II · Grammar · Ex.4 (10 MCQ)
  ...[
    { num: 1, q: 'Students can play many games and sports in the ______.', opts: ['laboratory', 'playground', 'library', 'cafeteria'], ans: 1, exp: 'Chơi trò chơi và thể thao ở sân chơi (playground).' },
    { num: 2, q: 'Is your house ______ from your school?', opts: ['far', 'near', 'next', 'in'], ans: 0, exp: 'Cụm "far from" = cách xa.' },
    { num: 3, q: 'My classroom is on the ______ floor.', opts: ['oneth', 'one', 'first', 'once'], ans: 2, exp: 'Tầng 1 dùng số thứ tự "first" (on the first floor).' },
    { num: 4, q: 'What is the ordinal number for 11?', opts: ['Eleventh', 'Eleven', 'Eleventieth', 'Eleveneth'], ans: 0, exp: 'Số thứ tự của 11 là Eleventh (11th).' },
    { num: 5, q: 'If today is July 1st, what is the date three days later?', opts: ['July 2nd', 'July 4th', 'July 3rd', 'July 5th'], ans: 1, exp: '1 + 3 = 4 → July 4th.' },
    { num: 6, q: 'What is the correct ordinal number for 20?', opts: ['Twentieth', 'Twenty', 'Twentiethth', 'Twentyeth'], ans: 0, exp: 'Số thứ tự của 20 đổi "y" thành "ie" + "th" → Twentieth.' },
    { num: 7, q: 'What is the ordinal number for the position 16th in a race?', opts: ['Fifteenth', 'Seventeenth', 'Sixteenth', 'Twentieth'], ans: 2, exp: '16th = Sixteenth.' },
    { num: 8, q: 'If you finish a competition in 21st place, what is your ordinal position?', opts: ['Twenty-second', 'Twenty-first', 'Thirtieth', 'Twenty-ninth'], ans: 1, exp: '21st = Twenty-first.' },
    { num: 9, q: 'Which ordinal number represents the 8th month of the year?', opts: ['Seventh', 'Eighth', 'Ninth', 'Tenth'], ans: 1, exp: '8th = Eighth.' },
    { num: 10, q: 'If there are thirty-one days in a month, what is the ordinal number of the last day?', opts: ['Thirtieth', 'Thirty-first', 'Twenty-ninth', 'Thirty-second'], ans: 1, exp: 'Ngày thứ 31 = Thirty-first.' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u6-g4-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.II · Ex.4',
      page: 80,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Choose the correct answer.',
      questionText: item.q,
      options: item.opts,
      correctIndex: item.ans,
      grammarPoint: 'School Facilities & Ordinal Numbers',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.II · Grammar · Ex.5 (10 Error Correction)
  ...[
    { num: 1, sent: 'She is an act student.', wrong: 'act', repl: ['active'], corr: 'She is an active student.', exp: 'Trước danh từ "student" cần tính từ "active" (năng động), không dùng động từ "act".' },
    { num: 2, sent: 'My school is on the village.', wrong: 'on', repl: ['in'], corr: 'My school is in the village.', exp: 'Dùng giới từ "in" với "the village" (in the village).' },
    { num: 3, sent: 'Our school has fifth buildings.', wrong: 'fifth', repl: ['five'], corr: 'Our school has five buildings.', exp: 'Đếm số lượng toà nhà dùng số đếm "five", không dùng số thứ tự "fifth".' },
    { num: 4, sent: 'He is the one person to come to the office.', wrong: 'one', repl: ['first'], corr: 'He is the first person to come to the office.', exp: 'Chỉ thứ tự "người đầu tiên" dùng "the first person".' },
    { num: 5, sent: 'Where the music room?', wrong: 'Where', repl: ["Where's", 'Where is'], corr: "Where's the music room?", exp: 'Thiếu động từ to be "is" → "Where\'s / Where is the music room?"' },
    { num: 6, sent: 'Her classroom is on the fiveth floor.', wrong: 'fiveth', repl: ['fifth'], corr: 'Her classroom is on the fifth floor.', exp: 'Số thứ tự của 5 viết đúng là "fifth", không phải "fiveth".' },
    { num: 7, sent: 'The hall is on the left of my classroom.', wrong: 'on', repl: ['to'], corr: 'The hall is to the left of my classroom.', exp: 'Khi có "+ of + địa điểm" dùng "to the left of", còn đứng một mình dùng "on the left".' },
    { num: 8, sent: "Go upstairs, turn left, and it's near to the music room.", wrong: 'near', repl: ['next'], corr: "Go upstairs, turn left, and it's next to the music room.", exp: '"next to" đi với giới từ "to" (không dùng "near to").' },
    { num: 9, sent: 'Could you speak me the way to the art room?', wrong: 'speak', repl: ['tell'], corr: 'Could you tell me the way to the art room?', exp: 'Mẫu câu chỉ đường dùng "tell me the way", không dùng "speak".' },
    { num: 10, sent: 'The computer lab are on the left.', wrong: 'are', repl: ['is'], corr: 'The computer lab is on the left.', exp: '"The computer lab" là chủ ngữ số ít → dùng "is".' },
  ].map((item) =>
    wbError({
      id: `g5-adv1-u6-g5-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.II · Ex.5',
      page: item.num <= 5 ? 80 : 81,
      num: item.num,
      sourceDocument: SRC,
      sentence: item.sent,
      wrongToken: item.wrong,
      replacements: item.repl,
      correctedSentence: item.corr,
      grammarPoint: 'Error Correction – School Rooms & Ordinals',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.III · Reading · Ex.1 (5 cloze MCQ)
  ...[
    { num: 1, q: 'Blank (1): Our school rooms (1) ______ designed to help pupils study.', opts: ['is', 'are', 'was', 'were'], ans: 1, exp: '"Our school rooms" số nhiều, thì hiện tại đơn → "are".' },
    { num: 2, q: 'Blank (2): (2) ______ room is spacious and filled with natural sunlight.', opts: ['Both', 'Each', 'Either', 'Neither'], ans: 1, exp: '"Each + danh từ đếm được số ít" (Each room is...) = Mỗi căn phòng.' },
    { num: 3, q: 'Blank (3): Bright posters and clean whiteboards (3) ______ every lesson lively.', opts: ['do', 'take', 'play', 'make'], ans: 3, exp: 'Cấu trúc "make + O + adj" (làm cho tiết học sinh động).' },
    { num: 4, q: 'Blank (4): (4) ______ furniture is modern and cosy.', opts: ['A', 'An', 'The', 'x (No article)'], ans: 2, exp: '"furniture" không đếm được và đã xác định (nội thất của trường) → "The".' },
    { num: 5, q: 'Blank (5): This welcoming space helps pupils feel (5) ______ and enjoy learning.', opts: ['good', 'best', 'weller', 'gooder'], ans: 0, exp: 'Sau động từ chỉ cảm giác "feel" dùng tính từ nguyên thể "good".' },
  ].map((item) =>
    wbMcq({
      id: `g5-adv1-u6-r1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'reading',
      passageId: 'g5-adv1-u6-p1',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.III · Ex.1',
      page: 81,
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

  // Unit 6 · Part 2.III · Reading · Ex.2 (10 True/False)
  ...[
    { num: 1, stmt: 'Lucas goes to school every day of the week.', isTrue: true, exp: 'Đúng: "Lucas attends school every day of the week."' },
    { num: 2, stmt: 'Lucas has six different subjects each school day.', isTrue: true, exp: 'Đúng: English, art, science, mathematics, gym, and history (6 môn).' },
    { num: 3, stmt: "Lucas's mother packs a small backpack for him.", isTrue: false, exp: 'Sai: Mẹ chuẩn bị một chiếc ba lô lớn ("a big backpack").' },
    { num: 4, stmt: "Lucas's favourite class is mathematics.", isTrue: false, exp: 'Sai: Môn yêu thích nhất của Lucas là mỹ thuật ("art, his favourite lesson of all").' },
    { num: 5, stmt: "Lucas's English teacher thinks he is a good student.", isTrue: true, exp: 'Đúng: Cô giáo tiếng Anh nói cậu là một học sinh giỏi ("thinks he is a good student").' },
    { num: 6, stmt: 'Lucas uses a paintbrush in his art class.', isTrue: false, exp: 'Sai: Cậu vẽ bằng bút sáp màu, bút chì và thước kẻ (không nhắc đến cọ vẽ).' },
    { num: 7, stmt: 'Lucas finds science class very easy.', isTrue: false, exp: 'Sai: Lucas thấy môn khoa học khá khó ("quite challenging").' },
    { num: 8, stmt: "Kyle is Lucas's friend who works with him in science class.", isTrue: true, exp: 'Đúng: Kyle là bạn thân làm việc nhóm cùng Lucas trong giờ khoa học.' },
    { num: 9, stmt: 'Lucas eats lunch alone.', isTrue: false, exp: 'Sai: Cậu luôn ăn trưa cùng Kyle ("always eats alongside Kyle").' },
    { num: 10, stmt: 'Lucas enjoys history class very much.', isTrue: false, exp: 'Sai: Cậu thấy nhiều tiết lịch sử nhàm chán và rất mệt sau giờ thể dục.' },
  ].map((item) =>
    wbTrueFalse({
      id: `g5-adv1-u6-r2-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'reading',
      passageId: 'g5-adv1-u6-p2',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.III · Ex.2',
      page: 82,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Read the passage and decide if each statement is True (T) or False (F).',
      statement: item.stmt,
      isTrue: item.isTrue,
      grammarPoint: 'Reading True/False',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.III · Reading · Ex.3 (5 Q&A)
  ...[
    {
      num: 1,
      q: "Where's Bao's school?",
      ans: ["Bao's school is in the city.", 'It is in the city.', "It's in the city.", 'In the city.'],
      exp: 'Bài đọc nêu: "It is a large school located right in the city."'
    },
    {
      num: 2,
      q: 'Are all the students Vietnamese?',
      ans: ["No, they aren't.", 'No, they are not.', 'No.'],
      exp: 'Bài đọc nêu: "Not every student is Vietnamese — several of my classmates come from other countries."'
    },
    {
      num: 3,
      q: 'How many buildings are there at his school?',
      ans: ['There are three buildings at his school.', 'There are three buildings.', 'Three buildings.', 'Three.'],
      exp: 'Bài đọc nêu: "Our campus has three main buildings."'
    },
    {
      num: 4,
      q: 'Is there a computer room at his school?',
      ans: ['Yes, there is.', 'Yes.'],
      exp: 'Bài đọc nêu: "We also have a library, a modern computer room, and a clean canteen."'
    },
    {
      num: 5,
      q: 'Where can students have swimming lessons?',
      ans: [
        'Students can have swimming lessons in the swimming pool next to the gym.',
        'They can have swimming lessons in the swimming pool next to the gym.',
        'In the swimming pool next to the gym.',
        'In the swimming pool.',
      ],
      exp: 'Bài đọc nêu: "take swimming lessons in the swimming pool right next to the gym."'
    },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u6-r3-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'reading',
      passageId: 'g5-adv1-u6-p3',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.III · Ex.3',
      page: item.num <= 2 ? 82 : 83,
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

  // Unit 6 · Part 2.IV · Writing · Ex.1 (5 WordReorder)
  ...[
    {
      num: 1,
      tokens: ['My', 'is', 'classroom', 'on', 'third', 'floor.', 'the'],
      ans: ['My classroom is on the third floor.'],
      exp: '"My classroom is on the third floor." (Phòng học của tôi ở tầng 3.)',
    },
    {
      num: 2,
      tokens: ['There', 'four', 'buildings', 'are', 'at', 'school.', "Lan's"],
      ans: ["There are four buildings at Lan's school."],
      exp: '"There are four buildings at Lan\'s school."',
    },
    {
      num: 3,
      tokens: ['playground', 'there', 'at', 'a', 'Is', 'her', 'school?'],
      ans: ['Is there a playground at her school?'],
      exp: '"Is there a playground at her school?"',
    },
    {
      num: 4,
      tokens: ['There', 'garden', 'a', 'beautiful', 'is', 'trees', 'many', 'flowers', 'and', 'tall', 'my', 'at', 'with', 'school.'],
      ans: [
        'There is a beautiful garden at my school with many tall trees and flowers.',
        'There is a beautiful garden with many tall trees and flowers at my school.',
      ],
      exp: '"There is a beautiful garden at my school with many tall trees and flowers."',
    },
    {
      num: 5,
      tokens: ['city?', 'their', 'school', 'in', 'Is', 'the'],
      ans: ['Is their school in the city?'],
      exp: '"Is their school in the city?"',
    },
  ].map((item) =>
    wbWordReorder({
      id: `g5-adv1-u6-w1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.IV · Ex.1',
      page: 83,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Reorder the words to make a complete sentence.',
      tokens: item.tokens,
      answers: item.ans,
      grammarPoint: 'School Facilities Sentence Order',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.IV · Writing · Ex.2 · Task 1 (5 Q&A pairs via wbMultiBlank)
  ...[
    {
      num: 1,
      cues: 'Where / the music room? – It / second floor.',
      qAns: ['Where is the music room?', "Where's the music room?"],
      aAns: ['It is on the second floor.', "It's on the second floor."],
      exp: 'Q: Where is the music room? — A: It is on the second floor.',
    },
    {
      num: 2,
      cues: "Where / Harry's school? – It / the left.",
      qAns: ["Where is Harry's school?", "Where's Harry's school?"],
      aAns: ['It is on the left.', "It's on the left."],
      exp: "Q: Where is Harry's school? — A: It is on the left.",
    },
    {
      num: 3,
      cues: 'Where / your classroom? – It / first floor.',
      qAns: ['Where is your classroom?', "Where's your classroom?"],
      aAns: ['It is on the first floor.', "It's on the first floor."],
      exp: 'Q: Where is your classroom? — A: It is on the first floor.',
    },
    {
      num: 4,
      cues: 'Where / the art room? – It / third floor.',
      qAns: ['Where is the art room?', "Where's the art room?"],
      aAns: ['It is on the third floor.', "It's on the third floor."],
      exp: 'Q: Where is the art room? — A: It is on the third floor.',
    },
    {
      num: 5,
      cues: 'Where / her school? – It / the left of the museum.',
      qAns: ['Where is her school?', "Where's her school?"],
      aAns: ['It is to the left of the museum.', "It's to the left of the museum."],
      exp: 'Q: Where is her school? — A: It is to the left of the museum.',
    },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u6-w2t1-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.IV · Ex.2 (Task 1)',
      page: 83,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete question and answer based on the given cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'Asking & Answering Room Locations',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.IV · Writing · Ex.2 · Task 2 (5 How many Q&A via wbMultiBlank)
  ...[
    {
      num: 1,
      cues: 'How many / garden / there / your school? – There / two / garden / my school.',
      qAns: ['How many gardens are there at your school?', 'How many gardens are there in your school?'],
      aAns: ['There are two gardens at my school.', 'There are two gardens in my school.'],
      exp: 'Sau "How many" dùng danh từ số nhiều "gardens" + "are there".',
    },
    {
      num: 2,
      cues: 'How many / library / there / his school? – There / one / library / his school.',
      qAns: ['How many libraries are there at his school?', 'How many libraries are there in his school?'],
      aAns: ['There is one library at his school.', 'There is one library in his school.'],
      exp: 'Số nhiều của "library" là "libraries"; câu trả lời số ít dùng "There is one library".',
    },
    {
      num: 3,
      cues: 'How many / computer room / there / her school? – There / two / computer room / her school.',
      qAns: ['How many computer rooms are there at her school?', 'How many computer rooms are there in her school?'],
      aAns: ['There are two computer rooms at her school.', 'There are two computer rooms in her school.'],
      exp: 'How many computer rooms are there at her school? — There are two computer rooms at her school.',
    },
    {
      num: 4,
      cues: 'How many / playground / there / our school? – There / a / playground / our school.',
      qAns: ['How many playgrounds are there at our school?', 'How many playgrounds are there in our school?'],
      aAns: ['There is a playground at our school.', 'There is a playground in our school.'],
      exp: 'How many playgrounds are there at our school? — There is a playground at our school.',
    },
    {
      num: 5,
      cues: 'How many / swimming pool / there / their school? – There / two / swimming pool / their school.',
      qAns: ['How many swimming pools are there at their school?', 'How many swimming pools are there in their school?'],
      aAns: ['There are two swimming pools at their school.', 'There are two swimming pools in their school.'],
      exp: 'How many swimming pools are there at their school? — There are two swimming pools at their school.',
    },
  ].map((item) =>
    wbMultiBlank({
      id: `g5-adv1-u6-w2t2-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.IV · Ex.2 (Task 2)',
      page: 84,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete "How many...?" question and "There is/are..." answer based on the cues.',
      questionText: `Cues: ${item.cues}`,
      segments: ['Question: ', '   Answer: ', ''],
      blanks: [{ answers: item.qAns }, { answers: item.aAns }],
      grammarPoint: 'How many + Plural Noun + are there?',
      explanationVi: item.exp,
    })
  ),

  // Unit 6 · Part 2.IV · Writing · Ex.2 · Task 3 (5 Guided sentences with has)
  ...[
    {
      num: 1,
      cues: 'My school / have / a / library / with / many / book.',
      ans: ['My school has a library with many books.'],
      exp: '"My school" số ít → "has"; "many books" (số nhiều).',
    },
    {
      num: 2,
      cues: 'Her school / have / a / computer room / with / thirty / computer.',
      ans: ['Her school has a computer room with thirty computers.'],
      exp: '"Her school" số ít → "has"; "thirty computers" (số nhiều).',
    },
    {
      num: 3,
      cues: 'His school / have / a / playground.',
      ans: ['His school has a playground.'],
      exp: '"His school" số ít → "has a playground".',
    },
    {
      num: 4,
      cues: 'Their school / have / five / tall / building.',
      ans: ['Their school has five tall buildings.'],
      exp: '"Their school" số ít → "has"; "five tall buildings" (số nhiều).',
    },
    {
      num: 5,
      cues: 'My school / have / a / large / football pitch.',
      ans: ['My school has a large football pitch.'],
      exp: '"My school" số ít → "has a large football pitch".',
    },
  ].map((item) =>
    wbFillBlank({
      id: `g5-adv1-u6-w2t3-${item.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      skillId: 'writing',
      exerciseLabel: 'Bổ trợ & Nâng cao L5 HK1 · Unit 6 · Part 2.IV · Ex.2 (Task 3)',
      page: 84,
      num: item.num,
      sourceDocument: SRC,
      instruction: 'Write a complete sentence based on the given words.',
      questionText: `Cues: ${item.cues}`,
      answers: item.ans,
      grammarPoint: 'Present Simple (has) & Plural Nouns',
      explanationVi: item.exp,
    })
  ),
];

export const G5_ADV_HK1_U5_U6_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
