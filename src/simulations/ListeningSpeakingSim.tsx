import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import { SPEAKING_STUDIO_CARDS } from '../data/simulationQuestions';
import { ALL_20_UNITS } from '../data/hk2Units';
import { gradeQuestion } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';

// Minimal local type for browser Web Speech Recognition API (100% on-device / browser native)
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

export const ListeningSpeakingSim: React.FC = () => {
  const { recordQuestionResult, awardBonusOnce } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();
  const [studioTab, setStudioTab] = useState<'listening' | 'speaking'>('listening');

  // ==================== TAB 1: LISTENING BOOTH ====================
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const listeningPool = useMemo(() => {
    void overlayVersion;
    const all = getLiveApprovedExtendedQuestions().filter(
      (q) =>
        isUnitVisible(q.unitId) &&
        (q.questionType === 'ListeningChoice' || q.questionType === 'ListeningDictation')
    );
    return unitFilter === 'all' ? all : all.filter((q) => q.unitId === unitFilter);
  }, [unitFilter, overlayVersion, isUnitVisible]);

  const [listenIdx, setListenIdx] = useState(0);
  const currentListenQ = listeningPool[listenIdx] || listeningPool[0];
  const [listenChoice, setListenChoice] = useState<string>('');
  const [listenDictation, setListenDictation] = useState<string>('');
  const [listenFeedback, setListenFeedback] = useState<{
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
  } | null>(null);
  const [solvedListenIds, setSolvedListenIds] = useState<string[]>([]);

  useEffect(() => {
    setListenIdx(0);
    setListenChoice('');
    setListenDictation('');
    setListenFeedback(null);
  }, [unitFilter]);

  const goToListen = (nextIdx: number) => {
    if (listeningPool.length === 0) return;
    const wrapped = (nextIdx + listeningPool.length) % listeningPool.length;
    setListenIdx(wrapped);
    setListenChoice('');
    setListenDictation('');
    setListenFeedback(null);
    soundService.playClick();
  };

  const handleCheckListen = () => {
    if (!currentListenQ) return;
    const rawAns = currentListenQ.questionType === 'ListeningChoice' ? listenChoice : listenDictation;
    const res = gradeQuestion(currentListenQ, rawAns);

    setListenFeedback({
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
    });

    recordQuestionResult({
      question: currentListenQ,
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
      sessionKey: 'sim-listening-studio',
    });

    if (res.isCorrect) {
      soundService.playCorrect();
      setSolvedListenIds((prev) => (prev.includes(currentListenQ.id) ? prev : [...prev, currentListenQ.id]));
    } else {
      soundService.playWrong();
    }
  };

  // Keyboard 1-4 / A-D for ListeningChoice, R to replay audio, Enter to check or advance
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (studioTab !== 'listening' || !currentListenQ || e.metaKey || e.ctrlKey || e.altKey) return;
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement;

      if (e.key === 'Enter' && listenFeedback?.isCorrect) {
        e.preventDefault();
        goToListen(listenIdx + 1);
        return;
      }

      if (isInput) return;

      const key = e.key.toLowerCase();
      if (key === 'r' && currentListenQ.audioScript) {
        e.preventDefault();
        soundService.speakEnglish(currentListenQ.audioScript, 1);
        return;
      }

      if (currentListenQ.questionType === 'ListeningChoice') {
        const opts = currentListenQ.options || [];
        let pickedOpt = opts.find((o) => o.id.toLowerCase() === key);
        if (!pickedOpt && /^[1-4]$/.test(e.key)) {
          pickedOpt = opts[Number(e.key) - 1];
        }
        if (pickedOpt) {
          e.preventDefault();
          soundService.playClick();
          setListenChoice(pickedOpt.id);
          if (listenFeedback && !listenFeedback.isCorrect) setListenFeedback(null);
        } else if (e.key === 'Enter' && listenChoice) {
          e.preventDefault();
          handleCheckListen();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ==================== TAB 2: SPEAKING & PHONICS STUDIO ====================
  const visibleSpeakCards = useMemo(
    () => SPEAKING_STUDIO_CARDS.filter((card) => isUnitVisible(card.unitId)),
    [isUnitVisible]
  );
  const [speakIdx, setSpeakIdx] = useState(0);
  const safeSpeakIdx = visibleSpeakCards.length > 0 ? Math.min(speakIdx, visibleSpeakCards.length - 1) : 0;
  const currentSpeakCard = visibleSpeakCards[safeSpeakIdx] || SPEAKING_STUDIO_CARDS[0];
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

  const startMicRecognition = () => {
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

      // Compute word overlap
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
          `sim-speak-${currentSpeakCard.id}`,
          10,
          5,
          `Luyện nói ${currentSpeakCard.unitLabel}!`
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
  const targetTokens = currentSpeakCard.sentenceEn.split(' ');
  const matchedWordCount = useMemo(() => {
    if (!spokenTranscript) return 0;
    const tWords = normalizeWords(currentSpeakCard.sentenceEn);
    return tWords.filter((w) => spokenWordSet.has(w)).length;
  }, [currentSpeakCard.sentenceEn, spokenTranscript, spokenWordSet]);
  const totalTargetWords = normalizeWords(currentSpeakCard.sentenceEn).length;
  const matchPercent =
    spokenTranscript && totalTargetWords > 0
      ? Math.round((matchedWordCount / totalTargetWords) * 100)
      : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#7C3AED]">
            LISTENING & SPEAKING STUDIO · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Rèn phản xạ nghe hiểu / chép chính tả (không lộ lời thoại trước khi chấm) và luyện phát âm chuẩn theo câu mẫu Unit 1–20 ngay trên trình duyệt.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              stopMic();
              setStudioTab('listening');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              studioTab === 'listening' ? 'bg-[#7C3AED] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            Phòng Luyện Nghe ({listeningPool.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setStudioTab('speaking');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              studioTab === 'speaking' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            Phòng Luyện Nói ({visibleSpeakCards.length})
          </button>
        </div>
      </div>

      {/* TAB 1: LISTENING BOOTH */}
      {studioTab === 'listening' && currentListenQ && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-500 tabular-nums">
              Bài nghe {listenIdx + 1} / {listeningPool.length} · Đã làm đúng {solvedListenIds.length} bài ·{' '}
              {currentListenQ.questionType === 'ListeningChoice' ? 'Nghe chọn đáp án' : 'Nghe chép chính tả'}
            </div>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
              aria-label="Lọc bài nghe theo Unit"
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 text-xs font-extrabold text-slate-700 bg-white"
            >
              <option value="all">Tất cả Unit & Review</option>
              {ALL_20_UNITS.filter((u) => isUnitVisible(u.id)).map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.number}: {u.title}
                </option>
              ))}
              {isUnitVisible('review') && <option value="review">Review 1 & 2</option>}
            </select>
          </div>

          {/* Audio Player Deck — NEVER shows audioScript before checking */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-50 via-white to-sky-50 border-2 border-purple-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-[#7C3AED]">{currentListenQ.instruction}</div>
                <div className="text-xl font-display font-extrabold text-slate-900 mt-1">
                  {currentListenQ.questionText}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    currentListenQ.audioScript && soundService.speakEnglish(currentListenQ.audioScript, 1)
                  }
                  className="btn-3d btn-3d-purple px-5 py-2.5 text-sm whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe chuẩn (1x)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    currentListenQ.audioScript && soundService.speakEnglish(currentListenQ.audioScript, 0.78)
                  }
                  className="btn-3d btn-3d-sky px-4 py-2.5 text-sm whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe chậm (0.78x)
                </button>
              </div>
            </div>

            {currentListenQ.questionType === 'ListeningChoice' && currentListenQ.options && (
              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentListenQ.options.map((opt, idx) => {
                    const selected = listenChoice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundService.playClick();
                          setListenChoice(opt.id);
                          if (listenFeedback && !listenFeedback.isCorrect) setListenFeedback(null);
                        }}
                        className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 cursor-pointer transition-all ${
                          selected
                            ? 'bg-purple-100 border-[#7C3AED] text-slate-950 shadow-[0_3px_0_#A78BFA]'
                            : 'bg-white border-slate-200 text-slate-800 hover:border-purple-300'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-xl font-display font-extrabold text-sm flex items-center justify-center shrink-0 ${
                            selected ? 'bg-[#7C3AED] text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {opt.label || opt.id.toUpperCase()}
                        </span>
                        <span className="font-bold text-sm sm:text-base flex-1">{opt.text}</span>
                        <span className="hidden sm:inline text-xs font-extrabold text-slate-600 tabular-nums">
                          [{idx + 1}]
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Mẹo bàn phím: Nhấn phím 1–{currentListenQ.options.length} hoặc A–D để chọn nhanh, R nghe lại, Enter kiểm tra.
                </p>
              </div>
            )}

            {currentListenQ.questionType === 'ListeningDictation' && (
              <div className="space-y-2 pt-2">
                <label htmlFor="listening-studio-dictation" className="text-xs font-extrabold text-slate-600 block">
                  Gõ cụm từ bạn nghe được (nhấn Enter để kiểm tra):
                </label>
                <input
                  id="listening-studio-dictation"
                  type="text"
                  value={listenDictation}
                  onChange={(e) => {
                    setListenDictation(e.target.value);
                    if (listenFeedback && !listenFeedback.isCorrect) setListenFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      if (listenFeedback?.isCorrect) goToListen(listenIdx + 1);
                      else if (listenDictation.trim()) handleCheckListen();
                    }
                  }}
                  placeholder="Nhập từ / cụm từ Tiếng Anh..."
                  className="w-full px-4 py-3 rounded-xl border-2 border-purple-300 focus:border-[#7C3AED] focus:outline-none text-base font-bold text-slate-900 bg-white"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={
                  currentListenQ.questionType === 'ListeningChoice'
                    ? !listenChoice
                    : !listenDictation.trim()
                }
                onClick={handleCheckListen}
                className="btn-3d btn-3d-green px-6 py-2.5 text-sm whitespace-nowrap"
              >
                Kiểm tra bài nghe
              </button>
              {listenFeedback && !listenFeedback.isCorrect && (
                <button
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setListenFeedback(null);
                  }}
                  className="btn-3d btn-3d-orange px-4 py-2.5 text-xs whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  Nghe & Thử lại
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToListen(listenIdx - 1)}
                className="btn-3d btn-3d-surface px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Bài trước
              </button>
              <button
                type="button"
                onClick={() => goToListen(listenIdx + 1)}
                className="btn-3d btn-3d-sky px-4 py-2 text-xs whitespace-nowrap"
              >
                Bài tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Post-check feedback & transcript reveal */}
          {listenFeedback && (
            <div
              className={`p-4 rounded-2xl border-2 space-y-2 ${
                listenFeedback.isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="font-display font-extrabold text-base flex items-center gap-2">
                {listenFeedback.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    <span>Chính xác! Đáp án: {listenFeedback.correctDisplay}</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>Chưa đúng — bạn có thể nghe chậm lại và chọn lại ngay!</span>
                  </>
                )}
              </div>
              {currentListenQ.audioScript && (
                <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800">
                  Lời thoại bài nghe: <span className="text-[#7C3AED]">“{currentListenQ.audioScript}”</span>
                </div>
              )}
              <p className="text-xs font-semibold">{currentListenQ.explanationVi}</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SPEAKING & PHONICS STUDIO */}
      {studioTab === 'speaking' && currentSpeakCard && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold text-slate-500">
            <span>
              Mẫu câu {safeSpeakIdx + 1} / {visibleSpeakCards.length} · Đã luyện nói {practicedSpeakIds.length} Unit
            </span>
            <span className="text-[#0284C7]">100% xử lý trên trình duyệt, không lưu hay gửi giọng nói lên máy chủ</span>
          </div>

          {/* Unit Quick Strip */}
          <div className="flex flex-wrap gap-1.5">
            {visibleSpeakCards.map((card, i) => {
              const done = practicedSpeakIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    stopMic();
                    setSpeakIdx(i);
                    setSpokenTranscript('');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                    safeSpeakIdx === i
                      ? 'bg-[#0284C7] text-white'
                      : done
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {card.unitLabel} {done ? '✓' : ''}
                </button>
              );
            })}
          </div>

          {/* Speaking Stage */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-sky-50 via-white to-emerald-50 border-2 border-sky-200 space-y-4">
            <div className="text-xs font-extrabold text-[#0284C7]">
              {currentSpeakCard.unitLabel.toUpperCase()} · {currentSpeakCard.focusLabel}
            </div>

            {/* Word-by-word highlightable sentence */}
            <div className="text-2xl sm:text-3xl font-display font-extrabold leading-snug flex flex-wrap gap-x-2 gap-y-1">
              {targetTokens.map((tok, i) => {
                const clean = normalizeWords(tok)[0] || '';
                const matched = Boolean(spokenTranscript) && clean && spokenWordSet.has(clean);
                return (
                  <span
                    key={`${tok}-${i}`}
                    className={
                      matched
                        ? 'text-emerald-700 bg-emerald-100 px-1.5 rounded-lg'
                        : 'text-slate-900'
                    }
                  >
                    {tok}
                  </span>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-slate-600">
              {currentSpeakCard.ipaHint && (
                <span className="font-mono text-[#7C3AED]">{currentSpeakCard.ipaHint}</span>
              )}
              <span>· {currentSpeakCard.meaningVi}</span>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-950">
              Mẹo phát âm: {currentSpeakCard.tipVi}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => soundService.speakEnglish(currentSpeakCard.sentenceEn, 1)}
                className="btn-3d btn-3d-sky px-5 py-2.5 text-sm whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe mẫu (1x)
              </button>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(currentSpeakCard.sentenceEn, 0.78)}
                className="btn-3d btn-3d-purple px-4 py-2.5 text-sm whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe chậm (0.78x)
              </button>

              {!micUnsupported && (
                <button
                  type="button"
                  onClick={isListeningMic ? stopMic : startMicRecognition}
                  className={`btn-3d px-5 py-2.5 text-sm whitespace-nowrap ${
                    isListeningMic ? 'btn-3d-orange' : 'btn-3d-green'
                  }`}
                >
                  {isListeningMic ? (
                    <>
                      <MicOff className="w-4 h-4" />
                      Đang nghe... (Nhấn dừng)
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      Đọc to kiểm tra phát âm
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  soundService.playCorrect();
                  setPracticedSpeakIds((prev) =>
                    prev.includes(currentSpeakCard.id) ? prev : [...prev, currentSpeakCard.id]
                  );
                  awardBonusOnce(
                    `sim-speak-${currentSpeakCard.id}`,
                    10,
                    5,
                    `Hoàn thành luyện nói ${currentSpeakCard.unitLabel}!`
                  );
                }}
                className="btn-3d btn-3d-surface px-4 py-2.5 text-xs whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Đã đọc theo mẫu (+10 XP)
              </button>
            </div>

            {spokenTranscript && (
              <div className="p-4 rounded-2xl bg-white border-2 border-emerald-200 space-y-1">
                <div className="text-xs font-extrabold text-emerald-700 tabular-nums">
                  Trình duyệt nghe thấy ({matchPercent}% khớp từ khóa):
                </div>
                <div className="text-base font-bold text-slate-900">“{spokenTranscript}”</div>
              </div>
            )}

            {micUnsupported && (
              <div className="p-3 rounded-xl bg-slate-100 text-xs font-semibold text-slate-600">
                Trình duyệt hiện tại chưa bật quyền micro hoặc không hỗ trợ nhận diện giọng nói tự động. Bạn vẫn có thể nghe giọng mẫu chuẩn (1x / 0.78x), đọc to theo mẫu rồi nhấn “Đã đọc theo mẫu” để ghi nhận tiến độ!
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                stopMic();
                setSpeakIdx((prev) => (prev - 1 + visibleSpeakCards.length) % visibleSpeakCards.length);
                setSpokenTranscript('');
              }}
              className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Unit trước
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                stopMic();
                setSpeakIdx((prev) => (prev + 1) % visibleSpeakCards.length);
                setSpokenTranscript('');
              }}
              className="btn-3d btn-3d-sky px-5 py-2 text-xs whitespace-nowrap"
            >
              Unit tiếp theo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
