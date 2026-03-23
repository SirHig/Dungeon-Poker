import { useGameStore } from './store/gameStore';
import MainMenu from './components/MainMenu';
import DungeonMap from './components/DungeonMap';
import CombatScreen from './components/CombatScreen';
import ItemReward from './components/ItemReward';
import Shop from './components/Shop';
import GameOver from './components/GameOver';

export default function App() {
  const { phase } = useGameStore();

  switch (phase) {
    case 'MAIN_MENU':
      return <MainMenu />;
    case 'DUNGEON_MAP':
      return <DungeonMap />;
    case 'COMBAT':
      return <CombatScreen />;
    case 'ITEM_REWARD':
      return <ItemReward />;
    case 'SHOP':
      return <Shop />;
    case 'GAME_OVER':
      return <GameOver />;
    case 'VICTORY':
      return <GameOver />;
    default:
      return <MainMenu />;
  }
}
