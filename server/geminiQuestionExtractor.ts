import fs from 'fs';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const BOOTSTRAP_ADMIN_EMAIL = 'teamchienbinh.nina@gmail.com';
const VALID_UNITS = [
  'unit-1',
  'unit-2',
  'unit-3',
  'unit-4',
  'unit-5',
  'unit-6',
  'unit-7',
  'unit-8',
  'unit-9',
  'unit-10',
  'review',
] as const;

const VALID_TYPES = [
  'MultipleChoice',
  'TrueFalse',
  'FillBlank',
  'WordReorder',
  'LetterReorder',
  'Translation',
  'ReadingComprehension',
] as const;

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

interface FirebaseConfigFile {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

let cachedFirebaseConfig: FirebaseConfigFile | null = null;

function loadFirebaseConfig(): FirebaseConfigFile {
  if (cachedFirebaseConfig) return cachedFirebaseConfig;
  const candidates = [path.resolve(process.cwd(), 'firebase-applet-config.json')];
  if (typeof import.meta?.dirname === 'string' && import.meta.dirname) {
    candidates.push(path.resolve(import.meta.dirname, '..', 'firebase-applet-config.json'));
  }
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf-8')) as FirebaseConfigFile;
      cachedFirebaseConfig = parsed;
      return parsed;
    }
  }
  throw new Error('Không tìm thấy cấu hình Firebase của hệ thống.');
}

function emailToStudentKey(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/@/g, '_at_')
    .replace(/\./g, '_dot_')
    .replace(/[^a-z0-9_-]/g, '_');
}

