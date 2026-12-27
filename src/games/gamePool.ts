import type {
  BossId,
  DifficultyLevel,
  MiniGameId,
  QuestionItem,
  VocabItem,
} from '../types/curriculum';
import { getLiveOfficialQuestions, getLiveExtendedQuestions } from '../data/questionLookup';
import { MOCK_EXAM_QUESTIONS } from '../data/mockExams';
import { OUTLINE_SUPPLEMENT_QUESTIONS } from '../data/outlineSupplementQuestions';
import { ALL_20_UNITS } from '../data/hk2Units';
import { GRADE_5_UNITS } from '../data/grade5Units';
import { questionOverlayStore } from '../services/questionOverlayStore';
import { getNormalizedQuestionPrompt } from '../question-engine/englishPromptNormalizer';

const ALL_MULTI_GRADE_UNITS = [...ALL_20_UNITS, ...GRADE_5_UNITS];

export type GameSkillFilter =
  | 'all'
  | 'vocabulary'
  | 'grammar'
  | 'reading'
  | 'listening'
  | 'time'
  | 'spelling';

export interface GameFilterConfig {
  unitId: string; // 'all' | 'unit-1' .. 'unit-20'
  skill: GameSkillFilter;
  difficulty: 'all' | DifficultyLevel;
  allowedUnitIds?: string[];
}

function isUnitAllowed(unitId: string, allowedUnitIds?: string[]): boolean {
  if (!allowedUnitIds) return true;
  return allowedUnitIds.includes(unitId);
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
  word: string; // Uppercase A-Z letters for slot matching & grading
  displayWord: string; // Original spelling with spaces/casing (e.g. "birthday cake", "Viet Nam")
  meaningVi: string;
  hintVi: string;
  scrambledLetters: string[];
  unitId: string;
  difficulty: DifficultyLevel;
  sourceQuestion?: QuestionItem;
  ipa?: string;
  example?: string;
  category?: string;
}

export interface MemoryCardPair {
  pairId: string;
  word: string;
  meaningVi: string;
  ipa?: string;
  category?: string;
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
    taglineVi: 'Sắp xếp các viên gạch chữ cái thành từ vựng chuẩn SGK Global Success!',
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
      'Gồm 10 bậc thang câu hỏi từ dễ đến khó theo chương trình Tiếng Anh Global Success.',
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
    taglineVi: 'Lật tìm các cặp thẻ Tiếng Anh ↔ Tiếng Việt chuẩn SGK Global Success!',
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
    skillsVi: 'Ghép chữ cái, điền chữ còn thiếu & từ vựng Unit 1–20',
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
    recommendedUnits: ['unit-1', 'unit-4', 'unit-5', 'unit-7', 'unit-11', 'unit-12', 'unit-13', 'unit-19'],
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
    recommendedUnits: ['unit-2', 'unit-3', 'unit-14', 'unit-15'],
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
      'Rồng Sắp Xếp Câu đã xáo trộn trật tự các từ trong câu tiếng Anh.',
      'Ghép đúng thứ tự từ hoặc dịch chuẩn để tung đòn phép lên Rồng Sắp Xếp Câu.',
      'Trả lời sai vẫn hiện câu mẫu hoàn chỉnh và cho phép tiếp tục chiến đấu.',
    ],
    instructionsVi: 'Chạm sắp xếp các thẻ từ đúng ngữ pháp hoặc hoàn thành câu giao tiếp.',
    objectiveVi: 'Khuất phục Rồng Sắp Xếp Câu với ít nhất 6/10 câu chuẩn xác!',
    rewardXp: 200,
    rewardGold: 80,
    rewardGems: 5,
    recommendedUnits: ['unit-3', 'unit-6', 'unit-8', 'unit-9', 'unit-14', 'unit-16', 'unit-17', 'unit-20'],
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
      'Người Khổng Lồ Ngữ Pháp có 120 HP và thử thách 12 câu ngữ pháp trọng tâm Học kỳ I & II.',
      'Bao gồm dạng Tìm và sửa lỗi sai, Điền chỗ trống và Trắc nghiệm ngữ pháp.',
      'Trả lời sai luôn giải thích quy tắc ngữ pháp tiếng Việt ngay lập tức.',
    ],
    instructionsVi: 'Soi thật kỹ chủ ngữ, động từ và giới từ để hạ giáp của Người Khổng Lồ Ngữ Pháp.',
    objectiveVi: 'Đánh bại Người Khổng Lồ Ngữ Pháp với tối thiểu 7/12 câu trả lời đúng!',
    rewardXp: 200,
    rewardGold: 90,
    rewardGems: 6,
    recommendedUnits: ['unit-6', 'unit-7', 'unit-9', 'unit-10', 'unit-12', 'unit-16', 'unit-18', 'unit-20'],
    battleTauntVi: 'Ầm ầm! Chỉ những ai nắm chắc was/were, can và giới từ mới qua được cổng ta!',
    victoryLineVi: 'Thật đáng nể! Kiến thức ngữ pháp tiếng Anh của em vững như bàn thạch!',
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
    recommendedUnits: ['unit-1', 'unit-5', 'unit-8', 'unit-10', 'unit-11', 'unit-15', 'unit-18', 'unit-19', 'unit-20'],
    battleTauntVi: 'Hô biến! Bí mật đều nằm trong từng dòng chữ — em có đọc ra được không?',
    victoryLineVi: 'Xuất sắc! Đôi mắt tinh tường của em đã đọc thấu mọi trang sách phép thuật!',
  },
  {
    id: 'final-boss',
    nameEn: 'Sky Kingdom Final Boss',
    nameVi: 'Đại Thủ Lĩnh Đảo Bay',
    titleVi: 'Trùm Cuối Tổng Hợp (Unit 1–20)',
    arenaNameVi: 'Đỉnh Cao Đảo Tri Thức',
    accentColor: '#F59E0B',
    secondaryColor: '#B45309',
    hp: 150,
    questionCount: 15,
    skillsVi: 'Tổng hợp toàn bộ Unit 1–20: Từ vựng, Giờ giấc, Ghép câu, Sửa lỗi, Đọc hiểu & Nghe',
    rulesVi: [
      'Thử thách tối thượng gồm 15 câu đa dạng kỹ năng trải đều từ Unit 1 đến Unit 20.',
      'Đánh bại Đại Thủ Lĩnh Đảo Bay nhận phần thưởng lớn +200 XP & +10 Ngọc!',
      'Không bao giờ bắt làm lại từ đầu khi sai — hãy tự tin chinh phục trọn vẹn 15 câu!',
    ],
    instructionsVi: 'Vận dụng toàn bộ kiến thức Tiếng Anh 4 Global Success để hạ gục Đại Thủ Lĩnh Đảo Bay!',
    objectiveVi: 'Đạt ít nhất 9/15 câu trả lời đúng để lên ngôi Huyền Thoại Đảo Bay!',
    rewardXp: 200,
    rewardGold: 120,
    rewardGems: 10,
    recommendedUnits: [
      'unit-1',
      'unit-2',
      'unit-3',
      'unit-4',
      'unit-5',
      'unit-6',
      'unit-7',
      'unit-8',
      'unit-9',
      'unit-10',
      'unit-11',
      'unit-12',
      'unit-13',
      'unit-14',
      'unit-15',
      'unit-16',
      'unit-17',
      'unit-18',
      'unit-19',
      'unit-20',
    ],
    battleTauntVi: 'Chào mừng Chiến Binh! Hãy chứng minh em đã làm chủ trọn vẹn 20 Unit Tiếng Anh 4!',
    victoryLineVi: 'VINH QUANG! Em đã chính thức chinh phục thử thách Tiếng Anh 4 Global Success!',
  },
];

