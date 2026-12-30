export type GradeLevel = 4 | 5;

export const ALL_GRADES: GradeLevel[] = [4, 5];

/**
 * Resolves the grade level of a unitId.
 * All existing bare Grade 4 IDs ('starter', 'unit-1'..'unit-20', 'review-1'..'review-4', 'review')
 * resolve to Grade 4 for 100% backward compatibility. Grade 5 uses the 'g5-' namespace prefix.
 */
export function getUnitGrade(unitId?: string | null): GradeLevel {
  if (typeof unitId === 'string' && unitId.trim().toLowerCase().startsWith('g5-')) {
    return 5;
  }
  return 4;
}

/**
 * Resolves the grade level of a question item from its explicit `grade` field or `unitId` prefix.
 */
export function getQuestionGrade(q?: { grade?: GradeLevel; unitId?: string } | null): GradeLevel {
  if (!q) return 4;
  if (q.grade === 5) return 5;
  if (q.grade === 4) return 4;
  return getUnitGrade(q.unitId);
}

/**
 * Infers default allowed grades from a student's class name (e.g. "5A1" -> [5], "4A2" -> [4]).
 */
export function inferGradesFromClassName(className?: string | null): GradeLevel[] {
  const clean = String(className ?? '').trim().toLowerCase();
  if (!clean) return [4];
  const has5 = /(?:^|[^0-9])5(?:[a-z\s]|$)|lớp\s*5|lop\s*5|grade\s*5/i.test(clean);
  const has4 = /(?:^|[^0-9])4(?:[a-z\s]|$)|lớp\s*4|lop\s*4|grade\s*4/i.test(clean);
  if (has4 && has5) return [4, 5];
  if (has5) return [5];
  return [4];
}

export type SourceType = 'OFFICIAL_OUTLINE' | 'EXTENDED_PRACTICE';

export type ReviewStatus = 'DRAFT' | 'NEEDS_REVIEW' | 'APPROVED' | 'ARCHIVED';

export type GradingPolicy =
  | 'EXACT'
  | 'NORMALIZED'
  | 'MULTIPLE_ACCEPTED'
  | 'PER_BLANK'
  | 'PER_PAIR'
  | 'CLOCK_VALUE'
  | 'ERROR_CORRECTION'
  | 'SELF_REVIEW';

export type QuestionType =
  | 'MultipleChoice'
  | 'MultipleAcceptedChoice'
  | 'TrueFalse'
  | 'LetterReorder'
  | 'WordReorder'
  | 'FillMissingLetters'
  | 'FillBlank'
  | 'MultipleBlanks'
  | 'Translation'
  | 'ClockReading'
  | 'ClockSetting'
  | 'ImageCompletion'
  | 'ImageNumbering'
  | 'Matching'
  | 'ColumnSort'
  | 'WordHighlight'
  | 'ReadingComprehension'
  | 'ReadingTrueFalse'
  | 'ErrorCorrection'
  | 'WordForm'
  | 'WordBankCompletion'
  | 'ListeningChoice'
  | 'ListeningNumbering'
  | 'ListeningDictation'
  | 'SpeakingPractice';

export type DifficultyLevel = 1 | 2 | 3;

export type TimeOfDayCue = 'morning' | 'noon' | 'afternoon' | 'evening';

export interface QuestionOption {
  id: string;
  label?: string;
  text: string;
  imageAsset?: string;
  timeOfDayCue?: TimeOfDayCue;
}

export interface BlankDefinition {
  id: string;
  acceptedAnswers: string[];
  placeholder?: string;
  hintLength?: number;
  expectedLength?: number;
}

export interface MatchingPair {
  id: string;
  leftId: string;
  leftText: string;
  leftImageAsset?: string;
  rightId: string;
  rightText: string;
  rightImageAsset?: string;
}

export interface ColumnSortColumn {
  id: string;
  title: string;
  subtitle?: string;
  accentColor?: 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'indigo';
}

export interface ColumnSortItem {
  id: string;
  text: string;
  correctColumnId: string;
  imageAsset?: string;
  ipa?: string;
  speakText?: string;
}

