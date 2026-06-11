import { useMemo, useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';
import { getTier } from './tierUtils.js';

const TIER_STAR = {
  hard: { emoji: '⭐', label: 'ดาวทอง', color: 'text-yellow-400' },
  medium: { emoji: '⭐', label: 'ดาวเงิน', color: 'text-gray-300' },
  easy: { emoji: '⭐', label: 'ดาวทองแดง', color: 'text-orange-400' },
};

const STAR_COUNT = 15;

function buildStars() {
  return Array.from({ length: STAR_COUNT }, (_, i) => ({
    id: i,
    top: 8 + ((i * 17) % 65),
    left: 4 + ((i * 31) % 90),
  }));
}

export default function Stage7Stars({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const stars = useMemo(buildStars, []);
  const [collected, setCollected] = useState({}); // id -> tier
  const [shaking, setShaking] = useState(null);

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleStarClick(star) {
    if (game.phase !== 'idle' || game.finished || collected[star.id]) return;
    game.selectItem(star.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const starId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);

    if (result.correct) {
      const tier = getTier(game.currentQuestion.points);
      setCollected((prev) => ({ ...prev, [starId]: tier }));
    } else {
      setShaking(starId);
      setTimeout(() => setShaking(null), 600);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-indigo-950 to-purple-900 pb-32 pt-24">
      <StageHeader
        title="ด่าน 7: สะสมดาว"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="relative h-[60vh] w-full">
        {stars.map((star) => {
          const isCollected = !!collected[star.id];
          if (isCollected) return null;

          return (
            <button
              key={star.id}
              onClick={() => handleStarClick(star)}
              disabled={game.phase !== 'idle' || game.finished}
              className={`absolute text-3xl text-yellow-200 transition-transform ${
                shaking === star.id ? 'animate-bob' : 'animate-pulse'
              }`}
              style={{ top: `${star.top}%`, left: `${star.left}%` }}
            >
              ⭐
            </button>
          );
        })}
      </div>

      {/* Collection tray */}
      <div className="absolute bottom-0 left-0 z-10 w-full bg-white/90 p-3">
        <div className="mx-auto flex max-w-lg items-center justify-around">
          {['hard', 'medium', 'easy'].map((tier) => {
            const count = Object.values(collected).filter((t) => t === tier).length;
            return (
              <div key={tier} className="flex flex-col items-center">
                <span className={`text-2xl ${TIER_STAR[tier].color}`}>{TIER_STAR[tier].emoji}</span>
                <span className="text-sm font-semibold text-gray-600">
                  {TIER_STAR[tier].label} x{count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-purple-700 shadow">
            ✨ กำลังเก็บดาว...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
