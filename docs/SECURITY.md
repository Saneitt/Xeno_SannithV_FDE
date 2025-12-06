# Security Checklist & Implementation Notes

## Implemented ✅

### Webhook Security
- [x] HMAC-SHA256 verification on all incoming webhooks (`src/webhook.js`)
  - Uses timing-safe comparison to prevent timing attacks
  - Raw body validation before JSON parsing
  - Responds quickly with 200 OK before processing

### Token Security
- [x] Encrypted storage of Shopify access tokens
  - AES-256-GCM encryption with random IV per token
  - `ENCRYPTION_KEY` environment variable (demo-grade; use AWS KMS in production)
  - `decrypt()` called only when needed to call Shopify APIs

### API Authentication
- [x] JWT-protected dashboard endpoints
  - All `/api/metrics/*` endpoints require valid JWT in `Authorization: Bearer` header
  - JWT signed with `JWT_SECRET` environment variable
  - Token includes `tenantId` and `shop` claims
  - Default expiry: 7 days (configurable)

### Database
- [x] Row-level tenant scoping
  - All queries filter by `tenantId`
  - Foreign key constraints prevent cross-tenant access
  - Indexes on (tenant_id, created_at) for efficient range queries

### Input Validation
- [x] Shop domain validation in OAuth flow
- [x] Required field checks (shop, access_token, tenant_id, code)
- [ ] Rate limiting on webhook endpoint (TODO for production)

### Logging & Monitoring
- [x] Error logging on failed HMAC verification
- [x] Failed job logging in worker
- [x] Health check endpoint (`/health` probes DB)
- [ ] Sentry integration (TODO for production)
- [ ] Structured logging (TODO for production)

## Security Best Practices Demonstrated

1. **HMAC Verification**: `verifyShopifyWebhook()` uses timing-safe comparison
2. **Encryption at Rest**: Tokens encrypted with AES-256-GCM
3. **JWT**: Signed tokens with claims and expiry
4. **Tenant Isolation**: Every query includes tenant_id filter
5. **No Sensitive Logs**: Access tokens never logged; only logged at key events
6. **HTTPS Ready**: App expects HTTPS in production (set APP_URL accordingly)

## Recommendations for Production

1. Use AWS KMS or similar for `ENCRYPTION_KEY` management
2. Add rate limiting middleware (e.g., express-rate-limit)
3. Enable HTTPS/TLS for all endpoints
4. Use managed Redis with encryption in transit
5. Add request signing for internal poll endpoint
6. Implement audit logging (who accessed what, when)
7. Regular security scanning (e.g., npm audit, OWASP ZAP)
8. Secrets management: use HashiCorp Vault or AWS Secrets Manager
9. Database: enable encrypted backups, point-in-time recovery
10. DDoS protection: use Cloudflare or similar

## Test Webhook Securely

Use the provided `test-webhook.js` script which generates a valid HMAC:

```bash
cd backend
node scripts/test-webhook.js
```

This ensures test webhooks are properly signed and accepted by the `/webhooks/shopify` endpoint.
