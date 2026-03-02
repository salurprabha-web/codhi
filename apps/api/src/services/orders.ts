import { v4 as uuid } from 'uuid';

type Line = { ticketTypeId: string; quantity: number };

export async function createPendingOrder(db: D1Database, eventId: string, email: string, lineItems: Line[]) {
  const orderId = uuid();
  const now = new Date().toISOString();
  const eventRow = await db.prepare('SELECT organization_id, currency FROM events WHERE id = ?').bind(eventId).first<{organization_id: string; currency: string}>();
  if (!eventRow) throw new Error('Event not found');

  let subtotal = 0;
  for (const line of lineItems) {
    const tt = await db.prepare('SELECT name, price_minor FROM ticket_types WHERE id = ? AND event_id = ?').bind(line.ticketTypeId, eventId).first<{name:string;price_minor:number}>();
    if (!tt) throw new Error('Ticket type not found');
    subtotal += tt.price_minor * line.quantity;
  }

  await db.prepare(`INSERT INTO orders (id, organization_id, event_id, buyer_email, status, currency, subtotal_minor, fee_minor, tax_minor, total_minor, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'pending', ?, ?, 0, 0, ?, ?, ?)`)
    .bind(orderId, eventRow.organization_id, eventId, email, eventRow.currency, subtotal, subtotal, now, now).run();

  for (const line of lineItems) {
    const tt = await db.prepare('SELECT name, price_minor FROM ticket_types WHERE id = ?').bind(line.ticketTypeId).first<{name:string;price_minor:number}>();
    if (!tt) continue;
    await db.prepare(`INSERT INTO order_items (id, order_id, ticket_type_id, name, quantity, unit_price_minor, line_total_minor, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(uuid(), orderId, line.ticketTypeId, tt.name, line.quantity, tt.price_minor, tt.price_minor * line.quantity, now).run();
  }

  return { orderId, subtotal, currency: eventRow.currency };
}
