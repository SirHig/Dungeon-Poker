import { create } from 'zustand';
import type { Card } from '../game/cards';
import { createDeck, shuffle } from '../game/cards';
import type { Board } from '../game/board';
import { createBoard, centerCells, placeCard, isBoardFull, clearPerimeter, availablePerimeterCells } from '../game/board';
import type { EnemyDefinition } from '../game/enemies';
import type { ItemDefinition } from '../game/items';
import { ITEMS } from '../game/items';
import type { Floor } from '../game/dungeon';
import { generateDungeon, getCurrentRoom } from '../game/dungeon';
import { playCardToBoard, enemyPlayCards, applyEnemyAbilities } from '../game/combat';
import type { HandResult } from '../game/handEvaluator';

export type GamePhase =
  | 'MAIN_MENU'
  | 'DUNGEON_MAP'
  | 'COMBAT'
  | 'ITEM_REWARD'
  | 'SHOP'
  | 'GAME_OVER'
  | 'VICTORY';

export type TurnPhase = 'PLAYER_SELECT_CARD' | 'PLAYER_SECOND_CARD' | 'ENEMY_TURN' | 'COMBAT_END';

export interface CombatLog {
  message: string;
  type: 'damage' | 'hand' | 'enemy' | 'system' | 'heal';
}

export interface GameState {
  // Meta
  phase: GamePhase;
  turn: number;
  gold: number;

  // Player
  playerMaxHp: number;
  playerHp: number;
  playerHand: Card[];
  playerHandSize: number;
  playerItems: ItemDefinition[];
  redrawUsedThisBattle: boolean;

  // Enemy
  enemyHand: Card[];

  // Combat
  board: Board;
  enemy: EnemyDefinition | null;
  enemyHp: number;
  enemyMaxHp: number;
  turnPhase: TurnPhase;
  selectedCardIndex: number | null;
  firstCardPlayed: { card: Card; row: number; col: number } | null;
  combatLog: CombatLog[];
  lastPlayerHands: HandResult[];   // hands player scored this turn
  lastEnemyHands: HandResult[];    // hands enemy scored this turn
  isFirstCombatTurn: boolean;

  // Dungeon
  floors: Floor[];
  currentFloorIndex: number;
  currentRoomIndex: number;

  // Actions
  startGame: () => void;
  enterRoom: (floorIdx: number, roomIdx: number) => void;
  selectHandCard: (index: number) => void;
  selectBoardCell: (row: number, col: number) => void;
  redrawCard: (index: number) => void;
  endTurn: () => void;
  passTurn: () => void;
  visitShop: () => void;
  buyItem: (itemId: string) => void;
  selectReward: (itemId: string) => void;
  proceedAfterCombat: () => void;
  returnToMap: () => void;
  restartGame: () => void;
}

let deck: Card[] = [];

function drawCards(count: number): Card[] {
  const drawn: Card[] = [];
  for (let i = 0; i < count; i++) {
    if (deck.length === 0) deck = shuffle(createDeck());
    drawn.push(deck.pop()!);
  }
  return drawn;
}

function dealCenterCards(board: Board): Board {
  let b = board.map(r => r.map(c => ({ ...c })));
  const cards = drawCards(9);
  const centers = centerCells(b);
  centers.forEach((cell, i) => {
    b = placeCard(b, cell.row, cell.col, { ...cards[i], faceDown: false });
  });
  return b;
}

function dealInitialHand(items: ItemDefinition[]): Card[] {
  const hasExtraCard = items.some(i => i.effects.some(e => e.type === 'EXTRA_HOLE_CARD'));
  const hasWildCard = items.some(i => i.effects.some(e => e.type === 'WILD_CARD'));
  const handSize = hasExtraCard ? 5 : 4;
  const hand = drawCards(handSize);
  if (hasWildCard) hand[0] = { ...hand[0], wild: true };
  return hand;
}

function addLog(logs: CombatLog[], message: string, type: CombatLog['type']): CombatLog[] {
  return [...logs.slice(-49), { message, type }];
}

const INITIAL_PLAYER_HP = 50;
const ENEMY_HAND_SIZE = 4;