export function getBossForUnit(unitId: string): BossId {
  const normalizedUnit = unitId.replace(/^g5-/i, '');
  switch (normalizedUnit) {
    case 'unit-2':
      return 'clock-robot';
    case 'unit-1':
    case 'unit-4':
    case 'unit-5':
    case 'unit-11':
    case 'unit-13':
    case 'unit-19':
      return 'word-monster';
    case 'unit-3':
    case 'unit-8':
    case 'unit-14':
    case 'unit-17':
    case 'unit-20':
      return 'sentence-dragon';
    case 'unit-6':
    case 'unit-7':
    case 'unit-9':
    case 'unit-12':
    case 'unit-16':
    case 'unit-18':
      return 'grammar-giant';
    case 'unit-10':
    case 'unit-15':
      return 'reading-wizard';
    default:
      return 'final-boss';
  }
}

// Normalize Mock Exam listening items for standalone Game/Boss rounds:
// drop full-exam 5-question .wav `audioAsset` while preserving per-question `audioScript`
const GAME_READY_MOCK_EXAM_QUESTIONS: QuestionItem[] = MOCK_EXAM_QUESTIONS.map((q) => {
  if (q.audioAsset && q.audioScript) {
    const { audioAsset: _omitFullExamWav, ...standalone } = q;
    return standalone;
  }
  return q;
});

export function getAllSharedApprovedQuestions(): QuestionItem[] {
  const mockLive = questionOverlayStore.applyOverlayToList(GAME_READY_MOCK_EXAM_QUESTIONS);
  const supplementLive = questionOverlayStore.applyOverlayToList(OUTLINE_SUPPLEMENT_QUESTIONS);
  const merged = [
    ...getLiveOfficialQuestions(),
    ...mockLive,
    ...getLiveExtendedQuestions(),
    ...supplementLive,
  ];
  const seen = new Set<string>();
  return merged.filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return !questionOverlayStore.isHidden(q.id) && !questionOverlayStore.isDeleted(q.id);
  });
}

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface PoolHistoryEntry {
  recent: string[];
  last: string[];
}

const sessionPoolHistory = new Map<string, PoolHistoryEntry>();

/**
 * 3-tier non-repeating random selector:
 * 1) Never/least recently shown items first
 * 2) Older seen items (not from immediately previous round)
 * 3) Previous round items only if pool is smaller than needed
 * Also guarantees a different first item & non-identical order on consecutive replays.
 */
