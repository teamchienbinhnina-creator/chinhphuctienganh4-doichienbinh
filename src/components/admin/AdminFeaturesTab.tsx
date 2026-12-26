import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Globe,
  Link2,
  Lock,
  Megaphone,
  MessageCircle,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  ALL_FEATURE_IDS,
  ALL_G4_UNIT_IDS,
  ALL_G5_UNIT_IDS,
  ALL_MINI_GAME_IDS,
  ALL_UNIT_IDS,
  ALL_VOCAB_UNIT_IDS,
  DEFAULT_GUEST_ALLOWED_FEATURES,
  DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS,
  DEFAULT_GUEST_ALLOWED_UNIT_IDS,
  DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS,
  DEFAULT_SITE_CONFIG,
  HEYZINE_G4_UNIT_IDS,
  HEYZINE_G5_UNIT_IDS,
  HEYZINE_UNIT_IDS,
  sanitizeHeyzineUrl,
  sanitizeSupportContactUrl,
  SITE_FEATURE_CATALOG,
  type SiteFeatureId,
} from '../../types/admin';
import type { GradeLevel } from '../../types/curriculum';
import { getStarterUnitForGrade, getUnitByIdAnyGrade, getUnitsForGrade } from '../../data/gradeRegistry';
import { getUnitShortLabel, WORKBOOK_UNIT_MAP } from '../../data/workbookBank';
import { MINI_GAMES_CATALOG } from '../../games/gamePool';
import { useAdmin } from '../../game-engine/AdminContext';
import { EntryScreenPreviewModal, type EntryPreviewMode } from './EntryScreenPreviewModal';

