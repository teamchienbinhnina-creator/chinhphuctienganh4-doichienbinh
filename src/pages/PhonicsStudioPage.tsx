import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Ear,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { AppRoute, QuestionItem } from '../types/curriculum';
import {
  PHONICS_PAIR_UNITS,
  STRESS_GOLDEN_RULES,
  STRESS_SYLLABLE_UNITS,
  filterPhonicsBankQuestions,
  formatStressPattern,
  getAllPhonicsBankQuestions,
  getPhonicsCategoryCounts,
  type PhonicsPracticeCategory,
  type PhonicsWordExample,
} from '../data/phonicsStudioData';
import { SPEAKING_STUDIO_CARDS } from '../data/simulationQuestions';
import { ALL_20_UNITS } from '../data/hk2Units';
import { VocabIllustration } from '../components/VocabIllustration';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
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

/** Highlights the target phoneme letters cleanly inside a word (prefers end match for suffixes like -s/-es/-y/-a/-te/-ke) */
function renderHighlightedWord(
  word: string,
  highlight: string,
  accentClass: string
): React.ReactNode {
  if (!highlight) return word;
  const lowerWord = word.toLowerCase();
  const lowerHl = highlight.toLowerCase();
  // Prefer suffix match when word ends with highlight, otherwise first occurrence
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

export const PhonicsStudioPage: React.FC<PhonicsStudioPageProps> = ({
  initialTab,
  initialUnitId,
  onNavigate,
}) => {
  const { awardBonusOnce } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();

  const visiblePairUnits = useMemo(
    () => PHONICS_PAIR_UNITS.filter((u) => isUnitVisible(u.unitId)),
    [isUnitVisible]
  );
  const visibleStressUnits = useMemo(
    () => STRESS_SYLLABLE_UNITS.filter((u) => isUnitVisible(u.unitId)),
    [isUnitVisible]
  );
  const visibleSpeakCards = useMemo(
    () => SPEAKING_STUDIO_CARDS.filter((c) => isUnitVisible(c.unitId)),
    [isUnitVisible]
  );
  const allPhonicsQuestions = useMemo(() => {
    void overlayVersion;
    return getAllPhonicsBankQuestions(isUnitVisible);
  }, [overlayVersion, isUnitVisible]);

  // Determine smart starting tab from initialUnitId if provided
  const resolvedDefaultTab: PhonicsStudioTab = useMemo(() => {
    if (initialTab) return initialTab;
    if (initialUnitId) {
      const m = /^unit-(\d+)$/.exec(initialUnitId);
      if (m && Number(m[1]) >= 16) return 'stress';
    }
    return 'pairs';
  }, [initialTab, initialUnitId]);

  const [activeTab, setActiveTab] = useState<PhonicsStudioTab>(resolvedDefaultTab);

  // ==================== TAB 1: MINIMAL PAIRS (UNIT 1–15) ====================
  const [pairSemester, setPairSemester] = useState<'all' | 'hk1' | 'hk2'>('all');
  const filteredPairUnits = useMemo(() => {
    if (pairSemester === 'all') return visiblePairUnits;
    return visiblePairUnits.filter((u) => u.semester === pairSemester);
  }, [visiblePairUnits, pairSemester]);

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

  // ==================== TAB 2: SYLLABLE & STRESS STUDIO (UNIT 16–20) ====================
  const [selectedStressUnitId, setSelectedStressUnitId] = useState<string>(() => {
    if (initialUnitId && visibleStressUnits.some((u) => u.unitId === initialUnitId)) {
      return initialUnitId;
    }
    return visibleStressUnits[0]?.unitId || 'unit-16';
  });
  const activeStressUnit = useMemo(
    () =>
      visibleStressUnits.find((u) => u.unitId === selectedStressUnitId) ||
      visibleStressUnits[0],
    [visibleStressUnits, selectedStressUnitId]
  );

  const [stressMode, setStressMode] = useState<'stress' | 'syllables'>('stress');
  const [stressWordIdx, setStressWordIdx] = useState(0);
  const [pickedSyllableIdx, setPickedSyllableIdx] = useState<number | null>(null);
  const [pickedCount, setPickedCount] = useState<number | null>(null);
  const [solvedStressWords, setSolvedStressWords] = useState<string[]>([]);

  useEffect(() => {
    setStressWordIdx(0);
    setPickedSyllableIdx(null);
    setPickedCount(null);
  }, [activeStressUnit?.unitId, stressMode]);

  const currentStressWord =
    activeStressUnit?.words[stressWordIdx] || activeStressUnit?.words[0];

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
  const [speakSemester, setSpeakSemester] = useState<'all' | 'hk1' | 'hk2'>('all');
  const filteredSpeakCards = useMemo(() => {
    if (speakSemester === 'all') return visibleSpeakCards;
    return visibleSpeakCards.filter((card) => {
      const m = /^unit-(\d+)$/.exec(card.unitId);
      const num = m ? Number(m[1]) : 1;
      return speakSemester === 'hk1' ? num <= 10 : num >= 11;
    });
  }, [visibleSpeakCards, speakSemester]);

  const [speakIdx, setSpeakIdx] = useState(0);
  const safeSpeakIdx =
    filteredSpeakCards.length > 0 ? Math.min(speakIdx, filteredSpeakCards.length - 1) : 0;
  const currentSpeakCard = filteredSpeakCards[safeSpeakIdx] || visibleSpeakCards[0];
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
    setSpeakIdx(0);
    setSpokenTranscript('');
    stopMic();
  }, [speakSemester]);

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

  const visibleUnitsForFilter = useMemo(
    () =>
      ALL_20_UNITS.filter((u) => {
        if (!isUnitVisible(u.id)) return false;
        if (practiceSemester === 'hk1') return u.number <= 10;
        if (practiceSemester === 'hk2') return u.number >= 11;
        return true;
      }),
    [isUnitVisible, practiceSemester]
  );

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
      subtitle: `${chosen.length} câu hỏi chuẩn SGK Tiếng Anh 4 Global Success`,
      questionIds: chosen.map((q) => q.id),
      sessionKey: `phonics-studio-${practiceSemester}-${practiceUnitId}-${practiceCategory}`,
      forceRestart: true,
      shuffleQuestions: false,
      returnTo: 'phonics-studio',
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 pt-4 sm:pt-6 space-y-6">
      {/* Compact Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              onNavigate({ page: 'hub' });
            }}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#0284C7] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại Trang chủ
          </button>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-100 text-[#0284C7] flex items-center justify-center shrink-0">
              <AudioWaveform className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-slate-900 leading-tight">
                Phòng Phonics – Ngữ âm &amp; Trọng âm
              </h1>
              <p className="text-sm font-semibold text-slate-600 tabular-nums">
                {visiblePairUnits.length} cặp âm (Unit 1–15) · {visibleStressUnits.length} bài trọng âm (Unit 16–20) · {allPhonicsQuestions.length} câu luyện đề
              </p>
            </div>
          </div>
        </div>

        {/* Contextual shortcut to the 8 Unit Simulations */}
        <button
          type="button"
          onClick={() => {
            soundService.playClick();
            onNavigate({ page: 'interactive-lab' });
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50/60 text-sm font-bold text-slate-700 transition-colors cursor-pointer whitespace-nowrap self-start lg:self-auto"
        >
          <Compass className="w-4 h-4 text-[#0284C7]" />
          <span>8 Mô phỏng ngữ cảnh theo Unit</span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Segmented 4-Tab Navigation */}
      <div
        role="tablist"
        aria-label="Các phân khu Phòng Phonics"
        className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200"
      >
        {(
          [
            { id: 'pairs', label: 'Cặp âm (Unit 1–15)', icon: Ear },
            { id: 'stress', label: 'Âm tiết & Trọng âm (Unit 16–20)', icon: AudioWaveform },
            { id: 'speaking', label: 'Luyện nói & Soi phát âm', icon: Mic },
            { id: 'practice', label: `Luyện đề Ngữ âm (${allPhonicsQuestions.length})`, icon: Target },
          ] as const
        ).map((tab) => {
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
              className={`flex-1 min-w-[160px] min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-white text-[#0284C7] shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== TAB 1: MINIMAL PAIRS LAB ==================== */}
      {activeTab === 'pairs' && (
        <div className="space-y-6">
          {visiblePairUnits.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-2">
              <div className="font-display font-bold text-lg text-slate-800">
                Chưa có Unit cặp âm nào đang mở cho tài khoản hiện tại.
              </div>
              <p className="text-sm font-semibold text-slate-600">
                Hãy liên hệ giáo viên hoặc chuyển sang mục Luyện đề Ngữ âm.
              </p>
            </div>
          ) : (
            <>
              {/* Unit Picker Strip */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-slate-800">
                    Chọn bài học Phonics (SGK Global Success · Unit 1–15)
                  </div>
                  <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
                    {(
                      [
                        { id: 'all', label: 'Tất cả' },
                        { id: 'hk1', label: 'Học kỳ 1 (U1–10)' },
                        { id: 'hk2', label: 'Học kỳ 2 (U11–15)' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setPairSemester(f.id);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap ${
                          pairSemester === f.id
                            ? 'bg-white text-[#0284C7] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {filteredPairUnits.map((u) => {
                    const selected = activePairUnit?.unitId === u.unitId;
                    return (
                      <button
                        key={u.unitId}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedPairUnitId(u.unitId);
                        }}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-sky-50 border-[#0284C7] text-[#0369A1] shadow-xs'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-black whitespace-nowrap">
                          Unit {u.unitNumber} · {u.pairTitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activePairUnit && (
                <>
                  {/* Unit Title Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                    <div>
                      <div className="text-xs font-bold text-[#0284C7]">
                        Unit {activePairUnit.unitNumber}: {activePairUnit.unitTitle} · SGK Trang {activePairUnit.sgkPage}
                      </div>
                      <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                        So sánh cặp âm: {activePairUnit.pairTitle}
                      </h2>
                    </div>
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
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs sm:text-sm font-extrabold text-[#0369A1] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                      Làm bài tập Phonics Unit {activePairUnit.unitNumber}
                    </button>
                  </div>

                  {/* Two-Column Minimal Pairs Comparison Stage */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {[
                      {
                        group: activePairUnit.soundA,
                        headerBg: 'bg-sky-50 border-sky-200',
                        badgeText: 'text-[#0284C7]',
                        hlColor: 'text-[#0284C7] decoration-sky-400',
                        cardHover: 'hover:border-sky-300',
                      },
                      {
                        group: activePairUnit.soundB,
                        headerBg: 'bg-amber-50 border-amber-200',
                        badgeText: 'text-amber-700',
                        hlColor: 'text-amber-700 decoration-amber-400',
                        cardHover: 'hover:border-amber-300',
                      },
                    ].map(({ group, headerBg, badgeText, hlColor, cardHover }) => (
                      <section
                        key={group.id}
                        className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs flex flex-col"
                      >
                        <div className={`p-4 sm:p-5 border-b ${headerBg} space-y-2`}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className={`font-display font-black text-2xl sm:text-3xl ${badgeText}`}>
                                {group.ipa}
                              </span>
                              <span className="text-sm font-extrabold text-slate-800">
                                Chữ &ldquo;{group.letters}&rdquo; · {group.labelVi}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
                            <strong className="text-slate-900">Khẩu hình:</strong> {group.mouthTipVi}
                          </p>
                        </div>

                        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                          {group.words.map((item) => (
                            <div
                              key={item.word}
                              className={`rounded-2xl border border-slate-200 bg-slate-50/50 p-3 flex flex-col justify-between gap-2.5 transition-colors ${cardHover}`}
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center p-1">
                                  <VocabIllustration
                                    word={item.imageKey || item.word}
                                    className="w-full h-full object-contain"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-display font-extrabold text-lg text-slate-900 leading-tight truncate">
                                    {renderHighlightedWord(item.word, item.highlight, hlColor)}
                                  </div>
                                  <div className="text-xs font-bold text-[#0284C7]">{item.ipa}</div>
                                  <div className="text-xs font-semibold text-slate-600 truncate">
                                    {item.meaningVi}
                                  </div>
                                </div>
                              </div>

                              <div className="text-xs font-semibold text-slate-600 leading-snug bg-white rounded-xl px-2.5 py-1.5 border border-slate-100">
                                {item.sentence}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => soundService.speakEnglish(item.word, 1)}
                                  className="flex-1 min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-200 text-xs font-extrabold text-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                                >
                                  <Volume2 className="w-3.5 h-3.5 text-[#0284C7]" />
                                  Nghe từ
                                </button>
                                <button
                                  type="button"
                                  onClick={() => soundService.speakEnglish(item.word, 0.72)}
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors"
                                  title="Nghe phát âm chậm rõ từng âm vị"
                                >
                                  0.7x
                                </button>
                                <button
                                  type="button"
                                  onClick={() => soundService.speakEnglish(item.sentence, 0.95)}
                                  className="min-h-[36px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 text-xs font-bold text-emerald-700 inline-flex items-center justify-center cursor-pointer whitespace-nowrap transition-colors"
                                  title="Nghe cả câu ví dụ"
                                >
                                  Câu
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>

                  {/* Interactive Ear Training Mini-Lab */}
                  {currentEarItem && (
                    <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="text-xs font-extrabold text-[#0284C7]">
                            THỬ THÁCH TAI THÍNH · UNIT {activePairUnit.unitNumber}
                          </div>
                          <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
                            Nghe bí mật và đoán đúng nhóm âm
                          </h3>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                          Câu {earIndex + 1}/{earQueue.length} · Đúng {earCorrectCount} · Chuỗi {earStreak}
                        </div>
                      </div>

                      <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => soundService.speakEnglish(currentEarItem.item.word, 0.95)}
                            className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer shadow-xs whitespace-nowrap transition-colors"
                          >
                            <Volume2 className="w-5 h-5" />
                            Phát âm từ bí mật
                          </button>
                          <button
                            type="button"
                            onClick={() => soundService.speakEnglish(currentEarItem.item.word, 0.72)}
                            className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-sm cursor-pointer whitespace-nowrap transition-colors"
                          >
                            Nghe chậm 0.7x
                          </button>
                        </div>

                        <div className="text-sm font-semibold text-slate-600 text-center sm:text-right">
                          {earPicked === null ? (
                            <span>Từ đang được ẩn · Hãy nghe kỹ rồi chọn 1 trong 2 nhóm âm bên dưới</span>
                          ) : (
                            <span className="font-display font-black text-lg text-slate-900">
                              {currentEarItem.item.word}{' '}
                              <span className="text-sm font-bold text-[#0284C7]">
                                {currentEarItem.item.ipa}
                              </span>{' '}
                              <span className="text-sm font-semibold text-slate-600">
                                ({currentEarItem.item.meaningVi})
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(['A', 'B'] as const).map((groupId) => {
                          const group =
                            groupId === 'A' ? activePairUnit.soundA : activePairUnit.soundB;
                          const isPicked = earPicked === groupId;
                          const isRight = currentEarItem.group === groupId;
                          let style =
                            'bg-white border-slate-200 hover:border-sky-400 hover:bg-sky-50/50 text-slate-900';
                          if (earPicked !== null) {
                            if (isRight) {
                              style = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                            } else if (isPicked) {
                              style = 'bg-rose-50 border-rose-400 text-rose-900';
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
                              className={`min-h-[64px] p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${style}`}
                            >
                              <div>
                                <div className="font-display font-black text-xl">
                                  {group.ipa}{' '}
                                  <span className="text-sm font-bold opacity-80">
                                    (&ldquo;{group.letters}&rdquo;)
                                  </span>
                                </div>
                                <div className="text-xs font-semibold opacity-80">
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
                                  Chưa chính xác. &ldquo;{currentEarItem.item.word}&rdquo; thuộc nhóm{' '}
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
                            Từ tiếp theo
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </section>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 2: SYLLABLE & STRESS STUDIO (UNIT 16–20) ==================== */}
      {activeTab === 'stress' && (
        <div className="space-y-6">
          {visibleStressUnits.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center space-y-3">
              <div className="font-display font-bold text-lg text-slate-800">
                Khu vực Trọng âm (Unit 16–20 · Học kỳ 2) hiện chưa mở cho tài khoản Khách.
              </div>
              <p className="text-sm font-semibold text-slate-600">
                Em có thể luyện các cặp âm Học kỳ 1 ở thẻ Cặp âm hoặc đăng nhập tài khoản lớp để mở khóa trọn bộ 20 Unit.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('pairs')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] text-white font-extrabold text-sm cursor-pointer"
              >
                Chuyển sang Cặp âm Học kỳ 1
              </button>
            </div>
          ) : (
            <>
              {/* Unit 16–20 Picker + Interactive Mode Toggle */}
              <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {visibleStressUnits.map((u) => {
                    const selected = activeStressUnit?.unitId === u.unitId;
                    return (
                      <button
                        key={u.unitId}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setSelectedStressUnitId(u.unitId);
                        }}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                          selected
                            ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-300'
                        }`}
                      >
                        Unit {u.unitNumber}: {u.unitTitle}
                      </button>
                    );
                  })}
                </div>

                <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1 self-start lg:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setStressMode('stress');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                      stressMode === 'stress'
                        ? 'bg-white text-[#0284C7] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Bấm ô Trọng âm (● ○)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundService.playClick();
                      setStressMode('syllables');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                      stressMode === 'syllables'
                        ? 'bg-white text-[#0284C7] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Đếm nhịp Âm tiết (1–4)
                  </button>
                </div>
              </div>

              {activeStressUnit && currentStressWord && (
                <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold text-amber-700">
                        Unit {activeStressUnit.unitNumber}: {activeStressUnit.unitTitle} · SGK Trang {activeStressUnit.sgkPage}
                      </div>
                      <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                        {activeStressUnit.focusTitleVi}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-slate-600 max-w-3xl">
                        {activeStressUnit.ruleTipVi}
                      </p>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums shrink-0">
                      Từ {stressWordIdx + 1}/{activeStressUnit.words.length}
                    </div>
                  </div>

                  {/* Active Word Stage */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-5 text-center">
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(currentStressWord.word, 0.95)}
                        className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                      >
                        <Volume2 className="w-5 h-5" />
                        Nghe chuẩn 1x
                      </button>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(currentStressWord.word, 0.72)}
                        className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold text-sm cursor-pointer whitespace-nowrap transition-colors"
                      >
                        Nghe chậm 0.7x
                      </button>
                      <button
                        type="button"
                        onClick={() => soundService.speakEnglish(currentStressWord.sentence, 0.95)}
                        className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-emerald-50 border border-slate-300 text-emerald-700 font-bold text-sm cursor-pointer whitespace-nowrap transition-colors"
                      >
                        Nghe trong câu
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
                        {currentStressWord.word}
                      </div>
                      <div className="text-sm font-semibold text-slate-600">
                        {currentStressWord.meaningVi} · &ldquo;{currentStressWord.sentence}&rdquo;
                      </div>
                    </div>

                    {/* Interactive Controls: Mode 1 = Stress Tapper */}
                    {stressMode === 'stress' ? (
                      <div className="space-y-3">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-700">
                          Chạm vào khối âm tiết được ĐỌC NHẤN MẠNH HƠN (trọng âm chính):
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          {currentStressWord.syllables.map((syl, idx) => {
                            const isPicked = pickedSyllableIdx === idx;
                            const isCorrect = idx === currentStressWord.stressIndex;
                            let btnClass =
                              'bg-white border-slate-300 text-slate-900 hover:border-[#0284C7] hover:bg-sky-50';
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
                                className={`min-w-[96px] min-h-[68px] px-5 py-3 rounded-2xl border-2 font-display font-black text-xl sm:text-2xl transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${btnClass}`}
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
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-rose-50 border-rose-200 text-rose-900'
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
                              IPA: <strong>{currentStressWord.ipa}</strong> · {currentStressWord.tipVi}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Mode 2 = Syllable Clapper */
                      <div className="space-y-3">
                        <div className="text-xs sm:text-sm font-extrabold text-slate-700">
                          Nghe và đếm xem từ &ldquo;{currentStressWord.word}&rdquo; có bao nhiêu nhịp âm tiết:
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          {[1, 2, 3, 4].map((num) => {
                            const isPicked = pickedCount === num;
                            const isCorrect = num === currentStressWord.syllables.length;
                            let btnClass =
                              'bg-white border-slate-300 text-slate-900 hover:border-[#0284C7] hover:bg-sky-50';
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
                                className={`min-w-[100px] min-h-[56px] px-4 py-2.5 rounded-2xl border-2 font-display font-black text-base sm:text-lg transition-all cursor-pointer tabular-nums ${btnClass}`}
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
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-rose-50 border-rose-200 text-rose-900'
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
                                ({formatStressPattern(
                                  currentStressWord.syllables.length,
                                  currentStressWord.stressIndex
                                )})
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
                          (i) => (i - 1 + activeStressUnit.words.length) % activeStressUnit.words.length
                        );
                        setPickedSyllableIdx(null);
                        setPickedCount(null);
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Từ trước
                    </button>

                    <div className="flex flex-wrap justify-center gap-1.5">
                      {activeStressUnit.words.map((w, idx) => {
                        const mastered =
                          solvedStressWords.includes(`${activeStressUnit.unitId}:${w.word}`) ||
                          solvedStressWords.includes(`${activeStressUnit.unitId}:count:${w.word}`);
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
                            className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
                              idx === stressWordIdx
                                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                                : mastered
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-sky-300'
                            }`}
                          >
                            {w.word}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setStressWordIdx((i) => (i + 1) % activeStressUnit.words.length);
                        setPickedSyllableIdx(null);
                        setPickedCount(null);
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      Từ tiếp theo
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </section>
              )}

              {/* 4 Golden Rules of Grade 4 Word Stress */}
              <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-[#0284C7]">
                    BẢNG GHI NHỚ NHANH · HỌC KỲ 2
                  </div>
                  <h3 className="font-display font-black text-lg sm:text-xl text-slate-900">
                    4 Quy tắc Trọng âm dễ trúng đề thi Lớp 4
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {STRESS_GOLDEN_RULES.map((rule) => (
                    <div
                      key={rule.id}
                      className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2"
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
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-sky-300 text-xs font-extrabold text-[#0369A1] inline-flex items-center gap-1 cursor-pointer"
                            title="Nhấn để nghe phát âm"
                          >
                            <Volume2 className="w-3 h-3" />
                            {ex}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* ==================== TAB 3: SPEAKING & PRONUNCIATION CHECKER ==================== */}
      {activeTab === 'speaking' && (
        <div className="space-y-5">
          {!currentSpeakCard ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-8 text-center text-sm font-semibold text-slate-600">
              Chưa có thẻ luyện nói nào đang mở cho tài khoản hiện tại.
            </div>
          ) : (
            <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-5">
              {/* Filter & Progress Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-0.5">
                  <div className="text-xs font-extrabold text-[#0284C7]">
                    {currentSpeakCard.unitLabel} · Đã luyện chuẩn {practicedSpeakIds.length}/{visibleSpeakCards.length} câu
                  </div>
                  <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                    Đọc to &amp; Soi phát âm từng từ
                  </h2>
                </div>

                <div className="inline-flex rounded-xl bg-slate-100 p-1 gap-1">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${visibleSpeakCards.length})` },
                      { id: 'hk1', label: 'HK1 (U1–10)' },
                      { id: 'hk2', label: 'HK2 (U11–20)' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        soundService.playClick();
                        setSpeakSemester(f.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors ${
                        speakSemester === f.id
                          ? 'bg-white text-[#0284C7] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Sentence with Interactive Word Tokens */}
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-4 text-center">
                <div className="text-xs font-bold text-slate-500">
                  Mẹo: Bấm vào BẤT KỲ TỪ NÀO trong câu dưới đây để nghe phát âm chậm 0.75x của riêng từ đó.
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {speakTokens.map((token, idx) => {
                    const cleaned = normalizeWords(token)[0] || '';
                    const isMatched = Boolean(spokenTranscript && cleaned && spokenWordSet.has(cleaned));
                    const isMissed = Boolean(spokenTranscript && cleaned && !spokenWordSet.has(cleaned));
                    return (
                      <button
                        key={`${token}-${idx}`}
                        type="button"
                        onClick={() => soundService.speakEnglish(cleaned || token, 0.75)}
                        title="Bấm để nghe phát âm chậm từ này"
                        className={`px-2.5 py-1.5 rounded-xl font-display font-black text-xl sm:text-2xl transition-all cursor-pointer border ${
                          isMatched
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : isMissed
                            ? 'bg-amber-50 border-amber-300 text-amber-900 underline decoration-dotted decoration-2 underline-offset-4'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-sky-300 hover:text-[#0284C7]'
                        }`}
                      >
                        {token}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#0284C7]">
                    {currentSpeakCard.focusLabel}
                    {currentSpeakCard.ipaHint ? ` · ${currentSpeakCard.ipaHint}` : ''}
                  </div>
                  <div className="text-sm font-semibold text-slate-600">
                    Nghĩa: {currentSpeakCard.meaningVi}
                  </div>
                  <div className="text-xs font-semibold text-slate-500">
                    Lưu ý phát âm: {currentSpeakCard.tipVi}
                  </div>
                </div>

                {/* Audio + Mic Controls */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(currentSpeakCard.sentenceEn, 1)}
                    className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <Volume2 className="w-4 h-4 text-[#0284C7]" />
                    Nghe mẫu 1x
                  </button>
                  <button
                    type="button"
                    onClick={() => soundService.speakEnglish(currentSpeakCard.sentenceEn, 0.76)}
                    className="min-h-[46px] px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 border border-slate-300 text-slate-800 font-bold text-sm cursor-pointer whitespace-nowrap transition-colors"
                  >
                    Nghe chậm 0.76x
                  </button>
                  <button
                    type="button"
                    onClick={isListeningMic ? stopMic : startMicRecognition}
                    className={`min-h-[46px] px-5 py-2.5 rounded-2xl font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors shadow-xs ${
                      isListeningMic
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                    }`}
                  >
                    {isListeningMic ? (
                      <>
                        <MicOff className="w-4 h-4" />
                        Đang nghe... (Bấm dừng)
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4" />
                        Bấm để đọc vào Micro
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Recognition Result */}
              {spokenTranscript && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-500">
                      HỆ THỐNG NGHE ĐƯỢC:
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-emerald-700 tabular-nums">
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
                    <div className="text-xs font-semibold text-amber-800">
                      Các từ tô màu vàng ở trên chưa khớp rõ — em hãy bấm trực tiếp vào từng từ vàng để nghe chậm rồi đọc lại nhé!
                    </div>
                  )}
                </div>
              )}

              {micUnsupported && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs sm:text-sm font-semibold text-amber-900">
                  Trình duyệt hiện tại chưa cấp quyền Micro hoặc chưa hỗ trợ nhận diện giọng nói Web Speech. Em vẫn có thể bấm <strong>Nghe mẫu 1x / 0.76x</strong> và chạm từng từ để đọc đuổi theo (Shadowing) rất hiệu quả!
                </div>
              )}

              {/* Card Navigation */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    stopMic();
                    setSpokenTranscript('');
                    setSpeakIdx(
                      (i) => (i - 1 + filteredSpeakCards.length) % filteredSpeakCards.length
                    );
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Câu trước
                </button>
                <div className="text-xs sm:text-sm font-bold text-slate-600 tabular-nums">
                  Thẻ {safeSpeakIdx + 1} / {filteredSpeakCards.length}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    stopMic();
                    setSpokenTranscript('');
                    setSpeakIdx((i) => (i + 1) % filteredSpeakCards.length);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Câu tiếp theo
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ==================== TAB 4: PHONICS PRACTICE BANK ==================== */}
      {activeTab === 'practice' && (
        <section className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-7 shadow-xs space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#0284C7]">
                NGÂN HÀNG CÂU HỎI NGỮ ÂM &amp; TRỌNG ÂM TOÀN CHƯƠNG TRÌNH
              </div>
              <h2 className="font-display font-black text-xl sm:text-2xl text-slate-900">
                Chọn bộ đề luyện tập chuẩn SGK &amp; Đề thi
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Lọc theo học kỳ, Unit hoặc dạng bài (Phát âm khác, Trọng âm – Âm tiết, Điền chữ cái) để luyện nhanh ngay trên máy.
              </p>
            </div>
            <div className="text-right tabular-nums">
              <div className="font-display font-black text-3xl text-[#0284C7]">
                {finalPracticeQuestions.length}
              </div>
              <div className="text-xs font-bold text-slate-500">câu phù hợp</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Filter 1: Semester */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700 block">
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
                    className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors ${
                      practiceSemester === s.id
                        ? 'bg-sky-50 border-[#0284C7] text-[#0369A1]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter 2: Specific Unit */}
            <div className="space-y-1.5">
              <label htmlFor="phonics-unit-select" className="text-xs font-extrabold text-slate-700 block">
                2. Chọn Unit cụ thể
              </label>
              <select
                id="phonics-unit-select"
                value={practiceUnitId}
                onChange={(e) => {
                  soundService.playClick();
                  setPracticeUnitId(e.target.value);
                }}
                className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-800 focus:outline-none focus:border-[#0284C7]"
              >
                <option value="all">Tất cả Unit đang mở</option>
                {visibleUnitsForFilter.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.number}: {u.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter 3: Session Length */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-700 block">
                3. Số lượng câu mỗi lượt
              </label>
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
                    className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-extrabold cursor-pointer transition-colors tabular-nums ${
                      practiceLength === len.val
                        ? 'bg-sky-50 border-[#0284C7] text-[#0369A1]'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-sky-300'
                    }`}
                  >
                    {len.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Filter 4: Question Category Cards */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-700">4. Dạng bài tập Ngữ âm</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  {
                    id: 'all',
                    title: 'Tổng hợp tất cả',
                    desc: 'Trộn đều phân biệt cặp âm, phát âm khác & trọng âm',
                  },
                  {
                    id: 'odd-sound',
                    title: 'Phân biệt âm / Chọn từ khác',
                    desc: 'So sánh nguyên âm, phụ âm cuối & cặp âm Unit 1–15',
                  },
                  {
                    id: 'stress-syllable',
                    title: 'Trọng âm & Âm tiết',
                    desc: 'Đếm số nhịp & chọn từ nhấn trọng âm khác Unit 16–20',
                  },
                ] as const
              ).map((cat) => {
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
                        ? 'bg-sky-50 border-[#0284C7] text-slate-900'
                        : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:border-sky-300 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-sm">{cat.title}</span>
                      <span className="text-xs font-black text-[#0284C7] tabular-nums">
                        {count}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 leading-snug">{cat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Launch Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setPracticeSemester('all');
                setPracticeUnitId('all');
                setPracticeCategory('all');
                setPracticeLength(10);
              }}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-bold text-slate-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt lại bộ lọc
            </button>

            <button
              type="button"
              disabled={finalPracticeQuestions.length === 0}
              onClick={() => launchPhonicsPractice()}
              className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white font-extrabold text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                Bắt đầu luyện{' '}
                {Math.min(
                  finalPracticeQuestions.length,
                  practiceLength >= 999 ? finalPracticeQuestions.length : practiceLength
                )}{' '}
                câu ngay
              </span>
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
