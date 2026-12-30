import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardPaste,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  getQuestionGrade,
  type DifficultyLevel,
  type GradeLevel,
  type QuestionItem,
  type QuestionOption,
  type QuestionType,
  type SourceType,
} from '../../types/curriculum';
import { ALL_G4_UNIT_IDS, ALL_G5_UNIT_IDS, ALL_UNIT_IDS } from '../../types/admin';
import { getUnitByIdAnyGrade } from '../../data/gradeRegistry';
import { getUnitDisplayLabel, getUnitShortLabel } from '../../data/workbookBank';
import { OFFICIAL_PARTS } from '../../data/parts';
import { MOCK_EXAMS } from '../../data/mockExams';
import { useAdmin } from '../../game-engine/AdminContext';
import { getAdminCompleteQuestionCatalog, type AdminCatalogEntry } from '../../data/questionLookup';
import {
  compressStandaloneImageToDataUrl,
  exportQuestionsToDocx,
  exportQuestionsToJson,
  exportTextTemplate,
  exportWordTemplateDocx,
  extractImageFilesFromClipboardData,
  readImageFileFromNavigatorClipboard,
} from '../../services/questionImportExport';
import { sanitizeFirestoreId } from '../../services/firebase';
import {
  MAX_ADMIN_QUESTIONS_QUERY,
  type BulkQuestionEditPatch,
} from '../../services/adminFirestoreService';
import { QuestionIllustration } from '../../question-engine/QuestionIllustration';
import { AdminSmartImportModal } from './AdminSmartImportModal';

type BulkEditFormState = {
  unitId: string; // '__KEEP__' | unitId
  sourceType: '__KEEP__' | SourceType;
  originalPart: string; // '__KEEP__' | number string
  difficulty: '__KEEP__' | '1' | '2' | '3';
  visibility: '__KEEP__' | 'SHOW' | 'HIDE';
  applyGrammarPoint: boolean;
  grammarPoint: string;
  applyInstruction: boolean;
  instruction: string;
};

const INITIAL_BULK_EDIT_FORM: BulkEditFormState = {
  unitId: '__KEEP__',
  sourceType: '__KEEP__',
  originalPart: '__KEEP__',
  difficulty: '__KEEP__',
  visibility: '__KEEP__',
  applyGrammarPoint: false,
  grammarPoint: '',
  applyInstruction: false,
  instruction: '',
};

function buildPaginationSlots(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const slots: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) slots.push('ellipsis');
  for (let p = start; p <= end; p += 1) {
    slots.push(p);
  }
  if (end < total - 1) slots.push('ellipsis');
  slots.push(total);
  return slots;
}

const EDITABLE_QUESTION_TYPES: Array<{ id: QuestionType; label: string }> = [
  { id: 'MultipleChoice', label: 'Trắc nghiệm (A/B/C/D)' },
  { id: 'TrueFalse', label: 'Đúng / Sai (True/False)' },
  { id: 'FillBlank', label: 'Điền từ vào chỗ trống' },
  { id: 'WordReorder', label: 'Sắp xếp từ thành câu' },
  { id: 'LetterReorder', label: 'Sắp xếp chữ cái thành từ' },
  { id: 'Translation', label: 'Dịch / Viết câu' },
  { id: 'ReadingComprehension', label: 'Đọc hiểu trắc nghiệm' },
];

const QUESTION_TYPE_SHORT_VI: Record<string, string> = {
  MultipleChoice: 'Trắc nghiệm',
  TrueFalse: 'Đúng / Sai',
  ReadingTrueFalse: 'Đọc hiểu Đúng / Sai',
  FillBlank: 'Điền từ',
  FillMissingLetters: 'Điền chữ cái thiếu',
  MultipleBlanks: 'Điền nhiều chỗ trống',
  WordForm: 'Chia dạng từ',
  ErrorCorrection: 'Tìm & Sửa lỗi sai',
  WordBankCompletion: 'Điền từ từ khung gợi ý',
  WordReorder: 'Sắp xếp câu',
  LetterReorder: 'Ghép chữ',
  Translation: 'Dịch / Viết câu',
  ReadingComprehension: 'Đọc hiểu',
  Matching: 'Nối cặp',
  ColumnSort: 'Kéo thả phân loại',
  WordHighlight: 'Bấm chọn từ trong câu',
  Listening: 'Nghe hiểu',
  ListeningChoice: 'Nghe chọn đáp án',
  ListeningDictation: 'Nghe viết chính tả',
  ImageCompletion: 'Nhìn tranh hoàn thành',
  ImageNumbering: 'Đánh số theo tranh',
  ClockReading: 'Đọc giờ đồng hồ',
  ClockSetting: 'Chỉnh kim đồng hồ',
  Phonetics: 'Phát âm',
};

function createEmptyQuestion(defaultUnitId = 'unit-1'): QuestionItem {
  return {
    id: `custom_q_${Date.now()}`,
    sourceType: 'EXTENDED_PRACTICE',
    sourceDocument: 'Ngân hàng Quản trị',
    sourcePage: 1,
    originalPart: 0,
    originalQuestionNumber: 1,
    rawSource: '',
    unitId: defaultUnitId === 'all' ? 'unit-1' : defaultUnitId,
    skillId: 'admin-custom',
    questionType: 'MultipleChoice',
    difficulty: 1,
    instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
    questionText: '',
    options: [
      { id: 'a', label: 'A', text: '' },
      { id: 'b', label: 'B', text: '' },
      { id: 'c', label: 'C', text: '' },
      { id: 'd', label: 'D', text: '' },
    ],
    correctOptionIds: ['a'],
    acceptedAnswers: [],
    wordTokens: [],
    letterTiles: [],
    explanationVi: '',
    grammarPoint: '',
    vocabularyTags: [],
    isExample: false,
    gradingPolicy: 'EXACT',
    reviewStatus: 'APPROVED',
    version: '1.0',
  };
}

interface AdminQuestionBankTabProps {
  initialUnitFilter?: string;
  initialSearchQuery?: string;
  openImportSignal?: number;
}

