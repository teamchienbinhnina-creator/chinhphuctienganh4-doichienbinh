import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Delete,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { MiniGameMeta, WordPuzzleRound } from './gamePool';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { MiniGameIconArt } from './GameArt';
import { PetBadge } from '../components/AvatarPetArt';
import { VocabIllustration } from '../components/VocabIllustration';

interface WordPuzzleGameProps {
  meta: MiniGameMeta;
  rounds: WordPuzzleRound[];
  onPlayAgain: () => void;
  onChangeSetup: () => void;
  onExit: () => void;
}

export const WordPuzzleGame: React.FC<WordPuzzleGameProps> = ({
  meta,
  rounds,
  onPlayAgain,
  onChangeSetup,
  onExit,
}) => {
  const { progress, recordQuestionResult, awardBonusOnce } = useGame();
  const [sessionId] = useState(() => `mg-word-puzzle-${Date.now()}`);
  const [index, setIndex] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState(false);

  const current = rounds[index];
  const total = rounds.length;

  const builtWord = current
    ? pickedIndices.map((tileIdx) => current.scrambledLetters[tileIdx]).join('')
    : '';

  const handlePickTile = useCallback(
    (tileIdx: number) => {
      if (checkedStatus !== 'idle' || pickedIndices.includes(tileIdx)) return;
      soundService.playClick();
      setPickedIndices((prev) => [...prev, tileIdx]);
    },
    [checkedStatus, pickedIndices]
  );

  const handleRemoveLast = useCallback(() => {
    if (checkedStatus !== 'idle' || pickedIndices.length === 0) return;
    soundService.playClick();
    setPickedIndices((prev) => prev.slice(0, -1));
  }, [checkedStatus, pickedIndices.length]);

  const handleRemoveSlot = (slotPos: number) => {
    if (checkedStatus !== 'idle') return;
    soundService.playClick();
    setPickedIndices((prev) => prev.filter((_, i) => i !== slotPos));
  };

  const handleRevealNextLetter = () => {
    if (!current || checkedStatus !== 'idle') return;
    const targetPos = pickedIndices.length;
    if (targetPos >= current.word.length) return;
    const neededChar = current.word[targetPos];
    const matchTileIdx = current.scrambledLetters.findIndex(
      (ch, idx) => ch === neededChar && !pickedIndices.includes(idx)
    );
    if (matchTileIdx >= 0) {
      soundService.playPop();
      setPickedIndices((prev) => [...prev, matchTileIdx]);
      setHintsUsed((h) => h + 1);
    }
  };

  const handleCheck = useCallback(() => {
    if (!current || checkedStatus !== 'idle' || pickedIndices.length === 0) return;
    const isRight = builtWord.toUpperCase() === current.word.toUpperCase();
    setCheckedStatus(isRight ? 'correct' : 'wrong');

    if (isRight) {
      setScore((s) => s + 120);
      setCorrectCount((c) => c + 1);
      soundService.playCorrect();
      soundService.speakEnglish(current.displayWord);
    } else {
      soundService.playWrong();
    }

    if (current.sourceQuestion) {
      recordQuestionResult({
        question: current.sourceQuestion,
        isCorrect: isRight,
        studentDisplay: builtWord,
        correctDisplay: current.displayWord,
        sessionKey: sessionId,
      });
    } else if (isRight) {
      awardBonusOnce(`wp-word:${current.id}`, 10, 5, `Giải mã từ ${current.displayWord}!`);
    }
  }, [awardBonusOnce, builtWord, checkedStatus, current, pickedIndices.length, recordQuestionResult, sessionId]);

  const handleNext = useCallback(() => {
    soundService.playClick();
    if (index + 1 >= total) {
      setFinished(true);
      if (correctCount >= Math.ceil(total * 0.6)) {
        soundService.playComplete();
        const awarded = awardBonusOnce(
          'minigame-win:word-puzzle',
          45,
          30,
          'Hoàn thành Word Puzzle!',
          2
        );
        setBonusAwarded(awarded);
      }
      return;
    }
    setIndex((i) => i + 1);
    setPickedIndices([]);
    setCheckedStatus('idle');
  }, [awardBonusOnce, correctCount, index, total]);

  // Keyboard support: A-Z to pick matching tile, Backspace to delete, Escape to reset, Enter to check/next
  useEffect(() => {
    if (finished || !current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        if (checkedStatus === 'idle' && pickedIndices.length === current.word.length) {
          handleCheck();
        } else if (checkedStatus !== 'idle') {
          handleNext();
        }
        return;
      }
      if (checkedStatus !== 'idle') return;
      if (e.key === 'Escape' && pickedIndices.length > 0) {
        e.preventDefault();
        soundService.playClick();
        setPickedIndices([]);
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleRemoveLast();
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key)) {
        const upper = e.key.toUpperCase();
        const foundIdx = current.scrambledLetters.findIndex(
          (ch, idx) => ch === upper && !pickedIndices.includes(idx)
        );
        if (foundIdx >= 0) {
          e.preventDefault();
          handlePickTile(foundIdx);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [checkedStatus, current, finished, handleCheck, handleNext, handlePickTile, handleRemoveLast, pickedIndices]);

  if (finished) {
    const accuracy = Math.round((correctCount / Math.max(1, total)) * 100);
    const won = accuracy >= 60;
    return (
      <div className="quest-card p-6 sm:p-8 text-center space-y-6 animate-scene-enter max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-4">
          <MiniGameIconArt gameId="word-puzzle" size={76} />
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            mood={won ? 'celebrate' : 'encourage'}
            size={84}
          />
        </div>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
            Tổng kết · Word Puzzle
          </p>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            {won ? 'Bậc Thầy Ghép Chữ!' : 'Tiến bộ rất tốt! Thử thêm ván nữa nhé!'}
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
            <p className="text-xs font-extrabold text-emerald-700">Từ giải đúng</p>
            <p className="font-display text-2xl font-extrabold text-emerald-900">
              {correctCount}/{total}
            </p>
          </div>
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
            <p className="text-xs font-extrabold text-sky-700">Điểm số</p>
            <p className="font-display text-2xl font-extrabold text-sky-900">{score}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3">
            <p className="text-xs font-extrabold text-amber-700">Gợi ý đã dùng</p>
            <p className="font-display text-2xl font-extrabold text-amber-900">{hintsUsed}</p>
          </div>
        </div>

        {bonusAwarded && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-extrabold text-amber-900 flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600" />
            Thưởng chiến thắng Word Puzzle: +45 XP · +30 Vàng · +2 Ngọc!
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onPlayAgain} className="btn-3d btn-3d-green px-6 py-3">
            <RotateCcw className="w-4 h-4" />
            Chơi ván mới
          </button>
          <button type="button" onClick={onChangeSetup} className="btn-3d btn-3d-sky px-5 py-3">
            Đổi Unit / Độ khó
          </button>
          <button type="button" onClick={onExit} className="btn-3d btn-3d-surface px-5 py-3">
            Về Khu Mini Games
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <div className="space-y-4 animate-scene-enter max-w-3xl mx-auto">
      {/* Header HUD */}
      <div className="quest-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MiniGameIconArt gameId="word-puzzle" size={46} />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              Word Puzzle · Từ {index + 1}/{total}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              {meta.titleVi}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 border-2 border-emerald-200 text-sm font-extrabold text-emerald-900">
            Điểm: {score}
          </span>
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-xs min-h-[36px]"
          >
            Thoát
          </button>
        </div>
      </div>

      {/* Main Puzzle Stage */}
      <div className="quest-card p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <VocabIllustration
              word={current.displayWord}
              category={current.category}
              className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
            />
            <div className="min-w-0">
              <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-white text-emerald-700 border border-emerald-200 inline-block">
                {current.unitId.toUpperCase()} · {current.word.length} chữ cái
                {current.displayWord.includes(' ') ? ' (cụm từ)' : ''}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1.5 leading-tight">
                {current.meaningVi}
              </h3>
              <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5">
                {current.hintVi}
                {current.ipa ? ` · ${current.ipa}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(current.displayWord)}
            className="btn-3d btn-3d-sky px-4 py-2.5 text-sm shrink-0 whitespace-nowrap self-start sm:self-center"
          >
            <Volume2 className="w-4 h-4" />
            Nghe phát âm
          </button>
        </div>

        {/* Target Letter Slots (supports single words & multi-word phrases cleanly) */}
        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {(() => {
            let slotCursor = 0;
            return current.displayWord.split('').map((rawChar, rawIdx) => {
              if (!/^[a-zA-Z]$/.test(rawChar)) {
                if (rawChar === ' ') {
                  return <div key={`sp-${rawIdx}`} className="w-5 sm:w-7" aria-hidden="true" />;
                }
                return (
                  <span
                    key={`punc-${rawIdx}`}
                    className="text-2xl font-display font-extrabold text-slate-500 px-0.5"
                  >
                    {rawChar}
                  </span>
                );
              }

              const slotIdx = slotCursor;
              slotCursor += 1;
              const tileIdx = pickedIndices[slotIdx];
              const char = tileIdx !== undefined ? current.scrambledLetters[tileIdx] : '';
              const slotStyle =
                checkedStatus === 'correct'
                  ? 'bg-emerald-500 border-emerald-600 text-white'
                  : checkedStatus === 'wrong'
                    ? 'bg-amber-100 border-amber-400 text-amber-950'
                    : char
                      ? 'bg-[#0284C7] border-[#0369A1] text-white shadow-[0_4px_0_#0369A1]'
                      : 'bg-sky-50/80 border-dashed border-sky-300 text-[#0284C7]';

              return (
                <button
                  key={`slot-${slotIdx}`}
                  type="button"
                  disabled={!char || checkedStatus !== 'idle'}
                  onClick={() => handleRemoveSlot(slotIdx)}
                  className={`w-11 h-12 sm:w-14 sm:h-15 rounded-2xl border-2 font-letter text-[24px] sm:text-[30px] font-bold leading-none flex items-center justify-center transition-all ${slotStyle} ${
                    char && checkedStatus === 'idle' ? 'cursor-pointer hover:scale-95' : ''
                  }`}
                >
                  {char ? char : <span className="font-sans text-xs sm:text-sm font-bold">{slotIdx + 1}</span>}
                </button>
              );
            });
          })()}
        </div>

        {/* Scrambled Letter Tiles */}
        <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-5">
          <p className="text-sm font-bold text-slate-600 text-center mb-3.5">
            Chạm các viên gạch chữ cái (hoặc gõ phím A–Z, Backspace xóa, Esc xếp lại, Enter kiểm tra)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {current.scrambledLetters.map((letter, tileIdx) => {
              const used = pickedIndices.includes(tileIdx);
              return (
                <button
                  key={`${tileIdx}-${letter}`}
                  type="button"
                  disabled={used || checkedStatus !== 'idle'}
                  onClick={() => handlePickTile(tileIdx)}
                  className={`w-13 h-14 sm:w-15 sm:h-15 rounded-2xl font-letter text-[28px] sm:text-[32px] font-bold leading-none flex items-center justify-center border-2 transition-all ${
                    used
                      ? 'bg-slate-200 border-slate-300 text-slate-500 opacity-50 scale-90'
                      : 'bg-white border-slate-300 text-slate-900 shadow-[0_4px_0_#CBD5E1] hover:border-[#0284C7] hover:bg-sky-50 hover:-translate-y-0.5 active:translate-y-0.5 cursor-pointer'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Controls */}
        {checkedStatus === 'idle' ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRemoveLast}
                disabled={pickedIndices.length === 0}
                className="btn-3d btn-3d-surface px-4 py-2.5 text-sm"
              >
                <Delete className="w-4 h-4" />
                Xóa chữ cuối
              </button>
              <button
                type="button"
                onClick={handleRevealNextLetter}
                disabled={pickedIndices.length >= current.word.length}
                className="btn-3d btn-3d-gold px-4 py-2.5 text-sm"
              >
                <Lightbulb className="w-4 h-4" />
                Gợi ý 1 chữ
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheck}
              disabled={pickedIndices.length < current.word.length}
              className="btn-3d btn-3d-green px-6 py-2.5 text-base"
            >
              Kiểm tra đáp án
              <span className="hidden sm:inline text-xs opacity-80 font-bold ml-1">[Enter]</span>
            </button>
          </div>
        ) : (
          <div
            className={`rounded-2xl border-2 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-badge-pop ${
              checkedStatus === 'correct'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {checkedStatus === 'correct' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-display font-extrabold text-base">
                  {checkedStatus === 'correct'
                    ? `Chính xác! Từ đúng là ${current.displayWord}`
                    : `Gần đúng rồi! Đáp án chuẩn là: ${current.displayWord}`}
                  {current.ipa && (
                    <span className="ml-2 font-mono text-sm font-bold opacity-80">{current.ipa}</span>
                  )}
                </p>
                {current.example && (
                  <p className="text-sm font-semibold opacity-90 mt-0.5">
                    Ví dụ: {current.example}
                  </p>
                )}
                {checkedStatus === 'wrong' && (
                  <p className="text-xs font-bold text-amber-800 mt-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Em vẫn chuyển sang từ tiếp theo bình thường nhé!
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="btn-3d btn-3d-sky px-5 py-2.5 text-sm shrink-0"
            >
              {index + 1 >= total ? 'Xem tổng kết' : 'Từ tiếp theo'}
              <span className="hidden sm:inline text-xs opacity-80 font-bold">[Enter]</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
