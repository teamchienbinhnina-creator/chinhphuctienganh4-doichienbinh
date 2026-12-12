import React, { useEffect, useState } from 'react';
import { Flame, RotateCcw, Sparkles, Trophy, Volume2 } from 'lucide-react';
import type { MemoryCardPair, MiniGameMeta } from './gamePool';
import { useGame } from '../game-engine/GameContext';
import { soundService } from '../services/soundService';
import { MiniGameIconArt } from './GameArt';
import { PetBadge } from '../components/AvatarPetArt';
import { VocabIllustration } from '../components/VocabIllustration';

interface MemoryCardsGameProps {
  meta: MiniGameMeta;
  pairs: MemoryCardPair[];
  onPlayAgain: () => void;
  onChangeSetup: () => void;
  onExit: () => void;
}

interface DeckCard {
  cardId: string;
  pairId: string;
  side: 'en' | 'vi';
  text: string;
  subText?: string;
  wordForAudio: string;
  category?: string;
}

function buildShuffledDeck(pairs: MemoryCardPair[]): DeckCard[] {
  const cards: DeckCard[] = [];
  pairs.forEach((p) => {
    cards.push({
      cardId: `${p.pairId}-en`,
      pairId: p.pairId,
      side: 'en',
      text: p.word,
      subText: p.ipa,
      wordForAudio: p.word,
      category: p.category,
    });
    cards.push({
      cardId: `${p.pairId}-vi`,
      pairId: p.pairId,
      side: 'vi',
      text: p.meaningVi,
      subText: `Unit ${p.unitNumber}`,
      wordForAudio: p.word,
      category: p.category,
    });
  });

  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export const MemoryCardsGame: React.FC<MemoryCardsGameProps> = ({
  meta,
  pairs,
  onPlayAgain,
  onChangeSetup,
  onExit,
}) => {
  const { progress, awardBonusOnce } = useGame();
  const [deck, setDeck] = useState<DeckCard[]>(() => buildShuffledDeck(pairs));
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [score, setScore] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [lastMatchedInfo, setLastMatchedInfo] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [bonusAwarded, setBonusAwarded] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);

  useEffect(() => {
    setDeck(buildShuffledDeck(pairs));
    setFlippedIds([]);
    setMatchedPairIds([]);
    setMoves(0);
    setCombo(0);
    setScore(0);
    setIsChecking(false);
    setLastMatchedInfo(null);
    setFinished(false);
    setBonusAwarded(false);
    setFocusedIndex(0);
  }, [pairs]);

  const handleFlip = (card: DeckCard) => {
    if (isChecking || finished) return;
    if (flippedIds.includes(card.cardId) || matchedPairIds.includes(card.pairId)) return;

    soundService.playCardFlip();
    const nextFlipped = [...flippedIds, card.cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      setIsChecking(true);
      setMoves((m) => m + 1);
      const firstCard = deck.find((c) => c.cardId === nextFlipped[0]);
      const secondCard = deck.find((c) => c.cardId === nextFlipped[1]);

      if (firstCard && secondCard && firstCard.pairId === secondCard.pairId) {
        const nextMatched = [...matchedPairIds, firstCard.pairId];
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setScore((s) => s + 100 + nextCombo * 25);
        setMatchedPairIds(nextMatched);
        setFlippedIds([]);
        setIsChecking(false);
        const pairObj = pairs.find((p) => p.pairId === firstCard.pairId);
        if (pairObj) {
          setLastMatchedInfo(`${pairObj.word} = ${pairObj.meaningVi}`);
          soundService.playCorrect();
          soundService.speakEnglish(pairObj.word);
        }

        if (nextMatched.length >= pairs.length) {
          setTimeout(() => {
            setFinished(true);
            soundService.playComplete();
            const awarded = awardBonusOnce(
              'minigame-win:memory-cards',
              45,
              30,
              'Hoàn thành Memory Cards!',
              2
            );
            setBonusAwarded(awarded);
            // Also grant small daily practice XP once per unique deck size/day
            awardBonusOnce(
              `memory-practice:${new Date().toISOString().slice(0, 10)}:${pairs.length}`,
              20,
              15,
              'Ôn tập thẻ từ vựng!'
            );
          }, 420);
        }
      } else {
        setCombo(0);
        setTimeout(() => {
          soundService.playWrong();
          setFlippedIds([]);
          setIsChecking(false);
        }, 780);
      }
    }
  };

  // Keyboard navigation across memory grid: Arrow keys move cursor, Enter/Space flips card
  useEffect(() => {
    if (finished || deck.length === 0) return;
    const cols = pairs.length >= 10 ? 5 : 4;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % deck.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev - 1 + deck.length) % deck.length);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + cols < deck.length ? prev + cols : prev % cols));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev - cols >= 0 ? prev - cols : deck.length - 1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        const card = deck[focusedIndex];
        if (card) {
          e.preventDefault();
          handleFlip(card);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished) {
    const efficiency = Math.min(100, Math.round((pairs.length / Math.max(1, moves)) * 100));
    return (
      <div className="quest-card p-6 sm:p-8 text-center space-y-6 animate-scene-enter max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-4">
          <MiniGameIconArt gameId="memory-cards" size={76} />
          <PetBadge
            petId={progress.petId}
            petAccessoryId={progress.petAccessoryId}
            mood="celebrate"
            size={84}
          />
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
            Tổng kết · Memory Cards
          </p>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 mt-1">
            Trí Nhớ Siêu Phàm! Đã ghép trọn {pairs.length} cặp từ!
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-pink-50 border-2 border-pink-200 p-3">
            <p className="text-xs font-extrabold text-pink-700">Điểm số</p>
            <p className="font-display text-2xl font-extrabold text-pink-900">{score}</p>
          </div>
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3">
            <p className="text-xs font-extrabold text-sky-700">Số lượt lật</p>
            <p className="font-display text-2xl font-extrabold text-sky-900">{moves}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-3">
            <p className="text-xs font-extrabold text-emerald-700">Độ chuẩn xác</p>
            <p className="font-display text-2xl font-extrabold text-emerald-900">{efficiency}%</p>
          </div>
        </div>

        {/* Review Matched Vocabulary */}
        <div className="rounded-2xl bg-slate-50 border-2 border-slate-200 p-4 text-left space-y-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Từ vựng em vừa ôn luyện (bấm để nghe phát âm)
          </p>
          <div className="flex flex-wrap gap-2">
            {pairs.map((p) => (
              <button
                key={p.pairId}
                type="button"
                onClick={() => soundService.speakEnglish(p.word)}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-sky-400 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-sky-500" />
                <span className="font-extrabold text-sky-800">{p.word}</span>
                <span className="text-slate-400">—</span>
                <span>{p.meaningVi}</span>
              </button>
            ))}
          </div>
        </div>

        {bonusAwarded && (
          <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 px-4 py-3 text-sm font-extrabold text-amber-900 flex items-center justify-center gap-2">
            <Trophy className="w-5 h-5 text-amber-600" />
            Thưởng chiến thắng Memory Cards: +45 XP · +30 Vàng · +2 Ngọc!
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onPlayAgain} className="btn-3d btn-3d-green px-6 py-3">
            <RotateCcw className="w-4 h-4" />
            Chơi ván mới
          </button>
          <button type="button" onClick={onChangeSetup} className="btn-3d btn-3d-sky px-5 py-3">
            Đổi Unit / Số cặp
          </button>
          <button type="button" onClick={onExit} className="btn-3d btn-3d-surface px-5 py-3">
            Về Khu Mini Games
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-scene-enter max-w-4xl mx-auto">
      {/* Header HUD */}
      <div className="quest-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <MiniGameIconArt gameId="memory-cards" size={46} />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-pink-600">
              Memory Cards · Đã ghép {matchedPairIds.length}/{pairs.length} cặp
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
              {meta.titleVi}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="px-3 py-1.5 rounded-xl bg-pink-50 border-2 border-pink-200 text-xs sm:text-sm font-extrabold text-pink-900">
            Điểm: {score}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 border-2 border-slate-200 text-xs sm:text-sm font-extrabold text-slate-700">
            Lượt: {moves}
          </span>
          {combo >= 2 && (
            <span className="px-2.5 py-1.5 rounded-xl bg-orange-100 border-2 border-orange-300 text-xs font-extrabold text-orange-800 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-orange-500" />x{combo}
            </span>
          )}
          <button
            type="button"
            onClick={onExit}
            className="btn-3d btn-3d-surface px-3 py-1.5 text-xs min-h-[36px]"
          >
            Thoát
          </button>
        </div>
      </div>

      {/* Live Match Banner */}
      {lastMatchedInfo && (
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 px-4 py-2.5 text-sm font-extrabold text-emerald-900 flex items-center justify-center gap-2 animate-badge-pop">
          <Sparkles className="w-4 h-4 text-emerald-600" />
          Ghép đúng: {lastMatchedInfo}
        </div>
      )}

      {/* Card Grid */}
      <div
        className={`grid gap-2.5 sm:gap-3 ${
          pairs.length >= 10
            ? 'grid-cols-4 sm:grid-cols-5'
            : pairs.length >= 8
              ? 'grid-cols-4'
              : 'grid-cols-3 sm:grid-cols-4'
        }`}
      >
        {deck.map((card, cardIdx) => {
          const isMatched = matchedPairIds.includes(card.pairId);
          const isFlipped = flippedIds.includes(card.cardId) || isMatched;
          const isFocused = focusedIndex === cardIdx;

          return (
            <button
              key={card.cardId}
              type="button"
              onClick={() => {
                setFocusedIndex(cardIdx);
                handleFlip(card);
              }}
              disabled={isMatched}
              className={`min-h-[96px] sm:min-h-[112px] p-2.5 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer select-none ${
                isFocused && !isMatched ? 'ring-4 ring-amber-400 ring-offset-1' : ''
              } ${
                isMatched
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950 scale-[0.98]'
                  : isFlipped
                    ? card.side === 'en'
                      ? 'bg-sky-50 border-sky-500 text-sky-950 shadow-md scale-[1.02]'
                      : 'bg-pink-50 border-pink-500 text-pink-950 shadow-md scale-[1.02]'
                    : 'bg-gradient-to-br from-violet-500 to-sky-500 border-violet-600 text-white shadow-[0_4px_0_#5B21B6] hover:-translate-y-0.5 active:translate-y-0.5'
              }`}
            >
              {isFlipped ? (
                <>
                  {card.side === 'en' ? (
                    <VocabIllustration
                      word={card.wordForAudio}
                      category={card.category}
                      className="w-11 h-11 sm:w-12 sm:h-12 mb-1 shrink-0"
                    />
                  ) : (
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md mb-1 ${
                        isMatched
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-pink-200 text-pink-900'
                      }`}
                    >
                      Tiếng Việt
                    </span>
                  )}
                  <span className="font-display font-extrabold text-xs sm:text-sm leading-tight break-words">
                    {card.text}
                  </span>
                  {card.subText && (
                    <span className="text-[10px] sm:text-[11px] font-semibold opacity-75 mt-0.5">
                      {card.subText}
                    </span>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center">
                  <span className="font-display text-2xl font-black opacity-90">?</span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-85 mt-0.5">
                    {card.side === 'en' ? 'EN' : 'VI'}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 font-medium text-center">
        Mẹo bàn phím: Dùng các phím mũi tên ← ↑ ↓ → để chọn thẻ và nhấn Enter hoặc Space để lật nhanh.
      </p>
    </div>
  );
};