function pickNonRepeating<T>(
  pool: T[],
  count: number,
  getKey: (item: T) => string,
  bucketKey: string,
  recordHistory = true
): T[] {
  const targetCount = Math.min(count, pool.length);
  if (targetCount <= 0) return [];

  const history = sessionPoolHistory.get(bucketKey);
  const recentSet = new Set(history?.recent ?? []);
  const lastKeys = history?.last ?? [];
  const lastSet = new Set(lastKeys);
  const prevFirstKey = lastKeys[0] ?? null;

  const fresh = pool.filter((item) => !recentSet.has(getKey(item)));
  const older = pool.filter((item) => recentSet.has(getKey(item)) && !lastSet.has(getKey(item)));
  const fromLast = pool.filter((item) => lastSet.has(getKey(item)));

  const ordered = [...shuffleArray(fresh), ...shuffleArray(older), ...shuffleArray(fromLast)];
  const chosen = shuffleArray(ordered.slice(0, targetCount));

  if (chosen.length > 1 && prevFirstKey && getKey(chosen[0]) === prevFirstKey) {
    const swapIdx = 1 + randomInt(chosen.length - 1);
    [chosen[0], chosen[swapIdx]] = [chosen[swapIdx], chosen[0]];
  }

  if (
    chosen.length > 1 &&
    lastKeys.length === chosen.length &&
    chosen.every((item, idx) => getKey(item) === lastKeys[idx])
  ) {
    chosen.push(chosen.shift()!);
  }

  if (recordHistory) {
    const chosenKeys = chosen.map(getKey);
    const mergedRecent = [
      ...(history?.recent ?? []).filter((k) => !chosenKeys.includes(k)),
      ...chosenKeys,
    ];
    const nextRecent = mergedRecent.length >= pool.length ? chosenKeys : mergedRecent;
    sessionPoolHistory.set(bucketKey, { recent: nextRecent, last: chosenKeys });
  }

  return chosen;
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
        q.unitId === 'g5-unit-2' ||
        q.unitId === 'g5-unit-4' ||
        q.unitId === 'g5-unit-14' ||
        q.questionType === 'ClockReading' ||
        q.questionType === 'ClockSetting' ||
        gp.includes('time') ||
        gp.includes('giờ') ||
        gp.includes('frequency') ||
        gp.includes('how often')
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
    if (!isUnitAllowed(q.unitId, filter.allowedUnitIds)) return false;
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

function normalizeOptionKey(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, '');
}

const GRAMMAR_DISTRACTOR_GROUPS: string[][] = [
  ['was', 'were', 'is', 'are', 'am'],
  ["wasn't", "weren't", "isn't", "aren't"],
  ['at', 'on', 'in', 'from', 'to'],
  ['a', 'an', 'the', 'some'],
  ['do', 'does', 'is', 'are', 'can'],
  ["don't", "doesn't", "can't", "isn't"],
  ['what', 'where', 'when', 'why', 'who', 'whose'],
  ['many', 'much', 'old', 'long'],
  ['because', 'but', 'and', 'so'],
  ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
  [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ],
  [
    'America',
    'Australia',
    'Britain',
    'Japan',
    'Malaysia',
    'Singapore',
    'Thailand',
    'Viet Nam',
    'England',
    'France',
    'Canada',
  ],
  [
    'English',
    'maths',
    'science',
    'Vietnamese',
    'art',
    'music',
    'IT',
    'PE',
    'history and geography',
  ],
  [
    'six fifteen',
    'six thirty',
    'seven fifteen',
    'seven forty-five',
    'eight thirty',
    'nine forty-five',
    "ten o'clock",
    "seven o'clock",
  ],
  [
    "It's six fifteen.",
    "It's eight thirty.",
    "It's nine forty-five.",
    "It's eleven fifteen.",
    "It's nine o'clock.",
    "It's one o'clock.",
    "It's seven o'clock.",
  ],
];

function matchCaseToAnswer(candidate: string, reference: string): string {
  if (/^[A-Z\s'-]+$/.test(reference) && /[A-Z]/.test(reference)) {
    return candidate.toUpperCase();
  }
  if (/^[A-Z]/.test(reference) && !/^[A-Z]/.test(candidate)) {
    return candidate.charAt(0).toUpperCase() + candidate.slice(1);
  }
  return candidate;
}

function buildDistractorsForAnswer(
  correctText: string,
  unitId: string,
  question?: QuestionItem
): string[] {
  const cleanCorrect = correctText.trim();
  const seen = new Set<string>([normalizeOptionKey(cleanCorrect)]);
  const unique: string[] = [];

  const pushCandidate = (cand: string) => {
    const trimmed = cand.trim();
    const key = normalizeOptionKey(trimmed);
    if (!trimmed || seen.has(key)) return;
    seen.add(key);
    unique.push(trimmed);
  };

  // 1. WordForm singular/plural morphological distractors
  if (question?.questionType === 'WordForm') {
    const baseMatch = question.questionText.match(/\(([^)]+)\)/);
    const base = (question.wordFormBase || baseMatch?.[1] || '').trim();
    if (base) {
      const article = /^[aeiou]/i.test(base) ? 'an' : 'a';
      const morphPool = [
        base,
        `${base}s`,
        `${base}es`,
        `${article} ${base}`,
        base.endsWith('y') ? `${base.slice(0, -1)}ies` : `two ${base}`,
      ];
      for (const m of morphPool) {
        if (unique.length >= 3) break;
        pushCandidate(m);
      }
    }
  }

  // 2. Category-matched grammar/lexical group
  const normClean = normalizeOptionKey(cleanCorrect);
  const matchedGroup = GRAMMAR_DISTRACTOR_GROUPS.find((grp) =>
    grp.some((item) => normalizeOptionKey(item) === normClean)
  );
  if (matchedGroup) {
    for (const item of shuffleArray(matchedGroup)) {
      if (unique.length >= 3) break;
      pushCandidate(matchCaseToAnswer(item, cleanCorrect));
    }
  }

  // 3. Fallback to same-unit vocabulary, then general curriculum vocabulary
  if (unique.length < 3) {
    const unitObj = ALL_MULTI_GRADE_UNITS.find((u) => u.id === unitId);
    const unitWords = unitObj ? unitObj.vocabulary.map((v) => v.word) : [];
    const allUnitWords = ALL_MULTI_GRADE_UNITS.flatMap((u) => u.vocabulary.map((v) => v.word));
    const pool = [...unitWords, ...DISTRACTOR_FALLBACK_WORDS, ...allUnitWords];

    for (const candidate of shuffleArray(pool)) {
      if (unique.length >= 3) break;
      const trimmed = candidate.trim();
      if (!trimmed || seen.has(normalizeOptionKey(trimmed))) continue;
      if (Math.abs(trimmed.length - cleanCorrect.length) > 14 && unique.length >= 2) continue;
      pushCandidate(matchCaseToAnswer(trimmed, cleanCorrect));
    }
  }

  return unique.slice(0, 3);
}

