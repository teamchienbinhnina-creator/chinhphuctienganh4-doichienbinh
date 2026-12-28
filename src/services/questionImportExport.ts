import type {
  DifficultyLevel,
  GradingPolicy,
  QuestionItem,
  QuestionOption,
  QuestionType,
  SourceType,
} from '../types/curriculum';
import type { ParsedImportQuestion } from '../types/admin';
import { auth } from './firebase';

let pdfWorkerConfigured = false;

// ==================== FILE EXTRACTION (.docx, .pdf, .txt, .json) ====================

export async function extractTextFromFile(file: File): Promise<{
  text: string;
  kind: 'docx' | 'pdf' | 'txt' | 'json';
  pageCount?: number;
}> {
  const lower = file.name.toLowerCase();

  if (lower.endsWith('.json')) {
    return { text: await file.text(), kind: 'json' };
  }

  if (lower.endsWith('.txt') || lower.endsWith('.md')) {
    return { text: await file.text(), kind: 'txt' };
  }

  if (lower.endsWith('.docx')) {
    const mammothMod = await import('mammoth');
    const mammoth = mammothMod.default || mammothMod;
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    return { text: res.value || '', kind: 'docx' };
  }

  if (lower.endsWith('.pdf')) {
    const pdfjsLib = await ensurePdfJsLoaded();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    const pageTexts: string[] = [];

    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      // Reconstruct lines accurately by tracking Y coordinate changes
      let currentY: number | null = null;
      let lineBuf = '';
      const lines: string[] = [];

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const str = item.str;
        const transform = item.transform as number[] | undefined;
        const y: number | null = transform ? Math.round(transform[5]) : currentY;

        if (currentY !== null && y !== null && Math.abs(y - currentY) > 4) {
          if (lineBuf.trim()) lines.push(lineBuf.trim());
          lineBuf = str;
        } else {
          lineBuf = lineBuf ? `${lineBuf}${str.startsWith(' ') ? '' : ' '}${str}` : str;
        }
        currentY = y;
      }
      if (lineBuf.trim()) lines.push(lineBuf.trim());
      pageTexts.push(lines.join('\n'));
    }

    return {
      text: pageTexts.join('\n\n'),
      kind: 'pdf',
      pageCount: pdf.numPages,
    };
  }

  throw new Error('Chỉ hỗ trợ file Word (.docx), PDF (.pdf), văn bản (.txt) hoặc JSON (.json).');
}

// ==================== QUESTION PARSING ENGINE ====================

function normalizeUnitId(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const low = raw.trim().toLowerCase();
  if (low.includes('review') || low.includes('ôn tập') || low.includes('tổng hợp')) return 'review';
  const match = low.match(/(\d{1,2})/);
  if (match) {
    const num = Number(match[1]);
    if (num >= 1 && num <= 10) return `unit-${num}`;
  }
  return fallback;
}

function normalizeQuestionType(raw: string | undefined): QuestionType | null {
  if (!raw) return null;
  const low = raw.trim().toLowerCase();
  if (low.includes('multiplechoice') || low.includes('trắc nghiệm') || low === 'mc') {
    return 'MultipleChoice';
  }
  if (low.includes('truefalse') || low.includes('đúng/sai') || low.includes('đúng sai') || low === 'tf') {
    return 'TrueFalse';
  }
  if (low.includes('wordreorder') || low.includes('sắp xếp câu') || low.includes('ghép câu')) {
    return 'WordReorder';
  }
  if (low.includes('letterreorder') || low.includes('sắp xếp chữ') || low.includes('ghép chữ')) {
    return 'LetterReorder';
  }
  if (low.includes('fillblank') || low.includes('điền từ') || low.includes('điền chỗ trống')) {
    return 'FillBlank';
  }
  if (low.includes('translation') || low.includes('dịch')) {
    return 'Translation';
  }
  if (low.includes('reading')) {
    return 'ReadingComprehension';
  }
  return null;
}

function normalizeDifficulty(raw: string | undefined): DifficultyLevel {
  if (!raw) return 1;
  const low = raw.trim().toLowerCase();
  if (low === '3' || low.includes('khó') || low.includes('hard')) return 3;
  if (low === '2' || low.includes('vừa') || low.includes('trung bình') || low.includes('medium')) return 2;
  return 1;
}

function inferGradingPolicy(qType: QuestionType): GradingPolicy {
  if (qType === 'MultipleChoice' || qType === 'TrueFalse' || qType === 'ReadingComprehension') {
    return 'EXACT';
  }
  return 'NORMALIZED';
}

function defaultInstructionFor(qType: QuestionType): string {
  switch (qType) {
    case 'MultipleChoice':
      return 'Chọn đáp án đúng nhất (A, B, C hoặc D).';
    case 'TrueFalse':
      return 'Đọc câu sau và chọn Đúng (True) hoặc Sai (False).';
    case 'WordReorder':
      return 'Sắp xếp các từ sau thành câu hoàn chỉnh.';
    case 'LetterReorder':
      return 'Sắp xếp các chữ cái sau thành từ tiếng Anh đúng.';
    case 'FillBlank':
      return 'Điền từ tiếng Anh thích hợp vào chỗ trống.';
    case 'Translation':
      return 'Viết câu tiếng Anh tương ứng.';
    default:
      return 'Đọc kỹ yêu cầu và hoàn thành câu hỏi.';
  }
}

function splitInlineOptions(line: string): Array<{ letter: string; text: string }> {
  // Supports "A. Britain   B. Japan   C. Thailand   D. America" on one line
  const regex = /(?:^|\s)([A-D])[.)]\s+([^A-D]*?)(?=(?:\s+[A-D][.)]\s)|$)/g;
  const found: Array<{ letter: string; text: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(line)) !== null) {
    const txt = m[2].trim();
    if (txt) found.push({ letter: m[1].toUpperCase(), text: txt });
  }
  return found.length >= 2 ? found : [];
}