export const AdminQuestionBankTab: React.FC<AdminQuestionBankTabProps> = ({
  initialUnitFilter,
  initialSearchQuery,
  openImportSignal,
}) => {
  const {
    siteConfig,
    overlayVersion,
    saveQuestion,
    toggleQuestionHidden,
    toggleUnitHidden,
    deleteOrResetQuestion,
    deleteQuestion,
    restoreDeletedQuestion,
    bulkRestoreDeletedQuestions,
    bulkDeleteQuestions,
    bulkSetQuestionsHidden,
    bulkEditQuestions,
    importQuestionsBatch,
  } = useAdmin();

  const [search, setSearch] = useState(initialSearchQuery || '');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const [unitFilter, setUnitFilter] = useState(initialUnitFilter || 'all');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'CUSTOM' | 'BUILTIN_OVERRIDE' | 'HIDDEN' | 'DELETED' | 'OFFICIAL' | 'EXTENDED'
  >('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<20 | 50 | 100>(20);
  const [jumpPageInput, setJumpPageInput] = useState('1');
  const listTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialUnitFilter) {
      setUnitFilter(initialUnitFilter);
      setOriginFilter('all');
      setPage(1);
    }
  }, [initialUnitFilter]);

  useEffect(() => {
    if (initialSearchQuery !== undefined) {
      setSearch(initialSearchQuery);
      setOriginFilter('all');
      setTypeFilter('all');
      setGradeFilter('all');
      if (initialSearchQuery) {
        setUnitFilter('all');
      }
      setPage(1);
    }
  }, [initialSearchQuery]);

  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Manual Add / Edit modal state
  const [editingEntry, setEditingEntry] = useState<{
    question: QuestionItem;
    origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
    isHidden: boolean;
    isNew: boolean;
  } | null>(null);
  const [imageDragActive, setImageDragActive] = useState(false);
  const [pastingImage, setPastingImage] = useState(false);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const imagePasteZoneRef = useRef<HTMLDivElement | null>(null);

  // Smart PDF / Word / Multi-Image AI Import Modal state
  const [importOpen, setImportOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  useEffect(() => {
    if (openImportSignal && openImportSignal > 0) {
      setImportOpen(true);
    }
  }, [openImportSignal]);

  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    mode: 'delete' | 'reset';
  } | null>(null);

  // Multi-select bulk management state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [bulkEditOpen, setBulkEditOpen] = useState(false);
  const [bulkEditForm, setBulkEditForm] = useState<BulkEditFormState>(INITIAL_BULK_EDIT_FORM);
  const [bulkSaving, setBulkSaving] = useState(false);

  const catalog = useMemo(() => {
    void overlayVersion;
    return getAdminCompleteQuestionCatalog();
  }, [overlayVersion]);

  const activeBankQuestions = useMemo(
    () => catalog.filter((e) => !e.isDeleted).map((e) => e.question),
    [catalog]
  );

  const unitCounts = useMemo(() => {
    const counts: Record<string, { active: number; hidden: number; custom: number }> = {
      all: { active: 0, hidden: 0, custom: 0 },
    };
    for (const u of ALL_UNIT_IDS) {
      counts[u] = { active: 0, hidden: 0, custom: 0 };
    }
    for (const entry of catalog) {
      if (entry.isDeleted) continue;
      counts.all.active += 1;
      if (entry.isHidden) counts.all.hidden += 1;
      if (entry.origin === 'CUSTOM') counts.all.custom += 1;

      const uKey = entry.question.unitId;
      if (!counts[uKey]) counts[uKey] = { active: 0, hidden: 0, custom: 0 };
      counts[uKey].active += 1;
      if (entry.isHidden) counts[uKey].hidden += 1;
      if (entry.origin === 'CUSTOM') counts[uKey].custom += 1;
    }
    return counts;
  }, [catalog]);

  const filtered = useMemo(() => {
    const qLower = search.trim().toLowerCase();
    return catalog.filter((entry) => {
      // Trash / Deleted filter shows only deleted questions; all other filters exclude deleted questions
      if (originFilter === 'DELETED') {
        if (!entry.isDeleted) return false;
      } else {
        if (entry.isDeleted) return false;
      }

      if (gradeFilter !== 'all' && getQuestionGrade(entry.question) !== gradeFilter) return false;
      if (unitFilter !== 'all' && entry.question.unitId !== unitFilter) return false;
      if (typeFilter !== 'all' && entry.question.questionType !== typeFilter) return false;
      if (originFilter === 'CUSTOM' && entry.origin !== 'CUSTOM') return false;
      if (originFilter === 'BUILTIN_OVERRIDE' && entry.origin !== 'BUILTIN_OVERRIDE') return false;
      if (originFilter === 'HIDDEN' && !entry.isHidden) return false;
      if (originFilter === 'OFFICIAL' && entry.question.sourceType !== 'OFFICIAL_OUTLINE') return false;
      if (originFilter === 'EXTENDED' && entry.question.sourceType !== 'EXTENDED_PRACTICE') return false;
      if (qLower) {
        const hay = `${entry.question.id} ${entry.bankLabelVi} ${entry.question.questionText} ${entry.question.instruction} ${entry.question.grammarPoint} ${entry.question.explanationVi}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [catalog, search, gradeFilter, unitFilter, originFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    setJumpPageInput(String(safePage));
  }, [safePage]);

  const goToPage = (targetPage: number, shouldScrollTop = false) => {
    const clamped = Math.max(1, Math.min(totalPages, Math.floor(targetPage) || 1));
    setPage(clamped);
    setJumpPageInput(String(clamped));
    if (shouldScrollTop && listTopRef.current) {
      listTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleJumpPageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(jumpPageInput.trim(), 10);
    if (!Number.isFinite(parsed)) {
      setJumpPageInput(String(safePage));
      return;
    }
    goToPage(parsed, true);
  };

  const paginationSlots = useMemo(
    () => buildPaginationSlots(safePage, totalPages),
    [safePage, totalPages]
  );

  const stats = useMemo(() => {
    let activeTotal = 0;
    let custom = 0;
    let edited = 0;
    let hidden = 0;
    let deleted = 0;
    for (const c of catalog) {
      if (c.isDeleted) {
        deleted += 1;
        continue;
      }
      activeTotal += 1;
      if (c.origin === 'CUSTOM') custom += 1;
      if (c.origin === 'BUILTIN_OVERRIDE') edited += 1;
      if (c.isHidden) hidden += 1;
    }
    return { total: activeTotal, custom, edited, hidden, deleted };
  }, [catalog]);

  const activeUnitMeta = useMemo(
    () => (unitFilter === 'all' ? null : getUnitByIdAnyGrade(unitFilter) || null),
    [unitFilter]
  );

  const visibleUnitFilterIds = useMemo(
    () =>
      gradeFilter === 5
        ? ALL_G5_UNIT_IDS
        : gradeFilter === 4
          ? ALL_G4_UNIT_IDS
          : ALL_UNIT_IDS,
    [gradeFilter]
  );

  const isSelectedUnitHidden = unitFilter !== 'all' && siteConfig.hiddenUnitIds.includes(unitFilter);

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4500);
  };

  const handleToggleHide = async (entry: AdminCatalogEntry) => {
    setBusyMsg(entry.isHidden ? 'Đang hiện lại câu hỏi...' : 'Đang ẩn câu hỏi...');
    try {
      await toggleQuestionHidden(entry.question.id, entry.question);
      showToast('ok', entry.isHidden ? 'Đã hiện lại câu hỏi cho học sinh.' : 'Đã ẩn câu hỏi khỏi giao diện học sinh.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể thay đổi trạng thái ẩn/hiện.');
    } finally {
      setBusyMsg(null);
    }
  };

  const handleDeleteQuestion = async (entry: AdminCatalogEntry) => {
    setBusyMsg('Đang xóa câu hỏi...');
    try {
      await deleteQuestion(entry.question.id, entry.origin === 'CUSTOM');
      setConfirmAction(null);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(entry.question.id);
        return next;
      });
      showToast(
        'ok',
        entry.origin === 'CUSTOM'
          ? 'Đã xóa vĩnh viễn câu hỏi tự thêm khỏi toàn bộ hệ thống.'
          : 'Đã xóa câu hỏi khỏi toàn bộ website (có thể khôi phục trong mục Thùng rác nếu cần).'
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Xóa câu hỏi thất bại.');
    } finally {
      setBusyMsg(null);
    }
  };

  const handleResetBuiltin = async (entry: AdminCatalogEntry) => {
    setBusyMsg('Đang khôi phục bản gốc...');
    try {
      await deleteOrResetQuestion(entry.question.id, false);
      setConfirmAction(null);
      showToast('ok', 'Đã khôi phục câu hỏi về nội dung gốc của hệ thống.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Khôi phục thất bại.');
    } finally {
      setBusyMsg(null);
    }
  };

  const handleRestoreFromTrash = async (entry: AdminCatalogEntry) => {
    setBusyMsg('Đang khôi phục câu hỏi từ Thùng rác...');
    try {
      await restoreDeletedQuestion(entry.question.id);
      showToast('ok', 'Đã khôi phục câu hỏi trở lại ngân hàng đang hoạt động!');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể khôi phục câu hỏi.');
    } finally {
      setBusyMsg(null);
    }
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setConfirmBulkDelete(false);
  };

  const allPageSelected =
    pagedItems.length > 0 && pagedItems.every((e) => selectedIds.has(e.question.id));

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((e) => selectedIds.has(e.question.id));

  const selectedOnCurrentPageCount = useMemo(
    () => pagedItems.filter((e) => selectedIds.has(e.question.id)).length,
    [pagedItems, selectedIds]
  );

  const selectedOnOtherPagesCount = Math.max(0, selectedIds.size - selectedOnCurrentPageCount);

  const toggleSelectCurrentPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        pagedItems.forEach((e) => next.delete(e.question.id));
      } else {
        pagedItems.forEach((e) => next.add(e.question.id));
      }
      return next;
    });
    setConfirmBulkDelete(false);
  };

  const selectAllFiltered = () => {
    setSelectedIds(new Set(filtered.map((e) => e.question.id)));
    setConfirmBulkDelete(false);
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
    setConfirmBulkDelete(false);
  };

  const selectedActiveEntries = useMemo(
    () => catalog.filter((c) => selectedIds.has(c.question.id) && !c.isDeleted),
    [catalog, selectedIds]
  );

  const selectedDeletedEntries = useMemo(
    () => catalog.filter((c) => selectedIds.has(c.question.id) && c.isDeleted),
    [catalog, selectedIds]
  );

  const handleBulkDelete = async () => {
    const entries = selectedActiveEntries;
    if (entries.length === 0) return;
    setBusyMsg(`Đang xóa ${entries.length} câu hỏi đã chọn...`);
    try {
      await bulkDeleteQuestions(
        entries.map((e) => ({ id: e.question.id, isCustom: e.origin === 'CUSTOM' }))
      );
      setSelectedIds(new Set());
      setConfirmBulkDelete(false);
      showToast('ok', `Đã xóa ${entries.length} câu hỏi khỏi toàn bộ hệ thống.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể xóa hàng loạt.');
    } finally {
      setBusyMsg(null);
    }
  };

  const handleBulkHide = async (hidden: boolean) => {
    const ids = selectedActiveEntries.map((e) => e.question.id);
    if (ids.length === 0) return;
    setBusyMsg(hidden ? `Đang ẩn ${ids.length} câu hỏi...` : `Đang hiện lại ${ids.length} câu hỏi...`);
    try {
      await bulkSetQuestionsHidden(ids, hidden);
      setSelectedIds(new Set());
      setConfirmBulkDelete(false);
      showToast(
        'ok',
        hidden
          ? `Đã ẩn ${ids.length} câu hỏi khỏi học sinh.`
          : `Đã hiện lại ${ids.length} câu hỏi cho học sinh.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể cập nhật hàng loạt.');
    } finally {
      setBusyMsg(null);
    }
  };

  const handleBulkRestore = async () => {
    const ids = selectedDeletedEntries.map((e) => e.question.id);
    if (ids.length === 0) return;
    setBusyMsg(`Đang khôi phục ${ids.length} câu hỏi từ Thùng rác...`);
    try {
      const restored = await bulkRestoreDeletedQuestions(ids);
      setSelectedIds(new Set());
      showToast('ok', `Đã khôi phục ${restored} câu hỏi trở lại ngân hàng đang hoạt động!`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể khôi phục hàng loạt.');
    } finally {
      setBusyMsg(null);
    }
  };

  const buildBulkEditPatch = (form: BulkEditFormState): BulkQuestionEditPatch => {
    const patch: BulkQuestionEditPatch = {};
    if (form.unitId !== '__KEEP__') patch.unitId = form.unitId;
    if (form.sourceType !== '__KEEP__') patch.sourceType = form.sourceType;
    if (form.originalPart !== '__KEEP__') patch.originalPart = Number(form.originalPart);
    if (form.difficulty !== '__KEEP__') {
      patch.difficulty = Number(form.difficulty) as DifficultyLevel;
    }
    if (form.visibility === 'SHOW') patch.isHidden = false;
    if (form.visibility === 'HIDE') patch.isHidden = true;
    if (form.applyGrammarPoint) patch.grammarPoint = form.grammarPoint.trim();
    if (form.applyInstruction) patch.instruction = form.instruction.trim();
    return patch;
  };

  const bulkEditSummaryLabels = useMemo(() => {
    const labels: string[] = [];
    if (bulkEditForm.unitId !== '__KEEP__') {
      labels.push(`Unit → ${getUnitShortLabel(bulkEditForm.unitId)}`);
    }
    if (bulkEditForm.sourceType !== '__KEEP__') {
      labels.push(
        `Ngân hàng → ${bulkEditForm.sourceType === 'OFFICIAL_OUTLINE' ? 'Đề cương HK1' : 'Mở rộng SGK'}`
      );
    }
    if (bulkEditForm.originalPart !== '__KEEP__') {
      const pNum = Number(bulkEditForm.originalPart);
      labels.push(
        `Phần/Mã đề → ${pNum === 0 ? 'Chung theo Unit' : pNum >= 101 ? `Mã đề ${pNum}` : `Part ${pNum}`}`
      );
    }
    if (bulkEditForm.difficulty !== '__KEEP__') {
      const diffMap: Record<string, string> = { '1': '1 - Dễ', '2': '2 - Vừa', '3': '3 - Khó' };
      labels.push(`Mức độ → ${diffMap[bulkEditForm.difficulty]}`);
    }
    if (bulkEditForm.visibility === 'HIDE') labels.push('Trạng thái → Ẩn khỏi HS');
    if (bulkEditForm.visibility === 'SHOW') labels.push('Trạng thái → Hiện cho HS');
    if (bulkEditForm.applyGrammarPoint) {
      labels.push(`Ngữ pháp → "${bulkEditForm.grammarPoint.trim() || '(trống)'}"`);
    }
    if (bulkEditForm.applyInstruction) {
      labels.push(`Yêu cầu đề bài → "${bulkEditForm.instruction.trim() || '(trống)'}"`);
    }
    return labels;
  }, [bulkEditForm]);

  const openBulkEditModal = () => {
    setBulkEditForm(INITIAL_BULK_EDIT_FORM);
    setConfirmBulkDelete(false);
    setBulkEditOpen(true);
  };

  const handleBulkEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const entries = selectedActiveEntries;
    if (entries.length === 0) return;

    const patch = buildBulkEditPatch(bulkEditForm);
    if (Object.keys(patch).length === 0) {
      showToast('err', 'Admin vui lòng chọn ít nhất 1 trường cần thay đổi.');
      return;
    }

    setBulkSaving(true);
    setBusyMsg(`Đang cập nhật hàng loạt ${entries.length} câu hỏi...`);
    try {
      const updatedCount = await bulkEditQuestions(
        entries.map((entry) => ({
          question: entry.question,
          origin: entry.origin === 'CUSTOM' ? 'CUSTOM' : 'BUILTIN_OVERRIDE',
          isHidden: entry.isHidden,
        })),
        patch
      );
      setBulkEditOpen(false);
      setBulkEditForm(INITIAL_BULK_EDIT_FORM);
      setSelectedIds(new Set());
      showToast('ok', `Đã cập nhật hàng loạt ${updatedCount} câu hỏi và đồng bộ toàn hệ thống!`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể sửa hàng loạt câu hỏi.');
    } finally {
      setBulkSaving(false);
      setBusyMsg(null);
    }
  };

  const applyIllustrationFileToEditor = async (file: File, sourceLabel?: string) => {
    setPastingImage(true);
    setPasteHint(null);
    try {
      const dataUrl = await compressStandaloneImageToDataUrl(file);
      if (!dataUrl) {
        showToast('err', 'Ảnh không hợp lệ hoặc không thể nén.');
        return;
      }
      setEditingEntry((prev) =>
        prev
          ? {
              ...prev,
              question: { ...prev.question, imageAssets: [dataUrl] },
            }
          : null
      );
      if (sourceLabel) {
        showToast('ok', sourceLabel);
      }
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể xử lý ảnh minh họa.');
    } finally {
      setPastingImage(false);
    }
  };

  // Allow Ctrl+V / Cmd+V anywhere inside Modal 1 to paste a copied image directly
  const isEditorOpen = Boolean(editingEntry);
  useEffect(() => {
    if (!isEditorOpen) {
      setPasteHint(null);
      setImageDragActive(false);
      return;
    }

    const onWindowPaste = (e: ClipboardEvent) => {
      const imageFiles = extractImageFilesFromClipboardData(e.clipboardData);
      if (imageFiles.length === 0) return;
      e.preventDefault();
      void applyIllustrationFileToEditor(
        imageFiles[0],
        'Đã dán hình ảnh minh họa từ bộ nhớ tạm (Ctrl+V)!'
      );
    };

    window.addEventListener('paste', onWindowPaste);
    return () => window.removeEventListener('paste', onWindowPaste);
  }, [isEditorOpen]);

  const handlePasteIllustrationButton = async () => {
    setPasteHint(null);
    const { file, blocked } = await readImageFileFromNavigatorClipboard();
    if (file) {
      await applyIllustrationFileToEditor(
        file,
        'Đã dán hình ảnh minh họa từ bộ nhớ tạm!'
      );
      return;
    }
    if (blocked) {
      imagePasteZoneRef.current?.focus();
      setPasteHint(
        'Nhấn Ctrl+V (hoặc Cmd+V trên Mac) ngay bây giờ để dán ảnh vừa sao chép vào khung này!'
      );
      return;
    }
    setPasteHint(
      'Bộ nhớ tạm hiện chưa có hình ảnh. Hãy sao chép ảnh (hoặc chụp màn hình Win+Shift+S) rồi bấm Dán ảnh hoặc nhấn Ctrl+V.'
    );
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEntry) return;
    const q = editingEntry.question;
    if (!q.questionText.trim()) {
      showToast('err', 'Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    setBusyMsg('Đang lưu câu hỏi lên hệ thống...');
    try {
      const prepared: QuestionItem = {
        ...q,
        id: sanitizeFirestoreId(q.id, 'custom_q'),
        rawSource: q.rawSource || q.questionText,
        gradingPolicy:
          q.questionType === 'MultipleChoice' ||
          q.questionType === 'TrueFalse' ||
          q.questionType === 'ReadingComprehension'
            ? 'EXACT'
            : 'NORMALIZED',
      };

      if (prepared.questionType === 'TrueFalse') {
        prepared.options = [
          { id: 'true', label: 'T', text: 'True' },
          { id: 'false', label: 'F', text: 'False' },
        ];
        if (!prepared.correctOptionIds || prepared.correctOptionIds.length === 0) {
          prepared.correctOptionIds = ['true'];
        }
      }

      if (prepared.questionType === 'WordReorder') {
        if (!prepared.wordTokens || prepared.wordTokens.length === 0) {
          prepared.wordTokens = prepared.questionText
            .split('/')
            .map((t) => t.trim())
            .filter(Boolean);
        }
      }

      if (prepared.questionType === 'LetterReorder') {
        if (!prepared.letterTiles || prepared.letterTiles.length === 0) {
          const baseWord = prepared.acceptedAnswers?.[0] || prepared.questionText;
          prepared.letterTiles = baseWord.replace(/[^a-zA-Z]/g, '').split('');
        }
      }

      await saveQuestion(prepared, editingEntry.origin, editingEntry.isHidden);
      setEditingEntry(null);
      showToast('ok', editingEntry.isNew ? 'Đã thêm câu hỏi mới thành công!' : 'Đã cập nhật câu hỏi thành công!');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Không thể lưu câu hỏi.');
    } finally {
      setBusyMsg(null);
    }
  };

  const getAnswerPreview = (q: QuestionItem): string => {
    if (q.correctOptionIds && q.correctOptionIds.length > 0) {
      const labels = q.correctOptionIds.map((cid) => {
        const opt = q.options?.find((o) => o.id === cid);
        return opt ? `${opt.label || cid.toUpperCase()}. ${opt.text}` : cid.toUpperCase();
      });
      return labels.join(' | ');
    }
    if (q.acceptedAnswers && q.acceptedAnswers.length > 0) {
      return q.acceptedAnswers.join(' | ');
    }
    if (q.blanks && q.blanks.length > 0) {
      return q.blanks.map((b) => b.acceptedAnswers[0] || '').join(' / ');
    }
    return '(Tự đối chiếu / đặc biệt)';
  };

  return (
    <div className="space-y-5">
      {/* Status Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-2xl border-2 text-sm font-bold flex items-center justify-between gap-3 ${
            toast.type === 'ok'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-rose-50 border-rose-400 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === 'ok' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            aria-label="Đóng thông báo"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Capacity warning when custom/override Firestore question documents approach 1,000 */}
      {stats.custom + stats.edited + stats.deleted >= Math.floor(MAX_ADMIN_QUESTIONS_QUERY * 0.9) && (
        <div
          role="status"
          className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 text-xs sm:text-sm font-semibold text-amber-950 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-amber-700 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            Kho câu hỏi tùy chỉnh trên Cloud hiện có{' '}
            <strong className="tabular-nums">{stats.custom + stats.edited + stats.deleted}</strong> /{' '}
            <strong className="tabular-nums">{MAX_ADMIN_QUESTIONS_QUERY}</strong> bản ghi tối đa.
            Admin nên xuất file sao lưu (.docx / .json) và dọn bớt câu hỏi cũ không còn dùng.
          </p>
        </div>
      )}

      {/* Compact Flat Toolbar Card */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
        {/* Row 1: Heading + Primary Actions (with compact Mẫu & Xuất file dropdown) */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
              Ngân Hàng Câu Hỏi
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5 tabular-nums">
              <strong className="text-slate-800">{stats.total}</strong> hoạt động
              <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
              <strong className="text-[#0369A1]">{stats.custom}</strong> tự thêm
              <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
              <strong className="text-amber-700">{stats.hidden}</strong> đang ẩn
              <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
              Tự động đồng bộ toàn website
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Compact Templates & Export Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={exportMenuOpen}
                onClick={() => setExportMenuOpen((prev) => !prev)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <Download className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Mẫu &amp; Xuất file</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                    exportMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {exportMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setExportMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-1.5 w-56 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30">
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        void exportWordTemplateDocx().then(() =>
                          showToast(
                            'ok',
                            'Đã tải file mẫu Word (.docx). Admin mở bằng Word để soạn thêm câu hỏi!'
                          )
                        );
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#0284C7] shrink-0" />
                      <span>Tải mẫu Word (.docx)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        exportTextTemplate();
                        showToast('ok', 'Đã tải file mẫu văn bản (.txt).');
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Tải mẫu Text (.txt)</span>
                    </button>
                    <hr className="my-1 border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        void exportQuestionsToDocx(
                          filtered.map((e) => e.question),
                          `Cau_Hoi_TA${gradeFilter === 'all' ? '4_5' : gradeFilter}_${unitFilter}_${filtered.length}cau.docx`
                        ).then(() =>
                          showToast('ok', `Đã xuất ${filtered.length} câu hỏi ra file Word (.docx).`)
                        );
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-purple-600 shrink-0" />
                      <span>Xuất bộ lọc (.docx)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExportMenuOpen(false);
                        exportQuestionsToJson(
                          filtered.map((e) => e.question),
                          `Cau_Hoi_TA${gradeFilter === 'all' ? '4_5' : gradeFilter}_${unitFilter}_${filtered.length}cau.json`
                        );
                        showToast('ok', `Đã xuất ${filtered.length} câu hỏi ra file JSON.`);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-slate-500 shrink-0" />
                      <span>Xuất bộ lọc (.json)</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {unitFilter === 'all'
                  ? 'Nhập PDF / Word / Ảnh'
                  : `Nhập PDF/Word/Ảnh (${getUnitShortLabel(unitFilter)})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setEditingEntry({
                  question: createEmptyQuestion(unitFilter),
                  origin: 'CUSTOM',
                  isHidden: false,
                  isNew: true,
                })
              }
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>
                {unitFilter === 'all'
                  ? 'Thêm câu hỏi'
                  : `Thêm câu (${getUnitShortLabel(unitFilter)})`}
              </span>
            </button>
          </div>
        </div>

        {/* Row 2: Multi-Grade + Unit Compact Selector */}
        <div className="border-y border-slate-100 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Tất cả khối' },
                { id: 4, label: 'Tiếng Anh Lớp 4' },
                { id: 5, label: 'Tiếng Anh Lớp 5' },
              ] as const
            ).map((gOpt) => (
              <button
                key={String(gOpt.id)}
                type="button"
                onClick={() => {
                  setGradeFilter(gOpt.id);
                  setUnitFilter('all');
                  setPage(1);
                  setSelectedIds(new Set());
                }}
                className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                  gradeFilter === gOpt.id
                    ? gOpt.id === 5
                      ? 'bg-[#164A2E] text-[#F6EBC2] border-[#164A2E]'
                      : 'bg-[#0F1E3F] text-[#FCD34D] border-[#0F1E3F]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {gOpt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setUnitFilter('all');
                setPage(1);
                setSelectedIds(new Set());
              }}
              className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                unitFilter === 'all'
                  ? 'bg-[#0F1E3F] text-white border-[#0F1E3F]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              Tất cả ({gradeFilter === 'all' ? unitCounts.all?.active ?? 0 : visibleUnitFilterIds.reduce((s, id) => s + (unitCounts[id]?.active ?? 0), 0)})
            </button>

            {visibleUnitFilterIds.map((uid) => {
              const active = unitFilter === uid;
              const cnt = unitCounts[uid]?.active ?? 0;
              const uHidden = siteConfig.hiddenUnitIds.includes(uid);
              const shortText = uid.startsWith('g5-unit-')
                ? `L5·U${uid.replace('g5-unit-', '')}`
                : uid.startsWith('unit-')
                  ? `U${uid.replace('unit-', '')}`
                  : getUnitShortLabel(uid);
              return (
                <button
                  key={uid}
                  type="button"
                  title={`${getUnitDisplayLabel(uid)}${uHidden ? ' (Đang ẩn với học sinh)' : ''}`}
                  onClick={() => {
                    setUnitFilter(uid);
                    setPage(1);
                    setSelectedIds(new Set());
                  }}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer inline-flex items-center gap-1 tabular-nums whitespace-nowrap ${
                    active
                      ? uid.startsWith('g5-')
                        ? 'bg-[#164A2E] text-[#F6EBC2] border-[#164A2E]'
                        : 'bg-[#0284C7] text-white border-[#0284C7]'
                      : uHidden
                        ? 'bg-rose-50/70 text-rose-700 border-rose-200 hover:border-rose-300'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{shortText}</span>
                  <span
                    className={
                      active
                        ? uid.startsWith('g5-')
                          ? 'text-[#D8F3DC]'
                          : 'text-sky-100'
                        : 'text-slate-400'
                    }
                  >
                    ({cnt})
                  </span>
                  {uHidden && <EyeOff className="w-3 h-3 shrink-0" />}
                </button>
              );
            })}
          </div>

          {unitFilter !== 'all' && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600">
              <span>
                <strong className="text-slate-900">
                  {activeUnitMeta
                    ? `Unit ${activeUnitMeta.number}: ${activeUnitMeta.title}`
                    : getUnitDisplayLabel(unitFilter)}
                </strong>{' '}
                · {unitCounts[unitFilter]?.active ?? 0} câu (
                {unitCounts[unitFilter]?.custom ?? 0} tự thêm,{' '}
                {unitCounts[unitFilter]?.hidden ?? 0} đang ẩn)
              </span>

              <button
                type="button"
                onClick={async () => {
                  setBusyMsg('Đang cập nhật trạng thái Unit...');
                  try {
                    await toggleUnitHidden(unitFilter);
                    showToast(
                      'ok',
                      isSelectedUnitHidden
                        ? `Đã hiện lại ${getUnitShortLabel(unitFilter)} cho học sinh.`
                        : `Đã ẩn ${getUnitShortLabel(unitFilter)} khỏi giao diện học sinh.`
                    );
                  } finally {
                    setBusyMsg(null);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer border transition-colors whitespace-nowrap ${
                  isSelectedUnitHidden
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isSelectedUnitHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{isSelectedUnitHidden ? 'Hiện lại Unit này' : 'Ẩn Unit khỏi HS'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Row 3: Search + Filters + Trash (No duplicate Trash in dropdown) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo nội dung câu hỏi, ngữ pháp, ID..."
              className="w-full min-h-[40px] pl-10 pr-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <select
            value={originFilter === 'DELETED' ? 'all' : originFilter}
            onChange={(e) => {
              setOriginFilter(e.target.value as typeof originFilter);
              setPage(1);
              setSelectedIds(new Set());
            }}
            aria-label="Lọc theo nguồn câu hỏi"
            className="md:col-span-3 min-h-[40px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-800 focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">Tất cả nguồn ({stats.total})</option>
            <option value="CUSTOM">Câu tự thêm / nhập file ({stats.custom})</option>
            <option value="BUILTIN_OVERRIDE">Câu gốc đã sửa ({stats.edited})</option>
            <option value="HIDDEN">Câu đang ẩn ({stats.hidden})</option>
            <option value="OFFICIAL">Ngân hàng Đề cương HK1</option>
            <option value="EXTENDED">Ngân hàng Mở rộng SGK</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Lọc theo dạng câu hỏi"
            className="md:col-span-2 min-h-[40px] px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-800 focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">Mọi dạng bài</option>
            {EDITABLE_QUESTION_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setOriginFilter((prev) => (prev === 'DELETED' ? 'all' : 'DELETED'));
              setPage(1);
              setSelectedIds(new Set());
            }}
            className={`md:col-span-2 min-h-[40px] px-3 py-2 rounded-xl text-xs sm:text-sm font-bold border inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors tabular-nums whitespace-nowrap ${
              originFilter === 'DELETED'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
            }`}
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Thùng rác ({stats.deleted})</span>
          </button>
        </div>

        {/* Row 4: Bulk Selection Bar + Top Quick Jump & Page Size */}
        {pagedItems.length > 0 && (
          <div className="pt-2 border-t border-slate-100 space-y-2.5 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Left: Selection Controls (works in both Active and Trash views) */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleSelectCurrentPage}
                  className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-[#0369A1] cursor-pointer"
                >
                  {allPageSelected ? (
                    <CheckSquare className="w-4 h-4 text-[#0284C7]" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400" />
                  )}
                  <span>
                    {allPageSelected
                      ? 'Bỏ chọn trang này'
                      : `Chọn ${pagedItems.length} câu trang này`}
                  </span>
                </button>

                {filtered.length > pagedItems.length && !allFilteredSelected && (
                  <button
                    type="button"
                    onClick={selectAllFiltered}
                    className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] text-xs font-bold cursor-pointer transition-colors tabular-nums"
                  >
                    Chọn tất cả {filtered.length} câu đang lọc
                  </button>
                )}

                {selectedIds.size > 0 && (
                  <button
                    type="button"
                    onClick={clearSelection}
                    className="text-xs font-bold text-slate-500 hover:text-slate-800 underline underline-offset-2 cursor-pointer"
                  >
                    Bỏ chọn tất cả
                  </button>
                )}
              </div>

              {/* Right: Quick Page Size + Compact Jump-to-Page */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    const nextSize = Number(e.target.value) as 20 | 50 | 100;
                    setPageSize(nextSize);
                    setPage(1);
                  }}
                  aria-label="Số câu mỗi trang"
                  className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-700 focus:border-[#0284C7] focus:outline-none cursor-pointer tabular-nums"
                >
                  <option value={20}>20 câu / trang</option>
                  <option value={50}>50 câu / trang</option>
                  <option value={100}>100 câu / trang</option>
                </select>

                {totalPages > 1 && (
                  <form
                    onSubmit={handleJumpPageSubmit}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span className="text-xs font-semibold text-slate-500">Trang</span>
                    <input
                      type="number"
                      min={1}
                      max={totalPages}
                      value={jumpPageInput}
                      onChange={(e) => setJumpPageInput(e.target.value)}
                      aria-label="Nhảy đến số trang"
                      className="w-16 min-h-[34px] px-2 py-1 rounded-lg bg-white border border-slate-300 text-xs font-bold text-slate-900 text-center tabular-nums focus:border-[#0284C7] focus:outline-none"
                    />
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      / {totalPages}
                    </span>
                    <button
                      type="submit"
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      Đi
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Active Bulk Action Bar (appears prominently whenever >= 1 question is selected) */}
            {selectedIds.size > 0 && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="text-xs sm:text-sm font-extrabold text-[#0C4A6E] tabular-nums">
                  Đang chọn {selectedIds.size} câu hỏi
                  {selectedOnOtherPagesCount > 0 && (
                    <span className="font-semibold text-[#0369A1]">
                      {' '}
                      (gồm {selectedOnOtherPagesCount} câu ở trang khác)
                    </span>
                  )}
                </div>

                {originFilter === 'DELETED' ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleBulkRestore()}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Khôi phục {selectedDeletedEntries.length} câu đã chọn</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={openBulkEditModal}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Sửa hàng loạt ({selectedActiveEntries.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleBulkHide(true)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Ẩn ({selectedActiveEntries.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleBulkHide(false)}
                      className="min-h-[34px] px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Hiện ({selectedActiveEntries.length})</span>
                    </button>
                    {confirmBulkDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleBulkDelete()}
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                        >
                          Xác nhận xóa {selectedActiveEntries.length} câu
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmBulkDelete(false)}
                          className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmBulkDelete(true)}
                        className="min-h-[34px] px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa ({selectedActiveEntries.length})</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {busyMsg && (
          <div className="text-xs sm:text-sm font-semibold text-[#0369A1] bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2">
            {busyMsg}
          </div>
        )}
      </div>

      {/* Clean Unified Question List Container */}
      <div
        ref={listTopRef}
        className="rounded-2xl bg-white border border-slate-200/90 shadow-xs overflow-hidden divide-y divide-slate-200/80 scroll-mt-4"
      >
        {pagedItems.length === 0 ? (
          <div className="p-10 text-center text-sm font-semibold text-slate-500">
            {originFilter === 'DELETED'
              ? 'Thùng rác đang trống — chưa có câu hỏi gốc nào bị xóa.'
              : 'Không tìm thấy câu hỏi nào phù hợp bộ lọc hiện tại.'}
          </div>
        ) : (
          pagedItems.map((entry) => {
            const q = entry.question;
            const isChecked = selectedIds.has(q.id);
            const unitLabel = getUnitShortLabel(q.unitId);
            const typeLabelVi = QUESTION_TYPE_SHORT_VI[q.questionType] ?? q.questionType;
            return (
              <div
                key={q.id}
                className={`p-4 transition-colors ${
                  entry.isDeleted
                    ? isChecked
                      ? 'bg-emerald-50/50'
                      : 'bg-rose-50/40'
                    : isChecked
                      ? 'bg-sky-50/50'
                      : entry.isHidden
                        ? 'bg-slate-50/80'
                        : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleSelectItem(q.id)}
                      aria-label={`Chọn câu hỏi ${q.id}`}
                      className="mt-1 w-4 h-4 accent-[#0284C7] cursor-pointer shrink-0"
                    />
                    <div className="space-y-1.5 min-w-0 flex-1">
                      {/* Unboxed clean metadata line (No noisy pill salad) */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-slate-500">
                        <span className="font-extrabold text-slate-900">{unitLabel}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-bold text-[#0369A1]">{typeLabelVi}</span>
                        {q.originalPart > 0 && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span>
                              {q.originalPart >= 101
                                ? `Mã đề ${q.originalPart}`
                                : `Part ${q.originalPart}`}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span>{entry.bankLabelVi}</span>
                        {entry.origin === 'CUSTOM' && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-bold text-emerald-700">Tự thêm</span>
                          </>
                        )}
                        {entry.origin === 'BUILTIN_OVERRIDE' && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-bold text-purple-700">Đã sửa</span>
                          </>
                        )}
                        {entry.isDeleted && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-bold text-rose-700">Trong thùng rác</span>
                          </>
                        )}
                        {!entry.isDeleted && entry.isHidden && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-bold text-amber-700">Đang ẩn với HS</span>
                          </>
                        )}
                        {q.imageAssets?.[0] && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-bold text-[#0284C7] inline-flex items-center gap-0.5">
                              <ImageIcon className="w-3 h-3" />
                              Có hình ảnh
                            </span>
                          </>
                        )}
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="font-mono text-slate-400">#{q.id}</span>
                      </div>

                      <div className="flex items-start gap-3">
                        {q.imageAssets?.[0] && (
                          <QuestionIllustration
                            imageId={q.imageAssets[0]}
                            alt={`Minh họa câu ${q.id}`}
                            zoomable
                            className="w-20 h-16 rounded-xl shrink-0"
                          />
                        )}
                        <div className="text-[15px] font-bold text-slate-900 leading-snug">
                          {q.questionText}
                        </div>
                      </div>

                      {q.options && q.options.length > 0 && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-600">
                          {q.options.map((o, idx) => {
                            const isCorrect = q.correctOptionIds?.includes(o.id);
                            return (
                              <span
                                key={o.id}
                                className={
                                  isCorrect
                                    ? 'text-emerald-700 font-bold underline decoration-emerald-400 underline-offset-2'
                                    : ''
                                }
                              >
                                {o.label || String.fromCharCode(65 + idx)}. {o.text}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <div className="text-xs sm:text-sm font-medium text-slate-600">
                        Đáp án:{' '}
                        <span className="font-bold text-emerald-700">{getAnswerPreview(q)}</span>
                        {q.explanationVi && (
                          <span className="text-slate-500"> — {q.explanationVi}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Clean Flat Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {entry.isDeleted ? (
                      <button
                        type="button"
                        onClick={() => void handleRestoreFromTrash(entry)}
                        className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Khôi phục</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingEntry({
                              question: structuredClone(q),
                              origin: entry.origin === 'CUSTOM' ? 'CUSTOM' : 'BUILTIN_OVERRIDE',
                              isHidden: entry.isHidden,
                              isNew: false,
                            })
                          }
                          className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#0284C7]" />
                          <span>Sửa</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleHide(entry)}
                          className={`min-h-[34px] px-2.5 py-1.5 rounded-lg border text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                            entry.isHidden
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {entry.isHidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Hiện lại</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                              <span>Ẩn</span>
                            </>
                          )}
                        </button>

                        {entry.origin === 'BUILTIN_OVERRIDE' &&
                          (confirmAction?.id === q.id && confirmAction.mode === 'reset' ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleResetBuiltin(entry)}
                                className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                Về bản gốc
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmAction(null)}
                                className="min-h-[34px] px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ id: q.id, mode: 'reset' })}
                              className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-purple-50 text-purple-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Về gốc</span>
                            </button>
                          ))}

                        {confirmAction?.id === q.id && confirmAction.mode === 'delete' ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDeleteQuestion(entry)}
                              className="min-h-[34px] px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                            >
                              Xác nhận xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction(null)}
                              className="min-h-[34px] px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs font-bold cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ id: q.id, mode: 'delete' })}
                            className="min-h-[34px] px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Rich Pagination with Direct Jump-to-Page */}
      {filtered.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200/90 shadow-xs px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
            Hiển thị {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} /{' '}
            {filtered.length} câu hỏi
          </span>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(1, true)}
                aria-label="Trang đầu"
                title="Trang đầu"
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 disabled:opacity-40 cursor-pointer inline-flex items-center justify-center"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1, true)}
                aria-label="Trang trước"
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Trước</span>
              </button>

              <div className="flex items-center gap-1 px-0.5">
                {paginationSlots.map((slot, idx) =>
                  slot === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1.5 text-sm font-bold text-slate-400 select-none"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => goToPage(slot, true)}
                      aria-current={slot === safePage ? 'page' : undefined}
                      className={`min-w-[36px] min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold tabular-nums transition-colors cursor-pointer ${
                        slot === safePage
                          ? 'bg-[#0284C7] text-white border border-[#0284C7]'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {slot}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1, true)}
                aria-label="Trang sau"
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800 disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
              >
                <span className="hidden sm:inline">Sau</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(totalPages, true)}
                aria-label="Trang cuối"
                title="Trang cuối"
                className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 disabled:opacity-40 cursor-pointer inline-flex items-center justify-center"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>

              <form
                onSubmit={handleJumpPageSubmit}
                className="inline-flex items-center gap-1.5 pl-2 ml-1 border-l border-slate-200"
              >
                <span className="text-xs font-bold text-slate-600 whitespace-nowrap">Đến trang</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpPageInput}
                  onChange={(e) => setJumpPageInput(e.target.value)}
                  aria-label="Nhập số trang muốn nhảy đến"
                  className="w-16 min-h-[36px] px-2 py-1.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-extrabold text-slate-900 text-center tabular-nums focus:border-[#0284C7] focus:outline-none"
                />
                <span className="text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap">
                  / {totalPages}
                </span>
                <button
                  type="submit"
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F1E3F] hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold cursor-pointer transition-colors"
                >
                  Đi
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODAL 1: ADD / EDIT QUESTION ==================== */}
      {editingEntry && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEditor}
            className="w-full max-w-3xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl p-6 space-y-4 my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-display font-extrabold text-slate-900">
                  {editingEntry.isNew ? 'Thêm Câu Hỏi Mới' : 'Chỉnh Sửa Câu Hỏi'}
                </h3>
                <p className="text-xs font-semibold text-slate-600">
                  {editingEntry.origin === 'BUILTIN_OVERRIDE'
                    ? 'Đang chỉnh sửa bản ghi đè cho câu hỏi gốc (có thể Khôi phục gốc bất cứ lúc nào).'
                    : 'Câu hỏi tự thêm sẽ xuất hiện ngay trong ngân hàng luyện tập tương ứng.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="Đóng hộp thoại"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Ngân hàng đích</label>
                <select
                  value={editingEntry.question.sourceType}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: {
                        ...editingEntry.question,
                        sourceType: e.target.value as SourceType,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  <option value="EXTENDED_PRACTICE">Mở rộng SGK</option>
                  <option value="OFFICIAL_OUTLINE">Đề cương HK1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Unit</label>
                <select
                  value={editingEntry.question.unitId}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: { ...editingEntry.question, unitId: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  {ALL_UNIT_IDS.map((u) => (
                    <option key={u} value={u}>
                      {getUnitDisplayLabel(u)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Dạng câu hỏi</label>
                <select
                  value={editingEntry.question.questionType}
                  onChange={(e) => {
                    const nextType = e.target.value as QuestionType;
                    const nextQ = { ...editingEntry.question, questionType: nextType };
                    if (
                      (nextType === 'MultipleChoice' || nextType === 'ReadingComprehension') &&
                      (!nextQ.options || nextQ.options.length < 2)
                    ) {
                      nextQ.options = [
                        { id: 'a', label: 'A', text: '' },
                        { id: 'b', label: 'B', text: '' },
                        { id: 'c', label: 'C', text: '' },
                        { id: 'd', label: 'D', text: '' },
                      ];
                      nextQ.correctOptionIds = ['a'];
                    }
                    setEditingEntry({ ...editingEntry, question: nextQ });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  {EDITABLE_QUESTION_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Mức độ</label>
                <select
                  value={editingEntry.question.difficulty}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: {
                        ...editingEntry.question,
                        difficulty: Number(e.target.value) as DifficultyLevel,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  <option value={1}>1 - Dễ</option>
                  <option value={2}>2 - Vừa</option>
                  <option value={3}>3 - Khó</option>
                </select>
              </div>
            </div>

            {editingEntry.question.sourceType === 'OFFICIAL_OUTLINE' && (
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Gắn vào Phần Đề Cương (1–25) hoặc Bộ 10 Mã Đề HK1 &amp; HK2 (101–205)
                </label>
                <select
                  value={editingEntry.question.originalPart}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: {
                        ...editingEntry.question,
                        originalPart: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  <option value={0}>Chung theo Unit (xuất hiện ở Học theo Unit (20 Unit), Luyện kỹ năng, Game &amp; Boss)</option>
                  <optgroup label="25 Phần Đề Cương HK1">
                    {OFFICIAL_PARTS.map((p) => (
                      <option key={p.partNumber} value={p.partNumber}>
                        Part {p.partNumber}: {p.vietnameseTitle}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Bộ Mã Đề Thi Thử HK1 (101–105)">
                    {MOCK_EXAMS.filter((m) => m.semester === 'hk1').map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.title} – HK1 ({m.code})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Bộ Đề Ôn Giữa HK2 (Đề 1–7 · 211–217)">
                    {MOCK_EXAMS.filter((m) => m.semester === 'hk2' && m.examPhase === 'midterm').map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.title} – Giữa HK2 ({m.code})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Bộ Mã Đề Thi Thử Cuối HK2 (201–205)">
                    {MOCK_EXAMS.filter((m) => m.semester === 'hk2' && m.examPhase !== 'midterm').map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.title} – Cuối HK2 ({m.code})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">Yêu cầu đề bài (Instruction)</label>
              <input
                type="text"
                value={editingEntry.question.instruction}
                onChange={(e) =>
                  setEditingEntry({
                    ...editingEntry,
                    question: { ...editingEntry.question, instruction: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Nội dung câu hỏi (Question Text) *
              </label>
              <textarea
                rows={2}
                required
                value={editingEntry.question.questionText}
                onChange={(e) =>
                  setEditingEntry({
                    ...editingEntry,
                    question: { ...editingEntry.question, questionText: e.target.value },
                  })
                }
                placeholder="VD: Where is she from? – She is from _______."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
              />
            </div>

            {/* Optional Question Illustration Upload / Direct Paste / Drag-Drop / Preview */}
            <div
              ref={imagePasteZoneRef}
              tabIndex={0}
              onDragOver={(e) => {
                e.preventDefault();
                setImageDragActive(true);
              }}
              onDragLeave={() => setImageDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setImageDragActive(false);
                const dropped = Array.from(e.dataTransfer.files || []).find((f) =>
                  f.type.startsWith('image/')
                );
                if (dropped) {
                  void applyIllustrationFileToEditor(dropped, 'Đã thêm ảnh minh họa!');
                }
              }}
              className={`p-3.5 rounded-2xl border-2 transition-colors space-y-2.5 focus:outline-none focus:ring-2 focus:ring-[#0284C7]/40 ${
                imageDragActive
                  ? 'bg-sky-100/80 border-[#0284C7] border-dashed'
                  : 'bg-sky-50/50 border-sky-200 border-dashed'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#0284C7]" />
                  <span>Hình ảnh minh họa câu hỏi (tùy chọn)</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={pastingImage}
                    onClick={() => void handlePasteIllustrationButton()}
                    className="px-3 py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>{pastingImage ? 'Đang xử lý...' : 'Dán ảnh (Ctrl+V)'}</span>
                  </button>
                  <label className="px-3 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-xs font-bold text-[#0369A1] inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{editingEntry.question.imageAssets?.[0] ? 'Thay ảnh khác' : 'Chọn tệp ảnh'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (file) {
                          void applyIllustrationFileToEditor(file);
                        }
                      }}
                    />
                  </label>
                  {editingEntry.question.imageAssets?.[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingEntry((prev) =>
                          prev
                            ? {
                                ...prev,
                                question: { ...prev.question, imageAssets: undefined },
                              }
                            : null
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 cursor-pointer"
                    >
                      Gỡ ảnh
                    </button>
                  )}
                </div>
              </div>

              {pasteHint && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-900">
                  {pasteHint}
                </div>
              )}

              {editingEntry.question.imageAssets?.[0] ? (
                <div className="flex items-center gap-3">
                  <QuestionIllustration
                    imageId={editingEntry.question.imageAssets[0]}
                    zoomable
                    className="w-32 h-24 rounded-xl shrink-0"
                  />
                  <p className="text-xs font-medium text-slate-600 leading-relaxed">
                    Ảnh đã được tối ưu dung lượng tự động để đồng bộ nhanh lên Cloud. Admin có thể{' '}
                    <strong className="text-slate-800">copy ảnh khác rồi nhấn Ctrl+V</strong> để thay nhanh hoặc bấm vào ảnh để phóng to.
                  </p>
                </div>
              ) : (
                <p className="text-xs font-medium text-slate-600 leading-relaxed">
                  Chưa có hình minh họa. Admin có thể{' '}
                  <strong className="text-[#0369A1]">copy trực tiếp ảnh rồi nhấn Ctrl+V (hoặc Cmd+V)</strong>{' '}
                  ngay tại đây, kéo thả ảnh vào khung, hoặc bấm <strong>Chọn tệp ảnh</strong>.
                </p>
              )}
            </div>

            {/* Type-specific Answer Fields */}
            {(editingEntry.question.questionType === 'MultipleChoice' ||
              editingEntry.question.questionType === 'ReadingComprehension') && (
              <div className="space-y-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-extrabold text-slate-800">
                  Các phương án lựa chọn (tích chọn đáp án đúng):
                </div>
                {(editingEntry.question.options || []).map((opt, idx) => {
                  const checked = editingEntry.question.correctOptionIds?.includes(opt.id) || false;
                  return (
                    <div key={opt.id} className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="correctOpt"
                        checked={checked}
                        onChange={() =>
                          setEditingEntry({
                            ...editingEntry,
                            question: { ...editingEntry.question, correctOptionIds: [opt.id] },
                          })
                        }
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                      <span className="w-7 text-sm font-extrabold text-slate-800">
                        {opt.label || String.fromCharCode(65 + idx)}.
                      </span>
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => {
                          const nextOpts: QuestionOption[] = (editingEntry.question.options || []).map((o, i) =>
                            i === idx ? { ...o, text: e.target.value } : o
                          );
                          setEditingEntry({
                            ...editingEntry,
                            question: { ...editingEntry.question, options: nextOpts },
                          });
                        }}
                        placeholder={`Nhập phương án ${opt.label || String.fromCharCode(65 + idx)}`}
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {editingEntry.question.questionType === 'TrueFalse' && (
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-sm font-extrabold text-slate-800">Đáp án đúng:</span>
                {(['true', 'false'] as const).map((val) => (
                  <label key={val} className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                    <input
                      type="radio"
                      name="tfAnswer"
                      checked={editingEntry.question.correctOptionIds?.[0] === val}
                      onChange={() =>
                        setEditingEntry({
                          ...editingEntry,
                          question: { ...editingEntry.question, correctOptionIds: [val] },
                        })
                      }
                      className="w-4 h-4 accent-emerald-600"
                    />
                    {val === 'true' ? 'True' : 'False'}
                  </label>
                ))}
              </div>
            )}

            {editingEntry.question.questionType === 'WordReorder' && (
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Các từ xáo trộn (ngăn cách bằng dấu gạch chéo / )
                </label>
                <input
                  type="text"
                  value={(editingEntry.question.wordTokens || []).join(' / ')}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: {
                        ...editingEntry.question,
                        wordTokens: e.target.value
                          .split('/')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  placeholder="VD: do / When / have / English / you / ?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            )}

            {(editingEntry.question.questionType === 'FillBlank' ||
              editingEntry.question.questionType === 'WordReorder' ||
              editingEntry.question.questionType === 'LetterReorder' ||
              editingEntry.question.questionType === 'Translation') && (
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Đáp án chấp nhận (nhiều đáp án ngăn cách bằng dấu | )
                </label>
                <input
                  type="text"
                  value={(editingEntry.question.acceptedAnswers || []).join(' | ')}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: {
                        ...editingEntry.question,
                        acceptedAnswers: e.target.value
                          .split('|')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  placeholder="VD: When do you have English?"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">Chủ điểm ngữ pháp</label>
                <input
                  type="text"
                  value={editingEntry.question.grammarPoint}
                  onChange={(e) =>
                    setEditingEntry({
                      ...editingEntry,
                      question: { ...editingEntry.question, grammarPoint: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                />
              </div>
              <div className="flex items-end">
                <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 w-full cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingEntry.isHidden}
                    onChange={(e) =>
                      setEditingEntry({ ...editingEntry, isHidden: e.target.checked })
                    }
                    className="w-4 h-4 accent-rose-600"
                  />
                  <span className="text-sm font-bold text-slate-800">Ẩn câu hỏi này khỏi học sinh</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Giải thích cho học sinh (Tiếng Việt)
              </label>
              <textarea
                rows={2}
                value={editingEntry.question.explanationVi}
                onChange={(e) =>
                  setEditingEntry({
                    ...editingEntry,
                    question: { ...editingEntry.question, explanationVi: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setEditingEntry(null)}
                className="btn-3d btn-3d-surface px-4 py-2 text-sm"
              >
                Hủy bỏ
              </button>
              <button type="submit" className="btn-3d btn-3d-green px-5 py-2 text-sm">
                <Save className="w-4 h-4" />
                Lưu câu hỏi
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==================== MODAL 2: SMART PDF / WORD / MULTI-IMAGE AI IMPORT ==================== */}
      <AdminSmartImportModal
        open={importOpen}
        initialUnitFilter={unitFilter}
        existingQuestions={activeBankQuestions}
        onClose={() => setImportOpen(false)}
        onImportBatch={importQuestionsBatch}
        onSuccessToast={(msg) => showToast('ok', msg)}
      />

      {/* ==================== MODAL 3: BULK EDIT SELECTED QUESTIONS ==================== */}
      {bulkEditOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleBulkEditSubmit}
            className="w-full max-w-2xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl p-6 space-y-4 my-auto max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-display font-extrabold text-slate-900">
                  Sửa Hàng Loạt ({selectedActiveEntries.length} câu hỏi)
                </h3>
                <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                  Chỉ các mục Admin chọn thay đổi mới được cập nhật; những mục để{' '}
                  <strong className="text-slate-800">“Giữ nguyên”</strong> sẽ giữ nguyên dữ liệu cũ của từng câu.
                </p>
              </div>
              <button
                type="button"
                disabled={bulkSaving}
                onClick={() => setBulkEditOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-50"
                aria-label="Đóng hộp thoại sửa hàng loạt"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Chuyển sang Unit
                </label>
                <select
                  value={bulkEditForm.unitId}
                  onChange={(e) =>
                    setBulkEditForm((prev) => ({ ...prev, unitId: e.target.value }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="__KEEP__">— Giữ nguyên Unit hiện tại —</option>
                  {ALL_UNIT_IDS.map((u) => (
                    <option key={u} value={u}>
                      {getUnitDisplayLabel(u)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Đổi Ngân hàng đích
                </label>
                <select
                  value={bulkEditForm.sourceType}
                  onChange={(e) =>
                    setBulkEditForm((prev) => ({
                      ...prev,
                      sourceType: e.target.value as BulkEditFormState['sourceType'],
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="__KEEP__">— Giữ nguyên ngân hàng —</option>
                  <option value="EXTENDED_PRACTICE">Mở rộng SGK</option>
                  <option value="OFFICIAL_OUTLINE">Đề cương HK1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Đổi Mức độ
                </label>
                <select
                  value={bulkEditForm.difficulty}
                  onChange={(e) =>
                    setBulkEditForm((prev) => ({
                      ...prev,
                      difficulty: e.target.value as BulkEditFormState['difficulty'],
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="__KEEP__">— Giữ nguyên mức độ —</option>
                  <option value="1">1 - Dễ</option>
                  <option value="2">2 - Vừa</option>
                  <option value="3">3 - Khó</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Trạng thái hiển thị với học sinh
                </label>
                <select
                  value={bulkEditForm.visibility}
                  onChange={(e) =>
                    setBulkEditForm((prev) => ({
                      ...prev,
                      visibility: e.target.value as BulkEditFormState['visibility'],
                    }))
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
                >
                  <option value="__KEEP__">— Giữ nguyên trạng thái —</option>
                  <option value="SHOW">Hiện cho học sinh</option>
                  <option value="HIDE">Ẩn khỏi học sinh</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Gắn vào Phần Đề Cương (1–25) hoặc Bộ 10 Mã Đề HK1 &amp; HK2 (101–205)
              </label>
              <select
                value={bulkEditForm.originalPart}
                onChange={(e) =>
                  setBulkEditForm((prev) => ({ ...prev, originalPart: e.target.value }))
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white focus:border-[#0284C7] focus:outline-none"
              >
                <option value="__KEEP__">— Giữ nguyên Phần / Mã đề —</option>
                <option value="0">Chung theo Unit (0)</option>
                <optgroup label="25 Phần Đề Cương HK1">
                  {OFFICIAL_PARTS.map((p) => (
                    <option key={p.partNumber} value={String(p.partNumber)}>
                      Part {p.partNumber}: {p.vietnameseTitle}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Bộ Mã Đề Thi Thử HK1 (101–105)">
                  {MOCK_EXAMS.filter((m) => m.semester === 'hk1').map((m) => (
                    <option key={m.code} value={String(m.code)}>
                      {m.title} – HK1 ({m.code})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Bộ Đề Ôn Giữa HK2 (Đề 1–7 · 211–217)">
                  {MOCK_EXAMS.filter((m) => m.semester === 'hk2' && m.examPhase === 'midterm').map((m) => (
                    <option key={m.code} value={String(m.code)}>
                      {m.title} – Giữa HK2 ({m.code})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Bộ Mã Đề Thi Thử Cuối HK2 (201–205)">
                  {MOCK_EXAMS.filter((m) => m.semester === 'hk2' && m.examPhase !== 'midterm').map((m) => (
                    <option key={m.code} value={String(m.code)}>
                      {m.title} – Cuối HK2 ({m.code})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkEditForm.applyGrammarPoint}
                    onChange={(e) =>
                      setBulkEditForm((prev) => ({
                        ...prev,
                        applyGrammarPoint: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#0284C7]"
                  />
                  <span>Cập nhật Chủ điểm ngữ pháp cho tất cả câu đã chọn</span>
                </label>
                {bulkEditForm.applyGrammarPoint && (
                  <input
                    type="text"
                    value={bulkEditForm.grammarPoint}
                    onChange={(e) =>
                      setBulkEditForm((prev) => ({ ...prev, grammarPoint: e.target.value }))
                    }
                    placeholder="VD: Thì hiện tại đơn / Giới từ chỉ thời gian..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900 focus:border-[#0284C7] focus:outline-none"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkEditForm.applyInstruction}
                    onChange={(e) =>
                      setBulkEditForm((prev) => ({
                        ...prev,
                        applyInstruction: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#0284C7]"
                  />
                  <span>Cập nhật Yêu cầu đề bài (Instruction) cho tất cả câu đã chọn</span>
                </label>
                {bulkEditForm.applyInstruction && (
                  <input
                    type="text"
                    value={bulkEditForm.instruction}
                    onChange={(e) =>
                      setBulkEditForm((prev) => ({ ...prev, instruction: e.target.value }))
                    }
                    placeholder="VD: Chọn đáp án đúng nhất để hoàn thành câu."
                    className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900 focus:border-[#0284C7] focus:outline-none"
                  />
                )}
              </div>
            </div>

            {bulkEditSummaryLabels.length > 0 ? (
              <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#0C4A6E]">
                <span className="font-extrabold">
                  Sẽ áp dụng cho {selectedActiveEntries.length} câu hỏi:
                </span>{' '}
                {bulkEditSummaryLabels.join(' · ')}
              </div>
            ) : (
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-500">
                Chọn ít nhất 1 mục ở trên để bật nút cập nhật hàng loạt.
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                disabled={bulkSaving}
                onClick={() => setBulkEditOpen(false)}
                className="btn-3d btn-3d-surface px-4 py-2 text-sm disabled:opacity-50"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={bulkSaving || bulkEditSummaryLabels.length === 0}
                className="btn-3d btn-3d-blue px-5 py-2 text-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {bulkSaving
                  ? 'Đang cập nhật...'
                  : `Áp dụng cho ${selectedActiveEntries.length} câu`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
