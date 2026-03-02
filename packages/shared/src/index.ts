import { z } from 'zod';

export const roleSchema = z.enum(['attendee', 'organizer', 'admin']);
export type Role = z.infer<typeof roleSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const createEventSchema = z.object({
  organizationId: z.string().uuid(),
  title: z.string().min(3),
  description: z.string().optional(),
  startsAt: z.string(),
  endsAt: z.string(),
  venueName: z.string(),
  currency: z.string().length(3)
});

export const createTicketTypeSchema = z.object({
  eventId: z.string().uuid(),
  name: z.string().min(2),
  priceMinor: z.number().int().nonnegative(),
  quantityTotal: z.number().int().positive(),
  quantityPerOrder: z.number().int().positive().default(10)
});

export const createOrderSchema = z.object({
  eventId: z.string().uuid(),
  email: z.string().email(),
  lineItems: z.array(z.object({
    ticketTypeId: z.string().uuid(),
    quantity: z.number().int().positive()
  })).min(1)
});
