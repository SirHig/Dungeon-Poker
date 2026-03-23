import type { Board } from '../game/board';
import { availablePerimeterCells, linesCompletedBy } from '../game/board';
import type { Card } from '../game/cards';
import { RANK_DISPLAY, SUIT_SYMBOL, RED_SUITS } from '../game/cards';
import { useGameStore } from '../store/gameStore';

interface GameBoardProps {
  board: Board;
  selectedCardIndex: number | null;
}

export default function GameBoard({ board, selectedCardIndex }: GameBoardProps) {
  const { selectBoardCell, turnPhase } = useGameStore();
  const canPlace = (turnPhase === 'PLAYER_SELECT_CARD' || turnPhase === 'PLAYER_SECOND_CARD') && selectedCardIndex !== null;

  const available = canPlace ? availablePerimeterCells(board) : [];
  const availableSet = new Set(available.map(c => `${c.row}-${c.col}`));

  // Preview: which cells would complete a line if we place here
  const previewableLines = new Set<string>();
  if (canPlace && selectedCardIndex !== null) {
    for (const cell of available) {
      const lines = linesCompletedBy(board, cell.row, cell.col);
      if (lines.length > 0) {
        for (const line of lines) {
          for (const [r, c] of line) {
            previewableLines.add(`${r}-${c}`);
          }
        }
      }
    }
  }

  return (
    <div className="flex flex-col gap-1">
      {board.map((row, r) => (
        <div key={r} className="flex gap-1">
          {row.map((cell, c) => {
            const key = `${r}-${c}`;
            const isAvailable = availableSet.has(key);
            const isLocked = cell.locked;
            const hasCard = cell.card !== null;
            const isCenter = cell.type === 'center';

            let cellClass = '';
            if (isCenter) {
              cellClass = 'bg-gray-800 border border-gray-600';
            } else if (isLocked && !hasCard) {
              cellClass = 'bg-red-950 border-2 border-red-800 opacity-60';
            } else if (isAvailable) {
              cellClass = 'bg-yellow-950 border-2 border-yellow-600 hover:bg-yellow-900 hover:border-yellow-400 cursor-pointer';
            } else if (hasCard) {
              cellClass = 'bg-transparent border border-gray-600';
            } else {
              cellClass = 'bg-gray-900 border border-gray-700 border-dashed opacity-40';
            }

            return (
              <div
                key={c}
                className={`w-16 h-[88px] rounded-lg flex items-center justify-center transition-all duration-150 ${cellClass}`}
                onClick={() => {
                  if (isAvailable) selectBoardCell(r, c);
                }}
                title={isLocked ? 'Locked by enemy' : isCenter ? 'Enemy card' : isAvailable ? 'Click to place card here' : ''}
              >
                {hasCard && !isLocked ? (
                  <BoardCard card={cell.card!} />
                ) : isLocked && !hasCard ? (
                  <span className="text-red-600 text-xl">🔒</span>
                ) : isAvailable ? (
                  <span className="text-yellow-600 text-xl opacity-60">+</span>
                ) : null}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function BoardCard({ card }: { card: Card }) {
  if (card.faceDown) {
    return (
      <div className="w-14 h-20 rounded-md bg-gradient-to-br from-indigo-900 to-indigo-700 border border-indigo-500 flex items-center justify-center"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(99, 102, 241, 0.25) 4px, rgba(99, 102, 241, 0.25) 8px)'
        }}
      >
        <span className="text-indigo-300 font-bold">?</span>
      </div>
    );
  }

  const isRed = RED_SUITS.includes(card.suit);
  const colorClass = card.wild ? 'text-yellow-700' : isRed ? 'text-red-600' : 'text-gray-800';
  const bgClass = card.cursed ? 'bg-purple-100' : card.wild ? 'bg-yellow-50' : 'bg-gray-50';
  const borderClass = card.cursed ? 'border-purple-400' : card.wild ? 'border-yellow-400' : 'border-gray-300';

  return (
    <div
      className={`w-14 h-20 rounded-md border ${bgClass} ${borderClass} flex flex-col justify-between p-1 text-xs font-bold`}
      style={card.cursed ? { filter: 'sepia(0.6) hue-rotate(260deg)' } : undefined}
    >
      <div className={colorClass}>
        <div>{card.wild ? '★' : RANK_DISPLAY[card.rank]}</div>
        <div className="text-[10px]">{card.wild ? '🃏' : SUIT_SYMBOL[card.suit]}</div>
      </div>
      <div className={`${colorClass} text-center text-base`}>
        {card.wild ? '🃏' : SUIT_SYMBOL[card.suit]}
      </div>
      <div className={`${colorClass} text-right`}>
        <div>{card.wild ? '★' : RANK_DISPLAY[card.rank]}</div>
        <div className="text-[10px]">{card.wild ? '🃏' : SUIT_SYMBOL[card.suit]}</div>
      </div>
    </div>
  );
}
