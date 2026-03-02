import { Hono } from 'hono';
import { v4 as uuid } from 'uuid';
import { ok } from '@/lib/json';
import { Env } from '@/types';

const webhooks = new Hono<{ Bindings: Env }>();

webhooks.post('/stripe', async (c) => {
  const payload = await c.req.text();
  const now = new Date().toISOString();
  const id = uuid();
  await c.env.DB.prepare('INSERT INTO webhook_events (id, provider, provider_event_id, type, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, 'stripe', id, 'checkout.session.completed', payload, now).run();
  // In production: verify signature and parse event object.
  return ok(c, { received: true });
});

export default webhooks;
