import type { Card } from './cards';
import { effectiveRank } from './cards';

export type HandRank =
  | 'HIGH_CARD'
  | 'ONE_PAIR'
  | 'TWO_PAIR'
  | 'THREE_OF_A_KIND'
  | 'STRAIGHT'
  | 'FLUSH'
  | 'FULL_HOUSE'
  | 'FOUR_OF_A_KIND'
  | 'STRAIGHT_FLUSH'
  | 'ROYAL_FLUSH';

export interface HandResult {
  rank: HandRank;
  name: string;
  damage: number;
  cards: Card[];
}

export const HAND_DAMAGE: Record<HandRank, number> = {
  HIGH_CARD: 1,
  ONE_PAIR: 3,
  TWO_PAIR: 6,
  THREE_OF_A_KIND: 10,
  STRAIGHT: 15,
  FLUSH: 20,
  FULL_HOUSE: 25,
  FOUR_OF_A_KIND: 40,
  STRAIGHT_FLUSH: 60,
  ROYAL_FLUSH: 100,
};

export const HAND_NAMES: Record<HandRank, string> = {
  HIGH_CARD: 'High Card',
  ONE_PAIR: 'One Pair',
  TWO_PAIR: 'Two Pair',
  THREE_OF_A_KIND: 'Three of a Kind',
  STRAIGHT: 'Straight',
  FLUSH: 'Flush',
  FULL_HOUSE: 'Full House',
  FOUR_OF_A_KIND: 'Four of a Kind',
  STRAIGHT_FLUSH: 'Straight Flush',
  ROYAL_FLUSH: 'Royal Flush',
};

export function evaluateHand(cards: Card[]): HandResult {
  if (cards.length !== 5) {
    return { rank: 'HIGH_CARD', name: 'High Card', damage: 1, cards };
  }

  const visibleCards = cards.filter(c => !c.faceDown);

  // Wilds can be anything - substitute them optimally
  const nonWild = visibleCards.filter(c => !c.wild);
  const wildCount = visibleCards.filter(c => c.wild).length + (cards.length - visibleCards.length);

  const ranks = nonWild.map(effectiveRank).sort((a, b) => b - a);
  const suits = nonWild.map(c => c.suit);

  const rankCounts = new Map<number, number>();
  for (const r of ranks) rankCounts.set(r, (rankCounts.get(r) ?? 0) + 1);
  const counts = [...rankCounts.values()].sort((a, b) => b - a);

  const isFlush = checkFlush(suits, wildCount, nonWild.length);
  const straightHigh = checkStraight(ranks, wildCount);
  const isStraight = straightHigh !== null;

  let handRank: HandRank;

  if (isFlush && isStraight) {
    handRank = straightHigh === 14 ? 'ROYAL_FLUSH' : 'STRAIGHT_FLUSH';
  } else if (hasCounts(counts, wildCount, [4])) {
    handRank = 'FOUR_OF_A_KIND';
  } else if (hasCounts(counts, wildCount, [3, 2])) {
    handRank = 'FULL_HOUSE';
  } else if (isFlush) {
    handRank = 'FLUSH';
  } else if (isStraight) {
    handRank = 'STRAIGHT';
  } else if (hasCounts(counts, wildCount, [3])) {
    handRank = 'THREE_OF_A_KIND';
  } else if (hasCounts(counts, wildCount, [2, 2])) {
    handRank = 'TWO_PAIR';
  } else if (hasCounts(counts, wildCount, [2])) {
    handRank = 'ONE_PAIR';
  } else {
    handRank = 'HIGH_CARD';
  }

  return {
    rank: handRank,
    name: HAND_NAMES[handRank],
    damage: HAND_DAMAGE[handRank],
    cards,
  };
}

function checkFlush(suits: string[], wildCount: number, nonWildCount: number): boolean {
  if (nonWildCount === 0) return true;
  const suitCounts = new Map<string, number>();
  for (const s of suits) suitCounts.set(s, (suitCounts.get(s) ?? 0) + 1);
  const maxSuit = Math.max(...suitCounts.values());
  return maxSuit + wildCount >= 5;
}

function checkStraight(sortedRanks: number[], wildCount: number): number | null {
  if (sortedRanks.length + wildCount < 5) return null;
  if (sortedRanks.length === 0) return 14; // all wilds

  const uniqueRanks = [...new Set(sortedRanks)].sort((a, b) => b - a);

  // Try all possible straight windows
  for (let high = 14; high >= 6; high--) {
    const needed = [high, high - 1, high - 2, high - 3, high - 4];
    let wildUsed = 0;
    let valid = true;
    for (const n of needed) {
      if (uniqueRanks.includes(n)) continue;
      wildUsed++;
      if (wildUsed > wildCount) { valid = false; break; }
    }
    if (valid) return high;
  }

  // Ace-low straight A-2-3-4-5
  const aceLow = [14, 2, 3, 4, 5];
  let wildUsed = 0;
  let valid = true;
  for (const n of aceLow) {
    if (uniqueRanks.includes(n)) continue;
    wildUsed++;
    if (wildUsed > wildCount) { valid = false; break; }
  }
  if (valid) return 5;

  return null;
}

function hasCounts(counts: number[], wildCount: number, needed: number[]): boolean {
  const available = [...counts];
  let wilds = wildCount;
  for (const n of needed) {
    const idx = available.findIndex(c => c >= n);
    if (idx >= 0) {
      available.splice(idx, 1);
    } else {
      // Try to fill with wilds
      const largest = available[0] ?? 0;
      const deficit = n - largest;
      if (deficit <= wilds) {
        wilds -= deficit;
        if (available.length > 0) available.splice(0, 1);
      } else if (wilds >= n) {
        wilds -= n;
      } else {
        return false;
      }
    }
  }
  return true;
}
