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

export interface QuestionOption {
  id: string;
  label?: string;
  text: string;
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
  sourceType: SourceType;
  sourceDocument: string;
  sourcePage: number;
  originalPart: number;
  originalQuestionNumber: number;
  rawSource: string;
  unitId: string; // 'unit-1' .. 'unit-10' | 'review'
  skillId: string;
  questionType: QuestionType;
  difficulty: DifficultyLevel;
  instruction: string;
  questionText: string;
  passageId?: string;
  imageAssets?: string[];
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
  title: string;
  sourceDocument: string;
  sourcePage: number;
  originalPart: number;
  content: string;
  imageAsset?: string;
}

export interface PartMeta {
  partNumber: number;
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

