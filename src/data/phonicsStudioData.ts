import type { QuestionItem } from '../types/curriculum';
import { getLiveApprovedOfficialQuestions } from './officialQuestions';
import { getLiveApprovedExtendedQuestions } from './extendedQuestions';
import { MOCK_EXAM_QUESTIONS } from './mockExams';

export interface PhonicsWordExample {
  word: string;
  /** Substring inside `word` to highlight visually (case-insensitive match) */
  highlight: string;
  ipa: string;
  meaningVi: string;
  sentence: string;
  /** Optional key passed to VocabIllustration for PNG thumbnail */
  imageKey?: string;
}

export interface PhonicsSoundGroup {
  id: 'A' | 'B';
  letters: string;
  ipa: string;
  labelVi: string;
  mouthTipVi: string;
  words: PhonicsWordExample[];
}

export interface PhonicsPairUnit {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  semester: 'hk1' | 'hk2';
  sgkPage: number;
  pairTitle: string;
  soundA: PhonicsSoundGroup;
  soundB: PhonicsSoundGroup;
}

export interface StressWordItem {
  word: string;
  syllables: string[];
  /** 0-based index of primary stressed syllable */
  stressIndex: number;
  ipa: string;
  meaningVi: string;
  sentence: string;
  tipVi: string;
}

export interface StressSyllableUnit {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  sgkPage: number;
  focusTitleVi: string;
  ruleTipVi: string;
  words: StressWordItem[];
}

export interface StressGoldenRule {
  id: string;
  titleVi: string;
  pattern: string;
  descriptionVi: string;
  examples: string[];
}

export type PhonicsPracticeCategory = 'all' | 'odd-sound' | 'stress-syllable' | 'spelling-phonics';

/**
 * 15 Phonics Minimal-Pair & Sound-Contrast Units (Unit 1 – Unit 15)
 * 100% aligned with Tiếng Anh 4 Global Success (Kết nối tri thức với cuộc sống).
 */
