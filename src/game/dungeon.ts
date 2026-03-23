import type { EnemyDefinition } from './enemies';
import { randomEnemy } from './enemies';

export interface Room {
  id: string;
  floor: number;
  roomNumber: number;
  isBoss: boolean;
  enemy: EnemyDefinition;
  completed: boolean;
  goldReward: number;
}

export interface Floor {
  number: number;
  name: string;
  theme: string;
  rooms: Room[];
  shopAvailable: boolean;
  shopVisited: boolean;
}

const FLOOR_DATA = [
  { name: 'Goblin Den', theme: 'A dank cave reeking of goblins and filth.' },
  { name: 'The Crypt', theme: 'Ancient halls where the dead refuse to rest.' },
  { name: "Dragon's Lair", theme: 'The air shimmers with heat. A legend awaits.' },
];

let roomIdCounter = 0;

function createRoom(floor: number, roomNumber: number, isBoss: boolean): Room {
  return {
    id: `room-${++roomIdCounter}`,
    floor,
    roomNumber,
    isBoss,
    enemy: randomEnemy(floor, isBoss),
    completed: false,
    goldReward: isBoss
      ? 30 + floor * 15
      : 10 + floor * 5 + Math.floor(Math.random() * 10),
  };
}

export function generateDungeon(): Floor[] {
  return FLOOR_DATA.map((data, i) => {
    const floorNum = i + 1;
    const rooms: Room[] = [
      createRoom(floorNum, 1, false),
      createRoom(floorNum, 2, false),
      createRoom(floorNum, 3, false),
      createRoom(floorNum, 4, true),
    ];
    return {
      number: floorNum,
      name: data.name,
      theme: data.theme,
      rooms,
      shopAvailable: true,
      shopVisited: false,
    };
  });
}

export function getCurrentRoom(floors: Floor[], floorIdx: number, roomIdx: number): Room | null {
  return floors[floorIdx]?.rooms[roomIdx] ?? null;
}
