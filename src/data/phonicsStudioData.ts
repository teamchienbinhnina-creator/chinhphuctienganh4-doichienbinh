import type { GradeLevel, QuestionItem } from '../types/curriculum';
import { getLiveApprovedOfficialQuestions } from './officialQuestions';
import { getLiveApprovedExtendedQuestions } from './extendedQuestions';
import { MOCK_EXAM_QUESTIONS } from './mockExams';
import { ALL_GRADE_5_QUESTIONS } from './grade5StarterQuestions';
import { questionOverlayStore } from '../services/questionOverlayStore';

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
  /** Nhãn trọng tâm ngắn gọn (<= 28 ký tự) hiển thị trên ô lưới chọn Unit (Lớp 5) */
  shortFocusVi?: string;
  /** Phân loại học thuật chuẩn SGK (Trọng âm từ · Nhịp điệu câu · Ngữ điệu câu) */
  stageKindVi?: string;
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
    pairTitle: 'a·er /ə/  vs  ia·ea·ee /ɪə/',
    soundA: {
      id: 'A',
      letters: 'a / er / o',
      ipa: '/ə/',
      labelVi: 'Âm nhẹ /ə/ không nhấn',
      mouthTipVi: 'Thả lỏng môi và lưỡi, đọc thật nhẹ và ngắn giống âm "ơ" lướt.',
      words: [
        { word: 'America', highlight: 'a', ipa: '/əˈmerɪkə/', meaningVi: 'Nước Mỹ', sentence: "I'm from America.", imageKey: 'america' },
        { word: 'Canada', highlight: 'a', ipa: '/ˈkænədə/', meaningVi: 'Ca-na-đa', sentence: 'He is from Canada.', imageKey: 'canada' },
        { word: 'banana', highlight: 'a', ipa: '/bəˈnɑːnə/', meaningVi: 'Quả chuối', sentence: 'I like a banana.', imageKey: 'banana' },
        { word: 'cinema', highlight: 'a', ipa: '/ˈsɪnəmə/', meaningVi: 'Rạp chiếu phim', sentence: 'We go to the cinema.', imageKey: 'cinema' },
        { word: 'driver', highlight: 'er', ipa: '/ˈdraɪvə/', meaningVi: 'Tài xế', sentence: 'My uncle is a bus driver.', imageKey: 'driver' },
        { word: 'teacher', highlight: 'er', ipa: '/ˈtiːtʃə/', meaningVi: 'Giáo viên', sentence: 'My mother is a friendly teacher.', imageKey: 'teacher' },
        { word: 'picture', highlight: 'ure', ipa: '/ˈpɪktʃə/', meaningVi: 'Bức tranh', sentence: 'Look at this colourful picture.', imageKey: 'picture' },
        { word: 'question', highlight: 'o', ipa: '/ˈkwestʃən/', meaningVi: 'Câu hỏi', sentence: 'Can you answer this question?', imageKey: 'why' },
        { word: 'around', highlight: 'a', ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'Walk around the school garden.', imageKey: 'around' },
        { word: 'Asia', highlight: 'a', ipa: '/ˈeɪʒə/', meaningVi: 'Châu Á', sentence: 'Viet Nam is a beautiful country in Asia.', imageKey: 'asia' },
        { word: 'Africa', highlight: 'a', ipa: '/ˈæfrɪkə/', meaningVi: 'Châu Phi', sentence: 'Lions and giraffes live in Africa.', imageKey: 'africa' },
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
        { word: 'fear', highlight: 'ea', ipa: '/fɪə/', meaningVi: 'Nỗi sợ / lo lắng', sentence: 'He has no fear of spiders.', imageKey: 'cry' },
        { word: 'sheer', highlight: 'ee', ipa: '/ʃɪə/', meaningVi: 'Mỏng / trong suốt', sentence: 'The curtains are light and sheer.', imageKey: 'house' },
        { word: 'cheer', highlight: 'ee', ipa: '/tʃɪə/', meaningVi: 'Reo hò cổ vũ', sentence: 'The pupils cheer for their team.', imageKey: 'happy' },
        { word: 'Malaysia', highlight: 'ia', ipa: '/məˈleɪziə/', meaningVi: 'Nước Ma-lai-xi-a', sentence: 'My new friend is from Malaysia.', imageKey: 'malaysia' },
        { word: 'India', highlight: 'ia', ipa: '/ˈɪndiə/', meaningVi: 'Nước Ấn Độ', sentence: 'He has a pen friend from India.', imageKey: 'india' },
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
        { word: 'meet', highlight: 't', ipa: '/miːt/', meaningVi: 'Gặp gỡ', sentence: 'Nice to meet you again!', imageKey: 'meet' },
        { word: 'ten', highlight: 't', ipa: '/ten/', meaningVi: 'Số mười', sentence: 'It is ten o’clock in the morning.', imageKey: 'ten' },
        { word: 'chat', highlight: 't', ipa: '/tʃæt/', meaningVi: 'Trò chuyện', sentence: 'We chat with friends at break time.', imageKey: 'chat' },
        { word: 'tea', highlight: 't', ipa: '/tiː/', meaningVi: 'Trà', sentence: 'My grandpa drinks tea in the morning.', imageKey: 'tea' },
        { word: 'letter', highlight: 'tt', ipa: '/ˈletə/', meaningVi: 'Lá thư', sentence: 'She writes a letter to her friend.', imageKey: 'letter' },
        { word: 'photo', highlight: 't', ipa: '/ˈfəʊtəʊ/', meaningVi: 'Bức ảnh', sentence: 'Let’s take a photo together!', imageKey: 'photo' },
        { word: 'bottle', highlight: 'tt', ipa: '/ˈbɒtl/', meaningVi: 'Chai nước', sentence: 'I bring a bottle of water to school.', imageKey: 'bottle' },
        { word: 'September', highlight: 't', ipa: '/sepˈtembə/', meaningVi: 'Tháng Chín', sentence: 'The new school year starts in September.', imageKey: 'september' },
        { word: 'out', highlight: 't', ipa: '/aʊt/', meaningVi: 'Ra ngoài', sentence: 'Let’s go out and play in the afternoon.', imageKey: 'out' },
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
        { word: 'board', highlight: 'd', ipa: '/bɔːd/', meaningVi: 'Cái bảng lớp', sentence: 'Look at the board, please.', imageKey: 'board' },
        { word: 'do', highlight: 'd', ipa: '/duː/', meaningVi: 'Làm', sentence: 'I do my homework at seven thirty.', imageKey: 'do homework' },
        { word: 'drum', highlight: 'd', ipa: '/drʌm/', meaningVi: 'Cái trống', sentence: 'He can play the drum in music class.', imageKey: 'drum' },
        { word: 'garden', highlight: 'd', ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'We water flowers in the garden.', imageKey: 'garden' },
        { word: 'door', highlight: 'd', ipa: '/dɔː/', meaningVi: 'Cánh cửa', sentence: 'Please close the door when you leave.', imageKey: 'door-icon' },
        { word: 'dad', highlight: 'd', ipa: '/dæd/', meaningVi: 'Bố / ba', sentence: 'My dad wakes up at six o’clock.', imageKey: 'dad' },
      ],
    },
  },
  {
    unitId: 'unit-3',
    unitNumber: 3,
    unitTitle: 'My week',
    semester: 'hk1',
    sgkPage: 26,
    pairTitle: 'u·ew /juː/  vs  u·o /ʌ/',
    soundA: {
      id: 'A',
      letters: 'u / ew / ue',
      ipa: '/juː/',
      labelVi: 'Âm dài /juː/',
      mouthTipVi: 'Đọc như "diu" kéo dài, môi chu tròn ở phần cuối âm.',
      words: [
        { word: 'music', highlight: 'u', ipa: '/ˈmjuːzɪk/', meaningVi: 'Âm nhạc', sentence: 'I listen to music on Saturdays.', imageKey: 'music' },
        { word: 'student', highlight: 'u', ipa: '/ˈstjuːdnt/', meaningVi: 'Học sinh', sentence: 'She is a good student.', imageKey: 'young' },
        { word: 'Tuesday', highlight: 'u', ipa: '/ˈtjuːzdeɪ/', meaningVi: 'Thứ Ba', sentence: 'We have art on Tuesday.', imageKey: 'tuesday' },
        { word: 'computer', highlight: 'u', ipa: '/kəmˈpjuːtə/', meaningVi: 'Máy tính', sentence: 'I use a computer at school.', imageKey: 'computer room' },
        { word: 'uniform', highlight: 'u', ipa: '/ˈjuːnɪfɔːm/', meaningVi: 'Đồng phục', sentence: 'We wear a neat uniform at school.', imageKey: 'uniform' },
        { word: 'cube', highlight: 'u', ipa: '/kjuːb/', meaningVi: 'Khối lập phương', sentence: 'He plays with a colourful cube.', imageKey: 'cube' },
        { word: 'few', highlight: 'ew', ipa: '/fjuː/', meaningVi: 'Một vài', sentence: 'There are a few books on the desk.', imageKey: 'open your books' },
        { word: 'due', highlight: 'ue', ipa: '/djuː/', meaningVi: 'Đến hạn', sentence: 'Our homework is due on Friday.', imageKey: 'do homework' },
        { word: 'huge', highlight: 'u', ipa: '/hjuːdʒ/', meaningVi: 'Khổng lồ / to lớn', sentence: 'That is a huge playground!', imageKey: 'big' },
        { word: 'confuse', highlight: 'u', ipa: '/kənˈfjuːz/', meaningVi: 'Làm bối rối / nhầm lẫn', sentence: 'Don’t confuse Tuesday with Thursday!', imageKey: 'confuse' },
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
        { word: 'brother', highlight: 'o', ipa: '/ˈbrʌðə/', meaningVi: 'Anh / em trai', sentence: 'My brother plays football on Saturdays.', imageKey: 'brother' },
        { word: 'fun', highlight: 'u', ipa: '/fʌn/', meaningVi: 'Niềm vui / vui vẻ', sentence: 'We have a lot of fun at the weekend.', imageKey: 'happy' },
      ],
    },
  },
  {
    unitId: 'unit-4',
    unitNumber: 4,
    unitTitle: 'My birthday party',
    semester: 'hk1',
    sgkPage: 32,
    pairTitle: 'j·ge /dʒ/  vs  w·o /w/',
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
        { word: 'huge', highlight: 'ge', ipa: '/hjuːdʒ/', meaningVi: 'To lớn / khổng lồ', sentence: 'We have a huge birthday cake.', imageKey: 'birthday cake' },
        { word: 'jar', highlight: 'j', ipa: '/dʒɑː/', meaningVi: 'Cái lọ / hũ', sentence: 'There is a jar of jam on the table.', imageKey: 'jar' },
        { word: 'joke', highlight: 'j', ipa: '/dʒəʊk/', meaningVi: 'Chuyện đùa vui', sentence: 'He tells a funny joke at the party.', imageKey: 'happy' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'w / wh / o',
      ipa: '/w/',
      labelVi: 'Âm /w/ tròn môi',
      mouthTipVi: 'Chu môi tròn như huýt sáo rồi mở nhanh ra nguyên âm phía sau.',
      words: [
        { word: 'water', highlight: 'w', ipa: '/ˈwɔːtə/', meaningVi: 'Nước lọc', sentence: 'I want some water, please.', imageKey: 'water' },
        { word: 'weather', highlight: 'w', ipa: '/ˈweðə/', meaningVi: 'Thời tiết', sentence: 'What is the weather like?', imageKey: 'weather' },
        { word: 'week', highlight: 'w', ipa: '/wiːk/', meaningVi: 'Tuần lễ', sentence: 'There are seven days in a week.', imageKey: 'weekday' },
        { word: 'windy', highlight: 'w', ipa: '/ˈwɪndi/', meaningVi: 'Có gió', sentence: 'It is windy in the park.', imageKey: 'windy' },
        { word: 'Wednesday', highlight: 'w', ipa: '/ˈwenzdeɪ/', meaningVi: 'Thứ Tư', sentence: 'We have English on Wednesday.', imageKey: 'wednesday' },
        { word: 'walk', highlight: 'w', ipa: '/wɔːk/', meaningVi: 'Đi bộ', sentence: 'I walk to school every morning.', imageKey: 'go to school' },
        { word: 'what', highlight: 'wh', ipa: '/wɒt/', meaningVi: 'Cái gì', sentence: 'What do you want to eat?', imageKey: 'why' },
        { word: 'one', highlight: 'o', ipa: '/wʌn/', meaningVi: 'Số một', sentence: 'I want one glass of milk, please.', imageKey: 'milk' },
        { word: 'wind', highlight: 'w', ipa: '/wɪnd/', meaningVi: 'Cơn gió', sentence: 'Feel the cool wind in the garden.', imageKey: 'wind' },
        { word: 'when', highlight: 'wh', ipa: '/wen/', meaningVi: 'Khi nào', sentence: 'When is your birthday party?', imageKey: 'when' },
        { word: 'want', highlight: 'w', ipa: '/wɒnt/', meaningVi: 'Muốn', sentence: 'What do you want to eat and drink?', imageKey: 'want' },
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
        { word: 'yard', highlight: 'y', ipa: '/jɑːd/', meaningVi: 'Sân chơi', sentence: 'The pupils play in the school yard.', imageKey: 'yard' },
        { word: 'your', highlight: 'y', ipa: '/jɔː/', meaningVi: 'Của bạn', sentence: 'Can your sister play the piano?', imageKey: 'play the piano' },
        { word: 'yummy', highlight: 'y', ipa: '/ˈjʌmi/', meaningVi: 'Ngon tuyệt', sentence: 'My mum can cook yummy meals.', imageKey: 'cook' },
        { word: 'yacht', highlight: 'y', ipa: '/jɒt/', meaningVi: 'Du thuyền buồm', sentence: 'Look at the white yacht on the blue sea.', imageKey: 'yacht' },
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
        { word: 'not', highlight: 'n', ipa: '/nɒt/', meaningVi: 'Không', sentence: 'I can swim, but I can not skate.', imageKey: 'but' },
        { word: 'name', highlight: 'n', ipa: '/neɪm/', meaningVi: 'Tên gọi', sentence: 'What is your friend’s name?', imageKey: 'friend' },
        { word: 'now', highlight: 'n', ipa: '/naʊ/', meaningVi: 'Bây giờ', sentence: 'We are playing badminton now.', imageKey: 'play badminton' },
        { word: 'new', highlight: 'n', ipa: '/njuː/', meaningVi: 'Mới tinh', sentence: 'She has a new pink bike.', imageKey: 'ride a bike' },
        { word: 'nut', highlight: 'n', ipa: '/nʌt/', meaningVi: 'Hạt dẻ / quả hạch', sentence: 'The little squirrel likes eating a nut.', imageKey: 'nut' },
        { word: 'can', highlight: 'n', ipa: '/kæn/', meaningVi: 'Có thể', sentence: 'I can swim and ride a bike.', imageKey: 'can' },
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
      mouthTipVi: 'Sau âm hữu thanh (n, l, m, r, ng...), thêm -s đọc rung nhẹ như tiếng ong vo ve /z/.',
      words: [
        { word: 'mountains', highlight: 's', ipa: '/ˈmaʊntənz/', meaningVi: 'Những ngọn núi', sentence: 'My school is in the mountains.', imageKey: 'mountains' },
        { word: 'gardens', highlight: 's', ipa: '/ˈɡɑːdnz/', meaningVi: 'Những khu vườn', sentence: 'There are two gardens at my school.', imageKey: 'garden' },
        { word: 'schools', highlight: 's', ipa: '/skuːlz/', meaningVi: 'Những ngôi trường', sentence: 'There are three schools in my town.', imageKey: 'go to school' },
        { word: 'rooms', highlight: 's', ipa: '/ruːmz/', meaningVi: 'Những căn phòng', sentence: 'There are two computer rooms.', imageKey: 'computer room' },
        { word: 'zoos', highlight: 's', ipa: '/zuːz/', meaningVi: 'Những sở thú', sentence: 'There are two big zoos in our city.', imageKey: 'zoo' },
        { word: 'towns', highlight: 's', ipa: '/taʊnz/', meaningVi: 'Những thị trấn', sentence: 'My grandparents live in small towns.', imageKey: 'town' },
        { word: 'buildings', highlight: 's', ipa: '/ˈbɪldɪŋz/', meaningVi: 'Những tòa nhà', sentence: 'There are three buildings at my school.', imageKey: 'building' },
        { word: 'playgrounds', highlight: 's', ipa: '/ˈpleɪɡraʊndz/', meaningVi: 'Những sân chơi', sentence: 'Our school has two large playgrounds.', imageKey: 'playgrounds' },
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
        { word: 'wishes', highlight: 'es', ipa: '/ˈwɪʃɪz/', meaningVi: 'Những lời chúc', sentence: 'Best wishes on your birthday!', imageKey: 'birthday' },
        { word: 'glasses', highlight: 'es', ipa: '/ˈɡlɑːsɪz/', meaningVi: 'Cặp kính / những cái ly', sentence: 'She wears glasses when reading books.', imageKey: 'glasses' },
        { word: 'boxes', highlight: 'es', ipa: '/ˈbɒksɪz/', meaningVi: 'Những chiếc hộp', sentence: 'There are three boxes in the classroom.', imageKey: 'boxes' },
        { word: 'horses', highlight: 'es', ipa: '/ˈhɔːsɪz/', meaningVi: 'Những chú ngựa', sentence: 'Look at the brown horses on the farm.', imageKey: 'horses' },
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
        { word: 'Thursdays', highlight: 's', ipa: '/ˈθɜːzdeɪz/', meaningVi: 'Các ngày thứ Năm', sentence: 'We have science on Thursdays.', imageKey: 'thursday-icon' },
        { word: 'classrooms', highlight: 's', ipa: '/ˈklɑːsruːmz/', meaningVi: 'Các phòng học', sentence: 'Our school has twenty classrooms.', imageKey: 'classroom' },
        { word: 'buildings', highlight: 's', ipa: '/ˈbɪldɪŋz/', meaningVi: 'Các tòa nhà', sentence: 'There are two big buildings here.', imageKey: 'building' },
        { word: 'Portuguese', highlight: 'se', ipa: '/ˌpɔːtʃʊˈɡiːz/', meaningVi: 'Tiếng Bồ Đào Nha', sentence: 'People in Portugal speak Portuguese.', imageKey: 'portugal' },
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
        { word: 'office', highlight: 'ce', ipa: '/ˈɒfɪs/', meaningVi: 'Văn phòng', sentence: 'My dad works in an office.', imageKey: 'office' },
        { word: 'school', highlight: 's', ipa: '/skuːl/', meaningVi: 'Trường học', sentence: 'I go to school every weekday.', imageKey: 'go to school' },
        { word: 'maths', highlight: 's', ipa: '/mæθs/', meaningVi: 'Môn Toán', sentence: 'I have maths on Mondays and Fridays.', imageKey: 'maths' },
        { word: 'prince', highlight: 'ce', ipa: '/prɪns/', meaningVi: 'Hoàng tử', sentence: 'We read a story about a young prince.', imageKey: 'prince' },
        { word: 'spoon', highlight: 's', ipa: '/spuːn/', meaningVi: 'Cái thìa / muỗng', sentence: 'Pass me a clean spoon, please.', imageKey: 'spoon' },
        { word: 'spell', highlight: 's', ipa: '/spel/', meaningVi: 'Đánh vần', sentence: 'How do you spell your name?', imageKey: 'write a story' },
        { word: 'likes', highlight: 's', ipa: '/laɪks/', meaningVi: 'Thích (ngôi thứ 3)', sentence: 'She likes music and English.', imageKey: 'music' },
        { word: 'fence', highlight: 'ce', ipa: '/fens/', meaningVi: 'Hàng rào', sentence: 'There is a white wooden fence around the garden.', imageKey: 'fence' },
        { word: 'juice', highlight: 'ce', ipa: '/dʒuːs/', meaningVi: 'Nước ép trái cây', sentence: 'I drink orange juice at break time.', imageKey: 'juice' },
        { word: 'celebrate', highlight: 'ce', ipa: '/ˈselɪbreɪt/', meaningVi: 'Tổ chức lễ / ăn mừng', sentence: 'We celebrate Teachers’ Day in November.', imageKey: 'celebrate' },
        { word: 'send', highlight: 's', ipa: '/send/', meaningVi: 'Gửi đi', sentence: 'I send an email to my pen friend.', imageKey: 'email' },
      ],
    },
  },
  {
    unitId: 'unit-8',
    unitNumber: 8,
    unitTitle: 'My favourite subjects',
    semester: 'hk1',
    sgkPage: 60,
    pairTitle: 'ke·k·c /k/  vs  te·t /t/',
    soundA: {
      id: 'A',
      letters: 'ke / k / c / ch',
      ipa: '/k/',
      labelVi: 'Âm bật vô thanh /k/',
      mouthTipVi: 'Nâng cuống lưỡi chạm ngạc mềm rồi bật rõ phụ âm vô thanh /k/.',
      words: [
        { word: 'like', highlight: 'ke', ipa: '/laɪk/', meaningVi: 'Thích', sentence: 'I like English and art.', imageKey: 'english' },
        { word: 'cake', highlight: 'ke', ipa: '/keɪk/', meaningVi: 'Bánh ngọt', sentence: 'I want some birthday cake.', imageKey: 'birthday cake' },
        { word: 'bike', highlight: 'ke', ipa: '/baɪk/', meaningVi: 'Xe đạp', sentence: 'He can ride a bike.', imageKey: 'ride a bike' },
        { word: 'bake', highlight: 'ke', ipa: '/beɪk/', meaningVi: 'Nướng bánh', sentence: 'They bake bread at the bakery.', imageKey: 'bakery' },
        { word: 'cook', highlight: 'k', ipa: '/kʊk/', meaningVi: 'Nấu ăn', sentence: 'My mum can cook very well.', imageKey: 'cook' },
        { word: 'kick', highlight: 'k', ipa: '/kɪk/', meaningVi: 'Đá bóng', sentence: 'He can kick the ball far.', imageKey: 'kick' },
        { word: 'school', highlight: 'ch', ipa: '/skuːl/', meaningVi: 'Trường học', sentence: 'What subjects do you have at school?', imageKey: 'go to school' },
        { word: 'king', highlight: 'k', ipa: '/kɪŋ/', meaningVi: 'Nhà vua', sentence: 'The lion is the king of the jungle.', imageKey: 'king' },
        { word: 'come', highlight: 'c', ipa: '/kʌm/', meaningVi: 'Đến / đi vào', sentence: 'Come in and sit down, please.', imageKey: 'come in' },
        { word: 'strike', highlight: 'ke', ipa: '/straɪk/', meaningVi: 'Đánh / gõ (bóng)', sentence: 'Watch the player strike the ball cleanly.', imageKey: 'strike' },
        { word: 'keyboard', highlight: 'k', ipa: '/ˈkiːbɔːd/', meaningVi: 'Bàn phím máy tính', sentence: 'We type on the keyboard in IT class.', imageKey: 'computer room' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'te / t',
      ipa: '/t/',
      labelVi: 'Âm bật vô thanh /t/',
      mouthTipVi: 'Chạm đầu lưỡi sau răng cửa trên và bật nhẹ âm /t/, cổ họng không rung.',
      words: [
        { word: 'write', highlight: 'te', ipa: '/raɪt/', meaningVi: 'Viết', sentence: 'I write a story in my notebook.', imageKey: 'write a story' },
        { word: 'kite', highlight: 'te', ipa: '/kaɪt/', meaningVi: 'Con diều', sentence: 'They fly a kite in the park.', imageKey: 'fly a kite' },
        { word: 'skate', highlight: 'te', ipa: '/skeɪt/', meaningVi: 'Trượt pa-tanh', sentence: 'Can you roller skate?', imageKey: 'roller skate' },
        { word: 'campsite', highlight: 'te', ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'We were at the campsite.', imageKey: 'campsite' },
        { word: 'teacher', highlight: 't', ipa: '/ˈtiːtʃə/', meaningVi: 'Giáo viên', sentence: 'I want to be an English teacher.', imageKey: 'teacher' },
        { word: 'art', highlight: 't', ipa: '/ɑːt/', meaningVi: 'Môn Mỹ thuật', sentence: 'My favourite subject is art.', imageKey: 'art' },
        { word: 'tie', highlight: 't', ipa: '/taɪ/', meaningVi: 'Cà vạt', sentence: 'My father wears a blue tie to work.', imageKey: 'tie' },
        { word: 'student', highlight: 't', ipa: '/ˈstjuːdnt/', meaningVi: 'Học sinh', sentence: 'She is a hard-working student.', imageKey: 'young' },
        { word: 'tea', highlight: 't', ipa: '/tiː/', meaningVi: 'Trà nóng', sentence: 'Grandpa drinks hot tea in the morning.', imageKey: 'tea' },
        { word: 'to', highlight: 't', ipa: '/tuː/', meaningVi: 'Tới / để', sentence: 'I want to be an IT teacher.', imageKey: 'it' },
        { word: 'favourite', highlight: 'te', ipa: '/ˈfeɪvərɪt/', meaningVi: 'Yêu thích nhất', sentence: 'What is your favourite subject at school?', imageKey: 'favourite' },
      ],
    },
  },
  {
    unitId: 'unit-9',
    unitNumber: 9,
    unitTitle: 'Our sports day',
    semester: 'hk1',
    sgkPage: 66,
    pairTitle: '-y /i/  vs  y·i /aɪ/',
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
        { word: 'sporty', highlight: 'y', ipa: '/ˈspɔːti/', meaningVi: 'Yêu thể thao', sentence: 'My brother is very sporty and active.', imageKey: 'sports day' },
        { word: 'study', highlight: 'y', ipa: '/ˈstʌdi/', meaningVi: 'Học tập', sentence: 'We study hard from Monday to Friday.', imageKey: 'study at school' },
        { word: 'gym', highlight: 'y', ipa: '/dʒɪm/', meaningVi: 'Phòng tập thể dục', sentence: 'We play badminton in the school gym.', imageKey: 'gym' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'y / i',
      ipa: '/aɪ/',
      labelVi: 'Âm đôi rõ /aɪ/',
      mouthTipVi: 'Ở từ 1 âm tiết hoặc âm tiết mang trọng âm (July, cycle, nine), đọc rõ "ai" /aɪ/.',
      words: [
        { word: 'July', highlight: 'y', ipa: '/dʒuˈlaɪ/', meaningVi: 'Tháng Bảy', sentence: 'My birthday is in July.', imageKey: 'july' },
        { word: 'fly', highlight: 'y', ipa: '/flaɪ/', meaningVi: 'Thả / bay', sentence: 'We fly kites in the park.', imageKey: 'fly a kite' },
        { word: 'buy', highlight: 'y', ipa: '/baɪ/', meaningVi: 'Mua sắm', sentence: 'We buy books at the shopping centre.', imageKey: 'shopping centre' },
        { word: 'why', highlight: 'y', ipa: '/waɪ/', meaningVi: 'Tại sao', sentence: 'Why do you like English?', imageKey: 'why' },
        { word: 'sky', highlight: 'y', ipa: '/skaɪ/', meaningVi: 'Bầu trời', sentence: 'The kite flies high in the blue sky.', imageKey: 'sky' },
        { word: 'cycle', highlight: 'y', ipa: '/ˈsaɪkl/', meaningVi: 'Đạp xe', sentence: 'We cycle together on Sports Day.', imageKey: 'cycle' },
        { word: 'style', highlight: 'y', ipa: '/staɪl/', meaningVi: 'Phong cách', sentence: 'Her running style is very fast.', imageKey: 'run' },
        { word: 'nine', highlight: 'i', ipa: '/naɪn/', meaningVi: 'Số chín', sentence: 'Sports day starts at nine o’clock.', imageKey: 'nine' },
        { word: 'cry', highlight: 'y', ipa: '/kraɪ/', meaningVi: 'Khóc', sentence: 'Don’t cry, try again next race!', imageKey: 'cry' },
        { word: 'my', highlight: 'y', ipa: '/maɪ/', meaningVi: 'Của tôi', sentence: 'My sports day is in October.', imageKey: 'friend' },
        { word: 'hide', highlight: 'i', ipa: '/haɪd/', meaningVi: 'Trốn / ẩn nấp', sentence: 'We play hide-and-seek at summer camp.', imageKey: 'behind' },
      ],
    },
  },
  {
    unitId: 'unit-10',
    unitNumber: 10,
    unitTitle: 'Our summer holidays',
    semester: 'hk1',
    sgkPage: 72,
    pairTitle: 'ere·ir·ur·ear /ɜː/  vs  ere·air·ear /eə/',
    soundA: {
      id: 'A',
      letters: 'ere / ir / ur / ear',
      ipa: '/ɜː/',
      labelVi: 'Âm dài /ɜː/ tròn gọn',
      mouthTipVi: 'Miệng hơi mở, lưỡi đặt giữa khoang miệng, kéo nhẹ âm "ơ" dài.',
      words: [
        { word: 'were', highlight: 'ere', ipa: '/wɜː/', meaningVi: 'Đã ở (quá khứ)', sentence: 'Were you on the beach last summer?', imageKey: 'beach' },
        { word: 'her', highlight: 'er', ipa: '/hɜː/', meaningVi: 'Của cô ấy', sentence: 'Her holiday was in Sydney.', imageKey: 'sydney' },
        { word: 'bird', highlight: 'ir', ipa: '/bɜːd/', meaningVi: 'Con chim', sentence: 'Look at the little bird.', imageKey: 'bird' },
        { word: 'shirt', highlight: 'ir', ipa: '/ʃɜːt/', meaningVi: 'Áo sơ mi', sentence: 'He wears a blue T-shirt.', imageKey: 't-shirt' },
        { word: 'nurse', highlight: 'ur', ipa: '/nɜːs/', meaningVi: 'Y tá', sentence: 'My aunt is a kind nurse.', imageKey: 'nurse' },
        { word: 'turtle', highlight: 'ur', ipa: '/ˈtɜːtl/', meaningVi: 'Con rùa', sentence: 'We saw a sea turtle on the beach.', imageKey: 'turtle' },
        { word: 'purse', highlight: 'ur', ipa: '/pɜːs/', meaningVi: 'Ví cầm tay', sentence: 'Mum keeps money in her pink purse.', imageKey: 'purse' },
        { word: 'dirty', highlight: 'ir', ipa: '/ˈdɜːti/', meaningVi: 'Bẩn / lấm lem', sentence: 'Wash your dirty hands after playing.', imageKey: 'wash my face' },
        { word: 'herd', highlight: 'er', ipa: '/hɜːd/', meaningVi: 'Bầy / đàn gia súc', sentence: 'We saw a herd of sheep in the countryside.', imageKey: 'sheep' },
        { word: 'burn', highlight: 'ur', ipa: '/bɜːn/', meaningVi: 'Cháy / đốt lửa', sentence: 'The campfire sticks burn brightly.', imageKey: 'burn' },
        { word: 'learn', highlight: 'ear', ipa: '/lɜːn/', meaningVi: 'Học hỏi', sentence: 'We learn English every week.', imageKey: 'english' },
        { word: 'curl', highlight: 'ur', ipa: '/kɜːl/', meaningVi: 'Lọn tóc xoăn / cuộn tròn', sentence: 'She has a pretty curl in her hair.', imageKey: 'curl' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ere / air / are / ear',
      ipa: '/eə/',
      labelVi: 'Âm đôi /eə/ (where, bear)',
      mouthTipVi: 'Bắt đầu từ âm /e/ rồi lướt nhẹ sang âm /ə/ giống "e-ơ" liền mạch.',
      words: [
        { word: 'where', highlight: 'ere', ipa: '/weə/', meaningVi: 'Ở đâu', sentence: 'Where were you last weekend?', imageKey: 'countryside' },
        { word: 'there', highlight: 'ere', ipa: '/ðeə/', meaningVi: 'Ở đó', sentence: 'We were at the zoo there.', imageKey: 'zoo' },
        { word: 'airport', highlight: 'air', ipa: '/ˈeəpɔːt/', meaningVi: 'Sân bay', sentence: 'We go to the airport by bus.', imageKey: 'station' },
        { word: 'hair', highlight: 'air', ipa: '/heə/', meaningVi: 'Mái tóc', sentence: 'She has long black hair.', imageKey: 'long hair' },
        { word: 'chair', highlight: 'air', ipa: '/tʃeə/', meaningVi: 'Cái ghế', sentence: 'Sit on the chair, please.', imageKey: 'chair' },
        { word: 'bear', highlight: 'ear', ipa: '/beə/', meaningVi: 'Con gấu', sentence: 'We saw a big brown bear at the zoo.', imageKey: 'bear' },
        { word: 'share', highlight: 'are', ipa: '/ʃeə/', meaningVi: 'Chia sẻ', sentence: 'Friends share snacks on the picnic.', imageKey: 'friend' },
        { word: 'stair', highlight: 'air', ipa: '/steə/', meaningVi: 'Bậc cầu thang', sentence: 'Walk carefully up the stair.', imageKey: 'stair' },
        { word: 'fair', highlight: 'air', ipa: '/feə/', meaningVi: 'Hội chợ / công bằng', sentence: 'We had fun at the summer fair.', imageKey: 'party' },
        { word: 'anywhere', highlight: 'ere', ipa: '/ˈeniweə/', meaningVi: 'Bất cứ đâu', sentence: 'Were you anywhere near the beach last summer?', imageKey: 'anywhere' },
      ],
    },
  },
  {
    unitId: 'unit-11',
    unitNumber: 11,
    unitTitle: 'My home',
    semester: 'hk2',
    sgkPage: 10,
    pairTitle: 'i /ɪ/  vs  ee·ea·e /iː/',
    soundA: {
      id: 'A',
      letters: 'i',
      ipa: '/ɪ/',
      labelVi: 'Nguyên âm ngắn /ɪ/',
      mouthTipVi: 'Miệng thả lỏng, đọc thật ngắn và dứt khoát (không kéo dài).',
      words: [
        { word: 'big', highlight: 'i', ipa: '/bɪɡ/', meaningVi: 'To lớn', sentence: 'I live in a big village.', imageKey: 'big' },
        { word: 'live', highlight: 'i', ipa: '/lɪv/', meaningVi: 'Sống ở', sentence: 'Where do you live?', imageKey: 'live' },
        { word: 'village', highlight: 'i', ipa: '/ˈvɪlɪdʒ/', meaningVi: 'Ngôi làng', sentence: 'My village is quiet and green.', imageKey: 'village' },
        { word: 'city', highlight: 'i', ipa: '/ˈsɪti/', meaningVi: 'Thành phố', sentence: 'It is a busy city.', imageKey: 'city' },
        { word: 'busy', highlight: 'u', ipa: '/ˈbɪzi/', meaningVi: 'Nhộn nhịp / bận rộn', sentence: 'I live in a busy street.', imageKey: 'busy' },
        { word: 'little', highlight: 'i', ipa: '/ˈlɪtl/', meaningVi: 'Nhỏ bé', sentence: 'We live in a little house.', imageKey: 'little' },
        { word: 'fish', highlight: 'i', ipa: '/fɪʃ/', meaningVi: 'Con cá', sentence: 'There are colourful fish in the pond.', imageKey: 'fish-icon' },
        { word: 'sit', highlight: 'i', ipa: '/sɪt/', meaningVi: 'Ngồi xuống', sentence: 'Sit down in the living room, please.', imageKey: 'sit down' },
        { word: 'in', highlight: 'i', ipa: '/ɪn/', meaningVi: 'Ở trong', sentence: 'I live in a quiet street.', imageKey: 'in' },
        { word: 'swim', highlight: 'i', ipa: '/swɪm/', meaningVi: 'Bơi lội', sentence: 'I can swim in the swimming pool.', imageKey: 'swim' },
        { word: 'him', highlight: 'i', ipa: '/hɪm/', meaningVi: 'Anh ấy / cậu ấy (tân ngữ)', sentence: 'I often play badminton with him.', imageKey: 'him' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'ee / ea / e',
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
        { word: 'meet', highlight: 'ee', ipa: '/miːt/', meaningVi: 'Gặp gỡ', sentence: 'We meet our neighbours on the street.', imageKey: 'meet' },
        { word: 'weekend', highlight: 'ee', ipa: '/ˈwiːkend/', meaningVi: 'Cuối tuần', sentence: 'I stay at home at the weekend.', imageKey: 'weekend' },
        { word: 'meat', highlight: 'ea', ipa: '/miːt/', meaningVi: 'Thịt', sentence: 'We have rice and meat for dinner.', imageKey: 'meat' },
        { word: 'need', highlight: 'ee', ipa: '/niːd/', meaningVi: 'Cần', sentence: 'I need a new desk in my room.', imageKey: 'chair' },
        { word: 'he', highlight: 'e', ipa: '/hiː/', meaningVi: 'Anh ấy / cậu ấy', sentence: 'He lives in a big flat.', imageKey: 'brother' },
        { word: 'see', highlight: 'ee', ipa: '/siː/', meaningVi: 'Nhìn thấy', sentence: 'I can see many trees from my window.', imageKey: 'look' },
        { word: 'feet', highlight: 'ee', ipa: '/fiːt/', meaningVi: 'Đôi bàn chân', sentence: 'Wash your feet before going to bed.', imageKey: 'feet' },
        { word: 'seeds', highlight: 'ee', ipa: '/siːdz/', meaningVi: 'Hạt giống', sentence: 'Grandpa plants flower seeds in the garden.', imageKey: 'seeds' },
        { word: 'sea', highlight: 'ea', ipa: '/siː/', meaningVi: 'Biển cả', sentence: 'The blue sea is very peaceful in summer.', imageKey: 'beach' },
      ],
    },
  },
  {
    unitId: 'unit-12',
    unitNumber: 12,
    unitTitle: 'Jobs',
    semester: 'hk2',
    sgkPage: 16,
    pairTitle: 'ar·a /ɑː/  vs  ur·or·ir /ɜː/',
    soundA: {
      id: 'A',
      letters: 'ar / a',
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
        { word: 'star', highlight: 'ar', ipa: '/stɑː/', meaningVi: 'Ngôi sao', sentence: 'Look at the bright star in the night sky.', imageKey: 'star' },
        { word: 'gardener', highlight: 'ar', ipa: '/ˈɡɑːdnə/', meaningVi: 'Người làm vườn', sentence: 'My grandpa is a good gardener.', imageKey: 'gardener' },
        { word: 'father', highlight: 'a', ipa: '/ˈfɑːðə/', meaningVi: 'Bố / cha', sentence: 'What does your father do?', imageKey: 'father' },
        { word: 'yard', highlight: 'ar', ipa: '/jɑːd/', meaningVi: 'Cái sân', sentence: 'The farmer grows vegetables in the yard.', imageKey: 'yard' },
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
        { word: 'Thursday', highlight: 'ur', ipa: '/ˈθɜːzdeɪ/', meaningVi: 'Thứ Năm', sentence: 'My sister works at the hospital on Thursday.', imageKey: 'thursday-icon' },
        { word: 'burger', highlight: 'ur', ipa: '/ˈbɜːɡə/', meaningVi: 'Bánh mì kẹp thịt', sentence: 'He eats a tasty burger for lunch.', imageKey: 'burger' },
        { word: 'nursing', highlight: 'ur', ipa: '/ˈnɜːsɪŋ/', meaningVi: 'Điều dưỡng (nhà dưỡng lão)', sentence: 'She works at a nursing home.', imageKey: 'nursing home' },
        { word: 'shirt', highlight: 'ir', ipa: '/ʃɜːt/', meaningVi: 'Áo sơ mi', sentence: 'The office worker wears a white shirt.', imageKey: 't-shirt' },
        { word: 'third', highlight: 'ir', ipa: '/θɜːd/', meaningVi: 'Thứ ba', sentence: 'His office is on the third floor.', imageKey: 'building' },
        { word: 'burn', highlight: 'ur', ipa: '/bɜːn/', meaningVi: 'Cháy / đốt cháy', sentence: 'Be careful not to burn the bread!', imageKey: 'burn' },
      ],
    },
  },
  {
    unitId: 'unit-13',
    unitNumber: 13,
    unitTitle: 'Appearance',
    semester: 'hk2',
    sgkPage: 22,
    pairTitle: 'l /l/  vs  r·wr /r/',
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
        { word: 'live', highlight: 'l', ipa: '/lɪv/', meaningVi: 'Sinh sống', sentence: 'They live in a lovely house.', imageKey: 'live' },
        { word: 'look', highlight: 'l', ipa: '/lʊk/', meaningVi: 'Nhìn / trông có vẻ', sentence: 'What does your brother look like?', imageKey: 'look' },
        { word: 'little', highlight: 'l', ipa: '/ˈlɪtl/', meaningVi: 'Nhỏ bé', sentence: 'My little sister has big eyes.', imageKey: 'little' },
        { word: 'late', highlight: 'l', ipa: '/leɪt/', meaningVi: 'Muộn / trễ', sentence: 'Don’t be late for school!', imageKey: 'late' },
        { word: 'lot', highlight: 'l', ipa: '/lɒt/', meaningVi: 'Rất nhiều', sentence: 'She has a lot of good friends.', imageKey: 'friend' },
        { word: 'lip', highlight: 'l', ipa: '/lɪp/', meaningVi: 'Đôi môi', sentence: 'She smiles with bright pink lips.', imageKey: 'lip' },
        { word: 'light', highlight: 'l', ipa: '/laɪt/', meaningVi: 'Bóng đèn / ánh sáng', sentence: 'Turn on the light in your study room.', imageKey: 'lightbulb' },
        { word: 'lemon', highlight: 'l', ipa: '/ˈlemən/', meaningVi: 'Quả chanh vàng', sentence: 'My mother makes fresh lemon juice.', imageKey: 'lemon' },
      ],
    },
    soundB: {
      id: 'B',
      letters: 'r / wr',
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
        { word: 'rainy', highlight: 'r', ipa: '/ˈreɪni/', meaningVi: 'Có mưa', sentence: 'It is a rainy afternoon.', imageKey: 'rainy' },
        { word: 'write', highlight: 'wr', ipa: '/raɪt/', meaningVi: 'Viết chữ', sentence: 'Write a short text about your family.', imageKey: 'write a story' },
        { word: 'wrist', highlight: 'wr', ipa: '/rɪst/', meaningVi: 'Cổ tay', sentence: 'He wears a blue watch on his wrist.', imageKey: 'wrist' },
        { word: 'room', highlight: 'r', ipa: '/ruːm/', meaningVi: 'Căn phòng', sentence: 'Her room is clean and bright.', imageKey: 'house' },
      ],
    },
  },
  {
    unitId: 'unit-14',
    unitNumber: 14,
    unitTitle: 'Daily activities',
    semester: 'hk2',
    sgkPage: 28,
    pairTitle: 'sh·s /ʃ/  vs  ch·tch /tʃ/',
    soundA: {
      id: 'A',
      letters: 'sh / s',
      ipa: '/ʃ/',
      labelVi: 'Âm gió mềm /ʃ/',
      mouthTipVi: 'Chu môi tròn về phía trước, thổi luồng hơi êm kéo dài như tiếng "suỵt".',
      words: [
        { word: 'wash', highlight: 'sh', ipa: '/wɒʃ/', meaningVi: 'Rửa / giặt', sentence: 'I wash my face in the morning.', imageKey: 'wash my face' },
        { word: 'dishes', highlight: 'sh', ipa: '/ˈdɪʃɪz/', meaningVi: 'Bát đĩa', sentence: 'She helps Mum wash the dishes.', imageKey: 'wash the dishes' },
        { word: 'shop', highlight: 'sh', ipa: '/ʃɒp/', meaningVi: 'Cửa hàng', sentence: 'The shop is opposite the bakery.', imageKey: 'opposite' },
        { word: 'fish', highlight: 'sh', ipa: '/fɪʃ/', meaningVi: 'Con cá / món cá', sentence: 'I like fish for dinner.', imageKey: 'fish-icon' },
        { word: 'shoes', highlight: 'sh', ipa: '/ʃuːz/', meaningVi: 'Đôi giày', sentence: 'He cleans his shoes on Sundays.', imageKey: 'shoes' },
        { word: 'sheep', highlight: 'sh', ipa: '/ʃiːp/', meaningVi: 'Con cừu', sentence: 'There are white sheep on the farm.', imageKey: 'sheep' },
        { word: 'wish', highlight: 'sh', ipa: '/wɪʃ/', meaningVi: 'Điều ước / chúc', sentence: 'Make a wish before blowing candles.', imageKey: 'birthday' },
        { word: 'sure', highlight: 's', ipa: '/ʃʊə/', meaningVi: 'Chắc chắn rồi', sentence: 'Can you help me? – Sure!', imageKey: 'can' },
        { word: 'dish', highlight: 'sh', ipa: '/dɪʃ/', meaningVi: 'Cái đĩa / món ăn', sentence: 'Put the clean dish on the shelf.', imageKey: 'dish' },
        { word: 'shape', highlight: 'sh', ipa: '/ʃeɪp/', meaningVi: 'Hình dáng', sentence: 'Her face has a lovely round shape.', imageKey: 'shape' },
        { word: 'shine', highlight: 'sh', ipa: '/ʃaɪn/', meaningVi: 'Tỏa sáng', sentence: 'The stars shine brightly at night.', imageKey: 'shine' },
        { word: 'sugar', highlight: 's', ipa: '/ˈʃʊɡə/', meaningVi: 'Đường ăn', sentence: 'Mum adds a little sugar to the lemonade.', imageKey: 'sugar' },
        { word: 'shell', highlight: 'sh', ipa: '/ʃel/', meaningVi: 'Vỏ sò / vỏ ốc', sentence: 'I found a pretty white shell on the beach.', imageKey: 'beach' },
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
        { word: 'lunch', highlight: 'ch', ipa: '/lʌntʃ/', meaningVi: 'Bữa trưa', sentence: 'I have lunch at noon.', imageKey: 'have lunch' },
        { word: 'match', highlight: 'tch', ipa: '/mætʃ/', meaningVi: 'Trận đấu / que diêm', sentence: 'We watch a football match on TV.', imageKey: 'matchstick' },
        { word: 'which', highlight: 'ch', ipa: '/wɪtʃ/', meaningVi: 'Cái nào / nào', sentence: 'Which chore do you do in the evening?', imageKey: 'do housework' },
        { word: 'chin', highlight: 'ch', ipa: '/tʃɪn/', meaningVi: 'Cái cằm', sentence: 'Touch your nose and your chin!', imageKey: 'chin' },
        { word: 'chat', highlight: 'ch', ipa: '/tʃæt/', meaningVi: 'Trò chuyện', sentence: 'I chat with my sister after dinner.', imageKey: 'chat' },
        { word: 'hatch', highlight: 'tch', ipa: '/hætʃ/', meaningVi: 'Nở (trứng)', sentence: 'Little yellow chicks hatch from eggs.', imageKey: 'hatch' },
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
        { word: 'green', highlight: 'g', ipa: '/ɡriːn/', meaningVi: 'Màu xanh lá', sentence: 'The park has many green trees.', imageKey: 'green' },
        { word: 'gate', highlight: 'g', ipa: '/ɡeɪt/', meaningVi: 'Cái cổng', sentence: 'Meet me at the park gate at nine.', imageKey: 'gate' },
        { word: 'gift', highlight: 'g', ipa: '/ɡɪft/', meaningVi: 'Món quà', sentence: 'We buy a gift at the shopping centre.', imageKey: 'gift' },
        { word: 'glasses', highlight: 'g', ipa: '/ˈɡlɑːsɪz/', meaningVi: 'Cặp kính mắt', sentence: 'Grandpa wears glasses to read books.', imageKey: 'glasses' },
        { word: 'good', highlight: 'g', ipa: '/ɡʊd/', meaningVi: 'Tốt / giỏi', sentence: 'My brother is very good at sports.', imageKey: 'good' },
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
        { word: 'usually', highlight: 's', ipa: '/ˈjuːʒuəli/', meaningVi: 'Thường xuyên', sentence: 'I usually go to school at seven.', imageKey: 'usually' },
        { word: 'treasure', highlight: 's', ipa: '/ˈtreʒə/', meaningVi: 'Kho báu / quà quý', sentence: 'We play a treasure hunt game.', imageKey: 'gift shop' },
        { word: 'pleasure', highlight: 's', ipa: '/ˈpleʒə/', meaningVi: 'Niềm vui thích', sentence: 'It is a pleasure to meet you.', imageKey: 'pleasure' },
        { word: 'visual', highlight: 's', ipa: '/ˈvɪʒuəl/', meaningVi: 'Thị giác / trực quan', sentence: 'We learn with visual picture cards.', imageKey: 'visual' },
        { word: 'measure', highlight: 's', ipa: '/ˈmeʒə/', meaningVi: 'Đo đạc', sentence: 'Use a ruler to measure the table.', imageKey: 'measure' },
        { word: 'decision', highlight: 's', ipa: '/dɪˈsɪʒn/', meaningVi: 'Quyết định', sentence: 'Going to the swimming pool is a great decision.', imageKey: 'decide' },
        { word: 'vision', highlight: 's', ipa: '/ˈvɪʒn/', meaningVi: 'Thị lực / tầm nhìn', sentence: 'Eating carrots is good for your vision.', imageKey: 'glasses' },
        { word: 'usual', highlight: 's', ipa: '/ˈjuːʒuəl/', meaningVi: 'Thông thường', sentence: 'We meet at our usual time on Sunday.', imageKey: 'usually' },
        { word: 'massage', highlight: 'ge', ipa: '/ˈmæsɑːʒ/', meaningVi: 'Mát-xa thư giãn', sentence: 'Mum relaxes with a shoulder massage.', imageKey: 'do yoga' },
        { word: 'casual', highlight: 's', ipa: '/ˈkæʒuəl/', meaningVi: 'Thoải mái / thường ngày', sentence: 'We wear casual clothes at the weekend.', imageKey: 't-shirt' },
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
    ruleTipVi: 'Tính từ thời tiết & mô tả 2 âm tiết (sunny, rainy, windy, cloudy, happy, lovely, busy) nhấn âm 1 (● ○); phân biệt từ 1 nhịp (hot, cold, cool, great, nice) và bẫy "to-DAY" nhấn âm 2 (○ ●).',
    words: [
      { word: 'sunny', syllables: ['sun', 'ny'], stressIndex: 0, ipa: '/ˈsʌni/', meaningVi: 'Có nắng', sentence: 'It is sunny today.', tipVi: 'Nhấn mạnh "SUN", đọc nhẹ "ny".', imageKey: 'sunny' },
      { word: 'rainy', syllables: ['rai', 'ny'], stressIndex: 0, ipa: '/ˈreɪni/', meaningVi: 'Có mưa', sentence: 'It was rainy yesterday.', tipVi: 'Nhấn âm 1 "RAI-ny".', imageKey: 'rainy' },
      { word: 'windy', syllables: ['win', 'dy'], stressIndex: 0, ipa: '/ˈwɪndi/', meaningVi: 'Có gió', sentence: 'It is windy in the park.', tipVi: 'Nhấn âm 1 "WIN-dy".', imageKey: 'windy' },
      { word: 'cloudy', syllables: ['clou', 'dy'], stressIndex: 0, ipa: '/ˈklaʊdi/', meaningVi: 'Nhiều mây', sentence: 'The sky is cloudy.', tipVi: 'Nhấn âm 1 "CLOU-dy".', imageKey: 'cloudy' },
      { word: 'weather', syllables: ['wea', 'ther'], stressIndex: 0, ipa: '/ˈweðə/', meaningVi: 'Thời tiết', sentence: 'What is the weather like?', tipVi: 'Danh từ 2 âm tiết nhấn âm 1 "WEA-ther".', imageKey: 'weather' },
      { word: 'bookshop', syllables: ['book', 'shop'], stressIndex: 0, ipa: '/ˈbʊkʃɒp/', meaningVi: 'Hiệu sách', sentence: 'Let us go to the bookshop.', tipVi: 'Danh từ ghép nhấn mạnh từ đầu "BOOK-shop".', imageKey: 'bookshop' },
      { word: 'hot', syllables: ['hot'], stressIndex: 0, ipa: '/hɒt/', meaningVi: 'Nóng bức', sentence: 'It is hot in summer.', tipVi: 'Từ chỉ có 1 nhịp vỗ tay duy nhất.', imageKey: 'july' },
      { word: 'cold', syllables: ['cold'], stressIndex: 0, ipa: '/kəʊld/', meaningVi: 'Lạnh giá', sentence: 'It is very cold in winter.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'cold' },
      { word: 'cool', syllables: ['cool'], stressIndex: 0, ipa: '/kuːl/', meaningVi: 'Mát mẻ', sentence: 'The autumn weather is cool and windy.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'windy' },
      { word: 'great', syllables: ['great'], stressIndex: 0, ipa: '/ɡreɪt/', meaningVi: 'Tuyệt vời', sentence: 'Great! Let us go to the water park.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'happy' },
      { word: 'nice', syllables: ['nice'], stressIndex: 0, ipa: '/naɪs/', meaningVi: 'Đẹp / dễ chịu', sentence: 'Have a nice weekend!', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'happy' },
      { word: 'happy', syllables: ['hap', 'py'], stressIndex: 0, ipa: '/ˈhæpi/', meaningVi: 'Vui vẻ', sentence: 'The children are happy at the water park.', tipVi: 'Tính từ 2 âm tiết nhấn âm 1: HAP-py (● ○).', imageKey: 'happy' },
      { word: 'lovely', syllables: ['love', 'ly'], stressIndex: 0, ipa: '/ˈlʌvli/', meaningVi: 'Đáng yêu / đẹp', sentence: 'It is a lovely sunny morning.', tipVi: 'Tính từ 2 âm tiết nhấn âm 1: LOVE-ly (● ○).', imageKey: 'beautiful' },
      { word: 'busy', syllables: ['bu', 'sy'], stressIndex: 0, ipa: '/ˈbɪzi/', meaningVi: 'Nhộn nhịp / bận rộn', sentence: 'The food stall is busy at the weekend.', tipVi: 'Tính từ 2 âm tiết nhấn âm 1: BU-sy (● ○).', imageKey: 'busy' },
      { word: 'water', syllables: ['wa', 'ter'], stressIndex: 0, ipa: '/ˈwɔːtə/', meaningVi: 'Nước', sentence: 'Do you want to go to the water park?', imageKey: 'water', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: WA-ter (● ○).' },
      { word: 'weekend', syllables: ['week', 'end'], stressIndex: 0, ipa: '/ˈwiːkend/', meaningVi: 'Cuối tuần', sentence: 'What was the weather like last weekend?', tipVi: 'Danh từ ghép 2 âm tiết nhấn âm 1: WEEK-end (● ○).', imageKey: 'weekend' },
      { word: 'bakery', syllables: ['ba', 'ke', 'ry'], stressIndex: 0, ipa: '/ˈbeɪkəri/', meaningVi: 'Tiệm bánh', sentence: 'Let us go to the bakery to buy bread.', tipVi: '3 âm tiết · nhấn âm 1: BA-ke-ry (● ○ ○).', imageKey: 'bakery' },
      { word: 'morning', syllables: ['mor', 'ning'], stressIndex: 0, ipa: '/ˈmɔːnɪŋ/', meaningVi: 'Buổi sáng', sentence: 'It is cool and sunny in the morning.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: MOR-ning (● ○).', imageKey: 'morning' },
      { word: 'evening', syllables: ['eve', 'ning'], stressIndex: 0, ipa: '/ˈiːvnɪŋ/', meaningVi: 'Buổi tối', sentence: 'It was rainy in the evening.', tipVi: '2 âm tiết · nhấn âm 1: EVE-ning (● ○).', imageKey: 'evening' },
      { word: 'homework', syllables: ['home', 'work'], stressIndex: 0, ipa: '/ˈhəʊmwɜːk/', meaningVi: 'Bài tập về nhà', sentence: 'I am doing my homework now.', tipVi: 'Danh từ ghép nhấn âm 1: HOME-work (● ○).', imageKey: 'do homework' },
      { word: 'quiet', syllables: ['qui', 'et'], stressIndex: 0, ipa: '/ˈkwaɪət/', meaningVi: 'Yên tĩnh', sentence: 'Our village is quiet and lovely.', tipVi: 'Tính từ 2 âm tiết nhấn âm 1: QUI-et (● ○).', imageKey: 'quiet' },
      { word: 'snowy', syllables: ['snow', 'y'], stressIndex: 0, ipa: '/ˈsnəʊi/', meaningVi: 'Có tuyết rơi', sentence: 'It is snowy and cold in winter.', tipVi: 'Tính từ thời tiết 2 âm tiết nhấn âm 1: SNOW-y (● ○).', imageKey: 'snowy' },
      { word: 'stormy', syllables: ['stor', 'my'], stressIndex: 0, ipa: '/ˈstɔːmi/', meaningVi: 'Có bão / giông tố', sentence: 'It was a stormy day yesterday.', tipVi: 'Tính từ thời tiết 2 âm tiết nhấn âm 1: STOR-my (● ○).', imageKey: 'stormy' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'What is the weather like today?', tipVi: 'Bẫy hay thi! Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
    ],
  },
  {
    unitId: 'unit-17',
    unitNumber: 17,
    unitTitle: 'In the city',
    sgkPage: 50,
    focusTitleVi: 'Trọng âm địa điểm & nghề nghiệp (bẫy: ho-TEL, po-LICE-man)',
    ruleTipVi: 'Đa số danh từ địa điểm & nghề nghiệp (city, village, bakery, cinema, library, farmer, worker) nhấn âm 1; ghi nhớ bẫy nhấn âm 2: ho-TEL, po-LICE-man, be-HIND, be-TWEEN, a-ROUND, to-DAY.',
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
      { word: 'bookshop', syllables: ['book', 'shop'], stressIndex: 0, ipa: '/ˈbʊkʃɒp/', meaningVi: 'Hiệu sách', sentence: 'How can I get to the bookshop?', tipVi: 'Danh từ ghép nhấn âm 1: BOOK-shop (● ○).', imageKey: 'bookshop' },
      { word: 'supermarket', syllables: ['su', 'per', 'mar', 'ket'], stressIndex: 0, ipa: '/ˈsuːpəmɑːkɪt/', meaningVi: 'Siêu thị', sentence: 'Go straight to get to the supermarket.', tipVi: '4 âm tiết · nhấn âm 1: SU-per-mar-ket (● ○ ○ ○).', imageKey: 'supermarket' },
      { word: 'garden', syllables: ['gar', 'den'], stressIndex: 0, ipa: '/ˈɡɑːdn/', meaningVi: 'Khu vườn', sentence: 'There is a green garden near the library.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: GAR-den (● ○).', imageKey: 'garden' },
      { word: 'office', syllables: ['of', 'fice'], stressIndex: 0, ipa: '/ˈɒfɪs/', meaningVi: 'Văn phòng', sentence: 'My uncle works in a big office.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: OF-fice (● ○).', imageKey: 'office' },
      { word: 'lesson', syllables: ['les', 'son'], stressIndex: 0, ipa: '/ˈlesn/', meaningVi: 'Bài học / tiết học', sentence: 'Our English lesson starts at eight.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: LES-son (● ○).', imageKey: 'subject' },
      { word: 'farmer', syllables: ['far', 'mer'], stressIndex: 0, ipa: '/ˈfɑːmə/', meaningVi: 'Nông dân', sentence: 'My grandfather is a farmer.', tipVi: 'Danh từ nghề nghiệp 2 âm tiết nhấn âm 1: FAR-mer (● ○).', imageKey: 'farmer' },
      { word: 'worker', syllables: ['wor', 'ker'], stressIndex: 0, ipa: '/ˈwɜːkə/', meaningVi: 'Công nhân', sentence: 'My father is a factory worker.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: WOR-ker (● ○).', imageKey: 'worker' },
      { word: 'actor', syllables: ['ac', 'tor'], stressIndex: 0, ipa: '/ˈæktə/', meaningVi: 'Diễn viên', sentence: 'His uncle is a famous actor.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: AC-tor (● ○).', imageKey: 'actor' },
      { word: 'road', syllables: ['road'], stressIndex: 0, ipa: '/rəʊd/', meaningVi: 'Con đường', sentence: 'Look carefully before you cross the road.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'road' },
      { word: 'street', syllables: ['street'], stressIndex: 0, ipa: '/striːt/', meaningVi: 'Con phố', sentence: 'Go straight along this street.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'street' },
      { word: 'light', syllables: ['light'], stressIndex: 0, ipa: '/laɪt/', meaningVi: 'Đèn giao thông', sentence: 'Stop when the traffic light is red.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'light' },
      { word: 'bread', syllables: ['bread'], stressIndex: 0, ipa: '/bred/', meaningVi: 'Bánh mì', sentence: 'We buy fresh bread at the bakery.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'bread' },
      { word: 'park', syllables: ['park'], stressIndex: 0, ipa: '/pɑːk/', meaningVi: 'Công viên', sentence: 'Turn right to get to the park.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'park' },
      { word: 'hotel', syllables: ['ho', 'tel'], stressIndex: 1, ipa: '/həʊˈtel/', meaningVi: 'Khách sạn', sentence: 'There is a big hotel near the park.', tipVi: 'Ngoại lệ cực hay thi! Nhấn âm 2: ho-TEL (○ ●).', imageKey: 'hotel' },
      { word: 'policeman', syllables: ['po', 'lice', 'man'], stressIndex: 1, ipa: '/pəˈliːsmən/', meaningVi: 'Chú công an', sentence: 'Ask the policeman for directions.', tipVi: 'Bẫy hay thi! 3 âm tiết nhấn âm 2: po-LICE-man (○ ● ○).', imageKey: 'policeman' },
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'The park is behind the cinema.', tipVi: 'Giới từ be- nhấn âm 2: be-HIND (○ ●).', imageKey: 'behind' },
      { word: 'between', syllables: ['be', 'tween'], stressIndex: 1, ipa: '/bɪˈtwiːn/', meaningVi: 'Ở giữa', sentence: 'The library is between the school and the park.', tipVi: 'Giới từ be- nhấn âm 2: be-TWEEN (○ ●).', imageKey: 'between' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'Walk around the city square.', tipVi: 'Giới từ a- nhấn âm 2: a-ROUND (○ ●).', imageKey: 'around' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'The city streets are busy today.', tipVi: 'Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
    ],
  },
  {
    unitId: 'unit-18',
    unitNumber: 18,
    unitTitle: 'At the shopping centre',
    sgkPage: 56,
    focusTitleVi: 'Bẫy trọng âm: Giới từ be-/a- (○ ●) vs Số đếm & Đồ vật (● ○)',
    ruleTipVi: 'Giới từ bắt đầu bằng be-/a- (behind, between, beside, around, across) và goodbye, hotel, today nhấn âm 2 (○ ●); số đếm -ty (thirty, sixty), under, jacket, T-shirt nhấn âm 1 (● ○); phân biệt giới từ 1 nhịp (on, in, up, down, to).',
    words: [
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'The bookshop is behind the bakery.', tipVi: 'Nhấn âm 2: be-HIND (○ ●).', imageKey: 'behind' },
      { word: 'between', syllables: ['be', 'tween'], stressIndex: 1, ipa: '/bɪˈtwiːn/', meaningVi: 'Ở giữa (2 vật)', sentence: 'The gift shop is between the bakery and the bookshop.', tipVi: 'Nhấn âm 2: be-TWEEN (○ ●).', imageKey: 'between' },
      { word: 'beside', syllables: ['be', 'side'], stressIndex: 1, ipa: '/bɪˈsaɪd/', meaningVi: 'Ở bên cạnh', sentence: 'The shoe shop is beside the gift shop.', tipVi: 'Bắt đầu bằng be- → nhấn âm 2: be-SIDE (○ ●).', imageKey: 'beside' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'Walk around the shopping centre.', tipVi: 'Nhấn âm 2: a-ROUND (○ ●).', imageKey: 'around' },
      { word: 'across', syllables: ['a', 'cross'], stressIndex: 1, ipa: '/əˈkrɒs/', meaningVi: 'Băng qua / đối diện', sentence: 'Walk across the street to the toy shop.', tipVi: 'Bắt đầu bằng a- → nhấn âm 2: a-CROSS (○ ●).', imageKey: 'across' },
      { word: 'under', syllables: ['un', 'der'], stressIndex: 0, ipa: '/ˈʌndə/', meaningVi: 'Ở bên dưới', sentence: 'The ball is under the table.', tipVi: 'Phân biệt với be-hind! Nhấn âm 1: UN-der (● ○).', imageKey: 'under' },
      { word: 'opposite', syllables: ['op', 'po', 'site'], stressIndex: 0, ipa: '/ˈɒpəzɪt/', meaningVi: 'Đối diện', sentence: 'The shoe shop is opposite the bakery.', tipVi: '3 âm tiết · nhấn âm 1: OP-po-site (● ○ ○).', imageKey: 'opposite' },
      { word: 'supermarket', syllables: ['su', 'per', 'mar', 'ket'], stressIndex: 0, ipa: '/ˈsuːpəmɑːkɪt/', meaningVi: 'Siêu thị', sentence: 'My mum is at the supermarket.', tipVi: '4 âm tiết · nhấn âm 1: SU-per-mar-ket.', imageKey: 'supermarket' },
      { word: 'shopping', syllables: ['shop', 'ping'], stressIndex: 0, ipa: '/ˈʃɒpɪŋ/', meaningVi: 'Mua sắm', sentence: 'We are at the shopping centre.', tipVi: '2 âm tiết · nhấn âm 1: SHOP-ping.', imageKey: 'shopping centre' },
      { word: 'bookshop', syllables: ['book', 'shop'], stressIndex: 0, ipa: '/ˈbʊkʃɒp/', meaningVi: 'Hiệu sách', sentence: 'The bookshop is near the bakery.', tipVi: 'Danh từ ghép nhấn âm 1: BOOK-shop (● ○).', imageKey: 'bookshop' },
      { word: 'thousand', syllables: ['thou', 'sand'], stressIndex: 0, ipa: '/ˈθaʊznd/', meaningVi: 'Một nghìn (đồng)', sentence: 'This T-shirt is ninety thousand dong.', tipVi: '2 âm tiết · nhấn âm 1: THOU-sand.', imageKey: 'thousand' },
      { word: 'thirty', syllables: ['thir', 'ty'], stressIndex: 0, ipa: '/ˈθɜːti/', meaningVi: 'Ba mươi', sentence: 'This pen is thirty thousand dong.', tipVi: 'Số tròn chục đuôi -ty nhấn âm 1: THIR-ty (● ○).', imageKey: 'thousand' },
      { word: 'sixty', syllables: ['six', 'ty'], stressIndex: 0, ipa: '/ˈsɪksti/', meaningVi: 'Sáu mươi', sentence: 'That hat is sixty thousand dong.', tipVi: 'Số tròn chục đuôi -ty nhấn âm 1: SIX-ty (● ○).', imageKey: 'thousand' },
      { word: 'T-shirt', syllables: ['T', 'shirt'], stressIndex: 0, ipa: '/ˈtiːʃɜːt/', meaningVi: 'Áo phông', sentence: 'How much is this yellow T-shirt?', tipVi: 'Danh từ ghép nhấn âm 1: T-shirt (● ○).', imageKey: 't-shirt' },
      { word: 'jacket', syllables: ['ja', 'cket'], stressIndex: 0, ipa: '/ˈdʒækɪt/', meaningVi: 'Áo khoác', sentence: 'How much is this blue jacket?', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: JA-cket (● ○).', imageKey: 'jacket' },
      { word: 'on', syllables: ['on'], stressIndex: 0, ipa: '/ɒn/', meaningVi: 'Ở trên', sentence: 'The gift box is on the shelf.', tipVi: 'Giới từ ngắn · 1 âm tiết duy nhất.', imageKey: 'on' },
      { word: 'in', syllables: ['in'], stressIndex: 0, ipa: '/ɪn/', meaningVi: 'Ở trong', sentence: 'The books are in my school bag.', tipVi: 'Giới từ ngắn · 1 âm tiết duy nhất.', imageKey: 'in' },
      { word: 'up', syllables: ['up'], stressIndex: 0, ipa: '/ʌp/', meaningVi: 'Lên trên', sentence: 'Go up the stairs to the toy shop.', tipVi: 'Giới từ ngắn · 1 âm tiết duy nhất.', imageKey: 'up' },
      { word: 'down', syllables: ['down'], stressIndex: 0, ipa: '/daʊn/', meaningVi: 'Xuống dưới', sentence: 'Walk down to the first floor.', tipVi: 'Giới từ ngắn · 1 âm tiết duy nhất.', imageKey: 'down' },
      { word: 'to', syllables: ['to'], stressIndex: 0, ipa: '/tuː/', meaningVi: 'Đến / tới', sentence: 'Let us go to the clothes shop.', tipVi: 'Giới từ ngắn · 1 âm tiết duy nhất.', imageKey: 'shopping centre' },
      { word: 'hotel', syllables: ['ho', 'tel'], stressIndex: 1, ipa: '/həʊˈtel/', meaningVi: 'Khách sạn', sentence: 'The hotel is opposite the shopping centre.', tipVi: 'Bẫy hay thi! Nhấn âm 2: ho-TEL (○ ●).', imageKey: 'hotel' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'We go shopping together today.', tipVi: 'Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
      { word: 'goodbye', syllables: ['good', 'bye'], stressIndex: 1, ipa: '/ˌɡʊdˈbaɪ/', meaningVi: 'Tạm biệt', sentence: 'Say goodbye to the shopkeeper!', tipVi: 'Bẫy hay thi! Nhấn âm 2: good-BYE (○ ●).', imageKey: 'goodbye' },
      { word: 'before', syllables: ['be', 'fore'], stressIndex: 1, ipa: '/bɪˈfɔː/', meaningVi: 'Trước khi', sentence: 'Wash your hands before dinner.', tipVi: 'Bắt đầu bằng be- → nhấn âm 2: be-FORE (○ ●).', imageKey: 'before' },
      { word: 'canteen', syllables: ['can', 'teen'], stressIndex: 1, ipa: '/kænˈtiːn/', meaningVi: 'Căng-tin / nhà ăn', sentence: 'We buy snacks at the school canteen.', tipVi: 'Đuôi -een nhấn mạnh ở cuối: can-TEEN (○ ●).', imageKey: 'canteen' },
    ],
  },
  {
    unitId: 'unit-19',
    unitNumber: 19,
    unitTitle: 'The animal world',
    sgkPage: 62,
    focusTitleVi: 'Động vật & Trạng từ: Phân biệt "gi-RAFFE", "be-CAUSE" (○ ●)!',
    ruleTipVi: 'Tên động vật (lion, hippo, peacock, animal) và trạng từ (loudly, quickly, slowly, merrily, beautifully, often, sometimes) nhấn âm 1; phân biệt trạng từ 1 nhịp (late, near, long, hard, well) và bẫy nhấn âm 2: gi-RAFFE, be-CAUSE, a-ROUND, be-HIND, to-DAY.',
    words: [
      { word: 'lion', syllables: ['li', 'on'], stressIndex: 0, ipa: '/ˈlaɪən/', meaningVi: 'Sư tử', sentence: 'Lions roar loudly.', tipVi: '2 âm tiết · nhấn âm 1 "LI-on".', imageKey: 'lion' },
      { word: 'giraffe', syllables: ['gi', 'raffe'], stressIndex: 1, ipa: '/dʒəˈrɑːf/', meaningVi: 'Hươu cao cổ', sentence: 'Giraffes run quickly.', tipVi: 'Ngoại lệ hay thi! Nhấn âm 2: gi-RAFFE (○ ●).', imageKey: 'giraffe' },
      { word: 'hippo', syllables: ['hip', 'po'], stressIndex: 0, ipa: '/ˈhɪpəʊ/', meaningVi: 'Hà mã', sentence: 'Hippos can swim well.', tipVi: '2 âm tiết · nhấn âm 1 "HIP-po".', imageKey: 'hippo' },
      { word: 'peacock', syllables: ['pea', 'cock'], stressIndex: 0, ipa: '/ˈpiːkɒk/', meaningVi: 'Con công', sentence: 'Peacocks dance beautifully.', tipVi: '2 âm tiết · nhấn âm 1 "PEA-cock".', imageKey: 'peacock' },
      { word: 'tiger', syllables: ['ti', 'ger'], stressIndex: 0, ipa: '/ˈtaɪɡə/', meaningVi: 'Con hổ', sentence: 'Tigers are strong and fast.', tipVi: '2 âm tiết · nhấn âm 1 "TI-ger".', imageKey: 'tiger' },
      { word: 'crocodile', syllables: ['cro', 'co', 'dile'], stressIndex: 0, ipa: '/ˈkrɒkədaɪl/', meaningVi: 'Cá sấu', sentence: 'Look at the green crocodile.', tipVi: '3 âm tiết · nhấn âm 1 "CRO-co-dile".', imageKey: 'crocodile' },
      { word: 'animal', syllables: ['a', 'ni', 'mal'], stressIndex: 0, ipa: '/ˈænɪml/', meaningVi: 'Động vật', sentence: 'What is your favourite animal?', tipVi: '3 âm tiết · nhấn âm 1: A-ni-mal (● ○ ○).', imageKey: 'zoo' },
      { word: 'loudly', syllables: ['loud', 'ly'], stressIndex: 0, ipa: '/ˈlaʊdli/', meaningVi: 'To tiếng', sentence: 'The lion roars loudly.', tipVi: 'Đuôi -ly không đổi trọng âm gốc: LOUD-ly.', imageKey: 'roar loudly' },
      { word: 'quickly', syllables: ['quick', 'ly'], stressIndex: 0, ipa: '/ˈkwɪkli/', meaningVi: 'Nhanh chóng', sentence: 'Those giraffes are running quickly.', tipVi: 'Trạng từ đuôi -ly nhấn âm 1: QUICK-ly (● ○).', imageKey: 'run quickly' },
      { word: 'slowly', syllables: ['slow', 'ly'], stressIndex: 0, ipa: '/ˈsləʊli/', meaningVi: 'Chậm rãi', sentence: 'The hippos are walking slowly.', tipVi: 'Trạng từ đuôi -ly nhấn âm 1: SLOW-ly (● ○).', imageKey: 'slowly' },
      { word: 'merrily', syllables: ['mer', 'ri', 'ly'], stressIndex: 0, ipa: '/ˈmerəli/', meaningVi: 'Vui vẻ / ríu rít', sentence: 'The colourful birds sing merrily.', tipVi: '3 âm tiết · nhấn âm 1: MER-ri-ly (● ○ ○).', imageKey: 'merrily' },
      { word: 'beautifully', syllables: ['beau', 'ti', 'ful', 'ly'], stressIndex: 0, ipa: '/ˈbjuːtɪfli/', meaningVi: 'Thật đẹp mắt', sentence: 'Peacocks dance beautifully at the zoo.', tipVi: '4 âm tiết · nhấn âm 1: BEAU-ti-ful-ly (● ○ ○ ○).', imageKey: 'beautifully' },
      { word: 'sometimes', syllables: ['some', 'times'], stressIndex: 0, ipa: '/ˈsʌmtaɪmz/', meaningVi: 'Thỉnh thoảng', sentence: 'We sometimes visit the zoo on Sundays.', tipVi: 'Trạng từ 2 âm tiết nhấn âm 1: SOME-times (● ○).', imageKey: 'zoo' },
      { word: 'often', syllables: ['of', 'ten'], stressIndex: 0, ipa: '/ˈɒfn/', meaningVi: 'Thường xuyên', sentence: 'I often watch animal films on TV.', tipVi: 'Trạng từ 2 âm tiết nhấn âm 1: OF-ten (● ○).', imageKey: 'watch tv' },
      { word: 'late', syllables: ['late'], stressIndex: 0, ipa: '/leɪt/', meaningVi: 'Muộn', sentence: 'The zoo does not close late.', tipVi: 'Trạng từ ngắn · 1 âm tiết duy nhất.', imageKey: 'late' },
      { word: 'near', syllables: ['near'], stressIndex: 0, ipa: '/nɪə/', meaningVi: 'Ở gần', sentence: 'Do not stand too near the tiger cage.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'near' },
      { word: 'long', syllables: ['long'], stressIndex: 0, ipa: '/lɒŋ/', meaningVi: 'Dài', sentence: 'Giraffes have very long necks.', tipVi: 'Từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'long' },
      { word: 'hard', syllables: ['hard'], stressIndex: 0, ipa: '/hɑːd/', meaningVi: 'Chăm chỉ / mạnh', sentence: 'Ants work very hard all day.', tipVi: 'Trạng từ ngắn · 1 âm tiết duy nhất.', imageKey: 'study at school' },
      { word: 'well', syllables: ['well'], stressIndex: 0, ipa: '/wel/', meaningVi: 'Giỏi / tốt', sentence: 'Crocodiles can swim very well.', tipVi: 'Trạng từ ngắn · 1 âm tiết duy nhất.', imageKey: 'swim' },
      { word: 'because', syllables: ['be', 'cause'], stressIndex: 1, ipa: '/bɪˈkɒz/', meaningVi: 'Bởi vì', sentence: 'I like peacocks because they dance beautifully.', tipVi: 'Bắt đầu bằng be- → nhấn âm 2: be-CAUSE (○ ●).', imageKey: 'because' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'The monkeys jump around the big tree.', tipVi: 'Nhấn âm 2: a-ROUND (○ ●).', imageKey: 'around' },
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'The baby hippo hides behind its mother.', tipVi: 'Nhấn âm 2: be-HIND (○ ●).', imageKey: 'behind' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'Let us go to the zoo today!', tipVi: 'Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
    ],
  },
  {
    unitId: 'unit-20',
    unitNumber: 20,
    unitTitle: 'At summer camp',
    sgkPage: 68,
    focusTitleVi: 'Đếm nhịp 1–3 âm tiết & Động từ (visit/answer vs de-CIDE/pre-PARE)',
    ruleTipVi: 'Đếm nhịp: 1 nhịp (tent, build, put, tell, dance, take), 2 nhịp nhấn âm 1 (photo, visit, listen, answer, welcome, story, Sunday, father, mother, sister, kitchen, yoga, tennis), 3 nhịp (family, beautiful); chú ý bẫy nhấn âm 2: de-CIDE, pre-PARE, to-GE-ther, to-MOR-row, a-ROUND, be-HIND, be-TWEEN, ho-TEL, to-DAY.',
    words: [
      { word: 'tent', syllables: ['tent'], stressIndex: 0, ipa: '/tent/', meaningVi: 'Cái lều', sentence: 'Nam is putting up a tent.', tipVi: '1 nhịp vỗ tay duy nhất.', imageKey: 'tent' },
      { word: 'build', syllables: ['build'], stressIndex: 0, ipa: '/bɪld/', meaningVi: 'Xây / dựng (lửa trại)', sentence: 'The boys build a campfire together.', tipVi: 'Động từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'build' },
      { word: 'put', syllables: ['put'], stressIndex: 0, ipa: '/pʊt/', meaningVi: 'Đặt / dựng', sentence: 'Let us put up our tent near the tree.', tipVi: 'Động từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'put up a tent' },
      { word: 'tell', syllables: ['tell'], stressIndex: 0, ipa: '/tel/', meaningVi: 'Kể (chuyện)', sentence: 'Grandpa can tell funny stories.', tipVi: 'Động từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'tell a story' },
      { word: 'dance', syllables: ['dance'], stressIndex: 0, ipa: '/dɑːns/', meaningVi: 'Nhảy múa', sentence: 'We dance around the campfire merrily.', tipVi: 'Động từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'dance' },
      { word: 'take', syllables: ['take'], stressIndex: 0, ipa: '/teɪk/', meaningVi: 'Chụp (ảnh) / lấy', sentence: 'Our teacher takes photos of the camp.', tipVi: 'Động từ 1 âm tiết · 1 nhịp vỗ tay.', imageKey: 'take a photo' },
      { word: 'photo', syllables: ['pho', 'to'], stressIndex: 0, ipa: '/ˈfəʊtəʊ/', meaningVi: 'Bức ảnh', sentence: 'Hoa is taking a photo.', tipVi: '2 nhịp · nhấn âm 1 "PHO-to".', imageKey: 'take a photo' },
      { word: 'email', syllables: ['e', 'mail'], stressIndex: 0, ipa: '/ˈiːmeɪl/', meaningVi: 'Thư điện tử', sentence: 'He is writing an email.', tipVi: '2 nhịp · nhấn âm 1 "E-mail".', imageKey: 'email' },
      { word: 'campfire', syllables: ['camp', 'fire'], stressIndex: 0, ipa: '/ˈkæmpfaɪə/', meaningVi: 'Lửa trại', sentence: 'They are dancing around the campfire.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-fire".', imageKey: 'campfire' },
      { word: 'campsite', syllables: ['camp', 'site'], stressIndex: 0, ipa: '/ˈkæmpsaɪt/', meaningVi: 'Khu cắm trại', sentence: 'We are at the campsite.', tipVi: 'Danh từ ghép · nhấn âm 1 "CAMP-site".', imageKey: 'campsite' },
      { word: 'visit', syllables: ['vi', 'sit'], stressIndex: 0, ipa: '/ˈvɪzɪt/', meaningVi: 'Đến thăm', sentence: 'They visit their grandparents in summer.', tipVi: 'Động từ 2 âm tiết nhấn âm 1: VI-sit (● ○).', imageKey: 'visit' },
      { word: 'listen', syllables: ['lis', 'ten'], stressIndex: 0, ipa: '/ˈlɪsn/', meaningVi: 'Lắng nghe', sentence: 'Listen to the birds singing in the trees.', tipVi: 'Động từ 2 âm tiết nhấn âm 1: LIS-ten (● ○).', imageKey: 'listen' },
      { word: 'answer', syllables: ['an', 'swer'], stressIndex: 0, ipa: '/ˈɑːnsə/', meaningVi: 'Trả lời', sentence: 'Can you answer the camp quiz question?', tipVi: 'Động từ 2 âm tiết nhấn âm 1: AN-swer (● ○).', imageKey: 'chat' },
      { word: 'welcome', syllables: ['wel', 'come'], stressIndex: 0, ipa: '/ˈwelkəm/', meaningVi: 'Chào mừng', sentence: 'Welcome to our summer camp!', tipVi: '2 âm tiết · nhấn âm 1: WEL-come (● ○).', imageKey: 'happy' },
      { word: 'story', syllables: ['sto', 'ry'], stressIndex: 0, ipa: '/ˈstɔːri/', meaningVi: 'Câu chuyện', sentence: 'Minh is telling an exciting story.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: STO-ry (● ○).', imageKey: 'story' },
      { word: 'Sunday', syllables: ['Sun', 'day'], stressIndex: 0, ipa: '/ˈsʌndeɪ/', meaningVi: 'Chủ Nhật', sentence: 'Our summer camp starts on Sunday.', tipVi: 'Thứ trong tuần nhấn âm 1: SUN-day (● ○).', imageKey: 'sunday' },
      { word: 'father', syllables: ['fa', 'ther'], stressIndex: 0, ipa: '/ˈfɑːðə/', meaningVi: 'Bố / cha', sentence: 'My father drives us to the campsite.', tipVi: 'Danh từ gia đình nhấn âm 1: FA-ther (● ○).', imageKey: 'father' },
      { word: 'mother', syllables: ['mo', 'ther'], stressIndex: 0, ipa: '/ˈmʌðə/', meaningVi: 'Mẹ', sentence: 'My mother prepares snacks for the camp.', tipVi: 'Danh từ gia đình nhấn âm 1: MO-ther (● ○).', imageKey: 'help my mom' },
      { word: 'sister', syllables: ['sis', 'ter'], stressIndex: 0, ipa: '/ˈsɪstə/', meaningVi: 'Chị / em gái', sentence: 'My sister is singing songs at the tent.', tipVi: 'Danh từ gia đình nhấn âm 1: SIS-ter (● ○).', imageKey: 'girl' },
      { word: 'kitchen', syllables: ['kit', 'chen'], stressIndex: 0, ipa: '/ˈkɪtʃɪn/', meaningVi: 'Nhà bếp', sentence: 'Mum cooks meals in the kitchen.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: KIT-chen (● ○).', imageKey: 'cook meals' },
      { word: 'yoga', syllables: ['yo', 'ga'], stressIndex: 0, ipa: '/ˈjəʊɡə/', meaningVi: 'Môn yoga', sentence: 'We do morning yoga on the grass.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: YO-ga (● ○).', imageKey: 'do yoga' },
      { word: 'tennis', syllables: ['ten', 'nis'], stressIndex: 0, ipa: '/ˈtenɪs/', meaningVi: 'Quần vợt', sentence: 'My brother plays tennis on Saturdays.', tipVi: 'Danh từ 2 âm tiết nhấn âm 1: TEN-nis (● ○).', imageKey: 'play tennis' },
      { word: 'family', syllables: ['fa', 'mi', 'ly'], stressIndex: 0, ipa: '/ˈfæməli/', meaningVi: 'Gia đình', sentence: 'I love my family.', tipVi: '3 nhịp · nhấn âm 1 "FA-mi-ly".', imageKey: 'old' },
      { word: 'beautiful', syllables: ['beau', 'ti', 'ful'], stressIndex: 0, ipa: '/ˈbjuːtɪfl/', meaningVi: 'Xinh đẹp', sentence: 'The summer camp is beautiful.', tipVi: '3 nhịp · nhấn âm 1 "BEAU-ti-ful".', imageKey: 'beautiful' },
      { word: 'decide', syllables: ['de', 'cide'], stressIndex: 1, ipa: '/dɪˈsaɪd/', meaningVi: 'Quyết định', sentence: 'We decide to put up a tent near the tree.', tipVi: 'Động từ 2 âm tiết nhấn âm 2: de-CIDE (○ ●).', imageKey: 'decide' },
      { word: 'prepare', syllables: ['pre', 'pare'], stressIndex: 1, ipa: '/prɪˈpeə/', meaningVi: 'Chuẩn bị', sentence: 'We prepare food and tents for the camp.', tipVi: 'Động từ 2 âm tiết nhấn âm 2: pre-PARE (○ ●).', imageKey: 'cook meals' },
      { word: 'together', syllables: ['to', 'ge', 'ther'], stressIndex: 1, ipa: '/təˈɡeðə/', meaningVi: 'Cùng nhau', sentence: 'We sing and play tug of war together.', tipVi: 'Bẫy hay thi! 3 âm tiết nhấn âm 2: to-GE-ther (○ ● ○).', imageKey: 'play tug of war' },
      { word: 'tomorrow', syllables: ['to', 'mor', 'row'], stressIndex: 1, ipa: '/təˈmɒrəʊ/', meaningVi: 'Ngày mai', sentence: 'We will go home tomorrow morning.', tipVi: 'Bẫy hay thi! 3 âm tiết nhấn âm 2: to-MOR-row (○ ● ○).', imageKey: 'today' },
      { word: 'around', syllables: ['a', 'round'], stressIndex: 1, ipa: '/əˈraʊnd/', meaningVi: 'Xung quanh', sentence: 'They are dancing around the campfire.', tipVi: 'Nhấn âm 2: a-ROUND (○ ●).', imageKey: 'around' },
      { word: 'behind', syllables: ['be', 'hind'], stressIndex: 1, ipa: '/bɪˈhaɪnd/', meaningVi: 'Ở phía sau', sentence: 'Our tent is behind the big tree.', tipVi: 'Nhấn âm 2: be-HIND (○ ●).', imageKey: 'behind' },
      { word: 'between', syllables: ['be', 'tween'], stressIndex: 1, ipa: '/bɪˈtwiːn/', meaningVi: 'Ở giữa', sentence: 'The campfire is between the two tents.', tipVi: 'Nhấn âm 2: be-TWEEN (○ ●).', imageKey: 'between' },
      { word: 'hotel', syllables: ['ho', 'tel'], stressIndex: 1, ipa: '/həʊˈtel/', meaningVi: 'Khách sạn', sentence: 'Our hotel is near the water park.', tipVi: 'Nhấn âm 2: ho-TEL (○ ●).', imageKey: 'hotel' },
      { word: 'today', syllables: ['to', 'day'], stressIndex: 1, ipa: '/təˈdeɪ/', meaningVi: 'Hôm nay', sentence: 'We are having a lot of fun today!', tipVi: 'Nhấn âm 2: to-DAY (○ ●).', imageKey: 'today' },
      { word: 'become', syllables: ['be', 'come'], stressIndex: 1, ipa: '/bɪˈkʌm/', meaningVi: 'Trở thành', sentence: 'He wants to become a doctor.', tipVi: 'Động từ bắt đầu bằng be- nhấn âm 2: be-COME (○ ●).', imageKey: 'become' },
      { word: 'apply', syllables: ['ap', 'ply'], stressIndex: 1, ipa: '/əˈplaɪ/', meaningVi: 'Đăng ký / áp dụng', sentence: 'She wants to apply for the summer camp.', tipVi: 'Động từ 2 âm tiết nhấn âm 2: ap-PLY (○ ●).', imageKey: 'apply' },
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
  if (/trọng âm|âm tiết|stress|syllable|nhịp|ngữ điệu|intonation|rhythm/i.test(combined)) {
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
  if (q.skillId === 'phonics' || q.skillId === 'g5-phonetics' || q.workbookPart === 'phonetics') {
    return true;
  }
  if (
    q.workbookPart === 'vocabulary' ||
    q.workbookPart === 'grammar' ||
    q.workbookPart === 'reading' ||
    q.workbookPart === 'writing'
  ) {
    return false;
  }
  const combined = `${q.instruction || ''} ${q.questionText || ''} ${q.grammarPoint || ''}`;
  return /phonics|phát âm|trọng âm|âm tiết|ngữ điệu|nhịp điệu|sound|pronounced|stress|syllable|intonation|rhythm|underlined part/i.test(
    combined
  );
}

/**
 * Pulls all live, approved Phonics / Pronunciation / Stress / Rhythm / Intonation questions
 * scoped to the active grade, deduplicated by question id.
 */
export function getAllPhonicsBankQuestions(
  isUnitVisible: (unitId: string) => boolean,
  grade: GradeLevel = 4
): QuestionItem[] {
  const combined =
    grade === 5
      ? questionOverlayStore.applyOverlayToList(ALL_GRADE_5_QUESTIONS)
      : [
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
      const m = /^(?:g5-)?unit-(\d+)$/.exec(q.unitId);
      if (m) {
        const num = Number(m[1]);
        if (options.semester === 'hk1' && num > 10) return false;
        if (options.semester === 'hk2' && num <= 10) return false;
      } else if (
        options.semester === 'hk1' &&
        (q.unitId === 'review-3' ||
          q.unitId === 'review-4' ||
          q.unitId === 'g5-review-3' ||
          q.unitId === 'g5-review-4')
      ) {
        return false;
      } else if (
        options.semester === 'hk2' &&
        (q.unitId === 'starter' ||
          q.unitId === 'g5-starter' ||
          q.unitId === 'review' ||
          q.unitId === 'review-1' ||
          q.unitId === 'review-2' ||
          q.unitId === 'g5-review-1' ||
          q.unitId === 'g5-review-2')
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
