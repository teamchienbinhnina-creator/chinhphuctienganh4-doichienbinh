import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  ALL_FEATURE_IDS,
  ALL_G4_UNIT_IDS,
  ALL_G5_UNIT_IDS,
  ALL_UNIT_IDS,
  ALL_VOCAB_UNIT_IDS,
  DEFAULT_GUEST_ALLOWED_FEATURES,
  DEFAULT_GUEST_ALLOWED_MINI_GAME_IDS,
  DEFAULT_GUEST_ALLOWED_UNIT_IDS,
  DEFAULT_GUEST_ALLOWED_VOCAB_UNIT_IDS,
  SITE_FEATURE_CATALOG,
  type SiteFeatureId,
} from '../../types/admin';
import type { GradeLevel } from '../../types/curriculum';
import { getStarterUnitForGrade, getUnitByIdAnyGrade, getUnitsForGrade } from '../../data/gradeRegistry';
import { getUnitShortLabel, WORKBOOK_UNIT_MAP } from '../../data/workbookBank';
import { BOSSES_CATALOG, MINI_GAMES_CATALOG } from '../../games/gamePool';
import { useAdmin } from '../../game-engine/AdminContext';
import { EntryScreenPreviewModal, type EntryPreviewMode } from './EntryScreenPreviewModal';
import { AdminGamesBossTab } from './AdminGamesBossTab';

export type AccessSubTabId = 'general' | 'features-units' | 'vocab' | 'games-boss';

interface AdminFeaturesTabProps {
  initialSubTab?: AccessSubTabId;
  onOpenUnitQuestions: (unitId: string) => void;
}

export const AdminFeaturesTab: React.FC<AdminFeaturesTabProps> = ({
  initialSubTab,
  onOpenUnitQuestions,
}) => {
  const {
    siteConfig,
    toggleFeatureHidden,
    toggleUnitHidden,
    toggleVocabUnitHidden,
    toggleGuestFeatureAllowed,
    toggleGuestUnitAllowed,
    toggleGuestVocabUnitAllowed,
    saveSiteConfig,
  } = useAdmin();

  const [activeSubTab, setActiveSubTab] = useState<AccessSubTabId>(initialSubTab ?? 'general');
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [adminGradeTab, setAdminGradeTab] = useState<GradeLevel>(4);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [entryPreviewMode, setEntryPreviewMode] = useState<EntryPreviewMode | null>(null);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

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
      | 'private_class'
      | 'guest_basic'
      | 'guest_vocab_only'
      | 'member_focus_exam'
      | 'member_all_on'
      | 'guest_features_all'
      | 'guest_features_none'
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
        case 'private_class':
          await saveSiteConfig({
            guestAccessEnabled: false,
            requireStudentLogin: true,
          });
          flashNotice(
            'Đã bật chế độ Lớp học kín: chỉ học sinh đã được duyệt mới vào học (tắt chế độ Khách học thử).'
          );
          break;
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

  const gradeUnitsForAdmin = getUnitsForGrade(adminGradeTab);
  const gradeStarterForAdmin = getStarterUnitForGrade(adminGradeTab);
  const gradeUnitIdsForAdmin = adminGradeTab === 5 ? ALL_G5_UNIT_IDS : ALL_G4_UNIT_IDS;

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
  const memberOpenBossesCount = BOSSES_CATALOG.length - (siteConfig.hiddenBossIds?.length || 0);
  const memberOpenVocabUnitsCount = ALL_VOCAB_UNIT_IDS.length - hiddenVocabUnitIds.length;
  const guestOpenFeaturesCount = guestAllowedFeatures.length;
  const guestOpenUnitsCount = guestAllowedUnitIds.length;
  const guestOpenGamesCount = guestAllowedMiniGameIds.length;
  const guestOpenVocabUnitsCount = guestAllowedVocabUnitIds.length;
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

      {/* 4-Sub-Tab Unified Navigation Bar */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-2">
        <div
          role="tablist"
          aria-label="Phân mục Mở và Khóa nội dung"
          className="flex flex-wrap items-center gap-1"
        >
          {(
            [
              {
                id: 'general' as const,
                label: 'Chế độ chung & Khối lớp',
                meta: siteConfig.guestAccessEnabled ? 'Khách: Mở' : 'Chỉ Thành viên',
              },
              {
                id: 'features-units' as const,
                label: '12 Chức năng & 20 Unit',
                meta: `${memberOpenFeaturesCount}/${SITE_FEATURE_CATALOG.length} mục`,
              },
              {
                id: 'vocab' as const,
                label: 'Sổ tay Từ vựng',
                meta: `${memberOpenVocabUnitsCount}/${ALL_VOCAB_UNIT_IDS.length} bài`,
              },
              {
                id: 'games-boss' as const,
                label: '8 Trò chơi & 6 Đấu Boss',
                meta: `${memberOpenGamesCount}/8 · ${memberOpenBossesCount}/6`,
              },
            ] as const
          ).map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                  active ? 'bg-[#0F1E3F] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-extrabold tabular-nums ${
                    active ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  · {tab.meta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-TAB 1: General Mode, Grades & 1-Click Presets */}
      {activeSubTab === 'general' && (
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0284C7] shrink-0" />
              <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                Chế độ học tập: Khách &amp; Thành viên đã đăng ký
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Chọn độc lập từng chức năng và từng Unit cho{' '}
              <strong className="text-slate-800">Khách (học thử chưa đăng ký)</strong> và{' '}
              <strong className="text-slate-800">Thành viên (học sinh đã được duyệt)</strong>.
              Riêng từng học sinh vẫn có thể tùy biến thêm ở mục <em>Học sinh &amp; Lớp học</em>.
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
          <span className="text-xs font-bold text-slate-500 mr-1">Mẫu thiết lập 1 chạm:</span>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('private_class')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span>Lớp học kín (Chỉ Thành viên)</span>
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('guest_basic')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            Khách học thử cơ bản (3 mục · Unit 1–2)
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('member_focus_exam')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FCD34D] shrink-0" />
            <span>Thành viên tập trung ôn thi</span>
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('member_all_on')}
            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
          >
            Mở hết cho Thành viên
          </button>
        </div>
      </section>
      )}

      {/* SUB-TAB 2 (Part 1): 12 Features Matrix */}
      {activeSubTab === 'features-units' && (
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
      )}

      {/* SUB-TAB 3: Per-Unit Permission Matrix: Sổ Tay Từ Vựng, Ngữ Âm & Ngữ Pháp (Starter + Unit 1–20) */}
      {activeSubTab === 'vocab' && (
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
      )}

      {/* SUB-TAB 2 (Part 2): Unit 1-20 + Review Dual-Role Permission Grid */}
      {activeSubTab === 'features-units' && (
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
      )}

      {/* SUB-TAB 4: Unified 8 Mini-Games & 6 Boss Arenas (Single Source of Truth) */}
      {activeSubTab === 'games-boss' && (
        <AdminGamesBossTab onOpenUnitQuestions={onOpenUnitQuestions} />
      )}

      {entryPreviewMode && (
        <EntryScreenPreviewModal
          initialMode={entryPreviewMode}
          onClose={() => setEntryPreviewMode(null)}
        />
      )}
    </div>
  );
};