export const PHONICS_PAIR_UNITS: PhonicsPairUnit[] = [
  {
    unitId: 'unit-1',
    unitNumber: 1,
    unitTitle: 'My friends',
    semester: 'hk1',
    sgkPage: 14,
    pairTitle: 'a /ə/  vs  ia /iə/',
    soundA: {
      id: 'A',
      letters: 'a',
      ipa: '/ə/',
      labelVi: 'Âm nhẹ /ə/ ở cuối từ',
      mouthTipVi: 'Thả lỏng môi và lưỡi, đọc thật nhẹ và ngắn giống âm "ơ" lướt.',
      words: [
        { word: 'America', highlight: 'a', ipa: '/əˈmerɪkə/', meaningVi: 'Nước Mỹ', sentence: "I'm from America.", imageKey: 'america' },
        { word: 'China', highlight: 'a', ipa: '/ˈtʃaɪnə/', meaningVi: 'Trung Quốc', sentence: 'She is from China.', imageKey: 'friend' },
        { word: 'banana', highlight: 'a', ipa: '/bəˈnɑːnə/', meaningVi: 'Quả chuối', sentence: 'I like a banana.', imageKey: 'banana' },
        { word: 'panda', highlight: 'a', ipa: '/ˈpændə/', meaningVi: 'Gấu trúc', sentence: 'Look at the cute panda.', imageKey: 'lion' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ia',
      ipa: '/iə/',
      labelVi: 'Tổ hợp âm nối /iə/',
      mouthTipVi: 'Đọc lướt nhanh từ âm /i/ sang âm /ə/ liền mạch không ngắt quãng.',
      words: [
        { word: 'Australia', highlight: 'ia', ipa: '/ɒˈstreɪliə/', meaningVi: 'Nước Úc', sentence: "She's from Australia.", imageKey: 'australia' },
        { word: 'Malaysia', highlight: 'ia', ipa: '/məˈleɪʒə/', meaningVi: 'Ma-lai-xi-a', sentence: "He's from Malaysia.", imageKey: 'malaysia' },
        { word: 'India', highlight: 'ia', ipa: '/ˈɪndiə/', meaningVi: 'Ấn Độ', sentence: 'My pen friend is from India.', imageKey: 'friend' },
        { word: 'Cambodia', highlight: 'ia', ipa: '/kæmˈbəʊdiə/', meaningVi: 'Cam-pu-chia', sentence: 'Cambodia is near Viet Nam.', imageKey: 'viet nam' },
      ],
    },
  },
  {
    unitId: 'unit-2',
    unitNumber: 2,
    unitTitle: 'Time and daily routines',
    semester: 'hk1',
    sgkPage: 20,
    pairTitle: 't /t/  vs  d /d/',
    soundA: {
      id: 'A',
      letters: 't',
      ipa: '/t/',
      labelVi: 'Âm cuối vô thanh /t/',
      mouthTipVi: 'Đặt đầu lưỡi sau răng cửa trên, bật hơi nhẹ, cổ họng KHÔNG rung.',
      words: [
        { word: 'get', highlight: 't', ipa: '/ɡet/', meaningVi: 'Thức dậy / lấy', sentence: 'What time do you get up?', imageKey: 'get up' },
        { word: 'at', highlight: 't', ipa: '/æt/', meaningVi: 'Vào lúc', sentence: 'I get up at six fifteen.', imageKey: 'at' },
        { word: 'night', highlight: 't', ipa: '/naɪt/', meaningVi: 'Ban đêm', sentence: 'Good night, Mum!', imageKey: 'night' },
        { word: 'eat', highlight: 't', ipa: '/iːt/', meaningVi: 'Ăn', sentence: 'I eat bread for breakfast.', imageKey: 'have breakfast' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'd',
      ipa: '/d/',
      labelVi: 'Âm cuối hữu thanh /d/',
      mouthTipVi: 'Vị trí lưỡi giống /t/ nhưng rung nhẹ dây thanh ở cổ họng khi bật âm.',
      words: [
        { word: 'bed', highlight: 'd', ipa: '/bed/', meaningVi: 'Giường ngủ', sentence: 'What time do you go to bed?', imageKey: 'go to bed' },
        { word: 'read', highlight: 'd', ipa: '/riːd/', meaningVi: 'Đọc sách', sentence: 'I read a book in the evening.', imageKey: 'read a book' },
        { word: 'friend', highlight: 'd', ipa: '/frend/', meaningVi: 'Người bạn', sentence: 'He is my best friend.', imageKey: 'friend' },
        { word: 'food', highlight: 'd', ipa: '/fuːd/', meaningVi: 'Đồ ăn', sentence: 'This food is very yummy.', imageKey: 'have lunch' },
      ],
    },
  },
  {
    unitId: 'unit-3',
    unitNumber: 3,
    unitTitle: 'My week',
    semester: 'hk1',
    sgkPage: 26,
    pairTitle: 'u /juː/  vs  u /ʌ/',
    soundA: {
      id: 'A',
      letters: 'u',
      ipa: '/juː/',
      labelVi: 'Chữ u đọc dài /juː/',
      mouthTipVi: 'Đọc như "diu" kéo dài, môi chu tròn ở phần cuối âm.',
      words: [
        { word: 'music', highlight: 'u', ipa: '/ˈmjuːzɪk/', meaningVi: 'Âm nhạc', sentence: 'I listen to music on Saturdays.', imageKey: 'listen to music' },
        { word: 'student', highlight: 'u', ipa: '/ˈstjuːdnt/', meaningVi: 'Học sinh', sentence: 'She is a good student.', imageKey: 'study at school' },
        { word: 'Tuesday', highlight: 'u', ipa: '/ˈtjuːzdeɪ/', meaningVi: 'Thứ Ba', sentence: 'We have art on Tuesday.', imageKey: 'tuesday' },
        { word: 'computer', highlight: 'u', ipa: '/kəmˈpjuːtə/', meaningVi: 'Máy tính', sentence: 'I use a computer at school.', imageKey: 'study at school' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'u',
      ipa: '/ʌ/',
      labelVi: 'Chữ u đọc ngắn /ʌ/',
      mouthTipVi: 'Mở miệng tự nhiên, đọc thật gọn và dứt khoát giống âm "ă".',
      words: [
        { word: 'Sunday', highlight: 'u', ipa: '/ˈsʌndeɪ/', meaningVi: 'Chủ Nhật', sentence: 'I do housework on Sundays.', imageKey: 'sunday' },
        { word: 'study', highlight: 'u', ipa: '/ˈstʌdi/', meaningVi: 'Học tập', sentence: 'I study at school on weekdays.', imageKey: 'study at school' },
        { word: 'lunch', highlight: 'u', ipa: '/lʌntʃ/', meaningVi: 'Bữa trưa', sentence: 'We have lunch at eleven thirty.', imageKey: 'have lunch' },
        { word: 'sunny', highlight: 'u', ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is sunny on Sunday.', imageKey: 'sunny' },
      ],
    },
  },
  {
    unitId: 'unit-4',
    unitNumber: 4,
    unitTitle: 'My birthday party',
    semester: 'hk1',
    sgkPage: 32,
    pairTitle: 'j /dʒ/  vs  w /w/',
    soundA: {
      id: 'A',
      letters: 'j',
      ipa: '/dʒ/',
      labelVi: 'Âm đầu /dʒ/ bật rung',
      mouthTipVi: 'Chu môi nhẹ, đầu lưỡi chạm vòm miệng rồi bật mạnh kết hợp rung cổ họng.',
      words: [
        { word: 'jam', highlight: 'j', ipa: '/dʒæm/', meaningVi: 'Mứt', sentence: 'I want some jam and bread.', imageKey: 'birthday cake' },
        { word: 'juice', highlight: 'j', ipa: '/dʒuːs/', meaningVi: 'Nước ép', sentence: 'She wants some orange juice.', imageKey: 'have breakfast' },
        { word: 'January', highlight: 'j', ipa: '/ˈdʒænjuəri/', meaningVi: 'Tháng Một', sentence: 'My birthday is in January.', imageKey: 'january' },
        { word: 'jump', highlight: 'j', ipa: '/dʒʌmp/', meaningVi: 'Nhảy lên', sentence: 'The children jump happily.', imageKey: 'jump' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'w',
      ipa: '/w/',
      labelVi: 'Âm đầu /w/ tròn môi',
      mouthTipVi: 'Chu môi tròn như huýt sáo rồi mở nhanh ra nguyên âm phía sau.',
      words: [
        { word: 'water', highlight: 'w', ipa: '/ˈwɔːtə/', meaningVi: 'Nước lọc', sentence: 'I want some water, please.', imageKey: 'wash my face' },
        { word: 'want', highlight: 'w', ipa: '/wɒnt/', meaningVi: 'Muốn', sentence: 'What do you want to eat?', imageKey: 'party' },
        { word: 'week', highlight: 'w', ipa: '/wiːk/', meaningVi: 'Tuần lễ', sentence: 'There are seven days in a week.', imageKey: 'weekday' },
        { word: 'window', highlight: 'w', ipa: '/ˈwɪndəʊ/', meaningVi: 'Cửa sổ', sentence: 'Open the window, please.', imageKey: 'stay at home' },
      ],
    },
  },
  {
    unitId: 'unit-5',
    unitNumber: 5,
    unitTitle: 'Things we can do',
    semester: 'hk1',
    sgkPage: 38,
    pairTitle: 'y /j/  vs  n /n/',
    soundA: {
      id: 'A',
      letters: 'y',
      ipa: '/j/',
      labelVi: 'Âm đầu /j/ trượt mềm',
      mouthTipVi: 'Nâng giữa lưỡi lên gần vòm miệng, lướt nhanh như âm "d/i" mềm.',
      words: [
        { word: 'yes', highlight: 'y', ipa: '/jes/', meaningVi: 'Vâng / Có', sentence: 'Can you draw? – Yes, I can.', imageKey: 'friend' },
        { word: 'yellow', highlight: 'y', ipa: '/ˈjeləʊ/', meaningVi: 'Màu vàng', sentence: 'My kite is yellow.', imageKey: 'sunny' },
        { word: 'you', highlight: 'y', ipa: '/juː/', meaningVi: 'Bạn', sentence: 'Can you ride a bike?', imageKey: 'cycle' },
        { word: 'year', highlight: 'y', ipa: '/jɪə/', meaningVi: 'Năm', sentence: 'There are twelve months in a year.', imageKey: 'january' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'n',
      ipa: '/n/',
      labelVi: 'Âm mũi /n/ rõ nét',
      mouthTipVi: 'Đặt đầu lưỡi chạm chân răng trên, cho luồng hơi đi qua mũi và rung nhẹ.',
      words: [
        { word: 'no', highlight: 'n', ipa: '/nəʊ/', meaningVi: 'Không', sentence: "Can she swim? – No, she can't.", imageKey: 'go swimming' },
        { word: 'nice', highlight: 'n', ipa: '/naɪs/', meaningVi: 'Đẹp / tốt', sentence: 'That is a nice picture.', imageKey: 'friendly' },
        { word: 'nine', highlight: 'n', ipa: '/naɪn/', meaningVi: 'Số chín', sentence: 'I go to bed at nine.', imageKey: 'go to bed' },
        { word: 'night', highlight: 'n', ipa: '/naɪt/', meaningVi: 'Ban đêm', sentence: 'We see stars at night.', imageKey: 'night' },
      ],
    },
  },
  {
    unitId: 'unit-6',
    unitNumber: 6,
    unitTitle: 'Our school facilities',
    semester: 'hk1',
    sgkPage: 48,
    pairTitle: '-s /z/  vs  -es /ɪz/',
    soundA: {
      id: 'A',
      letters: 's',
      ipa: '/z/',
      labelVi: 'Đuôi số nhiều -s đọc /z/',
      mouthTipVi: 'Sau âm hữu thanh (n, l, m, r...), thêm -s đọc rung nhẹ như tiếng ong vo ve /z/.',
      words: [
        { word: 'mountains', highlight: 's', ipa: '/ˈmaʊntənz/', meaningVi: 'Những ngọn núi', sentence: 'My school is in the mountains.', imageKey: 'weekend' },
        { word: 'gardens', highlight: 's', ipa: '/ˈɡɑːdnz/', meaningVi: 'Những khu vườn', sentence: 'There are two gardens at my school.', imageKey: 'march' },
        { word: 'schools', highlight: 's', ipa: '/skuːlz/', meaningVi: 'Những ngôi trường', sentence: 'There are three schools in my town.', imageKey: 'go to school' },
        { word: 'rooms', highlight: 's', ipa: '/ruːmz/', meaningVi: 'Những căn phòng', sentence: 'There are two computer rooms.', imageKey: 'sit down' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'es',
      ipa: '/ɪz/',
      labelVi: 'Đuôi -es đọc thêm 1 nhịp /ɪz/',
      mouthTipVi: 'Sau các âm gió (ge, s, ch, sh, x), đọc thêm rõ 1 âm tiết /ɪz/.',
      words: [
        { word: 'villages', highlight: 'es', ipa: '/ˈvɪlɪdʒɪz/', meaningVi: 'Những ngôi làng', sentence: 'There are three villages near my school.', imageKey: 'stay at home' },
        { word: 'classes', highlight: 'es', ipa: '/ˈklɑːsɪz/', meaningVi: 'Những lớp học', sentence: 'We have five classes today.', imageKey: 'sit down' },
        { word: 'boxes', highlight: 'es', ipa: '/ˈbɒksɪz/', meaningVi: 'Những chiếc hộp', sentence: 'There are two boxes on the desk.', imageKey: 'february' },
        { word: 'watches', highlight: 'es', ipa: '/ˈwɒtʃɪz/', meaningVi: 'Những chiếc đồng hồ', sentence: 'He has two new watches.', imageKey: 'at' },
      ],
    },
  },
  {
    unitId: 'unit-7',
    unitNumber: 7,
    unitTitle: 'Our timetables',
    semester: 'hk1',
    sgkPage: 54,
    pairTitle: 'se /z/  vs  ce /s/',
    soundA: {
      id: 'A',
      letters: 'se',
      ipa: '/z/',
      labelVi: 'Đuôi se đọc hữu thanh /z/',
      mouthTipVi: 'Khép nhẹ hai hàm răng, đẩy hơi qua kẽ răng đồng thời RUNG cổ họng.',
      words: [
        { word: 'Vietnamese', highlight: 'se', ipa: '/ˌviːetnəˈmiːz/', meaningVi: 'Tiếng Việt', sentence: 'When do you have Vietnamese?', imageKey: 'viet nam' },
        { word: 'Chinese', highlight: 'se', ipa: '/ˌtʃaɪˈniːz/', meaningVi: 'Tiếng Trung', sentence: 'She can speak Chinese.', imageKey: 'open your books' },
        { word: 'please', highlight: 'se', ipa: '/pliːz/', meaningVi: 'Làm ơn', sentence: 'Open your books, please.', imageKey: 'open your books' },
        { word: 'cheese', highlight: 'se', ipa: '/tʃiːz/', meaningVi: 'Phô mai', sentence: 'I like bread and cheese.', imageKey: 'have breakfast' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ce',
      ipa: '/s/',
      labelVi: 'Đuôi ce đọc vô thanh /s/',
      mouthTipVi: 'Đẩy luồng gió nhẹ qua kẽ răng như tiếng xì, cổ họng KHÔNG rung.',
      words: [
        { word: 'science', highlight: 'ce', ipa: '/ˈsaɪəns/', meaningVi: 'Môn Khoa học', sentence: 'We have science on Mondays.', imageKey: 'study at school' },
        { word: 'dance', highlight: 'ce', ipa: '/dɑːns/', meaningVi: 'Nhảy múa', sentence: 'She can dance very well.', imageKey: 'party' },
        { word: 'face', highlight: 'ce', ipa: '/feɪs/', meaningVi: 'Khuôn mặt', sentence: 'I wash my face at six.', imageKey: 'wash my face' },
        { word: 'rice', highlight: 'ce', ipa: '/raɪs/', meaningVi: 'Cơm / gạo', sentence: 'I have rice and fish for lunch.', imageKey: 'have lunch' },
      ],
    },
  },
  {
    unitId: 'unit-8',
    unitNumber: 8,
    unitTitle: 'My favourite subjects',
    semester: 'hk1',
    sgkPage: 60,
    pairTitle: 'ke /k/  vs  te /t/',
    soundA: {
      id: 'A',
      letters: 'ke',
      ipa: '/k/',
      labelVi: 'Đuôi ke (e câm) bật /k/',
      mouthTipVi: 'Chữ "e" cuối không đọc; nâng cuống lưỡi bật rõ phụ âm cuối /k/.',
      words: [
        { word: 'like', highlight: 'ke', ipa: '/laɪk/', meaningVi: 'Thích', sentence: 'I like English and art.', imageKey: 'friend' },
        { word: 'cake', highlight: 'ke', ipa: '/keɪk/', meaningVi: 'Bánh ngọt', sentence: 'I want some birthday cake.', imageKey: 'birthday cake' },
        { word: 'bike', highlight: 'ke', ipa: '/baɪk/', meaningVi: 'Xe đạp', sentence: 'He can ride a bike.', imageKey: 'cycle' },
        { word: 'make', highlight: 'ke', ipa: '/meɪk/', meaningVi: 'Làm / chế tạo', sentence: 'Let us make a paper plane.', imageKey: 'study at school' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'te',
      ipa: '/t/',
      labelVi: 'Đuôi te (e câm) bật /t/',
      mouthTipVi: 'Chữ "e" cuối câm; chạm đầu lưỡi sau răng trên và bật nhẹ âm /t/.',
      words: [
        { word: 'write', highlight: 'te', ipa: '/raɪt/', meaningVi: 'Viết', sentence: 'Let us write in our notebooks.', imageKey: 'do homework' },
        { word: 'kite', highlight: 'te', ipa: '/kaɪt/', meaningVi: 'Con diều', sentence: 'They fly a kite in the park.', imageKey: 'outdoor' },
        { word: 'skate', highlight: 'te', ipa: '/skeɪt/', meaningVi: 'Trượt pa-tanh', sentence: 'Can you roller skate?', imageKey: 'activity' },
        { word: 'white', highlight: 'te', ipa: '/waɪt/', meaningVi: 'Màu trắng', sentence: 'My school uniform is white.', imageKey: 'go to school' },
      ],
    },
  },
  {
    unitId: 'unit-9',
    unitNumber: 9,
    unitTitle: 'Our sports day',
    semester: 'hk1',
    sgkPage: 66,
    pairTitle: '-y /i/  vs  -y /aɪ/',
    soundA: {
      id: 'A',
      letters: 'y',
      ipa: '/i/',
      labelVi: 'Đuôi -y đọc nhẹ /i/',
      mouthTipVi: 'Ở cuối từ nhiều âm tiết không nhấn trọng âm, chữ "y" đọc gọn thành /i/.',
      words: [
        { word: 'February', highlight: 'y', ipa: '/ˈfebruəri/', meaningVi: 'Tháng Hai', sentence: 'Our sports day is in February.', imageKey: 'february' },
        { word: 'January', highlight: 'y', ipa: '/ˈdʒænjuəri/', meaningVi: 'Tháng Một', sentence: 'New Year starts in January.', imageKey: 'january' },
        { word: 'sunny', highlight: 'y', ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is a sunny sports day.', imageKey: 'sunny' },
        { word: 'happy', highlight: 'y', ipa: '/ˈhæpi/', meaningVi: 'Vui vẻ', sentence: 'We are very happy today.', imageKey: 'friendly' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'y',
      ipa: '/aɪ/',
      labelVi: 'Đuôi -y đọc rõ /aɪ/',
      mouthTipVi: 'Ở từ 1 âm tiết hoặc âm tiết mang trọng âm (như July), đọc rõ "ai" /aɪ/.',
      words: [
        { word: 'July', highlight: 'y', ipa: '/dʒuˈlaɪ/', meaningVi: 'Tháng Bảy', sentence: 'My birthday is in July.', imageKey: 'january' },
        { word: 'fly', highlight: 'y', ipa: '/flaɪ/', meaningVi: 'Thả / bay', sentence: 'We fly kites in the park.', imageKey: 'outdoor' },
        { word: 'sky', highlight: 'y', ipa: '/skaɪ/', meaningVi: 'Bầu trời', sentence: 'The sky is bright blue.', imageKey: 'sunny' },
        { word: 'try', highlight: 'y', ipa: '/traɪ/', meaningVi: 'Cố gắng', sentence: 'Let us try our best!', imageKey: 'activity' },
      ],
    },
  },
  {
    unitId: 'unit-10',
    unitNumber: 10,
    unitTitle: 'Our summer holidays',
    semester: 'hk1',
    sgkPage: 72,
    pairTitle: 'ere /ɜː/  vs  ere /eə/',
    soundA: {
      id: 'A',
      letters: 'ere / ɜː',
      ipa: '/ɜː/',
      labelVi: 'Âm /ɜː/ tròn gọn (were)',
      mouthTipVi: 'Miệng hơi mở, lưỡi đặt giữa khoang miệng, kéo nhẹ âm "ơ" dài (không cong quá mạnh).',
      words: [
        { word: 'were', highlight: 'ere', ipa: '/wɜː/', meaningVi: 'Đã ở (quá khứ)', sentence: 'Were you on the beach last summer?', imageKey: 'weekend' },
        { word: 'her', highlight: 'er', ipa: '/hɜː/', meaningVi: 'Của cô ấy', sentence: 'Her holiday was in Sydney.', imageKey: 'australia' },
        { word: 'bird', highlight: 'ir', ipa: '/bɜːd/', meaningVi: 'Con chim', sentence: 'Look at the little bird.', imageKey: 'outdoor' },
        { word: 'shirt', highlight: 'ir', ipa: '/ʃɜːt/', meaningVi: 'Áo sơ mi', sentence: 'He wears a blue shirt.', imageKey: 'hat' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ere / eə',
      ipa: '/eə/',
      labelVi: 'Âm đôi /eə/ (where, there)',
      mouthTipVi: 'Bắt đầu từ âm /e/ rồi lướt nhẹ sang âm /ə/ giống "e-ơ" liền mạch.',
      words: [
        { word: 'where', highlight: 'ere', ipa: '/weə/', meaningVi: 'Ở đâu', sentence: 'Where were you last weekend?', imageKey: 'weekend' },
        { word: 'there', highlight: 'ere', ipa: '/ðeə/', meaningVi: 'Ở đó', sentence: 'We were there last month.', imageKey: 'viet nam' },
        { word: 'chair', highlight: 'air', ipa: '/tʃeə/', meaningVi: 'Cái ghế', sentence: 'Sit on the chair, please.', imageKey: 'sit down' },
        { word: 'hair', highlight: 'air', ipa: '/heə/', meaningVi: 'Mái tóc', sentence: 'She has long black hair.', imageKey: 'friendly' },
      ],
    },
  },
  {
    unitId: 'unit-11',
    unitNumber: 11,
    unitTitle: 'My home',
    semester: 'hk2',
    sgkPage: 10,
    pairTitle: 'i /ɪ/  vs  ee/ea /iː/',
    soundA: {
      id: 'A',
      letters: 'i',
      ipa: '/ɪ/',
      labelVi: 'Nguyên âm ngắn /ɪ/',
      mouthTipVi: 'Miệng thả lỏng, đọc thật ngắn và dứt khoát (không kéo dài).',
      words: [
        { word: 'big', highlight: 'i', ipa: '/bɪɡ/', meaningVi: 'To lớn', sentence: 'I live in a big village.', imageKey: 'stay at home' },
        { word: 'live', highlight: 'i', ipa: '/lɪv/', meaningVi: 'Sống ở', sentence: 'Where do you live?', imageKey: 'stay at home' },
        { word: 'village', highlight: 'i', ipa: '/ˈvɪlɪdʒ/', meaningVi: 'Ngôi làng', sentence: 'My village is quiet and green.', imageKey: 'march' },
        { word: 'city', highlight: 'i', ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'It is a busy city.', imageKey: 'go to school' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ee / ea',
      ipa: '/iː/',
      labelVi: 'Nguyên âm dài /iː/',
      mouthTipVi: 'Khóe miệng kéo nhẹ sang hai bên như đang cười và ngân dài âm "i".',
      words: [
        { word: 'street', highlight: 'ee', ipa: '/striːt/', meaningVi: 'Con phố', sentence: 'I live in Green Street.', imageKey: 'go to school' },
        { word: 'green', highlight: 'ee', ipa: '/ɡriːn/', meaningVi: 'Màu xanh lá', sentence: 'There are many green trees.', imageKey: 'march' },
        { word: 'tree', highlight: 'ee', ipa: '/triː/', meaningVi: 'Cái cây', sentence: 'There is a tall tree near my house.', imageKey: 'march' },
        { word: 'cheap', highlight: 'ea', ipa: '/tʃiːp/', meaningVi: 'Rẻ tiền', sentence: 'The notebooks are very cheap.', imageKey: 'open your books' },
      ],
    },
  },
  {
    unitId: 'unit-12',
    unitNumber: 12,
    unitTitle: 'Jobs',
    semester: 'hk2',
    sgkPage: 16,
    pairTitle: 'ar /ɑː/  vs  ur/er /ɜː/',
    soundA: {
      id: 'A',
      letters: 'ar',
      ipa: '/ɑː/',
      labelVi: 'Nguyên âm mở dài /ɑː/',
      mouthTipVi: 'Hạ hàm dưới, mở miệng rộng thoải mái và kéo dài âm "a" sâu.',
      words: [
        { word: 'farmer', highlight: 'ar', ipa: '/ˈfɑːmə/', meaningVi: 'Nông dân', sentence: 'My father is a farmer.', imageKey: 'march' },
        { word: 'farm', highlight: 'ar', ipa: '/fɑːm/', meaningVi: 'Nông trại', sentence: 'He works on a big farm.', imageKey: 'march' },
        { word: 'park', highlight: 'ar', ipa: '/pɑːk/', meaningVi: 'Công viên', sentence: 'We walk in the park.', imageKey: 'outdoor' },
        { word: 'garden', highlight: 'ar', ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'There are flowers in the garden.', imageKey: 'march' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ur / er / ir',
      ipa: '/ɜː/',
      labelVi: 'Nguyên âm dài /ɜː/',
      mouthTipVi: 'Môi hơi tròn tự nhiên, lưỡi ở giữa miệng, kéo nhẹ âm "ơ" dài.',
      words: [
        { word: 'nurse', highlight: 'ur', ipa: '/nɜːs/', meaningVi: 'Y tá', sentence: 'My mother is a nurse.', imageKey: 'friendly' },
        { word: 'worker', highlight: 'or', ipa: '/ˈwɜːkə/', meaningVi: 'Công nhân', sentence: 'My uncle is a factory worker.', imageKey: 'go to school' },
        { word: 'learn', highlight: 'ear', ipa: '/lɜːn/', meaningVi: 'Học hỏi', sentence: 'We learn English every day.', imageKey: 'study at school' },
        { word: 'first', highlight: 'ir', ipa: '/fɜːst/', meaningVi: 'Đầu tiên', sentence: 'She is the first in the race.', imageKey: 'activity' },
      ],
    },
  },
  {
    unitId: 'unit-13',
    unitNumber: 13,
    unitTitle: 'Appearance',
    semester: 'hk2',
    sgkPage: 22,
    pairTitle: 'l /l/  vs  r /r/',
    soundA: {
      id: 'A',
      letters: 'l',
      ipa: '/l/',
      labelVi: 'Phụ âm /l/ chạm răng',
      mouthTipVi: 'Đặt chắc đầu lưỡi chạm chân răng cửa trên rồi hạ xuống khi phát âm.',
      words: [
        { word: 'long', highlight: 'l', ipa: '/lɒŋ/', meaningVi: 'Dài', sentence: 'My sister has long hair.', imageKey: 'friendly' },
        { word: 'slim', highlight: 'l', ipa: '/slɪm/', meaningVi: 'Mảnh khảnh', sentence: 'She is tall and slim.', imageKey: 'friendly' },
        { word: 'tall', highlight: 'l', ipa: '/tɔːl/', meaningVi: 'Cao', sentence: 'My brother is very tall.', imageKey: 'friend' },
        { word: 'lunch', highlight: 'l', ipa: '/lʌntʃ/', meaningVi: 'Bữa trưa', sentence: 'I have lunch at school.', imageKey: 'have lunch' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'r',
      ipa: '/r/',
      labelVi: 'Phụ âm /r/ cong lưỡi',
      mouthTipVi: 'Chu nhẹ môi, cong nhẹ đầu lưỡi về phía sau KHÔNG chạm vòm miệng.',
      words: [
        { word: 'round', highlight: 'r', ipa: '/raʊnd/', meaningVi: 'Tròn', sentence: 'He has a round face.', imageKey: 'friend' },
        { word: 'red', highlight: 'r', ipa: '/red/', meaningVi: 'Màu đỏ', sentence: 'She wears a red dress.', imageKey: 'party' },
        { word: 'rain', highlight: 'r', ipa: '/reɪn/', meaningVi: 'Cơn mưa', sentence: 'Listen to the rain outside.', imageKey: 'april' },
        { word: 'read', highlight: 'r', ipa: '/riːd/', meaningVi: 'Đọc sách', sentence: 'I read books every night.', imageKey: 'read a book' },
      ],
    },
  },
  {
    unitId: 'unit-14',
    unitNumber: 14,
    unitTitle: 'Daily activities',
    semester: 'hk2',
    sgkPage: 28,
    pairTitle: 'sh /ʃ/  vs  ch /tʃ/',
    soundA: {
      id: 'A',
      letters: 'sh',
      ipa: '/ʃ/',
      labelVi: 'Âm gió mềm /ʃ/',
      mouthTipVi: 'Chu môi tròn về phía trước, thổi luồng hơi êm kéo dài như tiếng "suỵt".',
      words: [
        { word: 'wash', highlight: 'sh', ipa: '/wɒʃ/', meaningVi: 'Rửa / giặt', sentence: 'I wash the dishes in the evening.', imageKey: 'wash my face' },
        { word: 'dishes', highlight: 'sh', ipa: '/ˈdɪʃɪz/', meaningVi: 'Bát đĩa', sentence: 'She helps Mum wash the dishes.', imageKey: 'do housework' },
        { word: 'shop', highlight: 'sh', ipa: '/ʃɒp/', meaningVi: 'Cửa hàng', sentence: 'The bookshop is near my school.', imageKey: 'go to school' },
        { word: 'fish', highlight: 'sh', ipa: '/fɪʃ/', meaningVi: 'Con cá / món cá', sentence: 'I like fish and vegetables.', imageKey: 'have lunch' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ch',
      ipa: '/tʃ/',
      labelVi: 'Âm bật mạnh /tʃ/',
      mouthTipVi: 'Chặn hơi nhẹ bằng đầu lưỡi rồi bật mạnh dứt khoát qua đôi môi chu tròn.',
      words: [
        { word: 'watch', highlight: 'ch', ipa: '/wɒtʃ/', meaningVi: 'Xem (TV)', sentence: 'I watch TV with my family.', imageKey: 'watch tv' },
        { word: 'kitchen', highlight: 'ch', ipa: '/ˈkɪtʃɪn/', meaningVi: 'Nhà bếp', sentence: 'Mum is cooking in the kitchen.', imageKey: 'help my mom' },
        { word: 'chicken', highlight: 'ch', ipa: '/ˈtʃɪkɪn/', meaningVi: 'Thịt gà', sentence: 'We have chicken for dinner.', imageKey: 'have lunch' },
        { word: 'child', highlight: 'ch', ipa: '/tʃaɪld/', meaningVi: 'Em nhỏ', sentence: 'The child is reading a comic.', imageKey: 'read a book' },
      ],
    },
  },
  {
    unitId: 'unit-15',
    unitNumber: 15,
    unitTitle: "My family's weekends",
    semester: 'hk2',
    sgkPage: 34,
    pairTitle: 'g /ɡ/  vs  s/ge /ʒ/',
    soundA: {
      id: 'A',
      letters: 'g',
      ipa: '/ɡ/',
      labelVi: 'Phụ âm cuống họng /ɡ/',
      mouthTipVi: 'Nâng cuống lưỡi chạm ngạc mềm rồi bật rung rõ giống chữ "g" tiếng Việt.',
      words: [
        { word: 'go', highlight: 'g', ipa: '/ɡəʊ/', meaningVi: 'Đi', sentence: 'I go to the cinema on Sundays.', imageKey: 'weekend' },
        { word: 'garden', highlight: 'g', ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'Grandpa waters the garden.', imageKey: 'march' },
        { word: 'green', highlight: 'g', ipa: '/ɡriːn/', meaningVi: 'Màu xanh lá', sentence: 'The park is very green.', imageKey: 'outdoor' },
        { word: 'egg', highlight: 'g', ipa: '/eɡ/', meaningVi: 'Quả trứng', sentence: 'I eat an egg for breakfast.', imageKey: 'have breakfast' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 's / ge',
      ipa: '/ʒ/',
      labelVi: 'Âm xát rung êm /ʒ/',
      mouthTipVi: 'Chu môi giống âm /ʃ/ ("suỵt") nhưng RUNG nhẹ dây thanh trong cổ họng.',
      words: [
        { word: 'television', highlight: 's', ipa: '/ˈtelɪvɪʒn/', meaningVi: 'Ti-vi', sentence: 'We watch television at the weekend.', imageKey: 'watch tv' },
        { word: 'garage', highlight: 'ge', ipa: '/ˈɡærɑːʒ/', meaningVi: 'Nhà để xe', sentence: 'Dad cleans the car in the garage.', imageKey: 'stay at home' },
        { word: 'treasure', highlight: 's', ipa: '/ˈtreʒə/', meaningVi: 'Kho báu', sentence: 'We play a treasure hunt game.', imageKey: 'february' },
        { word: 'measure', highlight: 's', ipa: '/ˈmeʒə/', meaningVi: 'Đo lường', sentence: 'Let us measure the desk.', imageKey: 'study at school' },
      ],
    },
  },
];

/**
 * 5 Syllable & Word Stress Units (Unit 16 – Unit 20, Học kỳ 2)
 */
export const STRESS_SYLLABLE_UNITS: StressSyllableUnit[] = [
  {
    unitId: 'unit-16',
    unitNumber: 16,
    unitTitle: 'Weather',
    sgkPage: 44,
    focusTitleVi: 'Từ 1 âm tiết & 2 âm tiết nhấn âm 1',
    ruleTipVi: 'Tính từ thời tiết đuôi -y (sunny, rainy, windy, cloudy) luôn có 2 âm tiết và nhấn mạnh vào âm tiết ĐẦU TIÊN (● ○).',
    words: [
      { word: 'sunny', syllables: ['sun', 'ny'], stressIndex: 0, ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is sunny today.', tipVi: 'Nhấn mạnh "SUN", đọc nhẹ "ny".' },
      { word: 'rainy', syllables: ['rai', 'ny'], stressIndex: 0, ipa: '/ˈreɪni/', meaningVi: 'Có mưa', sentence: 'It was rainy yesterday.', tipVi: 'Nhấn âm 1 "RAI-ny".' },
      { word: 'windy', syllables: ['win', 'dy'], stressIndex: 0, ipa: '/ˈwɪndi/', meaningVi: 'Có gió', sentence: 'It is windy in the park.', tipVi: 'Nhấn âm 1 "WIN-dy".' },
      { word: 'cloudy', syllables: ['clou', 'dy'], stressIndex: 0, ipa: '/ˈklaʊdi/', meaningVi: 'Nhiều mây', sentence: 'The sky is cloudy.', tipVi: 'Nhấn âm 1 "CLOU-dy".' },
      { word: 'weather', syllables: ['wea', 'ther'], stressIndex: 0, ipa: '/ˈweðə/', meaningVi: 'Thời tiết', sentence: 'What is the weather like?', tipVi: 'Danh từ 2 âm tiết nhấn âm 1 "WEA-ther".' },
      { word: 'bookshop', syllables: ['book', 'shop'], stressIndex: 0, ipa: '/ˈbʊkʃɒp/', meaningVi: 'Hiệu sách', sentence: 'Let us go to the bookshop.', tipVi: 'Danh từ ghép nhấn mạnh từ đầu "BOOK-shop".' },
      { word: 'hot', syllables: ['hot'], stressIndex: 0, ipa: '/hɒt/', meaningVi: 'Nóng', sentence: 'It is hot in summer.', tipVi: 'Từ chỉ có 1 nhịp vỗ tay.' },
    ],
  },
  {
    unitId: 'unit-17',
    unitNumber: 17,
    unitTitle: 'In the city',
    sgkPage: 50,
    focusTitleVi: 'Trọng âm danh từ & tính từ thành phố (2–3 âm tiết)',
    ruleTipVi: 'Đa số danh từ và tính từ chỉ địa điểm thành phố (city, station, noisy, bakery, cinema) đều nhấn trọng âm ở âm tiết ĐẦU TIÊN.',
    words: [
      { word: 'city', syllables: ['ci', 'ty'], stressIndex: 0, ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'I live in a big city.', tipVi: '2 âm tiết · nhấn âm 1 "CI-ty".' },
      { word: 'noisy', syllables: ['noi', 'sy'], stressIndex: 0, ipa: '/ˈnɔɪzi/', meaningVi: 'Ồn ào', sentence: 'The street is noisy.', tipVi: '2 âm tiết · nhấn âm 1 "NOI-sy".' },
      { word: 'modern', syllables: ['mo', 'dern'], stressIndex: 0, ipa: '/ˈmɒdn/', meaningVi: 'Hiện đại', sentence: 'This is a modern building.', tipVi: '2 âm tiết · nhấn âm 1 "MO-dern".' },
      { word: 'station', syllables: ['sta', 'tion'], stressIndex: 0, ipa: '/ˈsteɪʃn/', meaningVi: 'Nhà ga / trạm', sentence: 'Turn left at the bus station.', tipVi: 'Đuôi -tion nhấn ngay trước nó: "STA-tion".' },
      { word: 'bakery', syllables: ['ba', 'ke', 'ry'], stressIndex: 0, ipa: '/ˈbeɪkəri/', meaningVi: 'Tiệm bánh', sentence: 'How can I get to the bakery?', tipVi: '3 âm tiết · nhấn âm 1 "BA-ke-ry".' },
      { word: 'cinema', syllables: ['ci', 'ne', 'ma'], stressIndex: 0, ipa: '/ˈsɪnəmə/', meaningVi: 'Rạp chiếu phim', sentence: 'Go straight to the cinema.', tipVi: '3 âm tiết · nhấn âm 1 "CI-ne-ma".' },
      { word: 'library', syllables: ['li', 'bra', 'ry'], stressIndex: 0, ipa: '/ˈlaɪbrəri/', meaningVi: 'Thư viện', sentence: 'The library is on your right.', tipVi: '3 âm tiết · nhấn âm 1 "LI-bra-ry".' },
    ],
  },
  {
    unitId: 'unit-18',
    unitNumber: 18,
    unitTitle: 'At the shopping centre',
    sgkPage: 56,
    focusTitleVi: 'Bẫy trọng âm: Giới từ 2 âm tiết nhấn âm 2 (○ ●)',
    ruleTipVi: 'Cực kỳ dễ nhầm trong đề thi! Các giới từ vị trí 2 âm tiết bắt đầu bằng be-/a- (behind, between, above, around) nhấn âm tiết THỨ 2 (○ ●).',
    words: [
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'The bookshop is behind the bakery.', tipVi: 'Nhấn âm 2: be-HIND (○ ●).' },
      { word: 'between', syllables: ['be', 'tween'], stressIndex: 1, ipa: '/bɪˈtwiːn/', meaningVi: 'Ở giữa (2 vật)', sentence: 'The gift shop is between the bakery and the bookshop.', tipVi: 'Nhấn âm 2: be-TWEEN (○ ●).' },
      { word: 'above', syllables: ['a', 'bove'], stressIndex: 1, ipa: '/əˈbʌv/', meaningVi: 'Ở phía trên', sentence: 'The sign is above the door.', tipVi: 'Nhấn âm 2: a-BOVE (○ ●).' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'Walk around the shopping centre.', tipVi: 'Nhấn âm 2: a-ROUND (○ ●).' },
      { word: 'opposite', syllables: ['op', 'po', 'site'], stressIndex: 0, ipa: '/ˈɒpəzɪt/', meaningVi: 'Đối diện', sentence: 'The shoe shop is opposite the bakery.', tipVi: '3 âm tiết · nhấn âm 1: OP-po-site (● ○ ○).' },
      { word: 'supermarket', syllables: ['su', 'per', 'mar', 'ket'], stressIndex: 0, ipa: '/ˈsuːpəmɑːkɪt/', meaningVi: 'Siêu thị', sentence: 'My mum is at the supermarket.', tipVi: '4 âm tiết · nhấn âm 1: SU-per-mar-ket.' },
      { word: 'shopping', syllables: ['shop', 'ping'], stressIndex: 0, ipa: '/ˈʃɒpɪŋ/', meaningVi: 'Mua sắm', sentence: 'We are at the shopping centre.', tipVi: '2 âm tiết · nhấn âm 1: SHOP-ping.' },
    ],
  },
  {
    unitId: 'unit-19',
    unitNumber: 19,
    unitTitle: 'The animal world',
    sgkPage: 62,
    focusTitleVi: 'Tên động vật & Trạng từ: Phân biệt "giraffe" (○ ●)!',
    ruleTipVi: 'Hầu hết tên động vật (lion, hippo, peacock, elephant) nhấn âm 1, nhưng hãy nhớ ngoại lệ kinh điển: gi-RAFFE nhấn âm 2 (○ ●)!',
    words: [
      { word: 'lion', syllables: ['li', 'on'], stressIndex: 0, ipa: '/ˈlaɪən/', meaningVi: 'Sư tử', sentence: 'Lions roar loudly.', tipVi: '2 âm tiết · nhấn âm 1 "LI-on".' },
      { word: 'giraffe', syllables: ['gi', 'raffe'], stressIndex: 1, ipa: '/dʒəˈrɑːf/', meaningVi: 'Hươu cao cổ', sentence: 'Giraffes run quickly.', tipVi: 'Ngoại lệ hay thi! Nhấn âm 2: gi-RAFFE (○ ●).' },
      { word: 'hippo', syllables: ['hip', 'po'], stressIndex: 0, ipa: '/ˈhɪpəʊ/', meaningVi: 'Hà mã', sentence: 'Hippos can swim well.', tipVi: '2 âm tiết · nhấn âm 1 "HIP-po".' },
      { word: 'peacock', syllables: ['pea', 'cock'], stressIndex: 0, ipa: '/ˈpiːkɒk/', meaningVi: 'Con công', sentence: 'Peacocks dance beautifully.', tipVi: '2 âm tiết · nhấn âm 1 "PEA-cock".' },
      { word: 'elephant', syllables: ['el', 'e', 'phant'], stressIndex: 0, ipa: '/ˈelɪfənt/', meaningVi: 'Con voi', sentence: 'Elephants are big and strong.', tipVi: '3 âm tiết · nhấn âm 1 "EL-e-phant".' },
      { word: 'crocodile', syllables: ['cro', 'co', 'dile'], stressIndex: 0, ipa: '/ˈkrɒkədaɪl/', meaningVi: 'Cá sấu', sentence: 'Look at the green crocodile.', tipVi: '3 âm tiết · nhấn âm 1 "CRO-co-dile".' },
      { word: 'loudly', syllables: ['loud', 'ly'], stressIndex: 0, ipa: '/ˈlaʊdli/', meaningVi: 'To tiếng', sentence: 'The lion roars loudly.', tipVi: 'Đuôi -ly không đổi trọng âm gốc: LOUD-ly.' },
    ],
  },
  {
    unitId: 'unit-20',
    unitNumber: 20,
    unitTitle: 'At summer camp',
    sgkPage: 68,
    focusTitleVi: 'Đếm nhịp 1 – 2 – 3 âm tiết trong chủ đề Cắm trại',
    ruleTipVi: 'Đếm số nhịp vỗ tay theo số nguyên âm phát ra: 1 nhịp (tent), 2 nhịp (pho-to, camp-fire), 3 nhịp (fa-mi-ly, beau-ti-ful).',
    words: [
      { word: 'tent', syllables: ['tent'], stressIndex: 0, ipa: '/tent/', meaningVi: 'Cái lều', sentence: 'Nam is putting up a tent.', tipVi: '1 nhịp vỗ tay duy nhất.' },
      { word: 'photo', syllables: ['pho', 'to'], stressIndex: 0, ipa: '/ˈfəʊtəʊ/', meaningVi: 'Bức ảnh', sentence: 'Hoa is taking a photo.', tipVi: '2 nhịp · nhấn âm 1 "PHO-to".' },
      { word: 'email', syllables: ['e', 'mail'], stressIndex: 0, ipa: '/ˈiːmeɪl/', meaningVi: 'Thư điện tử', sentence: 'He is writing an email.', tipVi: '2 nhịp · nhấn âm 1 "E-mail".' },
      { word: 'campfire', syllables: ['camp', 'fire'], stressIndex: 0, ipa: '/ˈkæmpfaɪə/', meaningVi: 'Lửa trại', sentence: 'They are dancing around the campfire.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-fire".' },
      { word: 'campsite', syllables: ['camp', 'site'], stressIndex: 0, ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'We are at the campsite.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-site".' },
      { word: 'family', syllables: ['fa', 'mi', 'ly'], stressIndex: 0, ipa: '/ˈfæməli/', meaningVi: 'Gia đình', sentence: 'I love my family.', tipVi: '3 nhịp · nhấn âm 1 "FA-mi-ly".' },
      { word: 'beautiful', syllables: ['beau', 'ti', 'ful'], stressIndex: 0, ipa: '/ˈbjuːtɪfl/', meaningVi: 'Xinh đẹp', sentence: 'The summer camp is beautiful.', tipVi: '3 nhịp · nhấn âm 1 "BEAU-ti-ful".' },
    ],
  },
];

export const STRESS_GOLDEN_RULES: StressGoldenRule[] = [
  {
    id: 'rule-1',
    titleVi: '1. Danh từ & Tính từ 2 âm tiết → thường nhấn âm 1',
    pattern: '● ○',
    descriptionVi: 'Phần lớn danh từ và tính từ quen thuộc lớp 4 đều nhấn mạnh ở âm tiết đầu tiên.',
    examples: ['SUN-ny', 'CI-ty', 'LI-on', 'PHO-to', 'WEA-ther'],
  },
  {
    id: 'rule-2',
    titleVi: '2. Giới từ vị trí bắt đầu bằng be-/a- → nhấn âm 2',
    pattern: '○ ●',
    descriptionVi: 'Chữ "be-" hoặc "a-" ở đầu đọc rất nhẹ thành /bɪ/ hoặc /ə/, trọng âm rơi vào âm tiết 2.',
    examples: ['be-HIND', 'be-TWEEN', 'a-BOVE', 'a-ROUND'],
  },
  {
    id: 'rule-3',
    titleVi: '3. Danh từ ghép (2 từ gộp lại) → nhấn từ ĐẦU TIÊN',
    pattern: '● ○',
    descriptionVi: 'Khi ghép 2 danh từ thành 1 địa điểm hoặc đồ vật, đọc mạnh hơn ở phần đầu.',
    examples: ['BOOK-shop', 'CAMP-fire', 'CAMP-site', 'SU-per-mar-ket'],
  },
  {
    id: 'rule-4',
    titleVi: '4. Đuôi -ly, -y, -ful không làm đổi trọng âm gốc',
    pattern: '● ○ (○)',
    descriptionVi: 'Thêm đuôi -ly hay -ful chỉ tăng số nhịp vỗ tay, trọng âm vẫn giữ nguyên vị trí cũ.',
    examples: ['LOUD-ly', 'QUICK-ly', 'BEAU-ti-ful', 'CARE-ful-ly'],
  },
];

export function formatStressPattern(syllablesCount: number, stressIndex: number): string {
  return Array.from({ length: syllablesCount }, (_, i) => (i === stressIndex ? '●' : '○')).join(' ');
}

function classifyPhonicsQuestion(q: QuestionItem): Exclude<PhonicsPracticeCategory, 'all'> {
  const combined = `${q.instruction || ''} ${q.questionText || ''} ${q.grammarPoint || ''}`;
  if (/trọng âm|âm tiết|stress|syllable|nhịp/i.test(combined)) {
    return 'stress-syllable';
  }
  if (q.questionType === 'FillMissingLetters') {
    return 'spelling-phonics';
  }
  return 'odd-sound';
}

export function isPhonicsQuestion(q: QuestionItem): boolean {
  if (q.skillId === 'phonics') return true;
  const combined = `${q.instruction || ''} ${q.questionText || ''} ${q.grammarPoint || ''}`;
  return /phonics|phát âm|trọng âm|âm tiết|sound|pronounced|stress|syllable|underlined part/i.test(
    combined
  );
}

/**
 * Pulls all live, approved Phonics / Pronunciation / Stress / Syllable questions across the entire bank
 * (Official + Extended + Mock Exams), deduplicated by question id.
 */
export function getAllPhonicsBankQuestions(
  isUnitVisible: (unitId: string) => boolean
): QuestionItem[] {
  const combined = [
    ...getLiveApprovedOfficialQuestions(),
    ...getLiveApprovedExtendedQuestions(),
    ...MOCK_EXAM_QUESTIONS,
  ];
  const seen = new Set<string>();
  const result: QuestionItem[] = [];
  for (const q of combined) {
    if (seen.has(q.id)) continue;
    if (!isPhonicsQuestion(q)) continue;
    if (!isUnitVisible(q.unitId)) continue;
    seen.add(q.id);
    result.push(q);
  }
  return result;
}

export function filterPhonicsBankQuestions(
  questions: QuestionItem[],
  options: {
    semester?: 'all' | 'hk1' | 'hk2';
    unitId?: string;
    category?: PhonicsPracticeCategory;
  }
): QuestionItem[] {
  return questions.filter((q) => {
    if (options.unitId && options.unitId !== 'all' && q.unitId !== options.unitId) {
      return false;
    }
    if (options.semester && options.semester !== 'all') {
      const m = /^unit-(\d+)$/.exec(q.unitId);
      if (m) {
        const num = Number(m[1]);
        if (options.semester === 'hk1' && num > 10) return false;
        if (options.semester === 'hk2' && num <= 10) return false;
      } else if (options.semester === 'hk1' && q.unitId === 'review-4') {
        return false;
      } else if (options.semester === 'hk2' && q.unitId === 'review') {
        return false;
      }
    }
    if (options.category && options.category !== 'all') {
      if (classifyPhonicsQuestion(q) !== options.category) return false;
    }
    return true;
  });
}

export function getPhonicsCategoryCounts(questions: QuestionItem[]) {
  const counts = {
    all: questions.length,
    'odd-sound': 0,
    'stress-syllable': 0,
    'spelling-phonics': 0,
  };
  for (const q of questions) {
    counts[classifyPhonicsQuestion(q)] += 1;
  }
  return counts;
}
