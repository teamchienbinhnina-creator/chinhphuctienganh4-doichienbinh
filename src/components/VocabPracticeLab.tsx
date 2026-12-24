import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Lightbulb,
  Link2,
  PenLine,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  Undo2,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { UnitMeta, VocabItem } from '../types/curriculum';
import { getStarterUnitForGrade, getUnitsForGrade } from '../data/gradeRegistry';
import { VocabIllustration } from './VocabIllustration';
import { soundService } from '../services/soundService';
import { useGame } from '../game-engine/GameContext';
import { useAdmin } from '../game-engine/AdminContext';
import { useGrade } from '../game-engine/GradeContext';

type DrillMode = 'scramble' | 'fill' | 'matching';
type ScopeMode = 'unit' | 'all';

interface VocabPracticeLabProps {
  unit: UnitMeta;
}

interface ScopedVocab extends VocabItem {
  unitNumber: number;
}

interface RoundHistoryEntry {
  recent: string[];
  last: string[];
}

interface ActiveRound {
  nonce: number;
  roundNumber: number;
  mode: DrillMode;
  scope: ScopeMode;
  unitId: string;
  items: ScopedVocab[];
}

function randomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return buf[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isAlpha(ch: string): boolean {
  return /^[a-zA-Z]$/.test(ch);
}

const ROUND_SIZE = 6;
const MATCH_PAIRS = 5;

function formatUnitLabel(unitNumber: number): string {
  return unitNumber === 0 ? 'Starter' : `Unit ${unitNumber}`;
}

function getPoolForScope(
  scope: ScopeMode,
  unit: UnitMeta,
  mode: DrillMode,
  allowedUnits?: UnitMeta[]
): ScopedVocab[] {
  const allScopeUnits =
    allowedUnits && allowedUnits.length > 0 ? allowedUnits : [unit];
  const rawPool: ScopedVocab[] =
    scope === 'unit'
      ? unit.vocabulary.map((v) => ({ ...v, unitNumber: unit.number }))
      : allScopeUnits.flatMap((u) =>
          u.vocabulary.map((v) => ({ ...v, unitNumber: u.number }))
        );

  // Deduplicate words that appear in multiple units (e.g. May, mountains, watch TV)
  const seenWords = new Set<string>();
  const basePool = rawPool.filter((v) => {
    const key = v.word.trim().toLowerCase();
    if (seenWords.has(key)) return false;
    seenWords.add(key);
    return true;
  });

  if (mode === 'matching') {
    return basePool;
  }

  // Filter concise words (2..15 alpha chars) for Scramble & Fill so spelling stays fun for Grade 4
  return basePool.filter((v) => {
    const alphaLen = v.word.replace(/[^a-zA-Z]/g, '').length;
    return alphaLen >= 2 && alphaLen <= 15;
  });
}

function pickRandomizedRound(
  pool: ScopedVocab[],
  count: number,
  history?: RoundHistoryEntry
): { items: ScopedVocab[]; nextHistory: RoundHistoryEntry } {
  const targetCount = Math.min(count, pool.length);
  if (targetCount === 0) {
    return { items: [], nextHistory: { recent: [], last: [] } };
  }

  const recentSet = new Set(history?.recent ?? []);
  const lastWords = history?.last ?? [];
  const lastSet = new Set(lastWords);
  const previousFirstWord = lastWords[0] ?? null;

  // 3-tier priority: unseen words first, then older seen words, then previous round's words
  const fresh = pool.filter((item) => !recentSet.has(item.word));
  const older = pool.filter((item) => recentSet.has(item.word) && !lastSet.has(item.word));
  const fromLast = pool.filter((item) => lastSet.has(item.word));

  const orderedCandidates = [...shuffle(fresh), ...shuffle(older), ...shuffle(fromLast)];
  const chosen = shuffle(orderedCandidates.slice(0, targetCount));

  // Guarantee the first question differs from the previous round's first question when possible
  if (chosen.length > 1 && previousFirstWord && chosen[0].word === previousFirstWord) {
    const swapIdx = 1 + randomInt(chosen.length - 1);
    [chosen[0], chosen[swapIdx]] = [chosen[swapIdx], chosen[0]];
  }

  // Guarantee the exact question sequence does not repeat identically on small pools
  if (
    chosen.length > 1 &&
    lastWords.length === chosen.length &&
    chosen.every((item, idx) => item.word === lastWords[idx])
  ) {
    const rotated = [...chosen.slice(1), chosen[0]];
    chosen.splice(0, chosen.length, ...rotated);
  }

  const chosenWords = chosen.map((item) => item.word);
  const mergedRecent = [...(history?.recent ?? []).filter((w) => !chosenWords.includes(w)), ...chosenWords];
  // Once the student has cycled through the whole pool, reset history to only the latest round
  const nextRecent = mergedRecent.length >= pool.length ? chosenWords : mergedRecent;

  return {
    items: chosen,
    nextHistory: {
      recent: nextRecent,
      last: chosenWords,
    },
  };
}

function buildNextRound(
  nextMode: DrillMode,
  nextScope: ScopeMode,
  nextUnit: UnitMeta,
  nextRoundNumber: number,
  historyMap: Record<string, RoundHistoryEntry>,
  nextNonce: number,
  allowedUnits?: UnitMeta[]
): { round: ActiveRound; nextHistoryMap: Record<string, RoundHistoryEntry> } {
  const pool = getPoolForScope(nextScope, nextUnit, nextMode, allowedUnits);
  const count = nextMode === 'matching' ? MATCH_PAIRS : ROUND_SIZE;
  const bucketKey = `${nextMode}:${nextScope}:${nextScope === 'unit' ? nextUnit.id : 'all'}`;
  const { items, nextHistory } = pickRandomizedRound(pool, count, historyMap[bucketKey]);
  return {
    round: {
      nonce: nextNonce,
      roundNumber: nextRoundNumber,
      mode: nextMode,
      scope: nextScope,
      unitId: nextUnit.id,
      items,
    },
    nextHistoryMap: {
      ...historyMap,
      [bucketKey]: nextHistory,
    },
  };
}

export const VocabPracticeLab: React.FC<VocabPracticeLabProps> = ({ unit }) => {
  const { awardBonusOnce } = useGame();
  const { isVocabUnitVisible } = useAdmin();
  const { activeGrade } = useGrade();
  const [mode, setMode] = useState<DrillMode>('scramble');
  const [scope, setScope] = useState<ScopeMode>('unit');

  const allowedVocabUnits = useMemo(
    () =>
      [getStarterUnitForGrade(activeGrade), ...getUnitsForGrade(activeGrade)].filter((u) =>
        isVocabUnitVisible(u.id)
      ),
    [activeGrade, isVocabUnitVisible]
  );

  const [session, setSession] = useState<{
    activeRound: ActiveRound;
    historyMap: Record<string, RoundHistoryEntry>;
    nonce: number;
  }>(() => {
    const { round, nextHistoryMap } = buildNextRound('scramble', 'unit', unit, 1, {}, 1, allowedVocabUnits);
    return { activeRound: round, historyMap: nextHistoryMap, nonce: 1 };
  });

  const { activeRound } = session;

  // When the user selects a different Unit while in 'unit' scope, generate a fresh randomized round
  useEffect(() => {
    if (activeRound.unitId !== unit.id && scope === 'unit') {
      setSession((prev) => {
        const nextNonce = prev.nonce + 1;
        const { round, nextHistoryMap } = buildNextRound(
          mode,
          scope,
          unit,
          1,
          prev.historyMap,
          nextNonce,
          allowedVocabUnits
        );
        return { activeRound: round, historyMap: nextHistoryMap, nonce: nextNonce };
      });
    }
  }, [activeRound.unitId, mode, scope, unit, allowedVocabUnits]);

  const handleRewardRound = useCallback(
    (drillKey: string, scoreRatio: number) => {
      if (scoreRatio < 0.5) return;
      const scopeTag = scope === 'unit' ? unit.id : 'all-units';
      const xp = scoreRatio === 1 ? 30 : 20;
      const gold = scoreRatio === 1 ? 15 : 10;
      awardBonusOnce(
        `vocab-lab:${drillKey}:${scopeTag}:${activeRound.nonce}`,
        xp,
        gold,
        `Hoàn thành luyện từ vựng (${scope === 'unit' ? formatUnitLabel(unit.number) : 'Tổng hợp 20 Unit'})!`,
        scoreRatio === 1 ? 1 : 0
      );
    },
    [activeRound.nonce, awardBonusOnce, scope, unit.id, unit.number]
  );

  const startFreshRound = useCallback(() => {
    soundService.playClick();
    setSession((prev) => {
      const nextNonce = prev.nonce + 1;
      const { round, nextHistoryMap } = buildNextRound(
        mode,
        scope,
        unit,
        prev.activeRound.roundNumber + 1,
        prev.historyMap,
        nextNonce,
        allowedVocabUnits
      );
      return { activeRound: round, historyMap: nextHistoryMap, nonce: nextNonce };
    });
  }, [mode, scope, unit, allowedVocabUnits]);

  const handleChangeMode = (nextMode: DrillMode) => {
    soundService.playClick();
    setMode(nextMode);
    setSession((prev) => {
      const nextNonce = prev.nonce + 1;
      const { round, nextHistoryMap } = buildNextRound(
        nextMode,
        scope,
        unit,
        1,
        prev.historyMap,
        nextNonce,
        allowedVocabUnits
      );
      return { activeRound: round, historyMap: nextHistoryMap, nonce: nextNonce };
    });
  };

  const handleChangeScope = (nextScope: ScopeMode) => {
    soundService.playClick();
    setScope(nextScope);
    setSession((prev) => {
      const nextNonce = prev.nonce + 1;
      const { round, nextHistoryMap } = buildNextRound(
        mode,
        nextScope,
        unit,
        1,
        prev.historyMap,
        nextNonce,
        allowedVocabUnits
      );
      return { activeRound: round, historyMap: nextHistoryMap, nonce: nextNonce };
    });
  };

  return (
    <div className="space-y-4">
      {/* Compact Mode & Scope Toolbar */}
      <div className="rounded-2xl bg-white border border-slate-200/90 px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 rounded-xl">
          {(
            [
              { id: 'scramble', label: 'Ghép chữ cái', icon: Shuffle },
              { id: 'fill', label: 'Điền chữ cái', icon: PenLine },
              { id: 'matching', label: 'Ghép nối', icon: Link2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChangeMode(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 text-xs font-bold">
            <button
              type="button"
              onClick={() => handleChangeScope('unit')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer whitespace-nowrap transition-colors ${
                scope === 'unit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {formatUnitLabel(unit.number)} ({unit.vocabulary.length})
            </button>
            <button
              type="button"
              onClick={() => handleChangeScope('all')}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer whitespace-nowrap transition-colors ${
                scope === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tổng hợp (HK1 &amp; HK2)
            </button>
          </div>

          <button
            type="button"
            onClick={startFreshRound}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#0284C7]" />
            Đổi bộ từ
          </button>
        </div>
      </div>

      {/* Active Drill Body */}
      {mode === 'scramble' && activeRound.mode === 'scramble' && (
        <ScrambleDrill
          key={`scramble-${activeRound.nonce}`}
          items={activeRound.items}
          roundNumber={activeRound.roundNumber}
          onComplete={(ratio) => handleRewardRound('scramble', ratio)}
          onNextRound={startFreshRound}
        />
      )}

      {mode === 'fill' && activeRound.mode === 'fill' && (
        <FillLettersDrill
          key={`fill-${activeRound.nonce}`}
          items={activeRound.items}
          roundNumber={activeRound.roundNumber}
          onComplete={(ratio) => handleRewardRound('fill', ratio)}
          onNextRound={startFreshRound}
        />
      )}

      {mode === 'matching' && activeRound.mode === 'matching' && (
        <MatchingDrill
          key={`matching-${activeRound.nonce}`}
          pairs={activeRound.items}
          roundNumber={activeRound.roundNumber}
          onComplete={(ratio) => handleRewardRound('matching', ratio)}
          onNextRound={startFreshRound}
        />
      )}
    </div>
  );
};

// ============================================================================
// DRILL 1: GHÉP CHỮ CÁI (LETTER SCRAMBLE)
// ============================================================================
interface LetterTile {
  id: string;
  char: string;
}

const ScrambleDrill: React.FC<{
  items: ScopedVocab[];
  roundNumber: number;
  onComplete: (scoreRatio: number) => void;
  onNextRound: () => void;
}> = ({ items, roundNumber, onComplete, onNextRound }) => {
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<LetterTile[]>([]);
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = items[index];

  // Extract only A-Z letters for tiles, while showing spaces/hyphens/apostrophes automatically in slots
  const targetLetters = useMemo(() => {
    if (!current) return [];
    return current.word.split('').filter((c) => isAlpha(c));
  }, [current]);

  const scrambledTiles = useMemo<LetterTile[]>(() => {
    if (!current) return [];
    const base = targetLetters.map((char, idx) => ({
      id: `${current.word}-${roundNumber}-${index}-${idx}`,
      char: char.toLowerCase(),
    }));
    const targetLower = targetLetters.join('').toLowerCase();
    const hasDistinctChars = new Set(targetLower.split('')).size > 1;

    let mixed = shuffle(base);
    if (hasDistinctChars) {
      for (let attempt = 0; attempt < 12; attempt += 1) {
        if (mixed.map((t) => t.char).join('') !== targetLower) break;
        mixed = shuffle(base);
      }
      if (mixed.map((t) => t.char).join('') === targetLower) {
        const diffIdx = mixed.findIndex((t) => t.char !== mixed[0].char);
        if (diffIdx > 0) {
          [mixed[0], mixed[diffIdx]] = [mixed[diffIdx], mixed[0]];
        }
      }
    }
    return mixed;
  }, [current, index, roundNumber, targetLetters]);

  const placedIds = new Set(placed.map((t) => t.id));
  const remaining = scrambledTiles.filter((t) => !placedIds.has(t.id));

  const placeTile = (tile: LetterTile) => {
    if (checked || placedIds.has(tile.id)) return;
    soundService.playClick();
    setPlaced((prev) => [...prev, tile]);
  };

  const removeTile = (tileId: string) => {
    if (checked) return;
    soundService.playClick();
    setPlaced((prev) => prev.filter((t) => t.id !== tileId));
  };

  const handleHint = () => {
    if (checked || placed.length >= targetLetters.length) return;
    const neededChar = targetLetters[placed.length].toLowerCase();
    const match = remaining.find((t) => t.char === neededChar);
    if (match) {
      placeTile(match);
    }
  };

  const handleCheck = () => {
    if (!current || checked || placed.length < targetLetters.length) return;
    const studentLetters = placed.map((t) => t.char).join('').toLowerCase();
    const expectedLetters = targetLetters.join('').toLowerCase();
    const isOk = studentLetters === expectedLetters;
    setChecked(isOk ? 'correct' : 'wrong');
    if (isOk) {
      setCorrectCount((c) => c + 1);
      soundService.playCorrect();
      soundService.speakEnglish(current.word);
    } else {
      soundService.playWrong();
    }
  };

  const handleNext = () => {
    soundService.playClick();
    if (index + 1 >= items.length) {
      setFinished(true);
      soundService.playComplete();
      onComplete(correctCount / Math.max(1, items.length));
    } else {
      setIndex((i) => i + 1);
      setPlaced([]);
      setChecked(null);
    }
  };

  // Keyboard support for Scramble
  useEffect(() => {
    if (finished || !current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        if (checked) {
          e.preventDefault();
          handleNext();
        } else if (placed.length === targetLetters.length) {
          e.preventDefault();
          handleCheck();
        }
        return;
      }
      if (checked) return;
      if (e.key === 'Backspace' && placed.length > 0) {
        e.preventDefault();
        soundService.playClick();
        setPlaced((prev) => prev.slice(0, -1));
        return;
      }
      if (e.key.length === 1 && isAlpha(e.key)) {
        const match = remaining.find((t) => t.char === e.key.toLowerCase());
        if (match) {
          e.preventDefault();
          placeTile(match);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished) {
    return (
      <DrillSummaryCard
        title="Hoàn thành lượt Ghép chữ cái!"
        correct={correctCount}
        total={items.length}
        onPlayAgain={onNextRound}
      />
    );
  }

  if (!current) return null;

  // Map word characters to slot indices
  let letterCursor = 0;

  return (
    <div className="quest-card p-5 sm:p-7 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-500 border-b border-slate-100 pb-3">
        <span className="text-[#0284C7]">Ghép chữ cái tạo từ vựng đúng · Lượt {roundNumber}</span>
        <span className="tabular-nums">
          Từ {index + 1}/{items.length} · Đúng {correctCount}
        </span>
      </div>

      {/* Visual Prompt Card */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-sky-50/70 border border-sky-200 rounded-2xl p-4">
        <VocabIllustration word={current.word} category={current.category} className="w-24 h-24 shrink-0" />
        <div className="flex-1 text-center sm:text-left space-y-1">
          <div className="text-xs font-extrabold text-[#7C3AED]">
            {formatUnitLabel(current.unitNumber)} · Nhìn hình và nghĩa để ghép từ Tiếng Anh
          </div>
          <div className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {current.meaningVi}
          </div>
          {current.ipa && (
            <div className="text-sm font-mono font-semibold text-purple-700">
              Phiên âm gợi ý: {current.ipa}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => soundService.speakEnglish(current.word)}
          className="btn-3d btn-3d-sky px-4 py-2.5 text-sm shrink-0 whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4" />
          Nghe phát âm
        </button>
      </div>

      {/* Target Word Slots */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-wrap items-center justify-center gap-2">
        {current.word.split('').map((ch, rawIdx) => {
          if (!isAlpha(ch)) {
            if (ch === ' ') {
              return <div key={`sp-${rawIdx}`} className="w-5 sm:w-7" aria-hidden="true" />;
            }
            return (
              <span
                key={`punc-${rawIdx}`}
                className="text-2xl font-display font-extrabold text-slate-500 px-0.5"
              >
                {ch}
              </span>
            );
          }

          const slotIndex = letterCursor;
          letterCursor += 1;
          const tile = placed[slotIndex];
          const isNext = !checked && slotIndex === placed.length;

          if (tile) {
            let slotCls = 'bg-[#0284C7] border-[#0369A1] text-white shadow-[0_4px_0_#0369A1]';
            if (checked === 'correct') {
              slotCls = 'bg-emerald-500 border-emerald-700 text-white shadow-[0_4px_0_#15803D]';
            } else if (checked === 'wrong') {
              const charRight = tile.char === ch.toLowerCase();
              slotCls = charRight
                ? 'bg-emerald-500 border-emerald-700 text-white'
                : 'bg-rose-500 border-rose-700 text-white';
            }
            return (
              <button
                key={tile.id}
                type="button"
                disabled={Boolean(checked)}
                onClick={() => removeTile(tile.id)}
                className={`w-11 h-12 sm:w-13 sm:h-14 rounded-xl border-2 font-letter font-bold text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer disabled:cursor-default ${slotCls}`}
              >
                {tile.char}
              </button>
            );
          }

          return (
            <div
              key={`empty-${rawIdx}`}
              className={`w-11 h-12 sm:w-13 sm:h-14 rounded-xl border-2 border-dashed flex items-center justify-center text-xs font-extrabold select-none ${
                isNext
                  ? 'bg-white border-[#0284C7] text-[#0284C7] ring-2 ring-sky-200'
                  : 'bg-white/90 border-slate-300 text-slate-600'
              }`}
            >
              {slotIndex + 1}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {!checked && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={placed.length >= targetLetters.length}
            className="btn-3d btn-3d-surface px-3.5 py-2 text-xs sm:text-sm"
          >
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Gợi ý 1 chữ
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setPlaced((p) => p.slice(0, -1));
              }}
              disabled={placed.length === 0}
              className="btn-3d btn-3d-surface px-3.5 py-2 text-xs sm:text-sm"
            >
              <Undo2 className="w-4 h-4" />
              Hoàn tác
            </button>
            <button
              type="button"
              onClick={() => {
                soundService.playClick();
                setPlaced([]);
              }}
              disabled={placed.length === 0}
              className="btn-3d btn-3d-surface px-3.5 py-2 text-xs sm:text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Xếp lại
            </button>
          </div>
        </div>
      )}

      {/* Letter Pool */}
      <div className="p-4 rounded-2xl bg-sky-50/50 border border-sky-200 flex flex-wrap items-center justify-center gap-2.5 min-h-[76px]">
        {remaining.length === 0 ? (
          <span className="text-sm font-bold text-emerald-700">
            Đã xếp đủ chữ cái! Nhấn “Kiểm tra” bên dưới nhé.
          </span>
        ) : (
          remaining.map((tile) => (
            <button
              key={tile.id}
              type="button"
              disabled={Boolean(checked)}
              onClick={() => placeTile(tile)}
              className="w-12 h-13 sm:w-14 sm:h-14 rounded-xl bg-white border-2 border-slate-300 text-slate-900 font-letter font-bold text-2xl sm:text-3xl flex items-center justify-center shadow-[0_4px_0_#CBD5E1] hover:border-[#0284C7] hover:bg-sky-50 cursor-pointer disabled:opacity-50"
            >
              {tile.char}
            </button>
          ))
        )}
      </div>

      {/* Feedback Banner */}
      {checked && (
        <div
          className={`p-4 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
            checked === 'correct'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-amber-50 border-amber-400 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {checked === 'correct' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
            )}
            <div>
              <div className="font-display font-extrabold text-lg">
                {checked === 'correct'
                  ? `Chính xác! ${current.word}`
                  : `Đáp án đúng là: ${current.word}`}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-700">
                Ví dụ: {current.example}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(current.word)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#0284C7] flex items-center justify-center cursor-pointer"
            title="Nghe lại từ"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Primary Action */}
      <div className="flex justify-end pt-1">
        {!checked ? (
          <button
            type="button"
            disabled={placed.length < targetLetters.length}
            onClick={handleCheck}
            className="btn-3d btn-3d-green px-7 py-3 text-base"
          >
            Kiểm tra
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="btn-3d btn-3d-sky px-7 py-3 text-base"
          >
            {index + 1 >= items.length ? 'Xem kết quả' : 'Từ tiếp theo →'}
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// DRILL 2: ĐIỀN CHỮ CÁI CÒN THIẾU (FILL MISSING LETTERS)
// ============================================================================
const DISTRACTOR_LETTERS = 'aeiourstlnmcbdgphk';

const FillLettersDrill: React.FC<{
  items: ScopedVocab[];
  roundNumber: number;
  onComplete: (scoreRatio: number) => void;
  onNextRound: () => void;
}> = ({ items, roundNumber, onComplete, onNextRound }) => {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState<'correct' | 'wrong' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = items[index];

  // Choose 1 to 4 random letter indices to hide (preferring interior letters so students get clear anchors)
  const hiddenIndices = useMemo<number[]>(() => {
    if (!current) return [];
    const alphaPositions = current.word
      .split('')
      .map((ch, idx) => (isAlpha(ch) ? idx : -1))
      .filter((idx) => idx >= 0);

    const hideCount =
      alphaPositions.length <= 3 ? 1 : alphaPositions.length <= 6 ? 2 : alphaPositions.length <= 10 ? 3 : 4;
    // Prefer non-first letters when possible
    const candidates = alphaPositions.length > 2 ? alphaPositions.slice(1) : alphaPositions;
    return shuffle(candidates)
      .slice(0, hideCount)
      .sort((a, b) => a - b);
  }, [current, index, roundNumber]);

  // Letter bank: exact needed letters + 4 random distractors, shuffled
  const letterBank = useMemo<string[]>(() => {
    if (!current) return [];
    const needed = hiddenIndices.map((pos) => current.word[pos].toLowerCase());
    const extras: string[] = [];
    for (const ch of shuffle(DISTRACTOR_LETTERS.split(''))) {
      if (extras.length >= 4) break;
      if (!needed.includes(ch)) extras.push(ch);
    }
    return shuffle([...needed, ...extras]);
  }, [current, hiddenIndices, index, roundNumber]);

  const nextEmptySlot = hiddenIndices.find((pos) => !answers[pos]);
  const allFilled = hiddenIndices.every((pos) => Boolean(answers[pos]));

  const fillNextSlot = (letter: string) => {
    if (checked || nextEmptySlot === undefined) return;
    soundService.playClick();
    setAnswers((prev) => ({ ...prev, [nextEmptySlot]: letter.toLowerCase() }));
  };

  const clearSlot = (pos: number) => {
    if (checked) return;
    soundService.playClick();
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[pos];
      return next;
    });
  };

  const handleCheck = () => {
    if (!current || checked || !allFilled) return;
    const isOk = hiddenIndices.every(
      (pos) => (answers[pos] || '').toLowerCase() === current.word[pos].toLowerCase()
    );
    setChecked(isOk ? 'correct' : 'wrong');
    if (isOk) {
      setCorrectCount((c) => c + 1);
      soundService.playCorrect();
      soundService.speakEnglish(current.word);
    } else {
      soundService.playWrong();
    }
  };

  const handleNext = () => {
    soundService.playClick();
    if (index + 1 >= items.length) {
      setFinished(true);
      soundService.playComplete();
      onComplete(correctCount / Math.max(1, items.length));
    } else {
      setIndex((i) => i + 1);
      setAnswers({});
      setChecked(null);
    }
  };

  // Keyboard support for Fill Missing Letters
  useEffect(() => {
    if (finished || !current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Enter') {
        if (checked) {
          e.preventDefault();
          handleNext();
        } else if (allFilled) {
          e.preventDefault();
          handleCheck();
        }
        return;
      }
      if (checked) return;
      if (e.key === 'Backspace') {
        const filled = hiddenIndices.filter((pos) => Boolean(answers[pos]));
        if (filled.length > 0) {
          e.preventDefault();
          clearSlot(filled[filled.length - 1]);
        }
        return;
      }
      if (e.key.length === 1 && isAlpha(e.key) && nextEmptySlot !== undefined) {
        e.preventDefault();
        fillNextSlot(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (finished) {
    return (
      <DrillSummaryCard
        title="Hoàn thành lượt Điền chữ cái!"
        correct={correctCount}
        total={items.length}
        onPlayAgain={onNextRound}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="quest-card p-5 sm:p-7 max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-500 border-b border-slate-100 pb-3">
        <span className="text-[#7C3AED]">Điền các chữ cái còn thiếu · Lượt {roundNumber}</span>
        <span className="tabular-nums">
          Từ {index + 1}/{items.length} · Đúng {correctCount}
        </span>
      </div>

      {/* Visual Prompt */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-purple-50/70 border border-purple-200 rounded-2xl p-4">
        <VocabIllustration word={current.word} category={current.category} className="w-24 h-24 shrink-0" />
        <div className="flex-1 text-center sm:text-left space-y-1">
          <div className="text-xs font-extrabold text-[#7C3AED]">
            {formatUnitLabel(current.unitNumber)} · Chạm chữ cái bên dưới hoặc gõ phím để điền
          </div>
          <div className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
            {current.meaningVi}
          </div>
          {current.ipa && (
            <div className="text-sm font-mono font-semibold text-purple-700">{current.ipa}</div>
          )}
        </div>
        <button
          type="button"
          onClick={() => soundService.speakEnglish(current.word)}
          className="btn-3d btn-3d-purple px-4 py-2.5 text-sm shrink-0 whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4" />
          Nghe phát âm
        </button>
      </div>

      {/* Word with Missing Letter Slots */}
      <div className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {current.word.split('').map((ch, pos) => {
          if (ch === ' ') return <div key={`sp-${pos}`} className="w-5 sm:w-7" />;
          const isHidden = hiddenIndices.includes(pos);
          if (!isHidden) {
            return (
              <span
                key={`fixed-${pos}`}
                className="w-10 h-12 sm:w-12 sm:h-14 rounded-xl bg-white border border-slate-200 text-slate-900 font-letter font-bold text-2xl sm:text-3xl flex items-center justify-center"
              >
                {ch}
              </span>
            );
          }

          const val = answers[pos] || '';
          const isCurrentTarget = !checked && pos === nextEmptySlot;
          let slotStyle = isCurrentTarget
            ? 'bg-purple-50 border-[#7C3AED] text-[#7C3AED] ring-2 ring-purple-200'
            : val
              ? 'bg-[#7C3AED] border-[#5B21B6] text-white shadow-[0_4px_0_#5B21B6]'
              : 'bg-white border-dashed border-purple-300 text-purple-600';

          if (checked) {
            const isSlotOk = val.toLowerCase() === ch.toLowerCase();
            slotStyle = isSlotOk
              ? 'bg-emerald-500 border-emerald-700 text-white'
              : 'bg-rose-500 border-rose-700 text-white';
          }

          return (
            <button
              key={`slot-${pos}`}
              type="button"
              disabled={Boolean(checked) || !val}
              onClick={() => clearSlot(pos)}
              title={val ? 'Nhấn để xóa chữ này' : 'Ô cần điền'}
              className={`w-10 h-12 sm:w-12 sm:h-14 rounded-xl border-2 font-letter font-bold text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer disabled:cursor-default ${slotStyle}`}
            >
              {val || '_'}
            </button>
          );
        })}
      </div>

      {/* Letter Bank */}
      {!checked && (
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-500 text-center">
            Chọn chữ cái để điền vào ô còn trống (hoặc gõ từ bàn phím):
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {letterBank.map((letter, idx) => (
              <button
                key={`${letter}-${idx}`}
                type="button"
                disabled={nextEmptySlot === undefined}
                onClick={() => fillNextSlot(letter)}
                className="w-12 h-12 sm:w-13 sm:h-13 rounded-xl bg-white border-2 border-purple-200 text-slate-900 font-letter font-bold text-2xl flex items-center justify-center shadow-[0_4px_0_#DDD6FE] hover:border-[#7C3AED] hover:bg-purple-50 cursor-pointer disabled:opacity-45"
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      {checked && (
        <div
          className={`p-4 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-3 ${
            checked === 'correct'
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-amber-50 border-amber-400 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {checked === 'correct' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-500 shrink-0" />
            )}
            <div>
              <div className="font-display font-extrabold text-lg">
                {checked === 'correct'
                  ? `Tuyệt vời! ${current.word}`
                  : `Từ đầy đủ là: ${current.word}`}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-700">
                Ví dụ: {current.example}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => soundService.speakEnglish(current.word)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-[#7C3AED] flex items-center justify-center cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex justify-end pt-1">
        {!checked ? (
          <button
            type="button"
            disabled={!allFilled}
            onClick={handleCheck}
            className="btn-3d btn-3d-green px-7 py-3 text-base"
          >
            Kiểm tra
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="btn-3d btn-3d-purple px-7 py-3 text-base"
          >
            {index + 1 >= items.length ? 'Xem kết quả' : 'Từ tiếp theo →'}
          </button>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// DRILL 3: GHÉP NỐI TỪ – NGHĨA (ILLUSTRATED MATCHING BOARD)
// ============================================================================
const MatchingDrill: React.FC<{
  pairs: ScopedVocab[];
  roundNumber: number;
  onComplete: (scoreRatio: number) => void;
  onNextRound: () => void;
}> = ({ pairs, roundNumber, onComplete, onNextRound }) => {
  // Derangement shuffle so right-column meanings never line up straight across from the same row
  const rightOrder = useMemo(() => {
    if (pairs.length <= 1) return [...pairs];
    let candidate = shuffle(pairs);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (candidate.every((item, idx) => item.word !== pairs[idx].word)) {
        return candidate;
      }
      candidate = shuffle(pairs);
    }
    // Guaranteed derangement via random non-zero cyclic shift
    const shift = 1 + randomInt(pairs.length - 1);
    return [...pairs.slice(shift), ...pairs.slice(0, shift)];
  }, [pairs, roundNumber]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [wrongFlash, setWrongFlash] = useState<{ left: string; right: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleSelectLeft = (word: string) => {
    if (matchedWords.includes(word)) return;
    soundService.playClick();
    soundService.speakEnglish(word);
    setSelectedLeft(word);
  };

  const handleSelectRight = (targetWord: string) => {
    if (!selectedLeft || matchedWords.includes(targetWord)) return;
    if (selectedLeft === targetWord) {
      soundService.playCorrect();
      const nextMatched = [...matchedWords, targetWord];
      setMatchedWords(nextMatched);
      setSelectedLeft(null);
      if (nextMatched.length === pairs.length) {
        setCompleted(true);
        soundService.playComplete();
        const accuracy = Math.max(0.5, pairs.length / (pairs.length + mistakes));
        onComplete(mistakes === 0 ? 1 : accuracy);
      }
    } else {
      soundService.playWrong();
      setMistakes((m) => m + 1);
      setWrongFlash({ left: selectedLeft, right: targetWord });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
      }, 520);
    }
  };

  if (completed) {
    const score = Math.max(1, pairs.length - mistakes);
    return (
      <DrillSummaryCard
        title="Hoàn thành bảng Ghép nối Từ – Nghĩa!"
        correct={mistakes === 0 ? pairs.length : score}
        total={pairs.length}
        extraNote={mistakes === 0 ? 'Không sai một cặp nào — siêu đỉnh!' : `Số lần ghép nhầm: ${mistakes}`}
        onPlayAgain={onNextRound}
      />
    );
  }

  return (
    <div className="quest-card p-5 sm:p-6 max-w-4xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-extrabold text-slate-500 border-b border-slate-100 pb-3">
        <span className="text-emerald-700">
          Chạm 1 thẻ Tiếng Anh bên trái rồi chạm nghĩa Tiếng Việt tương ứng bên phải · Lượt {roundNumber}
        </span>
        <span className="tabular-nums">
          Đã ghép {matchedWords.length}/{pairs.length} cặp{mistakes > 0 ? ` · Nhầm ${mistakes}` : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column: Illustrated English Words */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-[#0284C7] uppercase tracking-wide">
            Cột 1 · Từ Tiếng Anh & Hình minh họa
          </div>
          {pairs.map((item) => {
            const isMatched = matchedWords.includes(item.word);
            const isSelected = selectedLeft === item.word;
            const isWrong = wrongFlash?.left === item.word;

            return (
              <button
                key={item.word}
                type="button"
                disabled={isMatched}
                onClick={() => handleSelectLeft(item.word)}
                className={`w-full p-2.5 sm:p-3 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-75'
                    : isWrong
                      ? 'bg-rose-50 border-rose-500 text-rose-900'
                      : isSelected
                        ? 'bg-sky-50 border-[#0284C7] ring-2 ring-sky-200 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-sky-50/40'
                }`}
              >
                <VocabIllustration word={item.word} category={item.category} className="w-12 h-12 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-display font-extrabold text-base sm:text-lg text-slate-900 truncate">
                    {item.word}
                  </div>
                  {item.ipa && (
                    <div className="text-xs font-mono font-semibold text-purple-700">{item.ipa}</div>
                  )}
                </div>
                {isMatched ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#0284C7] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Right Column: Shuffled Vietnamese Meanings */}
        <div className="space-y-2.5">
          <div className="text-xs font-extrabold text-[#7C3AED] uppercase tracking-wide">
            Cột 2 · Nghĩa Tiếng Việt
          </div>
          {rightOrder.map((item) => {
            const isMatched = matchedWords.includes(item.word);
            const isWrong = wrongFlash?.right === item.word;

            return (
              <button
                key={`vi-${item.word}`}
                type="button"
                disabled={isMatched || !selectedLeft}
                onClick={() => handleSelectRight(item.word)}
                className={`w-full min-h-[72px] sm:min-h-[76px] px-4 py-3 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer disabled:cursor-default ${
                  isMatched
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-800 opacity-75'
                    : isWrong
                      ? 'bg-rose-50 border-rose-500 text-rose-900'
                      : selectedLeft
                        ? 'bg-white border-purple-200 hover:border-[#7C3AED] hover:bg-purple-50/60 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <span className="font-display font-extrabold text-base sm:text-lg">
                  {item.meaningVi}
                </span>
                {isMatched && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// SHARED ROUND SUMMARY CARD
// ============================================================================
const DrillSummaryCard: React.FC<{
  title: string;
  correct: number;
  total: number;
  extraNote?: string;
  onPlayAgain: () => void;
}> = ({ title, correct, total, extraNote, onPlayAgain }) => {
  const pct = Math.round((correct / Math.max(1, total)) * 100);
  return (
    <div className="quest-card p-6 sm:p-8 max-w-xl mx-auto text-center space-y-5">
      <div className="inline-flex items-center justify-center w-18 h-18 rounded-3xl bg-amber-100 text-amber-500">
        <Trophy className="w-10 h-10" />
      </div>
      <div className="space-y-1">
        <h3 className="text-2xl font-display font-extrabold text-slate-900">{title}</h3>
        <p className="text-sm font-semibold text-slate-600">
          {extraNote || (pct >= 80 ? 'Xuất sắc! Em ghi nhớ từ vựng rất tốt!' : 'Cố gắng luyện thêm một lượt nữa để nhớ chắc nhé!')}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <div className="text-2xl font-display font-extrabold text-emerald-600 tabular-nums">
            {correct}/{total}
          </div>
          <div className="text-xs font-bold text-slate-600">Đạt được</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200">
          <div className="text-2xl font-display font-extrabold text-[#0284C7] tabular-nums">
            {pct}%
          </div>
          <div className="text-xs font-bold text-slate-600">Độ chính xác</div>
        </div>
      </div>
      <button
        type="button"
        onClick={onPlayAgain}
        className="btn-3d btn-3d-gold px-6 py-3 text-base"
      >
        <Sparkles className="w-4 h-4" />
        Làm lại (Đề ngẫu nhiên mới)
      </button>
    </div>
  );
};
