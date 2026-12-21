import type { QuestionItem } from '../types/curriculum';

const VIETNAMESE_CHAR_RE =
  /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;

export function hasVietnameseChars(text?: string): boolean {
  return Boolean(text && VIETNAMESE_CHAR_RE.test(text));
}

function stripVietnameseParentheticals(text: string): string {
  return text
    .replace(/\s*\([^()]*[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ][^()]*\)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function stripExamPrefix(text: string): string {
  return text
    .replace(/^PART\s+[A-Z]\.\s*[^·:]+(?:·\s*Task\s*\d+\s*)?[:·]\s*/i, '')
    .trim();
}

export interface NormalizedQuestionPrompt {
  instructionEn: string;
  questionTextEn: string;
  showSpeaker: boolean;
  ttsText: string;
}

function buildInstructionEn(question: QuestionItem): string {
  const rawInstr = stripExamPrefix(question.instruction || '');
  const rawQ = question.questionText || '';
  const combined = `${rawInstr} ${rawQ}`.toLowerCase();

  // If instruction is already clean English (after removing any Vietnamese parentheticals), use it
  const cleanedRaw = stripVietnameseParentheticals(rawInstr);
  if (cleanedRaw && !hasVietnameseChars(cleanedRaw) && cleanedRaw.length >= 6 && !/^part\s/i.test(cleanedRaw)) {
    return cleanedRaw.endsWith('.') || cleanedRaw.endsWith('?') || cleanedRaw.endsWith(':')
      ? cleanedRaw.replace(/:$/, '.')
      : `${cleanedRaw}.`;
  }

  const hasImage = Boolean(question.imageAssets && question.imageAssets.length > 0);
  const hasPassage = Boolean(question.passageId);

  switch (question.questionType) {
    case 'MultipleChoice':
    case 'MultipleAcceptedChoice': {
      if (
        combined.includes('khác loại') ||
        combined.includes('khác nhóm') ||
        combined.includes('odd one out')
      ) {
        return 'Choose the odd one out.';
      }
      if (
        combined.includes('phát âm khác') ||
        combined.includes('different sound') ||
        combined.includes('gạch chân phát âm')
      ) {
        return 'Choose the word with a different underlined sound.';
      }
      if (combined.includes('trọng âm') || combined.includes('stressed syllable')) {
        return 'Choose the stressed syllable.';
      }
      if (combined.includes('nhịp vỗ tay') || combined.includes('claps') || combined.includes('âm tiết')) {
        return 'Count the syllables.';
      }
      if (
        combined.includes('phonics') ||
        combined.includes('phát âm') ||
        combined.includes('âm cuối') ||
        combined.includes('chứa âm') ||
        combined.includes('tổ hợp âm') ||
        combined.includes('chọn âm')
      ) {
        return 'Choose the correct sound.';
      }
      if (hasPassage) {
        return 'Read and choose the best answer.';
      }
      if (hasImage) {
        return 'Look and choose the best answer.';
      }
      return 'Choose the best answer.';
    }

    case 'TrueFalse':
      return hasImage ? 'Look and choose True or False.' : 'Choose True or False.';

    case 'ReadingTrueFalse':
      return 'Read and choose True or False.';

    case 'ListeningChoice':
      return 'Listen and choose the best answer.';

    case 'ListeningDictation':
      return 'Listen and fill in the blank.';

    case 'LetterReorder':
      return hasImage
        ? 'Look and reorder the letters to make a word.'
        : 'Reorder the letters to make a word.';

    case 'WordReorder':
      return 'Put the words in the correct order.';

    case 'FillMissingLetters': {
      if (combined.includes('điền j hoặc w')) {
        return 'Look at the picture and fill in "J" or "W".';
      }
      return hasImage
        ? 'Look at the picture and fill in the missing letters.'
        : 'Fill in the missing letters.';
    }

    case 'MultipleBlanks':
      if (question.originalPart === 15) {
        return 'Fill in "is", "isn\'t", "are", or "aren\'t".';
      }
      if (question.wordBank && question.wordBank.length > 0) {
        return hasPassage
          ? 'Read and complete the sentences using words from the box.'
          : 'Complete the sentences using words from the box.';
      }
      return hasPassage ? 'Read and fill in the blanks.' : 'Fill in the blanks.';

    case 'WordBankCompletion':
      return hasPassage
        ? 'Read and choose a word from the box.'
        : 'Choose a word from the box to complete the sentence.';

    case 'WordForm':
      return 'Write the correct form of the word in brackets.';

    case 'ImageCompletion':
      return 'Look at the picture and complete the word or sentence.';

    case 'ImageNumbering':
      return 'Number the pictures from 1 to 16.';

    case 'ClockReading':
      return 'Look at the clock and write the time in words.';

    case 'ClockSetting':
      return 'Read and set the clock.';

    case 'Matching': {
      const hasPairImg = Boolean(
        question.matchingPairs?.some((p) => p.leftImageAsset || p.rightImageAsset)
      );
      return hasPairImg ? 'Look and match.' : 'Read and match.';
    }

    case 'ColumnSort':
      return 'Put the words in the box into the correct column.';

    case 'WordHighlight':
      return 'Read the sentence and tap the words with the requested sound.';

    case 'ErrorCorrection':
      return 'Find and correct the mistake.';

    case 'ReadingComprehension':
      if ((question.options?.length ?? 0) >= 2) {
        return 'Read and choose the best answer.';
      }
      return question.gradingPolicy === 'SELF_REVIEW'
        ? 'Read and answer the question.'
        : 'Read and complete the sentence.';

    case 'Translation':
      return 'Translate into English.';

    case 'FillBlank': {
      if (question.originalPart === 23 || (combined.includes('was') && combined.includes('were'))) {
        return 'Fill in "was" or "were".';
      }
      if (combined.includes('v-ing')) {
        return 'Write the -ing form of the verb.';
      }
      if (rawQ.startsWith('Gợi ý:')) {
        if (combined.includes('câu hỏi và câu trả lời')) {
          return 'Write the question and answer using the prompt.';
        }
        return 'Write a complete sentence using the prompt.';
      }
      if (hasImage) {
        return 'Look at the picture and write the answer.';
      }
      return 'Fill in the blank.';
    }

    default:
      return 'Choose the best answer.';
  }
}

function buildQuestionTextEn(question: QuestionItem, instructionEn: string): string {
  const raw = (question.questionText || '').trim();
  if (!raw) return '';

  // Translation questions intentionally show the Vietnamese source sentence to translate into English
  if (question.questionType === 'Translation') {
    return raw;
  }

  // Interactive widgets where a Vietnamese prompt or raw token dump only repeats the instruction/widget
  if (
    question.questionType === 'LetterReorder' ||
    question.questionType === 'ErrorCorrection' ||
    question.questionType === 'ImageNumbering'
  ) {
    return '';
  }

  if (question.questionType === 'WordReorder') {
    // Word tiles are already rendered right below — avoid duplicate "a / b / c" or Vietnamese instructions
    if (hasVietnameseChars(raw)) return '';
    if (question.wordTokens && raw.includes(' / ')) return '';
    return raw;
  }

  if (question.questionType === 'FillMissingLetters') {
    return hasVietnameseChars(raw) ? '' : raw;
  }

  if (
    question.questionType === 'Matching' ||
    question.questionType === 'ColumnSort' ||
    question.questionType === 'WordHighlight'
  ) {
    if (hasVietnameseChars(raw)) return '';
    const normInstr = instructionEn.replace(/[.?:]+$/, '').toLowerCase();
    const normRaw = raw.replace(/[.?:]+$/, '').toLowerCase();
    return normInstr === normRaw ? '' : raw;
  }

  if (question.questionType === 'ClockReading') {
    return hasVietnameseChars(raw) ? 'What time is it?' : raw;
  }

  // Workbook & Extended specific Vietnamese questionText patterns that contain an English word/clue
  // 1. Syllable / claps count: `Từ "bookshop" thuộc nhóm mấy âm tiết?` / `Từ "bookshop" có mấy nhịp vỗ tay (claps)?`
  const syllableMatch = raw.match(/Từ\s+"([^"]+)"\s+(?:thuộc nhóm mấy âm tiết|có mấy nhịp vỗ tay)/i);
  if (syllableMatch) {
    return `How many syllables does "${syllableMatch[1]}" have?`;
  }

  // 2. Word stress: `Từ "animal" nhấn trọng âm vào âm tiết thứ mấy?`
  const stressMatch = raw.match(/Từ\s+"([^"]+)"\s+nhấn trọng âm/i);
  if (stressMatch) {
    return `Which syllable is stressed in "${stressMatch[1]}"?`;
  }

  // 3. Phonics sound identification:
  const endingSoundMatch = raw.match(/Từ\s+"([^"]+)"\s+có âm cuối là âm nào/i);
  if (endingSoundMatch) {
    return `What is the ending sound of "${endingSoundMatch[1]}"?`;
  }
  const boldPartMatch = raw.match(/Từ\s+"([^"]+)"\s+có phần in đậm phát âm/i);
  if (boldPartMatch) {
    return `How is the bold part in "${boldPartMatch[1]}" pronounced?`;
  }
  const underlinedPartMatch = raw.match(/Phần (?:gạch chân|chữ cái tương ứng) trong từ\s+"([^"]+)"\s+phát âm/i);
  if (underlinedPartMatch) {
    return `How is the underlined part in "${underlinedPartMatch[1]}" pronounced?`;
  }
  const containsSoundMatch = raw.match(/Từ\s+"([^"]+)"\s+(?:phát âm )?chứa âm nào/i);
  if (containsSoundMatch) {
    return `Which sound is in "${containsSoundMatch[1]}"?`;
  }

  // 4. Passage blank number: `Chỗ trống (1) trong đoạn văn điền từ nào?`
  const blankNumMatch = raw.match(/Chỗ trống\s*\((\d+)\)\s*trong đoạn văn/i);
  if (blankNumMatch) {
    return `Which word completes blank (${blankNumMatch[1]})?`;
  }

  // 5. Country flags / landmarks
  if (/^Quốc kỳ số\s*\d+/i.test(raw)) {
    return 'What country is this flag from?';
  }
  if (/^Địa danh số\s*\d+/i.test(raw)) {
    return 'Which country is this landmark in? ______';
  }

  // 6. V-ing form: `Viết dạng V-ing của động từ (swim): ______`
  const vingMatch = raw.match(/Viết dạng V-ing của động từ\s*\(([^)]+)\)/i);
  if (vingMatch) {
    return `Write the -ing form of "${vingMatch[1]}": ______`;
  }

  // 7. Writing prompts: `Gợi ý: Daisy / Australia\n→ Viết câu hỏi và câu trả lời:`
  if (/^Gợi ý:/i.test(raw)) {
    const firstLine = raw.split('\n')[0].replace(/^Gợi ý:\s*/i, '').trim();
    return firstLine;
  }

  // 8. Redundant odd-one-out / different-sound headings that duplicate instructionEn
  const lower = raw.toLowerCase();
  if (
    lower.startsWith('chọn từ khác loại') ||
    lower.startsWith('choose the odd one out') ||
    lower.startsWith('chọn từ có phần gạch chân phát âm khác') ||
    lower.startsWith('find the word which has a different sound') ||
    lower.startsWith('fill in the blanks with the suitable words in the box')
  ) {
    return '';
  }

  // 9. Picture/paragraph captions in Vietnamese (the image or blanks already show the content)
  if (
    /^Hình\s*\d+/i.test(raw) ||
    /^Quan sát hình/i.test(raw) ||
    /^Hoàn thành đoạn văn/i.test(raw)
  ) {
    return '';
  }

  // 10. Clean any Vietnamese parenthetical from an English sentence
  const cleaned = stripVietnameseParentheticals(raw);
  if (!hasVietnameseChars(cleaned)) {
    // Avoid duplicating exact instruction text
    const normInstr = instructionEn.replace(/[.?:]+$/, '').toLowerCase();
    const normClean = cleaned.replace(/[.?:]+$/, '').toLowerCase();
    if (normInstr === normClean) return '';
    return cleaned;
  }

  // 11. Any remaining pure Vietnamese question text on a non-Translation item is hidden
  return '';
}

