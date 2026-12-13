import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Laptop,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Sliders,
  Smartphone,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ALL_FEATURE_IDS,
  ALL_UNIT_IDS,
  SITE_FEATURE_CATALOG,
  type SiteFeatureId,
  type StudentAccount,
  type StudentDevice,
  type StudentRole,
  type StudentStatus,
} from '../../types/admin';
import { useAdmin } from '../../game-engine/AdminContext';

const UNIT_SHORT_LABELS: Record<string, string> = {
  'unit-1': 'Unit 1',
  'unit-2': 'Unit 2',
  'unit-3': 'Unit 3',
  'unit-4': 'Unit 4',
  'unit-5': 'Unit 5',
  'unit-6': 'Unit 6',
  'unit-7': 'Unit 7',
  'unit-8': 'Unit 8',
  'unit-9': 'Unit 9',
  'unit-10': 'Unit 10',
  review: 'Ôn tập HK1',
};

interface StudentFormState {
  isEdit: boolean;
  email: string;
  fullName: string;
  className: string;
  status: StudentStatus;
  role: StudentRole;
  maxDevices: 1 | 2;
  devices: StudentDevice[];
  useCustomPermissions: boolean;
  allowedFeatures: SiteFeatureId[];
  allowedUnitIds: string[];
  note: string;
  existingUid?: string;
}

function createEmptyStudentForm(defaultMaxDevices: 1 | 2): StudentFormState {
  return {
    isEdit: false,
    email: '',
    fullName: '',
    className: '4A1',
    status: 'ACTIVE',
    role: 'STUDENT',
    maxDevices: defaultMaxDevices,
    devices: [],
    useCustomPermissions: false,
    allowedFeatures: [...ALL_FEATURE_IDS],
    allowedUnitIds: [...ALL_UNIT_IDS],
    note: '',
  };
}

function formatDateTime(ms?: number): string {
  if (!ms) return 'Chưa đăng nhập';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '—';
  }
}

function parseBulkStudentLines(
  raw: string,
  defaultClassName: string
): Array<{ email: string; fullName: string; className: string }> {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const parsed: Array<{ email: string; fullName: string; className: string }> = [];

  for (const line of lines) {
    const parts = line
      .split(/[,\t;|]/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length === 0) continue;
    const emailIdx = parts.findIndex((p) => p.includes('@'));
    if (emailIdx === -1) continue;
    const email = parts[emailIdx].toLowerCase();
    const rest = parts.filter((_, i) => i !== emailIdx);
    const fullName = rest[0] || email.split('@')[0];
    const className = rest[1] || defaultClassName || '4A1';
    parsed.push({ email, fullName, className });
  }
  return parsed;
}