export async function verifyAdminFirebaseToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string; uid: string } | { ok: false; status: number; message: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      message: 'Vui lòng đăng nhập tài khoản Admin để sử dụng tính năng nhận diện câu hỏi tự động.',
    };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length < 20) {
    return { ok: false, status: 401, message: 'Phiên đăng nhập Admin không hợp lệ.' };
  }

  let fbCfg: FirebaseConfigFile;
  try {
    fbCfg = loadFirebaseConfig();
  } catch {
    return { ok: false, status: 500, message: 'Thiếu tệp cấu hình xác thực Firebase trên máy chủ.' };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(fbCfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      return {
        ok: false,
        status: 401,
        message: 'Phiên đăng nhập Google đã hết hạn. Vui lòng tải lại trang hoặc đăng nhập lại.',
      };
    }

    const lookupData = (await lookupRes.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = lookupData.users?.[0];
    const email = (user?.email || '').trim().toLowerCase();
    const uid = user?.localId || '';

    if (!email || !uid || !user?.emailVerified) {
      return { ok: false, status: 403, message: 'Tài khoản Google chưa xác minh email.' };
    }

    if (email === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
      return { ok: true, email, uid };
    }

    // Check if the user has an ACTIVE ADMIN profile in Firestore using their own verified Bearer token
    const databaseId = fbCfg.firestoreDatabaseId || '(default)';
    const studentKey = emailToStudentKey(email);
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      fbCfg.projectId
    )}/databases/${encodeURIComponent(databaseId)}/documents/students/${encodeURIComponent(studentKey)}`;

    const docRes = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });

    if (docRes.ok) {
      const docJson = (await docRes.json()) as {
        fields?: {
          role?: { stringValue?: string };
          status?: { stringValue?: string };
        };
      };
      const role = docJson.fields?.role?.stringValue;
      const status = docJson.fields?.status?.stringValue;
      if (role === 'ADMIN' && status === 'ACTIVE') {
        return { ok: true, email, uid };
      }
    }

    return {
      ok: false,
      status: 403,
      message: 'Chỉ tài khoản Admin mới có quyền sử dụng tính năng nhận diện và nhập câu hỏi tự động.',
    };
  } catch (err) {
    console.warn('Admin token verification failed:', err);
    return {
      ok: false,
      status: 500,
      message: 'Không thể xác thực quyền Admin lúc này. Vui lòng thử lại.',
    };
  }
}

export interface ExtractImageInput {
  fileName: string;
  mimeType: string;
  dataBase64: string;
  isStandaloneIllustration?: boolean;
}

export interface ExtractTextInput {
  fileName: string;
  text: string;
}

export interface ExtractQuestionsRequest {
  defaultUnitId?: string;
  autoClassifyUnit?: boolean;
  defaultSourceType?: 'OFFICIAL_OUTLINE' | 'EXTENDED_PRACTICE';
  extractImages?: boolean;
  previousBatchTail?: string[];
  images?: ExtractImageInput[];
  textBlocks?: ExtractTextInput[];
}

export interface ExtractedQuestionDTO {
  unitId: string;
  questionType: (typeof VALID_TYPES)[number];
  difficulty: 1 | 2 | 3;
  instruction: string;
  questionText: string;
  options?: Array<{ id: string; label: string; text: string }>;
  correctOptionIds?: string[];
  acceptedAnswers?: string[];
  wordTokens?: string[];
  letterTiles?: string[];
  grammarPoint: string;
  explanationVi: string;
  vocabularyTags: string[];
  sourceFileName: string;
  sourceImageIndex?: number;
  imageBox?: [number, number, number, number];
  warningVi?: string;
}

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia biên soạn và số hóa đề thi môn Tiếng Anh Lớp 4 (chương trình Global Success Tập 1 - Học kỳ 1, Unit 1 đến Unit 10).
Nhiệm vụ của bạn là đọc thật chính xác nội dung từ ảnh chụp đề bài/phiếu bài tập, trang PDF, hoặc văn bản Word/PDF, rồi bóc tách TẤT CẢ các câu hỏi tiếng Anh thành danh sách JSON có cấu trúc chuẩn — KHÔNG BỎ SÓT CÂU NÀO và KHÔNG LẶP LẠI câu đã trích xuất ở đợt trước.

QUY TẮC QUAN TRỌNG:
1. Bỏ qua tiêu đề trường/lớp, dòng họ tên học sinh, lời dặn chung không phải câu hỏi, và câu ví dụ mẫu (thường đánh số 0 hoặc ghi "Example").
2. Giữ nguyên văn nội dung tiếng Anh của từng câu hỏi, sửa các lỗi OCR rõ ràng (như khoảng trắng thừa, ký tự gạch dưới chỗ trống chuẩn hóa thành "_______"). Nếu bài có nhiều câu đánh số 1, 2, 3... phải tách đủ từng câu riêng biệt.
3. Phân loại đúng dạng câu hỏi (questionType):
   - "MultipleChoice": câu chọn 1 đáp án đúng (A, B, C hoặc A, B, C, D). Nếu có 3 đáp án A/B/C vẫn hợp lệ.
   - "ReadingComprehension": câu hỏi đọc hiểu gắn với đoạn văn. Hãy đưa đoạn văn ngắn gọn (hoặc đoạn trích liên quan) vào đầu trường "instruction" theo mẫu "Đọc đoạn văn sau và trả lời: [Nội dung đoạn văn]" để câu hỏi độc lập hoàn chỉnh. Nếu câu đọc hiểu có 3-4 đáp án A/B/C/D thì điền đầy đủ "options" và "correctOptionLabel"; nếu là trả lời ngắn/điền từ thì điền "acceptedAnswers".
   - "TrueFalse": câu chọn Đúng (True / T / Yes) hoặc Sai (False / F / No). Với bài đọc True/False, đưa đoạn văn vào đầu trường "instruction".
   - "WordReorder": bài sắp xếp từ xáo trộn thành câu hoàn chỉnh (VD: "do / When / have / English / you / ?"). Điền danh sách từng từ vào "wordTokens" và câu đúng hoàn chỉnh vào "acceptedAnswers".
   - "LetterReorder": bài sắp xếp chữ cái xáo trộn thành từ tiếng Anh (VD: "a / u / s / t / r / a / l / i / a"). Điền các chữ cái vào "letterTiles" và từ đúng vào "acceptedAnswers".
   - "FillBlank": bài điền từ vào chỗ trống, nhìn tranh điền từ, chia dạng từ, trả lời ngắn, hoàn thành câu. Điền các đáp án đúng chấp nhận được vào "acceptedAnswers".
   - "Translation": bài dịch câu Việt-Anh hoặc viết lại câu tiếng Anh. Điền đáp án chuẩn vào "acceptedAnswers".
4. TRÍCH XUẤT HÌNH ẢNH ĐI KÈM CÂU HỎI (RẤT QUAN TRỌNG):
   - Khi có hình ảnh trang PDF / ảnh chụp đề / ảnh nhúng từ Word được đính kèm (đánh số HÌNH ẢNH #1, #2, ...):
   - Nếu một câu hỏi có đi kèm hình ảnh minh họa, tranh vẽ, ảnh chụp, đồng hồ, quốc kỳ, bản đồ, hình gợi ý từ vựng hoặc khung tranh cần xem để trả lời:
     * Đặt "sourceImageIndex" bằng số thứ tự (1, 2, ...) của HÌNH ẢNH chứa bức tranh đó.
     * Đặt "imageBox" là mảng đúng 4 số nguyên [ymin, xmin, ymax, xmax] trong thang tọa độ chuẩn hóa 0..1000 (0 = mép trên/trái, 1000 = mép dưới/phải), ÔM KHÍT phần hình ảnh minh họa của riêng câu hỏi đó (tránh cắt dính chữ câu hỏi khác).
     * Nếu HÌNH ẢNH được đánh dấu là ảnh nhúng độc lập từ Word (VD: [EMBEDDED_IMAGE_1] gắn với HÌNH ẢNH #1), đặt sourceImageIndex = số hình đó và imageBox = [0, 0, 1000, 1000].
   - Nếu câu hỏi thuần chữ (không có hình minh họa riêng), đặt sourceImageIndex = 0 và imageBox = [].
5. Nếu tài liệu gốc KHÔNG in đáp án, bạn HÃY TỰ GIẢI CHÍNH XÁC theo chuẩn Tiếng Anh lớp 4 (kể cả nhìn hình minh họa để giải) rồi điền "correctOptionLabel" hoặc "acceptedAnswers", đồng thời ghi chú ngắn ở "warningVi": "Đáp án do hệ thống tự giải (tài liệu gốc không ghi đáp án) — Admin kiểm tra lại.". Nếu tài liệu có đáp án rõ ràng, để "warningVi" là chuỗi rỗng "".
6. Tự động phân loại "unitId" sát chương trình Tiếng Anh 4 Global Success HK1 khi được yêu cầu tự động phân loại:
   - unit-1: My friends (countries/nationalities: Vietnam, America, Britain, Australia, Japan, Malaysia, Thailand, Singapore; Where are you / is he / she from?)
   - unit-2: Time and daily routines (get up, have breakfast, go to school, go to bed; What time is it? What time do you...?)
   - unit-3: My week (Monday to Sunday; What day is it today? What do you do on...?)
   - unit-4: My birthday party (January to December; When's your birthday? What do you want to eat/drink? chips, grapes, jam, juice, lemonade, water)
   - unit-5: Things we can do (ride a bike/horse, play the piano/guitar, roller skate, swim, cook, draw; Can you...?)
   - unit-6: Our school facilities (mountains, village, city, town, buildings, playgrounds, computer rooms, gardens; Where's your school? How many...?)
   - unit-7: Our timetables (Vietnamese, English, Maths, Science, Art, Music, History and Geography, IT, PE; What subjects do you have today? When do you have...?)
   - unit-8: My favourite subjects (What's your favourite subject? Why do you like...? Because I want to be an English teacher / a painter...)
   - unit-9: Our sports day (Is your sports day in...? When's your sports day?)
   - unit-10: Our summer holidays (beach, campsite, countryside, London, Sydney, Tokyo, Bangkok; Were you at... last weekend / yesterday?)
   - review: Câu tổng hợp nhiều Unit, phát âm/trọng âm chung, hoặc không thuộc riêng 1 Unit nào.
7. Điền "explanationVi" thật NGẮN GỌN (tối đa 12–15 từ tiếng Việt, súc tích), "grammarPoint" ngắn gọn (3–6 từ), "difficulty" (1, 2 hoặc 3), và 1–3 từ khóa ngắn vào "vocabularyTags". Nếu không có bài đọc kèm theo, để "instruction" ngắn gọn hoặc rỗng để hệ thống tự điền theo dạng bài.
8. Ghi tên tệp nguồn vào "sourceFileName".`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          unitId: { type: Type.STRING, description: 'unit-1..unit-10 or review' },
          questionType: {
            type: Type.STRING,
            description:
              'One of: MultipleChoice, TrueFalse, FillBlank, WordReorder, LetterReorder, Translation, ReadingComprehension',
          },
          difficulty: { type: Type.INTEGER, description: '1, 2, or 3' },
          instruction: { type: Type.STRING, description: 'Short Vietnamese instruction (or reading passage + instruction)' },
          questionText: { type: Type.STRING, description: 'The question text in English (or prompt)' },
          options: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING, description: 'A, B, C, or D' },
                text: { type: Type.STRING },
              },
              required: ['label', 'text'],
            },
          },
          correctOptionLabel: {
            type: Type.STRING,
            description: 'For MultipleChoice/ReadingComprehension: A, B, C, or D. For TrueFalse: true or false.',
          },
          acceptedAnswers: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'For FillBlank, WordReorder, LetterReorder, Translation',
          },
          wordTokens: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'For WordReorder only: scrambled words/punctuation tokens',
          },
          letterTiles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'For LetterReorder only: scrambled letters',
          },
          grammarPoint: { type: Type.STRING },
          explanationVi: { type: Type.STRING },
          vocabularyTags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          sourceFileName: { type: Type.STRING },
          sourceImageIndex: {
            type: Type.INTEGER,
            description:
              '1-based index of the attached image containing the question illustration, or 0 if the question has no picture.',
          },
          imageBox: {
            type: Type.ARRAY,
            items: { type: Type.INTEGER },
            description:
              'Normalized bounding box [ymin, xmin, ymax, xmax] (0..1000) tightly enclosing ONLY this question illustration. Empty array if no illustration.',
          },
          warningVi: { type: Type.STRING },
        },
        required: [
          'unitId',
          'questionType',
          'questionText',
        ],
      },
    },
  },
  required: ['questions'],
};

