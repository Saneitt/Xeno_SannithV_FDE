# API Reference

## Base URL
```
http://localhost:4000
```

## Authentication
Protected endpoints require JWT in `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

Get JWT token from `/auth/dev-token` or `/auth/shopify/callback`.

---

## Onboarding & Auth

### POST /auth/dev-token
Quick demo onboarding with dev token (no OAuth required).

**Request:**
```json
{
  "shop": "test.myshopify.com",
  "access_token": "shpat_your_token"
}
```

**Response:**
```json
{
  "ok": true,
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Status Codes:**
- 200: Success
- 400: Missing required fields
- 500: Database error

---

### GET /auth/shopify/install?shop=SHOP
Redirect to Shopify OAuth authorization page.

**Parameters:**
- `shop` (required): Shop domain (e.g., `test.myshopify.com`)

**Response:** 302 redirect to Shopify OAuth endpoint

---

### GET /auth/shopify/callback?code=CODE&shop=SHOP
OAuth callback endpoint (handled by Shopify).

**Parameters:**
- `code` (required): Authorization code from Shopify
- `shop` (required): Shop domain

**Response:** 302 redirect to `/dashboard?jwt=TOKEN&tenantId=ID`

---

## Webhooks

### POST /webhooks/shopify
Receive and verify Shopify webhooks.

**Headers (Required):**
- `Content-Type: application/json`
- `X-Shopify-Hmac-Sha256`: HMAC signature
- `X-Shopify-Shop-Domain`: Shop domain
- `X-Shopify-Topic`: Topic (e.g., `customers/create`)

**Body:**
Raw JSON payload from Shopify (e.g., customer, order, product object)

**Response:**
```json
{ "ok": true }
```

**Status Codes:**
- 200: Accepted (processing async)
- 400: Missing headers
- 401: HMAC verification failed
- 404: Tenant not found

**Example:**
```bash
curl -X POST http://localhost:4000/webhooks/shopify \
  -H "Content-Type: application/json" \
  -H "X-Shopify-Hmac-Sha256: $(openssl dgst -sha256 -hmac 'secret' -binary | base64)" \
  -H "X-Shopify-Shop-Domain: test.myshopify.com" \
  -H "X-Shopify-Topic: customers/create" \
  -d '{"id":123,"email":"test@example.com"}'
```

---

## Metrics Endpoints (Protected)

### GET /api/metrics/overview
Get KPI overview: customers, orders, revenue.

**Query Parameters:**
- `tenant_id` (required): Tenant UUID

**Headers:**
- `Authorization: Bearer <jwt_token>` (required)

**Response:**
```json
{
  "total_customers": 42,
  "total_orders": 156,
  "total_revenue": 12345.67,
  "last_synced_at": "2025-12-06T10:30:00.000Z"
}
```

**Status Codes:**
- 200: Success
- 401: Missing or invalid JWT
- 400: Missing tenant_id

---

### GET /api/metrics/orders?tenant_id=ID&start=YYYY-MM-DD&end=YYYY-MM-DD
Get orders aggregated by day (revenue and count).

**Query Parameters:**
- `tenant_id` (required): Tenant UUID
- `start` (optional): Start date (YYYY-MM-DD), default 30 days ago
- `end` (optional): End date (YYYY-MM-DD), default today

**Headers:**
- `Authorization: Bearer <jwt_token>` (required)

**Response:**
```json
[
  {
    "date": "2025-12-06T00:00:00.000Z",
    "orders": 5,
    "revenue": 500.00
  },
  {
    "date": "2025-12-05T00:00:00.000Z",
    "orders": 3,
    "revenue": 300.00
  }
]
```

**Status Codes:**
- 200: Success
- 401: Missing or invalid JWT
- 400: Invalid date format

---

### GET /api/metrics/top-customers?tenant_id=ID
Get top 10 customers by total spend.

**Query Parameters:**
- `tenant_id` (required): Tenant UUID

**Headers:**
- `Authorization: Bearer <jwt_token>` (required)

**Response:**
```json
[
  {
    "id": 123456789,
    "email": "alice@example.com",
    "firstName": "Alice",
    "lastName": "Smith",
    "total_spent": 5000.00
  },
  {
    "id": 987654321,
    "email": "bob@example.com",
    "firstName": "Bob",
    "lastName": "Jones",
    "total_spent": 3500.00
  }
]
```

**Status Codes:**
- 200: Success
- 401: Missing or invalid JWT
- 400: Missing tenant_id

---

## Customer Detail

### GET /api/customers/:customerId?tenant_id=ID
Get customer details and their orders.

**Path Parameters:**
- `customerId` (required): Shopify customer ID (numeric)

**Query Parameters:**
- `tenant_id` (required): Tenant UUID

**Headers:**
- `Authorization: Bearer <jwt_token>` (required)

**Response:**
```json
{
  "id": 123456789,
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "alice@example.com",
  "firstName": "Alice",
  "lastName": "Smith",
  "createdAt": "2025-12-01T10:00:00.000Z",
  "updatedAt": "2025-12-06T10:00:00.000Z",
  "raw": { /* full Shopify customer object */ },
  "orders": [
    {
      "id": 987654321,
      "totalPrice": 500.00,
      "status": "paid",
      "currency": "USD",
      "createdAt": "2025-12-06T10:00:00.000Z"
    }
  ]
}
```

**Status Codes:**
- 200: Success
- 401: Missing or invalid JWT
- 404: Customer not found (or not owned by tenant)
- 400: Missing tenant_id

---

## Admin Endpoints (Protected)

### GET /admin/tenants
List all tenants (admin only).

**Headers:**
- `Authorization: Bearer <jwt_token>` (required)

**Response:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "shopifyShop": "test.myshopify.com",
    "lastSyncedAt": "2025-12-06T10:30:00.000Z",
    "createdAt": "2025-12-01T10:00:00.000Z"
  },
  {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "shopifyShop": "other.myshopify.com",
    "lastSyncedAt": null,
    "createdAt": "2025-12-02T10:00:00.000Z"
  }
]
```

**Status Codes:**
- 200: Success
- 401: Missing or invalid JWT

---

### POST /internal/poll?tenant_id=ID
Trigger manual sync/backfill for a tenant (internal only).

**Query Parameters:**
- `tenant_id` (required): Tenant UUID

**Response:**
```json
{
  "ok": true,
  "queued": 3
}
```

**Status Codes:**
- 200: Sync queued
- 400: Missing tenant_id
- 404: Tenant not found

---

## Health & Status

### GET /health
Check backend health (DB connectivity).

**Response:**
```json
{
  "ok": true
}
```

**Status Codes:**
- 200: Healthy
- 500: Database error

---

## Error Responses

All errors follow this format:
```json
{
  "error": "Error message explaining what went wrong"
}
```

Common errors:
- `401`: Missing or invalid JWT token
- `400`: Missing required query/body parameters
- `404`: Resource not found
- `500`: Server error (check logs)

---

## Rate Limiting

Currently not implemented. Production should add rate limiting:
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

---

## Testing with curl

### Generate Test HMAC
```bash
cd backend
node scripts/test-webhook.js
```

### Send Authenticated Request
```bash
curl -X GET http://localhost:4000/api/metrics/overview \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -G --data-urlencode "tenant_id=550e8400-e29b-41d4-a716-446655440000"
```

---

## Postman Collection

Import `postman_collection.json` for pre-built requests with:
- Auto HMAC generation
- JWT token storage
- Tenant ID storage
- Example payloads

Variables to set:
- `jwt_token`: From `/auth/dev-token` response
- `tenant_id`: From `/auth/dev-token` response
- `hmac`: From `test-webhook.js` script
