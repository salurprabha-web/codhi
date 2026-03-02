export type Env = {
  DB: D1Database;
  FILES: R2Bucket;
  CACHE: KVNamespace;
  EMAIL_QUEUE: Queue;
  TICKET_QUEUE: Queue;
  JWT_SECRET: string;
  JWT_ISSUER: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
};
