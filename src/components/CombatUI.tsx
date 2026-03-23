import { useGameStore } from '../store/gameStore';
import type { HandResult } from '../game/handEvaluator';

export default function CombatUI() {
  const {
    enemy,
    enemyHp,
    enemyMaxHp,
    playerHp,
    playerMaxHp,
    turn,
    lastPlayerHands,
    lastEnemyHands,
    combatLog,
    turnPhase,
    proceedAfterCombat,
    gold,
  } = useGameStore();

  if (!enemy) return null;

  const playerHpPct = Math.max(0, (playerHp / playerMaxHp) * 100);
  const enemyHpPct = Math.max(0, (enemyHp / enemyMaxHp) * 100);

  const playerHpColor = playerHpPct > 50 ? 'bg-green-500' : playerHpPct > 25 ? 'bg-yellow-500' : 'bg-red-500';
  const enemyHpColor  = enemyHpPct  > 50 ? 'bg-red-600'   : enemyHpPct  > 25 ? 'bg-orange-500' : 'bg-yellow-500';

  const combatOver = turnPhase === 'COMBAT_END';
  const enemyDied  = enemyHp <= 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Enemy info */}
      <div className="panel">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{enemy.sprite}</span>
            <div>
              <span className="font-bold text-lg">{enemy.name}</span>
              {enemy.isBoss && (
                <span className="ml-2 bg-red-800 text-red-200 text-xs px-2 py-0.5 rounded-full">BOSS</span>
              )}
              <div className="text-gray-400 text-xs">{enemy.title}</div>
            </div>
          </div>
          <div className="text-right text-sm text-gray-400">Turn {turn}</div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-gray-400 w-8 shrink-0">HP</span>
          <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
            <div className={`hp-bar ${enemyHpColor} h-3`} style={{ width: `${enemyHpPct}%` }} />
          </div>
          <span className="text-sm font-mono text-red-300 shrink-0">{enemyHp}/{enemyMaxHp}</span>
        </div>

        {enemy.abilities.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {enemy.abilities.map((ab, i) => (
              <span key={i} className="text-xs bg-red-950 text-red-300 px-2 py-0.5 rounded-full border border-red-800">
                {ab.description}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Player HP */}
      <div className="panel">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-gray-400 shrink-0">⚔️ You</span>
          <div className="flex-1 bg-gray-700 rounded-full h-3 overflow-hidden">
            <div className={`hp-bar ${playerHpColor} h-3`} style={{ width: `${playerHpPct}%` }} />
          </div>
          <span className="text-sm font-mono text-green-300 shrink-0">{playerHp}/{playerMaxHp}</span>
        </div>
        <div className="text-xs text-yellow-400">💰 {gold} gold</div>
      </div>

      {/* Last hands scored */}
      {(lastPlayerHands.length > 0 || lastEnemyHands.length > 0) && (
        <div className="panel bg-gray-800 space-y-1">
          {lastPlayerHands.map((h, i) => (
            <HandDisplay key={`p-${i}`} hand={h} isPlayer />
          ))}
          {lastEnemyHands.map((h, i) => (
            <HandDisplay key={`e-${i}`} hand={h} isPlayer={false} />
          ))}
        </div>
      )}

      {/* Combat log */}
      <div className="panel h-36 overflow-y-auto flex flex-col-reverse text-xs">
        <div>
          {[...combatLog].reverse().map((entry, i) => (
            <div
              key={i}
              className={`py-0.5 leading-snug ${
                entry.type === 'hand'   ? 'text-yellow-300' :
                entry.type === 'enemy' ? 'text-red-400'    :
                entry.type === 'heal'  ? 'text-green-400'  :
                'text-gray-400'
              }`}
            >
              {entry.message}
            </div>
          ))}
        </div>
      </div>

      {/* Combat end button */}
      {combatOver && (
        <button
          className={`btn w-full py-3 text-lg font-bold ${enemyDied ? 'btn-primary' : 'btn-danger'}`}
          onClick={proceedAfterCombat}
        >
          {enemyDied ? '🏆 Victory! Claim Reward' : '💀 Defeated — Continue'}
        </button>
      )}
    </div>
  );
}

function HandDisplay({ hand, isPlayer }: { hand: HandResult; isPlayer: boolean }) {
  const RANK_EMOJI: Record<string, string> = {
    HIGH_CARD: '🃏', ONE_PAIR: '👥', TWO_PAIR: '👯', THREE_OF_A_KIND: '🎲',
    STRAIGHT: '📈', FLUSH: '🌊', FULL_HOUSE: '🏠', FOUR_OF_A_KIND: '4️⃣',
    STRAIGHT_FLUSH: '⚡', ROYAL_FLUSH: '👑',
  };

  return (
    <div className="flex items-center justify-between text-sm">
      <span>
        {RANK_EMOJI[hand.rank] ?? '🃏'}{' '}
        <span className={isPlayer ? 'text-yellow-300 font-bold' : 'text-red-300 font-bold'}>
          {hand.name}
        </span>
        <span className="text-gray-500 text-xs ml-1">{isPlayer ? '(you)' : '(enemy)'}</span>
      </span>
      <span className={isPlayer ? 'text-red-400 font-bold' : 'text-orange-400 font-bold'}>
        {isPlayer ? `−${hand.damage} enemy HP` : `−${hand.damage} your HP`}
      </span>
    </div>
  );
}
