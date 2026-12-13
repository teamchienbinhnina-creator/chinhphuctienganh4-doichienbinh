import React, { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Megaphone,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  ALL_UNIT_IDS,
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
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const flashNotice = (text: string) => {
    setSavedNotice(text);
    setTimeout(() => setSavedNotice((prev) => (prev === text ? null : prev)), 3500);
  };

  const handleToggleFeature = async (id: SiteFeatureId) => {
    setSavingKey(id);
    try {
      await toggleFeatureHidden(id);
      flashNotice('Đã cập nhật hiển thị chức năng trên toàn website.');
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
      flashNotice('Đã lưu thông báo toàn trường.');
    } finally {
      setSavingKey(null);
    }
  };

  const groups: Array<{ id: 'study' | 'play' | 'profile'; title: string }> = [
    { id: 'study', title: '1. Khu vực Học tập & Ôn thi chính' },
    { id: 'play', title: '2. Khu vực Trò chơi & Đấu Boss' },
    { id: 'profile', title: '3. Khu vực Vinh danh, Nhân vật & Báo cáo' },
  ];

  return (
    <div className="space-y-6">
      {savedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Quick Presets */}
      <div className="quest-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-0.5">
          <h2 className="text-xl font-display font-extrabold text-slate-900">
            Ẩn / Hiện Khu Vực & Chức Năng Website
          </h2>
          <p className="text-sm font-semibold text-slate-600">
            Khi tắt một khu vực, học sinh sẽ không thấy mục đó trên thanh điều hướng và Trang chủ. Quản trị viên vẫn xem trước bình thường.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('focus_exam')}
            className="btn-3d btn-3d-gold px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            Chế độ Tập trung ôn thi
          </button>
          <button
            type="button"
            disabled={savingKey !== null}
            onClick={() => void handlePreset('all_on')}
            className="btn-3d btn-3d-surface px-4 py-2 text-xs sm:text-sm whitespace-nowrap"
          >
            Bật lại tất cả
          </button>
        </div>
      </div>

      {/* Grouped Feature Toggles */}
      {groups.map((grp) => {
        const items = SITE_FEATURE_CATALOG.filter((f) => f.group === grp.id);
        return (
          <section key={grp.id} className="quest-card p-5 space-y-3.5">
            <h3 className="text-lg font-display font-extrabold text-slate-900">{grp.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {items.map((feat) => {
                const isHidden = siteConfig.hiddenFeatures.includes(feat.id);
                const busy = savingKey === feat.id;
                return (
                  <div
                    key={feat.id}
                    className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-colors ${
                      isHidden
                        ? 'bg-slate-100 border-slate-300'
                        : 'bg-white border-emerald-200'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-slate-900 truncate">
                          {feat.labelVi}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-extrabold shrink-0 ${
                            isHidden
                              ? 'bg-rose-100 text-rose-900'
                              : 'bg-emerald-100 text-emerald-900'
                          }`}
                        >
                          {isHidden ? 'Đang ẩn' : 'Đang bật'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-600 leading-snug">
                        {feat.descriptionVi}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleFeature(feat.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap transition-colors ${
                        isHidden
                          ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                          : 'bg-rose-50 hover:bg-rose-100 border border-rose-300 text-rose-800'
                      }`}
                    >
                      {isHidden ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          Hiện lại
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          Ẩn mục này
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Unit 1-10 Visibility Control */}
      <section className="quest-card p-5 space-y-3.5">
        <div>
          <h3 className="text-lg font-display font-extrabold text-slate-900">
            4. Ẩn / Hiện Từng Unit Học Tập (Theo tiến độ tuần học)
          </h3>
          <p className="text-sm font-semibold text-slate-600">
            Giáo viên có thể tạm ẩn các Unit chưa học (ví dụ Unit 6–10 trong đợt ôn giữa kỳ).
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
                className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  isHidden
                    ? 'bg-slate-100 border-slate-300 text-slate-600'
                    : 'bg-emerald-50/70 border-emerald-400 text-slate-900 hover:bg-emerald-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-display font-extrabold text-sm">
                    {uid === 'review' ? 'Review' : `Unit ${unitMeta?.number}`}
                  </span>
                  {isHidden ? (
                    <EyeOff className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : (
                    <Eye className="w-4 h-4 text-emerald-700 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">
                  {uid === 'review' ? 'Ôn tập HK1' : unitMeta?.title}
                </div>
                <div
                  className={`text-xs font-extrabold mt-1 ${
                    isHidden ? 'text-rose-700' : 'text-emerald-800'
                  }`}
                >
                  {isHidden ? 'Đang ẩn' : 'Đang mở'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* School-Wide Announcement Banner */}
      <form onSubmit={handleSaveBanner} className="quest-card p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-display font-extrabold text-slate-900">
              5. Thông Báo Chung Đầu Trang Cho Học Sinh
            </h3>
            <p className="text-xs font-semibold text-slate-600">
              Hiển thị dải thông báo nhắc lịch kiểm tra, bài tập về nhà hoặc lời nhắn từ giáo viên.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={bannerEnabled}
            onChange={(e) => setBannerEnabled(e.target.checked)}
            className="w-4 h-4 accent-[#0284C7]"
          />
          Bật hiển thị dải thông báo trên website
        </label>

        <textarea
          rows={2}
          maxLength={400}
          value={bannerText}
          onChange={(e) => setBannerText(e.target.value)}
          placeholder="VD: Các em ôn kỹ Unit 1–5 và làm Mã đề 101 trước thứ Sáu tuần này nhé!"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingKey === 'banner'}
            className="btn-3d btn-3d-sky px-5 py-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Lưu thông báo
          </button>
        </div>
      </form>
    </div>
  );
};
