This project ingests Shopify Customers, Orders and Products for multiple stores (tenants). It uses OAuth (or dev token) + secure webhook verification to ingest data near real-time, has a scheduler fallback for backfill, and stores both normalized fields and raw JSON in Postgres. The dashboard shows core KPIs (customers, orders, revenue) and drilldowns. The code includes clear tests and a demo script. See `docs/spec.md` for architecture and decisions.

## Quick Start

### Prerequisites
- Node.js >= 14
- PostgreSQL >= 12
- Redis >= 6
- Shopify dev store (optional, for OAuth demo)

### Setup Backend

1. **Copy env file and configure:**
```powershell
cp backend\.env.example backend\.env
# Edit backend/.env with your DATABASE_URL, ENCRYPTION_KEY, JWT_SECRET, etc.
```

2. **Install dependencies:**
```powershell
cd backend
npm install
```

3. **Generate Prisma client and run migrations:**
```powershell
npx prisma generate
# Run migrations (requires Postgres):
# npx prisma migrate dev --name init
# Or if you already have the schema, use:
# npx prisma db push
```

4. **Seed demo data:**
```powershell
npm run seed
```

5. **Start backend:**
```powershell
npm start
# Server listens on http://localhost:4000
# Worker processes jobs in background
```

### Setup Frontend

1. **Install dependencies:**
```powershell
cd frontend
npm install
```

2. **Start dev server:**
```powershell
npm run dev
# Frontend available at http://localhost:3000
```

3. **Go to installation:**
Visit http://localhost:3000/install to set up a dev tenant.

## Testing

### Run unit tests
```powershell
cd backend
npm test
```

### Generate webhook HMAC test
```powershell
node scripts/test-webhook.js
```

This outputs a curl command you can use to test webhook verification.

### Postman Collection
Import `postman_collection.json` into Postman and set the variables:
- `jwt_token`: JWT from dev-token onboarding or OAuth
- `tenant_id`: Tenant UUID from the response
- `hmac`: Generated HMAC from test-webhook.js script

## Dev Token Onboarding (Quick Demo)

Use the dev-token endpoint to quickly set up a tenant without OAuth:

```bash
curl -X POST http://localhost:4000/auth/dev-token \
  -H "Content-Type: application/json" \
  -d '{
    "shop": "test.myshopify.com",
    "access_token": "shpat_your_token"
  }'
```

Response includes `jwt` and `tenantId` to use in dashboard.

## Webhook Test Example

The `test-webhook.js` script generates a properly signed webhook. Example:

```bash
WEBHOOK_SECRET=dev_webhook_secret_demo node scripts/test-webhook.js
```

Outputs the curl command to send a signed webhook to `POST /webhooks/shopify`.

## API Endpoints

### Onboarding
- `POST /auth/dev-token` — Dev token setup (quick demo)
- `GET /auth/shopify/install?shop=SHOP` — OAuth install redirect
- `GET /auth/shopify/callback?code=CODE&shop=SHOP` — OAuth callback

### Webhooks
- `POST /webhooks/shopify` — Webhook receiver (HMAC verified)

### Metrics (JWT protected)
- `GET /api/metrics/overview?tenant_id=TENANT_ID` — KPIs (customers, orders, revenue)
- `GET /api/metrics/orders?tenant_id=TENANT_ID&start=YYYY-MM-DD&end=YYYY-MM-DD` — Orders by date
- `GET /api/metrics/top-customers?tenant_id=TENANT_ID` — Top customers by spend
- `GET /api/customers/:customerId?tenant_id=TENANT_ID` — Customer detail + orders

### Admin (JWT protected)
- `GET /admin/tenants` — List all tenants
- `POST /internal/poll?tenant_id=TENANT_ID` — Trigger backfill sync

### Health
- `GET /health` — DB connectivity check

## Environment Variables

```
DATABASE_URL=postgresql://user:pass@localhost:5432/xeno
JWT_SECRET=your_jwt_secret_here
ENCRYPTION_KEY=your_32_byte_encryption_key
REDIS_URL=redis://127.0.0.1:6379
APP_URL=http://localhost:4000
PORT=4000
SHOPIFY_API_KEY=your_shopify_api_key
SHOPIFY_API_SECRET=your_shopify_api_secret
```

## SQL Verification Queries

Verify data ingestion with these queries (run in `psql` or Prisma Studio):

```sql
-- Total KPIs for a tenant
SELECT
  (SELECT COUNT(*) FROM "Customer" WHERE "tenantId" = 'TENANT_UUID') AS total_customers,
  (SELECT COUNT(*) FROM "Order" WHERE "tenantId" = 'TENANT_UUID') AS total_orders,
  (SELECT COALESCE(SUM("totalPrice"), 0) FROM "Order" WHERE "tenantId" = 'TENANT_UUID') AS total_revenue;

-- Orders by day
SELECT date_trunc('day', "createdAt") AS day, COUNT(*) AS orders, SUM("totalPrice") AS revenue
FROM "Order"
WHERE "tenantId" = 'TENANT_UUID'
GROUP BY day
ORDER BY day DESC;
```

## Known Limitations & Next Steps

- OAuth token exchange not fully implemented (stub for demo; implement real token swap in `/auth/shopify/callback`)
- Worker runs in same process (for production, run separately as microservice)
- No rate limiting or request throttling on webhook endpoint
- No dead-letter queue or persistent retry mechanism (production: add Bull dead-letter queue)
- Frontend dashboard is minimal (production: add Recharts for charts, better UI)
- No websocket support for real-time KPI updates (optional: add Socket.io)

## Project Structure

```
backend/
  src/
    index.js      - Express server + endpoints
    worker.js     - Bull queue worker for ingestion jobs
    db.js         - Prisma client + encryption
    webhook.js    - HMAC verification helper
  prisma/
    schema.prisma - Prisma schema
    migrations/   - Database migrations
  scripts/
    seed.js       - Seed demo data
    test-webhook.js - Webhook HMAC generator
  __tests__/
    webhook.test.js - HMAC verification tests
    encryption.test.js - Encryption/decryption tests

frontend/
  pages/
    index.js      - Home page
    install.js    - Onboarding (dev token + OAuth)
    dashboard.js  - KPI dashboard
  
postman_collection.json - API test collection
docs/
  spec.md - Architecture & design notes

