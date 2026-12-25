import 'dotenv/config'; // optional if using Node --env-file=.env; see note below
import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import session from 'express-session';
import authRouter from './routes/auth.js';
import apiRouter from './routes/api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT ?? 3000);
const isProd = process.env.NODE_ENV === 'production';

// Trust reverse proxy (Nginx/ALB/Cloud Run) so secure cookies work over HTTPS
if (isProd) {
  app.set('trust proxy', 1);
}

app.use(express.json());

app.use(
  session({
    name: 'bff.sid',
    secret: process.env.SESSION_SECRET ?? 'dev-only-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

// Auth & BFF API routes
app.use('/auth', authRouter);
app.use('/api', apiRouter);

// JSON 404 for unknown API/Auth paths (never fall through to index.html)
app.use(['/api', '/auth'], (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' });
});

// Serve built React app
const clientDist = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDist));

// Express 5 SPA catch-all
app.get('/{*splat}', (_req: Request, res: Response) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

// Centralized error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[BFF Error]', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`BFF listening on http://localhost:${PORT}`);
});