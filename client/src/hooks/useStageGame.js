import { useCallback, useEffect, useState } from 'react';
import { useGame } from './useGame.js';

// Shared "click an item -> reveal -> question -> feedback" flow used by the
// stage 2-11 mini-games. Wraps useGame and calls onComplete(score) once all
// questions have been answered.
export function useStageGame(stageId, subStageId, onComplete, options) {
  const game = useGame(stageId, subStageId, options);
  const { finished, score } = game;

  const [phase, setPhase] = useState('idle'); // idle | reveal | question | feedback
  const [activeItemId, setActiveItemId] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    if (finished) {
      onComplete(score);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const selectItem = useCallback(
    (itemId) => {
      if (phase !== 'idle' || finished || !game.currentQuestion) return;
      setActiveItemId(itemId);
      setPhase('reveal');
      setTimeout(() => setPhase('question'), 700);
    },
    [phase, finished, game.currentQuestion]
  );

  const submitAnswer = useCallback(
    (choiceIndex, timeLeft) => {
      const result = game.answerQuestion(choiceIndex, timeLeft);
      setLastResult(result);
      setPhase('feedback');
      setTimeout(() => {
        setPhase('idle');
        setLastResult(null);
        setActiveItemId(null);
      }, 1200);
      return result;
    },
    [game]
  );

  return { ...game, phase, activeItemId, lastResult, selectItem, submitAnswer };
}
