import { useGameStore } from '../store/gameStore';

export default function MainMenu() {
  const { startGame } = useGameStore();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-12">
        <div className="text-7xl mb-4">🃏</div>
        <h1 className="text-6xl font-bold text-yellow-400 mb-2" style={{ textShadow: '0 0 20px rgba(250, 204, 21, 0.5)' }}>
          Dungeon Poker
        </h1>
        <p className="text-gray-400 text-xl mb-2">A Roguelite Card Crawler</p>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Descend into the dungeon. Form poker hands on the battlefield. 
          Defeat monsters, collect items, and face the Dragon.
        </p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          className="btn btn-primary py-4 text-xl font-bold"
          onClick={startGame}
        >
          🗡️ Begin Descent
        </button>
      </div>

      <div className="mt-16 panel max-w-lg w-full">
        <h3 className="font-bold text-yellow-300 mb-3">How to Play</h3>
        <div className="text-sm text-gray-400 space-y-2">
          <p>
            <span className="text-yellow-200">The Board:</span> A 5×5 grid. The center 3×3 holds 9 enemy cards.
            The border is where you play.
          </p>
          <p>
            <span className="text-yellow-200">Your Turn:</span> You hold 4 cards. Each turn, place 2 cards
            on the board border to complete rows, columns, or diagonals.
          </p>
          <p>
            <span className="text-yellow-200">Scoring:</span> Completed lines of 5 are evaluated as poker hands.
            Better hands deal more damage to the enemy.
          </p>
          <p>
            <span className="text-yellow-200">Enemies:</span> Each monster has unique abilities — hiding cards,
            blocking slots, or cursing your hand.
          </p>
          <p>
            <span className="text-yellow-200">Items:</span> Collect powerful relics to enhance your runs.
            Stack bonuses. Survive 3 floors.
          </p>
        </div>
      </div>
    </div>
  );
}