export interface ColumnSortData {
  columns: ColumnSortColumn[];
  items: ColumnSortItem[];
}

export interface WordHighlightToken {
  id: string;
  text: string;
  trailingPunctuation?: string;
  isTarget: boolean;
}

export interface WordHighlightData {
  targetLabel: string;
  sentenceText: string;
  tokens: WordHighlightToken[];
}

export interface ImageNumberingPicture {
  id: string;
  imageAsset: string;
  altVi: string;
  acceptedNumbers: number[];
  canonicalNumber: number;
  anomalyNoteVi?: string;
}

export interface ImageNumberingBoard {
  words: Array<{ number: number; label: string; proposedLabel?: string }>;
  pictures: ImageNumberingPicture[];
}

export interface ClockData {
  hour: number; // 1-12
  minute: number; // 0-59
  mode: 'read' | 'set';
  promptLabel?: string;
}

export interface ErrorCorrectionData {
  sentenceTokens: string[];
  wrongTokenIndex: number;
  acceptedReplacements: string[];
  isDeletion?: boolean;
  correctedSentence: string;
}

export interface ProposedCorrection {
  summary: string;
  proposedText?: string;
  status: 'PENDING_OWNER_APPROVAL' | 'APPROVED_BY_OWNER';
}

export interface QuestionItem {
  id: string;
  grade?: GradeLevel; // Optional: defaults to 4 when omitted or inferred from unitId ('g5-*' -> 5)
  sourceType: SourceType;
  sourceDocument: string;
  sourcePage: number;
  originalPart: number;
  originalQuestionNumber: number;
  rawSource: string;
  unitId: string; // Grade 4: 'unit-1'..'unit-20' | 'review'; Grade 5: 'g5-unit-1'..'g5-unit-20'
  skillId: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  instruction: string;
  questionText: string;
  passageId?: string;
  imageAssets?: string[];
  imageTimeOfDayCue?: TimeOfDayCue;
  audioAsset?: string;
  audioScript?: string;
  disableSpeaker?: boolean;
  options?: QuestionOption[];
  correctOptionIds?: string[];
  acceptedAnswers?: string[];
  blanks?: BlankDefinition[];
  sentenceSegments?: string[]; // Text segments surrounding blanks for MultipleBlanks
  wordBank?: string[];
  wordFormBase?: string;
  imageNumbering?: ImageNumberingBoard;
  matchingPairs?: MatchingPair[];
  columnSort?: ColumnSortData;
  wordHighlight?: WordHighlightData;
  wordTokens?: string[];
  letterTiles?: string[];
  missingLetterTemplate?: string;
  clockData?: ClockData;
  errorCorrection?: ErrorCorrectionData;
  explanationVi: string;
  grammarPoint: string;
  vocabularyTags: string[];
  isExample: boolean;
  gradingPolicy: GradingPolicy;
  reviewStatus: ReviewStatus;
  proposedCorrection?: ProposedCorrection;
  workbookPart?: 'phonetics' | 'vocabulary' | 'grammar' | 'reading' | 'writing' | 'review';
  exerciseLabel?: string;
  version: string;
}

export interface PassageItem {
  id: string;
  grade?: GradeLevel;
  title: string;
  sourceDocument: string;
  sourcePage: number;
  originalPart: number;
  content: string;
  imageAsset?: string;
}

export interface PartMeta {
  partNumber: number;
  grade?: GradeLevel;
  title: string;
  vietnameseTitle: string;
  sourcePage: string;
  primaryQuestionType: QuestionType;
  totalSourceQuestions: number;
  exampleCount: number;
  unitIds: string[];
  importPhase: 'PHASE_2_COMPLETE' | 'PHASE_2_NEEDS_REVIEW' | 'PHASE_1_SAMPLE' | 'PHASE_2_PENDING';
  hasSourceAnomaly?: boolean;
  anomalyNoteVi?: string;
  allowShuffle: boolean;
}

export interface VocabItem {
  word: string;
  ipa?: string;
  meaningVi: string;
  example: string;
  category: string;
}

