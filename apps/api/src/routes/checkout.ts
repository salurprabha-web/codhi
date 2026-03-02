import { Hono } from 'hono';
import { createOrderSchema } from '@hievents/shared/src';
import { createPendingOrder } from '@/services/orders';
import { fail, ok } from '@/lib/json';
import { Env } from '@/types';

const checkout = new Hono<{ Bindings: Env }>();

checkout.post('/orders', async (c) => {
  const parsed = createOrderSchema.safeParse(await c.req.json());
  if (!parsed.success) return fail(c, parsed.error.message);
  const order = await createPendingOrder(c.env.DB, parsed.data.eventId, parsed.data.email, parsed.data.lineItems);
  // Stub for Stripe session creation; integrate with Stripe SDK over fetch API in production.
  const checkoutUrl = `https://checkout.stripe.com/pay/${order.orderId}`;
  await c.env.DB.prepare('UPDATE orders SET stripe_checkout_session_id = ? WHERE id = ?').bind(`sess_${order.orderId}`, order.orderId).run();
  return ok(c, { orderId: order.orderId, checkoutUrl }, 201);
});

export default checkout;
