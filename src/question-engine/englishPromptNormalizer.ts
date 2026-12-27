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

const DAY_VI_TO_EN: Record<string, string> = {
  'hai': 'Monday',
  'ba': 'Tuesday',
  'tư': 'Wednesday',
  'năm': 'Thursday',
  'sáu': 'Friday',
  'bảy': 'Saturday',
};

function translateTableSubjectVi(subjectVi: string): string {
  const s = subjectVi.trim();
  const parentsMatch = s.match(/^bố và mẹ của\s+(.+)$/i);
  if (parentsMatch) return `${parentsMatch[1].trim()}'s parents`;
  const fatherMatch = s.match(/^bố của\s+(.+)$/i);
  if (fatherMatch) return `${fatherMatch[1].trim()}'s father`;
  const motherMatch = s.match(/^mẹ của\s+(.+)$/i);
  if (motherMatch) return `${motherMatch[1].trim()}'s mother`;
  const brotherMatch = s.match(/^anh\/em trai của\s+(.+)$/i);
  if (brotherMatch) return `${brotherMatch[1].trim()}'s brother`;
  const sisterMatch = s.match(/^chị\/em gái của\s+(.+)$/i);
  if (sisterMatch) return `${sisterMatch[1].trim()}'s sister`;
  return s;
}

