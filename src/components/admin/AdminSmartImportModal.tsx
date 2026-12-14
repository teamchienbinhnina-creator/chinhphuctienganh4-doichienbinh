import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardPaste,
  CopyCheck,
  Download,
  FileCode2,
  FileText,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from 'lucide-react';
import type {
  DifficultyLevel,
  QuestionItem,
  QuestionOption,
  QuestionType,
  SourceType,
} from '../../types/curriculum';
import { ALL_UNIT_IDS, type ParsedImportQuestion } from '../../types/admin';
import {
  buildExistingBankFingerprintSet,
  buildQuestionFingerprint,
  classifyImportFile,
  compressStandaloneImageToDataUrl,
  exportWordTemplateDocx,
  extractImageFilesFromClipboardData,
  extractQuestionsFromFilesWithAI,
  formatFileSizeShort,
  inspectPdfPageCount,
  parseQuestionsFromText,
  readImageFileFromNavigatorClipboard,
  type AIExtractProgress,
  type QueuedImportFile,
} from '../../services/questionImportExport';

const IMPORT_QUESTION_TYPES: Array<{ id: QuestionType; label: string }> = [
  { id: 'MultipleChoice', label: 'Trắc nghiệm (A/B/C/D)' },
  { id: 'TrueFalse', label: 'Đúng / Sai' },
  { id: 'FillBlank', label: 'Điền từ' },
  { id: 'WordReorder', label: 'Sắp xếp câu' },
  { id: 'LetterReorder', label: 'Ghép chữ' },
  { id: 'Translation', label: 'Dịch / Viết câu' },
  { id: 'ReadingComprehension', label: 'Đọc hiểu' },
];

interface AdminSmartImportModalProps {
  open: boolean;
  initialUnitFilter: string;
  existingQuestions: QuestionItem[];
  onClose: () => void;
  onImportBatch: (items: ParsedImportQuestion[], sourceName: string) => Promise<number>;
  onSuccessToast: (message: string) => void;
}

