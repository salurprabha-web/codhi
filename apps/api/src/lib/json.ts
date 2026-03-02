import { Context } from 'hono';

export const ok = (c: Context, data: unknown, status = 200) => c.json({ ok: true, data }, status);
export const fail = (c: Context, message: string, status = 400) => c.json({ ok: false, error: message }, status);
