import QRCode from 'qrcode';
import type { GradeLevel, PassageItem, QuestionItem } from '../types/curriculum';
import { getAnyPassageById } from '../data/questionLookup';
import { getNormalizedQuestionPrompt } from '../question-engine/englishPromptNormalizer';
import { resolveIllustrationSrc } from '../question-engine/QuestionIllustration';

export type WorksheetThemeMode = 'playful' | 'monochrome';

export interface WorksheetExportOptions {
  title: string;
  scopeSummary: string;
  grade: GradeLevel;
  examCode: string;
  questions: QuestionItem[];
  includeStudentHeader: boolean;
  includeAnswerKey: boolean;
  includeExplanations: boolean;
  themeMode: WorksheetThemeMode;
  timeLimitMinutes?: number;
  /** Optional public domain (e.g. https://doichienbinh.netlify.app) so Listening QR never points to a login-gated AI Studio preview host */
  publicListeningOrigin?: string;
}

export interface OrganizedQuestionEntry {
  question: QuestionItem;
  displayNumber: number;
  passage?: PassageItem;
  shuffledRightColumn?: Array<{
    letter: string;
    rightId: string;
    rightText: string;
    rightImageAsset?: string;
  }>;
  matchingAnswerCode?: string;
}

export interface OrganizedWorksheetSection {
  id: SectionBucketKey;
  roman: string;
  titleEn: string;
  titleVi: string;
  entries: OrganizedQuestionEntry[];
}

export interface MeasuredWorksheetPage {
  pageNumber: number;
  totalPages: number;
  isAnswerPage: boolean;
  innerHtml: string;
  footerLeft: string;
  footerRight: string;
}

export interface RichSegment {
  text: string;
  underline?: boolean;
  bold?: boolean;
}

export const A4_PAGE_WIDTH_PX = 794;
export const A4_PAGE_HEIGHT_PX = 1123;
const A4_PAD_TOP_PX = 24;
const A4_PAD_X_PX = 34;
const A4_FOOTER_RESERVE_PX = 40;
// Balanced A4 exam margins (~8.5mm sides, ~6.5mm top, compact footer) with 8px safety cushion
const A4_MAX_CONTENT_HEIGHT_PX = A4_PAGE_HEIGHT_PX - A4_PAD_TOP_PX - A4_FOOTER_RESERVE_PX - 8;

const ROMAN_NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

type SectionBucketKey = 'listening' | 'phonics_vocab' | 'grammar' | 'reading' | 'writing';

const SECTION_META: Record<
  SectionBucketKey,
  {
    titleEn: string;
    titleVi: string;
    bgPlayful: string;
    accentPlayful: string;
    borderPlayful: string;
  }
> = {
  listening: {
    titleEn: 'LISTENING',
    titleVi: 'Kỹ năng Nghe hiểu',
    bgPlayful: '#F5F3FF',
    accentPlayful: '#6D28D9',
    borderPlayful: '#C4B5FD',
  },
  phonics_vocab: {
    titleEn: 'PHONICS & VOCABULARY',
    titleVi: 'Ngữ âm & Từ vựng',
    bgPlayful: '#FFFBEB',
    accentPlayful: '#B45309',
    borderPlayful: '#FCD34D',
  },
  grammar: {
    titleEn: 'GRAMMAR & STRUCTURES',
    titleVi: 'Ngữ pháp & Mẫu câu',
    bgPlayful: '#F0F9FF',
    accentPlayful: '#0369A1',
    borderPlayful: '#7DD3FC',
  },
  reading: {
    titleEn: 'READING COMPREHENSION',
    titleVi: 'Kỹ năng Đọc hiểu',
    bgPlayful: '#ECFDF5',
    accentPlayful: '#047857',
    borderPlayful: '#6EE7B7',
  },
  writing: {
    titleEn: 'WRITING & SENTENCE ORDER',
    titleVi: 'Sắp xếp câu & Viết',
    bgPlayful: '#FFF1F2',
    accentPlayful: '#BE123C',
    borderPlayful: '#FDA4AF',
  },
};

const SECTION_ORDER: SectionBucketKey[] = [
  'listening',
  'phonics_vocab',
  'grammar',
  'reading',
  'writing',
];

export function isListeningQuestion(q: QuestionItem): boolean {
  return (
    q.questionType === 'ListeningChoice' ||
    q.questionType === 'ListeningNumbering' ||
    q.questionType === 'ListeningDictation'
  );
}

function classifyQuestionSection(q: QuestionItem): SectionBucketKey {
  if (isListeningQuestion(q)) {
    return 'listening';
  }
  if (
    q.questionType === 'ReadingComprehension' ||
    q.questionType === 'ReadingTrueFalse' ||
    Boolean(q.passageId)
  ) {
    return 'reading';
  }
  if (
    q.questionType === 'WordReorder' ||
    q.questionType === 'Translation' ||
    q.questionType === 'SpeakingPractice'
  ) {
    return 'writing';
  }
  if (
    q.questionType === 'LetterReorder' ||
    q.questionType === 'FillMissingLetters' ||
    q.questionType === 'ImageCompletion' ||
    q.questionType === 'ImageNumbering' ||
    q.questionType === 'ColumnSort' ||
    q.questionType === 'WordHighlight' ||
    q.questionType === 'ClockReading' ||
    q.questionType === 'ClockSetting'
  ) {
    return 'phonics_vocab';
  }
  if (q.workbookPart === 'phonetics' || q.workbookPart === 'vocabulary') {
    return 'phonics_vocab';
  }
  const combined = `${q.instruction || ''} ${q.questionText || ''} ${
    q.options?.map((o) => o.text).join(' ') || ''
  }`.toLowerCase();
  if (
    combined.includes('[u]') ||
    combined.includes('phát âm') ||
    combined.includes('trọng âm') ||
    combined.includes('khác loại') ||
    combined.includes('khác nhóm') ||
    combined.includes('odd one out') ||
    combined.includes('underlined') ||
    combined.includes('syllable')
  ) {
    return 'phonics_vocab';
  }
  return 'grammar';
}

function buildMatchingDisplay(q: QuestionItem): {
  shuffledRightColumn: Array<{
    letter: string;
    rightId: string;
    rightText: string;
    rightImageAsset?: string;
  }>;
  matchingAnswerCode: string;
} | null {
  if (!q.matchingPairs || q.matchingPairs.length === 0) return null;
  const pairs = q.matchingPairs;
  const n = pairs.length;
  const shift = n >= 4 ? 2 : 1;
  const reordered = pairs.map((_, idx) => pairs[(idx + shift) % n]);
  const shuffledRightColumn = reordered.map((p, idx) => ({
    letter: String.fromCharCode(65 + idx),
    rightId: p.rightId,
    rightText: p.rightText,
    rightImageAsset: p.rightImageAsset,
  }));

  const codeParts = pairs.map((p, idx) => {
    const match = shuffledRightColumn.find((r) => r.rightId === p.rightId);
    return `${idx + 1}–${match ? match.letter : '?'}`;
  });

  return {
    shuffledRightColumn,
    matchingAnswerCode: codeParts.join(' · '),
  };
}

export function organizeWorksheetSections(questions: QuestionItem[]): OrganizedWorksheetSection[] {
  const buckets: Record<SectionBucketKey, QuestionItem[]> = {
    listening: [],
    phonics_vocab: [],
    grammar: [],
    reading: [],
    writing: [],
  };

  questions.forEach((q) => {
    buckets[classifyQuestionSection(q)].push(q);
  });

  if (buckets.reading.length > 1) {
    const passageOrder: string[] = [];
    const byPassage = new Map<string, QuestionItem[]>();
    const standalone: QuestionItem[] = [];
    buckets.reading.forEach((q) => {
      if (q.passageId) {
        if (!byPassage.has(q.passageId)) {
          passageOrder.push(q.passageId);
          byPassage.set(q.passageId, []);
        }
        byPassage.get(q.passageId)!.push(q);
      } else {
        standalone.push(q);
      }
    });
    buckets.reading = [
      ...passageOrder.flatMap((pid) => byPassage.get(pid) || []),
      ...standalone,
    ];
  }

  const sections: OrganizedWorksheetSection[] = [];
  let runningNum = 1;
  let romanIdx = 0;
  const seenPassageIds = new Set<string>();

  for (const key of SECTION_ORDER) {
    const list = buckets[key];
    if (list.length === 0) continue;

    const entries: OrganizedQuestionEntry[] = list.map((q) => {
      let passage: PassageItem | undefined;
      if (q.passageId && !seenPassageIds.has(q.passageId)) {
        seenPassageIds.add(q.passageId);
        passage = getAnyPassageById(q.passageId);
      }
      const matching = buildMatchingDisplay(q);
      return {
        question: q,
        displayNumber: runningNum++,
        passage,
        shuffledRightColumn: matching?.shuffledRightColumn,
        matchingAnswerCode: matching?.matchingAnswerCode,
      };
    });

    sections.push({
      id: key,
      roman: ROMAN_NUMERALS[romanIdx] || String(romanIdx + 1),
      titleEn: SECTION_META[key].titleEn,
      titleVi: SECTION_META[key].titleVi,
      entries,
    });
    romanIdx++;
  }

  return sections;
}

export function parseRichSegments(raw: string): RichSegment[] {
  if (!raw) return [];
  const regex = /\[u\](.*?)\[\/u\]|\[b\](.*?)\[\/b\]|\*\*(.*?)\*\*/gi;
  const segments: RichSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: raw.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      segments.push({ text: match[1], underline: true, bold: true });
    } else if (match[2] !== undefined) {
      segments.push({ text: match[2], bold: true });
    } else if (match[3] !== undefined) {
      segments.push({ text: match[3], bold: true });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({ text: raw.slice(lastIndex) });
  }
  return segments;
}

