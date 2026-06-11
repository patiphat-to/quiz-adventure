import { useCallback, useEffect, useState } from 'react';
import api from '../lib/api.js';

const TIME_BONUS = {
  fast: 1.5, // answered with > 20s left
  normal: 1.0, // answered with 10-20s left
  slow: 0.8, // answered with < 10s left
};

function getTimeMultiplier(timeLeft) {
  if (timeLeft > 20) return TIME_BONUS.fast;
  if (timeLeft >= 10) return TIME_BONUS.normal;
  return TIME_BONUS.slow;
}

// Hook that drives a single quiz game session: loads questions, tracks score,
// and saves the result (only the first attempt counts server-side).
export function useGame(stageId, subStageId, { scoreMultiplier = 1 } = {}) {
  const [questions, setQuestions] = useState([]);
  const [theme, setTheme] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFirstAttempt, setIsFirstAttempt] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        setLoading(true);
        const { data } = await api.get(`/api/questions/${stageId}/${subStageId}`);
        if (cancelled) return;
        const loadedQuestions = data.questions || [];
        setQuestions(loadedQuestions);
        setTheme(data.theme);
        setMaxScore(
          loadedQuestions.reduce((sum, q) => sum + q.points, 0) * scoreMultiplier
        );
        setCurrentIndex(0);
        setScore(0);
        setAnswers([]);
        setFinished(false);
        setIsFirstAttempt(null);
        setError(null);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [stageId, subStageId, scoreMultiplier]);

  const currentQuestion = questions[currentIndex] || null;

  // choiceIndex: -1 means "no answer / time up"
  // timeLeft: seconds remaining on the timer when the answer was submitted
  const answerQuestion = useCallback(
    (choiceIndex, timeLeft = 0) => {
      if (!currentQuestion) return { correct: false, finished: true, pointsEarned: 0 };

      const correct = choiceIndex === currentQuestion.correct_index;
      const multiplier = getTimeMultiplier(timeLeft);
      const pointsEarned = correct
        ? Math.round(currentQuestion.points * multiplier * scoreMultiplier)
        : 0;

      if (pointsEarned > 0) {
        setScore((prev) => prev + pointsEarned);
      }

      setAnswers((prev) => [
        ...prev,
        {
          questionId: currentQuestion.id,
          choiceIndex,
          correct,
          pointsEarned,
          multiplier,
        },
      ]);

      const isLastQuestion = currentIndex + 1 >= questions.length;

      if (isLastQuestion) {
        setFinished(true);
      } else {
        setCurrentIndex((prev) => prev + 1);
      }

      return { correct, finished: isLastQuestion, pointsEarned };
    },
    [currentQuestion, currentIndex, questions.length, scoreMultiplier]
  );

  // Persists the final score. Only the first attempt is recorded server-side.
  const saveResult = useCallback(async () => {
    setSaving(true);
    try {
      const { data } = await api.post('/api/scores', {
        stage_id: Number(stageId),
        sub_stage_id: Number(subStageId),
        score,
      });
      setIsFirstAttempt(data.is_first_attempt);
      return data;
    } finally {
      setSaving(false);
    }
  }, [stageId, subStageId, score]);

  return {
    questions,
    theme,
    currentQuestion,
    currentIndex,
    total: questions.length,
    score,
    maxScore,
    answers,
    finished,
    loading,
    error,
    isFirstAttempt,
    saving,
    answerQuestion,
    saveResult,
  };
}
