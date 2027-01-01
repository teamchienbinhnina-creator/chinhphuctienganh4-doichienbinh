import type { PassageItem, QuestionItem } from '../types/curriculum';
import { G5_INTENSIVE_HK1_SOURCE_DOC } from './workbookBank/catalog';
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
  wbWordReorder,
} from './workbookBank/helpers';

const SRC = G5_INTENSIVE_HK1_SOURCE_DOC;

const RAW_PASSAGES: PassageItem[] = [
  wbPassage({
    id: 'g5-lcs1-u5-p1',
    title: 'Unit 5 (Luyện chuyên sâu) – Ex.9 & Ex.10: Linda, Lucy and Tom’s Dream Jobs',
    page: 63,
    sourceDocument: SRC,
    imageAsset: '/assets/adv-hk2/u12-doctor.svg',
    content:
      "Hi, I'm Linda. I have one older sister and one younger brother. We all have different dreams for our future jobs. My dream job is to be a doctor. I want to take care of people when they're sick. My sister Lucy would like to be a famous singer in the future. She loves singing songs from her favourite movies. My brother Tom would like to be a firefighter when he grows up. He wants to help people and keep them safe from fires.",
  }),
  wbPassage({
    id: 'g5-lcs1-u5-p2',
    title: 'Unit 5 (Luyện chuyên sâu) – Ex.11: John’s Letter to Diana',
    page: 63,
    sourceDocument: SRC,
    imageAsset: '/assets/illustrations/wb-gardener.png',
    content:
      'Hi Diana,\nLast week, we (1) _______ a survey about our future jobs. It was great. I would like to be a gardener (2) _______ the future. I love to spend my free time in the garden. I want to take care of green plants and beautiful flowers. Kim would like to be a (3) _______. She likes cooking and making delicious (4) _______ for her family and friends. Tell me about your future job. What would you like (5) _______?\nBest wishes,\nJohn',
  }),
  wbPassage({
    id: 'g5-lcs1-u6-p1',
    title: 'Unit 6 (Luyện chuyên sâu) – Ex.11 & Ex.12: Lily’s School in London',
    page: 74,
    sourceDocument: SRC,
    imageAsset: '/assets/illustrations/wb-school.png',
    content:
      'My name is Lily. My school is a large school in Oxford Street, London. It has a music room and a library. The music room is my favourite room. It is on the first floor. You go along the corridor and turn left. I always study music here. There are many musical instruments in this room. The library is on the ground floor. You go downstairs, and it is on the right. I often read books with my classmates here.',
  }),
];

export const G5_INTENSIVE_HK1_U5_U6_PASSAGES: PassageItem[] = RAW_PASSAGES.map((p) => ({
  ...p,
  grade: 5 as const,
}));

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

