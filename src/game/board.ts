import type { Card } from './cards';

// The battle grid is 5x5. Center 3x3 (rows 1-3, cols 1-3) holds enemy cards.
// Perimeter (row 0, row 4, col 0, col 4) is where players place cards.

export type CellType = 'perimeter' | 'center';

export interface BoardCell {
  row: number;
  col: number;
  type: CellType;
  card: Card | null;
  locked: boolean; // enemy ability: can't place here
}

export type Board = BoardCell[][];

// 5x5 lines that can form poker hands (each line has exactly 5 cells)
export const BOARD_LINES: [number, number][][] = [
  // Rows
  [[0,0],[0,1],[0,2],[0,3],[0,4]],
  [[1,0],[1,1],[1,2],[1,3],[1,4]],
  [[2,0],[2,1],[2,2],[2,3],[2,4]],
  [[3,0],[3,1],[3,2],[3,3],[3,4]],
  [[4,0],[4,1],[4,2],[4,3],[4,4]],
  // Columns
  [[0,0],[1,0],[2,0],[3,0],[4,0]],
  [[0,1],[1,1],[2,1],[3,1],[4,1]],
  [[0,2],[1,2],[2,2],[3,2],[4,2]],
  [[0,3],[1,3],[2,3],[3,3],[4,3]],
  [[0,4],[1,4],[2,4],[3,4],[4,4]],
  // Diagonals
  [[0,0],[1,1],[2,2],[3,3],[4,4]],
  [[0,4],[1,3],[2,2],[3,1],[4,0]],
];

export function createBoard(): Board {
  const board: Board = [];
  for (let r = 0; r < 5; r++) {
    board[r] = [];
    for (let c = 0; c < 5; c++) {
      const type: CellType =
        r === 0 || r === 4 || c === 0 || c === 4 ? 'perimeter' : 'center';
      board[r][c] = { row: r, col: c, type, card: null, locked: false };
    }
  }
  return board;
}

export function perimeterCells(board: Board): BoardCell[] {
  const cells: BoardCell[] = [];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (board[r][c].type === 'perimeter') cells.push(board[r][c]);
    }
  }
  return cells;
}

export function centerCells(board: Board): BoardCell[] {
  const cells: BoardCell[] = [];
  for (let r = 1; r <= 3; r++) {
    for (let c = 1; c <= 3; c++) {
      cells.push(board[r][c]);
    }
  }
  return cells;
}

export function availablePerimeterCells(board: Board): BoardCell[] {
  return perimeterCells(board).filter(c => !c.card && !c.locked);
}

export function placeCard(board: Board, row: number, col: number, card: Card): Board {
  const next = board.map(r => r.map(c => ({ ...c })));
  next[row][col] = { ...next[row][col], card };
  return next;
}

export function lockCell(board: Board, row: number, col: number): Board {
  const next = board.map(r => r.map(c => ({ ...c })));
  next[row][col] = { ...next[row][col], locked: true };
  return next;
}

export function flipCenterCard(board: Board, row: number, col: number, faceDown: boolean): Board {
  const next = board.map(r => r.map(c => ({ ...c })));
  if (next[row][col].card) {
    next[row][col] = {
      ...next[row][col],
      card: { ...next[row][col].card!, faceDown },
    };
  }
  return next;
}

// Returns lines that are complete (all 5 cells have cards)
export function completedLines(board: Board): [number, number][][] {
  return BOARD_LINES.filter(line =>
    line.every(([r, c]) => board[r][c].card !== null)
  );
}

// Returns lines that would be completed by placing at (row, col)
export function linesCompletedBy(board: Board, row: number, col: number): [number, number][][] {
  return BOARD_LINES.filter(line => {
    const isInLine = line.some(([r, c]) => r === row && c === col);
    if (!isInLine) return false;
    // All other cells must have cards
    return line
      .filter(([r, c]) => !(r === row && c === col))
      .every(([r, c]) => board[r][c].card !== null);
  });
}

export function getLineCards(board: Board, line: [number, number][]): (Card | null)[] {
  return line.map(([r, c]) => board[r][c].card);
}

export function isBoardFull(board: Board): boolean {
  return perimeterCells(board).every(c => c.card !== null || c.locked);
}

// Clear all perimeter cards and locks so a new round can begin on the same center
export function clearPerimeter(board: Board): Board {
  return board.map(r =>
    r.map(c =>
      c.type === 'perimeter'
        ? { ...c, card: null, locked: false }
        : { ...c }
    )
  );
}
