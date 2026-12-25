import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

// Public session probe used by React on mount
router.get('/me', (req: Request, res: Response) => {
  res.json({ authenticated: Boolean(req.session.user), user: req.session.user ?? null });
});

// Example BFF aggregation + data massaging endpoint
router.get('/dashboard', requireAuth, async (req: Request, res: Response) => {
  // Replace with real downstream calls (Promise.all) + field normalization
  const rawOrders = [
    { id: 'ord_1', total_cents: 4999, currency_code: 'USD', status_raw: 'PAID' },
    { id: 'ord_2', total_cents: 12500, currency_code: 'USD', status_raw: 'PENDING' },
  ];

  const orders = rawOrders.map((o) => ({
    id: o.id,
    amount: (o.total_cents / 100).toFixed(2),
    currency: o.currency_code,
    status: o.status_raw.toLowerCase(),
  }));

  res.json({
    user: req.session.user,
    summary: {
      orderCount: orders.length,
      orders,
    },
  });
});

export default router;