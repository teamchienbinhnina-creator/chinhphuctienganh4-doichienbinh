import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Ear,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AppRoute, QuestionItem } from '../types/curriculum';
import {
  filterPhonicsBankQuestions,
  formatStressPattern,
  getAllPhonicsBankQuestions,
  getPhonicsCategoryCounts,
  type PhonicsPracticeCategory,
  type PhonicsWordExample,
} from '../data/phonicsStudioData';
import {
  getPhonicsPairsForGrade,
  getStressGoldenRulesForGrade,
  getStressUnitsForGrade,
  getUnitsForGrade,
} from '../data/gradeRegistry';
import { SPEAKING_STUDIO_CARDS } from '../data/simulationQuestions';
import { G5_SPEAKING_STUDIO_CARDS } from '../data/grade5Units';
import { VocabIllustration } from '../components/VocabIllustration';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';
import { soundService } from '../services/soundService';

export type PhonicsStudioTab = 'pairs' | 'stress' | 'speaking' | 'practice';

interface PhonicsStudioPageProps {
  initialTab?: PhonicsStudioTab;
  initialUnitId?: string;
  onNavigate: (route: AppRoute) => void;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/** Highlights the target phoneme letters cleanly inside a word (prefers suffix match for endings) */
function renderHighlightedWord(
  word: string,
  highlight: string,
  accentClass: string
): React.ReactNode {
  if (!highlight) return word;
  const lowerWord = word.toLowerCase();
  const lowerHl = highlight.toLowerCase();
  const idx = lowerWord.endsWith(lowerHl)
    ? lowerWord.length - lowerHl.length
    : lowerWord.indexOf(lowerHl);
  if (idx === -1) return word;
  return (
    <>
      {word.slice(0, idx)}
      <span className={`font-black underline decoration-2 underline-offset-2 ${accentClass}`}>
        {word.slice(idx, idx + highlight.length)}
      </span>
      {word.slice(idx + highlight.length)}
    </>
  );
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getUnitNumFromId(unitId: string): number {
  const m = /^(?:g5-)?unit-(\d+)$/.exec(unitId);
  return m ? Number(m[1]) : 0;
}

export const PhonicsStudioPage: React.FC<PhonicsStudioPageProps> = ({
  initialTab,
  initialUnitId,
  onNavigate,
}) => {
  const { awardBonusOnce } = useGame();
  const { overlayVersion, isUnitVisible, isFeatureVisible } = useAdmin();
  const { activeGrade } = useGrade();

  const visiblePairUnits = useMemo(
    () => getPhonicsPairsForGrade(activeGrade).filter((u) => isUnitVisible(u.unitId)),
    [activeGrade, isUnitVisible]
  );
  const visibleStressUnits = useMemo(
    () => getStressUnitsForGrade(activeGrade).filter((u) => isUnitVisible(u.unitId)),
    [activeGrade, isUnitVisible]
  );
  const visibleSpeakCards = useMemo(() => {
    const cards = activeGrade === 5 ? G5_SPEAKING_STUDIO_CARDS : SPEAKING_STUDIO_CARDS;
    return cards.filter((c) => isUnitVisible(c.unitId));
  }, [activeGrade, isUnitVisible]);
  const allPhonicsQuestions = useMemo(() => {
    void overlayVersion;
    return getAllPhonicsBankQuestions(isUnitVisible, activeGrade);
  }, [overlayVersion, isUnitVisible, activeGrade]);

  const resolvedDefaultTab: PhonicsStudioTab = useMemo(() => {
    if (initialTab) return initialTab;
    if (initialUnitId) {
      const num = getUnitNumFromId(initialUnitId);
      if (num >= 16) return 'stress';
    }
    return 'pairs';
  }, [initialTab, initialUnitId]);

  const [activeTab, setActiveTab] = useState<PhonicsStudioTab>(resolvedDefaultTab);

  // ==================== TAB 1: MINIMAL PAIRS (UNIT 1–15) ====================
  const [pairSemester, setPairSemester] = useState<'all' | 'hk1' | 'hk2'>(() => {
    if (initialUnitId) {
      const num = getUnitNumFromId(initialUnitId);
      if (num >= 11) return 'hk2';
      if (num >= 1 && num <= 10) return 'hk1';
    }
    return visiblePairUnits.some((u) => u.semester === 'hk1') ? 'hk1' : 'all';
  });
  const [pairStageMode, setPairStageMode] = useState<'compare' | 'ear'>('compare');

  const hk1PairUnits = useMemo(
    () => visiblePairUnits.filter((u) => u.semester === 'hk1'),
    [visiblePairUnits]
  );
  const hk2PairUnits = useMemo(
    () => visiblePairUnits.filter((u) => u.semester === 'hk2'),
    [visiblePairUnits]
  );
  const filteredPairUnits = useMemo(() => {
    if (pairSemester === 'hk1') return hk1PairUnits;
    if (pairSemester === 'hk2') return hk2PairUnits;
    return visiblePairUnits;
  }, [visiblePairUnits, hk1PairUnits, hk2PairUnits, pairSemester]);

  const [selectedPairUnitId, setSelectedPairUnitId] = useState<string>(() => {
    if (initialUnitId && visiblePairUnits.some((u) => u.unitId === initialUnitId)) {
      return initialUnitId;
    }
    return visiblePairUnits[0]?.unitId || 'unit-1';
  });

  const activePairUnit = useMemo(
    () =>
      filteredPairUnits.find((u) => u.unitId === selectedPairUnitId) ||
      filteredPairUnits[0] ||
      visiblePairUnits[0],
    [filteredPairUnits, selectedPairUnitId, visiblePairUnits]
  );

  const handleStepPairUnit = (delta: -1 | 1) => {
    if (filteredPairUnits.length <= 1 || !activePairUnit) return;
    soundService.playClick();
    const curIdx = filteredPairUnits.findIndex((u) => u.unitId === activePairUnit.unitId);
    const nextIdx =
      ((curIdx >= 0 ? curIdx : 0) + delta + filteredPairUnits.length) % filteredPairUnits.length;
    setSelectedPairUnitId(filteredPairUnits[nextIdx].unitId);
  };

  // Ear Training Quiz state for active pair unit
  interface EarQuizItem {
    group: 'A' | 'B';
    item: PhonicsWordExample;
  }
  const [earQueue, setEarQueue] = useState<EarQuizItem[]>([]);
  const [earIndex, setEarIndex] = useState(0);
  const [earPicked, setEarPicked] = useState<'A' | 'B' | null>(null);
  const [earCorrectCount, setEarCorrectCount] = useState(0);
  const [earStreak, setEarStreak] = useState(0);

  useEffect(() => {
    if (!activePairUnit) return;
    const pool: EarQuizItem[] = [
      ...activePairUnit.soundA.words.map((item) => ({ group: 'A' as const, item })),
      ...activePairUnit.soundB.words.map((item) => ({ group: 'B' as const, item })),
    ];
    setEarQueue(shuffleArray(pool));
    setEarIndex(0);
    setEarPicked(null);
    setEarCorrectCount(0);
    setEarStreak(0);
  }, [activePairUnit?.unitId]);

  const currentEarItem = earQueue[earIndex];

  const handleEarAnswer = (choice: 'A' | 'B') => {
    if (!currentEarItem || !activePairUnit || earPicked !== null) return;
    setEarPicked(choice);
    const isCorrect = choice === currentEarItem.group;
    if (isCorrect) {
      soundService.playCorrect();
      const nextCorrect = earCorrectCount + 1;
      setEarCorrectCount(nextCorrect);
      setEarStreak((s) => s + 1);
      if (nextCorrect === 4) {
        awardBonusOnce(
          `phonics-studio-ear-${activePairUnit.unitId}`,
          15,
          8,
          `Hoàn thành Tai thính Phonics Unit ${activePairUnit.unitNumber}!`
        );
      }
    } else {
      soundService.playWrong();
      setEarStreak(0);
    }
  };

  const handleNextEar = () => {
    soundService.playClick();
    if (earIndex + 1 < earQueue.length) {
      setEarIndex((i) => i + 1);
      setEarPicked(null);
    } else if (activePairUnit) {
      const pool: EarQuizItem[] = [
        ...activePairUnit.soundA.words.map((item) => ({ group: 'A' as const, item })),
        ...activePairUnit.soundB.words.map((item) => ({ group: 'B' as const, item })),
      ];
      setEarQueue(shuffleArray(pool));
      setEarIndex(0);
      setEarPicked(null);
    }
  };

  // ==================== TAB 2: SYLLABLE & STRESS STUDIO ====================
  const [stressSemester, setStressSemester] = useState<'hk1' | 'hk2'>(() => {
    if (initialUnitId) {
      const num = getUnitNumFromId(initialUnitId);
      if (num >= 1 && num <= 10) return 'hk1';
      if (num >= 11) return 'hk2';
    }
    return visibleStressUnits.some((u) => u.unitNumber <= 10) ? 'hk1' : 'hk2';
  });
  const hk1StressUnits = useMemo(
    () => visibleStressUnits.filter((u) => u.unitNumber <= 10),
    [visibleStressUnits]
  );
  const hk2StressUnits = useMemo(
    () => visibleStressUnits.filter((u) => u.unitNumber >= 11),
    [visibleStressUnits]
  );
  const hasBothStressSemesters = hk1StressUnits.length > 0 && hk2StressUnits.length > 0;
  const displayedStressUnits = useMemo(() => {
    if (!hasBothStressSemesters) return visibleStressUnits;
    return stressSemester === 'hk2' ? hk2StressUnits : hk1StressUnits;
  }, [hasBothStressSemesters, stressSemester, hk1StressUnits, hk2StressUnits, visibleStressUnits]);

  const [selectedStressUnitId, setSelectedStressUnitId] = useState<string>(() => {
    if (initialUnitId && visibleStressUnits.some((u) => u.unitId === initialUnitId)) {
      return initialUnitId;
    }
    return visibleStressUnits[0]?.unitId || 'unit-16';
  });
  const activeStressUnit = useMemo(
    () =>
      displayedStressUnits.find((u) => u.unitId === selectedStressUnitId) ||
      displayedStressUnits[0] ||
      visibleStressUnits[0],
    [displayedStressUnits, visibleStressUnits, selectedStressUnitId]
  );

  const [stressMode, setStressMode] = useState<'stress' | 'syllables'>('stress');
  const [stressWordIdx, setStressWordIdx] = useState(0);
  const [pickedSyllableIdx, setPickedSyllableIdx] = useState<number | null>(null);
  const [pickedCount, setPickedCount] = useState<number | null>(null);
  const [solvedStressWords, setSolvedStressWords] = useState<string[]>([]);
  const [showGoldenRules, setShowGoldenRules] = useState(false);
  const [showStressRuleTip, setShowStressRuleTip] = useState(false);

  const activeGoldenRules = useMemo(
    () => getStressGoldenRulesForGrade(activeGrade),
    [activeGrade]
  );

  useEffect(() => {
    setStressWordIdx(0);
    setPickedSyllableIdx(null);
    setPickedCount(null);
    setShowStressRuleTip(false);
  }, [activeStressUnit?.unitId, stressMode, activeGrade]);

  const handleStepStressUnit = (delta: -1 | 1) => {
    if (displayedStressUnits.length <= 1 || !activeStressUnit) return;
    soundService.playClick();
    const idx = displayedStressUnits.findIndex((u) => u.unitId === activeStressUnit.unitId);
    const nextIdx = (idx + delta + displayedStressUnits.length) % displayedStressUnits.length;
    setSelectedStressUnitId(displayedStressUnits[nextIdx].unitId);
  };

  const getWordsForStressMode = <T extends { syllables: string[]; word: string }>(
    words: T[],
    mode: 'stress' | 'syllables'
  ): T[] => {
    if (mode === 'stress') {
      const multi = words.filter((w) => w.syllables.length >= 2);
      return multi.length > 0 ? multi : words;
    }
    return words;
  };

  const countSolvedWordsInStressUnit = (unitId: string, words: { word: string }[]) =>
    words.filter(
      (w) =>
        solvedStressWords.includes(`${unitId}:${w.word}`) ||
        solvedStressWords.includes(`${unitId}:count:${w.word}`)
    ).length;

  const activeStressWords = useMemo(() => {
    if (!activeStressUnit) return [];
    return getWordsForStressMode(activeStressUnit.words, stressMode);
  }, [activeStressUnit, stressMode]);

  const currentStressWord =
    activeStressWords[stressWordIdx] || activeStressWords[0];

  const handlePickStressBlock = (idx: number) => {
    if (!currentStressWord || !activeStressUnit) return;
    setPickedSyllableIdx(idx);
    if (idx === currentStressWord.stressIndex) {
      soundService.playCorrect();
      const key = `${activeStressUnit.unitId}:${currentStressWord.word}`;
      setSolvedStressWords((prev) => {
        const next = prev.includes(key) ? prev : [...prev, key];
        const unitCount = next.filter((k) => k.startsWith(`${activeStressUnit.unitId}:`)).length;
        if (unitCount >= 4) {
          awardBonusOnce(
            `phonics-studio-stress-${activeStressUnit.unitId}`,
            15,
            8,
            `Hoàn thành Trọng âm Unit ${activeStressUnit.unitNumber}!`
          );
        }
        return next;
      });
    } else {
      soundService.playWrong();
    }
  };

  const handlePickSyllableCount = (count: number) => {
    if (!currentStressWord || !activeStressUnit) return;
    setPickedCount(count);
    if (count === currentStressWord.syllables.length) {
      soundService.playCorrect();
      const key = `${activeStressUnit.unitId}:count:${currentStressWord.word}`;
      setSolvedStressWords((prev) => {
        const next = prev.includes(key) ? prev : [...prev, key];
        const unitCount = next.filter((k) => k.startsWith(`${activeStressUnit.unitId}:`)).length;
        if (unitCount >= 4) {
          awardBonusOnce(
            `phonics-studio-stress-${activeStressUnit.unitId}`,
            15,
            8,
            `Hoàn thành Nhịp âm tiết Unit ${activeStressUnit.unitNumber}!`
          );
        }
        return next;
      });
    } else {
      soundService.playWrong();
    }
  };

  // ==================== TAB 3: SPEAKING & PRONUNCIATION CHECKER ====================
  const [speakSemester, setSpeakSemester] = useState<'all' | 'hk1' | 'hk2'>(() => {
    if (initialUnitId) {
      const num = getUnitNumFromId(initialUnitId);
      if (num >= 11) return 'hk2';
      if (num >= 1 && num <= 10) return 'hk1';
    }
    return visibleSpeakCards.some((c) => getUnitNumFromId(c.unitId) <= 10) ? 'hk1' : 'all';
  });
  const hk1SpeakCards = useMemo(
    () => visibleSpeakCards.filter((card) => getUnitNumFromId(card.unitId) <= 10),
    [visibleSpeakCards]
  );
  const hk2SpeakCards = useMemo(
    () => visibleSpeakCards.filter((card) => getUnitNumFromId(card.unitId) >= 11),
    [visibleSpeakCards]
  );
  const filteredSpeakCards = useMemo(() => {
    if (speakSemester === 'hk1') return hk1SpeakCards;
    if (speakSemester === 'hk2') return hk2SpeakCards;
    return visibleSpeakCards;
  }, [visibleSpeakCards, hk1SpeakCards, hk2SpeakCards, speakSemester]);

  const [selectedSpeakId, setSelectedSpeakId] = useState<string>(() => {
    if (initialUnitId) {
      const found = visibleSpeakCards.find((c) => c.unitId === initialUnitId);
      if (found) return found.id;
    }
    return visibleSpeakCards[0]?.id || '';
  });

  const currentSpeakIndex = useMemo(() => {
    const idx = filteredSpeakCards.findIndex((c) => c.id === selectedSpeakId);
    return idx >= 0 ? idx : 0;
  }, [filteredSpeakCards, selectedSpeakId]);

  const currentSpeakCard = filteredSpeakCards[currentSpeakIndex] || visibleSpeakCards[0];

  const [isListeningMic, setIsListeningMic] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [micUnsupported, setMicUnsupported] = useState(false);
  const [practicedSpeakIds, setPracticedSpeakIds] = useState<string[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stopMic = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListeningMic(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  useEffect(() => {
    if (filteredSpeakCards.length > 0 && !filteredSpeakCards.some((c) => c.id === selectedSpeakId)) {
      setSelectedSpeakId(filteredSpeakCards[0].id);
    }
    setSpokenTranscript('');
    stopMic();
  }, [speakSemester, filteredSpeakCards, selectedSpeakId]);

  const selectSpeakCard = (cardId: string) => {
    soundService.playClick();
    stopMic();
    setSpokenTranscript('');
    setSelectedSpeakId(cardId);
  };

  const startMicRecognition = () => {
    if (!currentSpeakCard) return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setMicUnsupported(true);
      return;
    }

    stopMic();
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setSpokenTranscript(transcript);
      setIsListeningMic(false);

      const targetWords = normalizeWords(currentSpeakCard.sentenceEn);
      const spokenSet = new Set(normalizeWords(transcript));
      const matched = targetWords.filter((w) => spokenSet.has(w)).length;
      const ratio = targetWords.length > 0 ? matched / targetWords.length : 0;

      if (ratio >= 0.65) {
        soundService.playCorrect();
        setPracticedSpeakIds((prev) =>
          prev.includes(currentSpeakCard.id) ? prev : [...prev, currentSpeakCard.id]
        );
        awardBonusOnce(
          `phonics-studio-speak-${currentSpeakCard.id}`,
          12,
          6,
          `Luyện nói chuẩn ${currentSpeakCard.unitLabel}!`
        );
      } else {
        soundService.playClick();
      }
    };
    rec.onerror = () => {
      setIsListeningMic(false);
      setMicUnsupported(true);
    };
    rec.onend = () => {
      setIsListeningMic(false);
    };

    recognitionRef.current = rec;
    setSpokenTranscript('');
    setIsListeningMic(true);
    try {
      rec.start();
    } catch {
      setIsListeningMic(false);
      setMicUnsupported(true);
    }
  };

  const spokenWordSet = useMemo(() => new Set(normalizeWords(spokenTranscript)), [spokenTranscript]);
  const speakTokens = currentSpeakCard ? currentSpeakCard.sentenceEn.split(' ') : [];
  const totalSpeakWords = currentSpeakCard ? normalizeWords(currentSpeakCard.sentenceEn).length : 0;
  const matchedSpeakWords = useMemo(() => {
    if (!currentSpeakCard || !spokenTranscript) return 0;
    return normalizeWords(currentSpeakCard.sentenceEn).filter((w) => spokenWordSet.has(w)).length;
  }, [currentSpeakCard, spokenTranscript, spokenWordSet]);

  // ==================== TAB 4: PHONICS PRACTICE BANK ====================
  const [practiceSemester, setPracticeSemester] = useState<'all' | 'hk1' | 'hk2'>('all');
  const [practiceUnitId, setPracticeUnitId] = useState<string>('all');
  const [practiceCategory, setPracticeCategory] = useState<PhonicsPracticeCategory>('all');
  const [practiceLength, setPracticeLength] = useState<10 | 20 | 999>(10);

  useEffect(() => {
    setPracticeUnitId('all');
  }, [activeGrade]);

  const hk1PhonicsCount = useMemo(
    () => filterPhonicsBankQuestions(allPhonicsQuestions, { semester: 'hk1' }).length,
    [allPhonicsQuestions]
  );
  const hk2PhonicsCount = useMemo(
    () => filterPhonicsBankQuestions(allPhonicsQuestions, { semester: 'hk2' }).length,
    [allPhonicsQuestions]
  );

  const visibleUnitsForFilter = useMemo(() => {
    const unitOptions = getUnitsForGrade(activeGrade)
      .filter((u) => {
        if (!isUnitVisible(u.id)) return false;
        if (practiceSemester === 'hk1') return u.number <= 10;
        if (practiceSemester === 'hk2') return u.number >= 11;
        return true;
      })
      .map((u) => ({ id: u.id, label: `Unit ${u.number}: ${u.title}` }));

    const prefix = activeGrade === 5 ? 'g5-' : '';
    const extraReviews: Array<{ id: string; label: string; sem: 'hk1' | 'hk2' }> = [
      { id: `${prefix}starter`, label: 'Starter (Khởi động)', sem: 'hk1' },
      { id: `${prefix}review-1`, label: 'Review 1 (Units 1–5)', sem: 'hk1' },
      { id: `${prefix}review-2`, label: 'Review 2 (Units 6–10)', sem: 'hk1' },
      { id: `${prefix}review-3`, label: 'Review 3 (Units 11–15)', sem: 'hk2' },
      { id: `${prefix}review-4`, label: 'Review 4 (Units 16–20)', sem: 'hk2' },
    ];
    for (const rev of extraReviews) {
      if (practiceSemester !== 'all' && practiceSemester !== rev.sem) continue;
      if (!isUnitVisible(rev.id)) continue;
      if (allPhonicsQuestions.some((q) => q.unitId === rev.id)) {
        unitOptions.push({ id: rev.id, label: rev.label });
      }
    }
    return unitOptions;
  }, [activeGrade, isUnitVisible, practiceSemester, allPhonicsQuestions]);

  const semesterUnitFilteredQuestions = useMemo(
    () =>
      filterPhonicsBankQuestions(allPhonicsQuestions, {
        semester: practiceSemester,
        unitId: practiceUnitId,
      }),
    [allPhonicsQuestions, practiceSemester, practiceUnitId]
  );

  const categoryCounts = useMemo(
    () => getPhonicsCategoryCounts(semesterUnitFilteredQuestions),
    [semesterUnitFilteredQuestions]
  );

  useEffect(() => {
    if (practiceCategory === 'spelling-phonics' && categoryCounts['spelling-phonics'] === 0) {
      setPracticeCategory('all');
    }
  }, [practiceCategory, categoryCounts]);

  const finalPracticeQuestions: QuestionItem[] = useMemo(
    () =>
      filterPhonicsBankQuestions(semesterUnitFilteredQuestions, {
        category: practiceCategory,
      }),
    [semesterUnitFilteredQuestions, practiceCategory]
  );

  const launchPhonicsPractice = (customQuestions?: QuestionItem[], customTitle?: string) => {
    const pool = customQuestions || finalPracticeQuestions;
    if (pool.length === 0) return;
    soundService.playClick();
    const shuffled = shuffleArray(pool);
    const chosen = practiceLength >= 999 ? shuffled : shuffled.slice(0, practiceLength);
    onNavigate({
      page: 'practice',
      sourceMode: 'EXTENDED',
      title: customTitle || 'Luyện đề Phonics – Ngữ âm & Trọng âm',
      subtitle: `${chosen.length} câu hỏi chuẩn SGK Tiếng Anh ${activeGrade} Global Success`,
      questionIds: chosen.map((q) => q.id),
      sessionKey: `phonics-studio-g${activeGrade}-${practiceSemester}-${practiceUnitId}-${practiceCategory}`,
      forceRestart: true,
      shuffleQuestions: false,
      returnTo: 'phonics-studio',
    });
  };

  const tabItems = [
    {
      id: 'pairs' as const,
      num: '01.',
      title: activeGrade === 5 ? 'Đối chiếu Âm' : 'Cặp âm (U1–15)',
      subtitle:
        activeGrade === 5
          ? 'So sánh 2 nhóm & Tai thính'
          : 'So sánh 15 cặp âm & Tai thính',
      icon: Ear,
      activeCard:
        'bg-gradient-to-br from-[#0284C7] to-[#0369A1] border-[#0284C7] text-white shadow-md shadow-sky-600/20',
      idleCard:
        'bg-sky-50/85 border-sky-200 hover:border-sky-400 hover:bg-sky-100/70 text-sky-950',
      activeIcon: 'bg-white/20 text-white',
      idleIcon: 'bg-sky-200/80 text-[#0369A1]',
      idleSubtitle: 'text-sky-900/75',
    },
    {
      id: 'stress' as const,
      num: '02.',
      title: activeGrade === 5 ? 'Nhịp & Trọng âm' : 'Trọng âm (U16–20)',
      subtitle:
        activeGrade === 5
          ? 'Tách nhịp & Bấm ô ● ○'
          : 'Đếm nhịp & Bấm ô trọng âm',
      icon: AudioWaveform,
      activeCard:
        'bg-gradient-to-br from-amber-500 to-orange-600 border-amber-600 text-white shadow-md shadow-amber-500/20',
      idleCard:
        'bg-amber-50/85 border-amber-200 hover:border-amber-400 hover:bg-amber-100/70 text-amber-950',
      activeIcon: 'bg-white/20 text-white',
      idleIcon: 'bg-amber-200/80 text-amber-800',
      idleSubtitle: 'text-amber-900/75',
    },
    {
      id: 'speaking' as const,
      num: '03.',
      title: 'Luyện nói (20 Unit)',
      subtitle: 'Đọc to & Soi phát âm từng từ',
      icon: Mic,
      activeCard:
        'bg-gradient-to-br from-violet-600 to-purple-700 border-violet-600 text-white shadow-md shadow-violet-600/20',
      idleCard:
        'bg-violet-50/85 border-violet-200 hover:border-violet-400 hover:bg-violet-100/70 text-violet-950',
      activeIcon: 'bg-white/20 text-white',
      idleIcon: 'bg-violet-200/80 text-violet-800',
      idleSubtitle: 'text-violet-900/75',
    },
    {
      id: 'practice' as const,
      num: '04.',
      title: 'Luyện đề Ngữ âm',
      subtitle: `${allPhonicsQuestions.length} câu chuẩn SGK & đề thi`,
      icon: Target,
      activeCard:
        'bg-gradient-to-br from-emerald-600 to-teal-700 border-emerald-600 text-white shadow-md shadow-emerald-600/20',
      idleCard:
        'bg-emerald-50/85 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-100/70 text-emerald-950',
      activeIcon: 'bg-white/20 text-white',
      idleIcon: 'bg-emerald-200/80 text-emerald-800',
      idleSubtitle: 'text-emerald-900/75',
    },
  ];

  const practiceCategoryCards = [
    {
      id: 'all' as const,
      title: 'Tổng hợp tất cả',
      desc: 'Trộn đều phân biệt cặp âm, phát âm khác & trọng âm',
    },
    {
      id: 'odd-sound' as const,
      title: 'Phân biệt âm / Chọn từ khác',
      desc:
        activeGrade === 5
          ? 'So sánh cặp âm, nhịp điệu & phát âm khác Unit 1–20'
          : 'So sánh nguyên âm, phụ âm cuối & cặp âm Unit 1–15',
    },
    {
      id: 'stress-syllable' as const,
      title: 'Trọng âm & Âm tiết',
      desc:
        activeGrade === 5
          ? 'Đếm số nhịp, phân loại & chọn từ nhấn trọng âm khác Unit 1–20 & Review'
          : 'Đếm số nhịp & chọn từ nhấn trọng âm khác Unit 16–20',
    },
    ...(categoryCounts['spelling-phonics'] > 0
      ? [
          {
            id: 'spelling-phonics' as const,
            title: 'Điền chữ cái & Phiên âm IPA',
            desc: 'Điền chữ cái ngữ âm, ghép chữ và đọc phiên âm IPA viết từ',
          },
        ]
      : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 pt-3 sm:pt-4 space-y-4">
      {/* Compact Header — Streamlined so learning content sits immediately above the fold */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:text-[#0284C7] text-xs sm:text-sm font-bold text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trang chủ</span>
          </button>

          <div className="min-w-0">
            <h1 className="font-display font-black text-xl sm:text-2xl text-slate-900 leading-tight truncate">
              Phòng Phonics – Ngữ âm &amp; Trọng âm
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 tabular-nums truncate">
              {activeGrade === 5
                ? `${visiblePairUnits.length} bài đối chiếu âm & ngữ điệu (U1–20) · ${visibleStressUnits.length} bài tách nhịp & trọng âm · ${allPhonicsQuestions.length} câu luyện đề`
                : `${visiblePairUnits.length} cặp âm (U1–15) · ${visibleStressUnits.length} bài trọng âm (U16–20) · ${allPhonicsQuestions.length} câu luyện đề`}
            </p>
          </div>
        </div>

        {isFeatureVisible('interactive-lab') && (
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'interactive-lab' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0284C7] hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4 text-[#0284C7] shrink-0" />
            <span>{activeGrade === 5 ? 'Mô phỏng ngữ cảnh' : 'Mô phỏng ngữ cảnh (8 Unit)'}</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        )}
      </div>

      {/* 4 Distinct Color-Coded Zone Navigation Cards — Uniform Height, High Visual Identity */}
      <div
        role="tablist"
        aria-label="4 phân khu Phòng Phonics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
      >
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                soundService.playClick();
                setActiveTab(tab.id);
              }}
              className={`min-h-[68px] px-3.5 py-3 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                active ? tab.activeCard : tab.idleCard
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  active ? tab.activeIcon : tab.idleIcon
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="font-display font-black text-sm sm:text-base leading-tight whitespace-nowrap truncate">
                  {tab.num} {tab.title}
                </div>
                <div
                  className={`text-xs font-semibold leading-snug line-clamp-1 ${
                    active ? 'text-white/90' : tab.idleSubtitle
                  }`}
                >
                  {tab.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: MINIMAL PAIRS LAB (SKY BLUE) ==================== */}
      {activeTab === 'pairs' && (
        <div className="space-y-4">
          {visiblePairUnits.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-2">
              <div className="font-display font-bold text-lg text-slate-800">
                Chưa có Unit cặp âm nào đang mở cho tài khoản hiện tại.
              </div>
              <p className="text-sm font-semibold text-slate-600">
                Hãy liên hệ giáo viên hoặc chuyển sang mục 04. Luyện đề Ngữ âm.
              </p>
            </div>
          ) : (
            <>
              {/* Compact Unit Picker — Grade 5 uses a dense 5-column card grid so Stage & Word Cards appear immediately above the fold */}
              <div className="rounded-2xl bg-white border border-sky-200 p-3 sm:p-3.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#0369A1]">
                      {activeGrade === 5
                        ? pairSemester === 'hk1'
                          ? 'Chọn Unit đối chiếu · Học kỳ 1 · Trọng âm từ (U1–U10)'
                          : pairSemester === 'hk2'
                            ? 'Chọn Unit đối chiếu · Học kỳ 2 · Nhịp điệu & Ngữ điệu (U11–U20)'
                            : 'Chọn Unit đối chiếu · Cả năm (U1–U20)'
                        : `Chọn Unit luyện cặp âm${
                            pairSemester === 'hk1'
                              ? ' · Học kỳ 1 (U1–U10)'
                              : pairSemester === 'hk2'
                                ? ' · Học kỳ 2 (U11–U15)'
                                : ' · Cả năm (U1–U15)'
                          }`}
                    </div>
                    {activeGrade === 5 && (
                      <span className="hidden md:inline text-xs font-semibold text-slate-500">
                        Lộ trình: 1. Nghe so sánh → 2. Tai thính → 3. Làm đề
                      </span>
                    )}
                  </div>
                  <div className="inline-flex rounded-xl bg-sky-50 border border-sky-200/80 p-0.5 gap-0.5 shrink-0">
                    {(
                      [
                        { id: 'hk1', label: `HK1 (${hk1PairUnits.length})` },
                        { id: 'hk2', label: `HK2 (${hk2PairUnits.length})` },
                        { id: 'all', label: `Tất cả (${visiblePairUnits.length})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setPairSemester(f.id);
                          if (f.id === 'hk1' && hk1PairUnits.length > 0 && !hk1PairUnits.some((u) => u.unitId === selectedPairUnitId)) {
                            setSelectedPairUnitId(hk1PairUnits[0].unitId);
                          } else if (f.id === 'hk2' && hk2PairUnits.length > 0 && !hk2PairUnits.some((u) => u.unitId === selectedPairUnitId)) {
                            setSelectedPairUnitId(hk2PairUnits[0].unitId);
                          }
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                          pairSemester === f.id
                            ? 'bg-[#0284C7] text-white shadow-xs'
                            : 'text-sky-900/75 hover:text-[#0369A1] hover:bg-white/70'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* HK1 Units */}
                {(pairSemester === 'all' || pairSemester === 'hk1') && hk1PairUnits.length > 0 && (
                  <div
                    className={
                      pairSemester === 'all'
                        ? 'rounded-xl bg-sky-50/55 border border-sky-200/70 p-2.5 space-y-2'
                        : ''
                    }
                  >
                    {pairSemester === 'all' && (
                      <div className="text-xs font-extrabold text-[#0369A1]">
                        {activeGrade === 5
                          ? 'Học kỳ 1 · Trọng âm từ 2–3 âm tiết (Unit 1 – Unit 10)'
                          : 'Học kỳ 1 · Unit 1 – Unit 10'}
                      </div>
                    )}
                    {activeGrade === 5 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {hk1PairUnits.map((u) => {
                          const selected = activePairUnit?.unitId === u.unitId;
                          return (
                            <button
                              key={u.unitId}
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setSelectedPairUnitId(u.unitId);
                              }}
                              title={`Unit ${u.unitNumber}: ${u.unitTitle} — ${u.pairTitle}`}
                              className={`min-h-[54px] px-2.5 py-2 rounded-xl border text-left flex flex-col justify-center gap-0.5 transition-all cursor-pointer min-w-0 ${
                                selected
                                  ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                                  : 'bg-sky-50/55 border-sky-200/80 text-slate-800 hover:border-sky-400 hover:bg-sky-100/70'
                              }`}
                            >
                              <div className="flex items-center gap-1 min-w-0 w-full">
                                <span
                                  className={`text-xs font-black shrink-0 tabular-nums ${
                                    selected ? 'text-white' : 'text-[#0369A1]'
                                  }`}
                                >
                                  U{u.unitNumber}
                                </span>
                                <span
                                  className={`text-xs font-bold truncate ${
                                    selected ? 'text-white/95' : 'text-slate-800'
                                  }`}
                                >
                                  · {u.unitTitle}
                                </span>
                              </div>
                              <div
                                className={`text-[11px] font-semibold truncate w-full ${
                                  selected ? 'text-sky-100' : 'text-slate-500'
                                }`}
                              >
                                {u.shortFocusVi || u.pairTitle}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {hk1PairUnits.map((u) => {
                          const selected = activePairUnit?.unitId === u.unitId;
                          return (
                            <button
                              key={u.unitId}
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setSelectedPairUnitId(u.unitId);
                              }}
                              title={`Unit ${u.unitNumber}: ${u.unitTitle}`}
                              className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                                selected
                                  ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                                  : 'bg-sky-50/60 border-sky-200/80 text-slate-800 hover:border-sky-400 hover:bg-sky-100/70'
                              }`}
                            >
                              U{u.unitNumber} · {u.pairTitle}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* HK2 Units */}
                {(pairSemester === 'all' || pairSemester === 'hk2') && hk2PairUnits.length > 0 && (
                  <div
                    className={
                      pairSemester === 'all'
                        ? 'rounded-xl bg-teal-50/55 border border-teal-200/70 p-2.5 space-y-2'
                        : ''
                    }
                  >
                    {pairSemester === 'all' && (
                      <div className="text-xs font-extrabold text-teal-800">
                        {activeGrade === 5
                          ? 'Học kỳ 2 · Nhịp điệu câu & Ngữ điệu ↘ ↗ (Unit 11 – Unit 20)'
                          : 'Học kỳ 2 · Unit 11 – Unit 15'}
                      </div>
                    )}
                    {activeGrade === 5 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                        {hk2PairUnits.map((u) => {
                          const selected = activePairUnit?.unitId === u.unitId;
                          return (
                            <button
                              key={u.unitId}
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setSelectedPairUnitId(u.unitId);
                              }}
                              title={`Unit ${u.unitNumber}: ${u.unitTitle} — ${u.pairTitle}`}
                              className={`min-h-[54px] px-2.5 py-2 rounded-xl border text-left flex flex-col justify-center gap-0.5 transition-all cursor-pointer min-w-0 ${
                                selected
                                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                                  : 'bg-teal-50/55 border-teal-200/80 text-slate-800 hover:border-teal-400 hover:bg-teal-100/70'
                              }`}
                            >
                              <div className="flex items-center gap-1 min-w-0 w-full">
                                <span
                                  className={`text-xs font-black shrink-0 tabular-nums ${
                                    selected ? 'text-white' : 'text-teal-700'
                                  }`}
                                >
                                  U{u.unitNumber}
                                </span>
                                <span
                                  className={`text-xs font-bold truncate ${
                                    selected ? 'text-white/95' : 'text-slate-800'
                                  }`}
                                >
                                  · {u.unitTitle}
                                </span>
                              </div>
                              <div
                                className={`text-[11px] font-semibold truncate w-full ${
                                  selected ? 'text-teal-100' : 'text-slate-500'
                                }`}
                              >
                                {u.shortFocusVi || u.pairTitle}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {hk2PairUnits.map((u) => {
                          const selected = activePairUnit?.unitId === u.unitId;
                          return (
                            <button
                              key={u.unitId}
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setSelectedPairUnitId(u.unitId);
                              }}
                              title={`Unit ${u.unitNumber}: ${u.unitTitle}`}
                              className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                                selected
                                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                                  : 'bg-teal-50/60 border-teal-200/80 text-slate-800 hover:border-teal-400 hover:bg-teal-100/70'
                              }`}
                            >
                              U{u.unitNumber} · {u.pairTitle}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {activePairUnit && (
                <div className="space-y-4">
                  {/* Role-Color-Coded Stage Toolbar + Quick Prev/Next Unit */}
                  {activeGrade === 5 ? (
                    (() => {
                      const activeUnitPhonicsCount = allPhonicsQuestions.filter(
                        (q) => q.unitId === activePairUnit.unitId
                      ).length;
                      const isHk2 = activePairUnit.semester === 'hk2';
                      return (
                        <div
                          className={`rounded-2xl bg-white border-2 px-4 py-3.5 space-y-3 shadow-xs ${
                            isHk2 ? 'border-teal-200/90' : 'border-sky-200/90'
                          }`}
                        >
                          {/* Tier 1: Prev/Next + Complete Unwrapped Pedagogical Title */}
                          <div className="flex items-start gap-3">
                            <div className="inline-flex items-center gap-1 shrink-0 pt-0.5">
                              <button
                                type="button"
                                onClick={() => handleStepPairUnit(-1)}
                                disabled={filteredPairUnits.length <= 1}
                                aria-label="Unit trước"
                                title="Unit trước"
                                className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors ${
                                  isHk2
                                    ? 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-800'
                                    : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-[#0369A1]'
                                }`}
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStepPairUnit(1)}
                                disabled={filteredPairUnits.length <= 1}
                                aria-label="Unit tiếp theo"
                                title="Unit tiếp theo"
                                className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors ${
                                  isHk2
                                    ? 'bg-teal-50 hover:bg-teal-100 border-teal-200 text-teal-800'
                                    : 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-[#0369A1]'
                                }`}
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>

                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div
                                className={`text-xs font-bold flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${
                                  isHk2 ? 'text-teal-700' : 'text-[#0284C7]'
                                }`}
                              >
                                <span>
                                  {isHk2 ? 'Học kỳ 2' : 'Học kỳ 1'} · Unit{' '}
                                  {activePairUnit.unitNumber}: {activePairUnit.unitTitle}
                                </span>
                                {activePairUnit.stageKindVi && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>{activePairUnit.stageKindVi}</span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">SGK Trang {activePairUnit.sgkPage}</span>
                              </div>
                              <h2 className="font-display font-black text-base sm:text-lg text-slate-900 leading-snug">
                                {activePairUnit.pairTitle}
                              </h2>
                            </div>
                          </div>

                          {/* Tier 2: Dedicated Mode Switcher & Practice Quiz Action */}
                          <div
                            className={`flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t ${
                              isHk2 ? 'border-teal-100' : 'border-sky-100'
                            }`}
                          >
                            <div className="text-xs font-semibold text-slate-500">
                              {pairStageMode === 'compare'
                                ? 'Bước 1: Nghe và so sánh sự khác nhau giữa Nhóm A và Nhóm B bên dưới'
                                : 'Bước 2: Bấm loa nghe từ bí mật và chọn đúng Nhóm A hoặc Nhóm B'}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  setPairStageMode('compare');
                                }}
                                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all ${
                                  pairStageMode === 'compare'
                                    ? isHk2
                                      ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                                      : 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                                    : isHk2
                                      ? 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
                                      : 'bg-sky-50 border-sky-200 text-[#0369A1] hover:bg-sky-100'
                                }`}
                              >
                                <Volume2 className="w-4 h-4 shrink-0" />
                                <span>1. Bảng so sánh</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  setPairStageMode('ear');
                                }}
                                className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums transition-all ${
                                  pairStageMode === 'ear'
                                    ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                                    : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                                }`}
                              >
                                <Ear className="w-4 h-4 shrink-0" />
                                <span>
                                  2. Tai thính ({earCorrectCount}/{earQueue.length})
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const unitQs = allPhonicsQuestions.filter(
                                    (q) => q.unitId === activePairUnit.unitId
                                  );
                                  if (unitQs.length > 0) {
                                    launchPhonicsPractice(
                                      unitQs,
                                      `Luyện Ngữ âm & Trọng âm Unit ${activePairUnit.unitNumber}: ${activePairUnit.unitTitle}`
                                    );
                                  } else {
                                    setActiveTab('practice');
                                  }
                                }}
                                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 border border-emerald-300 hover:border-emerald-600 text-xs sm:text-sm font-extrabold text-emerald-800 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums transition-colors"
                              >
                                <BookOpen className="w-4 h-4 shrink-0" />
                                <span>
                                  Làm đề U{activePairUnit.unitNumber}
                                  {activeUnitPhonicsCount > 0 ? ` (${activeUnitPhonicsCount} câu)` : ''}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="rounded-2xl bg-white border-2 border-sky-200/90 px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStepPairUnit(-1)}
                            disabled={filteredPairUnits.length <= 1}
                            aria-label="Unit cặp âm trước"
                            title="Unit trước"
                            className="w-9 h-9 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepPairUnit(1)}
                            disabled={filteredPairUnits.length <= 1}
                            aria-label="Unit cặp âm tiếp theo"
                            title="Unit tiếp theo"
                            className="w-9 h-9 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#0369A1] inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0284C7] truncate">
                            {activePairUnit.semester === 'hk1' ? 'Học kỳ 1' : 'Học kỳ 2'} · Unit{' '}
                            {activePairUnit.unitNumber}: {activePairUnit.unitTitle} · SGK Trang{' '}
                            {activePairUnit.sgkPage}
                          </div>
                          <h2 className="font-display font-black text-lg sm:text-xl text-slate-900 leading-tight truncate">
                            Cặp âm: {activePairUnit.pairTitle}
                          </h2>
                        </div>
                      </div>

                      {/* 3 Distinct Action Roles: Learn (Sky) · Ear Game (Amber) · Practice Quiz (Emerald) */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setPairStageMode('compare');
                          }}
                          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all ${
                            pairStageMode === 'compare'
                              ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                              : 'bg-sky-50 border-sky-200 text-[#0369A1] hover:bg-sky-100'
                          }`}
                        >
                          <Volume2 className="w-4 h-4 shrink-0" />
                          <span>1. Bảng so sánh âm</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setPairStageMode('ear');
                          }}
                          className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap tabular-nums transition-all ${
                            pairStageMode === 'ear'
                              ? 'bg-amber-500 border-amber-600 text-white shadow-xs'
                              : 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                          }`}
                        >
                          <Ear className="w-4 h-4 shrink-0" />
                          <span>
                            2. Tai thính ({earCorrectCount}/{earQueue.length})
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const unitQs = allPhonicsQuestions.filter(
                              (q) => q.unitId === activePairUnit.unitId
                            );
                            if (unitQs.length > 0) {
                              launchPhonicsPractice(
                                unitQs,
                                `Luyện Phonics Unit ${activePairUnit.unitNumber}: ${activePairUnit.unitTitle}`
                              );
                            } else {
                              setActiveTab('practice');
                            }
                          }}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-600 border border-emerald-300 hover:border-emerald-600 text-xs sm:text-sm font-extrabold text-emerald-800 hover:text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                        >
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>Làm đề U{activePairUnit.unitNumber}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SUB-MODE 1: SYMMETRICAL HIGH-CONTRAST TWO-COLUMN COMPARISON */}
                  {pairStageMode === 'compare' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
                        {[
                          {
                            group: activePairUnit.soundA,
                            sideLabel: activeGrade === 5 ? 'Nhóm A' : 'Âm A',
                            sectionBorder: 'border-sky-300',
                            headerBg: 'bg-gradient-to-r from-[#0284C7] to-[#0369A1] text-white',
                            tipBg: 'bg-sky-50 border-sky-200 text-sky-950',
                            tipLabel: 'text-[#0369A1]',
                            cardBg: 'bg-sky-50/30 border-sky-200/80 hover:border-sky-400',
                            hlColor: 'text-[#0284C7] decoration-sky-400',
                            ipaColor: 'text-[#0284C7]',
                            playBtn:
                              'bg-sky-100/90 hover:bg-[#0284C7] border-sky-200 hover:border-[#0284C7] text-[#0369A1] hover:text-white',
                            slowBtn:
                              'bg-white hover:bg-sky-50 border-sky-200 text-sky-900',
                          },
                          {
                            group: activePairUnit.soundB,
                            sideLabel: activeGrade === 5 ? 'Nhóm B' : 'Âm B',
                            sectionBorder: 'border-amber-300',
                            headerBg: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
                            tipBg: 'bg-amber-50 border-amber-200 text-amber-950',
                            tipLabel: 'text-amber-800',
                            cardBg: 'bg-amber-50/30 border-amber-200/80 hover:border-amber-400',
                            hlColor: 'text-amber-700 decoration-amber-500',
                            ipaColor: 'text-amber-700',
                            playBtn:
                              'bg-amber-100/90 hover:bg-amber-600 border-amber-200 hover:border-amber-600 text-amber-900 hover:text-white',
                            slowBtn:
                              'bg-white hover:bg-amber-50 border-amber-200 text-amber-900',
                          },
                        ].map(
                          ({
                            group,
                            sideLabel,
                            sectionBorder,
                            headerBg,
                            tipBg,
                            tipLabel,
                            cardBg,
                            hlColor,
                            ipaColor,
                            playBtn,
                            slowBtn,
                          }) => (
                            <section
                              key={group.id}
                              className={`rounded-3xl bg-white border-2 ${sectionBorder} overflow-hidden shadow-xs flex flex-col`}
                            >
                              {/* Distinct Colored Header Band */}
                              <div className={`px-4 sm:px-5 py-3.5 ${headerBg}`}>
                                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                                  <div className="flex items-baseline gap-2.5 flex-wrap">
                                    <span className="font-display font-black text-2xl sm:text-3xl tracking-tight">
                                      {group.ipa}
                                    </span>
                                    <span className="text-sm font-extrabold text-white/95">
                                      {activeGrade === 5 ? (
                                        group.labelVi
                                      ) : (
                                        <>
                                          Chữ &ldquo;{group.letters}&rdquo; · {group.labelVi}
                                        </>
                                      )}
                                    </span>
                                  </div>
                                  <span className="text-xs font-extrabold text-white/85 whitespace-nowrap tabular-nums">
                                    {sideLabel} · {group.words.length} từ
                                  </span>
                                </div>
                              </div>

                              {/* Dedicated Mouth-Tip / Pronunciation Callout Strip */}
                              <div className={`px-4 sm:px-5 py-2.5 border-b ${tipBg}`}>
                                <p className="text-xs sm:text-sm font-semibold leading-snug">
                                  <strong className={`font-extrabold ${tipLabel}`}>
                                    {activeGrade === 5 ? 'Mẹo đọc:' : 'Khẩu hình:'}
                                  </strong>{' '}
                                  {group.mouthTipVi}
                                </p>
                              </div>

                              {/* Symmetrical Word Cards — 100% Color-Synced to Column */}
                              <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                                {group.words.map((item) => (
                                  <div
                                    key={item.word}
                                    className={`rounded-2xl border p-3 flex flex-col justify-between gap-2.5 transition-colors ${cardBg}`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <VocabIllustration
                                        word={item.imageKey}
                                        className="w-14 h-14 shrink-0"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <div className="font-display font-extrabold text-lg text-slate-900 leading-tight truncate">
                                          {renderHighlightedWord(item.word, item.highlight, hlColor)}
                                        </div>
                                        <div className={`text-xs font-extrabold ${ipaColor}`}>
                                          {item.ipa}
                                        </div>
                                        <div className="text-xs font-semibold text-slate-600 truncate">
                                          {item.meaningVi}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => soundService.speakEnglish(item.word, 1)}
                                        className={`flex-1 min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${playBtn}`}
                                      >
                                        <Volume2 className="w-3.5 h-3.5 shrink-0" />
                                        <span>Nghe 1x</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => soundService.speakEnglish(item.word, 0.72)}
                                        className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors ${slowBtn}`}
                                        title="Nghe phát âm chậm rõ từng âm vị"
                                      >
                                        0.7x
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => soundService.speakEnglish(item.sentence, 0.95)}
                                      title="Bấm để nghe câu ví dụ"
                                      className="w-full text-left text-xs font-semibold text-slate-700 hover:text-emerald-800 hover:border-emerald-300 leading-snug bg-white rounded-xl px-2.5 py-1.5 border border-slate-200/80 transition-colors cursor-pointer flex items-start gap-1.5"
                                    >
                                      <Volume2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                      <span className="line-clamp-2">{item.sentence}</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </section>
                          )
                        )}
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            soundService.playClick();
                            setPairStageMode('ear');
                          }}
                          className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shadow-sm transition-colors max-w-full"
                        >
                          <Ear className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {activeGrade === 5
                              ? `Luyện Tai thính Unit ${activePairUnit.unitNumber} · ${activePairUnit.shortFocusVi || activePairUnit.unitTitle}`
                              : `Luyện Tai thính phân biệt ${activePairUnit.pairTitle}`}
                          </span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* SUB-MODE 2: INTERACTIVE EAR TRAINING MINI-LAB */}
                  {pairStageMode === 'ear' && currentEarItem && (
                    <section className="rounded-3xl bg-white border-2 border-amber-300 overflow-hidden shadow-xs">
                      <div className="px-5 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-white/90">
                            Thử thách Tai thính · Unit {activePairUnit.unitNumber}
                          </div>
                          <h3 className="font-display font-black text-lg sm:text-xl leading-tight">
                            {activeGrade === 5
                              ? 'Nghe mẫu bí mật và chọn đúng nhóm đối chiếu'
                              : 'Nghe từ bí mật và chọn đúng nhóm âm'}
                          </h3>
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-white/95 tabular-nums">
                          Câu {earIndex + 1}/{earQueue.length} · Đúng {earCorrectCount} · Chuỗi{' '}
                          {earStreak}
                        </div>
                      </div>

                      <div className="p-5 sm:p-6 space-y-5">
                        <div className="rounded-2xl bg-amber-50/50 border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => soundService.speakEnglish(currentEarItem.item.word, 0.95)}
                              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
                            >
                              <Volume2 className="w-5 h-5" />
                              <span>Phát âm từ bí mật</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => soundService.speakEnglish(currentEarItem.item.word, 0.72)}
                              className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 font-extrabold text-sm cursor-pointer whitespace-nowrap transition-colors"
                            >
                              Nghe chậm 0.7x
                            </button>
                          </div>

                          <div className="flex items-center gap-3 text-sm font-semibold text-slate-700 text-center sm:text-right">
                            {earPicked === null ? (
                              <span>
                                Từ đang ẩn · Nghe kỹ rồi chọn{' '}
                                <strong className="text-[#0284C7]">
                                  {activeGrade === 5 ? 'Nhóm A' : 'nhóm Âm A'}
                                </strong>{' '}
                                hoặc{' '}
                                <strong className="text-amber-700">
                                  {activeGrade === 5 ? 'Nhóm B' : 'Âm B'}
                                </strong>{' '}
                                bên dưới
                              </span>
                            ) : (
                              <>
                                <VocabIllustration
                                  word={currentEarItem.item.imageKey}
                                  className="w-12 h-12 shrink-0"
                                />
                                <div className="text-left">
                                  <div className="font-display font-black text-lg text-slate-900 leading-tight">
                                    {currentEarItem.item.word}{' '}
                                    <span
                                      className={`text-sm font-extrabold ${
                                        currentEarItem.group === 'A'
                                          ? 'text-[#0284C7]'
                                          : 'text-amber-700'
                                      }`}
                                    >
                                      {currentEarItem.item.ipa}
                                    </span>
                                  </div>
                                  <div className="text-xs font-semibold text-slate-600">
                                    {currentEarItem.item.meaningVi}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {(['A', 'B'] as const).map((groupId) => {
                            const group =
                              groupId === 'A' ? activePairUnit.soundA : activePairUnit.soundB;
                            const isPicked = earPicked === groupId;
                            const isRight = currentEarItem.group === groupId;
                            let style =
                              groupId === 'A'
                                ? 'bg-sky-50/70 border-sky-300 hover:border-[#0284C7] hover:bg-sky-100/80 text-sky-950'
                                : 'bg-amber-50/70 border-amber-300 hover:border-amber-500 hover:bg-amber-100/80 text-amber-950';
                            if (earPicked !== null) {
                              if (isRight) {
                                style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                              } else if (isPicked) {
                                style = 'bg-rose-50 border-rose-400 text-rose-950';
                              } else {
                                style = 'bg-slate-50 border-slate-200 text-slate-400';
                              }
                            }
                            return (
                              <button
                                key={groupId}
                                type="button"
                                disabled={earPicked !== null}
                                onClick={() => handleEarAnswer(groupId)}
                                className={`min-h-[76px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${style}`}
                              >
                                <div>
                                  <div className="text-xs font-extrabold opacity-75">
                                    {activeGrade === 5
                                      ? groupId === 'A'
                                        ? 'Nhóm A'
                                        : 'Nhóm B'
                                      : `Nhóm ${groupId === 'A' ? 'Âm A' : 'Âm B'}`}
                                  </div>
                                  <div className="font-display font-black text-2xl leading-tight">
                                    {group.ipa}{' '}
                                    {activeGrade !== 5 && (
                                      <span className="text-sm font-bold opacity-85">
                                        (&ldquo;{group.letters}&rdquo;)
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-semibold opacity-85">
                                    {group.labelVi}
                                  </div>
                                </div>
                                {earPicked !== null && isRight && (
                                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                                )}
                                {earPicked !== null && isPicked && !isRight && (
                                  <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {earPicked !== null && (
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                            <div
                              className={`text-sm font-bold inline-flex items-center gap-2 ${
                                earPicked === currentEarItem.group
                                  ? 'text-emerald-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {earPicked === currentEarItem.group ? (
                                <>
                                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                                  <span>
                                    Chính xác! &ldquo;{currentEarItem.item.word}&rdquo; có âm{' '}
                                    {currentEarItem.group === 'A'
                                      ? activePairUnit.soundA.ipa
                                      : activePairUnit.soundB.ipa}
                                    .
                                  </span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-5 h-5 shrink-0" />
                                  <span>
                                    Chưa chính xác. &ldquo;{currentEarItem.item.word}&rdquo; thuộc
                                    nhóm{' '}
                                    {currentEarItem.group === 'A'
                                      ? activePairUnit.soundA.ipa
                                      : activePairUnit.soundB.ipa}
                                    .
                                  </span>
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={handleNextEar}
                              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                            >
                              <span>Từ tiếp theo</span>
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 2: SYLLABLE & STRESS STUDIO (AMBER · UNIT 16–20) ==================== */}
      {activeTab === 'stress' && (
        <div className="space-y-4">
          {visibleStressUnits.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <div className="font-display font-bold text-lg text-slate-800">
                {activeGrade === 5
                  ? 'Khu 02 · Trọng âm Lớp 5 (Unit 1–20) hiện chưa mở cho tài khoản Khách.'
                  : 'Khu 02 · Trọng âm (Unit 16–20 · Học kỳ 2) hiện chưa mở cho tài khoản Khách.'}
              </div>
              <p className="text-sm font-semibold text-slate-600">
                Em có thể luyện các cặp âm Học kỳ 1 ở Khu 01 hoặc đăng nhập tài khoản lớp để mở khóa trọn bộ 20 Unit.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('pairs')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] text-white font-extrabold text-sm cursor-pointer"
              >
                Chuyển sang Khu 01 · Cặp âm Học kỳ 1
              </button>
            </div>
          ) : (
            <>
              {/* Unified Compact 5-Column Unit Stress Picker (Grade 4: 1 crisp row U16–U20; Grade 5: 2 rows per semester) */}
              <div className="rounded-2xl bg-white border border-amber-200 p-3 sm:p-3.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-extrabold text-amber-900">
                    Chọn Unit luyện Trọng âm &amp; Âm tiết ·{' '}
                    {hasBothStressSemesters
                      ? stressSemester === 'hk2'
                        ? 'Học kỳ 2 (U11–U20)'
                        : 'Học kỳ 1 (U1–U10)'
                      : 'Học kỳ 2 (U16–U20)'}
                  </div>
                  {hasBothStressSemesters && (
                    <div className="inline-flex rounded-xl bg-amber-50 border border-amber-200 p-0.5 gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setStressSemester('hk1');
                          if (hk1StressUnits[0]) setSelectedStressUnitId(hk1StressUnits[0].unitId);
                        }}
                        className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                          stressSemester === 'hk1'
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'text-amber-900 hover:bg-white/80'
                        }`}
                      >
                        HK1 ({hk1StressUnits.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setStressSemester('hk2');
                          if (hk2StressUnits[0]) setSelectedStressUnitId(hk2StressUnits[0].unitId);
                        }}
                        className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                          stressSemester === 'hk2'
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'text-amber-900 hover:bg-white/80'
                        }`}
                      >
                        HK2 ({hk2StressUnits.length})
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {displayedStressUnits.map((u) => {
                    const selected = activeStressUnit?.unitId === u.unitId;
                    const modeWords = getWordsForStressMode(u.words, stressMode);
                    const unitSolved = countSolvedWordsInStressUnit(u.unitId, modeWords);
                    const isComplete = unitSolved >= modeWords.length && modeWords.length > 0;
                    return (
                      <button
                        key={u.unitId}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedStressUnitId(u.unitId);
                        }}
                        title={`Unit ${u.unitNumber}: ${u.unitTitle} — ${u.focusTitleVi}`}
                        className={`min-h-[54px] px-2.5 py-2 rounded-xl border text-left flex flex-col justify-center gap-0.5 transition-all cursor-pointer min-w-0 ${
                          selected
                            ? 'bg-amber-600 border-amber-600 text-white shadow-xs'
                            : 'bg-amber-50/55 border-amber-200/80 text-slate-800 hover:border-amber-400 hover:bg-amber-100/70'
                        }`}
                      >
                        <div className="flex items-center gap-1 min-w-0 w-full">
                          <span
                            className={`text-xs font-black shrink-0 tabular-nums ${
                              selected ? 'text-white' : 'text-amber-800'
                            }`}
                          >
                            U{u.unitNumber}
                          </span>
                          <span
                            className={`text-xs font-bold truncate ${
                              selected ? 'text-white/95' : 'text-slate-800'
                            }`}
                          >
                            · {u.unitTitle}
                          </span>
                        </div>
                        <div
                          className={`text-[11px] font-semibold truncate w-full tabular-nums ${
                            selected
                              ? 'text-amber-100'
                              : isComplete
                                ? 'text-emerald-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {isComplete
                            ? `✓ Hoàn thành ${modeWords.length}/${modeWords.length} từ`
                            : `${modeWords.length} từ · Đã đúng ${unitSolved}/${modeWords.length}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeStressUnit && currentStressWord && (
                <section className="rounded-3xl bg-white border-2 border-amber-300/90 overflow-hidden shadow-xs">
                  {(() => {
                    const activeUnitPhonicsCount = allPhonicsQuestions.filter(
                      (q) => q.unitId === activeStressUnit.unitId
                    ).length;
                    const activeUnitSolvedCount = countSolvedWordsInStressUnit(
                      activeStressUnit.unitId,
                      activeStressWords
                    );
                    const isHk2 = activeStressUnit.unitNumber >= 11;
                    const maxSyllableLabel = activeGrade === 5 ? 5 : 4;
                    return (
                      <>
                        {/* Unified Two-Tier Stress Stage Header (Grade 4 & Grade 5) */}
                        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-amber-50/90 via-white to-orange-50/70 border-b border-amber-200/80 space-y-3">
                          {/* Tier 1: Prev/Next + Complete Unwrapped Pedagogical Title + Progress */}
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-2.5 min-w-0 flex-1">
                              <div className="inline-flex items-center gap-1 shrink-0 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => handleStepStressUnit(-1)}
                                  disabled={displayedStressUnits.length <= 1}
                                  aria-label="Unit trước"
                                  title="Unit trước"
                                  className="w-9 h-9 rounded-xl border bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors"
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStepStressUnit(1)}
                                  disabled={displayedStressUnits.length <= 1}
                                  aria-label="Unit tiếp theo"
                                  title="Unit tiếp theo"
                                  className="w-9 h-9 rounded-xl border bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-800 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors"
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="text-xs font-bold text-amber-800 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span>
                                    {isHk2 ? 'Học kỳ 2' : 'Học kỳ 1'} · Unit{' '}
                                    {activeStressUnit.unitNumber}: {activeStressUnit.unitTitle}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    SGK Trang {activeStressUnit.sgkPage}
                                  </span>
                                </div>
                                <h2 className="font-display font-black text-base sm:text-lg text-slate-900 leading-snug">
                                  {activeStressUnit.focusTitleVi}
                                </h2>
                              </div>
                            </div>

                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-extrabold text-amber-950 tabular-nums shrink-0">
                              <span>
                                Từ {stressWordIdx + 1}/{activeStressWords.length}
                              </span>
                              <span className="text-amber-300" aria-hidden="true">
                                |
                              </span>
                              <span className="text-emerald-700">
                                Đã đúng {activeUnitSolvedCount}/{activeStressWords.length}
                              </span>
                            </div>
                          </div>

                          {/* Tier 2: Direct Stage Mode Switcher + Anti-Spoiler Tip Toggle + Practice Quiz CTA */}
                          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-amber-200/70">
                            <div className="inline-flex flex-wrap rounded-xl bg-amber-100/70 border border-amber-200 p-1 gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  setStressMode('stress');
                                }}
                                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                                  stressMode === 'stress'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'text-amber-950 hover:bg-white/80'
                                }`}
                              >
                                1. Bấm ô Trọng âm (● ○)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  setStressMode('syllables');
                                }}
                                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                                  stressMode === 'syllables'
                                    ? 'bg-amber-600 text-white shadow-xs'
                                    : 'text-amber-950 hover:bg-white/80'
                                }`}
                              >
                                2. Đếm nhịp Âm tiết (1–{maxSyllableLabel})
                              </button>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  soundService.playClick();
                                  setShowStressRuleTip((v) => !v);
                                }}
                                aria-expanded={showStressRuleTip}
                                className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
                                  showStressRuleTip
                                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                                    : 'bg-white hover:bg-amber-50 border-amber-300 text-amber-900'
                                }`}
                              >
                                <span>
                                  {showStressRuleTip ? 'Ẩn mẹo quy tắc' : 'Xem mẹo quy tắc'}
                                </span>
                                {showStressRuleTip ? (
                                  <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const unitQs = allPhonicsQuestions.filter(
                                    (q) => q.unitId === activeStressUnit.unitId
                                  );
                                  if (unitQs.length > 0) {
                                    launchPhonicsPractice(
                                      unitQs,
                                      `Luyện Trọng âm Unit ${activeStressUnit.unitNumber}: ${activeStressUnit.unitTitle}`
                                    );
                                  } else {
                                    setActiveTab('practice');
                                  }
                                }}
                                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 border border-emerald-600 text-xs sm:text-sm font-extrabold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors shadow-xs"
                              >
                                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                                <span className="tabular-nums">
                                  Làm đề U{activeStressUnit.unitNumber}
                                  {activeUnitPhonicsCount > 0
                                    ? ` (${activeUnitPhonicsCount} câu)`
                                    : ''}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Anti-Spoiler Collapsible Rule Tip Strip */}
                        {showStressRuleTip && (
                          <div className="px-4 sm:px-5 py-2.5 bg-amber-50 border-b border-amber-200/80 text-xs sm:text-sm font-semibold text-amber-950">
                            <strong className="font-extrabold text-amber-800">
                              Mẹo nhận diện:
                            </strong>{' '}
                            {activeStressUnit.ruleTipVi}
                          </div>
                        )}
                      </>
                    );
                  })()}

                  <div className="p-4 sm:p-5 space-y-4">
                    {/* Warm Amber Word Stage */}
                    <div className="rounded-2xl bg-gradient-to-b from-amber-50/70 to-orange-50/30 border-2 border-amber-200/90 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
                        <VocabIllustration
                          word={currentStressWord.imageKey}
                          className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
                        />
                        <div className="text-center sm:text-left space-y-2.5">
                          <div>
                            <div className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
                              {currentStressWord.word}
                            </div>
                            <div className="text-sm font-semibold text-slate-700 mt-0.5">
                              {currentStressWord.meaningVi} · &ldquo;{currentStressWord.sentence}&rdquo;
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <button
                              type="button"
                              onClick={() => soundService.speakEnglish(currentStressWord.word, 0.95)}
                              className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs transition-colors"
                            >
                              <Volume2 className="w-4 h-4 shrink-0" />
                              <span>Nghe chuẩn 1x</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => soundService.speakEnglish(currentStressWord.word, 0.72)}
                              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-colors"
                            >
                              Nghe chậm 0.7x
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                soundService.speakEnglish(currentStressWord.sentence, 0.95)
                              }
                              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-colors"
                            >
                              Nghe trong câu
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Mode 1: Stress Tapper */}
                      {stressMode === 'stress' ? (
                        <div className="space-y-3 text-center pt-3 border-t border-amber-200/70">
                          <div className="text-xs sm:text-sm font-extrabold text-amber-950">
                            Chạm vào khối âm tiết được đọc nhấn mạnh hơn (trọng âm chính):
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-3">
                            {currentStressWord.syllables.map((syl, idx) => {
                              const isPicked = pickedSyllableIdx === idx;
                              const isCorrect = idx === currentStressWord.stressIndex;
                              let btnClass =
                                'bg-white border-amber-300 text-slate-900 hover:border-amber-500 hover:bg-amber-100/70 shadow-xs';
                              if (pickedSyllableIdx !== null) {
                                if (isCorrect) {
                                  btnClass =
                                    'bg-emerald-50 border-emerald-500 text-emerald-900 scale-105 shadow-sm';
                                } else if (isPicked) {
                                  btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                                } else {
                                  btnClass = 'bg-white border-slate-200 text-slate-400';
                                }
                              }
                              return (
                                <button
                                  key={`${syl}-${idx}`}
                                  type="button"
                                  onClick={() => handlePickStressBlock(idx)}
                                  className={`min-w-[104px] min-h-[74px] px-5 py-3 rounded-2xl border-2 font-display font-black text-xl sm:text-2xl transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${btnClass}`}
                                >
                                  <span>{syl}</span>
                                  <span className="text-[11px] font-bold opacity-75">
                                    Âm tiết {idx + 1}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {pickedSyllableIdx !== null && (
                            <div
                              className={`rounded-2xl p-4 max-w-xl mx-auto border text-left space-y-1 ${
                                pickedSyllableIdx === currentStressWord.stressIndex
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                  : 'bg-rose-50 border-rose-300 text-rose-950'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-extrabold text-sm">
                                <span className="inline-flex items-center gap-1.5">
                                  {pickedSyllableIdx === currentStressWord.stressIndex ? (
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                                  )}
                                  {pickedSyllableIdx === currentStressWord.stressIndex
                                    ? 'Chính xác tuyệt đối!'
                                    : `Trọng âm rơi vào âm tiết số ${currentStressWord.stressIndex + 1} ("${currentStressWord.syllables[currentStressWord.stressIndex]}").`}
                                </span>
                                <span className="font-mono text-base tracking-widest">
                                  {formatStressPattern(
                                    currentStressWord.syllables.length,
                                    currentStressWord.stressIndex
                                  )}
                                </span>
                              </div>
                              <div className="text-xs sm:text-sm font-semibold opacity-90">
                                IPA: <strong>{currentStressWord.ipa}</strong> ·{' '}
                                {currentStressWord.tipVi}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Mode 2: Syllable Clapper */
                        <div className="space-y-3 text-center pt-3 border-t border-amber-200/70">
                          <div className="text-xs sm:text-sm font-extrabold text-amber-950">
                            Nghe và đếm xem từ &ldquo;{currentStressWord.word}&rdquo; có bao nhiêu
                            nhịp âm tiết:
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-3">
                            {(activeGrade === 5 || currentStressWord.syllables.length >= 5
                              ? [1, 2, 3, 4, 5]
                              : [1, 2, 3, 4]
                            ).map((num) => {
                              const isPicked = pickedCount === num;
                              const isCorrect = num === currentStressWord.syllables.length;
                              let btnClass =
                                'bg-white border-amber-300 text-slate-900 hover:border-amber-500 hover:bg-amber-100/70 shadow-xs';
                              if (pickedCount !== null) {
                                if (isCorrect) {
                                  btnClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                                } else if (isPicked) {
                                  btnClass = 'bg-rose-50 border-rose-400 text-rose-900';
                                } else {
                                  btnClass = 'bg-white border-slate-200 text-slate-400';
                                }
                              }
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => handlePickSyllableCount(num)}
                                  className={`min-w-[104px] min-h-[60px] px-4 py-2.5 rounded-2xl border-2 font-display font-black text-base sm:text-lg transition-all cursor-pointer tabular-nums ${btnClass}`}
                                >
                                  {num} nhịp
                                </button>
                              );
                            })}
                          </div>

                          {pickedCount !== null && (
                            <div
                              className={`rounded-2xl p-4 max-w-xl mx-auto border text-left space-y-1.5 ${
                                pickedCount === currentStressWord.syllables.length
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                  : 'bg-rose-50 border-rose-300 text-rose-950'
                              }`}
                            >
                              <div className="font-extrabold text-sm inline-flex items-center gap-1.5">
                                {pickedCount === currentStressWord.syllables.length ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                                )}
                                <span>
                                  &ldquo;{currentStressWord.word}&rdquo; có{' '}
                                  <strong>{currentStressWord.syllables.length} âm tiết</strong>:{' '}
                                  {currentStressWord.syllables
                                    .map((s, i) =>
                                      i === currentStressWord.stressIndex ? s.toUpperCase() : s
                                    )
                                    .join(' · ')}{' '}
                                  (
                                  {formatStressPattern(
                                    currentStressWord.syllables.length,
                                    currentStressWord.stressIndex
                                  )}
                                  )
                                </span>
                              </div>
                              <div className="text-xs sm:text-sm font-semibold opacity-90">
                                {currentStressWord.ipa} · {currentStressWord.tipVi}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Word Navigation Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setStressWordIdx(
                            (i) =>
                              (i - 1 + activeStressWords.length) %
                              activeStressWords.length
                          );
                          setPickedSyllableIdx(null);
                          setPickedCount(null);
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-sm font-extrabold text-amber-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Từ trước</span>
                      </button>

                      <div className="flex flex-wrap justify-center gap-1.5">
                        {activeStressWords.map((w, idx) => {
                          const mastered =
                            solvedStressWords.includes(`${activeStressUnit.unitId}:${w.word}`) ||
                            solvedStressWords.includes(
                              `${activeStressUnit.unitId}:count:${w.word}`
                            );
                          return (
                            <button
                              key={w.word}
                              type="button"
                              onClick={() => {
                                soundService.playClick();
                                setStressWordIdx(idx);
                                setPickedSyllableIdx(null);
                                setPickedCount(null);
                              }}
                              className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap ${
                                idx === stressWordIdx
                                  ? 'bg-amber-600 text-white border-amber-600'
                                  : mastered
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                    : 'bg-amber-50/50 text-slate-700 border-amber-200 hover:border-amber-400'
                              }`}
                            >
                              {mastered ? '✓ ' : ''}
                              {w.word}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setStressWordIdx((i) => (i + 1) % activeStressWords.length);
                          setPickedSyllableIdx(null);
                          setPickedCount(null);
                        }}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        <span>Từ tiếp theo</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* High-Visibility Collapsible 4 Golden Rules Strip */}
              <section className="rounded-2xl bg-white border-2 border-amber-300/90 overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setShowGoldenRules((v) => !v);
                  }}
                  aria-expanded={showGoldenRules}
                  className="w-full px-5 py-3.5 bg-amber-100/70 hover:bg-amber-100 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-extrabold text-amber-800">
                      {activeGrade === 5
                        ? 'Bảng ghi nhớ nhanh · Lớp 5 (Tập 1 & Tập 2)'
                        : 'Bảng ghi nhớ nhanh · Học kỳ 2'}
                    </div>
                    <h3 className="font-display font-black text-base sm:text-lg text-amber-950">
                      {activeGoldenRules.length} Quy tắc Trọng âm dễ trúng đề thi Lớp {activeGrade}
                    </h3>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 inline-flex items-center gap-1 text-xs font-extrabold text-amber-900 whitespace-nowrap shrink-0">
                    {showGoldenRules ? (
                      <>
                        <span>Thu gọn</span>
                        <ChevronUp className="w-4 h-4" />
                      </>
                    ) : (
                      <>
                        <span>Mở xem {activeGoldenRules.length} quy tắc</span>
                        <ChevronDown className="w-4 h-4" />
                      </>
                    )}
                  </span>
                </button>

                {showGoldenRules && (
                  <div className="p-4 sm:p-5 border-t border-amber-200 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {activeGoldenRules.map((rule) => (
                      <div
                        key={rule.id}
                        className="rounded-2xl bg-amber-50/50 border border-amber-200 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                            {rule.titleVi}
                          </div>
                          <span className="font-mono text-sm font-black text-amber-700 shrink-0">
                            {rule.pattern}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                          {rule.descriptionVi}
                        </p>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {rule.examples.map((ex) => (
                            <button
                              key={ex}
                              type="button"
                              onClick={() => soundService.speakEnglish(ex.replace(/-/g, ''), 0.9)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 hover:bg-amber-600 hover:text-white text-xs font-extrabold text-amber-900 inline-flex items-center gap-1 cursor-pointer transition-colors"
                              title="Nhấn để nghe phát âm"
                            >
                              <Volume2 className="w-3 h-3 shrink-0" />
                              <span>{ex}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 3: SPEAKING & PRONUNCIATION CHECKER (VIOLET) ==================== */}
      {activeTab === 'speaking' && (
        <div className="space-y-4">
          {!currentSpeakCard ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-semibold text-slate-600">
              Chưa có thẻ luyện nói nào đang mở cho tài khoản hiện tại.
            </div>
          ) : (
            <>
              {/* Compact Unit Jump Strip with Hover Topic Tooltips */}
              <div className="rounded-2xl bg-white border border-violet-300/90 p-3.5 space-y-2.5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs sm:text-sm font-extrabold text-violet-900 tabular-nums">
                    Khu 03 · Chọn Unit luyện nói ({practicedSpeakIds.length}/
                    {visibleSpeakCards.length} câu đã đạt)
                  </div>
                  <div className="inline-flex rounded-xl bg-violet-50 border border-violet-200/80 p-0.5 gap-0.5">
                    {(
                      [
                        { id: 'hk1', label: `HK1 (${hk1SpeakCards.length})` },
                        { id: 'hk2', label: `HK2 (${hk2SpeakCards.length})` },
                        { id: 'all', label: `Tất cả (${visibleSpeakCards.length})` },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSpeakSemester(f.id);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors tabular-nums ${
                          speakSemester === f.id
                            ? 'bg-violet-600 text-white shadow-xs'
                            : 'text-violet-900/75 hover:text-violet-950 hover:bg-white/70'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {(speakSemester === 'all' || speakSemester === 'hk1') &&
                  hk1SpeakCards.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-extrabold text-violet-700 mr-1 whitespace-nowrap">
                        HK1:
                      </span>
                      {hk1SpeakCards.map((card) => {
                        const active = currentSpeakCard.id === card.id;
                        const done = practicedSpeakIds.includes(card.id);
                        const unitNum = getUnitNumFromId(card.unitId);
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => selectSpeakCard(card.id)}
                            title={`${card.unitLabel} · ${card.focusLabel}`}
                            className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                              active
                                ? 'bg-violet-600 border-violet-600 text-white shadow-xs'
                                : done
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-violet-50/60 border-violet-200 text-violet-950 hover:border-violet-400 hover:bg-violet-100/70'
                            }`}
                          >
                            {done ? '✓ ' : ''}U{unitNum}
                          </button>
                        );
                      })}
                    </div>
                  )}

                {(speakSemester === 'all' || speakSemester === 'hk2') &&
                  hk2SpeakCards.length > 0 && (
                    <div
                      className={`flex flex-wrap items-center gap-1.5 ${
                        speakSemester === 'all' ? 'pt-2 border-t border-slate-100' : ''
                      }`}
                    >
                      <span className="text-xs font-extrabold text-teal-700 mr-1 whitespace-nowrap">
                        HK2:
                      </span>
                      {hk2SpeakCards.map((card) => {
                        const active = currentSpeakCard.id === card.id;
                        const done = practicedSpeakIds.includes(card.id);
                        const unitNum = getUnitNumFromId(card.unitId);
                        return (
                          <button
                            key={card.id}
                            type="button"
                            onClick={() => selectSpeakCard(card.id)}
                            title={`${card.unitLabel} · ${card.focusLabel}`}
                            className={`min-h-[36px] px-2.5 py-1 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                              active
                                ? 'bg-violet-600 border-violet-600 text-white shadow-xs'
                                : done
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                  : 'bg-teal-50/60 border-teal-200 text-teal-950 hover:border-violet-400 hover:bg-violet-50'
                            }`}
                          >
                            {done ? '✓ ' : ''}U{unitNum}
                          </button>
                        );
                      })}
                    </div>
                  )}
              </div>

              {/* Active Speaking Stage — Vivid Violet Header + Focal Microphone Anchor */}
              <section className="rounded-3xl bg-white border-2 border-violet-300/90 overflow-hidden shadow-xs">
                <div className="px-5 py-3.5 bg-gradient-to-r from-violet-600 to-purple-700 text-white flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-bold text-white/90 truncate">
                      {currentSpeakCard.unitLabel} · {currentSpeakCard.focusLabel}
                      {currentSpeakCard.ipaHint ? ` · ${currentSpeakCard.ipaHint}` : ''}
                    </div>
                    <h2 className="font-display font-black text-lg sm:text-xl leading-tight">
                      Đọc to &amp; Soi phát âm từng từ
                    </h2>
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-white/95 tabular-nums whitespace-nowrap">
                    Thẻ {currentSpeakIndex + 1}/{filteredSpeakCards.length}
                  </div>
                </div>

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="rounded-2xl bg-gradient-to-b from-violet-50/70 to-purple-50/30 border-2 border-violet-200/90 p-5 sm:p-6 space-y-5 text-center">
                    <div className="text-xs font-bold text-violet-800">
                      Chạm vào bất kỳ từ nào bên dưới để nghe phát âm chậm 0.75x của riêng từ đó.
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {speakTokens.map((token: string, idx: number) => {
                        const cleaned = normalizeWords(token)[0] || '';
                        const isMatched = Boolean(
                          spokenTranscript && cleaned && spokenWordSet.has(cleaned)
                        );
                        const isMissed = Boolean(
                          spokenTranscript && cleaned && !spokenWordSet.has(cleaned)
                        );
                        return (
                          <button
                            key={`${token}-${idx}`}
                            type="button"
                            onClick={() => soundService.speakEnglish(cleaned || token, 0.75)}
                            title="Bấm để nghe phát âm chậm từ này"
                            className={`px-3.5 py-2 rounded-xl font-display font-black text-xl sm:text-2xl transition-all cursor-pointer border-2 ${
                              isMatched
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                                : isMissed
                                  ? 'bg-amber-50 border-amber-500 text-amber-950 underline decoration-dotted decoration-2 underline-offset-4'
                                  : 'bg-white border-violet-200 text-slate-900 hover:border-violet-500 hover:text-violet-800 shadow-xs'
                            }`}
                          >
                            {token}
                          </button>
                        );
                      })}
                    </div>

                    <div className="space-y-1">
                      <div className="text-sm font-bold text-slate-800">
                        Nghĩa: {currentSpeakCard.meaningVi}
                      </div>
                      <div className="text-xs font-semibold text-violet-900/75">
                        Lưu ý phát âm: {currentSpeakCard.tipVi}
                      </div>
                    </div>

                    {/* Clear Visual Hierarchy: Focal Mic CTA + Secondary Listen Controls */}
                    <div className="pt-2 flex flex-col items-center gap-3">
                      <button
                        type="button"
                        onClick={isListeningMic ? stopMic : startMicRecognition}
                        className={`min-h-[52px] px-7 py-3 rounded-2xl font-extrabold text-sm sm:text-base inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap transition-all shadow-md ${
                          isListeningMic
                            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/30'
                            : 'bg-violet-600 hover:bg-violet-700 text-white shadow-violet-600/25'
                        }`}
                      >
                        {isListeningMic ? (
                          <>
                            <MicOff className="w-5 h-5 shrink-0" />
                            <span>Đang nghe giọng đọc... (Bấm dừng)</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-5 h-5 shrink-0" />
                            <span>Bấm để đọc vào Micro</span>
                          </>
                        )}
                      </button>

                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => soundService.speakEnglish(currentSpeakCard.sentenceEn, 1)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-violet-50 border border-violet-300 text-violet-900 font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                        >
                          <Volume2 className="w-4 h-4 text-violet-600 shrink-0" />
                          <span>Nghe mẫu 1x</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            soundService.speakEnglish(currentSpeakCard.sentenceEn, 0.76)
                          }
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-amber-900 font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap transition-colors"
                        >
                          Nghe chậm 0.76x
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Recognition Result */}
                  {spokenTranscript && (
                    <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-extrabold text-slate-700">
                          Hệ thống nghe được:
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-emerald-800 tabular-nums">
                          Khớp {matchedSpeakWords}/{totalSpeakWords} từ (
                          {totalSpeakWords > 0
                            ? Math.round((matchedSpeakWords / totalSpeakWords) * 100)
                            : 0}
                          %)
                        </div>
                      </div>
                      <div className="text-base font-bold text-slate-900">
                        &ldquo;{spokenTranscript}&rdquo;
                      </div>
                      {matchedSpeakWords < totalSpeakWords && (
                        <div className="text-xs font-semibold text-amber-900">
                          Các từ tô màu vàng ở trên chưa khớp rõ — em hãy bấm trực tiếp vào từng từ
                          vàng để nghe chậm rồi đọc lại nhé!
                        </div>
                      )}
                    </div>
                  )}

                  {micUnsupported && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm font-semibold text-amber-950">
                      Trình duyệt hiện tại chưa cấp quyền Micro hoặc chưa hỗ trợ nhận diện giọng
                      nói. Em vẫn có thể bấm <strong>Nghe mẫu 1x / 0.76x</strong> và chạm từng từ
                      để đọc đuổi theo rất hiệu quả!
                    </div>
                  )}

                  {/* Card Navigation */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const prevCard =
                          filteredSpeakCards[
                            (currentSpeakIndex - 1 + filteredSpeakCards.length) %
                              filteredSpeakCards.length
                          ];
                        if (prevCard) selectSpeakCard(prevCard.id);
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-violet-300 bg-white hover:bg-violet-50 text-sm font-extrabold text-violet-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Câu trước</span>
                    </button>
                    <div className="text-xs sm:text-sm font-extrabold text-violet-900 tabular-nums truncate">
                      {currentSpeakCard.unitLabel}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const nextCard =
                          filteredSpeakCards[(currentSpeakIndex + 1) % filteredSpeakCards.length];
                        if (nextCard) selectSpeakCard(nextCard.id);
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      <span>Câu tiếp theo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 4: PHONICS PRACTICE BANK (EMERALD · 2-COLUMN SPLIT) ==================== */}
      {activeTab === 'practice' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
          {/* Left Column (8 cols): Clear Filter Configuration Deck */}
          <section className="lg:col-span-8 rounded-3xl bg-white border-2 border-emerald-200/90 p-5 sm:p-6 shadow-xs space-y-5 flex flex-col justify-between">
            <div className="space-y-5">
              <div className="space-y-1 border-b border-emerald-100 pb-3.5">
                <div className="text-xs font-extrabold text-emerald-700 tabular-nums">
                  Khu 04 · Ngân hàng Ngữ âm &amp; Trọng âm · HK1: {hk1PhonicsCount} câu · HK2:{' '}
                  {hk2PhonicsCount} câu
                </div>
                <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                  Tùy chọn bộ đề luyện tập chuẩn SGK &amp; Đề thi
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Filter 1: Semester */}
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold text-emerald-900 block">
                    1. Chọn Học kỳ
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'Cả năm' },
                        { id: 'hk1', label: 'Học kỳ 1' },
                        { id: 'hk2', label: 'Học kỳ 2' },
                      ] as const
                    ).map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setPracticeSemester(s.id);
                          setPracticeUnitId('all');
                        }}
                        className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                          practiceSemester === s.id
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                            : 'bg-emerald-50/50 border-emerald-200 text-emerald-950 hover:border-emerald-400 hover:bg-emerald-50'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter 2: Specific Unit */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="phonics-unit-select"
                    className="text-xs font-extrabold text-emerald-900 block"
                  >
                    2. Chọn Unit cụ thể
                  </label>
                  <select
                    id="phonics-unit-select"
                    value={practiceUnitId}
                    onChange={(e) => {
                      soundService.playClick();
                      setPracticeUnitId(e.target.value);
                    }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-emerald-300 bg-white text-sm font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                  >
                    <option value="all">Tất cả Unit đang mở</option>
                    {visibleUnitsForFilter.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter 3: Question Category Cards */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-emerald-900">
                  3. Chọn dạng bài tập Ngữ âm
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {practiceCategoryCards.map((cat) => {
                    const count = categoryCounts[cat.id];
                    const selected = practiceCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setPracticeCategory(cat.id);
                        }}
                        className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer space-y-1 ${
                          selected
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-950 shadow-xs'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display font-extrabold text-sm">{cat.title}</span>
                          <span
                            className={`text-xs font-black tabular-nums ${
                              selected ? 'text-emerald-700' : 'text-slate-600'
                            }`}
                          >
                            {count} câu
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-600 leading-snug">
                          {cat.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Right Column (4 cols): Distinct Emerald Launch Summary Panel */}
          <aside className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-5 sm:p-6 shadow-md flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-emerald-100">Bộ đề sẵn sàng</div>
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="font-display font-black text-4xl sm:text-5xl leading-none">
                    {finalPracticeQuestions.length}
                  </span>
                  <span className="text-sm font-bold text-emerald-100">câu phù hợp</span>
                </div>
                <p className="text-xs font-semibold text-emerald-100/90 leading-relaxed pt-1">
                  Hệ thống tự trộn câu hỏi theo bộ lọc, chấm điểm tức thì và lưu lịch sử ôn tập.
                </p>
              </div>

              {/* Session Length Selector */}
              <div className="space-y-1.5 pt-2 border-t border-white/15">
                <div className="text-xs font-extrabold text-emerald-50">
                  4. Số lượng câu mỗi lượt
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { val: 10, label: '10 câu' },
                      { val: 20, label: '20 câu' },
                      { val: 999, label: 'Tất cả' },
                    ] as const
                  ).map((len) => (
                    <button
                      key={len.val}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setPracticeLength(len.val);
                      }}
                      className={`min-h-[40px] px-2 py-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors tabular-nums whitespace-nowrap ${
                        practiceLength === len.val
                          ? 'bg-white border-white text-emerald-800 shadow-xs'
                          : 'bg-white/10 border-white/25 text-white hover:bg-white/20'
                      }`}
                    >
                      {len.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={finalPracticeQuestions.length === 0}
                onClick={() => launchPhonicsPractice()}
                className="w-full min-h-[50px] px-5 py-3 rounded-2xl bg-[#FDE047] hover:bg-[#FACC15] disabled:opacity-50 text-slate-950 font-display font-black text-sm sm:text-base inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm whitespace-nowrap transition-colors"
              >
                <Play className="w-4 h-4 fill-current shrink-0" />
                <span>
                  Bắt đầu luyện{' '}
                  {Math.min(
                    finalPracticeQuestions.length,
                    practiceLength >= 999 ? finalPracticeQuestions.length : practiceLength
                  )}{' '}
                  câu ngay
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundService.playClick();
                  setPracticeSemester('all');
                  setPracticeUnitId('all');
                  setPracticeCategory('all');
                  setPracticeLength(10);
                }}
                className="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>Đặt lại bộ lọc</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
