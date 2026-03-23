import CardComponent from './Card';
import { useGameStore } from '../store/gameStore';
import { availablePerimeterCells } from '../game/board';

export default function PlayerHand() {
  const {
    playerHand,
    selectedCardIndex,
    selectHandCard,
    turnPhase,
    redrawCard,
    redrawUsedThisBattle,
    playerItems,
    board,
    passTurn,
  } = useGameStore();

  const hasLuckyCharm = playerItems.some(i => i.id === 'lucky_charm');
  const isPlayerTurn = turnPhase === 'PLAYER_SELECT_CARD' || turnPhase === 'PLAYER_SECOND_CARD';
  const canSelect = isPlayerTurn;
  const noSlotsAvailable = isPlayerTurn && availablePerimeterCells(board).length === 0;

  return (
    <div className="panel">
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-gray-400 uppercase tracking-wider">
          Your Hand
          {turnPhase === 'PLAYER_SELECT_CARD' && !noSlotsAvailable && (
            <span className="ml-2 text-yellow-400 normal-case">— pick a card, then a yellow slot</span>
          )}
          {turnPhase === 'PLAYER_SECOND_CARD' && !noSlotsAvailable && (
            <span className="ml-2 text-yellow-400 normal-case">— play your second card</span>
          )}
          {noSlotsAvailable && (
            <span className="ml-2 text-red-400 normal-case">— all slots are locked!</span>
          )}
        </div>
        {isPlayerTurn && (
          <button
            className="text-xs px-3 py-1 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 border border-gray-600"
            onClick={passTurn}
            title="Skip your turn and let the enemy act"
          >
            Pass Turn
          </button>
        )}
      </div>

      {/* Fixed 4-column grid so all cards always show in one row */}
      <div className="grid grid-cols-4 gap-2">
        {playerHand.map((card, i) => (
          <div key={card.id} className="flex flex-col items-center gap-1">
            <CardComponent
              card={card}
              selected={selectedCardIndex === i}
              onClick={canSelect ? () => selectHandCard(i) : undefined}
              size="md"
            />
            {hasLuckyCharm && canSelect && !redrawUsedThisBattle && (
              <button
                className="text-[10px] text-yellow-400 hover:text-yellow-300 leading-tight"
                onClick={() => redrawCard(i)}
                title="Lucky Charm: redraw this card"
              >
                🍀 redraw
              </button>
            )}
          </div>
        ))}

        {/* Placeholder slots when hand has < 4 cards (mid-turn) */}
        {Array.from({ length: Math.max(0, 4 - playerHand.length) }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="w-16 h-[88px] rounded-lg border border-dashed border-gray-700 bg-gray-900 opacity-30"
          />
        ))}
      </div>
    </div>
  );
}