export function stripRichMarkup(raw: string): string {
  return raw
    .replace(/\[\/?(?:u|b)\]/gi, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .trim();
}

export function formatCorrectAnswerForKey(entry: OrganizedQuestionEntry): string {
  const q = entry.question;
  if (q.correctOptionIds && q.correctOptionIds.length > 0 && q.options) {
    return q.correctOptionIds
      .map((id) => {
        const idx = q.options!.findIndex((o) => o.id === id);
        if (idx < 0) return id;
        const optText = stripRichMarkup(q.options![idx].text);
        return optText
          ? `${String.fromCharCode(65 + idx)}. ${optText}`
          : String.fromCharCode(65 + idx);
      })
      .join(' / ');
  }
  if (q.errorCorrection) {
    const wrongWord = q.errorCorrection.sentenceTokens[q.errorCorrection.wrongTokenIndex];
    const replacement = q.errorCorrection.acceptedReplacements[0];
    if (wrongWord && replacement) {
      return `${wrongWord} → ${replacement} (${q.errorCorrection.correctedSentence})`;
    }
    return q.errorCorrection.correctedSentence;
  }
  if (q.acceptedAnswers && q.acceptedAnswers.length > 0) {
    return stripRichMarkup(q.acceptedAnswers[0]);
  }
  if (q.blanks && q.blanks.length > 0) {
    return q.blanks.map((b, i) => `(${i + 1}) ${b.acceptedAnswers[0] || ''}`).join(' · ');
  }
  if (entry.matchingAnswerCode) {
    return entry.matchingAnswerCode;
  }
  if (q.matchingPairs && q.matchingPairs.length > 0) {
    return q.matchingPairs.map((p, i) => `${i + 1}→${p.rightText}`).join(' · ');
  }
  if (q.columnSort) {
    return q.columnSort.columns
      .map((col) => {
        const words = q.columnSort!.items
          .filter((item) => item.correctColumnId === col.id)
          .map((item) => item.text);
        return `${col.title}: ${words.join(', ')}`;
      })
      .join(' | ');
  }
  if (q.wordHighlight) {
    const targets = q.wordHighlight.tokens.filter((t) => t.isTarget).map((t) => t.text);
    if (targets.length > 0) return targets.join(', ');
  }
  if (q.imageNumbering) {
    return q.imageNumbering.pictures
      .map((pic, i) => `Tranh ${i + 1}: số ${pic.canonicalNumber}`)
      .join(' · ');
  }
  if (q.clockData) {
    return `${q.clockData.hour}:${String(q.clockData.minute).padStart(2, '0')}`;
  }
  return 'Xem hướng dẫn SGK';
}

export function shouldUseSingleColumnOptions(q: QuestionItem): boolean {
  if (!q.options || q.options.length === 0) return false;
  if (q.options.some((o) => Boolean(o.imageAsset))) return false;
  const maxLen = Math.max(...q.options.map((o) => stripRichMarkup(o.text).length));
  return maxLen > 30;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRichHtml(text: string): string {
  const segments = parseRichSegments(text);
  return segments
    .map((seg) => {
      const safe = escapeHtml(seg.text);
      if (seg.underline) {
        return `<u class="ws-phonics-u">${safe}</u>`;
      }
      if (seg.bold) {
        return `<strong>${safe}</strong>`;
      }
      return safe;
    })
    .join('');
}

function resolvePrintableImageUrl(imageId?: string, absoluteOrigin = false): string | null {
  if (!imageId) return null;
  const src = resolveIllustrationSrc(imageId);
  if (!src) return null;
  if (absoluteOrigin && src.startsWith('/') && typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${src}`;
  }
  return src;
}

function buildInlineClockSvgHtml(
  hour: number,
  minute: number,
  mode: 'read' | 'set',
  themeMode: WorksheetThemeMode
): string {
  const isMono = themeMode === 'monochrome';
  const displayHour = ((hour % 12) + 12) % 12 || 12;
  const displayMinute = ((minute % 60) + 60) % 60;
  const hourAngle = (displayHour % 12) * 30 + 0.5 * displayMinute;
  const minuteAngle = 6 * displayMinute;

  const ringStroke = isMono ? '#111827' : '#0284C7';
  const faceFill = isMono ? '#FFFFFF' : '#F8FAFC';
  const hourColor = isMono ? '#111827' : '#7C3AED';
  const minColor = isMono ? '#374151' : '#0284C7';
  const pinFill = isMono ? '#111827' : '#F59E0B';

  const ticks = Array.from({ length: 12 })
    .map((_, i) => {
      const rad = (i * 30 * Math.PI) / 180;
      const x1 = (110 + 82 * Math.sin(rad)).toFixed(1);
      const y1 = (110 - 82 * Math.cos(rad)).toFixed(1);
      const x2 = (110 + 93 * Math.sin(rad)).toFixed(1);
      const y2 = (110 - 93 * Math.cos(rad)).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round" />`;
    })
    .join('');

  const nums = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    .map((num, idx) => {
      const rad = (idx * 30 * Math.PI) / 180;
      const x = (110 + 68 * Math.sin(rad)).toFixed(1);
      const y = (110 - 68 * Math.cos(rad) + 6).toFixed(1);
      return `<text x="${x}" y="${y}" text-anchor="middle" fill="#0F172A" font-size="18" font-weight="800" font-family="Baloo 2, Nunito, sans-serif">${num}</text>`;
    })
    .join('');

  const hands =
    mode === 'read'
      ? `
        <g transform="rotate(${hourAngle} 110 110)">
          <line x1="110" y1="116" x2="110" y2="62" stroke="${hourColor}" stroke-width="8" stroke-linecap="round" />
        </g>
        <g transform="rotate(${minuteAngle} 110 110)">
          <line x1="110" y1="118" x2="110" y2="34" stroke="${minColor}" stroke-width="5" stroke-linecap="round" />
        </g>
      `
      : '';

  return `
    <svg width="118" height="118" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg" style="display:block;">
      <circle cx="110" cy="110" r="102" fill="#FFFFFF" stroke="${ringStroke}" stroke-width="6" />
      <circle cx="110" cy="110" r="94" fill="${faceFill}" />
      ${ticks}
      ${nums}
      ${hands}
      <circle cx="110" cy="110" r="7" fill="${pinFill}" stroke="#0F172A" stroke-width="2.5" />
    </svg>
  `;
}

function buildBrandLogoHtml(
  themeMode: WorksheetThemeMode,
  absoluteOrigin: boolean,
  size: 'lg' | 'sm' = 'lg'
): string {
  const isMono = themeMode === 'monochrome';
  const dim = size === 'lg' ? 54 : 36;
  const radius = size === 'lg' ? 13 : 9;
  const borderColor = isMono ? '#111827' : '#38BDF8';
  const bgColor = isMono ? '#F3F4F6' : '#E0F2FE';
  const logoSrc =
    absoluteOrigin && typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/pwa-192x192.png`
      : '/pwa-192x192.png';
  const filterCss = isMono ? 'filter:grayscale(100%) contrast(1.12);' : '';

  return `
    <div style="width:${dim}px;height:${dim}px;border-radius:${radius}px;border:2px solid ${borderColor};background:${bgColor};overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;">
      <img
        src="${escapeHtml(logoSrc)}"
        alt="Logo Đội Chiến Binh"
        style="width:100%;height:100%;object-fit:cover;display:block;${filterCss}"
        onerror="this.style.display='none'"
      />
    </div>
  `;
}

export function buildWorksheetScopedCss(themeMode: WorksheetThemeMode): string {
  const isMono = themeMode === 'monochrome';
  const primary = isMono ? '#111827' : '#0369A1';
  const primarySoft = isMono ? '#F3F4F6' : '#E0F2FE';
  const primaryTint = isMono ? '#F9FAFB' : '#F0F9FF';
  const ink = '#0F172A';
  const muted = isMono ? '#4B5563' : '#475569';
  const border = isMono ? '#9CA3AF' : '#94A3B8';
  const hairline = isMono ? '#D1D5DB' : '#CBD5E1';
  const scoreBg = isMono ? '#F3F4F6' : '#FEF3C7';
  const scoreBorder = isMono ? '#111827' : '#F59E0B';
  const scoreText = isMono ? '#111827' : '#92400E';
  const wbBg = isMono ? '#F9FAFB' : '#FFFBEB';
  const wbBorder = isMono ? '#6B7280' : '#F59E0B';
  const passageBg = isMono ? '#F9FAFB' : '#F0FDF4';
  const passageBorder = isMono ? '#9CA3AF' : '#6EE7B7';
  const passageHead = isMono ? '#111827' : '#047857';
  const ansText = isMono ? '#111827' : '#047857';
  const kickerColor = isMono ? '#374151' : '#D97706';

  return `
    .ws-root, .ws-root * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .ws-root {
      font-family: "Andika", "Nunito", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: ${ink};
      background: #FFFFFF;
      font-size: 15.5px;
      line-height: 1.62;
    }
    .ws-block {
      display: flow-root;
    }
    .ws-top-rainbow {
      display: flex;
      height: ${isMono ? '4px' : '5px'};
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 10px;
      background: ${isMono ? '#111827' : 'transparent'};
      gap: ${isMono ? '0' : '4px'};
    }
    .ws-top-seg {
      flex: 1;
      height: 100%;
      border-radius: 999px;
    }
    .ws-masthead {
      padding-bottom: 10px;
      margin-bottom: 10px;
      border-bottom: 2px solid ${isMono ? '#111827' : '#BAE6FD'};
    }
    .ws-head-grid {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }
    .ws-head-left {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      flex: 1;
      min-width: 0;
    }
    .ws-title-wrap {
      flex: 1;
      min-width: 0;
    }
    .ws-brand-line {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: ${kickerColor};
      line-height: 1.25;
      margin-bottom: 1px;
    }
    .ws-kicker {
      font-family: "Nunito", sans-serif;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 0.03em;
      color: ${muted};
      margin-bottom: 3px;
    }
    .ws-title {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 22px;
      font-weight: 800;
      line-height: 1.2;
      color: ${primary};
      margin: 0 0 4px 0;
    }
    .ws-meta-line {
      font-family: "Nunito", sans-serif;
      font-size: 12.5px;
      font-weight: 700;
      color: ${muted};
      line-height: 1.42;
      display: flex;
      flex-direction: column;
      gap: 1.5px;
    }
    .ws-meta-row {
      margin: 0;
    }
    .ws-grade-box {
      width: 224px;
      flex-shrink: 0;
      border: 1.5px solid ${scoreBorder};
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      background: #FFFFFF;
    }
    .ws-score-col {
      width: 78px;
      border-right: 1px solid ${isMono ? '#D1D5DB' : '#FDE68A'};
      text-align: center;
      display: flex;
      flex-direction: column;
    }
    .ws-remark-col {
      flex: 1;
      display: flex;
      flex-direction: column;
    }
    .ws-box-head {
      background: ${scoreBg};
      color: ${scoreText};
      font-family: "Nunito", sans-serif;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      padding: 5px 6px;
      border-bottom: 1px solid ${isMono ? '#D1D5DB' : '#FDE68A'};
      text-align: center;
    }
    .ws-box-body {
      height: 58px;
      padding: 5px 8px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }
    .ws-stars-row {
      font-size: 12px;
      letter-spacing: 2px;
      color: ${isMono ? '#6B7280' : '#F59E0B'};
      text-align: center;
      margin-bottom: 2px;
    }
    .ws-box-lines {
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      height: 100%;
    }
    .ws-box-line {
      border-bottom: 1.25px dotted ${border};
      height: 14px;
    }
    .ws-student-strip {
      margin-top: 12px;
      padding: 10px 14px;
      border: 1.5px dashed ${isMono ? '#9CA3AF' : '#7DD3FC'};
      border-radius: 12px;
      background: ${primaryTint};
      display: flex;
      gap: 16px;
      font-family: "Nunito", sans-serif;
      font-size: 14px;
      font-weight: 800;
      color: ${ink};
    }
    .ws-field {
      display: flex;
      align-items: baseline;
      gap: 6px;
    }
    .ws-field-name { flex: 2.3; }
    .ws-field-class { flex: 0.85; }
    .ws-field-date { flex: 1.05; }
    .ws-field-line {
      flex: 1;
      border-bottom: 1.5px dotted ${border};
      height: 15px;
    }
    .ws-section-head {
      margin-top: 5px;
      margin-bottom: 7px;
      padding: 6px 12px;
      border-radius: 9px;
      border: 1.5px solid ${hairline};
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }
    .ws-section-title {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 0.015em;
    }
    .ws-section-sub {
      font-family: "Nunito", sans-serif;
      font-size: 12.5px;
      font-weight: 800;
      color: ${muted};
    }
    .ws-passage-box {
      margin: 3px 0 8px 0;
      padding: 10px 14px;
      border: 1.5px solid ${passageBorder};
      border-radius: 10px;
      background: ${passageBg};
    }
    .ws-passage-head {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 13.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: ${passageHead};
      margin-bottom: 5px;
    }
    .ws-passage-img-wrap {
      margin: 4px 0 8px 0;
      text-align: center;
    }
    .ws-passage-img {
      max-width: 100%;
      max-height: 142px;
      object-fit: contain;
      border-radius: 10px;
      border: 1.5px solid ${hairline};
      background: #FFFFFF;
      padding: 4px;
      display: inline-block;
    }
    .ws-passage-body {
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15px;
      line-height: 1.68;
      color: ${ink};
      white-space: pre-line;
      margin: 0;
    }
    .ws-q-item {
      padding: 4px 0 7px 0;
      border-bottom: 1px solid #F1F5F9;
    }
    .ws-q-stem {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 4px;
    }
    .ws-q-num {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 16.5px;
      font-weight: 800;
      color: ${primary};
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      line-height: 1.3;
    }
    .ws-q-body {
      flex: 1;
      min-width: 0;
      font-size: 15.5px;
      line-height: 1.54;
    }
    .ws-q-instr {
      font-family: "Nunito", sans-serif;
      font-weight: 700;
      color: ${muted};
      margin-right: 5px;
      font-size: 14.5px;
    }
    .ws-q-text {
      font-family: "Andika", "Nunito", sans-serif;
      font-weight: 700;
      color: ${ink};
    }
    .ws-phonics-u {
      text-decoration: underline;
      text-decoration-thickness: 2px;
      text-underline-offset: 3px;
      font-weight: 800;
      color: ${isMono ? '#111827' : '#BE123C'};
    }
    .ws-indent {
      padding-left: 28px;
      margin-top: 4px;
    }
    .ws-media-row {
      padding-left: 28px;
      margin: 5px 0 6px 0;
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      justify-content: flex-start;
    }
    .ws-media-row.centered {
      padding-left: 0;
      justify-content: center;
    }
    .ws-split-visual {
      padding-left: 28px;
      margin: 5px 0 3px 0;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .ws-split-media {
      flex-shrink: 0;
    }
    .ws-split-content {
      flex: 1;
      min-width: 0;
    }
    .ws-split-content .ws-indent,
    .ws-split-content .ws-opts-grid,
    .ws-split-content .ws-tf-row,
    .ws-split-content .ws-labeled-lines,
    .ws-split-content .ws-cloze-text {
      padding-left: 0;
      margin-top: 3px;
    }
    .ws-listening-note {
      margin: -2px 0 7px 0;
      padding: 6px 12px;
      border-radius: 9px;
      background: ${isMono ? '#F8FAFC' : '#F5F3FF'};
      border: 1.5px dashed ${isMono ? '#94A3B8' : '#C4B5FD'};
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .ws-qr-box {
      width: 78px;
      height: 78px;
      padding: 4px;
      border-radius: 8px;
      background: #FFFFFF;
      border: 1.5px solid ${isMono ? '#475569' : '#A78BFA'};
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ws-qr-img {
      width: 68px;
      height: 68px;
      display: block;
      image-rendering: pixelated;
    }
    .ws-qr-copy {
      flex: 1;
      min-width: 0;
      font-family: "Nunito", sans-serif;
    }
    .ws-qr-title {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 14px;
      font-weight: 800;
      color: ${isMono ? '#111827' : '#5B21B6'};
      line-height: 1.25;
      margin-bottom: 2px;
    }
    .ws-qr-desc {
      font-size: 12.5px;
      font-weight: 700;
      color: ${muted};
      line-height: 1.4;
    }
    .ws-qr-meta {
      font-size: 11px;
      font-weight: 800;
      color: ${primary};
      margin-top: 2px;
    }
    .ws-tapescript-box {
      margin: 5px 0 10px 0;
      padding: 9px 13px;
      border-radius: 10px;
      border: 1.5px solid ${isMono ? '#94A3B8' : '#C4B5FD'};
      background: ${isMono ? '#F8FAFC' : '#FAF5FF'};
    }
    .ws-tapescript-title {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 13.5px;
      font-weight: 800;
      color: ${isMono ? '#111827' : '#6D28D9'};
      margin-bottom: 5px;
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    .ws-tapescript-row {
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 13.5px;
      line-height: 1.5;
      color: ${ink};
      padding: 2px 0;
      border-bottom: 1px dashed ${isMono ? '#CBD5E1' : '#DDD6FE'};
    }
    .ws-tapescript-row:last-child {
      border-bottom: none;
    }
    .ws-q-img-frame {
      border: 1.5px solid ${isMono ? '#CBD5E1' : '#BAE6FD'};
      border-radius: 12px;
      background: #FFFFFF;
      padding: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      max-width: 100%;
    }
    .ws-q-img {
      max-height: 138px;
      max-width: 260px;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: 8px;
      display: block;
    }
    .ws-q-img.svg-img {
      height: 112px;
      width: auto;
      min-width: 92px;
    }
    .ws-q-img.compact {
      max-height: 112px;
      max-width: 165px;
    }
    .ws-q-img.compact.svg-img {
      height: 104px;
      min-width: 96px;
    }
    .ws-q-img.wide {
      max-height: 185px;
      max-width: 540px;
    }
    .ws-q-img.wide.svg-img {
      height: 158px;
      max-width: 540px;
    }
    .ws-opts-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 22px;
      padding-left: 28px;
      margin-top: 6px;
    }
    .ws-opts-grid.single-col {
      grid-template-columns: 1fr;
    }
    .ws-opts-grid.pic-grid {
      grid-template-columns: repeat(auto-fit, minmax(138px, 1fr));
      gap: 10px;
    }
    .ws-opt {
      display: flex;
      align-items: baseline;
      gap: 8px;
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15.5px;
      font-weight: 700;
      color: ${ink};
      line-height: 1.5;
    }
    .ws-opt-pic-card {
      border: 1.5px solid ${hairline};
      border-radius: 12px;
      padding: 8px;
      background: #FFFFFF;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      text-align: center;
    }
    .ws-opt-pic-top {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 6px;
    }
    .ws-opt-pic-img {
      max-height: 88px;
      max-width: 100%;
      object-fit: contain;
      border-radius: 6px;
      display: block;
    }
    .ws-opt-bubble {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: 999px;
      background: ${primarySoft};
      border: 1.5px solid ${primary};
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 13px;
      font-weight: 800;
      color: ${primary};
      flex-shrink: 0;
      line-height: 1;
    }
    .ws-wordbank {
      margin: 6px 0 8px 28px;
      padding: 8px 14px;
      border: 1.5px dashed ${wbBorder};
      border-radius: 10px;
      background: ${wbBg};
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: ${ink};
      display: flex;
      flex-wrap: wrap;
      gap: 5px 12px;
    }
    .ws-wb-sep {
      color: ${wbBorder};
      font-weight: 400;
    }
    .ws-reorder-tokens {
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15.5px;
      font-weight: 700;
      color: ${primary};
      margin-bottom: 6px;
      line-height: 1.65;
    }
    .ws-write-line {
      height: 32px;
      border-bottom: 1.5px dotted ${border};
      width: 100%;
    }
    .ws-example-note {
      margin: 2px 0 5px 28px;
      padding: 4px 10px;
      border-left: 3px solid ${primary};
      background: ${primarySoft};
      border-radius: 0 6px 6px 0;
      font-family: "Nunito", sans-serif;
      font-size: 13.5px;
      color: ${ink};
      line-height: 1.45;
    }
    .ws-cue-box {
      margin: 4px 0 6px 28px;
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15px;
      font-weight: 700;
      color: ${primary};
      line-height: 1.55;
    }
    .ws-labeled-lines {
      padding-left: 28px;
      margin-top: 6px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .ws-labeled-row {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }
    .ws-labeled-row.group-gap {
      margin-top: 8px;
    }
    .ws-line-label {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 15px;
      font-weight: 800;
      color: ${primary};
      white-space: nowrap;
      line-height: 1.1;
      padding-bottom: 2px;
      min-width: 24px;
    }
    .ws-labeled-row .ws-write-line {
      flex: 1;
    }
    .ws-cloze-text {
      padding-left: 28px;
      margin-top: 4px;
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 15.5px;
      line-height: 2.25;
      color: ${ink};
    }
    .ws-inline-blank {
      display: inline-block;
      min-width: 116px;
      border-bottom: 1.5px dotted ${border};
      margin: 0 4px;
      vertical-align: baseline;
      height: 18px;
    }
    .ws-inline-blank.short {
      min-width: 84px;
    }
    .ws-inline-blank.wide {
      min-width: 165px;
    }
    .ws-ipa-row {
      display: flex;
      align-items: flex-end;
      gap: 12px;
      padding-left: 28px;
      margin-top: 6px;
    }
    .ws-ipa-token {
      font-family: "Nunito", "Segoe UI", Arial, sans-serif;
      font-size: 18px;
      font-weight: 800;
      color: ${primary};
      letter-spacing: 0.02em;
      line-height: 1.25;
    }
    .ws-ipa-arrow {
      font-family: "Nunito", "Segoe UI", Arial, sans-serif;
      font-size: 18px;
      font-weight: 800;
      color: ${muted};
      line-height: 1.25;
    }
    .ws-ipa-line {
      display: inline-block;
      width: 220px;
      border-bottom: 1.5px dotted ${border};
      height: 24px;
    }
    .ws-tf-row {
      display: flex;
      align-items: center;
      gap: 28px;
      padding-left: 28px;
      margin-top: 6px;
      font-family: "Nunito", sans-serif;
      font-size: 14.5px;
      font-weight: 800;
      color: ${ink};
    }
    .ws-check-box {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 1.75px solid ${primary};
      border-radius: 4px;
      vertical-align: -3px;
      margin-right: 6px;
      background: #FFFFFF;
    }
    .ws-match-table {
      width: calc(100% - 28px);
      margin: 6px 0 6px 28px;
      border-collapse: collapse;
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 14.5px;
    }
    .ws-match-table th {
      background: ${primarySoft};
      color: ${primary};
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 14px;
      font-weight: 800;
      text-align: left;
      padding: 6px 10px;
      border: 1.5px solid ${hairline};
    }
    .ws-match-table td {
      padding: 6px 10px;
      border: 1.5px solid ${hairline};
      vertical-align: middle;
      width: 50%;
    }
    .ws-match-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ws-match-thumb {
      width: 52px;
      height: 52px;
      object-fit: contain;
      border-radius: 6px;
      border: 1px solid ${hairline};
      background: #FFFFFF;
      padding: 2px;
      flex-shrink: 0;
    }
    .ws-match-ans {
      padding-left: 28px;
      font-family: "Nunito", sans-serif;
      font-size: 14px;
      font-weight: 800;
      color: ${muted};
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-top: 6px;
    }
    .ws-colsort-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      padding-left: 28px;
      margin-top: 8px;
    }
    .ws-colsort-box {
      border: 1.5px solid ${hairline};
      border-radius: 10px;
      padding: 8px 12px 12px 12px;
      background: #FFFFFF;
    }
    .ws-colsort-title {
      font-family: "Nunito", "Segoe UI", Arial, sans-serif;
      font-size: 15px;
      font-weight: 800;
      color: ${primary};
      border-bottom: 1.5px solid ${hairline};
      padding-bottom: 5px;
      margin-bottom: 4px;
      text-align: center;
    }
    .ws-colsort-line {
      height: 29px;
      border-bottom: 1.5px dotted ${border};
      width: 100%;
    }
    .ws-imgnum-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 8px;
      padding-left: 28px;
      margin-top: 8px;
    }
    .ws-imgnum-card {
      border: 1.5px solid ${hairline};
      border-radius: 10px;
      padding: 6px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      background: #FFFFFF;
    }
    .ws-imgnum-img {
      height: 64px;
      max-width: 100%;
      object-fit: contain;
    }
    .ws-imgnum-slot {
      width: 28px;
      height: 24px;
      border: 1.5px solid ${primary};
      border-radius: 6px;
      background: ${primaryTint};
    }
    .ws-answer-header {
      padding-bottom: 10px;
      margin-bottom: 12px;
      border-bottom: 2px solid ${isMono ? '#111827' : '#6EE7B7'};
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .ws-answer-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .ws-answer-title {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-size: 18px;
      font-weight: 800;
      color: ${ansText};
      margin: 0;
      line-height: 1.2;
    }
    .ws-answer-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 22px;
    }
    .ws-answer-grid.with-exp {
      grid-template-columns: 1fr;
    }
    .ws-ans-row {
      font-family: "Andika", "Nunito", sans-serif;
      font-size: 14.5px;
      line-height: 1.55;
      padding: 5px 0;
      border-bottom: 1px solid #F1F5F9;
    }
    .ws-ans-num {
      font-family: "Baloo 2", "Nunito", sans-serif;
      font-weight: 800;
      color: ${primary};
      font-variant-numeric: tabular-nums;
      margin-right: 5px;
    }
    .ws-ans-val {
      font-weight: 800;
      color: ${ansText};
    }
    .ws-ans-extra {
      font-family: "Nunito", sans-serif;
      font-size: 13px;
      color: ${muted};
      margin-top: 2px;
      padding-left: 16px;
    }
    .ws-page-sheet {
      width: ${A4_PAGE_WIDTH_PX}px;
      height: ${A4_PAGE_HEIGHT_PX}px;
      background: #FFFFFF;
      padding: ${A4_PAD_TOP_PX}px ${A4_PAD_X_PX}px ${A4_FOOTER_RESERVE_PX}px ${A4_PAD_X_PX}px;
      position: relative;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .ws-page-content {
      flex: 1;
      overflow: hidden;
    }
    .ws-page-footer {
      position: absolute;
      left: ${A4_PAD_X_PX}px;
      right: ${A4_PAD_X_PX}px;
      bottom: 12px;
      padding-top: 5px;
      border-top: 1px solid ${hairline};
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "Nunito", sans-serif;
      font-size: 11px;
      font-weight: 700;
      color: ${muted};
      font-variant-numeric: tabular-nums;
    }
  `;
}

function renderTopBarHtml(themeMode: WorksheetThemeMode): string {
  if (themeMode === 'monochrome') {
    return `<div class="ws-top-rainbow"></div>`;
  }
  return `
    <div class="ws-top-rainbow">
      <div class="ws-top-seg" style="background:#0EA5E9;"></div>
      <div class="ws-top-seg" style="background:#F59E0B;"></div>
      <div class="ws-top-seg" style="background:#10B981;"></div>
      <div class="ws-top-seg" style="background:#F43F5E;"></div>
    </div>
  `;
}

function renderSectionHeaderHtml(
  sec: OrganizedWorksheetSection,
  themeMode: WorksheetThemeMode
): string {
  const isMono = themeMode === 'monochrome';
  const meta = SECTION_META[sec.id];
  const bg = isMono ? '#F3F4F6' : meta.bgPlayful;
  const accent = isMono ? '#111827' : meta.accentPlayful;
  const borderColor = isMono ? '#9CA3AF' : meta.borderPlayful;
  return `
    <div class="ws-section-head" style="background:${bg};border-color:${borderColor};">
      <span class="ws-section-title" style="color:${accent};">PART ${sec.roman}. ${sec.titleEn}</span>
      <span class="ws-section-sub">${sec.titleVi} · ${sec.entries.length} câu</span>
    </div>
  `;
}

function renderPassageBlockHtml(
  passage: PassageItem,
  absoluteOrigin: boolean
): string {
  const imgUrl = resolvePrintableImageUrl(passage.imageAsset, absoluteOrigin);
  return `
    <div class="ws-passage-box">
      <div class="ws-passage-head">Bài đọc · ${escapeHtml(passage.title || 'Reading Passage')}</div>
      ${
        imgUrl
          ? `<div class="ws-passage-img-wrap"><img class="ws-passage-img" src="${escapeHtml(
              imgUrl
            )}" alt="${escapeHtml(passage.title || 'Reading illustration')}" onerror="this.style.display='none'" /></div>`
          : ''
      }
      <p class="ws-passage-body">${escapeHtml(passage.content)}</p>
    </div>
  `;
}

function isGenericInstructionText(text: string): boolean {
  const clean = text.trim();
  if (!clean) return false;
  if (clean.includes('____') || clean.includes('"')) return false;
  return /^(?:choose|circle|find|select|pick|mark|read and choose|look and choose|listen and choose)\s+(?:the\s+)?(?:word|odd one out|best answer|correct answer|sentence|picture|one|stressed)/i.test(
    clean
  );
}

function isGenericFillInstruction(text: string): boolean {
  const clean = text.trim();
  if (!clean) return true;
  return /^(?:fill in the blanks?|complete the sentences?|complete the sentence|write the correct answers?|write your answer|answer the questions?)\.?$/i.test(
    clean
  );
}

function extractExampleFromInstruction(instr: string): {
  cleanedInstr: string;
  exampleText?: string;
} {
  const trimmed = instr.trim();
  if (!trimmed) return { cleanedInstr: '' };
  const match = trimmed.match(/\s*\(\s*(?:Example|e\.g\.|Ví dụ)\s*[:,-]\s*([^)]+)\)\.?/i);
  if (!match) {
    return { cleanedInstr: trimmed };
  }
  const exampleText = match[1].trim().replace(/\.$/, '') + (match[1].trim().endsWith('?') ? '' : '.');
  let cleanedInstr = trimmed.replace(match[0], '').trim();
  if (cleanedInstr && !/[.?!:]$/.test(cleanedInstr)) {
    cleanedInstr += '.';
  }
  return { cleanedInstr, exampleText };
}

function parsePromptCueLine(qText: string): {
  cueWords?: string;
  taskNote?: string;
} | null {
  const trimmed = qText.trim();
  if (!/^prompt\s*:/i.test(trimmed)) return null;
  const body = trimmed.replace(/^prompt\s*:\s*/i, '').trim();
  const parenMatch = body.match(/^\(([^)]+)\)\s*(?:[—–-]\s*(.+))?$/);
  if (parenMatch) {
    return {
      cueWords: parenMatch[1].trim(),
      taskNote: parenMatch[2]?.trim(),
    };
  }
  const dashSplit = body.split(/\s+[—–]\s+/);
  if (dashSplit.length >= 2) {
    return {
      cueWords: dashSplit[0].trim(),
      taskNote: dashSplit.slice(1).join(' — ').trim(),
    };
  }
  return { cueWords: body };
}

function isLabeledMultiLineSegments(segments?: string[]): boolean {
  if (!segments || segments.length < 2) return false;
  const lastSeg = segments[segments.length - 1].trim();
  if (lastSeg.length > 2) return false;
  const labelPattern =
    /^(?:[AB]:|Q:|Question:|Answer:|Câu hỏi:|Trả lời:|Câu trả lời:|Đáp án:|Viết lại:|\(-\):?|\(\?\):?|Vs\/Ves:|V-ing:|\d+\.)$/i;
  for (let i = 0; i < segments.length - 1; i++) {
    const cleaned = segments[i].replace(/^[\s–—\-|/\n]+/, '').trim();
    if (!labelPattern.test(cleaned)) {
      return false;
    }
  }
  return true;
}

function getExpectedWriteLineCount(q: QuestionItem): number {
  const candidate =
    q.acceptedAnswers?.[0] ||
    q.errorCorrection?.correctedSentence ||
    (q.wordTokens && q.wordTokens.length > 0 ? q.wordTokens.join(' ') : '') ||
    '';
  const clean = stripRichMarkup(candidate).trim();
  if (!clean) {
    return q.questionType === 'Translation' || q.questionType === 'WordReorder' ? 2 : 1;
  }
  if (clean.includes('\n') || clean.includes(' – ') || clean.length >= 38) {
    return 2;
  }
  if (
    (q.questionType === 'Translation' ||
      q.questionType === 'WordReorder' ||
      q.questionType === 'ErrorCorrection') &&
    clean.length >= 32
  ) {
    return 2;
  }
  return 1;
}

function renderInlineBlanksInRichText(text: string): string {
  const chunks = text.split(/(_{3,})/);
  return chunks
    .map((chunk) => {
      if (/^_{3,}$/.test(chunk)) {
        return '<span class="ws-inline-blank"></span>';
      }
      return renderRichHtml(chunk);
    })
    .join('');
}

interface CleanWorksheetStem {
  primaryLine: string;
  exampleLine?: string;
  cueLine?: string;
  secondaryLine?: string;
  ipaToken?: string;
}

function buildCleanWorksheetStem(q: QuestionItem): CleanWorksheetStem {
  const normalized = getNormalizedQuestionPrompt(q);
  const rawInstr = normalized.instructionEn.trim();
  const qText = normalized.questionTextEn.trim();
  const { cleanedInstr, exampleText } = extractExampleFromInstruction(rawInstr);

  // Case 0A: IPA phonetic transcription -> English word (e.g. "/lʌntʃ/  →  ______")
  const ipaMatch = qText.match(/^(\/[^/\n]+\/)\s*(?:→|->)\s*_+\s*$/);
  if (ipaMatch) {
    return {
      primaryLine:
        cleanedInstr || 'Look at the phonetic transcription (IPA) and write the English word.',
      exampleLine: exampleText,
      ipaToken: ipaMatch[1],
    };
  }

  // Case 0B: Guided writing prompt ("Prompt: (she / a village / quiet) — Ask and answer...")
  const promptCue = parsePromptCueLine(qText);
  if (promptCue) {
    const mainInstruction =
      cleanedInstr ||
      promptCue.taskNote ||
      'Write a question and answer using the prompt below.';
    return {
      primaryLine: mainInstruction,
      exampleLine: exampleText,
      cueLine: promptCue.cueWords ? `Cues: ${promptCue.cueWords}` : undefined,
    };
  }

  // Case 0C: Multi-turn Q&A writing whose instruction was normalized to generic "Fill in the blanks."
  if (
    isLabeledMultiLineSegments(q.sentenceSegments) &&
    isGenericFillInstruction(cleanedInstr) &&
    qText
  ) {
    const hasQAPair = q.sentenceSegments!.some((s) =>
      /(?:A:|B:|Câu hỏi:|Trả lời:|Question:|Answer:)/i.test(s)
    );
    return {
      primaryLine: hasQAPair
        ? 'Write the question and answer using the cues.'
        : 'Write complete sentences using the cues.',
      exampleLine: exampleText,
      cueLine: qText.replace(/^Gợi ý:\s*/i, 'Cues: '),
    };
  }

  // Case 1: Empty questionText OR questionText merely repeats a generic task instruction
  if (!qText || isGenericInstructionText(qText)) {
    const cleanMain = (cleanedInstr || qText).replace(/:$/, '.');
    return { primaryLine: cleanMain, exampleLine: exampleText };
  }

  // Case 2: Self-contained Choice / Reading / Listening / TrueFalse stem
  // Never prepend redundant or conflicting workbook instructions like "Mark the primary stress (')..."
  if (
    q.questionType === 'MultipleChoice' ||
    q.questionType === 'MultipleAcceptedChoice' ||
    q.questionType === 'ReadingComprehension' ||
    q.questionType === 'ListeningChoice' ||
    q.questionType === 'TrueFalse' ||
    q.questionType === 'ReadingTrueFalse'
  ) {
    return {
      primaryLine: qText,
    };
  }

  // Case 3: Translation / WordForm / FillMissingLetters / ClockSetting where instruction clarifies the task
  if (
    q.questionType === 'Translation' ||
    q.questionType === 'WordForm' ||
    q.questionType === 'FillMissingLetters' ||
    q.questionType === 'ClockSetting'
  ) {
    return {
      primaryLine: cleanedInstr || qText,
      exampleLine: exampleText,
      secondaryLine: cleanedInstr && qText !== cleanedInstr ? qText : undefined,
    };
  }

  // Case 4: FillBlank / MultipleBlanks / WordBankCompletion
  const hasSpecificInstr = Boolean(cleanedInstr) && !isGenericFillInstruction(cleanedInstr);
  const qTextIsSelfContained = qText.includes('___') || qText.endsWith('?');

  if (hasSpecificInstr && cleanedInstr.toLowerCase() !== qText.toLowerCase()) {
    return {
      primaryLine: cleanedInstr,
      exampleLine: exampleText,
      secondaryLine: qText,
    };
  }

  if (qTextIsSelfContained) {
    return {
      primaryLine: qText,
      exampleLine: exampleText,
    };
  }

  // Fallback for short cues (e.g. "Word: sunny", "Base verb: watch")
  if (cleanedInstr && cleanedInstr.toLowerCase() !== qText.toLowerCase()) {
    return {
      primaryLine: cleanedInstr,
      exampleLine: exampleText,
      secondaryLine: qText,
    };
  }

  return { primaryLine: qText || cleanedInstr, exampleLine: exampleText };
}

function renderQuestionOnlyHtml(
  entry: OrganizedQuestionEntry,
  themeMode: WorksheetThemeMode,
  absoluteOrigin: boolean
): string {
  const q = entry.question;
  const stem = buildCleanWorksheetStem(q);
  const isListening =
    q.questionType === 'ListeningChoice' ||
    q.questionType === 'ListeningDictation' ||
    q.questionType === 'ListeningNumbering';
  const reorderTokens =
    q.wordTokens && q.wordTokens.length > 0
      ? q.wordTokens
      : q.letterTiles && q.letterTiles.length > 0
      ? q.letterTiles
      : undefined;
  const errorSentence = q.errorCorrection
    ? q.errorCorrection.sentenceTokens.join(' ')
    : undefined;

  const isInlineFillQuestion =
    q.questionType === 'FillBlank' ||
    q.questionType === 'WordForm' ||
    q.questionType === 'WordBankCompletion' ||
    q.questionType === 'ListeningDictation';
  const primaryHasInlineBlank = isInlineFillQuestion && /_{3,}/.test(stem.primaryLine);
  const secondaryHasInlineBlank =
    isInlineFillQuestion && Boolean(stem.secondaryLine && /_{3,}/.test(stem.secondaryLine));

  // Resolve attached images (q.imageAssets) and/or Clock SVG (q.clockData)
  const resolvedImages = (q.imageAssets || [])
    .map((id) => {
      const url = resolvePrintableImageUrl(id, absoluteOrigin);
      if (!url) return null;
      return {
        id,
        url,
        isSvg: /\.svg(?:$|\?)/i.test(url),
        isWide:
          id.startsWith('wb-scene-') ||
          id.includes('-map') ||
          id.includes('wb-adv-scene-'),
      };
    })
    .filter((item): item is { id: string; url: string; isSvg: boolean; isWide: boolean } =>
      Boolean(item)
    );

  const hasOptionImages = Boolean(
    q.options && q.options.some((o) => Boolean(resolvePrintableImageUrl(o.imageAsset, absoluteOrigin)))
  );

  const isSingleCompactVisual =
    (resolvedImages.length === 1 && !resolvedImages[0].isWide && !q.clockData) ||
    (resolvedImages.length === 0 && Boolean(q.clockData));

  const isLongParagraphCloze =
    Boolean(q.sentenceSegments?.length) &&
    !isLabeledMultiLineSegments(q.sentenceSegments) &&
    q.sentenceSegments!.join(' ').length > 95;

  const hasFullWidthStructure = Boolean(
    isLongParagraphCloze ||
      q.wordBank?.length ||
      q.columnSort ||
      q.imageNumbering ||
      q.matchingPairs?.length ||
      hasOptionImages
  );

  // Decide image layout by question context:
  // - Side-by-side (image on LEFT, workspace on RIGHT) for single compact visual tasks:
  //   LetterReorder, WordReorder, FillMissingLetters, ClockReading, MCQ, TrueFalse, Q&A A:/B:, FillBlank, ErrorCorrection
  // - Centered showcase for wide scenes, multi-image rows, wordbank/paragraph cloze, tables & picture-option grids
  const useSideBySideVisual = isSingleCompactVisual && !hasFullWidthStructure;
  const shouldCenterMedia =
    !useSideBySideVisual &&
    (resolvedImages.length > 1 ||
      resolvedImages.some((i) => i.isWide) ||
      isLongParagraphCloze ||
      Boolean(q.wordBank?.length));

  const buildVisualFramesHtml = (compact: boolean): string => {
    const imgsHtml = resolvedImages
      .map(
        (img) => `
          <div class="ws-q-img-frame">
            <img
              class="ws-q-img ${img.isWide ? 'wide' : ''} ${compact ? 'compact' : ''} ${
          img.isSvg ? 'svg-img' : ''
        }"
              src="${escapeHtml(img.url)}"
              alt="Minh họa câu ${entry.displayNumber}"
              onerror="this.parentElement.style.display='none'"
            />
          </div>
        `
      )
      .join('');
    const clockHtml = q.clockData
      ? `<div class="ws-q-img-frame">${buildInlineClockSvgHtml(
          q.clockData.hour,
          q.clockData.minute,
          q.clockData.mode,
          themeMode
        )}</div>`
      : '';
    return `${imgsHtml}${clockHtml}`;
  };

  let hasBuiltInWritingArea = false;
  const parts: string[] = [];

  const listeningTag = isListening && !stem.primaryLine ? `<span class="ws-q-instr">[Listening]</span>` : '';
  const primaryHtml = `<span class="ws-q-text">${
    primaryHasInlineBlank
      ? renderInlineBlanksInRichText(stem.primaryLine)
      : renderRichHtml(stem.primaryLine)
  }</span>`;
  const wordFormBaseHtml = q.wordFormBase
    ? ` <strong>(${escapeHtml(q.wordFormBase)})</strong>`
    : '';

  parts.push(`
    <div class="ws-q-item">
      <div class="ws-q-stem">
        <span class="ws-q-num">${entry.displayNumber}.</span>
        <div class="ws-q-body">${listeningTag}${primaryHtml}${wordFormBaseHtml}</div>
      </div>
  `);

  if (stem.exampleLine) {
    parts.push(
      `<div class="ws-example-note"><strong>Example:</strong> ${renderRichHtml(
        stem.exampleLine
      )}</div>`
    );
  }

  if (stem.cueLine) {
    parts.push(`<div class="ws-cue-box">${renderRichHtml(stem.cueLine)}</div>`);
  }

  const bodyParts: string[] = [];

  if (stem.secondaryLine) {
    bodyParts.push(
      `<div class="ws-indent" style="font-weight:700;${
        secondaryHasInlineBlank ? 'line-height:2.1;' : ''
      }">${
        secondaryHasInlineBlank
          ? renderInlineBlanksInRichText(stem.secondaryLine)
          : renderRichHtml(stem.secondaryLine)
      }</div>`
    );
  }

  if (stem.ipaToken) {
    bodyParts.push(`
      <div class="ws-ipa-row">
        <span class="ws-ipa-token">${escapeHtml(stem.ipaToken)}</span>
        <span class="ws-ipa-arrow">→</span>
        <span class="ws-ipa-line"></span>
      </div>
    `);
    hasBuiltInWritingArea = true;
  }

  if (!useSideBySideVisual && (resolvedImages.length > 0 || q.clockData)) {
    bodyParts.push(
      `<div class="ws-media-row ${shouldCenterMedia ? 'centered' : ''}">${buildVisualFramesHtml(
        false
      )}</div>`
    );
  }

  if (q.sentenceSegments && q.sentenceSegments.length > 1) {
    if (isLabeledMultiLineSegments(q.sentenceSegments)) {
      const rowsHtml: string[] = [];
      for (let i = 0; i < q.sentenceSegments.length - 1; i++) {
        const rawSeg = q.sentenceSegments[i];
        const hasGroupBreak = i > 0 && /(?:\||\n|\/)/.test(rawSeg);
        const cleanLabel = rawSeg.replace(/^[\s–—\-|/\n]+/, '').trim();
        const expectedLen = q.blanks?.[i]?.acceptedAnswers?.[0]?.length || 0;
        rowsHtml.push(`
          <div class="ws-labeled-row ${hasGroupBreak ? 'group-gap' : ''}">
            <span class="ws-line-label">${escapeHtml(cleanLabel)}</span>
            <div class="ws-write-line"></div>
          </div>
        `);
        if (expectedLen >= 52) {
          rowsHtml.push(`
            <div class="ws-labeled-row">
              <span class="ws-line-label"></span>
              <div class="ws-write-line"></div>
            </div>
          `);
        }
      }
      bodyParts.push(`<div class="ws-labeled-lines">${rowsHtml.join('')}</div>`);
      hasBuiltInWritingArea = true;
    } else {
      const clozeParts: string[] = [];
      for (let i = 0; i < q.sentenceSegments.length; i++) {
        if (q.sentenceSegments[i]) {
          clozeParts.push(renderRichHtml(q.sentenceSegments[i]));
        }
        if (i < q.sentenceSegments.length - 1) {
          const expectedLen = q.blanks?.[i]?.acceptedAnswers?.[0]?.length || 0;
          const sizeClass =
            expectedLen >= 13 ? 'wide' : expectedLen > 0 && expectedLen <= 4 ? 'short' : '';
          clozeParts.push(`<span class="ws-inline-blank ${sizeClass}"></span>`);
        }
      }
      bodyParts.push(`<div class="ws-cloze-text">${clozeParts.join('')}</div>`);
      hasBuiltInWritingArea = true;
    }
  }

  if (errorSentence) {
    bodyParts.push(`<div class="ws-indent">${renderRichHtml(errorSentence)}</div>`);
  }
  if (q.missingLetterTemplate) {
    bodyParts.push(
      `<div class="ws-indent" style="font-weight:800;letter-spacing:0.18em;font-size:17.5px;">${escapeHtml(
        q.missingLetterTemplate
      )}</div>`
    );
  }
  if (q.wordHighlight) {
    bodyParts.push(
      `<div class="ws-indent">(${escapeHtml(q.wordHighlight.targetLabel)}) ${escapeHtml(
        q.wordHighlight.sentenceText
      )}</div>`
    );
  }

  if (q.wordBank && q.wordBank.length > 0) {
    const bankItems = q.wordBank
      .map(
        (w, i) =>
          `${escapeHtml(w)}${i < q.wordBank!.length - 1 ? '<span class="ws-wb-sep">|</span>' : ''}`
      )
      .join('');
    bodyParts.push(`<div class="ws-wordbank">${bankItems}</div>`);
  }

  if (q.columnSort) {
    const itemsHtml = q.columnSort.items
      .map(
        (it, i) =>
          `${escapeHtml(it.text)}${
            i < q.columnSort!.items.length - 1 ? '<span class="ws-wb-sep">|</span>' : ''
          }`
      )
      .join('');
    const colCount = Math.max(1, q.columnSort.columns.length);
    const writeLinesPerCol = Math.max(4, Math.ceil(q.columnSort.items.length / colCount) + 1);
    const colLinesHtml = Array.from(
      { length: writeLinesPerCol },
      () => `<div class="ws-colsort-line"></div>`
    ).join('');
    const colsHtml = q.columnSort.columns
      .map(
        (col) => `
          <div class="ws-colsort-box">
            <div class="ws-colsort-title">${escapeHtml(col.title)}</div>
            ${colLinesHtml}
          </div>
        `
      )
      .join('');
    bodyParts.push(`<div class="ws-wordbank">${itemsHtml}</div>`);
    bodyParts.push(`<div class="ws-colsort-grid">${colsHtml}</div>`);
  }

  if (q.imageNumbering) {
    const wordsHtml = q.imageNumbering.words
      .map(
        (w, i) =>
          `<strong>${w.number}.</strong> ${escapeHtml(w.label)}${
            i < q.imageNumbering!.words.length - 1 ? '<span class="ws-wb-sep">|</span>' : ''
          }`
      )
      .join('');
    const picsHtml = q.imageNumbering.pictures
      .map((pic) => {
        const url = resolvePrintableImageUrl(pic.imageAsset, absoluteOrigin);
        return `
          <div class="ws-imgnum-card">
            ${
              url
                ? `<img class="ws-imgnum-img" src="${escapeHtml(url)}" alt="${escapeHtml(
                    pic.altVi
                  )}" onerror="this.style.display='none'" />`
                : `<div style="font-size:11px;color:#64748B;">${escapeHtml(pic.altVi)}</div>`
            }
            <div class="ws-imgnum-slot"></div>
          </div>
        `;
      })
      .join('');
    bodyParts.push(`<div class="ws-wordbank">${wordsHtml}</div>`);
    bodyParts.push(`<div class="ws-imgnum-grid">${picsHtml}</div>`);
  }

  if (reorderTokens && reorderTokens.length > 0) {
    const lineCount = getExpectedWriteLineCount(q);
    const linesHtml = Array.from({ length: lineCount }, () => `<div class="ws-write-line"></div>`).join('');
    bodyParts.push(`
      <div class="ws-indent">
        <div class="ws-reorder-tokens">${reorderTokens.map(escapeHtml).join('  /  ')}</div>
        ${linesHtml}
      </div>
    `);
    hasBuiltInWritingArea = true;
  }

  if (q.options && q.options.length > 0) {
    if (hasOptionImages) {
      const TIME_CUE_CLOCK: Record<string, string> = {
        morning: '07:00',
        noon: '12:00',
        afternoon: '15:30',
        evening: '20:00',
      };
      const picOptsHtml = q.options
        .map((opt, idx) => {
          const optImg = resolvePrintableImageUrl(opt.imageAsset, absoluteOrigin);
          const timeText = opt.timeOfDayCue ? TIME_CUE_CLOCK[opt.timeOfDayCue] : '';
          return `
            <div class="ws-opt-pic-card">
              <div class="ws-opt-pic-top" style="justify-content:space-between;">
                <span class="ws-opt-bubble">${String.fromCharCode(65 + idx)}</span>
                ${
                  timeText
                    ? `<span style="font-size:12px;font-weight:800;padding:2px 7px;border-radius:6px;border:1px solid #CBD5E1;background:#F8FAFC;color:#334155;">${timeText}</span>`
                    : !optImg && opt.text
                      ? `<span style="font-size:14px;font-weight:700;">${renderRichHtml(opt.text)}</span>`
                      : ''
                }
              </div>
              ${
                optImg
                  ? `<img class="ws-opt-pic-img" src="${escapeHtml(optImg)}" alt="Option ${String.fromCharCode(
                      65 + idx
                    )}" onerror="this.style.display='none'" />`
                  : ''
              }
            </div>
          `;
        })
        .join('');
      bodyParts.push(`<div class="ws-opts-grid pic-grid">${picOptsHtml}</div>`);
    } else {
      const singleCol = shouldUseSingleColumnOptions(q) || (useSideBySideVisual && q.options.length <= 2);
      const optsHtml = q.options
        .map(
          (opt, idx) => `
            <div class="ws-opt">
              <span class="ws-opt-bubble">${String.fromCharCode(65 + idx)}</span>
              <span>${renderRichHtml(opt.text)}</span>
            </div>
          `
        )
        .join('');
      bodyParts.push(`<div class="ws-opts-grid ${singleCol ? 'single-col' : ''}">${optsHtml}</div>`);
    }
  }

  if (
    !q.options?.length &&
    (q.questionType === 'TrueFalse' || q.questionType === 'ReadingTrueFalse')
  ) {
    bodyParts.push(`
      <div class="ws-tf-row">
        <span><span class="ws-check-box"></span>True</span>
        <span><span class="ws-check-box"></span>False</span>
      </div>
    `);
  }

  if (q.matchingPairs && q.matchingPairs.length > 0 && entry.shuffledRightColumn) {
    const rowsHtml = q.matchingPairs
      .map((pair, idx) => {
        const right = entry.shuffledRightColumn![idx];
        const leftImg = resolvePrintableImageUrl(pair.leftImageAsset, absoluteOrigin);
        const rightImg = resolvePrintableImageUrl(right.rightImageAsset, absoluteOrigin);
        return `
          <tr>
            <td>
              <div class="ws-match-cell">
                <strong>${idx + 1}.</strong>
                ${
                  leftImg
                    ? `<img class="ws-match-thumb" src="${escapeHtml(
                        leftImg
                      )}" alt="${escapeHtml(pair.leftText)}" onerror="this.style.display='none'" />`
                    : ''
                }
                <span>${escapeHtml(pair.leftText)}</span>
              </div>
            </td>
            <td>
              <div class="ws-match-cell">
                <strong>${right.letter}.</strong>
                ${
                  rightImg
                    ? `<img class="ws-match-thumb" src="${escapeHtml(
                        rightImg
                      )}" alt="${escapeHtml(right.rightText)}" onerror="this.style.display='none'" />`
                    : ''
                }
                <span>${escapeHtml(right.rightText)}</span>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
    const ansSlots = q.matchingPairs
      .map((_, idx) => `<span>${idx + 1} – ______</span>`)
      .join('');
    bodyParts.push(`
      <table class="ws-match-table">
        <thead><tr><th>Column A</th><th>Column B</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div class="ws-match-ans"><strong>Answers:</strong> ${ansSlots}</div>
    `);
  }

  const expectedSingleAnswerLen = stripRichMarkup(q.acceptedAnswers?.[0] || '').trim().length;
  const inlineBlankIsEnough =
    (primaryHasInlineBlank || secondaryHasInlineBlank) && expectedSingleAnswerLen <= 22;

  if (
    !hasBuiltInWritingArea &&
    !inlineBlankIsEnough &&
    !q.options?.length &&
    !reorderTokens?.length &&
    !q.matchingPairs?.length &&
    !q.columnSort &&
    !q.imageNumbering &&
    q.questionType !== 'TrueFalse' &&
    q.questionType !== 'ReadingTrueFalse' &&
    q.questionType !== 'ClockSetting'
  ) {
    const lineCount = getExpectedWriteLineCount(q);
    const linesHtml = Array.from({ length: lineCount }, () => `<div class="ws-write-line"></div>`).join('');
    bodyParts.push(`<div class="ws-indent">${linesHtml}</div>`);
  }

  if (useSideBySideVisual && (resolvedImages.length > 0 || q.clockData)) {
    parts.push(`
      <div class="ws-split-visual">
        <div class="ws-split-media">${buildVisualFramesHtml(true)}</div>
        <div class="ws-split-content">${bodyParts.join('')}</div>
      </div>
    `);
  } else {
    parts.push(bodyParts.join(''));
  }

  parts.push(`</div>`);
  return parts.join('');
}