export const AdminSmartImportModal: React.FC<AdminSmartImportModalProps> = ({
  open,
  initialUnitFilter,
  existingQuestions,
  onClose,
  onImportBatch,
  onSuccessToast,
}) => {
  const [defaultUnit, setDefaultUnit] = useState('unit-1');
  const [autoClassifyUnit, setAutoClassifyUnit] = useState(true);
  const [defaultSource, setDefaultSource] = useState<SourceType>('EXTENDED_PRACTICE');
  const [extractImages, setExtractImages] = useState(true);
  const [autoSaveAfterExtract, setAutoSaveAfterExtract] = useState(false);

  const [queuedFiles, setQueuedFiles] = useState<QueuedImportFile[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const [extracting, setExtracting] = useState(false);
  const [progressInfo, setProgressInfo] = useState<AIExtractProgress | null>(null);
  const [summaryNote, setSummaryNote] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [parsedQuestions, setParsedQuestions] = useState<ParsedImportQuestion[]>([]);
  const [hideDuplicates, setHideDuplicates] = useState(false);
  const [saving, setSaving] = useState(false);
  const [zoomedImageUrl, setZoomedImageUrl] = useState<string | null>(null);
  const [pasteTargetTempId, setPasteTargetTempId] = useState<string | null>(null);

  // Track last processed page for PDFs so Round 2 quick-advance knows exact next page
  const [lastProcessedPages, setLastProcessedPages] = useState<Record<string, number>>({});

  // Collapsible manual paste / regex template fallback
  const [manualPasteOpen, setManualPasteOpen] = useState(false);
  const [manualRawText, setManualRawText] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const queuedFilesRef = useRef<QueuedImportFile[]>([]);
  const stopRequestedRef = useRef(false);

  // Live fingerprint set of all active questions currently in the Question Bank (anti-duplicate!)
  const existingBankFingerprints = useMemo(
    () => buildExistingBankFingerprintSet(existingQuestions),
    [existingQuestions]
  );

  useEffect(() => {
    queuedFilesRef.current = queuedFiles;
  }, [queuedFiles]);

  // Sync defaults whenever modal opens
  useEffect(() => {
    if (!open) return;
    if (initialUnitFilter && initialUnitFilter !== 'all') {
      setDefaultUnit(initialUnitFilter);
      setAutoClassifyUnit(false);
    } else {
      setDefaultUnit('unit-1');
      setAutoClassifyUnit(true);
    }
    setErrorMsg(null);
    setPasteTargetTempId(null);
  }, [open, initialUnitFilter]);

  useEffect(() => {
    if (!open || !pasteTargetTempId) return;
    const onWindowPaste = (e: ClipboardEvent) => {
      if (extracting || saving) return;
      const imageFiles = extractImageFilesFromClipboardData(e.clipboardData);
      if (imageFiles.length === 0) return;
      e.preventDefault();
      const targetId = pasteTargetTempId;
      setPasteTargetTempId(null);
      void handleReplaceQuestionImage(targetId, imageFiles[0]);
    };
    window.addEventListener('paste', onWindowPaste);
    return () => window.removeEventListener('paste', onWindowPaste);
  }, [open, pasteTargetTempId, extracting, saving]);

  // Cleanup preview object URLs on unmount
  useEffect(() => {
    return () => {
      queuedFilesRef.current.forEach((qf) => {
        if (qf.previewUrl) URL.revokeObjectURL(qf.previewUrl);
      });
    };
  }, []);

  // Check if any queued PDF still has unread pages after the current range / last processed page
  // (Must stay ABOVE any conditional early return to satisfy React Rules of Hooks!)
  const remainingPdfInfo = useMemo(() => {
    for (const qf of queuedFiles) {
      if (qf.kind === 'pdf' && qf.pageCount) {
        const doneUpTo = lastProcessedPages[qf.id] ?? qf.pageEnd ?? qf.pageCount;
        if (doneUpTo < qf.pageCount) {
          const span = Math.max(4, (qf.pageEnd || doneUpTo) - (qf.pageStart || 1) + 1);
          const nextStart = doneUpTo + 1;
          const nextEnd = Math.min(qf.pageCount, nextStart + span - 1);
          return {
            fileId: qf.id,
            fileName: qf.file.name,
            totalPages: qf.pageCount,
            nextStart,
            nextEnd,
          };
        }
      }
    }
    return null;
  }, [queuedFiles, lastProcessedPages]);

  if (!open) return null;

  const appendFiles = (incoming: FileList | File[]) => {
    const fileArr = Array.from(incoming);
    if (fileArr.length === 0) return;

    const accepted: QueuedImportFile[] = [];
    const rejectedNames: string[] = [];

    for (const file of fileArr) {
      const kind = classifyImportFile(file);
      if (!kind) {
        rejectedNames.push(file.name);
        continue;
      }
      accepted.push({
        id: `qf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        file,
        kind,
        previewUrl: kind === 'image' ? URL.createObjectURL(file) : undefined,
        sizeLabel: formatFileSizeShort(file.size),
      });
    }

    if (accepted.length > 0) {
      setQueuedFiles((prev) => [...prev, ...accepted]);
      setErrorMsg(null);

      // Inspect PDF page counts asynchronously so Admin immediately sees total pages & range controls
      accepted
        .filter((qf) => qf.kind === 'pdf')
        .forEach((pdfItem) => {
          void inspectPdfPageCount(pdfItem.file)
            .then((pageCount) => {
              // For long PDFs (>10 pages), default Round 1 to pages 1–6 for fast, reliable extraction
              // and one-click continuation ("Lưu & Tiếp tục trang 7–12"). Admin can still edit freely.
              const suggestedEnd = pageCount > 10 ? 6 : pageCount;
              setQueuedFiles((prev) =>
                prev.map((f) =>
                  f.id === pdfItem.id
                    ? { ...f, pageCount, pageStart: 1, pageEnd: suggestedEnd }
                    : f
                )
              );
            })
            .catch(() => {
              // Page count will still be determined during extraction
            });
        });
    }

    if (rejectedNames.length > 0) {
      setErrorMsg(
        `Đã bỏ qua tệp chưa hỗ trợ (${rejectedNames.join(', ')}). Chỉ hỗ trợ Ảnh (JPG/PNG/WebP), PDF (.pdf), Word (.docx), TXT và JSON.`
      );
    }
  };

  const updatePdfRange = (id: string, field: 'pageStart' | 'pageEnd', rawVal: string) => {
    const num = Math.max(1, Math.floor(Number(rawVal) || 1));
    setQueuedFiles((prev) =>
      prev.map((qf) => {
        if (qf.id !== id) return qf;
        const maxP = qf.pageCount || 9999;
        const clamped = Math.max(1, Math.min(maxP, num));
        if (field === 'pageStart') {
          return {
            ...qf,
            pageStart: clamped,
            pageEnd: Math.max(clamped, qf.pageEnd || maxP),
          };
        }
        return {
          ...qf,
          pageStart: Math.min(qf.pageStart || 1, clamped),
          pageEnd: clamped,
        };
      })
    );
  };

  const removeQueuedFile = (id: string) => {
    setQueuedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((f) => f.id !== id);
    });
  };

  const clearQueuedFiles = () => {
    queuedFiles.forEach((qf) => {
      if (qf.previewUrl) URL.revokeObjectURL(qf.previewUrl);
    });
    setQueuedFiles([]);
    setLastProcessedPages({});
    setSummaryNote(null);
    setErrorMsg(null);
  };

  const handleCloseModal = () => {
    if (extracting || saving) return;
    onClose();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (extracting || saving) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendFiles(e.dataTransfer.files);
    }
  };

  const handleModalPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    if (extracting || saving || pasteTargetTempId) return;
    const imageFiles = extractImageFilesFromClipboardData(e.clipboardData);
    if (imageFiles.length === 0) return;
    e.preventDefault();
    appendFiles(imageFiles);
  };

  const handlePasteImageForQuestion = async (tempId: string) => {
    const { file, blocked } = await readImageFileFromNavigatorClipboard();
    if (file) {
      setPasteTargetTempId(null);
      await handleReplaceQuestionImage(tempId, file);
      return;
    }
    if (blocked) {
      setPasteTargetTempId(tempId);
      setErrorMsg(null);
      return;
    }
    setPasteTargetTempId(tempId);
    setErrorMsg(
      'Bộ nhớ tạm hiện chưa có ảnh. Hãy copy ảnh rồi nhấn Ctrl+V (hoặc Cmd+V) để dán vào câu đang chọn.'
    );
  };

  const buildSourceBatchLabel = (): string => {
    if (queuedFiles.length === 1) {
      const qf = queuedFiles[0];
      if (qf.kind === 'pdf' && qf.pageCount && (qf.pageStart !== 1 || qf.pageEnd !== qf.pageCount)) {
        return `${qf.file.name} (Trang ${qf.pageStart || 1}–${qf.pageEnd || qf.pageCount})`;
      }
      return qf.file.name;
    }
    if (queuedFiles.length > 1) {
      return `${queuedFiles[0].file.name} (+${queuedFiles.length - 1} tệp)`;
    }
    return 'Nhập câu hỏi tự động';
  };

  const advancePdfToNextRange = (info: NonNullable<typeof remainingPdfInfo>) => {
    setQueuedFiles((prev) =>
      prev.map((qf) =>
        qf.id === info.fileId
          ? { ...qf, pageStart: info.nextStart, pageEnd: info.nextEnd }
          : qf
      )
    );
    setParsedQuestions([]);
    setSummaryNote(
      `Đã chuyển sang đợt tiếp theo: Trang ${info.nextStart}–${info.nextEnd} / ${info.totalPages} (${info.fileName}). Bấm "Nhận diện tự động" để tiếp tục!`
    );
    setErrorMsg(null);
  };

  const handleStartAIExtract = async () => {
    if (queuedFiles.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 tệp PDF, Word (.docx) hoặc hình ảnh.');
      return;
    }

    stopRequestedRef.current = false;
    setExtracting(true);
    setErrorMsg(null);
    setSummaryNote(null);
    setProgressInfo({
      statusText: 'Đang chuẩn bị dữ liệu tệp...',
      completedBatches: 0,
      totalBatches: 1,
      extractedSoFar: 0,
      duplicateCountSoFar: 0,
      extractedImagesSoFar: 0,
    });

    try {
      const result = await extractQuestionsFromFilesWithAI(
        queuedFiles,
        {
          defaultUnitId: defaultUnit,
          autoClassifyUnit,
          defaultSourceType: defaultSource,
          extractImages,
          existingFingerprints: existingBankFingerprints,
          shouldStop: () => stopRequestedRef.current,
        },
        (info) => setProgressInfo(info)
      );

      setLastProcessedPages(result.lastProcessedPageByFile);

      if (result.combinedExtractedText) {
        setManualRawText(result.combinedExtractedText);
      }

      if (result.questions.length === 0) {
        setParsedQuestions([]);
        setErrorMsg(
          'Hệ thống không tìm thấy câu hỏi tiếng Anh nào trong các tệp/trang đã chọn. Hãy kiểm tra ảnh có bị mờ/cắt chữ không hoặc chọn lại phạm vi trang.'
        );
        return;
      }

      if (autoSaveAfterExtract) {
        const toSave = result.questions.filter((q) => q.selected);
        if (toSave.length === 0) {
          setParsedQuestions(result.questions);
          setSummaryNote(result.summaryNote);
          setErrorMsg(
            'Tất cả câu hỏi trong đợt này đều đã tồn tại trong Ngân hàng nên hệ thống tự động bỏ qua để không trùng.'
          );
          return;
        }
        setProgressInfo({
          statusText: `Đang cập nhật ${toSave.length} câu hỏi mới vào Ngân hàng hệ thống...`,
          completedBatches: 1,
          totalBatches: 1,
          extractedSoFar: toSave.length,
          duplicateCountSoFar: result.duplicateInBankCount,
          extractedImagesSoFar: result.extractedImageCount,
        });
        const savedCount = await onImportBatch(toSave, buildSourceBatchLabel());
        const dupMsg =
          result.duplicateInBankCount > 0
            ? ` (đã tự bỏ qua ${result.duplicateInBankCount} câu trùng)`
            : '';
        const imgMsg =
          result.extractedImageCount > 0
            ? ` kèm ${result.extractedImageCount} hình minh họa`
            : '';
        onSuccessToast(
          `AI đã nhận diện và tự động cập nhật ${savedCount} câu hỏi mới${imgMsg}${dupMsg}!`
        );

        // If PDF still has remaining pages, keep modal open and advance automatically to next range!
        const firstRemainingPdf = queuedFiles.find(
          (qf) =>
            qf.kind === 'pdf' &&
            qf.pageCount &&
            (result.lastProcessedPageByFile[qf.id] ?? qf.pageEnd ?? qf.pageCount) < qf.pageCount
        );
        if (firstRemainingPdf && firstRemainingPdf.pageCount) {
          const doneUpTo =
            result.lastProcessedPageByFile[firstRemainingPdf.id] ??
            firstRemainingPdf.pageEnd ??
            firstRemainingPdf.pageCount;
          const span = Math.max(
            4,
            (firstRemainingPdf.pageEnd || doneUpTo) - (firstRemainingPdf.pageStart || 1) + 1
          );
          const nextStart = doneUpTo + 1;
          const nextEnd = Math.min(firstRemainingPdf.pageCount, nextStart + span - 1);
          advancePdfToNextRange({
            fileId: firstRemainingPdf.id,
            fileName: firstRemainingPdf.file.name,
            totalPages: firstRemainingPdf.pageCount,
            nextStart,
            nextEnd,
          });
          return;
        }

        clearQueuedFiles();
        setParsedQuestions([]);
        setManualRawText('');
        onClose();
        return;
      }

      setParsedQuestions(result.questions);
      setSummaryNote(result.summaryNote);
      setTimeout(() => {
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể nhận diện câu hỏi từ tệp đã chọn.'
      );
    } finally {
      setExtracting(false);
      setProgressInfo(null);
      stopRequestedRef.current = false;
    }
  };

  const handleManualReparse = () => {
    setErrorMsg(null);
    if (!manualRawText.trim()) {
      setErrorMsg('Vui lòng dán nội dung câu hỏi vào ô văn bản trước khi phân tích.');
      return;
    }
    try {
      const trimmed = manualRawText.trim();
      const kind = trimmed.startsWith('{') || trimmed.startsWith('[') ? 'json' : 'txt';
      const rawParsed = parseQuestionsFromText(trimmed, kind, defaultUnit, defaultSource);
      let dupCount = 0;
      const parsed = rawParsed.map((item) => {
        const fp = buildQuestionFingerprint(item);
        const dupInBank = Boolean(fp && existingBankFingerprints.has(fp));
        if (dupInBank) dupCount += 1;
        return {
          ...item,
          selected: !dupInBank,
          isDuplicateInBank: dupInBank,
          duplicateReasonVi: dupInBank
            ? 'Đã có câu hỏi tương tự trong Ngân hàng (tự động bỏ chọn để không trùng).'
            : undefined,
        };
      });
      setParsedQuestions(parsed);
      if (parsed.length === 0) {
        setErrorMsg(
          'Chưa tách được câu hỏi nào từ văn bản mẫu. Admin có thể tải Template Word (.docx) hoặc dùng nút Nhận diện tự động bằng AI.'
        );
      } else {
        setSummaryNote(
          `Đã tách ${parsed.length} câu hỏi từ văn bản mẫu${
            dupCount > 0 ? ` (tự động bỏ chọn ${dupCount} câu đã có trong Ngân hàng)` : ''
          }.`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi phân tích văn bản.');
    }
  };

  const handleConfirmBatchImport = async (continueNextPdfRange = false) => {
    const selectedCountNow = parsedQuestions.filter((p) => p.selected).length;
    if (selectedCountNow === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 câu hỏi mới để cập nhật vào Ngân hàng.');
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const savedCount = await onImportBatch(parsedQuestions, buildSourceBatchLabel());
      onSuccessToast(`Đã cập nhật thành công ${savedCount} câu hỏi vào Ngân hàng hệ thống!`);

      if (continueNextPdfRange && remainingPdfInfo) {
        advancePdfToNextRange(remainingPdfInfo);
        return;
      }

      clearQueuedFiles();
      setParsedQuestions([]);
      setManualRawText('');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lỗi khi lưu lên cơ sở dữ liệu.');
    } finally {
      setSaving(false);
    }
  };

  const updateQuestionItem = (
    tempId: string,
    updater: (q: ParsedImportQuestion) => ParsedImportQuestion
  ) => {
    setParsedQuestions((prev) =>
      prev.map((item) => (item.tempId === tempId ? updater(item) : item))
    );
  };

  const handleReplaceQuestionImage = async (tempId: string, file: File) => {
    try {
      const compactUrl = await compressStandaloneImageToDataUrl(file);
      if (!compactUrl) {
        setErrorMsg('Ảnh thay thế quá lớn hoặc không hợp lệ.');
        return;
      }
      updateQuestionItem(tempId, (q) => ({
        ...q,
        imageAssets: [compactUrl],
      }));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể xử lý ảnh đã chọn.');
    }
  };

  const handleChangeQuestionType = (tempId: string, nextType: QuestionType) => {
    updateQuestionItem(tempId, (item) => {
      const updated: ParsedImportQuestion = { ...item, questionType: nextType };
      if (nextType === 'TrueFalse') {
        updated.options = [
          { id: 'true', label: 'T', text: 'True (Đúng)' },
          { id: 'false', label: 'F', text: 'False (Sai)' },
        ];
        updated.correctOptionIds = ['true'];
        updated.acceptedAnswers = undefined;
      } else if (nextType === 'MultipleChoice' || nextType === 'ReadingComprehension') {
        if (!updated.options || updated.options.length < 2) {
          updated.options = [
            { id: 'a', label: 'A', text: '' },
            { id: 'b', label: 'B', text: '' },
            { id: 'c', label: 'C', text: '' },
            { id: 'd', label: 'D', text: '' },
          ];
        }
        if (!updated.correctOptionIds || updated.correctOptionIds.length === 0) {
          updated.correctOptionIds = [updated.options[0].id];
        }
      } else {
        updated.options = undefined;
        updated.correctOptionIds = undefined;
        if (!updated.acceptedAnswers) updated.acceptedAnswers = [];
      }
      return updated;
    });
  };

  const selectedCount = parsedQuestions.filter((p) => p.selected).length;
  const duplicateCount = parsedQuestions.filter((p) => p.isDuplicateInBank).length;
  const withImageCount = parsedQuestions.filter((p) => Boolean(p.imageAssets?.[0])).length;
  const visibleQuestions = hideDuplicates
    ? parsedQuestions.filter((p) => !p.isDuplicateInBank)
    : parsedQuestions;
  const imageCount = queuedFiles.filter((f) => f.kind === 'image').length;
  const docCount = queuedFiles.length - imageCount;
  const progressPercent =
    progressInfo && progressInfo.totalBatches > 0
      ? Math.min(100, Math.round((progressInfo.completedBatches / progressInfo.totalBatches) * 100))
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Nhập câu hỏi thông minh từ PDF, Word và Hình ảnh"
      onPaste={handleModalPaste}
    >
      <div className="w-full max-w-5xl bg-white rounded-3xl border-2 border-slate-200 shadow-2xl p-5 sm:p-6 space-y-5 my-auto max-h-[93vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0369A1] uppercase tracking-wide mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Nhận diện AI đa đợt · Không giới hạn trang · Trích xuất kèm hình ảnh
            </div>
            <h3 className="text-lg sm:text-xl font-display font-extrabold text-slate-900">
              Tải lên PDF, Word (.docx) hoặc Nhiều Hình Ảnh cùng lúc
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
              File PDF dài tự động chia nhỏ mỗi 2 trang/đợt (không bị cắt ở 40 câu), tự đối chiếu chống trùng với Ngân hàng hiện có và tự cắt hình ảnh minh họa gắn vào đúng từng câu hỏi.
            </p>
          </div>
          <button
            type="button"
            disabled={extracting || saving}
            onClick={handleCloseModal}
            className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
            aria-label="Đóng cửa sổ nhập tệp"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Settings Bar */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/90 p-3.5 sm:p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                {autoClassifyUnit ? 'Unit dự phòng (khi đề không rõ Unit)' : 'Gán tất cả vào Unit'}
              </label>
              <select
                value={defaultUnit}
                disabled={extracting || saving}
                onChange={(e) => setDefaultUnit(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
              >
                {ALL_UNIT_IDS.map((u) => (
                  <option key={u} value={u}>
                    {u === 'review' ? 'Review / Tổng hợp HK1' : u.replace('unit-', 'Unit ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-700 mb-1">
                Cập nhật vào Ngân hàng
              </label>
              <select
                value={defaultSource}
                disabled={extracting || saving}
                onChange={(e) => setDefaultSource(e.target.value as SourceType)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 bg-white"
              >
                <option value="EXTENDED_PRACTICE">Luyện Đề Mở Rộng SGK</option>
                <option value="OFFICIAL_OUTLINE">Đề Cương HK1</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => void exportWordTemplateDocx()}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#0284C7]" />
                Tải mẫu Word (.docx)
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-slate-200/80">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={autoClassifyUnit}
                disabled={extracting || saving}
                onChange={(e) => setAutoClassifyUnit(e.target.checked)}
                className="w-4 h-4 accent-[#0284C7]"
              />
              Tự phân loại Unit 1–10
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-800 cursor-pointer">
              <input
                type="checkbox"
                checked={extractImages}
                disabled={extracting || saving}
                onChange={(e) => setExtractImages(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
              Trích xuất kèm hình ảnh minh họa trong câu hỏi
            </label>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-emerald-800 cursor-pointer">
              <input
                type="checkbox"
                checked={autoSaveAfterExtract}
                disabled={extracting || saving}
                onChange={(e) => setAutoSaveAfterExtract(e.target.checked)}
                className="w-4 h-4 accent-emerald-600"
              />
              Tự động lưu vào Ngân hàng sau khi nhận diện
            </label>
          </div>
        </div>

        {/* Multi-file Drag & Drop Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!extracting && !saving) setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragActive(false);
          }}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-5 transition-colors ${
            dragActive
              ? 'border-[#0284C7] bg-sky-100/70'
              : 'border-sky-300 bg-sky-50/45 hover:bg-sky-50/70'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.docx,.txt,.json,image/*"
            onChange={(e) => {
              if (e.target.files) appendFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 text-center sm:text-left">
              <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white border border-sky-200 text-[#0284C7] items-center justify-center shrink-0 shadow-xs">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-extrabold text-slate-900">
                  Kéo thả hoặc chọn nhiều tệp PDF, Word (.docx), Hình ảnh (JPG/PNG/WebP)
                </div>
                <p className="text-xs font-semibold text-slate-600">
                  Có thể chọn phạm vi trang cho file PDF dài để nhập theo từng đợt, hoặc để mặc định toàn bộ trang để AI tự chia nhỏ và đọc hết 100% không trùng lặp. Hỗ trợ dán ảnh <kbd className="px-1.5 py-0.5 rounded bg-white border border-slate-300 text-[11px]">Ctrl+V</kbd>.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={extracting || saving}
              onClick={() => fileInputRef.current?.click()}
              className="btn-3d btn-3d-sky px-4 py-2.5 text-sm whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {queuedFiles.length > 0 ? 'Thêm ảnh / tệp' : 'Chọn PDF / Word / Ảnh'}
            </button>
          </div>

          {/* Queued Files Gallery */}
          {queuedFiles.length > 0 && (
            <div className="mt-4 pt-4 border-t border-sky-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-700">
                <span>
                  Đã chọn {queuedFiles.length} tệp
                  {imageCount > 0 && ` · ${imageCount} hình ảnh`}
                  {docCount > 0 && ` · ${docCount} tài liệu`}
                </span>
                <button
                  type="button"
                  disabled={extracting || saving}
                  onClick={clearQueuedFiles}
                  className="text-rose-700 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa tất cả tệp
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {queuedFiles.map((qf, idx) => (
                  <div
                    key={qf.id}
                    className="group relative rounded-xl bg-white border border-slate-200 overflow-hidden shadow-2xs flex flex-col"
                  >
                    <button
                      type="button"
                      disabled={extracting || saving}
                      onClick={() => removeQueuedFile(qf.id)}
                      className="absolute top-1.5 right-1.5 z-10 w-6 h-6 rounded-lg bg-slate-900/75 hover:bg-rose-600 text-white flex items-center justify-center cursor-pointer transition-colors disabled:opacity-40"
                      aria-label={`Xóa tệp ${qf.file.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-slate-900/75 text-white text-[10px] font-extrabold">
                      #{idx + 1}
                    </span>

                    {qf.kind === 'image' && qf.previewUrl ? (
                      <div className="h-24 w-full bg-slate-100 overflow-hidden flex items-center justify-center">
                        <img
                          src={qf.previewUrl}
                          alt={qf.file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div
                        className={`h-20 w-full flex flex-col items-center justify-center gap-1 ${
                          qf.kind === 'pdf'
                            ? 'bg-rose-50 text-rose-700'
                            : qf.kind === 'docx'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {qf.kind === 'json' ? (
                          <FileCode2 className="w-6 h-6" />
                        ) : (
                          <FileText className="w-6 h-6" />
                        )}
                        <span className="text-[11px] font-extrabold uppercase tracking-wider">
                          {qf.kind === 'docx'
                            ? 'WORD'
                            : qf.kind === 'pdf' && qf.pageCount
                              ? `PDF · ${qf.pageCount} TRANG`
                              : qf.kind.toUpperCase()}
                        </span>
                      </div>
                    )}

                    <div className="p-2 bg-white border-t border-slate-100 space-y-1.5">
                      <div
                        className="text-[11px] font-bold text-slate-800 truncate"
                        title={qf.file.name}
                      >
                        {qf.file.name}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1">
                          {qf.kind === 'image' && <ImageIcon className="w-3 h-3 shrink-0" />}
                          {qf.sizeLabel}
                        </span>
                        {qf.kind === 'pdf' && qf.pageCount && qf.pageCount > 1 && (
                          <span className="text-rose-700 font-bold">
                            ~
                            {Math.ceil(
                              ((qf.pageEnd || qf.pageCount) - (qf.pageStart || 1) + 1) /
                                (extractImages ? 1 : 2)
                            )}{' '}
                            đợt AI
                          </span>
                        )}
                      </div>

                      {/* PDF Page Range Selector for Round 1 / Round 2 imports */}
                      {qf.kind === 'pdf' && qf.pageCount && qf.pageCount > 1 && (
                        <div className="pt-1 border-t border-slate-100 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                          <span className="shrink-0">Trang</span>
                          <input
                            type="number"
                            min={1}
                            max={qf.pageCount}
                            disabled={extracting || saving}
                            value={qf.pageStart || 1}
                            onChange={(e) => updatePdfRange(qf.id, 'pageStart', e.target.value)}
                            className="w-12 px-1.5 py-0.5 rounded-md border border-slate-300 text-center text-xs font-extrabold text-slate-900"
                            aria-label="Trang bắt đầu"
                          />
                          <span>–</span>
                          <input
                            type="number"
                            min={1}
                            max={qf.pageCount}
                            disabled={extracting || saving}
                            value={qf.pageEnd || qf.pageCount}
                            onChange={(e) => updatePdfRange(qf.id, 'pageEnd', e.target.value)}
                            className="w-12 px-1.5 py-0.5 rounded-md border border-slate-300 text-center text-xs font-extrabold text-slate-900"
                            aria-label="Trang kết thúc"
                          />
                          <span className="text-slate-400">/{qf.pageCount}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Primary AI Extract Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs font-semibold text-slate-600">
                  Đề dài sẽ tự chia đợt 2 trang/lần &amp; tự lọc câu trùng với Ngân hàng ({existingQuestions.length} câu hiện có).
                </p>
                <button
                  type="button"
                  disabled={extracting || saving || queuedFiles.length === 0}
                  onClick={() => void handleStartAIExtract()}
                  className="btn-3d btn-3d-green px-5 py-2.5 text-sm whitespace-nowrap disabled:opacity-50"
                >
                  {extracting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {extracting
                    ? 'AI đang nhận diện...'
                    : autoSaveAfterExtract
                      ? `Nhận diện & Tự lưu (${queuedFiles.length} tệp)`
                      : `Nhận diện tự động (${queuedFiles.length} tệp)`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Multi-Batch Progress Panel with Pause/Keep Button */}
        {extracting && progressInfo && (
          <div
            role="status"
            className="p-4 rounded-2xl bg-sky-50 border-2 border-sky-300 text-sky-950 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <Loader2 className="w-5 h-5 text-[#0284C7] animate-spin shrink-0" />
                <div className="text-sm font-extrabold truncate">{progressInfo.statusText}</div>
              </div>
              {progressInfo.totalBatches > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    stopRequestedRef.current = true;
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-sky-300 hover:bg-rose-50 hover:border-rose-300 text-xs font-extrabold text-slate-800 hover:text-rose-800 inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Dừng &amp; giữ kết quả đã đọc
                </button>
              )}
            </div>

            <div className="w-full h-2.5 rounded-full bg-sky-200/80 overflow-hidden">
              <div
                className="h-full bg-[#0284C7] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-sky-900">
              <span>
                Tiến độ đợt: {progressInfo.completedBatches}/{progressInfo.totalBatches}
              </span>
              <span>Đã đọc: {progressInfo.extractedSoFar} câu</span>
              {progressInfo.extractedImagesSoFar > 0 && (
                <span>Hình minh họa: {progressInfo.extractedImagesSoFar} ảnh</span>
              )}
              {progressInfo.duplicateCountSoFar > 0 && (
                <span className="text-amber-800">
                  Trùng Ngân hàng (tự bỏ qua): {progressInfo.duplicateCountSoFar}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Summary Success Banner */}
        {!extracting && summaryNote && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-sm font-bold flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{summaryNote}</span>
            </div>
            {remainingPdfInfo && parsedQuestions.length === 0 && (
              <button
                type="button"
                onClick={() => void handleStartAIExtract()}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Nhận diện ngay Trang {remainingPdfInfo.nextStart}–{remainingPdfInfo.nextEnd}
              </button>
            )}
          </div>
        )}

        {/* Error Callout */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-sm font-bold text-rose-900 flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Collapsible Manual Paste / Template Fallback */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
          <button
            type="button"
            onClick={() => setManualPasteOpen((prev) => !prev)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-slate-700 hover:bg-slate-100/80 cursor-pointer transition-colors"
          >
            <span>Hoặc dán văn bản theo Template chuẩn (phân tích nhanh không dùng AI)</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${
                manualPasteOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {manualPasteOpen && (
            <div className="p-3.5 pt-1 space-y-2 border-t border-slate-200/80">
              <textarea
                rows={4}
                value={manualRawText}
                onChange={(e) => setManualRawText(e.target.value)}
                placeholder="Dán văn bản câu hỏi soạn theo mẫu Word/TXT hoặc JSON..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-800"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleManualReparse}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-extrabold cursor-pointer"
                >
                  Phân tích văn bản mẫu
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Editable Extracted Questions Preview */}
        {parsedQuestions.length > 0 && (
          <div ref={previewRef} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-extrabold text-slate-900">
                  Xem trước ({selectedCount}/{parsedQuestions.length} câu được chọn)
                </span>
                {withImageCount > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-xs font-extrabold inline-flex items-center gap-1">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {withImageCount} câu có hình
                  </span>
                )}
                {duplicateCount > 0 && (
                  <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold inline-flex items-center gap-1">
                    <CopyCheck className="w-3.5 h-3.5" />
                    {duplicateCount} câu trùng Ngân hàng
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
                {duplicateCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setHideDuplicates((prev) => !prev)}
                      className="text-amber-800 hover:underline cursor-pointer"
                    >
                      {hideDuplicates ? `Hiện cả ${duplicateCount} câu trùng` : 'Ẩn câu trùng'}
                    </button>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setParsedQuestions((prev) =>
                          prev.map((p) => ({ ...p, selected: !p.isDuplicateInBank }))
                        )
                      }
                      className="text-emerald-700 hover:underline cursor-pointer"
                    >
                      Chỉ chọn câu mới
                    </button>
                    <span className="text-slate-300">·</span>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setParsedQuestions((prev) => prev.map((p) => ({ ...p, selected: true })))
                  }
                  className="text-[#0369A1] hover:underline cursor-pointer"
                >
                  Chọn tất cả
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() =>
                    setParsedQuestions((prev) => prev.map((p) => ({ ...p, selected: false })))
                  }
                  className="text-slate-600 hover:underline cursor-pointer"
                >
                  Bỏ chọn tất cả
                </button>
              </div>
            </div>

            <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
              {visibleQuestions.map((item, idx) => (
                <div
                  key={item.tempId}
                  className={`p-3.5 sm:p-4 rounded-2xl border-2 space-y-2.5 transition-opacity ${
                    item.isDuplicateInBank
                      ? item.selected
                        ? 'bg-amber-50/60 border-amber-400'
                        : 'bg-amber-50/30 border-amber-200 opacity-70'
                      : item.selected
                        ? 'bg-emerald-50/35 border-emerald-300'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                  }`}
                >
                  {/* Card Top Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={(e) =>
                            updateQuestionItem(item.tempId, (q) => ({
                              ...q,
                              selected: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-emerald-600"
                        />
                        Câu #{idx + 1}
                      </label>

                      {item.isDuplicateInBank && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-950 text-[11px] font-extrabold">
                          Đã có trong Ngân hàng (tự bỏ qua)
                        </span>
                      )}

                      {item.sourceFileName && (
                        <span
                          className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-600 max-w-[220px] truncate"
                          title={item.sourceFileName}
                        >
                          {item.sourceFileName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={item.unitId}
                        onChange={(e) =>
                          updateQuestionItem(item.tempId, (q) => ({
                            ...q,
                            unitId: e.target.value,
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-800"
                        aria-label={`Chọn Unit câu ${idx + 1}`}
                      >
                        {ALL_UNIT_IDS.map((u) => (
                          <option key={u} value={u}>
                            {u === 'review' ? 'Review' : u.replace('unit-', 'Unit ')}
                          </option>
                        ))}
                      </select>

                      <select
                        value={item.questionType}
                        onChange={(e) =>
                          handleChangeQuestionType(item.tempId, e.target.value as QuestionType)
                        }
                        className="px-2 py-1 rounded-lg border border-sky-200 bg-sky-50 text-[#0369A1] text-xs font-extrabold"
                        aria-label={`Chọn dạng câu hỏi ${idx + 1}`}
                      >
                        {IMPORT_QUESTION_TYPES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={item.difficulty}
                        onChange={(e) =>
                          updateQuestionItem(item.tempId, (q) => ({
                            ...q,
                            difficulty: Number(e.target.value) as DifficultyLevel,
                          }))
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-700"
                        aria-label={`Chọn độ khó câu ${idx + 1}`}
                      >
                        <option value={1}>Dễ</option>
                        <option value={2}>Vừa</option>
                        <option value={3}>Khó</option>
                      </select>
                    </div>
                  </div>

                  {/* Extracted Question Illustration Row */}
                  {item.imageAssets?.[0] ? (
                    <div
                      onPaste={(e) => {
                        const imgs = extractImageFilesFromClipboardData(e.clipboardData);
                        if (imgs.length > 0) {
                          e.preventDefault();
                          e.stopPropagation();
                          setPasteTargetTempId(null);
                          void handleReplaceQuestionImage(item.tempId, imgs[0]);
                        }
                      }}
                      className={`flex flex-wrap items-center gap-3 p-2.5 rounded-xl bg-white border ${
                        pasteTargetTempId === item.tempId
                          ? 'border-[#0284C7] ring-2 ring-[#0284C7]/30'
                          : 'border-indigo-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setZoomedImageUrl(item.imageAssets![0])}
                        className="relative group w-28 h-20 rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0 cursor-pointer"
                        title="Bấm để phóng to hình minh họa"
                      >
                        <img
                          src={item.imageAssets[0]}
                          alt={`Hình minh họa câu ${idx + 1}`}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 flex items-center justify-center transition-colors">
                          <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </span>
                      </button>
                      <div className="space-y-1.5 min-w-0">
                        <div className="text-xs font-extrabold text-indigo-900 inline-flex items-center gap-1">
                          <ImageIcon className="w-3.5 h-3.5" />
                          {pasteTargetTempId === item.tempId
                            ? 'Đang chờ dán ảnh mới — nhấn Ctrl+V ngay bây giờ!'
                            : 'Đã đính kèm hình minh họa câu hỏi'}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handlePasteImageForQuestion(item.tempId)}
                            className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1"
                          >
                            <ClipboardPaste className="w-3.5 h-3.5" />
                            Dán ảnh (Ctrl+V)
                          </button>
                          <label className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1">
                            <ImagePlus className="w-3.5 h-3.5" />
                            Thay ảnh
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) void handleReplaceQuestionImage(item.tempId, f);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestionItem(item.tempId, (q) => ({
                                ...q,
                                imageAssets: undefined,
                              }))
                            }
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-extrabold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Gỡ ảnh
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex flex-wrap items-center justify-end gap-3 ${
                        pasteTargetTempId === item.tempId
                          ? 'p-2 rounded-xl bg-sky-50 border border-[#0284C7]'
                          : ''
                      }`}
                    >
                      {pasteTargetTempId === item.tempId && (
                        <span className="text-[11px] font-extrabold text-[#0369A1] mr-auto">
                          Đang chờ dán ảnh cho câu #{idx + 1} — nhấn Ctrl+V ngay bây giờ!
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void handlePasteImageForQuestion(item.tempId)}
                        className="text-[11px] font-extrabold text-[#0369A1] hover:text-[#0284C7] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ClipboardPaste className="w-3.5 h-3.5" />
                        Dán ảnh (Ctrl+V)
                      </button>
                      <label className="text-[11px] font-bold text-slate-500 hover:text-[#0369A1] inline-flex items-center gap-1 cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5" />
                        Chọn tệp ảnh
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleReplaceQuestionImage(item.tempId, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                  )}

                  {/* Editable Question Text */}
                  <input
                    type="text"
                    value={item.questionText}
                    onChange={(e) =>
                      updateQuestionItem(item.tempId, (q) => ({
                        ...q,
                        questionText: e.target.value,
                      }))
                    }
                    placeholder="Nội dung câu hỏi..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-sm font-bold text-slate-900"
                  />

                  {/* Editable Options for MCQ / Reading / TrueFalse */}
                  {item.options && item.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {item.options.map((opt: QuestionOption, optIdx: number) => {
                        const isCorrect = item.correctOptionIds?.includes(opt.id);
                        return (
                          <div
                            key={opt.id}
                            className={`flex items-center gap-1.5 p-1.5 rounded-xl border ${
                              isCorrect
                                ? 'bg-emerald-50 border-emerald-400'
                                : 'bg-white border-slate-200'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                updateQuestionItem(item.tempId, (q) => ({
                                  ...q,
                                  correctOptionIds: [opt.id],
                                }))
                              }
                              title="Bấm để đặt làm đáp án đúng"
                              className={`w-7 h-7 rounded-lg text-xs font-extrabold shrink-0 cursor-pointer transition-colors ${
                                isCorrect
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              }`}
                            >
                              {opt.label || String.fromCharCode(65 + optIdx)}
                            </button>
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) =>
                                updateQuestionItem(item.tempId, (q) => ({
                                  ...q,
                                  options: (q.options || []).map((o) =>
                                    o.id === opt.id ? { ...o, text: e.target.value } : o
                                  ),
                                }))
                              }
                              className="w-full px-2 py-1 text-xs font-semibold text-slate-900 bg-transparent focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Editable Accepted Answers for FillBlank / WordReorder / LetterReorder / Translation */}
                  {(!item.options || item.options.length === 0) && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                      <span className="text-xs font-extrabold text-emerald-800 shrink-0">
                        Đáp án chuẩn:
                      </span>
                      <input
                        type="text"
                        value={(item.acceptedAnswers || []).join(' | ')}
                        onChange={(e) => {
                          const answers = e.target.value
                            .split('|')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          updateQuestionItem(item.tempId, (q) => ({
                            ...q,
                            acceptedAnswers: answers,
                          }));
                        }}
                        placeholder="Nhập đáp án đúng (nhiều đáp án ngăn cách bằng |)"
                        className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-emerald-300 text-xs font-bold text-emerald-950"
                      />
                    </div>
                  )}

                  {/* Editable Vietnamese Explanation */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 shrink-0">
                      Giải thích:
                    </span>
                    <input
                      type="text"
                      value={item.explanationVi}
                      onChange={(e) =>
                        updateQuestionItem(item.tempId, (q) => ({
                          ...q,
                          explanationVi: e.target.value,
                        }))
                      }
                      placeholder="Giải thích ngắn gọn bằng tiếng Việt cho học sinh..."
                      className="w-full px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700"
                    />
                  </div>

                  {item.warningVi && (
                    <div className="text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{item.warningVi}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
          <div className="text-xs font-semibold text-slate-500">
            {parsedQuestions.length > 0
              ? 'Bấm chữ cái A/B/C/D để đổi đáp án đúng. Câu trùng Ngân hàng đã tự động bỏ chọn.'
              : 'Chọn tệp ở trên rồi bấm "Nhận diện tự động" để AI trích xuất toàn bộ câu hỏi và hình ảnh.'}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={extracting || saving}
              onClick={handleCloseModal}
              className="btn-3d btn-3d-surface px-4 py-2 text-sm disabled:opacity-40"
            >
              Đóng
            </button>

            {remainingPdfInfo && selectedCount > 0 && (
              <button
                type="button"
                disabled={saving || extracting}
                onClick={() => void handleConfirmBatchImport(true)}
                className="btn-3d btn-3d-sky px-4 py-2 text-sm disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
                Lưu {selectedCount} câu &amp; Tiếp tục trang {remainingPdfInfo.nextStart}–
                {remainingPdfInfo.nextEnd}
              </button>
            )}

            <button
              type="button"
              disabled={saving || extracting || selectedCount === 0}
              onClick={() => void handleConfirmBatchImport(false)}
              className="btn-3d btn-3d-green px-5 py-2 text-sm disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving
                ? 'Đang cập nhật Ngân hàng...'
                : `Cập nhật ${selectedCount} câu vào Ngân hàng`}
            </button>
          </div>
        </div>
      </div>

      {/* Lightbox Zoom for Extracted Question Illustration */}
      {zoomedImageUrl && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/80 flex items-center justify-center p-4"
          onClick={() => setZoomedImageUrl(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-3xl p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomedImageUrl(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={zoomedImageUrl}
              alt="Xem lớn hình minh họa câu hỏi"
              className="w-full max-h-[75vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};