export const useGameStore = create<GameState>((set, get) => ({
  phase: 'MAIN_MENU',
  turn: 0,
  gold: 0,

  playerMaxHp: INITIAL_PLAYER_HP,
  playerHp: INITIAL_PLAYER_HP,
  playerHand: [],
  playerHandSize: 4,
  playerItems: [],
  redrawUsedThisBattle: false,

  enemyHand: [],

  board: createBoard(),
  enemy: null,
  enemyHp: 0,
  enemyMaxHp: 0,
  turnPhase: 'PLAYER_SELECT_CARD',
  selectedCardIndex: null,
  firstCardPlayed: null,
  combatLog: [],
  lastPlayerHands: [],
  lastEnemyHands: [],
  isFirstCombatTurn: true,

  floors: [],
  currentFloorIndex: 0,
  currentRoomIndex: 0,

  startGame: () => {
    deck = shuffle(createDeck());
    const floors = generateDungeon();
    set({
      phase: 'DUNGEON_MAP',
      turn: 0,
      gold: 0,
      playerMaxHp: INITIAL_PLAYER_HP,
      playerHp: INITIAL_PLAYER_HP,
      playerHand: [],
      playerItems: [],
      enemyHand: [],
      redrawUsedThisBattle: false,
      floors,
      currentFloorIndex: 0,
      currentRoomIndex: 0,
      combatLog: [],
    });
  },

  enterRoom: (floorIdx: number, roomIdx: number) => {
    const { floors, playerItems } = get();
    const room = getCurrentRoom(floors, floorIdx, roomIdx);
    if (!room || room.completed) return;

    deck = shuffle(createDeck());
    const enemy = room.enemy;
    let board = createBoard();
    board = dealCenterCards(board);

    const playerHand = dealInitialHand(playerItems);
    const enemyHand = drawCards(ENEMY_HAND_SIZE);
    const handSize = playerItems.some(i => i.effects.some(e => e.type === 'EXTRA_HOLE_CARD')) ? 5 : 4;

    set({
      phase: 'COMBAT',
      turn: 1,
      board,
      enemy,
      enemyHp: enemy.maxHp,
      enemyMaxHp: enemy.maxHp,
      playerHand,
      playerHandSize: handSize,
      enemyHand,
      turnPhase: 'PLAYER_SELECT_CARD',
      selectedCardIndex: null,
      firstCardPlayed: null,
      combatLog: [{ message: `${enemy.sprite} ${enemy.name} — ${enemy.description}`, type: 'system' }],
      lastPlayerHands: [],
      lastEnemyHands: [],
      redrawUsedThisBattle: false,
      isFirstCombatTurn: true,
      currentFloorIndex: floorIdx,
      currentRoomIndex: roomIdx,
    });
  },

  selectHandCard: (index: number) => {
    const { turnPhase, selectedCardIndex } = get();
    if (turnPhase !== 'PLAYER_SELECT_CARD' && turnPhase !== 'PLAYER_SECOND_CARD') return;
    set({ selectedCardIndex: selectedCardIndex === index ? null : index });
  },

  selectBoardCell: (row: number, col: number) => {
    const state = get();
    const { turnPhase, board, playerHand, selectedCardIndex, enemy, playerItems, playerHp, enemyHp } = state;

    const cell = board[row][col];
    if (cell.type !== 'perimeter' || cell.card || cell.locked) return;
    if (selectedCardIndex === null) return;

    const card = playerHand[selectedCardIndex];
    const result = playCardToBoard(board, row, col, card, playerItems, enemy!);

    let logs = state.combatLog;
    for (const msg of result.log) {
      logs = addLog(logs, msg, msg.includes('damage') ? 'hand' : 'system');
    }

    const newHand = playerHand.filter((_, i) => i !== selectedCardIndex);
    const newEnemyHp = Math.max(0, enemyHp - result.totalDamage);
    const newPlayerHp = Math.min(state.playerMaxHp, playerHp + result.healAmount);

    if (result.healAmount > 0) {
      logs = addLog(logs, `Vampiric Ring heals you for ${result.healAmount} HP!`, 'heal');
    }

    if (newEnemyHp <= 0) {
      logs = addLog(logs, `${enemy!.name} has been defeated!`, 'system');
      set({
        board: result.newBoard,
        enemyHp: 0,
        playerHand: newHand,
        playerHp: newPlayerHp,
        combatLog: logs,
        lastPlayerHands: result.handsScored,
        turnPhase: 'COMBAT_END',
        selectedCardIndex: null,
        firstCardPlayed: null,
      });
      return;
    }

    if (turnPhase === 'PLAYER_SELECT_CARD') {
      // If no slots remain after placing, skip straight to enemy turn
      const noSlotsLeft = availablePerimeterCells(result.newBoard).length === 0;
      if (noSlotsLeft) {
        logs = addLog(logs, 'No slots left — skipping second card.', 'system');
        set({
          board: result.newBoard,
          enemyHp: newEnemyHp,
          playerHp: newPlayerHp,
          playerHand: newHand,
          combatLog: logs,
          lastPlayerHands: result.handsScored,
          selectedCardIndex: null,
          firstCardPlayed: null,
        });
        get().endTurn();
        return;
      }
      set({
        board: result.newBoard,
        enemyHp: newEnemyHp,
        playerHp: newPlayerHp,
        playerHand: newHand,
        combatLog: logs,
        lastPlayerHands: result.handsScored,
        firstCardPlayed: { card, row, col },
        turnPhase: 'PLAYER_SECOND_CARD',
        selectedCardIndex: null,
      });
    } else if (turnPhase === 'PLAYER_SECOND_CARD') {
      set({
        board: result.newBoard,
        enemyHp: newEnemyHp,
        playerHp: newPlayerHp,
        playerHand: newHand,
        combatLog: logs,
        lastPlayerHands: result.handsScored,
        selectedCardIndex: null,
        firstCardPlayed: null,
      });
      get().endTurn();
    }
  },

  endTurn: () => {
    const state = get();
    const { board, playerHand, enemyHand, enemy, playerItems, playerHp, isFirstCombatTurn, turn, playerHandSize } = state;

    if (!enemy) return;

    let currentBoard = board;
    let currentEnemyHand = [...enemyHand];
    let currentPlayerHand = [...playerHand];
    let logs = state.combatLog;
    let totalDamageToPlayer = 0;
    const allEnemyHands: HandResult[] = [];

    // 1. Enemy plays 2 cards onto the board
    const cardResult = enemyPlayCards(currentBoard, currentEnemyHand, enemy, playerItems);
    currentBoard = cardResult.newBoard;
    currentEnemyHand = cardResult.newEnemyHand;
    totalDamageToPlayer += cardResult.totalDamage;
    allEnemyHands.push(...cardResult.handsScored);
    for (const msg of cardResult.log) {
      logs = addLog(logs, msg, cardResult.handsScored.length > 0 && msg.includes('damage') ? 'enemy' : 'system');
    }

    // 2. Enemy draws back up to hand size
    const enemyCardsToDraw = ENEMY_HAND_SIZE - currentEnemyHand.length;
    if (enemyCardsToDraw > 0) currentEnemyHand = [...currentEnemyHand, ...drawCards(enemyCardsToDraw)];

    // 3. Apply enemy special abilities (flip, lock, curse)
    const abilityResult = applyEnemyAbilities(currentBoard, currentPlayerHand, enemy, isFirstCombatTurn, playerItems);
    currentBoard = abilityResult.newBoard;
    currentPlayerHand = abilityResult.newPlayerHand;
    for (const msg of abilityResult.log) {
      logs = addLog(logs, msg, 'enemy');
    }

    // 4. Check if board is full — if so, reset perimeter and re-deal center cards
    if (isBoardFull(currentBoard)) {
      currentBoard = clearPerimeter(currentBoard);
      currentBoard = dealCenterCards(currentBoard);
      logs = addLog(logs, '✨ The board resets — new cards appear!', 'system');
    }

    // 5. Player draws back up to hand size
    const playerCardsToDraw = playerHandSize - currentPlayerHand.length;
    if (playerCardsToDraw > 0) {
      currentPlayerHand = [...currentPlayerHand, ...drawCards(playerCardsToDraw)];
    }

    const newPlayerHp = Math.max(0, playerHp - totalDamageToPlayer);

    if (newPlayerHp <= 0) {
      logs = addLog(logs, 'You have been defeated...', 'system');
      set({
        board: currentBoard,
        playerHp: 0,
        playerHand: currentPlayerHand,
        enemyHand: currentEnemyHand,
        combatLog: logs,
        lastEnemyHands: allEnemyHands,
        turnPhase: 'COMBAT_END',
        isFirstCombatTurn: false,
      });
      return;
    }

    // If the player would have no available cells on their turn, auto-pass again
    const noPlayerCells = availablePerimeterCells(currentBoard).length === 0;
    if (noPlayerCells) {
      logs = addLog(logs, 'All slots locked — your turn is skipped!', 'system');
    }

    set({
      board: currentBoard,
      playerHp: newPlayerHp,
      playerHand: currentPlayerHand,
      enemyHand: currentEnemyHand,
      combatLog: logs,
      lastEnemyHands: allEnemyHands,
      turn: turn + 1,
      turnPhase: noPlayerCells ? 'ENEMY_TURN' : 'PLAYER_SELECT_CARD',
      isFirstCombatTurn: false,
      selectedCardIndex: null,
      firstCardPlayed: null,
    });

    // Auto-advance through any consecutive locked turns
    if (noPlayerCells) {
      setTimeout(() => get().endTurn(), 800);
    }
  },

  passTurn: () => {
    const { turnPhase } = get();
    if (turnPhase !== 'PLAYER_SELECT_CARD' && turnPhase !== 'PLAYER_SECOND_CARD') return;
    const logs = addLog(get().combatLog, 'You pass your turn.', 'system');
    set({ combatLog: logs, selectedCardIndex: null, firstCardPlayed: null });
    get().endTurn();
  },

  redrawCard: (index: number) => {
    const { redrawUsedThisBattle, playerHand, playerItems } = get();
    const hasLuckyCharm = playerItems.some(i => i.id === 'lucky_charm');
    if (!hasLuckyCharm || redrawUsedThisBattle) return;

    const newCard = drawCards(1)[0];
    const newHand = [...playerHand];
    newHand[index] = newCard;
    set({
      playerHand: newHand,
      redrawUsedThisBattle: true,
      combatLog: addLog(get().combatLog, 'Lucky Charm: redrawn one card!', 'system'),
    });
  },

  visitShop: () => set({ phase: 'SHOP' }),

  buyItem: (itemId: string) => {
    const { gold, playerItems, playerMaxHp, playerHp } = get();
    const item = ITEMS.find(i => i.id === itemId);
    if (!item || gold < item.cost) return;
    if (playerItems.some(i => i.id === itemId)) return;

    let newMaxHp = playerMaxHp;
    let newHp = playerHp;

    if (itemId === 'healing_potion') {
      set({ gold: gold - item.cost, playerHp: Math.min(playerMaxHp, playerHp + 10) });
      return;
    }

    if (itemId === 'glass_cannon') {
      const reduction = Math.round(playerMaxHp * 0.2);
      newMaxHp = playerMaxHp - reduction;
      newHp = Math.min(newHp, newMaxHp);
    }

    set({ gold: gold - item.cost, playerItems: [...playerItems, item], playerMaxHp: newMaxHp, playerHp: newHp });
  },

  selectReward: (itemId: string) => {
    const { playerItems, playerMaxHp, playerHp, floors, currentFloorIndex, currentRoomIndex } = get();
    const item = ITEMS.find(i => i.id === itemId);
    if (!item) return;

    let newMaxHp = playerMaxHp;
    let newHp = playerHp;
    let newItems = [...playerItems];

    if (itemId === 'healing_potion') {
      newHp = Math.min(playerMaxHp, playerHp + 10);
    } else {
      if (itemId === 'glass_cannon') {
        const reduction = Math.round(playerMaxHp * 0.2);
        newMaxHp = playerMaxHp - reduction;
        newHp = Math.min(newHp, newMaxHp);
      }
      newItems = [...playerItems, item];
    }

    const floor = floors[currentFloorIndex];
    const room = floor.rooms[currentRoomIndex];
    const nextPhase = room.isBoss && currentFloorIndex === floors.length - 1
      ? 'VICTORY'
      : room.isBoss
      ? 'SHOP'
      : 'DUNGEON_MAP';

    set({ playerItems: newItems, playerMaxHp: newMaxHp, playerHp: newHp, phase: nextPhase });
  },

  proceedAfterCombat: () => {
    const { enemyHp, playerHp, floors, currentFloorIndex, currentRoomIndex, gold } = get();

    if (playerHp <= 0) {
      set({ phase: 'GAME_OVER' });
      return;
    }

    if (enemyHp <= 0) {
      const newFloors = floors.map((f, fi) =>
        fi === currentFloorIndex
          ? { ...f, rooms: f.rooms.map((r, ri) => ri === currentRoomIndex ? { ...r, completed: true } : r) }
          : f
      );
      const room = floors[currentFloorIndex].rooms[currentRoomIndex];
      set({ floors: newFloors, gold: gold + room.goldReward, phase: 'ITEM_REWARD' });
    }
  },

  returnToMap: () => {
    // Called when leaving the shop — mark it visited and advance to the next floor
    const { floors, currentFloorIndex } = get();
    const newFloors = floors.map((f, fi) =>
      fi === currentFloorIndex ? { ...f, shopVisited: true } : f
    );
    const nextFloorIndex = Math.min(currentFloorIndex + 1, floors.length - 1);
    set({ floors: newFloors, currentFloorIndex: nextFloorIndex, phase: 'DUNGEON_MAP' });
  },

  restartGame: () => get().startGame(),
}));
