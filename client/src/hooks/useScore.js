import { useCallback, useEffect, useState } from 'react';
import api from '../lib/api.js';

// Hook for fetching and saving scores, including is_first_attempt logic.
export function useScore() {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchScores = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/api/scores/me');
      setScores(data.scores || []);
      setError(null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScores();
  }, [fetchScores]);

  const saveScore = useCallback(async (stageId, subStageId, score) => {
    const { data } = await api.post('/api/scores', {
      stage_id: stageId,
      sub_stage_id: subStageId,
      score,
    });

    // is_first_attempt tells the UI whether this score actually counted
    if (data.saved) {
      await fetchScores();
    }

    return data;
  }, [fetchScores]);

  const fetchLeaderboard = useCallback(async (stageId) => {
    const { data } = await api.get(`/api/scores/leaderboard/${stageId}`);
    return data.leaderboard || [];
  }, []);

  return { scores, loading, error, saveScore, fetchLeaderboard, refetch: fetchScores };
}
