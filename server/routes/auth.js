import express from 'express';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../lib/supabaseClient.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

const QR_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const JWT_EXPIRY = '7d';

// POST /api/auth/generate-qr
// Creates a new qr_token + session row, returns the token and a QR code image (base64)
router.post('/generate-qr', async (req, res) => {
  try {
    const qrToken = uuidv4();
    const expiresAt = new Date(Date.now() + QR_EXPIRY_MS).toISOString();

    const { error } = await supabase.from('sessions').insert({
      qr_token: qrToken,
      expires_at: expiresAt,
    });

    if (error) throw error;

    // QR encodes the login confirmation URL that the student's device will visit/scan
    const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/login/confirm?token=${qrToken}`;
    const qrImage = await QRCode.toDataURL(loginUrl);

    res.json({ qrToken, qrImage, expiresAt });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/verify-qr
// Body: { token, username?, displayName? }
// - If session not yet claimed and username/displayName provided, claims it for that user.
// - Returns { verified: false } while waiting, or { verified: true, token, user } once claimed.
router.post('/verify-qr', async (req, res) => {
  try {
    const { token, username, displayName } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'token is required' });
    }

    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('qr_token', token)
      .single();

    if (sessionError || !session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (new Date(session.expires_at) < new Date()) {
      return res.status(410).json({ error: 'QR code expired' });
    }

    let userId = session.user_id;

    // Claim the session for a user (called from the scanning device)
    if (!userId && username) {
      let { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (userError || !user) {
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            username,
            display_name: displayName || username,
            qr_token: token,
          })
          .select()
          .single();

        if (createError) throw createError;
        user = newUser;
      }

      const { error: updateError } = await supabase
        .from('sessions')
        .update({ user_id: user.id })
        .eq('qr_token', token);

      if (updateError) throw updateError;

      userId = user.id;
    }

    if (!userId) {
      return res.json({ verified: false });
    }

    const { data: user, error: userFetchError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userFetchError || !user) throw userFetchError;

    const jwtToken = jwt.sign(
      { id: user.id, username: user.username, display_name: user.display_name },
      process.env.JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({
      verified: true,
      token: jwtToken,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, username, display_name, created_at')
      .eq('id', req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
