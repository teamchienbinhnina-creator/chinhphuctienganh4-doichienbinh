import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Gauge,
  Headphones,
  Pause,
  Play,
  Repeat2,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { soundService } from '../services/soundService';

export const REPLAY_AUDIO_EVENT = 'eq:replay-question-audio';

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

interface ListeningAudioBarProps {
  questionId: string;
  title: string;
  subtitle?: string;
  audioAsset?: string;
  audioScript?: string;
  disableSpeaker?: boolean;
  isExamMode?: boolean;
}

export const ListeningAudioBar: React.FC<ListeningAudioBarProps> = ({
  questionId,
  title,
  subtitle,
  audioAsset,
  audioScript,
  disableSpeaker = false,
  isExamMode = false,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gapTimerRef = useRef<number | null>(null);
  const repeatStageRef = useRef<0 | 1 | 2>(0); // 0 = single play, 1 = waiting for 2nd play, 2 = playing 2nd pass

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.8 | 1>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [listenCount, setListenCount] = useState(0);
  const [repeatStatus, setRepeatStatus] = useState<string | null>(null);

  const hasFile = Boolean(audioAsset);
  const hasTts = Boolean(audioScript && !disableSpeaker);
  const extLabel = audioAsset?.toLowerCase().endsWith('.mp3') ? '.mp3' : '.wav';

  const clearPendingTimers = useCallback(() => {
    if (gapTimerRef.current) {
      window.clearTimeout(gapTimerRef.current);
      gapTimerRef.current = null;
    }
    repeatStageRef.current = 0;
    setRepeatStatus(null);
  }, []);

  // Reset state cleanly when switching questions
  useEffect(() => {
    clearPendingTimers();
    soundService.stopSpeaking();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setListenCount(0);
    return () => {
      clearPendingTimers();
    };
  }, [questionId, audioAsset, clearPendingTimers]);

  // Keep HTMLAudioElement playbackRate synced with selected speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  const startFilePlay = useCallback(
    (fromStart: boolean, twoPass: boolean) => {
      const el = audioRef.current;
      if (!el) return;
      clearPendingTimers();
      soundService.stopSpeaking();
      el.playbackRate = speed;
      if (fromStart) {
        el.currentTime = 0;
      }
      if (twoPass) {
        repeatStageRef.current = 1;
        setRepeatStatus('Đang phát lần 1/2');
      } else {
        repeatStageRef.current = 0;
        setRepeatStatus(null);
      }
      void el
        .play()
        .then(() => {
          setIsPlaying(true);
          if (fromStart || el.currentTime < 1) {
            setListenCount((c) => c + 1);
          }
        })
        .catch(() => {
          setIsPlaying(false);
        });
    },
    [clearPendingTimers, speed]
  );

  const handleTogglePlay = useCallback(() => {
    if (hasFile && audioRef.current) {
      const el = audioRef.current;
      if (!el.paused && !el.ended) {
        clearPendingTimers();
        el.pause();
        setIsPlaying(false);
      } else {
        const restart = el.ended || (el.duration > 0 && el.currentTime >= el.duration - 0.25);
        startFilePlay(restart, false);
      }
      return;
    }
    if (hasTts && audioScript) {
      clearPendingTimers();
      soundService.speakEnglish(audioScript, speed === 0.8 ? 0.78 : 1);
      setListenCount((c) => c + 1);
    }
  }, [hasFile, hasTts, audioScript, speed, clearPendingTimers, startFilePlay]);

  const handleRewind5s = () => {
    if (!hasFile || !audioRef.current) return;
    const el = audioRef.current;
    el.currentTime = Math.max(0, el.currentTime - 5);
    setCurrentTime(el.currentTime);
    if (el.paused) {
      el.playbackRate = speed;
      void el.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handlePlayTwice = () => {
    if (hasFile && audioRef.current) {
      startFilePlay(true, true);
      return;
    }
    if (hasTts && audioScript) {
      clearPendingTimers();
      const ttsRate = speed === 0.8 ? 0.78 : 1;
      setRepeatStatus('Đang đọc lần 1/2');
      setListenCount((c) => c + 1);
      soundService.speakEnglish(audioScript, ttsRate, () => {
        setRepeatStatus('Nghỉ 3 giây...');
        gapTimerRef.current = window.setTimeout(() => {
          setRepeatStatus('Đang đọc lần 2/2');
          setListenCount((c) => c + 1);
          soundService.speakEnglish(audioScript, ttsRate, () => {
            setRepeatStatus(null);
          });
        }, 3000);
      });
    }
  };

  const handleFileEnded = () => {
    if (repeatStageRef.current === 1 && audioRef.current) {
      setIsPlaying(false);
      setRepeatStatus('Nghỉ 3 giây trước lần 2...');
      gapTimerRef.current = window.setTimeout(() => {
        if (!audioRef.current) return;
        repeatStageRef.current = 2;
        setRepeatStatus('Đang phát lần 2/2');
        audioRef.current.currentTime = 0;
        audioRef.current.playbackRate = speed;
        void audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            setListenCount((c) => c + 1);
          })
          .catch(() => {
            setIsPlaying(false);
            setRepeatStatus(null);
          });
      }, 3000);
      return;
    }
    repeatStageRef.current = 0;
    setIsPlaying(false);
    setRepeatStatus(null);
  };

  // Sync with global keyboard shortcut `R` dispatched from PracticeRunner
  useEffect(() => {
    const onReplayEvent = (ev: Event) => {
      const customEv = ev as CustomEvent<{ handled: boolean }>;
      if (customEv.detail?.handled) return;
      if (hasFile && audioRef.current) {
        if (customEv.detail) customEv.detail.handled = true;
        startFilePlay(true, false);
      } else if (hasTts && audioScript) {
        if (customEv.detail) customEv.detail.handled = true;
        clearPendingTimers();
        soundService.speakEnglish(audioScript, speed === 0.8 ? 0.78 : 1);
        setListenCount((c) => c + 1);
      }
    };
    window.addEventListener(REPLAY_AUDIO_EVENT, onReplayEvent);
    return () => window.removeEventListener(REPLAY_AUDIO_EVENT, onReplayEvent);
  }, [hasFile, hasTts, audioScript, speed, startFilePlay, clearPendingTimers]);

  if (!hasFile && !hasTts) return null;

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-purple-50 border-2 border-sky-200 space-y-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#7C3AED] text-white flex items-center justify-center shadow-sm shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900 truncate">{title}</span>
              {hasFile && (
                <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-white/90 border border-sky-200 text-[#0284C7]">
                  Audio {extLabel}
                </span>
              )}
              {listenCount > 0 && (
                <span
                  className={`text-[11px] font-extrabold px-2 py-0.5 rounded-lg tabular-nums ${
                    isExamMode && listenCount > 2
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-sky-100 text-[#0369A1]'
                  }`}
                >
                  Đã nghe {listenCount} lần{isExamMode ? ' (chuẩn thi: 2)' : ''}
                </span>
              )}
            </div>
            <div className="text-xs font-semibold text-slate-500">
              {repeatStatus ? (
                <span className="text-[#7C3AED] font-extrabold">{repeatStatus}</span>
              ) : (
                subtitle || 'Nhấn Nghe (hoặc phím R) · Chọn tốc độ 0.8x khi cần nghe chậm'
              )}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="btn-3d btn-3d-sky min-h-[40px] px-3.5 py-1.5 text-xs sm:text-sm whitespace-nowrap"
            title="Phát / Tạm dừng (phím R)"
          >
            {hasFile && isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Tạm dừng</span>
              </>
            ) : (
              <>
                {hasFile ? <Play className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{hasFile ? 'Nghe bài' : 'Nghe ngay'}</span>
              </>
            )}
          </button>

          {hasFile && (
            <button
              type="button"
              onClick={handleRewind5s}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border-2 border-slate-200 hover:border-sky-300 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Tua lùi 5 giây"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#0284C7]" />
              <span>-5s</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setSpeed((s) => (s === 1 ? 0.8 : 1));
            }}
            aria-pressed={speed === 0.8}
            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border-2 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
              speed === 0.8
                ? 'bg-purple-100 border-purple-400 text-purple-900'
                : 'bg-white border-slate-200 text-slate-700 hover:border-purple-300'
            }`}
            title="Chuyển đổi tốc độ nghe chuẩn (1x) / chậm (0.8x)"
          >
            <Gauge className="w-3.5 h-3.5 text-[#7C3AED]" />
            <span>{speed === 0.8 ? 'Chậm 0.8x' : 'Chuẩn 1x'}</span>
          </button>

          <button
            type="button"
            onClick={handlePlayTwice}
            className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border-2 border-slate-200 hover:border-indigo-300 text-indigo-800 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title="Phát liên tiếp 2 lần (có 3 giây nghỉ ở giữa như phòng thi)"
          >
            <Repeat2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nghe 2 lần</span>
            <span className="sm:hidden">x2</span>
          </button>

          {hasFile && hasTts && (
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                audioRef.current?.pause();
                setIsPlaying(false);
                soundService.speakEnglish(audioScript!, speed === 0.8 ? 0.78 : 1);
                setListenCount((c) => c + 1);
              }}
              className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-white hover:bg-sky-50 border border-sky-200 text-[#0369A1] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              title="Nghe giọng đọc máy dự phòng nếu file nghe khó nghe"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Giọng đọc chậm</span>
            </button>
          )}
        </div>
      </div>

      {/* Custom Seekable Progress Bar for Real .mp3 / .wav File */}
      {hasFile && (
        <div className="rounded-xl bg-white/95 border border-sky-200 px-3 py-2 space-y-1.5">
          <audio
            ref={audioRef}
            key={audioAsset}
            preload="metadata"
            src={audioAsset}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || 0);
              e.currentTarget.playbackRate = speed;
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={handleFileEnded}
            className="hidden"
          />
          <div className="flex items-center gap-3">
            <span className="text-xs font-extrabold text-slate-600 tabular-nums w-9 shrink-0">
              {formatAudioTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (audioRef.current) {
                  audioRef.current.currentTime = next;
                }
              }}
              aria-label="Thanh tua bài nghe"
              className="flex-1 h-2 accent-[#0284C7] cursor-pointer"
            />
            <span className="text-xs font-bold text-slate-500 tabular-nums w-9 text-right shrink-0">
              {formatAudioTime(duration)}
            </span>
          </div>
          <div className="sr-only" aria-live="polite">
            {progressPct.toFixed(0)}%
          </div>
        </div>
      )}
    </div>
  );
};
