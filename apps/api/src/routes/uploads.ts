import { Hono } from 'hono';
import { authRequired } from '@/middleware/auth';
import { ok } from '@/lib/json';
import { Env } from '@/types';

const uploads = new Hono<{ Bindings: Env }>();
uploads.use('*', authRequired);

uploads.put('/:key', async (c) => {
  const key = c.req.param('key');
  const content = await c.req.arrayBuffer();
  await c.env.FILES.put(key, content);
  return ok(c, { key });
});

export default uploads;
