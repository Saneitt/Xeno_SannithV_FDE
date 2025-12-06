# 🧪 Xeno App - Testing Guide

## Quick Start Tests

### 1. Health Check ✅
```bash
curl http://localhost:4000/health
# Expected: {"ok":true}
```

### 2. Test Webhook Ingestion
Using the provided test script to generate and send webhooks with proper HMAC:

```bash
cd backend
node scripts/test-webhook.js
# This generates a valid webhook with HMAC and sends it to http://localhost:4000/webhook
```

### 3. View Metrics
Get overview metrics for the demo tenant:

```bash
curl "http://localhost:4000/api/metrics/overview?tenant_id=b3afdfae-8c6e-4966-9f51-2bb101cb566a"
# Expected: 
# {
#   "total_customers": 1,
#   "total_orders": 0,
#   "total_revenue": 0,
#   "last_synced": "2025-12-06T..."
# }
```

## Complete Flow Test

### Step 1: Start Servers
Both servers should already be running:
- Backend: http://localhost:4000
- Frontend: http://localhost:3000

### Step 2: Open Frontend
Navigate to: http://localhost:3000

You should see:
- Home page with app title and install link
- "Install to Shopify" button

### Step 3: Test Install Page
Go to: http://localhost:3000/install

This page demonstrates the OAuth flow (in demo mode, no actual redirect to Shopify).

### Step 4: Test Webhook Processing
Run the webhook test script:

```bash
cd backend
node scripts/test-webhook.js
```

This will:
1. Generate a valid HMAC signature
2. Send a webhook payload to the webhook endpoint
3. Process it synchronously (no Redis needed)
4. Create an Event record in the database

### Step 5: Check Metrics Updated
After sending a webhook, check metrics:

```bash
curl "http://localhost:4000/api/metrics/overview?tenant_id=b3afdfae-8c6e-4966-9f51-2bb101cb566a"
```

Expected metrics should update if webhooks were processed.

### Step 6: View Dashboard
Navigate to: http://localhost:3000/dashboard

This page displays:
- Total Customers
- Total Orders
- Total Revenue
- Last Synced Time

---

## Manual API Testing

### Get All Tenants (Protected Endpoint)
```bash
curl http://localhost:4000/admin/tenants \
  -H "Authorization: Bearer dev_jwt_secret_change_me_in_production"
```

### Get Customer Details
```bash
curl "http://localhost:4000/api/customers/1001?tenant_id=b3afdfae-8c6e-4966-9f51-2bb101cb566a" \
  -H "Authorization: Bearer dev_jwt_secret_change_me_in_production"
```

### Trigger Manual Poll
```bash
curl -X POST "http://localhost:4000/internal/poll?tenant_id=b3afdfae-8c6e-4966-9f51-2bb101cb566a" \
  -H "Content-Type: application/json"
```

---

## Database Inspection

### View Data with SQLite CLI
```bash
# From backend directory
sqlite3 dev.db
# Then: SELECT * FROM "Tenant";
# Or: SELECT * FROM "Customer";
# Or: SELECT * FROM "Event";
```

### Using Prisma Studio
```bash
cd backend
npx prisma studio
# Opens GUI at http://localhost:5555
```

---

## Troubleshooting

### Backend Not Starting?
```bash
# Check if port 4000 is in use
netstat -ano | findstr :4000

# Try different port
PORT=4001 node src/index.js
```

### Frontend Not Starting?
```bash
# Check if port 3000 is in use
netstat -ano | findstr :3000

# Delete node_modules and reinstall
cd frontend
rm -r node_modules
npm install
npm run dev
```

### Webhook Not Processing?
Check that:
1. Backend is running (`http://localhost:4000/health` returns `{"ok":true}`)
2. Database exists (`backend/dev.db`)
3. Webhook script exists (`backend/scripts/test-webhook.js`)

Run webhook test with verbose output:
```bash
cd backend
node scripts/test-webhook.js 2>&1
```

### Port Already in Use?
List all processes on ports:
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :4000
# Kill process: taskkill /PID <PID> /F
```

---

## Success Indicators

✅ Health check returns `{"ok":true}`
✅ Webhook test script completes without errors
✅ Metrics endpoint returns data
✅ Frontend pages load without errors
✅ Database contains seeded tenant and customer
✅ Events table grows after webhook ingestion

---

## Next: Production Deployment

When ready to deploy:

1. **Swap to PostgreSQL** (for production)
   - Update `backend/.env`: `DATABASE_URL=postgresql://...`
   - Update `backend/prisma/schema.prisma`: provider = "postgresql"

2. **Enable Redis** (for production queue processing)
   - Start Redis server
   - Update `backend/.env`: `REDIS_URL=redis://...`

3. **Deploy Backend** (Docker/Railway/Render)
   - See `docs/DEPLOYMENT.md`

4. **Deploy Frontend** (Vercel)
   - Connect repo to Vercel
   - Update `NEXT_PUBLIC_API_URL` to production backend

---

**Status**: ✅ All systems operational
**Last Updated**: 2025-12-06