const RAW_QUESTIONS: QuestionItem[] = [
  // =========================================================================
  // UNIT 5: MY FUTURE JOB (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 58–66)
  // =========================================================================

  // Exercise 1 (tr. 58): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['writer', 'teacher', 'farmer', 'arrive'], ans: 3, vi: "arrive /əˈraɪv/ nhấn âm 2; writer, teacher, farmer nhấn âm 1." },
      { num: 2, opts: ['report', 'doctor', 'dentist', 'garden'], ans: 0, vi: "report /rɪˈpɔːt/ nhấn âm 2; doctor, dentist, garden nhấn âm 1." },
      { num: 3, opts: ['artist', 'prefer', 'future', 'singer'], ans: 1, vi: "prefer /prɪˈfɜː(r)/ nhấn âm 2; artist, future, singer nhấn âm 1." },
      { num: 4, opts: ['worker', 'actor', 'police', 'children'], ans: 2, vi: "police /pəˈliːs/ nhấn âm 2; worker, actor, children nhấn âm 1." },
      { num: 5, opts: ['people', 'enjoy', 'because', 'prepare'], ans: 0, vi: "people /ˈpiːpl/ nhấn âm 1; enjoy, because, prepare nhấn âm 2." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u5-ex1-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.1 (Odd Stress)',
      page: 58,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Danh từ nghề nghiệp 2 âm tiết Unit 5)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 2 (tr. 58): Mark the stress of the words in the box (ColumnSort 9 từ #1–9)
  wbColumnSort({
    id: 'g5-lcs1-u5-ex2-1',
    unitId: 'g5-unit-5',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.2 (Word Stress Sort)',
    page: 58,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 9 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Mark the stress of the words in the box (0. \'writer là ví dụ).',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'writer, 'artist", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: ar'rive, re'port", accentColor: 'violet' },
    ],
    items: [
      { text: 'arrive', correctColumnId: 's2', ipa: '/əˈraɪv/' },
      { text: 'story', correctColumnId: 's1', ipa: '/ˈstɔːri/' },
      { text: 'report', correctColumnId: 's2', ipa: '/rɪˈpɔːt/' },
      { text: 'artist', correctColumnId: 's1', ipa: '/ˈɑːtɪst/' },
      { text: 'address', correctColumnId: 's2', ipa: '/əˈdres/' },
      { text: 'prefer', correctColumnId: 's2', ipa: '/prɪˈfɜː(r)/' },
      { text: 'doctor', correctColumnId: 's1', ipa: '/ˈdɒktə(r)/' },
      { text: 'garden', correctColumnId: 's1', ipa: '/ˈɡɑːdn/' },
      { text: 'provide', correctColumnId: 's2', ipa: '/prəˈvaɪd/' },
    ],
    grammarPoint: 'Word Stress (Unit 5)',
    explanationVi: "Trọng âm 1: 'story, 'artist, 'doctor, 'garden. Trọng âm 2: ar'rive, re'port, a'ddress, pre'fer, pro'vide.",
  }),

  // Phonics Studio Odd-Sound bonus for Unit 5 (2 câu)
  wbMcq({
    id: 'g5-lcs1-u5-ph-1',
    unitId: 'g5-unit-5',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ngữ âm (Odd Sound)',
    page: 58,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. wr[i]ter   B. f[i]refighter   C. dr[i]ver   D. s[i]nger',
    options: ['writer', 'firefighter', 'driver', 'singer'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /aɪ/ vs /ɪ/',
    explanationVi: 'singer phát âm /ɪ/; writer, firefighter, driver phát âm /aɪ/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u5-ph-2',
    unitId: 'g5-unit-5',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ngữ âm (Odd Sound)',
    page: 58,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. t[ea]cher   B. r[ea]d   C. cl[ea]n   D. h[ea]lth',
    options: ['teacher', 'read', 'clean', 'health'],
    correctIndex: 3,
    grammarPoint: 'Vowel Digraph ea: /iː/ vs /e/',
    explanationVi: 'health phát âm /e/; teacher, read, clean phát âm /iː/.',
  }),

  // Exercise 3 (tr. 58–59): Look and match the pictures with the correct words (8 cặp)
  wbMatch({
    id: 'g5-lcs1-u5-ex3-1',
    unitId: 'g5-unit-5',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.3 (Picture Matching)',
    page: 58,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối 8 bức tranh nghề nghiệp với đúng tên nghề tương ứng.',
    questionText: 'Look and match the pictures with the correct job words.',
    pairs: [
      { leftText: 'Tranh 1', leftImageAsset: '/assets/illustrations/wb-fireman.png', rightLetter: 'E', rightText: 'firefighter' },
      { leftText: 'Tranh 2', leftImageAsset: '/assets/g5-intensive-hk1/u5-chef.svg', rightLetter: 'F', rightText: 'cook' },
      { leftText: 'Tranh 3', leftImageAsset: '/assets/adv-hk2/u12-doctor.svg', rightLetter: 'B', rightText: 'doctor' },
      { leftText: 'Tranh 4', leftImageAsset: '/assets/g5-adv-hk1/u5-journalist.svg', rightLetter: 'A', rightText: 'reporter' },
      { leftText: 'Tranh 5', leftImageAsset: '/assets/illustrations/wb-gardener.png', rightLetter: 'C', rightText: 'gardener' },
      { leftText: 'Tranh 6', leftImageAsset: '/assets/illustrations/wb-r3-policeman.png', rightLetter: 'H', rightText: 'policeman' },
      { leftText: 'Tranh 7', leftImageAsset: '/assets/illustrations/wb-driver.png', rightLetter: 'D', rightText: 'driver' },
      { leftText: 'Tranh 8', leftImageAsset: '/assets/illustrations/wb-worker.png', rightLetter: 'G', rightText: 'worker' },
    ],
    grammarPoint: 'Jobs Vocabulary',
    explanationVi: 'Đáp án chuẩn: 1–E (firefighter), 2–F (cook), 3–B (doctor), 4–A (reporter), 5–C (gardener), 6–H (policeman), 7–D (driver), 8–G (worker).',
  }),

  // Exercise 4 (tr. 59–60): Pick out a redundant letter to make the correct word (8 câu)
  ...(
    [
      { num: 1, bad: 'writear', ans: 'writer', vi: 'Bỏ chữ "a" thừa → writer (nhà văn).' },
      { num: 2, bad: 'fuiture', ans: 'future', vi: 'Bỏ chữ "i" thừa → future (tương lai).' },
      { num: 3, bad: 'firesfighter', ans: 'firefighter', vi: 'Bỏ chữ "s" thừa → firefighter (lính cứu hỏa).' },
      { num: 4, bad: 'stoery', ans: 'story', vi: 'Bỏ chữ "e" thừa → story (câu chuyện).' },
      { num: 5, bad: 'grpow', ans: 'grow', vi: 'Bỏ chữ "p" thừa → grow (trồng cây).' },
      { num: 6, bad: 'rieport', ans: 'report', vi: 'Bỏ chữ "i" thừa → report (đưa tin, báo cáo).' },
      { num: 7, bad: 'chilldren', ans: 'children', vi: 'Bỏ 1 chữ "l" thừa → children (trẻ em).' },
      { num: 8, bad: 'flowere', ans: 'flower', vi: 'Bỏ chữ "e" thừa cuối → flower (bông hoa).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u5-ex4-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.4 (Remove Extra Letter)',
      page: 59,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Bỏ đi 1 chữ cái bị thừa trong từ và viết lại từ tiếng Anh đúng.',
      questionText: `Pick out a redundant letter to make the correct word: "${it.bad}" → _______`,
      answers: [it.ans],
      grammarPoint: 'Spelling (Unit 5)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 60–61): Look at the pictures and tick ✓ (True) or cross ✗ (False) (8 câu)
  ...(
    [
      { num: 1, phrase: 'report the news', isTrue: false, img: '/assets/g5-adv-hk1/u5-artist.svg', vi: 'Tranh vẽ họa sĩ đang vẽ tranh (paint pictures), không phải report the news → False (✗).' },
      { num: 2, phrase: 'write stories', isTrue: true, img: '/assets/g5-adv-hk1/u5-writer.svg', vi: 'Tranh vẽ bạn nhỏ đang viết truyện → True (✓).' },
      { num: 3, phrase: 'grow flowers', isTrue: false, img: '/assets/illustrations/wb-act-cleanfloor.png', vi: 'Tranh vẽ bạn gái đang quét nhà, không phải trồng hoa → False (✗).' },
      { num: 4, phrase: 'help people', isTrue: true, img: '/assets/g5-adv-hk1/u3-helpful.svg', vi: 'Tranh vẽ bạn nhỏ đang giúp đỡ người khác → True (✓).' },
      { num: 5, phrase: 'paint pictures', isTrue: false, img: '/assets/illustrations/wb-readbook.png', vi: 'Tranh vẽ bạn nhỏ đang đọc sách, không phải vẽ tranh → False (✗).' },
      { num: 6, phrase: 'cook delicious food', isTrue: true, img: '/assets/illustrations/wb-u14-cooking.png', vi: 'Tranh vẽ bạn nhỏ đang nấu ăn → True (✓).' },
      { num: 7, phrase: 'sing songs', isTrue: false, img: '/assets/illustrations/wb-act-dance.png', vi: 'Tranh vẽ bạn nhỏ đang nhảy múa, không phải hát → False (✗).' },
      { num: 8, phrase: 'play the piano', isTrue: false, img: '/assets/illustrations/wb-guitar.png', vi: 'Tranh vẽ bạn nhỏ đang chơi đàn ghi-ta (guitar), không phải piano → False (✗).' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u5-ex5-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.5 (Picture Tick/Cross)',
      page: 60,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và chọn True (✓ đúng) hoặc False (✗ sai) với cụm từ mô tả.',
      statement: `Picture ${it.num}: ${it.phrase}`,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 61): Circle the odd one out (10 câu)
  ...(
    [
      { num: 1, opts: ['reporter', 'teacher', 'doctor', 'future'], ans: 3, vi: 'future (tương lai) không phải nghề nghiệp; reporter, teacher, doctor là nghề nghiệp.' },
      { num: 2, opts: ['grow', 'help', 'people', 'talk'], ans: 2, vi: 'people là danh từ; grow, help, talk là động từ.' },
      { num: 3, opts: ['interesting', 'gardener', 'writer', 'driver'], ans: 0, vi: 'interesting là tính từ; gardener, writer, driver là nghề nghiệp.' },
      { num: 4, opts: ['nurse', 'sing', 'play', 'teach'], ans: 0, vi: 'nurse là danh từ nghề nghiệp; sing, play, teach là động từ.' },
      { num: 5, opts: ['new', 'violin', 'story', 'flower'], ans: 0, vi: 'new là tính từ; violin, story, flower là danh từ.' },
      { num: 6, opts: ['what', 'why', 'write', 'when'], ans: 2, vi: 'write là động từ; what, why, when là từ để hỏi.' },
      { num: 7, opts: ['firefighter', 'because', 'dentist', 'teacher'], ans: 1, vi: 'because là liên từ; firefighter, dentist, teacher là nghề nghiệp.' },
      { num: 8, opts: ['future', 'past', 'present', 'student'], ans: 3, vi: 'student là danh từ chỉ người; future, past, present chỉ thời gian.' },
      { num: 9, opts: ['interesting', 'interview', 'amazing', 'exciting'], ans: 1, vi: 'interview là danh từ/động từ (phỏng vấn); interesting, amazing, exciting là tính từ.' },
      { num: 10, opts: ['read', 'drive', 'teach', 'artist'], ans: 3, vi: 'artist là danh từ nghề nghiệp; read, drive, teach là động từ.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u5-ex6-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.6 (Odd One Out)',
      page: 61,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 5)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 7 (tr. 61–62): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: 'Hoa would like to be a _______ in the future.', opts: ['teaching', 'teach', 'teaches', 'teacher'], ans: 3, vi: 'Sau mạo từ "a" cần danh từ chỉ nghề nghiệp → teacher.' },
      { num: 2, q: "What's her _______? – She's a writer.", opts: ['job', 'subject', 'sport', 'nationality'], ans: 0, vi: "Trả lời 'She's a writer' → câu hỏi hỏi về nghề nghiệp: What's her job?" },
      { num: 3, q: "Mark likes growing flowers. He'd like to be a _______ in the future.", opts: ['doctor', 'firefighter', 'gardener', 'reporter'], ans: 2, vi: 'Thích trồng hoa → gardener (người làm vườn).' },
      { num: 4, q: '_______ would you like to be a singer? – Because I like singing.', opts: ['What', 'Why', 'When', 'Where'], ans: 1, vi: 'Trả lời bắt đầu bằng "Because..." → câu hỏi dùng "Why".' },
      { num: 5, q: 'Ngoc Anh would like _______ people in the future.', opts: ['to help', 'helping', 'helps', 'help'], ans: 0, vi: 'Cấu trúc: would like + to V → would like to help.' },
      { num: 6, q: "What _______ to be in the future? – She'd like to be a nurse.", opts: ['would she likes', 'is she like', 'would she like', 'she like'], ans: 2, vi: 'Mẫu câu hỏi nghề nghiệp tương lai: What would she like to be in the future?' },
      { num: 7, q: 'My sister would like to be a _______ because she wants to report the news.', opts: ['doctor', 'reporter', 'teacher', 'firefighter'], ans: 1, vi: 'Đưa tin (report the news) → reporter (phóng viên).' },
      { num: 8, q: "My father is a _______. He helps people when there's a fire.", opts: ['cook', 'firefighter', 'driver', 'writer'], ans: 1, vi: 'Giúp mọi người khi có hỏa hoạn → firefighter (lính cứu hỏa).' },
      { num: 9, q: 'Kim would like to _______ trees and flowers in the future.', opts: ['read', 'write', 'sing', 'plant'], ans: 3, vi: 'plant trees and flowers: trồng cây và hoa.' },
      { num: 10, q: 'I would like to be a writer because I want to _______ stories for children.', opts: ['cook', 'paint', 'write', 'help'], ans: 2, vi: 'Nhà văn (writer) thì viết truyện (write stories).' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u5-ex7-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.7 (Grammar MCQ)',
      page: 61,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Would like to be / Why would ... like to be ...?',
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 62): Read the introduction and write the most suitable job for each person (5 câu)
  ...(
    [
      { num: 1, name: 'Nam', intro: 'I love writing stories. I have a special notebook where I write down all my adventures. Sometimes, I even make comic books with my drawings and stories.', ans: ['writer', 'a writer'], img: '/assets/g5-adv-hk1/u5-writer.svg', vi: 'Thích viết truyện và làm truyện tranh → writer (nhà văn).' },
      { num: 2, name: 'Duong', intro: "I love drawing and painting. My room is full of colourful drawings of animals and superheroes. When I'm not drawing, I like collecting different coloured pencils and markers.", ans: ['artist', 'an artist'], img: '/assets/g5-adv-hk1/u5-artist.svg', vi: 'Thích vẽ tranh và tô màu → artist (họa sĩ).' },
      { num: 3, name: 'Linh', intro: 'I love playing musical instruments like guitar and piano. My favourite thing to do is write songs and play them for my friends. Music makes me feel happy and calm.', ans: ['musician', 'a musician'], img: '/assets/adv-hk1/u8-musician.svg', vi: 'Thích chơi nhiều nhạc cụ và sáng tác bài hát → musician (nhạc sĩ).' },
      { num: 4, name: 'Hanh', intro: 'I like planting flowers and vegetables in my garden. I have my own little watering can that I use to take care of my plants.', ans: ['gardener', 'a gardener'], img: '/assets/illustrations/wb-gardener.png', vi: 'Thích trồng hoa, rau và chăm sóc cây → gardener (người làm vườn).' },
      { num: 5, name: 'Quang', intro: 'I want to help people take care of their teeth. I have a special toothbrush and toothpaste that I use every day. I want to make sure everyone has a healthy smile.', ans: ['dentist', 'a dentist'], img: '/assets/g5-intensive-hk2/u15-dentist.svg', vi: 'Muốn giúp mọi người chăm sóc răng miệng → dentist (nha sĩ).' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u5-ex8-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.8 (Suitable Job)',
      page: 62,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Đọc lời giới thiệu sở thích và viết tên nghề nghiệp phù hợp nhất (1 từ).',
      questionText: `${it.name}: "${it.intro}"\n→ Suitable job: _______`,
      answers: [...it.ans],
      grammarPoint: 'Jobs & Descriptions',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9 (tr. 63): Read the following text and tick True or False (5 câu)
  ...(
    [
      { num: 1, st: 'Tom is younger than Linda.', isTrue: true, vi: 'Đoạn văn: "one younger brother ... My brother Tom" → True.' },
      { num: 2, st: 'Linda would like to be a teacher.', isTrue: false, vi: 'Đoạn văn: "My dream job is to be a doctor." → False.' },
      { num: 3, st: 'Linda wants to take care of sick people.', isTrue: true, vi: 'Đoạn văn: "I want to take care of people when they\'re sick." → True.' },
      { num: 4, st: 'Lucy would like to be a famous cook.', isTrue: false, vi: 'Đoạn văn: "My sister Lucy would like to be a famous singer..." → False.' },
      { num: 5, st: 'Tom wants to be a firefighter in the future.', isTrue: true, vi: 'Đoạn văn: "My brother Tom would like to be a firefighter when he grows up." → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u5-ex9-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.9 (Reading True/False)',
      page: 63,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u5-p1',
      statement: it.st,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  // Exercise 10 (tr. 63): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, q: 'How many sisters does Linda have?', ans: ['She has one sister.', 'One sister.', 'One.', 'She has 1 sister.'], vi: 'Linda có 1 chị gái: She has one sister.' },
      { num: 2, q: 'What would Linda like to be in the future?', ans: ["She'd like to be a doctor.", 'She would like to be a doctor.', 'A doctor.'], vi: "Linda muốn làm bác sĩ: She'd like to be a doctor." },
      { num: 3, q: "What is Lucy's hobby?", ans: ['Her hobby is singing songs from her favourite movies.', 'Singing songs from her favourite movies.'], vi: 'Đoạn văn: "She loves singing songs from her favourite movies."' },
      { num: 4, q: 'Why would Tom like to be a firefighter?', ans: ['Because he wants to help people and keep them safe from fires.', 'He wants to help people and keep them safe from fires.'], vi: 'Đoạn văn: "He wants to help people and keep them safe from fires."' },
      { num: 5, q: 'Do Linda, Lucy, and Tom have the same dream job?', ans: ["No, they don't."], vi: 'Đoạn văn: "We all have different dreams for our future jobs." → No, they don\'t.' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u5-ex10-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.10 (Reading Q&A)',
      page: 63,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u5-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn và trả lời câu hỏi.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 63–64): Choose the correct options to fill in the blanks (5 câu)
  ...(
    [
      { num: 1, q: 'Chỗ trống (1): Last week, we (1) _______ a survey about our future jobs.', opts: ['do', 'did', 'doing', 'does'], ans: 1, vi: '"Last week" (tuần trước) → quá khứ đơn: did a survey.' },
      { num: 2, q: 'Chỗ trống (2): I would like to be a gardener (2) _______ the future.', opts: ['in', 'on', 'at', 'from'], ans: 0, vi: 'Cụm từ cố định: in the future (trong tương lai).' },
      { num: 3, q: 'Chỗ trống (3): Kim would like to be a (3) _______. She likes cooking...', opts: ['cooker', 'cooks', 'cooking', 'cook'], ans: 3, vi: 'cook = đầu bếp (cooker là nồi cơm điện/bếp nấu).' },
      { num: 4, q: 'Chỗ trống (4): ...making delicious (4) _______ for her family and friends.', opts: ['plants', 'stories', 'food', 'songs'], ans: 2, vi: 'delicious food: món ăn ngon.' },
      { num: 5, q: 'Chỗ trống (5): What would you like (5) _______?', opts: ['being', 'be', 'to be', 'to being'], ans: 2, vi: 'would like + to be → What would you like to be?' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u5-ex11-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.11 (Cloze MCQ)',
      page: 63,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u5-p2',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lá thư của John gửi Diana và chọn đáp án đúng cho mỗi chỗ trống.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 64): Read and number the sentences in the correct order (Manh & Loan)
  wbMatch({
    id: 'g5-lcs1-u5-ex12-1',
    unitId: 'g5-unit-5',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.12 (Dialogue Ordering)',
    page: 64,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Sắp xếp thứ tự đúng (1 → 6) cho đoạn hội thoại giữa Mạnh và Loan.',
    questionText: 'Number the sentences in the correct order (1C đã cho sẵn).',
    pairs: [
      { leftText: 'Câu 1', rightLetter: 'C', rightText: 'Manh: What would you like to be in the future, Loan?' },
      { leftText: 'Câu 2', rightLetter: 'E', rightText: "Loan: I'd like to be an artist. What about you?" },
      { leftText: 'Câu 3', rightLetter: 'A', rightText: "Manh: I'd like to be a driver." },
      { leftText: 'Câu 4', rightLetter: 'D', rightText: 'Loan: Really? Why would you like to be a driver?' },
      { leftText: 'Câu 5', rightLetter: 'F', rightText: 'Manh: Because I like to travel to different places.' },
      { leftText: 'Câu 6', rightLetter: 'B', rightText: "Loan: That's so amazing, Manh." },
    ],
    grammarPoint: 'Dialogue Flow (Future Jobs)',
    explanationVi: 'Thứ tự đúng: 1–C → 2–E → 3–A → 4–D → 5–F → 6–B.',
  }),

  // Exercise 13 (tr. 64): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      { num: 1, tokens: ['in', 'to', 'she', 'the future?', 'like', 'What', 'be', 'would'], ans: ['What would she like to be in the future?'], vi: 'What would she like to be in the future?' },
      { num: 2, tokens: ['to', 'would', 'brother', 'My', 'policeman.', 'be', 'like', 'a'], ans: ['My brother would like to be a policeman.'], vi: 'My brother would like to be a policeman.' },
      { num: 3, tokens: ['would', 'a doctor?', 'to be', 'you', 'Why', 'like'], ans: ['Why would you like to be a doctor?'], vi: 'Why would you like to be a doctor?' },
      { num: 4, tokens: ['I', 'Because', 'help', 'like', 'people.', 'would', 'to'], ans: ['Because I would like to help people.'], vi: 'Because I would like to help people.' },
      { num: 5, tokens: ['I', 'report', 'to be', 'I', 'a reporter', 'the', 'because', 'would like', 'want to', 'news.'], ans: ['I would like to be a reporter because I want to report the news.'], vi: 'I would like to be a reporter because I want to report the news.' },
      { num: 6, tokens: ['his', "What's", 'job?', '-', 'writer.', 'a', "He's"], ans: ["What's his job? - He's a writer."], vi: "What's his job? - He's a writer." },
      { num: 7, tokens: ['and', 'would', 'Jane', 'grow', 'like', 'flowers', 'to', 'plants.'], ans: ['Jane would like to grow flowers and plants.', 'Jane would like to grow plants and flowers.'], vi: 'Jane would like to grow flowers and plants.' },
      { num: 8, tokens: ['you', 'Would', 'a teacher', 'future?', 'like', 'to be', 'the', 'in'], ans: ['Would you like to be a teacher in the future?'], vi: 'Would you like to be a teacher in the future?' },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u5-ex13-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.13 (Word Reorder)',
      page: 64,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 14 (tr. 65): Underline the mistake in each sentence and correct it (6 câu)
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-1',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 1,
    sourceDocument: SRC,
    sentence: 'What would you like to are in the future?',
    wrongToken: 'are',
    replacements: ['be'],
    correctedSentence: 'What would you like to be in the future?',
    explanationVi: 'Sau "would like to" dùng động từ nguyên mẫu "be" (không dùng "are").',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-2',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Kevin would like to be an singer in the future.',
    wrongToken: 'an',
    replacements: ['a'],
    correctedSentence: 'Kevin would like to be a singer in the future.',
    explanationVi: '"singer" bắt đầu bằng phụ âm /s/ → dùng mạo từ "a".',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-3',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 3,
    sourceDocument: SRC,
    sentence: 'Why would she likes to be an artist?',
    wrongToken: 'likes',
    replacements: ['like'],
    correctedSentence: 'Why would she like to be an artist?',
    explanationVi: 'Sau động từ khuyết thiếu "would", động từ giữ nguyên mẫu → like.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-4',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 4,
    sourceDocument: SRC,
    sentence: 'Because she would like to painting pictures.',
    wrongToken: 'painting',
    replacements: ['paint'],
    correctedSentence: 'Because she would like to paint pictures.',
    explanationVi: 'Cấu trúc: would like to + V nguyên mẫu → to paint.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-5',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 5,
    sourceDocument: SRC,
    sentence: 'Would you like to be a report in the future?',
    wrongToken: 'report',
    replacements: ['reporter'],
    correctedSentence: 'Would you like to be a reporter in the future?',
    explanationVi: 'Nghề phóng viên là "reporter" (report là báo cáo / đưa tin).',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u5-ex14-6',
    unitId: 'g5-unit-5',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.14 (Error Correction)',
    page: 65,
    num: 6,
    sourceDocument: SRC,
    sentence: "I'd like to writer many stories for children.",
    wrongToken: 'writer',
    replacements: ['write'],
    correctedSentence: "I'd like to write many stories for children.",
    explanationVi: 'Sau "to" cần động từ nguyên mẫu "write" (viết), không dùng danh từ "writer".',
  }),

  // Exercise 15 (tr. 65–66): Make sentences using given words (5 câu MultiBlank)
  ...(
    [
      { num: 1, name: 'Peter', pron: 'he', Pron: 'He', artJob: 'a musician', reason: 'play many musical instruments' },
      { num: 2, name: 'Mary', pron: 'she', Pron: 'She', artJob: 'a writer', reason: 'write stories for children' },
      { num: 3, name: 'Nam', pron: 'he', Pron: 'He', artJob: 'an actor', reason: 'act in famous films' },
      { num: 4, name: 'Lucy', pron: 'she', Pron: 'She', artJob: 'a reporter', reason: 'report the news' },
      { num: 5, name: 'Mai', pron: 'she', Pron: 'She', artJob: 'a teacher', reason: 'teach children' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u5-ex15-${it.num}`,
      unitId: 'g5-unit-5',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 5 · Ex.15 (Cue Q&A)',
      page: 65,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào từ gợi ý, hoàn thành câu trả lời cho cả 2 câu hỏi về nghề nghiệp mơ ước và lý do.',
      questionText: `Từ gợi ý: ${it.name} / ${it.artJob.replace(/^an?\s+/, '')} / ${it.reason}`,
      segments: [
        `Q1: What would ${it.name} like to be in the future? → A1: `,
        `.\nQ2: Why would ${it.pron} like to be ${it.artJob}? → A2: `,
        '.',
      ],
      blanks: [
        { answers: [`${it.Pron}'d like to be ${it.artJob}`, `${it.Pron} would like to be ${it.artJob}`] },
        { answers: [`Because ${it.pron}'d like to ${it.reason}`, `Because ${it.pron} would like to ${it.reason}`] },
      ],
      grammarPoint: 'Would like to be & Reason',
      explanationVi: `${it.Pron}'d like to be ${it.artJob}. Because ${it.pron}'d like to ${it.reason}.`,
    })
  ),

  // =========================================================================
  // UNIT 6: OUR SCHOOL ROOMS (Luyện chuyên sâu Ngữ pháp & Từ vựng 5 – Tập 1, tr. 70–77)
  // =========================================================================

  // Exercise 1 (tr. 70): Put the words into the correct column depending on the stressed syllable
  wbColumnSort({
    id: 'g5-lcs1-u6-ex1-1',
    unitId: 'g5-unit-6',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.1 (Word Stress Sort)',
    page: 70,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Kéo thả 10 từ vào đúng cột trọng âm (Âm tiết 1 hay Âm tiết 2).',
    questionText: 'Put the words into the correct column depending on the stressed syllable.',
    columns: [
      { id: 's1', title: 'Stress on the 1st syllable (Trọng âm 1)', subtitle: "/ˈ••/ — VD: 'corridor, 'library", accentColor: 'sky' },
      { id: 's2', title: 'Stress on the 2nd syllable (Trọng âm 2)', subtitle: "/•ˈ•/ — VD: up'stairs, down'stairs", accentColor: 'violet' },
    ],
    items: [
      { text: 'downstairs', correctColumnId: 's2', ipa: '/ˌdaʊnˈsteəz/' },
      { text: 'corridor', correctColumnId: 's1', ipa: '/ˈkɒrɪdɔː(r)/' },
      { text: 'along', correctColumnId: 's2', ipa: '/əˈlɒŋ/' },
      { text: 'busy', correctColumnId: 's1', ipa: '/ˈbɪzi/' },
      { text: 'library', correctColumnId: 's1', ipa: '/ˈlaɪbrəri/' },
      { text: 'classroom', correctColumnId: 's1', ipa: '/ˈklɑːsruːm/' },
      { text: 'upstairs', correctColumnId: 's2', ipa: '/ˌʌpˈsteəz/' },
      { text: 'playground', correctColumnId: 's1', ipa: '/ˈpleɪɡraʊnd/' },
      { text: 'building', correctColumnId: 's1', ipa: '/ˈbɪldɪŋ/' },
      { text: 'music', correctColumnId: 's1', ipa: '/ˈmjuːzɪk/' },
    ],
    grammarPoint: 'Word Stress (Unit 6: upstairs / downstairs)',
    explanationVi: "Trọng âm 1: 'corridor, 'busy, 'library, 'classroom, 'playground, 'building, 'music. Trọng âm 2: down'stairs, a'long, up'stairs.",
  }),

  // Exercise 2 (tr. 70): Find the word with different stress in each line (5 câu)
  ...(
    [
      { num: 1, opts: ['upstairs', 'second', 'along', 'downstairs'], ans: 1, vi: "second /ˈsekənd/ nhấn âm 1; upstairs, along, downstairs nhấn âm 2." },
      { num: 2, opts: ['morning', 'clever', 'relax', 'classroom'], ans: 2, vi: "relax /rɪˈlæks/ nhấn âm 2; morning, clever, classroom nhấn âm 1." },
      { num: 3, opts: ['ahead', 'picture', 'music', 'building'], ans: 0, vi: "ahead /əˈhed/ nhấn âm 2; picture, music, building nhấn âm 1." },
      { num: 4, opts: ['rainy', 'begin', 'lion', 'student'], ans: 1, vi: "begin /bɪˈɡɪn/ nhấn âm 2; rainy, lion, student nhấn âm 1." },
      { num: 5, opts: ['lesson', 'homework', 'repeat', 'teacher'], ans: 2, vi: "repeat /rɪˈpiːt/ nhấn âm 2; lesson, homework, teacher nhấn âm 1." },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u6-ex2-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'phonetics',
      skillId: 'phonics',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.2 (Odd Stress)',
      page: 70,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ có trọng âm khác với các từ còn lại.',
      questionText: 'Find the word with different stress in each line.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Word Stress (Unit 6)',
      explanationVi: it.vi,
    })
  ),

  // Phonics Studio Odd-Sound bonus for Unit 6 (2 câu)
  wbMcq({
    id: 'g5-lcs1-u6-ph-1',
    unitId: 'g5-unit-6',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ngữ âm (Odd Sound)',
    page: 69,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. f[i]rst   B. th[i]rd   C. g[i]rl   D. l[i]brary',
    options: ['first', 'third', 'girl', 'library'],
    correctIndex: 3,
    grammarPoint: 'Vowel Sounds /ɜː/ vs /aɪ/',
    explanationVi: 'library phát âm /aɪ/; first, third, girl phát âm /ɜː/.',
  }),
  wbMcq({
    id: 'g5-lcs1-u6-ph-2',
    unitId: 'g5-unit-6',
    part: 'phonetics',
    skillId: 'phonics',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ngữ âm (Odd Sound)',
    page: 69,
    num: 2,
    sourceDocument: SRC,
    instruction: 'Chọn từ có phần gạch chân phát âm khác với các từ còn lại.',
    questionText: 'Choose the word whose underlined part is pronounced differently: A. fl[oo]r   B. d[oo]r   C. b[oo]k   D. p[oo]r',
    options: ['floor', 'door', 'book', 'poor'],
    correctIndex: 2,
    grammarPoint: 'Vowel Digraph oo: /ɔː/ vs /ʊ/',
    explanationVi: 'book phát âm /ʊ/; floor, door (và poor trong Anh-Anh chuẩn /pɔː/) phát âm /ɔː/.',
  }),

  // Exercise 3 (tr. 70): Look at the pictures and complete the words with missing letters (8 câu)
  ...(
    [
      { num: 1, tpl: 'a_t ro__', ans: 'art room', img: '/assets/illustrations/wb-art.png', vi: 'art room: phòng mỹ thuật.' },
      { num: 2, tpl: 'c_m_u_er room', ans: 'computer room', img: '/assets/illustrations/wb-computerroom.png', vi: 'computer room: phòng máy tính.' },
      { num: 3, tpl: 'l_b_ar_', ans: 'library', img: '/assets/illustrations/wb-library.png', vi: 'library: thư viện.' },
      { num: 4, tpl: '_us_c _oom', ans: 'music room', img: '/assets/illustrations/wb-music.png', vi: 'music room: phòng âm nhạc.' },
      { num: 5, tpl: 'co__id_r', ans: 'corridor', img: '/assets/g5-adv-hk1/u6-corridor.svg', vi: 'corridor: hành lang.' },
      { num: 6, tpl: 't_rn r_gh_', ans: 'turn right', img: '/assets/illustrations/wb-r4-turn-right.png', vi: 'turn right: rẽ phải.' },
      { num: 7, tpl: 'd_w_sta_rs', ans: 'downstairs', img: '/assets/g5-adv-hk1/u6-downstairs.svg', vi: 'downstairs: xuống tầng dưới.' },
      { num: 8, tpl: 'th_r_ fl_or', ans: 'third floor', img: '/assets/g5-intensive-hk1/u6-third-floor.svg', vi: 'third floor: tầng ba.' },
    ] as const
  ).map((it) =>
    wbFillLetters({
      id: `g5-lcs1-u6-ex3-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.3 (Missing Letters)',
      page: 70,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: it.img,
      instruction: 'Nhìn tranh và điền các chữ cái còn thiếu để hoàn thành từ/cụm từ.',
      questionText: `Look at the picture and complete the word: ${it.tpl}`,
      template: it.tpl,
      answer: it.ans,
      explanationVi: it.vi,
    })
  ),

  // Exercise 4 (tr. 71): Complete the sentences with the words you've found in Exercise 3 (8 câu)
  ...(
    [
      { num: 1, q: "We usually read books in the _______ because it's very quiet.", ans: ['library'], vi: 'Đọc sách ở nơi yên tĩnh → library (thư viện).' },
      { num: 2, q: 'Go along the _______ and you can see the art room.', ans: ['corridor'], vi: 'Go along the corridor: đi dọc theo hành lang.' },
      { num: 3, q: 'There are many musical instruments in the _______.', ans: ['music room'], vi: 'Có nhiều nhạc cụ trong phòng âm nhạc → music room.' },
      { num: 4, q: 'Our classroom is on the _______.', ans: ['third floor'], vi: 'on the third floor: ở tầng ba.' },
      { num: 5, q: 'Could you tell me the way to the canteen, please? – Go _______.', ans: ['downstairs'], vi: 'Go downstairs: đi xuống cầu thang.' },
      { num: 6, q: 'We learn how to use a computer in the _______.', ans: ['computer room'], vi: 'Học sử dụng máy tính ở phòng máy tính → computer room.' },
      { num: 7, q: 'My favourite room is the _______ because I like drawing.', ans: ['art room'], vi: 'Thích vẽ → phòng mỹ thuật (art room).' },
      { num: 8, q: 'Could you tell me the way to Class 5A, please? – Go past the library and _______.', ans: ['turn right'], vi: 'Go past the library and turn right: đi qua thư viện rồi rẽ phải.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs1-u6-ex4-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.4 (Word Bank)',
      page: 71,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ/cụm từ tìm được ở Bài 3 để hoàn thành câu.',
      questionText: it.q,
      wordBank: ['art room', 'computer room', 'library', 'music room', 'corridor', 'turn right', 'downstairs', 'third floor'],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 5 (tr. 71): Circle the odd one out (6 câu)
  ...(
    [
      { num: 1, opts: ['second', 'floor', 'first', 'third'], ans: 1, vi: 'floor là danh từ (tầng); second, first, third là số thứ tự.' },
      { num: 2, opts: ['classroom', 'library', 'school', 'turn'], ans: 3, vi: 'turn là động từ (rẽ); classroom, library, school là danh từ chỉ nơi chốn.' },
      { num: 3, opts: ['draw', 'read', 'go', 'along'], ans: 3, vi: 'along là giới từ/trạng từ (dọc theo); draw, read, go là động từ.' },
      { num: 4, opts: ['first', 'two', 'three', 'four'], ans: 0, vi: 'first là số thứ tự; two, three, four là số đếm.' },
      { num: 5, opts: ['computer', 'music', 'upstairs', 'art'], ans: 2, vi: 'upstairs là trạng từ chỉ hướng; computer, music, art là tên môn/phòng học.' },
      { num: 6, opts: ['could', 'where', 'may', 'should'], ans: 1, vi: 'where là từ để hỏi; could, may, should là động từ khuyết thiếu.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u6-ex5-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'vocabulary',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.5 (Odd One Out)',
      page: 71,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn từ khác loại với ba từ còn lại.',
      questionText: 'Circle the odd one out.',
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'Vocabulary Classification (Unit 6)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 6 (tr. 71–72): Look and match the phrases with the correct pictures (8 cặp)
  wbMatch({
    id: 'g5-lcs1-u6-ex6-1',
    unitId: 'g5-unit-6',
    part: 'vocabulary',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.6 (Picture Matching)',
    page: 71,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối 8 cụm từ chỉ đường / số tầng với đúng hình ảnh tương ứng.',
    questionText: 'Look and match the phrases with the correct pictures.',
    pairs: [
      { leftText: '1. go upstairs', rightLetter: 'F', rightText: 'Hình F (đi lên cầu thang)', rightImageAsset: '/assets/g5-adv-hk1/u6-upstairs.svg' },
      { leftText: '2. fourth floor', rightLetter: 'D', rightText: 'Hình D (tầng 4)', rightImageAsset: '/assets/g5-adv-hk1/u6-floor.svg' },
      { leftText: '3. turn right', rightLetter: 'G', rightText: 'Hình G (rẽ phải)', rightImageAsset: '/assets/illustrations/wb-r4-turn-right.png' },
      { leftText: '4. turn left', rightLetter: 'A', rightText: 'Hình A (rẽ trái)', rightImageAsset: '/assets/illustrations/wb-r4-turn-left.png' },
      { leftText: '5. first floor', rightLetter: 'H', rightText: 'Hình H (tầng 1)', rightImageAsset: '/assets/g5-intensive-hk1/u6-first-floor.svg' },
      { leftText: '6. go downstairs', rightLetter: 'B', rightText: 'Hình B (đi xuống cầu thang)', rightImageAsset: '/assets/g5-adv-hk1/u6-downstairs.svg' },
      { leftText: '7. second floor', rightLetter: 'C', rightText: 'Hình C (tầng 2)', rightImageAsset: '/assets/g5-intensive-hk1/u6-second-floor.svg' },
      { leftText: '8. third floor', rightLetter: 'E', rightText: 'Hình E (tầng 3)', rightImageAsset: '/assets/g5-intensive-hk1/u6-third-floor.svg' },
    ],
    grammarPoint: 'Floors & Directions',
    explanationVi: 'Đáp án chuẩn: 1–F, 2–D, 3–G, 4–A, 5–H, 6–B, 7–C, 8–E.',
  }),

  // Exercise 7 (tr. 72–73): Look at the school map picture and answer the questions (4 câu)
  ...(
    [
      { num: 1, q: "Where's the computer room? (Xem sơ đồ: tầng 1 gồm Library & Computer room; tầng 2 gồm Class 5B & Art room; tầng 3 gồm Music room)", ans: ["It's on the first floor.", 'It is on the first floor.'], vi: "Computer room ở tầng 1 → It's on the first floor." },
      { num: 2, q: "Where's the art room?", ans: ["It's on the second floor.", 'It is on the second floor.'], vi: "Art room ở tầng 2 → It's on the second floor." },
      { num: 3, q: "Where's the music room?", ans: ["It's on the third floor.", 'It is on the third floor.'], vi: "Music room ở tầng 3 → It's on the third floor." },
      { num: 4, q: "Where's Class 5B?", ans: ["It's on the second floor.", 'It is on the second floor.'], vi: "Class 5B ở tầng 2 → It's on the second floor." },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u6-ex7-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.7 (School Map Q&A)',
      page: 72,
      num: it.num,
      sourceDocument: SRC,
      imageAsset: '/assets/g5-intensive-hk1/u6-school-map.svg',
      instruction: 'Quan sát sơ đồ các phòng học trong trường và trả lời vị trí tầng (It\'s on the ... floor.).',
      questionText: it.q,
      answers: [...it.ans],
      grammarPoint: "Where's the ...? – It's on the ... floor.",
      explanationVi: it.vi,
    })
  ),

  // Exercise 8 (tr. 73–74): Choose the correct options to complete the sentences (10 câu)
  ...(
    [
      { num: 1, q: "_______'s the art room? – It's on the second floor.", opts: ['Why', 'What', 'Where', 'When'], ans: 2, vi: "Hỏi vị trí phòng học → Where's the art room?" },
      { num: 2, q: 'Could you _______ me the way to the library, please?', opts: ['play', 'tell', 'watch', 'go'], ans: 1, vi: 'Mẫu câu hỏi đường: Could you tell me the way to...?' },
      { num: 3, q: 'Go along the corridor and _______ left.', opts: ['turn', 'have', 'read', 'see'], ans: 0, vi: 'turn left: rẽ trái.' },
      { num: 4, q: 'The music room and the computer room are _______ the ground floor.', opts: ['on', 'in', 'of', 'to'], ans: 0, vi: 'Trước tầng dùng giới từ "on" → on the ground floor.' },
      { num: 5, q: 'Tom is looking _______ the library. He wants to read some books.', opts: ['to', 'of', 'up', 'for'], ans: 3, vi: 'look for: tìm kiếm.' },
      { num: 6, q: 'My favourite room is the _______ because IT is my favourite subject.', opts: ['library', 'computer room', 'music room', 'art room'], ans: 1, vi: 'Môn Tin học (IT) học ở computer room (phòng máy tính).' },
      { num: 7, q: 'The music room is _______ the left.', opts: ['for', 'in', 'on', 'at'], ans: 2, vi: 'on the left: ở bên trái.' },
      { num: 8, q: 'Could you tell me the _______ to the art room, please?', opts: ['way', 'sport', 'subject', 'animal'], ans: 0, vi: 'tell me the way to...: chỉ đường tới...' },
      { num: 9, q: 'Our classroom is on the _______ floor.', opts: ['three', 'second', 'one', 'four'], ans: 1, vi: 'Chỉ tầng dùng số thứ tự → on the second floor.' },
      { num: 10, q: "Lan's favourite room is the _______ because she likes singing and playing the guitar.", opts: ['library', 'computer room', 'music room', 'art room'], ans: 2, vi: 'Thích hát và chơi đàn ghi-ta → music room.' },
    ] as const
  ).map((it) =>
    wbMcq({
      id: `g5-lcs1-u6-ex8-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.8 (Grammar MCQ)',
      page: 73,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
      questionText: it.q,
      options: [...it.opts],
      correctIndex: it.ans,
      grammarPoint: 'School Rooms & Giving Directions',
      explanationVi: it.vi,
    })
  ),

  // Exercise 9 (tr. 74): Match the question in column A with the suitable answer in column B
  wbMatch({
    id: 'g5-lcs1-u6-ex9-1',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.9 (Q&A Matching)',
    page: 74,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Nối câu hỏi ở cột A với câu trả lời phù hợp ở cột B.',
    questionText: 'Match the question in column A with the suitable answer in column B.',
    pairs: [
      { leftText: '1. Could you show us around your school?', rightLetter: 'D', rightText: 'Yes, of course.' },
      { leftText: "2. Where's the computer room?", rightLetter: 'A', rightText: "It's on the third floor." },
      { leftText: '3. What are you looking for?', rightLetter: 'F', rightText: "I'm looking for the art room." },
      { leftText: '4. Could you tell me the way to the library, please?', rightLetter: 'C', rightText: 'Go past the music room and turn right.' },
      { leftText: "5. What's your favourite room?", rightLetter: 'B', rightText: 'My favourite room is the computer room.' },
      { leftText: '6. Is the music room on the ground floor?', rightLetter: 'E', rightText: "No, it isn't. It's on the second floor." },
    ],
    grammarPoint: 'Questions & Answers (Unit 6)',
    explanationVi: 'Đáp án chuẩn: 1–D, 2–A, 3–F, 4–C, 5–B, 6–E.',
  }),

  // Exercise 10 (tr. 74): Fill in the blanks with the correct preposition "in, on, to, for" (6 câu)
  ...(
    [
      { num: 1, q: 'My classroom is _______ the third floor.', ans: ['on'], vi: 'on the third floor: ở tầng ba.' },
      { num: 2, q: 'Could you tell me the way _______ the music room?', ans: ['to'], vi: 'the way to...: đường tới...' },
      { num: 3, q: 'My school is _______ the centre of Ho Chi Minh City.', ans: ['in'], vi: 'in the centre of...: ở trung tâm của...' },
      { num: 4, q: "Ben is looking _______ the library. He doesn't know where it is.", ans: ['for'], vi: 'look for: tìm kiếm.' },
      { num: 5, q: 'There is a beautiful picture _______ the wall.', ans: ['on'], vi: 'on the wall: ở trên tường.' },
      { num: 6, q: 'We usually paint pictures _______ the art room.', ans: ['in'], vi: 'in the art room: ở trong phòng mỹ thuật.' },
    ] as const
  ).map((it) =>
    wbWordBank({
      id: `g5-lcs1-u6-ex10-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'grammar',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.10 (Prepositions)',
      page: 74,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Điền giới từ thích hợp (in, on, to, for) vào chỗ trống.',
      questionText: it.q,
      wordBank: ['in', 'on', 'to', 'for'],
      answers: [...it.ans],
      grammarPoint: 'Prepositions (in / on / to / for)',
      explanationVi: it.vi,
    })
  ),

  // Exercise 11 (tr. 74–75): Read the following text and tick True or False (5 câu)
  ...(
    [
      { num: 1, st: "Lily's school is small.", isTrue: false, vi: 'Đoạn văn: "My school is a large school..." → False.' },
      { num: 2, st: 'Her school has a computer room and a library.', isTrue: false, vi: 'Đoạn văn: "It has a music room and a library." (không nhắc computer room) → False.' },
      { num: 3, st: 'Her favourite room is the music room.', isTrue: true, vi: 'Đoạn văn: "The music room is my favourite room." → True.' },
      { num: 4, st: 'Lily never studies music in the music room.', isTrue: false, vi: 'Đoạn văn: "I always study music here." → False.' },
      { num: 5, st: 'The library is on the ground floor.', isTrue: true, vi: 'Đoạn văn: "The library is on the ground floor." → True.' },
    ] as const
  ).map((it) =>
    wbTrueFalse({
      id: `g5-lcs1-u6-ex11-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.11 (Reading True/False)',
      page: 74,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u6-p1',
      statement: it.st,
      isTrue: it.isTrue,
      explanationVi: it.vi,
    })
  ),

  // Exercise 12 (tr. 75): Read the text again and answer the questions (5 câu)
  ...(
    [
      { num: 1, q: "Where is Lily's school?", ans: ["It's in Oxford Street, London.", 'It is in Oxford Street, London.', 'In Oxford Street, London.'], vi: "Đoạn văn: \"My school is a large school in Oxford Street, London.\" → It's in Oxford Street, London." },
      { num: 2, q: "Where's the music room?", ans: ["It's on the first floor.", 'It is on the first floor.'], vi: "Đoạn văn: \"It is on the first floor.\"" },
      { num: 3, q: 'Could you tell me the way to the music room, please?', ans: ['Go along the corridor and turn left.'], vi: 'Đoạn văn: "You go along the corridor and turn left."' },
      { num: 4, q: 'Could you tell me the way to the library, please?', ans: ["Go downstairs, and it's on the right.", 'Go downstairs and it is on the right.', "Go downstairs. It's on the right."], vi: "Đoạn văn: \"You go downstairs, and it is on the right.\"" },
      { num: 5, q: 'What does Lily often do in the library?', ans: ['She often reads books in the library.', 'She often reads books with her classmates there.', 'She often reads books with her classmates.'], vi: 'Đoạn văn: "I often read books with my classmates here."' },
    ] as const
  ).map((it) =>
    wbFillBlank({
      id: `g5-lcs1-u6-ex12-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'reading',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.12 (Reading Q&A)',
      page: 75,
      num: it.num,
      sourceDocument: SRC,
      passageId: 'g5-lcs1-u6-p1',
      questionType: 'ReadingComprehension',
      instruction: 'Đọc lại đoạn văn về trường của Lily và viết câu trả lời.',
      questionText: it.q,
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),

  // Exercise 13 (tr. 75–76): Look at the table then write questions and answers (3 câu MultiBlank)
  ...(
    [
      { num: 1, room: 'music room', floor: 'ground floor', dir: 'Go downstairs', dirLower: 'go downstairs' },
      { num: 2, room: 'library', floor: 'second floor', dir: 'Go upstairs', dirLower: 'go upstairs' },
      { num: 3, room: 'computer room', floor: 'first floor', dir: 'Go past the art room and turn right', dirLower: 'go past the art room and turn right' },
    ] as const
  ).map((it) =>
    wbMultiBlank({
      id: `g5-lcs1-u6-ex13-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.13 (Table Q&A)',
      page: 75,
      num: it.num,
      sourceDocument: SRC,
      instruction: 'Dựa vào bảng thông tin phòng học, hoàn thành 2 câu trả lời về vị trí tầng và đường đi.',
      questionText: `Bảng thông tin: School room: ${it.room} | Where?: ${it.floor} | How to get there?: ${it.dirLower}`,
      segments: [
        `Q1: Where's the ${it.room}? → A1: `,
        `.\nQ2: Could you tell me the way to the ${it.room}, please? → A2: `,
        '.',
      ],
      blanks: [
        { answers: [`It's on the ${it.floor}`, `It is on the ${it.floor}`] },
        { answers: [it.dir] },
      ],
      grammarPoint: 'Location & Directions Q&A',
      explanationVi: `It's on the ${it.floor}. ${it.dir}.`,
    })
  ),

  // Exercise 14 (tr. 76): Complete the conversation with the words in the box (Quynh & Huy)
  wbMultiBlank({
    id: 'g5-lcs1-u6-ex14-1',
    unitId: 'g5-unit-6',
    part: 'reading',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.14 (Dialogue Cloze)',
    page: 76,
    num: 1,
    sourceDocument: SRC,
    instruction: 'Chọn từ trong khung để hoàn thành đoạn hội thoại giữa Quỳnh và Huy.',
    questionText: 'Complete the conversation between Quynh and Huy.',
    wordBank: ['to', 'past', 'upstairs', 'second', 'for'],
    segments: [
      "Quynh: What are you looking for, Huy?\nHuy: I'm looking (1) ",
      ' the art room. Do you know where it is?\nQuynh: Yes, I do.\nHuy: Could you tell me the way (2) ',
      ' the art room?\nQuynh: Go (3) ',
      " the music room and turn right.\nHuy: Where's the music room?\nQuynh: It's on the (4) ",
      ' floor. Go (5) ',
      " and you will see it.\nHuy: Thank you.\nQuynh: You're welcome.",
    ],
    blanks: [
      { answers: ['for'] },
      { answers: ['to'] },
      { answers: ['past'] },
      { answers: ['second'] },
      { answers: ['upstairs'] },
    ],
    grammarPoint: 'Dialogue Completion (Unit 6)',
    explanationVi: '(1) looking for; (2) the way to; (3) go past; (4) on the second floor; (5) go upstairs.',
  }),

  // Exercise 15 (tr. 76–77): Underline the mistake in each sentence and correct it (6 câu)
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-1',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 76,
    num: 1,
    sourceDocument: SRC,
    sentence: 'Our classroom is on the three floor.',
    wrongToken: 'three',
    replacements: ['third'],
    correctedSentence: 'Our classroom is on the third floor.',
    explanationVi: 'Chỉ số tầng dùng số thứ tự "third" (không dùng số đếm "three").',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-2',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 76,
    num: 2,
    sourceDocument: SRC,
    sentence: 'Could you tells me the way to the library, please?',
    wrongToken: 'tells',
    replacements: ['tell'],
    correctedSentence: 'Could you tell me the way to the library, please?',
    explanationVi: 'Sau động từ khuyết thiếu "Could", động từ giữ nguyên mẫu → tell.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-3',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 77,
    num: 3,
    sourceDocument: SRC,
    sentence: 'You go along the corridor and you can seeing the music room.',
    wrongToken: 'seeing',
    replacements: ['see'],
    correctedSentence: 'You go along the corridor and you can see the music room.',
    explanationVi: 'Sau "can" dùng động từ nguyên mẫu → see.',
  }),
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-4',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 77,
    num: 4,
    sourceDocument: SRC,
    sentence: "Where's the computer room? - They're on the ground floor.",
    wrongToken: "They're",
    replacements: ["It's", 'It is'],
    correctedSentence: "Where's the computer room? - It's on the ground floor.",
    explanationVi: "computer room là danh từ số ít → thay bằng \"It's\" (không dùng They're).",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-5',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 77,
    num: 5,
    sourceDocument: SRC,
    sentence: "What your favourite room? - It's the music room.",
    wrongToken: 'What',
    replacements: ["What's", 'What is'],
    correctedSentence: "What's your favourite room? - It's the music room.",
    explanationVi: "Thiếu động từ to be 'is' → What's your favourite room?",
  }),
  wbErrorExact({
    id: 'g5-lcs1-u6-ex15-6',
    unitId: 'g5-unit-6',
    part: 'grammar',
    exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.15 (Error Correction)',
    page: 77,
    num: 6,
    sourceDocument: SRC,
    sentence: 'Could you tell me the way to the art room, please? - Go upstair.',
    wrongToken: 'upstair.',
    replacements: ['upstairs', 'upstairs.'],
    correctedSentence: 'Could you tell me the way to the art room, please? - Go upstairs.',
    explanationVi: 'Trạng từ đi lên tầng luôn có "s" → upstairs.',
  }),

  // Exercise 16 (tr. 77): Reorder the words to have correct sentences (8 câu)
  ...(
    [
      { num: 1, tokens: ['favourite', 'The', 'is', 'her', 'library', 'room.'], ans: ['The library is her favourite room.'], vi: 'The library is her favourite room.' },
      { num: 2, tokens: ['the', 'computer', 'on', 'is', 'room', 'The', 'ground', 'floor.'], ans: ['The computer room is on the ground floor.'], vi: 'The computer room is on the ground floor.' },
      { num: 3, tokens: ['Could', 'please?', 'you', 'the', 'the', 'tell', 'to', 'me', 'music room,', 'way'], ans: ['Could you tell me the way to the music room, please?'], vi: 'Could you tell me the way to the music room, please?' },
      { num: 4, tokens: ['the', 'the', 'left?', 'room', 'on', 'art', 'Is'], ans: ['Is the art room on the left?'], vi: 'Is the art room on the left?' },
      { num: 5, tokens: ['right.', 'past', 'go', 'and turn', 'the', 'room', 'computer', 'You', 'can'], ans: ['You can go past the computer room and turn right.'], vi: 'You can go past the computer room and turn right.' },
      { num: 6, tokens: ['You', 'can', 'turn', 'downstairs', 'go', 'left.', 'and'], ans: ['You can go downstairs and turn left.'], vi: 'You can go downstairs and turn left.' },
      { num: 7, tokens: ['a', 'has', 'library', 'My', 'room.', 'and', 'an', 'art', 'school'], ans: ['My school has a library and an art room.'], vi: 'My school has a library and an art room.' },
      { num: 8, tokens: ['computer', "Where's", 'the', 'room?', '-', 'on', 'first', 'the', "It's", 'floor.'], ans: ["Where's the computer room? - It's on the first floor."], vi: "Where's the computer room? - It's on the first floor." },
    ] as const
  ).map((it) =>
    wbWordReorder({
      id: `g5-lcs1-u6-ex16-${it.num}`,
      unitId: 'g5-unit-6',
      part: 'writing',
      exerciseLabel: 'Chuyên sâu L5 HK1 · Unit 6 · Ex.16 (Word Reorder)',
      page: 77,
      num: it.num,
      sourceDocument: SRC,
      tokens: [...it.tokens],
      answers: [...it.ans],
      explanationVi: it.vi,
    })
  ),
];

export const G5_INTENSIVE_HK1_U5_U6_QUESTIONS: QuestionItem[] = RAW_QUESTIONS.map((q) => ({
  ...q,
  grade: 5 as const,
}));
