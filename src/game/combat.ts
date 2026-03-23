import type { Board } from './board';
import { availablePerimeterCells, centerCells, flipCenterCard, lockCell, placeCard, linesCompletedBy, getLineCards } from './board';
import type { Card } from './cards';
import { RANK_DISPLAY, SUIT_SYMBOL, shuffle } from './cards';
import type { EnemyDefinition } from './enemies';
import type { ItemDefinition } from './items';
import { evaluateHand, HAND_DAMAGE } from './handEvaluator';
import type { HandResult } from './handEvaluator';

export interface TurnPlayResult {
  newBoard: Board;
  handsScored: HandResult[];
  totalDamage: number;
  healAmount: number;
  comboBonus: number;
  log: string[];
}

export function applyItemsToHand(hand: HandResult, items: ItemDefinition[]): number {
  let dmg = hand.damage;
  for (const item of items) {
    for (const effect of item.effects) {
      if (effect.type === 'DAMAGE_BONUS') dmg += effect.value;
      if (effect.type === 'DAMAGE_MULTIPLIER') dmg = Math.round(dmg * (1 + effect.value / 100));
    }
  }
  return dmg;
}

export function applyDamageResist(damage: number, enemy: EnemyDefinition): number {
  for (const ability of enemy.abilities) {
    if (ability.type === 'DAMAGE_RESIST') {
      damage = Math.round(damage * (1 - ability.value / 100));
    }
  }
  return Math.max(1, damage);
}

export function applyPlayerDefense(damage: number, items: ItemDefinition[]): number {
  let reduced = damage;
  for (const item of items) {
    for (const effect of item.effects) {
      if (effect.type === 'DAMAGE_REDUCE') reduced -= effect.value;
    }
  }
  return Math.max(0, reduced);
}

function cardLabel(card: Card): string {
  return `${RANK_DISPLAY[card.rank]}${SUIT_SYMBOL[card.suit]}`;
}

// Player places one card; evaluates any completed lines → damage to enemy
export function playCardToBoard(
  board: Board,
  row: number,
  col: number,
  card: Card,
  items: ItemDefinition[],
  enemy: EnemyDefinition
): TurnPlayResult {
  const newBoard = placeCard(board, row, col, card);
  const completedLines = linesCompletedBy(board, row, col);
  const handsScored: HandResult[] = [];
  const log: string[] = [];
  let totalDamage = 0;
  let healAmount = 0;

  for (const line of completedLines) {
    const cards = getLineCards(newBoard, line).filter((c): c is Card => c !== null);
    const result = evaluateHand(cards);
    let dmg = applyItemsToHand(result, items);
    dmg = applyDamageResist(dmg, enemy);
    totalDamage += dmg;
    handsScored.push({ ...result, damage: dmg });
    log.push(`${result.name} → ${dmg} damage to ${enemy.name}!`);

    const healRanks = ['FLUSH', 'FULL_HOUSE', 'FOUR_OF_A_KIND', 'STRAIGHT_FLUSH', 'ROYAL_FLUSH'];
    if (healRanks.includes(result.rank)) {
      for (const item of items) {
        for (const effect of item.effects) {
          if (effect.type === 'HEAL_ON_HAND') healAmount += effect.value;
        }
      }
    }
  }

  // Combo bonus (Battle Axe)
  let comboBonus = 0;
  if (handsScored.length >= 2) {
    for (const item of items) {
      for (const effect of item.effects) {
        if (effect.type === 'COMBO_DAMAGE') comboBonus += effect.value;
      }
    }
    if (comboBonus > 0) log.push(`Combo! +${comboBonus} bonus damage!`);
    totalDamage += comboBonus;
  }

  return { newBoard, handsScored, totalDamage, healAmount, comboBonus, log };
}

export interface EnemyTurnResult {
  newBoard: Board;
  newPlayerHand: Card[];
  newEnemyHand: Card[];
  handsScored: HandResult[];    // hands the ENEMY completed (damage to player)
  totalDamage: number;          // total damage to player this turn
  abilityLog: string[];
  cardLog: string[];
}

