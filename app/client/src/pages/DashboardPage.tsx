import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';

interface DashboardOrder {
  id: string;
  amount: string;
  currency: string;
  status: string;
}

interface DashboardResponse {
  user: { name: string; email: string };
  summary: { orderCount: number; orders: DashboardOrder[] };
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch('/api/dashboard', { credentials: 'include' });
      if (!res.ok) {
        if (!cancelled) setError(`Failed to load dashboard (${res.status})`);
        return;
      }
      const json = (await res.json()) as DashboardResponse;
      if (!cancelled) setData(json);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main style={{ padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <h1>Dashboard</h1>
          <p>{user?.email}</p>
        </div>
        <button type="button" onClick={() => void logout()}>
          Logout
        </button>
      </header>

      {error && <p>{error}</p>}
      {!data && !error && <p>Loading massaged data...</p>}
      {data && (
        <section>
          <p>Orders: {data.summary.orderCount}</p>
          <ul>
            {data.summary.orders.map((o) => (
              <li key={o.id}>
                {o.id} — {o.currency} {o.amount} ({o.status})
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}