function splitTopLevelDotParts(raw: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '(') {
      depth += 1;
      current += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (depth === 0 && raw.slice(i, i + 3) === ' · ') {
      if (current.trim()) parts.push(current.trim());
      current = '';
      i += 2;
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function renderMastheadHtml(
  options: WorksheetExportOptions,
  absoluteOrigin = false
): string {
  const scopeParts = splitTopLevelDotParts(options.scopeSummary || '');
  const primaryScope = scopeParts[0] || options.scopeSummary;
  const extraScopeParts = scopeParts.slice(1);

  const metaLines: string[] = [
    `· Phạm vi: ${primaryScope}`,
    `· ${[...extraScopeParts, `Tổng: ${options.questions.length} câu`].join(' · ')}`,
    `· ${[
      options.timeLimitMinutes ? `Thời gian: ${options.timeLimitMinutes} phút` : null,
      `Mã đề: ${options.examCode}`,
    ]
      .filter(Boolean)
      .join(' · ')}`,
  ];

  const metaHtml = metaLines
    .map((line) => `<div class="ws-meta-row">${escapeHtml(line)}</div>`)
    .join('');

  const gradeBoxHtml = options.includeStudentHeader
    ? `
      <div class="ws-grade-box">
        <div class="ws-score-col">
          <div class="ws-box-head">Điểm</div>
          <div class="ws-box-body">
            <div class="ws-stars-row">☆☆☆☆☆</div>
          </div>
        </div>
        <div class="ws-remark-col">
          <div class="ws-box-head">Lời khen của GV</div>
          <div class="ws-box-body">
            <div class="ws-box-lines">
              <div class="ws-box-line"></div>
              <div class="ws-box-line"></div>
              <div class="ws-box-line"></div>
            </div>
          </div>
        </div>
      </div>
    `
    : '';

  const studentStripHtml = options.includeStudentHeader
    ? `
      <div class="ws-student-strip">
        <div class="ws-field ws-field-name">
          <span>Họ và tên:</span>
          <span class="ws-field-line"></span>
        </div>
        <div class="ws-field ws-field-class">
          <span>Lớp:</span>
          <span class="ws-field-line"></span>
        </div>
        <div class="ws-field ws-field-date">
          <span>Ngày:</span>
          <span class="ws-field-line"></span>
        </div>
      </div>
    `
    : '';

  return `
    <div class="ws-masthead">
      ${renderTopBarHtml(options.themeMode)}
      <div class="ws-head-grid">
        <div class="ws-head-left">
          ${buildBrandLogoHtml(options.themeMode, absoluteOrigin, 'lg')}
          <div class="ws-title-wrap">
            <div class="ws-brand-line">Đội Chiến Binh · Chinh Phục Tiếng Anh</div>
            <div class="ws-kicker">Chương trình Global Success Lớp ${options.grade}</div>
            <h1 class="ws-title">${escapeHtml(options.title)}</h1>
            <div class="ws-meta-line">${metaHtml}</div>
          </div>
        </div>
        ${gradeBoxHtml}
      </div>
      ${studentStripHtml}
    </div>
  `;
}

function renderAnswerHeaderHtml(
  options: WorksheetExportOptions,
  absoluteOrigin = false
): string {
  return `
    ${renderTopBarHtml(options.themeMode)}
    <div class="ws-answer-header">
      <div class="ws-answer-brand">
        ${buildBrandLogoHtml(options.themeMode, absoluteOrigin, 'sm')}
        <div>
          <div class="ws-brand-line" style="font-size:11.5px;">Đội Chiến Binh · Chinh Phục Tiếng Anh</div>
          <h2 class="ws-answer-title">PHIẾU ĐÁP ÁN &amp; HƯỚNG DẪN CHẤM · MÃ ĐỀ ${escapeHtml(
            options.examCode
          )}</h2>
        </div>
      </div>
      <span class="ws-section-sub">Lớp ${options.grade} · Global Success</span>
    </div>
  `;
}

async function waitForImagesInContainer(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  if (imgs.length === 0) return;

  await Promise.all(
    imgs.map((img) => {
      if (img.complete) {
        return typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, 4000);
        const done = () => {
          window.clearTimeout(timer);
          resolve();
        };
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    })
  );
}

/**
 * Measures every block in a real offscreen 794px A4 container (after fonts & images finish loading)
 * and packs them into exact A4 pages with zero mid-line cuts and zero orphaned headings.
 * Shared 1:1 by BOTH the in-app A4 Preview and the PDF Exporter!
 */
export const PUBLIC_LISTENING_ORIGIN_STORAGE_KEY = 'eq_worksheet_public_listening_origin';

export function normalizePublicOrigin(raw?: string | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

export function isPrivatePreviewOrigin(origin?: string | null): boolean {
  const normalized = normalizePublicOrigin(origin);
  if (!normalized) return true;
  try {
    const host = new URL(normalized).hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local')
    ) {
      return true;
    }
    // AI Studio private dev/preview Cloud Run endpoints require Google Account sign-in (IAP)
    if (/^ais-(dev|pre)-[a-z0-9-]+\.run\.app$/i.test(host)) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

export function resolveListeningQrOrigin(customOrigin?: string | null): {
  origin: string;
  isPrivatePreview: boolean;
  usesCustomOrigin: boolean;
} {
  const normalizedCustom = normalizePublicOrigin(customOrigin);
  if (normalizedCustom) {
    return {
      origin: normalizedCustom,
      isPrivatePreview: isPrivatePreviewOrigin(normalizedCustom),
      usesCustomOrigin: true,
    };
  }

  const envPublic = normalizePublicOrigin(
    typeof import.meta !== 'undefined'
      ? (import.meta.env?.VITE_PUBLIC_APP_URL as string | undefined)
      : ''
  );
  if (envPublic && !isPrivatePreviewOrigin(envPublic)) {
    return {
      origin: envPublic,
      isPrivatePreview: false,
      usesCustomOrigin: false,
    };
  }

  const currentOrigin =
    typeof window !== 'undefined' && window.location?.origin ? window.location.origin : '';
  return {
    origin: currentOrigin,
    isPrivatePreview: isPrivatePreviewOrigin(currentOrigin),
    usesCustomOrigin: false,
  };
}

export function buildListeningQrUrl(
  options: WorksheetExportOptions,
  sections?: OrganizedWorksheetSection[]
): string | null {
  const secs = sections || organizeWorksheetSections(options.questions);
  const listeningSec = secs.find((s) => s.id === 'listening');
  if (!listeningSec || listeningSec.entries.length === 0) return null;
  const ids = listeningSec.entries.map((e) => e.question.id).filter(Boolean);
  if (ids.length === 0) return null;
  const { origin } = resolveListeningQrOrigin(options.publicListeningOrigin);
  const encodedIds = ids.map((id) => encodeURIComponent(id)).join(',');
  return `${origin}/?listen=${encodedIds}&g=${options.grade}&code=${encodeURIComponent(
    options.examCode
  )}`;
}

export async function generateListeningQrDataUrl(
  options: WorksheetExportOptions,
  sections?: OrganizedWorksheetSection[]
): Promise<{ url: string; dataUrl: string } | null> {
  const url = buildListeningQrUrl(options, sections);
  if (!url) return null;
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 180,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    });
    return { url, dataUrl };
  } catch (err) {
    console.warn('[worksheetExportService] Failed to generate Listening QR:', err);
    return null;
  }
}

function renderListeningQrBannerHtml(
  options: WorksheetExportOptions,
  qrDataUrl?: string | null
): string {
  if (qrDataUrl) {
    return `
      <div class="ws-listening-note">
        <div class="ws-qr-box">
          <img class="ws-qr-img" src="${escapeHtml(qrDataUrl)}" alt="Mã QR bài nghe Mã đề ${escapeHtml(
            options.examCode
          )}" />
        </div>
        <div class="ws-qr-copy">
          <div class="ws-qr-title">Quét mã QR để mở bài nghe trực tuyến</div>
          <div class="ws-qr-desc">
            Dùng Camera điện thoại / máy tính bảng hoặc Zalo quét mã để mở đúng các câu Nghe của phiếu này (hỗ trợ tốc độ chậm &amp; đọc 2 lần), hoặc Giáo viên / Phụ huynh đọc theo Tapescript ở trang Đáp án.
          </div>
          <div class="ws-qr-meta">Đội Chiến Binh · Phòng Nghe Lớp ${options.grade} · Mã đề ${escapeHtml(
            options.examCode
          )}</div>
        </div>
      </div>
    `;
  }
  return `<div class="ws-listening-note"><div class="ws-qr-copy"><div class="ws-qr-desc">Hướng dẫn: Giáo viên / Phụ huynh đọc theo Kịch bản bài nghe (Tapescript) ở trang Đáp án hoặc bấm "Đọc mẫu bài Nghe" trên ứng dụng.</div></div></div>`;
}

function renderTapescriptBoxHtml(entries: OrganizedQuestionEntry[]): string {
  const listeningEntries = entries.filter(
    (e) => isListeningQuestion(e.question) && Boolean(e.question.audioScript?.trim())
  );
  if (listeningEntries.length === 0) return '';
  const rows = listeningEntries
    .map(
      (e) => `
        <div class="ws-tapescript-row">
          <strong>Câu ${e.displayNumber}:</strong> “${escapeHtml(e.question.audioScript!.trim())}”
        </div>
      `
    )
    .join('');
  return `
    <div class="ws-tapescript-box">
      <div class="ws-tapescript-title">Kịch bản đọc bài nghe (Tapescript dành cho Giáo viên / Phụ huynh)</div>
      ${rows}
    </div>
  `;
}

export async function paginateWorksheetForA4(
  options: WorksheetExportOptions
): Promise<MeasuredWorksheetPage[]> {
  if (typeof document === 'undefined') return [];

  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully
    }
  }

  const sections = organizeWorksheetSections(options.questions);
  const allEntries = sections.flatMap((s) => s.entries);
  const scopedCss = buildWorksheetScopedCss(options.themeMode);
  const listeningQr = await generateListeningQrDataUrl(options, sections);

  // Build logical question blocks with smart granularity so headings never orphan
  // while avoiding oversized glued blocks that create large empty gaps at page bottoms.
  const questionBlocksHtml: string[] = [renderMastheadHtml(options)];

  sections.forEach((sec) => {
    const listeningHint =
      sec.id === 'listening' ? renderListeningQrBannerHtml(options, listeningQr?.dataUrl) : '';
    const headerHtml = `${renderSectionHeaderHtml(sec, options.themeMode)}${listeningHint}`;
    sec.entries.forEach((entry, idx) => {
      const qHtml = renderQuestionOnlyHtml(entry, options.themeMode, false);
      if (entry.passage) {
        const passageHtml = renderPassageBlockHtml(entry.passage, false);
        if (idx === 0) {
          questionBlocksHtml.push(`${headerHtml}${passageHtml}`);
        } else {
          questionBlocksHtml.push(passageHtml);
        }
        questionBlocksHtml.push(qHtml);
      } else if (idx === 0) {
        questionBlocksHtml.push(`${headerHtml}${qHtml}`);
      } else {
        questionBlocksHtml.push(qHtml);
      }
    });
  });

  // Build logical answer key blocks (always starts cleanly on a new page)
  const answerBlocksHtml: string[] = [];
  if (options.includeAnswerKey) {
    const ansHeaderHtml = renderAnswerHeaderHtml(options, false);
    const tapescriptHtml = renderTapescriptBoxHtml(allEntries);
    if (tapescriptHtml) {
      answerBlocksHtml.push(`${ansHeaderHtml}${tapescriptHtml}`);
    }

    if (options.includeExplanations) {
      allEntries.forEach((entry, idx) => {
        const q = entry.question;
        const rowHtml = `
          <div class="ws-ans-row">
            <div>
              <span class="ws-ans-num">Câu ${entry.displayNumber}:</span>
              <span class="ws-ans-val">${escapeHtml(formatCorrectAnswerForKey(entry))}</span>
            </div>
            ${
              q.explanationVi
                ? `<div class="ws-ans-extra">Giải thích: ${escapeHtml(q.explanationVi)}</div>`
                : ''
            }
          </div>
        `;
        answerBlocksHtml.push(!tapescriptHtml && idx === 0 ? `${ansHeaderHtml}${rowHtml}` : rowHtml);
      });
    } else {
      for (let i = 0; i < allEntries.length; i += 2) {
        const left = allEntries[i];
        const right = allEntries[i + 1];
        const renderCell = (entry?: OrganizedQuestionEntry) => {
          if (!entry) return '<div></div>';
          return `
            <div class="ws-ans-row">
              <span class="ws-ans-num">Câu ${entry.displayNumber}:</span>
              <span class="ws-ans-val">${escapeHtml(formatCorrectAnswerForKey(entry))}</span>
            </div>
          `;
        };
        const pairRow = `<div class="ws-answer-grid">${renderCell(left)}${renderCell(right)}</div>`;
        answerBlocksHtml.push(!tapescriptHtml && i === 0 ? `${ansHeaderHtml}${pairRow}` : pairRow);
      }
    }
  }

  // Create offscreen staging container matching exact A4 printable width (794 - 2*42 = 710px)
  const stageHost = document.createElement('div');
  stageHost.setAttribute('aria-hidden', 'true');
  stageHost.style.position = 'fixed';
  stageHost.style.left = '-14000px';
  stageHost.style.top = '0';
  stageHost.style.width = `${A4_PAGE_WIDTH_PX}px`;
  stageHost.style.background = '#FFFFFF';
  stageHost.style.zIndex = '-1';
  stageHost.style.pointerEvents = 'none';

  const styleEl = document.createElement('style');
  styleEl.textContent = scopedCss;
  stageHost.appendChild(styleEl);

  const measureBox = document.createElement('div');
  measureBox.className = 'ws-root';
  measureBox.style.width = `${A4_PAGE_WIDTH_PX - A4_PAD_X_PX * 2}px`;
  stageHost.appendChild(measureBox);
  document.body.appendChild(stageHost);

  const packBlocks = async (blocks: string[]): Promise<string[]> => {
    if (blocks.length === 0) return [];
    const pages: string[] = [];
    let currentBlocks: string[] = [];
    let currentHeight = 0;

    for (const blockHtml of blocks) {
      measureBox.innerHTML = `<div class="ws-block">${blockHtml}</div>`;
      await waitForImagesInContainer(measureBox);
      const rect = measureBox.firstElementChild?.getBoundingClientRect();
      const blockHeight = Math.ceil(rect ? rect.height : measureBox.scrollHeight);

      if (currentBlocks.length > 0 && currentHeight + blockHeight > A4_MAX_CONTENT_HEIGHT_PX) {
        pages.push(currentBlocks.map((b) => `<div class="ws-block">${b}</div>`).join(''));
        currentBlocks = [blockHtml];
        currentHeight = blockHeight;
      } else {
        currentBlocks.push(blockHtml);
        currentHeight += blockHeight;
      }
    }

    if (currentBlocks.length > 0) {
      pages.push(currentBlocks.map((b) => `<div class="ws-block">${b}</div>`).join(''));
    }
    return pages;
  };

  try {
    const questionPages = await packBlocks(questionBlocksHtml);
    const answerPages = await packBlocks(answerBlocksHtml);
    const totalPages = questionPages.length + answerPages.length;

    const measuredPages: MeasuredWorksheetPage[] = [];
    questionPages.forEach((innerHtml, idx) => {
      measuredPages.push({
        pageNumber: idx + 1,
        totalPages,
        isAnswerPage: false,
        innerHtml,
        footerLeft: `Đội Chiến Binh · Chinh Phục Tiếng Anh Lớp ${options.grade} (Global Success)`,
        footerRight: `Mã đề ${options.examCode} · Trang ${idx + 1} / ${totalPages}`,
      });
    });

    answerPages.forEach((innerHtml, idx) => {
      const pageNum = questionPages.length + idx + 1;
      measuredPages.push({
        pageNumber: pageNum,
        totalPages,
        isAnswerPage: true,
        innerHtml,
        footerLeft: `Đội Chiến Binh · Phiếu Đáp Án Lớp ${options.grade} (Global Success)`,
        footerRight: `Mã đề ${options.examCode} · Trang ${pageNum} / ${totalPages}`,
      });
    });

    return measuredPages;
  } finally {
    if (stageHost.parentNode) {
      stageHost.parentNode.removeChild(stageHost);
    }
  }
}

