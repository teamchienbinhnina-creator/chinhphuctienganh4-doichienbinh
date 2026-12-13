import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FileUp,
  Layers,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  DifficultyLevel,
  QuestionItem,
  QuestionOption,
  QuestionType,
  SourceType,
} from '../../types/curriculum';
import { ALL_UNIT_IDS, type ParsedImportQuestion } from '../../types/admin';
import { UNITS_DATA } from '../../data/units';
import { OFFICIAL_PARTS } from '../../data/parts';
import { MOCK_EXAMS } from '../../data/mockExams';
import { useAdmin } from '../../game-engine/AdminContext';
import { getAdminCompleteQuestionCatalog, type AdminCatalogEntry } from '../../data/questionLookup';
import {
  exportQuestionsToDocx,
  exportQuestionsToJson,
  exportTextTemplate,
  exportWordTemplateDocx,
  extractTextFromFile,
  parseQuestionsFromText,
} from '../../services/questionImportExport';
import { sanitizeFirestoreId } from '../../services/firebase';

const EDITABLE_QUESTION_TYPES: Array<{ id: QuestionType; label: string }> = [
  { id: 'MultipleChoice', label: 'Trắc nghiệm (A/B/C/D)' },
  { id: 'TrueFalse', label: 'Đúng / Sai (True/False)' },
  { id: 'FillBlank', label: 'Điền từ vào chỗ trống' },
  { id: 'WordReorder', label: 'Sắp xếp từ thành câu' },
  { id: 'LetterReorder', label: 'Sắp xếp chữ cái thành từ' },
  { id: 'Translation', label: 'Dịch / Viết câu' },
  { id: 'ReadingComprehension', label: 'Đọc hiểu trắc nghiệm' },
];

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
}

