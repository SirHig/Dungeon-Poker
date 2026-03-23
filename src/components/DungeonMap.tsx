import { useGameStore } from '../store/gameStore';

export default function DungeonMap() {
  const { floors, currentFloorIndex, enterRoom, visitShop } = useGameStore();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold text-yellow-400 mb-2 text-shadow-glow">🗺️ Dungeon Map</h1>
      <p className="text-gray-400 mb-8">Choose your next room</p>

      <div className="flex flex-col gap-8 w-full max-w-2xl">
        {floors.map((floor, fi) => (
          <div key={floor.number} className="panel">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{fi === 0 ? '🕳️' : fi === 1 ? '⚰️' : '🔥'}</span>
              <div>
                <div className="font-bold text-lg">
                  Floor {floor.number}: {floor.name}
                </div>
                <div className="text-xs text-gray-500">{floor.theme}</div>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap">
              {floor.rooms.map((room, ri) => {
                const isCurrentFloor = fi === currentFloorIndex;
                const floorUnlocked = fi <= currentFloorIndex;
                const prevCompleted = ri === 0 || floor.rooms[ri - 1].completed;
                const isAccessible = isCurrentFloor && prevCompleted && !room.completed;
                const isCompleted = room.completed;
                const isLocked = !floorUnlocked || !prevCompleted;

                return (
                  <button
                    key={room.id}
                    disabled={!isAccessible}
                    onClick={() => isAccessible && enterRoom(fi, ri)}
                    className={`
                      flex flex-col items-center justify-center w-20 h-20 rounded-xl border-2 text-sm font-bold transition-all duration-200
                      ${isCompleted
                        ? 'bg-green-950 border-green-700 text-green-400 cursor-default'
                        : isAccessible
                        ? 'bg-gray-800 border-yellow-500 text-yellow-300 hover:bg-gray-700 hover:border-yellow-400 cursor-pointer hover:scale-105'
                        : 'bg-gray-900 border-gray-700 text-gray-600 cursor-not-allowed opacity-50'
                      }
                    `}
                    title={isLocked ? 'Complete previous rooms first' : room.enemy.name}
                  >
                    <span className="text-2xl">
                      {isCompleted ? '✅' : isLocked ? '🔒' : room.isBoss ? '💀' : room.enemy.sprite}
                    </span>
                    <span className="text-xs mt-1">
                      {isCompleted ? 'Clear' : room.isBoss ? 'BOSS' : `Room ${ri + 1}`}
                    </span>
                    {!isCompleted && !isLocked && (
                      <span className="text-xs text-gray-400">{room.enemy.name}</span>
                    )}
                  </button>
                );
              })}

              {/* Shop button — only after boss defeated and not yet visited, only for non-final floors */}
              {floor.shopAvailable && floor.rooms[3]?.completed && fi < floors.length - 1 && (
                floor.shopVisited ? (
                  <div className="flex flex-col items-center justify-center w-20 h-20 rounded-xl border-2 bg-gray-900 border-gray-700 text-gray-600 text-sm font-bold cursor-default opacity-50">
                    <span className="text-2xl">✅</span>
                    <span className="text-xs mt-1">Shop</span>
                  </div>
                ) : (
                  <button
                    onClick={visitShop}
                    className="flex flex-col items-center justify-center w-20 h-20 rounded-xl border-2 bg-yellow-950 border-yellow-600 text-yellow-300 hover:bg-yellow-900 hover:border-yellow-400 cursor-pointer hover:scale-105 transition-all duration-200 text-sm font-bold"
                  >
                    <span className="text-2xl">🛒</span>
                    <span className="text-xs mt-1">Shop</span>
                  </button>
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
