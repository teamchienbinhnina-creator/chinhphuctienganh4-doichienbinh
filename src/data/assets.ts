import heroFloatingIslandsImg from '../assets/images/hero_floating_islands_1796705507633.jpg';
import avatarExplorerBoyFallbackImg from '../assets/images/avatar_explorer_boy_1796705510444.jpg';
import avatarExplorerGirlImg from '../assets/images/avatar_explorer_girl_1796705505245.jpg';
import avatarWizardImg from '../assets/images/avatar_wizard_3d_1796718072663.jpg';
import avatarKnightImg from '../assets/images/avatar_knight_3d_1796718075288.jpg';
import avatarSpaceImg from '../assets/images/avatar_space_3d_1796718075532.jpg';
import petBabyDragonImg from '../assets/images/pet_baby_dragon_1796705513096.jpg';
import petMagicOwlImg from '../assets/images/pet_magic_owl_1796718068943.jpg';
import petLittleFoxImg from '../assets/images/pet_little_fox_1796718070475.jpg';
import petRobotCompanionImg from '../assets/images/pet_robot_companion_1796718077525.jpg';
import islandOfficialReviewImg from '../assets/images/island_official_review_1796719422929.jpg';
import islandExtendedPracticeImg from '../assets/images/island_extended_practice_1796719423262.jpg';
import islandInteractiveLabImg from '../assets/images/island_interactive_lab_1796719425376.jpg';
import islandMiniGamesImg from '../assets/images/island_mini_games_1796719427661.jpg';
import islandBossBattleImg from '../assets/images/island_boss_battle_1796719426433.jpg';
import gearGoldenCrownImg from '../assets/images/gear_golden_crown_1796721890426.jpg';
import gearWizardHatImg from '../assets/images/gear_wizard_hat_1796721888190.jpg';
import gearRoyalCapeImg from '../assets/images/gear_royal_cape_1796721892501.jpg';
import gearStarArmorImg from '../assets/images/gear_star_armor_1796721893792.jpg';
import gearSkyWingsImg from '../assets/images/gear_sky_wings_1796721892782.jpg';
import gearStarWandImg from '../assets/images/gear_star_wand_1796721893583.jpg';

export const STUDIO_BACKDROPS = {
  floatingIsland: '/assets/aistudio/image_4dda1329.png',
  heroWarrior: '/assets/aistudio/image_05c15982.png',
  skyTrack: '/assets/aistudio/image_24842b74.png',
} as const;

export const EQUIPMENT_ITEM_IMAGES: Partial<Record<string, string>> = {
  'hat-golden-crown': gearGoldenCrownImg,
  'pet-acc-crown': gearGoldenCrownImg,
  'hat-wizard-star': gearWizardHatImg,
  'outfit-royal-cape': gearRoyalCapeImg,
  'outfit-star-armor': gearStarArmorImg,
  'acc-angel-wings': gearSkyWingsImg,
  'acc-magic-wand': gearStarWandImg,
};

export const PORTAL_ISLAND_IMAGES = {
  'official-review': islandOfficialReviewImg,
  'extended-practice': islandExtendedPracticeImg,
  'adventure-map': STUDIO_BACKDROPS.floatingIsland,
  'interactive-lab': islandInteractiveLabImg,
  'mini-games': islandMiniGamesImg,
  'boss-battle': islandBossBattleImg,
} as const;

export const GENERATED_IMAGES = {
  heroFloatingIslands: heroFloatingIslandsImg,
  avatarExplorerBoy: STUDIO_BACKDROPS.heroWarrior,
  avatarExplorerBoyAlt: avatarExplorerBoyFallbackImg,
  avatarExplorerGirl: avatarExplorerGirlImg,
  avatarWizard: avatarWizardImg,
  avatarKnight: avatarKnightImg,
  avatarSpace: avatarSpaceImg,
  petBabyDragon: petBabyDragonImg,
  petMagicOwl: petMagicOwlImg,
  petLittleFox: petLittleFoxImg,
  petRobotCompanion: petRobotCompanionImg,
} as const;

