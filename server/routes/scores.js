import express from 'express';
import { supabase } from '../lib/supabaseClient.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/scores
// Body: { stage_id, sub_stage_id, score }
// Only the first attempt for a given (user, stage, sub_stage) is recorded.
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { stage_id, sub_stage_id, score } = req.body;

    if (stage_id === undefined || sub_stage_id === undefined || score === undefined) {
      return res.status(400).json({ error: 'stage_id, sub_stage_id and score are required' });
    }

    const { data: existing, error: existingError } = await supabase
      .from('scores')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('stage_id', stage_id)
      .eq('sub_stage_id', sub_stage_id)
      .maybeSingle();

    if (existingError) throw existingError;

    if (existing) {
      return res.json({ saved: false, is_first_attempt: false, message: 'Score already recorded for first attempt' });
    }

    const { data: inserted, error: insertError } = await supabase
      .from('scores')
      .insert({
        user_id: req.user.id,
        stage_id,
        sub_stage_id,
        score,
        is_first_attempt: true,
      })
      .select()
      .single();

    if (insertError) throw insertError;

    res.json({ saved: true, is_first_attempt: true, score: inserted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/scores/leaderboard/:stage_id
// Top 10 scores for a stage
router.get('/leaderboard/:stage_id', async (req, res) => {
  try {
    const { stage_id } = req.params;

    const { data, error } = await supabase
      .from('scores')
      .select('user_id, sub_stage_id, score, completed_at, users(username, display_name)')
      .eq('stage_id', stage_id)
      .order('score', { ascending: false })
      .limit(10);

    if (error) throw error;

    res.json({ leaderboard: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/scores/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('scores')
      .select('*')
      .eq('user_id', req.user.id)
      .order('stage_id', { ascending: true })
      .order('sub_stage_id', { ascending: true });

    if (error) throw error;

    res.json({ scores: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
