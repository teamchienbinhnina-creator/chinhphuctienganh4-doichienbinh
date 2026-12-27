import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Megaphone,
  MessageCircle,
  Save,
} from 'lucide-react';
import { DEFAULT_SITE_CONFIG, sanitizeSupportContactUrl } from '../../types/admin';
import { useAdmin } from '../../game-engine/AdminContext';

export const AdminAnnouncementsPanel: React.FC = () => {
  const { siteConfig, saveSiteConfig } = useAdmin();

  const [bannerText, setBannerText] = useState(siteConfig.announcementText);
  const [bannerEnabled, setBannerEnabled] = useState(siteConfig.announcementEnabled);
  const [supportLabel, setSupportLabel] = useState(siteConfig.supportContactLabel);
  const [supportUrl, setSupportUrl] = useState(siteConfig.supportContactUrl);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setBannerText(siteConfig.announcementText);
    setBannerEnabled(siteConfig.announcementEnabled);
  }, [siteConfig.announcementText, siteConfig.announcementEnabled]);

  useEffect(() => {
    setSupportLabel(siteConfig.supportContactLabel);
    setSupportUrl(siteConfig.supportContactUrl);
  }, [siteConfig.supportContactLabel, siteConfig.supportContactUrl]);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice((prev) => (prev === msg ? null : prev)), 4000);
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
          ? 'Đã lưu nút liên hệ hỗ trợ cho học sinh và phụ huynh.'
          : 'Đã tạm ẩn đường dẫn liên hệ trực tiếp.'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const previewCleanSupportUrl = sanitizeSupportContactUrl(supportUrl);

  return (
    <div className="space-y-5">
      {savedNotice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Card 1: Top Announcement Banner + Live Preview */}
      <form
        onSubmit={handleSaveBanner}
        className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-600 shrink-0" />
              <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                Thông báo nổi đầu trang học sinh
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Dùng để nhắc lịch kiểm tra, dặn dò bài tập tuần hoặc thông báo nghỉ lễ ngay đầu màn
              hình khi học sinh vào web.
            </p>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-800 cursor-pointer shrink-0 select-none">
            <input
              type="checkbox"
              checked={bannerEnabled}
              onChange={(e) => setBannerEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#0284C7]"
            />
            <span>Đang bật hiển thị</span>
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

        {/* Live Student Banner Preview */}
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-slate-500">
            Xem trước dải thông báo học sinh nhìn thấy:
          </div>
          {bannerEnabled && bannerText.trim() ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm font-semibold text-amber-950 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="leading-relaxed">{bannerText.trim()}</span>
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-2.5 text-xs font-medium text-slate-500">
              {bannerEnabled
                ? 'Nhập nội dung vào ô trên để xem trước thông báo.'
                : 'Đang tắt — học sinh sẽ không thấy dải thông báo ở đầu trang.'}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            {bannerText.length}/400 ký tự
          </span>
          <button
            type="submit"
            disabled={savingKey === 'banner'}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>{savingKey === 'banner' ? 'Đang lưu...' : 'Lưu thông báo'}</span>
          </button>
        </div>
      </form>

      {/* Card 2: Support Contact Button */}
      <form
        onSubmit={handleSaveSupportContact}
        className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#0284C7] shrink-0" />
              <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
                Nút liên hệ hỗ trợ giáo viên (Zalo / Facebook / SĐT)
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Hiển thị khi học sinh cần hỗ trợ mở khóa thiết bị, gia hạn tài khoản, chờ duyệt lớp
              hoặc trong thư Email duyệt tự động.
            </p>
          </div>

          {previewCleanSupportUrl && (
            <a
              href={previewCleanSupportUrl}
              target={previewCleanSupportUrl.startsWith('http') ? '_blank' : undefined}
              rel={previewCleanSupportUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap self-start sm:self-center transition-colors"
              title="Bấm để mở thử đường dẫn liên hệ"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{supportLabel.trim() || DEFAULT_SITE_CONFIG.supportContactLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Đường dẫn Zalo / Facebook Messenger hoặc Số điện thoại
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
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Chữ hiển thị trên nút liên hệ
            </label>
            <input
              type="text"
              maxLength={80}
              value={supportLabel}
              onChange={(e) => setSupportLabel(e.target.value)}
              placeholder="VD: Nhắn Zalo Admin Đội Chiến binh"
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
            />
          </div>
        </div>

        {supportError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{supportError}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <span className="text-xs font-medium text-slate-500">
            Để trống ô đường dẫn nếu muốn tạm ẩn nút liên hệ trên màn hình khóa.
          </span>
          <button
            type="submit"
            disabled={savingKey === 'support'}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>{savingKey === 'support' ? 'Đang lưu...' : 'Lưu kênh hỗ trợ'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
