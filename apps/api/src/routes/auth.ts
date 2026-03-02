import { Hono } from 'hono';
import { v4 as uuid } from 'uuid';
import { loginSchema } from '@hievents/shared/src';
import { comparePassword, hashPassword, issueJwt } from '@/lib/auth';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const auth = new Hono<{ Bindings: Env }>();

auth.post('/register', async (c) => {
  const body = await c.req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail(c, parsed.error.message);
  const now = new Date().toISOString();
  const userId = uuid();
  try {
    await c.env.DB.prepare('INSERT INTO users (id, email, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(userId, parsed.data.email, hashPassword(parsed.data.password), 'attendee', now, now).run();
  } catch {
    return fail(c, 'Email already exists', 409);
  }
  const token = await issueJwt(c.env.JWT_SECRET, c.env.JWT_ISSUER, userId, 'attendee');
  return ok(c, { token });
});

auth.post('/login', async (c) => {
  const body = await c.req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail(c, parsed.error.message);
  const user = await c.env.DB.prepare('SELECT id, password_hash, role FROM users WHERE email = ?')
    .bind(parsed.data.email).first<{id:string;password_hash:string;role:string}>();
  if (!user || !comparePassword(parsed.data.password, user.password_hash)) return fail(c, 'Invalid credentials', 401);
  const token = await issueJwt(c.env.JWT_SECRET, c.env.JWT_ISSUER, user.id, user.role);
  return ok(c, { token, role: user.role });
});

export default auth;
