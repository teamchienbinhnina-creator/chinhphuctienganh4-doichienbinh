import type {
  AvatarId,
  AvatarLoadout,
  GradeLevel,
  PetId,
  PlayerProgressData,
} from '../types/curriculum';
import { OFFICIAL_PARTS } from './parts';
import { ALL_20_UNITS } from './hk2Units';
import { GRADE_5_UNITS } from './grade5Units';

export type InventoryCategory = 'outfit' | 'hat' | 'glasses' | 'accessory' | 'petAccessory';

export interface InventoryItemDef {
  id: string;
  category: InventoryCategory;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  costGold: number;
  starter?: boolean;
  previewColor: string;
  accentColor: string;
  requiredAchievementId?: string;
}

export const NONE_ITEM_BY_CATEGORY: Record<InventoryCategory, string> = {
  outfit: 'outfit-none',
  hat: 'hat-none',
  glasses: 'glasses-none',
  accessory: 'acc-none',
  petAccessory: 'pet-acc-none',
};

export function isNoneInventoryItem(itemId: string): boolean {
  return Object.values(NONE_ITEM_BY_CATEGORY).includes(itemId);
}

export const DEFAULT_AVATAR_LOADOUT: AvatarLoadout = {
  outfitId: 'outfit-none',
  hatId: 'hat-none',
  glassesId: 'glasses-none',
  accessoryId: 'acc-none',
};

