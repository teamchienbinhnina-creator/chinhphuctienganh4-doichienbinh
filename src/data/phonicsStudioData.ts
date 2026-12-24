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
  /** Exact key in VocabIllustration VOCAB_PNG_MAP for vivid PNG thumbnail */
  imageKey: string;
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
  /** Exact key in VocabIllustration VOCAB_PNG_MAP for vivid PNG illustration */
  imageKey: string;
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
 * Every imageKey maps 1-to-1 to a real, meaning-matched PNG in VocabIllustration.
 */
export const PHONICS_PAIR_UNITS: PhonicsPairUnit[] = [
  {
    unitId: 'unit-1',
    unitNumber: 1,
    unitTitle: 'My friends',
    semester: 'hk1',
    sgkPage: 14,
    pairTitle: 'a·er /ə/  vs  ia·ea /ɪə/',
    soundA: {
      id: 'A',
      letters: 'a / er',
      ipa: '/ə/',
      labelVi: 'Âm nhẹ /ə/ ở cuối từ',
      mouthTipVi: 'Thả lỏng môi và lưỡi, đọc thật nhẹ và ngắn giống âm "ơ" lướt.',
      words: [
        { word: 'America', highlight: 'a', ipa: '/əˈmerɪkə/', meaningVi: 'Nước Mỹ', sentence: "I'm from America.", imageKey: 'america' },
        { word: 'Canada', highlight: 'a', ipa: '/ˈkænədə/', meaningVi: 'Ca-na-đa', sentence: 'He is from Canada.', imageKey: 'canada' },
        { word: 'banana', highlight: 'a', ipa: '/bəˈnɑːnə/', meaningVi: 'Quả chuối', sentence: 'I like a banana.', imageKey: 'banana' },
        { word: 'cinema', highlight: 'a', ipa: '/ˈsɪnəmə/', meaningVi: 'Rạp chiếu phim', sentence: 'We go to the cinema.', imageKey: 'cinema' },
        { word: 'driver', highlight: 'er', ipa: '/ˈdraɪvə/', meaningVi: 'Tài xế', sentence: 'My uncle is a bus driver.', imageKey: 'driver' },
        { word: 'teacher', highlight: 'er', ipa: '/ˈtiːtʃə/', meaningVi: 'Giáo viên', sentence: 'My mother is a friendly teacher.', imageKey: 'teacher' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ia / ea / ee',
      ipa: '/ɪə/',
      labelVi: 'Âm đôi nối /ɪə/',
      mouthTipVi: 'Đọc lướt nhanh từ âm /ɪ/ sang âm /ə/ liền mạch không ngắt quãng.',
      words: [
        { word: 'Australia', highlight: 'ia', ipa: '/ɒˈstreɪliə/', meaningVi: 'Nước Úc', sentence: "She's from Australia.", imageKey: 'australia' },
        { word: 'near', highlight: 'ea', ipa: '/nɪə/', meaningVi: 'Ở gần', sentence: 'My house is near the school.', imageKey: 'near' },
        { word: 'year', highlight: 'ea', ipa: '/jɪə/', meaningVi: 'Năm', sentence: 'There are twelve months in a year.', imageKey: 'january' },
        { word: 'engineer', highlight: 'ee', ipa: '/ˌendʒɪˈnɪə/', meaningVi: 'Kỹ sư', sentence: 'My uncle is an engineer.', imageKey: 'office worker' },
        { word: 'beard', highlight: 'ea', ipa: '/bɪəd/', meaningVi: 'Bộ râu', sentence: 'Grandpa has a long white beard.', imageKey: 'beard' },
        { word: 'deer', highlight: 'ee', ipa: '/dɪə/', meaningVi: 'Con hươu', sentence: 'Look at the brown deer in the zoo.', imageKey: 'deer' },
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
      labelVi: 'Âm vô thanh /t/',
      mouthTipVi: 'Đặt đầu lưỡi sau răng cửa trên, bật hơi nhẹ, cổ họng KHÔNG rung.',
      words: [
        { word: 'get', highlight: 't', ipa: '/ɡet/', meaningVi: 'Thức dậy / lấy', sentence: 'What time do you get up?', imageKey: 'get up' },
        { word: 'at', highlight: 't', ipa: '/æt/', meaningVi: 'Vào lúc', sentence: 'I get up at six fifteen.', imageKey: 'at' },
        { word: 'night', highlight: 't', ipa: '/naɪt/', meaningVi: 'Ban đêm', sentence: 'Good night, Mum!', imageKey: 'night' },
        { word: 'eat', highlight: 't', ipa: '/iːt/', meaningVi: 'Ăn', sentence: 'I eat bread for breakfast.', imageKey: 'have breakfast' },
        { word: 'time', highlight: 't', ipa: '/taɪm/', meaningVi: 'Thời gian', sentence: 'What time do you go to school?', imageKey: 'time' },
        { word: 'teeth', highlight: 't', ipa: '/tiːθ/', meaningVi: 'Hàm răng', sentence: 'I clean my teeth at six thirty.', imageKey: 'clean my teeth' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'd',
      ipa: '/d/',
      labelVi: 'Âm hữu thanh /d/',
      mouthTipVi: 'Vị trí lưỡi giống /t/ nhưng rung nhẹ dây thanh ở cổ họng khi bật âm.',
      words: [
        { word: 'bed', highlight: 'd', ipa: '/bed/', meaningVi: 'Giường ngủ', sentence: 'What time do you go to bed?', imageKey: 'go to bed' },
        { word: 'read', highlight: 'd', ipa: '/riːd/', meaningVi: 'Đọc sách', sentence: 'I read a book in the evening.', imageKey: 'read a book' },
        { word: 'friend', highlight: 'd', ipa: '/frend/', meaningVi: 'Người bạn', sentence: 'He is my best friend.', imageKey: 'friend' },
        { word: 'food', highlight: 'd', ipa: '/fuːd/', meaningVi: 'Đồ ăn', sentence: 'This food is very yummy.', imageKey: 'have lunch' },
        { word: 'weekend', highlight: 'd', ipa: '/ˌwiːkˈend/', meaningVi: 'Cuối tuần', sentence: 'We go camping at the weekend.', imageKey: 'weekend' },
        { word: 'bread', highlight: 'd', ipa: '/bred/', meaningVi: 'Bánh mì', sentence: 'I eat bread and milk in the morning.', imageKey: 'bread' },
      ],
    },
  },
  {
    unitId: 'unit-3',
    unitNumber: 3,
    unitTitle: 'My week',
    semester: 'hk1',
    sgkPage: 26,
    pairTitle: 'u /juː/  vs  u·o /ʌ/',
    soundA: {
      id: 'A',
      letters: 'u',
      ipa: '/juː/',
      labelVi: 'Chữ u đọc dài /juː/',
      mouthTipVi: 'Đọc như "diu" kéo dài, môi chu tròn ở phần cuối âm.',
      words: [
        { word: 'music', highlight: 'u', ipa: '/ˈmjuːzɪk/', meaningVi: 'Âm nhạc', sentence: 'I listen to music on Saturdays.', imageKey: 'music' },
        { word: 'student', highlight: 'u', ipa: '/ˈstjuːdnt/', meaningVi: 'Học sinh', sentence: 'She is a good student.', imageKey: 'young' },
        { word: 'Tuesday', highlight: 'u', ipa: '/ˈtjuːzdeɪ/', meaningVi: 'Thứ Ba', sentence: 'We have art on Tuesday.', imageKey: 'tuesday' },
        { word: 'computer', highlight: 'u', ipa: '/kəmˈpjuːtə/', meaningVi: 'Máy tính', sentence: 'I use a computer at school.', imageKey: 'computer room' },
        { word: 'uniform', highlight: 'u', ipa: '/ˈjuːnɪfɔːm/', meaningVi: 'Đồng phục', sentence: 'We wear a neat uniform at school.', imageKey: 'uniform' },
        { word: 'cube', highlight: 'u', ipa: '/kjuːb/', meaningVi: 'Khối lập phương', sentence: 'He plays with a colourful cube.', imageKey: 'cube' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'u / o',
      ipa: '/ʌ/',
      labelVi: 'Âm ngắn /ʌ/ (u, o)',
      mouthTipVi: 'Mở miệng tự nhiên, đọc thật gọn và dứt khoát giống âm "ă".',
      words: [
        { word: 'Sunday', highlight: 'u', ipa: '/ˈsʌndeɪ/', meaningVi: 'Chủ Nhật', sentence: 'I visit my family on Sundays.', imageKey: 'sunday' },
        { word: 'study', highlight: 'u', ipa: '/ˈstʌdi/', meaningVi: 'Học tập', sentence: 'I study at school on weekdays.', imageKey: 'study at school' },
        { word: 'lunch', highlight: 'u', ipa: '/lʌntʃ/', meaningVi: 'Bữa trưa', sentence: 'We have lunch at eleven thirty.', imageKey: 'have lunch' },
        { word: 'sunny', highlight: 'u', ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is sunny on Sunday.', imageKey: 'sunny' },
        { word: 'Monday', highlight: 'o', ipa: '/ˈmʌndeɪ/', meaningVi: 'Thứ Hai', sentence: 'I go to school on Monday.', imageKey: 'monday' },
        { word: 'month', highlight: 'o', ipa: '/mʌnθ/', meaningVi: 'Tháng', sentence: 'January is the first month of the year.', imageKey: 'january' },
      ],
    },
  },
  {
    unitId: 'unit-4',
    unitNumber: 4,
    unitTitle: 'My birthday party',
    semester: 'hk1',
    sgkPage: 32,
    pairTitle: 'j·ge /dʒ/  vs  w /w/',
    soundA: {
      id: 'A',
      letters: 'j / ge',
      ipa: '/dʒ/',
      labelVi: 'Âm bật rung /dʒ/',
      mouthTipVi: 'Chu môi nhẹ, đầu lưỡi chạm vòm miệng rồi bật mạnh kết hợp rung cổ họng.',
      words: [
        { word: 'jam', highlight: 'j', ipa: '/dʒæm/', meaningVi: 'Mứt ngọt', sentence: 'I want some jam and bread.', imageKey: 'jam' },
        { word: 'juice', highlight: 'j', ipa: '/dʒuːs/', meaningVi: 'Nước ép', sentence: 'She wants some orange juice.', imageKey: 'juice' },
        { word: 'January', highlight: 'j', ipa: '/ˈdʒænjuəri/', meaningVi: 'Tháng Một', sentence: 'My birthday is in January.', imageKey: 'january' },
        { word: 'jump', highlight: 'j', ipa: '/dʒʌmp/', meaningVi: 'Nhảy lên', sentence: 'The children jump happily.', imageKey: 'jump' },
        { word: 'June', highlight: 'j', ipa: '/dʒuːn/', meaningVi: 'Tháng Sáu', sentence: 'Her birthday party is in June.', imageKey: 'june' },
        { word: 'orange', highlight: 'ge', ipa: '/ˈɒrɪndʒ/', meaningVi: 'Quả cam', sentence: 'Would you like some orange juice?', imageKey: 'orange' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'w',
      ipa: '/w/',
      labelVi: 'Âm đầu /w/ tròn môi',
      mouthTipVi: 'Chu môi tròn như huýt sáo rồi mở nhanh ra nguyên âm phía sau.',
      words: [
        { word: 'water', highlight: 'w', ipa: '/ˈwɔːtə/', meaningVi: 'Nước lọc', sentence: 'I want some water, please.', imageKey: 'water' },
        { word: 'weather', highlight: 'w', ipa: '/ˈweðə/', meaningVi: 'Thời tiết', sentence: 'What is the weather like?', imageKey: 'weather' },
        { word: 'week', highlight: 'w', ipa: '/wiːk/', meaningVi: 'Tuần lễ', sentence: 'There are seven days in a week.', imageKey: 'weekday' },
        { word: 'windy', highlight: 'w', ipa: '/ˈwɪndi/', meaningVi: 'Có gió', sentence: 'It is windy in the park.', imageKey: 'windy' },
        { word: 'Wednesday', highlight: 'w', ipa: '/ˈwenzdeɪ/', meaningVi: 'Thứ Tư', sentence: 'We have English on Wednesday.', imageKey: 'wednesday' },
        { word: 'walk', highlight: 'w', ipa: '/wɔːk/', meaningVi: 'Đi bộ', sentence: 'I walk to school every morning.', imageKey: 'go to school' },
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
        { word: 'yes', highlight: 'y', ipa: '/jes/', meaningVi: 'Vâng / Có', sentence: 'Can you ride a bike? – Yes, I can.', imageKey: 'can' },
        { word: 'yoga', highlight: 'y', ipa: '/ˈjəʊɡə/', meaningVi: 'Tập yoga', sentence: 'My mum does yoga in the morning.', imageKey: 'do yoga' },
        { word: 'you', highlight: 'y', ipa: '/juː/', meaningVi: 'Bạn', sentence: 'Can you ride a bike?', imageKey: 'ride a bike' },
        { word: 'yesterday', highlight: 'y', ipa: '/ˈjestədeɪ/', meaningVi: 'Hôm qua', sentence: 'Where were you yesterday?', imageKey: 'yesterday' },
        { word: 'young', highlight: 'y', ipa: '/jʌŋ/', meaningVi: 'Trẻ tuổi', sentence: 'My young brother can ride a bike.', imageKey: 'young' },
        { word: 'yard', highlight: 'y', ipa: '/jɑːd/', meaningVi: 'Sân chơi', sentence: 'The pupils play in the school yard.', imageKey: 'playground' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'n',
      ipa: '/n/',
      labelVi: 'Âm mũi /n/ rõ nét',
      mouthTipVi: 'Đặt đầu lưỡi chạm chân răng trên, cho luồng hơi đi qua mũi và rung nhẹ.',
      words: [
        { word: 'no', highlight: 'n', ipa: '/nəʊ/', meaningVi: 'Không', sentence: "Can she swim? – No, she can't.", imageKey: 'but' },
        { word: 'nose', highlight: 'n', ipa: '/nəʊz/', meaningVi: 'Cái mũi', sentence: 'He has a small nose.', imageKey: 'nose' },
        { word: 'nurse', highlight: 'n', ipa: '/nɜːs/', meaningVi: 'Y tá', sentence: 'My sister is a nurse.', imageKey: 'nurse' },
        { word: 'night', highlight: 'n', ipa: '/naɪt/', meaningVi: 'Ban đêm', sentence: 'We see stars at night.', imageKey: 'night' },
        { word: 'near', highlight: 'n', ipa: '/nɪə/', meaningVi: 'Ở gần', sentence: 'My school is near the park.', imageKey: 'near' },
        { word: 'noisy', highlight: 'n', ipa: '/ˈnɔɪzi/', meaningVi: 'Ồn ào', sentence: 'The busy street is very noisy.', imageKey: 'noisy' },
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
        { word: 'mountains', highlight: 's', ipa: '/ˈmaʊntənz/', meaningVi: 'Những ngọn núi', sentence: 'My school is in the mountains.', imageKey: 'mountains' },
        { word: 'gardens', highlight: 's', ipa: '/ˈɡɑːdnz/', meaningVi: 'Những khu vườn', sentence: 'There are two gardens at my school.', imageKey: 'garden' },
        { word: 'schools', highlight: 's', ipa: '/skuːlz/', meaningVi: 'Những ngôi trường', sentence: 'There are three schools in my town.', imageKey: 'go to school' },
        { word: 'rooms', highlight: 's', ipa: '/ruːmz/', meaningVi: 'Những căn phòng', sentence: 'There are two computer rooms.', imageKey: 'computer room' },
        { word: 'zoos', highlight: 's', ipa: '/zuːz/', meaningVi: 'Những sở thú', sentence: 'There are two big zoos in our city.', imageKey: 'zoo' },
        { word: 'towns', highlight: 's', ipa: '/taʊnz/', meaningVi: 'Những thị trấn', sentence: 'My grandparents live in small towns.', imageKey: 'town' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'es',
      ipa: '/ɪz/',
      labelVi: 'Đuôi -es đọc thêm 1 nhịp /ɪz/',
      mouthTipVi: 'Sau các âm gió (ge, s, ch, sh, x), đọc thêm rõ 1 âm tiết /ɪz/.',
      words: [
        { word: 'villages', highlight: 'es', ipa: '/ˈvɪlɪdʒɪz/', meaningVi: 'Những ngôi làng', sentence: 'There are three villages near my school.', imageKey: 'village' },
        { word: 'classes', highlight: 'es', ipa: '/ˈklɑːsɪz/', meaningVi: 'Những lớp học', sentence: 'We have five classes today.', imageKey: 'sit down' },
        { word: 'dishes', highlight: 'es', ipa: '/ˈdɪʃɪz/', meaningVi: 'Những chiếc đĩa', sentence: 'I wash the dishes after dinner.', imageKey: 'wash the dishes' },
        { word: 'houses', highlight: 'es', ipa: '/ˈhaʊzɪz/', meaningVi: 'Những ngôi nhà', sentence: 'There are many houses on the street.', imageKey: 'house' },
        { word: 'oranges', highlight: 'es', ipa: '/ˈɒrɪndʒɪz/', meaningVi: 'Những quả cam', sentence: 'There are fresh oranges on the table.', imageKey: 'orange' },
        { word: 'watches', highlight: 'es', ipa: '/ˈwɒtʃɪz/', meaningVi: 'Những chiếc đồng hồ', sentence: 'My dad has two new watches.', imageKey: 'time' },
      ],
    },
  },
  {
    unitId: 'unit-7',
    unitNumber: 7,
    unitTitle: 'Our timetables',
    semester: 'hk1',
    sgkPage: 54,
    pairTitle: 'se·s /z/  vs  ce·s /s/',
    soundA: {
      id: 'A',
      letters: 'se / s',
      ipa: '/z/',
      labelVi: 'Âm hữu thanh /z/ (se, s)',
      mouthTipVi: 'Khép nhẹ hai hàm răng, đẩy hơi qua kẽ răng đồng thời RUNG cổ họng.',
      words: [
        { word: 'Vietnamese', highlight: 'se', ipa: '/ˌviːetnəˈmiːz/', meaningVi: 'Tiếng Việt', sentence: 'When do you have Vietnamese?', imageKey: 'vietnamese' },
        { word: 'Japanese', highlight: 'se', ipa: '/ˌdʒæpəˈniːz/', meaningVi: 'Tiếng Nhật', sentence: 'My friend speaks Japanese.', imageKey: 'japan' },
        { word: 'please', highlight: 'se', ipa: '/pliːz/', meaningVi: 'Làm ơn', sentence: 'Open your books, please.', imageKey: 'open your books' },
        { word: 'nose', highlight: 'se', ipa: '/nəʊz/', meaningVi: 'Cái mũi', sentence: 'Touch your nose, please.', imageKey: 'nose' },
        { word: 'lessons', highlight: 's', ipa: '/ˈlesnz/', meaningVi: 'Các tiết học', sentence: 'How many lessons do you have today?', imageKey: 'subject' },
        { word: 'Thursdays', highlight: 's', ipa: '/ˈθɜːzdeɪz/', meaningVi: 'Các ngày thứ Năm', sentence: 'We have science on Thursdays.', imageKey: 'thursday' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ce / s',
      ipa: '/s/',
      labelVi: 'Âm vô thanh /s/ (ce, s)',
      mouthTipVi: 'Đẩy luồng gió nhẹ qua kẽ răng như tiếng xì, cổ họng KHÔNG rung.',
      words: [
        { word: 'science', highlight: 'ce', ipa: '/ˈsaɪəns/', meaningVi: 'Môn Khoa học', sentence: 'We have science on Mondays.', imageKey: 'science' },
        { word: 'dance', highlight: 'ce', ipa: '/dɑːns/', meaningVi: 'Nhảy múa', sentence: 'She can dance very well.', imageKey: 'dance' },
        { word: 'face', highlight: 'ce', ipa: '/feɪs/', meaningVi: 'Khuôn mặt', sentence: 'I wash my face at six.', imageKey: 'wash my face' },
        { word: 'office', highlight: 'ce', ipa: '/ˈɒfɪs/', meaningVi: 'Văn phòng', sentence: 'My dad works in an office.', imageKey: 'office worker' },
        { word: 'school', highlight: 's', ipa: '/skuːl/', meaningVi: 'Trường học', sentence: 'I go to school every weekday.', imageKey: 'go to school' },
        { word: 'maths', highlight: 's', ipa: '/mæθs/', meaningVi: 'Môn Toán', sentence: 'I have maths on Mondays and Fridays.', imageKey: 'maths' },
      ],
    },
  },
  {
    unitId: 'unit-8',
    unitNumber: 8,
    unitTitle: 'My favourite subjects',
    semester: 'hk1',
    sgkPage: 60,
    pairTitle: 'ke·k /k/  vs  te·t /t/',
    soundA: {
      id: 'A',
      letters: 'ke / k',
      ipa: '/k/',
      labelVi: 'Âm bật vô thanh /k/',
      mouthTipVi: 'Chữ "e" cuối không đọc; nâng cuống lưỡi bật rõ phụ âm /k/.',
      words: [
        { word: 'like', highlight: 'ke', ipa: '/laɪk/', meaningVi: 'Thích', sentence: 'I like English and art.', imageKey: 'english' },
        { word: 'cake', highlight: 'ke', ipa: '/keɪk/', meaningVi: 'Bánh ngọt', sentence: 'I want some birthday cake.', imageKey: 'birthday cake' },
        { word: 'bike', highlight: 'ke', ipa: '/baɪk/', meaningVi: 'Xe đạp', sentence: 'He can ride a bike.', imageKey: 'ride a bike' },
        { word: 'bake', highlight: 'ke', ipa: '/beɪk/', meaningVi: 'Nướng bánh', sentence: 'They bake bread at the bakery.', imageKey: 'bakery' },
        { word: 'cook', highlight: 'k', ipa: '/kʊk/', meaningVi: 'Nấu ăn', sentence: 'My mum can cook very well.', imageKey: 'cook' },
        { word: 'kick', highlight: 'k', ipa: '/kɪk/', meaningVi: 'Đá bóng', sentence: 'He can kick the ball far.', imageKey: 'kick' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'te / t',
      ipa: '/t/',
      labelVi: 'Âm bật vô thanh /t/',
      mouthTipVi: 'Chữ "e" cuối câm; chạm đầu lưỡi sau răng trên và bật nhẹ âm /t/.',
      words: [
        { word: 'write', highlight: 'te', ipa: '/raɪt/', meaningVi: 'Viết', sentence: 'I write a story in my notebook.', imageKey: 'write a story' },
        { word: 'kite', highlight: 'te', ipa: '/kaɪt/', meaningVi: 'Con diều', sentence: 'They fly a kite in the park.', imageKey: 'fly a kite' },
        { word: 'skate', highlight: 'te', ipa: '/skeɪt/', meaningVi: 'Trượt pa-tanh', sentence: 'Can you roller skate?', imageKey: 'roller skate' },
        { word: 'campsite', highlight: 'te', ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'We were at the campsite.', imageKey: 'campsite' },
        { word: 'teacher', highlight: 't', ipa: '/ˈtiːtʃə/', meaningVi: 'Giáo viên', sentence: 'I want to be an English teacher.', imageKey: 'teacher' },
        { word: 'art', highlight: 't', ipa: '/ɑːt/', meaningVi: 'Môn Mỹ thuật', sentence: 'My favourite subject is art.', imageKey: 'art' },
      ],
    },
  },
  {
    unitId: 'unit-9',
    unitNumber: 9,
    unitTitle: 'Our sports day',
    semester: 'hk1',
    sgkPage: 66,
    pairTitle: '-y /i/  vs  y /aɪ/',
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
        { word: 'bakery', highlight: 'y', ipa: '/ˈbeɪkəri/', meaningVi: 'Tiệm bánh', sentence: 'The bakery is near my school.', imageKey: 'bakery' },
        { word: 'city', highlight: 'y', ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'Our sports day is in the city stadium.', imageKey: 'city' },
        { word: 'country', highlight: 'y', ipa: '/ˈkʌntri/', meaningVi: 'Đất nước / vùng quê', sentence: 'Viet Nam is a beautiful country.', imageKey: 'countryside' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'y',
      ipa: '/aɪ/',
      labelVi: 'Chữ y đọc rõ /aɪ/',
      mouthTipVi: 'Ở từ 1 âm tiết hoặc âm tiết mang trọng âm (như July, cycle), đọc rõ "ai" /aɪ/.',
      words: [
        { word: 'July', highlight: 'y', ipa: '/dʒuˈlaɪ/', meaningVi: 'Tháng Bảy', sentence: 'My birthday is in July.', imageKey: 'july' },
        { word: 'fly', highlight: 'y', ipa: '/flaɪ/', meaningVi: 'Thả / bay', sentence: 'We fly kites in the park.', imageKey: 'fly a kite' },
        { word: 'buy', highlight: 'y', ipa: '/baɪ/', meaningVi: 'Mua sắm', sentence: 'We buy books at the shopping centre.', imageKey: 'shopping centre' },
        { word: 'why', highlight: 'y', ipa: '/waɪ/', meaningVi: 'Tại sao', sentence: 'Why do you like English?', imageKey: 'why' },
        { word: 'sky', highlight: 'y', ipa: '/skaɪ/', meaningVi: 'Bầu trời', sentence: 'The kite flies high in the blue sky.', imageKey: 'sky' },
        { word: 'cycle', highlight: 'y', ipa: '/ˈsaɪkl/', meaningVi: 'Đạp xe', sentence: 'We cycle together on Sports Day.', imageKey: 'cycle' },
      ],
    },
  },
  {
    unitId: 'unit-10',
    unitNumber: 10,
    unitTitle: 'Our summer holidays',
    semester: 'hk1',
    sgkPage: 72,
    pairTitle: 'ere·ir·ur /ɜː/  vs  ere·air·ear /eə/',
    soundA: {
      id: 'A',
      letters: 'ere / ir / ur',
      ipa: '/ɜː/',
      labelVi: 'Âm /ɜː/ tròn gọn (were)',
      mouthTipVi: 'Miệng hơi mở, lưỡi đặt giữa khoang miệng, kéo nhẹ âm "ơ" dài.',
      words: [
        { word: 'were', highlight: 'ere', ipa: '/wɜː/', meaningVi: 'Đã ở (quá khứ)', sentence: 'Were you on the beach last summer?', imageKey: 'beach' },
        { word: 'her', highlight: 'er', ipa: '/hɜː/', meaningVi: 'Của cô ấy', sentence: 'Her holiday was in Sydney.', imageKey: 'sydney' },
        { word: 'bird', highlight: 'ir', ipa: '/bɜːd/', meaningVi: 'Con chim', sentence: 'Look at the little bird.', imageKey: 'bird' },
        { word: 'shirt', highlight: 'ir', ipa: '/ʃɜːt/', meaningVi: 'Áo sơ mi', sentence: 'He wears a blue T-shirt.', imageKey: 't-shirt' },
        { word: 'nurse', highlight: 'ur', ipa: '/nɜːs/', meaningVi: 'Y tá', sentence: 'My aunt is a kind nurse.', imageKey: 'nurse' },
        { word: 'turtle', highlight: 'ur', ipa: '/ˈtɜːtl/', meaningVi: 'Con rùa', sentence: 'We saw a sea turtle on the beach.', imageKey: 'turtle' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ere / air / ear',
      ipa: '/eə/',
      labelVi: 'Âm đôi /eə/ (where, there)',
      mouthTipVi: 'Bắt đầu từ âm /e/ rồi lướt nhẹ sang âm /ə/ giống "e-ơ" liền mạch.',
      words: [
        { word: 'where', highlight: 'ere', ipa: '/weə/', meaningVi: 'Ở đâu', sentence: 'Where were you last weekend?', imageKey: 'countryside' },
        { word: 'there', highlight: 'ere', ipa: '/ðeə/', meaningVi: 'Ở đó', sentence: 'We were at the zoo there.', imageKey: 'zoo' },
        { word: 'airport', highlight: 'air', ipa: '/ˈeəpɔːt/', meaningVi: 'Sân bay', sentence: 'We go to the airport by bus.', imageKey: 'station' },
        { word: 'hair', highlight: 'air', ipa: '/heə/', meaningVi: 'Mái tóc', sentence: 'She has long black hair.', imageKey: 'long hair' },
        { word: 'chair', highlight: 'air', ipa: '/tʃeə/', meaningVi: 'Cái ghế', sentence: 'Sit on the chair, please.', imageKey: 'chair' },
        { word: 'bear', highlight: 'ear', ipa: '/beə/', meaningVi: 'Con gấu', sentence: 'We saw a big brown bear at the zoo.', imageKey: 'bear' },
      ],
    },
  },
  {
    unitId: 'unit-11',
    unitNumber: 11,
    unitTitle: 'My home',
    semester: 'hk2',
    sgkPage: 10,
    pairTitle: 'i /ɪ/  vs  ee·ea /iː/',
    soundA: {
      id: 'A',
      letters: 'i',
      ipa: '/ɪ/',
      labelVi: 'Nguyên âm ngắn /ɪ/',
      mouthTipVi: 'Miệng thả lỏng, đọc thật ngắn và dứt khoát (không kéo dài).',
      words: [
        { word: 'big', highlight: 'i', ipa: '/bɪɡ/', meaningVi: 'To lớn', sentence: 'I live in a big village.', imageKey: 'big' },
        { word: 'live', highlight: 'i', ipa: '/lɪv/', meaningVi: 'Sống ở', sentence: 'Where do you live?', imageKey: 'home' },
        { word: 'village', highlight: 'i', ipa: '/ˈvɪlɪdʒ/', meaningVi: 'Ngôi làng', sentence: 'My village is quiet and green.', imageKey: 'village' },
        { word: 'city', highlight: 'i', ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'It is a busy city.', imageKey: 'city' },
        { word: 'busy', highlight: 'u', ipa: '/ˈbɪzi/', meaningVi: 'Nhộn nhịp / bận rộn', sentence: 'I live in a busy street.', imageKey: 'busy' },
        { word: 'little', highlight: 'i', ipa: '/ˈlɪtl/', meaningVi: 'Nhỏ bé', sentence: 'We live in a little house.', imageKey: 'little' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ee / ea',
      ipa: '/iː/',
      labelVi: 'Nguyên âm dài /iː/',
      mouthTipVi: 'Khóe miệng kéo nhẹ sang hai bên như đang cười và ngân dài âm "i".',
      words: [
        { word: 'street', highlight: 'ee', ipa: '/striːt/', meaningVi: 'Con phố', sentence: 'I live in Green Street.', imageKey: 'street' },
        { word: 'tree', highlight: 'ee', ipa: '/triː/', meaningVi: 'Cái cây', sentence: 'There is a tall tree in the garden.', imageKey: 'tree' },
        { word: 'beach', highlight: 'ea', ipa: '/biːtʃ/', meaningVi: 'Bãi biển', sentence: 'We were on the beach.', imageKey: 'beach' },
        { word: 'teeth', highlight: 'ee', ipa: '/tiːθ/', meaningVi: 'Hàm răng', sentence: 'I clean my teeth every morning.', imageKey: 'clean my teeth' },
        { word: 'green', highlight: 'ee', ipa: '/ɡriːn/', meaningVi: 'Màu xanh lá', sentence: 'There are many green trees here.', imageKey: 'green' },
        { word: 'bee', highlight: 'ee', ipa: '/biː/', meaningVi: 'Con ong', sentence: 'Look at the little yellow bee.', imageKey: 'bee' },
      ],
    },
  },
  {
    unitId: 'unit-12',
    unitNumber: 12,
    unitTitle: 'Jobs',
    semester: 'hk2',
    sgkPage: 16,
    pairTitle: 'ar /ɑː/  vs  ur·or·ir /ɜː/',
    soundA: {
      id: 'A',
      letters: 'ar',
      ipa: '/ɑː/',
      labelVi: 'Nguyên âm mở dài /ɑː/',
      mouthTipVi: 'Hạ hàm dưới, mở miệng rộng thoải mái và kéo dài âm "a" sâu.',
      words: [
        { word: 'farmer', highlight: 'ar', ipa: '/ˈfɑːmə/', meaningVi: 'Nông dân', sentence: 'My father is a farmer.', imageKey: 'farmer' },
        { word: 'farm', highlight: 'ar', ipa: '/fɑːm/', meaningVi: 'Nông trại', sentence: 'He works on a big farm.', imageKey: 'farm' },
        { word: 'art', highlight: 'ar', ipa: '/ɑːt/', meaningVi: 'Mỹ thuật', sentence: 'My favourite subject is art.', imageKey: 'art' },
        { word: 'garden', highlight: 'ar', ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'There are flowers in the garden.', imageKey: 'garden' },
        { word: 'car', highlight: 'ar', ipa: '/kɑː/', meaningVi: 'Xe ô tô', sentence: 'My uncle drives a blue car.', imageKey: 'car' },
        { word: 'park', highlight: 'ar', ipa: '/pɑːk/', meaningVi: 'Công viên', sentence: 'We walk in the park on Sundays.', imageKey: 'park' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ur / or / ir',
      ipa: '/ɜː/',
      labelVi: 'Nguyên âm dài /ɜː/',
      mouthTipVi: 'Môi hơi tròn tự nhiên, lưỡi ở giữa miệng, kéo nhẹ âm "ơ" dài.',
      words: [
        { word: 'nurse', highlight: 'ur', ipa: '/nɜːs/', meaningVi: 'Y tá', sentence: 'My mother is a nurse.', imageKey: 'nurse' },
        { word: 'worker', highlight: 'or', ipa: '/ˈwɜːkə/', meaningVi: 'Công nhân', sentence: 'My uncle is a factory worker.', imageKey: 'worker' },
        { word: 'skirt', highlight: 'ir', ipa: '/skɜːt/', meaningVi: 'Chân váy', sentence: 'How much is this skirt?', imageKey: 'skirt' },
        { word: 'bird', highlight: 'ir', ipa: '/bɜːd/', meaningVi: 'Con chim', sentence: 'The bird sings merrily.', imageKey: 'bird' },
        { word: 'purple', highlight: 'ur', ipa: '/ˈpɜːpl/', meaningVi: 'Màu tím', sentence: 'Her school bag is purple.', imageKey: 'purple' },
        { word: 'turtle', highlight: 'ur', ipa: '/ˈtɜːtl/', meaningVi: 'Con rùa', sentence: 'The green turtle walks slowly.', imageKey: 'turtle' },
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
        { word: 'long', highlight: 'l', ipa: '/lɒŋ/', meaningVi: 'Dài', sentence: 'My sister has long hair.', imageKey: 'long hair' },
        { word: 'slim', highlight: 'l', ipa: '/slɪm/', meaningVi: 'Mảnh khảnh', sentence: 'She is tall and slim.', imageKey: 'slim' },
        { word: 'tall', highlight: 'l', ipa: '/tɔːl/', meaningVi: 'Cao', sentence: 'My brother is very tall.', imageKey: 'tall' },
        { word: 'lunch', highlight: 'l', ipa: '/lʌntʃ/', meaningVi: 'Bữa trưa', sentence: 'I have lunch at school.', imageKey: 'have lunch' },
        { word: 'lion', highlight: 'l', ipa: '/ˈlaɪən/', meaningVi: 'Con sư tử', sentence: 'The lion looks big and brave.', imageKey: 'lion' },
        { word: 'leg', highlight: 'l', ipa: '/leɡ/', meaningVi: 'Cái chân', sentence: 'Giraffes have very long legs.', imageKey: 'leg' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'r',
      ipa: '/r/',
      labelVi: 'Phụ âm /r/ cong lưỡi',
      mouthTipVi: 'Chu nhẹ môi, cong nhẹ đầu lưỡi về phía sau KHÔNG chạm vòm miệng.',
      words: [
        { word: 'round', highlight: 'r', ipa: '/raʊnd/', meaningVi: 'Tròn', sentence: 'He has a round face.', imageKey: 'round face' },
        { word: 'road', highlight: 'r', ipa: '/rəʊd/', meaningVi: 'Con đường', sentence: 'I live in Quang Trung Road.', imageKey: 'road' },
        { word: 'rain', highlight: 'r', ipa: '/reɪn/', meaningVi: 'Cơn mưa', sentence: 'Listen to the rain outside.', imageKey: 'rainy' },
        { word: 'read', highlight: 'r', ipa: '/riːd/', meaningVi: 'Đọc sách', sentence: 'I read books every night.', imageKey: 'read a book' },
        { word: 'run', highlight: 'r', ipa: '/rʌn/', meaningVi: 'Chạy', sentence: 'My brother can run very fast.', imageKey: 'run' },
        { word: 'red', highlight: 'r', ipa: '/red/', meaningVi: 'Màu đỏ', sentence: 'There are red flowers in the garden.', imageKey: 'red' },
      ],
    },
  },
  {
    unitId: 'unit-14',
    unitNumber: 14,
    unitTitle: 'Daily activities',
    semester: 'hk2',
    sgkPage: 28,
    pairTitle: 'sh /ʃ/  vs  ch·tch /tʃ/',
    soundA: {
      id: 'A',
      letters: 'sh',
      ipa: '/ʃ/',
      labelVi: 'Âm gió mềm /ʃ/',
      mouthTipVi: 'Chu môi tròn về phía trước, thổi luồng hơi êm kéo dài như tiếng "suỵt".',
      words: [
        { word: 'wash', highlight: 'sh', ipa: '/wɒʃ/', meaningVi: 'Rửa / giặt', sentence: 'I wash my face in the morning.', imageKey: 'wash my face' },
        { word: 'dishes', highlight: 'sh', ipa: '/ˈdɪʃɪz/', meaningVi: 'Bát đĩa', sentence: 'She helps Mum wash the dishes.', imageKey: 'wash the dishes' },
        { word: 'shop', highlight: 'sh', ipa: '/ʃɒp/', meaningVi: 'Cửa hàng', sentence: 'The shop is opposite the bakery.', imageKey: 'opposite' },
        { word: 'fish', highlight: 'sh', ipa: '/fɪʃ/', meaningVi: 'Con cá / món cá', sentence: 'I like fish for dinner.', imageKey: 'fish' },
        { word: 'shoes', highlight: 'sh', ipa: '/ʃuːz/', meaningVi: 'Đôi giày', sentence: 'He cleans his shoes on Sundays.', imageKey: 'shoes' },
        { word: 'sheep', highlight: 'sh', ipa: '/ʃiːp/', meaningVi: 'Con cừu', sentence: 'There are white sheep on the farm.', imageKey: 'sheep' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ch / tch',
      ipa: '/tʃ/',
      labelVi: 'Âm bật mạnh /tʃ/',
      mouthTipVi: 'Chặn hơi nhẹ bằng đầu lưỡi rồi bật mạnh dứt khoát qua đôi môi chu tròn.',
      words: [
        { word: 'watch', highlight: 'tch', ipa: '/wɒtʃ/', meaningVi: 'Xem (TV)', sentence: 'I watch TV with my family.', imageKey: 'watch tv' },
        { word: 'kitchen', highlight: 'tch', ipa: '/ˈkɪtʃɪn/', meaningVi: 'Nhà bếp', sentence: 'Mum is cooking in the kitchen.', imageKey: 'cook meals' },
        { word: 'chicken', highlight: 'ch', ipa: '/ˈtʃɪkɪn/', meaningVi: 'Thịt gà', sentence: 'We have chicken for lunch.', imageKey: 'chicken' },
        { word: 'chips', highlight: 'ch', ipa: '/tʃɪps/', meaningVi: 'Khoai tây chiên', sentence: 'I want some chips, please.', imageKey: 'chips' },
        { word: 'catch', highlight: 'tch', ipa: '/kætʃ/', meaningVi: 'Bắt lấy', sentence: 'Can you catch the ball?', imageKey: 'catch' },
        { word: 'switch', highlight: 'tch', ipa: '/swɪtʃ/', meaningVi: 'Công tắc / bật tắt', sentence: 'Switch off the light before bed.', imageKey: 'switch' },
      ],
    },
  },
  {
    unitId: 'unit-15',
    unitNumber: 15,
    unitTitle: "My family's weekends",
    semester: 'hk2',
    sgkPage: 34,
    pairTitle: 'g /ɡ/  vs  s·ge /ʒ/',
    soundA: {
      id: 'A',
      letters: 'g',
      ipa: '/ɡ/',
      labelVi: 'Phụ âm cuống họng /ɡ/',
      mouthTipVi: 'Nâng cuống lưỡi chạm ngạc mềm rồi bật rung rõ giống chữ "g" tiếng Việt.',
      words: [
        { word: 'go', highlight: 'g', ipa: '/ɡəʊ/', meaningVi: 'Đi', sentence: 'I go to the cinema on Sundays.', imageKey: 'cinema' },
        { word: 'garden', highlight: 'g', ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'Grandpa waters the garden.', imageKey: 'garden' },
        { word: 'grapes', highlight: 'g', ipa: '/ɡreɪps/', meaningVi: 'Chùm nho', sentence: 'I want some grapes.', imageKey: 'grapes' },
        { word: 'guitar', highlight: 'g', ipa: '/ɡɪˈtɑː/', meaningVi: 'Đàn ghi-ta', sentence: 'He can play the guitar.', imageKey: 'play the guitar' },
        { word: 'girl', highlight: 'g', ipa: '/ɡɜːl/', meaningVi: 'Cô bé / bạn gái', sentence: 'The little girl plays in the garden.', imageKey: 'girl' },
        { word: 'game', highlight: 'g', ipa: '/ɡeɪm/', meaningVi: 'Trò chơi', sentence: 'We play a fun board game together.', imageKey: 'game' },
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
        { word: 'garage', highlight: 'ge', ipa: '/ˈɡærɑːʒ/', meaningVi: 'Nhà để xe', sentence: 'Dad cleans the car in the garage.', imageKey: 'house' },
        { word: 'usually', highlight: 's', ipa: '/ˈjuːʒuəli/', meaningVi: 'Thường xuyên', sentence: 'I usually go to school at seven.', imageKey: 'every school day' },
        { word: 'treasure', highlight: 's', ipa: '/ˈtreʒə/', meaningVi: 'Kho báu / quà quý', sentence: 'We play a treasure hunt game.', imageKey: 'gift shop' },
        { word: 'pleasure', highlight: 's', ipa: '/ˈpleʒə/', meaningVi: 'Niềm vui thích', sentence: 'It is a pleasure to meet you.', imageKey: 'pleasure' },
        { word: 'visual', highlight: 's', ipa: '/ˈvɪʒuəl/', meaningVi: 'Thị giác / trực quan', sentence: 'We learn with visual picture cards.', imageKey: 'visual' },
      ],
    },
  },
];

/**
 * 5 Syllable & Word Stress Units (Unit 16 – Unit 20, Học kỳ 2)
 * Synced with Global Success 4 + HK2 Review PDFs + Bổ trợ & Nâng cao HK2.
 * Every word carries a verified VOCAB_PNG_MAP imageKey for full visual parity with Tab 1.
 */
export const STRESS_SYLLABLE_UNITS: StressSyllableUnit[] = [
  {
    unitId: 'unit-16',
    unitNumber: 16,
    unitTitle: 'Weather',
    sgkPage: 44,
    focusTitleVi: 'Từ 1 âm tiết & 2 âm tiết nhấn âm 1 (bẫy: to-DAY)',
    ruleTipVi: 'Tính từ thời tiết đuôi -y (sunny, rainy, windy, cloudy) và danh từ quen thuộc (weather, homework) nhấn âm 1 (● ○); chú ý bẫy "to-DAY" nhấn âm 2 (○ ●).',
    words: [
      { word: 'sunny', syllables: ['sun', 'ny'], stressIndex: 0, ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is sunny today.', tipVi: 'Nhấn mạnh "SUN", đọc nhẹ "ny".', imageKey: 'sunny' },
      { word: 'rainy', syllables: ['rai', 'ny'], stressIndex: 0, ipa: '/ˈreɪni/', meaningVi: 'Có mưa', sentence: 'It was rainy yesterday.', tipVi: 'Nhấn âm 1 "RAI-ny".', imageKey: 'rainy' },
      { word: 'windy', syllables: ['win', 'dy'], stressIndex: 0, ipa: '/ˈwɪndi/', meaningVi: 'Có gió', sentence: 'It is windy in the park.', tipVi: 'Nhấn âm 1 "WIN-dy".', imageKey: 'windy' },
      { word: 'cloudy', syllables: ['clou', 'dy'], stressIndex: 0, ipa: '/ˈklaʊdi/', meaningVi: 'Nhiều mây', sentence: 'The sky is cloudy.', tipVi: 'Nhấn âm 1 "CLOU-dy".', imageKey: 'cloudy' },
      { word: 'weather', syllables: ['wea', 'ther'], stressIndex: 0, ipa: '/ˈweðə/', meaningVi: 'Thời tiết', sentence: 'What is the weather like?', tipVi: 'Danh từ 2 âm tiết nhấn âm 1 "WEA-ther".', imageKey: 'weather' },
      { word: 'bookshop', syllables: ['book', 'shop'], stressIndex: 0, ipa: '/ˈbʊkʃɒp/', meaningVi: 'Hiệu sách', sentence: 'Let us go to the bookshop.', tipVi: 'Danh từ ghép nhấn mạnh từ đầu "BOOK-shop".', imageKey: 'bookshop' },
      { word: 'hot', syllables: ['hot'], stressIndex: 0, ipa: '/hɒt/', meaningVi: 'Nóng bức', sentence: 'It is hot in summer.', tipVi: 'Từ chỉ có 1 nhịp vỗ tay duy nhất.', imageKey: 'july' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'What is the weather like today?', tipVi: 'Bẫy hay thi! Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
      { word: 'homework', syllables: ['home', 'work'], stressIndex: 0, ipa: '/ˈhəʊmwɜːk/', meaningVi: 'Bài tập về nhà', sentence: 'I am doing my homework now.', tipVi: 'Danh từ ghép nhấn âm 1: HOME-work (● ○).', imageKey: 'do homework' },
      { word: 'quiet', syllables: ['qui', 'et'], stressIndex: 0, ipa: '/ˈkwaɪət/', meaningVi: 'Yên tĩnh', sentence: 'Our village is quiet and lovely.', tipVi: 'Tính từ 2 âm tiết nhấn âm 1: QUI-et (● ○).', imageKey: 'quiet' },
    ],
  },
  {
    unitId: 'unit-17',
    unitNumber: 17,
    unitTitle: 'In the city',
    sgkPage: 50,
    focusTitleVi: 'Trọng âm danh từ địa điểm thành phố (bẫy: ho-TEL)',
    ruleTipVi: 'Đa số danh từ và tính từ chỉ địa điểm (city, village, campsite, bakery, cinema, library) nhấn âm 1; nhớ ngoại lệ hay gặp "ho-TEL" nhấn âm 2 (○ ●).',
    words: [
      { word: 'city', syllables: ['ci', 'ty'], stressIndex: 0, ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'I live in a big city.', tipVi: '2 âm tiết · nhấn âm 1 "CI-ty".', imageKey: 'city' },
      { word: 'noisy', syllables: ['noi', 'sy'], stressIndex: 0, ipa: '/ˈnɔɪzi/', meaningVi: 'Ồn ào', sentence: 'The street is noisy.', tipVi: '2 âm tiết · nhấn âm 1 "NOI-sy".', imageKey: 'noisy' },
      { word: 'building', syllables: ['buil', 'ding'], stressIndex: 0, ipa: '/ˈbɪldɪŋ/', meaningVi: 'Tòa nhà', sentence: 'This is a tall building.', tipVi: '2 âm tiết · nhấn âm 1 "BUIL-ding".', imageKey: 'building' },
      { word: 'station', syllables: ['sta', 'tion'], stressIndex: 0, ipa: '/ˈsteɪʃn/', meaningVi: 'Nhà ga / sân bay', sentence: 'Turn left at the station.', tipVi: 'Đuôi -tion nhấn ngay trước nó: "STA-tion".', imageKey: 'station' },
      { word: 'bakery', syllables: ['ba', 'ke', 'ry'], stressIndex: 0, ipa: '/ˈbeɪkəri/', meaningVi: 'Tiệm bánh', sentence: 'How can I get to the bakery?', tipVi: '3 âm tiết · nhấn âm 1 "BA-ke-ry".', imageKey: 'bakery' },
      { word: 'cinema', syllables: ['ci', 'ne', 'ma'], stressIndex: 0, ipa: '/ˈsɪnəmə/', meaningVi: 'Rạp chiếu phim', sentence: 'Go straight to the cinema.', tipVi: '3 âm tiết · nhấn âm 1 "CI-ne-ma".', imageKey: 'cinema' },
      { word: 'library', syllables: ['li', 'bra', 'ry'], stressIndex: 0, ipa: '/ˈlaɪbrəri/', meaningVi: 'Thư viện', sentence: 'The library is on your right.', tipVi: '3 âm tiết · nhấn âm 1 "LI-bra-ry".', imageKey: 'library' },
      { word: 'campsite', syllables: ['camp', 'site'], stressIndex: 0, ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'Turn left to get to the campsite.', tipVi: 'Danh từ ghép nhấn âm 1: CAMP-site (● ○).', imageKey: 'campsite' },
      { word: 'village', syllables: ['vil', 'lage'], stressIndex: 0, ipa: '/ˈvɪlɪdʒ/', meaningVi: 'Ngôi làng', sentence: 'My grandparents live in a quiet village.', tipVi: '2 âm tiết · nhấn âm 1 "VIL-lage" (● ○).', imageKey: 'village' },
      { word: 'hotel', syllables: ['ho', 'tel'], stressIndex: 1, ipa: '/həʊˈtel/', meaningVi: 'Khách sạn', sentence: 'There is a big hotel near the park.', tipVi: 'Ngoại lệ cực hay thi! Nhấn âm 2: ho-TEL (○ ●).', imageKey: 'hotel' },
    ],
  },
  {
    unitId: 'unit-18',
    unitNumber: 18,
    unitTitle: 'At the shopping centre',
    sgkPage: 56,
    focusTitleVi: 'Bẫy trọng âm: Giới từ be-/a- (○ ●) vs under/T-shirt (● ○)',
    ruleTipVi: 'Các giới từ vị trí bắt đầu bằng be-/a- (behind, between, beside, around) nhấn âm 2 (○ ●), còn under, opposite, T-shirt, shopping nhấn âm 1 (● ○).',
    words: [
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'The bookshop is behind the bakery.', tipVi: 'Nhấn âm 2: be-HIND (○ ●).', imageKey: 'behind' },
      { word: 'between', syllables: ['be', 'tween'], stressIndex: 1, ipa: '/bɪˈtwiːn/', meaningVi: 'Ở giữa (2 vật)', sentence: 'The gift shop is between the bakery and the bookshop.', tipVi: 'Nhấn âm 2: be-TWEEN (○ ●).', imageKey: 'between' },
      { word: 'beside', syllables: ['be', 'side'], stressIndex: 1, ipa: '/bɪˈsaɪd/', meaningVi: 'Ở bên cạnh', sentence: 'The shoe shop is beside the gift shop.', tipVi: 'Bắt đầu bằng be- → nhấn âm 2: be-SIDE (○ ●).', imageKey: 'beside' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'Walk around the shopping centre.', tipVi: 'Nhấn âm 2: a-ROUND (○ ●).', imageKey: 'around' },
      { word: 'under', syllables: ['un', 'der'], stressIndex: 0, ipa: '/ˈʌndə/', meaningVi: 'Ở bên dưới', sentence: 'The ball is under the table.', tipVi: 'Phân biệt với be-hind! Nhấn âm 1: UN-der (● ○).', imageKey: 'under' },
      { word: 'opposite', syllables: ['op', 'po', 'site'], stressIndex: 0, ipa: '/ˈɒpəzɪt/', meaningVi: 'Đối diện', sentence: 'The shoe shop is opposite the bakery.', tipVi: '3 âm tiết · nhấn âm 1: OP-po-site (● ○ ○).', imageKey: 'opposite' },
      { word: 'supermarket', syllables: ['su', 'per', 'mar', 'ket'], stressIndex: 0, ipa: '/ˈsuːpəmɑːkɪt/', meaningVi: 'Siêu thị', sentence: 'My mum is at the supermarket.', tipVi: '4 âm tiết · nhấn âm 1: SU-per-mar-ket.', imageKey: 'supermarket' },
      { word: 'shopping', syllables: ['shop', 'ping'], stressIndex: 0, ipa: '/ˈʃɒpɪŋ/', meaningVi: 'Mua sắm', sentence: 'We are at the shopping centre.', tipVi: '2 âm tiết · nhấn âm 1: SHOP-ping.', imageKey: 'shopping centre' },
      { word: 'thousand', syllables: ['thou', 'sand'], stressIndex: 0, ipa: '/ˈθaʊznd/', meaningVi: 'Một nghìn (đồng)', sentence: 'This T-shirt is ninety thousand dong.', tipVi: '2 âm tiết · nhấn âm 1: THOU-sand.', imageKey: 'thousand' },
      { word: 'T-shirt', syllables: ['T', 'shirt'], stressIndex: 0, ipa: '/ˈtiːʃɜːt/', meaningVi: 'Áo phông', sentence: 'How much is this yellow T-shirt?', tipVi: 'Danh từ ghép nhấn âm 1: T-shirt (● ○).', imageKey: 't-shirt' },
    ],
  },
  {
    unitId: 'unit-19',
    unitNumber: 19,
    unitTitle: 'The animal world',
    sgkPage: 62,
    focusTitleVi: 'Động vật & Trạng từ -ly: Phân biệt "giraffe", "because" (○ ●)!',
    ruleTipVi: 'Tên động vật (lion, hippo, peacock) và trạng từ đuôi -ly (loudly, quickly, slowly) nhấn âm 1; ghi nhớ 2 ngoại lệ hay thi: gi-RAFFE và be-CAUSE nhấn âm 2 (○ ●)!',
    words: [
      { word: 'lion', syllables: ['li', 'on'], stressIndex: 0, ipa: '/ˈlaɪən/', meaningVi: 'Sư tử', sentence: 'Lions roar loudly.', tipVi: '2 âm tiết · nhấn âm 1 "LI-on".', imageKey: 'lion' },
      { word: 'giraffe', syllables: ['gi', 'raffe'], stressIndex: 1, ipa: '/dʒəˈrɑːf/', meaningVi: 'Hươu cao cổ', sentence: 'Giraffes run quickly.', tipVi: 'Ngoại lệ hay thi! Nhấn âm 2: gi-RAFFE (○ ●).', imageKey: 'giraffe' },
      { word: 'hippo', syllables: ['hip', 'po'], stressIndex: 0, ipa: '/ˈhɪpəʊ/', meaningVi: 'Hà mã', sentence: 'Hippos can swim well.', tipVi: '2 âm tiết · nhấn âm 1 "HIP-po".', imageKey: 'hippo' },
      { word: 'peacock', syllables: ['pea', 'cock'], stressIndex: 0, ipa: '/ˈpiːkɒk/', meaningVi: 'Con công', sentence: 'Peacocks dance beautifully.', tipVi: '2 âm tiết · nhấn âm 1 "PEA-cock".', imageKey: 'peacock' },
      { word: 'tiger', syllables: ['ti', 'ger'], stressIndex: 0, ipa: '/ˈtaɪɡə/', meaningVi: 'Con hổ', sentence: 'Tigers are strong and fast.', tipVi: '2 âm tiết · nhấn âm 1 "TI-ger".', imageKey: 'tiger' },
      { word: 'crocodile', syllables: ['cro', 'co', 'dile'], stressIndex: 0, ipa: '/ˈkrɒkədaɪl/', meaningVi: 'Cá sấu', sentence: 'Look at the green crocodile.', tipVi: '3 âm tiết · nhấn âm 1 "CRO-co-dile".', imageKey: 'crocodile' },
      { word: 'loudly', syllables: ['loud', 'ly'], stressIndex: 0, ipa: '/ˈlaʊdli/', meaningVi: 'To tiếng', sentence: 'The lion roars loudly.', tipVi: 'Đuôi -ly không đổi trọng âm gốc: LOUD-ly.', imageKey: 'roar loudly' },
      { word: 'quickly', syllables: ['quick', 'ly'], stressIndex: 0, ipa: '/ˈkwɪkli/', meaningVi: 'Nhanh chóng', sentence: 'Those giraffes are running quickly.', tipVi: 'Trạng từ đuôi -ly nhấn âm 1: QUICK-ly (● ○).', imageKey: 'run quickly' },
      { word: 'slowly', syllables: ['slow', 'ly'], stressIndex: 0, ipa: '/ˈsləʊli/', meaningVi: 'Chậm rãi', sentence: 'The hippos are walking slowly.', tipVi: 'Trạng từ đuôi -ly nhấn âm 1: SLOW-ly (● ○).', imageKey: 'slowly' },
      { word: 'because', syllables: ['be', 'cause'], stressIndex: 1, ipa: '/bɪˈkɒz/', meaningVi: 'Bởi vì', sentence: 'I like peacocks because they dance beautifully.', tipVi: 'Bắt đầu bằng be- → nhấn âm 2: be-CAUSE (○ ●).', imageKey: 'because' },
    ],
  },
  {
    unitId: 'unit-20',
    unitNumber: 20,
    unitTitle: 'At summer camp',
    sgkPage: 68,
    focusTitleVi: 'Đếm nhịp 1–3 âm tiết & Động từ 2 âm tiết (visit vs de-CIDE)',
    ruleTipVi: 'Đếm nhịp theo nguyên âm: 1 nhịp (tent), 2 nhịp (pho-to, vi-sit, lis-ten, camp-fire), 3 nhịp (fa-mi-ly, beau-ti-ful). Chú ý động từ 2 âm tiết như "de-CIDE" nhấn âm 2 (○ ●).',
    words: [
      { word: 'tent', syllables: ['tent'], stressIndex: 0, ipa: '/tent/', meaningVi: 'Cái lều', sentence: 'Nam is putting up a tent.', tipVi: '1 nhịp vỗ tay duy nhất.', imageKey: 'tent' },
      { word: 'photo', syllables: ['pho', 'to'], stressIndex: 0, ipa: '/ˈfəʊtəʊ/', meaningVi: 'Bức ảnh', sentence: 'Hoa is taking a photo.', tipVi: '2 nhịp · nhấn âm 1 "PHO-to".', imageKey: 'take a photo' },
      { word: 'email', syllables: ['e', 'mail'], stressIndex: 0, ipa: '/ˈiːmeɪl/', meaningVi: 'Thư điện tử', sentence: 'He is writing an email.', tipVi: '2 nhịp · nhấn âm 1 "E-mail".', imageKey: 'email' },
      { word: 'campfire', syllables: ['camp', 'fire'], stressIndex: 0, ipa: '/ˈkæmpfaɪə/', meaningVi: 'Lửa trại', sentence: 'They are dancing around the campfire.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-fire".', imageKey: 'campfire' },
      { word: 'campsite', syllables: ['camp', 'site'], stressIndex: 0, ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'We are at the campsite.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-site".', imageKey: 'campsite' },
      { word: 'visit', syllables: ['vi', 'sit'], stressIndex: 0, ipa: '/ˈvɪzɪt/', meaningVi: 'Đến thăm', sentence: 'They visit their grandparents in summer.', tipVi: 'Động từ 2 âm tiết quen thuộc nhấn âm 1: VI-sit (● ○).', imageKey: 'visit' },
      { word: 'listen', syllables: ['lis', 'ten'], stressIndex: 0, ipa: '/ˈlɪsn/', meaningVi: 'Lắng nghe', sentence: 'Listen to the birds singing in the trees.', tipVi: 'Động từ 2 âm tiết nhấn âm 1: LIS-ten (● ○).', imageKey: 'listen' },
      { word: 'decide', syllables: ['de', 'cide'], stressIndex: 1, ipa: '/dɪˈsaɪd/', meaningVi: 'Quyết định', sentence: 'We decide to put up a tent near the tree.', tipVi: 'Động từ 2 âm tiết nhấn âm 2: de-CIDE (○ ●).', imageKey: 'decide' },
      { word: 'family', syllables: ['fa', 'mi', 'ly'], stressIndex: 0, ipa: '/ˈfæməli/', meaningVi: 'Gia đình', sentence: 'I love my family.', tipVi: '3 nhịp · nhấn âm 1 "FA-mi-ly".', imageKey: 'old' },
      { word: 'beautiful', syllables: ['beau', 'ti', 'ful'], stressIndex: 0, ipa: '/ˈbjuːtɪfl/', meaningVi: 'Xinh đẹp', sentence: 'The summer camp is beautiful.', tipVi: '3 nhịp · nhấn âm 1 "BEAU-ti-ful".', imageKey: 'beautiful' },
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
  if (
    q.questionType === 'FillMissingLetters' ||
    q.questionType === 'LetterReorder' ||
    (q.questionType === 'FillBlank' &&
      /phiên âm|ipa|phonetic transcription|điền chữ|missing letter/i.test(combined))
  ) {
    return 'spelling-phonics';
  }
  return 'odd-sound';
}

export function isPhonicsQuestion(q: QuestionItem): boolean {
  if (q.skillId === 'phonics' || q.workbookPart === 'phonetics') return true;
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
      } else if (
        options.semester === 'hk1' &&
        (q.unitId === 'review-3' || q.unitId === 'review-4')
      ) {
        return false;
      } else if (
        options.semester === 'hk2' &&
        (q.unitId === 'starter' ||
          q.unitId === 'review' ||
          q.unitId === 'review-1' ||
          q.unitId === 'review-2')
      ) {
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
