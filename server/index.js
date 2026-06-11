import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import questionsRoutes from './routes/questions.js';
import scoresRoutes from './routes/scores.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionsRoutes);
app.use('/api/scores', scoresRoutes);

app.listen(PORT, () => {
  console.log(`Quiz Adventure server running on port ${PORT}`);
});
