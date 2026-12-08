export const GENERATED_IMAGES = {
  heroFloatingIslands: '/src/assets/images/hero_floating_islands_1796705507633.jpg',
  avatarExplorerBoy: '/src/assets/images/avatar_explorer_boy_1796705510444.jpg',
  avatarExplorerGirl: '/src/assets/images/avatar_explorer_girl_1796705505245.jpg',
  petBabyDragon: '/src/assets/images/pet_baby_dragon_1796705513096.jpg',
} as const;

export const AVATAR_CATALOG = [
  {
    id: 'explorer-boy' as const,
    name: 'Explorer Boy',
    nameVi: 'Cậu Bé Thám Hiểm',
    descriptionVi: 'Năng động, thích khám phá các vùng đất tiếng Anh.',
    image: GENERATED_IMAGES.avatarExplorerBoy,
    badgeColor: '#38BDF8',
  },
  {
    id: 'explorer-girl' as const,
    name: 'Explorer Girl',
    nameVi: 'Cô Bé Thám Hiểm',
    descriptionVi: 'Thông minh, dẫn đầu mọi nhiệm vụ từ vựng.',
    image: GENERATED_IMAGES.avatarExplorerGirl,
    badgeColor: '#7C3AED',
  },
  {
    id: 'wizard' as const,
    name: 'Wizard',
    nameVi: 'Phù Thủy Ngữ Pháp',
    descriptionVi: 'Am hiểu mọi công thức câu và phép thuật ngữ âm.',
    image: null,
    badgeColor: '#8B5CF6',
  },
  {
    id: 'knight' as const,
    name: 'Knight',
    nameVi: 'Hiệp Sĩ Chiến Binh',
    descriptionVi: 'Dũng cảm chinh phục thử thách khó nhất.',
    image: null,
    badgeColor: '#FB923C',
  },
  {
    id: 'robot' as const,
    name: 'Robot',
    nameVi: 'Robot Siêu Trí Nhớ',
    descriptionVi: 'Ghi nhớ chính xác từng chữ cái và thời gian.',
    image: null,
    badgeColor: '#0EA5E9',
  },
  {
    id: 'space-explorer' as const,
    name: 'Space Explorer',
    nameVi: 'Phi Hành Gia Nhí',
    descriptionVi: 'Bay giữa những hòn đảo tri thức trên bầu trời.',
    image: null,
    badgeColor: '#22C55E',
  },
];

export const PET_CATALOG = [
  {
    id: 'baby-dragon' as const,
    name: 'Baby Dragon',
    nameVi: 'Rồng Con Tí Hon',
    descriptionVi: 'Vỗ cánh cổ vũ mỗi khi bạn trả lời đúng!',
    image: GENERATED_IMAGES.petBabyDragon,
    accent: '#22C55E',
  },
  {
    id: 'magic-owl' as const,
    name: 'Magic Owl',
    nameVi: 'Cú Mèo Phép Thuật',
    descriptionVi: 'Người bạn thông thái giúp bạn ôn tập ngữ pháp.',
    image: null,
    accent: '#7C3AED',
  },
  {
    id: 'little-fox' as const,
    name: 'Little Fox',
    nameVi: 'Cáo Nhỏ Nhanh Nhẹn',
    descriptionVi: 'Luôn hào hứng đồng hành qua 10 hòn đảo.',
    image: null,
    accent: '#FB923C',
  },
  {
    id: 'robot-pet' as const,
    name: 'Robot Pet',
    nameVi: 'Cún Robot Thông Minh',
    descriptionVi: 'Nhắc lịch ôn bài và đếm điểm thưởng siêu chuẩn.',
    image: null,
    accent: '#38BDF8',
  },
];