function parseSingleBlock(
  blockText: string,
  index: number,
  defaultUnitId: string,
  defaultSourceType: SourceType
): ParsedImportQuestion | null {
  const lines = blockText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^={2,}/.test(l) && !/^-{3,}$/.test(l));

  if (lines.length === 0) return null;

  let unitId = defaultUnitId;
  let explicitType: QuestionType | null = null;
  let difficulty: DifficultyLevel = 1;
  let instruction = '';
  let questionLines: string[] = [];
  let explanationVi = '';
  let grammarPoint = '';
  let rawAnswer = '';
  let rawTokens = '';
  const optionsMap = new Map<string, string>();
  const vocabTags: string[] = [];

  for (const line of lines) {
    // Strip leading "Câu 1:" / "Question 1:" / "1." prefix on first question line
    if (/^(unit|bài)\s*:/i.test(line)) {
      unitId = normalizeUnitId(line.replace(/^(unit|bài)\s*:/i, ''), defaultUnitId);
      continue;
    }
    if (/^(loại|dạng|type)\s*:/i.test(line)) {
      explicitType = normalizeQuestionType(line.replace(/^(loại|dạng|type)\s*:/i, ''));
      continue;
    }
    if (/^(mức độ|độ khó|difficulty|level)\s*:/i.test(line)) {
      difficulty = normalizeDifficulty(line.replace(/^(mức độ|độ khó|difficulty|level)\s*:/i, ''));
      continue;
    }
    if (/^(yêu cầu|hướng dẫn|instruction)\s*:/i.test(line)) {
      instruction = line.replace(/^(yêu cầu|hướng dẫn|instruction)\s*:/i, '').trim();
      continue;
    }
    if (/^(câu hỏi|nội dung|question)\s*:/i.test(line)) {
      const q = line.replace(/^(câu hỏi|nội dung|question)\s*:/i, '').trim();
      if (q) questionLines.push(q);
      continue;
    }
    if (/^(từ xáo trộn|các từ|tokens|words)\s*:/i.test(line)) {
      rawTokens = line.replace(/^(từ xáo trộn|các từ|tokens|words)\s*:/i, '').trim();
      continue;
    }
    if (/^(đáp án|answer|key|đáp án đúng)\s*:/i.test(line)) {
      rawAnswer = line.replace(/^(đáp án|answer|key|đáp án đúng)\s*:/i, '').trim();
      continue;
    }
    if (/^(giải thích|explanation|gợi ý)\s*:/i.test(line)) {
      explanationVi = line.replace(/^(giải thích|explanation|gợi ý)\s*:/i, '').trim();
      continue;
    }
    if (/^(ngữ pháp|grammar|chủ điểm)\s*:/i.test(line)) {
      grammarPoint = line.replace(/^(ngữ pháp|grammar|chủ điểm)\s*:/i, '').trim();
      continue;
    }
    if (/^(từ vựng|tags|vocab)\s*:/i.test(line)) {
      const rawTags = line.replace(/^(từ vựng|tags|vocab)\s*:/i, '').trim();
      rawTags
        .split(/[,;|]/)
        .map((t) => t.trim())
        .filter(Boolean)
        .forEach((t) => vocabTags.push(t));
      continue;
    }

    // Check inline multiple options on a single line (e.g. "A. cat  B. dog  C. bird  D. fish")
    const inlineOpts = splitInlineOptions(line);
    if (inlineOpts.length >= 2) {
      for (const opt of inlineOpts) {
        optionsMap.set(opt.letter, opt.text);
      }
      continue;
    }

    // Check single option line "A. Britain" / "A) Britain" / "*A. Britain"
    const optMatch = line.match(/^(\*)?\s*([A-D])[.)]\s+(.+)$/);
    if (optMatch) {
      const starred = Boolean(optMatch[1]);
      const letter = optMatch[2].toUpperCase();
      const text = optMatch[3].trim();
      optionsMap.set(letter, text);
      if (starred && !rawAnswer) {
        rawAnswer = letter;
      }
      continue;
    }

    // Otherwise append to question text (stripping leading "Câu 1." / "1.")
    const cleanedLine = line.replace(/^(?:câu|question|bài)\s*\d+\s*[:.)-]?\s*/i, '').replace(/^\d+\s*[.):-]\s+/, '').trim();
    if (cleanedLine) {
      questionLines.push(cleanedLine);
    }
  }

  const questionText = questionLines.join(' ').trim();
  if (!questionText) return null;

  // Determine final QuestionType
  let questionType: QuestionType = explicitType || 'MultipleChoice';
  if (!explicitType) {
    if (optionsMap.size >= 2) {
      questionType = 'MultipleChoice';
    } else if (rawTokens || (questionText.includes('/') && questionText.split('/').length >= 3)) {
      questionType = 'WordReorder';
    } else if (/^(true|false|đúng|sai)$/i.test(rawAnswer)) {
      questionType = 'TrueFalse';
    } else {
      questionType = 'FillBlank';
    }
  }

  const parsed: ParsedImportQuestion = {
    tempId: `imp_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
    selected: true,
    sourceType: defaultSourceType,
    unitId,
    questionType,
    difficulty,
    instruction: instruction || defaultInstructionFor(questionType),
    questionText,
    explanationVi: explanationVi || 'Xem kỹ từ khóa và cấu trúc mẫu câu trong bài học để chọn đáp án chính xác.',
    grammarPoint:
      grammarPoint ||
      (unitId.startsWith('g5-') ? 'Tổng hợp Tiếng Anh 5 Global Success' : 'Tổng hợp Tiếng Anh 4 HK1'),
    vocabularyTags: vocabTags.slice(0, 12),
    gradingPolicy: inferGradingPolicy(questionType),
    reviewStatus: 'APPROVED',
  };

  if (questionType === 'MultipleChoice' || questionType === 'ReadingComprehension') {
    const letters = ['A', 'B', 'C', 'D'];
    const opts: QuestionOption[] = letters
      .filter((l) => optionsMap.has(l))
      .map((l) => ({ id: l.toLowerCase(), label: l, text: optionsMap.get(l)! }));

    parsed.options =
      opts.length >= 2
        ? opts
        : [
            { id: 'a', label: 'A', text: '' },
            { id: 'b', label: 'B', text: '' },
            { id: 'c', label: 'C', text: '' },
            { id: 'd', label: 'D', text: '' },
          ];

    // Resolve correct option ID
    const cleanAns = rawAnswer.trim();
    const letterMatch = cleanAns.match(/^([A-D])(?:[.)\s]|$)/i);
    if (letterMatch) {
      parsed.correctOptionIds = [letterMatch[1].toLowerCase()];
    } else if (cleanAns) {
      const matchedOpt = parsed.options.find(
        (o) => o.text.trim().toLowerCase() === cleanAns.toLowerCase()
      );
      parsed.correctOptionIds = matchedOpt ? [matchedOpt.id] : [parsed.options[0].id];
    } else {
      parsed.correctOptionIds = [parsed.options[0].id];
      parsed.warningVi = 'Chưa thấy dòng Đáp án — đã chọn tạm A, vui lòng kiểm tra lại.';
    }

    if (opts.length < 2) {
      parsed.warningVi = 'Thiếu các lựa chọn A/B/C/D — hãy điền thêm trước khi lưu.';
    }
  } else if (questionType === 'TrueFalse') {
    parsed.options = [
      { id: 'true', label: 'T', text: 'True (Đúng)' },
      { id: 'false', label: 'F', text: 'False (Sai)' },
    ];
    const isFalse = /^(false|f|sai|no|0)$/i.test(rawAnswer.trim());
    parsed.correctOptionIds = [isFalse ? 'false' : 'true'];
    if (!rawAnswer.trim()) {
      parsed.warningVi = 'Chưa thấy Đáp án True/False — đang để mặc định True.';
    }
  } else if (questionType === 'WordReorder') {
    const sourceForTokens = rawTokens || questionText;
    const tokens = sourceForTokens
      .split('/')
      .map((t) => t.trim())
      .filter(Boolean);
    parsed.wordTokens = tokens.length >= 2 ? tokens : questionText.split(/\s+/).filter(Boolean);
    const answers = rawAnswer
      .split('|')
      .map((a) => a.trim())
      .filter(Boolean);
    parsed.acceptedAnswers = answers.length > 0 ? answers : [parsed.wordTokens.join(' ')];
    if (answers.length === 0) {
      parsed.warningVi = 'Chưa có dòng Đáp án chuẩn cho câu sắp xếp — vui lòng kiểm tra lại.';
    }
  } else if (questionType === 'LetterReorder') {
    const answerWord = rawAnswer.split('|')[0]?.trim() || '';
    const tilesSource = rawTokens || questionText;
    const tiles = tilesSource.includes('/')
      ? tilesSource
          .split('/')
          .map((t) => t.trim())
          .filter(Boolean)
      : tilesSource.replace(/[^a-zA-Z]/g, '').split('');
    parsed.letterTiles = tiles.length >= 2 ? tiles : answerWord.replace(/\s+/g, '').split('');
    parsed.acceptedAnswers = answerWord ? [answerWord] : [];
    if (!answerWord) {
      parsed.warningVi = 'Chưa có từ Đáp án cho câu ghép chữ.';
    }
  } else {
    // FillBlank / Translation
    const answers = rawAnswer
      .split('|')
      .map((a) => a.trim())
      .filter(Boolean);
    parsed.acceptedAnswers = answers;
    if (answers.length === 0) {
      parsed.warningVi = 'Chưa có dòng Đáp án cho câu điền từ.';
    }
  }

  return parsed;
}

export function parseQuestionsFromText(
  rawText: string,
  kind: 'docx' | 'pdf' | 'txt' | 'json',
  defaultUnitId = 'unit-1',
  defaultSourceType: SourceType = 'EXTENDED_PRACTICE'
): ParsedImportQuestion[] {
  // Direct JSON import support
  if (kind === 'json') {
    const json = JSON.parse(rawText);
    const arr: Partial<QuestionItem>[] = Array.isArray(json)
      ? json
      : Array.isArray(json?.questions)
        ? json.questions
        : [];
    return arr
      .filter((item) => Boolean(item && item.questionText))
      .map((item, idx) => ({
        tempId: `imp_json_${Date.now()}_${idx}`,
        selected: true,
        sourceType: item.sourceType === 'OFFICIAL_OUTLINE' ? 'OFFICIAL_OUTLINE' : defaultSourceType,
        unitId: item.unitId || defaultUnitId,
        questionType: item.questionType || 'MultipleChoice',
        difficulty: (item.difficulty === 2 || item.difficulty === 3 ? item.difficulty : 1) as DifficultyLevel,
        instruction: item.instruction || defaultInstructionFor(item.questionType || 'MultipleChoice'),
        questionText: String(item.questionText || '').trim(),
        options: item.options,
        correctOptionIds: item.correctOptionIds,
        acceptedAnswers: item.acceptedAnswers,
        wordTokens: item.wordTokens,
        letterTiles: item.letterTiles,
        explanationVi: item.explanationVi || '',
        grammarPoint: item.grammarPoint || 'Ngân hàng câu hỏi nhập JSON',
        vocabularyTags: Array.isArray(item.vocabularyTags) ? item.vocabularyTags : [],
        gradingPolicy: item.gradingPolicy || inferGradingPolicy(item.questionType || 'MultipleChoice'),
        reviewStatus: item.reviewStatus || 'APPROVED',
      }));
  }

  // Normalize line endings and skip template guide header if present
  let text = rawText.replace(/\r\n/g, '\n').trim();
  const startMarkerIdx = text.search(/===\s*CÂU\s*\d+/i);
  if (startMarkerIdx >= 0) {
    text = text.slice(startMarkerIdx);
  }

  // Strategy 1: Structured template blocks delimited by "=== CÂU ... ==="
  let blocks: string[] = [];
  if (/===\s*CÂU\s*\d+/i.test(text)) {
    blocks = text
      .split(/(?====\s*CÂU\s*\d+[^\n]*)/i)
      .map((b) => b.trim())
      .filter(Boolean);
  } else {
    // Strategy 2: Standard Word / PDF test numbering ("Câu 1:", "Question 1:", "1.", "1)")
    const numberedSplit = text
      .split(/\n(?=(?:câu|question)\s*\d+\s*[:.)-]|^\d+\s*[.)]\s+)/gim)
      .map((b) => b.trim())
      .filter(Boolean);

    if (numberedSplit.length >= 2) {
      blocks = numberedSplit;
    } else {
      // Strategy 3: Blank-line separated paragraphs
      blocks = text
        .split(/\n{2,}/)
        .map((b) => b.trim())
        .filter((b) => b.length >= 8);
    }
  }

  const parsedList: ParsedImportQuestion[] = [];
  blocks.forEach((block, i) => {
    const item = parseSingleBlock(block, i, defaultUnitId, defaultSourceType);
    if (item) parsedList.push(item);
  });

  return parsedList;
}

// ==================== TEMPLATE & BANK EXPORTERS (.docx, .txt, .json) ====================

const SAMPLE_TEMPLATE_ITEMS = [
  {
    num: 1,
    unit: 'unit-1',
    type: 'MultipleChoice',
    difficulty: '1',
    instruction: 'Chọn đáp án đúng nhất để hoàn thành câu.',
    question: "Where's she from? – She's from _______.",
    options: ['A. Australia', 'B. Monday', 'C. January', 'D. Maths'],
    answer: 'A',
    grammar: 'Where is he/she from? – He/She is from + [quốc gia]',
    explanation: 'Hỏi quê quán cần trả lời tên quốc gia → Australia (nước Úc).',
  },
  {
    num: 2,
    unit: 'unit-2',
    type: 'MultipleChoice',
    difficulty: '1',
    instruction: 'Chọn đáp án đúng nhất.',
    question: 'What time do you get up? – I get up _______ six fifteen.',
    options: ['A. in', 'B. on', 'C. at', 'D. to'],
    answer: 'C',
    grammar: 'Giới từ chỉ giờ: at + giờ',
    explanation: 'Trước giờ cụ thể (six fifteen) luôn dùng giới từ "at".',
  },
  {
    num: 3,
    unit: 'unit-5',
    type: 'FillBlank',
    difficulty: '2',
    instruction: 'Điền 1 từ thích hợp vào chỗ trống.',
    question: 'Can you play the _______? – Yes, I can. (đàn ghi-ta)',
    options: [],
    answer: 'guitar',
    grammar: 'Can you + V nguyên mẫu? (play the guitar)',
    explanation: 'Cụm từ "chơi đàn ghi-ta" là "play the guitar".',
  },
  {
    num: 4,
    unit: 'unit-7',
    type: 'WordReorder',
    difficulty: '2',
    instruction: 'Sắp xếp các từ sau thành câu hoàn chỉnh.',
    question: 'do / When / have / English / you / ?',
    options: [],
    answer: 'When do you have English?',
    grammar: 'When do you have + [môn học]?',
    explanation: 'Cấu trúc hỏi khi nào có môn học: When + do + you + have + môn học?',
  },
  {
    num: 5,
    unit: 'unit-10',
    type: 'TrueFalse',
    difficulty: '1',
    instruction: 'Đọc câu và chọn Đúng (True) hoặc Sai (False).',
    question: 'We use "Were you at the campsite yesterday?" to ask about the past.',
    options: [],
    answer: 'True',
    grammar: 'Were you ... yesterday / last weekend?',
    explanation: 'Đúng! "Were you ... yesterday?" dùng để hỏi về địa điểm trong quá khứ.',
  },
];

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function exportWordTemplateDocx(): Promise<void> {
  const { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx');
  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      text: 'MẪU NHẬP NGÂN HÀNG CÂU HỎI – TIẾNG ANH LỚP 4 (GLOBAL SUCCESS HK1)',
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'HƯỚNG DẪN NHANH CHO ADMIN:',
          bold: true,
        }),
      ],
      spacing: { after: 100 },
    }),
    new Paragraph({
      text: '1. Giữ nguyên định dạng từng khối bắt đầu bằng "=== CÂU 1 ===", "=== CÂU 2 ===", ... để hệ thống nhận diện tự động 100%.',
      spacing: { after: 60 },
    }),
    new Paragraph({
      text: '2. Các giá trị hợp lệ cho dòng Loại: MultipleChoice (Trắc nghiệm), TrueFalse (Đúng/Sai), FillBlank (Điền từ), WordReorder (Sắp xếp câu), LetterReorder (Ghép chữ).',
      spacing: { after: 60 },
    }),
    new Paragraph({
      text: '3. Dòng Unit: unit-1 đến unit-10 hoặc review. Dòng Mức độ: 1 (Dễ), 2 (Vừa), 3 (Khó).',
      spacing: { after: 60 },
    }),
    new Paragraph({
      text: '4. Với câu Điền từ / Sắp xếp câu có nhiều đáp án đúng, ngăn cách bằng dấu gạch đứng "|". Sau khi soạn xong, lưu file .docx (hoặc xuất ra .pdf) rồi tải lên mục Nhập file Word/PDF trong Quản trị.',
      spacing: { after: 240 },
    }),
  ];

  for (const sample of SAMPLE_TEMPLATE_ITEMS) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `=== CÂU ${sample.num} ===`, bold: true })],
        spacing: { before: 160, after: 80 },
      }),
      new Paragraph({ text: `Unit: ${sample.unit}` }),
      new Paragraph({ text: `Loại: ${sample.type}` }),
      new Paragraph({ text: `Mức độ: ${sample.difficulty}` }),
      new Paragraph({ text: `Yêu cầu: ${sample.instruction}` }),
      new Paragraph({ text: `Câu hỏi: ${sample.question}` })
    );
    for (const opt of sample.options) {
      children.push(new Paragraph({ text: opt }));
    }
    children.push(
      new Paragraph({ text: `Đáp án: ${sample.answer}` }),
      new Paragraph({ text: `Ngữ pháp: ${sample.grammar}` }),
      new Paragraph({ text: `Giải thích: ${sample.explanation}`, spacing: { after: 140 } })
    );
  }

  const docFile = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(docFile);
  triggerDownload(blob, 'Mau_Nhap_Cau_Hoi_Tieng_Anh_4.docx');
}

export function exportTextTemplate(): void {
  const lines: string[] = [
    'MẪU NHẬP NGÂN HÀNG CÂU HỎI – TIẾNG ANH LỚP 4',
    'Hướng dẫn: Giữ dòng === CÂU X === ở đầu mỗi câu. Lưu .txt hoặc copy vào Word (.docx) / PDF rồi tải lên.',
    '',
  ];
  for (const s of SAMPLE_TEMPLATE_ITEMS) {
    lines.push(`=== CÂU ${s.num} ===`);
    lines.push(`Unit: ${s.unit}`);
    lines.push(`Loại: ${s.type}`);
    lines.push(`Mức độ: ${s.difficulty}`);
    lines.push(`Yêu cầu: ${s.instruction}`);
    lines.push(`Câu hỏi: ${s.question}`);
    s.options.forEach((o) => lines.push(o));
    lines.push(`Đáp án: ${s.answer}`);
    lines.push(`Ngữ pháp: ${s.grammar}`);
    lines.push(`Giải thích: ${s.explanation}`);
    lines.push('');
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, 'Mau_Nhap_Cau_Hoi_Tieng_Anh_4.txt');
}

export async function exportQuestionsToDocx(
  questions: QuestionItem[],
  filename = 'Ngan_Hang_Cau_Hoi_Tieng_Anh_4.docx'
): Promise<void> {
  const { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } = await import('docx');
  const children: InstanceType<typeof Paragraph>[] = [
    new Paragraph({
      text: `NGÂN HÀNG CÂU HỎI TIẾNG ANH LỚP 4 (${questions.length} CÂU)`,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 220 },
    }),
  ];

  questions.forEach((q, idx) => {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `=== CÂU ${idx + 1} ===`, bold: true })],
        spacing: { before: 140, after: 60 },
      }),
      new Paragraph({ text: `Unit: ${q.unitId}` }),
      new Paragraph({ text: `Loại: ${q.questionType}` }),
      new Paragraph({ text: `Mức độ: ${q.difficulty}` }),
      new Paragraph({ text: `Yêu cầu: ${q.instruction}` }),
      new Paragraph({ text: `Câu hỏi: ${q.questionText}` })
    );

    if (q.options && q.options.length > 0) {
      q.options.forEach((o, oi) => {
        const label = o.label || String.fromCharCode(65 + oi);
        children.push(new Paragraph({ text: `${label}. ${o.text}` }));
      });
    }

    const answerStr =
      q.correctOptionIds && q.correctOptionIds.length > 0
        ? q.correctOptionIds.map((id) => id.toUpperCase()).join(', ')
        : q.acceptedAnswers && q.acceptedAnswers.length > 0
          ? q.acceptedAnswers.join(' | ')
          : '';

    children.push(
      new Paragraph({ text: `Đáp án: ${answerStr}` }),
      new Paragraph({ text: `Ngữ pháp: ${q.grammarPoint || ''}` }),
      new Paragraph({ text: `Giải thích: ${q.explanationVi || ''}`, spacing: { after: 120 } })
    );
  });

  const docFile = new Document({
    sections: [{ properties: {}, children }],
  });
  const blob = await Packer.toBlob(docFile);
  triggerDownload(blob, filename);
}

export function exportQuestionsToJson(
  questions: QuestionItem[],
  filename = 'Ngan_Hang_Cau_Hoi_Tieng_Anh_4.json'
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    total: questions.length,
    questions,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, filename);
}

// ==================== AI MULTIMODAL EXTRACTION (PDF / WORD / MULTIPLE IMAGES + ILLUSTRATIONS) ====================

export type SupportedImportKind = 'image' | 'pdf' | 'docx' | 'txt' | 'json';

export interface QueuedImportFile {
  id: string;
  file: File;
  kind: SupportedImportKind;
  previewUrl?: string;
  sizeLabel: string;
  /** Total pages detected for PDF files */
  pageCount?: number;
  /** Optional 1-based inclusive start page for PDF files */
  pageStart?: number;
  /** Optional 1-based inclusive end page for PDF files */
  pageEnd?: number;
}

export interface AIExtractProgress {
  statusText: string;
  completedBatches: number;
  totalBatches: number;
  extractedSoFar: number;
  duplicateCountSoFar: number;
  extractedImagesSoFar: number;
}

export function formatFileSizeShort(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function classifyImportFile(file: File): SupportedImportKind | null {
  const lower = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(lower)) {
    return 'image';
  }
  if (lower.endsWith('.pdf') || mime === 'application/pdf') return 'pdf';
  if (
    lower.endsWith('.docx') ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return 'docx';
  }
  if (lower.endsWith('.txt') || lower.endsWith('.md')) return 'txt';
  if (lower.endsWith('.json')) return 'json';
  return null;
}

/**
 * Builds a canonical deduplication fingerprint for any question so Round 2 imports
 * never create duplicate questions while still distinguishing questions that share a generic stem
 * (e.g. "Choose the odd one out") but have different options.
 */
export function buildQuestionFingerprint(q: {
  questionText?: string;
  options?: Array<{ text?: string }>;
  acceptedAnswers?: string[];
}): string {
  const normalizeText = (raw: string): string =>
    raw
      .toLowerCase()
      .replace(/^(?:câu|question|ex|exercise|bài)\s*\d+\s*[:.)-]\s*/i, '')
      .replace(/^\d+\s*[.):-]\s+/, '')
      .replace(/_{2,}|\.{3,}/g, '_')
      .replace(/[^\p{L}\p{N}_]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const stem = normalizeText(String(q.questionText || ''));
  if (!stem) return '';

  const optSig = Array.isArray(q.options) && q.options.length > 0
    ? q.options
        .map((o) => normalizeText(String(o?.text || '')))
        .filter(Boolean)
        .join('|')
    : '';

  if (optSig) {
    return `${stem}::opts::${optSig}`;
  }

  const ansSig = Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0
    ? normalizeText(String(q.acceptedAnswers[0] || ''))
    : '';

  return ansSig ? `${stem}::ans::${ansSig}` : stem;
}

export function buildExistingBankFingerprintSet(questions: QuestionItem[]): Set<string> {
  const set = new Set<string>();
  for (const q of questions) {
    const fp = buildQuestionFingerprint(q);
    if (fp) set.add(fp);
  }
  return set;
}

async function ensurePdfJsLoaded() {
  const pdfjsLib = await import('pdfjs-dist');
  if (!pdfWorkerConfigured) {
    const workerUrlMod = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrlMod.default;
    pdfWorkerConfigured = true;
  }
  return pdfjsLib;
}

export async function inspectPdfPageCount(file: File): Promise<number> {
  const pdfjsLib = await ensurePdfJsLoaded();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
  return pdf.numPages;
}

/**
 * Compresses any uploaded replacement illustration file into a Firestore-safe
 * JPEG data URI (<= 58,000 chars, safely under the 65,000-char Firestore rule cap).
 */
export async function compressStandaloneImageToDataUrl(
  file: File,
  maxDimension = 480
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Không thể đọc ảnh "${file.name}".`));
      el.src = objectUrl;
    });

    return encodeCroppedRegionToCompactDataUrl(img, 0, 0, img.width, img.height, maxDimension);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Extracts image File objects from a ClipboardEvent's DataTransfer (checks both
 * `items` and `files` for full cross-browser compatibility with Snipping Tool,
 * macOS screenshots, Word/PDF copy, and browser "Copy image").
 */
