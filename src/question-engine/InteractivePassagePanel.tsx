import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eraser,
  Highlighter,
  Volume2,
  X,
} from 'lucide-react';
import type { PassageItem, VocabItem } from '../types/curriculum';
import {
  getAllMultiGradeUnits,
  getStarterUnitForGrade,
} from '../data/gradeRegistry';
import { soundService } from '../services/soundService';
import { QuestionIllustration } from './QuestionIllustration';
import { renderFormattedText, stripFormattingTags } from './QuestionRenderer';

export interface SavedTrickyWord {
  word: string;
  ipa?: string;
  meaningVi: string;
  unitLabel?: string;
}

interface InteractivePassagePanelProps {
  passage: PassageItem;
  unitId?: string;
  isExamMode: boolean;
  mobileOpen: boolean;
  onToggleMobileOpen: () => void;
  highlightedLineIndices: number[];
  onToggleHighlightLine: (lineIndex: number) => void;
  onClearHighlights: () => void;
  warmPaper?: boolean;
  fontScale?: 'normal' | 'large' | 'xlarge';
  savedWordKeys?: Set<string>;
  onToggleSaveWord?: (item: SavedTrickyWord) => void;
}

interface LookupEntry {
  word: string;
  ipa?: string;
  meaningVi: string;
  unitLabel?: string;
}

let cachedGlobalVocabMap: Map<string, LookupEntry> | null = null;

function normalizeWordKey(raw: string): string {
  return raw.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, '');
}

function registerVocabVariants(
  map: Map<string, LookupEntry>,
  item: VocabItem,
  unitLabel: string,
  overwrite: boolean
) {
  const cleanWord = item.word.trim();
  if (!cleanWord) return;
  const entry: LookupEntry = {
    word: cleanWord,
    ipa: item.ipa,
    meaningVi: item.meaningVi,
    unitLabel,
  };
  const key = normalizeWordKey(cleanWord);
  if (key && (overwrite || !map.has(key))) {
    map.set(key, entry);
  }
}

function getGlobalVocabMap(): Map<string, LookupEntry> {
  if (cachedGlobalVocabMap) return cachedGlobalVocabMap;
  const map = new Map<string, LookupEntry>();
  const allUnits = [
    getStarterUnitForGrade(4),
    getStarterUnitForGrade(5),
    ...getAllMultiGradeUnits(),
  ];
  for (const unit of allUnits) {
    const label = unit.number === 0 ? 'Starter' : `Unit ${unit.number}`;
    for (const v of unit.vocabulary || []) {
      registerVocabVariants(map, v, label, false);
    }
  }
  cachedGlobalVocabMap = map;
  return map;
}

