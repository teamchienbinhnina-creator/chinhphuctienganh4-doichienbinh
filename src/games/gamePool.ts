import type {
  BossId,
  DifficultyLevel,
  MiniGameId,
  QuestionItem,
  VocabItem,
} from '../types/curriculum';
import { APPROVED_OFFICIAL_QUESTIONS } from '../data/officialQuestions';
import { APPROVED_EXTENDED_QUESTIONS } from '../data/extendedQuestions';
import { UNITS_DATA } from '../data/units';

export type GameSkillFilter =
  | 'all'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'time'
  | 'spelling';

export interface GameFilterConfig {
  unitId: string; // 'all' | 'unit-1' .. 'unit-10'
  skill: GameSkillFilter;
  difficulty: 'all' | DifficultyLevel;
}

export interface MiniGameMeta {
  id: MiniGameId;
  titleEn: string;
  titleVi: string;
  taglineVi: string;
  accentColor: string;
  bgSoft: string;
  borderColor: string;
  rulesVi: string[];
  instructionsVi: string;
  objectiveVi: string;
  controlsVi: string;
  defaultRounds: number;
  supportsSkillFilter: boolean;
  engineType: 'arcade' | 'word-puzzle' | 'memory-cards';
}

export interface BossMeta {
  id: BossId;
  nameEn: string;
  nameVi: string;
  titleVi: string;
  arenaNameVi: string;
  accentColor: string;
  secondaryColor: string;
  hp: number;
  questionCount: number;
  skillsVi: string;
  rulesVi: string[];
  instructionsVi: string;
  objectiveVi: string;
  rewardXp: number;
  rewardGold: number;
  rewardGems: number;
  recommendedUnits: string[];
  battleTauntVi: string;
  victoryLineVi: string;
}

export interface ArcadeChoiceOption {
  id: string;
  label: string;
  text: string;
  isCorrect: boolean;
}

export interface ArcadeRound {
  id: string;
  sourceQuestion: QuestionItem;
  prompt: string;
  instruction: string;
  passageId?: string;
  audioScript?: string;
  options: ArcadeChoiceOption[];
  correctAnswerDisplay: string;
  explanationVi: string;
  unitId: string;
  difficulty: DifficultyLevel;
}

export interface WordPuzzleRound {
  id: string;
  word: string;
  meaningVi: string;
  hintVi: string;
  scrambledLetters: string[];
  unitId: string;
  difficulty: DifficultyLevel;
  sourceQuestion?: QuestionItem;
  ipa?: string;
  example?: string;
}

export interface MemoryCardPair {
  pairId: string;
  word: string;
  meaningVi: string;
  ipa?: string;
  unitId: string;
  unitNumber: number;
}

export const GAME_SKILL_OPTIONS: Array<{ id: GameSkillFilter; labelVi: string }> = [
  { id: 'all', labelVi: 'Tất cả kỹ năng' },
  { id: 'vocabulary', labelVi: 'Từ vựng' },
  { id: 'grammar', labelVi: 'Ngữ pháp' },
  { id: 'reading', labelVi: 'Đọc hiểu' },
  { id: 'listening', labelVi: 'Nghe hiểu' },
  { id: 'time', labelVi: 'Xem giờ (Unit 2)' },
  { id: 'spelling', labelVi: 'Đánh vần & Ghép từ' },
];