/**
 * Converts a real QuestionItem from the shared Question Bank into a fast 4-option ArcadeRound
 * while preserving `sourceQuestion` so XP, Achievements & Mistake Notebook stay 100% authentic.
 */
export function toArcadeChoiceRound(q: QuestionItem): ArcadeRound | null {
  // Exclude picture-dependent True/False, ImageCompletion, or visual-lookup prompts since text-only arcade UI does not show scene drawings
  if (q.imageAssets && q.imageAssets.length > 0) {
    const isSelfContainedChoice =
      (q.questionType === 'MultipleChoice' || q.questionType === 'ListeningChoice') &&
      !/look at the (?:picture|school|classroom|photo|map|sign)/i.test(
        `${q.instruction || ''} ${q.questionText || ''}`
      );
    if (!isSelfContainedChoice) {
      return null;
    }
  }

  // 1. Native multiple choice / listening choice / reading comprehension with options
  if (q.options && q.options.length >= 2 && q.correctOptionIds && q.correctOptionIds.length >= 1) {
    const correctSet = new Set(q.correctOptionIds);
    // Deduplicate identical option texts (e.g., official Part 7 Q6 PDF anomaly with two "at" options)
    const seenOptTexts = new Set<string>();
    const dedupedOpts: Array<{ id: string; text: string; isCorrect: boolean }> = [];
    for (const opt of q.options) {
      const key = normalizeOptionKey(opt.text);
      if (seenOptTexts.has(key)) continue;
      seenOptTexts.add(key);
      dedupedOpts.push({
        id: opt.id,
        text: opt.text,
        isCorrect: correctSet.has(opt.id),
      });
    }

    // If deduplication reduced a 4-choice MCQ to 3 choices, top up with 1 clean distractor
    if (q.options.length >= 4 && dedupedOpts.length < 4) {
      const refCorrect = dedupedOpts.find((o) => o.isCorrect)?.text || dedupedOpts[0]?.text || '';
      const extras = buildDistractorsForAnswer(refCorrect, q.unitId, q);
      for (const extra of extras) {
        if (dedupedOpts.length >= 4) break;
        const key = normalizeOptionKey(extra);
        if (seenOptTexts.has(key)) continue;
        seenOptTexts.add(key);
        dedupedOpts.push({ id: `dedup-dist-${dedupedOpts.length}`, text: extra, isCorrect: false });
      }
    }

    const shuffledOpts = shuffleArray(dedupedOpts);
    const labels = ['A', 'B', 'C', 'D'];
    const options: ArcadeChoiceOption[] = shuffledOpts.slice(0, 4).map((opt, idx) => ({
      id: opt.id,
      label: labels[idx] || String(idx + 1),
      text: opt.text,
      isCorrect: opt.isCorrect,
    }));
    if (!options.some((o) => o.isCorrect)) return null;
    const correctDisplay = Array.from(
      new Set(options.filter((o) => o.isCorrect).map((o) => o.text))
    ).join(' / ');

    const norm = getNormalizedQuestionPrompt(q);
    return {
      id: `arcade-${q.id}`,
      sourceQuestion: q,
      prompt: norm.questionTextEn || norm.instructionEn,
      instruction: norm.instructionEn,
      passageId: q.passageId,
      audioScript: q.audioScript,
      options,
      correctAnswerDisplay: correctDisplay,
      explanationVi: q.explanationVi,
      unitId: q.unitId,
      difficulty: q.difficulty,
    };
  }

  // 2. True/False or ReadingTrueFalse without explicit options
  if (q.questionType === 'TrueFalse' || q.questionType === 'ReadingTrueFalse') {
    const norm = getNormalizedQuestionPrompt(q);
    const accepted = (q.acceptedAnswers?.[0] || q.correctOptionIds?.[0] || 'true').toLowerCase();
    const isTrue =
      accepted === 'true' ||
      accepted === 't' ||
      accepted === 'yes' ||
      accepted.endsWith('-true');
    return {
      id: `arcade-${q.id}`,
      sourceQuestion: q,
      prompt: norm.questionTextEn || norm.instructionEn,
      instruction: norm.instructionEn,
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

  // 3. Single short accepted answer (FillBlank, WordForm, ClockReading, LetterReorder, FillMissingLetters, ListeningDictation)
  const answer = q.acceptedAnswers?.[0]?.trim();
  if (
    answer &&
    answer.length <= 32 &&
    (q.questionType === 'FillBlank' ||
      q.questionType === 'WordForm' ||
      q.questionType === 'ClockReading' ||
      q.questionType === 'LetterReorder' ||
      q.questionType === 'FillMissingLetters' ||
      q.questionType === 'ListeningDictation')
  ) {
    const distractors = buildDistractorsForAnswer(answer, q.unitId, q);
    if (distractors.length >= 3) {
      const norm = getNormalizedQuestionPrompt(q);
      const raw = shuffleArray([
        { id: 'correct', text: answer, isCorrect: true },
        ...distractors.map((d, i) => ({ id: `dist-${i}`, text: d, isCorrect: false })),
      ]);
      const labels = ['A', 'B', 'C', 'D'];
      let prompt = norm.questionTextEn || norm.instructionEn;
      if (q.questionType === 'ClockReading' && q.clockData) {
        prompt = `What time is it? (${q.clockData.hour}:${String(q.clockData.minute).padStart(2, '0')})`;
      } else if (q.questionType === 'LetterReorder' && q.letterTiles?.length) {
        prompt = `${norm.instructionEn} [ ${q.letterTiles.join(' · ')} ]`;
      } else if (q.questionType === 'FillMissingLetters' && q.missingLetterTemplate) {
        prompt = `${norm.instructionEn} "${q.missingLetterTemplate}"`;
      }

      return {
        id: `arcade-${q.id}`,
        sourceQuestion: q,
        prompt,
        instruction: norm.instructionEn,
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
    const allowedUnits = ALL_MULTI_GRADE_UNITS.filter((u) =>
      isUnitAllowed(u.id, filter.allowedUnitIds)
    );
    const units =
      filter.unitId === 'all' ? allowedUnits : allowedUnits.filter((u) => u.id === filter.unitId);
    const seen = new Set<string>();
    for (const u of units) {
      for (const v of u.vocabulary) {
        seen.add(v.word.trim().toLowerCase());
      }
    }
    return seen.size;
  }
  if (gameId === 'word-puzzle') {
    const rounds = buildWordPuzzleRounds(filter, 250, { recordHistory: false });
    return rounds.length;
  }
  const filtered = filterSharedPool(filter);
  const arcade = filtered.map(toArcadeChoiceRound).filter(Boolean);
  return arcade.length;
}

export function buildArcadeRounds(
  filter: GameFilterConfig,
  count = 10,
  options?: { recordHistory?: boolean; gameId?: MiniGameId }
): ArcadeRound[] {
  const recordHistory = options?.recordHistory ?? true;
  let candidates = filterSharedPool(filter)
    .map(toArcadeChoiceRound)
    .filter((r): r is ArcadeRound => r !== null);

  // If filter is very narrow, smoothly relax difficulty first, then skill, keeping selected & allowed units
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
    const relaxed = filterSharedPool({
      unitId: filter.unitId,
      skill: 'all',
      difficulty: 'all',
      allowedUnitIds: filter.allowedUnitIds,
    })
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
      .filter((q) => isUnitAllowed(q.unitId, filter.allowedUnitIds))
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

  const bucketKey = `arcade:${options?.gameId || 'any'}:${filter.unitId}:${filter.skill}:${filter.difficulty}`;

  // Prefer non-passage items for snappy arcade pacing unless reading filter is chosen
  if (filter.skill === 'reading') {
    return pickNonRepeating(candidates, count, (c) => c.sourceQuestion.id, bucketKey, recordHistory);
  }

  const nonPassage = candidates.filter((c) => !c.passageId);
  const withPassage = candidates.filter((c) => Boolean(c.passageId));
  if (nonPassage.length >= count) {
    return pickNonRepeating(nonPassage, count, (c) => c.sourceQuestion.id, bucketKey, recordHistory);
  }
  const pickedPrimary = pickNonRepeating(
    nonPassage,
    nonPassage.length,
    (c) => c.sourceQuestion.id,
    `${bucketKey}:np`,
    recordHistory
  );
  const pickedExtra = pickNonRepeating(
    withPassage,
    count - pickedPrimary.length,
    (c) => c.sourceQuestion.id,
    `${bucketKey}:p`,
    recordHistory
  );
  return [...pickedPrimary, ...pickedExtra];
}

function scrambleWordLetters(word: string): string[] {
  const letters = word.replace(/[^a-zA-Z]/g, '').toUpperCase().split('');
  if (letters.length <= 1) return letters;
  const target = letters.join('');
  const hasDistinct = new Set(letters).size > 1;
  let shuffled = shuffleArray(letters);
  if (hasDistinct) {
    for (let tries = 0; tries < 12; tries += 1) {
      if (shuffled.join('') !== target) break;
      shuffled = shuffleArray(letters);
    }
    if (shuffled.join('') === target) {
      const diffIdx = shuffled.findIndex((ch) => ch !== shuffled[0]);
      if (diffIdx > 0) {
        [shuffled[0], shuffled[diffIdx]] = [shuffled[diffIdx], shuffled[0]];
      }
    }
  }
  return shuffled;
}

const STANDALONE_WP_MEANINGS: Record<string, { displayWord: string; meaningVi: string; ipa?: string }> = {
  guitar: { displayWord: 'guitar', meaningVi: 'đàn ghi-ta', ipa: '/ɡɪˈtɑː/' },
  piano: { displayWord: 'piano', meaningVi: 'đàn pi-a-nô', ipa: '/piˈænəʊ/' },
  breakfast: { displayWord: 'breakfast', meaningVi: 'bữa sáng', ipa: '/ˈbrekfəst/' },
  housework: { displayWord: 'housework', meaningVi: 'việc nhà', ipa: '/ˈhaʊswɜːk/' },
  geography: { displayWord: 'geography', meaningVi: 'môn Địa lý', ipa: '/dʒiˈɒɡrəfi/' },
  badminton: { displayWord: 'badminton', meaningVi: 'môn cầu lông', ipa: '/ˈbædmɪntən/' },
  teacher: { displayWord: 'teacher', meaningVi: 'giáo viên', ipa: '/ˈtiːtʃə/' },
  goswimming: { displayWord: 'go swimming', meaningVi: 'đi bơi', ipa: '/ɡəʊ ˈswɪmɪŋ/' },
};

// Exclude V-ing participle-only spelling drills from Word Puzzle so students aren't asked
// to spell "jumping" for "Nhảy" (base verb is "jump") or "playing football" when "play football" exists.
const EXCLUDED_WP_INFLECTED_KEYS = new Set(['jumping', 'kicking', 'playingfootball']);

function extractSafeVietnameseMeaning(
  explanationVi: string,
  rawAnswer: string,
  cleanAnswer: string
): string {
  // Strip any IPA transcriptions like (/ɡɪˈtɑː/) so IPA never replaces Vietnamese meaning
  const withoutIpa = (explanationVi || '').replace(/\(\s*\/[^/]+\/\s*\)/g, '').replace(/\/[^/]+\//g, '');
  const firstSentence = withoutIpa.split('.')[0].trim();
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
    const inside = stripAnswer(parenMatch[1]).replace(/^[,.;:\-–—\s]+|[,.;:\-–—\s]+$/g, '');
    if (inside.length >= 2) {
      return inside.charAt(0).toUpperCase() + inside.slice(1);
    }
  }

  // Pattern 2: "get up — thức dậy" or "get up - thức dậy" -> "Thức dậy"
  const dashSplit = firstSentence.split(/\s*[—–:-]\s*/);
  if (dashSplit.length >= 2) {
    const rhs = stripAnswer(dashSplit.slice(1).join(' - ')).replace(/^[,.;:\-–—\s]+|[,.;:\-–—\s]+$/g, '');
    if (rhs.length >= 2) {
      return rhs.charAt(0).toUpperCase() + rhs.slice(1);
    }
  }

  // Pattern 3: "nghĩa là ..." -> extract Vietnamese meaning after "nghĩa là"
  const nghiaMatch = firstSentence.match(/nghĩa là\s+(.+)$/i);
  if (nghiaMatch && nghiaMatch[1]) {
    const rhs = stripAnswer(nghiaMatch[1]).replace(/^[,.;:\-–—"\s]+|[,.;:\-–—"\s]+$/g, '');
    if (rhs.length >= 2) {
      return rhs.charAt(0).toUpperCase() + rhs.slice(1);
    }
  }

  // Pattern 4: Remove answer words from firstSentence; if nothing meaningful remains, use neutral prompt
  const cleaned = stripAnswer(firstSentence).replace(/^[,.;:\-–—\s]+|[,.;:\-–—\s]+$/g, '');
  if (cleaned.length >= 3 && !cleaned.toLowerCase().includes(cleanAnswer.toLowerCase())) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return 'Sắp xếp các chữ cái thành từ tiếng Anh đúng';
}

export function buildWordPuzzleRounds(
  filter: GameFilterConfig,
  count = 8,
  options?: { recordHistory?: boolean }
): WordPuzzleRound[] {
  const recordHistory = options?.recordHistory ?? true;
  const allCandidates: WordPuzzleRound[] = [];
  const usedWords = new Set<string>();

  // Build quick lookup from ALL_MULTI_GRADE_UNITS for category/illustration metadata
  const vocabMetaByWord = new Map<string, VocabItem>();
  for (const u of ALL_MULTI_GRADE_UNITS) {
    for (const v of u.vocabulary) {
      const key = v.word.replace(/[^a-zA-Z]/g, '').toLowerCase();
      if (!vocabMetaByWord.has(key)) vocabMetaByWord.set(key, v);
    }
  }

  // 1. Enrich with Global Success Grade 4 & Grade 5 vocabulary items strictly within allowed units
  const allowedUnits = ALL_MULTI_GRADE_UNITS.filter((u) =>
    isUnitAllowed(u.id, filter.allowedUnitIds)
  );
  const targetUnits =
    filter.unitId === 'all' ? allowedUnits : allowedUnits.filter((u) => u.id === filter.unitId);

  for (const u of targetUnits) {
    for (const v of u.vocabulary) {
      const displayWord = v.word.trim();
      const clean = displayWord.replace(/[^a-zA-Z]/g, '');
      if (clean.length < 2 || clean.length > 15) continue;
      const inferredDiff: DifficultyLevel =
        clean.length <= 5 && !displayWord.includes(' ')
          ? 1
          : clean.length <= 9
            ? 2
            : 3;
      if (filter.difficulty !== 'all' && inferredDiff !== filter.difficulty) continue;
      const key = clean.toLowerCase();
      if (usedWords.has(key)) continue;
      usedWords.add(key);

      allCandidates.push({
        id: `wp-v-${u.id}-${key}`,
        word: clean.toUpperCase(),
        displayWord,
        meaningVi: v.meaningVi,
        hintVi: `Unit ${u.number}: ${u.title}`,
        scrambledLetters: scrambleWordLetters(clean),
        unitId: u.id,
        difficulty: inferredDiff,
        ipa: v.ipa,
        example: v.example,
        category: v.category,
      });
    }
  }

  // 2. Also include canonical spelling/letter-reorder words from shared Question Bank (strictly within allowed units)
  const spellingQs = getAllSharedApprovedQuestions().filter((q) => {
    if (!isUnitAllowed(q.unitId, filter.allowedUnitIds)) return false;
    if (filter.unitId !== 'all' && q.unitId !== filter.unitId) return false;
    if (filter.difficulty !== 'all' && q.difficulty !== filter.difficulty) return false;
    return (
      (q.questionType === 'LetterReorder' || q.questionType === 'FillMissingLetters') &&
      Boolean(q.acceptedAnswers?.[0])
    );
  });

  for (const q of spellingQs) {
    const rawWord = (q.acceptedAnswers?.[0] || '').trim();
    const clean = rawWord.replace(/[^a-zA-Z]/g, '');
    if (clean.length < 2 || clean.length > 15) continue;
    const key = clean.toLowerCase();
    if (EXCLUDED_WP_INFLECTED_KEYS.has(key)) continue;
    if (usedWords.has(key)) continue;
    usedWords.add(key);

    const matchedMeta = vocabMetaByWord.get(key);
    const standaloneOverride = STANDALONE_WP_MEANINGS[key];
    const safeMeaning =
      matchedMeta?.meaningVi ||
      standaloneOverride?.meaningVi ||
      extractSafeVietnameseMeaning(q.explanationVi, rawWord, clean);
    const unitObj = ALL_MULTI_GRADE_UNITS.find((u) => u.id === q.unitId);
    const rawHint = q.questionText || '';
    const isGenericDrillPrompt = /điền chữ cái còn thiếu|ghép chữ cái|sắp xếp/i.test(rawHint);
    const hintLeaks =
      rawHint.toLowerCase().includes(clean.toLowerCase()) ||
      (rawWord.length >= 3 && rawHint.toLowerCase().includes(rawWord.toLowerCase()));
    const cleanHint =
      isGenericDrillPrompt || hintLeaks
        ? unitObj
          ? `Unit ${unitObj.number}: ${unitObj.title}`
          : `Từ vựng gồm ${clean.length} chữ cái`
        : rawHint;

    allCandidates.push({
      id: `wp-q-${q.id}`,
      word: clean.toUpperCase(),
      displayWord: matchedMeta?.word || standaloneOverride?.displayWord || rawWord,
      meaningVi: safeMeaning,
      hintVi: cleanHint,
      scrambledLetters: scrambleWordLetters(clean),
      unitId: q.unitId,
      difficulty: q.difficulty,
      sourceQuestion: q,
      ipa: matchedMeta?.ipa || standaloneOverride?.ipa,
      example: matchedMeta?.example,
      category: matchedMeta?.category,
    });
  }

  // Fallback if narrow filter yields fewer than `count` (strictly scoped to allowedUnits)
  if (allCandidates.length < count) {
    for (const u of allowedUnits) {
      for (const v of u.vocabulary) {
        const displayWord = v.word.trim();
        const clean = displayWord.replace(/[^a-zA-Z]/g, '');
        const key = clean.toLowerCase();
        if (clean.length < 2 || clean.length > 15 || usedWords.has(key)) continue;
        usedWords.add(key);
        allCandidates.push({
          id: `wp-fb-${u.id}-${key}`,
          word: clean.toUpperCase(),
          displayWord,
          meaningVi: v.meaningVi,
          hintVi: `Unit ${u.number}: ${u.title}`,
          scrambledLetters: scrambleWordLetters(clean),
          unitId: u.id,
          difficulty: clean.length <= 5 ? 1 : clean.length <= 9 ? 2 : 3,
          ipa: v.ipa,
          example: v.example,
          category: v.category,
        });
      }
    }
  }

  const bucketKey = `wp:${filter.unitId}:${filter.difficulty}:${filter.allowedUnitIds ? filter.allowedUnitIds.join(',') : 'all'}`;
  const picked = pickNonRepeating(allCandidates, count, (r) => r.word, bucketKey, recordHistory);
  // Freshly scramble tiles for every picked word on each replay
  return picked.map((r) => ({
    ...r,
    scrambledLetters: scrambleWordLetters(r.word),
  }));
}

export function buildMemoryCardPairs(
  unitId: string,
  difficulty: 'all' | DifficultyLevel,
  options?: { recordHistory?: boolean; allowedUnitIds?: string[] }
): MemoryCardPair[] {
  const recordHistory = options?.recordHistory ?? true;
  const pairCount = difficulty === 1 ? 6 : difficulty === 3 ? 10 : 8;
  const allowedUnits = ALL_MULTI_GRADE_UNITS.filter((u) =>
    isUnitAllowed(u.id, options?.allowedUnitIds)
  );
  const targetUnits =
    unitId === 'all' ? allowedUnits : allowedUnits.filter((u) => u.id === unitId);

  const pool: MemoryCardPair[] = [];
  const seenWords = new Set<string>();

  const collectFromUnits = (units: typeof ALL_MULTI_GRADE_UNITS) => {
    for (const u of units) {
      for (const v of u.vocabulary) {
        const key = v.word.trim().toLowerCase();
        if (seenWords.has(key)) continue;
        seenWords.add(key);
        pool.push({
          pairId: `mem-${u.id}-${key.replace(/[^a-z0-9]+/g, '-')}`,
          word: v.word,
          meaningVi: v.meaningVi,
          ipa: v.ipa,
          category: v.category,
          unitId: u.id,
          unitNumber: u.number,
        });
      }
    }
  };

  collectFromUnits(targetUnits);
  if (pool.length < pairCount) {
    collectFromUnits(allowedUnits);
  }

  const bucketKey = `mem:${unitId}:${difficulty}:${options?.allowedUnitIds ? options.allowedUnitIds.join(',') : 'all'}`;
  return pickNonRepeating(pool, pairCount, (p) => p.word.toLowerCase(), bucketKey, recordHistory);
}

/**
 * Selects real multi-type QuestionItems for each of the 6 Bosses.
 * Combines Official Outline (140), 5 HK1 Mock Exams (125), Extended SGK (330), and Outline Supplements (42).
 * Uses authentic QuestionRenderer types and non-repeating randomization across rematches!
 */
export function buildBossQuestions(
  bossId: BossId,
  unitFilter: string,
  difficultyFilter: 'all' | DifficultyLevel,
  options?: { recordHistory?: boolean; allowedUnitIds?: string[] }
): QuestionItem[] {
  const recordHistory = options?.recordHistory ?? true;
  const boss = BOSSES_CATALOG.find((b) => b.id === bossId) || BOSSES_CATALOG[0];
  const all = getAllSharedApprovedQuestions().filter((q) => {
    if (!isUnitAllowed(q.unitId, options?.allowedUnitIds)) return false;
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
    const s = (q.skillId || '').toLowerCase();
    switch (bossId) {
      case 'word-monster':
        return (
          q.questionType === 'LetterReorder' ||
          q.questionType === 'FillMissingLetters' ||
          q.questionType === 'WordBankCompletion' ||
          s.includes('vocab') ||
          s.includes('spell')
        );
      case 'clock-robot':
        return (
          q.questionType === 'ClockSetting' ||
          q.questionType === 'ClockReading' ||
          q.unitId === 'unit-2' ||
          q.unitId === 'g5-unit-2' ||
          q.unitId === 'g5-unit-4' ||
          q.unitId === 'g5-unit-14' ||
          q.unitId === 'g5-unit-16'
        );
      case 'sentence-dragon':
        return (
          q.questionType === 'WordReorder' ||
          q.questionType === 'Translation' ||
          q.questionType === 'Matching' ||
          q.questionType === 'ColumnSort'
        );
      case 'grammar-giant':
        return (
          q.questionType === 'ErrorCorrection' ||
          q.questionType === 'FillBlank' ||
          q.questionType === 'MultipleBlanks' ||
          q.questionType === 'WordForm' ||
          s.includes('grammar') ||
          s.includes('error')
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

  const bucketKey = `boss:${bossId}:${unitFilter}:${difficultyFilter}:${options?.allowedUnitIds ? options.allowedUnitIds.join(',') : 'all'}`;

  // Special handling for Reading Wizard: keep passage groups intact & rotate passages across rematches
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
    const groupEntries = Array.from(passageGroups.entries());
    const orderedGroups = pickNonRepeating(
      groupEntries,
      groupEntries.length,
      ([passageKey]) => passageKey,
      bucketKey,
      recordHistory
    );
    return orderedGroups.flatMap(([, qs]) => qs).slice(0, boss.questionCount);
  }

  // Special handling for Final Boss: balanced spread across allowed units & mixed Official + Mock + Extended + Supplement
  if (bossId === 'final-boss') {
    const filtered = applyUserFilters(all);
    const pool = filtered.length >= boss.questionCount ? filtered : all;
    const standalonePool = pool.filter((q) => !q.passageId);

    const history = sessionPoolHistory.get(bucketKey);
    const recentSet = new Set(history?.recent ?? []);
    const picked: QuestionItem[] = [];
    const usedIds = new Set<string>();

    const allowedUnits = ALL_MULTI_GRADE_UNITS.filter((u) =>
      isUnitAllowed(u.id, options?.allowedUnitIds)
    );
    for (const u of shuffleArray(allowedUnits)) {
      const unitAll = standalonePool.filter((q) => q.unitId === u.id && !usedIds.has(q.id));
      const unitFresh = unitAll.filter((q) => !recentSet.has(q.id));
      const unitPool = unitFresh.length > 0 ? unitFresh : unitAll;
      if (unitPool.length > 0) {
        const chosen = unitPool[randomInt(unitPool.length)];
        picked.push(chosen);
        usedIds.add(chosen.id);
      }
      if (picked.length >= boss.questionCount) break;
    }

    // Fill remainder with diverse unseen questions (blending Mock Exams, Outline Supplements & interactive types)
    const remainingPool = standalonePool.filter((q) => !usedIds.has(q.id));
    const extra = pickNonRepeating(
      remainingPool,
      boss.questionCount - picked.length,
      (q) => q.id,
      `${bucketKey}:extra`,
      recordHistory
    );
    const finalSet = shuffleArray([...picked, ...extra]).slice(0, boss.questionCount);

    if (recordHistory) {
      const chosenKeys = finalSet.map((q) => q.id);
      const mergedRecent = [
        ...(history?.recent ?? []).filter((k) => !chosenKeys.includes(k)),
        ...chosenKeys,
      ];
      sessionPoolHistory.set(bucketKey, {
        recent: mergedRecent.length >= standalonePool.length ? chosenKeys : mergedRecent,
        last: chosenKeys,
      });
    }
    return finalSet;
  }

  // Standard themed Bosses: prioritize exact theme + user filter, non-repeating across rematches
  const strictThemed = applyUserFilters(all.filter(matchesBossTheme));
  let candidates = [...strictThemed];
  const seen = new Set(candidates.map((q) => q.id));

  if (candidates.length < boss.questionCount) {
    for (const q of all.filter((item) => matchesBossTheme(item) && !seen.has(item.id))) {
      candidates.push(q);
      seen.add(q.id);
    }
  }

  if (candidates.length < boss.questionCount) {
    for (const q of applyUserFilters(all).filter((item) => !seen.has(item.id))) {
      candidates.push(q);
      seen.add(q.id);
    }
  }

  const chosen = pickNonRepeating(
    candidates,
    boss.questionCount,
    (q) => q.id,
    bucketKey,
    recordHistory
  );

  // Mix specialty interactive types with MCQ/new Mock Exam questions while keeping non-repeating order
  return chosen;
}