function sanitizeUnitId(raw: unknown, fallback: string, forceDefault: boolean): string {
  const safeFallback = (VALID_UNITS as readonly string[]).includes(fallback) ? fallback : 'unit-1';
  if (forceDefault) return safeFallback;
  const str = String(raw ?? '').trim().toLowerCase();
  if ((VALID_UNITS as readonly string[]).includes(str)) return str;
  const match = str.match(/(\d{1,2})/);
  if (match) {
    const n = Number(match[1]);
    if (n >= 1 && n <= 10) return `unit-${n}`;
  }
  if (str.includes('review') || str.includes('ôn')) return 'review';
  return safeFallback;
}

function sanitizeQuestionType(raw: unknown): (typeof VALID_TYPES)[number] {
  const str = String(raw ?? '').trim();
  if ((VALID_TYPES as readonly string[]).includes(str)) {
    return str as (typeof VALID_TYPES)[number];
  }
  const low = str.toLowerCase();
  if (low.includes('true') || low.includes('false')) return 'TrueFalse';
  if (low.includes('word')) return 'WordReorder';
  if (low.includes('letter')) return 'LetterReorder';
  if (low.includes('fill') || low.includes('blank')) return 'FillBlank';
  if (low.includes('translat')) return 'Translation';
  if (low.includes('read')) return 'ReadingComprehension';
  return 'MultipleChoice';
}

