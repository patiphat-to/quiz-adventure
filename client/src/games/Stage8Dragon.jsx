import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const DRAGONS = [
  { id: 'small', name: 'มังกรเล็ก', emoji: '🐉', points: 5, scale: 'text-5xl' },
  { id: 'medium', name: 'มังกรกลาง', emoji: '🐲', points: 15, scale: 'text-6xl' },
  { id: 'large', name: 'มังกรใหญ่', emoji: '🐲', points: 30, scale: 'text-8xl' },
];

const PLAYER_DAMAGE = 20;
const DRAGON_DAMAGE = 25;

function HpBar({ value, color }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-gray-300">
      <div
        className={`h-full rounded-full ${color} transition-all duration-500`}
        style={{ width: `${Math.max(value, 0)}%` }}
      />
    </div>
  );
}

export default function Stage8Dragon({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [dragonHp, setDragonHp] = useState({ small: 100, medium: 100, large: 100 });
  const [playerHp, setPlayerHp] = useState(100);
  const [feedback, setFeedback] = useState({}); // dragonId -> 'attack' | 'hit'

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleDragonClick(dragon) {
    if (game.phase !== 'idle' || game.finished) return;
    setFeedback({});
    game.selectItem(dragon.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const dragonId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);

    if (result.correct) {
      setDragonHp((prev) => ({
        ...prev,
        [dragonId]: Math.max(prev[dragonId] - DRAGON_DAMAGE, 0),
      }));
      setFeedback({ [dragonId]: 'attack' });
    } else {
      setPlayerHp((prev) => Math.max(prev - PLAYER_DAMAGE, 0));
      setFeedback({ [dragonId]: 'hit' });
    }

    setTimeout(() => setFeedback({}), 1200);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-red-200 to-red-800 pb-24 pt-24">
      <StageHeader
        title="ด่าน 8: ต่อสู้มังกร"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      {/* Player HP */}
      <div className="mx-auto mb-4 max-w-lg px-4">
        <p className="mb-1 text-sm font-semibold text-white">❤️ พลังชีวิตผู้เล่น: {playerHp}/100</p>
        <HpBar value={playerHp} color="bg-green-500" />
      </div>

      <div className="mx-auto flex max-w-lg items-end justify-around px-4">
        {DRAGONS.map((dragon) => {
          const status = feedback[dragon.id];
          const hp = dragonHp[dragon.id];

          return (
            <button
              key={dragon.id}
              onClick={() => handleDragonClick(dragon)}
              disabled={game.phase !== 'idle' || game.finished || hp <= 0}
              className="flex flex-col items-center gap-2 disabled:opacity-50"
            >
              <span
                className={`${dragon.scale} ${
                  status === 'attack' ? 'animate-bob' : status === 'hit' ? 'animate-ping' : ''
                }`}
              >
                {hp <= 0 ? '💀' : dragon.emoji}
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-red-700 shadow">
                {dragon.name} ({dragon.points})
              </span>
              <div className="w-20">
                <HpBar value={hp} color="bg-red-500" />
              </div>
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-red-700 shadow">
            ⚔️ เตรียมต่อสู้...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