export interface PhonicsRule {
  letters: string;
  ipa: string;
  exampleWord: string;
  wordIpa: string;
  sentence: string;
  noteVi: string;
  sgkPage: number;
}

export interface GrammarFormulaLine {
  role: 'question' | 'answer' | 'yes' | 'no' | 'statement' | 'note';
  label: string;
  text: string;
}

export interface GrammarExampleLine {
  kind: 'qa' | 'sentence';
  questionEn?: string;
  questionVi?: string;
  answerEn?: string;
  answerVi?: string;
  sentenceEn?: string;
  sentenceVi?: string;
  speakText: string;
}

export interface GrammarMistakeDetail {
  wrongEn?: string;
  rightEn?: string;
  noteVi: string;
}

export interface GrammarRule {
  title: string;
  formula: string;
  formulaLines?: GrammarFormulaLine[];
  usageVi: string;
  usagePoints?: string[];
  exampleEn: string;
  exampleVi: string;
  examples?: GrammarExampleLine[];
  commonMistakeVi: string;
  mistakeDetail?: GrammarMistakeDetail;
}

export interface UnitMeta {
  id: string;
  grade?: GradeLevel;
  number: number;
  title: string;
  islandName: string;
  islandThemeVi: string;
  accentColor: string;
  skyTint: string;
  summaryVi: string;
  vocabulary: VocabItem[];
  grammar: GrammarRule[];
  phonics?: PhonicsRule[];
}

export interface SourceAnomalyReport {
  id: string;
  partNumber: number;
  questionNumber: string;
  sourcePage: number;
  severity:
    | 'RESOLVED_MULTI_ACCEPT'
    | 'NEEDS_TEACHER_REVIEW'
    | 'PENDING_SOURCE_FILE'
    | 'SOURCE_LOADED_VERIFIED';
  titleVi: string;
  rawSource: string;
  proposedActionVi: string;
}

// ---------- Game & Progress Types ----------

export type AvatarId =
  | 'explorer-boy'
  | 'explorer-girl'
  | 'wizard'
  | 'knight'
  | 'robot'
  | 'space-explorer';

export type PetId = 'baby-dragon' | 'magic-owl' | 'little-fox' | 'robot-pet';

export type PetMood = 'idle' | 'happy' | 'celebrate' | 'encourage';

export interface AvatarLoadout {
  outfitId: string;
  hatId: string;
  glassesId: string;
  accessoryId: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  soundVolume: number; // 0..1
  reducedMotion: boolean;
  voiceAccent: 'en-GB' | 'en-US';
  speechRate: number; // 0.75..1.15
  fontScale?: 'normal' | 'large' | 'xlarge';
  eyeComfort?: boolean;
}

export interface QuestionAttempt {
  questionId: string;
  sourceType: SourceType;
  partNumber: number;
  unitId: string;
  questionType: QuestionType;
  isCorrect: boolean;
  studentAnswerDisplay: string;
  correctAnswerDisplay: string;
  attemptedAt: number;
}

export interface MistakeRecord {
  questionId: string;
  partNumber: number;
  unitId: string;
  questionType: QuestionType;
  lastStudentAnswer: string;
  correctAnswerDisplay: string;
  mistakeCount: number;
  lastPracticedAt: number;
  resolved: boolean;
  resolvedAt?: number;
}

export interface PartProgress {
  partNumber: number;
  attemptsCount: number;
  bestScorePercent: number;
  answeredIds: string[];
  correctIds: string[];
  wrongIds: string[];
  stars: 0 | 1 | 2 | 3;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  lastPracticedAt: number;
}

