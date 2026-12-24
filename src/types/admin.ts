import type {
  AppRoute,
  DifficultyLevel,
  GradeLevel,
  GradingPolicy,
  QuestionItem,
  QuestionOption,
  QuestionType,
  ReviewStatus,
  SourceType,
} from './curriculum';

export type SiteFeatureId =
  | 'official-review'
  | 'extended-practice'
  | 'skill-training'
  | 'adventure-map'
  | 'interactive-lab'
  | 'vocab-grammar'
  | 'mistakes'
  | 'mini-games'
  | 'boss-battle'
  | 'hall-of-fame'
  | 'avatar-pet'
  | 'reports';

export interface SiteFeatureMeta {
  id: SiteFeatureId;
  labelVi: string;
  descriptionVi: string;
  group: 'study' | 'play' | 'profile';
}

export const SITE_FEATURE_CATALOG: SiteFeatureMeta[] = [
  {
    id: 'vocab-grammar',
    labelVi: 'Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp',
    descriptionVi: 'Từ vựng có hình & phát âm, Flashcard, Luyện từ vựng, Ngữ âm & Ngữ pháp',
    group: 'study',
  },
  {
    id: 'adventure-map',
    labelVi: 'Học Theo Unit (20 Unit HK1 & HK2)',
    descriptionVi: 'Bản đồ học trọn gói theo từng Unit 1–20 Global Success (HK1 & HK2)',
    group: 'study',
  },
  {
    id: 'interactive-lab',
    labelVi: 'Phòng Phonics – Ngữ Âm, Trọng Âm & 8 Mô Phỏng',
    descriptionVi: 'Cặp âm Unit 1–15, Trọng âm Unit 16–20, Luyện nói & 8 mô phỏng ngữ cảnh HK1–HK2',
    group: 'study',
  },
  {
    id: 'skill-training',
    labelVi: 'Luyện theo Dạng bài',
    descriptionVi: 'Rèn riêng từng kỹ năng (Nghe, Đồng hồ, Sắp xếp, Điền từ...)',
    group: 'study',
  },
  {
    id: 'official-review',
    labelVi: 'Ôn Thi & Đề Kiểm Tra HK1 · HK2',
    descriptionVi: '10 mã đề thi thử (HK1 & HK2) cùng đề cương chuyên đề HK1 (25 phần) và HK2 (Unit 11–20)',
    group: 'study',
  },
  {
    id: 'extended-practice',
    labelVi: 'Luyện Đề Mở Rộng SGK',
    descriptionVi: 'Ngân hàng câu hỏi mở rộng theo Unit và mức độ Dễ · Vừa · Khó',
    group: 'study',
  },
  {
    id: 'mistakes',
    labelVi: 'Sổ Tay Câu Sai',
    descriptionVi: 'Tự động lưu lại các câu làm sai để học sinh ôn tập và sửa lỗi',
    group: 'study',
  },
  {
    id: 'mini-games',
    labelVi: 'Kho 8 Trò Chơi Ôn Tập',
    descriptionVi: 'Thu hoạch, Đua xe, Kho báu, Ô chữ, Rung chuông vàng, Lật thẻ...',
    group: 'play',
  },
  {
    id: 'boss-battle',
    labelVi: 'Đấu Trường 6 Boss',
    descriptionVi: 'Thử thách tổng hợp kiến thức HK1 & HK2 theo hình thức đấu Boss',
    group: 'play',
  },
  {
    id: 'reports',
    labelVi: 'Báo Cáo Học Tập',
    descriptionVi: 'Thống kê tiến độ, độ thành thạo theo 20 Unit và 25 Part',
    group: 'profile',
  },
  {
    id: 'hall-of-fame',
    labelVi: 'Đại Sảnh Vinh Danh & Huy Hiệu',
    descriptionVi: 'Bảng nhiệm vụ ngày, huy hiệu thành tích và huy chương 20 Unit',
    group: 'profile',
  },
  {
    id: 'avatar-pet',
    labelVi: 'Nhân Vật & Thú Cưng',
    descriptionVi: 'Tùy chỉnh chiến binh 3D, trang bị và thú cưng đồng hành',
    group: 'profile',
  },
];

export const ALL_FEATURE_IDS: SiteFeatureId[] = SITE_FEATURE_CATALOG.map((f) => f.id);

export const ALL_G4_UNIT_IDS: string[] = [
  'starter',
  'unit-1',
  'unit-2',
  'unit-3',
  'unit-4',
  'unit-5',
  'review-1',
  'unit-6',
  'unit-7',
  'unit-8',
  'unit-9',
  'unit-10',
  'review-2',
  'review',
  'unit-11',
  'unit-12',
  'unit-13',
  'unit-14',
  'unit-15',
  'review-3',
  'unit-16',
  'unit-17',
  'unit-18',
  'unit-19',
  'unit-20',
  'review-4',
];