function getDefaultInstruction(qType: (typeof VALID_TYPES)[number]): string {
  switch (qType) {
    case 'MultipleChoice':
      return 'Chọn đáp án đúng nhất (A, B, C hoặc D).';
    case 'ReadingComprehension':
      return 'Đọc đoạn văn và chọn đáp án đúng nhất.';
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
  }
}

async function generateWithRetry(
  ai: GoogleGenAI,
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>
): Promise<string> {
  // Use streaming (generateContentStream) on fast free-tier 'gemini-3.5-flash-lite'
  // with jittered retries and valid 'gemini-4-hydrogen' (ThinkingLevel.LOW) fallback.
  const modelPlan: Array<{ model: string; useLowThinking: boolean; backoffMs: number }> = [
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, backoffMs: 1200 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, backoffMs: 2400 },
    { model: 'gemini-4-hydrogen', useLowThinking: true, backoffMs: 2800 },
    { model: 'gemini-3.5-flash-lite', useLowThinking: false, backoffMs: 0 },
  ];

  let lastError: unknown;
  for (let attempt = 0; attempt < modelPlan.length; attempt++) {
    const { model, useLowThinking, backoffMs } = modelPlan[attempt];
    try {
      const stream = await ai.models.generateContentStream({
        model,
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          ...(useLowThinking
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
            : {}),
        },
      });
      let fullText = '';
      for await (const chunk of stream) {
        if (chunk.text) {
          fullText += chunk.text;
        }
      }
      return (fullText || '{"questions":[]}').trim();
    } catch (err) {
      lastError = err;
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable =
        status === 429 ||
        status === 500 ||
        status === 503 ||
        status === 504 ||
        /UNAVAILABLE|DEADLINE_EXCEEDED|RESOURCE_EXHAUSTED|timeout|aborted|fetch failed/i.test(msg);
      if (!retryable || attempt === modelPlan.length - 1) {
        throw err;
      }
      const jitter = Math.floor(Math.random() * 500);
      await new Promise((r) => setTimeout(r, backoffMs + jitter));
    }
  }
  throw lastError;
}