export function extractImageFilesFromClipboardData(data: DataTransfer | null): File[] {
  if (!data) return [];
  const results: File[] = [];
  const seenSignatures = new Set<string>();

  const pushUnique = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const sig = `${file.type}:${file.size}:${file.name}`;
    if (seenSignatures.has(sig)) return;
    seenSignatures.add(sig);
    results.push(file);
  };

  if (data.items && data.items.length > 0) {
    for (let i = 0; i < data.items.length; i += 1) {
      const item = data.items[i];
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        pushUnique(item.getAsFile());
      }
    }
  }

  if (data.files && data.files.length > 0) {
    for (let i = 0; i < data.files.length; i += 1) {
      const f = data.files[i];
      if (f.type.startsWith('image/')) {
        pushUnique(f);
      }
    }
  }

  return results;
}

/**
 * Attempts to read an image directly from the system clipboard via the Async
 * Clipboard API (`navigator.clipboard.read()`). Returns `{ blocked: true }` if
 * the browser/iframe denies programmatic read so callers can guide users to press Ctrl+V.
 */
export async function readImageFileFromNavigatorClipboard(): Promise<{
  file: File | null;
  blocked: boolean;
}> {
  if (typeof navigator === 'undefined' || !navigator.clipboard || !navigator.clipboard.read) {
    return { file: null, blocked: true };
  }
  try {
    const items = await navigator.clipboard.read();
    for (const item of items) {
      const imgType = item.types.find((t) => t.startsWith('image/'));
      if (imgType) {
        const blob = await item.getType(imgType);
        const ext = imgType.split('/')[1]?.split(';')[0] || 'png';
        const file = new File([blob], `pasted_image_${Date.now()}.${ext}`, { type: imgType });
        return { file, blocked: false };
      }
    }
    return { file: null, blocked: false };
  } catch {
    return { file: null, blocked: true };
  }
}

