# Hi.Events Cloudflare-Native Rebuild (Monorepo)

This repository contains a Cloudflare-native monorepo scaffold for rebuilding Hi.Events using Workers, D1, R2, KV, and Queues.

> Note: direct cloning of the upstream GitHub repository from this environment is currently blocked by network policy (HTTP 403 on GitHub tunnel). The implementation here is therefore built as a production-oriented baseline using the required architecture and domain features.

## Structure

- `apps/api` - Hono API Worker
- `apps/web` - Organizer/customer web app
- `apps/admin` - Admin portal
- `apps/checkin` - Check-in scanner app
- `packages/db` - D1 migrations and DB access helpers
- `packages/shared` - shared DTOs, schemas, and constants

## Deploy

- API: `wrangler deploy`
- Frontends: `wrangler pages deploy`