export const MINI_GAMES_CATALOG: MiniGameMeta[] = [
  {
    id: 'rabbit-harvest',
    titleEn: 'Rabbit Harvest',
    titleVi: 'Thỏ Con Thu Hoạch Cà Rốt',
    taglineVi: 'Trả lời nhanh để giúp bạn Thỏ nhổ thật nhiều cà rốt vàng!',
    accentColor: '#F97316',
    bgSoft: '#FFF7ED',
    borderColor: '#FED7AA',
    rulesVi: [
      'Mỗi câu trả lời đúng giúp Thỏ thu hoạch 1 củ cà rốt (+100 điểm).',
      'Trả lời đúng liên tiếp 3 câu trở lên nhận Cà Rốt Vàng (+150 điểm).',
      'Trả lời sai vẫn được xem giải thích tiếng Việt và chuyển sang câu tiếp theo.',
    ],
    instructionsVi: 'Đọc kỹ câu hỏi hoặc nghe audio, sau đó bấm chọn đáp án đúng (hoặc nhấn phím 1–4).',
    objectiveVi: 'Thu hoạch ít nhất 7/10 củ cà rốt để hoàn thành mùa vụ vàng!',
    controlsVi: 'Chuột / Chạm màn hình / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
  {
    id: 'english-racing',
    titleEn: 'English Racing',
    titleVi: 'Đường Đua Siêu Tốc',
    taglineVi: 'Bật tăng tốc Turbo bằng câu trả lời đúng để vượt qua đối thủ Robot!',
    accentColor: '#0EA5E9',
    bgSoft: '#F0F9FF',
    borderColor: '#BAE6FD',
    rulesVi: [
      'Mỗi câu đúng đẩy xe đua của em tiến 1 chặng và kích hoạt Turbo khi có Combo.',
      'Nếu trả lời sai, xe đối thủ sẽ tiến nhẹ nhưng em vẫn tiếp tục chặng kế tiếp.',
      'Đua hết 10 chặng để cán đích nhận Cúp Đường Đua.',
    ],
    instructionsVi: 'Chọn đáp án chính xác để tăng tốc chiếc xe của em vượt qua xe Robot xanh.',
    objectiveVi: 'Cán đích trước đối thủ với ít nhất 6/10 câu trả lời đúng!',
    controlsVi: 'Chuột / Chạm màn hình / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
  {
    id: 'treasure-hunt',
    titleEn: 'Treasure Hunt',
    titleVi: 'Săn Kho Báu Đảo Bay',
    taglineVi: 'Giải mã từng tấm bản đồ để mở 10 rương kho báu lấp lánh!',
    accentColor: '#D97706',
    bgSoft: '#FFFBEB',
    borderColor: '#FDE68A',
    rulesVi: [
      'Trên đảo có 10 rương báu tương ứng 10 thử thách tiếng Anh.',
      'Trả lời đúng mở rương nhận Ngọc Kho Báu và tiến tới ô tiếp theo.',
      'Có sẵn La Bàn Gợi Ý (50/50) giúp loại bỏ 2 phương án sai mỗi ván.',
    ],
    instructionsVi: 'Đọc manh mối trên bản đồ và chọn chìa khóa đáp án mở rương báu.',
    objectiveVi: 'Mở được ít nhất 7/10 rương báu trên đảo!',
    controlsVi: 'Chuột / Chạm màn hình / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
  {
    id: 'space-adventure',
    titleEn: 'Space Adventure',
    titleVi: 'Phi Thuyền Vượt Ngân Hà',
    taglineVi: 'Nạp năng lượng ánh sáng đưa tàu vũ trụ bay qua 10 hành tinh!',
    accentColor: '#7C3AED',
    bgSoft: '#F5F3FF',
    borderColor: '#DDD6FE',
    rulesVi: [
      'Mỗi câu trả lời đúng nạp năng lượng giúp phi thuyền nhảy sang hành tinh tiếp theo.',
      'Combo liên tiếp kích hoạt Khiên Năng Lượng và điểm thưởng thiên hà.',
      'Trả lời sai chỉ làm hao nhẹ lá chắn, em xem giải thích rồi tiếp tục bay.',
    ],
    instructionsVi: 'Chọn tín hiệu tiếng Anh chính xác để mở cổng dịch chuyển hành tinh.',
    objectiveVi: 'Chạm tới Hành tinh Tri Thức số 10 với tối thiểu 7 câu đúng!',
    controlsVi: 'Chuột / Chạm màn hình / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
  {
    id: 'word-puzzle',
    titleEn: 'Word Puzzle',
    titleVi: 'Giải Mã Ô Chữ Tiếng Anh',
    taglineVi: 'Sắp xếp các viên gạch chữ cái thành từ vựng lớp 4 chuẩn xác!',
    accentColor: '#10B981',
    bgSoft: '#ECFDF5',
    borderColor: '#A7F3D0',
    rulesVi: [
      'Quan sát nghĩa tiếng Việt, gợi ý hoặc bấm Loa nghe phát âm của từ.',
      'Chạm vào từng viên gạch chữ cái (hoặc gõ phím A–Z) để ghép thành từ đúng.',
      'Có nút Gợi ý chữ cái và nút Chuyển câu tiếp theo kể cả khi trả lời sai.',
    ],
    instructionsVi: 'Ghép đầy đủ chữ cái theo đúng thứ tự, sau đó bấm Kiểm tra.',
    objectiveVi: 'Giải mã thành công tối thiểu 6/8 từ vựng!',
    controlsVi: 'Chuột / Chạm ô chữ / Bàn phím A–Z, Backspace, Enter',
    defaultRounds: 8,
    supportsSkillFilter: false,
    engineType: 'word-puzzle',
  },
  {
    id: 'golden-bell',
    titleEn: 'Golden Bell',
    titleVi: 'Rung Chuông Vàng',
    taglineVi: 'Chinh phục 10 nấc thang trí tuệ để rung vang Chuông Vàng!',
    accentColor: '#EAB308',
    bgSoft: '#FEFCE8',
    borderColor: '#FEF08A',
    rulesVi: [
      'Gồm 10 bậc thang câu hỏi từ dễ đến khó theo chương trình Tiếng Anh 4.',
      'Em có 2 lần trợ giúp 50/50 (loại bớt 2 đáp án sai) khi gặp câu hóc búa.',
      'Trả lời sai không bị loại khỏi sàn đấu — em vẫn xem giải thích và đi hết 10 bậc.',
    ],
    instructionsVi: 'Suy nghĩ thật kỹ và chọn đáp án đúng để thắp sáng từng nấc chuông vàng.',
    objectiveVi: 'Đạt từ 7/10 bậc sáng trở lên để Rung Chuông Vàng chiến thắng!',
    controlsVi: 'Chuột / Chạm màn hình / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
  {
    id: 'memory-cards',
    titleEn: 'Memory Cards',
    titleVi: 'Lật Thẻ Ghi Nhớ Từ Vựng',
    taglineVi: 'Lật tìm các cặp thẻ Tiếng Anh ↔ Tiếng Việt chuẩn SGK lớp 4!',
    accentColor: '#EC4899',
    bgSoft: '#FDF2F8',
    borderColor: '#FBCFE8',
    rulesVi: [
      'Lật 2 thẻ mỗi lượt để ghép đúng từ tiếng Anh với nghĩa tiếng Việt tương ứng.',
      'Ghép đúng sẽ nghe phát âm chuẩn và cộng điểm Combo.',
      'Độ khó Level 1 (6 cặp), Level 2 (8 cặp), Level 3 (10 cặp).',
    ],
    instructionsVi: 'Ghi nhớ vị trí các thẻ chữ và nghĩa để ghép hết bàn cờ với ít lượt nhất.',
    objectiveVi: 'Ghép đúng toàn bộ các cặp thẻ từ vựng trên bàn!',
    controlsVi: 'Chuột / Chạm màn hình',
    defaultRounds: 8,
    supportsSkillFilter: false,
    engineType: 'memory-cards',
  },
  {
    id: 'balloon-pop',
    titleEn: 'Balloon Pop',
    titleVi: 'Bắn Bóng Bay Đáp Án',
    taglineVi: 'Chạm nổ quả bóng bay mang đáp án đúng đang lơ lửng trên bầu trời!',
    accentColor: '#06B6D4',
    bgSoft: '#ECFEFF',
    borderColor: '#A5F3FC',
    rulesVi: [
      '4 quả bóng bay sắc màu mang 4 đáp án khác nhau bay bồng bềnh trên màn hình.',
      'Chạm đúng quả bóng mang đáp án chuẩn để bắn nổ bóng và ghi điểm.',
      'Trả lời sai sẽ hiện đáp án đúng & lời giải để em học ngay trước khi sang câu mới.',
    ],
    instructionsVi: 'Đọc câu hỏi ở bảng mây phía trên rồi chạm vào quả bóng bay đáp án đúng.',
    objectiveVi: 'Bắn trúng ít nhất 7/10 quả bóng đáp án chuẩn!',
    controlsVi: 'Chuột / Chạm bóng bay / Phím 1–4',
    defaultRounds: 10,
    supportsSkillFilter: true,
    engineType: 'arcade',
  },
];

export const BOSSES_CATALOG: BossMeta[] = [
  {
    id: 'word-monster',
    nameEn: 'Word Monster',
    nameVi: 'Quái Vật Từ Vựng',
    titleVi: 'Thủ lĩnh Từ vựng & Đánh vần',
    arenaNameVi: 'Khu Rừng Chữ Cái',
    accentColor: '#10B981',
    secondaryColor: '#047857',
    hp: 100,
    questionCount: 10,
    skillsVi: 'Ghép chữ cái, điền chữ còn thiếu & từ vựng Unit 1–10',
    rulesVi: [
      'Thủ lĩnh có 100 HP — mỗi câu trả lời đúng gây sát thương mạnh lên Quái Vật Từ Vựng.',
      'Chuỗi đúng liên tiếp kích hoạt đòn Siêu Tấn Công giúp trừ thêm HP.',
      'Trả lời sai vẫn được xem lời giải tiếng Việt và đánh tiếp câu kế tiếp!',
    ],
    instructionsVi: 'Giải các câu hỏi từ vựng, ghép chữ cái và chọn từ đúng để đánh bại Quái Vật Từ Vựng.',
    objectiveVi: 'Đưa HP của Quái Vật Từ Vựng xuống 0 (đúng tối thiểu 6/10 câu)!',
    rewardXp: 200,
    rewardGold: 80,
    rewardGems: 5,
    recommendedUnits: ['unit-1', 'unit-4', 'unit-5', 'unit-7'],
    battleTauntVi: 'Gừ gừ! Ta đã giấu hết các chữ cái tiếng Anh rồi, đố em ghép lại được đấy!',
    victoryLineVi: 'Ôi không! Vốn từ vựng của em quá siêu đẳng, ta chịu thua rồi!',
  },
  {
    id: 'clock-robot',
    nameEn: 'Clock Robot',
    nameVi: 'Robot Đồng Hồ',
    titleVi: 'Thủ lĩnh Thời gian (Unit 2)',
    arenaNameVi: 'Xưởng Cơ Khí Thời Gian',
    accentColor: '#0EA5E9',
    secondaryColor: '#0369A1',
    hp: 100,
    questionCount: 10,
    skillsVi: 'Đọc đồng hồ, kéo kim đồng hồ & hỏi giờ (Unit 2 – Thời gian & sinh hoạt)',
    rulesVi: [
      'Gồm các câu kéo kim đồng hồ tương tác, đọc giờ và thói quen hằng ngày.',
      'Mỗi câu trả lời đúng làm quá tải mạch điện của Robot Đồng Hồ.',
      'Trả lời sai vẫn xem hướng dẫn cách đọc giờ tiếng Anh và đi tiếp vòng sau.',
    ],
    instructionsVi: 'Kéo kim giờ/phút chính xác hoặc chọn câu trả lời đúng về giờ giấc.',
    objectiveVi: 'Tắt nguồn Robot Đồng Hồ bằng tối thiểu 6/10 câu trả lời đúng!',
    rewardXp: 200,
    rewardGold: 80,
    rewardGems: 5,
    recommendedUnits: ['unit-2', 'unit-3'],
    battleTauntVi: 'Tích tắc! Bíp bíp! Hệ thống giờ giấc đã bị đảo lộn, em có chỉnh lại nổi không?',
    victoryLineVi: 'Bíp... Đồng hồ đã chạy chuẩn xác 100%! Em đúng là Bậc Thầy Thời Gian!',
  },
  {
    id: 'sentence-dragon',
    nameEn: 'Sentence Dragon',
    nameVi: 'Rồng Sắp Xếp Câu',
    titleVi: 'Thủ lĩnh Cấu trúc câu & Dịch',
    arenaNameVi: 'Đỉnh Núi Mây Lửa',
    accentColor: '#F97316',
    secondaryColor: '#C2410C',
    hp: 100,
    questionCount: 10,
    skillsVi: 'Sắp xếp từ thành câu, dịch câu Anh–Việt & hoàn thành hội thoại',
    rulesVi: [
      'Rồng Sắp Xếp Câu đã xáo trộn trật tự các từ trong câu tiếng Anh lớp 4.',
      'Ghép đúng thứ tự từ hoặc dịch chuẩn để tung đòn phép lên Rồng Sắp Xếp Câu.',
      'Trả lời sai vẫn hiện câu mẫu hoàn chỉnh và cho phép tiếp tục chiến đấu.',
    ],
    instructionsVi: 'Chạm sắp xếp các thẻ từ đúng ngữ pháp hoặc hoàn thành câu giao tiếp.',
    objectiveVi: 'Khuất phục Rồng Sắp Xếp Câu với ít nhất 6/10 câu chuẩn xác!',
    rewardXp: 200,
    rewardGold: 80,
    rewardGems: 5,
    recommendedUnits: ['unit-3', 'unit-6', 'unit-8', 'unit-9'],
    battleTauntVi: 'Khà khà! Ta đã thổi tung các từ ngữ khắp nơi, hãy sắp xếp lại nếu em đủ bản lĩnh!',
    victoryLineVi: 'Tuyệt vời! Câu cú của em mạch lạc như một nhà vô địch thực thụ!',
  },
  {
    id: 'grammar-giant',
    nameEn: 'Grammar Giant',
    nameVi: 'Người Khổng Lồ Ngữ Pháp',
    titleVi: 'Thủ lĩnh Ngữ pháp & Sửa lỗi',
    arenaNameVi: 'Pháo Đài Quy Tắc',
    accentColor: '#8B5CF6',
    secondaryColor: '#5B21B6',
    hp: 120,
    questionCount: 12,
    skillsVi: 'Tìm và sửa lỗi sai, chia từ, thì was/were, can/can’t, in/on/at',
    rulesVi: [
      'Người Khổng Lồ Ngữ Pháp có 120 HP và thử thách 12 câu ngữ pháp trọng tâm HK1.',
      'Bao gồm dạng Tìm và sửa lỗi sai, Điền chỗ trống và Trắc nghiệm ngữ pháp.',
      'Trả lời sai luôn giải thích quy tắc ngữ pháp tiếng Việt ngay lập tức.',
    ],
    instructionsVi: 'Soi thật kỹ chủ ngữ, động từ và giới từ để hạ giáp của Người Khổng Lồ Ngữ Pháp.',
    objectiveVi: 'Đánh bại Người Khổng Lồ Ngữ Pháp với tối thiểu 7/12 câu trả lời đúng!',
    rewardXp: 200,
    rewardGold: 90,
    rewardGems: 6,
    recommendedUnits: ['unit-6', 'unit-7', 'unit-9', 'unit-10'],
    battleTauntVi: 'Ầm ầm! Chỉ những ai nắm chắc was/were, can và giới từ mới qua được cổng ta!',
    victoryLineVi: 'Thật đáng nể! Kiến thức ngữ pháp lớp 4 của em vững như bàn thạch!',
  },
  {
    id: 'reading-wizard',
    nameEn: 'Reading Wizard',
    nameVi: 'Phù Thủy Đọc Hiểu',
    titleVi: 'Thủ lĩnh Đọc hiểu & Đúng/Sai',
    arenaNameVi: 'Thư Viện Phép Thuật',
    accentColor: '#EC4899',
    secondaryColor: '#BE185D',
    hp: 100,
    questionCount: 10,
    skillsVi: 'Đọc đoạn văn ngắn, chọn Đúng/Sai và trả lời câu hỏi đọc hiểu',
    rulesVi: [
      'Các câu hỏi được giữ nguyên theo từng đoạn văn mạch lạc không bị xáo trộn.',
      'Đọc kỹ thông tin trong đoạn văn để phá giải bùa chú của Phù Thủy Đọc Hiểu.',
      'Trả lời sai vẫn hiện dẫn chứng tiếng Việt từ bài đọc và chuyển tiếp nhẹ nhàng.',
    ],
    instructionsVi: 'Đọc đoạn văn hiển thị phía trên, đối chiếu chi tiết và chọn đáp án đúng.',
    objectiveVi: 'Phá giải toàn bộ phép thuật của Phù Thủy Đọc Hiểu với tối thiểu 6/10 câu đúng!',
    rewardXp: 200,
    rewardGold: 90,
    rewardGems: 6,
    recommendedUnits: ['unit-1', 'unit-5', 'unit-8', 'unit-10'],
    battleTauntVi: 'Hô biến! Bí mật đều nằm trong từng dòng chữ — em có đọc ra được không?',
    victoryLineVi: 'Xuất sắc! Đôi mắt tinh tường của em đã đọc thấu mọi trang sách phép thuật!',
  },
  {
    id: 'final-boss',
    nameEn: 'Sky Kingdom Final Boss',
    nameVi: 'Đại Thủ Lĩnh Đảo Bay',
    titleVi: 'Trùm Cuối Tổng Hợp HK1 (Unit 1–10)',
    arenaNameVi: 'Đỉnh Cao Đảo Tri Thức',
    accentColor: '#F59E0B',
    secondaryColor: '#B45309',
    hp: 150,
    questionCount: 15,
    skillsVi: 'Tổng hợp toàn bộ Unit 1–10: Từ vựng, Giờ giấc, Ghép câu, Sửa lỗi, Đọc hiểu & Nghe',
    rulesVi: [
      'Thử thách tối thượng gồm 15 câu đa dạng kỹ năng trải đều từ Unit 1 đến Unit 10.',
      'Đánh bại Đại Thủ Lĩnh Đảo Bay nhận phần thưởng lớn +200 XP & +10 Ngọc!',
      'Không bao giờ bắt làm lại từ đầu khi sai — hãy tự tin chinh phục trọn vẹn 15 câu!',
    ],
    instructionsVi: 'Vận dụng toàn bộ kiến thức Tiếng Anh 4 Global Success HK1 để hạ gục Đại Thủ Lĩnh Đảo Bay!',
    objectiveVi: 'Đạt ít nhất 9/15 câu trả lời đúng để lên ngôi Huyền Thoại Đảo Bay!',
    rewardXp: 200,
    rewardGold: 120,
    rewardGems: 10,
    recommendedUnits: ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'unit-5', 'unit-6', 'unit-7', 'unit-8', 'unit-9', 'unit-10'],
    battleTauntVi: 'Chào mừng Chiến Binh! Hãy chứng minh em đã làm chủ trọn vẹn 10 hòn đảo Tiếng Anh 4!',
    victoryLineVi: 'VINH QUANG! Em đã chính thức chinh phục toàn bộ Học kỳ 1 Tiếng Anh 4 Global Success!',
  },
];

export function getBossForUnit(unitId: string): BossId {
  switch (unitId) {
    case 'unit-2':
      return 'clock-robot';
    case 'unit-1':
    case 'unit-4':
    case 'unit-5':
      return 'word-monster';
    case 'unit-3':
    case 'unit-8':
      return 'sentence-dragon';
    case 'unit-6':
    case 'unit-7':
    case 'unit-9':
      return 'grammar-giant';
    case 'unit-10':
      return 'reading-wizard';
    default:
      return 'final-boss';
  }
}

export function getAllSharedApprovedQuestions(): QuestionItem[] {
  return [...APPROVED_OFFICIAL_QUESTIONS, ...APPROVED_EXTENDED_QUESTIONS];
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function matchesSkillCategory(q: QuestionItem, skill: GameSkillFilter): boolean {
  if (skill === 'all') return true;
  const s = (q.skillId || '').toLowerCase();
  const gp = (q.grammarPoint || '').toLowerCase();
  switch (skill) {
    case 'vocabulary':
      return (
        s.includes('vocab') ||
        s.includes('spell') ||
        q.questionType === 'LetterReorder' ||
        q.questionType === 'FillMissingLetters' ||
        q.questionType === 'WordBankCompletion' ||
        q.vocabularyTags.length >= 2
      );
    case 'grammar':
      return (
        s.includes('grammar') ||
        q.questionType === 'ErrorCorrection' ||
        q.questionType === 'WordForm' ||
        q.questionType === 'FillBlank' ||
        q.questionType === 'MultipleBlanks' ||
        q.questionType === 'WordReorder'
      );
    case 'reading':
      return (
        s.includes('read') ||
        q.questionType === 'ReadingComprehension' ||
        q.questionType === 'ReadingTrueFalse' ||
        Boolean(q.passageId)
      );
    case 'listening':
      return (
        s.includes('listen') ||
        q.questionType === 'ListeningChoice' ||
        q.questionType === 'ListeningDictation' ||
        Boolean(q.audioScript)
      );
    case 'time':
      return (
        q.unitId === 'unit-2' ||
        q.questionType === 'ClockReading' ||
        q.questionType === 'ClockSetting' ||
        gp.includes('time') ||
        gp.includes('giờ')
      );
    case 'spelling':
      return (
        q.questionType === 'LetterReorder' ||
        q.questionType === 'FillMissingLetters' ||
        s.includes('spell')
      );
    default:
      return true;
  }
}

function filterSharedPool(filter: GameFilterConfig): QuestionItem[] {
  const all = getAllSharedApprovedQuestions();
  return all.filter((q) => {
    if (filter.unitId !== 'all' && q.unitId !== filter.unitId) return false;
    if (filter.difficulty !== 'all' && q.difficulty !== filter.difficulty) return false;
    if (!matchesSkillCategory(q, filter.skill)) return false;
    return true;
  });
}

const DISTRACTOR_FALLBACK_WORDS = [
  'Vietnam',
  'Monday',
  'Friday',
  'football',
  'swimming',
  'maths',
  'English',
  'music',
  'school',
  'beach',
  'mountains',
  'summer',
  'birthday',
  'juice',
  'chips',
  'library',
  'playground',
  'was',
  'were',
  'can',
  'can’t',
  'in',
  'on',
  'at',
  'six thirty',
  'seven fifteen',
  'eight o’clock',
];

function buildDistractorsForAnswer(correctText: string, unitId: string): string[] {
  const cleanCorrect = correctText.trim().toLowerCase();
  const unitObj = UNITS_DATA.find((u) => u.id === unitId);
  const unitWords = unitObj ? unitObj.vocabulary.map((v) => v.word) : [];
  const allUnitWords = UNITS_DATA.flatMap((u) => u.vocabulary.map((v) => v.word));
  const pool = [...unitWords, ...DISTRACTOR_FALLBACK_WORDS, ...allUnitWords];

  const unique: string[] = [];
  const seen = new Set<string>([cleanCorrect]);
  for (const candidate of shuffleArray(pool)) {
    const trimmed = candidate.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    // Prefer distractors roughly similar in length
    if (Math.abs(trimmed.length - correctText.length) > 14 && unique.length >= 2) continue;
    seen.add(key);
    unique.push(trimmed);
    if (unique.length >= 3) break;
  }
  return unique.slice(0, 3);
}

/**
 * Converts a real QuestionItem from the shared Question Bank into a fast 4-option ArcadeRound
 * while preserving `sourceQuestion` so XP, Achievements & Mistake Notebook stay 100% authentic.
 */
export function toArcadeChoiceRound(q: QuestionItem): ArcadeRound | null {
  // 1. Native multiple choice / listening choice / reading comprehension with options
  if (q.options && q.options.length >= 2 && q.correctOptionIds && q.correctOptionIds.length >= 1) {
    const correctSet = new Set(q.correctOptionIds);
    const shuffledOpts = shuffleArray(q.options);
    const labels = ['A', 'B', 'C', 'D'];
    const options: ArcadeChoiceOption[] = shuffledOpts.slice(0, 4).map((opt, idx) => ({
      id: opt.id,
      label: labels[idx] || String(idx + 1),
      text: opt.text,
      isCorrect: correctSet.has(opt.id),
    }));
    if (!options.some((o) => o.isCorrect)) return null;
    const correctDisplay = options
      .filter((o) => o.isCorrect)
      .map((o) => o.text)
      .join(' / ');

    return {
      id: `arcade-${q.id}`,
      sourceQuestion: q,
      prompt: q.questionText,
      instruction: q.instruction,
      passageId: q.passageId,
      audioScript: q.audioScript,
      options,
      correctAnswerDisplay: correctDisplay,
      explanationVi: q.explanationVi,
      unitId: q.unitId,
      difficulty: q.difficulty,
    };
  }

  // 2. True/False or ReadingTrueFalse
  if (q.questionType === 'TrueFalse' || q.questionType === 'ReadingTrueFalse') {
    const accepted = (q.acceptedAnswers?.[0] || q.correctOptionIds?.[0] || 'true').toLowerCase();
    const isTrue = accepted === 'true' || accepted === 't' || accepted === 'yes';
    return {
      id: `arcade-${q.id}`,
      sourceQuestion: q,
      prompt: q.questionText,
      instruction: q.instruction,
      passageId: q.passageId,
      audioScript: q.audioScript,
      options: [
        { id: 'true', label: 'A', text: 'True (Đúng)', isCorrect: isTrue },
        { id: 'false', label: 'B', text: 'False (Sai)', isCorrect: !isTrue },
      ],
      correctAnswerDisplay: isTrue ? 'True (Đúng)' : 'False (Sai)',
      explanationVi: q.explanationVi,
      unitId: q.unitId,
      difficulty: q.difficulty,
    };
  }

  // 3. Single short accepted answer (FillBlank, WordForm, ClockReading, LetterReorder, FillMissingLetters)
  const answer = q.acceptedAnswers?.[0]?.trim();
  if (
    answer &&
    answer.length <= 32 &&
    (q.questionType === 'FillBlank' ||
      q.questionType === 'WordForm' ||
      q.questionType === 'ClockReading' ||
      q.questionType === 'LetterReorder' ||
      q.questionType === 'FillMissingLetters')
  ) {
    const distractors = buildDistractorsForAnswer(answer, q.unitId);
    if (distractors.length >= 3) {
      const raw = shuffleArray([
        { id: 'correct', text: answer, isCorrect: true },
        ...distractors.map((d, i) => ({ id: `dist-${i}`, text: d, isCorrect: false })),
      ]);
      const labels = ['A', 'B', 'C', 'D'];
      const prompt =
        q.questionType === 'ClockReading' && q.clockData
          ? `${q.questionText} (${q.clockData.hour}:${String(q.clockData.minute).padStart(2, '0')})`
          : q.questionText;

      return {
        id: `arcade-${q.id}`,
        sourceQuestion: q,
        prompt,
        instruction: q.instruction,
        passageId: q.passageId,
        audioScript: q.audioScript,
        options: raw.map((r, idx) => ({ ...r, label: labels[idx] })),
        correctAnswerDisplay: answer,
        explanationVi: q.explanationVi,
        unitId: q.unitId,
        difficulty: q.difficulty,
      };
    }
  }

  return null;
}

export function countMatchingPool(filter: GameFilterConfig, gameId: MiniGameId): number {
  if (gameId === 'memory-cards') {
    const units =
      filter.unitId === 'all' ? UNITS_DATA : UNITS_DATA.filter((u) => u.id === filter.unitId);
    return units.reduce((sum, u) => sum + u.vocabulary.length, 0);
  }
  if (gameId === 'word-puzzle') {
    const rounds = buildWordPuzzleRounds(filter, 50);
    return rounds.length;
  }
  const filtered = filterSharedPool(filter);
  const arcade = filtered.map(toArcadeChoiceRound).filter(Boolean);
  return arcade.length;
}

export function buildArcadeRounds(filter: GameFilterConfig, count = 10): ArcadeRound[] {
  let candidates = filterSharedPool(filter)
    .map(toArcadeChoiceRound)
    .filter((r): r is ArcadeRound => r !== null);

  // If filter is very narrow, smoothly relax difficulty first, then skill, keeping selected unit
  if (candidates.length < count && filter.difficulty !== 'all') {
    const relaxed = filterSharedPool({ ...filter, difficulty: 'all' })
      .map(toArcadeChoiceRound)
      .filter((r): r is ArcadeRound => r !== null);
    const seen = new Set(candidates.map((c) => c.sourceQuestion.id));
    for (const r of relaxed) {
      if (!seen.has(r.sourceQuestion.id)) {
        candidates.push(r);
        seen.add(r.sourceQuestion.id);
      }
    }
  }

  if (candidates.length < count && filter.skill !== 'all') {
    const relaxed = filterSharedPool({ unitId: filter.unitId, skill: 'all', difficulty: 'all' })
      .map(toArcadeChoiceRound)
      .filter((r): r is ArcadeRound => r !== null);
    const seen = new Set(candidates.map((c) => c.sourceQuestion.id));
    for (const r of relaxed) {
      if (!seen.has(r.sourceQuestion.id)) {
        candidates.push(r);
        seen.add(r.sourceQuestion.id);
      }
    }
  }

  if (candidates.length < count) {
    const fallbackAll = getAllSharedApprovedQuestions()
      .map(toArcadeChoiceRound)
      .filter((r): r is ArcadeRound => r !== null);
    const seen = new Set(candidates.map((c) => c.sourceQuestion.id));
    for (const r of shuffleArray(fallbackAll)) {
      if (!seen.has(r.sourceQuestion.id)) {
        candidates.push(r);
        seen.add(r.sourceQuestion.id);
      }
      if (candidates.length >= count) break;
    }
  }

  // Prefer non-passage items slightly for snappy arcade pacing unless reading filter is chosen
  const preferred =
    filter.skill === 'reading'
      ? candidates
      : [
          ...shuffleArray(candidates.filter((c) => !c.passageId)),
          ...shuffleArray(candidates.filter((c) => Boolean(c.passageId))),
        ];

  return preferred.slice(0, count);
}

function scrambleWordLetters(word: string): string[] {
  const letters = word.replace(/\s+/g, '').toUpperCase().split('');
  if (letters.length <= 2) return letters;
  let shuffled = shuffleArray(letters);
  let tries = 0;
  while (shuffled.join('') === letters.join('') && tries < 6) {
    shuffled = shuffleArray(letters);
    tries += 1;
  }
  return shuffled;
}

function extractSafeVietnameseMeaning(
  explanationVi: string,
  rawAnswer: string,
  cleanAnswer: string
): string {
  const firstSentence = (explanationVi || '').split('.')[0].trim();
  const escapedRaw = rawAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedClean = cleanAnswer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const stripAnswer = (str: string) =>
    str
      .replace(new RegExp(`\\b${escapedRaw}\\b`, 'gi'), '')
      .replace(new RegExp(`\\b${escapedClean}\\b`, 'gi'), '')
      .replace(/\s+/g, ' ')
      .trim();

  // Pattern 1: "England (nước Anh)" -> "Nước Anh"
  const parenMatch = firstSentence.match(/\(([^)]+)\)/);
  if (parenMatch && parenMatch[1]) {
    const inside = stripAnswer(parenMatch[1]);
    if (inside.length >= 2) {
      return inside.charAt(0).toUpperCase() + inside.slice(1);
    }
  }

  // Pattern 2: "get up — thức dậy" or "get up - thức dậy" -> "Thức dậy"
  const dashSplit = firstSentence.split(/\s*[—–:-]\s*/);
  if (dashSplit.length >= 2) {
    const rhs = stripAnswer(dashSplit.slice(1).join(' - '));
    if (rhs.length >= 2) {
      return rhs.charAt(0).toUpperCase() + rhs.slice(1);
    }
  }

  // Pattern 3: Remove answer words from firstSentence; if nothing meaningful remains, use neutral prompt
  const cleaned = stripAnswer(firstSentence).replace(/^[,.;:\-–—\s]+|[,.;:\-–—\s]+$/g, '');
  if (cleaned.length >= 3 && !cleaned.toLowerCase().includes(cleanAnswer.toLowerCase())) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return 'Sắp xếp các chữ cái thành từ tiếng Anh đúng';
}

export function buildWordPuzzleRounds(filter: GameFilterConfig, count = 8): WordPuzzleRound[] {
  const rounds: WordPuzzleRound[] = [];
  const usedWords = new Set<string>();

  // 1. Pull real spelling/letter-reorder questions from shared Question Bank first
  const spellingQs = getAllSharedApprovedQuestions().filter((q) => {
    if (filter.unitId !== 'all' && q.unitId !== filter.unitId) return false;
    if (filter.difficulty !== 'all' && q.difficulty !== filter.difficulty) return false;
    return (
      (q.questionType === 'LetterReorder' || q.questionType === 'FillMissingLetters') &&
      Boolean(q.acceptedAnswers?.[0])
    );
  });

  for (const q of shuffleArray(spellingQs)) {
    const rawWord = (q.acceptedAnswers?.[0] || '').trim();
    const clean = rawWord.replace(/[^a-zA-Z]/g, '');
    if (clean.length < 3 || clean.length > 12) continue;
    const key = clean.toLowerCase();
    if (usedWords.has(key)) continue;
    usedWords.add(key);

    const safeMeaning = extractSafeVietnameseMeaning(q.explanationVi, rawWord, clean);
    const rawHint = q.questionText || '';
    const hintLeaks =
      rawHint.toLowerCase().includes(clean.toLowerCase()) ||
      (rawWord.length >= 3 && rawHint.toLowerCase().includes(rawWord.toLowerCase()));

    rounds.push({
      id: `wp-q-${q.id}`,
      word: clean.toUpperCase(),
      meaningVi: safeMeaning,
      hintVi: hintLeaks ? `Từ vựng gồm ${clean.length} chữ cái` : rawHint,
      scrambledLetters: scrambleWordLetters(clean),
      unitId: q.unitId,
      difficulty: q.difficulty,
      sourceQuestion: q,
    });
  }

  // 2. Enrich with real Global Success Grade 4 vocabulary from UNITS_DATA
  const targetUnits =
    filter.unitId === 'all' ? UNITS_DATA : UNITS_DATA.filter((u) => u.id === filter.unitId);

  const vocabPool: Array<{ vocab: VocabItem; unitId: string }> = [];
  for (const u of targetUnits) {
    for (const v of u.vocabulary) {
      vocabPool.push({ vocab: v, unitId: u.id });
    }
  }

  for (const entry of shuffleArray(vocabPool)) {
    const singleWord = entry.vocab.word.trim();
    if (singleWord.includes(' ')) continue;
    const clean = singleWord.replace(/[^a-zA-Z]/g, '');
    if (clean.length < 3 || clean.length > 12) continue;
    const inferredDiff: DifficultyLevel = clean.length <= 5 ? 1 : clean.length <= 7 ? 2 : 3;
    if (filter.difficulty !== 'all' && inferredDiff !== filter.difficulty) continue;
    const key = clean.toLowerCase();
    if (usedWords.has(key)) continue;
    usedWords.add(key);

    rounds.push({
      id: `wp-v-${entry.unitId}-${key}`,
      word: clean.toUpperCase(),
      meaningVi: entry.vocab.meaningVi,
      hintVi: `Từ loại / Chủ đề: ${entry.vocab.category}`,
      scrambledLetters: scrambleWordLetters(clean),
      unitId: entry.unitId,
      difficulty: inferredDiff,
      ipa: entry.vocab.ipa,
      example: entry.vocab.example,
    });
  }

  // Fallback if narrow filter yields fewer than `count`
  if (rounds.length < count) {
    for (const u of shuffleArray(UNITS_DATA)) {
      for (const v of shuffleArray(u.vocabulary)) {
        if (v.word.includes(' ')) continue;
        const clean = v.word.replace(/[^a-zA-Z]/g, '');
        const key = clean.toLowerCase();
        if (clean.length < 3 || clean.length > 12 || usedWords.has(key)) continue;
        usedWords.add(key);
        rounds.push({
          id: `wp-fb-${u.id}-${key}`,
          word: clean.toUpperCase(),
          meaningVi: v.meaningVi,
          hintVi: `Từ vựng ${u.title}`,
          scrambledLetters: scrambleWordLetters(clean),
          unitId: u.id,
          difficulty: clean.length <= 5 ? 1 : clean.length <= 7 ? 2 : 3,
          ipa: v.ipa,
          example: v.example,
        });
        if (rounds.length >= count) break;
      }
      if (rounds.length >= count) break;
    }
  }

  return rounds.slice(0, count);
}

export function buildMemoryCardPairs(
  unitId: string,
  difficulty: 'all' | DifficultyLevel
): MemoryCardPair[] {
  const pairCount = difficulty === 1 ? 6 : difficulty === 3 ? 10 : 8;
  const targetUnits =
    unitId === 'all' ? UNITS_DATA : UNITS_DATA.filter((u) => u.id === unitId);

  const pairs: MemoryCardPair[] = [];
  const seenWords = new Set<string>();

  const collectFromUnits = (units: typeof UNITS_DATA) => {
    for (const u of shuffleArray(units)) {
      for (const v of shuffleArray(u.vocabulary)) {
        const key = v.word.trim().toLowerCase();
        if (seenWords.has(key)) continue;
        seenWords.add(key);
        pairs.push({
          pairId: `mem-${u.id}-${key.replace(/\s+/g, '-')}`,
          word: v.word,
          meaningVi: v.meaningVi,
          ipa: v.ipa,
          unitId: u.id,
          unitNumber: u.number,
        });
        if (pairs.length >= pairCount) return;
      }
    }
  };

  collectFromUnits(targetUnits);
  if (pairs.length < pairCount) {
    collectFromUnits(UNITS_DATA);
  }

  return pairs.slice(0, pairCount);
}

/**
 * Selects real multi-type QuestionItems for each of the 6 Bosses.
 * Uses authentic QuestionRenderer types (ClockSetting, WordReorder, ErrorCorrection, ReadingComprehension, etc.)
 * rather than flattening everything to MCQ!
 */
export function buildBossQuestions(
  bossId: BossId,
  unitFilter: string,
  difficultyFilter: 'all' | DifficultyLevel
): QuestionItem[] {
  const boss = BOSSES_CATALOG.find((b) => b.id === bossId) || BOSSES_CATALOG[0];
  const all = getAllSharedApprovedQuestions().filter((q) => {
    // Exclude complex multi-picture boards that need huge full-page screens
    if (q.questionType === 'ImageNumbering' || q.questionType === 'ImageCompletion') return false;
    return true;
  });

  const applyUserFilters = (list: QuestionItem[]) =>
    list.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });

  const matchesBossTheme = (q: QuestionItem): boolean => {
    switch (bossId) {
      case 'word-monster':
        return (
          q.questionType === 'LetterReorder' ||
          q.questionType === 'FillMissingLetters' ||
          q.questionType === 'WordBankCompletion' ||
          q.skillId.toLowerCase().includes('vocab') ||
          q.skillId.toLowerCase().includes('spell')
        );
      case 'clock-robot':
        return (
          q.questionType === 'ClockSetting' ||
          q.questionType === 'ClockReading' ||
          q.unitId === 'unit-2'
        );
      case 'sentence-dragon':
        return (
          q.questionType === 'WordReorder' ||
          q.questionType === 'Translation' ||
          q.questionType === 'Matching'
        );
      case 'grammar-giant':
        return (
          q.questionType === 'ErrorCorrection' ||
          q.questionType === 'FillBlank' ||
          q.questionType === 'MultipleBlanks' ||
          q.questionType === 'WordForm' ||
          q.skillId.toLowerCase().includes('grammar')
        );
      case 'reading-wizard':
        return (
          q.questionType === 'ReadingComprehension' ||
          q.questionType === 'ReadingTrueFalse' ||
          Boolean(q.passageId)
        );
      case 'final-boss':
      default:
        return true;
    }
  };

  // Special handling for Reading Wizard: keep passage groups intact
  if (bossId === 'reading-wizard') {
    let themed = applyUserFilters(all.filter(matchesBossTheme));
    if (themed.length < boss.questionCount) {
      themed = all.filter(matchesBossTheme);
    }
    const passageGroups = new Map<string, QuestionItem[]>();
    for (const q of themed) {
      const key = q.passageId || `single-${q.id}`;
      const arr = passageGroups.get(key) || [];
      arr.push(q);
      passageGroups.set(key, arr);
    }
    const groups = shuffleArray(Array.from(passageGroups.values()));
    return groups.flat().slice(0, boss.questionCount);
  }

  // Special handling for Final Boss: balanced spread across Units 1–10 & mixed types
  if (bossId === 'final-boss') {
    const filtered = applyUserFilters(all);
    const pool = filtered.length >= boss.questionCount ? filtered : all;
    const picked: QuestionItem[] = [];
    const usedIds = new Set<string>();

    // Pick 1 from each unit 1..10 first for true Semester 1 grand coverage
    for (const u of shuffleArray(UNITS_DATA)) {
      const unitQs = shuffleArray(
        pool.filter((q) => q.unitId === u.id && !q.passageId && !usedIds.has(q.id))
      );
      if (unitQs[0]) {
        picked.push(unitQs[0]);
        usedIds.add(unitQs[0].id);
      }
      if (picked.length >= boss.questionCount) break;
    }

    // Fill remainder with diverse interactive question types
    const remaining = shuffleArray(pool.filter((q) => !usedIds.has(q.id) && !q.passageId));
    for (const q of remaining) {
      picked.push(q);
      usedIds.add(q.id);
      if (picked.length >= boss.questionCount) break;
    }
    return picked.slice(0, boss.questionCount);
  }

  // Standard themed Bosses: prioritize exact theme + user filter, then gracefully backfill
  let selected = shuffleArray(applyUserFilters(all.filter(matchesBossTheme)));
  const seen = new Set(selected.map((q) => q.id));

  if (selected.length < boss.questionCount) {
    const themeRelaxed = shuffleArray(all.filter((q) => matchesBossTheme(q) && !seen.has(q.id)));
    for (const q of themeRelaxed) {
      selected.push(q);
      seen.add(q.id);
      if (selected.length >= boss.questionCount) break;
    }
  }

  if (selected.length < boss.questionCount) {
    const unitPool = shuffleArray(applyUserFilters(all).filter((q) => !seen.has(q.id)));
    for (const q of unitPool) {
      selected.push(q);
      seen.add(q.id);
      if (selected.length >= boss.questionCount) break;
    }
  }

  // Put interactive specialty types (ClockSetting, WordReorder, ErrorCorrection, LetterReorder) upfront
  const specialtyTypes = new Set([
    'ClockSetting',
    'ClockReading',
    'WordReorder',
    'ErrorCorrection',
    'LetterReorder',
    'FillMissingLetters',
    'WordForm',
  ]);
  selected = [
    ...selected.filter((q) => specialtyTypes.has(q.questionType)),
    ...selected.filter((q) => !specialtyTypes.has(q.questionType)),
  ];

  return selected.slice(0, boss.questionCount);
}
