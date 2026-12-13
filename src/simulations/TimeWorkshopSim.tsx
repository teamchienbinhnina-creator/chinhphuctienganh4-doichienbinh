import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { getLiveApprovedExtendedQuestions } from '../data/extendedQuestions';
import { ClockSVG } from '../question-engine/ClockSVG';
import { containsDigitOrNumericTime, gradeQuestion } from '../question-engine/grading';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { soundService } from '../services/soundService';

const HOUR_WORDS: Record<number, string> = {
  1: 'one',
  2: 'two',
  3: 'three',
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  10: 'ten',
  11: 'eleven',
  12: 'twelve',
};

const MIN_WORDS: Record<number, string> = {
  0: "o'clock",
  5: 'oh five',
  10: 'ten',
  15: 'fifteen',
  20: 'twenty',
  25: 'twenty-five',
  30: 'thirty',
  35: 'thirty-five',
  40: 'forty',
  45: 'forty-five',
  50: 'fifty',
  55: 'fifty-five',
};

function formatEnglishTime(hour: number, minute: number): string {
  const h = ((hour % 12) + 12) % 12 || 12;
  const m = Math.round(minute / 5) * 5 % 60;
  const hw = HOUR_WORDS[h] || String(h);
  if (m === 0) return `It’s ${hw} o’clock.`;
  return `It’s ${hw} ${MIN_WORDS[m] || m}.`;
}