export const INVENTORY_CATALOG: InventoryItemDef[] = [
  // Outfits
  {
    id: 'outfit-none',
    category: 'outfit',
    nameVi: 'Không mặc trang phục',
    nameEn: 'Original Style',
    descriptionVi: 'Giữ nguyên dáng vẻ gốc của Chiến binh, không phủ thêm hào quang trang phục.',
    costGold: 0,
    starter: true,
    previewColor: '#94A3B8',
    accentColor: '#64748B',
  },
  {
    id: 'outfit-explorer',
    category: 'outfit',
    nameVi: 'Áo Thám Hiểm Chuẩn',
    nameEn: 'Classic Explorer',
    descriptionVi: 'Trang phục khởi đầu năng động của Đội Chiến Binh.',
    costGold: 0,
    starter: true,
    previewColor: '#38BDF8',
    accentColor: '#0284C7',
  },
  {
    id: 'outfit-royal-cape',
    category: 'outfit',
    nameVi: 'Áo Choàng Hoàng Gia',
    nameEn: 'Royal Quest Cape',
    descriptionVi: 'Áo choàng tím viền vàng lấp lánh của thủ lĩnh ngữ pháp.',
    costGold: 60,
    previewColor: '#7C3AED',
    accentColor: '#FBBF24',
  },
  {
    id: 'outfit-star-armor',
    category: 'outfit',
    nameVi: 'Giáp Ánh Sao',
    nameEn: 'Starlight Armor',
    descriptionVi: 'Bộ giáp nhẹ ánh xanh ngọc của hiệp sĩ từ vựng.',
    costGold: 90,
    previewColor: '#10B981',
    accentColor: '#34D399',
  },
  {
    id: 'outfit-solar-jacket',
    category: 'outfit',
    nameVi: 'Áo Khoác Mặt Trời',
    nameEn: 'Solar Adventurer',
    descriptionVi: 'Trang phục cam rực rỡ cho hành trình 20 hòn đảo.',
    costGold: 75,
    previewColor: '#FB923C',
    accentColor: '#EA580C',
  },

  // Hats
  {
    id: 'hat-none',
    category: 'hat',
    nameVi: 'Không đội mũ',
    nameEn: 'No Hat',
    descriptionVi: 'Giữ nguyên mái tóc hoặc mũ gốc của nhân vật, không đội thêm mũ.',
    costGold: 0,
    starter: true,
    previewColor: '#94A3B8',
    accentColor: '#64748B',
  },
  {
    id: 'hat-golden-crown',
    category: 'hat',
    nameVi: 'Vương Miện Vàng',
    nameEn: 'Golden Crown',
    descriptionVi: 'Vương miện vinh quang dành cho chiến binh chăm chỉ.',
    costGold: 80,
    previewColor: '#FBBF24',
    accentColor: '#D97706',
  },
  {
    id: 'hat-wizard-star',
    category: 'hat',
    nameVi: 'Mũ Phù Thủy Sao',
    nameEn: 'Starry Wizard Hat',
    descriptionVi: 'Mũ chóp nhọn điểm sao vàng giúp ghi nhớ công thức.',
    costGold: 65,
    previewColor: '#7C3AED',
    accentColor: '#FDE047',
  },
  {
    id: 'hat-explorer-cap',
    category: 'hat',
    nameVi: 'Mũ Lưỡi Trai Đảo Bay',
    nameEn: 'Sky Island Cap',
    descriptionVi: 'Mũ thể thao tươi sáng khi khám phá các mô phỏng.',
    costGold: 45,
    previewColor: '#0EA5E9',
    accentColor: '#38BDF8',
  },
  {
    id: 'hat-scholar-beret',
    category: 'hat',
    nameVi: 'Mũ Nồi Học Giả',
    nameEn: 'Scholar Beret',
    descriptionVi: 'Phong cách thanh lịch của bậc thầy đọc hiểu.',
    costGold: 55,
    previewColor: '#EC4899',
    accentColor: '#BE185D',
  },

  // Glasses
  {
    id: 'glasses-none',
    category: 'glasses',
    nameVi: 'Không Đeo Kính',
    nameEn: 'No Glasses',
    descriptionVi: 'Gương mặt tự nhiên rạng rỡ.',
    costGold: 0,
    starter: true,
    previewColor: '#CBD5E1',
    accentColor: '#64748B',
  },
  {
    id: 'glasses-round-smart',
    category: 'glasses',
    nameVi: 'Kính Tròn Thông Thái',
    nameEn: 'Smart Round Glasses',
    descriptionVi: 'Kính gọng xanh ngọc giúp soi lỗi ngữ pháp siêu nhanh.',
    costGold: 40,
    previewColor: '#0284C7',
    accentColor: '#BAE6FD',
  },
  {
    id: 'glasses-star-shades',
    category: 'glasses',
    nameVi: 'Kính Ngôi Sao Vàng',
    nameEn: 'Star Shades',
    descriptionVi: 'Kính râm ngôi sao tỏa sáng trong mọi trận luyện tập.',
    costGold: 70,
    previewColor: '#F59E0B',
    accentColor: '#FEF08A',
  },
  {
    id: 'glasses-cyber-visor',
    category: 'glasses',
    nameVi: 'Kính Phi Hành Gia',
    nameEn: 'Explorer Visor',
    descriptionVi: 'Kính chắn ánh sáng công nghệ cao của đội thám hiểm.',
    costGold: 85,
    previewColor: '#8B5CF6',
    accentColor: '#C4B5FD',
  },

  // Character Accessories
  {
    id: 'acc-none',
    category: 'accessory',
    nameVi: 'Không đeo phụ kiện',
    nameEn: 'No Accessory',
    descriptionVi: 'Gọn gàng, không đeo thêm cánh, khăn hay đũa phép.',
    costGold: 0,
    starter: true,
    previewColor: '#CBD5E1',
    accentColor: '#64748B',
  },
  {
    id: 'acc-hero-scarf',
    category: 'accessory',
    nameVi: 'Khăn Quàng Chiến Binh',
    nameEn: 'Warrior Scarf',
    descriptionVi: 'Chiếc khăn đỏ cam biểu tượng của Đội Chiến Binh.',
    costGold: 35,
    previewColor: '#F97316',
    accentColor: '#FDBA74',
  },
  {
    id: 'acc-angel-wings',
    category: 'accessory',
    nameVi: 'Đôi Cánh Đảo Bay',
    nameEn: 'Sky Wings',
    descriptionVi: 'Đôi cánh trắng xanh giúp lướt giữa 20 hòn đảo tri thức.',
    costGold: 110,
    previewColor: '#38BDF8',
    accentColor: '#E0F2FE',
  },
  {
    id: 'acc-magic-wand',
    category: 'accessory',
    nameVi: 'Đũa Phép Từ Vựng',
    nameEn: 'Word Star Wand',
    descriptionVi: 'Đũa phép đầu ngôi sao lấp lánh bên cạnh chiến binh.',
    costGold: 75,
    previewColor: '#FBBF24',
    accentColor: '#7C3AED',
  },
  {
    id: 'acc-golden-medal',
    category: 'accessory',
    nameVi: 'Huy Chương Danh Dự',
    nameEn: 'Honor Medal',
    descriptionVi: 'Huy chương vàng gắn áo ghi nhận tinh thần tự học.',
    costGold: 50,
    previewColor: '#EAB308',
    accentColor: '#EF4444',
  },

  // Pet Accessories
  {
    id: 'pet-acc-none',
    category: 'petAccessory',
    nameVi: 'Không đeo phụ kiện',
    nameEn: 'Natural Pet',
    descriptionVi: 'Giữ vẻ đáng yêu tự nhiên của thú cưng đồng hành.',
    costGold: 0,
    starter: true,
    previewColor: '#CBD5E1',
    accentColor: '#64748B',
  },
  {
    id: 'pet-acc-bowtie',
    category: 'petAccessory',
    nameVi: 'Nơ Đỏ Đáng Yêu',
    nameEn: 'Red Bowtie',
    descriptionVi: 'Chiếc nơ bảnh bao cho bạn thú cưng đi học cùng em.',
    costGold: 40,
    previewColor: '#EF4444',
    accentColor: '#FCA5A5',
  },
  {
    id: 'pet-acc-crown',
    category: 'petAccessory',
    nameVi: 'Vương Miện Nhí',
    nameEn: 'Mini Crown',
    descriptionVi: 'Vương miện vàng tí hon cho thú cưng siêu cấp.',
    costGold: 70,
    previewColor: '#FBBF24',
    accentColor: '#D97706',
  },
  {
    id: 'pet-acc-halo',
    category: 'petAccessory',
    nameVi: 'Vòng Sao Thiên Thần',
    nameEn: 'Star Halo',
    descriptionVi: 'Vòng ánh sáng vàng tỏa sáng trên đầu thú cưng.',
    costGold: 85,
    previewColor: '#FDE047',
    accentColor: '#F59E0B',
  },
];

