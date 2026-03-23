import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { getRandomRewards } from '../game/items';
import type { ItemDefinition } from '../game/items';

export default function ItemReward() {
  const { playerItems, selectReward, enemy } = useGameStore();
  const [rewards] = useState<ItemDefinition[]>(() =>
    getRandomRewards(3, playerItems.map(i => i.id))
  );
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setSelected(id);
    selectReward(id);
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="text-5xl mb-4">🏆</div>
      <h2 className="text-3xl font-bold text-yellow-400 mb-2">Victory!</h2>
      <p className="text-gray-400 mb-8">
        {enemy?.name} has been defeated. Choose your reward:
      </p>

      <div className="flex gap-4 flex-wrap justify-center max-w-2xl">
        {rewards.map(item => (
          <button
            key={item.id}
            onClick={() => handleSelect(item.id)}
            className={`
              w-48 p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer
              ${selected === item.id
                ? 'bg-yellow-950 border-yellow-400 scale-105'
                : 'bg-gray-900 border-gray-600 hover:border-yellow-500 hover:bg-gray-800'
              }
            `}
          >
            <div className="text-3xl mb-2">{item.sprite}</div>
            <div className="font-bold text-yellow-300 mb-1">{item.name}</div>
            <div className="text-xs text-gray-400 mb-2">{item.description}</div>
            <div className={`text-xs px-2 py-0.5 rounded-full inline-block ${
              item.rarity === 'rare' ? 'bg-purple-900 text-purple-300' :
              item.rarity === 'uncommon' ? 'bg-blue-900 text-blue-300' :
              'bg-gray-700 text-gray-400'
            }`}>
              {item.rarity}
            </div>
          </button>
        ))}
      </div>

      <p className="text-gray-600 text-sm mt-8">Click an item to claim it and continue</p>
    </div>
  );
}
