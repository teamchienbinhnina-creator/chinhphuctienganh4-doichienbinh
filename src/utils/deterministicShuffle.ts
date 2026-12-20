/**
 * Deterministic, seed-stable shuffling utilities for reorder, scramble, matching,
 * and word-bank questions so no question can ever leak its answer order.
 */

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicFisherYates<T>(items: readonly T[], seedKey: string): T[] {
  const arr = [...items];
  const rand = mulberry32(hashString(seedKey));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normCompact(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normToken(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Reconstructs the answer-ordered sequence of tokens from the primary accepted answer
 * so we can score both positional overlap and consecutive answer-order chunks.
 */
function alignTokensToAnswer(tokens: readonly string[], answer: string): string[] | null {
  const target = normCompact(answer);
  if (!target) return null;

  const remaining = tokens.map((t, idx) => ({ t, idx, compact: normCompact(t) }));
  const ordered: string[] = [];
  let cursor = 0;

  while (remaining.length > 0 && cursor < target.length) {
    // Pick unused non-empty token matching target.slice(cursor), preferring longest match
    let bestPos = -1;
    let bestLen = -1;
    for (let i = 0; i < remaining.length; i++) {
      const c = remaining[i].compact;
      if (!c) continue;
      if (target.startsWith(c, cursor) && c.length > bestLen) {
        bestPos = i;
        bestLen = c.length;
      }
    }
    if (bestPos === -1) break;
    ordered.push(remaining[bestPos].t);
    cursor += bestLen;
    remaining.splice(bestPos, 1);
  }

  // Append any pure punctuation tokens (like '-', '?', '.') in relative order
  for (const r of remaining) {
    ordered.push(r.t);
  }

  return cursor === target.length ? ordered : null;
}

function scoreOrderSimilarity(candidate: readonly string[], reference: readonly string[]): {
  samePos: number;
  adjacentRuns: number;
} {
  const n = Math.min(candidate.length, reference.length);
  let samePos = 0;
  for (let i = 0; i < n; i++) {
    if (normToken(candidate[i]) === normToken(reference[i])) samePos++;
  }

  const refPairs = new Set<string>();
  for (let i = 0; i < reference.length - 1; i++) {
    refPairs.add(`${normToken(reference[i])}\u0000${normToken(reference[i + 1])}`);
  }

  let adjacentRuns = 0;
  for (let i = 0; i < candidate.length - 1; i++) {
    if (refPairs.has(`${normToken(candidate[i])}\u0000${normToken(candidate[i + 1])}`)) {
      adjacentRuns++;
    }
  }

  return { samePos, adjacentRuns };
}

/**
 * Guarantees WordReorder tokens are thoroughly scrambled (never matching any accepted
 * answer and never leaving a large fraction of words in their exact answer positions).
 * Preserves already well-shuffled canonical token arrays untouched.
 */
export function ensureShuffledWordTokens(
  id: string,
  tokens: readonly string[],
  acceptedAnswers?: readonly string[]
): string[] {
  if (tokens.length <= 1) return [...tokens];

  const uniqueNorms = new Set(tokens.map(normToken));
  if (uniqueNorms.size <= 1) return [...tokens];

  const answers = (acceptedAnswers || []).filter((a) => typeof a === 'string' && a.trim().length > 0);
  const answerCompacts = new Set(answers.map(normCompact).filter(Boolean));
  const matchesAnyAnswer = (cand: readonly string[]) =>
    answerCompacts.has(normCompact(cand.join(' ')));

  const reference =
    (answers[0] ? alignTokensToAnswer(tokens, answers[0]) : null) ||
    (matchesAnyAnswer(tokens) ? [...tokens] : null);

  const isExactLeak = matchesAnyAnswer(tokens);
  let needsShuffle = isExactLeak;

  if (!needsShuffle && reference && tokens.length >= 4) {
    const { samePos, adjacentRuns } = scoreOrderSimilarity(tokens, reference);
    const samePosRatio = samePos / tokens.length;
    const adjRatio = adjacentRuns / Math.max(1, tokens.length - 1);
    if (samePosRatio >= 0.45 || (tokens.length >= 5 && adjRatio >= 0.55)) {
      needsShuffle = true;
    }
  }

  if (!needsShuffle) {
    return [...tokens];
  }

  let bestPerm: string[] | null = null;
  let bestPenalty = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 48; attempt++) {
    const cand = deterministicFisherYates(tokens, `${id}:wr:${attempt}`);
    if (matchesAnyAnswer(cand)) continue;

    const { samePos, adjacentRuns } = reference
      ? scoreOrderSimilarity(cand, reference)
      : { samePos: 0, adjacentRuns: 0 };

    // Also discourage starting with the exact first token of the answer when n >= 4
    const sameFirst =
      reference && tokens.length >= 4 && normToken(cand[0]) === normToken(reference[0]) ? 2 : 0;
    const penalty = samePos * 3 + adjacentRuns * 2 + sameFirst;

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestPerm = cand;
      if (penalty === 0) break;
    }
  }

  if (bestPerm) return bestPerm;

  // Guaranteed fallback: reverse or rotate so it cannot equal the answer
  const rotated = [...tokens.slice(1), tokens[0]];
  if (!matchesAnyAnswer(rotated)) return rotated;
  return [...tokens].reverse();
}

/**
 * Guarantees LetterReorder tiles are genuinely scrambled and never spell any accepted answer.
 */
export function ensureShuffledLetterTiles(
  id: string,
  tiles: readonly string[],
  acceptedAnswers?: readonly string[]
): string[] {
  if (tiles.length <= 1) return [...tiles];

  const uniqueChars = new Set(tiles.map((t) => t.trim().toLowerCase()));
  if (uniqueChars.size <= 1) return [...tiles];

  const answers = (acceptedAnswers || []).filter((a) => typeof a === 'string' && a.trim().length > 0);
  const answerCompacts = new Set(answers.map(normCompact).filter(Boolean));
  const matchesAnyAnswer = (cand: readonly string[]) =>
    answerCompacts.has(normCompact(cand.join('')));

  const primaryChars = answers[0]
    ? answers[0]
        .replace(/\s+/g, '')
        .split('')
    : null;

  const isExactLeak = matchesAnyAnswer(tiles);
  let needsShuffle = isExactLeak;

  if (!needsShuffle && primaryChars && tiles.length >= 4) {
    const { samePos } = scoreOrderSimilarity(tiles, primaryChars);
    if (samePos / tiles.length >= 0.6) {
      needsShuffle = true;
    }
  }

  if (!needsShuffle) {
    return [...tiles];
  }

  let bestPerm: string[] | null = null;
  let bestPenalty = Number.POSITIVE_INFINITY;

  for (let attempt = 0; attempt < 48; attempt++) {
    const cand = deterministicFisherYates(tiles, `${id}:lr:${attempt}`);
    if (matchesAnyAnswer(cand)) continue;

    const { samePos, adjacentRuns } = primaryChars
      ? scoreOrderSimilarity(cand, primaryChars)
      : { samePos: 0, adjacentRuns: 0 };
    const penalty = samePos * 3 + adjacentRuns * 2;

    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestPerm = cand;
      if (penalty === 0) break;
    }
  }

  if (bestPerm) return bestPerm;

  const rotated = [...tiles.slice(1), tiles[0]];
  return matchesAnyAnswer(rotated) ? [...tiles].reverse() : rotated;
}

