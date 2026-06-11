import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const GAPS = [
  { id: 'easy', name: 'วงจรง่าย', points: 5 },
  { id: 'medium', name: 'วงจรกลาง', points: 15 },
  { id: 'hard', name: 'วงจรยาก', points: 30 },
];

export default function Stage10Circuit({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [bulbState, setBulbState] = useState({}); // gapId -> 'on' | 'spark'

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleGapClick(gap) {
    if (game.phase !== 'idle' || game.finished) return;
    setBulbState((prev) => ({ ...prev, [gap.id]: undefined }));
    game.selectItem(gap.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const gapId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setBulbState((prev) => ({ ...prev, [gapId]: result.correct ? 'on' : 'spark' }));

    if (!result.correct) {
      setTimeout(() => {
        setBulbState((prev) => ({ ...prev, [gapId]: undefined }));
      }, 1200);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-gray-700 to-gray-900 pb-24 pt-24">
      <StageHeader
        title="ด่าน 10: วงจรไฟฟ้า"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="mx-auto flex max-w-lg flex-col gap-6 px-4">
        {GAPS.map((gap) => {
          const state = bulbState[gap.id];

          return (
            <div key={gap.id} className="flex items-center gap-4 rounded-xl bg-gray-800 p-4 shadow">
              <div className="h-1 flex-1 bg-yellow-400" />
              <span
                className={`text-4xl ${
                  state === 'on' ? 'animate-pulse drop-shadow-[0_0_10px_yellow]' : ''
                }`}
              >
                {state === 'on' ? '💡' : state === 'spark' ? '⚡' : '⚫'}
              </span>
              <div className="h-1 flex-1 bg-yellow-400" />

              <button
                onClick={() => handleGapClick(gap)}
                disabled={game.phase !== 'idle' || game.finished}
                className="ml-2 rounded-lg bg-yellow-400 px-3 py-2 text-sm font-bold text-gray-800 shadow disabled:opacity-50"
              >
                {gap.name} ({gap.points})
              </button>
            </div>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-gray-700 shadow">
            🔌 กำลังต่อวงจร...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