function encodeCroppedRegionToCompactDataUrl(
  source: HTMLImageElement | HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  maxDimension = 480
): string {
  const attempts = [
    { dim: maxDimension, quality: 0.8 },
    { dim: Math.min(maxDimension, 400), quality: 0.72 },
    { dim: Math.min(maxDimension, 320), quality: 0.65 },
    { dim: 260, quality: 0.58 },
  ];

  let lastDataUrl = '';
  for (const cfg of attempts) {
    const scale = Math.min(1, cfg.dim / Math.max(sw || 1, sh || 1));
    const targetW = Math.max(24, Math.round(sw * scale));
    const targetH = Math.max(24, Math.round(sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) break;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);

    lastDataUrl = canvas.toDataURL('image/jpeg', cfg.quality);
    if (lastDataUrl.length <= 58_000) {
      return lastDataUrl;
    }
  }
  return lastDataUrl.length <= 64_000 ? lastDataUrl : '';
}

async function cropIllustrationFromSourceDataUrl(
  sourceDataUrl: string,
  box: [number, number, number, number]
): Promise<string | undefined> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = sourceDataUrl;
    });

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (w < 20 || h < 20) return undefined;

    // Apply a gentle 1.2% padding around Gemini's normalized [ymin, xmin, ymax, xmax] box
    const pad = 12;
    const ymin = Math.max(0, Math.min(1000, box[0] - pad));
    const xmin = Math.max(0, Math.min(1000, box[1] - pad));
    const ymax = Math.max(0, Math.min(1000, box[2] + pad));
    const xmax = Math.max(0, Math.min(1000, box[3] + pad));

    const sx = Math.round((xmin / 1000) * w);
    const sy = Math.round((ymin / 1000) * h);
    const sw = Math.max(20, Math.round(((xmax - xmin) / 1000) * w));
    const sh = Math.max(20, Math.round(((ymax - ymin) / 1000) * h));

    const compact = encodeCroppedRegionToCompactDataUrl(img, sx, sy, sw, sh, 460);
    return compact || undefined;
  } catch {
    return undefined;
  }
}

