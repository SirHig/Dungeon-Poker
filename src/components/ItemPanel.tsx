import { useGameStore } from '../store/gameStore';

export default function ItemPanel() {
  const { playerItems } = useGameStore();

  if (playerItems.length === 0) {
    return (
      <div className="panel">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Items</div>
        <div className="text-xs text-gray-600 italic">No items yet</div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Items</div>
      <div className="flex flex-wrap gap-2">
        {playerItems.map(item => (
          <div
            key={item.id}
            className="flex items-center gap-1 bg-gray-800 border border-gray-600 rounded-lg px-2 py-1 cursor-default group relative"
            title={item.description}
          >
            <span>{item.sprite}</span>
            <span className="text-xs text-gray-300">{item.name}</span>
            <div className="absolute bottom-full left-0 mb-1 w-48 bg-gray-900 border border-gray-600 rounded-lg p-2 text-xs text-gray-300 hidden group-hover:block z-10 pointer-events-none">
              <div className="font-bold text-yellow-300 mb-1">{item.name}</div>
              {item.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