export const STARTER_ITEM_IDS = INVENTORY_CATALOG.filter((i) => i.starter).map((i) => i.id);

export interface DailyQuestDef {
  id: string;
  titleVi: string;
  subtitleVi: string;
  target: number;
  xp: number;
  gold: number;
  gems: number;
  getCurrent: (p: PlayerProgressData) => number;
}

export const DAILY_QUEST_CATALOG: DailyQuestDef[] = [
  {
    id: 'dq-answer-5',
    titleVi: 'Khởi động đảo bay: Làm 5 câu hỏi hôm nay',
    subtitleVi: 'Áp dụng cho Đề cương, Mở rộng SGK, Phòng Phonics & Thực hành tương tác',
    target: 5,
    xp: 50,
    gold: 20,
    gems: 1,
    getCurrent: (p) => Math.min(5, p.dailyQuest.answeredToday),
  },
  {
    id: 'dq-correct-5',
    titleVi: 'Chiến binh chính xác: Trả lời đúng 5 câu hôm nay',
    subtitleVi: 'Tích lũy độ chính xác qua mọi bài luyện tập',
    target: 5,
    xp: 50,
    gold: 25,
    gems: 2,
    getCurrent: (p) => Math.min(5, p.dailyQuest.correctToday),
  },
  {
    id: 'dq-sim-2',
    titleVi: 'Khám phá tương tác: Hoàn thành 2 lượt Thực hành / Ngữ âm',
    subtitleVi: 'Luyện nghe nói, Flashcard hoặc trò chơi tương tác theo Unit',
    target: 2,
    xp: 50,
    gold: 20,
    gems: 1,
    getCurrent: (p) => Math.min(2, p.dailyQuest.simulationsToday || 0),
  },
  {
    id: 'dq-fix-1',
    titleVi: 'Vượt qua thử thách: Sửa 1 câu sai hoặc đúng 10 câu',
    subtitleVi: 'Vào Sổ tay câu sai hoặc luyện tập đạt 10 câu đúng hôm nay',
    target: 1,
    xp: 50,
    gold: 30,
    gems: 2,
    getCurrent: (p) =>
      (p.dailyQuest.mistakesFixedToday || 0) >= 1 || p.dailyQuest.correctToday >= 10 ? 1 : 0,
  },
];

