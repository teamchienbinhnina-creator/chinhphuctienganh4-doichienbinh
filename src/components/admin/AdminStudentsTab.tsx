import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  Laptop,
  Lock,
  LockOpen,
  Mail,
  MailCheck,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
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
import { inferGradesFromClassName, type GradeLevel } from '../../types/curriculum';
import { useAdmin } from '../../game-engine/AdminContext';
import {
  getEffectiveStudentExpiresAtMs,
  isStudentAccountExpired,
  MAX_ADMIN_STUDENTS_QUERY,
} from '../../services/adminFirestoreService';
import {
  addOneYearFromMs,
  buildApprovalEmailDraft,
  formatDateVi,
  getDefaultStudyUrl,
} from '../../services/gmailApprovalService';
import { StudentAccessGate, type GatePreviewMode } from '../StudentAccessGate';
import { EntryScreenPreviewModal, type EntryPreviewMode } from './EntryScreenPreviewModal';
import { AdminStudentProgressModal } from './AdminStudentProgressModal';
import { AdminClassGradebookModal } from './AdminClassGradebookModal';
import type { AdminStudentProgressResult } from '../../services/studentProgressService';
import { getUnitShortLabel } from '../../data/workbookBank';

const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);

interface StudentFormState {
  isEdit: boolean;
  email: string;
  fullName: string;
  className: string;
  status: StudentStatus;
  previousStatus?: StudentStatus;
  role: StudentRole;
  maxDevices: 1 | 2;
  devices: StudentDevice[];
  createdAtMs?: number;
  expiresAtDate: string;
  useCustomPermissions: boolean;
  gradeAccessMode: 'auto' | '4' | '5' | 'both';
  allowedFeatures: SiteFeatureId[];
  allowedUnitIds: string[];
  note: string;
  existingUid?: string;
}

interface EmailConfirmModalState {
  mode: 'APPROVE_AND_SEND' | 'SEND_ONLY';
  students: StudentAccount[];
  contextNote?: string;
}