export const ALL_G5_UNIT_IDS: string[] = [
  'g5-starter',
  'g5-unit-1',
  'g5-unit-2',
  'g5-unit-3',
  'g5-unit-4',
  'g5-unit-5',
  'g5-review-1',
  'g5-unit-6',
  'g5-unit-7',
  'g5-unit-8',
  'g5-unit-9',
  'g5-unit-10',
  'g5-review-2',
  'g5-unit-11',
  'g5-unit-12',
  'g5-unit-13',
  'g5-unit-14',
  'g5-unit-15',
  'g5-review-3',
  'g5-unit-16',
  'g5-unit-17',
  'g5-unit-18',
  'g5-unit-19',
  'g5-unit-20',
  'g5-review-4',
];

export const ALL_UNIT_IDS: string[] = [...ALL_G4_UNIT_IDS, ...ALL_G5_UNIT_IDS];

export const ALL_G4_VOCAB_UNIT_IDS: string[] = [
  'starter',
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
];

export const ALL_G5_VOCAB_UNIT_IDS: string[] = [
  'g5-starter',
  'g5-unit-1',
  'g5-unit-2',
  'g5-unit-3',
  'g5-unit-4',
  'g5-unit-5',
  'g5-unit-6',
  'g5-unit-7',
  'g5-unit-8',
  'g5-unit-9',
  'g5-unit-10',
  'g5-unit-11',
  'g5-unit-12',
  'g5-unit-13',
  'g5-unit-14',
  'g5-unit-15',
  'g5-unit-16',
  'g5-unit-17',
  'g5-unit-18',
  'g5-unit-19',
  'g5-unit-20',
];

export const ALL_VOCAB_UNIT_IDS: string[] = [...ALL_G4_VOCAB_UNIT_IDS, ...ALL_G5_VOCAB_UNIT_IDS];

export const ALL_MINI_GAME_IDS: string[] = [
  'rabbit-harvest',
  'english-racing',
  'treasure-hunt',
  'space-adventure',
  'word-puzzle',
  'golden-bell',
  'memory-cards',
  'balloon-pop',
];

export interface SiteConfigData {
  enabledGrades: GradeLevel[];
  guestAllowedGrades: GradeLevel[];
  hiddenFeatures: SiteFeatureId[];
  hiddenUnitIds: string[];
  hiddenQuestionIds: string[];
  deletedQuestionIds: string[];
  hiddenMiniGameIds: string[];
  hiddenBossIds: string[];
  hiddenVocabUnitIds: string[];
  requireStudentLogin: boolean;
  guestAccessEnabled: boolean;
  guestAllowedFeatures: SiteFeatureId[];
  guestAllowedUnitIds: string[];
  guestAllowedMiniGameIds: string[];
  guestAllowedVocabUnitIds: string[];
  allowSelfRequestAccess: boolean;
  defaultMaxDevices: 1 | 2;
  contentVersion: number;
  bundleChunkCount: number;
  announcementEnabled: boolean;
  announcementText: string;
  supportContactLabel: string;
  supportContactUrl: string;
  unitHeyzineLinks: Record<string, string>;
}

export const DEFAULT_ENABLED_GRADES: GradeLevel[] = [4, 5];

export const DEFAULT_GUEST_ALLOWED_GRADES: GradeLevel[] = [4, 5];

export const DEFAULT_GUEST_ALLOWED_FEATURES: SiteFeatureId[] = [
  'vocab-grammar',
  'adventure-map',
  'interactive-lab',
];

export const DEFAULT_GUEST_ALLOWED_UNIT_IDS: string[] = ['unit-1', 'unit-2', 'g5-unit-1', 'g5-unit-2'];

export const DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS: string[] = ['rabbit-harvest', 'memory-cards'];

export const DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS: string[] = [
  'starter',
  'unit-1',
  'unit-2',
  'g5-starter',
  'g5-unit-1',
  'g5-unit-2',
];

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  enabledGrades: [...DEFAULT_ENABLED_GRADES],
  guestAllowedGrades: [...DEFAULT_GUEST_ALLOWED_GRADES],
  hiddenFeatures: [],
  hiddenUnitIds: [],
  hiddenQuestionIds: [],
  deletedQuestionIds: [],
  hiddenMiniGameIds: [],
  hiddenBossIds: [],
  hiddenVocabUnitIds: [],
  requireStudentLogin: true,
  guestAccessEnabled: false,
  guestAllowedFeatures: [...DEFAULT_GUEST_ALLOWED_FEATURES],
  guestAllowedUnitIds: [...DEFAULT_GUEST_ALLOWED_UNIT_IDS],
  guestAllowedMiniGameIds: [...DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS],
  guestAllowedVocabUnitIds: [...DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS],
  allowSelfRequestAccess: false,
  defaultMaxDevices: 2,
  contentVersion: 0,
  bundleChunkCount: 0,
  announcementEnabled: false,
  announcementText: '',
  supportContactLabel: 'Nhắn Admin Đội Chiến binh',
  supportContactUrl: '',
  unitHeyzineLinks: {},
};

/**
 * Validates Admin support contact URLs strictly to safe schemes only
 * (https://, http://, tel:, mailto:). Blocks javascript: or arbitrary schemes.
 */
