import { Hono } from 'hono';
import { authRequired } from '@/middleware/auth';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const checkin = new Hono<{ Bindings: Env }>();
checkin.use('*', authRequired);

checkin.post('/scan', async (c) => {
  const { qrPayload, gate } = await c.req.json<{qrPayload:string; gate?:string}>();
  const ticket = await c.env.DB.prepare('SELECT attendee_id,status FROM tickets WHERE qr_payload=?').bind(qrPayload).first<{attendee_id:string;status:string}>();
  if (!ticket || ticket.status !== 'valid') return fail(c, 'Invalid ticket', 404);
  const now = new Date().toISOString();
  await c.env.DB.prepare('UPDATE attendees SET checked_in_at=?, check_in_gate=? WHERE id=?').bind(now, gate ?? null, ticket.attendee_id).run();
  await c.env.DB.prepare("UPDATE tickets SET status='used' WHERE attendee_id=?").bind(ticket.attendee_id).run();
  return ok(c, { checkedInAt: now });
});

export default checkin;