/**
 * Produces a deterministic, non-trivial right-column order for Matching questions.
 * Preserves canonical PDF R-A..R-Z order when it already avoids 1:1 alignment,
 * and produces a strict derangement (0 horizontal matches) for r1..r5 or aligned sets.
 */
export function ensureShuffledMatchingRight<T extends { leftId: string; rightId: string }>(
  id: string,
  pairs: readonly T[]
): T[] {
  if (pairs.length <= 1) return [...pairs];

  const allCanonicalLetters = pairs.every((p) => /^R-[A-Z]$/i.test(p.rightId));
  if (allCanonicalLetters) {
    const sorted = [...pairs].sort((a, b) =>
      a.rightId.toUpperCase().localeCompare(b.rightId.toUpperCase())
    );
    const aligned = sorted.filter((p, idx) => p.rightId === pairs[idx].rightId).length;
    if (aligned <= Math.floor(pairs.length * 0.35)) {
      return sorted;
    }
  }

  // Deterministic strict derangement: no right item sits horizontally opposite its own left item
  for (let attempt = 0; attempt < 64; attempt++) {
    const cand = deterministicFisherYates(pairs, `${id}:match:${attempt}`);
    if (cand.every((p, idx) => p.rightId !== pairs[idx].rightId)) {
      return cand;
    }
  }

  // Mathematical fallback: cyclic shift by 1..n-1 is always a 100% derangement
  const shift = 1 + (hashString(id) % (pairs.length - 1));
  return [...pairs.slice(shift), ...pairs.slice(0, shift)];
}

/**
 * Guarantees a MultiBlank Word Bank does not present choices in exact blank order.
 */
export function ensureShuffledWordBank(
  id: string,
  wordBank: readonly string[],
  expectedAnswersInOrder: readonly string[]
): string[] {
  if (wordBank.length <= 2 || expectedAnswersInOrder.length <= 1) return [...wordBank];

  const n = Math.min(wordBank.length, expectedAnswersInOrder.length);
  let aligned = 0;
  for (let i = 0; i < n; i++) {
    if (normToken(wordBank[i]) === normToken(expectedAnswersInOrder[i])) aligned++;
  }

  if (aligned < Math.ceil(n * 0.55)) {
    return [...wordBank];
  }

  let bestPerm = [...wordBank];
  let bestAligned = aligned;

  for (let attempt = 0; attempt < 32; attempt++) {
    const cand = deterministicFisherYates(wordBank, `${id}:wb:${attempt}`);
    let cAligned = 0;
    for (let i = 0; i < n; i++) {
      if (normToken(cand[i]) === normToken(expectedAnswersInOrder[i])) cAligned++;
    }
    if (cAligned < bestAligned) {
      bestAligned = cAligned;
      bestPerm = cand;
      if (cAligned === 0) break;
    }
  }

  return bestPerm;
}
