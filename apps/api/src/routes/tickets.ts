import { Hono } from 'hono';
import { v4 as uuid } from 'uuid';
import { createTicketTypeSchema } from '@hievents/shared/src';
import { authRequired } from '@/middleware/auth';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const tickets = new Hono<{ Bindings: Env }>();
tickets.use('*', authRequired);

tickets.post('/types', async (c) => {
  const parsed = createTicketTypeSchema.safeParse(await c.req.json());
  if (!parsed.success) return fail(c, parsed.error.message);
  const now = new Date().toISOString();
  const t = parsed.data;
  const id = uuid();
  await c.env.DB.prepare(`INSERT INTO ticket_types (id,event_id,name,price_minor,quantity_total,quantity_per_order,created_at,updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(id, t.eventId, t.name, t.priceMinor, t.quantityTotal, t.quantityPerOrder, now, now).run();
  return ok(c, { id }, 201);
});

export default tickets;
