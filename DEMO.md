# Implementation Summary & Demo Instructions

## What's Included

### Backend (Node.js + Express)
✅ Webhook receiver with HMAC verification
✅ Dev-token and OAuth onboarding flows
✅ Bull queue worker for background job processing
✅ Metrics API endpoints (overview, orders-by-date, top-customers)
✅ Admin endpoints (tenant list, manual sync trigger)
✅ Encryption at rest for access tokens
✅ JWT authentication for protected endpoints
✅ Prisma ORM with migrations
✅ Unit tests for HMAC and encryption
✅ Health check endpoint

### Frontend (Next.js)
✅ Onboarding page (dev-token + OAuth options)
✅ Dashboard with KPI cards
✅ Home page with quick links

### Documentation
✅ Architecture notes (`docs/spec.md`)
✅ Security checklist (`docs/SECURITY.md`)
✅ Deployment guide (`docs/DEPLOYMENT.md`)
✅ Comprehensive README with quickstart

### Testing & Demo Tools
✅ Unit tests (webhook, encryption)
✅ Postman collection for API testing
✅ Webhook HMAC generator script (`scripts/test-webhook.js`)
✅ Seed script for demo data
✅ Prisma migrations

## Getting Started (5 min demo)

### Prerequisites
- Node.js 14+
- PostgreSQL 12+
- Redis 6+

### Quick Start

1. **Terminal 1: Start PostgreSQL & Redis**
   ```powershell
   # If using Docker:
   docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:15-alpine
   docker run -d -p 6379:6379 redis:7-alpine
   
   # Or use your local Postgres/Redis installation
   ```

2. **Terminal 2: Backend Setup & Run**
   ```powershell
   cd backend
   copy .env.example .env
   
   # Edit .env: set DATABASE_URL, REDIS_URL
   # Example DATABASE_URL: postgresql://postgres:dev@localhost:5432/xeno
   
   npm install
   npx prisma generate
   npx prisma db push  # or: npx prisma migrate dev --name init
   npm run seed
   npm start
   ```

   Backend runs on `http://localhost:4000`

3. **Terminal 3: Frontend Setup & Run**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Frontend runs on `http://localhost:3000`

4. **Demo: Set up a tenant**
   - Go to `http://localhost:3000/install`
   - Enter shop: `demo.myshopify.com`
   - Enter token: `any_token_here` (for dev demo)
   - Click "Install with Dev Token"
   - Redirected to dashboard showing KPIs

5. **Test webhook ingestion**
   ```powershell
   cd backend
   node scripts/test-webhook.js
   ```
   
   This prints a curl command. Copy and run it to send a signed webhook.
   Backend will process and store the customer record.

6. **Check data**
   - Dashboard refreshes to show updated customer count
   - Use Postman (import `postman_collection.json`) to test other endpoints

## Key API Examples

### Onboarding (Dev Token)
```bash
curl -X POST http://localhost:4000/auth/dev-token \
  -H "Content-Type: application/json" \
  -d '{"shop":"demo.myshopify.com","access_token":"test_token"}'

# Response:
# {"ok":true,"tenantId":"uuid-here","jwt":"token-here"}
```

### Send Webhook (with HMAC)
```bash
PAYLOAD='{"id":123,"email":"test@example.com",...}'
HMAC=$(node -e "const crypto=require('crypto');console.log(crypto.createHmac('sha256','secret').update('${PAYLOAD}','utf8').digest('base64'))")

curl -X POST http://localhost:4000/webhooks/shopify \
  -H "Content-Type: application/json" \
  -H "X-Shopify-Hmac-Sha256: $HMAC" \
  -H "X-Shopify-Shop-Domain: demo.myshopify.com" \
  -H "X-Shopify-Topic: customers/create" \
  -d "$PAYLOAD"
```

### Get KPIs (Protected)
```bash
curl -X GET http://localhost:4000/api/metrics/overview \
  -H "Authorization: Bearer <jwt_token>" \
  -G --data-urlencode "tenant_id=<tenant_id>"
```

## Project Files Overview

