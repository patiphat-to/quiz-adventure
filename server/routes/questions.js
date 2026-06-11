import express from 'express';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const router = express.Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', 'data', 'questions');

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// GET /api/questions/:stage_id/:sub_stage_id
// Returns 10 randomly shuffled questions out of the stage's question pool (max 20)
router.get('/:stage_id/:sub_stage_id', async (req, res) => {
  try {
    const { stage_id } = req.params;

    const filePath = path.join(DATA_DIR, `stage${stage_id}.json`);

    let raw;
    try {
      raw = await readFile(filePath, 'utf-8');
    } catch {
      return res.status(404).json({ error: `No questions found for stage ${stage_id}` });
    }

    const data = JSON.parse(raw);
    const shuffled = shuffle(data.questions).slice(0, 10);

    res.json({
      stage_id: data.stage_id,
      theme: data.theme,
      questions: shuffled,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
