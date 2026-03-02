import React, { useState } from 'react';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8787';

export default function App() {
  const [token, setToken] = useState('');
  const [qrPayload, setQrPayload] = useState('');
  const [response, setResponse] = useState('');

  async function scan() {
    const res = await fetch(`${API}/api/checkin/scan`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: JSON.stringify({ qrPayload, gate: 'A1' })
    });
    setResponse(JSON.stringify(await res.json(), null, 2));
  }

  return <main>
    <h1>Check-in Scanner</h1>
    <textarea placeholder='JWT token' value={token} onChange={(e) => setToken(e.target.value)} />
    <input placeholder='QR payload' value={qrPayload} onChange={(e) => setQrPayload(e.target.value)} />
    <button onClick={scan}>Scan</button>
    <pre>{response}</pre>
  </main>;
}
