import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Home,
  Play,
  RotateCcw,
  Square,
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

type PlaybackSpeed = 0.78 | 0.9 | 1.0;

const SPEED_OPTIONS: Array<{ value: PlaybackSpeed; label: string }> = [
  { value: 0.78, label: 'Chậm (0.8×)' },
  { value: 0.9, label: 'Chuẩn (0.9×)' },
  { value: 1.0, label: 'Tự nhiên (1.0×)' },
];

export const WorksheetListeningPlayerPage: React.FC<WorksheetListeningPlayerPageProps> = ({
  params,
  onExitToApp,
  exitLabel = 'Trang chủ',
}) => {
  const [speed, setSpeed] = useState<PlaybackSpeed>(0.9);
  const [repeatTwice, setRepeatTwice] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const playbackTokenRef = useRef(0);

  const items = useMemo(() => {
    return params.questionIds
      .map((id, idx) => {
        const question = getAnyQuestionById(id);
        if (!question) return null;
        return {
          displayNumber: idx + 1,
          question,
          script:
            question.audioScript?.trim() ||
            getNormalizedQuestionPrompt(question).ttsText ||
            question.questionText ||
            '',
        };
      })
      .filter(
        (entry): entry is { displayNumber: number; question: QuestionItem; script: string } =>
          Boolean(entry && entry.script)
      );
  }, [params.questionIds]);

  const stopPlayback = () => {
    playbackTokenRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveIndex(null);
    setIsPlayingAll(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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

  const speakTextOnce = (text: string, rate: number, token: number): Promise<boolean> => {
    return new Promise((resolve) => {
      if (playbackTokenRef.current !== token) {
        resolve(false);
        return;
      }
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechNotice(
          'Trình duyệt trên máy này chưa hỗ trợ phát giọng nói tự động. Giáo viên / Phụ huynh vui lòng đọc theo mục Kịch bản bài nghe (Tapescript) ở trang Đáp án của phiếu bài tập.'
        );
        resolve(false);
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = rate;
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

  const waitMs = (ms: number, token: number): Promise<boolean> =>
    new Promise((resolve) => {
      window.setTimeout(() => resolve(playbackTokenRef.current === token), ms);
    });

  const playSingleItem = async (index: number) => {
    const target = items[index];
    if (!target) return;
    setSpeechNotice(null);

    if (activeIndex === index && !isPlayingAll) {
      stopPlayback();
      return;
    }

    stopPlayback();
    const token = playbackTokenRef.current;
    setActiveIndex(index);

    const ok1 = await speakTextOnce(
      `Number ${target.displayNumber}. ${target.script}`,
      speed,
      token
    );
    if (!ok1) {
      if (playbackTokenRef.current === token) setActiveIndex(null);
      return;
    }

    if (repeatTwice) {
      const stillActive = await waitMs(900, token);
      if (stillActive) {
        await speakTextOnce(target.script, speed, token);
      }
    }

    if (playbackTokenRef.current === token) {
      setActiveIndex(null);
    }
  };

  const playAllItems = async () => {
    setSpeechNotice(null);
    if (isPlayingAll) {
      stopPlayback();
      return;
    }
    if (items.length === 0) return;

    stopPlayback();
    const token = playbackTokenRef.current;
    setIsPlayingAll(true);

    for (let i = 0; i < items.length; i++) {
      if (playbackTokenRef.current !== token) break;
      setActiveIndex(i);
      const item = items[i];
      const ok1 = await speakTextOnce(
        `Number ${item.displayNumber}. ${item.script}`,
        speed,
        token
      );
      if (!ok1) break;

      if (repeatTwice) {
        const cont = await waitMs(950, token);
        if (!cont) break;
        const ok2 = await speakTextOnce(item.script, speed, token);
        if (!ok2) break;
      }

      if (i < items.length - 1) {
        const contNext = await waitMs(1500, token);
        if (!contNext) break;
      }
    }

    if (playbackTokenRef.current === token) {
      setActiveIndex(null);
      setIsPlayingAll(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-amber-50/40 text-slate-900">
      {/* Header */}
      <header className="bg-[#0F1E3F] text-white border-b-4 border-amber-400">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="Logo Đội Chiến Binh"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border-2 border-amber-300/60 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
                Đội Chiến Binh · Chinh Phục Tiếng Anh
              </p>
              <h1 className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                Phòng Nghe Phiếu A4 · Lớp {params.grade}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onExitToApp();
            }}
            className="px-3 py-2 rounded-xl bg-white/12 hover:bg-white/22 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            {exitLabel}
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {/* Control Card */}
        <section className="rounded-2xl bg-white border-2 border-sky-200 shadow-sm p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base sm:text-lg font-extrabold text-slate-900">
                  Mã đề {params.examCode} · {items.length} câu Nghe
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Nghe trực tiếp trên điện thoại / máy tính và điền đáp án vào phiếu giấy A4.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void playAllItems()}
              disabled={items.length === 0}
              className={`px-4 py-2.5 rounded-xl font-extrabold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs disabled:opacity-50 ${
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

          {/* Speed + Repeat Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-extrabold text-slate-600 mr-1">Tốc độ đọc:</span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSpeed(opt.value)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    speed === opt.value
                      ? 'bg-sky-100 text-[#0369A1] border border-sky-300'
                      : 'bg-slate-100 text-slate-600 border border-transparent hover:bg-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setRepeatTwice((v) => !v)}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer border transition-colors ${
                repeatTwice
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {repeatTwice ? 'Đọc 2 lần mỗi câu (Chuẩn thi)' : 'Đọc 1 lần mỗi câu'}
            </button>
          </div>

          {speechNotice && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs font-bold text-amber-900">
              {speechNotice}
            </div>
          )}
        </section>

        {/* Individual Listening Question Cards */}
        {items.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
            <p className="font-bold text-slate-700">
              Không tìm thấy nội dung bài nghe cho mã QR này.
            </p>
            <button
              type="button"
              onClick={onExitToApp}
              className="px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs font-extrabold cursor-pointer"
            >
              Mở trang chủ ứng dụng
            </button>
          </div>
        ) : (
          <section className="space-y-3">
            {items.map((item, idx) => {
              const isCurrent = activeIndex === idx;
              return (
                <div
                  key={`${item.question.id}-${idx}`}
                  className={`rounded-2xl bg-white border-2 p-4 flex items-center justify-between gap-4 transition-all ${
                    isCurrent
                      ? 'border-violet-400 bg-violet-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-sky-200'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl font-display text-lg font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                        isCurrent
                          ? 'bg-violet-600 text-white'
                          : 'bg-sky-100 text-[#0369A1]'
                      }`}
                    >
                      {item.displayNumber}
                    </div>
                    <div className="min-w-0">
                      <div className="font-extrabold text-sm sm:text-base text-slate-900">
                        Câu nghe số {item.displayNumber}
                      </div>
                      <p className="text-xs font-semibold text-slate-500">
                        {isCurrent
                          ? 'Đang phát bài nghe...'
                          : 'Bấm nút bên phải để nghe riêng câu này'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => void playSingleItem(idx)}
                    className={`px-3.5 py-2.5 rounded-xl font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                      isCurrent
                        ? 'bg-rose-600 hover:bg-rose-700 text-white'
                        : 'bg-violet-600 hover:bg-violet-700 text-white'
                    }`}
                  >
                    {isCurrent ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" />
                        Dừng
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4" />
                        Nghe câu {item.displayNumber}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </section>
        )}

        {items.length > 0 && (
          <p className="text-center text-xs font-semibold text-slate-500 pt-1">
            Kịch bản đọc bài nghe (Tapescript) và Đáp án được in riêng tại trang Đáp án của phiếu bài tập.
          </p>
        )}
      </main>
    </div>
  );
};
