import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Download,
  Globe,
  Headphones,
  Loader2,
  Printer,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { GradeLevel, QuestionItem } from '../types/curriculum';
import { soundService } from '../services/soundService';
import {
  A4_PAGE_HEIGHT_PX,
  A4_PAGE_WIDTH_PX,
  buildWorksheetScopedCss,
  exportWorksheetToPdf,
  isListeningQuestion,
  isPrivatePreviewOrigin,
  normalizePublicOrigin,
  organizeWorksheetSections,
  paginateWorksheetForA4,
  printWorksheetCleanly,
  PUBLIC_LISTENING_ORIGIN_STORAGE_KEY,
  resolveListeningQrOrigin,
  type MeasuredWorksheetPage,
  type WorksheetExportOptions,
} from '../services/worksheetExportService';
import { WorksheetListeningPlayerPage } from '../pages/WorksheetListeningPlayerPage';

interface PrintableWorksheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  scopeSummary: string;
  grade: GradeLevel;
  questions: QuestionItem[];
  canReshuffle?: boolean;
  onReshuffle?: () => void;
  timeLimitMinutes?: number;
  fixedExamCode?: string;
}

export const PrintableWorksheetModal: React.FC<PrintableWorksheetModalProps> = ({
  open,
  onClose,
  title,
  scopeSummary,
  grade,
  questions,
  canReshuffle = false,
  onReshuffle,
  timeLimitMinutes,
  fixedExamCode,
}) => {
  const [includeAnswerKey, setIncludeAnswerKey] = useState(true);
  const [includeExplanations, setIncludeExplanations] = useState(false);
  const [includeStudentHeader, setIncludeStudentHeader] = useState(true);
  const [excludeListening, setExcludeListening] = useState(false);
  const [isReadingListening, setIsReadingListening] = useState(false);
  const [showListeningRoomPreview, setShowListeningRoomPreview] = useState(false);
  const [savedPublicOrigin, setSavedPublicOrigin] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.localStorage.getItem(PUBLIC_LISTENING_ORIGIN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [publicOriginDraft, setPublicOriginDraft] = useState<string>(savedPublicOrigin);
  const [isEditingPublicOrigin, setIsEditingPublicOrigin] = useState(false);
  const [examSeed, setExamSeed] = useState(1);
  const [measuredPages, setMeasuredPages] = useState<MeasuredWorksheetPage[]>([]);
  const [isPaginating, setIsPaginating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const [zoomMultiplier, setZoomMultiplier] = useState(1);
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);

  const deskViewportRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const examCode = fixedExamCode ? fixedExamCode : `${grade}0${examSeed}`;

  const isHostPrivatePreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return isPrivatePreviewOrigin(window.location.origin);
  }, []);

  const qrOriginInfo = useMemo(
    () => resolveListeningQrOrigin(savedPublicOrigin),
    [savedPublicOrigin]
  );

  const listeningCount = useMemo(
    () => questions.filter((q) => isListeningQuestion(q)).length,
    [questions]
  );

  const effectiveQuestions = useMemo(() => {
    if (!excludeListening || listeningCount === 0) return questions;
    const filtered = questions.filter((q) => !isListeningQuestion(q));
    return filtered.length > 0 ? filtered : questions;
  }, [questions, excludeListening, listeningCount]);

  const activeListeningEntries = useMemo(() => {
    if (excludeListening || listeningCount === 0) return [];
    const sections = organizeWorksheetSections(effectiveQuestions);
    const listeningSec = sections.find((s) => s.id === 'listening');
    return listeningSec
      ? listeningSec.entries.filter((e) =>
          Boolean(e.question.audioAsset?.trim() || e.question.audioScript?.trim())
        )
      : [];
  }, [effectiveQuestions, excludeListening, listeningCount]);

  const activeTtsListeningEntries = useMemo(
    () => activeListeningEntries.filter((e) => Boolean(e.question.audioScript?.trim())),
    [activeListeningEntries]
  );

  const exportOptions = useMemo<WorksheetExportOptions>(
    () => ({
      title,
      scopeSummary,
      grade,
      examCode,
      questions: effectiveQuestions,
      includeStudentHeader,
      includeAnswerKey,
      includeExplanations,
      themeMode: 'playful',
      timeLimitMinutes,
      publicListeningOrigin: savedPublicOrigin || undefined,
    }),
    [
      title,
      scopeSummary,
      grade,
      examCode,
      effectiveQuestions,
      includeStudentHeader,
      includeAnswerKey,
      includeExplanations,
      timeLimitMinutes,
      savedPublicOrigin,
    ]
  );

  const scopedCss = useMemo(() => buildWorksheetScopedCss('playful'), []);

  // Lock Escape key and print body class while modal is open
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('worksheet-print-active');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('worksheet-print-active');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  // Responsive A4 paper scaling so 794px sheet fits gracefully on mobile, tablet, and desktop
  useEffect(() => {
    if (!open) return;
    const el = deskViewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const available = Math.max(280, el.clientWidth - 40);
      const nextScale = Math.min(1.28, available / A4_PAGE_WIDTH_PX);
      setPreviewScale(nextScale);
    };

    updateScale();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [open]);

  // Stop Web Speech reading when closing modal or hiding Listening
  useEffect(() => {
    if ((!open || excludeListening) && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsReadingListening(false);
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [open, excludeListening]);

  // Exact DOM-measured A4 pagination (1:1 identical with exported PDF!)
  useEffect(() => {
    if (!open || effectiveQuestions.length === 0) {
      setMeasuredPages([]);
      return;
    }

    let cancelled = false;
    setIsPaginating(true);

    void paginateWorksheetForA4(exportOptions)
      .then((pages) => {
        if (!cancelled) {
          setMeasuredPages(pages);
        }
      })
      .catch((err) => {
        console.error('[PrintableWorksheetModal] Pagination error:', err);
      })
      .finally(() => {
        if (!cancelled) {
          setIsPaginating(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, exportOptions, effectiveQuestions.length]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 7000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  if (!open) return null;

  const handleToggleReadListening = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMessage({
        tone: 'info',
        text: 'Trình duyệt không hỗ trợ đọc tự động. Giáo viên / Phụ huynh có thể đọc theo khung Kịch bản (Tapescript) ở trang Đáp án.',
      });
      return;
    }
    if (isReadingListening) {
      window.speechSynthesis.cancel();
      setIsReadingListening(false);
      return;
    }
    if (activeTtsListeningEntries.length === 0) return;

    window.speechSynthesis.cancel();
    setIsReadingListening(true);

    activeTtsListeningEntries.forEach((entry, idx) => {
      const utter = new SpeechSynthesisUtterance(
        `Question ${entry.displayNumber}. ${entry.question.audioScript}`
      );
      utter.lang = 'en-US';
      utter.rate = 0.88;
      if (idx === activeTtsListeningEntries.length - 1) {
        utter.onend = () => setIsReadingListening(false);
        utter.onerror = () => setIsReadingListening(false);
      }
      window.speechSynthesis.speak(utter);
    });
  };

  const handleDownloadPdf = async () => {
    if (isExportingPdf || questions.length === 0) return;
    soundService.playClick();
    setIsExportingPdf(true);
    setStatusMessage(null);
    try {
      const filename = await exportWorksheetToPdf(
        exportOptions,
        measuredPages.length > 0 ? measuredPages : undefined
      );
      setStatusMessage({
        tone: 'success',
        text: `Đã tải file PDF chuẩn A4 (${filename}) gồm ${measuredPages.length || 1} trang sắc nét, không cắt dòng.`,
      });
    } catch (error) {
      console.error('[PrintableWorksheetModal] PDF export failed:', error);
      setStatusMessage({
        tone: 'error',
        text: 'Không thể tạo file PDF lúc này. Bạn hãy bấm nút "In phiếu" bên cạnh để tải bản in A4 chuẩn nhé.',
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = async () => {
    if (effectiveQuestions.length === 0) return;
    soundService.playClick();
    const result = await printWorksheetCleanly(exportOptions);
    if (result.mode === 'downloaded-html') {
      setStatusMessage({
        tone: 'info',
        text: `Đang ở chế độ xem trước nên trình duyệt chặn hộp thoại in. Đã tải sẵn bản in A4 (${result.filename}) — mở file và bấm "In phiếu / Lưu PDF".`,
      });
    } else {
      setStatusMessage({
        tone: 'success',
        text: 'Đã mở hộp thoại in chuẩn A4. Bạn có thể chọn máy in hoặc "Lưu dưới dạng PDF".',
      });
    }
  };

  const handleReshuffle = () => {
    if (!onReshuffle) return;
    soundService.playClick();
    setExamSeed((prev) => (prev >= 9 ? 1 : prev + 1));
    onReshuffle();
  };

  const handleSavePublicOrigin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = publicOriginDraft.trim();
    if (!trimmed) {
      setSavedPublicOrigin('');
      setPublicOriginDraft('');
      setIsEditingPublicOrigin(false);
      try {
        window.localStorage.removeItem(PUBLIC_LISTENING_ORIGIN_STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
      return;
    }
    const normalized = normalizePublicOrigin(trimmed);
    if (!normalized || isPrivatePreviewOrigin(normalized)) {
      setStatusMessage({
        tone: 'error',
        text: 'Vui lòng nhập đường dẫn web công khai đã xuất bản (ví dụ: https://ten-web.netlify.app), không dùng link xem trước AI Studio.',
      });
      return;
    }
    setSavedPublicOrigin(normalized);
    setPublicOriginDraft(normalized);
    setIsEditingPublicOrigin(false);
    try {
      window.localStorage.setItem(PUBLIC_LISTENING_ORIGIN_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage restrictions
    }
    setStatusMessage({
      tone: 'success',
      text: `Đã cập nhật mã QR bài Nghe trỏ thẳng về ${normalized} (học sinh quét vào ngay không cần đăng nhập).`,
    });
  };

  const totalPages = measuredPages.length;

  return (
    <div
      id="printable-worksheet-backdrop"
      className="fixed inset-0 z-[90] bg-[#CBD5E1] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="worksheet-preview-title"
    >
      <style>{scopedCss}</style>

      <div className="w-full h-full bg-[#CBD5E1] flex flex-col overflow-hidden worksheet-modal-shell">
        {/* Top Action Bar */}
        <div className="no-print bg-[#0F1E3F] text-white px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Logo Đội Chiến Binh"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-amber-300/40 shrink-0"
            />
            <div className="min-w-0">
              <h2
                id="worksheet-preview-title"
                className="font-display text-sm sm:text-base font-extrabold leading-tight truncate"
              >
                Phiếu A4 · Đội Chiến Binh
              </h2>
              <p className="text-xs text-slate-300 truncate tabular-nums">
                {effectiveQuestions.length} câu · {totalPages > 0 ? `${totalPages} trang A4` : 'Đang dàn trang A4'} · Mã đề {examCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {canReshuffle && onReshuffle && (
              <button
                type="button"
                onClick={handleReshuffle}
                disabled={isExportingPdf || isPaginating}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                title="Đổi ngẫu nhiên sang một mã đề khác từ cùng bộ lọc"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Đổi mã đề
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              disabled={isExportingPdf || questions.length === 0}
              className="px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              In phiếu
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={isExportingPdf || isPaginating || questions.length === 0}
              className="btn-3d btn-3d-gold px-4 py-2 text-xs sm:text-sm whitespace-nowrap min-h-[38px]"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang tạo PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Tải file PDF
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
              aria-label="Đóng xem trước phiếu bài tập"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Configuration Strip */}
        <div className="no-print bg-white border-b border-slate-200 px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs font-bold text-slate-700 shrink-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <button
              type="button"
              onClick={() => setIncludeStudentHeader((v) => !v)}
              className="inline-flex items-center gap-1.5 cursor-pointer hover:text-slate-950 whitespace-nowrap"
            >
              {includeStudentHeader ? (
                <CheckSquare className="w-4 h-4 text-[#0284C7]" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              Họ tên – Điểm
            </button>

            <button
              type="button"
              onClick={() => setIncludeAnswerKey((v) => !v)}
              className="inline-flex items-center gap-1.5 cursor-pointer hover:text-slate-950 whitespace-nowrap"
            >
              {includeAnswerKey ? (
                <CheckSquare className="w-4 h-4 text-emerald-600" />
              ) : (
                <Square className="w-4 h-4 text-slate-400" />
              )}
              Kèm Đáp án
            </button>

            {includeAnswerKey && (
              <button
                type="button"
                onClick={() => setIncludeExplanations((v) => !v)}
                className="inline-flex items-center gap-1.5 cursor-pointer hover:text-slate-950 whitespace-nowrap"
              >
                {includeExplanations ? (
                  <CheckSquare className="w-4 h-4 text-violet-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                Giải thích tiếng Việt
              </button>
            )}

            {listeningCount > 0 && listeningCount < questions.length && (
              <button
                type="button"
                onClick={() => setExcludeListening((v) => !v)}
                className="inline-flex items-center gap-1.5 cursor-pointer hover:text-slate-950 whitespace-nowrap"
                title="Bỏ các câu Nghe khi in phiếu giấy tự làm không cần âm thanh"
              >
                {excludeListening ? (
                  <CheckSquare className="w-4 h-4 text-amber-600" />
                ) : (
                  <Square className="w-4 h-4 text-slate-400" />
                )}
                Bỏ {listeningCount} câu Nghe
              </button>
            )}
          </div>

          {activeListeningEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    setIsReadingListening(false);
                  }
                  setShowListeningRoomPreview(true);
                }}
                className="px-3 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#0369A1] text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                title="Mở Phòng Nghe trực tuyến của phiếu bài tập này"
              >
                <Headphones className="w-3.5 h-3.5" />
                Mở Phòng Nghe ({activeListeningEntries.length} câu)
              </button>

              {activeTtsListeningEntries.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleReadListening}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                    isReadingListening
                      ? 'bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                  title="Phát giọng đọc nhanh các câu Nghe trực tiếp trên máy"
                >
                  {isReadingListening ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      Dừng đọc
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      Đọc nhanh
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Compact A4 Page Jump & Zoom Bar */}
        {measuredPages.length > 0 && (
          <div className="no-print bg-slate-100/95 border-b border-slate-200/90 px-4 sm:px-6 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              <span className="text-[11px] font-extrabold text-slate-500 mr-1 whitespace-nowrap">
                Nhảy trang:
              </span>
              {measuredPages.map((p) => (
                <button
                  key={`jump-${p.pageNumber}`}
                  type="button"
                  onClick={() => {
                    pageRefs.current[p.pageNumber]?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                    p.isAnswerPage
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-sky-300 hover:text-[#0369A1]'
                  }`}
                >
                  {p.isAnswerPage ? `Đáp án (Tr.${p.pageNumber})` : `Tr.${p.pageNumber}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setZoomMultiplier((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                disabled={zoomMultiplier <= 0.75}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:border-sky-300 disabled:opacity-40 text-slate-700 flex items-center justify-center cursor-pointer"
                title="Thu nhỏ trang xem trước"
                aria-label="Thu nhỏ trang xem trước"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoomMultiplier(1)}
                className="px-2 h-7 rounded-lg bg-white border border-slate-200 hover:border-sky-300 text-[11px] font-extrabold text-slate-700 tabular-nums cursor-pointer"
                title="Đặt lại tỉ lệ vừa khung"
              >
                {Math.round(zoomMultiplier * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoomMultiplier((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
                disabled={zoomMultiplier >= 1.25}
                className="w-7 h-7 rounded-lg bg-white border border-slate-200 hover:border-sky-300 disabled:opacity-40 text-slate-700 flex items-center justify-center cursor-pointer"
                title="Phóng to trang xem trước"
                aria-label="Phóng to trang xem trước"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Public Domain Bar for Listening QR when previewing inside login-gated AI Studio preview */}
        {activeListeningEntries.length > 0 && isHostPrivatePreview && (
          <div
            className={`no-print px-4 sm:px-5 py-2.5 border-b text-xs shrink-0 ${
              qrOriginInfo.isPrivatePreview || isEditingPublicOrigin
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            {qrOriginInfo.isPrivatePreview || isEditingPublicOrigin ? (
              <form
                onSubmit={handleSavePublicOrigin}
                className="flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="font-semibold leading-snug">
                    Đang xem trước trong AI Studio (link nội bộ sẽ yêu cầu đăng nhập Google khi quét QR). Nhập địa chỉ web công khai đã xuất bản để học sinh quét vào thẳng Phòng Nghe không cần đăng nhập:
                  </p>
                </div>
                <div className="flex items-center gap-1.5 w-full sm:w-auto">
                  <input
                    type="text"
                    value={publicOriginDraft}
                    onChange={(e) => setPublicOriginDraft(e.target.value)}
                    placeholder="https://ten-web-cua-ban.netlify.app"
                    className="flex-1 sm:w-64 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs cursor-pointer whitespace-nowrap"
                  >
                    Lưu link QR
                  </button>
                  {isEditingPublicOrigin && (
                    <button
                      type="button"
                      onClick={() => {
                        setPublicOriginDraft(savedPublicOrigin);
                        setIsEditingPublicOrigin(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
                    >
                      Hủy
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Globe className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="font-bold truncate">
                    Mã QR bài Nghe đang trỏ về web công khai (không cần đăng nhập):{' '}
                    <span className="underline">{qrOriginInfo.origin}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPublicOriginDraft(savedPublicOrigin);
                    setIsEditingPublicOrigin(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-extrabold text-[11px] cursor-pointer whitespace-nowrap"
                >
                  Đổi link web
                </button>
              </div>
            )}
          </div>
        )}

        {/* Status Confirmation Banner */}
        {statusMessage && (
          <div
            className={`no-print px-4 sm:px-5 py-2.5 text-xs font-bold flex items-center justify-between gap-3 border-b shrink-0 ${
              statusMessage.tone === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : statusMessage.tone === 'error'
                ? 'bg-rose-50 text-rose-900 border-rose-200'
                : 'bg-sky-50 text-sky-900 border-sky-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{statusMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="p-1 rounded-md hover:bg-black/5 cursor-pointer shrink-0"
              aria-label="Đóng thông báo"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Exact WYSIWYG A4 Drafting-Desk Preview (1:1 identical with exported PDF!) */}
        <div
          ref={deskViewportRef}
          className="flex-1 overflow-y-auto px-3 sm:px-6 py-5 sm:py-7 space-y-6"
        >
          {isPaginating && measuredPages.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-700">
              <Loader2 className="w-7 h-7 animate-spin text-[#0284C7]" />
              <p className="text-sm font-bold">
                Đang dàn trang A4 chuẩn cỡ chữ tiểu học và tải hình minh họa...
              </p>
            </div>
          ) : (
            measuredPages.map((page) => {
              const effectiveScale = previewScale * zoomMultiplier;
              const scaledWidth = Math.round(A4_PAGE_WIDTH_PX * effectiveScale);
              const scaledHeight = Math.round(A4_PAGE_HEIGHT_PX * effectiveScale);

              return (
                <div
                  key={`a4-page-${page.pageNumber}`}
                  ref={(el) => {
                    pageRefs.current[page.pageNumber] = el;
                  }}
                  className="flex flex-col items-center gap-2 scroll-mt-4"
                >
                  {/* Quiet Page Indicator Label above each sheet (hidden when printing) */}
                  <div className="no-print text-xs font-bold text-slate-600 tabular-nums">
                    Trang {page.pageNumber} / {page.totalPages} ·{' '}
                    {page.isAnswerPage ? 'Phiếu Đáp án & Hướng dẫn chấm' : 'Phiếu bài tập học sinh'}
                  </div>

                  {/* Exact-Proportion A4 Sheet Frame */}
                  <div
                    className="relative shrink-0"
                    style={{ width: `${scaledWidth}px`, height: `${scaledHeight}px` }}
                  >
                    <article
                      className="ws-root ws-page-sheet rounded-[3px] border border-slate-300 shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
                      style={{
                        transform: effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
                        transformOrigin: 'top left',
                      }}
                    >
                      <div
                        className="ws-page-content"
                        dangerouslySetInnerHTML={{ __html: page.innerHtml }}
                      />
                      <div className="ws-page-footer">
                        <span>{page.footerLeft}</span>
                        <span>{page.footerRight}</span>
                      </div>
                    </article>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Inline Student Listening Room Preview Overlay */}
      {showListeningRoomPreview && activeListeningEntries.length > 0 && (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto">
          <WorksheetListeningPlayerPage
            params={{
              questionIds: activeListeningEntries.map((e) => e.question.id),
              grade,
              examCode,
            }}
            exitLabel="Quay lại phiếu A4"
            onExitToApp={() => setShowListeningRoomPreview(false)}
          />
        </div>
      )}
    </div>
  );
};
