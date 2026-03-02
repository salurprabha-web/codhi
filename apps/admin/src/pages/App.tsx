import React, { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8787';

export default function App() {
  const [token, setToken] = useState('');
  const [stats, setStats] = useState<any>(null);
  const eventId = '';

  useEffect(() => {
    if (!token || !eventId) return;
    fetch(`${API}/api/analytics/event/${eventId}`, { headers: { authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then(setStats);
  }, [token]);

  return <main>
    <h1>Hi.Events Admin Dashboard</h1>
    <p>Paste JWT:</p>
    <textarea value={token} onChange={(e) => setToken(e.target.value)} />
    <p>Analytics endpoint supports organizer/admin sales totals and attendee count.</p>
    <pre>{JSON.stringify(stats, null, 2)}</pre>
  </main>;
}
