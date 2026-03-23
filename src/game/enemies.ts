export type EnemyAbilityType =
  | 'FLIP_CARDS'      // flips N center cards face-down each turn
  | 'LOCK_CELL'       // locks N random perimeter cells
  | 'CURSE_CARD'      // applies -2 to one of player's hole cards
  | 'DAMAGE_RESIST'   // reduces incoming damage by percentage
  | 'COUNTER_ATTACK'  // deals extra damage when player uses low hands
  | 'MULTI_ABILITY';  // combines multiple abilities (boss)

export interface EnemyAbility {
  type: EnemyAbilityType;
  value: number; // count for FLIP/LOCK, percent for RESIST, damage for COUNTER
  description: string;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  title: string;
  maxHp: number;
  baseAttack: number; // damage per turn
  abilities: EnemyAbility[];
  isBoss: boolean;
  floorMin: number; // minimum floor this enemy appears on (1-3)
  sprite: string;   // emoji for quick display
  description: string;
}

export const ENEMIES: EnemyDefinition[] = [
  {
    id: 'goblin',
    name: 'Goblin',
    title: 'Cave Lurker',
    maxHp: 15,
    baseAttack: 3,
    abilities: [],
    isBoss: false,
    floorMin: 1,
    sprite: '👺',
    description: 'A weak but crafty creature. Has no special tricks.',
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    title: 'Risen Bones',
    maxHp: 20,
    baseAttack: 4,
    abilities: [
      {
        type: 'FLIP_CARDS',
        value: 1,
        description: 'Flips 1 center card face-down each turn',
      },
    ],
    isBoss: false,
    floorMin: 1,
    sprite: '💀',
    description: 'Hides cards from sight each turn, making hands unpredictable.',
  },
  {
    id: 'orc_warrior',
    name: 'Orc Warrior',
    title: 'Iron Fist',
    maxHp: 30,
    baseAttack: 6,
    abilities: [
      {
        type: 'LOCK_CELL',
        value: 1,
        description: 'Locks 1 perimeter cell each turn',
      },
    ],
    isBoss: false,
    floorMin: 1,
    sprite: '👹',
    description: 'Physically blocks the board, restricting where you can play.',
  },
  {
    id: 'dark_mage',
    name: 'Dark Mage',
    title: 'Card Hexer',
    maxHp: 25,
    baseAttack: 5,
    abilities: [
      {
        type: 'CURSE_CARD',
        value: 2,
        description: 'Curses 1 hole card: -2 to its rank',
      },
    ],
    isBoss: false,
    floorMin: 2,
    sprite: '🧙',
    description: 'Corrupts your hand directly, weakening the cards you hold.',
  },
  {
    id: 'gargoyle',
    name: 'Gargoyle',
    title: 'Stone Guardian',
    maxHp: 35,
    baseAttack: 5,
    abilities: [
      {
        type: 'DAMAGE_RESIST',
        value: 25,
        description: '25% damage resistance',
      },
    ],
    isBoss: false,
    floorMin: 2,
    sprite: '🗿',
    description: 'Stone skin absorbs 25% of all damage dealt to it.',
  },
  {
    id: 'witch',
    name: 'Witch',
    title: 'Hex Weaver',
    maxHp: 28,
    baseAttack: 7,
    abilities: [
      {
        type: 'FLIP_CARDS',
        value: 2,
        description: 'Flips 2 center cards face-down each turn',
      },
      {
        type: 'CURSE_CARD',
        value: 1,
        description: 'Curses 1 hole card: -1 to its rank',
      },
    ],
    isBoss: false,
    floorMin: 2,
    sprite: '🧟',
    description: 'Hides cards AND corrupts your hand simultaneously.',
  },
  {
    id: 'cave_troll',
    name: 'Cave Troll',
    title: 'Boss of the Den',
    maxHp: 50,
    baseAttack: 8,
    abilities: [
      {
        type: 'DAMAGE_RESIST',
        value: 25,
        description: '25% damage resistance',
      },
      {
        type: 'LOCK_CELL',
        value: 1,
        description: 'Locks 1 perimeter cell each turn',
      },
    ],
    isBoss: true,
    floorMin: 1,
    sprite: '👾',
    description: 'Floor 1 Boss. Tough skin and blocks the board. Outlast its defenses.',
  },
  {
    id: 'lich',
    name: 'Lich',
    title: 'Lord of the Crypt',
    maxHp: 65,
    baseAttack: 10,
    abilities: [
      {
        type: 'FLIP_CARDS',
        value: 3,
        description: 'Flips 3 center cards face-down each turn',
      },
      {
        type: 'LOCK_CELL',
        value: 1,
        description: 'Locks 1 perimeter cell each turn',
      },
      {
        type: 'CURSE_CARD',
        value: 1,
        description: 'Curses 1 hole card: -1 to its rank',
      },
    ],
    isBoss: true,
    floorMin: 2,
    sprite: '☠️',
    description: 'Floor 2 Boss. Master of disruption — it hides, blocks, and curses.',
  },
  {
    id: 'dragon',
    name: 'Dragon',
    title: 'Ancient Wyrm',
    maxHp: 100,
    baseAttack: 14,
    abilities: [
      {
        type: 'FLIP_CARDS',
        value: 2,
        description: 'Flips 2 center cards face-down each turn',
      },
      {
        type: 'LOCK_CELL',
        value: 2,
        description: 'Locks 2 perimeter cells each turn',
      },
      {
        type: 'CURSE_CARD',
        value: 2,
        description: 'Curses 1 hole card: -2 to its rank',
      },
      {
        type: 'DAMAGE_RESIST',
        value: 20,
        description: '20% damage resistance',
      },
    ],
    isBoss: true,
    floorMin: 3,
    sprite: '🐉',
    description: 'Floor 3 Final Boss. All abilities combined. Only the worthy survive.',
  },
];

export function getEnemiesForFloor(floor: number, isBoss: boolean): EnemyDefinition[] {
  return ENEMIES.filter(e => e.floorMin <= floor && e.isBoss === isBoss);
}

export function randomEnemy(floor: number, isBoss: boolean): EnemyDefinition {
  const candidates = getEnemiesForFloor(floor, isBoss);
  return candidates[Math.floor(Math.random() * candidates.length)];
}
