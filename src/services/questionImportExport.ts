import type {
  DifficultyLevel,
  GradingPolicy,
  QuestionItem,
  QuestionOption,
  QuestionType,
  SourceType,
} from '../types/curriculum';
import type { ParsedImportQuestion } from '../types/admin';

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
    const pdfjsLib = await import('pdfjs-dist');
    if (!pdfWorkerConfigured) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();
      pdfWorkerConfigured = true;
    }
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
    grammarPoint: grammarPoint || 'Tổng hợp Tiếng Anh 4 HK1',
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
