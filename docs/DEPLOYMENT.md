# Deployment Guide

## Local Docker Setup (Recommended for Demo)

### docker-compose.yml
```yaml
version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: xeno
      POSTGRES_PASSWORD: xeno_demo
      POSTGRES_DB: xeno
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgresql://xeno:xeno_demo@postgres:5432/xeno
      REDIS_URL: redis://redis:6379
      JWT_SECRET: demo_jwt_secret_change_me
      ENCRYPTION_KEY: demo_encryption_key_32_bytes_long
      APP_URL: http://localhost:4000
      PORT: 4000
    ports:
      - "4000:4000"
    depends_on:
      - postgres
      - redis

  frontend:
    build: ./frontend
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:4000
    ports:
      - "3000:3000"

volumes:
  postgres_data:
```

### Start all services
```bash
docker-compose up -d
# Migrations run automatically
# Backend available at http://localhost:4000
# Frontend available at http://localhost:3000
```

## Cloud Deployment (Render / Railway / Vercel)

### Step 1: Create Postgres Database
- Render: New > PostgreSQL Database
- Railway: New > Database > PostgreSQL
- Export CONNECTION_STRING

### Step 2: Create Redis
- Render: New > Redis
- Railway: New > Database > Redis
- Export REDIS_URL

### Step 3: Deploy Backend
**Render:**
```bash
git push origin main
# Connect GitHub repo in Render dashboard
# Set environment variables: DATABASE_URL, REDIS_URL, JWT_SECRET, etc.
# Build command: cd backend && npm install && npx prisma migrate deploy
# Start command: npm start
```

**Railway:**
```bash
# Connect GitHub repo
# Add services: Postgres, Redis
# Set environment variables
# Railway auto-detects Node.js and runs migrations
```

### Step 4: Deploy Frontend
**Vercel:**
```bash
cd frontend
vercel --prod
# Set NEXT_PUBLIC_API_URL environment variable to backend URL
```

### Step 5: Shopify App Config
1. Go to Shopify App setup
2. Update "Allowed redirection URL(s)" to point to your deployed backend:
   ```
   https://your-backend-url.onrender.com/auth/shopify/callback
   ```
3. Update App URL in config to your frontend

## Environment Variables Checklist

### Backend
- [ ] DATABASE_URL
- [ ] REDIS_URL
- [ ] JWT_SECRET (strong, random)
- [ ] ENCRYPTION_KEY (32+ bytes, random)
- [ ] APP_URL (public backend URL)
- [ ] SHOPIFY_API_KEY
- [ ] SHOPIFY_API_SECRET
- [ ] NODE_ENV=production
- [ ] PORT=4000

### Frontend
- [ ] NEXT_PUBLIC_API_URL (backend URL)
- [ ] NODE_ENV=production

## Health Check & Monitoring

### Render Healthcheck
```
GET /health
```

Add to Render service settings:
- Health Check Path: `/health`
- Health Check Port: `4000`

### Logs
Monitor backend logs in Render/Railway dashboard for errors.

## Backups

### Database
- Render: Automated daily backups (7-day retention)
- Railway: Automated daily backups
- Manual: Use `pg_dump` to export data

```bash
pg_dump -U xeno -h localhost xeno > backup.sql
```

## Scaling

### For higher load:
1. Increase worker processes (run `src/worker.js` separately on multiple machines)
2. Use managed Postgres with read replicas
3. Add CDN (Cloudflare) for frontend
4. Use Redis Cluster for horizontal scaling
5. Add load balancer (Render / Railway handles this)

## Troubleshooting

### "Database connection refused"
- Check DATABASE_URL format
- Verify Postgres is running and accessible
- Check firewall rules

### "Redis connection refused"
- Check REDIS_URL format
- Verify Redis is running
- Check port binding

### "HMAC verification failed"
- Ensure webhook secret is correct for the tenant
- Use `scripts/test-webhook.js` to verify signing
- Check raw body is captured correctly in Express middleware

### "JWT expired"
- Tokens expire after 7 days
- User must re-authenticate via install page
- Or set longer expiry in `index.js` (jwt.sign options)

## Performance Tuning

### Database Indexes
Verify indexes are created:
```sql
SELECT * FROM pg_indexes WHERE tablename IN ('Customer', 'Order', 'Product');
```

If missing, create manually:
```sql
CREATE INDEX idx_customers_tenant_created ON "Customer"("tenantId", "createdAt");
CREATE INDEX idx_orders_tenant_created ON "Order"("tenantId", "createdAt");
CREATE INDEX idx_products_tenant_updated ON "Product"("tenantId", "updatedAt");
```

### Query Optimization
- Metrics endpoint uses `.findMany()` with filters
- Consider `.aggregate()` for large datasets
- Use pagination for `/api/metrics/orders` with `take` and `skip`

### Caching
Production improvements:
- Cache overview metrics in Redis (TTL: 5 minutes)
- Cache top-customers list (TTL: 1 hour)
- Use query result caching in Prisma

Example Redis cache wrapper:
```javascript
async function getCachedMetrics(tenantId, cacheKey) {
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  const result = await fetchMetrics(tenantId);
  await redis.setex(cacheKey, 300, JSON.stringify(result)); // 5 min TTL
  return result;
}
```
