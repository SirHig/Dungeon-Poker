import GameBoard from './GameBoard';
import PlayerHand from './PlayerHand';
import CombatUI from './CombatUI';
import ItemPanel from './ItemPanel';
import { useGameStore } from '../store/gameStore';

export default function CombatScreen() {
  const { board, selectedCardIndex, turnPhase } = useGameStore();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center justify-between">
        <span className="text-yellow-400 font-bold text-lg">🃏 Dungeon Poker</span>
        <span className="text-gray-500 text-sm">
          {turnPhase === 'PLAYER_SELECT_CARD' && 'Select a card from your hand'}
          {turnPhase === 'PLAYER_SECOND_CARD' && 'Play your second card'}
          {turnPhase === 'ENEMY_TURN' && 'Enemy is acting...'}
          {turnPhase === 'COMBAT_END' && 'Combat over!'}
        </span>
      </div>

      {/* Main layout */}
      <div className="flex flex-1 gap-4 p-4 overflow-auto">
        {/* Left: Board */}
        <div className="flex flex-col items-center gap-4 flex-shrink-0">
          <div className="panel">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-3 text-center">
              Battle Grid
            </div>
            <GameBoard
              board={board}
              selectedCardIndex={selectedCardIndex}
            />
            <div className="mt-3 text-center">
              <div className="flex items-center justify-center gap-3 text-xs text-gray-500 flex-wrap">
                <span><span className="inline-block w-3 h-3 bg-gray-800 border border-gray-600 rounded mr-1" />Center</span>
                <span><span className="inline-block w-3 h-3 bg-yellow-950 border border-yellow-600 rounded mr-1" />Open slot</span>
                <span><span className="inline-block w-3 h-3 bg-red-950 border border-red-800 rounded mr-1" />Locked</span>
              </div>
              <div className="text-xs text-gray-600 mt-1 text-center">
                Both you and the enemy place cards on the border. Completed rows/cols/diagonals deal damage.
              </div>
            </div>
          </div>

          {/* Player hand */}
          <div className="w-full">
            <PlayerHand />
          </div>
        </div>

        {/* Right: Combat info */}
        <div className="flex flex-col gap-4 flex-1 min-w-64 max-w-sm">
          <CombatUI />
          <ItemPanel />
        </div>
      </div>
    </div>
  );
}