function buildSafeFilename(options: WorksheetExportOptions, ext: 'pdf' | 'html'): string {
  const datePart = new Date().toISOString().slice(0, 10);
  return `Doi-Chien-Binh-Phieu-Bai-Tap-Lop-${options.grade}-Ma-${options.examCode}-${datePart}.${ext}`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Exports the exact measured A4 pages (matching the Preview 1:1) to a crisp multi-page PDF.
 * Every image is decoded before capture and zero lines are cut across page boundaries.
 */
export async function exportWorksheetToPdf(
  options: WorksheetExportOptions,
  preMeasuredPages?: MeasuredWorksheetPage[]
): Promise<string> {
  if (typeof document === 'undefined') {
    throw new Error('Không thể tạo PDF ngoài trình duyệt.');
  }

  const [{ jsPDF }, html2canvasModule, measuredPages] = await Promise.all([
    import('jspdf'),
    import('html2canvas-pro'),
    preMeasuredPages && preMeasuredPages.length > 0
      ? Promise.resolve(preMeasuredPages)
      : paginateWorksheetForA4(options),
  ]);
  const html2canvas = html2canvasModule.default;

  const scopedCss = buildWorksheetScopedCss(options.themeMode);
  const stageHost = document.createElement('div');
  stageHost.setAttribute('aria-hidden', 'true');
  stageHost.style.position = 'fixed';
  stageHost.style.left = '-14000px';
  stageHost.style.top = '0';
  stageHost.style.width = `${A4_PAGE_WIDTH_PX}px`;
  stageHost.style.background = '#FFFFFF';
  stageHost.style.zIndex = '-1';
  stageHost.style.pointerEvents = 'none';

  const styleEl = document.createElement('style');
  styleEl.textContent = scopedCss;
  stageHost.appendChild(styleEl);
  document.body.appendChild(stageHost);

  try {
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < measuredPages.length; i++) {
      const page = measuredPages[i];
      const sheetEl = document.createElement('div');
      sheetEl.className = 'ws-root ws-page-sheet';
      sheetEl.innerHTML = `
        <div class="ws-page-content">${page.innerHtml}</div>
        <div class="ws-page-footer">
          <span>${escapeHtml(page.footerLeft)}</span>
          <span>${escapeHtml(page.footerRight)}</span>
        </div>
      `;
      stageHost.appendChild(sheetEl);

      await waitForImagesInContainer(sheetEl);

      const canvas = await html2canvas(sheetEl, {
        scale: 2,
        backgroundColor: '#FFFFFF',
        useCORS: true,
        logging: false,
        width: A4_PAGE_WIDTH_PX,
        height: A4_PAGE_HEIGHT_PX,
        windowWidth: A4_PAGE_WIDTH_PX,
        windowHeight: A4_PAGE_HEIGHT_PX,
      });

      stageHost.removeChild(sheetEl);

      const imgData = canvas.toDataURL('image/jpeg', 0.94);
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    const filename = buildSafeFilename(options, 'pdf');
    const pdfBlob = pdf.output('blob');
    triggerBlobDownload(pdfBlob, filename);
    return filename;
  } finally {
    if (stageHost.parentNode) {
      stageHost.parentNode.removeChild(stageHost);
    }
  }
}

/**
 * Builds a complete standalone A4 printable HTML document with exact page breaks & absolute image URLs.
 */
export function buildStandalonePrintableHtml(
  options: WorksheetExportOptions,
  listeningQrDataUrl?: string | null
): string {
  const sections = organizeWorksheetSections(options.questions);
  const allEntries = sections.flatMap((s) => s.entries);
  const scopedCss = buildWorksheetScopedCss(options.themeMode);

  const sectionsHtml = sections
    .map(
      (sec) => `
        <section>
          <div style="break-after:avoid;">
            ${renderSectionHeaderHtml(sec, options.themeMode)}
            ${sec.id === 'listening' ? renderListeningQrBannerHtml(options, listeningQrDataUrl) : ''}
          </div>
          ${sec.entries
            .map((entry) => {
              const pHtml = entry.passage
                ? `<div style="break-inside:avoid;">${renderPassageBlockHtml(entry.passage, true)}</div>`
                : '';
              const qHtml = `<div style="break-inside:avoid;">${renderQuestionOnlyHtml(
                entry,
                options.themeMode,
                true
              )}</div>`;
              return `${pHtml}${qHtml}`;
            })
            .join('')}
        </section>
      `
    )
    .join('');

  const tapescriptHtml = renderTapescriptBoxHtml(allEntries);
  const answerHtml = options.includeAnswerKey
    ? `
      <section style="break-before:page;padding-top:4px;">
        ${renderAnswerHeaderHtml(options, true)}
        ${tapescriptHtml}
        <div class="ws-answer-grid ${options.includeExplanations ? 'with-exp' : ''}">
          ${allEntries
            .map(
              (entry) => `
                <div class="ws-ans-row" style="break-inside:avoid;">
                  <div>
                    <span class="ws-ans-num">Câu ${entry.displayNumber}:</span>
                    <span class="ws-ans-val">${escapeHtml(formatCorrectAnswerForKey(entry))}</span>
                  </div>
                  ${
                    options.includeExplanations && entry.question.explanationVi
                      ? `<div class="ws-ans-extra">Giải thích: ${escapeHtml(
                          entry.question.explanationVi
                        )}</div>`
                      : ''
                  }
                </div>
              `
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Đội Chiến Binh – ${escapeHtml(options.title)} · Mã đề ${escapeHtml(options.examCode)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Baloo+2:wght@700;800&family=Nunito:ital,wght@0,500;0,600;0,700;0,800;1,600&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 8mm 9mm; }
    body { margin: 0; background: #E2E8F0; padding: 20px; font-family: "Andika", "Nunito", system-ui, sans-serif; }
    .print-toolbar {
      max-width: 210mm;
      margin: 0 auto 14px auto;
      padding: 12px 16px;
      background: #0F1E3F;
      color: #FFFFFF;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      font-family: "Nunito", sans-serif;
      font-size: 13px;
      font-weight: 700;
    }
    .print-btn {
      background: #F59E0B;
      color: #0F172A;
      border: 0;
      border-radius: 10px;
      padding: 9px 16px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
    }
    .sheet-paper {
      max-width: 210mm;
      margin: 0 auto;
      background: #FFFFFF;
      padding: 12mm 13mm;
      border-radius: 10px;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.14);
    }
    .standalone-footer {
      margin-top: 20px;
      padding-top: 8px;
      border-top: 1px solid #CBD5E1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "Nunito", sans-serif;
      font-size: 11.5px;
      font-weight: 700;
      color: #475569;
    }
    ${scopedCss}
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .print-toolbar { display: none !important; }
      .sheet-paper { box-shadow: none; border-radius: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span><strong>Đội Chiến Binh · Chinh Phục Tiếng Anh</strong> — Bấm nút bên phải để In trực tiếp hoặc chọn <strong>Lưu dưới dạng PDF</strong>.</span>
    <button class="print-btn" onclick="window.print()">In phiếu / Lưu PDF</button>
  </div>
  <main class="sheet-paper ws-root">
    ${renderMastheadHtml(options, true)}
    ${sectionsHtml}
    ${answerHtml}
    <footer class="standalone-footer">
      <span>Đội Chiến Binh · Chinh Phục Tiếng Anh Lớp ${options.grade} (Global Success)</span>
      <span>Mã đề ${escapeHtml(options.examCode)}</span>
    </footer>
  </main>
</body>
</html>`;
}

export function isRunningInsideIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

export async function printWorksheetCleanly(
  options: WorksheetExportOptions
): Promise<{ mode: 'printed' | 'downloaded-html'; filename?: string }> {
  const listeningQr = await generateListeningQrDataUrl(options);
  const html = buildStandalonePrintableHtml(options, listeningQr?.dataUrl);

  if (isRunningInsideIframe()) {
    const filename = buildSafeFilename(options, 'html');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, filename);
    return { mode: 'downloaded-html', filename };
  }

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc || !iframe.contentWindow) {
    document.body.removeChild(iframe);
    const filename = buildSafeFilename(options, 'html');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, filename);
    return { mode: 'downloaded-html', filename };
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      const filename = buildSafeFilename(options, 'html');
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      triggerBlobDownload(blob, filename);
    } finally {
      cleanup();
    }
  }, 450);

  return { mode: 'printed' };
}