// Enemy plays 2 cards from its hand to random available perimeter slots.
// Completed lines deal damage to the player.
export function enemyPlayCards(
  board: Board,
  enemyHand: Card[],
  enemy: EnemyDefinition,
  playerItems: ItemDefinition[]
): { newBoard: Board; newEnemyHand: Card[]; handsScored: HandResult[]; totalDamage: number; log: string[] } {
  let newBoard = board.map(r => r.map(c => ({ ...c })));
  let hand = [...enemyHand];
  const handsScored: HandResult[] = [];
  const log: string[] = [];
  let totalDamage = 0;

  const cardsToPlay = Math.min(2, hand.length);
  for (let i = 0; i < cardsToPlay; i++) {
    const available = availablePerimeterCells(newBoard);
    if (available.length === 0) break;

    // Pick the cell that completes the best hand, or random if none complete
    let chosenCell = available[Math.floor(Math.random() * available.length)];
    let bestHandRank = -1;

    for (const cell of available) {
      const lines = linesCompletedBy(newBoard, cell.row, cell.col);
      for (const line of lines) {
        const cards = getLineCards(newBoard, line).filter((c): c is Card => c !== null);
        // Temporarily add the hand card to evaluate
        const testCards = [...cards, hand[0]].filter((c): c is Card => c !== null);
        if (testCards.length === 5) {
          const result = evaluateHand(testCards);
          const rankOrder = ['HIGH_CARD','ONE_PAIR','TWO_PAIR','THREE_OF_A_KIND','STRAIGHT','FLUSH','FULL_HOUSE','FOUR_OF_A_KIND','STRAIGHT_FLUSH','ROYAL_FLUSH'];
          const rankIdx = rankOrder.indexOf(result.rank);
          if (rankIdx > bestHandRank) {
            bestHandRank = rankIdx;
            chosenCell = cell;
          }
        }
      }
    }

    const card = hand.shift()!;
    const completedLines = linesCompletedBy(newBoard, chosenCell.row, chosenCell.col);
    newBoard = placeCard(newBoard, chosenCell.row, chosenCell.col, card);
    log.push(`${enemy.name} plays ${cardLabel(card)} to position (${chosenCell.row},${chosenCell.col})`);

    for (const line of completedLines) {
      const lineCards = getLineCards(newBoard, line).filter((c): c is Card => c !== null);
      const result = evaluateHand(lineCards);
      const dmgBeforeDefense = result.damage;
      const dmg = applyPlayerDefense(dmgBeforeDefense, playerItems);
      totalDamage += dmg;
      handsScored.push({ ...result, damage: dmg });
      log.push(`${enemy.name}'s ${result.name} deals ${dmg} damage to you!`);
    }
  }

  return { newBoard, newEnemyHand: hand, handsScored, totalDamage, log };
}

// Apply enemy special abilities (flip, lock, curse) — separate from card play
export function applyEnemyAbilities(
  board: Board,
  playerHand: Card[],
  enemy: EnemyDefinition,
  isFirstTurn: boolean,
  items: ItemDefinition[]
): { newBoard: Board; newPlayerHand: Card[]; log: string[] } {
  const hasFirstTurnShield = items.some(i => i.effects.some(e => e.type === 'FIRST_TURN_SHIELD'));
  if (isFirstTurn && hasFirstTurnShield) {
    return {
      newBoard: board,
      newPlayerHand: playerHand,
      log: ['Cursed Amulet! Enemy abilities are suppressed this turn.'],
    };
  }

  let newBoard = board.map(r => r.map(c => ({ ...c })));
  let newHand = [...playerHand];
  const log: string[] = [];

  for (const ability of enemy.abilities) {
    switch (ability.type) {
      case 'FLIP_CARDS': {
        const hasBlockFlip = items.some(i => i.effects.some(e => e.type === 'BLOCK_FLIP'));
        if (hasBlockFlip) {
          log.push(`Marked Deck blocks ${enemy.name}'s flip ability!`);
          break;
        }
        const visibleCenter = centerCells(newBoard).filter(c => c.card && !c.card.faceDown);
        const toFlip = shuffle(visibleCenter).slice(0, ability.value);
        for (const cell of toFlip) {
          newBoard = flipCenterCard(newBoard, cell.row, cell.col, true);
        }
        if (toFlip.length > 0) log.push(`${enemy.name} hides ${toFlip.length} card(s)!`);
        break;
      }
      case 'LOCK_CELL': {
        const available = availablePerimeterCells(newBoard);
        const toLock = shuffle(available).slice(0, ability.value);
        for (const cell of toLock) {
          newBoard = lockCell(newBoard, cell.row, cell.col);
        }
        if (toLock.length > 0) log.push(`${enemy.name} blocks ${toLock.length} slot(s)!`);
        break;
      }
      case 'CURSE_CARD': {
        const uncursed = newHand.filter(c => !c.cursed && !c.wild);
        if (uncursed.length > 0) {
          const target = uncursed[Math.floor(Math.random() * uncursed.length)];
          newHand = newHand.map(c =>
            c.id === target.id
              ? { ...c, cursed: true, valueModifier: (c.valueModifier ?? 0) - ability.value }
              : c
          );
          log.push(`${enemy.name} curses a card! -${ability.value} to its rank.`);
        }
        break;
      }
    }
  }

  return { newBoard, newPlayerHand: newHand, log };
}

export function calculateHandDamagePotential(handRank: string, items: ItemDefinition[]): number {
  const baseDamage = HAND_DAMAGE[handRank as keyof typeof HAND_DAMAGE] ?? 1;
  let dmg = baseDamage;
  for (const item of items) {
    for (const effect of item.effects) {
      if (effect.type === 'DAMAGE_BONUS') dmg += effect.value;
      if (effect.type === 'DAMAGE_MULTIPLIER') dmg = Math.round(dmg * (1 + effect.value / 100));
    }
  }
  return dmg;
}
