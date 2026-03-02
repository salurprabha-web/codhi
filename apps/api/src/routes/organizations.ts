import { Hono } from 'hono';
import { v4 as uuid } from 'uuid';
import { authRequired } from '@/middleware/auth';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const orgs = new Hono<{ Bindings: Env }>();
orgs.use('*', authRequired);

orgs.post('/', async (c) => {
  const { name, slug } = await c.req.json<{name:string;slug:string}>();
  if (!name || !slug) return fail(c, 'Missing name or slug');
  const id = uuid();
  const now = new Date().toISOString();
  const userId = c.get('userId') as string;
  await c.env.DB.prepare('INSERT INTO organizations (id, owner_user_id, name, slug, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, userId, name, slug, now, now).run();
  await c.env.DB.prepare('INSERT INTO organization_members (id, organization_id, user_id, role, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(uuid(), id, userId, 'owner', now).run();
  return ok(c, { id, name, slug }, 201);
});

orgs.get('/', async (c) => {
  const userId = c.get('userId') as string;
  const result = await c.env.DB.prepare(`SELECT o.* FROM organizations o
      INNER JOIN organization_members m ON m.organization_id = o.id
      WHERE m.user_id = ?`).bind(userId).all();
  return ok(c, result.results);
});

export default orgs;