export type AchievementCategory = 'learning' | 'mastery' | 'consistency' | 'collection';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  titleVi: string;
  titleEn: string;
  descriptionVi: string;
  target: number;
  xp: number;
  gold: number;
  gems: number;
  color: string;
  iconKey:
    | 'footprints'
    | 'flame'
    | 'zap'
    | 'wrench'
    | 'shield'
    | 'book'
    | 'trophy'
    | 'crown'
    | 'star'
    | 'sparkles'
    | 'compass'
    | 'calendar'
    | 'bag'
    | 'award';
  getProgress: (p: PlayerProgressData) => number;
}

export function getTotalOfficialStars(p: PlayerProgressData): number {
  return Object.values(p.partProgress)
    .filter((part) => part.partNumber >= 1 && part.partNumber <= 25)
    .reduce((sum, part) => sum + (part.stars || 0), 0);
}

export function getCompletedOfficialPartsCount(p: PlayerProgressData): number {
  return Object.values(p.partProgress).filter(
    (part) => part.partNumber >= 1 && part.partNumber <= 25 && part.status === 'COMPLETED'
  ).length;
}

export function getResolvedMistakesCount(p: PlayerProgressData): number {
  return Object.values(p.mistakes).filter((m) => m.resolved).length;
}

export function getUniqueExtendedCorrectCount(p: PlayerProgressData): number {
  const ids = new Set<string>();
  p.attemptsHistory.forEach((a) => {
    if (a.sourceType === 'EXTENDED_PRACTICE' && a.isCorrect && !a.questionId.startsWith('sim-')) {
      ids.add(a.questionId);
    }
  });
  return ids.size;
}

export function getExploredSimLabsCount(p: PlayerProgressData): number {
  const labs = new Set<string>();
  p.awardedEventIds.forEach((ev) => {
    if (ev.startsWith('q:sim-')) {
      const parts = ev.split(':');
      if (parts[1]) labs.add(parts[1]);
    } else if (ev.startsWith('sim-city-directions-')) {
      labs.add('sim-city-directions');
    } else if (ev.startsWith('sim-shopping-centre-')) {
      labs.add('sim-shopping-centre');
    } else if (ev.startsWith('sim-summer-camp-')) {
      labs.add('sim-summer-camp');
    } else if (ev.startsWith('phonics-studio-')) {
      labs.add('phonics-studio');
    } else if (ev.startsWith('sim-flashcards-')) {
      labs.add('sim-vocab-flashcards');
    } else if (ev.startsWith('sim-speak-')) {
      labs.add('sim-listening-studio');
    }
  });
  return labs.size;
}

export function getUnlockedCosmeticsCount(p: PlayerProgressData): number {
  return p.ownedItemIds.filter((id) => !STARTER_ITEM_IDS.includes(id)).length;
}

