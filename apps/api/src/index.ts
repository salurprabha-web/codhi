import { Hono } from 'hono';
import auth from '@/routes/auth';
import organizations from '@/routes/organizations';
import events from '@/routes/events';
import tickets from '@/routes/tickets';
import checkout from '@/routes/checkout';
import webhooks from '@/routes/webhooks';
import checkin from '@/routes/checkin';
import uploads from '@/routes/uploads';
import analytics from '@/routes/analytics';
import { Env } from '@/types';

const app = new Hono<{ Bindings: Env }>();

app.route('/api/auth', auth);
app.route('/api/organizations', organizations);
app.route('/api/events', events);
app.route('/api/tickets', tickets);
app.route('/api/checkout', checkout);
app.route('/api/webhooks', webhooks);
app.route('/api/checkin', checkin);
app.route('/api/uploads', uploads);
app.route('/api/analytics', analytics);

app.get('/health', (c) => c.json({ ok: true }));

export default app;
