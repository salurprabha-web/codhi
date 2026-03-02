import { Hono } from 'hono';
import { authRequired } from '@/middleware/auth';
import { ok } from '@/lib/json';
import { Env } from '@/types';

const analytics = new Hono<{ Bindings: Env }>();
analytics.use('*', authRequired);

analytics.get('/event/:eventId', async (c) => {
  const eventId = c.req.param('eventId');
  const sales = await c.env.DB.prepare("SELECT COUNT(*) as orders, COALESCE(SUM(total_minor),0) as revenue FROM orders WHERE event_id=? AND status='paid'")
    .bind(eventId).first();
  const attendees = await c.env.DB.prepare('SELECT COUNT(*) as attendees FROM attendees WHERE event_id=?').bind(eventId).first();
  return ok(c, { sales, attendees });
});

export default analytics;