function isSimpleWasWereFill(question: QuestionItem, combined: string): boolean {
  if (question.originalPart === 23) return true;
  if (!(combined.includes('was') && combined.includes('were'))) return false;
  const answers = question.acceptedAnswers || [];
  return (
    answers.length > 0 &&
    answers.every((a) => /^(was|were|wasn't|weren't)$/i.test(a.trim()))
  );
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
      // Check SAME underlined sound BEFORE different sound (e.g., "phần gạch chân phát âm GIỐNG với từ đầu tiên")
      if (
        combined.includes('phát âm giống') ||
        combined.includes('same sound') ||
        combined.includes('same underlined')
      ) {
        return 'Choose the word with the same underlined sound as the given word.';
      }
      // Check specific -ed ending sound BEFORE syllable/stress rules (some mention "tạo thêm 1 âm tiết")
      const edSoundMatch = `${rawInstr} ${rawQ}`.match(/đuôi\s*-ed\s*phát âm là\s*(\/[^/\s]+\/)/i);
      if (edSoundMatch) {
        return `Choose the verb whose -ed ending is pronounced ${edSoundMatch[1]}.`;
      }
      // Check underlined-sound phonics BEFORE odd-one-out because some phonics instructions include "(Odd one out)"
      if (
        combined.includes('phát âm khác') ||
        combined.includes('different sound') ||
        combined.includes('gạch chân phát âm') ||
        combined.includes('underlined part') ||
        combined.includes('phần phát âm trong ngoặc vuông') ||
        combined.includes('phần in nổi')
      ) {
        return 'Choose the word with a different underlined sound.';
      }
      // Check different stress pattern (including "trọng âm chính khác") BEFORE stressed syllable
      if (
        /trọng âm(?:\s+chính)?\s+khác/i.test(combined) ||
        combined.includes('different stress')
      ) {
        return 'Choose the word with a different stress pattern.';
      }
      // Check sentence rhythm / stressed words in a given sentence BEFORE single-word stress
      if (
        combined.includes('trong câu') &&
        (combined.includes('nhấn mạnh') ||
          combined.includes('trọng âm câu') ||
          combined.includes('nhịp điệu'))
      ) {
        return 'Choose the stressed word(s) in the sentence.';
      }
      // Check intonation questions (rising / falling / sentence intonation)
      if (combined.includes('ngữ điệu') || combined.includes('intonation')) {
        if (
          (combined.includes('đi lên') || combined.includes('rising')) &&
          combined.includes('câu nào')
        ) {
          return 'Choose the sentence with rising intonation (↗).';
        }
        if (
          (combined.includes('đi xuống') || combined.includes('falling')) &&
          combined.includes('câu nào')
        ) {
          return 'Choose the sentence with falling intonation (↘).';
        }
        return 'Choose the correct intonation for the sentence.';
      }
      // Check specific target syllable stress (e.g., "trọng âm rơi vào âm tiết thứ 2")
      const nthStressMatch = `${rawInstr} ${rawQ}`.match(
        /trọng âm[^?.:]*âm tiết thứ\s*(\d+)/i
      );
      if (nthStressMatch) {
        const n = Number(nthStressMatch[1]);
        const ordinal = n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`;
        return `Choose the word stressed on the ${ordinal} syllable.`;
      }
      // Check picture-phrase matching ("Cụm từ: ... — Tranh minh họa có khớp không?")
      if (combined.includes('tranh minh họa có khớp không')) {
        return 'Look at the picture. Does it match the phrase?';
      }
      // Check misspelled / wrong-word questions BEFORE generic default
      if (
        combined.includes('sai chính tả') ||
        combined.includes('circle the wrong word') ||
        combined.includes('chọn đáp án sai')
      ) {
        return 'Choose the misspelled word.';
      }
      if (
        combined.includes('khác loại') ||
        combined.includes('khác nhóm') ||
        combined.includes('odd one out')
      ) {
        return 'Choose the odd one out.';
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
      const pairMatch = `${rawInstr} ${rawQ}`.match(
        /điền\s+(?:các\s+)?(?:chữ cái\s+|cụm chữ cái\s+)?([a-z]{1,4})\s+hoặc\s+([a-z]{1,4})/i
      );
      if (pairMatch) {
        const a = pairMatch[1];
        const b = pairMatch[2];
        return hasImage
          ? `Look at the picture and fill in "${a}" or "${b}".`
          : `Fill in "${a}" or "${b}".`;
      }
      const singleClusterMatch = `${rawInstr} ${rawQ}`.match(
        /điền\s+(?:chữ cái|cụm chữ cái)\s+([a-z]{1,4})\s+(?:còn thiếu|vào chỗ trống)/i
      );
      if (singleClusterMatch) {
        const c = singleClusterMatch[1];
        return hasImage
          ? `Look at the picture and fill in "${c}".`
          : `Fill in "${c}".`;
      }
      return hasImage
        ? 'Look at the picture and fill in the missing letters.'
        : 'Fill in the missing letters.';
    }

    case 'MultipleBlanks':
      if (question.originalPart === 15) {
        return 'Fill in "is", "isn\'t", "are", or "aren\'t".';
      }
      if (/^Động từ gốc:/i.test(rawQ.trim())) {
        return 'Write the Vs/Ves and V-ing forms of the verb.';
      }
      if (/^Câu gốc:/i.test(rawQ.trim())) {
        return 'Write the negative (-) and question (?) forms of the sentence.';
      }
      if (/^Thông tin bảng:/i.test(rawQ.trim())) {
        return 'Use the table cues to write the question and answer.';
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
      if (combined.includes('v-ing')) {
        return 'Write the -ing form of the verb.';
      }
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
      if (/^Câu sai:/i.test(rawQ.trim())) {
        return 'Find the mistake and rewrite the correct sentence.';
      }
      if (/^Điền vào ô\s*\(/i.test(rawQ.trim())) {
        return 'Read the passage and complete the table.';
      }
      if ((question.options?.length ?? 0) >= 2) {
        return 'Read and choose the best answer.';
      }
      return question.gradingPolicy === 'SELF_REVIEW'
        ? 'Read and answer the question.'
        : 'Read and complete the sentence.';

    case 'Translation':
      return 'Translate into English.';

    case 'FillBlank': {
      if (combined.includes('phiên âm') || (/\/[^/\s]{2,20}\//.test(rawQ) && !hasImage)) {
        return 'Look at the phonetic transcription (IPA) and write the English word.';
      }
      if (combined.includes('đánh dấu trọng âm') || combined.includes('dấu trọng âm')) {
        return "Mark the stressed syllable with ' before it (e.g. 'sunny, to'day).";
      }
      if (combined.includes('từ trái nghĩa')) {
        return 'Write the opposite word in meaning.';
      }
      if (
        (combined.includes('tính từ') && combined.includes('trạng từ')) ||
        (combined.includes('adjective') && combined.includes('adverb'))
      ) {
        return 'Write the corresponding adjective or adverb.';
      }
      if (combined.includes('theo bảng') || /^viết câu cho sofia/i.test(rawQ.trim())) {
        return 'Look at the table and write a complete sentence.';
      }
      if (isSimpleWasWereFill(question, combined)) {
        return 'Fill in "was" or "were".';
      }
      if (combined.includes('v-ing')) {
        return 'Write the -ing form of the verb.';
      }
      if (rawQ.startsWith('Gợi ý:') || /^\d+\.\s+[^/]+\s*\/\s*/.test(rawQ.trim())) {
        if (combined.includes('câu hỏi') || rawQ.includes('?')) {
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

  const hasImage = Boolean(question.imageAssets && question.imageAssets.length > 0);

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
    if (!hasVietnameseChars(raw)) return raw;
    // When there is NO picture, preserve meaningful Vietnamese vocabulary hints (e.g., "trượt patin", "thân thiện")
    if (!hasImage) {
      const quotedHint = raw.match(/cho\s+(.+?)(?:\s*\([^)]*\))?:?$/i);
      if (quotedHint && quotedHint[1].trim()) {
        return `Gợi ý nghĩa: ${quotedHint[1].trim()}`;
      }
      const completeHint = raw.match(/^Hoàn thành\s+(?:tên\s+|từ\s+chỉ\s+|cụm từ\s+)(.+?)(?:\s+trong Tiếng Anh)?:?$/i);
      if (completeHint && completeHint[1].trim()) {
        return `Gợi ý nghĩa: ${completeHint[1].trim()}`;
      }
    }
    return '';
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

  // ===================== EXPLICIT STRUCTURED PATTERNS =====================

  // 1. IPA-to-Spelling: `Viết từ ứng với phiên âm: /ˈfɪksɪz/ → ______` or `Phiên âm: /ɡəʊ/  →  Từ tiếng Anh là gì?`
  const ipaPromptMatch = raw.match(/(?:Viết từ ứng với phiên âm|Phiên âm)\s*:\s*(\/[^/\s]+\/)/i);
  if (ipaPromptMatch) {
    return `${ipaPromptMatch[1]}  →  ______`;
  }

  // 2. Word Stress Marking: `Đánh dấu trọng âm cho từ: sunny`
  const stressMarkMatch = raw.match(/Đánh dấu trọng âm cho từ\s*:\s*([a-zA-Z-]+)/i);
  if (stressMarkMatch) {
    return `Word: ${stressMarkMatch[1]}`;
  }

  // 3. Opposite word: `Từ trái nghĩa của "noisy": ______ ↔ noisy`
  const oppositeMatch = raw.match(/Từ trái nghĩa của\s+"([^"]+)"/i);
  if (oppositeMatch) {
    return `Opposite of "${oppositeMatch[1]}": ______ ↔ ${oppositeMatch[1]}`;
  }

  // 4. Adjective ↔ Adverb conversion
  const adjFromAdvMatch = raw.match(/Viết TÍNH TỪ\s*\(Adjective\)\s*tương ứng với trạng từ\s+"([^"]+)"/i);
  if (adjFromAdvMatch) {
    return `Adjective of "${adjFromAdvMatch[1]}": ______`;
  }
  const advFromAdjMatch = raw.match(/Viết TRẠNG TỪ\s*\(Adverb\)\s*tương ứng với tính từ\s+"([^"]+)"/i);
  if (advFromAdjMatch) {
    return `Adverb of "${advFromAdjMatch[1]}": ______`;
  }

  // 5. Rewrite incorrect sentence: `Câu sai: "When she goes to the gym?" → Viết lại câu đúng:`
  const wrongSentenceMatch = raw.match(/^Câu sai\s*:\s*"([^"]+)"/i);
  if (wrongSentenceMatch) {
    return `Incorrect sentence: "${wrongSentenceMatch[1]}"`;
  }

  // 5b. MultipleBlanks structured prompts (Base verb / Original sentence / Table cues)
  const baseVerbMatch = raw.match(/^Động từ gốc\s*:\s*"([^"]+)"/i);
  if (baseVerbMatch) {
    return `Base verb: "${baseVerbMatch[1]}"`;
  }
  const origSentMatch = raw.match(/^Câu gốc\s*:\s*"([^"]+)"/i);
  if (origSentMatch) {
    return `Sentence: "${origSentMatch[1]}"`;
  }
  const tableInfoMatch = raw.match(/^Thông tin bảng\s*:\s*(.+)$/i);
  if (tableInfoMatch) {
    const cleanedCue = tableInfoMatch[1]
      .replace(/\(nam\)/gi, '(boy)')
      .replace(/\(nữ\)/gi, '(girl)')
      .replace(/Hoạt động\s*:/gi, 'Activity:')
      .replace(/Thời gian\s*:/gi, 'Time:');
    return `Table cues: ${cleanedCue}`;
  }

  // 6. Table-based writing prompts (18 items across lcs1-u7/u10 & lcs2-u12/u13/u15)
  const sofiaDayMatch = raw.match(/^Viết câu cho\s+([A-Za-z]+)\s+vào thứ\s+([^\s(]+)\s*\([^)]+\)\s*:\s*(.+)$/i);
  if (sofiaDayMatch) {
    const dayEn = DAY_VI_TO_EN[sofiaDayMatch[2].toLowerCase()] || sofiaDayMatch[2];
    return `${sofiaDayMatch[1]} (${dayEn}): ${sofiaDayMatch[3].trim()}`;
  }
  const tableAboutMatch = raw.match(/^Viết câu về\s+(.+?)\s+theo bảng thông tin:?$/i);
  if (tableAboutMatch) {
    return `Write a sentence about ${tableAboutMatch[1].trim()} using the table.`;
  }
  const tableCueMatch = raw.match(/^Viết câu theo bảng về\s+(.+?)\s*\(([^)]+)\)\.?$/i);
  if (tableCueMatch) {
    const subjectEn = translateTableSubjectVi(tableCueMatch[1]);
    return `${subjectEn} — Cues: ${tableCueMatch[2].trim()}`;
  }

  // 7. Syllable / claps count
  const syllableMatch = raw.match(/Từ\s+"([^"]+)"\s+(?:thuộc nhóm mấy âm tiết|có mấy nhịp vỗ tay)/i);
  if (syllableMatch) {
    return `How many syllables does "${syllableMatch[1]}" have?`;
  }

  // 8. Word stress MCQ: `Từ "animal" nhấn trọng âm vào âm tiết thứ mấy?`
  const stressMatch = raw.match(/Từ\s+"([^"]+)"\s+nhấn trọng âm/i);
  if (stressMatch) {
    return `Which syllable is stressed in "${stressMatch[1]}"?`;
  }

  // 9. Phonics sound identification, same-sound lead word, intonation & sentence stress
  const sameSoundLeadMatch = raw.match(
    /^(?:\d+\.\s*)?([^\s—–-]+(?:\s+[^\s—–-]+)?)\s*[—–-]\s*Chọn từ có phần gạch chân phát âm giống/i
  );
  if (sameSoundLeadMatch) {
    return `Word: ${sameSoundLeadMatch[1].trim()}`;
  }
  const intonationSentenceMatch =
    raw.match(/Ngữ điệu đúng khi đọc câu(?:\s+hỏi)?\s*:\s*"([^"]+)"/i) ||
    raw.match(/Câu(?:\s+hỏi)?\s*"([^"]+)"\s*đọc với ngữ điệu/i);
  if (intonationSentenceMatch) {
    return `"${intonationSentenceMatch[1].trim()}"`;
  }
  const sentenceStressMatch = raw.match(/Trong câu\s*"([^"]+)"/i);
  if (sentenceStressMatch) {
    return `"${sentenceStressMatch[1].trim()}"`;
  }
  const phraseMatchPic = raw.match(/^Cụm từ\s*:\s*"([^"]+)"\s*[—–-]\s*Tranh minh họa có khớp không/i);
  if (phraseMatchPic) {
    return `"${phraseMatchPic[1].trim()}"`;
  }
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

  // 10. Reading comprehension cloze / blanks / table cells / game matching
  const clozeSentenceMatch = raw.match(/^Chỗ trống\s*\((\d+)\)\s*:\s*(.+)$/i);
  if (clozeSentenceMatch) {
    return `Blank (${clozeSentenceMatch[1]}): ${clozeSentenceMatch[2].trim()}`;
  }
  const blankNumMatch = raw.match(
    /(?:Chỗ trống\s*\((\d+)\)\s*(?:trong (?:đoạn văn|bài đọc)|cần điền từ nào)|Chọn từ điền vào chỗ trống\s*\((\d+)\))/i
  );
  if (blankNumMatch) {
    const num = blankNumMatch[1] || blankNumMatch[2];
    return `Which word completes blank (${num})?`;
  }
  const gameItemMatch = raw.match(/Tên trò chơi phù hợp cho mục\s*\((\d+)\)/i);
  if (gameItemMatch) {
    return `Which game matches item (${gameItemMatch[1]}) in the passage?`;
  }
  const sentencePosMatch = raw.match(/Chọn câu thích hợp cho vị trí\s*\((\d+)\)/i);
  if (sentencePosMatch) {
    return `Choose the best sentence for blank (${sentencePosMatch[1]}).`;
  }
  const tableBlankMatch = raw.match(/^Điền vào ô\s*\((\d+)\)\s*(.+)$/i);
  if (tableBlankMatch) {
    return `Table blank (${tableBlankMatch[1]}) ${tableBlankMatch[2].trim()}`;
  }

  // 11. Country flags / landmarks
  if (/^Quốc kỳ số\s*\d+/i.test(raw)) {
    return 'What country is this flag from?';
  }
  if (/^Địa danh số\s*\d+/i.test(raw)) {
    return 'Which country is this landmark in? ______';
  }

  // 12. V-ing form: `Viết dạng V-ing của động từ (swim): ______` or `Chuyển động từ "tell" sang dạng V-ing:`
  const vingMatch = raw.match(
    /(?:Viết dạng V-ing của động từ\s*\(([^)]+)\)|Chuyển động từ\s+"([^"]+)"\s+sang dạng V-ing)/i
  );
  if (vingMatch) {
    const verb = vingMatch[1] || vingMatch[2];
    return `Write the -ing form of "${verb}": ______`;
  }

  // 13. Writing prompts: `Gợi ý: Daisy / Australia\n→ Viết câu hỏi và câu trả lời:`
  if (/^Gợi ý:/i.test(raw)) {
    const firstLine = raw.split('\n')[0].replace(/^Gợi ý:\s*/i, '').trim();
    return firstLine;
  }

  // 14. Redundant MCQ/instruction headings that duplicate instructionEn
  const lower = raw.toLowerCase();
  if (
    lower.startsWith('chọn từ khác loại') ||
    lower.startsWith('choose the odd one out') ||
    lower.startsWith('chọn từ có phần gạch chân phát âm khác') ||
    lower.startsWith('find the word which has a different sound') ||
    lower.startsWith('fill in the blanks with the suitable words in the box') ||
    /^(?:câu\s*\d+\s*[:.]|\d+\.)\s*(?:chọn từ khác (?:loại|nhóm)|chọn \d+ từ khác nhóm|chọn từ có phần|chọn từ có vị trí trọng âm khác|chọn từ viết sai chính tả|chọn đáp án sai|chọn từ đúng mô tả bức tranh|bức tranh minh họa từ nào|chọn giới từ mô tả đúng vị trí|con vật trong tranh là gì)/i.test(
      raw
    ) ||
    /^biển báo\s*\d+\s*có ý nghĩa là gì/i.test(raw)
  ) {
    return '';
  }

  // 15. Picture/paragraph/dialogue captions in Vietnamese (only hide when the image or inline blanks already show the content)
  if (
    /^Hình\s*\d+/i.test(raw) ||
    /^Quan sát hình/i.test(raw) ||
    /^Hoàn thành đoạn văn/i.test(raw) ||
    (question.questionType === 'MultipleBlanks' &&
      /^(?:Điền \d+ cụm|Hoàn thành (?:câu|hội thoại|đoạn hội thoại|\d+ chỗ trống|các câu))/i.test(raw))
  ) {
    return '';
  }

  // 16. Clean any Vietnamese parenthetical from an English sentence
  const cleaned = stripVietnameseParentheticals(raw);
  if (!hasVietnameseChars(cleaned)) {
    // Avoid duplicating exact instruction text
    const normInstr = instructionEn.replace(/[.?:]+$/, '').toLowerCase();
    const normClean = cleaned.replace(/[.?:]+$/, '').toLowerCase();
    if (normInstr === normClean) return '';
    return cleaned;
  }

  // 17. SAFETY NET: NEVER blank out essential stems or listening questions!
  // Only hide truly redundant Vietnamese instruction echoes on MCQ when they contain NO target word, quote, or underlined token.
  if (question.questionType === 'ListeningChoice') {
    const isGenericListeningEcho =
      /^(?:nghe và chọn đáp án đúng|listen and choose(?: the best answer)?)\.?$/i.test(raw);
    return isGenericListeningEcho ? '' : raw;
  }

  if (
    question.questionType === 'MultipleChoice' ||
    question.questionType === 'MultipleAcceptedChoice'
  ) {
    const hasEmbeddedTarget =
      /\[u\][^\[]+\[\/u\]/i.test(raw) || /"[^"]{2,}"/.test(raw) || /\/[^/\s]{1,20}\//.test(raw);
    if (hasEmbeddedTarget) {
      return raw;
    }
    const isRedundantVietnameseInstruction =
      /^(?:(?:câu\s*\d+\s*[:.]|\d+\.)\s*)?(?:odd one out\s*[—–-]\s*)?(?:chọn\s+(?:\d+\s+)?từ|chọn đáp án|chọn động từ|từ nào sau đây|từ chỉ đường nào|câu nào sau đây)/i.test(
        raw
      );
    if (isRedundantVietnameseInstruction) {
      return '';
    }
    return raw;
  }

  return raw;
}

function buildTtsText(questionTextEn: string): string {
  return questionTextEn
    .replace(/\[\/?(?:u|b)\]/gi, '')
    .replace(/(?<=[a-zA-Z])\[([a-zA-Z]{1,3})\]|\[([a-zA-Z]{1,3})\](?=[a-zA-Z])/g, '$1$2')
    .replace(/\/[^/\s]{1,20}\//g, '') // Strip IPA phonetic slashes so speech synthesis sounds natural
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
  const isStressMarkingTask =
    question.questionType === 'FillBlank' &&
    /trọng âm|stress/i.test(`${question.instruction || ''} ${question.grammarPoint || ''}`);

  const ttsText = buildTtsText(questionTextEn);
  const isNonReadingPhonicsOrTask =
    Boolean(question.disableSpeaker) ||
    isStressMarkingTask ||
    question.questionType === 'FillMissingLetters' ||
    question.questionType === 'ColumnSort' ||
    question.questionType === 'Matching' ||
    /\/[^/\s]{1,20}\//.test(questionTextEn) ||
    /^(?:Complete with|Sound\b|Word:)/i.test(questionTextEn);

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
