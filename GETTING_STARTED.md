# 🚀 Getting Started - Live Demo

## Prerequisites Check

✅ Node.js installed
✅ npm installed
✅ Backend dependencies installed
✅ Frontend dependencies installed
✅ Environment files created

## What You Need to Run the App

You'll need **4 terminal windows**:

1. **Terminal 1**: PostgreSQL database
2. **Terminal 2**: Redis cache
3. **Terminal 3**: Backend server (http://localhost:4000)
4. **Terminal 4**: Frontend server (http://localhost:3000)

OR use Docker (if available on your system):

```bash
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:15-alpine
docker run -d -p 6379:6379 redis:7-alpine
```

## Option 1: Using Docker (Recommended)

### Terminal 1 & 2: Start Infrastructure

```powershell
# Start PostgreSQL
docker run -d --name xeno-postgres -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:15-alpine

# Start Redis
docker run -d --name xeno-redis -p 6379:6379 redis:7-alpine
```

Check they're running:
```powershell
docker ps
```

You should see both containers running.

## Option 2: Using Local Postgres & Redis

Make sure PostgreSQL and Redis are installed and running on default ports:
- PostgreSQL: localhost:5432
- Redis: localhost:6379

## Starting the Application

### Terminal 3: Setup and Start Backend

```powershell
cd backend

# Generate Prisma client
npx prisma generate

# Create database and run migrations
npx prisma db push

# Seed demo data
npm run seed

# Start backend server
npm start
```

**Expected output:**
```
> node src/index.js
Backend listening on http://localhost:4000
Worker started, listening to ingestion queue
```

### Terminal 4: Start Frontend

```powershell
cd frontend

# Start Next.js dev server
npm run dev
```

**Expected output:**
```
  ▲ Next.js 14.0.0
  - Local:        http://localhost:3000
```

## Access the Application

1. **Home Page**: http://localhost:3000
2. **Install/Onboard**: http://localhost:3000/install
3. **Dashboard**: http://localhost:3000/dashboard

## Demo Walkthrough

### Step 1: Onboard (3 minutes)

1. Go to http://localhost:3000/install
2. Enter Shop Domain: `test.myshopify.com`
3. Enter Access Token: `demo_token_anything_works`
4. Click "Install with Dev Token"
5. You'll be redirected to the dashboard

**Result**: Tenant created, JWT issued, redirected to dashboard

### Step 2: Verify Data (1 minute)

Dashboard shows:
- Total Customers: 1 (seed demo)
- Total Orders: 0
- Total Revenue: $0.00
- Last synced: (current timestamp)

### Step 3: Test Webhook (2 minutes)

Terminal 5: Test webhook ingestion

```powershell
cd backend
node scripts/test-webhook.js
```

This outputs a curl command. Copy and run it (or paste in PowerShell):

**Result**: 
- Webhook received and verified
- Job queued to worker
- Customer created/updated in database
- Dashboard refreshes to show updated count

### Step 4: Verify API (1 minute)

Test an API endpoint:

```powershell
# Get metrics (replace with actual JWT and tenant_id from dashboard URL)
curl -X GET http://localhost:4000/api/metrics/overview `
  -H "Authorization: Bearer YOUR_JWT_HERE" `
  -H "Content-Type: application/json" `
  -G --data-urlencode "tenant_id=YOUR_TENANT_ID"
```

**Response:**
```json
{
  "total_customers": 1,
  "total_orders": 0,
  "total_revenue": 0,
  "last_synced_at": "2025-12-06T10:30:00.000Z"
}
```

## Troubleshooting

### "Cannot connect to database"
- Verify PostgreSQL is running on port 5432
- Check DATABASE_URL in backend/.env
- Run: `psql -U postgres -h localhost -d xeno`

### "Cannot connect to Redis"
- Verify Redis is running on port 6379
- Check REDIS_URL in backend/.env
- Run: `redis-cli ping` (should return PONG)

### "Prisma db push failed"
- Database might already exist
- Try: `npx prisma migrate reset` (warning: deletes data)

### "Cannot find module"
- Run `npm install` in backend or frontend directory
- Clear node_modules and reinstall if needed

### "Port already in use"
- Backend (4000): `netstat -ano | findstr :4000`
- Frontend (3000): `netstat -ano | findstr :3000`
- Kill process or use different port

## What to Show/Demo

1. **Installation Flow** (30s)
   - Visit install page
   - Enter credentials
   - See redirect to dashboard

2. **Dashboard KPIs** (30s)
   - Show cards with metrics
   - Highlight last sync time

3. **Webhook Verification** (1m)
   - Run test-webhook.js
   - Show curl command
   - Check webhook received in backend logs

4. **Data Verification** (1m)
   - Query dashboard
   - Show updated KPIs
   - Display webhook payload in logs

5. **Code Review** (2m)
   - Show webhook.js (HMAC verification)
   - Show db.js (encryption)
   - Show index.js (endpoints)

## Files You'll Edit

- `backend/.env` — Database and Redis URLs
- `frontend/.env` — API URL

Both are pre-created, just verify they match your setup.

## Next Steps After Running

1. ✅ Verify all 4 services running (Postgres, Redis, Backend, Frontend)
2. ✅ Install and see dashboard
3. ✅ Send a webhook and watch it process
4. ✅ Check database has new records
5. ✅ Run tests: `cd backend && npm test`
6. ✅ Review code for security features
7. ✅ Try different endpoints in Postman

## Command Summary

```powershell
# Terminal 1: Database (Docker)
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:15-alpine

# Terminal 2: Redis (Docker)
docker run -d -p 6379:6379 redis:7-alpine

# Terminal 3: Backend
cd backend
npx prisma generate
npx prisma db push
npm run seed
npm start

# Terminal 4: Frontend
cd frontend
npm run dev

# Terminal 5: Test webhook
cd backend
node scripts/test-webhook.js

# Terminal 5: Run tests
cd backend
npm test
```

## Important Environment Variables

**backend/.env** — Already created, verify:
```
DATABASE_URL=postgresql://postgres:dev@localhost:5432/xeno
REDIS_URL=redis://127.0.0.1:6379
JWT_SECRET=dev_jwt_secret_change_me_in_production
ENCRYPTION_KEY=dev_encryption_key_32_bytes_minimum_
```

**frontend/.env** — Already created:
```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Status Check

Before running, verify everything is set up:

```powershell
# Check Node version
node --version

# Check npm version
npm --version

# Check backend is ready
cd backend
ls -la src/index.js  # Should exist
ls -la node_modules  # Should have packages

# Check frontend is ready
cd frontend
ls -la pages/index.js  # Should exist
ls -la node_modules    # Should have packages
```

---

**Ready? Start with Terminal 1 (Database) and follow the steps above!**

Enjoy the demo! 🚀