export const AdminQuestionBankTab: React.FC<AdminQuestionBankTabProps> = ({
  initialUnitFilter,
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
    bulkDeleteQuestions,
    bulkSetQuestionsHidden,
    importQuestionsBatch,
  } = useAdmin();

  const [search, setSearch] = useState('');
  const [unitFilter, setUnitFilter] = useState(initialUnitFilter || 'all');
  const [originFilter, setOriginFilter] = useState<
    'all' | 'CUSTOM' | 'BUILTIN_OVERRIDE' | 'HIDDEN' | 'DELETED' | 'OFFICIAL' | 'EXTENDED'
  >('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    if (initialUnitFilter) {
      setUnitFilter(initialUnitFilter);
      setOriginFilter('all');
      setPage(1);
    }
  }, [initialUnitFilter]);

  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Manual Add / Edit modal state
  const [editingEntry, setEditingEntry] = useState<{
    question: QuestionItem;
    origin: 'CUSTOM' | 'BUILTIN_OVERRIDE';
    isHidden: boolean;
    isNew: boolean;
  } | null>(null);

  // Word / PDF / JSON Import Wizard modal state
  const [importOpen, setImportOpen] = useState(false);
  const [importDefaultUnit, setImportDefaultUnit] = useState('unit-1');
  const [importDefaultSource, setImportDefaultSource] = useState<SourceType>('EXTENDED_PRACTICE');
  const [importFileName, setImportFileName] = useState('');
  const [importRawText, setImportRawText] = useState('');
  const [importParsed, setImportParsed] = useState<ParsedImportQuestion[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSaving, setImportSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    id: string;
    mode: 'delete' | 'reset';
  } | null>(null);

  // Multi-select bulk management state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const catalog = useMemo(() => {
    void overlayVersion;
    return getAdminCompleteQuestionCatalog();
  }, [overlayVersion]);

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

      if (unitFilter !== 'all' && entry.question.unitId !== unitFilter) return false;
      if (typeFilter !== 'all' && entry.question.questionType !== typeFilter) return false;
      if (originFilter === 'CUSTOM' && entry.origin !== 'CUSTOM') return false;
      if (originFilter === 'BUILTIN_OVERRIDE' && entry.origin !== 'BUILTIN_OVERRIDE') return false;
      if (originFilter === 'HIDDEN' && !entry.isHidden) return false;
      if (originFilter === 'OFFICIAL' && entry.question.sourceType !== 'OFFICIAL_OUTLINE') return false;
      if (originFilter === 'EXTENDED' && entry.question.sourceType !== 'EXTENDED_PRACTICE') return false;
      if (qLower) {
        const hay = `${entry.question.id} ${entry.question.questionText} ${entry.question.instruction} ${entry.question.grammarPoint} ${entry.question.explanationVi}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [catalog, search, unitFilter, originFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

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
    () => UNITS_DATA.find((u) => u.id === unitFilter) || null,
    [unitFilter]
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
  };

  const allPageSelected =
    pagedItems.length > 0 && pagedItems.every((e) => selectedIds.has(e.question.id));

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
  };

  const handleBulkDelete = async () => {
    const entries = catalog.filter((c) => selectedIds.has(c.question.id) && !c.isDeleted);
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
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBusyMsg(hidden ? `Đang ẩn ${ids.length} câu hỏi...` : `Đang hiện lại ${ids.length} câu hỏi...`);
    try {
      await bulkSetQuestionsHidden(ids, hidden);
      setSelectedIds(new Set());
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
          { id: 'true', label: 'T', text: 'True (Đúng)' },
          { id: 'false', label: 'F', text: 'False (Sai)' },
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

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportFileName(file.name);
    setBusyMsg(`Đang đọc file ${file.name}...`);
    try {
      const extracted = await extractTextFromFile(file);
      setImportRawText(extracted.text);
      const parsed = parseQuestionsFromText(
        extracted.text,
        extracted.kind,
        importDefaultUnit,
        importDefaultSource
      );
      setImportParsed(parsed);
      if (parsed.length === 0) {
        setImportError(
          'Không nhận diện được câu hỏi tự động từ file này. Hãy kiểm tra định dạng mẫu hoặc chỉnh sửa văn bản bên dưới rồi nhấn "Phân tích lại".'
        );
      }
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Không thể đọc tệp đã chọn.');
      setImportParsed([]);
    } finally {
      setBusyMsg(null);
      e.target.value = '';
    }
  };

  const handleReparseRawText = () => {
    setImportError(null);
    if (!importRawText.trim()) {
      setImportError('Vui lòng tải file Word/PDF hoặc dán nội dung câu hỏi vào ô văn bản.');
      return;
    }
    try {
      const kind = importRawText.trim().startsWith('{') || importRawText.trim().startsWith('[') ? 'json' : 'txt';
      const parsed = parseQuestionsFromText(importRawText, kind, importDefaultUnit, importDefaultSource);
      setImportParsed(parsed);
      if (parsed.length === 0) {
        setImportError('Chưa tách được câu hỏi nào. Hãy thử tải File Template Mẫu (.docx) để xem định dạng chuẩn.');
      }
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Lỗi phân tích nội dung.');
    }
  };

  const handleConfirmBatchImport = async () => {
    const selectedCount = importParsed.filter((p) => p.selected).length;
    if (selectedCount === 0) {
      setImportError('Vui lòng chọn ít nhất 1 câu hỏi để nhập.');
      return;
    }
    setImportSaving(true);
    setImportError(null);
    try {
      const saved = await importQuestionsBatch(importParsed, importFileName || 'Nhập từ Word/PDF');
      setImportOpen(false);
      setImportParsed([]);
      setImportRawText('');
      setImportFileName('');
      showToast('ok', `Đã nhập thành công ${saved} câu hỏi vào Ngân hàng hệ thống!`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Lỗi khi lưu lên cơ sở dữ liệu.');
    } finally {
      setImportSaving(false);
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

      {/* Compact Stats + Primary Action Toolbar */}
      <div className="quest-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-extrabold text-slate-900">
              Quản Lý Ngân Hàng Câu Hỏi ({stats.total} câu đang hoạt động)
            </h2>
            <p className="text-sm font-semibold text-slate-600 mt-0.5 tabular-nums">
              Tự thêm / nhập file: <strong className="text-[#0369A1]">{stats.custom}</strong> · Đã chỉnh sửa:{' '}
              <strong className="text-purple-700">{stats.edited}</strong> · Đang ẩn:{' '}
              <strong className="text-amber-700">{stats.hidden}</strong> · Thùng rác (đã xóa):{' '}
              <strong className="text-rose-700">{stats.deleted}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setImportDefaultUnit(unitFilter === 'all' ? 'unit-1' : unitFilter);
                setImportOpen(true);
                setImportError(null);
              }}
              className="btn-3d btn-3d-sky px-4 py-2 text-sm whitespace-nowrap"
            >
              <FileUp className="w-4 h-4" />
              {unitFilter === 'all'
                ? 'Nhập file Word / PDF'
                : `Nhập Word / PDF (${unitFilter === 'review' ? 'Review' : unitFilter.replace('unit-', 'Unit ')})`}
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
              className="btn-3d btn-3d-green px-4 py-2 text-sm whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {unitFilter === 'all'
                ? 'Thêm câu hỏi'
                : `Thêm câu (${unitFilter === 'review' ? 'Review' : unitFilter.replace('unit-', 'Unit ')})`}
            </button>
          </div>
        </div>

        {/* Live Auto-Sync Confirmation Strip */}
        <div className="rounded-xl bg-emerald-50/90 border border-emerald-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-950 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>
            Đồng bộ tự động 100% toàn website: Mọi câu hỏi thêm, sửa, ẩn hoặc xóa sẽ tự cập nhật ngay
            cho Đề cương 25 Phần, 5 Mã đề, Luyện đề Mở rộng, Bản đồ 10 Unit, 8 Trò chơi, 6 Đấu trường
            Boss, 10 Mô phỏng &amp; Báo cáo học tập.
          </span>
        </div>

        {/* 10-UNIT + REVIEW HORIZONTAL TAB BAR */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#0284C7]" />
              Quản lý nhanh theo từng Unit (10 Unit + Review):
            </span>
            {unitFilter !== 'all' && (
              <button
                type="button"
                onClick={async () => {
                  setBusyMsg('Đang cập nhật trạng thái Unit...');
                  try {
                    await toggleUnitHidden(unitFilter);
                    showToast(
                      'ok',
                      isSelectedUnitHidden
                        ? `Đã hiện lại ${unitFilter === 'review' ? 'Review' : unitFilter.replace('unit-', 'Unit ')} cho học sinh.`
                        : `Đã ẩn ${unitFilter === 'review' ? 'Review' : unitFilter.replace('unit-', 'Unit ')} khỏi giao diện học sinh.`
                    );
                  } finally {
                    setBusyMsg(null);
                  }
                }}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                  isSelectedUnitHidden
                    ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
                    : 'bg-amber-100 hover:bg-amber-200 text-amber-950'
                }`}
              >
                {isSelectedUnitHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {isSelectedUnitHidden ? 'Đang ẩn Unit này · Bấm để hiện' : 'Ẩn Unit này khỏi HS'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setUnitFilter('all');
                setPage(1);
                setSelectedIds(new Set());
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors cursor-pointer tabular-nums ${
                unitFilter === 'all'
                  ? 'bg-[#0F1E3F] text-[#FCD34D] border-[#0F1E3F] shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-sky-400'
              }`}
            >
              Tất cả ({unitCounts.all?.active ?? 0})
            </button>

            {UNITS_DATA.map((u) => {
              const active = unitFilter === u.id;
              const cnt = unitCounts[u.id]?.active ?? 0;
              const uHidden = siteConfig.hiddenUnitIds.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  title={`Unit ${u.number}: ${u.title}${uHidden ? ' (Đang ẩn với học sinh)' : ''}`}
                  onClick={() => {
                    setUnitFilter(u.id);
                    setPage(1);
                    setSelectedIds(new Set());
                  }}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0369A1] shadow-sm'
                      : uHidden
                        ? 'bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-400'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-sky-400'
                  }`}
                >
                  <span>Unit {u.number}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-xs font-extrabold ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {cnt}
                  </span>
                  {uHidden && <EyeOff className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setUnitFilter('review');
                setPage(1);
                setSelectedIds(new Set());
              }}
              className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 tabular-nums ${
                unitFilter === 'review'
                  ? 'bg-purple-700 text-white border-purple-800 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-purple-400'
              }`}
            >
              <span>Review</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-xs font-extrabold ${
                  unitFilter === 'review' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {unitCounts.review?.active ?? 0}
              </span>
            </button>
          </div>

          {activeUnitMeta && (
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span>
                Đang xem <strong className="text-[#0369A1]">Unit {activeUnitMeta.number}: {activeUnitMeta.title}</strong>{' '}
                — {unitCounts[activeUnitMeta.id]?.active ?? 0} câu ({unitCounts[activeUnitMeta.id]?.custom ?? 0} tự thêm,{' '}
                {unitCounts[activeUnitMeta.id]?.hidden ?? 0} đang ẩn)
              </span>
            </div>
          )}
        </div>

        {/* Template & Export Strip */}
        <div className="p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-bold text-slate-800">
            Xuất file Template mẫu để soạn câu hỏi trên Word / PDF hoặc sao lưu bộ lọc hiện tại:
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void exportWordTemplateDocx().then(() =>
                  showToast('ok', 'Đã tải file mẫu Word (.docx). Giáo viên mở bằng Word để soạn thêm câu hỏi!')
                );
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-sky-300 hover:bg-sky-100 text-[#0369A1] text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Tải mẫu Word (.docx)
            </button>

            <button
              type="button"
              onClick={() => {
                exportTextTemplate();
                showToast('ok', 'Đã tải file mẫu văn bản (.txt).');
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              Mẫu Text (.txt)
            </button>

            <button
              type="button"
              onClick={() => {
                void exportQuestionsToDocx(
                  filtered.map((e) => e.question),
                  `Cau_Hoi_TA4_${unitFilter}_${filtered.length}cau.docx`
                ).then(() => showToast('ok', `Đã xuất ${filtered.length} câu hỏi ra file Word (.docx).`));
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-purple-300 hover:bg-purple-50 text-purple-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Xuất bộ lọc (.docx)
            </button>

            <button
              type="button"
              onClick={() => {
                exportQuestionsToJson(
                  filtered.map((e) => e.question),
                  `Cau_Hoi_TA4_${unitFilter}_${filtered.length}cau.json`
                );
                showToast('ok', `Đã xuất ${filtered.length} câu hỏi ra file JSON.`);
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Xuất JSON
            </button>
          </div>
        </div>

        {/* Search & Multi-Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm theo nội dung câu hỏi, ngữ pháp, ID..."
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-semibold text-slate-900 placeholder:text-slate-500 focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <select
            value={originFilter}
            onChange={(e) => {
              setOriginFilter(e.target.value as typeof originFilter);
              setPage(1);
              setSelectedIds(new Set());
            }}
            aria-label="Lọc theo nguồn câu hỏi"
            className="md:col-span-3 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none"
          >
            <option value="all">Tất cả nguồn ({stats.total})</option>
            <option value="CUSTOM">Câu tự thêm / nhập file ({stats.custom})</option>
            <option value="BUILTIN_OVERRIDE">Câu gốc đã sửa ({stats.edited})</option>
            <option value="HIDDEN">Câu đang ẩn ({stats.hidden})</option>
            <option value="OFFICIAL">Ngân hàng Đề cương HK1</option>
            <option value="EXTENDED">Ngân hàng Mở rộng SGK</option>
            <option value="DELETED">Thùng rác · Đã xóa ({stats.deleted})</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Lọc theo dạng câu hỏi"
            className="md:col-span-2 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 focus:border-[#0284C7] focus:outline-none"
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
            className={`md:col-span-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
              originFilter === 'DELETED'
                ? 'bg-rose-700 text-white border-rose-800'
                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            Thùng rác ({stats.deleted})
          </button>
        </div>

        {/* Multi-select Bulk Actions Bar */}
        {originFilter !== 'DELETED' && pagedItems.length > 0 && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleSelectCurrentPage}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-slate-800 hover:text-[#0369A1] cursor-pointer"
              >
                {allPageSelected ? (
                  <CheckSquare className="w-4 h-4 text-[#0284C7]" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500" />
                )}
                {allPageSelected ? 'Bỏ chọn trang này' : `Chọn cả ${pagedItems.length} câu trang này`}
              </button>
              {selectedIds.size > 0 && (
                <span className="text-xs sm:text-sm font-extrabold text-[#0369A1] tabular-nums">
                  Đang chọn {selectedIds.size} câu
                </span>
              )}
            </div>

            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleBulkHide(true)}
                  className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Ẩn đã chọn
                </button>
                <button
                  type="button"
                  onClick={() => void handleBulkHide(false)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Hiện đã chọn
                </button>
                {confirmBulkDelete ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleBulkDelete()}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                    >
                      Xác nhận xóa {selectedIds.size} câu
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(false)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(true)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa đã chọn ({selectedIds.size})
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {busyMsg && (
          <div className="text-sm font-bold text-[#0369A1] bg-sky-50 border border-sky-200 rounded-xl px-4 py-2">
            {busyMsg}
          </div>
        )}
      </div>

      {/* Question Table / Card List */}
      <div className="space-y-2.5">
        {pagedItems.length === 0 ? (
          <div className="quest-card p-8 text-center text-base font-bold text-slate-600">
            {originFilter === 'DELETED'
              ? 'Thùng rác đang trống — chưa có câu hỏi gốc nào bị xóa.'
              : 'Không tìm thấy câu hỏi nào phù hợp bộ lọc hiện tại.'}
          </div>
        ) : (
          pagedItems.map((entry) => {
            const q = entry.question;
            const isChecked = selectedIds.has(q.id);
            return (
              <div
                key={q.id}
                className={`rounded-2xl border-2 p-4 transition-colors ${
                  entry.isDeleted
                    ? 'bg-rose-50/60 border-rose-200'
                    : isChecked
                      ? 'bg-sky-50/50 border-[#0284C7]'
                      : entry.isHidden
                        ? 'bg-slate-100/90 border-slate-300 opacity-85'
                        : 'bg-white border-slate-200/90 hover:border-sky-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {!entry.isDeleted && (
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSelectItem(q.id)}
                        aria-label={`Chọn câu hỏi ${q.id}`}
                        className="mt-1 w-4 h-4 accent-[#0284C7] cursor-pointer shrink-0"
                      />
                    )}
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                          {q.unitId === 'review' ? 'Review' : q.unitId.toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-sky-50 text-[#0369A1]">
                          {q.questionType}
                        </span>
                        {q.originalPart > 0 && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800">
                            {q.originalPart >= 101 ? `Mã đề ${q.originalPart}` : `Part ${q.originalPart}`}
                          </span>
                        )}
                        <span className="text-slate-600">{entry.bankLabelVi}</span>
                        {entry.origin === 'CUSTOM' && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900">
                            Tự thêm
                          </span>
                        )}
                        {entry.origin === 'BUILTIN_OVERRIDE' && (
                          <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900">
                            Đã chỉnh sửa
                          </span>
                        )}
                        {entry.isDeleted && (
                          <span className="px-2 py-0.5 rounded-md bg-rose-200 text-rose-950">
                            Đã xóa khỏi hệ thống
                          </span>
                        )}
                        {!entry.isDeleted && entry.isHidden && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-950">
                            Đang ẩn với học sinh
                          </span>
                        )}
                        <span className="font-mono text-slate-500">#{q.id}</span>
                      </div>

                      <div className="text-base font-bold text-slate-900 leading-snug">
                        {q.questionText}
                      </div>

                      {q.options && q.options.length > 0 && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-slate-700">
                          {q.options.map((o, idx) => {
                            const isCorrect = q.correctOptionIds?.includes(o.id);
                            return (
                              <span
                                key={o.id}
                                className={
                                  isCorrect
                                    ? 'text-emerald-800 font-extrabold underline decoration-emerald-400'
                                    : ''
                                }
                              >
                                {o.label || String.fromCharCode(65 + idx)}. {o.text}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      <div className="text-sm font-semibold text-emerald-800">
                        Đáp án đúng: <span className="font-extrabold">{getAnswerPreview(q)}</span>
                      </div>

                      {q.explanationVi && (
                        <div className="text-xs font-medium text-slate-600 leading-relaxed">
                          Giải thích: {q.explanationVi}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {entry.isDeleted ? (
                      <button
                        type="button"
                        onClick={() => void handleRestoreFromTrash(entry)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Khôi phục câu hỏi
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
                          className="px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Sửa
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleToggleHide(entry)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                            entry.isHidden
                              ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900'
                              : 'bg-amber-100 hover:bg-amber-200 text-amber-900'
                          }`}
                        >
                          {entry.isHidden ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Hiện lại
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Ẩn câu
                            </>
                          )}
                        </button>

                        {entry.origin === 'BUILTIN_OVERRIDE' &&
                          (confirmAction?.id === q.id && confirmAction.mode === 'reset' ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => void handleResetBuiltin(entry)}
                                className="px-3 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                              >
                                Về bản gốc
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmAction(null)}
                                className="px-2.5 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                              >
                                Hủy
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmAction({ id: q.id, mode: 'reset' })}
                              className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Về gốc
                            </button>
                          ))}

                        {confirmAction?.id === q.id && confirmAction.mode === 'delete' ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDeleteQuestion(entry)}
                              className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer whitespace-nowrap"
                            >
                              Xác nhận xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmAction(null)}
                              className="px-2.5 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmAction({ id: q.id, mode: 'delete' })}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Xóa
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-sm font-bold text-slate-700 tabular-nums">
            Hiển thị {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)} / {filtered.length} câu hỏi
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 disabled:opacity-40 cursor-pointer"
            >
              Trang trước
            </button>
            <span className="text-sm font-extrabold text-slate-900 tabular-nums px-2">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-800 disabled:opacity-40 cursor-pointer"
            >
              Trang sau
            </button>
          </div>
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
                      {u === 'review' ? 'Review' : u.replace('unit-', 'Unit ')}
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
                  Gắn vào Phần Đề Cương (1–25) hoặc Bộ 5 Mã Đề (101–105)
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
                  <option value={0}>Chung theo Unit (xuất hiện ở Bản đồ 10 Unit, Luyện kỹ năng, Game &amp; Boss)</option>
                  <optgroup label="25 Phần Đề Cương HK1">
                    {OFFICIAL_PARTS.map((p) => (
                      <option key={p.partNumber} value={p.partNumber}>
                        Part {p.partNumber}: {p.vietnameseTitle}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Bộ 5 Mã Đề Thi Thử HK1">
                    {MOCK_EXAMS.map((m) => (
                      <option key={m.code} value={m.code}>
                        {m.title} ({m.code})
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
                    {val === 'true' ? 'True (Đúng)' : 'False (Sai)'}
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

      {/* ==================== MODAL 2: WORD / PDF / JSON IMPORT WIZARD ==================== */}
      {importOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-4xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl p-6 space-y-5 my-auto max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-display font-extrabold text-slate-900">
                  Nhập Ngân Hàng Câu Hỏi Từ File Word (.docx) / PDF (.pdf)
                </h3>
                <p className="text-sm font-semibold text-slate-600">
                  Hỗ trợ file soạn theo Template mẫu hoặc đề trắc nghiệm chuẩn có A/B/C/D. Xem trước và chỉnh sửa trước khi lưu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="Đóng trình nhập file"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Defaults & Upload Zone */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Unit mặc định (nếu file không ghi Unit)
                </label>
                <select
                  value={importDefaultUnit}
                  onChange={(e) => setImportDefaultUnit(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  {ALL_UNIT_IDS.map((u) => (
                    <option key={u} value={u}>
                      {u === 'review' ? 'Review / Tổng hợp' : u.replace('unit-', 'Unit ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Đưa vào Ngân hàng
                </label>
                <select
                  value={importDefaultSource}
                  onChange={(e) => setImportDefaultSource(e.target.value as SourceType)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
                >
                  <option value="EXTENDED_PRACTICE">Luyện Đề Mở Rộng SGK</option>
                  <option value="OFFICIAL_OUTLINE">Đề Cương HK1</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => void exportWordTemplateDocx()}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-300 hover:bg-sky-100 text-[#0369A1] text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Tải Template Word (.docx)
                </button>
              </div>
            </div>

            {/* File Picker Button */}
            <div className="rounded-2xl border-2 border-dashed border-sky-300 bg-sky-50/50 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-base font-extrabold text-slate-900">
                  {importFileName ? `Đã chọn: ${importFileName}` : 'Chọn tệp Word (.docx), PDF (.pdf), TXT hoặc JSON'}
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Hệ thống đọc nội dung trực tiếp trên trình duyệt, tách từng câu hỏi và hiển thị bảng kiểm tra bên dưới.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-3d btn-3d-sky px-4 py-2.5 text-sm whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  Chọn file Word / PDF
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".docx,.pdf,.txt,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>

            {importError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-sm font-bold text-rose-900 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{importError}</span>
              </div>
            )}

            {/* Raw Text Collapsible / Paste Box */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-slate-700">
                  Nội dung trích xuất từ file (có thể dán trực tiếp từ Word hoặc sửa nhanh rồi bấm Phân tích lại):
                </label>
                <button
                  type="button"
                  onClick={handleReparseRawText}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold cursor-pointer"
                >
                  Phân tích lại văn bản
                </button>
              </div>
              <textarea
                rows={4}
                value={importRawText}
                onChange={(e) => setImportRawText(e.target.value)}
                placeholder="Dán nội dung câu hỏi hoặc chọn file Word (.docx) / PDF (.pdf) ở trên..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-mono text-slate-800"
              />
            </div>

            {/* Parsed Questions Preview & Inline Quick Fix */}
            {importParsed.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-extrabold text-slate-900">
                    Xem trước {importParsed.filter((p) => p.selected).length}/{importParsed.length} câu hỏi nhận diện được:
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() =>
                        setImportParsed((prev) => prev.map((p) => ({ ...p, selected: true })))
                      }
                      className="text-[#0369A1] hover:underline cursor-pointer"
                    >
                      Chọn tất cả
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setImportParsed((prev) => prev.map((p) => ({ ...p, selected: false })))
                      }
                      className="text-slate-600 hover:underline cursor-pointer"
                    >
                      Bỏ chọn tất cả
                    </button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {importParsed.map((item, idx) => (
                    <div
                      key={item.tempId}
                      className={`p-3.5 rounded-2xl border-2 space-y-2 ${
                        item.selected
                          ? 'bg-emerald-50/40 border-emerald-300'
                          : 'bg-slate-50 border-slate-200 opacity-65'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) =>
                              setImportParsed((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, selected: e.target.checked } : p))
                              )
                            }
                            className="w-4 h-4 accent-emerald-600"
                          />
                          Câu #{idx + 1}
                        </label>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <select
                            value={item.unitId}
                            onChange={(e) =>
                              setImportParsed((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, unitId: e.target.value } : p))
                              )
                            }
                            className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                          >
                            {ALL_UNIT_IDS.map((u) => (
                              <option key={u} value={u}>
                                {u === 'review' ? 'Review' : u.replace('unit-', 'Unit ')}
                              </option>
                            ))}
                          </select>
                          <span className="px-2 py-1 rounded-lg bg-sky-100 text-[#0369A1] text-xs font-extrabold">
                            {item.questionType}
                          </span>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={item.questionText}
                        onChange={(e) =>
                          setImportParsed((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, questionText: e.target.value } : p))
                          )
                        }
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-sm font-bold text-slate-900"
                      />

                      {item.options && item.options.length > 0 && (
                        <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-700">
                          {item.options.map((o) => (
                            <span
                              key={o.id}
                              className={
                                item.correctOptionIds?.includes(o.id)
                                  ? 'text-emerald-800 font-extrabold underline'
                                  : ''
                              }
                            >
                              {o.label}. {o.text}
                            </span>
                          ))}
                        </div>
                      )}

                      {item.acceptedAnswers && item.acceptedAnswers.length > 0 && (
                        <div className="text-xs font-bold text-emerald-800">
                          Đáp án: {item.acceptedAnswers.join(' | ')}
                        </div>
                      )}

                      {item.warningVi && (
                        <div className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1">
                          Lưu ý: {item.warningVi}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="btn-3d btn-3d-surface px-4 py-2 text-sm"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={importSaving || importParsed.filter((p) => p.selected).length === 0}
                onClick={() => void handleConfirmBatchImport()}
                className="btn-3d btn-3d-green px-5 py-2 text-sm disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {importSaving
                  ? 'Đang nhập lên hệ thống...'
                  : `Nhập ${importParsed.filter((p) => p.selected).length} câu hỏi`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
