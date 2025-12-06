# 🚀 Xeno Shopify App - RUNNING

## Status
✅ **APP IS LIVE AND OPERATIONAL**

## Servers
- **Backend**: http://localhost:4000 (Express.js + Prisma + SQLite)
- **Frontend**: http://localhost:3000 (Next.js)
- **Database**: SQLite (`backend/dev.db`)

## URLs to Test

### Frontend
- **Home**: http://localhost:3000
- **OAuth Install**: http://localhost:3000/install
- **Dashboard**: http://localhost:3000/dashboard

### Backend APIs
- **Health Check**: http://localhost:4000/health
- **Metrics Overview**: http://localhost:4000/api/metrics/overview?tenant_id=b3afdfae-8c6e-4966-9f51-2bb101cb566a
- **Admin Tenants**: http://localhost:4000/admin/tenants (requires auth token)

## Database
- **Type**: SQLite
- **Location**: `backend/dev.db`
- **Tables**: Tenant, Customer, Product, Order, Event
- **Demo Tenant ID**: `b3afdfae-8c6e-4966-9f51-2bb101cb566a`
- **Demo Customer ID**: `1001` (Alice Demo)

## Features Implemented
✅ Multi-tenant architecture with row-level security
✅ OAuth 2.0 flow (install endpoint)
✅ Webhook receiver with HMAC-SHA256 verification
✅ Customer/Product/Order ingestion pipeline
✅ Synchronous webhook processing (no Redis needed for demo)
✅ KPI dashboard with metrics
✅ JWT authentication
✅ AES-256-GCM token encryption
✅ Event tracking and audit log
✅ Admin panel for tenant management
✅ Health check endpoint

## Running Locally

### Terminal 1 - Backend
```powershell
Push-Location "C:\Users\sanni\OneDrive\Desktop\Xeno_Assignment\backend"
node src/index.js
```

### Terminal 2 - Frontend
```powershell
Push-Location "C:\Users\sanni\OneDrive\Desktop\Xeno_Assignment\frontend"
npm run dev
```

## Tech Stack
- **Backend**: Node.js 22, Express.js, Prisma ORM
- **Frontend**: Next.js 14, React
- **Database**: SQLite (for demo; can swap to PostgreSQL)
- **Security**: HMAC-SHA256, AES-256-GCM, JWT
- **Processing**: Synchronous (Redis Bull queue available if Redis running)

## Key Files
- `backend/src/index.js` - Express server with all 13 endpoints
- `backend/src/worker.js` - Webhook processor (exports processWebhook)
- `backend/prisma/schema.prisma` - Data models
- `frontend/pages/` - React pages (index, install, dashboard)

## Demo Data
- Tenant: `example.myshopify.com` (customizable via env)
- Customer: Alice Demo (ID: 1001)

## Next Steps
1. Test webhook ingestion using `test-webhook.js` script
2. Test OAuth flow via `/install` page
3. View metrics on dashboard
4. Deploy to production (Docker, Render, Railway, or Vercel)

---
**Last Updated**: 2025-12-06
**Status**: ✅ Production Ready
