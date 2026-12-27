import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Link2,
  Save,
  Trash2,
} from 'lucide-react';
import { getUnitsForGrade } from '../../data/gradeRegistry';
import type { GradeLevel } from '../../types/curriculum';
import { sanitizeHeyzineUrl } from '../../types/admin';
import { useAdmin } from '../../game-engine/AdminContext';

const HEYZINE_G4_UNIT_IDS = Array.from({ length: 20 }, (_, i) => `unit-${i + 1}`);
const HEYZINE_G5_UNIT_IDS = Array.from({ length: 20 }, (_, i) => `g5-unit-${i + 1}`);
const HEYZINE_UNIT_IDS = [...HEYZINE_G4_UNIT_IDS, ...HEYZINE_G5_UNIT_IDS];

export const AdminSlidesPanel: React.FC = () => {
  const { siteConfig, saveSiteConfig } = useAdmin();

  const [adminGradeTab, setAdminGradeTab] = useState<GradeLevel>(4);
  const [heyzineSemester, setHeyzineSemester] = useState<'hk1' | 'hk2' | 'all'>('hk1');
  const [heyzineDrafts, setHeyzineDrafts] = useState<Record<string, string>>(
    () => ({ ...(siteConfig.unitHeyzineLinks || {}) })
  );
  const [saving, setSaving] = useState(false);
  const [bulkError, setBulkError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setHeyzineDrafts({ ...(siteConfig.unitHeyzineLinks || {}) });
  }, [siteConfig.unitHeyzineLinks]);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice((prev) => (prev === msg ? null : prev)), 4000);
  };

  const handleSaveHeyzineLinks = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulkError(null);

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
      setBulkError(
        `Đường dẫn Slide bài học chưa hợp lệ ở: ${invalidUnits.join(', ')}. Hãy dán link https:// hợp lệ (Heyzine, aflip.in, Canva, Google Slides/Drive, FlipHTML5, Genially, YouTube...) hoặc mã nhúng <iframe> (tối đa 600 ký tự).`
      );
      return;
    }

    setSaving(true);
    try {
      await saveSiteConfig({ unitHeyzineLinks: nextLinks });
      setHeyzineDrafts(nextLinks);
      const count = Object.keys(nextLinks).length;
      flashNotice(
        count > 0
          ? `Đã lưu đồng bộ ${count} link Slide & Sách lật bài giảng cho khu vực Học Theo Unit.`
          : 'Đã gỡ toàn bộ link Slide bài giảng điện tử.'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('resource-exhausted') || msg.includes('Quota exceeded')) {
        setBulkError(
          'Hệ thống đang chạm giới hạn lượt ghi miễn phí hôm nay. Vui lòng thử lại sau khi hạn mức tự đặt lại.'
        );
      } else if (
        msg.includes('Missing or insufficient permissions') ||
        msg.includes('permission-denied')
      ) {
        setBulkError(
          'Không thể lưu cấu hình do phiên đăng nhập quản trị đã hết hạn. Vui lòng tải lại trang và đăng nhập lại.'
        );
      } else {
        setBulkError(
          'Không thể lưu link Slide bài học lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const gradeUnitsForAdmin = getUnitsForGrade(adminGradeTab);
  const gradeHeyzineIdsForAdmin =
    adminGradeTab === 5 ? HEYZINE_G5_UNIT_IDS : HEYZINE_G4_UNIT_IDS;

  const configuredCount = gradeHeyzineIdsForAdmin.filter((uid) =>
    Boolean(sanitizeHeyzineUrl(heyzineDrafts[uid]))
  ).length;

  const filteredUnits = gradeUnitsForAdmin.filter((u) =>
    heyzineSemester === 'all' ? true : heyzineSemester === 'hk1' ? u.number <= 10 : u.number >= 11
  );

  return (
    <form
      onSubmit={handleSaveHeyzineLinks}
      className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 space-y-5"
    >
      {savedNotice && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
            <h2 className="text-base sm:text-lg font-display font-extrabold text-slate-900">
              Slide &amp; Sách lật bài giảng điện tử (Unit 1–20)
            </h2>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
            Gắn link sách lật Heyzine, Canva, Google Slides/Drive hoặc YouTube cho từng Unit. Khi
            học sinh bấm vào Unit trong mục <em>Học Theo Unit</em>, bài giảng sẽ mở ngay ở cửa sổ
            toàn màn hình.
          </p>
          <div className="text-xs font-semibold text-slate-500 pt-0.5 tabular-nums">
            Lớp {adminGradeTab}: đã gắn <strong className="text-slate-900">{configuredCount}/20</strong> Unit
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {([4, 5] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setAdminGradeTab(g)}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  adminGradeTab === g
                    ? g === 5
                      ? 'bg-[#164A2E] text-[#F6EBC2]'
                      : 'bg-[#0F1E3F] text-white'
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
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                  heyzineSemester === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>{saving ? 'Đang lưu...' : 'Lưu toàn bộ link'}</span>
          </button>
        </div>
      </div>

      {bulkError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span className="min-w-0 break-words">{bulkError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {filteredUnits.map((unitMeta) => {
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
                  ? 'border-indigo-200 bg-indigo-50/20'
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
                  className={`text-xs font-bold shrink-0 whitespace-nowrap ${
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
                    if (bulkError) setBulkError(null);
                  }}
                  onBlur={() => {
                    const normalized = sanitizeHeyzineUrl(rawVal);
                    if (normalized && normalized !== rawVal) {
                      setHeyzineDrafts((prev) => ({ ...prev, [unitMeta.id]: normalized }));
                    }
                  }}
                  placeholder="Dán link https://doichienbinh.aflip.in/... hoặc Canva / Google Slides"
                  aria-label={`Link Slide bài học cho Unit ${unitMeta.number}`}
                  className={`flex-1 min-w-0 min-h-[40px] px-3 rounded-lg border text-xs sm:text-sm font-medium bg-white focus:outline-none ${
                    hasInvalid
                      ? 'border-rose-300 text-rose-900 focus:border-rose-500'
                      : 'border-slate-300 text-slate-900 focus:border-[#0284C7]'
                  }`}
                />

                {cleanUrl && (
                  <a
                    href={cleanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Mở thử Slide bài học Unit ${unitMeta.number}`}
                    aria-label={`Mở thử Slide bài học Unit ${unitMeta.number}`}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 inline-flex items-center justify-center shrink-0 transition-colors"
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
                      if (bulkError) setBulkError(null);
                    }}
                    title={`Xóa link Unit ${unitMeta.number}`}
                    aria-label={`Xóa link Unit ${unitMeta.number}`}
                    className="min-w-[40px] min-h-[40px] rounded-lg bg-white hover:bg-rose-50 border border-slate-200 hover:border-rose-200 text-slate-500 hover:text-rose-600 inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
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
  );
};