export const ACHIEVEMENT_CATALOG: AchievementDef[] = [
  {
    id: 'ach-first-step',
    category: 'learning',
    titleVi: 'Bước Chân Chiến Binh',
    titleEn: 'First Step',
    descriptionVi: 'Trả lời đúng câu hỏi đầu tiên trên hành trình Tiếng Anh 4 & 5 Global Success.',
    target: 1,
    xp: 30,
    gold: 20,
    gems: 1,
    color: '#38BDF8',
    iconKey: 'footprints',
    getProgress: (p) => Math.min(1, p.attemptsHistory.filter((a) => a.isCorrect).length),
  },
  {
    id: 'ach-combo-5',
    category: 'learning',
    titleVi: 'Chuỗi Siêu Tốc x5',
    titleEn: '5x Combo Streak',
    descriptionVi: 'Trả lời đúng liên tiếp 5 câu hỏi không sai.',
    target: 5,
    xp: 40,
    gold: 25,
    gems: 1,
    color: '#FB923C',
    iconKey: 'flame',
    getProgress: (p) => Math.min(5, p.bestCombo),
  },
  {
    id: 'ach-combo-10',
    category: 'mastery',
    titleVi: 'Chiến Binh Bất Bại x10',
    titleEn: '10x Unstoppable Combo',
    descriptionVi: 'Đạt kỷ lục trả lời đúng liên tiếp 10 câu hỏi.',
    target: 10,
    xp: 80,
    gold: 50,
    gems: 3,
    color: '#EF4444',
    iconKey: 'zap',
    getProgress: (p) => Math.min(10, p.bestCombo),
  },
  {
    id: 'ach-mistake-3',
    category: 'learning',
    titleVi: 'Thợ Sửa Lỗi Cừ Khôi',
    titleEn: 'Mistake Fixer',
    descriptionVi: 'Sửa đúng 3 câu hỏi đã lưu trong Sổ tay câu sai.',
    target: 3,
    xp: 40,
    gold: 25,
    gems: 1,
    color: '#22C55E',
    iconKey: 'wrench',
    getProgress: (p) => Math.min(3, getResolvedMistakesCount(p)),
  },
  {
    id: 'ach-mistake-10',
    category: 'mastery',
    titleVi: 'Bậc Thầy Khắc Phục',
    titleEn: 'Error Master',
    descriptionVi: 'Sửa đúng 10 câu hỏi trong Sổ tay câu sai.',
    target: 10,
    xp: 90,
    gold: 60,
    gems: 3,
    color: '#10B981',
    iconKey: 'shield',
    getProgress: (p) => Math.min(10, getResolvedMistakesCount(p)),
  },
  {
    id: 'ach-official-1',
    category: 'learning',
    titleVi: 'Khởi Hành Đề Cương',
    titleEn: 'First Official Part',
    descriptionVi: 'Hoàn thành Part đầu tiên trong Đề cương chính thức 25 Part.',
    target: 1,
    xp: 50,
    gold: 30,
    gems: 2,
    color: '#0EA5E9',
    iconKey: 'book',
    getProgress: (p) => Math.min(1, getCompletedOfficialPartsCount(p)),
  },
  {
    id: 'ach-official-5',
    category: 'mastery',
    titleVi: 'Chinh Phục 5 Part',
    titleEn: '5 Parts Champion',
    descriptionVi: 'Hoàn thành 5 Part trong Đề cương chính thức.',
    target: 5,
    xp: 100,
    gold: 60,
    gems: 3,
    color: '#0284C7',
    iconKey: 'trophy',
    getProgress: (p) => Math.min(5, getCompletedOfficialPartsCount(p)),
  },
  {
    id: 'ach-official-15',
    category: 'mastery',
    titleVi: 'Thủ Lĩnh Đề Cương',
    titleEn: 'Outline Commander',
    descriptionVi: 'Hoàn thành 15/25 Part Đề cương chính thức.',
    target: 15,
    xp: 150,
    gold: 90,
    gems: 5,
    color: '#7C3AED',
    iconKey: 'award',
    getProgress: (p) => Math.min(15, getCompletedOfficialPartsCount(p)),
  },
  {
    id: 'ach-official-25',
    category: 'mastery',
    titleVi: 'Toàn Thắng 25 Part',
    titleEn: 'Grand Outline Master',
    descriptionVi: `Hoàn thành trọn bộ ${OFFICIAL_PARTS.length} Part Đề cương HK1.`,
    target: 25,
    xp: 250,
    gold: 150,
    gems: 10,
    color: '#F59E0B',
    iconKey: 'crown',
    getProgress: (p) => Math.min(25, getCompletedOfficialPartsCount(p)),
  },
  {
    id: 'ach-stars-15',
    category: 'mastery',
    titleVi: 'Thợ Săn Sao Vàng',
    titleEn: 'Star Hunter',
    descriptionVi: 'Thu thập tổng cộng 15 sao từ các Part Đề cương.',
    target: 15,
    xp: 60,
    gold: 40,
    gems: 2,
    color: '#FBBF24',
    iconKey: 'star',
    getProgress: (p) => Math.min(15, getTotalOfficialStars(p)),
  },
  {
    id: 'ach-stars-45',
    category: 'mastery',
    titleVi: 'Bầu Trời Sao Sáng',
    titleEn: 'Constellation Keeper',
    descriptionVi: 'Thu thập tổng cộng 45 sao từ các Part Đề cương.',
    target: 45,
    xp: 150,
    gold: 100,
    gems: 5,
    color: '#D97706',
    iconKey: 'sparkles',
    getProgress: (p) => Math.min(45, getTotalOfficialStars(p)),
  },
  {
    id: 'ach-extended-20',
    category: 'learning',
    titleVi: 'Thám Hiểm SGK Global Success',
    titleEn: 'SGK Explorer',
    descriptionVi: 'Trả lời đúng 20 câu hỏi khác nhau ở Ngân hàng Mở rộng SGK.',
    target: 20,
    xp: 80,
    gold: 50,
    gems: 3,
    color: '#14B8A6',
    iconKey: 'compass',
    getProgress: (p) => Math.min(20, getUniqueExtendedCorrectCount(p)),
  },
  {
    id: 'ach-sims-3',
    category: 'learning',
    titleVi: 'Nhà Khoa Học Tương Tác',
    titleEn: 'Interactive Lab Pioneer',
    descriptionVi: 'Thực hành thành công tại 3 mô phỏng giáo dục khác nhau.',
    target: 3,
    xp: 70,
    gold: 45,
    gems: 2,
    color: '#EC4899',
    iconKey: 'sparkles',
    getProgress: (p) => Math.min(3, getExploredSimLabsCount(p)),
  },
  {
    id: 'ach-daily-3',
    category: 'consistency',
    titleVi: 'Chăm Chỉ Mỗi Ngày',
    titleEn: 'Daily Quest Hero',
    descriptionVi: 'Hoàn thành và nhận thưởng 3 Nhiệm vụ ngày.',
    target: 3,
    xp: 60,
    gold: 40,
    gems: 2,
    color: '#8B5CF6',
    iconKey: 'calendar',
    getProgress: (p) =>
      Math.min(
        3,
        p.awardedEventIds.filter((e) => e.startsWith('dq:')).length +
          (p.dailyQuest.claimedIds.length > 0 &&
          !p.awardedEventIds.some((e) => e.startsWith(`dq:${p.dailyQuest.dateKey}:`))
            ? p.dailyQuest.claimedIds.length
            : 0)
      ),
  },
  {
    id: 'ach-collector-3',
    category: 'collection',
    titleVi: 'Nhà Sưu Tầm Phong Cách',
    titleEn: 'Style Collector',
    descriptionVi: 'Mở khóa 3 trang phục hoặc phụ kiện bằng Vàng học tập.',
    target: 3,
    xp: 50,
    gold: 30,
    gems: 2,
    color: '#A855F7',
    iconKey: 'bag',
    getProgress: (p) => Math.min(3, getUnlockedCosmeticsCount(p)),
  },
  {
    id: 'ach-level-5',
    category: 'consistency',
    titleVi: 'Hiệp Sĩ Ngữ Pháp (Level 5)',
    titleEn: 'Grammar Knight',
    descriptionVi: 'Tích lũy kinh nghiệm học tập để đạt Level 5.',
    target: 5,
    xp: 100,
    gold: 60,
    gems: 4,
    color: '#6366F1',
    iconKey: 'crown',
    getProgress: (p) => Math.min(5, p.level),
  },
  {
    id: 'ach-minigame-3',
    category: 'learning',
    titleVi: 'Ngôi Sao Mini Game',
    titleEn: 'Mini Game Star',
    descriptionVi: 'Hoàn thành xuất sắc 3 Mini Game khác nhau trong Khu Giải Trí Học Tập.',
    target: 3,
    xp: 90,
    gold: 60,
    gems: 3,
    color: '#F97316',
    iconKey: 'sparkles',
    getProgress: (p) => {
      const won = new Set(
        p.awardedEventIds
          .filter((e) => e.startsWith('minigame-win:'))
          .map((e) => e.split(':')[1])
      );
      return Math.min(3, won.size);
    },
  },
  {
    id: 'ach-boss-1',
    category: 'mastery',
    titleVi: 'Người Chiến Thắng Boss',
    titleEn: 'First Boss Vanquisher',
    descriptionVi: 'Đánh bại Boss đầu tiên trong Đấu Trường Boss Tiếng Anh 4 & 5.',
    target: 1,
    xp: 120,
    gold: 80,
    gems: 4,
    color: '#EF4444',
    iconKey: 'shield',
    getProgress: (p) => {
      const defeated = new Set(
        p.awardedEventIds
          .filter((e) => e.startsWith('boss-win:'))
          .map((e) => e.split(':')[1])
      );
      return Math.min(1, defeated.size);
    },
  },
  {
    id: 'ach-boss-6',
    category: 'mastery',
    titleVi: 'Huyền Thoại Đảo Bay (6 Boss)',
    titleEn: 'Grand Boss Champion',
    descriptionVi: 'Chinh phục trọn bộ 6 Boss Học kỳ I & II bao gồm cả Final Boss.',
    target: 6,
    xp: 300,
    gold: 200,
    gems: 12,
    color: '#F59E0B',
    iconKey: 'crown',
    getProgress: (p) => {
      const defeated = new Set(
        p.awardedEventIds
          .filter((e) => e.startsWith('boss-win:'))
          .map((e) => e.split(':')[1])
      );
      return Math.min(6, defeated.size);
    },
  },
];

