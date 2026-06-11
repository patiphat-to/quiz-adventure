import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const ROCKETS = [
  { id: 'small', name: 'จรวดเล็ก', emoji: '🚀', points: 5, scale: 'text-4xl' },
  { id: 'medium', name: 'จรวดกลาง', emoji: '🚀', points: 15, scale: 'text-6xl' },
  { id: 'large', name: 'จรวดใหญ่', emoji: '🚀', points: 30, scale: 'text-8xl' },
];

export default function Stage6Rocket({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [feedback, setFeedback] = useState({}); // rocketId -> 'launch' | 'explode'

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleRocketClick(rocket) {
    if (game.phase !== 'idle' || game.finished) return;
    setFeedback({});
    game.selectItem(rocket.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const rocketId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setFeedback({ [rocketId]: result.correct ? 'launch' : 'explode' });
    setTimeout(() => setFeedback({}), 1200);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-indigo-900 to-black pb-24 pt-24">
      {/* stars background */}
      <div className="pointer-events-none absolute inset-0">
        {Array.from({ length: 30 }, (_, i) => (
          <span
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white"
            style={{ top: `${(i * 37) % 100}%`, left: `${(i * 53) % 100}%`, opacity: 0.6 }}
          />
        ))}
      </div>

      <StageHeader
        title="ด่าน 6: แข่งจรวด"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="relative z-10 mx-auto flex max-w-lg items-end justify-around px-4 pt-16">
        {ROCKETS.map((rocket) => {
          const status = feedback[rocket.id];

          return (
            <button
              key={rocket.id}
              onClick={() => handleRocketClick(rocket)}
              disabled={game.phase !== 'idle' || game.finished}
              className="flex flex-col items-center gap-2 disabled:opacity-80"
            >
              <span
                className={`${rocket.scale} ${
                  status === 'launch' ? 'animate-reel' : status === 'explode' ? 'animate-ping' : ''
                }`}
              >
                {status === 'explode' ? '💥' : rocket.emoji}
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-indigo-700 shadow">
                {rocket.name} ({rocket.points})
              </span>
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-indigo-700 shadow">
            🚀 เตรียมยิงจรวด...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
