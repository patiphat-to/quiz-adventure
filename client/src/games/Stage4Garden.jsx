import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';
import { getTier } from './tierUtils.js';

const TIER_PLANT = { hard: '🌳', medium: '🥬', easy: '🌼' };
const PLOT_COUNT = 12;

export default function Stage4Garden({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [plots, setPlots] = useState({}); // id -> { stage: 'growing'|'grown'|'wilted', type }

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handlePlotClick(plotId) {
    if (game.phase !== 'idle' || game.finished || plots[plotId]) return;

    const type = getTier(game.currentQuestion.points);
    setPlots((prev) => ({ ...prev, [plotId]: { stage: 'growing', type } }));
    game.selectItem(plotId);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const plotId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);

    if (result.correct) {
      setPlots((prev) => ({ ...prev, [plotId]: { ...prev[plotId], stage: 'grown' } }));
    } else {
      setPlots((prev) => ({ ...prev, [plotId]: { ...prev[plotId], stage: 'wilted' } }));
      // Free up the plot again so it can be replanted for the next question
      setTimeout(() => {
        setPlots((prev) => {
          const next = { ...prev };
          delete next[plotId];
          return next;
        });
      }, 1200);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-200 to-lime-700 pb-24 pt-24">
      <StageHeader
        title="ด่าน 4: ปลูกผัก"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="mx-auto grid max-w-lg grid-cols-3 gap-3 px-4">
        {Array.from({ length: PLOT_COUNT }, (_, i) => i).map((plotId) => {
          const plot = plots[plotId];

          let content = null;
          let extraClass = 'bg-amber-800';

          if (plot?.stage === 'growing') {
            content = <span className="animate-pulse text-3xl">🌱</span>;
            extraClass = 'bg-amber-700';
          } else if (plot?.stage === 'grown') {
            content = <span className="animate-bob text-4xl">{TIER_PLANT[plot.type]}</span>;
            extraClass = 'bg-lime-600';
          } else if (plot?.stage === 'wilted') {
            content = <span className="text-3xl opacity-60">🥀</span>;
            extraClass = 'bg-amber-900';
          }

          return (
            <button
              key={plotId}
              onClick={() => handlePlotClick(plotId)}
              disabled={!!plot || game.phase !== 'idle' || game.finished}
              className={`flex aspect-square items-center justify-center rounded-lg shadow transition-colors duration-300 ${extraClass}`}
            >
              {content}
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-lime-700 shadow">
            🌱 กำลังเพาะเมล็ด...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
