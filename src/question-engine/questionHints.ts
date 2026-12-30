import type { QuestionItem } from '../types/curriculum';
import type { GradeResult } from './grading';
import { stripFormattingTags } from './QuestionRenderer';

export interface TieredQuestionHints {
  stage1: string;
  stage2: string;
  eliminatedOptionIdsStage1: string[];
  eliminatedOptionIdsStage2: string[];
  maxStages: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function cleanText(text?: string | null): string {
  return stripFormattingTags(String(text || '')).replace(/\s+/g, ' ').trim();
}

function maskWordForHint(answer: string, revealChars: number): string {
  const clean = cleanText(answer);
  if (!clean) return '';
  const words = clean.split(' ');
  return words
    .map((word) => {
      if (word.length <= revealChars) return word;
      const head = word.slice(0, revealChars);
      const rest = word
        .slice(revealChars)
        .replace(/[a-zA-Z0-9]/g, '_');
      return `${head}${rest}`;
    })
    .join(' ');
}

function pickWrongOptionIdsToEliminate(
  question: QuestionItem,
  orderedOptionIds?: string[]
): { stage1: string[]; stage2: string[] } {
  const opts = question.options || [];
  if (opts.length < 3) return { stage1: [], stage2: [] };
  const correctSet = new Set(question.correctOptionIds || []);
  const orderedIds =
    orderedOptionIds && orderedOptionIds.length > 0
      ? orderedOptionIds.filter((id) => opts.some((o) => o.id === id))
      : opts.map((o) => o.id);
  const wrongIds = orderedIds.filter((id) => !correctSet.has(id));
  if (wrongIds.length < 2) return { stage1: [], stage2: [] };

  // Deterministic shuffle of wrong options so elimination never leaks answer position
  const sortedWrong = [...wrongIds].sort((a, b) => {
    const ha = hashString(`${question.id}:${a}`);
    const hb = hashString(`${question.id}:${b}`);
    return ha - hb;
  });

  // Stage 1: never eliminate yet (give conceptual/grammar cue first)
  // Stage 2: 50/50 elimination — remove up to half of total options (leaving at least 1 wrong + correct)
  const maxEliminate = Math.min(wrongIds.length - 1, Math.max(1, Math.floor(opts.length / 2)));
  return {
    stage1: [],
    stage2: sortedWrong.slice(0, maxEliminate),
  };
}

/**
 * Generates deterministic 2-tier pedagogical hints for any question type in Practice mode.
 * - Stage 1: Strategy / grammar cue / length or structure cue (never reveals full answer).
 * - Stage 2: Concrete narrowing cue (50/50 option elimination, opening letters/words, or 1 anchor pair).
 */
export function buildTieredQuestionHints(
  question: QuestionItem,
  orderedOptionIds?: string[]
): TieredQuestionHints {
  const grammarCue = cleanText(question.grammarPoint);
  const vocabTags = (question.vocabularyTags || []).filter(Boolean).slice(0, 3);
  const primaryAnswer = cleanText(question.acceptedAnswers?.[0] || '');

  // 1. Multiple Choice / Listening Choice / TrueFalse / Reading MCQ
  const isChoice =
    [
      'MultipleChoice',
      'MultipleAcceptedChoice',
      'TrueFalse',
      'ReadingTrueFalse',
      'ListeningChoice',
    ].includes(question.questionType) ||
    (question.questionType === 'ReadingComprehension' && (question.options?.length ?? 0) >= 2);

  if (isChoice) {
    const { stage1: elim1, stage2: elim2 } = pickWrongOptionIdsToEliminate(question, orderedOptionIds);
    const orderedIds =
      orderedOptionIds && orderedOptionIds.length > 0
        ? orderedOptionIds
        : (question.options || []).map((o) => o.id);

    const stage1Parts: string[] = [];
    if (grammarCue) {
      stage1Parts.push(`Chú ý điểm kiến thức: ${grammarCue}.`);
    }
    if (question.questionType === 'ListeningChoice') {
      stage1Parts.push('Em hãy bấm "Nghe chậm" (hoặc phím R) và chú ý từ khóa chính trong câu nhé.');
    } else if (question.questionType === 'ReadingTrueFalse' || question.questionType === 'ReadingComprehension') {
      stage1Parts.push('Đọc lại câu chứa từ khóa giống nhau trong bài đọc để đối chiếu chi tiết nhé.');
    } else {
      stage1Parts.push('Đọc kỹ từ khóa trong câu hỏi và loại trừ đáp án không hợp nghĩa trước nhé.');
    }

    let stage2 = '';
    if (elim2.length > 0) {
      const removedLabels = elim2
        .map((id) => {
          const idx = orderedIds.indexOf(id);
          return idx >= 0 && idx < OPTION_LETTERS.length ? OPTION_LETTERS[idx] : '';
        })
        .filter(Boolean);
      stage2 =
        removedLabels.length > 0
          ? `Gợi ý 50/50: Đã loại bỏ đáp án ${removedLabels.join(', ')}. Em tập trung chọn trong các phương án còn lại nhé!`
          : 'Gợi ý 50/50: Đã gạch bớt phương án sai, em tập trung chọn trong các đáp án còn lại nhé!';
    } else if (vocabTags.length > 0) {
      stage2 = `Từ khóa liên quan cần chú ý: ${vocabTags.join(', ')}.`;
    } else {
      stage2 = 'So sánh kỹ chủ ngữ, thì của động từ hoặc chi tiết trong tranh/đoạn văn trước khi chốt nhé!';
    }

    return {
      stage1: stage1Parts.join(' '),
      stage2,
      eliminatedOptionIdsStage1: elim1,
      eliminatedOptionIdsStage2: elim2,
      maxStages: 2,
    };
  }

  // 2. Word Reorder
  if (question.questionType === 'WordReorder') {
    const words = primaryAnswer ? primaryAnswer.split(' ').filter(Boolean) : [];
    const firstWord = words[0] || '';
    const firstTwo = words.slice(0, Math.min(2, words.length)).join(' ');
    const lastWord = words.length >= 3 ? words[words.length - 1] : '';
    const stage1 = firstWord
      ? `Câu đúng bắt đầu bằng từ "${firstWord}" (${grammarCue || 'xếp Chủ ngữ → Động từ → Thành phần còn lại'}).`
      : `Gợi ý: ${grammarCue || 'Tìm từ viết hoa đầu câu hoặc từ để hỏi (What/Where/When/How...) đặt ở đầu câu nhé.'}`;
    const stage2 =
      firstTwo && lastWord
        ? `Cụm mở đầu là "${firstTwo} ..." và kết thúc bằng "${lastWord}".`
        : firstTwo
          ? `Cụm mở đầu của câu là "${firstTwo} ...".`
          : 'Kiểm tra lại thứ tự tính từ đứng trước danh từ và dấu câu ở cuối nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 3. Letter Reorder
  if (question.questionType === 'LetterReorder') {
    const compact = primaryAnswer.replace(/\s+/g, '');
    const firstChar = primaryAnswer.charAt(0).toUpperCase();
    const lastChar = primaryAnswer.charAt(primaryAnswer.length - 1).toUpperCase();
    const stage1 = primaryAnswer
      ? `Từ này có ${compact.length} chữ cái và bắt đầu bằng chữ "${firstChar}".`
      : 'Nhìn kỹ bức tranh và ghép chữ cái đầu tiên trước nhé!';
    const stage2 = primaryAnswer
      ? `Khung chữ gợi ý: ${maskWordForHint(primaryAnswer, Math.min(2, Math.max(1, Math.floor(compact.length / 3))))} (kết thúc bằng "${lastChar}").`
      : 'Thử đọc nhẩm từ tiếng Anh của đồ vật/hoạt động trong tranh nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 4. FillMissingLetters
  if (question.questionType === 'FillMissingLetters') {
    const firstBlankAns = cleanText(question.blanks?.[0]?.acceptedAnswers?.[0] || primaryAnswer);
    const stage1 = grammarCue
      ? `Chú ý chính tả từ vựng (${grammarCue}).`
      : 'Đọc cả từ xem chữ cái nào còn thiếu để tạo thành từ tiếng Anh quen thuộc nhé.';
    const stage2 = firstBlankAns
      ? `Gợi ý ô trống đầu tiên bắt đầu bằng chữ "${firstBlankAns.charAt(0)}" (tổng ${firstBlankAns.length} ký tự).`
      : 'Thử phát âm từ tiếng Anh để đoán nguyên âm/phụ âm còn thiếu nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 5. MultipleBlanks / WordBankCompletion
  if (
    (question.questionType === 'MultipleBlanks' || question.questionType === 'WordBankCompletion') &&
    question.blanks &&
    question.blanks.length > 0
  ) {
    const firstAns = cleanText(question.blanks[0]?.acceptedAnswers?.[0] || '');
    const stage1 = grammarCue
      ? `Kiến thức trọng tâm: ${grammarCue}. Hãy đọc từ đứng ngay trước và sau mỗi chỗ trống nhé.`
      : 'Đọc từ đứng ngay trước và sau mỗi chỗ trống để xác định từ loại cần điền nhé.';
    const stage2 = firstAns
      ? `Gợi ý chỗ trống số (1): ${maskWordForHint(firstAns, Math.min(2, Math.max(1, firstAns.length - 1)))} (${firstAns.length} chữ cái).`
      : 'Thử điền các chỗ trống dễ nhất trước để loại dần các từ trong khung nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 6. Matching
  if (question.questionType === 'Matching' && question.matchingPairs && question.matchingPairs.length > 0) {
    const firstPair = question.matchingPairs[0];
    const stage1 = grammarCue
      ? `Chú ý mẫu câu hỏi – đáp (${grammarCue}). Nối các cặp em chắc chắn nhất trước nhé!`
      : 'Đọc câu hỏi cột trái (What/Where/When/Who/Can/Do...) để tìm câu trả lời tương ứng bên phải nhé!';
    const stage2 = `Gợi ý 1 cặp chuẩn: "${cleanText(firstPair.leftText)}" ↔ "${cleanText(firstPair.rightText)}".`;
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 7. ColumnSort
  if (question.questionType === 'ColumnSort' && question.columnSort) {
    const firstItem = question.columnSort.items[0];
    const colTitle =
      question.columnSort.columns.find((c) => c.id === firstItem?.correctColumnId)?.title || '';
    const stage1 = grammarCue
      ? `Mẹo phân loại: ${grammarCue}. Bấm vào loa để nghe cách phát âm nếu là bài ngữ âm nhé.`
      : 'Đọc to từng từ hoặc xem nhóm nghĩa để xếp vào đúng cột nhé.';
    const stage2 =
      firstItem && colTitle
        ? `Gợi ý 1 từ mẫu: "${cleanText(firstItem.text)}" thuộc nhóm "${cleanText(colTitle)}".`
        : 'Kiểm tra lại từng cột xem có từ nào khác loại không nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 8. WordHighlight
  if (question.questionType === 'WordHighlight' && question.wordHighlight) {
    const targets = question.wordHighlight.tokens.filter((t) => t.isTarget);
    const firstTarget = targets[0];
    const stage1 = `Câu này có đúng ${targets.length} từ cần chọn (${question.wordHighlight.targetLabel}).`;
    const stage2 = firstTarget
      ? `Gợi ý 1 từ cần chọn: "${firstTarget.text}". Hãy tìm ${Math.max(0, targets.length - 1)} từ còn lại nhé!`
      : 'Đọc chậm từng từ trong câu và bấm chọn các từ đúng yêu cầu nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 9. ErrorCorrection
  if (question.questionType === 'ErrorCorrection' && question.errorCorrection) {
    const ec = question.errorCorrection;
    const wrongWord = ec.sentenceTokens[ec.wrongTokenIndex] || '';
    const replacement = ec.acceptedReplacements[0] || '';
    const stage1 = grammarCue
      ? `Chú ý lỗi ngữ pháp liên quan đến: ${grammarCue}.`
      : 'Kiểm tra chủ ngữ – động từ (s/es, am/is/are, was/were), giới từ (in/on/at) hoặc dạng động từ nhé.';
    const stage2 = ec.isDeletion
      ? `Từ đang bị sai/dư trong câu là "${wrongWord}" (cần bỏ từ này đi).`
      : `Từ bị sai là "${wrongWord}". Gợi ý từ sửa đúng: ${maskWordForHint(replacement, 1)}.`;
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 10. ClockReading / ClockSetting
  if ((question.questionType === 'ClockReading' || question.questionType === 'ClockSetting') && question.clockData) {
    const { hour, minute } = question.clockData;
    const stage1 =
      question.questionType === 'ClockSetting'
        ? 'Nhớ: kim ngắn chỉ GIỜ, kim dài chỉ PHÚT (mỗi số trên mặt đồng hồ tương ứng 5 phút).'
        : 'Đọc kim ngắn (giờ) trước, kim dài (phút) sau; tròn giờ dùng "o\'clock", 30 phút là "thirty".';
    const stage2 =
      question.questionType === 'ClockSetting'
        ? `Gợi ý: Đặt kim ngắn gần số ${hour} và kim dài chỉ phút ${String(minute).padStart(2, '0')}.`
        : primaryAnswer
          ? `Gợi ý mở đầu: ${maskWordForHint(primaryAnswer, 2)}.`
          : `Đồng hồ đang chỉ ${hour} giờ ${String(minute).padStart(2, '0')} phút.`;
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 11. ImageNumbering / ListeningNumbering
  if (
    (question.questionType === 'ImageNumbering' || question.questionType === 'ListeningNumbering') &&
    question.imageNumbering
  ) {
    const firstPic = question.imageNumbering.pictures[0];
    const stage1 =
      question.questionType === 'ListeningNumbering'
        ? 'Nghe kỹ số thứ tự (Number 1, 2, 3...) và từ khóa đồ vật/hoạt động đi kèm nhé.'
        : 'Quan sát kỹ từng bức tranh và đối chiếu với danh sách từ đánh số ở trên nhé.';
    const stage2 = firstPic
      ? `Gợi ý bức tranh đầu tiên (${firstPic.altVi || 'Hình 1'}) mang số ${firstPic.canonicalNumber}.`
      : 'Điền các bức tranh dễ nhận ra nhất trước để dễ loại trừ các số còn lại nhé.';
    return {
      stage1,
      stage2,
      eliminatedOptionIdsStage1: [],
      eliminatedOptionIdsStage2: [],
      maxStages: 2,
    };
  }

  // 12. Typing / FillBlank / WordForm / ImageCompletion / Translation / ListeningDictation / Reading open
  const words = primaryAnswer ? primaryAnswer.split(' ').filter(Boolean) : [];
  const stage1 = grammarCue
    ? `Gợi ý kiến thức: ${grammarCue}.${words.length > 0 ? ` Đáp án gồm ${words.length} từ.` : ''}`
    : words.length > 0
      ? `Đáp án gồm ${words.length} từ (${primaryAnswer.replace(/\s+/g, '').length} ký tự). Hãy kiểm tra kỹ chính tả nhé!`
      : 'Đọc kỹ câu hỏi và suy nghĩ từ vựng tiếng Anh phù hợp nhất nhé.';

  const stage2 = primaryAnswer
    ? `Gợi ý mặt chữ: ${maskWordForHint(primaryAnswer, primaryAnswer.length <= 4 ? 1 : 2)}`
    : vocabTags.length > 0
      ? `Từ vựng gợi ý: ${vocabTags.join(', ')}.`
      : 'Kiểm tra lại thì động từ, số ít/số nhiều và dấu câu nhé.';

  return {
    stage1,
    stage2,
    eliminatedOptionIdsStage1: [],
    eliminatedOptionIdsStage2: [],
    maxStages: 2,
  };
}

/**
 * Extracts clean English text for the "Nghe đáp án đúng" speaker button inside feedback panels.
 */
export function getSpeakableAnswerText(
  question: QuestionItem,
  checkedResult?: GradeResult
): string | null {
  if (question.disableSpeaker) return null;

  // Prefer canonical MCQ option text when choice question
  if (question.options && question.correctOptionIds && question.correctOptionIds.length > 0) {
    const correctOpt = question.options.find((o) => question.correctOptionIds?.includes(o.id));
    if (correctOpt && correctOpt.text && !/^(true|false|yes|no|✓|×)$/i.test(correctOpt.text.trim())) {
      const cleaned = cleanText(correctOpt.text);
      if (cleaned.length >= 2 && cleaned.length <= 180) return cleaned;
    }
  }

  if (question.errorCorrection?.correctedSentence) {
    return cleanText(question.errorCorrection.correctedSentence);
  }

  if (question.acceptedAnswers && question.acceptedAnswers.length > 0) {
    const cleaned = cleanText(question.acceptedAnswers[0]);
    if (cleaned.length >= 2 && cleaned.length <= 200 && /[a-zA-Z]/.test(cleaned)) {
      return cleaned;
    }
  }

  if (checkedResult?.correctDisplay) {
    const raw = cleanText(checkedResult.correctDisplay);
    // Avoid reading noisy Vietnamese prefixes or multi-pair arrow strings
    if (raw.length >= 2 && raw.length <= 180 && /[a-zA-Z]/.test(raw) && !/[↔→•]/.test(raw)) {
      return raw;
    }
  }

  if (question.audioScript) {
    return cleanText(question.audioScript);
  }

  return null;
}