export const AdminFeaturesTab: React.FC = () => {
  const {
    siteConfig,
    toggleFeatureHidden,
    toggleUnitHidden,
    toggleVocabUnitHidden,
    toggleMiniGameHidden,
    toggleGuestFeatureAllowed,
    toggleGuestUnitAllowed,
    toggleGuestVocabUnitAllowed,
    toggleGuestMiniGameAllowed,
    saveSiteConfig,
  } = useAdmin();

  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [bannerText, setBannerText] = useState(siteConfig.announcementText);
  const [bannerEnabled, setBannerEnabled] = useState(siteConfig.announcementEnabled);
  const [supportLabel, setSupportLabel] = useState(
    siteConfig.supportContactLabel || DEFAULT_SITE_CONFIG.supportContactLabel
  );
  const [supportUrl, setSupportUrl] = useState(siteConfig.supportContactUrl || '');
  const [supportError, setSupportError] = useState<string | null>(null);
  const [heyzineDrafts, setHeyzineDrafts] = useState<Record<string, string>>(
    () => ({ ...(siteConfig.unitHeyzineLinks || {}) })
  );
  const [heyzineSemester, setHeyzineSemester] = useState<'hk1' | 'hk2' | 'all'>('hk1');
  const [adminGradeTab, setAdminGradeTab] = useState<GradeLevel>(4);
  const [heyzineBulkError, setHeyzineBulkError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [entryPreviewMode, setEntryPreviewMode] = useState<EntryPreviewMode | null>(null);

  useEffect(() => {
    setBannerText(siteConfig.announcementText);
    setBannerEnabled(siteConfig.announcementEnabled);
    setSupportLabel(siteConfig.supportContactLabel || DEFAULT_SITE_CONFIG.supportContactLabel);
    setSupportUrl(siteConfig.supportContactUrl || '');
    setHeyzineDrafts({ ...(siteConfig.unitHeyzineLinks || {}) });
  }, [
    siteConfig.announcementText,
    siteConfig.announcementEnabled,
    siteConfig.supportContactLabel,
    siteConfig.supportContactUrl,
    siteConfig.unitHeyzineLinks,
  ]);

  const flashNotice = (text: string) => {
    setSavedNotice(text);
    setTimeout(() => setSavedNotice((prev) => (prev === text ? null : prev)), 3800);
  };

  const handleToggleGuestAccess = async () => {
    setSavingKey('guest-master');
    try {
      const next = !siteConfig.guestAccessEnabled;
      await saveSiteConfig({ guestAccessEnabled: next });
      flashNotice(
        next
          ? 'Đã bật chế độ Khách học thử. Người chưa đăng nhập có thể học các phần Admin đã chọn.'
          : 'Đã tắt chế độ Khách. Người dùng cần đăng nhập tài khoản học sinh để vào học.'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const enabledGrades: GradeLevel[] =
    Array.isArray(siteConfig.enabledGrades) && siteConfig.enabledGrades.length > 0
      ? siteConfig.enabledGrades
      : [4, 5];
  const guestAllowedGrades: GradeLevel[] =
    Array.isArray(siteConfig.guestAllowedGrades) && siteConfig.guestAllowedGrades.length > 0
      ? siteConfig.guestAllowedGrades
      : [4, 5];

  const handleToggleEnabledGrade = async (grade: GradeLevel) => {
    const has = enabledGrades.includes(grade);
    const next = has ? enabledGrades.filter((g) => g !== grade) : [...enabledGrades, grade].sort((a, b) => a - b);
    if (next.length === 0) {
      flashNotice('Cần giữ ít nhất 1 khối lớp đang hoạt động trên website.');
      return;
    }
    setSavingKey(`grade-enabled-${grade}`);
    try {
      await saveSiteConfig({ enabledGrades: next });
      flashNotice(has ? `Đã tạm ẩn chương trình Lớp ${grade}.` : `Đã bật chương trình Lớp ${grade} trên website.`);
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGuestGrade = async (grade: GradeLevel) => {
    const has = guestAllowedGrades.includes(grade);
    const next = has
      ? guestAllowedGrades.filter((g) => g !== grade)
      : [...guestAllowedGrades, grade].sort((a, b) => a - b);
    if (next.length === 0) {
      flashNotice('Khách học thử cần được chọn ít nhất 1 khối lớp.');
      return;
    }
    setSavingKey(`grade-guest-${grade}`);
    try {
      await saveSiteConfig({ guestAllowedGrades: next });
      flashNotice(
        has
          ? `Đã khóa Lớp ${grade} với Khách học thử.`
          : `Đã mở Lớp ${grade} cho Khách học thử.`
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleMemberFeature = async (id: SiteFeatureId) => {
    setSavingKey(`member-feat-${id}`);
    try {
      await toggleFeatureHidden(id);
      flashNotice('Đã cập nhật quyền học của Thành viên.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGuestFeature = async (id: SiteFeatureId) => {
    setSavingKey(`guest-feat-${id}`);
    try {
      await toggleGuestFeatureAllowed(id);
      flashNotice('Đã cập nhật quyền học thử của Khách.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleMemberUnit = async (unitId: string) => {
    setSavingKey(`member-unit-${unitId}`);
    try {
      await toggleUnitHidden(unitId);
      flashNotice('Đã cập nhật trạng thái Unit cho Thành viên.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGuestUnit = async (unitId: string) => {
    setSavingKey(`guest-unit-${unitId}`);
    try {
      await toggleGuestUnitAllowed(unitId);
      flashNotice('Đã cập nhật trạng thái Unit cho Khách.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleMemberMiniGame = async (gameId: string) => {
    setSavingKey(`member-game-${gameId}`);
    try {
      await toggleMiniGameHidden(gameId);
      flashNotice('Đã cập nhật quyền chơi trò chơi của Thành viên.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGuestMiniGame = async (gameId: string) => {
    setSavingKey(`guest-game-${gameId}`);
    try {
      await toggleGuestMiniGameAllowed(gameId);
      flashNotice('Đã cập nhật quyền chơi thử trò chơi của Khách.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleMemberVocabUnit = async (vocabUnitId: string) => {
    setSavingKey(`member-vocab-${vocabUnitId}`);
    try {
      await toggleVocabUnitHidden(vocabUnitId);
      flashNotice('Đã cập nhật quyền học Unit trong Sổ Tay Từ Vựng cho Thành viên.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleGuestVocabUnit = async (vocabUnitId: string) => {
    setSavingKey(`guest-vocab-${vocabUnitId}`);
    try {
      await toggleGuestVocabUnitAllowed(vocabUnitId);
      flashNotice('Đã cập nhật quyền xem thử Unit trong Sổ Tay Từ Vựng cho Khách.');
    } finally {
      setSavingKey(null);
    }
  };

  const handlePreset = async (
    mode:
      | 'guest_basic'
      | 'guest_vocab_only'
      | 'member_focus_exam'
      | 'member_all_on'
      | 'guest_features_all'
      | 'guest_features_none'
      | 'guest_games_sample'
      | 'guest_games_all'
      | 'guest_games_none'
      | 'member_games_all'
      | 'member_games_none'
      | 'guest_vocab_basic'
      | 'guest_vocab_u1'
      | 'guest_vocab_all'
      | 'guest_vocab_none'
      | 'member_vocab_all'
      | 'member_vocab_none'
      | 'guest_units_u1'
      | 'guest_units_u1_u2'
      | 'guest_units_all'
      | 'guest_units_none'
      | 'member_units_all'
  ) => {
    setSavingKey(`preset-${mode}`);
    try {
      switch (mode) {
        case 'guest_basic':
          await saveSiteConfig({
            guestAccessEnabled: true,
            guestAllowedFeatures: [...DEFAULT_GUEST_ALLOWED_FEATURES],
            guestAllowedUnitIds: [...DEFAULT_GUEST_ALLOWED_UNIT_IDS],
            guestAllowedVocabUnitIds: [...DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS],
          });
          flashNotice(
            'Đã bật Khách học thử cơ bản (Từ vựng, Bản đồ, Phòng tương tác · Starter & Unit 1–2).'
          );
          break;
        case 'guest_vocab_only':
          await saveSiteConfig({
            guestAccessEnabled: true,
            guestAllowedFeatures: ['vocab-grammar'],
            guestAllowedUnitIds: ['unit-1', 'unit-2'],
            guestAllowedVocabUnitIds: ['starter', 'unit-1', 'unit-2'],
          });
          flashNotice('Đã cấu hình Khách chỉ xem Sổ Tay Từ Vựng & Ngữ Pháp (Starter & Unit 1–2).');
          break;
        case 'member_focus_exam':
          await saveSiteConfig({
            hiddenFeatures: ['mini-games', 'boss-battle', 'avatar-pet'],
          });
          flashNotice(
            'Đã bật chế độ Thành viên tập trung ôn thi (tạm ẩn Trò chơi, Đấu Boss và Nhân vật).'
          );
          break;
        case 'member_all_on':
          await saveSiteConfig({
            hiddenFeatures: [],
            hiddenUnitIds: [],
            hiddenMiniGameIds: [],
            hiddenVocabUnitIds: [],
          });
          flashNotice('Đã mở toàn bộ 12 chức năng, 8 trò chơi và các Unit cho Thành viên đã đăng ký.');
          break;
        case 'guest_features_all':
          await saveSiteConfig({ guestAllowedFeatures: [...ALL_FEATURE_IDS] });
          flashNotice('Đã mở cả 12 chức năng cho Khách.');
          break;
        case 'guest_features_none':
          await saveSiteConfig({ guestAllowedFeatures: [] });
          flashNotice('Đã khóa toàn bộ chức năng của Khách.');
          break;
        case 'guest_games_sample':
          await saveSiteConfig({
            guestAllowedMiniGameIds: [...DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS],
          });
          flashNotice('Đã chọn 2 trò chơi học thử cho Khách (Thỏ Thu Hoạch & Lật Thẻ Từ Vựng).');
          break;
        case 'guest_games_all':
          await saveSiteConfig({ guestAllowedMiniGameIds: [...ALL_MINI_GAME_IDS] });
          flashNotice('Đã mở toàn bộ 8 trò chơi cho Khách.');
          break;
        case 'guest_games_none':
          await saveSiteConfig({ guestAllowedMiniGameIds: [] });
          flashNotice('Đã khóa toàn bộ 8 trò chơi đối với Khách.');
          break;
        case 'member_games_all':
          await saveSiteConfig({ hiddenMiniGameIds: [] });
          flashNotice('Đã mở toàn bộ 8 trò chơi cho Thành viên.');
          break;
        case 'member_games_none':
          await saveSiteConfig({ hiddenMiniGameIds: [...ALL_MINI_GAME_IDS] });
          flashNotice('Đã ẩn toàn bộ 8 trò chơi với Thành viên.');
          break;
        case 'guest_vocab_basic':
          await saveSiteConfig({
            guestAllowedVocabUnitIds: [...DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS],
          });
          flashNotice('Đã mở Starter & Unit 1–2 trong Sổ Tay Từ Vựng cho Khách.');
          break;
        case 'guest_vocab_u1':
          await saveSiteConfig({ guestAllowedVocabUnitIds: ['unit-1'] });
          flashNotice('Đã đặt Khách chỉ xem Unit 1 trong Sổ Tay Từ Vựng.');
          break;
        case 'guest_vocab_all':
          await saveSiteConfig({ guestAllowedVocabUnitIds: [...ALL_VOCAB_UNIT_IDS] });
          flashNotice('Đã mở toàn bộ Starter & 20 Unit Sổ Tay Từ Vựng cho Khách.');
          break;
        case 'guest_vocab_none':
          await saveSiteConfig({ guestAllowedVocabUnitIds: [] });
          flashNotice('Đã khóa toàn bộ các bài Sổ Tay Từ Vựng đối với Khách.');
          break;
        case 'member_vocab_all':
          await saveSiteConfig({ hiddenVocabUnitIds: [] });
          flashNotice('Đã mở toàn bộ Starter & 20 Unit Sổ Tay Từ Vựng cho Thành viên.');
          break;
        case 'member_vocab_none':
          await saveSiteConfig({ hiddenVocabUnitIds: [...ALL_VOCAB_UNIT_IDS] });
          flashNotice('Đã ẩn toàn bộ các bài Sổ Tay Từ Vựng với Thành viên.');
          break;
        case 'guest_units_u1':
          await saveSiteConfig({ guestAllowedUnitIds: ['unit-1'] });
          flashNotice('Đã đặt Khách chỉ học thử Unit 1.');
          break;
        case 'guest_units_u1_u2':
          await saveSiteConfig({ guestAllowedUnitIds: ['unit-1', 'unit-2'] });
          flashNotice('Đã đặt Khách học thử Unit 1 và Unit 2.');
          break;
        case 'guest_units_all':
          await saveSiteConfig({ guestAllowedUnitIds: [...ALL_UNIT_IDS] });
          flashNotice('Đã mở toàn bộ 20 Unit & Review cho Khách.');
          break;
        case 'guest_units_none':
          await saveSiteConfig({ guestAllowedUnitIds: [] });
          flashNotice('Đã khóa toàn bộ Unit đối với Khách.');
          break;
        case 'member_units_all':
          await saveSiteConfig({ hiddenUnitIds: [] });
          flashNotice('Đã mở lại toàn bộ 20 Unit & Review cho Thành viên.');
          break;
      }
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey('banner');
    try {
      await saveSiteConfig({
        announcementEnabled: bannerEnabled,
        announcementText: bannerText.trim(),
      });
      flashNotice('Đã lưu thông báo đầu trang cho học sinh.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveSupportContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSupportError(null);
    const trimmedUrl = supportUrl.trim();
    const cleanedUrl = sanitizeSupportContactUrl(trimmedUrl);
    if (trimmedUrl && !cleanedUrl) {
      setSupportError(
        'Đường dẫn liên hệ chưa hợp lệ. Hãy nhập link bắt đầu bằng https:// (Zalo/Facebook) hoặc số điện thoại.'
      );
      return;
    }
    const cleanedLabel =
      supportLabel.trim().slice(0, 80) || DEFAULT_SITE_CONFIG.supportContactLabel;

    setSavingKey('support');
    try {
      await saveSiteConfig({
        supportContactLabel: cleanedLabel,
        supportContactUrl: cleanedUrl,
      });
      setSupportUrl(cleanedUrl);
      setSupportLabel(cleanedLabel);
      flashNotice(
        cleanedUrl
          ? 'Đã lưu nút liên hệ Admin Đội Chiến binh cho các màn hình khóa và email duyệt.'
          : 'Đã gỡ đường dẫn liên hệ trực tiếp.'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveHeyzineLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setHeyzineBulkError(null);

    const invalidUnits: string[] = [];
    const nextLinks: Record<string, string> = {};

    for (const unitId of HEYZINE_UNIT_IDS) {
      const raw = (heyzineDrafts[unitId] || '').trim();
      if (!raw) continue;
      const cleaned = sanitizeHeyzineUrl(raw);
      if (!cleaned) {
        const label = unitId.startsWith('g5-unit-')
          ? `Lớp 5 · Unit ${unitId.replace('g5-unit-', '')}`
          : `Lớp 4 · Unit ${unitId.replace('unit-', '')}`;
        invalidUnits.push(label);
      } else {
        nextLinks[unitId] = cleaned;
      }
    }

    if (invalidUnits.length > 0) {
      setHeyzineBulkError(
        `Đường dẫn Slide bài học chưa hợp lệ ở: ${invalidUnits.join(', ')}. Hãy dán link https:// hợp lệ (Heyzine, aflip.in, Canva, Google Slides/Drive, FlipHTML5, Genially, YouTube...) hoặc mã nhúng <iframe> (tối đa 600 ký tự).`
      );
      return;
    }

    setSavingKey('heyzine');
    try {
      await saveSiteConfig({ unitHeyzineLinks: nextLinks });
      setHeyzineDrafts(nextLinks);
      const count = Object.keys(nextLinks).length;
      flashNotice(
        count > 0
          ? `Đã lưu đồng bộ ${count} link Slide bài học điện tử cho khu vực Học Theo Unit.`
          : 'Đã gỡ toàn bộ link Slide bài học điện tử.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('resource-exhausted') || msg.includes('Quota exceeded')) {
        setHeyzineBulkError(
          'Hệ thống đang chạm giới hạn lượt ghi Firestore miễn phí hôm nay. Vui lòng thử lại sau khi hạn mức tự đặt lại.'
        );
      } else if (msg.includes('Missing or insufficient permissions') || msg.includes('permission-denied')) {
        setHeyzineBulkError(
          'Không thể ghi cấu hình do phiên đăng nhập quản trị đã hết hạn hoặc quy tắc bảo mật đang cập nhật. Vui lòng tải lại trang, đăng nhập lại tài khoản Admin rồi lưu lại.'
        );
      } else {
        setHeyzineBulkError(
          'Không thể lưu link Slide bài học lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.'
        );
      }
    } finally {
      setSavingKey(null);
    }
  };

  const gradeUnitsForAdmin = getUnitsForGrade(adminGradeTab);
  const gradeStarterForAdmin = getStarterUnitForGrade(adminGradeTab);
  const gradeUnitIdsForAdmin = adminGradeTab === 5 ? ALL_G5_UNIT_IDS : ALL_G4_UNIT_IDS;
  const gradeHeyzineIdsForAdmin = adminGradeTab === 5 ? HEYZINE_G5_UNIT_IDS : HEYZINE_G4_UNIT_IDS;

  const heyzineConfiguredCount = gradeHeyzineIdsForAdmin.filter((uid) =>
    Boolean(sanitizeHeyzineUrl(heyzineDrafts[uid]))
  ).length;
  const heyzineFilteredUnits = gradeUnitsForAdmin.filter((u) =>
    heyzineSemester === 'all' ? true : heyzineSemester === 'hk1' ? u.number <= 10 : u.number >= 11
  );

  const previewCleanSupportUrl = sanitizeSupportContactUrl(supportUrl);

  const hiddenFeatures = Array.isArray(siteConfig.hiddenFeatures) ? siteConfig.hiddenFeatures : [];
  const hiddenUnitIds = Array.isArray(siteConfig.hiddenUnitIds) ? siteConfig.hiddenUnitIds : [];
  const hiddenMiniGameIds = Array.isArray(siteConfig.hiddenMiniGameIds)
    ? siteConfig.hiddenMiniGameIds
    : [];
  const hiddenVocabUnitIds = Array.isArray(siteConfig.hiddenVocabUnitIds)
    ? siteConfig.hiddenVocabUnitIds
    : [];
  const guestAllowedFeatures = Array.isArray(siteConfig.guestAllowedFeatures)
    ? siteConfig.guestAllowedFeatures
    : DEFAULT_GUEST_ALLOWED_FEATURES;
  const guestAllowedUnitIds = Array.isArray(siteConfig.guestAllowedUnitIds)
    ? siteConfig.guestAllowedUnitIds
    : DEFAULT_GUEST_ALLOWED_UNIT_IDS;
  const guestAllowedMiniGameIds = Array.isArray(siteConfig.guestAllowedMiniGameIds)
    ? siteConfig.guestAllowedMiniGameIds
    : DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS;
  const guestAllowedVocabUnitIds = Array.isArray(siteConfig.guestAllowedVocabUnitIds)
    ? siteConfig.guestAllowedVocabUnitIds
    : DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS;

  const memberOpenFeaturesCount = SITE_FEATURE_CATALOG.length - hiddenFeatures.length;
  const memberOpenUnitsCount = ALL_UNIT_IDS.length - hiddenUnitIds.length;
  const memberOpenGamesCount = MINI_GAMES_CATALOG.length - hiddenMiniGameIds.length;
  const memberOpenVocabUnitsCount = ALL_VOCAB_UNIT_IDS.length - hiddenVocabUnitIds.length;
  const guestOpenFeaturesCount = guestAllowedFeatures.length;
  const guestOpenUnitsCount = guestAllowedUnitIds.length;
  const guestOpenGamesCount = guestAllowedMiniGameIds.length;
  const guestOpenVocabUnitsCount = guestAllowedVocabUnitIds.length;
  const guestMiniGamesFeatureOpen = guestAllowedFeatures.includes('mini-games');
  const memberMiniGamesFeatureOpen = !hiddenFeatures.includes('mini-games');
  const guestVocabFeatureOpen = guestAllowedFeatures.includes('vocab-grammar');
  const memberVocabFeatureOpen = !hiddenFeatures.includes('vocab-grammar');

  const groups: Array<{ id: 'study' | 'play' | 'profile'; title: string }> = [
    { id: 'study', title: 'Học tập & Ôn thi chính' },
    { id: 'play', title: 'Trò chơi & Đấu Boss' },
    { id: 'profile', title: 'Vinh danh, Nhân vật & Báo cáo' },
  ];

  return (
    <div className="space-y-5">
      {savedNotice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Role Access Control Overview: Guest vs Registered Member */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0284C7] shrink-0" />
              <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                Phân quyền học tập: Khách &amp; Thành viên đã đăng ký
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Admin chọn độc lập từng chức năng và từng Unit cho{' '}
              <strong className="text-slate-800">Khách (học thử chưa đăng ký)</strong> và{' '}
              <strong className="text-slate-800">Thành viên (học sinh đã được duyệt)</strong>.
              Riêng từng học sinh vẫn có thể tùy biến thêm ở tab <em>Học sinh &amp; Bảo mật</em>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setEntryPreviewMode(siteConfig.guestAccessEnabled ? 'GUEST_ON' : 'GUEST_OFF')
              }
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-[#0369A1] text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Xem màn hình vào web</span>
            </button>

            <button
              type="button"
              disabled={savingKey === 'guest-master'}
              onClick={() => void handleToggleGuestAccess()}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors disabled:opacity-60 ${
                siteConfig.guestAccessEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white'
              }`}
            >
              {siteConfig.guestAccessEnabled ? (
                <>
                  <Globe className="w-4 h-4 shrink-0" />
                  <span>Chế độ Khách: ĐANG BẬT (Nhấn để tắt)</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-[#FCD34D] shrink-0" />
                  <span>Bật chế độ Khách học thử</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Direct Visual Comparison Bar: Guest ON vs Guest OFF Entry Screens */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Eye className="w-4 h-4 text-[#0284C7] shrink-0" />
            <span>Xem trước màn hình hiển thị ngay khi người mới mở website:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEntryPreviewMode('GUEST_ON')}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[#0369A1] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Khi BẬT Chế độ Khách</span>
            </button>
            <button
              type="button"
              onClick={() => setEntryPreviewMode('GUEST_OFF')}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Lock className="w-3.5 h-3.5 shrink-0 text-slate-600" />
              <span>Khi KHÔNG BẬT Chế độ Khách</span>
            </button>
          </div>
        </div>

        {/* Multi-Grade Global Control Bar: Grade 4 + Grade 5 */}
        <div className="rounded-xl bg-[#F3F7F4] border border-[#C6DDD0] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-xs sm:text-sm font-display font-extrabold text-slate-900">
              Hệ thống Đa khối Lớp 4 &amp; Lớp 5 (Global Success)
            </div>
            <p className="text-xs font-medium text-slate-600">
              Bật/tắt từng khối lớp cho toàn hệ thống và cho Khách học thử. Học sinh có thể tự chuyển lớp nếu được cấp quyền cả 2 khối.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {([4, 5] as const).map((g) => {
              const isEnabled = enabledGrades.includes(g);
              const isGuestOk = guestAllowedGrades.includes(g);
              return (
                <div
                  key={g}
                  className={`inline-flex items-center gap-1.5 rounded-xl bg-white border px-2.5 py-1.5 ${
                    g === 5 ? 'border-[#B8D8C6]' : 'border-sky-200'
                  }`}
                >
                  <span
                    className={`text-xs font-extrabold mr-1 ${
                      g === 5 ? 'text-[#164A2E]' : 'text-[#0369A1]'
                    }`}
                  >
                    Lớp {g}:
                  </span>
                  <button
                    type="button"
                    disabled={savingKey === `grade-enabled-${g}`}
                    onClick={() => void handleToggleEnabledGrade(g)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                      isEnabled
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {isEnabled ? 'TV: Mở' : 'TV: Tắt'}
                  </button>
                  <button
                    type="button"
                    disabled={savingKey === `grade-guest-${g}`}
                    onClick={() => void handleToggleGuestGrade(g)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer transition-colors ${
                      isGuestOk
                        ? 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {isGuestOk ? 'Khách: Mở' : 'Khách: Khóa'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two Side-by-Side Role Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            className={`rounded-xl border p-4 space-y-1.5 ${
              siteConfig.guestAccessEnabled
                ? 'bg-sky-50/60 border-sky-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe
                  className={`w-4 h-4 shrink-0 ${
                    siteConfig.guestAccessEnabled ? 'text-[#0284C7]' : 'text-slate-400'
                  }`}
                />
                <span className="text-sm font-display font-extrabold text-slate-900">
                  Khách (Chưa đăng nhập / Chưa đăng ký)
                </span>
              </div>
              <span
                className={`text-xs font-extrabold ${
                  siteConfig.guestAccessEnabled ? 'text-[#0369A1]' : 'text-slate-500'
                }`}
              >
                {siteConfig.guestAccessEnabled ? 'Đang mở học thử' : 'Đang tắt'}
              </span>
            </div>
            <div className="text-xs font-bold text-slate-800 tabular-nums">
              Được phép học: {guestOpenFeaturesCount}/{SITE_FEATURE_CATALOG.length} chức năng ·{' '}
              {guestOpenGamesCount}/{MINI_GAMES_CATALOG.length} trò chơi · {guestOpenUnitsCount}/
              {ALL_UNIT_IDS.length} Unit
            </div>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              Vào học thử trực tiếp không cần đăng nhập Google. Tiến độ lưu tại máy học sinh (0
              lượt ghi Cloud). Các mục khóa sẽ gợi ý đăng ký Thành viên.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span className="text-sm font-display font-extrabold text-slate-900">
                  Thành viên (Học sinh đã đăng ký &amp; duyệt)
                </span>
              </div>
              <span className="text-xs font-extrabold text-emerald-700">Đồng bộ Cloud</span>
            </div>
            <div className="text-xs font-bold text-slate-800 tabular-nums">
              Được phép học: {memberOpenFeaturesCount}/{SITE_FEATURE_CATALOG.length} chức năng ·{' '}
              {memberOpenGamesCount}/{MINI_GAMES_CATALOG.length} trò chơi · {memberOpenUnitsCount}/
              {ALL_UNIT_IDS.length} Unit
            </div>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              Học theo lộ trình lớp học đầy đủ do Admin mở ở cột Thành viên. Tài khoản tạm khóa
              hoặc hết hạn sẽ không thể vượt qua sang chế độ Khách.
            </p>
          </div>
        </div>

        {/* 1-Click Quick Role Presets */}
        <div className="pt-1 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 mr-1">Thiết lập nhanh:</span>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('guest_basic')}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            Khách học thử cơ bản (3 mục · Unit 1–2)
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('guest_vocab_only')}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            Khách chỉ xem Từ vựng (Unit 1–2)
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('member_focus_exam')}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
            <span>Thành viên tập trung ôn thi</span>
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('member_all_on')}
            className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            Mở hết cho Thành viên
          </button>
        </div>
      </section>

      {/* 2-Role Feature Permission Matrix (12 Features x Guest / Member) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden divide-y divide-slate-200/80">
        <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/70">
          <div className="space-y-0.5">
            <h3 className="text-base font-display font-extrabold text-slate-900">
              Bảng phân quyền 12 chức năng (Khách &amp; Thành viên)
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Chạm vào nút <strong>Khách</strong> hoặc <strong>Thành viên</strong> ở mỗi dòng để bật
              hoặc khóa ngay lập tức.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_features_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Mở hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_features_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Khóa hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_all_on')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
            >
              Mở hết Thành viên
            </button>
          </div>
        </div>

        {!siteConfig.guestAccessEnabled && (
          <div className="px-5 py-2.5 bg-amber-50/70 text-xs font-semibold text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Chế độ Khách hiện đang tắt. Admin vẫn có thể chọn trước các mục bên dưới rồi nhấn{' '}
              <strong>&quot;Bật chế độ Khách học thử&quot;</strong> ở trên để áp dụng.
            </span>
          </div>
        )}

        {groups.map((grp) => {
          const items = SITE_FEATURE_CATALOG.filter((f) => f.group === grp.id);
          return (
            <div key={grp.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-display font-extrabold text-slate-900">{grp.title}</h4>
                <div className="hidden sm:flex items-center gap-2 text-[11px] font-extrabold text-slate-500 uppercase tracking-wide pr-1">
                  <span className="w-[106px] text-center">Khách</span>
                  <span className="w-[116px] text-center">Thành viên</span>
                </div>
              </div>

              <div className="space-y-2">
                {items.map((feat) => {
                  const guestAllowed = guestAllowedFeatures.includes(feat.id);
                  const memberAllowed = !hiddenFeatures.includes(feat.id);
                  const busyGuest = savingKey === `guest-feat-${feat.id}`;
                  const busyMember = savingKey === `member-feat-${feat.id}`;

                  return (
                    <div
                      key={feat.id}
                      className="px-4 py-3 rounded-xl border border-slate-200/90 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="text-sm font-bold text-slate-900">{feat.labelVi}</div>
                        <p className="text-xs font-medium text-slate-500 leading-snug">
                          {feat.descriptionVi}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* Guest Toggle */}
                        <button
                          type="button"
                          disabled={busyGuest}
                          onClick={() => void handleToggleGuestFeature(feat.id)}
                          className={`min-h-[36px] min-w-[106px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50 ${
                            guestAllowed
                              ? siteConfig.guestAccessEnabled
                                ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                                : 'bg-sky-100 hover:bg-sky-200 border border-sky-300 text-[#0369A1]'
                              : 'bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-600'
                          }`}
                          title={
                            guestAllowed
                              ? 'Khách được phép vào phần này (nhấn để khóa)'
                              : 'Khách bị khóa phần này (nhấn để mở cho Khách)'
                          }
                        >
                          {guestAllowed ? (
                            <>
                              <Globe className="w-3.5 h-3.5 shrink-0" />
                              <span>Khách: Mở</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3.5 h-3.5 shrink-0" />
                              <span>Khách: Khóa</span>
                            </>
                          )}
                        </button>

                        {/* Member Toggle */}
                        <button
                          type="button"
                          disabled={busyMember}
                          onClick={() => void handleToggleMemberFeature(feat.id)}
                          className={`min-h-[36px] min-w-[116px] px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50 ${
                            memberAllowed
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
                          }`}
                          title={
                            memberAllowed
                              ? 'Thành viên đã đăng ký được phép học phần này (nhấn để ẩn)'
                              : 'Đang ẩn với Thành viên (nhấn để mở lại)'
                          }
                        >
                          {memberAllowed ? (
                            <>
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span>TV: Đang mở</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5 shrink-0" />
                              <span>TV: Đang ẩn</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Per-Game Permission Matrix: Kho 8 Trò Chơi Ôn Tập (Guest vs Member) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Gamepad2 className="w-4 h-4 text-[#0284C7] shrink-0" />
              <h3 className="text-base font-display font-extrabold text-slate-900">
                Phân quyền từng trò chơi trong Kho 8 Trò Chơi Ôn Tập
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Chọn riêng từng trò chơi được mở cho{' '}
              <strong className="text-slate-700">
                Khách ({guestOpenGamesCount}/{MINI_GAMES_CATALOG.length})
              </strong>{' '}
              và{' '}
              <strong className="text-slate-700">
                Thành viên ({memberOpenGamesCount}/{MINI_GAMES_CATALOG.length})
              </strong>
              . Các game khóa với Khách sẽ hiện biểu tượng khóa gợi ý đăng nhập Thành viên.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_games_sample')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Khách: 2 game thử
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_games_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Mở hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_games_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Khóa hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_games_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
            >
              Mở hết TV
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_games_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-200 text-slate-700 hover:text-rose-700 text-xs font-bold cursor-pointer"
            >
              Ẩn hết TV
            </button>
          </div>
        </div>

        {(!guestMiniGamesFeatureOpen || !memberMiniGamesFeatureOpen) && (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-amber-950">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {!guestMiniGamesFeatureOpen && !memberMiniGamesFeatureOpen
                  ? 'Mục "Kho 8 Trò Chơi Ôn Tập" hiện đang khóa cho cả Khách và Thành viên ở bảng 12 chức năng phía trên.'
                  : !guestMiniGamesFeatureOpen
                    ? 'Mục "Kho 8 Trò Chơi Ôn Tập" hiện đang khóa với Khách ở bảng 12 chức năng. Mở mục này để Khách vào chơi thử các game đã chọn.'
                    : 'Mục "Kho 8 Trò Chơi Ôn Tập" hiện đang ẩn với Thành viên ở bảng 12 chức năng.'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {!guestMiniGamesFeatureOpen && (
                <button
                  type="button"
                  disabled={savingKey !== null}
                  onClick={() => void handleToggleGuestFeature('mini-games')}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Mở Kho Game cho Khách
                </button>
              )}
              {!memberMiniGamesFeatureOpen && (
                <button
                  type="button"
                  disabled={savingKey !== null}
                  onClick={() => void handleToggleMemberFeature('mini-games')}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Mở Kho Game cho TV
                </button>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MINI_GAMES_CATALOG.map((game) => {
            const guestAllowed = guestAllowedMiniGameIds.includes(game.id);
            const memberAllowed = !hiddenMiniGameIds.includes(game.id);
            const busyGuest = savingKey === `guest-game-${game.id}`;
            const busyMember = savingKey === `member-game-${game.id}`;

            return (
              <div
                key={game.id}
                className="p-3.5 rounded-xl border border-slate-200/90 bg-white flex flex-col justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: game.accentColor }}
                      aria-hidden="true"
                    />
                    <div className="font-display font-extrabold text-sm text-slate-900 truncate">
                      {game.titleVi}
                    </div>
                  </div>
                  <p className="text-xs font-medium text-slate-500 line-clamp-2 leading-snug">
                    {game.taglineVi}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={busyGuest}
                    onClick={() => void handleToggleGuestMiniGame(game.id)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      guestAllowed
                        ? siteConfig.guestAccessEnabled && guestMiniGamesFeatureOpen
                          ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                          : 'bg-sky-100 hover:bg-sky-200 border border-sky-300 text-[#0369A1]'
                        : 'bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-600'
                    }`}
                    title={
                      guestAllowed
                        ? 'Khách được phép chơi trò này (nhấn để khóa)'
                        : 'Khách bị khóa trò này (nhấn để mở cho Khách)'
                    }
                  >
                    {guestAllowed ? (
                      <Globe className="w-3 h-3 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    <span>{guestAllowed ? 'Khách: Mở' : 'Khách: Khóa'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyMember}
                    onClick={() => void handleToggleMemberMiniGame(game.id)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      memberAllowed
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
                    }`}
                    title={
                      memberAllowed
                        ? 'Thành viên đã đăng ký được phép chơi trò này (nhấn để ẩn)'
                        : 'Đang ẩn với Thành viên (nhấn để mở lại)'
                    }
                  >
                    {memberAllowed ? (
                      <Eye className="w-3 h-3 shrink-0" />
                    ) : (
                      <EyeOff className="w-3 h-3 shrink-0" />
                    )}
                    <span>{memberAllowed ? 'TV: Mở' : 'TV: Ẩn'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Unit Permission Matrix: Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp (Starter + Unit 1–20) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0284C7] shrink-0" />
              <h3 className="text-base font-display font-extrabold text-slate-900">
                Phân quyền từng Unit ở Sổ Tay Từ Vựng, Ngữ Âm &amp; Ngữ Pháp
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Chọn độc lập từng bài (Starter &amp; Unit 1–20) cho{' '}
              <strong className="text-slate-700">
                Khách ({guestOpenVocabUnitsCount}/{ALL_VOCAB_UNIT_IDS.length} bài)
              </strong>{' '}
              và{' '}
              <strong className="text-slate-700">
                Thành viên ({memberOpenVocabUnitsCount}/{ALL_VOCAB_UNIT_IDS.length} bài)
              </strong>
              . Bao gồm Từ vựng, Flashcard, Luyện từ vựng, Ngữ âm &amp; Ngữ pháp của bài đó.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_vocab_basic')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Khách: Starter + U1–2
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_vocab_u1')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Khách: Chỉ Unit 1
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_vocab_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Mở hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_vocab_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Khóa hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_vocab_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
            >
              Mở hết TV
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_vocab_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-200 text-slate-700 hover:text-rose-700 text-xs font-bold cursor-pointer"
            >
              Ẩn hết TV
            </button>
          </div>
        </div>

        {(!guestVocabFeatureOpen || !memberVocabFeatureOpen) && (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-semibold text-amber-950">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                {!guestVocabFeatureOpen && !memberVocabFeatureOpen
                  ? 'Mục "Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp" hiện đang khóa cho cả Khách và Thành viên ở bảng 12 chức năng phía trên.'
                  : !guestVocabFeatureOpen
                    ? 'Mục "Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp" hiện đang khóa với Khách ở bảng 12 chức năng. Mở mục này để Khách xem thử các Unit đã chọn.'
                    : 'Mục "Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp" hiện đang ẩn với Thành viên ở bảng 12 chức năng.'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {!guestVocabFeatureOpen && (
                <button
                  type="button"
                  disabled={savingKey !== null}
                  onClick={() => void handleToggleGuestFeature('vocab-grammar')}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Mở Sổ Tay cho Khách
                </button>
              )}
              {!memberVocabFeatureOpen && (
                <button
                  type="button"
                  disabled={savingKey !== null}
                  onClick={() => void handleToggleMemberFeature('vocab-grammar')}
                  className="min-h-[30px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                >
                  Mở Sổ Tay cho TV
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {([4, 5] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setAdminGradeTab(g)}
              className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                adminGradeTab === g
                  ? g === 5
                    ? 'bg-[#164A2E] text-[#F6EBC2]'
                    : 'bg-[#0F1E3F] text-[#FCD34D]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Khối Lớp {g} (Starter + U1–20)
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {[gradeStarterForAdmin, ...gradeUnitsForAdmin].map((unitMeta) => {
            const uid = unitMeta.id;
            const isStarter = uid === 'starter' || uid === 'g5-starter';
            const guestAllowed = guestAllowedVocabUnitIds.includes(uid);
            const memberAllowed = !hiddenVocabUnitIds.includes(uid);
            const busyGuest = savingKey === `guest-vocab-${uid}`;
            const busyMember = savingKey === `member-vocab-${uid}`;
            const semesterTag = isStarter || unitMeta.number <= 10 ? 'HK1' : 'HK2';

            return (
              <div
                key={uid}
                className="p-3.5 rounded-xl border border-slate-200/90 bg-white space-y-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm text-slate-900">
                      {isStarter ? `Lớp ${adminGradeTab} · Starter` : `L${adminGradeTab} · Unit ${unitMeta.number}`}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums shrink-0">
                      {semesterTag} · {unitMeta.vocabulary.length} từ
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-500 truncate mt-0.5">
                    {isStarter ? 'Khởi động đầu năm' : unitMeta.title}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={busyGuest}
                    onClick={() => void handleToggleGuestVocabUnit(uid)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      guestAllowed
                        ? siteConfig.guestAccessEnabled && guestVocabFeatureOpen
                          ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                          : 'bg-sky-100 hover:bg-sky-200 border border-sky-300 text-[#0369A1]'
                        : 'bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-600'
                    }`}
                  >
                    {guestAllowed ? (
                      <Globe className="w-3 h-3 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    <span>{guestAllowed ? 'Khách: Mở' : 'Khách: Khóa'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyMember}
                    onClick={() => void handleToggleMemberVocabUnit(uid)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      memberAllowed
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
                    }`}
                  >
                    {memberAllowed ? (
                      <Eye className="w-3 h-3 shrink-0" />
                    ) : (
                      <EyeOff className="w-3 h-3 shrink-0" />
                    )}
                    <span>{memberAllowed ? 'TV: Mở' : 'TV: Ẩn'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Unit 1-10 + Review Dual-Role Permission Grid */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-display font-extrabold text-slate-900">
              Phân quyền từng Unit cho Đề thi, Bài tập &amp; Học theo Unit (Unit 1–20 &amp; Review)
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
              Ví dụ: mở Unit 1–2 cho Khách học thử và mở toàn bộ hoặc theo tuần học cho Thành viên
              đã đăng ký.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_units_u1')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Khách: Chỉ Unit 1
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_units_u1_u2')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer"
            >
              Khách: Unit 1–2
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_units_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Mở hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('guest_units_none')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Khóa hết Khách
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('member_units_all')}
              className="min-h-[32px] px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold cursor-pointer"
            >
              Mở hết TV
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
          {([4, 5] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setAdminGradeTab(g)}
              className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                adminGradeTab === g
                  ? g === 5
                    ? 'bg-[#164A2E] text-[#F6EBC2]'
                    : 'bg-[#0F1E3F] text-[#FCD34D]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Khối Lớp {g} ({g === 5 ? ALL_G5_UNIT_IDS.length : ALL_G4_UNIT_IDS.length} mục)
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {gradeUnitIdsForAdmin.map((uid) => {
            const unitMeta = getUnitByIdAnyGrade(uid);
            const wbMeta = WORKBOOK_UNIT_MAP[uid];
            const unitLabel =
              uid === 'review' ? 'Review HK1 (SGK)' : getUnitShortLabel(uid);
            const unitSubtitle =
              uid === 'review'
                ? 'Ôn tập tổng hợp HK1 (SGK)'
                : wbMeta
                  ? `${wbMeta.titleEn} · ${wbMeta.semester === 'hk1' ? 'HK1' : 'HK2'}`
                  : unitMeta
                    ? `${unitMeta.title} · ${unitMeta.number <= 10 ? 'HK1' : 'HK2'}`
                    : '';
            const guestAllowed = guestAllowedUnitIds.includes(uid);
            const memberAllowed = !hiddenUnitIds.includes(uid);
            const busyGuest = savingKey === `guest-unit-${uid}`;
            const busyMember = savingKey === `member-unit-${uid}`;

            return (
              <div
                key={uid}
                className="p-3.5 rounded-xl border border-slate-200/90 bg-white space-y-2.5"
              >
                <div className="min-w-0">
                  <div className="font-display font-extrabold text-sm text-slate-900">
                    {unitLabel}
                  </div>
                  <div className="text-xs font-medium text-slate-500 truncate mt-0.5">
                    {unitSubtitle}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={busyGuest}
                    onClick={() => void handleToggleGuestUnit(uid)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      guestAllowed
                        ? siteConfig.guestAccessEnabled
                          ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                          : 'bg-sky-100 hover:bg-sky-200 border border-sky-300 text-[#0369A1]'
                        : 'bg-slate-50 hover:bg-slate-100 border border-slate-300 text-slate-600'
                    }`}
                  >
                    {guestAllowed ? (
                      <Globe className="w-3 h-3 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    <span>{guestAllowed ? 'Khách: Mở' : 'Khách: Khóa'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyMember}
                    onClick={() => void handleToggleMemberUnit(uid)}
                    className={`min-h-[32px] px-2 py-1 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors disabled:opacity-50 ${
                      memberAllowed
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-700'
                    }`}
                  >
                    {memberAllowed ? (
                      <Eye className="w-3 h-3 shrink-0" />
                    ) : (
                      <EyeOff className="w-3 h-3 shrink-0" />
                    )}
                    <span>{memberAllowed ? 'TV: Mở' : 'TV: Ẩn'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Heyzine Interactive Flipbook Links per Unit (Unit 1–20) */}
      <form
        onSubmit={handleSaveHeyzineLinks}
        className="rounded-2xl bg-white border border-indigo-200/90 shadow-xs p-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
              <h3 className="text-base font-display font-extrabold text-slate-900">
                Slide bài học điện tử theo từng Unit · Lớp {adminGradeTab} (Unit 1–20)
              </h3>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Dán link Slide bài học (<code className="text-indigo-700">Heyzine / aflip.in</code>,{' '}
              <code className="text-indigo-700">Canva</code>,{' '}
              <code className="text-indigo-700">Google Slides / Drive</code>,{' '}
              <code className="text-indigo-700">FlipHTML5 / YouTube</code>...) hoặc mã nhúng{' '}
              <code>&lt;iframe&gt;</code>. Lớp {adminGradeTab} đã gắn{' '}
              <strong className="text-slate-800 tabular-nums">{heyzineConfiguredCount}/20 Unit</strong>.
              Học sinh mở Unit ở mục <em>Học Theo Unit</em> sẽ mở Slide bài học toàn màn hình ở trang mới.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {([4, 5] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setAdminGradeTab(g)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    adminGradeTab === g
                      ? g === 5
                        ? 'bg-[#164A2E] text-[#F6EBC2]'
                        : 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lớp {g}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(
                [
                  { id: 'hk1', label: 'HK1 (U1–10)' },
                  { id: 'hk2', label: 'HK2 (U11–20)' },
                  { id: 'all', label: 'Tất cả 20' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHeyzineSemester(tab.id)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    heyzineSemester === tab.id
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingKey === 'heyzine'}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>{savingKey === 'heyzine' ? 'Đang lưu...' : 'Lưu toàn bộ link Heyzine'}</span>
            </button>
          </div>
        </div>

        {heyzineBulkError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-start gap-2 overflow-hidden">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span className="min-w-0 break-words">{heyzineBulkError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {heyzineFilteredUnits.map((unitMeta) => {
            const rawVal = heyzineDrafts[unitMeta.id] || '';
            const trimmedVal = rawVal.trim();
            const cleanUrl = sanitizeHeyzineUrl(rawVal);
            const hasInvalid = Boolean(trimmedVal && !cleanUrl);

            return (
              <div
                key={unitMeta.id}
                className={`p-3.5 rounded-xl border space-y-2 transition-colors ${
                  hasInvalid
                    ? 'border-rose-300 bg-rose-50/40'
                    : cleanUrl
                      ? 'border-indigo-200 bg-indigo-50/25'
                      : 'border-slate-200/90 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-1.5">
                    <Link2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        cleanUrl ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="font-display font-extrabold text-sm text-slate-900 truncate">
                      Unit {unitMeta.number}: {unitMeta.title}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-extrabold shrink-0 whitespace-nowrap ${
                      hasInvalid
                        ? 'text-rose-600'
                        : cleanUrl
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {hasInvalid ? 'Sai định dạng' : cleanUrl ? 'Đã gắn link' : 'Chưa có'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    maxLength={800}
                    value={rawVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeyzineDrafts((prev) => ({ ...prev, [unitMeta.id]: val }));
                      if (heyzineBulkError) setHeyzineBulkError(null);
                    }}
                    onBlur={() => {
                      // Normalize pasted <iframe> embed snippet cleanly to extracted Heyzine URL on blur
                      const normalized = sanitizeHeyzineUrl(rawVal);
                      if (normalized && normalized !== rawVal) {
                        setHeyzineDrafts((prev) => ({ ...prev, [unitMeta.id]: normalized }));
                      }
                    }}
                    placeholder="https://doichienbinh.aflip.in/..."
                    aria-label={`Link Slide bài học cho Unit ${unitMeta.number}`}
                    className={`flex-1 min-w-0 min-h-[38px] px-3 rounded-lg border text-xs sm:text-sm font-medium bg-white focus:outline-none ${
                      hasInvalid
                        ? 'border-rose-300 text-rose-900 focus:border-rose-500'
                        : 'border-slate-300 text-slate-900 focus:border-indigo-500'
                    }`}
                  />

                  {cleanUrl && (
                    <a
                      href={cleanUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Mở thử Slide bài học Unit ${unitMeta.number}`}
                      aria-label={`Mở thử Slide bài học Unit ${unitMeta.number}`}
                      className="min-w-[38px] min-h-[38px] rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 inline-flex items-center justify-center shrink-0 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {trimmedVal && (
                    <button
                      type="button"
                      onClick={() => {
                        setHeyzineDrafts((prev) => {
                          const next = { ...prev };
                          delete next[unitMeta.id];
                          return next;
                        });
                        if (heyzineBulkError) setHeyzineBulkError(null);
                      }}
                      title={`Xóa link Unit ${unitMeta.number}`}
                      aria-label={`Xóa link Unit ${unitMeta.number}`}
                      className="min-w-[38px] min-h-[38px] rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </form>

      {/* Bottom Row: Announcement Banner & Admin Support Contact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <form
          onSubmit={handleSaveBanner}
          className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
              <h2 className="text-base font-display font-extrabold text-slate-900">
                Thông báo đầu trang
              </h2>
            </div>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={bannerEnabled}
                onChange={(e) => setBannerEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#0284C7]"
              />
              <span>Hiển thị trên website</span>
            </label>
          </div>

          <textarea
            rows={3}
            maxLength={400}
            value={bannerText}
            onChange={(e) => setBannerText(e.target.value)}
            placeholder="VD: Các em ôn kỹ Unit 1–5 và làm Mã đề 101 trước thứ Sáu tuần này nhé!"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">
              Lời nhắn từ Admin Đội Chiến binh hiện ở đầu trang lớp học.
            </span>
            <button
              type="submit"
              disabled={savingKey === 'banner'}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>Lưu thông báo</span>
            </button>
          </div>
        </form>

        <form
          onSubmit={handleSaveSupportContact}
          className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" />
                <h2 className="text-base font-display font-extrabold text-slate-900">
                  Nút liên hệ hỗ trợ Admin (Zalo / Facebook / SĐT)
                </h2>
              </div>
              <p className="text-xs font-medium text-slate-500">
                Hiện trên màn hình khóa (Quá 2 máy, Hết hạn, Chưa duyệt) và Email duyệt tài khoản.
              </p>
            </div>
            {previewCleanSupportUrl && (
              <a
                href={previewCleanSupportUrl}
                target={previewCleanSupportUrl.startsWith('http') ? '_blank' : undefined}
                rel={previewCleanSupportUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="min-h-[34px] px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-[#0369A1] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-center"
                title="Xem thử nút liên hệ"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{supportLabel.trim() || DEFAULT_SITE_CONFIG.supportContactLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Đường dẫn Zalo / Facebook Messenger / SĐT
              </label>
              <input
                type="text"
                maxLength={300}
                value={supportUrl}
                onChange={(e) => {
                  setSupportUrl(e.target.value);
                  if (supportError) setSupportError(null);
                }}
                placeholder="VD: https://zalo.me/0912345678 hoặc 0912345678"
                className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nhãn hiển thị trên nút
              </label>
              <input
                type="text"
                maxLength={80}
                value={supportLabel}
                onChange={(e) => setSupportLabel(e.target.value)}
                placeholder="VD: Nhắn Zalo Admin Đội Chiến binh"
                className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
              />
            </div>
          </div>

          {supportError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{supportError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-slate-500">
              Để trống đường dẫn nếu Admin muốn tạm ẩn nút liên hệ nhanh.
            </span>
            <button
              type="submit"
              disabled={savingKey === 'support'}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <Save className="w-4 h-4 shrink-0" />
              <span>{savingKey === 'support' ? 'Đang lưu...' : 'Lưu kênh hỗ trợ'}</span>
            </button>
          </div>
        </form>
      </div>

      {entryPreviewMode && (
        <EntryScreenPreviewModal
          initialMode={entryPreviewMode}
          onClose={() => setEntryPreviewMode(null)}
        />
      )}
    </div>
  );
};