export function evaluateNewlyUnlockedAchievements(
  progress: PlayerProgressData
): AchievementDef[] {
  const already = new Set(progress.unlockedAchievementIds || []);
  return ACHIEVEMENT_CATALOG.filter(
    (ach) => !already.has(ach.id) && ach.getProgress(progress) >= ach.target
  );
}

export function getUnitCompletionStats(progress: PlayerProgressData, grade: GradeLevel = 4) {
  const units = grade === 5 ? GRADE_5_UNITS : ALL_20_UNITS;
  const threshold = grade === 5 ? 6 : 8;
  const threeStarThreshold = grade === 5 ? 10 : 12;
  const completedSet = new Set(progress.completedUnitIds || []);

  return units.map((unit) => {
    const unitAttempts = progress.attemptsHistory.filter((a) => a.unitId === unit.id);
    const uniqueCorrect = new Set(
      unitAttempts.filter((a) => a.isCorrect).map((a) => a.questionId)
    ).size;
    const isCompleted = completedSet.has(unit.id) || uniqueCorrect >= threshold;
    // Preserve >= 2 stars when unit is recorded in completedUnitIds even after 80-attempt cloud trim on a 2nd device
    const computedStars: 0 | 1 | 2 | 3 =
      uniqueCorrect >= threeStarThreshold
        ? 3
        : uniqueCorrect >= threshold
          ? 2
          : uniqueCorrect >= 3
            ? 1
            : 0;
    const stars: 0 | 1 | 2 | 3 = isCompleted
      ? (Math.max(2, computedStars) as 2 | 3)
      : computedStars;
    return {
      unit,
      uniqueCorrect: isCompleted ? Math.max(uniqueCorrect, threshold) : uniqueCorrect,
      isCompleted,
      stars,
    };
  });
}

export function getTotalGradeStars(progress: PlayerProgressData, grade: GradeLevel): number {
  if (grade === 5) {
    return getUnitCompletionStats(progress, 5).reduce((sum, u) => sum + u.stars, 0);
  }
  return getTotalOfficialStars(progress);
}

export const AVATAR_IDS: AvatarId[] = [
  'explorer-boy',
  'explorer-girl',
  'wizard',
  'knight',
  'robot',
  'space-explorer',
];

export const PET_IDS: PetId[] = ['baby-dragon', 'magic-owl', 'little-fox', 'robot-pet'];
