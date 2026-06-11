import { useEffect, useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';
import api from '../lib/api.js';

const MINI_GAME_ICONS = ['🎣', '⛏️', '🏹', '🌱', '🍳', '🚀', '⭐', '🐉', '🤖', '🔌'];

export default function Stage11Boss({ stageId, subStageId, onComplete }) {
  const [gameOver, setGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [feedback, setFeedback] = useState(null); // 'correct' | 'wrong'

  const game = useStageGame(
    stageId,
    subStageId,
    (score) => {
      setFinalScore(score);
      setGameOver(true);
    },
    { scoreMultiplier: 2 }
  );

  useEffect(() => {
    if (!gameOver) return;

    let cancelled = false;
    api
      .get(`/api/scores/leaderboard/${stageId}`)
      .then(({ data }) => {
        if (!cancelled) setLeaderboard(data.leaderboard || []);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [gameOver, stageId]);

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  if (gameOver) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-b from-purple-900 to-black p-6">
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-2xl">
          <h1 className="text-2xl font-bold text-gray-800">👑 ปราบบอสสำเร็จ!</h1>
          <p className="text-5xl font-extrabold text-purple-700">
            {finalScore}
            <span className="text-xl text-gray-400"> / {game.maxScore}</span>
          </p>
          <p className="text-gray-500">คะแนน (x2 multiplier)</p>

          <div className="w-full">
            <h2 className="mb-2 text-left text-lg font-bold text-gray-700">🏆 อันดับสูงสุด</h2>
            <ol className="flex flex-col gap-1 text-left">
              {leaderboard.length === 0 && (
                <li className="text-sm text-gray-400">ยังไม่มีข้อมูลอันดับ</li>
              )}
              {leaderboard.map((entry, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between rounded bg-gray-100 px-3 py-1 text-sm"
                >
                  <span>
                    {i + 1}. {entry.users?.display_name || entry.users?.username || 'ผู้เล่น'}
                  </span>
                  <span className="font-bold text-purple-700">{entry.score}</span>
                </li>
              ))}
            </ol>
          </div>

          <button
            onClick={() => onComplete(finalScore)}
            className="mt-2 rounded-lg bg-purple-700 px-6 py-3 font-semibold text-white"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    );
  }

  function handleClick() {
    if (game.phase !== 'idle' || game.finished) return;
    setFeedback(null);
    game.selectItem('boss');
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setFeedback(result.correct ? 'correct' : 'wrong');
    setTimeout(() => setFeedback(null), 1200);
  }

  const icon = MINI_GAME_ICONS[game.currentIndex % MINI_GAME_ICONS.length];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-purple-900 to-black pb-24 pt-24">
      <StageHeader
        title="ด่าน 11: บอสใหญ่"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="absolute right-4 top-16 z-20 rounded-full bg-yellow-400 px-3 py-1 text-sm font-bold text-purple-900 shadow">
        x2 คะแนน
      </div>

      <div className="flex flex-col items-center justify-center gap-6 pt-12">
        <button
          onClick={handleClick}
          disabled={game.phase !== 'idle' || game.finished}
          className={`text-9xl transition-transform ${
            feedback === 'correct'
              ? 'animate-bob'
              : feedback === 'wrong'
              ? 'animate-ping'
              : 'animate-pulse hover:scale-110'
          }`}
        >
          {icon}
        </button>
        <p className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-purple-700 shadow">
          แตะเพื่อท้าทายบอส!
        </p>
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-purple-700 shadow">
            👑 บอสปรากฏตัว!
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