export const TimeWorkshopSim: React.FC = () => {
  const { recordQuestionResult } = useGame();
  const { overlayVersion, isUnitVisible } = useAdmin();
  const [mode, setMode] = useState<'challenge' | 'sandbox'>('challenge');

  // Pull verified ClockSetting & ClockReading questions from Extended Bank
  const clockQuestions = useMemo(() => {
    void overlayVersion;
    return getLiveApprovedExtendedQuestions().filter(
      (q) =>
        isUnitVisible(q.unitId) &&
        (q.questionType === 'ClockSetting' || q.questionType === 'ClockReading')
    );
  }, [overlayVersion, isUnitVisible]);

  const [index, setIndex] = useState(0);
  const currentQ = clockQuestions[index];

  // State for ClockSetting drag value & ClockReading text answer
  const [clockValue, setClockValue] = useState<{ hour: number; minute: number }>({ hour: 12, minute: 0 });
  const [readInput, setReadInput] = useState('');
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    studentDisplay: string;
    correctDisplay: string;
  } | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  // Sandbox free-explore clock
  const [sandboxTime, setSandboxTime] = useState<{ hour: number; minute: number }>({ hour: 7, minute: 15 });

  const goToIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + clockQuestions.length) % clockQuestions.length;
    setIndex(wrapped);
    setClockValue({ hour: 12, minute: 0 });
    setReadInput('');
    setFeedback(null);
    soundService.playClick();
  };

  const hasInvalidNumeric =
    currentQ?.questionType === 'ClockReading' && containsDigitOrNumericTime(readInput);

  const handleCheck = () => {
    if (!currentQ) return;
    if (currentQ.questionType === 'ClockReading' && (!readInput.trim() || containsDigitOrNumericTime(readInput))) {
      return;
    }
    const rawAnswer = currentQ.questionType === 'ClockSetting' ? clockValue : readInput;
    const res = gradeQuestion(currentQ, rawAnswer);

    setFeedback({
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
    });

    recordQuestionResult({
      question: currentQ,
      isCorrect: res.isCorrect,
      studentDisplay: res.studentDisplay,
      correctDisplay: res.correctDisplay,
      sessionKey: 'sim-time-workshop',
    });

    if (res.isCorrect) {
      soundService.playCorrect();
      setSolvedIds((prev) => (prev.includes(currentQ.id) ? prev : [...prev, currentQ.id]));
    } else {
      soundService.playWrong();
    }
  };

  const handleRetrySame = () => {
    // Keep student's current clock position / input so they only adjust what's needed (never force restart)
    setFeedback(null);
    soundService.playClick();
  };

  // Window-level keyboard shortcuts in Challenge mode: Arrows adjust clock hands, R speaks prompt, Enter checks/advances
  useEffect(() => {
    if (mode !== 'challenge' || !currentQ) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isInput = Boolean(
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      );
      const isSlider = target?.getAttribute('role') === 'slider';

      if (e.key === 'Enter') {
        if (feedback?.isCorrect) {
          e.preventDefault();
          goToIndex(index + 1);
          return;
        }
        if (!isInput && currentQ.questionType === 'ClockSetting') {
          e.preventDefault();
          handleCheck();
        }
        return;
      }

      if (isInput || isSlider) return;

      if (currentQ.questionType === 'ClockSetting') {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          soundService.playClick();
          setClockValue((prev) => ({ hour: (prev.hour % 12) + 1, minute: prev.minute }));
          if (feedback && !feedback.isCorrect) setFeedback(null);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          soundService.playClick();
          setClockValue((prev) => ({ hour: prev.hour === 1 ? 12 : prev.hour - 1, minute: prev.minute }));
          if (feedback && !feedback.isCorrect) setFeedback(null);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          soundService.playClick();
          setClockValue((prev) => ({ hour: prev.hour, minute: (prev.minute + 5) % 60 }));
          if (feedback && !feedback.isCorrect) setFeedback(null);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          soundService.playClick();
          setClockValue((prev) => ({ hour: prev.hour, minute: (prev.minute + 55) % 60 }));
          if (feedback && !feedback.isCorrect) setFeedback(null);
        } else if (e.key.toUpperCase() === 'R') {
          e.preventDefault();
          soundService.speakEnglish(currentQ.questionText);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-5">
      {/* Learning Objective & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="space-y-0.5">
          <div className="text-xs font-extrabold text-[#0284C7]">
            UNIT 2 · TIME WORKSHOP · MỤC TIÊU HỌC TẬP
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Kéo thả chính xác kim giờ / kim phút (hoặc dùng phím mũi tên) và đọc giờ Tiếng Anh chuẩn mẫu <em>What time is it? – It’s ...</em>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setMode('challenge');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'challenge' ? 'bg-[#0284C7] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Thử thách ({solvedIds.length}/{clockQuestions.length})
          </button>
          <button
            type="button"
            onClick={() => {
              soundService.playClick();
              setMode('sandbox');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              mode === 'sandbox' ? 'bg-[#7C3AED] text-white' : 'text-slate-700 hover:bg-white'
            }`}
          >
            Xưởng tự khám phá
          </button>
        </div>
      </div>

      {mode === 'sandbox' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 rounded-3xl bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200">
            <ClockSVG
              hour={sandboxTime.hour}
              minute={sandboxTime.minute}
              interactive
              size={260}
              onChange={(h, m) => setSandboxTime({ hour: h, minute: m })}
            />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-purple-50 border-2 border-purple-200 space-y-3">
              <div className="text-xs font-extrabold text-[#7C3AED]">CÁCH ĐỌC GIỜ TIẾNG ANH TRỰC TIẾP</div>
              <div className="text-4xl font-display font-extrabold text-slate-900 tabular-nums">
                {sandboxTime.hour}:{String(sandboxTime.minute).padStart(2, '0')}
              </div>
              <div className="text-xl font-display font-extrabold text-[#0284C7]">
                {formatEnglishTime(sandboxTime.hour, sandboxTime.minute)}
              </div>
              <button
                type="button"
                onClick={() => soundService.speakEnglish(formatEnglishTime(sandboxTime.hour, sandboxTime.minute))}
                className="btn-3d btn-3d-purple px-5 py-2.5 text-sm whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe phát âm giờ này
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-semibold text-slate-700">
              <div className="font-extrabold text-slate-900">Mẹo điều khiển nhanh:</div>
              <div>• Chuột / Cảm ứng: Kéo vùng gần tâm để xoay kim giờ, vùng ngoài để xoay kim phút.</div>
              <div>• Bàn phím: Nhấn vào mặt đồng hồ rồi dùng ↑ / ↓ (±1 giờ), ← / → (±5 phút).</div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: '6:00 (Get up)', h: 6, m: 0 },
                { label: '6:45 (Breakfast)', h: 6, m: 45 },
                { label: '7:15 (School)', h: 7, m: 15 },
                { label: '9:30 (Bedtime)', h: 9, m: 30 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    soundService.playClick();
                    setSandboxTime({ hour: preset.h, minute: preset.m });
                    soundService.speakEnglish(formatEnglishTime(preset.h, preset.m));
                  }}
                  className="px-3 py-2 rounded-xl bg-white border-2 border-sky-200 text-xs font-bold text-slate-700 hover:border-[#0284C7] cursor-pointer whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : currentQ ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Stage */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center p-6 rounded-3xl bg-gradient-to-b from-sky-50 to-white border-2 border-sky-200 space-y-4">
            <div className="w-full flex items-center justify-between text-xs font-extrabold text-slate-500 tabular-nums">
              <span>
                Thử thách {index + 1} / {clockQuestions.length} ·{' '}
                {currentQ.questionType === 'ClockSetting' ? 'Kéo kim đồng hồ' : 'Đọc giờ đồng hồ'}
              </span>
              <span className="text-[#0284C7]">Level {currentQ.difficulty}</span>
            </div>

            {currentQ.questionType === 'ClockSetting' ? (
              <ClockSVG
                hour={clockValue.hour}
                minute={clockValue.minute}
                interactive
                size={250}
                onChange={(h, m) => {
                  setClockValue({ hour: h, minute: m });
                  if (feedback && !feedback.isCorrect) setFeedback(null);
                }}
              />
            ) : (
              <ClockSVG
                hour={currentQ.clockData?.hour || 7}
                minute={currentQ.clockData?.minute || 0}
                interactive={false}
                size={250}
              />
            )}
          </div>

          {/* Control & Concept Deck */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-white border-2 border-slate-200 space-y-3">
              <div className="text-xs font-extrabold text-slate-500">{currentQ.instruction}</div>
              <div className="text-xl font-display font-extrabold text-slate-900 leading-snug">
                {currentQ.questionText}
              </div>

              {currentQ.questionType === 'ClockSetting' && (
                <button
                  type="button"
                  onClick={() => soundService.speakEnglish(currentQ.questionText)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0284C7] hover:underline cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Nghe đề bài bằng Tiếng Anh
                </button>
              )}

              {currentQ.questionType === 'ClockReading' && (
                <div className="space-y-2 pt-1">
                  <label htmlFor="time-workshop-read-input" className="text-xs font-bold text-slate-600 block">
                    Nhập giờ hiển thị trên đồng hồ bằng chữ Tiếng Anh (không điền dạng số):
                  </label>
                  <input
                    id="time-workshop-read-input"
                    type="text"
                    value={readInput}
                    onChange={(e) => {
                      setReadInput(e.target.value);
                      if (feedback && !feedback.isCorrect) setFeedback(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (feedback?.isCorrect) goToIndex(index + 1);
                        else if (readInput.trim() && !hasInvalidNumeric) handleCheck();
                      }
                    }}
                    placeholder="Nhập giờ bằng chữ Tiếng Anh..."
                    className={`w-full px-4 py-3 rounded-xl border-2 focus:outline-none text-base font-bold text-slate-900 ${
                      hasInvalidNumeric
                        ? 'border-rose-400 focus:border-rose-500 bg-rose-50/50'
                        : 'border-sky-300 focus:border-[#0284C7] bg-sky-50/30'
                    }`}
                  />
                  {hasInvalidNumeric && (
                    <div className="flex items-start gap-1.5 text-xs font-bold text-rose-600">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Không được điền dạng số (giờ:phút). Em hãy viết giờ bằng chữ Tiếng Anh nhé!</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={currentQ.questionType === 'ClockReading' && (!readInput.trim() || hasInvalidNumeric)}
                  onClick={handleCheck}
                  className="btn-3d btn-3d-green flex-1 py-2.5 text-sm whitespace-nowrap"
                >
                  <Clock className="w-4 h-4" />
                  Kiểm tra đáp án
                </button>
                {feedback && !feedback.isCorrect && (
                  <button
                    type="button"
                    onClick={handleRetrySame}
                    className="btn-3d btn-3d-orange px-4 py-2.5 text-sm whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Chỉnh lại
                  </button>
                )}
              </div>
            </div>

            {feedback && (
              <div
                className={`p-4 rounded-2xl border-2 space-y-2 ${
                  feedback.isCorrect
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-rose-50 border-rose-300 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-2 font-display font-extrabold text-base">
                  {feedback.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Chính xác! +10 XP</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span>
                        {currentQ.questionType === 'ClockSetting'
                          ? 'Chưa khớp kim đồng hồ — em có thể xoay chỉnh tiếp ngay!'
                          : 'Chưa chính xác — em hãy kiểm tra lại cách viết giờ bằng chữ Tiếng Anh nhé!'}
                      </span>
                    </>
                  )}
                </div>
                <div className="text-xs font-bold">
                  Bạn chọn: <span className="underline">{feedback.studentDisplay}</span> · Đáp án:{' '}
                  <span className="text-emerald-700">{feedback.correctDisplay}</span>
                </div>
                <p className="text-xs font-semibold leading-relaxed">{currentQ.explanationVi}</p>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => goToIndex(index - 1)}
                className="btn-3d btn-3d-surface px-4 py-2 text-xs whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Câu trước
              </button>
              <button
                type="button"
                onClick={() => goToIndex(index + 1)}
                className="btn-3d btn-3d-sky px-5 py-2 text-xs whitespace-nowrap"
              >
                Câu tiếp theo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