function buildTtsText(questionTextEn: string): string {
  return questionTextEn
    .replace(/\[\/?(?:u|b)\]/gi, '')
    .replace(/\/[^/\s]{1,12}\//g, '') // Strip IPA phonetic slashes so speech synthesis sounds natural
    .replace(/_+/g, 'blank')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function getNormalizedQuestionPrompt(question: QuestionItem): NormalizedQuestionPrompt {
  const instructionEn = buildInstructionEn(question);
  const questionTextEn = buildQuestionTextEn(question, instructionEn);

  const isListening =
    question.questionType === 'ListeningChoice' || question.questionType === 'ListeningDictation';
  const isTranslation = question.questionType === 'Translation';

  const ttsText = buildTtsText(questionTextEn);
  const isNonReadingPhonicsOrTask =
    Boolean(question.disableSpeaker) ||
    question.questionType === 'FillMissingLetters' ||
    question.questionType === 'ColumnSort' ||
    question.questionType === 'Matching' ||
    /\/[^/\s]{1,12}\//.test(questionTextEn) ||
    /^(?:Complete with|Sound\b)/i.test(questionTextEn);

  const showSpeaker = Boolean(
    questionTextEn &&
      !isListening &&
      !isTranslation &&
      !isNonReadingPhonicsOrTask &&
      ttsText.length >= 2 &&
      !hasVietnameseChars(ttsText)
  );

  return {
    instructionEn,
    questionTextEn,
    showSpeaker,
    ttsText,
  };
}