interface PreparedImagePayload {
  fileName: string;
  mimeType: string;
  dataBase64: string;
  /** Full data URL kept briefly in memory for high-precision client-side illustration cropping */
  sourceDataUrl: string;
  isStandaloneIllustration?: boolean;
}

interface PreparedTextPayload {
  fileName: string;
  text: string;
}

async function compressImageFileToPayload(
  file: File,
  maxDimension = 1550,
  quality = 0.84
): Promise<PreparedImagePayload> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Không thể đọc ảnh "${file.name}".`));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');

    // Crisp white background so transparent PNGs remain high-contrast for OCR & cropping
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const dataBase64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');

    return {
      fileName: file.name,
      mimeType: 'image/jpeg',
      dataBase64,
      sourceDataUrl: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function compressDataUrlToPayload(
  rawDataUrl: string,
  fileName: string,
  isStandaloneIllustration: boolean,
  maxDimension = 900
): Promise<PreparedImagePayload | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Embedded image failed'));
      el.src = rawDataUrl;
    });

    // Skip tiny decorative bullets/icons (< 36px) in Word documents
    if (img.width < 36 && img.height < 36) return null;

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
    return {
      fileName,
      mimeType: 'image/jpeg',
      dataBase64: dataUrl.replace(/^data:image\/jpeg;base64,/, ''),
      sourceDataUrl: dataUrl,
      isStandaloneIllustration,
    };
  } catch {
    return null;
  }
}

/**
 * Splits a long text document into safe ~4,200-char chunks along paragraph/question boundaries
 * so no single Gemini request exceeds ~25–30 questions (avoiding the 40-item output ceiling).
 */
function splitLongTextIntoSafeChunks(rawText: string, maxChunkChars = 4200): string[] {
  const clean = rawText.replace(/\r\n/g, '\n').trim();
  if (!clean) return [];
  if (clean.length <= maxChunkChars) return [clean];

  const lines = clean.split('\n');
  const chunks: string[] = [];
  let buf = '';

  const isQuestionStartLine = (line: string): boolean =>
    /^(?:===\s*câu|câu\s*\d+|question\s*\d+|part\s*\d+|bài\s*\d+|exercise\s*\d+|\d+\s*[.):])\s*/i.test(
      line.trim()
    );

  for (const line of lines) {
    const nextLen = buf.length + line.length + 1;
    if (
      buf.length >= Math.floor(maxChunkChars * 0.65) &&
      (nextLen > maxChunkChars || (nextLen > Math.floor(maxChunkChars * 0.82) && isQuestionStartLine(line)))
    ) {
      chunks.push(buf.trim());
      buf = line;
    } else {
      buf = buf ? `${buf}\n${line}` : line;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

async function extractDocxWithEmbeddedImages(
  file: File,
  extractImages: boolean
): Promise<{
  chunks: Array<{ text?: PreparedTextPayload; images: PreparedImagePayload[] }>;
  fullText: string;
}> {
  const mammothMod = await import('mammoth');
  const mammoth = mammothMod.default || mammothMod;
  const arrayBuffer = await file.arrayBuffer();

  if (!extractImages) {
    const rawRes = await mammoth.extractRawText({ arrayBuffer });
    const fullText = (rawRes.value || '').trim();
    const parts = splitLongTextIntoSafeChunks(fullText, 4200);
    return {
      chunks: parts.map((txt, idx) => ({
        text: {
          fileName: parts.length > 1 ? `${file.name} (Phần ${idx + 1}/${parts.length})` : file.name,
          text: txt,
        },
        images: [],
      })),
      fullText,
    };
  }

  // Convert to HTML so embedded illustrations stay anchored to their exact question position!
  const htmlRes = await mammoth.convertToHtml({ arrayBuffer });
  const html = htmlRes.value || '';

  const embeddedList: PreparedImagePayload[] = [];
  const imgDataMatches: Array<{ placeholder: string; dataUrl: string }> = [];
  let imgSeq = 0;

  const htmlWithMarkers = html.replace(
    /<img[^>]+src="(data:image\/(?:jpeg|jpg|png|webp|gif);base64,[^"]+)"[^>]*>/gi,
    (_full, dataUrl: string) => {
      imgSeq += 1;
      const placeholder = `[EMBEDDED_IMAGE_${imgSeq}]`;
      imgDataMatches.push({ placeholder, dataUrl });
      return `\n${placeholder}\n`;
    }
  );

  // Convert HTML blocks to clean readable text while preserving [EMBEDDED_IMAGE_N] tags
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlWithMarkers, 'text/html');
  doc.querySelectorAll('br').forEach((br) => br.replaceWith('\n'));
  doc.querySelectorAll('p, div, tr, li, h1, h2, h3, h4').forEach((el) => {
    el.append('\n');
  });
  const markedText = (doc.body.textContent || '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Compress embedded images (up to 40 per Word file)
  const placeholderToPayload = new Map<string, PreparedImagePayload>();
  for (let i = 0; i < Math.min(imgDataMatches.length, 40); i++) {
    const entry = imgDataMatches[i];
    const payload = await compressDataUrlToPayload(
      entry.dataUrl,
      `${file.name} (Ảnh ${i + 1})`,
      true,
      900
    );
    if (payload) {
      embeddedList.push(payload);
      placeholderToPayload.set(entry.placeholder, payload);
    }
  }

  // If Word file has almost no text and only pasted page screenshots, send them as visual pages (2/batch)
  const textWithoutMarkers = markedText.replace(/\[EMBEDDED_IMAGE_\d+\]/g, '').trim();
  if (textWithoutMarkers.length < 60 && embeddedList.length > 0) {
    const visualChunks: Array<{ text?: PreparedTextPayload; images: PreparedImagePayload[] }> = [];
    for (let i = 0; i < embeddedList.length; i += 2) {
      visualChunks.push({
        images: embeddedList.slice(i, i + 2).map((img) => ({
          ...img,
          isStandaloneIllustration: false,
        })),
      });
    }
    return { chunks: visualChunks, fullText: markedText };
  }

  // Split marked text into safe chunks and attach only the embedded images referenced in each chunk
  const textChunks = splitLongTextIntoSafeChunks(markedText, 4000);
  const chunks: Array<{ text?: PreparedTextPayload; images: PreparedImagePayload[] }> = [];

  for (let idx = 0; idx < textChunks.length; idx++) {
    let chunkText = textChunks[idx];
    const chunkImages: PreparedImagePayload[] = [];
    const matches = chunkText.match(/\[EMBEDDED_IMAGE_\d+\]/g) || [];

    for (const token of matches) {
      const payload = placeholderToPayload.get(token);
      if (payload && chunkImages.length < 4) {
        chunkImages.push(payload);
        // Rewrite placeholder to exact 1-based HÌNH ẢNH #k index in this batch
        chunkText = chunkText.replace(token, `[HÌNH ẢNH #${chunkImages.length}]`);
      }
    }

    chunks.push({
      text: {
        fileName:
          textChunks.length > 1
            ? `${file.name} (Phần ${idx + 1}/${textChunks.length})`
            : file.name,
        text: chunkText,
      },
      images: chunkImages,
    });
  }

  return { chunks, fullText: markedText };
}

