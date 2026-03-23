export type ItemEffectType =
  | 'REDRAW_CARD'       // once per battle: redraw 1 hole card
  | 'BLOCK_FLIP'        // enemy flip-card abilities have no effect
  | 'DAMAGE_BONUS'      // flat bonus to all hand damage
  | 'DAMAGE_MULTIPLIER' // % multiplier on all hand damage
  | 'DAMAGE_REDUCE'     // reduce incoming damage by flat amount
  | 'HP_BONUS'          // permanent max HP increase
  | 'WILD_CARD'         // one hole card becomes wild each battle
  | 'EXTRA_HOLE_CARD'   // player holds 5 cards instead of 4
  | 'FIRST_TURN_SHIELD' // enemy abilities skip first turn
  | 'HEAL_ON_HAND'      // heal when playing Flush or better
  | 'COMBO_DAMAGE'      // bonus damage when triggering 2+ hands in one turn
  | 'MAX_HP_REDUCE';    // side effect: reduces max HP

export interface ItemEffect {
  type: ItemEffectType;
  value: number;
}

export interface ItemDefinition {
  id: string;
  name: string;
  description: string;
  effects: ItemEffect[];
  rarity: 'common' | 'uncommon' | 'rare';
  cost: number; // gold cost in shop (0 = not in shop, only reward)
  sprite: string;
}

export const ITEMS: ItemDefinition[] = [
  {
    id: 'lucky_charm',
    name: 'Lucky Charm',
    description: 'Once per battle, redraw one of your hole cards.',
    effects: [{ type: 'REDRAW_CARD', value: 1 }],
    rarity: 'common',
    cost: 30,
    sprite: '🍀',
  },
  {
    id: 'marked_deck',
    name: 'Marked Deck',
    description: 'Enemy flip abilities have no effect — center cards stay visible.',
    effects: [{ type: 'BLOCK_FLIP', value: 1 }],
    rarity: 'common',
    cost: 25,
    sprite: '🃏',
  },
  {
    id: 'sharpened_blade',
    name: 'Sharpened Blade',
    description: '+5 damage to every poker hand you play.',
    effects: [{ type: 'DAMAGE_BONUS', value: 5 }],
    rarity: 'common',
    cost: 35,
    sprite: '⚔️',
  },
  {
    id: 'iron_shield',
    name: 'Iron Shield',
    description: 'Reduce all incoming enemy damage by 2.',
    effects: [{ type: 'DAMAGE_REDUCE', value: 2 }],
    rarity: 'common',
    cost: 30,
    sprite: '🛡️',
  },
  {
    id: 'wild_joker',
    name: 'Wild Joker',
    description: 'Start each battle with one wild card in your hand (counts as any rank and suit).',
    effects: [{ type: 'WILD_CARD', value: 1 }],
    rarity: 'uncommon',
    cost: 50,
    sprite: '🎭',
  },
  {
    id: 'glass_cannon',
    name: 'Glass Cannon',
    description: '+50% damage dealt, but your max HP is reduced by 20%.',
    effects: [
      { type: 'DAMAGE_MULTIPLIER', value: 50 },
      { type: 'MAX_HP_REDUCE', value: 20 },
    ],
    rarity: 'uncommon',
    cost: 45,
    sprite: '💥',
  },
  {
    id: 'cursed_amulet',
    name: 'Cursed Amulet',
    description: "Enemy abilities don't trigger on the first turn of combat.",
    effects: [{ type: 'FIRST_TURN_SHIELD', value: 1 }],
    rarity: 'uncommon',
    cost: 40,
    sprite: '🔮',
  },
  {
    id: 'healing_potion',
    name: 'Healing Potion',
    description: 'Restore 10 HP. Consumed on pickup.',
    effects: [{ type: 'HP_BONUS', value: 10 }],
    rarity: 'common',
    cost: 20,
    sprite: '🧪',
  },
  {
    id: 'tome_of_wilds',
    name: 'Tome of Wilds',
    description: 'Hold 5 hole cards instead of 4 each battle.',
    effects: [{ type: 'EXTRA_HOLE_CARD', value: 1 }],
    rarity: 'rare',
    cost: 70,
    sprite: '📖',
  },
  {
    id: 'vampiric_ring',
    name: 'Vampiric Ring',
    description: 'Playing a Flush or better heals you for 3 HP.',
    effects: [{ type: 'HEAL_ON_HAND', value: 3 }],
    rarity: 'uncommon',
    cost: 55,
    sprite: '💍',
  },
  {
    id: 'battle_axe',
    name: 'Battle Axe',
    description: 'Bonus +10 damage when you trigger 2 or more hands in a single turn.',
    effects: [{ type: 'COMBO_DAMAGE', value: 10 }],
    rarity: 'rare',
    cost: 65,
    sprite: '🪓',
  },
  {
    id: 'power_gem',
    name: 'Power Gem',
    description: '+10 damage to all hands.',
    effects: [{ type: 'DAMAGE_BONUS', value: 10 }],
    rarity: 'rare',
    cost: 80,
    sprite: '💎',
  },
];

export function getRandomRewards(count: number, ownedIds: string[]): ItemDefinition[] {
  const available = ITEMS.filter(i => !ownedIds.includes(i.id) && i.id !== 'healing_potion');
  const shuffled = available.sort(() => Math.random() - 0.5);
  // Always include healing potion as an option
  const healingPotion = ITEMS.find(i => i.id === 'healing_potion')!;
  const rewards = shuffled.slice(0, count - 1);
  const insert = Math.floor(Math.random() * count);
  rewards.splice(insert, 0, healingPotion);
  return rewards.slice(0, count);
}

export function getShopItems(floor: number, ownedIds: string[]): ItemDefinition[] {
  const available = ITEMS.filter(
    i => i.cost > 0 && !ownedIds.includes(i.id) && i.id !== 'healing_potion'
  );
  const byRarity = floor >= 3
    ? available
    : floor === 2
      ? available.filter(i => i.rarity !== 'rare')
      : available.filter(i => i.rarity === 'common');

  const pool = byRarity.length > 0 ? byRarity : available;
  return pool.sort(() => Math.random() - 0.5).slice(0, 4);
}
