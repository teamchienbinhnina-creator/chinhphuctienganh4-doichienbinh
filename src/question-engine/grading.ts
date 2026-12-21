import type { QuestionItem } from '../types/curriculum';

export interface GradeResult {
  isCorrect: boolean;
  scoreRatio: number; // 0..1
  studentDisplay: string;
  correctDisplay: string;
  details?: Record<string, boolean>;
  isSelfReview?: boolean;
  selfReviewMessageVi?: string;
}

export interface ClockAnswerValue {
  hour: number;
  minute: number;
}

export interface ErrorCorrectionAnswerValue {
  selectedTokenIndex: number | null;
  replacement: string;
  markDelete: boolean;
}

export function normalizeApostrophesAndSpaces(input: string): string {
  return input
    .replace(/[\u2018\u2019\u02BC`]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandValidContractions(input: string): string {
  return input
    .replace(/\bi'm\b/gi, 'i am')
    .replace(/\byou're\b/gi, 'you are')
    .replace(/\bwe're\b/gi, 'we are')
    .replace(/\bthey're\b/gi, 'they are')
    .replace(/\bhe's\b/gi, 'he is')
    .replace(/\bshe's\b/gi, 'she is')
    .replace(/\bit's\b/gi, 'it is')
    .replace(/\bthere's\b/gi, 'there is')
    .replace(/\bthat's\b/gi, 'that is')
    .replace(/\bwho's\b/gi, 'who is')
    .replace(/\bwhere's\b/gi, 'where is')
    .replace(/\bwhen's\b/gi, 'when is')
    .replace(/\bwhat's\b/gi, 'what is')
    .replace(/\bcan't\b/gi, 'cannot')
    .replace(/\bisn't\b/gi, 'is not')
    .replace(/\baren't\b/gi, 'are not')
    .replace(/\bwasn't\b/gi, 'was not')
    .replace(/\bweren't\b/gi, 'were not')
    .replace(/\bdon't\b/gi, 'do not')
    .replace(/\bdoesn't\b/gi, 'does not');
}

export function normalizeForContentComparison(input: string): string {
  const clean = normalizeApostrophesAndSpaces(input).toLowerCase();
  const expanded = expandValidContractions(clean);
  return expanded
    .replace(/\s*-\s*/g, ' ')
    .replace(/[.!?]+$/g, '')
    .replace(/\s+([,?!.])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function containsDigitOrNumericTime(input: string): boolean {
  return /\d/.test(input) || /:/.test(input);
}

export function joinWordTokens(tokens: string[]): string {
  let result = '';
  for (const token of tokens) {
    if (!result) {
      result = token;
    } else if (/^[.,?!;:]$/.test(token)) {
      result += token;
    } else {
      result += ' ' + token;
    }
  }
  return result.trim();
}

export function hasValidAnswer(question: QuestionItem, answer: unknown): boolean {
  if (answer === null || answer === undefined) return false;

  switch (question.questionType) {
    case 'MultipleChoice':
    case 'MultipleAcceptedChoice':
    case 'TrueFalse':
    case 'ReadingTrueFalse':
    case 'ListeningChoice':
      return typeof answer === 'string' && answer.trim().length > 0;

    case 'LetterReorder':
      return (
        Array.isArray(answer) &&
        question.letterTiles !== undefined &&
        answer.length === question.letterTiles.length
      );

    case 'WordReorder':
      return (
        Array.isArray(answer) &&
        question.wordTokens !== undefined &&
        answer.length === question.wordTokens.length
      );

    case 'FillMissingLetters':
    case 'MultipleBlanks': {
      if (!answer || typeof answer !== 'object' || !question.blanks) return false;
      const map = answer as Record<string, string>;
      return question.blanks.every((b) => typeof map[b.id] === 'string' && map[b.id].trim().length > 0);
    }

    case 'ClockReading':
      return typeof answer === 'string' && answer.trim().length > 0 && !containsDigitOrNumericTime(answer);

    case 'FillBlank':
    case 'Translation':
    case 'ImageCompletion':
    case 'ReadingComprehension':
    case 'WordBankCompletion':
    case 'WordForm':
    case 'ListeningDictation':
      return typeof answer === 'string' && answer.trim().length > 0;

    case 'ClockSetting': {
      if (!answer || typeof answer !== 'object') return false;
      const val = answer as Partial<ClockAnswerValue>;
      return typeof val.hour === 'number' && typeof val.minute === 'number';
    }

    case 'Matching': {
      if (!answer || typeof answer !== 'object' || !question.matchingPairs) return false;
      const pairs = answer as Record<string, string>;
      return question.matchingPairs.every((p) => typeof pairs[p.leftId] === 'string' && pairs[p.leftId].length > 0);
    }

    case 'ColumnSort': {
      if (!answer || typeof answer !== 'object' || !question.columnSort) return false;
      const placements = answer as Record<string, string>;
      const validColIds = new Set(question.columnSort.columns.map((c) => c.id));
      return (
        question.columnSort.items.length > 0 &&
        question.columnSort.items.every((item) => validColIds.has(placements[item.id]))
      );
    }

    case 'WordHighlight': {
      return Array.isArray(answer) && answer.length > 0;
    }

    case 'ImageNumbering': {
      if (!answer || typeof answer !== 'object' || !question.imageNumbering) return false;
      const map = answer as Record<string, number>;
      return question.imageNumbering.pictures.every(
        (pic) => typeof map[pic.id] === 'number' && map[pic.id] >= 1
      );
    }

    case 'ErrorCorrection': {
      if (!answer || typeof answer !== 'object') return false;
      const val = answer as ErrorCorrectionAnswerValue;
      if (val.selectedTokenIndex === null || val.selectedTokenIndex === undefined) return false;
      return val.markDelete || val.replacement.trim().length > 0;
    }

    default:
      return typeof answer === 'string' && answer.trim().length > 0;
  }
}

export function gradeQuestion(question: QuestionItem, answer: unknown): GradeResult {
  switch (question.questionType) {
    case 'MultipleChoice':
    case 'MultipleAcceptedChoice':
    case 'TrueFalse':
    case 'ReadingTrueFalse':
    case 'ListeningChoice': {
      const selectedId = String(answer || '');
      const correctIds = question.correctOptionIds || [];
      const isCorrect = correctIds.includes(selectedId);
      const selectedOpt = question.options?.find((o) => o.id === selectedId);
      const correctTexts = (question.options || [])
        .filter((o) => correctIds.includes(o.id))
        .map((o) => o.text);
      const uniqueCorrectTexts = Array.from(new Set(correctTexts));
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: selectedOpt?.text || '(Chưa chọn)',
        correctDisplay: uniqueCorrectTexts.join(' / '),
      };
    }

    case 'LetterReorder': {
      const placed = Array.isArray(answer) ? (answer as Array<{ id: string; char: string }>) : [];
      const builtWord = placed.map((t) => t.char).join('');
      const accepted = question.acceptedAnswers || [];
      const isCorrect = accepted.some((acc) => acc === builtWord);
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: builtWord || '(Trống)',
        correctDisplay: accepted[0] || '',
      };
    }

    case 'WordReorder': {
      const placed = Array.isArray(answer) ? (answer as Array<{ id: string; word: string }>) : [];
      const builtSentence = joinWordTokens(placed.map((t) => t.word));
      const accepted = question.acceptedAnswers || [];
      const normBuilt = normalizeApostrophesAndSpaces(builtSentence);
      const isCorrect = accepted.some(
        (acc) => normalizeApostrophesAndSpaces(acc).toLowerCase() === normBuilt.toLowerCase()
      );
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: builtSentence || '(Trống)',
        correctDisplay: accepted[0] || '',
      };
    }

    case 'FillMissingLetters': {
      const map = (answer as Record<string, string>) || {};
      const blanks = question.blanks || [];
      const details: Record<string, boolean> = {};
      let correctCount = 0;

      blanks.forEach((blank) => {
        const userChars = (map[blank.id] || '').trim();
        const ok = blank.acceptedAnswers.some((acc) => acc.toLowerCase() === userChars.toLowerCase());
        details[blank.id] = ok;
        if (ok) correctCount += 1;
      });

      const template = question.missingLetterTemplate || '';
      let blankIdx = 0;
      const reconstructed = template.replace(/_/g, () => {
        const b = blanks[blankIdx++];
        return b ? (map[b.id] || '_') : '_';
      });

      return {
        isCorrect: blanks.length > 0 && correctCount === blanks.length,
        scoreRatio: blanks.length > 0 ? correctCount / blanks.length : 0,
        studentDisplay: reconstructed,
        correctDisplay: (question.acceptedAnswers || [])[0] || '',
        details,
      };
    }

    case 'MultipleBlanks': {
      const map = (answer as Record<string, string>) || {};
      const blanks = question.blanks || [];
      const details: Record<string, boolean> = {};

      // Part 15 SELF_REVIEW policy: never hard-grade affirmative vs negative;
      // check grammatical singular/plural agreement + contrasting affirmative/negative pair
      if (question.gradingPolicy === 'SELF_REVIEW' && blanks.length === 2) {
        const v1 = normalizeApostrophesAndSpaces(map[blanks[0].id] || '').toLowerCase();
        const v2 = normalizeApostrophesAndSpaces(map[blanks[1].id] || '').toLowerCase();
        const ok1 = blanks[0].acceptedAnswers.some(
          (acc) => normalizeApostrophesAndSpaces(acc).toLowerCase() === v1
        );
        const ok2 = blanks[1].acceptedAnswers.some(
          (acc) => normalizeApostrophesAndSpaces(acc).toLowerCase() === v2
        );
        const isContrasting = ok1 && ok2 && v1 !== v2;
        details[blanks[0].id] = ok1 && (v1 !== v2 || !ok2);
        details[blanks[1].id] = ok2 && (v1 !== v2 || !ok1);

        const passedGrammar = ok1 && ok2 && isContrasting;
        return {
          isCorrect: passedGrammar,
          scoreRatio: passedGrammar ? 1 : ok1 || ok2 ? 0.5 : 0,
          studentDisplay: `${v1 || '___'} / ${v2 || '___'}`,
          correctDisplay: (question.acceptedAnswers || []).join(' hoặc '),
          details,
          isSelfReview: true,
          selfReviewMessageVi: passedGrammar
            ? 'Hợp lý về số ít/số nhiều và cặp khẳng định – phủ định! (Câu thuộc nhóm tự đối chiếu nên chấp nhận nhiều phương án đúng).'
            : 'Kiểm tra lại sự hòa hợp chủ ngữ số ít (is / isn’t) hay số nhiều (are / aren’t) và đảm bảo 2 vế mang nghĩa tương phản nhé!',
        };
      }

      let correctCount = 0;
      const studentParts: string[] = [];
      blanks.forEach((blank) => {
        const rawVal = normalizeApostrophesAndSpaces(map[blank.id] || '');
        studentParts.push(rawVal || '___');
        const normStudent = normalizeForContentComparison(rawVal);
        const ok = blank.acceptedAnswers.some(
          (acc) => normalizeForContentComparison(acc) === normStudent
        );
        details[blank.id] = ok;
        if (ok) correctCount += 1;
      });

      return {
        isCorrect: blanks.length > 0 && correctCount === blanks.length,
        scoreRatio: blanks.length > 0 ? correctCount / blanks.length : 0,
        studentDisplay: studentParts.join(' / '),
        correctDisplay: (question.acceptedAnswers || [])[0] || blanks.map((b) => b.acceptedAnswers[0]).join(' / '),
        details,
      };
    }

    case 'FillBlank':
    case 'WordBankCompletion':
    case 'WordForm': {
      const raw = normalizeApostrophesAndSpaces(String(answer || ''));
      const accepted = question.acceptedAnswers || [];
      const isCorrect = accepted.some(
        (acc) => normalizeApostrophesAndSpaces(acc).toLowerCase() === raw.toLowerCase()
      );
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: raw || '(Trống)',
        correctDisplay: accepted[0] || '',
      };
    }

    case 'ClockReading': {
      const raw = normalizeApostrophesAndSpaces(String(answer || ''));
      const englishAccepted = (question.acceptedAnswers || []).filter(
        (acc) => !containsDigitOrNumericTime(acc)
      );
      const fallbackDisplay = englishAccepted[0] || (question.acceptedAnswers || [])[0] || '';
      if (!raw || containsDigitOrNumericTime(raw)) {
        return {
          isCorrect: false,
          scoreRatio: 0,
          studentDisplay: raw || '(Trống)',
          correctDisplay: fallbackDisplay,
        };
      }
      const normStudent = normalizeForContentComparison(raw);
      const isCorrect = englishAccepted.some(
        (acc) => normalizeForContentComparison(acc) === normStudent
      );
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: raw,
        correctDisplay: fallbackDisplay,
      };
    }

    case 'ImageCompletion':
    case 'Translation':
    case 'ListeningDictation': {
      const raw = normalizeApostrophesAndSpaces(String(answer || ''));
      const normStudent = normalizeForContentComparison(raw);
      const accepted = question.acceptedAnswers || [];
      const isCorrect = accepted.some(
        (acc) => normalizeForContentComparison(acc) === normStudent
      );
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: raw || '(Trống)',
        correctDisplay: accepted[0] || '',
      };
    }

    case 'ReadingComprehension': {
      const raw = normalizeApostrophesAndSpaces(String(answer || ''));
      const normStudent = normalizeForContentComparison(raw);
      const accepted = question.acceptedAnswers || [];
      const matched = accepted.some((acc) => normalizeForContentComparison(acc) === normStudent);

      if (question.gradingPolicy === 'SELF_REVIEW' && !matched) {
        return {
          isCorrect: false,
          scoreRatio: 0,
          studentDisplay: raw || '(Trống)',
          correctDisplay: accepted[0] || '',
          isSelfReview: true,
          selfReviewMessageVi:
            'Câu trả lời mở có thể diễn đạt theo nhiều cách khác nhau. Hãy tự đối chiếu câu của em với đáp án mẫu bên dưới nhé!',
        };
      }

      return {
        isCorrect: matched,
        scoreRatio: matched ? 1 : 0,
        studentDisplay: raw || '(Trống)',
        correctDisplay: accepted[0] || '',
      };
    }

    case 'ClockSetting': {
      const val = (answer as ClockAnswerValue) || { hour: 12, minute: 0 };
      const target = question.clockData || { hour: 12, minute: 0 };
      const normStudentHour = ((val.hour % 12) + 12) % 12 || 12;
      const normTargetHour = ((target.hour % 12) + 12) % 12 || 12;
      const isCorrect = normStudentHour === normTargetHour && val.minute === target.minute;
      const formatClock = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;
      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : 0,
        studentDisplay: formatClock(normStudentHour, val.minute),
        correctDisplay: formatClock(normTargetHour, target.minute),
      };
    }

    case 'Matching': {
      const pairs = (answer as Record<string, string>) || {};
      const expected = question.matchingPairs || [];
      const details: Record<string, boolean> = {};
      let correctCount = 0;

      expected.forEach((p) => {
        const ok = pairs[p.leftId] === p.rightId;
        details[p.leftId] = ok;
        if (ok) correctCount += 1;
      });

      return {
        isCorrect: expected.length > 0 && correctCount === expected.length,
        scoreRatio: expected.length > 0 ? correctCount / expected.length : 0,
        studentDisplay: `Đúng ${correctCount}/${expected.length} cặp`,
        correctDisplay: `${expected.length}/${expected.length} cặp chính xác`,
        details,
      };
    }

    case 'ColumnSort': {
      const placements = (answer as Record<string, string>) || {};
      const cs = question.columnSort;
      const items = cs?.items || [];
      const columns = cs?.columns || [];
      const details: Record<string, boolean> = {};
      let correctCount = 0;

      items.forEach((item) => {
        const ok = placements[item.id] === item.correctColumnId;
        details[item.id] = ok;
        if (ok) correctCount += 1;
      });

      const correctSummary = columns
        .map((col) => {
          const colWords = items.filter((it) => it.correctColumnId === col.id).map((it) => it.text);
          return `${col.title}: ${colWords.join(', ')}`;
        })
        .join(' | ');

      return {
        isCorrect: items.length > 0 && correctCount === items.length,
        scoreRatio: items.length > 0 ? correctCount / items.length : 0,
        studentDisplay: `Đúng ${correctCount}/${items.length} từ`,
        correctDisplay: correctSummary || `${items.length}/${items.length} từ đúng cột`,
        details,
      };
    }

    case 'WordHighlight': {
      const selectedIds = new Set<string>(Array.isArray(answer) ? (answer as string[]) : []);
      const tokens = question.wordHighlight?.tokens || [];
      const targetTokens = tokens.filter((t) => t.isTarget);
      const selectedTokens = tokens.filter((t) => selectedIds.has(t.id));
      const details: Record<string, boolean> = {};
      let correctSelected = 0;
      let wrongSelected = 0;

      tokens.forEach((tok) => {
        const picked = selectedIds.has(tok.id);
        if (tok.isTarget) {
          details[tok.id] = picked;
          if (picked) correctSelected += 1;
        } else if (picked) {
          details[tok.id] = false;
          wrongSelected += 1;
        }
      });

      const isCorrect =
        targetTokens.length > 0 &&
        correctSelected === targetTokens.length &&
        wrongSelected === 0;

      const scoreRatio =
        targetTokens.length > 0
          ? Math.max(0, (correctSelected - wrongSelected) / targetTokens.length)
          : 0;

      return {
        isCorrect,
        scoreRatio,
        studentDisplay: selectedTokens.map((t) => t.text).join(', ') || '(Chưa chọn từ nào)',
        correctDisplay: targetTokens.map((t) => t.text).join(', '),
        details,
      };
    }

    case 'ImageNumbering': {
      const assignments = (answer as Record<string, number>) || {};
      const pictures = question.imageNumbering?.pictures || [];
      const details: Record<string, boolean> = {};
      let correctCount = 0;

      pictures.forEach((pic) => {
        const chosen = assignments[pic.id];
        const ok = typeof chosen === 'number' && pic.acceptedNumbers.includes(chosen);
        details[pic.id] = ok;
        if (ok) correctCount += 1;
      });

      return {
        isCorrect: pictures.length > 0 && correctCount === pictures.length,
        scoreRatio: pictures.length > 0 ? correctCount / pictures.length : 0,
        studentDisplay: `Đúng ${correctCount}/${pictures.length} tranh`,
        correctDisplay: `${pictures.length}/${pictures.length} tranh đúng số thứ tự`,
        details,
        isSelfReview: question.reviewStatus === 'NEEDS_REVIEW',
        selfReviewMessageVi:
          'Part 22 có lỗi nguồn ở mục 3 & 15 đều in "Basketball" (hệ thống đã chấp nhận cả số 3 và số 15 ở hai tranh bóng rổ/bóng chuyền).',
      };
    }

    case 'ErrorCorrection': {
      const val = (answer as ErrorCorrectionAnswerValue) || {
        selectedTokenIndex: null,
        replacement: '',
        markDelete: false,
      };
      const ec = question.errorCorrection;
      if (!ec) {
        return { isCorrect: false, scoreRatio: 0, studentDisplay: '', correctDisplay: '' };
      }

      const tokenCorrect = val.selectedTokenIndex === ec.wrongTokenIndex;
      let fixCorrect = false;
      if (ec.isDeletion) {
        fixCorrect = val.markDelete || val.replacement.trim().toLowerCase() === 'delete';
      } else {
        const normFix = normalizeApostrophesAndSpaces(val.replacement).toLowerCase();
        fixCorrect = !val.markDelete && ec.acceptedReplacements.some((r) => r.toLowerCase() === normFix);
      }

      const isCorrect = tokenCorrect && fixCorrect;
      const selectedWord =
        val.selectedTokenIndex !== null ? ec.sentenceTokens[val.selectedTokenIndex] : '(Chưa chọn)';
      const studentAction = val.markDelete ? 'Xóa từ thừa' : val.replacement.trim() || '(Trống)';
      const correctWord = ec.sentenceTokens[ec.wrongTokenIndex];
      const correctAction = ec.isDeletion ? 'Xóa từ thừa' : ec.acceptedReplacements[0];

      return {
        isCorrect,
        scoreRatio: isCorrect ? 1 : tokenCorrect ? 0.5 : 0,
        studentDisplay: `${selectedWord} → ${studentAction}`,
        correctDisplay: `${correctWord} → ${correctAction} (${ec.correctedSentence})`,
        details: { tokenCorrect, fixCorrect },
      };
    }

    default:
      return {
        isCorrect: false,
        scoreRatio: 0,
        studentDisplay: String(answer ?? ''),
        correctDisplay: (question.acceptedAnswers || [])[0] || '',
      };
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