export const AVATAR_CATALOG = [
  {
    id: 'explorer-boy' as const,
    name: 'Explorer Boy',
    nameVi: 'Chiến Binh Ánh Sao',
    roleVi: 'Cậu bé thám hiểm',
    descriptionVi: 'Năng động, mang quyền trượng ngôi sao dẫn đầu hành trình khám phá 10 hòn đảo tiếng Anh.',
    image: GENERATED_IMAGES.avatarExplorerBoy,
    badgeColor: '#38BDF8',
  },
  {
    id: 'explorer-girl' as const,
    name: 'Explorer Girl',
    nameVi: 'Nữ Thám Hiểm Ánh Sáng',
    roleVi: 'Cô bé thám hiểm',
    descriptionVi: 'Thông minh, sắc bén cùng gậy pha lê dẫn đầu mọi thử thách từ vựng và đọc hiểu.',
    image: GENERATED_IMAGES.avatarExplorerGirl,
    badgeColor: '#7C3AED',
  },
  {
    id: 'wizard' as const,
    name: 'Wizard',
    nameVi: 'Phù Thủy Ngữ Pháp',
    roleVi: 'Bậc thầy phép thuật',
    descriptionVi: 'Am hiểu mọi công thức câu, thì quá khứ và phép thuật ngữ âm của vương quốc đảo bay.',
    image: GENERATED_IMAGES.avatarWizard,
    badgeColor: '#8B5CF6',
  },
  {
    id: 'knight' as const,
    name: 'Knight',
    nameVi: 'Hiệp Sĩ Đảo Bay',
    roleVi: 'Chiến binh hộ vệ',
    descriptionVi: 'Dũng cảm mang khiên ngôi sao và đôi cánh vàng, sẵn sàng đối đầu mọi Boss học kỳ 1.',
    image: GENERATED_IMAGES.avatarKnight,
    badgeColor: '#F59E0B',
  },
  {
    id: 'space-explorer' as const,
    name: 'Space Explorer',
    nameVi: 'Phi Hành Gia Nhí',
    roleVi: 'Nhà du hành bầu trời',
    descriptionVi: 'Sở hữu bản đồ sao phát sáng, bay qua các tòa tháp tri thức trên bầu trời Tiếng Anh 4.',
    image: GENERATED_IMAGES.avatarSpace,
    badgeColor: '#0EA5E9',
  },
  {
    id: 'robot' as const,
    name: 'Robot',
    nameVi: 'Robot Siêu Trí Nhớ',
    roleVi: 'Trợ lý công nghệ',
    descriptionVi: 'Ghi nhớ chính xác từng chữ cái, thời gian trên đồng hồ và giúp em sửa lỗi cực nhanh.',
    image: null,
    badgeColor: '#22C55E',
  },
];

export const PET_CATALOG = [
  {
    id: 'baby-dragon' as const,
    name: 'Baby Dragon',
    nameVi: 'Rồng Con Tí Hon',
    traitVi: 'Nhiệt huyết · Cổ vũ chuỗi đúng',
    descriptionVi: 'Vỗ đôi cánh vàng rực rỡ ăn mừng mỗi khi em trả lời chính xác và vượt qua thử thách!',
    image: GENERATED_IMAGES.petBabyDragon,
    accent: '#22C55E',
  },
  {
    id: 'magic-owl' as const,
    name: 'Magic Owl',
    nameVi: 'Cú Mèo Phép Thuật',
    traitVi: 'Thông thái · Bậc thầy ngữ pháp',
    descriptionVi: 'Người bạn thông thái mang huy hiệu ngôi sao, luôn đồng hành cùng em ôn luyện đề cương.',
    image: GENERATED_IMAGES.petMagicOwl,
    accent: '#7C3AED',
  },
  {
    id: 'little-fox' as const,
    name: 'Little Fox',
    nameVi: 'Cáo Nhỏ Nhanh Nhẹn',
    traitVi: 'Lanh lợi · Khám phá 10 hòn đảo',
    descriptionVi: 'Chú cáo bầu trời với đuôi bụi sao lấp lánh, luôn hào hứng tiếp năng lượng trên mọi chặng đường.',
    image: GENERATED_IMAGES.petLittleFox,
    accent: '#FB923C',
  },
  {
    id: 'robot-pet' as const,
    name: 'Robot Pet',
    nameVi: 'Robot Đồng Hành',
    traitVi: 'Chính xác · Đếm điểm thưởng',
    descriptionVi: 'Trợ lý robot ánh sao đáng yêu giúp nhắc lịch học, giữ vững chuỗi đúng và cổ vũ mỗi ngày.',
    image: GENERATED_IMAGES.petRobotCompanion,
    accent: '#38BDF8',
  },
];
