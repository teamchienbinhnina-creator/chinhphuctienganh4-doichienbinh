import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  FastForward,
  Headphones,
  Home,
  Pause,
  Play,
  RotateCcw,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';
import { getAnyQuestionById } from '../data/questionLookup';
import { getNormalizedQuestionPrompt } from '../question-engine/englishPromptNormalizer';
import type { QuestionItem } from '../types/curriculum';

export interface ListeningQrParams {
  questionIds: string[];
  grade: number;
  examCode: string;
}

export function parseListeningQrParamsFromUrl(): ListeningQrParams | null {
  if (typeof window === 'undefined') return null;

  const searchParams = new URLSearchParams(window.location.search);
  let params = searchParams;
  if (!searchParams.get('listen') && window.location.hash) {
    const cleanHash = window.location.hash.replace(/^#\/?\??/, '');
    if (cleanHash.includes('listen=')) {
      params = new URLSearchParams(cleanHash);
    }
  }

  const rawIds = params.get('listen');
  if (!rawIds || !rawIds.trim()) return null;
  const questionIds = rawIds
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (questionIds.length === 0) return null;
  const parsedGrade = Number(params.get('g') || '4');
  const grade = parsedGrade === 5 ? 5 : 4;
  const examCode = (params.get('code') || `${grade}01`).trim();
  return { questionIds, grade, examCode };
}

interface WorksheetListeningPlayerPageProps {
  params: ListeningQrParams;
  onExitToApp: () => void;
  exitLabel?: string;
}

type PlaybackSpeed = 0.8 | 0.9 | 1.0;
type WritingGapSec = 3 | 5 | 8;

type PlaybackPhase =
  | { kind: 'idle' }
  | { kind: 'playing'; pass: 1 | 2; totalPasses: 1 | 2; source: 'audio' | 'tts' }
  | { kind: 'between-pass' }
  | { kind: 'writing-gap'; remainingSec: number; totalSec: number };

const SPEED_OPTIONS: Array<{ value: PlaybackSpeed; label: string }> = [
  { value: 0.8, label: 'Chậm 0.8×' },
  { value: 0.9, label: 'Vừa 0.9×' },
  { value: 1.0, label: 'Chuẩn 1.0×' },
];

const GAP_OPTIONS: Array<{ value: WritingGapSec; label: string }> = [
  { value: 3, label: '3 giây' },
  { value: 5, label: '5 giây' },
  { value: 8, label: '8 giây' },
];

interface ListeningEntryItem {
  displayNumber: number;
  question: QuestionItem;
  audioAsset: string;
  script: string;
  hasDedicatedAudio: boolean;
}

function formatSecMMSS(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const WorksheetListeningPlayerPage: React.FC<WorksheetListeningPlayerPageProps> = ({
  params,
  onExitToApp,
  exitLabel = 'Trang chủ',
}) => {
  const [speed, setSpeed] = useState<PlaybackSpeed>(0.9);
  const [repeatTwice, setRepeatTwice] = useState(true);
  const [writingGapSec, setWritingGapSec] = useState<WritingGapSec>(5);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [phase, setPhase] = useState<PlaybackPhase>({ kind: 'idle' });
  const [listenedIds, setListenedIds] = useState<Record<string, boolean>>({});
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  // Shared full-track audio state (for HK1 mock exams where 1 .wav covers all 5 listening questions)
  const [sharedPlaying, setSharedPlaying] = useState(false);
  const [sharedTime, setSharedTime] = useState(0);
  const [sharedDuration, setSharedDuration] = useState(0);

  const playbackTokenRef = useRef(0);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const sharedAudioRef = useRef<HTMLAudioElement | null>(null);
  const skipGapResolverRef = useRef<(() => void) | null>(null);
  const speedRef = useRef<PlaybackSpeed>(speed);
  speedRef.current = speed;

  const { items, sharedAudioUrl } = useMemo(() => {
    const raw = params.questionIds
      .map((id, idx) => {
        const question = getAnyQuestionById(id);
        if (!question) return null;
        const audioAsset = question.audioAsset?.trim() || '';
        const script =
          question.audioScript?.trim() ||
          getNormalizedQuestionPrompt(question).ttsText ||
          question.questionText ||
          '';
        if (!audioAsset && !script) return null;
        return { displayNumber: idx + 1, question, audioAsset, script };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    // Count how many items point to each audio URL so a shared full-part .wav isn't replayed 5 times
    const urlCounts = new Map<string, number>();
    raw.forEach((r) => {
      if (r.audioAsset) {
        urlCounts.set(r.audioAsset, (urlCounts.get(r.audioAsset) || 0) + 1);
      }
    });

    let detectedSharedUrl: string | null = null;
    for (const [url, count] of urlCounts.entries()) {
      if (count >= 2) {
        detectedSharedUrl = url;
        break;
      }
    }

    const enriched: ListeningEntryItem[] = raw.map((r) => ({
      ...r,
      hasDedicatedAudio: Boolean(r.audioAsset && r.audioAsset !== detectedSharedUrl),
    }));

    return { items: enriched, sharedAudioUrl: detectedSharedUrl };
  }, [params.questionIds]);

  const listenedCount = useMemo(
    () => items.filter((it) => Boolean(listenedIds[it.question.id])).length,
    [items, listenedIds]
  );

  // Sync playbackRate live on active audio elements when speed changes
  useEffect(() => {
    if (activeAudioRef.current) {
      activeAudioRef.current.playbackRate = speed;
    }
    if (sharedAudioRef.current) {
      sharedAudioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const stopSharedAudio = useCallback(() => {
    if (sharedAudioRef.current) {
      sharedAudioRef.current.pause();
    }
    setSharedPlaying(false);
  }, []);

  const stopPlayback = useCallback(() => {
    playbackTokenRef.current += 1;
    if (skipGapResolverRef.current) {
      skipGapResolverRef.current = null;
    }
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.src = '';
      } catch {
        // Ignore cleanup errors
      }
      activeAudioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveIndex(null);
    setIsPlayingAll(false);
    setIsPaused(false);
    setPhase({ kind: 'idle' });
  }, []);

  useEffect(() => {
    return () => {
      stopPlayback();
      stopSharedAudio();
    };
  }, [stopPlayback, stopSharedAudio]);

  const markQuestionListened = useCallback((questionId: string) => {
    setListenedIds((prev) => (prev[questionId] ? prev : { ...prev, [questionId]: true }));
  }, []);

  const toggleQuestionListened = (questionId: string) => {
    setListenedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const pickBestEnglishVoice = (): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((v) => /en-GB/i.test(v.lang) && /natural|google|samantha|daniel/i.test(v.name)) ||
      voices.find((v) => /en-US/i.test(v.lang) && /natural|google|samantha/i.test(v.name)) ||
      voices.find((v) => /^en[-_]/i.test(v.lang)) ||
      null
    );
  };

  const playNativeAudioOnce = (src: string, token: number): Promise<boolean> => {
    return new Promise((resolve) => {
      if (playbackTokenRef.current !== token) {
        resolve(false);
        return;
      }
      const audio = new Audio(src);
      audio.playbackRate = speedRef.current;
      activeAudioRef.current = audio;

      const finish = (ok: boolean) => {
        if (activeAudioRef.current === audio) {
          activeAudioRef.current = null;
        }
        resolve(ok && playbackTokenRef.current === token);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      void audio.play().catch(() => finish(false));
    });
  };

  const speakTextOnce = (text: string, token: number): Promise<boolean> => {
    return new Promise((resolve) => {
      if (playbackTokenRef.current !== token) {
        resolve(false);
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechNotice(
          'Trình duyệt trên máy này chưa hỗ trợ đọc tự động. Giáo viên / Phụ huynh vui lòng đọc theo mục Tapescript ở trang Đáp án của phiếu.'
        );
        resolve(false);
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = speedRef.current;
      const voice = pickBestEnglishVoice();
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      }
      utter.onend = () => resolve(playbackTokenRef.current === token);
      utter.onerror = () => resolve(false);
      window.speechSynthesis.speak(utter);
    });
  };

  const waitShortMs = (ms: number, token: number): Promise<boolean> =>
    new Promise((resolve) => {
      window.setTimeout(() => resolve(playbackTokenRef.current === token), ms);
    });

  const waitWritingGap = (totalSeconds: number, token: number): Promise<boolean> => {
    return new Promise((resolve) => {
      let remaining = totalSeconds;
      setPhase({ kind: 'writing-gap', remainingSec: remaining, totalSec: totalSeconds });

      let intervalId: number | null = null;
      const finish = (cont: boolean) => {
        if (intervalId !== null) {
          window.clearInterval(intervalId);
          intervalId = null;
        }
        skipGapResolverRef.current = null;
        resolve(cont && playbackTokenRef.current === token);
      };

      skipGapResolverRef.current = () => finish(true);

      intervalId = window.setInterval(() => {
        if (playbackTokenRef.current !== token) {
          finish(false);
          return;
        }
        remaining -= 1;
        if (remaining <= 0) {
          finish(true);
        } else {
          setPhase({ kind: 'writing-gap', remainingSec: remaining, totalSec: totalSeconds });
        }
      }, 1000);
    });
  };

  const playOneItemPass = async (
    target: ListeningEntryItem,
    pass: 1 | 2,
    totalPasses: 1 | 2,
    token: number
  ): Promise<boolean> => {
    if (target.hasDedicatedAudio) {
      setPhase({ kind: 'playing', pass, totalPasses, source: 'audio' });
      const okAudio = await playNativeAudioOnce(target.audioAsset, token);
      if (okAudio) return true;
      // Fallback cleanly to TTS if audio file failed to load (not cancelled)
      if (playbackTokenRef.current !== token || !target.script) return false;
    }

    setPhase({ kind: 'playing', pass, totalPasses, source: 'tts' });
    const spokenText = pass === 1 ? `Number ${target.displayNumber}. ${target.script}` : target.script;
    return speakTextOnce(spokenText, token);
  };

  const playSingleItem = async (index: number) => {
    const target = items[index];
    if (!target) return;
    setSpeechNotice(null);
    stopSharedAudio();

    if (activeIndex === index && !isPlayingAll) {
      stopPlayback();
      return;
    }

    stopPlayback();
    const token = playbackTokenRef.current;
    setActiveIndex(index);
    setIsPaused(false);

    const totalPasses: 1 | 2 = repeatTwice ? 2 : 1;
    const ok1 = await playOneItemPass(target, 1, totalPasses, token);
    if (!ok1) {
      if (playbackTokenRef.current === token) {
        setActiveIndex(null);
        setPhase({ kind: 'idle' });
      }
      return;
    }

    if (repeatTwice) {
      setPhase({ kind: 'between-pass' });
      const stillActive = await waitShortMs(950, token);
      if (stillActive) {
        await playOneItemPass(target, 2, 2, token);
      }
    }

    if (playbackTokenRef.current === token) {
      markQuestionListened(target.question.id);
      setActiveIndex(null);
      setPhase({ kind: 'idle' });
    }
  };

  const playAllItems = async (startFromIndex = 0) => {
    setSpeechNotice(null);
    stopSharedAudio();

    if (isPlayingAll) {
      stopPlayback();
      return;
    }
    if (items.length === 0) return;

    stopPlayback();
    const token = playbackTokenRef.current;
    setIsPlayingAll(true);
    setIsPaused(false);

    const totalPasses: 1 | 2 = repeatTwice ? 2 : 1;

    for (let i = startFromIndex; i < items.length; i++) {
      if (playbackTokenRef.current !== token) break;
      const item = items[i];
      setActiveIndex(i);

      const ok1 = await playOneItemPass(item, 1, totalPasses, token);
      if (!ok1) break;

      if (repeatTwice) {
        setPhase({ kind: 'between-pass' });
        const cont = await waitShortMs(950, token);
        if (!cont) break;
        const ok2 = await playOneItemPass(item, 2, 2, token);
        if (!ok2) break;
      }

      if (playbackTokenRef.current !== token) break;
      markQuestionListened(item.question.id);

      if (i < items.length - 1) {
        const contNext = await waitWritingGap(writingGapSec, token);
        if (!contNext) break;
      }
    }

    if (playbackTokenRef.current === token) {
      setActiveIndex(null);
      setIsPlayingAll(false);
      setIsPaused(false);
      setPhase({ kind: 'idle' });
    }
  };

  const handleTogglePauseResume = () => {
    if (activeIndex === null) return;
    if (activeAudioRef.current) {
      if (isPaused) {
        void activeAudioRef.current.play();
        setIsPaused(false);
      } else {
        activeAudioRef.current.pause();
        setIsPaused(true);
      }
      return;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isPaused) {
        window.speechSynthesis.resume();
        setIsPaused(false);
      } else {
        window.speechSynthesis.pause();
        setIsPaused(true);
      }
    }
  };

  const handleToggleSharedAudio = () => {
    const el = sharedAudioRef.current;
    if (!el) return;
    stopPlayback();
    if (sharedPlaying) {
      el.pause();
      setSharedPlaying(false);
    } else {
      el.playbackRate = speed;
      void el
        .play()
        .then(() => setSharedPlaying(true))
        .catch(() => setSharedPlaying(false));
    }
  };

  const hasAnyDedicatedAudio = items.some((it) => it.hasDedicatedAudio);
  const progressPct = items.length > 0 ? Math.round((listenedCount / items.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-slate-50 text-slate-900">
      {/* Clean Top Header */}
      <header className="bg-[#0F1E3F] text-white border-b-2 border-amber-400 sticky top-0 z-30">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Logo Đội Chiến Binh"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover border border-amber-300/60 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-amber-300 truncate">
                Đội Chiến Binh · Lớp {params.grade} · Mã đề {params.examCode}
              </p>
              <h1 className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                Phòng Nghe Phiếu A4
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopPlayback();
              stopSharedAudio();
              onExitToApp();
            }}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>{exitLabel}</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 space-y-4">
        {/* Shared Original Full-Part Audio Card (for HK1 mock exams with 1 combined .wav file) */}
        {sharedAudioUrl && (
          <section className="rounded-2xl bg-white border-2 border-sky-200 shadow-sm p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-sky-100 text-[#0369A1] flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                    Bản thu gốc toàn phần Nghe
                  </h2>
                  <p className="text-xs font-semibold text-slate-500">
                    Phát trọn bộ {items.length} câu nghe theo đúng file ghi âm gốc của đề.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleSharedAudio}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors ${
                  sharedPlaying
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                }`}
              >
                {sharedPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Phát bản thu gốc
                  </>
                )}
              </button>
            </div>

            <audio
              ref={sharedAudioRef}
              src={sharedAudioUrl}
              preload="metadata"
              onLoadedMetadata={(e) => setSharedDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setSharedTime(e.currentTarget.currentTime || 0)}
              onEnded={() => setSharedPlaying(false)}
              className="hidden"
            />

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-600 tabular-nums w-10">
                {formatSecMMSS(sharedTime)}
              </span>
              <input
                type="range"
                min={0}
                max={sharedDuration > 0 ? sharedDuration : 100}
                step={0.5}
                value={Math.min(sharedTime, sharedDuration || 100)}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (sharedAudioRef.current) {
                    sharedAudioRef.current.currentTime = next;
                  }
                  setSharedTime(next);
                }}
                aria-label="Tua thời gian bản thu gốc"
                className="flex-1 accent-[#0284C7] cursor-pointer"
              />
              <span className="text-xs font-bold text-slate-500 tabular-nums w-10 text-right">
                {formatSecMMSS(sharedDuration)}
              </span>
            </div>
          </section>
        )}

        {/* Primary Student Control Card */}
        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Headphones className="w-5 h-5 text-[#0284C7] shrink-0" />
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                  {items.length} câu Nghe · Đã nghe {listenedCount}/{items.length}
                </h2>
              </div>
              <p className="text-xs font-semibold text-slate-500">
                {hasAnyDedicatedAudio
                  ? 'Đang dùng bản thu gốc riêng từng câu. Bấm phát và ghi đáp án vào phiếu giấy A4.'
                  : 'Nghe trực tiếp trên điện thoại / máy tính và ghi đáp án vào phiếu giấy A4.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {activeIndex !== null && phase.kind === 'playing' && (
                <button
                  type="button"
                  onClick={handleTogglePauseResume}
                  className="min-h-[46px] px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isPaused ? (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Tiếp tục
                    </>
                  ) : (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      Tạm dừng
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => void playAllItems(0)}
                disabled={items.length === 0}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl font-extrabold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs disabled:opacity-50 flex-1 sm:flex-none ${
                  isPlayingAll
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                }`}
              >
                {isPlayingAll ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    Dừng phát
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Phát lần lượt tất cả
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Listening Progress Bar */}
          {items.length > 0 && (
            <div className="space-y-1">
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Live Status Banner when Playing or Counting Down Writing Pause */}
          {activeIndex !== null && items[activeIndex] && phase.kind !== 'idle' && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm font-extrabold ${
                phase.kind === 'writing-gap'
                  ? 'bg-amber-50 border-amber-300 text-amber-950'
                  : 'bg-sky-50 border-sky-200 text-[#0369A1]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {phase.kind === 'writing-gap' ? (
                  <Timer className="w-4 h-4 text-amber-600 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0 animate-pulse" />
                )}
                <span>
                  {phase.kind === 'playing'
                    ? `Câu ${items[activeIndex].displayNumber} · ${
                        isPaused
                          ? 'Đang tạm dừng'
                          : `Đang phát Lần ${phase.pass}/${phase.totalPasses}`
                      }${phase.source === 'audio' ? ' (Bản thu gốc)' : ''}`
                    : phase.kind === 'between-pass'
                      ? `Câu ${items[activeIndex].displayNumber} · Chuẩn bị nghe lại Lần 2/2...`
                      : `Nghỉ viết đáp án Câu ${items[activeIndex].displayNumber} · còn ${phase.remainingSec}s`}
                </span>
              </div>

              {phase.kind === 'writing-gap' && (
                <button
                  type="button"
                  onClick={() => skipGapResolverRef.current?.()}
                  className="px-3 py-1 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <span>Sang câu tiếp ngay</span>
                  <FastForward className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Clean Speed, Repeat & Writing-Pause Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 mr-0.5">Tốc độ:</span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSpeed(opt.value)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    speed === opt.value
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRepeatTwice((v) => !v)}
                aria-pressed={repeatTwice}
                className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                  repeatTwice
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{repeatTwice ? 'Đọc 2 lần (Chuẩn thi)' : 'Đọc 1 lần'}</span>
              </button>

              <div className="inline-flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 text-xs font-extrabold">
                <span className="text-[11px] text-slate-500 pl-2 pr-1">Nghỉ ghi:</span>
                {GAP_OPTIONS.map((g) => (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setWritingGapSec(g.value)}
                    className={`px-2 py-1 rounded-md cursor-pointer transition-colors ${
                      writingGapSec === g.value
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {speechNotice && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-bold text-amber-900">
              {speechNotice}
            </div>
          )}
        </section>

        {/* Individual Listening Question Cards (Big Mobile-First Touch Targets) */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
            <p className="font-bold text-slate-700">
              Không tìm thấy nội dung bài nghe cho mã QR này.
            </p>
            <button
              type="button"
              onClick={onExitToApp}
              className="px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-extrabold cursor-pointer"
            >
              Mở trang chủ ứng dụng
            </button>
          </div>
        ) : (
          <section className="space-y-2.5">
            {items.map((item, idx) => {
              const isCurrent = activeIndex === idx;
              const isDone = Boolean(listenedIds[item.question.id]);

              return (
                <div
                  key={`${item.question.id}-${idx}`}
                  className={`rounded-2xl border-2 px-3.5 sm:px-4 py-3.5 flex items-center justify-between gap-3 transition-all ${
                    isCurrent
                      ? 'bg-sky-50/70 border-[#0284C7] shadow-sm'
                      : isDone
                        ? 'bg-emerald-50/35 border-emerald-200'
                        : 'bg-white border-slate-200 hover:border-sky-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Number + Tap to Toggle Listened Check */}
                    <button
                      type="button"
                      onClick={() => toggleQuestionListened(item.question.id)}
                      title={isDone ? 'Bỏ đánh dấu đã nghe' : 'Đánh dấu đã nghe câu này'}
                      aria-pressed={isDone}
                      className={`w-11 h-11 rounded-xl font-display text-lg font-extrabold flex items-center justify-center shrink-0 tabular-nums cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-[#0284C7] text-white'
                          : isDone
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-100 text-slate-800 hover:bg-sky-100 hover:text-[#0369A1]'
                      }`}
                    >
                      {isDone && !isCurrent ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : (
                        item.displayNumber
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                          Câu nghe số {item.displayNumber}
                        </span>
                        {isDone && (
                          <span className="text-[11px] font-extrabold text-emerald-700 inline-flex items-center gap-0.5">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Đã nghe
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-500 truncate">
                        {isCurrent && phase.kind === 'playing'
                          ? isPaused
                            ? 'Đang tạm dừng...'
                            : `Đang phát Lần ${phase.pass}/${phase.totalPasses}`
                          : isCurrent && phase.kind === 'between-pass'
                            ? 'Chuẩn bị phát Lần 2/2...'
                            : isCurrent && phase.kind === 'writing-gap'
                              ? `Nghỉ viết đáp án · còn ${phase.remainingSec}s`
                              : item.hasDedicatedAudio
                                ? 'Bản thu gốc (.mp3) · Bấm để nghe riêng câu này'
                                : 'Giọng đọc chuẩn · Bấm để nghe riêng câu này'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void playSingleItem(idx)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                      isCurrent
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : isDone
                          ? 'bg-white border-2 border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                          : 'bg-[#0284C7] hover:bg-[#0369A1] text-white'
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        <span>Dừng</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        <span>{isDone ? 'Nghe lại' : `Nghe câu ${item.displayNumber}`}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {items.length > 0 && (
          <p className="text-center text-xs font-semibold text-slate-500 pt-1 pb-4">
            Kịch bản bài nghe (Tapescript) và Đáp án nằm riêng tại trang Đáp án của phiếu bài tập A4.
          </p>
        )}
      </main>
    </div>
  );
};