interface ServerExtractedQuestionDTO {
  unitId: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  instruction: string;
  questionText: string;
  options?: QuestionOption[];
  correctOptionIds?: string[];
  acceptedAnswers?: string[];
  wordTokens?: string[];
  letterTiles?: string[];
  grammarPoint: string;
  explanationVi: string;
  vocabularyTags: string[];
  sourceFileName?: string;
  sourceImageIndex?: number;
  imageBox?: [number, number, number, number];
  warningVi?: string;
}

async function callServerExtractAPI(
  idToken: string,
  body: {
    defaultUnitId: string;
    autoClassifyUnit: boolean;
    defaultSourceType: SourceType;
    extractImages: boolean;
    previousBatchTail?: string[];
    images?: Array<{
      fileName: string;
      mimeType: string;
      dataBase64: string;
      isStandaloneIllustration?: boolean;
    }>;
    textBlocks?: PreparedTextPayload[];
  }
): Promise<ServerExtractedQuestionDTO[]> {
  const maxAttempts = 2;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const res = await fetch('/api/admin/extract-questions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(body),
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // Auto-retry once on transient gateway timeout / proxy 502-504
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 1200));
        continue;
      }
      if (res.status === 504 || res.status === 502 || res.status === 503) {
        throw new Error(
          `Máy chủ nhận diện AI tạm quá tải hoặc phản hồi chậm (HTTP ${res.status}). Hãy thử lại hoặc chọn ít trang hơn mỗi đợt (VD: 4–6 trang/đợt).`
        );
      }
      if (res.status === 413) {
        throw new Error(
          'Dung lượng hình ảnh trang PDF gửi lên quá lớn (HTTP 413). Hãy chọn ít trang hơn hoặc tắt bớt trích xuất ảnh cho trang thuần chữ.'
        );
      }
      throw new Error(
        `Máy chủ nhận diện AI chưa phản hồi JSON hợp lệ (HTTP ${res.status}). Nếu đang chạy trên Netlify, hãy kiểm tra Netlify Function và biến GEMINI_API_KEY.`
      );
    }

    const data = (await res.json()) as {
      questions?: ServerExtractedQuestionDTO[];
      error?: string;
    };

    if (!res.ok) {
      if ((res.status === 503 || res.status === 504) && attempt < maxAttempts - 1) {
        await new Promise((r) => setTimeout(r, 1200));
        continue;
      }
      throw new Error(data.error || `Lỗi máy chủ nhận diện (${res.status}).`);
    }

    return Array.isArray(data.questions) ? data.questions : [];
  }

  return [];
}

interface PdfPageExtractionResult {
  pageNum: number;
  text: string;
  image?: PreparedImagePayload;
}

async function detectPdfPageHasImages(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  page: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfjsLib: any
): Promise<boolean> {
  try {
    const opList = await page.getOperatorList();
    const OPS = pdfjsLib?.OPS || {};
    const imageOps = new Set<number>(
      [
        OPS.paintImageXObject,
        OPS.paintImageXObjectRepeat,
        OPS.paintInlineImageXObject,
        OPS.paintInlineImageXObjectGroup,
        OPS.paintJpegXObject,
        OPS.paintImageMaskXObject,
      ].filter((v): v is number => typeof v === 'number')
    );
    if (imageOps.size === 0 || !Array.isArray(opList?.fnArray)) return true;
    for (const fn of opList.fnArray) {
      if (imageOps.has(fn)) return true;
    }
    return false;
  } catch {
    return true;
  }
}

async function extractSinglePdfPage(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdf: any,
  pageNum: number,
  fileName: string,
  renderVisualPage: boolean,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfjsLib?: any
): Promise<PdfPageExtractionResult> {
  const page = await pdf.getPage(pageNum);
  const content = await page.getTextContent();
  let currentY: number | null = null;
  let lineBuf = '';
  const lines: string[] = [];

  for (const item of content.items) {
    if (!('str' in item)) continue;
    const str = String(item.str || '');
    const transform = item.transform as number[] | undefined;
    const y: number | null = transform ? Math.round(transform[5]) : currentY;

    if (currentY !== null && y !== null && Math.abs(y - currentY) > 4) {
      if (lineBuf.trim()) lines.push(lineBuf.trim());
      lineBuf = str;
    } else {
      lineBuf = lineBuf ? `${lineBuf}${str.startsWith(' ') ? '' : ' '}${str}` : str;
    }
    currentY = y;
  }
  if (lineBuf.trim()) lines.push(lineBuf.trim());
  const pageText = lines.join('\n').trim();

  // Only render a JPEG page image if the page is scanned (<80 chars of selectable text)
  // OR if illustration extraction is ON and the PDF page actually embeds raster graphics/images.
  // Pure-text digital PDF pages skip image upload, running ~4x faster with zero vision timeouts!
  const isScannedPage = pageText.length < 80;
  const hasEmbeddedImages =
    !isScannedPage && renderVisualPage ? await detectPdfPageHasImages(page, pdfjsLib) : false;
  const shouldRender = isScannedPage || (renderVisualPage && hasEmbeddedImages);
  let renderedImage: PreparedImagePayload | undefined;

  if (shouldRender) {
    const baseViewport = page.getViewport({ scale: 1 });
    const targetScale = Math.min(
      1.6,
      Math.max(1.05, 960 / Math.max(baseViewport.width || 1, baseViewport.height || 1))
    );
    const viewport = page.getViewport({ scale: targetScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.76);
      renderedImage = {
        fileName: `${fileName} (Trang ${pageNum})`,
        mimeType: 'image/jpeg',
        dataBase64: dataUrl.replace(/^data:image\/jpeg;base64,/, ''),
        sourceDataUrl: dataUrl,
      };
    }
  }

  return {
    pageNum,
    text: pageText,
    image: renderedImage,
  };
}

interface BatchExecutionUnit {
  label: string;
  fileId: string;
  pdfPageEnd?: number;
  prepare: () => Promise<{
    textBlocks?: PreparedTextPayload[];
    images?: PreparedImagePayload[];
  }>;
}

