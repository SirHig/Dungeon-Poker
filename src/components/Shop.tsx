import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { getShopItems } from '../game/items';
import type { ItemDefinition } from '../game/items';

export default function Shop() {
  const { gold, playerItems, buyItem, returnToMap, currentFloorIndex } = useGameStore();
  const [shopItems] = useState<ItemDefinition[]>(() =>
    getShopItems(currentFloorIndex + 1, playerItems.map(i => i.id))
  );
  const [purchased, setPurchased] = useState<Set<string>>(new Set());

  const handleBuy = (item: ItemDefinition) => {
    if (gold < item.cost || purchased.has(item.id)) return;
    buyItem(item.id);
    setPurchased(prev => new Set([...prev, item.id]));
  };

  const handleLeave = () => {
    // Mark shop as visited
    returnToMap();
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-6">
      <div className="text-5xl mb-4">🛒</div>
      <h2 className="text-3xl font-bold text-yellow-400 mb-1">The Merchant</h2>
      <p className="text-gray-400 mb-2">
        Floor {currentFloorIndex + 1} Shop — spend your hard-earned gold
      </p>
      <div className="text-yellow-300 font-bold text-xl mb-8">💰 {gold} gold</div>

      {shopItems.length === 0 ? (
        <div className="text-gray-500 italic mb-8">Nothing left to sell...</div>
      ) : (
        <div className="flex gap-4 flex-wrap justify-center max-w-3xl mb-8">
          {shopItems.map(item => {
            const alreadyOwned = playerItems.some(i => i.id === item.id);
            const wasPurchased = purchased.has(item.id);
            const canAfford = gold >= item.cost;
            const disabled = !canAfford || alreadyOwned || wasPurchased;

            return (
              <div
                key={item.id}
                className={`
                  w-48 p-4 rounded-xl border-2 text-left transition-all duration-200
                  ${alreadyOwned || wasPurchased
                    ? 'bg-gray-900 border-gray-700 opacity-50 cursor-not-allowed'
                    : canAfford
                    ? 'bg-gray-900 border-gray-600 hover:border-yellow-500 hover:bg-gray-800 cursor-pointer'
                    : 'bg-gray-900 border-gray-700 opacity-60 cursor-not-allowed'
                  }
                `}
              >
                <div className="text-3xl mb-2">{item.sprite}</div>
                <div className="font-bold text-yellow-300 mb-1">{item.name}</div>
                <div className="text-xs text-gray-400 mb-3">{item.description}</div>
                <div className={`text-xs px-2 py-0.5 rounded-full inline-block mb-3 ${
                  item.rarity === 'rare' ? 'bg-purple-900 text-purple-300' :
                  item.rarity === 'uncommon' ? 'bg-blue-900 text-blue-300' :
                  'bg-gray-700 text-gray-400'
                }`}>
                  {item.rarity}
                </div>
                <button
                  disabled={disabled}
                  onClick={() => !disabled && handleBuy(item)}
                  className={`w-full py-1.5 rounded-lg text-sm font-bold transition-all ${
                    alreadyOwned || wasPurchased
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      : canAfford
                      ? 'bg-yellow-500 hover:bg-yellow-400 text-gray-950 cursor-pointer'
                      : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {alreadyOwned || wasPurchased ? 'Owned' : `Buy — ${item.cost}g`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      <button
        className="btn btn-secondary px-8 py-3 text-lg"
        onClick={handleLeave}
      >
        Continue to Next Floor →
      </button>
    </div>
  );
}
