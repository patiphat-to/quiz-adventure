import { useMemo, useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';
import { getTier } from './tierUtils.js';

const TIER_ICON = { hard: '💎', medium: '🪙', easy: '⚙️' };
const GRID_SIZE = 20;
const STONE_COUNT = 5;

function buildCells(seed) {
  const stoneIndices = new Set();
  for (let i = 0; i < STONE_COUNT; i += 1) {
    stoneIndices.add((i * 4 + seed * 3) % GRID_SIZE);
  }
  return Array.from({ length: GRID_SIZE }, (_, i) => ({
    id: i,
    type: stoneIndices.has(i) ? 'stone' : 'treasure',
  }));
}

export default function Stage2Mining({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const cells = useMemo(() => buildCells(Number(subStageId) || 1), [subStageId]);
  const [revealed, setRevealed] = useState({});

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleCellClick(cell) {
    if (game.phase !== 'idle' || game.finished || revealed[cell.id]) return;

    if (cell.type === 'stone') {
      setRevealed((prev) => ({ ...prev, [cell.id]: { type: 'stone' } }));
      return;
    }

    const tier = getTier(game.currentQuestion.points);
    setRevealed((prev) => ({ ...prev, [cell.id]: { type: tier, pending: true } }));
    game.selectItem(cell.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const cellId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setRevealed((prev) => {
      const entry = prev[cellId];
      if (!entry) return prev;
      return { ...prev, [cellId]: { ...entry, pending: false, correct: result.correct } };
    });
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-amber-200 to-amber-800 pb-24 pt-24">
      <StageHeader
        title="ด่าน 2: ขุดสมบัติ"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="mx-auto grid max-w-lg grid-cols-4 gap-2 px-4">
        {cells.map((cell) => {
          const entry = revealed[cell.id];
          const isCracked = !!entry;

          let content = '⬛';
          let extraClass = 'bg-stone-700 hover:bg-stone-600';

          if (isCracked) {
            if (entry.type === 'stone') {
              content = '🪨';
              extraClass = 'bg-stone-400';
            } else if (entry.pending) {
              content = '✨';
              extraClass = 'bg-yellow-200 animate-pulse';
            } else if (entry.correct) {
              content = TIER_ICON[entry.type];
              extraClass = 'bg-yellow-100';
            } else {
              content = '🕳️';
              extraClass = 'bg-stone-500';
            }
          }

          return (
            <button
              key={cell.id}
              onClick={() => handleCellClick(cell)}
              disabled={isCracked || game.phase !== 'idle' || game.finished}
              className={`flex aspect-square items-center justify-center rounded-lg text-2xl shadow transition-all duration-300 ${extraClass} ${
                isCracked ? 'scale-100' : 'scale-100 active:scale-95'
              }`}
            >
              {content}
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-amber-700 shadow">
            ⛏️ กำลังขุด...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
