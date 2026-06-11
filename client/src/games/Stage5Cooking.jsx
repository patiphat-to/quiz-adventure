import { useState } from 'react';
import QuestionModal from '../components/QuestionModal.jsx';
import StageHeader from '../components/StageHeader.jsx';
import { StageLoading, StageError } from '../components/StageStatus.jsx';
import { useStageGame } from '../hooks/useStageGame.js';

const MENUS = [
  { id: 'fried-rice', name: 'ข้าวผัด', emoji: '🍛', points: 5 },
  { id: 'pad-thai', name: 'ผัดไทย', emoji: '🍜', points: 15 },
  { id: 'tom-yum', name: 'ต้มยำกุ้ง', emoji: '🍲', points: 30 },
];

export default function Stage5Cooking({ stageId, subStageId, onComplete }) {
  const game = useStageGame(stageId, subStageId, onComplete);
  const [feedback, setFeedback] = useState({}); // menuId -> 'success' | 'fail'

  if (game.loading) return <StageLoading />;
  if (game.error) return <StageError />;

  function handleMenuClick(menu) {
    if (game.phase !== 'idle' || game.finished) return;
    setFeedback({});
    game.selectItem(menu.id);
  }

  function handleAnswer(choiceIndex, timeLeft) {
    const menuId = game.activeItemId;
    const result = game.submitAnswer(choiceIndex, timeLeft);
    setFeedback({ [menuId]: result.correct ? 'success' : 'fail' });
    setTimeout(() => setFeedback({}), 1200);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-orange-100 to-orange-400 pb-24 pt-24">
      <StageHeader
        title="ด่าน 5: ทำอาหาร"
        score={game.score}
        current={game.currentIndex}
        total={game.total}
      />

      <div className="mx-auto flex max-w-lg flex-col gap-4 px-4">
        {MENUS.map((menu) => {
          const status = feedback[menu.id];

          return (
            <button
              key={menu.id}
              onClick={() => handleMenuClick(menu)}
              disabled={game.phase !== 'idle' || game.finished}
              className="relative flex items-center gap-4 rounded-xl bg-white p-4 text-left shadow transition hover:scale-[1.02] disabled:opacity-70"
            >
              <span
                className={`text-5xl ${
                  status === 'success' ? 'animate-bob' : status === 'fail' ? 'opacity-50' : ''
                }`}
              >
                {menu.emoji}
              </span>
              <div>
                <p className="text-lg font-bold text-gray-800">{menu.name}</p>
                <p className="text-sm text-gray-500">{menu.points} คะแนน</p>
              </div>

              {status === 'success' && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-3xl">✅</span>
              )}
              {status === 'fail' && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2 animate-bob text-3xl">
                  💨
                </span>
              )}
            </button>
          );
        })}
      </div>

      {game.phase === 'reveal' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <p className="animate-bob rounded-full bg-white/90 px-6 py-3 text-lg font-bold text-orange-700 shadow">
            🍳 กำลังปรุงอาหาร...
          </p>
        </div>
      )}

      {game.phase === 'question' && game.currentQuestion && (
        <QuestionModal question={game.currentQuestion} onAnswer={handleAnswer} />
      )}
    </div>
  );
}
