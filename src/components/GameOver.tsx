import { useGameStore } from '../store/gameStore';

export default function GameOver() {
  const { playerHp, restartGame, turn, floors, gold, playerItems } = useGameStore();
  const isVictory = playerHp > 0;

  const roomsCleared = floors.reduce(
    (sum, f) => sum + f.rooms.filter(r => r.completed).length,
    0
  );
  const totalRooms = floors.reduce((sum, f) => sum + f.rooms.length, 0);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="text-6xl mb-4">{isVictory ? '👑' : '💀'}</div>
      <h1 className={`text-4xl font-bold mb-2 ${isVictory ? 'text-yellow-400' : 'text-red-500'}`}>
        {isVictory ? 'You Win!' : 'Defeated'}
      </h1>
      <p className="text-gray-400 text-lg mb-8">
        {isVictory
          ? 'The Dragon is slain. The dungeon is yours!'
          : 'The dungeon claims another soul...'}
      </p>

      <div className="panel w-full max-w-sm mb-6">
        <h3 className="font-bold text-gray-300 mb-3 text-lg">Run Summary</h3>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Rooms Cleared</span>
            <span className="text-white font-bold">{roomsCleared} / {totalRooms}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Turns Survived</span>
            <span className="text-white font-bold">{turn}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Gold Earned</span>
            <span className="text-yellow-300 font-bold">💰 {gold}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">HP Remaining</span>
            <span className={`font-bold ${playerHp > 0 ? 'text-green-400' : 'text-red-400'}`}>
              {playerHp}
            </span>
          </div>
          {playerItems.length > 0 && (
            <div className="mt-2 pt-2 border-t border-gray-700">
              <div className="text-gray-400 mb-1">Items Collected</div>
              <div className="flex flex-wrap gap-1">
                {playerItems.map(item => (
                  <span key={item.id} title={item.name} className="text-lg">{item.sprite}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <button
        className="btn btn-primary px-8 py-3 text-lg font-bold"
        onClick={restartGame}
      >
        {isVictory ? '🎮 Play Again' : '🔄 Try Again'}
      </button>
    </div>
  );
}
