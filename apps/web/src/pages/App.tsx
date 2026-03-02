import React, { useState } from 'react';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8787';

export default function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  async function login() {
    const res = await fetch(`${API}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password })});
    const json = await res.json();
    if (json.ok) setToken(json.data.token);
  }

  return <main>
    <h1>Hi.Events Web</h1>
    <section>
      <h2>Authentication</h2>
      <input placeholder='email' value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder='password' type='password' value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={login}>Login</button>
    </section>
    <section>
      <h2>Event Creation Flow</h2>
      <p>Use /api/organizations and /api/events endpoints with JWT token for organizer workflow.</p>
      <pre>{token}</pre>
    </section>
    <section>
      <h2>Checkout Flow</h2>
      <p>Public events list: GET /api/events/public; create order: POST /api/checkout/orders.</p>
    </section>
  </main>;
}