function toDateInputValue(ms: number): string {
  const d = new Date(ms);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function fromDateInputValueEndOfDay(value: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(year, month, day, 23, 59, 59, 999);
  const ms = d.getTime();
  return Number.isFinite(ms) ? ms : undefined;
}

function getRemainingDays(expiresAtMs: number): number {
  return Math.ceil((expiresAtMs - Date.now()) / (24 * 60 * 60 * 1000));
}

function createEmptyStudentForm(defaultMaxDevices: 1 | 2): StudentFormState {
  const now = Date.now();
  return {
    isEdit: false,
    email: '',
    fullName: '',
    className: '4A1',
    status: 'ACTIVE',
    role: 'STUDENT',
    maxDevices: defaultMaxDevices,
    devices: [],
    createdAtMs: now,
    expiresAtDate: toDateInputValue(addOneYearFromMs(now)),
    useCustomPermissions: false,
    gradeAccessMode: 'auto',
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

function escapeCsvCell(value: string | number | undefined | null): string {
  const raw = value === undefined || value === null ? '' : String(value);
  // Mitigate spreadsheet formula injection while preserving clean Vietnamese text
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function getStudentStatusLabelVi(student: StudentAccount): string {
  if (student.status === 'ACTIVE') {
    return isStudentAccountExpired(student) ? 'Hết hạn 1 năm' : 'Đang học';
  }
  if (student.status === 'PENDING') return 'Chờ duyệt';
  return 'Tạm khóa';
}

function exportStudentsToCsv(rows: StudentAccount[], filename: string): void {
  const headers = [
    'Họ và tên',
    'Email Google',
    'Lớp',
    'Trạng thái',
    'Vai trò',
    'Ngày đăng ký',
    'Hết hạn (1 năm)',
    'Còn lại (ngày)',
    'Số thiết bị đã gắn',
    'Giới hạn thiết bị',
    'Danh sách thiết bị',
    'Đăng nhập gần nhất',
    'Ghi chú',
  ];

  const csvLines = [headers.map(escapeCsvCell).join(',')];

  for (const stu of rows) {
    const regMs = stu.createdAtMs ?? 0;
    const expMs = getEffectiveStudentExpiresAtMs(stu);
    const remainingDays = expMs ? Math.max(0, getRemainingDays(expMs)) : '';
    const deviceNames = stu.devices.map((d) => d.label).join(' | ');
    const line = [
      stu.fullName,
      stu.email,
      stu.className,
      getStudentStatusLabelVi(stu),
      stu.role === 'ADMIN' ? 'Admin' : 'Học sinh',
      regMs ? formatDateVi(regMs) : '',
      expMs ? formatDateVi(expMs) : '',
      remainingDays,
      stu.devices.length,
      stu.maxDevices,
      deviceNames,
      formatDateTime(stu.lastLoginAtMs),
      stu.note,
    ];
    csvLines.push(line.map(escapeCsvCell).join(','));
  }

  // UTF-8 BOM ensures Vietnamese diacritics open cleanly in Microsoft Excel
  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type StudentStatusFilter = 'ALL' | StudentStatus | 'EXPIRED' | 'EXPIRING_SOON';
export type StudentsSubTabId = 'list' | 'import-gmail' | 'security';

interface AdminStudentsTabProps {
  initialStatusFilter?: StudentStatusFilter;
  initialSubTab?: StudentsSubTabId;
}

export const AdminStudentsTab: React.FC<AdminStudentsTabProps> = ({
  initialStatusFilter,
  initialSubTab,
}) => {
  const {
    user,
    gmailConnected,
    connectAdminGmail,
    siteConfig,
    students,
    studentsLoading,
    saveSiteConfig,
    refreshStudents,
    saveStudent,
    batchImportStudents,
    sendStudentApprovalEmail,
    extendStudentOneYear,
    removeStudentDevice,
    resetStudentDevices,
    setStudentMaxDevices,
    removeStudent,
  } = useAdmin();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StudentStatusFilter>(
    initialStatusFilter ?? 'ALL'
  );
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [formState, setFormState] = useState<StudentFormState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<StudentAccount | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [bulkDefaultClass, setBulkDefaultClass] = useState('4A1');
  const [savingGate, setSavingGate] = useState(false);
  const [savingSelfRequest, setSavingSelfRequest] = useState(false);
  const [savingDefaultDevices, setSavingDefaultDevices] = useState(false);
  const [connectingGmail, setConnectingGmail] = useState(false);
  const [deviceActionKey, setDeviceActionKey] = useState<string | null>(null);
  const [extendingKey, setExtendingKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [gatePreviewTab, setGatePreviewTab] = useState<GatePreviewMode | null>(null);
  const [entryPreviewMode, setEntryPreviewMode] = useState<EntryPreviewMode | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<StudentsSubTabId>(initialSubTab ?? 'list');
  const [confirmToggleGate, setConfirmToggleGate] = useState(false);
  const [progressModalStudent, setProgressModalStudent] = useState<StudentAccount | null>(null);
  const [gradebookModalOpen, setGradebookModalOpen] = useState(false);
  const progressCacheRef = useRef<Map<string, AdminStudentProgressResult>>(new Map());

  useEffect(() => {
    if (initialStatusFilter) {
      setStatusFilter(initialStatusFilter);
      setActiveSubTab('list');
    }
  }, [initialStatusFilter]);

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Explicit Email Confirmation Modal state
  const [emailConfirmModal, setEmailConfirmModal] = useState<EmailConfirmModalState | null>(null);
  const [studyUrlInput, setStudyUrlInput] = useState<string>(() => getDefaultStudyUrl());
  const [showEmailPreview, setShowEmailPreview] = useState(true);
  const [sendingEmailState, setSendingEmailState] = useState<{
    inProgress: boolean;
    sent: number;
    total: number;
    error: string | null;
  }>({ inProgress: false, sent: 0, total: 0, error: null });

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5500);
  };

  const openEmailConfirmationModal = (next: EmailConfirmModalState) => {
    setSendingEmailState({ inProgress: false, sent: 0, total: next.students.length, error: null });
    setShowEmailPreview(next.students.length === 1);
    setStudyUrlInput((prev) => prev || getDefaultStudyUrl());
    setEmailConfirmModal(next);
  };

  const classOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of students) {
      const cls = (s.className || '').trim();
      if (!cls) continue;
      counts.set(cls, (counts.get(cls) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b, 'vi'))
      .map(([name, count]) => ({ name, count }));
  }, [students]);

  const stats = useMemo(() => {
    const expired = students.filter(
      (s) => s.status === 'ACTIVE' && isStudentAccountExpired(s)
    ).length;
    const expiringSoon = students.filter((s) => {
      if (s.status !== 'ACTIVE' || isStudentAccountExpired(s)) return false;
      const expMs = getEffectiveStudentExpiresAtMs(s);
      if (!expMs) return false;
      const days = getRemainingDays(expMs);
      return days >= 0 && days <= 30;
    }).length;
    const active = students.filter(
      (s) => s.status === 'ACTIVE' && !isStudentAccountExpired(s)
    ).length;
    const pending = students.filter((s) => s.status === 'PENDING').length;
    const suspended = students.filter((s) => s.status === 'SUSPENDED').length;
    const fullDevices = students.filter(
      (s) => s.status === 'ACTIVE' && s.devices.length >= s.maxDevices
    ).length;
    return {
      total: students.length,
      active,
      pending,
      suspended,
      expired,
      expiringSoon,
      fullDevices,
    };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter === 'EXPIRED') {
        if (!(s.status === 'ACTIVE' && isStudentAccountExpired(s))) return false;
      } else if (statusFilter === 'EXPIRING_SOON') {
        if (s.status !== 'ACTIVE' || isStudentAccountExpired(s)) return false;
        const expMs = getEffectiveStudentExpiresAtMs(s);
        if (!expMs) return false;
        const days = getRemainingDays(expMs);
        if (!(days >= 0 && days <= 30)) return false;
      } else if (statusFilter === 'ACTIVE') {
        if (s.status !== 'ACTIVE' || isStudentAccountExpired(s)) return false;
      } else if (statusFilter !== 'ALL' && s.status !== statusFilter) {
        return false;
      }

      if (classFilter !== 'ALL' && (s.className || '').trim() !== classFilter) {
        return false;
      }

      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.note.toLowerCase().includes(q) ||
        s.devices.some((d) => d.label.toLowerCase().includes(q))
      );
    });
  }, [students, searchText, statusFilter, classFilter]);

  const bulkPreview = useMemo(
    () => parseBulkStudentLines(bulkText, bulkDefaultClass),
    [bulkText, bulkDefaultClass]
  );

  const previewDraft = useMemo(() => {
    if (!emailConfirmModal || emailConfirmModal.students.length === 0) return null;
    const first = emailConfirmModal.students[0];
    const registeredAtMs = first.createdAtMs ?? Date.now();
    const expiresAtMs =
      getEffectiveStudentExpiresAtMs(first) ?? addOneYearFromMs(registeredAtMs);
    return buildApprovalEmailDraft({
      fullName: first.fullName,
      className: first.className,
      email: first.email,
      allowedGrades: first.allowedGrades,
      registeredAtMs,
      expiresAtMs,
      maxDevices: first.maxDevices,
      appUrl: studyUrlInput.trim() || getDefaultStudyUrl(),
      supportContactUrl: siteConfig.supportContactUrl,
      supportContactLabel: siteConfig.supportContactLabel,
    });
  }, [
    emailConfirmModal,
    studyUrlInput,
    siteConfig.supportContactUrl,
    siteConfig.supportContactLabel,
  ]);

  const handleConnectGmail = async () => {
    setConnectingGmail(true);
    try {
      const token = await connectAdminGmail();
      if (token) {
        showToast(
          'success',
          'Đã kết nối Gmail thành công! Admin có thể gửi email duyệt tài khoản cho học sinh.'
        );
      } else {
        showToast(
          'error',
          'Chưa hoàn tất kết nối Gmail. Vui lòng cho phép cửa sổ đăng nhập Google và cấp quyền gửi thư.'
        );
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể kết nối Gmail.');
    } finally {
      setConnectingGmail(false);
    }
  };

  const handleToggleRequireLogin = async () => {
    setSavingGate(true);
    try {
      const next = !siteConfig.requireStudentLogin;
      await saveSiteConfig({ requireStudentLogin: next });
      showToast(
        'success',
        next
          ? 'Đã bật khóa cổng lớp học: chỉ học sinh đã đăng ký và được duyệt mới vào học.'
          : 'Đã TẮT cổng đăng nhập: mọi học sinh đều vào học tự do.'
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể cập nhật chế độ truy cập.');
    } finally {
      setSavingGate(false);
    }
  };

  const handleToggleSelfRequest = async () => {
    setSavingSelfRequest(true);
    try {
      const next = !siteConfig.allowSelfRequestAccess;
      await saveSiteConfig({ allowSelfRequestAccess: next });
      showToast(
        'success',
        next
          ? 'Đã bật cho phép học sinh tự gửi yêu cầu vào lớp trực tiếp trong ứng dụng.'
          : 'Đã tắt tự gửi yêu cầu trong app: học sinh mới sẽ đăng ký tập trung qua Google Form.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Không thể cập nhật chế độ đăng ký học sinh.'
      );
    } finally {
      setSavingSelfRequest(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredStudents.length === 0) {
      showToast('error', 'Không có học sinh nào trong bộ lọc hiện tại để xuất CSV.');
      return;
    }
    const today = toDateInputValue(Date.now());
    const classPart =
      classFilter !== 'ALL' ? `_${classFilter.replace(/[^a-zA-Z0-9_-]/g, '')}` : '';
    const filename = `Danh_Sach_Hoc_Sinh_TA4_TA5${classPart}_${today}.csv`;
    exportStudentsToCsv(filteredStudents, filename);
    showToast(
      'success',
      `Đã xuất ${filteredStudents.length} học sinh ra file CSV (mở trực tiếp bằng Excel).`
    );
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

  const approveStudentRecord = async (student: StudentAccount): Promise<StudentAccount> => {
    const baseMs = student.createdAtMs ?? Date.now();
    const existingExpiry = getEffectiveStudentExpiresAtMs(student);
    const nextExpiresAtMs =
      existingExpiry && existingExpiry > Date.now() ? existingExpiry : addOneYearFromMs(baseMs);

    return saveStudent({
      email: student.email,
      fullName: student.fullName,
      className: student.className,
      status: 'ACTIVE',
      role: student.role,
      maxDevices: student.maxDevices,
      devices: student.devices,
      expiresAtMs: nextExpiresAtMs,
      useCustomPermissions: student.useCustomPermissions,
      allowedFeatures: student.allowedFeatures,
      allowedUnitIds: student.allowedUnitIds,
      note: student.note,
      existingUid: student.uid,
    });
  };

  const handleQuickSuspend = async (student: StudentAccount) => {
    try {
      await saveStudent({
        email: student.email,
        fullName: student.fullName,
        className: student.className,
        status: 'SUSPENDED',
        role: student.role,
        maxDevices: student.maxDevices,
        devices: student.devices,
        expiresAtMs: getEffectiveStudentExpiresAtMs(student),
        useCustomPermissions: student.useCustomPermissions,
        allowedFeatures: student.allowedFeatures,
        allowedUnitIds: student.allowedUnitIds,
        note: student.note,
        existingUid: student.uid,
      });
      showToast('success', `Đã tạm khóa quyền truy cập của ${student.fullName}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể cập nhật trạng thái học sinh.');
    }
  };

  const handleExtendOneYear = async (student: StudentAccount) => {
    setExtendingKey(student.studentKey);
    try {
      const updated = await extendStudentOneYear(student);
      const nextDateVi = formatDateVi(
        getEffectiveStudentExpiresAtMs(updated) ?? addOneYearFromMs(Date.now())
      );
      showToast(
        'success',
        `Đã gia hạn thêm 1 năm cho ${student.fullName} (đến hết ngày ${nextDateVi}).`
      );
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Không thể gia hạn tài khoản.');
    } finally {
      setExtendingKey(null);
    }
  };

  const handleConfirmApproveOnly = async () => {
    if (!emailConfirmModal || emailConfirmModal.mode !== 'APPROVE_AND_SEND') return;
    const target = emailConfirmModal.students[0];
    if (!target) return;

    setSendingEmailState({ inProgress: true, sent: 0, total: 1, error: null });
    try {
      const saved = await approveStudentRecord(target);
      const expVi = formatDateVi(
        getEffectiveStudentExpiresAtMs(saved) ?? addOneYearFromMs(saved.createdAtMs ?? Date.now())
      );
      setEmailConfirmModal(null);
      showToast(
        'success',
        `Đã duyệt học sinh ${saved.fullName} (hạn dùng đến hết ngày ${expVi}, chưa gửi email).`
      );
    } catch (err) {
      setSendingEmailState({
        inProgress: false,
        sent: 0,
        total: 1,
        error: err instanceof Error ? err.message : 'Không thể duyệt tài khoản học sinh.',
      });
    }
  };

  const handleConfirmSendEmails = async () => {
    if (!emailConfirmModal || emailConfirmModal.students.length === 0) return;

    const cleanUrl = studyUrlInput.trim() || getDefaultStudyUrl();
    const list = emailConfirmModal.students;
    setSendingEmailState({ inProgress: true, sent: 0, total: list.length, error: null });

    let succeeded = 0;
    const failedNames: string[] = [];

    try {
      // Ensure Gmail is connected once up front before looping
      if (!gmailConnected) {
        const token = await connectAdminGmail();
        if (!token) {
          setSendingEmailState({
            inProgress: false,
            sent: 0,
            total: list.length,
            error:
              'Chưa kết nối được Gmail. Admin vui lòng cho phép cửa sổ popup Google và cấp quyền gửi email.',
          });
          return;
        }
      }

      for (const item of list) {
        try {
          const targetStudent =
            emailConfirmModal.mode === 'APPROVE_AND_SEND'
              ? await approveStudentRecord(item)
              : item;
          await sendStudentApprovalEmail(targetStudent, cleanUrl);
          succeeded += 1;
          setSendingEmailState({
            inProgress: true,
            sent: succeeded,
            total: list.length,
            error: null,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Lỗi gửi thư';
          failedNames.push(`${item.fullName} (${msg})`);
          // Stop batch immediately if Gmail auth token expired/revoked
          if (msg.includes('kết nối Gmail')) {
            break;
          }
        }
      }

      if (failedNames.length === 0) {
        setEmailConfirmModal(null);
        showToast(
          'success',
          list.length === 1
            ? emailConfirmModal.mode === 'APPROVE_AND_SEND'
              ? `Đã duyệt và gửi email thông báo thành công cho em ${list[0].fullName} (${list[0].email})!`
              : `Đã gửi email thông báo tài khoản thành công cho em ${list[0].fullName} (${list[0].email})!`
            : `Đã gửi email thông báo thành công cho ${succeeded}/${list.length} học sinh!`
        );
      } else {
        setSendingEmailState({
          inProgress: false,
          sent: succeeded,
          total: list.length,
          error:
            succeeded > 0
              ? `Đã gửi ${succeeded}/${list.length} học sinh. Không gửi được: ${failedNames.slice(0, 3).join('; ')}.`
              : failedNames[0],
        });
      }
    } catch (err) {
      setSendingEmailState({
        inProgress: false,
        sent: succeeded,
        total: list.length,
        error: err instanceof Error ? err.message : 'Không thể gửi email qua Gmail.',
      });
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
    const regMs = student.createdAtMs ?? Date.now();
    const expMs = getEffectiveStudentExpiresAtMs(student) ?? addOneYearFromMs(regMs);
    setFormState({
      isEdit: true,
      email: student.email,
      fullName: student.fullName,
      className: student.className,
      status: student.status,
      previousStatus: student.status,
      role: student.role,
      maxDevices: student.maxDevices,
      devices: [...student.devices],
      createdAtMs: regMs,
      expiresAtDate: toDateInputValue(expMs),
      useCustomPermissions: student.useCustomPermissions,
      gradeAccessMode:
        !student.allowedGrades || student.allowedGrades.length === 0
          ? 'auto'
          : student.allowedGrades.includes(4) && student.allowedGrades.includes(5)
            ? 'both'
            : student.allowedGrades.includes(5)
              ? '5'
              : '4',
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

    const parsedExpiresMs =
      fromDateInputValueEndOfDay(formState.expiresAtDate) ??
      addOneYearFromMs(formState.createdAtMs ?? Date.now());

    const resolvedAllowedGrades: GradeLevel[] | undefined =
      formState.gradeAccessMode === 'auto'
        ? undefined
        : formState.gradeAccessMode === 'both'
          ? [4, 5]
          : formState.gradeAccessMode === '5'
            ? [5]
            : [4];

    setSubmitting(true);
    try {
      const saved = await saveStudent({
        email: emailClean,
        fullName: nameClean,
        className:
          formState.className.trim() ||
          (formState.gradeAccessMode === '5' ? 'Lớp 5' : 'Lớp 4'),
        status: formState.status,
        role: formState.role,
        maxDevices: formState.maxDevices,
        devices: formState.devices.slice(0, formState.maxDevices),
        expiresAtMs: parsedExpiresMs,
        useCustomPermissions: formState.useCustomPermissions,
        allowedGrades: resolvedAllowedGrades,
        allowedFeatures: formState.useCustomPermissions
          ? formState.allowedFeatures
          : [...ALL_FEATURE_IDS],
        allowedUnitIds: formState.useCustomPermissions
          ? formState.allowedUnitIds
          : [...ALL_UNIT_IDS],
        note: formState.note.trim(),
        existingUid: formState.existingUid,
      });

      const shouldOfferEmail =
        saved.status === 'ACTIVE' &&
        (!formState.isEdit || formState.previousStatus !== 'ACTIVE');

      showToast(
        'success',
        formState.isEdit
          ? `Đã cập nhật hồ sơ học sinh ${nameClean}.`
          : `Đã thêm học sinh ${nameClean} (thời hạn 1 năm) vào danh sách cấp quyền.`
      );
      setFormState(null);

      if (shouldOfferEmail) {
        openEmailConfirmationModal({
          mode: 'SEND_ONLY',
          students: [saved],
          contextNote:
            'Tài khoản đã được duyệt và cấp hạn sử dụng 1 năm. Admin kiểm tra lại nội dung và bấm xác nhận để gửi email thông báo qua Gmail.',
        });
      }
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
      const savedStudents = await batchImportStudents(bulkPreview);
      showToast(
        'success',
        `Đã thêm và cấp quyền học ngay (thời hạn 1 năm) cho ${savedStudents.length} học sinh.`
      );
      setBulkText('');
      setBulkOpen(false);

      if (savedStudents.length > 0) {
        openEmailConfirmationModal({
          mode: 'SEND_ONLY',
          students: savedStudents,
          contextNote: `Đã lưu & duyệt thành công ${savedStudents.length} học sinh (thời hạn 1 năm). Admin có thể xác nhận gửi email thông báo hàng loạt ngay qua Gmail của mình.`,
        });
      }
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

      {/* 3-Sub-Tab Bar for Students & Class Operations */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-2 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Phân mục Học sinh và Lớp học"
          className="flex flex-wrap items-center gap-1"
        >
          {(
            [
              {
                id: 'list' as const,
                label: 'Danh sách & Duyệt học sinh',
                badge: stats.pending > 0 ? `${stats.pending} chờ duyệt` : `${stats.total}`,
                highlight: stats.pending > 0,
              },
              {
                id: 'import-gmail' as const,
                label: 'Nhập/Xuất & Gmail tự động',
                badge: gmailConnected ? 'Gmail sẵn sàng' : 'Chưa nối Gmail',
                highlight: false,
              },
              {
                id: 'security' as const,
                label: 'Cổng vào lớp & Thiết bị',
                badge: siteConfig.requireStudentLogin ? 'Đang khóa lớp' : 'Mở tự do',
                highlight: false,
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
                  active
                    ? 'bg-[#0F1E3F] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] font-extrabold tabular-nums ${
                    active
                      ? tab.highlight
                        ? 'text-[#FCD34D]'
                        : 'text-slate-300'
                      : tab.highlight
                      ? 'text-amber-700'
                      : 'text-slate-400'
                  }`}
                >
                  · {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setFormState(createEmptyStudentForm(siteConfig.defaultMaxDevices))}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>Thêm học sinh</span>
        </button>
      </div>

      {/* SUB-TAB 2: Import / Export & Gmail Automation */}
      {activeSubTab === 'import-gmail' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Card A: Bulk Import & Exports */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                <h3 className="text-base font-display font-extrabold text-slate-900">
                  Nhập danh sách cả lớp &amp; Xuất bảng điểm
                </h3>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                Dán danh sách học sinh từ Google Sheets / Excel để thêm nhanh hàng loạt, hoặc tải
                xuống bảng điểm tổng hợp (XP, Unit, 10 mã đề thi) theo từng lớp.
              </p>
              <div className="text-xs font-semibold text-slate-500 pt-1 tabular-nums">
                Hiện có <strong className="text-slate-800">{students.length}</strong> tài khoản
                trong danh sách ({stats.active} đang học · {stats.pending} chờ duyệt).
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setBulkOpen(true)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Nhập nhanh từ Sheets / Excel</span>
              </button>
              <button
                type="button"
                onClick={() => setGradebookModalOpen(true)}
                disabled={filteredStudents.length === 0}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Xuất Bảng điểm lớp</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredStudents.length === 0}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50"
              >
                <Download className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span>Tải danh sách CSV</span>
              </button>
            </div>
          </div>

          {/* Card B: Gmail Approval Automation */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {gmailConnected ? (
                    <MailCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                  <h3 className="text-base font-display font-extrabold text-slate-900">
                    Gửi Email duyệt tự động qua Gmail
                  </h3>
                </div>
                <span
                  className={`text-xs font-extrabold ${
                    gmailConnected ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                >
                  {gmailConnected ? 'Đã kết nối' : 'Chưa kết nối'}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                {gmailConnected
                  ? `Đang dùng tài khoản ${user?.email || 'Admin'} để gửi thư thông báo duyệt & hạn dùng 1 năm cho phụ huynh/học sinh. Luôn mở bản xem trước để bạn kiểm tra trước khi gửi.`
                  : 'Kết nối tài khoản Gmail của giáo viên để tự động gửi thư chúc mừng và hướng dẫn vào học ngay khi bấm nút "Duyệt" học sinh.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={connectingGmail}
                onClick={() => void handleConnectGmail()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
              >
                <GoogleGIcon className="w-4 h-4" />
                <span>
                  {connectingGmail
                    ? 'Đang kết nối Gmail...'
                    : gmailConnected
                    ? 'Làm mới kết nối Gmail'
                    : 'Kết nối Gmail của giáo viên'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Access Gate, Registration & Device Rules */}
      {activeSubTab === 'security' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-base font-display font-extrabold text-slate-900">
                Quy định Cổng vào lớp &amp; Thiết bị (Thiết lập đầu kỳ)
              </h3>
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                Kiểm soát ai được vào lớp học và mỗi học sinh được dùng tối đa bao nhiêu thiết bị.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setGatePreviewTab('DEVICE_LIMIT_EXCEEDED')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-center transition-colors"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Xem trước màn hình phía học sinh</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Setting 1: Access Gate (with safe confirmation) */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-display font-extrabold text-slate-900">
                    Chế độ vào lớp
                  </h4>
                  <span
                    className={`text-xs font-extrabold ${
                      siteConfig.requireStudentLogin ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {siteConfig.requireStudentLogin ? 'Bắt buộc đăng nhập' : 'Mở tự do'}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  {siteConfig.requireStudentLogin
                    ? 'Chỉ học sinh đã được duyệt & còn hạn 1 năm mới vào học chính thức (khách vẫn học thử được nếu bạn bật chế độ Khách).'
                    : 'Ai mở web cũng vào học được ngay mà không cần duyệt tài khoản. Nên bật bắt buộc đăng nhập để quản lý lớp chặt chẽ.'}
                </p>
              </div>

              {!confirmToggleGate ? (
                <button
                  type="button"
                  disabled={savingGate}
                  onClick={() => setConfirmToggleGate(true)}
                  className={`min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs self-start cursor-pointer transition-colors whitespace-nowrap ${
                    siteConfig.requireStudentLogin
                      ? 'bg-white border border-amber-400 text-amber-900 hover:bg-amber-50'
                      : 'bg-[#0F1E3F] text-white hover:bg-[#1E3A8A]'
                  }`}
                >
                  {savingGate
                    ? 'Đang lưu...'
                    : siteConfig.requireStudentLogin
                    ? 'Chuyển sang Mở tự do'
                    : 'Bật bắt buộc đăng nhập'}
                </button>
              ) : (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2">
                  <div className="text-xs font-bold text-amber-950">
                    {siteConfig.requireStudentLogin
                      ? 'Tắt yêu cầu đăng nhập sẽ mở tự do cho mọi người vào web. Bạn chắc chắn chứ?'
                      : 'Bật yêu cầu đăng nhập cho toàn bộ lớp học?'}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingGate}
                      onClick={async () => {
                        setConfirmToggleGate(false);
                        await handleToggleRequireLogin();
                      }}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Xác nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmToggleGate(false)}
                      className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Setting 2: Self-Request Access Toggle */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-display font-extrabold text-slate-900">
                    Kênh đăng ký học sinh mới
                  </h4>
                  <span className="text-xs font-extrabold text-slate-600">
                    {siteConfig.allowSelfRequestAccess ? 'Google Form + Tự gửi' : 'Chỉ Google Form'}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  {siteConfig.allowSelfRequestAccess
                    ? 'Đang mở cả Google Form và form tự gửi yêu cầu trong web (có thể có người lạ gửi yêu cầu chờ duyệt).'
                    : 'Khuyên dùng: chỉ nhận đăng ký qua Google Form chính thức của giáo viên, tránh spam danh sách chờ duyệt.'}
                </p>
              </div>
              <button
                type="button"
                disabled={savingSelfRequest}
                onClick={() => void handleToggleSelfRequest()}
                className={`min-h-[40px] px-4 py-2 rounded-xl font-bold text-xs self-start cursor-pointer transition-colors whitespace-nowrap border ${
                  siteConfig.allowSelfRequestAccess
                    ? 'bg-white border-amber-400 text-amber-900 hover:bg-amber-50'
                    : 'bg-slate-50 border-slate-300 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {savingSelfRequest
                  ? 'Đang lưu...'
                  : siteConfig.allowSelfRequestAccess
                  ? 'Chỉ dùng Google Form'
                  : 'Mở thêm form tự gửi'}
              </button>
            </div>

            {/* Setting 3: Default Device Limit */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3.5 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-display font-extrabold text-slate-900">
                    Giới hạn thiết bị mặc định
                  </h4>
                  <span className="text-xs font-extrabold text-[#0369A1] tabular-nums">
                    Tối đa {siteConfig.defaultMaxDevices} máy
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  Áp dụng tự động cho học sinh mới thêm (vẫn có thể chỉnh riêng 1 hoặc 2 máy cho từng
                  em). Luôn khóa chỉ học 1 máy tại cùng một thời điểm.
                </p>
              </div>
              <div className="inline-flex items-center gap-2">
                {([1, 2] as const).map((limitVal) => {
                  const active = siteConfig.defaultMaxDevices === limitVal;
                  return (
                    <button
                      key={limitVal}
                      type="button"
                      disabled={savingDefaultDevices}
                      onClick={() => void handleSetDefaultMaxDevices(limitVal)}
                      className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors border whitespace-nowrap ${
                        active
                          ? 'bg-[#0F1E3F] border-[#0F1E3F] text-white'
                          : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Tối đa {limitVal} máy
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 1: Daily Student Roster & Approvals */}
      {activeSubTab === 'list' && (
        <>
          {/* Capacity Warning Banner when roster approaches 1,000-record query limit */}
          {students.length >= Math.floor(MAX_ADMIN_STUDENTS_QUERY * 0.9) && (
            <div
              role="status"
              className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3.5 text-xs sm:text-sm font-semibold text-amber-950 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
              <p className="leading-relaxed">
                Danh sách hiện có <strong className="tabular-nums">{students.length}</strong> /{' '}
                <strong className="tabular-nums">{MAX_ADMIN_STUDENTS_QUERY}</strong> tài khoản tối đa
                trên một lượt tải. Giáo viên nên xuất file CSV lưu trữ rồi dọn bớt các tài khoản đã
                hết hạn cũ để trang quản trị luôn mượt mà.
              </p>
            </div>
          )}

          {/* Unified Student List Card (Clickable Status Strip + Clean 2-Zone Toolbar + Table) */}
          <div className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden">
        {/* Row 1: Unified Clickable Status Filter Tabs */}
        <div className="px-4 sm:px-5 pt-3.5 pb-3 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'Tất cả', count: stats.total, tone: 'slate' },
                { id: 'ACTIVE', label: 'Đang học', count: stats.active, tone: 'emerald' },
                { id: 'PENDING', label: 'Chờ duyệt', count: stats.pending, tone: 'amber' },
                {
                  id: 'EXPIRING_SOON',
                  label: 'Sắp hết hạn (≤30 ngày)',
                  count: stats.expiringSoon,
                  tone: 'amber',
                },
                { id: 'EXPIRED', label: 'Hết hạn 1 năm', count: stats.expired, tone: 'rose' },
                { id: 'SUSPENDED', label: 'Tạm khóa', count: stats.suspended, tone: 'slate' },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-[#0F1E3F] text-white shadow-xs'
                      : 'bg-slate-100/80 text-slate-700 hover:bg-slate-200/70'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-extrabold ${
                      active
                        ? 'text-[#FCD34D]'
                        : tab.tone === 'amber' && tab.count > 0
                        ? 'text-amber-700'
                        : tab.tone === 'rose' && tab.count > 0
                        ? 'text-rose-700'
                        : tab.tone === 'emerald'
                        ? 'text-emerald-700'
                        : 'text-slate-500'
                    }`}
                  >
                    ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
            Đủ giới hạn máy: <strong className="text-slate-800">{stats.fullDevices}</strong>
          </div>
        </div>

        {/* Row 2: Clean 2-Zone Search + Class Filter & Primary Actions Bar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Tìm tên học sinh, Email Google, lớp, thiết bị..."
                className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
              />
            </div>

            {classOptions.length > 0 && (
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                aria-label="Lọc theo lớp học"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-slate-800 focus:outline-none focus:border-[#0284C7] cursor-pointer"
              >
                <option value="ALL">Tất cả lớp ({students.length})</option>
                {classOptions.map((cls) => (
                  <option key={cls.name} value={cls.name}>
                    Lớp {cls.name} ({cls.count})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void refreshStudents()}
              disabled={studentsLoading}
              title="Làm mới danh sách học sinh"
              aria-label="Làm mới danh sách học sinh"
              className="min-h-[40px] w-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${studentsLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => setGradebookModalOpen(true)}
              disabled={filteredStudents.length === 0}
              title="Tổng hợp và xuất Bảng điểm lớp (XP, Unit, Đề cương & 10 mã đề thi HK1–HK2) sang Google Sheets hoặc CSV"
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
              <span>Bảng điểm (Sheets/CSV)</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredStudents.length === 0}
              title="Xuất danh sách học sinh theo bộ lọc hiện tại ra file CSV mở bằng Excel"
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#0284C7]" />
              <span>Xuất DS CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setBulkOpen(true)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Upload className="w-4 h-4 text-[#059669]" />
              <span>Nhập nhanh lớp</span>
            </button>
            <button
              type="button"
              onClick={() => setFormState(createEmptyStudentForm(siteConfig.defaultMaxDevices))}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm học sinh</span>
            </button>
          </div>
        </div>

        {/* Students Table */}
        <div className="p-4 sm:p-5">
        {studentsLoading && students.length === 0 ? (
          <div className="py-12 text-center text-sm font-semibold text-slate-500">
            Đang tải danh sách học sinh...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="py-12 text-center space-y-2 border border-dashed border-slate-200 rounded-xl">
            <Users className="w-9 h-9 text-slate-300 mx-auto" />
            <div className="text-sm sm:text-base font-bold text-slate-800">
              {students.length === 0
                ? 'Chưa có học sinh nào trong danh sách'
                : 'Không tìm thấy học sinh phù hợp bộ lọc'}
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-500 max-w-md mx-auto">
              Admin có thể bấm &quot;Nhập nhanh lớp&quot; để dán danh sách Email của cả lớp hoặc
              &quot;Thêm học sinh&quot; cho từng em.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-500">
                  <th className="py-3 px-3">Học sinh &amp; Email Google</th>
                  <th className="py-3 px-3">Lớp / Trạng thái</th>
                  <th className="py-3 px-3">Thời hạn (1 năm) &amp; Email</th>
                  <th className="py-3 px-3">Thiết bị đã gắn</th>
                  <th className="py-3 px-3">Phạm vi quyền học</th>
                  <th className="py-3 px-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((stu) => {
                  const isFull = stu.devices.length >= stu.maxDevices;
                  const regMs = stu.createdAtMs ?? Date.now();
                  const expMs = getEffectiveStudentExpiresAtMs(stu) ?? addOneYearFromMs(regMs);
                  const expired = stu.status === 'ACTIVE' && isStudentAccountExpired(stu);
                  const remainingDays = getRemainingDays(expMs);

                  return (
                    <tr key={stu.studentKey} className="hover:bg-slate-50/80 align-top">
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setProgressModalStudent(stu)}
                            className="font-extrabold text-slate-900 hover:text-sky-700 hover:underline text-left cursor-pointer"
                            title={`Xem tiến độ học tập của ${stu.fullName}`}
                          >
                            {stu.fullName}
                          </button>
                          {stu.role === 'ADMIN' && (
                            <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 text-xs font-extrabold inline-flex items-center gap-1">
                              <Shield className="w-3 h-3" />
                              Quản trị
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 mt-0.5">
                          {stu.email}
                        </div>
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
                        {stu.status === 'ACTIVE' && !expired && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đang học
                          </span>
                        )}
                        {stu.status === 'ACTIVE' && expired && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-100 text-rose-900 text-xs font-extrabold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Hết hạn 1 năm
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

                      {/* 1-Year Expiration & Email Status Column */}
                      <td className="py-3.5 px-3 min-w-[205px]">
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-slate-600">
                            Ngày ĐK: <span className="font-bold text-slate-800">{formatDateVi(regMs)}</span>
                          </div>
                          <div className="text-xs font-semibold text-slate-600 flex items-center gap-1">
                            <CalendarClock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>
                              Hết hạn:{' '}
                              <span
                                className={`font-extrabold ${
                                  expired ? 'text-rose-700' : 'text-slate-900'
                                }`}
                              >
                                {formatDateVi(expMs)}
                              </span>
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            {expired ? (
                              <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-900 text-xs font-extrabold">
                                Đã hết hạn
                              </span>
                            ) : remainingDays <= 30 ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 text-xs font-extrabold tabular-nums">
                                Còn {Math.max(1, remainingDays)} ngày
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold tabular-nums">
                                Còn {remainingDays} ngày
                              </span>
                            )}

                            <button
                              type="button"
                              disabled={extendingKey === stu.studentKey}
                              onClick={() => void handleExtendOneYear(stu)}
                              className="px-2 py-0.5 rounded-md bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold cursor-pointer disabled:opacity-50"
                              title="Gia hạn thêm 1 năm sử dụng"
                            >
                              {extendingKey === stu.studentKey ? '...' : '+1 năm'}
                            </button>
                          </div>

                          {stu.approvalEmailSentAtMs ? (
                            <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                              <MailCheck className="w-3.5 h-3.5 shrink-0" />
                              Đã gửi mail ({formatDateVi(stu.approvalEmailSentAtMs)})
                            </div>
                          ) : (
                            <div className="text-xs font-medium text-slate-400">
                              Chưa gửi email duyệt
                            </div>
                          )}
                        </div>
                      </td>

                      {/* B1 Device Management Column */}
                      <td className="py-3.5 px-3 min-w-[220px]">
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
                        {(() => {
                          const effectiveGrades =
                            stu.allowedGrades && stu.allowedGrades.length > 0
                              ? stu.allowedGrades
                              : inferGradesFromClassName(stu.className);
                          return (
                            <div className="flex flex-wrap items-center gap-1 mt-1">
                              {effectiveGrades.map((g) => (
                                <span
                                  key={g}
                                  className={`px-1.5 py-0.5 rounded-md text-[11px] font-extrabold border leading-none ${
                                    g === 5
                                      ? 'bg-[#EBF4EE] text-[#164A2E] border-[#B8D8C6]'
                                      : 'bg-sky-50 text-[#0369A1] border-sky-200'
                                  }`}
                                >
                                  Lớp {g}
                                </span>
                              ))}
                              {effectiveGrades.length >= 2 && (
                                <span className="text-[11px] font-bold text-slate-500">
                                  · Liên cấp
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => setProgressModalStudent(stu)}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            title="Xem chi tiết tiến độ học tập của học sinh"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                            Tiến độ
                          </button>
                          {stu.status !== 'ACTIVE' ? (
                            <button
                              type="button"
                              onClick={() =>
                                openEmailConfirmationModal({
                                  mode: 'APPROVE_AND_SEND',
                                  students: [stu],
                                  contextNote:
                                    'Xác nhận duyệt tài khoản (thời hạn 1 năm) và gửi email thông báo tự động qua Gmail của Admin Đội Chiến binh.',
                                })
                              }
                              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                              title="Duyệt tài khoản & gửi email thông báo"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Duyệt
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  openEmailConfirmationModal({
                                    mode: 'SEND_ONLY',
                                    students: [stu],
                                    contextNote: stu.approvalEmailSentAtMs
                                      ? `Email duyệt trước đó đã gửi ngày ${formatDateVi(stu.approvalEmailSentAtMs)}. Admin có thể gửi lại thông báo kèm hạn dùng mới nhất.`
                                      : 'Gửi email thông báo tài khoản đã được duyệt và thời hạn sử dụng 1 năm cho phụ huynh & học sinh.',
                                  })
                                }
                                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                                title={
                                  stu.approvalEmailSentAtMs
                                    ? 'Gửi lại email thông báo tài khoản'
                                    : 'Gửi email thông báo tài khoản đã duyệt'
                                }
                              >
                                <Send className="w-3.5 h-3.5" />
                                {stu.approvalEmailSentAtMs ? 'Gửi lại' : 'Gửi mail'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleQuickSuspend(stu)}
                                className="min-h-[34px] px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold cursor-pointer"
                                title="Tạm khóa quyền truy cập"
                              >
                                Khóa
                              </button>
                            </>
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
      </div>
        </>
      )}

      {/* Explicit Approval & Gmail Send Confirmation Modal */}
      {emailConfirmModal && previewDraft && (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl overflow-hidden my-6">
            <div className="bg-[#0F1E3F] text-white px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Mail className="w-5 h-5 text-[#FCD34D]" />
                <h4 className="text-lg font-display font-extrabold">
                  {emailConfirmModal.mode === 'APPROVE_AND_SEND'
                    ? 'Xác Nhận Duyệt & Gửi Email Thông Báo'
                    : emailConfirmModal.students.length === 1
                    ? 'Xác Nhận Gửi Email Thông Báo Duyệt'
                    : `Xác Nhận Gửi Email Hàng Loạt (${emailConfirmModal.students.length} học sinh)`}
                </h4>
              </div>
              <button
                type="button"
                disabled={sendingEmailState.inProgress}
                onClick={() => setEmailConfirmModal(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer disabled:opacity-40"
                aria-label="Đóng cửa sổ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {emailConfirmModal.contextNote && (
                <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                  {emailConfirmModal.contextNote}
                </p>
              )}

              {/* Recipient & Account Summary */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase text-slate-500">
                    Người nhận ({emailConfirmModal.students.length} học sinh)
                  </span>
                  <span className="text-xs font-extrabold text-emerald-700">
                    Gửi từ Gmail: {user?.email || 'Tài khoản Google của bạn'}
                  </span>
                </div>

                {emailConfirmModal.students.length === 1 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                    <div>
                      <span className="font-bold text-slate-600">Học sinh: </span>
                      <span className="font-extrabold text-slate-900">
                        {emailConfirmModal.students[0].fullName} (
                        {/^lớp\b/i.test((emailConfirmModal.students[0].className || '').trim())
                          ? emailConfirmModal.students[0].className.trim()
                          : `Lớp ${
                              (emailConfirmModal.students[0].className || '').trim() ||
                              (emailConfirmModal.students[0].allowedGrades?.length === 1 &&
                              emailConfirmModal.students[0].allowedGrades[0] === 5
                                ? '5'
                                : '4')
                            }`}
                        )
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-600">Email nhận: </span>
                      <span className="font-extrabold text-sky-800">
                        {emailConfirmModal.students[0].email}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-600">Ngày đăng ký: </span>
                      <span className="font-bold text-slate-900">
                        {previewDraft.registeredDateVi}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-600">Thời hạn (1 năm): </span>
                      <span className="font-extrabold text-amber-800">
                        Đến hết ngày {previewDraft.expiresDateVi}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="max-h-32 overflow-y-auto divide-y divide-slate-200 bg-white rounded-xl border border-slate-200 px-3">
                    {emailConfirmModal.students.map((stu) => (
                      <div
                        key={stu.studentKey}
                        className="py-1.5 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-extrabold text-slate-900 truncate">
                          {stu.fullName} ({stu.className})
                        </span>
                        <span className="font-semibold text-sky-800 truncate">{stu.email}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Study Link Verification */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Đường dẫn lớp học gắn trong nút &quot;{previewDraft.ctaButtonLabel}&quot;
                </label>
                <input
                  type="url"
                  value={studyUrlInput}
                  disabled={sendingEmailState.inProgress}
                  onChange={(e) => setStudyUrlInput(e.target.value)}
                  className="w-full min-h-[40px] px-3.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Exact Subject + Collapsible Body Preview */}
              <div className="rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 overflow-hidden">
                <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold uppercase text-indigo-700">
                      Tiêu đề email {emailConfirmModal.students.length > 1 ? '(mẫu HS #1)' : ''}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5 break-words">
                      {previewDraft.subject}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowEmailPreview((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-indigo-200 text-xs font-extrabold text-indigo-900 inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {showEmailPreview ? (
                      <>
                        Ẩn mẫu <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Xem nội dung <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>

                {showEmailPreview && (
                  <pre className="p-4 text-xs sm:text-sm font-sans text-slate-800 whitespace-pre-wrap leading-relaxed bg-white max-h-60 overflow-y-auto">
                    {previewDraft.plainText}
                  </pre>
                )}
              </div>

              {!gmailConnected && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-bold text-amber-950 flex items-start gap-2">
                  <GoogleGIcon className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>
                    Khi bấm nút Xác nhận gửi email bên dưới, Google sẽ mở cửa sổ nhỏ để Admin cấp
                    quyền gửi thư trực tiếp bằng Gmail của mình trong phiên này.
                  </span>
                </div>
              )}

              {sendingEmailState.inProgress && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-extrabold text-sky-900">
                  Đang xử lý &amp; gửi email qua Gmail ({sendingEmailState.sent}/
                  {sendingEmailState.total})... Vui lòng không đóng cửa sổ.
                </div>
              )}

              {sendingEmailState.error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-bold text-rose-900">
                  {sendingEmailState.error}
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={sendingEmailState.inProgress}
                onClick={() => setEmailConfirmModal(null)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                {emailConfirmModal.mode === 'SEND_ONLY' ? 'Để sau' : 'Hủy'}
              </button>

              {emailConfirmModal.mode === 'APPROVE_AND_SEND' && (
                <button
                  type="button"
                  disabled={sendingEmailState.inProgress}
                  onClick={() => void handleConfirmApproveOnly()}
                  className="min-h-[42px] px-4 py-2 rounded-xl border-2 border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-900 text-sm font-extrabold cursor-pointer disabled:opacity-50"
                >
                  Chỉ duyệt (không gửi email)
                </button>
              )}

              <button
                type="button"
                disabled={sendingEmailState.inProgress}
                onClick={() => void handleConfirmSendEmails()}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {sendingEmailState.inProgress
                  ? 'Đang gửi...'
                  : emailConfirmModal.mode === 'APPROVE_AND_SEND'
                  ? 'Xác nhận Duyệt & Gửi Email'
                  : emailConfirmModal.students.length === 1
                  ? 'Xác nhận Gửi Email qua Gmail'
                  : `Xác nhận Gửi ${emailConfirmModal.students.length} Email qua Gmail`}
              </button>
            </div>
          </div>
        </div>
      )}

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
                (trạng thái <span className="font-extrabold text-emerald-700">Đang học</span>, thời
                hạn <span className="font-extrabold text-amber-800">1 năm</span>, giới hạn mặc định{' '}
                <span className="font-extrabold">{siteConfig.defaultMaxDevices} máy</span>).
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
                  Ghi theo lô · Tự cấp hạn 1 năm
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
                    placeholder="VD: 4A1 hoặc 5A2"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Khối chương trình được học (Lớp 4 / Lớp 5)
                  </label>
                  <select
                    value={formState.gradeAccessMode}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        gradeAccessMode: e.target.value as 'auto' | '4' | '5' | 'both',
                      })
                    }
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                  >
                    <option value="auto">
                      Tự động theo tên lớp (hiện nhận:{' '}
                      {inferGradesFromClassName(formState.className)
                        .map((g) => `Lớp ${g}`)
                        .join(' & ')}
                      )
                    </option>
                    <option value="4">Chỉ Tiếng Anh Lớp 4</option>
                    <option value="5">Chỉ Tiếng Anh Lớp 5</option>
                    <option value="both">Cả Lớp 4 &amp; Lớp 5 (Học liên thông)</option>
                  </select>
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
                    Giới hạn số thiết bị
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

                <div className="sm:col-span-2">
                  <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
                    Ngày hết hạn tài khoản (mặc định 1 năm kể từ ngày đăng ký)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="date"
                      value={formState.expiresAtDate}
                      onChange={(e) =>
                        setFormState({ ...formState, expiresAtDate: e.target.value })
                      }
                      className="flex-1 min-w-[200px] min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const curMs =
                          fromDateInputValueEndOfDay(formState.expiresAtDate) ?? Date.now();
                        const base = Math.max(curMs, Date.now());
                        setFormState({
                          ...formState,
                          expiresAtDate: toDateInputValue(addOneYearFromMs(base)),
                        });
                      }}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-300 text-sky-900 text-xs font-extrabold cursor-pointer"
                    >
                      + Thêm 1 năm
                    </button>
                  </div>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    Ngày đăng ký: {formatDateVi(formState.createdAtMs ?? Date.now())} · Tài khoản có
                    hiệu lực đến hết ngày đã chọn.
                  </p>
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
                    <option value="ADMIN">Admin Đội Chiến binh</option>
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
                    Ghi chú của Admin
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
                                devices: formState.devices.filter(
                                  (d) => d.deviceId !== dev.deviceId
                                ),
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
                              {getUnitShortLabel(uid)}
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

      {/* Student Gate Screen Live Preview Modal */}
      {gatePreviewTab && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="w-full max-w-6xl bg-slate-100 rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-6">
            <div className="bg-[#0F1E3F] text-white px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Eye className="w-5 h-5 text-[#FCD34D]" />
                <h4 className="text-base sm:text-lg font-display font-extrabold">
                  Xem Trước Màn Hình Hiển Thị Phía Học Sinh
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setGatePreviewTab(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Đóng xem trước"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center gap-2">
              {(
                [
                  {
                    id: 'DEVICE_LIMIT_EXCEEDED',
                    label: 'Quá 2 thiết bị (Đang bật)',
                  },
                  {
                    id: 'CONCURRENT_SESSION',
                    label: 'Hơn 1 máy cùng thời điểm (Đang bật)',
                  },
                  {
                    id: 'LOGIN_REQUIRED',
                    label: 'Màn hình Đăng nhập',
                  },
                  {
                    id: 'EXPIRED',
                    label: 'Hết hạn 1 năm',
                  },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGatePreviewTab(item.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                    gatePreviewTab === item.id
                      ? 'bg-[#0F1E3F] text-[#FCD34D]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setGatePreviewTab(null);
                  setEntryPreviewMode('GUEST_ON');
                }}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-colors whitespace-nowrap bg-sky-50 hover:bg-sky-100 border border-sky-300 text-[#0369A1]"
              >
                Vào web (Bật Chế độ Khách)
              </button>
            </div>

            <div className="p-4 sm:p-7 max-h-[82vh] overflow-y-auto">
              <StudentAccessGate previewState={gatePreviewTab} />
            </div>
          </div>
        </div>
      )}

      {entryPreviewMode && (
        <EntryScreenPreviewModal
          initialMode={entryPreviewMode}
          onClose={() => setEntryPreviewMode(null)}
        />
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

      {/* On-Demand Student Learning Progress Modal */}
      {progressModalStudent && (
        <AdminStudentProgressModal
          student={progressModalStudent}
          studentsList={filteredStudents}
          cache={progressCacheRef.current}
          onSelectStudent={setProgressModalStudent}
          onClose={() => setProgressModalStudent(null)}
        />
      )}

      {/* Class Gradebook Export Modal (Google Sheets / CSV) */}
      {gradebookModalOpen && (
        <AdminClassGradebookModal
          students={filteredStudents}
          scopeLabel={classFilter !== 'ALL' ? `Lớp ${classFilter}` : 'Tất cả lớp'}
          cache={progressCacheRef.current}
          onClose={() => setGradebookModalOpen(false)}
          onNotify={showToast}
        />
      )}
    </div>
  );
};
