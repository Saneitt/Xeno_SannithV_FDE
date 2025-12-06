# Quick Setup Instructions

## 1. Start Database & Cache (Pick One)

### Option A: Docker (Recommended)
```powershell
# Start PostgreSQL
docker run -d --name xeno-postgres -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:15-alpine

# Start Redis
docker run -d --name xeno-redis -p 6379:6379 redis:7-alpine
```

### Option B: Local Installation
Ensure PostgreSQL and Redis are running on default ports (5432, 6379).

---

## 2. Backend Setup

```powershell
cd backend

# Copy env file
copy .env.example .env

# Edit .env and set:
# DATABASE_URL=postgresql://postgres:dev@localhost:5432/xeno
# REDIS_URL=redis://127.0.0.1:6379
# JWT_SECRET=your_random_secret
# ENCRYPTION_KEY=your_32_byte_key_or_longer

# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma db push

# Seed demo data
npm run seed

# Start server
npm start
```

Backend listens on `http://localhost:4000`

---

## 3. Frontend Setup (New Terminal)

```powershell
cd frontend

# Copy env file
copy .env.example .env

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend available at `http://localhost:3000`

---

## 4. Test the App

### Via Browser
1. Open `http://localhost:3000`
2. Click "Get Started"
3. Enter shop: `test.myshopify.com`
4. Enter token: `demo_token`
5. Click "Install with Dev Token"
6. See dashboard with KPIs

### Via Postman
1. Import `../postman_collection.json`
2. Run `POST /auth/dev-token` endpoint
3. Copy `jwt` and `tenantId` from response
4. Update Postman variables
5. Test other endpoints

### Via curl (Test Webhook)
```powershell
cd backend
node scripts/test-webhook.js
```

Copy the output curl command and run it.

---

## 5. Run Tests

```powershell
cd backend
npm test
```

---

## 6. Troubleshooting

### PostgreSQL Won't Connect
```powershell
# Check connection string
psql "postgresql://postgres:dev@localhost:5432/xeno"

# If fails, verify password and port
```

### Redis Won't Connect
```powershell
# Test connection
redis-cli ping
# Should respond: PONG
```

### Prisma Migration Fails
```powershell
# Reset database (warning: deletes data)
npx prisma migrate reset

# Or manually create database
createdb -U postgres xeno
```

### Webhook Test Fails
- Ensure backend is running (`npm start`)
- Check that webhook secret matches in console output
- Look for "Failed HMAC verification" in backend logs

---

## 7. What to Show Recruiter

1. **Onboarding Flow**
   - Install page (dev-token option)
   - Successful tenant creation
   - JWT generated

2. **Dashboard**
   - KPI cards (customers, orders, revenue)
   - Last sync timestamp

3. **Webhook Verification**
   - Run `test-webhook.js`
   - Send curl command
   - Check dashboard updates or database

4. **Code**
   - HMAC verification in `backend/src/webhook.js`
   - Encryption in `backend/src/db.js`
   - Prisma schema in `backend/prisma/schema.prisma`
   - Worker upsert logic in `backend/src/worker.js`

5. **Tests**
   - Run `npm test` to show HMAC and encryption tests

6. **Documentation**
   - README.md (quickstart)
   - docs/spec.md (architecture)
   - docs/SECURITY.md (security details)
   - docs/DEPLOYMENT.md (production setup)

---

Done! You now have a working multi-tenant Shopify ingestion app.