```
Xeno_Assignment/
├── backend/
│   ├── src/
│   │   ├── index.js           # Main Express server + endpoints
│   │   ├── worker.js          # Bull queue worker
│   │   ├── db.js              # Prisma + encryption helpers
│   │   └── webhook.js         # HMAC verification
│   ├── prisma/
│   │   ├── schema.prisma      # Data model
│   │   └── migrations/        # Database migrations
│   ├── scripts/
│   │   ├── seed.js            # Demo data seed
│   │   └── test-webhook.js    # HMAC test generator
│   ├── __tests__/
│   │   ├── webhook.test.js    # HMAC tests
│   │   └── encryption.test.js # Encryption tests
│   ├── package.json
│   ├── jest.config.js
│   └── .env.example
│
├── frontend/
│   ├── pages/
│   │   ├── index.js           # Home page
│   │   ├── install.js         # Onboarding
│   │   └── dashboard.js       # KPI dashboard
│   ├── package.json
│   ├── next.config.js
│   └── tsconfig.json
│
├── docs/
│   ├── spec.md                # Architecture & design
│   ├── SECURITY.md            # Security checklist
│   └── DEPLOYMENT.md          # Deploy instructions
│
├── postman_collection.json    # API test collection
├── .gitignore
└── README.md                  # This quickstart
```

## Testing

### Unit Tests
```powershell
cd backend
npm test
```

Expected output:
```
✓ Webhook verification: should verify valid HMAC
✓ Webhook verification: should reject invalid HMAC
✓ Webhook verification: should reject tampered payload
✓ Encryption: should encrypt and decrypt tokens
✓ Encryption: should produce different ciphertext for same plaintext
```

### Manual Testing with Postman
1. Import `postman_collection.json`
2. Set variables:
   - `jwt_token`: Get from dev-token response
   - `tenant_id`: Get from dev-token response
   - `hmac`: Generate with `test-webhook.js`
3. Test each endpoint

## Verification Checklist (For Recruiter)

- [ ] Backend starts: `npm start` from `backend/`
- [ ] Frontend starts: `npm run dev` from `frontend/`
- [ ] Database migrations run: `npx prisma db push`
- [ ] Seed data created: `npm run seed`
- [ ] Can onboard tenant via dev-token flow
- [ ] Dashboard shows KPIs (customers, orders, revenue)
- [ ] Webhook endpoint accepts signed webhooks
- [ ] JWT-protected endpoints require token
- [ ] Tests pass: `npm test`
- [ ] Postman collection works (with populated variables)
- [ ] HMAC verification test works

## Security Notes

- ✅ Webhooks HMAC-verified (timing-safe comparison)
- ✅ Tokens encrypted at rest (AES-256-GCM)
- ✅ Dashboard JWT-protected
- ✅ Row-level tenant scoping in all queries
- ✅ Raw Shopify payloads stored in JSONB for audit

See `docs/SECURITY.md` for details and production recommendations.

## Known Limitations (For Interview Discussion)

1. OAuth code exchange stub (TODO: implement full OAuth token swap)
2. Worker runs in same process (production: run separately)
3. No rate limiting (production: add express-rate-limit)
4. No dead-letter queue for failed jobs (production: add to Bull config)
5. Frontend dashboard is minimal (production: add Recharts for charts)
6. Demo uses symmetric encryption (production: use AWS KMS)

## Production Next Steps

1. Implement full OAuth token exchange
2. Separate worker into microservice (use `pm2` or Kubernetes)
3. Add request rate limiting
4. Setup persistent retry queue with dead-letter handling
5. Build out frontend dashboard with charts
6. Add Sentry for error tracking
7. Add structured logging (Winston or Pino)
8. Implement caching layer (Redis for metrics)
9. Add API request signing for internal endpoints
10. Setup monitoring & alerts

## Support

- Check logs: `npm start` outputs to console
- Database issues: Verify DATABASE_URL, test with `psql`
- Redis issues: Verify REDIS_URL, test with `redis-cli`
- JWT issues: Verify JWT_SECRET is set and same for all instances
- Webhook issues: Use `scripts/test-webhook.js` to verify signing

## Contact & Questions

For questions or issues during the demo, check:
1. README.md (this file)
2. docs/spec.md (architecture)
3. docs/SECURITY.md (security details)
4. docs/DEPLOYMENT.md (production setup)
5. Backend error logs (console output)
6. Postman collection (API examples)