export function sanitizeSupportContactUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 300);
  if (!trimmed) return '';
  // Allow plain Vietnamese phone numbers (e.g. 0912345678) by normalizing to tel:
  if (/^[0-9+\-.\s()]{8,20}$/.test(trimmed)) {
    const digits = trimmed.replace(/[^0-9+]/g, '');
    return digits.length >= 8 ? `tel:${digits}` : '';
  }
  const schemeMatch = /^(https?:\/\/|tel:|mailto:)([^\s]+)$/i.exec(trimmed);
  if (schemeMatch) {
    return `${schemeMatch[1].toLowerCase()}${schemeMatch[2]}`;
  }
  return '';
}

export const HEYZINE_G4_UNIT_IDS: string[] = Array.from({ length: 20 }, (_, i) => `unit-${i + 1}`);
export const HEYZINE_G5_UNIT_IDS: string[] = Array.from({ length: 20 }, (_, i) => `g5-unit-${i + 1}`);
export const HEYZINE_UNIT_IDS: string[] = [...HEYZINE_G4_UNIT_IDS, ...HEYZINE_G5_UNIT_IDS];

/**
 * Extracts and validates a Heyzine flipbook URL from either a direct link or a
 * pasted Heyzine <iframe> embed snippet. Strictly enforces https:// on
 * heyzine.com, *.heyzine.com, aflip.in, or *.aflip.in and blocks javascript:,
 * data:, http:, and foreign origins.
 */
export function sanitizeHeyzineUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let candidate = trimmed;
  // Support teachers pasting a full <iframe src="https://..."></iframe> snippet
  if (trimmed.includes('<iframe') || /\bsrc\s*=/i.test(trimmed)) {
    const srcMatch = trimmed.match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (!srcMatch) return '';
    candidate = (srcMatch[1] || srcMatch[2] || '').trim();
  }

  if (!candidate || /\s/.test(candidate)) return '';

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return '';
    const host = parsed.hostname.toLowerCase();
    const isRootHeyzine = host === 'heyzine.com' || host === 'aflip.in';
    const isSubdomainHeyzine = host.endsWith('.heyzine.com') || host.endsWith('.aflip.in');
    if (!isRootHeyzine && !isSubdomainHeyzine) return '';
    // Bare root heyzine.com/ or aflip.in/ is not a flipbook; custom subdomains (e.g. doichienbinh.aflip.in) may use root or path
    if (isRootHeyzine && (!parsed.pathname || parsed.pathname === '/')) return '';
    const normalized = parsed.toString();
    if (normalized.length > 300 || /\s/.test(normalized)) return '';
    return normalized;
  } catch {
    return '';
  }
}

/**
 * Sanitizes a unitId -> Heyzine URL map to valid Unit 1..20 entries only.
 */
export function sanitizeUnitHeyzineLinks(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const unitId of HEYZINE_UNIT_IDS) {
    const cleaned = sanitizeHeyzineUrl((raw as Record<string, unknown>)[unitId]);
    if (cleaned) {
      result[unitId] = cleaned;
    }
  }
  return result;
}

export interface AdminQuestionRecord extends QuestionItem {
  origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
  isHidden: boolean;
  updatedByUid?: string;
}

export type StudentStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';
export type StudentRole = 'STUDENT' | 'ADMIN';

export interface StudentDevice {
  deviceId: string;
  label: string;
  firstSeenAtMs: number;
  lastSeenAtMs: number;
}

export interface StudentAccount {
  studentKey: string;
  email: string;
  fullName: string;
  className: string;
  status: StudentStatus;
  role: StudentRole;
  uid: string;
  maxDevices: 1 | 2;
  devices: StudentDevice[];
  allowedGrades?: GradeLevel[];
  useCustomPermissions: boolean;
  allowedFeatures: SiteFeatureId[];
  allowedUnitIds: string[];
  note: string;
  createdAtMs?: number;
  updatedAtMs?: number;
  lastLoginAtMs?: number;
  expiresAtMs?: number;
  approvalEmailSentAtMs?: number;
  activeSessionId?: string;
  activeDeviceId?: string;
  activeDeviceLabel?: string;
  activeSessionAtMs?: number;
}

export interface ParsedImportQuestion {
  tempId: string;
  selected: boolean;
  sourceType: SourceType;
  unitId: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  instruction: string;
  questionText: string;
  options?: QuestionOption[];
  correctOptionIds?: string[];
  acceptedAnswers?: string[];
  wordTokens?: string[];
  letterTiles?: string[];
  explanationVi: string;
  grammarPoint: string;
  vocabularyTags: string[];
  gradingPolicy: GradingPolicy;
  reviewStatus: ReviewStatus;
  imageAssets?: string[];
  warningVi?: string;
  sourceFileName?: string;
  isDuplicateInBank?: boolean;
  duplicateReasonVi?: string;
}

export function isRouteControllableFeature(page: AppRoute['page']): page is SiteFeatureId {
  return (ALL_FEATURE_IDS as string[]).includes(page);
}
