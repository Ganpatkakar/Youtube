import { Router, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import { OAuth2Client } from 'google-auth-library';

const router = Router();

function getOAuthClient(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri =
    process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost:3000/auth/google/callback';

  if (!clientId || !clientSecret) {
    throw new Error('Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET');
  }

  return new OAuth2Client({ clientId, clientSecret, redirectUri });
}

// Step 1: Redirect browser to Google consent screen
router.get('/google', (req: Request, res: Response) => {
  const client = getOAuthClient();
  const state = crypto.randomBytes(32).toString('hex');
  req.session.oauthState = state;

  const authUrl = client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['openid', 'email', 'profile'],
    state,
  });

  res.redirect(authUrl);
});

// Step 2: Handle Google callback, verify ID token, set session cookie
router.get('/google/callback', async (req: Request, res: Response) => {
  const { code, state, error } = req.query;

  if (error) {
    res.redirect('/login?error=oauth_denied');
    return;
  }

  if (
    typeof code !== 'string' ||
    typeof state !== 'string' ||
    !req.session.oauthState ||
    state !== req.session.oauthState
  ) {
    res.status(400).json({ error: 'Invalid or expired OAuth state' });
    return;
  }

  delete req.session.oauthState;

  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);

  if (!tokens.id_token) {
    res.status(400).json({ error: 'No ID token returned by Google' });
    return;
  }

  const ticket = await client.verifyIdToken({
    idToken: tokens.id_token,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email) {
    res.status(400).json({ error: 'Incomplete Google profile payload' });
    return;
  }

  // Regenerate session ID to prevent session fixation
  req.session.regenerate((err) => {
    if (err) {
      res.status(500).json({ error: 'Session initialization failed' });
      return;
    }

    req.session.user = {
      sub: payload.sub,
      email: payload.email,
      name: payload.name ?? payload.email,
      picture: payload.picture,
    };

    const target = process.env.APP_REDIRECT_AFTER_LOGIN ?? '/dashboard';
    res.redirect(target);
  });
});

// Step 3: Destroy session & clear cookie
router.post('/logout', (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: 'Logout failed' });
      return;
    }
    res.clearCookie('connect.sid');
    res.status(200).json({ ok: true });
  });
});

export default router;