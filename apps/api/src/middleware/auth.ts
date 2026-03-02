import { createMiddleware } from 'hono/factory';
import { fail } from '@/lib/json';
import { verifyJwt } from '@/lib/auth';
import { Env } from '@/types';

export const authRequired = createMiddleware<{ Bindings: Env }>(async (c, next) => {
  const header = c.req.header('authorization');
  if (!header?.startsWith('Bearer ')) return fail(c, 'Unauthorized', 401);
  try {
    const token = header.replace('Bearer ', '');
    const payload = await verifyJwt(c.env.JWT_SECRET, token);
    c.set('userId', String(payload.sub));
    c.set('role', String(payload.role));
    await next();
  } catch {
    return fail(c, 'Unauthorized', 401);
  }
});
