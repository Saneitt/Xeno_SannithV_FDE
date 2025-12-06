# Architecture & Notes

This file summarizes the architecture, assumptions, and the important details for the assignment.

Components
- Backend: Express.js server with endpoints for OAuth/dev-token onboarding, webhook receiver, internal poll, metrics, and admin endpoints.
- Worker: Bull queue worker to process ingestion jobs and upsert into Postgres via Prisma.
- DB: Postgres storing tenants, customers, products, orders, events. Raw JSON is stored in JSONB fields.

Security
- Webhook HMAC verification using tenant-specific webhook secret.
- Tokens encrypted at rest using symmetric AES-256-GCM (demo-level): `ENCRYPTION_KEY` env var.
- Dashboard APIs protected by JWT (`JWT_SECRET`).

Scheduler
- The `/internal/poll` endpoint is a protected internal trigger that enqueues backfill jobs and updates `tenants.lastSyncedAt`.

Idempotency
- Upserts use Shopify numeric IDs as primary keys. Duplicate webhook deliveries should result in updates, not duplicates.

Limitations
- This scaffold does not include a full OAuth flow (you can implement by exchanging code for token and saving token); instead a `dev-token` path is included to bootstrap a demo tenant quickly.
- Worker is started in the same process for convenience; in production run it separately as a long-lived process.