export interface ActivePracticeSession {
  sessionKey: string; // e.g., 'part-2' or 'skill-WordReorder'
  title: string;
  sourceMode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED';
  partNumber?: number;
  questionOrder: string[];
  optionOrders: Record<string, string[]>; // questionId -> shuffled optionIds
  currentIndex: number;
  draftAnswers: Record<string, unknown>;
  checkedResults: Record<
    string,
    {
      isCorrect: boolean;
      scoreRatio: number;
      studentDisplay: string;
      correctDisplay: string;
      details?: Record<string, boolean>;
      isSelfReview?: boolean;
      selfReviewMessageVi?: string;
    }
  >;
  startedAt: number;
  updatedAt: number;
  examMode?: boolean;
  timeLimitMinutes?: number;
  examDeadlineAt?: number;
  flaggedIds?: string[];
}

export interface DailyQuestState {
  dateKey: string; // YYYY-MM-DD
  answeredToday: number;
  correctToday: number;
  simulationsToday: number;
  mistakesFixedToday: number;
  claimedIds: string[];
}

export interface PlayerProgressData {
  schemaVersion: number;
  xp: number;
  level: number;
  gold: number;
  gems: number;
  streak: number;
  bestCombo: number;
  dailyStreakDays: number;
  lastActiveDateKey: string;
  avatarId: AvatarId;
  avatarColor: string;
  avatarLoadout: AvatarLoadout;
  petId: PetId;
  petAccessoryId: string;
  ownedItemIds: string[];
  unlockedAchievementIds: string[];
  claimedAchievementIds: string[];
  completedUnitIds: string[];
  awardedEventIds: string[];
  partProgress: Record<number, PartProgress>;
  attemptsHistory: QuestionAttempt[];
  mistakes: Record<string, MistakeRecord>;
  activeSessions: Record<string, ActivePracticeSession>;
  dailyQuest: DailyQuestState;
  updatedAt: number;
}

export type SimulationId =
  | 'time-workshop'
  | 'sentence-train'
  | 'word-builder'
  | 'grammar-detective'
  | 'timetable-builder'
  | 'birthday-party'
  | 'build-your-school'
  | 'holiday-adventure'
  | 'vocab-flashcards'
  | 'listening-speaking'
  | 'city-directions'
  | 'shopping-centre'
  | 'summer-camp';

export type MiniGameId =
  | 'rabbit-harvest'
  | 'english-racing'
  | 'treasure-hunt'
  | 'space-adventure'
  | 'word-puzzle'
  | 'golden-bell'
  | 'memory-cards'
  | 'balloon-pop';

export type BossId =
  | 'word-monster'
  | 'clock-robot'
  | 'sentence-dragon'
  | 'grammar-giant'
  | 'reading-wizard'
  | 'final-boss';

export type AppRoute =
  | { page: 'hub' }
  | { page: 'official-review' }
  | { page: 'extended-practice'; unitId?: string; difficulty?: DifficultyLevel }
  | { page: 'phonics-studio'; tab?: 'pairs' | 'stress' | 'speaking' | 'practice'; unitId?: string }
  | { page: 'interactive-lab'; simId?: SimulationId }
  | { page: 'mini-games'; gameId?: MiniGameId; unitId?: string }
  | { page: 'boss-battle'; bossId?: BossId; unitId?: string }
  | { page: 'adventure-map'; selectedUnitId?: string }
  | { page: 'skill-training'; selectedType?: QuestionType }
  | { page: 'vocab-grammar'; unitId?: string }
  | { page: 'mistakes' }
  | { page: 'reports' }
  | { page: 'hall-of-fame' }
  | { page: 'avatar-pet' }
  | { page: 'settings' }
  | { page: 'admin' }
  | {
      page: 'practice';
      sessionKey: string;
      title: string;
      subtitle: string;
      sourceMode: 'PART' | 'SKILL' | 'UNIT' | 'MISTAKES' | 'EXTENDED';
      partNumber?: number;
      questionIds: string[];
      forceRestart?: boolean;
      shuffleQuestions?: boolean;
      examMode?: boolean;
      timeLimitMinutes?: number;
      returnTo:
        | 'official-review'
        | 'extended-practice'
        | 'phonics-studio'
        | 'interactive-lab'
        | 'mini-games'
        | 'boss-battle'
        | 'adventure-map'
        | 'skill-training'
        | 'mistakes'
        | 'hall-of-fame'
        | 'hub';
    };