function lookupWordInVocab(
  rawWord: string,
  unitMap: Map<string, LookupEntry>,
  globalMap: Map<string, LookupEntry>
): LookupEntry | null {
  const key = normalizeWordKey(rawWord);
  if (!key || key.length < 2) return null;

  const candidates = [key];
  if (key.endsWith('ies') && key.length > 4) candidates.push(`${key.slice(0, -3)}y`);
  if (key.endsWith('es') && key.length > 3) candidates.push(key.slice(0, -2));
  if (key.endsWith('s') && key.length > 3) candidates.push(key.slice(0, -1));
  if (key.endsWith('ing') && key.length > 5) {
    const stem = key.slice(0, -3);
    candidates.push(stem, `${stem}e`);
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (key.endsWith('ed') && key.length > 4) {
    const stem = key.slice(0, -2);
    candidates.push(stem, `${stem}e`);
    if (stem.endsWith('i')) candidates.push(`${stem.slice(0, -1)}y`);
  }

  for (const cand of candidates) {
    const fromUnit = unitMap.get(cand);
    if (fromUnit) return fromUnit;
  }
  for (const cand of candidates) {
    const fromGlobal = globalMap.get(cand);
    if (fromGlobal) return fromGlobal;
  }
  return null;
}

export function lookupEnglishWordInCurriculum(
  rawWord: string,
  unitId?: string
): SavedTrickyWord | null {
  const globalMap = getGlobalVocabMap();
  const unitMap = new Map<string, LookupEntry>();
  if (unitId) {
    const allUnits = [
      getStarterUnitForGrade(4),
      getStarterUnitForGrade(5),
      ...getAllMultiGradeUnits(),
    ];
    const matched = allUnits.find((u) => u.id === unitId);
    if (matched) {
      const label = matched.number === 0 ? 'Starter' : `Unit ${matched.number}`;
      for (const v of matched.vocabulary || []) {
        registerVocabVariants(unitMap, v, label, true);
      }
    }
  }
  const found = lookupWordInVocab(rawWord, unitMap, globalMap);
  if (found) return found;
  // Also try direct multi-word phrase match on global vocabulary
  const cleanPhrase = rawWord.toLowerCase().trim();
  if (!cleanPhrase) return null;
  const allUnits = [
    getStarterUnitForGrade(4),
    getStarterUnitForGrade(5),
    ...getAllMultiGradeUnits(),
  ];
  for (const unit of allUnits) {
    const label = unit.number === 0 ? 'Starter' : `Unit ${unit.number}`;
    for (const v of unit.vocabulary || []) {
      if (v.word.trim().toLowerCase() === cleanPhrase) {
        return {
          word: v.word.trim(),
          ipa: v.ipa,
          meaningVi: v.meaningVi,
          unitLabel: label,
        };
      }
    }
  }
  return null;
}

/**
 * Splits a reading passage into clean clickable evidence lines (preserving paragraphs & sentences).
 */
function splitPassageIntoEvidenceLines(content: string): Array<{ paragraphIdx: number; text: string }> {
  const clean = stripFormattingTags(content || '');
  const paragraphs = clean.split(/\n+/);
  const result: Array<{ paragraphIdx: number; text: string }> = [];

  paragraphs.forEach((para, pIdx) => {
    const trimmed = para.trim();
    if (!trimmed) return;
    // Split long paragraphs into individual sentences so students can mark exact evidence lines
    const parts = trimmed.split(/(?<=[.!?])\s+(?=[A-Z0-9"“'‘])/);
    for (const part of parts) {
      const s = part.trim();
      if (s) result.push({ paragraphIdx: pIdx, text: s });
    }
  });

  return result;
}

export const InteractivePassagePanel: React.FC<InteractivePassagePanelProps> = ({
  passage,
  unitId,
  isExamMode,
  mobileOpen,
  onToggleMobileOpen,
  highlightedLineIndices,
  onToggleHighlightLine,
  onClearHighlights,
  warmPaper = false,
  fontScale = 'normal',
  savedWordKeys,
  onToggleSaveWord,
}) => {
  // Strictly Practice-only tools: 'lookup' (tap word to hear & see meaning) or 'highlight' (mark evidence line)
  // NOTE: Intentionally NO "Read full passage" button per teacher request.
  const [toolMode, setToolMode] = useState<'lookup' | 'highlight'>('lookup');
  const [activeLookup, setActiveLookup] = useState<{
    clickedWord: string;
    entry: LookupEntry | null;
  } | null>(null);

  const globalVocabMap = useMemo(() => getGlobalVocabMap(), []);
  const unitVocabMap = useMemo(() => {
    const map = new Map<string, LookupEntry>();
    if (!unitId) return map;
    const allUnits = [
      getStarterUnitForGrade(4),
      getStarterUnitForGrade(5),
      ...getAllMultiGradeUnits(),
    ];
    const matched = allUnits.find((u) => u.id === unitId);
    if (matched) {
      const label = matched.number === 0 ? 'Starter' : `Unit ${matched.number}`;
      for (const v of matched.vocabulary || []) {
        registerVocabVariants(map, v, label, true);
      }
    }
    return map;
  }, [unitId]);

  const evidenceLines = useMemo(
    () => splitPassageIntoEvidenceLines(passage.content),
    [passage.content]
  );

  const highlightSet = useMemo(
    () => new Set(highlightedLineIndices),
    [highlightedLineIndices]
  );

  const handleTapWord = (rawWord: string) => {
    const clean = normalizeWordKey(rawWord);
    if (!clean) return;
    soundService.speakEnglish(clean, 0.92);
    const entry = lookupWordInVocab(clean, unitVocabMap, globalVocabMap);
    setActiveLookup({ clickedWord: clean, entry });
  };

  const passageTextSizeCls =
    fontScale === 'xlarge'
      ? 'text-[21px] sm:text-[23px] leading-[1.9]'
      : fontScale === 'large'
        ? 'text-[19px] sm:text-[21px] leading-[1.85]'
        : 'text-[17px] sm:text-[18px] leading-[1.85]';

  return (
    <div
      className={`lg:col-span-5 quest-card p-5 space-y-3 lg:sticky lg:top-24 ${
        warmPaper ? '!bg-[#FBF7EE] !border-[#E7DEC9]' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#7C3AED] font-display font-extrabold text-lg">
          <BookOpen className="w-5 h-5 shrink-0" />
          <span>{passage.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMobileOpen}
            className="lg:hidden px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {mobileOpen ? 'Thu gọn' : 'Mở bài đọc'}
            {mobileOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className={`${mobileOpen ? 'block' : 'hidden lg:block'} space-y-3`}>
        {passage.imageAsset && (
          <div
            className={
              passage.imageAsset.startsWith('wb-scene-') ||
              passage.imageAsset.includes('-map') ||
              passage.imageAsset.includes('wb-adv-scene-')
                ? 'w-full rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-1.5 shadow-sm'
                : 'w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden border-2 border-sky-200 bg-sky-50/40 p-1.5 shadow-sm'
            }
          >
            <QuestionIllustration
              imageId={passage.imageAsset}
              alt={passage.title}
              zoomable
              className={
                passage.imageAsset.startsWith('wb-scene-') ||
                passage.imageAsset.includes('-map') ||
                passage.imageAsset.includes('wb-adv-scene-')
                  ? 'w-full'
                  : 'w-full h-44 sm:h-48'
              }
            />
          </div>
        )}

        {/* Practice-Only Interactive Reading Toolbar (Tap-Word Glossary + Evidence Highlighter) */}
        {!isExamMode && passage.content.trim().length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setToolMode('lookup');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  toolMode === 'lookup'
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                <span>Chạm từ xem nghĩa</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setToolMode('highlight');
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  toolMode === 'highlight'
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <Highlighter className="w-3.5 h-3.5 shrink-0" />
                <span>Đánh dấu bằng chứng</span>
                {highlightSet.size > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-md text-[10px] font-black tabular-nums ${
                      toolMode === 'highlight'
                        ? 'bg-white/25 text-white'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {highlightSet.size}
                  </span>
                )}
              </button>
            </div>

            {highlightSet.size > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  onClearHighlights();
                }}
                className="px-2 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1 cursor-pointer"
                title="Xóa toàn bộ dòng đã đánh dấu"
              >
                <Eraser className="w-3 h-3" />
                <span>Xóa dấu</span>
              </button>
            )}
          </div>
        )}

        {/* Instant Word Lookup Card (Practice Mode only) */}
        {!isExamMode && activeLookup && (
          <div className="rounded-xl bg-sky-50 border-2 border-sky-200 px-3 py-2.5 flex items-center justify-between gap-2 text-left">
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-display font-extrabold text-sm sm:text-base text-[#0369A1]">
                  {activeLookup.entry ? activeLookup.entry.word : activeLookup.clickedWord}
                </span>
                {activeLookup.entry?.ipa && (
                  <span className="text-xs font-bold text-slate-500">{activeLookup.entry.ipa}</span>
                )}
                {activeLookup.entry?.unitLabel && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-sky-100 text-sky-800">
                    {activeLookup.entry.unitLabel}
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-800">
                {activeLookup.entry
                  ? activeLookup.entry.meaningVi
                  : 'Từ phổ thông — bấm loa bên cạnh để nghe lại phát âm nhé!'}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {onToggleSaveWord && (() => {
                const displayWord = activeLookup.entry
                  ? activeLookup.entry.word
                  : activeLookup.clickedWord;
                const wordKey = displayWord.toLowerCase().trim();
                const isSaved = Boolean(savedWordKeys?.has(wordKey));
                return (
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      onToggleSaveWord({
                        word: displayWord,
                        ipa: activeLookup.entry?.ipa,
                        meaningVi:
                          activeLookup.entry?.meaningVi ||
                          'Từ cần ôn lại trong bài đọc',
                        unitLabel: activeLookup.entry?.unitLabel,
                      });
                    }}
                    title={isSaved ? 'Bỏ lưu khỏi danh sách từ khó' : 'Lưu vào danh sách từ khó của buổi học'}
                    className={`h-8 px-2 rounded-lg border text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                      isSaved
                        ? 'bg-amber-100 border-amber-300 text-amber-900'
                        : 'bg-white border-sky-200 text-slate-700 hover:bg-amber-50 hover:border-amber-300'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>Đã lưu</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span>Lưu từ</span>
                      </>
                    )}
                  </button>
                );
              })()}
              <button
                type="button"
                onClick={() => soundService.speakEnglish(activeLookup.clickedWord, 0.85)}
                className="w-8 h-8 rounded-lg bg-white border border-sky-200 text-[#0284C7] hover:bg-sky-100 flex items-center justify-center cursor-pointer"
                title="Nghe lại từ này"
                aria-label="Nghe lại từ này"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveLookup(null)}
                className="w-7 h-7 rounded-lg hover:bg-sky-100 text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                aria-label="Đóng tra từ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Passage Body */}
        {passage.content.trim().length > 0 && (
          isExamMode ? (
            <p className={`${passageTextSizeCls} text-slate-900 font-medium bg-[#FFFDF7] p-4 rounded-xl border border-amber-200/80 whitespace-pre-line`}>
              {renderFormattedText(passage.content)}
            </p>
          ) : (
            <div className={`${passageTextSizeCls} text-slate-900 font-medium bg-[#FFFDF7] p-4 rounded-xl border border-amber-200/80 space-y-2`}>
              {evidenceLines.map((line, lineIdx) => {
                const isMarked = highlightSet.has(lineIdx);
                const tokens = line.text.split(/([A-Za-z]+(?:['’][A-Za-z]+)?)/g);

                if (toolMode === 'highlight') {
                  return (
                    <button
                      key={lineIdx}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        onToggleHighlightLine(lineIdx);
                      }}
                      className={`block w-full text-left px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                        isMarked
                          ? 'bg-amber-200/85 border-l-4 border-amber-500 text-slate-950 font-semibold shadow-xs'
                          : 'hover:bg-amber-100/60 border-l-4 border-transparent'
                      }`}
                    >
                      {line.text}
                    </button>
                  );
                }

                return (
                  <p
                    key={lineIdx}
                    className={`px-2 py-1 rounded-xl transition-colors ${
                      isMarked
                        ? 'bg-amber-200/80 border-l-4 border-amber-500 text-slate-950'
                        : 'border-l-4 border-transparent'
                    }`}
                  >
                    {tokens.map((tok, tIdx) => {
                      if (!/^[A-Za-z]+(?:['’][A-Za-z]+)?$/.test(tok)) {
                        return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
                      }
                      const hasEntry = Boolean(
                        lookupWordInVocab(tok, unitVocabMap, globalVocabMap)
                      );
                      const isActive =
                        activeLookup &&
                        normalizeWordKey(tok) === activeLookup.clickedWord;
                      return (
                        <button
                          key={tIdx}
                          type="button"
                          onClick={() => handleTapWord(tok)}
                          className={`inline rounded px-0.5 transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-sky-200 text-[#0369A1] font-bold'
                              : hasEntry
                                ? 'underline decoration-dotted decoration-sky-400/90 underline-offset-4 hover:bg-sky-100/90 hover:text-[#0369A1]'
                                : 'hover:bg-sky-100/70 hover:text-[#0369A1]'
                          }`}
                        >
                          {tok}
                        </button>
                      );
                    })}
                  </p>
                );
              })}

              <div className="pt-1.5 border-t border-amber-200/60 text-[11px] font-semibold text-amber-900/80">
                {toolMode === 'lookup'
                  ? 'Mẹo: Chạm vào từ gạch chân chấm để nghe & xem nghĩa, hoặc chuyển sang "Đánh dấu bằng chứng" để gạch vàng câu chứa đáp án.'
                  : 'Đang bật Bút đánh dấu: Chạm vào từng câu trong bài đọc để gạch vàng bằng chứng tìm thấy.'}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};
