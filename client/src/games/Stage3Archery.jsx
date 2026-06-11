import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

// Outer to inner rings
const RINGS = [
  { id: 0, radius: 100, color: '#fde047', points: 5 },
  { id: 1, radius: 80, color: '#fb923c', points: 10 },
  { id: 2, radius: 60, color: '#f87171', points: 15 },
  { id: 3, radius: 40, color: '#60a5fa', points: 20 },
  { id: 4, radius: 20, color: '#1d4ed8', points: 30 },
];

export default function Stage3Archery({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [arrow, setArrow] = useState(null); // { ringId, correct }

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleRingClick(ring) {
    if (game.phase !== 'idle' || game.finished) return;
    setArrow({ ringId: ring.id, correct: null });
    game.selectItem(ring.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setArrow((prev) => (prev ? { ...prev, correct: result.correct } : prev));
    setTimeout(() => setArrow(null), 1200);
  }

  const activeRing = RINGS.find((r) => r.id === arrow?.ringId);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-green-200 to-green-700 pb-24 pt-24">
      <StageHeader
        title="ด่าน 3: ยิงธนู"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="flex justify-center">
        <svg viewBox="-110 -110 220 220" className="h-80 w-80">
          {RINGS.map((ring) => (
            <circle
              key={ring.id}
              r={ring.radius}
              cx="0"
              cy="0"
              fill={ring.color}
              stroke="#1f2937"
              strokeWidth="1"
              className={`cursor-pointer transition-opacity ${
                game.phase !== 'idle' || game.finished ? 'pointer-events-none' : 'hover:opacity-80'
              }`}
              onClick={() => handleRingClick(ring)}
            />
          ))}

          {/* Arrow */}
          {arrow && (
            <g
              className={arrow.correct === null ? 'animate-reel' : ''}
              style={{ transformOrigin: 'center', animationDuration: '0.6s' }}
            >
              <line
                x1="-90"
                y1="90"
                x2={(activeRing?.radius || 0) * 0.3}
                y2={-(activeRing?.radius || 0) * 0.3}
                stroke="#78350f"
                strokeWidth="4"
              />
              <polygon
                points={`${(activeRing?.radius || 0) * 0.3},${-(activeRing?.radius || 0) * 0.3} ${
                  (activeRing?.radius || 0) * 0.3 - 8
                },${-(activeRing?.radius || 0) * 0.3 + 2} ${(activeRing?.radius || 0) * 0.3 - 2},${
                  -(activeRing?.radius || 0) * 0.3 + 8
                }`}
                fill="#374151"
              />
            </g>
          )}
        </svg>
      </div>

      {arrow?.correct === true && (
        <p className="mt-2 text-center text-2xl font-bold text-green-700">🎯 เข้าเป้า!</p>
      )}
      {arrow?.correct === false && (
        <p className="mt-2 text-center text-2xl font-bold text-red-600">❌ พลาดเป้า!</p>
      )}

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-green-700 shadow">
            🏹 เล็งเป้า...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
