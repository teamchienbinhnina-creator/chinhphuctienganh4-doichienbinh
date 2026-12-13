import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Megaphone,
  MessageCircle,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  ALL_UNIT_IDS,
  DEFAULT_SITE_CONFIG,
  sanitizeSupportContactUrl,
  SITE_FEATURE_CATALOG,
  type SiteFeatureId,
} from '../../types/admin';
import { UNITS_DATA } from '../../data/units';
import { useAdmin } from '../../game-engine/AdminContext';

export const AdminFeaturesTab: React.FC = () => {
  const { siteConfig, toggleFeatureHidden, toggleUnitHidden, saveSiteConfig } = useAdmin();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [bannerText, setBannerText] = useState(siteConfig.announcementText);
  const [bannerEnabled, setBannerEnabled] = useState(siteConfig.announcementEnabled);
  const [supportLabel, setSupportLabel] = useState(
    siteConfig.supportContactLabel || DEFAULT_SITE_CONFIG.supportContactLabel
  );
  const [supportUrl, setSupportUrl] = useState(siteConfig.supportContactUrl || '');
  const [supportError, setSupportError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setBannerText(siteConfig.announcementText);
    setBannerEnabled(siteConfig.announcementEnabled);
    setSupportLabel(siteConfig.supportContactLabel || DEFAULT_SITE_CONFIG.supportContactLabel);
    setSupportUrl(siteConfig.supportContactUrl || '');
  }, [
    siteConfig.announcementText,
    siteConfig.announcementEnabled,
    siteConfig.supportContactLabel,
    siteConfig.supportContactUrl,
  ]);

  const flashNotice = (text: string) => {
    setSavedNotice(text);
    setTimeout(() => setSavedNotice((prev) => (prev === text ? null : prev)), 3500);
  };

  const handleToggleFeature = async (id: SiteFeatureId) => {
    setSavingKey(id);
    try {
      await toggleFeatureHidden(id);
      flashNotice('Đã cập nhật hiển thị khu vực trên toàn website.');
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleUnit = async (unitId: string) => {
    setSavingKey(unitId);
    try {
      await toggleUnitHidden(unitId);
      flashNotice('Đã cập nhật trạng thái hiển thị Unit.');
    } finally {
      setSavingKey(null);
    }
  };

  const handlePreset = async (mode: 'all_on' | 'focus_exam') => {
    setSavingKey(mode);
    try {
      if (mode === 'all_on') {
        await saveSiteConfig({ hiddenFeatures: [], hiddenUnitIds: [] });
        flashNotice('Đã bật lại toàn bộ khu vực và 10 Unit.');
      } else {
        await saveSiteConfig({
          hiddenFeatures: ['mini-games', 'boss-battle', 'avatar-pet'],
        });
        flashNotice('Đã bật chế độ Tập trung ôn thi (tạm ẩn Trò chơi, Đấu Boss và Nhân vật).');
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
    const cleanedLabel = supportLabel.trim().slice(0, 80) || DEFAULT_SITE_CONFIG.supportContactLabel;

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

  const previewCleanSupportUrl = sanitizeSupportContactUrl(supportUrl);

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

      {/* Top Row: Announcement Banner (Left 7 cols) + Quick Focus Presets (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <form
          onSubmit={handleSaveBanner}
          className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
              <h2 className="text-base font-display font-extrabold text-slate-900">
                Thông báo đầu trang cho học sinh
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
            rows={2}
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

        <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 flex flex-col justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-display font-extrabold text-slate-900">
              Thiết lập nhanh theo giai đoạn học
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
              Tắt nhanh các mục giải trí trong tuần kiểm tra hoặc mở lại toàn bộ chương trình chỉ với
              1 chạm. Admin vẫn luôn xem trước đầy đủ.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('focus_exam')}
              className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0F1E3F] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Sparkles className="w-4 h-4 text-[#FCD34D] shrink-0" />
              <span>Tập trung ôn thi</span>
            </button>
            <button
              type="button"
              disabled={savingKey !== null}
              onClick={() => void handlePreset('all_on')}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap transition-colors"
            >
              Bật lại tất cả
            </button>
          </div>
        </div>
      </div>

      {/* Admin Support Contact Link (Shown on Student Lock Screens & Approval Emails) */}
      <form
        onSubmit={handleSaveSupportContact}
        className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" />
              <h2 className="text-base font-display font-extrabold text-slate-900">
                Nút liên hệ hỗ trợ Admin (Zalo / Facebook / SĐT)
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Tự động xuất hiện trên các màn hình khóa (Quá 2 máy, Hết hạn 1 năm, Tạm khóa, Chưa duyệt)
              và trong Email duyệt tài khoản để phụ huynh nhắn Admin chỉ với 1 chạm.
            </p>
          </div>
          {previewCleanSupportUrl && (
            <a
              href={previewCleanSupportUrl}
              target={previewCleanSupportUrl.startsWith('http') ? '_blank' : undefined}
              rel={previewCleanSupportUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-[#0369A1] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-center"
              title="Xem thử nút liên hệ"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{supportLabel.trim() || DEFAULT_SITE_CONFIG.supportContactLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Đường dẫn Zalo / Facebook Messenger / SĐT liên hệ
            </label>
            <input
              type="text"
              maxLength={300}
              value={supportUrl}
              onChange={(e) => {
                setSupportUrl(e.target.value);
                if (supportError) setSupportError(null);
              }}
              placeholder="VD: https://zalo.me/0912345678 hoặc https://m.me/suongbach hoặc 0912345678"
              className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div className="md:col-span-5">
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

      {/* Unified Feature Visibility Table (Single card with clean hairline dividers) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden divide-y divide-slate-200/80">
        {groups.map((grp) => {
          const items = SITE_FEATURE_CATALOG.filter((f) => f.group === grp.id);
          return (
            <div key={grp.id} className="p-5 space-y-3">
              <h3 className="text-sm font-display font-extrabold text-slate-900">{grp.title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((feat) => {
                  const isHidden = siteConfig.hiddenFeatures.includes(feat.id);
                  const busy = savingKey === feat.id;
                  return (
                    <div
                      key={feat.id}
                      className={`px-4 py-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                        isHidden
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-white border-slate-200/90'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 truncate">
                            {feat.labelVi}
                          </span>
                          <span
                            className={`text-xs font-bold shrink-0 ${
                              isHidden ? 'text-rose-700' : 'text-emerald-700'
                            }`}
                          >
                            · {isHidden ? 'Đang ẩn' : 'Đang mở'}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-500 leading-snug">
                          {feat.descriptionVi}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleFeature(feat.id)}
                        className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap transition-colors ${
                          isHidden
                            ? 'bg-[#059669] hover:bg-[#047857] text-white'
                            : 'bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-300 text-slate-700'
                        }`}
                      >
                        {isHidden ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Hiện lại</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Ẩn</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Unit 1-10 + Review Visibility Grid */}
      <section className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-5 space-y-3.5">
        <div>
          <h3 className="text-base font-display font-extrabold text-slate-900">
            Ẩn / Hiện từng Unit theo tiến độ tuần học
          </h3>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
            Admin có thể tạm ẩn các Unit chưa học (ví dụ Unit 6–10 trong đợt ôn giữa kỳ).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {ALL_UNIT_IDS.map((uid) => {
            const unitMeta = UNITS_DATA.find((u) => u.id === uid);
            const isHidden = siteConfig.hiddenUnitIds.includes(uid);
            const busy = savingKey === uid;
            return (
              <button
                key={uid}
                type="button"
                disabled={busy}
                onClick={() => void handleToggleUnit(uid)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  isHidden
                    ? 'bg-slate-50 border-slate-200 text-slate-500'
                    : 'bg-white border-emerald-300 text-slate-900 hover:bg-emerald-50/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display font-extrabold text-sm">
                    {uid === 'review' ? 'Review' : `Unit ${unitMeta?.number}`}
                  </span>
                  {isHidden ? (
                    <EyeOff className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-medium truncate mt-0.5 text-slate-600">
                  {uid === 'review' ? 'Ôn tập HK1' : unitMeta?.title}
                </div>
                <div
                  className={`text-xs font-bold mt-1 ${
                    isHidden ? 'text-rose-700' : 'text-emerald-700'
                  }`}
                >
                  {isHidden ? 'Đang ẩn' : 'Đang mở'}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