export async function extractQuestionsWithGemini(
  payload: ExtractQuestionsRequest
): Promise<{ questions: ExtractedQuestionDTO[] }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'Máy chủ chưa được cấu hình GEMINI_API_KEY. Hãy kiểm tra khóa API trong Settings > Secrets (hoặc Environment Variables trên Netlify).'
    );
  }

  const images = Array.isArray(payload.images) ? payload.images.slice(0, 6) : [];
  const textBlocks = Array.isArray(payload.textBlocks) ? payload.textBlocks.slice(0, 6) : [];
  const extractImages = payload.extractImages !== false;
  const previousBatchTail = Array.isArray(payload.previousBatchTail)
    ? payload.previousBatchTail
        .map((s) => String(s ?? '').trim().slice(0, 220))
        .filter(Boolean)
        .slice(0, 4)
    : [];

  if (images.length === 0 && textBlocks.length === 0) {
    throw new Error('Vui lòng tải lên ít nhất 1 tệp PDF, Word hoặc hình ảnh để nhận diện.');
  }

  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
  const autoClassify = payload.autoClassifyUnit !== false;
  const defaultUnitId = payload.defaultUnitId || 'unit-1';

  const promptLines: string[] = [
    autoClassify
      ? `Hãy trích xuất ĐẦY ĐỦ TOÀN BỘ câu hỏi Tiếng Anh từ tài liệu/hình ảnh đính kèm dưới đây (không bỏ sót câu nào). Tự động phân loại từng câu vào đúng unit-1..unit-10 hoặc review (nếu không rõ thì dùng mặc định "${defaultUnitId}").`
      : `Hãy trích xuất ĐẦY ĐỦ TOÀN BỘ câu hỏi Tiếng Anh từ tài liệu/hình ảnh đính kèm dưới đây (không bỏ sót câu nào). Gán unitId mặc định là "${defaultUnitId}" cho các câu hỏi.`,
  ];

  if (extractImages && images.length > 0) {
    promptLines.push(
      'CHÚ Ý TRÍCH XUẤT HÌNH ẢNH: Với mọi câu hỏi có hình minh họa/tranh vẽ/đồng hồ/quốc kỳ/bản đồ đi kèm trong các HÌNH ẢNH đính kèm, hãy trả đầy đủ "sourceImageIndex" (1..N) và "imageBox": [ymin, xmin, ymax, xmax] (thang 0..1000) ôm khít bức hình minh họa đó.'
    );
  }

  if (previousBatchTail.length > 0) {
    promptLines.push(
      `CÁC CÂU CUỐI ĐÃ TRÍCH XUẤT Ở ĐỢT TRƯỚC (KHÔNG LẶP LẠI các câu này nếu chúng xuất hiện lại ở đầu trang):\n- ${previousBatchTail.join('\n- ')}`
    );
  }

  parts.push({ text: promptLines.join('\n\n') });

  let totalTextLen = 0;
  for (const tb of textBlocks) {
    const cleanText = String(tb.text || '').trim();
    if (!cleanText) continue;
    const remaining = Math.max(0, 42_000 - totalTextLen);
    if (remaining <= 0) break;
    const clipped = cleanText.slice(0, remaining);
    totalTextLen += clipped.length;
    parts.push({
      text: `--- TỆP VĂN BẢN: ${String(tb.fileName || 'TaiLieu').slice(0, 120)} ---\n${clipped}`,
    });
  }

  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const mimeType = String(img.mimeType || 'image/jpeg').toLowerCase();
    if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
      throw new Error(`Định dạng ảnh không được hỗ trợ: ${mimeType}`);
    }
    const cleanB64 = String(img.dataBase64 || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!cleanB64) continue;
    if (cleanB64.length > 6_000_000) {
      throw new Error(`Ảnh "${img.fileName}" vượt quá dung lượng tối đa cho phép sau khi nén.`);
    }
    const safeName = String(img.fileName || `Anh_${i + 1}.jpg`).slice(0, 120);
    const standaloneNote = img.isStandaloneIllustration
      ? ' [ẢNH NHÚNG ĐỘC LẬP — nếu gắn với câu hỏi thì dùng imageBox: [0, 0, 1000, 1000]]'
      : '';
    parts.push({ text: `--- HÌNH ẢNH #${i + 1} (tên file: ${safeName})${standaloneNote} ---` });
    parts.push({
      inlineData: {
        mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType,
        data: cleanB64,
      },
    });
  }

  if (parts.length <= 1) {
    throw new Error('Không tìm thấy nội dung hợp lệ trong các tệp đã tải lên.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 50_000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  let rawJsonText = '';
  try {
    rawJsonText = await generateWithRetry(ai, parts);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : 0;
    if (
      status === 403 ||
      /API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(msg)
    ) {
      throw new Error(
        'Khóa GEMINI_API_KEY không hợp lệ hoặc chưa có quyền. Vui lòng kiểm tra lại trong Settings > Secrets.'
      );
    }
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
      throw new Error(
        'Hệ thống AI đang chạm giới hạn tốc độ tạm thời (429). Vui lòng đợi 15–30 giây rồi bấm Nhận diện lại.'
      );
    }
    if (status === 503 || status === 504 || /UNAVAILABLE|DEADLINE_EXCEEDED|high demand|aborted|timeout/i.test(msg)) {
      throw new Error(
        'Máy chủ Gemini AI của Google đang quá tải tạm thời (503/504). Hệ thống đã tự thử lại nhiều lần — Admin đợi khoảng 15–30 giây rồi bấm Nhận diện lại (hoặc tắt trích xuất ảnh cho các trang thuần chữ để chạy nhanh hơn).'
      );
    }
    throw new Error(`Lỗi khi gọi hệ thống nhận diện AI: ${msg.slice(0, 220)}`);
  }

  let parsed: { questions?: Array<Record<string, unknown>> };
  try {
    parsed = JSON.parse(rawJsonText) as { questions?: Array<Record<string, unknown>> };
  } catch {
    // Strip markdown fences if model ever wraps JSON
    const cleaned = rawJsonText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    parsed = JSON.parse(cleaned) as { questions?: Array<Record<string, unknown>> };
  }

  const rawList = Array.isArray(parsed?.questions) ? parsed.questions : [];
  const defaultFileName =
    images[0]?.fileName || textBlocks[0]?.fileName || 'Tải lên AI';

  const normalized: ExtractedQuestionDTO[] = [];

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const questionText = String(item.questionText || '').trim();
    if (!questionText) continue;

    const questionType = sanitizeQuestionType(item.questionType);
    const unitId = sanitizeUnitId(item.unitId, defaultUnitId, !autoClassify);
    const rawDiff = Number(item.difficulty);
    const difficulty: 1 | 2 | 3 = rawDiff === 3 ? 3 : rawDiff === 2 ? 2 : 1;
    const instruction = String(item.instruction || '').trim() || getDefaultInstruction(questionType);
    const grammarPoint = String(item.grammarPoint || '').trim() || 'Tổng hợp Tiếng Anh 4 HK1';
    const explanationVi =
      String(item.explanationVi || '').trim() ||
      'Xem kỹ từ khóa và cấu trúc câu đã học để chọn đáp án đúng.';
    const vocabularyTags = Array.isArray(item.vocabularyTags)
      ? item.vocabularyTags
          .map((t) => String(t ?? '').trim().slice(0, 40))
          .filter(Boolean)
          .slice(0, 10)
      : [];
    const sourceFileName = String(item.sourceFileName || defaultFileName).trim().slice(0, 120);
    const warningVi = String(item.warningVi || '').trim() || undefined;

    // Validate optional question illustration bounding box [ymin, xmin, ymax, xmax] in 0..1000
    let validImageIndex: number | undefined;
    let validImageBox: [number, number, number, number] | undefined;
    if (extractImages && images.length > 0) {
      const rawIdx = Math.round(Number(item.sourceImageIndex || 0));
      if (rawIdx >= 1 && rawIdx <= images.length) {
        const srcImg = images[rawIdx - 1];
        const rawBox = Array.isArray(item.imageBox) ? item.imageBox : [];
        if (rawBox.length === 4) {
          const clamp = (n: number) => Math.max(0, Math.min(1000, Math.round(n)));
          const ymin = clamp(Number(rawBox[0]));
          const xmin = clamp(Number(rawBox[1]));
          const ymax = clamp(Number(rawBox[2]));
          const xmax = clamp(Number(rawBox[3]));
          if (
            Number.isFinite(ymin) &&
            Number.isFinite(xmin) &&
            Number.isFinite(ymax) &&
            Number.isFinite(xmax) &&
            ymax - ymin >= 25 &&
            xmax - xmin >= 25
          ) {
            validImageIndex = rawIdx;
            validImageBox = [ymin, xmin, ymax, xmax];
          }
        } else if (srcImg?.isStandaloneIllustration) {
          validImageIndex = rawIdx;
          validImageBox = [0, 0, 1000, 1000];
        }
      }
    }

    const dto: ExtractedQuestionDTO = {
      unitId,
      questionType,
      difficulty,
      instruction,
      questionText,
      grammarPoint,
      explanationVi,
      vocabularyTags,
      sourceFileName,
      sourceImageIndex: validImageIndex,
      imageBox: validImageBox,
      warningVi,
    };

    if (questionType === 'MultipleChoice' || questionType === 'ReadingComprehension') {
      const rawOpts = Array.isArray(item.options) ? item.options : [];
      const opts = rawOpts
        .map((o, idx) => {
          const rec = o as { label?: unknown; text?: unknown };
          const label = String(rec.label || String.fromCharCode(65 + idx))
            .trim()
            .toUpperCase()
            .replace(/[^A-D]/g, '') || String.fromCharCode(65 + idx);
          const text = String(rec.text || '').trim();
          return { id: label.toLowerCase(), label, text };
        })
        .filter((o) => o.text.length > 0)
        .slice(0, 4);

      dto.options =
        opts.length >= 2
          ? opts
          : [
              { id: 'a', label: 'A', text: '' },
              { id: 'b', label: 'B', text: '' },
              { id: 'c', label: 'C', text: '' },
              { id: 'd', label: 'D', text: '' },
            ];

      const rawLabel = String(item.correctOptionLabel || '').trim();
      const letterMatch = rawLabel.match(/^([A-D])/i);
      if (letterMatch && dto.options.some((o) => o.id === letterMatch[1].toLowerCase())) {
        dto.correctOptionIds = [letterMatch[1].toLowerCase()];
      } else {
        const byText = dto.options.find(
          (o) => o.text.toLowerCase() === rawLabel.toLowerCase()
        );
        dto.correctOptionIds = [byText ? byText.id : dto.options[0].id];
        if (!byText && !dto.warningVi) {
          dto.warningVi = 'Chưa rõ đáp án đúng — đã chọn tạm đáp án A, Admin kiểm tra lại.';
        }
      }
    } else if (questionType === 'TrueFalse') {
      dto.options = [
        { id: 'true', label: 'T', text: 'True (Đúng)' },
        { id: 'false', label: 'F', text: 'False (Sai)' },
      ];
      const ans = String(item.correctOptionLabel || '').trim().toLowerCase();
      const isFalse = /^(false|f|sai|no|0)$/i.test(ans);
      dto.correctOptionIds = [isFalse ? 'false' : 'true'];
    } else if (questionType === 'WordReorder') {
      const tokens = Array.isArray(item.wordTokens)
        ? item.wordTokens.map((t) => String(t ?? '').trim()).filter(Boolean)
        : questionText
            .split('/')
            .map((t) => t.trim())
            .filter(Boolean);
      dto.wordTokens = tokens.length >= 2 ? tokens : questionText.split(/\s+/).filter(Boolean);
      const answers = Array.isArray(item.acceptedAnswers)
        ? item.acceptedAnswers.map((a) => String(a ?? '').trim()).filter(Boolean)
        : [];
      dto.acceptedAnswers = answers.length > 0 ? answers : [dto.wordTokens.join(' ')];
    } else if (questionType === 'LetterReorder') {
      const answers = Array.isArray(item.acceptedAnswers)
        ? item.acceptedAnswers.map((a) => String(a ?? '').trim()).filter(Boolean)
        : [];
      const tiles = Array.isArray(item.letterTiles)
        ? item.letterTiles.map((t) => String(t ?? '').trim()).filter(Boolean)
        : questionText.includes('/')
          ? questionText.split('/').map((t) => t.trim()).filter(Boolean)
          : questionText.replace(/[^a-zA-Z]/g, '').split('');
      dto.letterTiles = tiles.length >= 2 ? tiles : (answers[0] || '').replace(/\s+/g, '').split('');
      dto.acceptedAnswers = answers;
    } else {
      const answers = Array.isArray(item.acceptedAnswers)
        ? item.acceptedAnswers.map((a) => String(a ?? '').trim()).filter(Boolean)
        : [];
      dto.acceptedAnswers = answers;
      if (answers.length === 0 && !dto.warningVi) {
        dto.warningVi = 'Chưa xác định được đáp án điền từ — Admin điền thêm trước khi lưu.';
      }
    }

    normalized.push(dto);
  }

  return { questions: normalized };
}
