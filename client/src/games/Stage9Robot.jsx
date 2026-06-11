import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const PIECES = [
  { id: 'common', name: 'ชิ้นธรรมดา', emoji: '🔩', points: 5 },
  { id: 'special', name: 'ชิ้นพิเศษ', emoji: '⚙️', points: 15 },
  { id: 'rare', name: 'ชิ้นหายาก', emoji: '🔧', points: 30 },
];

const ROBOT_PARTS = ['🦾', '🦿', '🧠', '🔋', '📡', '🛡️', '🎛️', '💡', '🪫', '🦴'];

export default function Stage9Robot({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [assembled, setAssembled] = useState([]);
  const [feedback, setFeedback] = useState({}); // pieceId -> 'attach' | 'drop'

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handlePieceClick(piece) {
    if (game.phase !== 'idle' || game.finished) return;
    setFeedback({});
    game.selectItem(piece.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const pieceId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);

    if (result.correct) {
      setAssembled((prev) => [...prev, ROBOT_PARTS[prev.length % ROBOT_PARTS.length]]);
      setFeedback({ [pieceId]: 'attach' });
    } else {
      setFeedback({ [pieceId]: 'drop' });
    }

    setTimeout(() => setFeedback({}), 1200);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-slate-300 to-slate-700 pb-24 pt-24">
      <StageHeader
        title="ด่าน 9: ประกอบหุ่นยนต์"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      {/* Robot under construction */}
      <div className="mx-auto mb-6 flex max-w-lg flex-col items-center gap-2">
        <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-white/80 text-6xl shadow-inner">
          🤖
        </div>
        <div className="flex flex-wrap justify-center gap-1">
          {assembled.map((part, i) => (
            <span key={i} className="animate-bob text-2xl">
              {part}
            </span>
          ))}
        </div>
        <p className="text-sm font-semibold text-white">ประกอบแล้ว {assembled.length} ชิ้น</p>
      </div>

      <div className="mx-auto flex max-w-lg justify-around px-4">
        {PIECES.map((piece) => {
          const status = feedback[piece.id];

          return (
            <button
              key={piece.id}
              onClick={() => handlePieceClick(piece)}
              disabled={game.phase !== 'idle' || game.finished}
              className="flex flex-col items-center gap-2 disabled:opacity-70"
            >
              <span
                className={`text-6xl ${
                  status === 'attach' ? 'animate-reel' : status === 'drop' ? 'animate-bob' : ''
                }`}
              >
                {piece.emoji}
              </span>
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
                {piece.name} ({piece.points})
              </span>
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-slate-700 shadow">
            🔧 กำลังประกอบ...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