export async function extractQuestionsFromFilesWithAI(
  queuedFiles: QueuedImportFile[],
  options: {
    defaultUnitId: string;
    autoClassifyUnit: boolean;
    defaultSourceType: SourceType;
    extractImages?: boolean;
    existingFingerprints?: Set<string>;
    shouldStop?: () => boolean;
  },
  onProgress?: (progress: AIExtractProgress) => void
): Promise<{
  questions: ParsedImportQuestion[];
  combinedExtractedText: string;
  summaryNote: string;
  newCount: number;
  duplicateInBankCount: number;
  extractedImageCount: number;
  stoppedEarly: boolean;
  lastProcessedPageByFile: Record<string, number>;
}> {
  if (queuedFiles.length === 0) {
    throw new Error('Vui lòng chọn ít nhất 1 tệp PDF, Word hoặc hình ảnh.');
  }

  const extractImages = options.extractImages !== false;
  const existingFingerprints = options.existingFingerprints || new Set<string>();
  const seenSessionFingerprints = new Set<string>();

  const allQuestions: ParsedImportQuestion[] = [];
  const extractedTextPreviewParts: string[] = [];
  const lastProcessedPageByFile: Record<string, number> = {};
  let duplicateInBankCount = 0;
  let duplicateInSessionSkipped = 0;
  let extractedImageCount = 0;

  const emitProgress = (statusText: string, completedBatches: number, totalBatches: number) => {
    onProgress?.({
      statusText,
      completedBatches,
      totalBatches,
      extractedSoFar: allQuestions.length,
      duplicateCountSoFar: duplicateInBankCount,
      extractedImagesSoFar: extractedImageCount,
    });
  };

  // Phase 1: Build lazy batch units so large PDFs (20–100+ pages), Word files, and many images
  // are split into small chunks (~2 pages or ~4,200 chars each) — NEVER hitting a 40-question cap!
  const batchUnits: BatchExecutionUnit[] = [];
  const standaloneImageFiles: QueuedImportFile[] = [];

  emitProgress('Đang kiểm tra danh sách tệp và chia đợt xử lý an toàn...', 0, 1);

  for (const qf of queuedFiles) {
    if (qf.kind === 'json') {
      const rawJson = await qf.file.text();
      const parsedJson = parseQuestionsFromText(
        rawJson,
        'json',
        options.defaultUnitId,
        options.defaultSourceType
      );
      for (const item of parsedJson) {
        const fp = buildQuestionFingerprint(item);
        if (fp && seenSessionFingerprints.has(fp)) {
          duplicateInSessionSkipped += 1;
          continue;
        }
        if (fp) seenSessionFingerprints.add(fp);
        const dupInBank = Boolean(fp && existingFingerprints.has(fp));
        if (dupInBank) duplicateInBankCount += 1;
        allQuestions.push({
          ...item,
          selected: !dupInBank,
          sourceFileName: qf.file.name,
          isDuplicateInBank: dupInBank,
          duplicateReasonVi: dupInBank
            ? 'Đã có câu hỏi tương tự trong Ngân hàng (tự động bỏ chọn để không trùng).'
            : undefined,
        });
      }
      continue;
    }

    if (qf.kind === 'image') {
      standaloneImageFiles.push(qf);
      continue;
    }

    if (qf.kind === 'pdf') {
      const pdfjsLib = await ensurePdfJsLoaded();
      const arrayBuffer = await qf.file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
      const totalPages = pdf.numPages;
      const startPage = Math.max(1, Math.min(totalPages, Math.floor(qf.pageStart || 1)));
      const endPage = Math.max(startPage, Math.min(totalPages, Math.floor(qf.pageEnd || totalPages)));

      // Process 1 visual page per AI call when extracting illustrations (fast ~2-4s, crisp bounding boxes),
      // or 2 pages per call for pure text PDFs
      const PDF_PAGES_PER_BATCH = extractImages ? 1 : 2;
      for (let p = startPage; p <= endPage; p += PDF_PAGES_PER_BATCH) {
        const sliceEnd = Math.min(endPage, p + PDF_PAGES_PER_BATCH - 1);
        const pageRangeLabel = p === sliceEnd ? `Trang ${p}/${totalPages}` : `Trang ${p}–${sliceEnd}/${totalPages}`;
        batchUnits.push({
          label: `${qf.file.name} (${pageRangeLabel})`,
          fileId: qf.id,
          pdfPageEnd: sliceEnd,
          prepare: async () => {
            const textBlocks: PreparedTextPayload[] = [];
            const images: PreparedImagePayload[] = [];
            for (let cur = p; cur <= sliceEnd; cur += 1) {
              const pageRes = await extractSinglePdfPage(pdf, cur, qf.file.name, extractImages, pdfjsLib);
              if (pageRes.text) {
                textBlocks.push({
                  fileName: `${qf.file.name} (Trang ${cur})`,
                  text: pageRes.text,
                });
                extractedTextPreviewParts.push(`=== ${qf.file.name} (Trang ${cur}) ===\n${pageRes.text}`);
              }
              if (pageRes.image) {
                images.push(pageRes.image);
              }
            }
            return {
              textBlocks: textBlocks.length > 0 ? textBlocks : undefined,
              images: images.length > 0 ? images : undefined,
            };
          },
        });
      }
      continue;
    }

    if (qf.kind === 'docx') {
      const { chunks, fullText } = await extractDocxWithEmbeddedImages(qf.file, extractImages);
      if (fullText) {
        extractedTextPreviewParts.push(`=== ${qf.file.name} ===\n${fullText}`);
      }
      chunks.forEach((chunk, idx) => {
        batchUnits.push({
          label:
            chunks.length > 1
              ? `${qf.file.name} (Đợt ${idx + 1}/${chunks.length})`
              : qf.file.name,
          fileId: qf.id,
          prepare: async () => ({
            textBlocks: chunk.text ? [chunk.text] : undefined,
            images: chunk.images.length > 0 ? chunk.images : undefined,
          }),
        });
      });
      continue;
    }

    if (qf.kind === 'txt') {
      const rawText = (await qf.file.text()).trim();
      if (rawText) {
        extractedTextPreviewParts.push(`=== ${qf.file.name} ===\n${rawText}`);
        const textChunks = splitLongTextIntoSafeChunks(rawText, 4200);
        textChunks.forEach((chunkText, idx) => {
          batchUnits.push({
            label:
              textChunks.length > 1
                ? `${qf.file.name} (Phần ${idx + 1}/${textChunks.length})`
                : qf.file.name,
            fileId: qf.id,
            prepare: async () => ({
              textBlocks: [
                {
                  fileName:
                    textChunks.length > 1
                      ? `${qf.file.name} (Phần ${idx + 1}/${textChunks.length})`
                      : qf.file.name,
                  text: chunkText,
                },
              ],
            }),
          });
        });
      }
    }
  }

  // Group standalone uploaded images into batches of 2 for crisp OCR & illustration bounding-box accuracy
  const IMAGES_PER_BATCH = 2;
  for (let i = 0; i < standaloneImageFiles.length; i += IMAGES_PER_BATCH) {
    const slice = standaloneImageFiles.slice(i, i + IMAGES_PER_BATCH);
    const rangeLabel =
      slice.length === 1
        ? `Ảnh ${i + 1}/${standaloneImageFiles.length}: ${slice[0].file.name}`
        : `Ảnh ${i + 1}–${i + slice.length}/${standaloneImageFiles.length}`;
    batchUnits.push({
      label: rangeLabel,
      fileId: slice[0].id,
      prepare: async () => {
        const imgs: PreparedImagePayload[] = [];
        for (const imgFile of slice) {
          imgs.push(await compressImageFileToPayload(imgFile.file));
        }
        return { images: imgs };
      },
    });
  }

  // Phase 2: Execute each batch sequentially with Firebase Admin auth, illustration cropping & deduplication
  let stoppedEarly = false;
  const failedBatchLabels: string[] = [];
  let lastBatchError: Error | null = null;
  const totalBatches = batchUnits.length;

  if (totalBatches > 0) {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Vui lòng đăng nhập tài khoản Google Admin trước khi nhận diện tệp.');
    }

    let previousTail: string[] = [];

    for (let bIdx = 0; bIdx < totalBatches; bIdx += 1) {
      if (options.shouldStop?.()) {
        stoppedEarly = true;
        break;
      }

      const unit = batchUnits[bIdx];
      emitProgress(
        `Đợt ${bIdx + 1}/${totalBatches}: Đang chuẩn bị ${unit.label}...`,
        bIdx,
        totalBatches
      );

      const prepared = await unit.prepare();
      if (!prepared.textBlocks?.length && !prepared.images?.length) {
        if (unit.pdfPageEnd) lastProcessedPageByFile[unit.fileId] = unit.pdfPageEnd;
        continue;
      }

      emitProgress(
        `Đợt ${bIdx + 1}/${totalBatches}: AI đang đọc câu hỏi${prepared.images?.length ? ' & tìm hình minh họa' : ''} (${unit.label})...`,
        bIdx,
        totalBatches
      );

      // Refresh token gracefully if processing a very long PDF (> 30 batches)
      const idToken = await currentUser.getIdToken();
      let dtos: ServerExtractedQuestionDTO[] = [];
      let batchSucceeded = false;

      try {
        dtos = await callServerExtractAPI(idToken, {
          defaultUnitId: options.defaultUnitId,
          autoClassifyUnit: options.autoClassifyUnit,
          defaultSourceType: options.defaultSourceType,
          extractImages: Boolean(extractImages && prepared.images?.length),
          previousBatchTail: previousTail.length > 0 ? previousTail : undefined,
          textBlocks: prepared.textBlocks,
          images: prepared.images?.map((img) => ({
            fileName: img.fileName,
            mimeType: img.mimeType,
            dataBase64: img.dataBase64,
            isStandaloneIllustration: img.isStandaloneIllustration,
          })),
        });
        batchSucceeded = true;
      } catch (firstErr) {
        // If a page had BOTH selectable text and a heavy rendered image and timed out,
        // gracefully fall back to fast text-only extraction so the questions are NOT lost!
        if (prepared.textBlocks?.length && prepared.images?.length) {
          try {
            emitProgress(
              `Đợt ${bIdx + 1}/${totalBatches}: Đang đọc nhanh theo văn bản cho ${unit.label}...`,
              bIdx,
              totalBatches
            );
            dtos = await callServerExtractAPI(idToken, {
              defaultUnitId: options.defaultUnitId,
              autoClassifyUnit: options.autoClassifyUnit,
              defaultSourceType: options.defaultSourceType,
              extractImages: false,
              previousBatchTail: previousTail.length > 0 ? previousTail : undefined,
              textBlocks: prepared.textBlocks,
            });
            batchSucceeded = true;
          } catch (fallbackErr) {
            lastBatchError =
              fallbackErr instanceof Error ? fallbackErr : new Error(String(fallbackErr));
          }
        } else {
          lastBatchError = firstErr instanceof Error ? firstErr : new Error(String(firstErr));
        }
      }

      if (!batchSucceeded) {
        failedBatchLabels.push(unit.label);
        if (unit.pdfPageEnd) {
          lastProcessedPageByFile[unit.fileId] = unit.pdfPageEnd;
        }
        continue;
      }

      const batchTexts: string[] = [];

      for (let idx = 0; idx < dtos.length; idx += 1) {
        const dto = dtos[idx];
        const fp = buildQuestionFingerprint(dto);
        if (fp && seenSessionFingerprints.has(fp)) {
          duplicateInSessionSkipped += 1;
          continue;
        }
        if (fp) seenSessionFingerprints.add(fp);

        // Crop attached illustration directly from the source canvas if Gemini returned a valid box
        let croppedAssets: string[] | undefined;
        if (
          extractImages &&
          prepared.images &&
          typeof dto.sourceImageIndex === 'number' &&
          dto.sourceImageIndex >= 1 &&
          dto.sourceImageIndex <= prepared.images.length &&
          Array.isArray(dto.imageBox) &&
          dto.imageBox.length === 4
        ) {
          const srcImg = prepared.images[dto.sourceImageIndex - 1];
          const croppedUrl = await cropIllustrationFromSourceDataUrl(
            srcImg.sourceDataUrl,
            dto.imageBox
          );
          if (croppedUrl) {
            croppedAssets = [croppedUrl];
            extractedImageCount += 1;
          }
        }

        const dupInBank = Boolean(fp && existingFingerprints.has(fp));
        if (dupInBank) duplicateInBankCount += 1;

        batchTexts.push(dto.questionText);
        allQuestions.push({
          tempId: `ai_${Date.now()}_${bIdx}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
          selected: !dupInBank,
          sourceType: options.defaultSourceType,
          unitId: dto.unitId || options.defaultUnitId,
          questionType: dto.questionType || 'MultipleChoice',
          difficulty: (dto.difficulty === 2 || dto.difficulty === 3
            ? dto.difficulty
            : 1) as DifficultyLevel,
          instruction: dto.instruction || defaultInstructionFor(dto.questionType || 'MultipleChoice'),
          questionText: dto.questionText,
          imageAssets: croppedAssets,
          options: dto.options,
          correctOptionIds: dto.correctOptionIds,
          acceptedAnswers: dto.acceptedAnswers,
          wordTokens: dto.wordTokens,
          letterTiles: dto.letterTiles,
          explanationVi: dto.explanationVi || '',
          grammarPoint:
            dto.grammarPoint ||
            ((dto.unitId || options.defaultUnitId).startsWith('g5-')
              ? 'Tổng hợp Tiếng Anh 5 Global Success'
              : 'Tổng hợp Tiếng Anh 4 HK1'),
          vocabularyTags: Array.isArray(dto.vocabularyTags) ? dto.vocabularyTags : [],
          gradingPolicy: inferGradingPolicy(dto.questionType || 'MultipleChoice'),
          reviewStatus: 'APPROVED',
          warningVi: dto.warningVi,
          sourceFileName: dto.sourceFileName || unit.label,
          isDuplicateInBank: dupInBank,
          duplicateReasonVi: dupInBank
            ? 'Đã có câu hỏi tương tự trong Ngân hàng (tự động bỏ chọn để không trùng).'
            : undefined,
        });
      }

      if (batchTexts.length > 0) {
        previousTail = batchTexts.slice(-3);
      }
      if (unit.pdfPageEnd) {
        lastProcessedPageByFile[unit.fileId] = unit.pdfPageEnd;
      }

      emitProgress(
        `Hoàn tất đợt ${bIdx + 1}/${totalBatches} · Tổng ${allQuestions.length} câu hỏi`,
        bIdx + 1,
        totalBatches
      );
    }

    // Only throw if EVERY batch failed and nothing was extracted
    if (allQuestions.length === 0 && failedBatchLabels.length > 0 && lastBatchError) {
      throw lastBatchError;
    }
  }

  const newCount = allQuestions.filter((q) => !q.isDuplicateInBank).length;
  const noteParts: string[] = [
    `Đã nhận diện ${allQuestions.length} câu hỏi (${newCount} câu mới)`,
  ];
  if (extractedImageCount > 0) {
    noteParts.push(`trích xuất kèm ${extractedImageCount} hình minh họa`);
  }
  if (duplicateInBankCount > 0) {
    noteParts.push(`tự động bỏ chọn ${duplicateInBankCount} câu đã có sẵn trong Ngân hàng`);
  }
  if (duplicateInSessionSkipped > 0) {
    noteParts.push(`lọc ${duplicateInSessionSkipped} câu trùng lặp giữa các trang`);
  }
  if (failedBatchLabels.length > 0) {
    noteParts.push(
      `có ${failedBatchLabels.length} đợt tạm quá thời gian đã bỏ qua (${failedBatchLabels.slice(0, 3).join(', ')}) — Admin có thể quét riêng lại các trang đó`
    );
  }
  if (stoppedEarly) {
    noteParts.push('(đã tạm dừng theo yêu cầu — giữ nguyên các câu đã đọc)');
  }

  return {
    questions: allQuestions,
    combinedExtractedText: extractedTextPreviewParts.join('\n\n'),
    summaryNote: `${noteParts.join(', ')}.`,
    newCount,
    duplicateInBankCount,
    extractedImageCount,
    stoppedEarly,
    lastProcessedPageByFile,
  };
}

