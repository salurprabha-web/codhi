import { Hono } from 'hono';
import { v4 as uuid } from 'uuid';
import { createEventSchema } from '@hievents/shared/src';
import { authRequired } from '@/middleware/auth';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const events = new Hono<{ Bindings: Env }>();

events.get('/public', async (c) => {
  const rs = await c.env.DB.prepare("SELECT id,title,starts_at,ends_at,venue_name,currency FROM events WHERE status='published' ORDER BY starts_at ASC").all();
  return ok(c, rs.results);
});

events.use('*', authRequired);

events.post('/', async (c) => {
  const parsed = createEventSchema.safeParse(await c.req.json());
  if (!parsed.success) return fail(c, parsed.error.message);
  const id = uuid();
  const now = new Date().toISOString();
  const u = parsed.data;
  await c.env.DB.prepare(`INSERT INTO events (id, organization_id, title, description, starts_at, ends_at, venue_name, currency, created_by_user_id, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
   .bind(id, u.organizationId, u.title, u.description ?? null, u.startsAt, u.endsAt, u.venueName, u.currency, c.get('userId'), now, now).run();
  return ok(c, { id }, 201);
});

events.post('/:id/publish', async (c) => {
  const now = new Date().toISOString();
  await c.env.DB.prepare("UPDATE events SET status='published', published_at=?, updated_at=? WHERE id=?").bind(now, now, c.req.param('id')).run();
  return ok(c, { published: true });
});

export default events;
