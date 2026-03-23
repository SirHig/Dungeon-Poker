import type { Card } from '../game/cards';
import { RANK_DISPLAY, SUIT_SYMBOL, RED_SUITS } from '../game/cards';

interface CardProps {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  onClick?: () => void;
  showRedraw?: boolean;
  onRedraw?: () => void;
  redrawUsed?: boolean;
}

const SIZE_CLASSES = {
  sm: 'w-12 h-16 text-xs',
  md: 'w-16 h-[88px] text-sm',
  lg: 'w-20 h-28 text-base',
};

export default function CardComponent({
  card,
  size = 'md',
  selected,
  onClick,
  showRedraw,
  onRedraw,
  redrawUsed,
}: CardProps) {
  const isRed = RED_SUITS.includes(card.suit);
  const sizeClass = SIZE_CLASSES[size];

  if (card.faceDown) {
    return (
      <div
        className={`${sizeClass} card card-face-down rounded-lg border-2 border-indigo-500 flex items-center justify-center ${onClick ? 'cursor-pointer' : ''}`}
        onClick={onClick}
        title="Unknown card"
      >
        <span className="text-indigo-300 text-lg">?</span>
      </div>
    );
  }

  const rankDisplay = card.wild ? '★' : RANK_DISPLAY[card.rank];
  const suitDisplay = card.wild ? '🃏' : SUIT_SYMBOL[card.suit];
  const colorClass = card.wild ? 'text-amber-500' : isRed ? 'text-red-600' : 'text-gray-900';

  return (
    <div className="relative group">
      <div
        className={`
          ${sizeClass} card rounded-lg border-2 flex flex-col justify-between p-1
          bg-gray-100
          ${selected ? 'border-yellow-300 ring-2 ring-yellow-300 ring-offset-1 ring-offset-gray-950 -translate-y-1' : 'border-gray-300'}
          ${card.cursed ? 'opacity-70' : ''}
          ${card.wild ? 'border-yellow-400' : ''}
          ${onClick ? 'cursor-pointer hover:border-yellow-400 hover:-translate-y-0.5 transition-all duration-150' : ''}
        `}
        onClick={onClick}
        style={card.cursed ? { filter: 'sepia(0.6) hue-rotate(260deg)' } : undefined}
      >
        <div className={`${colorClass} font-bold leading-none`}>
          <div className="text-left">{rankDisplay}</div>
          <div className="text-left text-[10px]">{suitDisplay}</div>
        </div>
        <div className={`${colorClass} text-center font-bold text-lg leading-none`}>
          {suitDisplay}
        </div>
        <div className={`${colorClass} font-bold leading-none`}>
          <div className="text-right">{rankDisplay}</div>
          <div className="text-right text-[10px]">{suitDisplay}</div>
        </div>
      </div>

      {card.cursed && (
        <div className="absolute -top-1 -right-1 text-xs bg-purple-800 rounded-full w-4 h-4 flex items-center justify-center" title="Cursed: rank reduced">
          💀
        </div>
      )}
      {card.wild && (
        <div className="absolute -top-1 -right-1 text-xs bg-yellow-600 rounded-full w-4 h-4 flex items-center justify-center" title="Wild card">
          ★
        </div>
      )}

      {showRedraw && !redrawUsed && (
        <button
          className="absolute -bottom-5 left-0 right-0 text-[10px] text-yellow-400 hover:text-yellow-300 text-center"
          onClick={(e) => { e.stopPropagation(); onRedraw?.(); }}
          title="Redraw this card (Lucky Charm)"
        >
          ↺ redraw
        </button>
      )}
    </div>
  );
}