export const AdminStudentsTab: React.FC = () => {
  const {
    siteConfig,
    students,
    studentsLoading,
    saveSiteConfig,
    refreshStudents,
    saveStudent,
    batchImportStudents,
    removeStudentDevice,
    resetStudentDevices,
    setStudentMaxDevices,
    removeStudent,
  } = useAdmin();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentStatus>('ALL');
  const [formState, setFormState] = useState<StudentFormState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<StudentAccount | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkDefaultClass, setBulkDefaultClass] = useState('4A1');
  const [savingGate, setSavingGate] = useState(false);
  const [savingDefaultDevices, setSavingDefaultDevices] = useState(false);
  const [deviceActionKey, setDeviceActionKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  const stats = useMemo(() => {
    const active = students.filter((s) => s.status === 'ACTIVE').length;
    const pending = students.filter((s) => s.status === 'PENDING').length;
    const suspended = students.filter((s) => s.status === 'SUSPENDED').length;
    const fullDevices = students.filter(
      (s) => s.status === 'ACTIVE' && s.devices.length >= s.maxDevices
    ).length;
    return { total: students.length, active, pending, suspended, fullDevices };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.note.toLowerCase().includes(q) ||
        s.devices.some((d) => d.label.toLowerCase().includes(q))
      );
    });
  }, [students, searchText, statusFilter]);

  const bulkPreview = useMemo(
    () => parseBulkStudentLines(bulkText, bulkDefaultClass),
    [bulkText, bulkDefaultClass]
  );

  const handleToggleRequireLogin = async () => {
    setSavingGate(true);
    try {
      const next = !siteConfig.requireStudentLogin;
      await saveSiteConfig({ requireStudentLogin: next });
      showToast(
        'success',
        next
          ? 'Đã BẬT cổng bảo mật (A1): chỉ học sinh đã đăng ký & được duyệt mới vào học.'
          : 'Đã TẮT cổng đăng nhập: mọi học sinh đều vào học tự do.'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể cập nhật chế độ truy cập.');
    } finally {
      setSavingGate(false);
    }
  };

  const handleSetDefaultMaxDevices = async (nextLimit: 1 | 2) => {
    if (siteConfig.defaultMaxDevices === nextLimit) return;
    setSavingDefaultDevices(true);
    try {
      await saveSiteConfig({ defaultMaxDevices: nextLimit });
      showToast(
        'success',
        `Đã đặt giới hạn mặc định là tối đa ${nextLimit} thiết bị / học sinh mới.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể cập nhật giới hạn máy.');
    } finally {
      setSavingDefaultDevices(false);
    }
  };

  const handleQuickStatus = async (student: StudentAccount, nextStatus: StudentStatus) => {
    try {
      await saveStudent({
        email: student.email,
        fullName: student.fullName,
        className: student.className,
        status: nextStatus,
        role: student.role,
        maxDevices: student.maxDevices,
        devices: student.devices,
        useCustomPermissions: student.useCustomPermissions,
        allowedFeatures: student.allowedFeatures,
        allowedUnitIds: student.allowedUnitIds,
        note: student.note,
        existingUid: student.uid,
      });
      showToast(
        'success',
        nextStatus === 'ACTIVE'
          ? `Đã duyệt học sinh ${student.fullName} vào học.`
          : nextStatus === 'SUSPENDED'
          ? `Đã tạm khóa quyền truy cập của ${student.fullName}.`
          : `Đã chuyển ${student.fullName} về trạng thái Chờ duyệt.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể cập nhật trạng thái học sinh.');
    }
  };

  const handleQuickToggleMaxDevices = async (student: StudentAccount, nextMax: 1 | 2) => {
    if (student.maxDevices === nextMax) return;
    setDeviceActionKey(student.studentKey);
    try {
      await setStudentMaxDevices(student, nextMax);
      showToast(
        'success',
        `Đã chỉnh giới hạn thiết bị của ${student.fullName} thành tối đa ${nextMax} máy.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể đổi giới hạn thiết bị.');
    } finally {
      setDeviceActionKey(null);
    }
  };

  const handleQuickRemoveDevice = async (student: StudentAccount, device: StudentDevice) => {
    setDeviceActionKey(`${student.studentKey}:${device.deviceId}`);
    try {
      await removeStudentDevice(student, device.deviceId);
      showToast('success', `Đã gỡ thiết bị "${device.label}" khỏi tài khoản ${student.fullName}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể gỡ thiết bị.');
    } finally {
      setDeviceActionKey(null);
    }
  };

  const handleQuickResetAllDevices = async (student: StudentAccount) => {
    setDeviceActionKey(`${student.studentKey}:reset`);
    try {
      await resetStudentDevices(student);
      showToast(
        'success',
        `Đã đặt lại toàn bộ thiết bị cho ${student.fullName}. Em có thể đăng nhập máy mới ngay.`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể đặt lại thiết bị.');
    } finally {
      setDeviceActionKey(null);
    }
  };

  const openEditModal = (student: StudentAccount) => {
    setFormState({
      isEdit: true,
      email: student.email,
      fullName: student.fullName,
      className: student.className,
      status: student.status,
      role: student.role,
      maxDevices: student.maxDevices,
      devices: [...student.devices],
      useCustomPermissions: student.useCustomPermissions,
      allowedFeatures:
        student.allowedFeatures.length > 0 ? [...student.allowedFeatures] : [...ALL_FEATURE_IDS],
      allowedUnitIds:
        student.allowedUnitIds.length > 0 ? [...student.allowedUnitIds] : [...ALL_UNIT_IDS],
      note: student.note,
      existingUid: student.uid,
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState) return;
    const emailClean = formState.email.trim().toLowerCase();
    const nameClean = formState.fullName.trim();
    if (!emailClean || !emailClean.includes('@')) {
      showToast('error', 'Vui lòng nhập địa chỉ Email Google hợp lệ của học sinh.');
      return;
    }
    if (!nameClean) {
      showToast('error', 'Vui lòng nhập họ và tên học sinh.');
      return;
    }

    setSubmitting(true);
    try {
      await saveStudent({
        email: emailClean,
        fullName: nameClean,
        className: formState.className.trim() || 'Lớp 4',
        status: formState.status,
        role: formState.role,
        maxDevices: formState.maxDevices,
        devices: formState.devices.slice(0, formState.maxDevices),
        useCustomPermissions: formState.useCustomPermissions,
        allowedFeatures: formState.useCustomPermissions
          ? formState.allowedFeatures
          : [...ALL_FEATURE_IDS],
        allowedUnitIds: formState.useCustomPermissions
          ? formState.allowedUnitIds
          : [...ALL_UNIT_IDS],
        note: formState.note.trim(),
        existingUid: formState.existingUid,
      });
      showToast(
        'success',
        formState.isEdit
          ? `Đã cập nhật hồ sơ học sinh ${nameClean}.`
          : `Đã thêm học sinh ${nameClean} vào danh sách cấp quyền.`
      );
      setFormState(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể lưu thông tin học sinh.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBulkImport = async () => {
    if (bulkPreview.length === 0) {
      showToast('error', 'Chưa tìm thấy dòng Email hợp lệ nào để nhập.');
      return;
    }
    setSubmitting(true);
    try {
      const count = await batchImportStudents(bulkPreview);
      showToast('success', `Đã thêm và cấp quyền học ngay cho ${count} học sinh.`);
      setBulkText('');
      setBulkOpen(false);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể nhập danh sách lớp.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setSubmitting(true);
    try {
      await removeStudent(confirmDelete.studentKey, confirmDelete.uid);
      showToast('success', `Đã xóa học sinh ${confirmDelete.fullName} khỏi danh sách.`);
      setConfirmDelete(null);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể xóa học sinh.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFormFeature = (fid: SiteFeatureId) => {
    setFormState((prev) => {
      if (!prev) return prev;
      const exists = prev.allowedFeatures.includes(fid);
      return {
        ...prev,
        allowedFeatures: exists
          ? prev.allowedFeatures.filter((id) => id !== fid)
          : [...prev.allowedFeatures, fid],
      };
    });
  };

  const toggleFormUnit = (uid: string) => {
    setFormState((prev) => {
      if (!prev) return prev;
      const exists = prev.allowedUnitIds.includes(uid);
      return {
        ...prev,
        allowedUnitIds: exists
          ? prev.allowedUnitIds.filter((id) => id !== uid)
          : [...prev.allowedUnitIds, uid],
      };
    });
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`rounded-2xl border-2 px-4 py-3 text-sm font-bold flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* A1 Access Gate + B1 Default Device Limit Control */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div
          className={`xl:col-span-2 rounded-2xl border-2 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            siteConfig.requireStudentLogin
              ? 'bg-amber-50/90 border-amber-300'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                siteConfig.requireStudentLogin
                  ? 'bg-amber-600 text-white'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {siteConfig.requireStudentLogin ? (
                <Lock className="w-6 h-6" />
              ) : (
                <LockOpen className="w-6 h-6" />
              )}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-display font-extrabold text-slate-900">
                  Cổng Bảo Mật Học Sinh (A1)
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                    siteConfig.requireStudentLogin
                      ? 'bg-amber-200 text-amber-950'
                      : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {siteConfig.requireStudentLogin ? 'ĐANG KHÓA · CHỈ HS DUYỆT' : 'ĐANG MỞ TỰ DO'}
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700 leading-relaxed">
                {siteConfig.requireStudentLogin
                  ? 'Chỉ học sinh có Email Google trong danh sách Đang học mới truy cập được bài học và dữ liệu Cloud. Người chưa đăng ký bị chặn ngay từ màn hình vào.'
                  : 'Đang mở tự do không yêu cầu đăng nhập. Khuyên bật khóa cổng để bảo mật lớp học và tiết kiệm tối đa lượt đọc gói Free.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={savingGate}
            onClick={() => void handleToggleRequireLogin()}
            className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-sm whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
              siteConfig.requireStudentLogin
                ? 'bg-white border-2 border-amber-500 text-amber-950 hover:bg-amber-100'
                : 'bg-[#0F1E3F] text-white hover:bg-[#1E3A8A]'
            }`}
          >
            {savingGate
              ? 'Đang lưu...'
              : siteConfig.requireStudentLogin
              ? 'Tắt khóa cổng'
              : 'Bật khóa cổng'}
          </button>
        </div>

        {/* B1 Global Default Device Limit */}
        <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sky-950">
              <Smartphone className="w-5 h-5 text-sky-700 shrink-0" />
              <h3 className="text-base font-display font-extrabold">
                Khóa Thiết Bị Mặc Định (B1)
              </h3>
            </div>
            <p className="text-xs font-semibold text-slate-700 leading-relaxed">
              Số máy tối đa áp dụng cho học sinh mới thêm (có thể chỉnh riêng 1 hoặc 2 máy cho từng
              em ở bảng dưới).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {([1, 2] as const).map((limitVal) => {
              const active = siteConfig.defaultMaxDevices === limitVal;
              return (
                <button
                  key={limitVal}
                  type="button"
                  disabled={savingDefaultDevices}
                  onClick={() => void handleSetDefaultMaxDevices(limitVal)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl text-sm font-extrabold cursor-pointer transition-colors border-2 ${
                    active
                      ? 'bg-[#0F1E3F] border-[#0F1E3F] text-[#FCD34D] shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
                  }`}
                >
                  Tối đa {limitVal} máy
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-bold text-slate-600">Tổng học sinh đã lưu</div>
          <div className="text-2xl font-display font-extrabold text-slate-900 mt-1 tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-4">
          <div className="text-xs font-bold text-emerald-800">Đang được cấp quyền</div>
          <div className="text-2xl font-display font-extrabold text-emerald-900 mt-1 tabular-nums">
            {stats.active}
          </div>
        </div>
        <div className="rounded-2xl bg-amber-50/80 border border-amber-200 p-4">
          <div className="text-xs font-bold text-amber-900">Chờ thầy/cô duyệt</div>
          <div className="text-2xl font-display font-extrabold text-amber-950 mt-1 tabular-nums">
            {stats.pending}
          </div>
        </div>
        <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4">
          <div className="text-xs font-bold text-sky-900">Đã gắn đủ giới hạn máy</div>
          <div className="text-2xl font-display font-extrabold text-sky-950 mt-1 tabular-nums">
            {stats.fullDevices}
          </div>
        </div>
      </div>

      {/* Toolbar & Table */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[230px]">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Tìm theo tên học sinh, Email Google, lớp, tên thiết bị..."
                className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'ALL', label: `Tất cả (${stats.total})` },
                  { id: 'ACTIVE', label: `Đang học (${stats.active})` },
                  { id: 'PENDING', label: `Chờ duyệt (${stats.pending})` },
                  { id: 'SUSPENDED', label: `Tạm khóa (${stats.suspended})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                    statusFilter === tab.id
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshStudents()}
              disabled={studentsLoading}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${studentsLoading ? 'animate-spin' : ''}`} />
              Làm mới
            </button>
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border-2 border-emerald-500 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-sm font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Nhập nhanh lớp
            </button>
            <button
              type="button"
              onClick={() => setFormState(createEmptyStudentForm(siteConfig.defaultMaxDevices))}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              Thêm &amp; Cấp quyền HS
            </button>
          </div>
        </div>

        {/* Students List */}
        {studentsLoading && students.length === 0 ? (
          <div className="py-12 text-center text-sm font-bold text-slate-600">
            Đang tải danh sách học sinh...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-12 text-center space-y-2 border-2 border-dashed border-slate-200 rounded-2xl">
            <Users className="w-10 h-10 text-slate-400 mx-auto" />
            <div className="text-base font-extrabold text-slate-800">
              {students.length === 0
                ? 'Chưa có học sinh nào trong danh sách'
                : 'Không tìm thấy học sinh phù hợp bộ lọc'}
            </div>
            <p className="text-sm font-medium text-slate-600 max-w-md mx-auto">
              Thầy/cô có thể bấm &quot;Nhập nhanh lớp&quot; để dán danh sách Email của cả lớp hoặc
              &quot;Thêm &amp; Cấp quyền HS&quot; cho từng em.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-200 text-xs font-extrabold text-slate-600 uppercase">
                  <th className="py-3 px-3">Học sinh &amp; Email Google</th>
                  <th className="py-3 px-3">Lớp / Trạng thái</th>
                  <th className="py-3 px-3">Thiết bị đã gắn (B1)</th>
                  <th className="py-3 px-3">Phạm vi quyền học</th>
                  <th className="py-3 px-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((stu) => {
                  const isFull = stu.devices.length >= stu.maxDevices;
                  return (
                    <tr key={stu.studentKey} className="hover:bg-slate-50/80 align-top">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-slate-900">{stu.fullName}</span>
                          {stu.role === 'ADMIN' && (
                            <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 text-xs font-extrabold inline-flex items-center gap-1">
                              <Shield className="w-3 h-3" />
                              Quản trị
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 mt-0.5">{stu.email}</div>
                        <div className="text-xs font-medium text-slate-500 mt-0.5">
                          Đăng nhập gần nhất: {formatDateTime(stu.lastLoginAtMs)}
                        </div>
                        {stu.note && (
                          <div className="text-xs font-medium text-slate-500 mt-1 italic">
                            Ghi chú: {stu.note}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap space-y-1.5">
                        <div className="font-extrabold text-slate-800">{stu.className || '—'}</div>
                        {stu.status === 'ACTIVE' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đang học
                          </span>
                        )}
                        {stu.status === 'PENDING' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-extrabold">
                            <Clock className="w-3.5 h-3.5" />
                            Chờ duyệt
                          </span>
                        )}
                        {stu.status === 'SUSPENDED' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-900 text-xs font-extrabold">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            Tạm khóa
                          </span>
                        )}
                      </td>

                      {/* B1 Device Management Column */}
                      <td className="py-3.5 px-3 min-w-[230px]">
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-extrabold tabular-nums ${
                                isFull
                                  ? 'bg-amber-100 text-amber-950'
                                  : stu.devices.length > 0
                                  ? 'bg-sky-100 text-sky-900'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              <Laptop className="w-3 h-3" />
                              {stu.devices.length}/{stu.maxDevices} máy
                            </span>

                            {/* 1-click switch 1 máy / 2 máy */}
                            <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden bg-white">
                              {([1, 2] as const).map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  disabled={deviceActionKey === stu.studentKey}
                                  onClick={() => void handleQuickToggleMaxDevices(stu, n)}
                                  className={`px-2 py-0.5 text-xs font-extrabold cursor-pointer transition-colors ${
                                    stu.maxDevices === n
                                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                                      : 'text-slate-600 hover:bg-slate-100'
                                  }`}
                                  title={`Cho phép học trên tối đa ${n} thiết bị`}
                                >
                                  {n}m
                                </button>
                              ))}
                            </div>

                            {stu.devices.length > 0 && (
                              <button
                                type="button"
                                disabled={deviceActionKey === `${stu.studentKey}:reset`}
                                onClick={() => void handleQuickResetAllDevices(stu)}
                                className="px-2 py-0.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                                title="Gỡ toàn bộ thiết bị để học sinh đăng nhập máy mới"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Gỡ hết
                              </button>
                            )}
                          </div>

                          {stu.devices.length === 0 ? (
                            <div className="text-xs font-medium text-slate-500">
                              Chưa gắn máy nào (tự động gắn khi đăng nhập)
                            </div>
                          ) : (
                            <div className="space-y-1">
                              {stu.devices.map((dev, idx) => (
                                <div
                                  key={dev.deviceId}
                                  className="flex items-center justify-between gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs"
                                >
                                  <span className="font-bold text-slate-800 truncate">
                                    #{idx + 1} {dev.label}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={
                                      deviceActionKey === `${stu.studentKey}:${dev.deviceId}`
                                    }
                                    onClick={() => void handleQuickRemoveDevice(stu, dev)}
                                    className="p-0.5 rounded hover:bg-rose-100 text-rose-700 cursor-pointer shrink-0"
                                    title={`Gỡ máy "${dev.label}"`}
                                    aria-label={`Gỡ máy ${dev.label}`}
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        {stu.useCustomPermissions ? (
                          <div className="space-y-0.5">
                            <div className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-800">
                              <Sliders className="w-3.5 h-3.5" />
                              Quyền riêng: {stu.allowedFeatures.length}/{ALL_FEATURE_IDS.length} mục
                            </div>
                            <div className="text-xs font-semibold text-slate-600">
                              {stu.allowedUnitIds.length}/{ALL_UNIT_IDS.length} Unit được mở
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs font-bold text-slate-600">
                            Theo cấu hình chung
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {stu.status !== 'ACTIVE' ? (
                            <button
                              type="button"
                              onClick={() => void handleQuickStatus(stu, 'ACTIVE')}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              title="Duyệt cho học sinh vào học"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Duyệt
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleQuickStatus(stu, 'SUSPENDED')}
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold cursor-pointer"
                              title="Tạm khóa quyền truy cập"
                            >
                              Khóa
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(stu)}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(stu)}
                            className="min-h-[34px] p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                            title="Xóa học sinh"
                            aria-label={`Xóa học sinh ${stu.fullName}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulk Import Class Roster Modal */}
      {bulkOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl overflow-hidden my-6">
            <div className="bg-[#0F1E3F] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Upload className="w-5 h-5 text-[#FCD34D]" />
                <h4 className="text-lg font-display font-extrabold">
                  Nhập Nhanh Danh Sách Học Sinh Theo Lớp
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Đóng cửa sổ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-sm font-medium text-slate-700 leading-relaxed">
                Dán mỗi học sinh 1 dòng theo dạng{' '}
                <span className="font-extrabold text-slate-900">Email, Họ và tên, Lớp</span> (hoặc
                chỉ cần dán danh sách Email Google). Toàn bộ học sinh nhập vào sẽ được duyệt ngay
                (trạng thái <span className="font-extrabold text-emerald-700">Đang học</span>, giới
                hạn mặc định <span className="font-extrabold">{siteConfig.defaultMaxDevices} máy</span>).
              </p>

              <div className="flex items-center gap-3">
                <label className="text-sm font-extrabold text-slate-800 whitespace-nowrap">
                  Lớp mặc định (nếu dòng không ghi lớp):
                </label>
                <input
                  type="text"
                  value={bulkDefaultClass}
                  onChange={(e) => setBulkDefaultClass(e.target.value)}
                  className="w-32 min-h-[40px] px-3 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
                />
              </div>

              <textarea
                rows={7}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={
                  'minhan.4a1@gmail.com, Nguyễn Minh An, 4A1\ngiabao.4a1@gmail.com, Trần Gia Bảo, 4A1\nphuonglinh.4a2@gmail.com, Lê Phương Linh, 4A2'
                }
                className="w-full p-3.5 rounded-2xl border-2 border-slate-200 text-sm font-mono text-slate-900 focus:outline-none focus:border-sky-500"
              />

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 flex items-center justify-between">
                <span>
                  Nhận diện hợp lệ:{' '}
                  <span className="text-emerald-700 font-extrabold">{bulkPreview.length} học sinh</span>
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Ghi theo lô (tiết kiệm tối đa quota)
                </span>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setBulkOpen(false)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={submitting || bulkPreview.length === 0}
                onClick={() => void handleSubmitBulkImport()}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Đang nhập...' : `Duyệt & Lưu ${bulkPreview.length} học sinh`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      {formState && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={(e) => void handleSubmitForm(e)}
            className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl overflow-hidden my-6"
          >
            <div className="bg-[#0F1E3F] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Plus className="w-5 h-5 text-[#FCD34D]" />
                <h4 className="text-lg font-display font-extrabold">
                  {formState.isEdit ? 'Chỉnh sửa & Phân quyền Học sinh' : 'Thêm Học sinh Mới'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setFormState(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Đóng cửa sổ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Email tài khoản Google của học sinh *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={formState.isEdit}
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="hocsinh.4a1@gmail.com"
                    className={`w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold ${
                      formState.isEdit ? 'bg-slate-100 text-slate-600' : 'text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Họ và tên học sinh *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fullName}
                    onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                    placeholder="Nguyễn Minh Khôi"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Lớp học
                  </label>
                  <input
                    type="text"
                    value={formState.className}
                    onChange={(e) => setFormState({ ...formState, className: e.target.value })}
                    placeholder="4A1"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Trạng thái truy cập
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value as StudentStatus })
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                  >
                    <option value="ACTIVE">Đang học (Đã cấp quyền)</option>
                    <option value="PENDING">Chờ duyệt</option>
                    <option value="SUSPENDED">Tạm khóa</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Giới hạn số thiết bị (B1)
                  </label>
                  <select
                    value={formState.maxDevices}
                    onChange={(e) => {
                      const nextMax = Number(e.target.value) === 1 ? 1 : 2;
                      setFormState({
                        ...formState,
                        maxDevices: nextMax,
                        devices: formState.devices.slice(0, nextMax),
                      });
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                  >
                    <option value={1}>Tối đa 1 thiết bị</option>
                    <option value={2}>Tối đa 2 thiết bị (VD: Điện thoại + Máy tính)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Vai trò
                  </label>
                  <select
                    value={formState.role}
                    onChange={(e) =>
                      setFormState({ ...formState, role: e.target.value as StudentRole })
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                  >
                    <option value="STUDENT">Học sinh</option>
                    <option value="ADMIN">Giáo viên / Quản trị viên</option>
                  </select>
                  {formState.role === 'ADMIN' && !formState.existingUid && (
                    <p className="text-xs font-semibold text-amber-800 mt-1">
                      Tài khoản cần đăng nhập Google ít nhất 1 lần trước khi kích hoạt đồng bộ quyền
                      Quản trị.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Ghi chú của giáo viên
                  </label>
                  <input
                    type="text"
                    value={formState.note}
                    onChange={(e) => setFormState({ ...formState, note: e.target.value })}
                    placeholder="VD: Nhóm ôn thi học kỳ 1..."
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* Bound Devices List inside Edit Modal */}
              {formState.isEdit && (
                <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/50 p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                      <Laptop className="w-4 h-4 text-sky-700" />
                      Thiết bị đã đăng ký ({formState.devices.length}/{formState.maxDevices})
                    </div>
                    {formState.devices.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, devices: [] })}
                        className="text-xs font-extrabold text-rose-700 hover:underline cursor-pointer"
                      >
                        Gỡ toàn bộ thiết bị
                      </button>
                    )}
                  </div>
                  {formState.devices.length === 0 ? (
                    <p className="text-xs font-semibold text-slate-600">
                      Chưa có thiết bị nào được gắn. Học sinh sẽ tự động gắn máy ở lần đăng nhập kế
                      tiếp.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {formState.devices.map((dev, idx) => (
                        <div
                          key={dev.deviceId}
                          className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3.5 py-2"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-slate-900 truncate">
                              Máy #{idx + 1}: {dev.label}
                            </div>
                            <div className="text-xs font-medium text-slate-500">
                              Lần đầu: {formatDateTime(dev.firstSeenAtMs)} · Gần nhất:{' '}
                              {formatDateTime(dev.lastSeenAtMs)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({
                                ...formState,
                                devices: formState.devices.filter((d) => d.deviceId !== dev.deviceId),
                              })
                            }
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold cursor-pointer shrink-0"
                          >
                            Gỡ máy
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Per-Student Custom Permissions */}
              <div className="rounded-2xl border-2 border-slate-200 p-4 space-y-4 bg-slate-50/70">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.useCustomPermissions}
                    onChange={(e) =>
                      setFormState({ ...formState, useCustomPermissions: e.target.checked })
                    }
                    className="w-5 h-5 mt-0.5 rounded accent-sky-600"
                  />
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      Cấp quyền riêng cho học sinh này (chọn khu vực &amp; Unit được học)
                    </div>
                    <div className="text-xs font-medium text-slate-600 mt-0.5">
                      Khi bật, học sinh này chỉ thấy các khu vực và Unit được đánh dấu bên dưới (ghi
                      đè cấu hình ẩn/hiện chung).
                    </div>
                  </div>
                </label>

                {formState.useCustomPermissions && (
                  <div className="space-y-4 pt-2 border-t border-slate-200">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-slate-800 uppercase">
                          Khu vực được phép truy cập ({formState.allowedFeatures.length}/
                          {ALL_FEATURE_IDS.length})
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setFormState({ ...formState, allowedFeatures: [...ALL_FEATURE_IDS] })
                            }
                            className="text-xs font-extrabold text-sky-700 hover:underline cursor-pointer"
                          >
                            Chọn tất cả
                          </button>
                          <button
                            type="button"
                            onClick={() => setFormState({ ...formState, allowedFeatures: [] })}
                            className="text-xs font-extrabold text-slate-600 hover:underline cursor-pointer"
                          >
                            Bỏ chọn hết
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {SITE_FEATURE_CATALOG.map((feat) => {
                          const checked = formState.allowedFeatures.includes(feat.id);
                          return (
                            <button
                              key={feat.id}
                              type="button"
                              onClick={() => toggleFormFeature(feat.id)}
                              className={`px-3 py-2 rounded-xl border text-left text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-sky-50 border-sky-400 text-sky-950'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                  checked
                                    ? 'bg-sky-600 text-white'
                                    : 'border border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3" />}
                              </span>
                              <span className="truncate">{feat.labelVi}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-extrabold text-slate-800 uppercase">
                          Unit được phép học ({formState.allowedUnitIds.length}/
                          {ALL_UNIT_IDS.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFormState({
                              ...formState,
                              allowedUnitIds:
                                formState.allowedUnitIds.length === ALL_UNIT_IDS.length
                                  ? []
                                  : [...ALL_UNIT_IDS],
                            })
                          }
                          className="text-xs font-extrabold text-sky-700 hover:underline cursor-pointer"
                        >
                          {formState.allowedUnitIds.length === ALL_UNIT_IDS.length
                            ? 'Bỏ chọn tất cả'
                            : 'Chọn tất cả Unit'}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {ALL_UNIT_IDS.map((uid) => {
                          const checked = formState.allowedUnitIds.includes(uid);
                          return (
                            <button
                              key={uid}
                              type="button"
                              onClick={() => toggleFormUnit(uid)}
                              className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                                checked
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                                  : 'bg-white border-slate-200 text-slate-600'
                              }`}
                            >
                              {UNIT_SHORT_LABELS[uid] ?? uid}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setFormState(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-extrabold cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Đang lưu...' : formState.isEdit ? 'Lưu thay đổi' : 'Lưu & Cấp quyền'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border-2 border-rose-200 p-6 space-y-4 shadow-2xl">
            <h4 className="text-lg font-display font-extrabold text-slate-900">
              Xác nhận xóa học sinh?
            </h4>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              Bạn có chắc muốn xóa hồ sơ của{' '}
              <span className="font-extrabold text-slate-900">{confirmDelete.fullName}</span> (
              {confirmDelete.email})? Nếu bật cổng đăng nhập, tài khoản này sẽ không còn quyền vào
              học cho đến khi được thêm lại.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold cursor-pointer"
              >
                {submitting ? 'Đang xóa...' : 'Xóa học sinh'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
