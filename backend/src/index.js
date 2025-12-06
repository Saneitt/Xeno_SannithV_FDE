require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto');
const Queue = require('bull');
const { prisma, encrypt, decrypt } = require('./db');
const { verifyShopifyWebhook } = require('./webhook');
const { processWebhook } = require('./worker');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 4000;
const APP_URL = process.env.APP_URL || 'http://localhost:4000';
const SHOPIFY_API_KEY = process.env.SHOPIFY_API_KEY || 'your_api_key';
const SHOPIFY_API_SECRET = process.env.SHOPIFY_API_SECRET || 'your_api_secret';

let ingestionQueue = null;

try {
  ingestionQueue = new Queue('ingestion', process.env.REDIS_URL || 'redis://127.0.0.1:6379');
  ingestionQueue.on('error', (err) => console.warn('Queue connection warning:', err.message));
} catch (err) {
  console.warn('Redis not available, running without queue. Webhooks will be processed synchronously.');
}

// Raw body capture for HMAC verification
app.use(bodyParser.json({ verify: (req, res, buf) => { req.rawBody = buf.toString(); } }));

function authMiddleware(req, res, next) {
  const header = req.headers['authorization'];
  if (!header) return res.status(401).json({ error: 'missing token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_jwt_secret');
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'invalid token' });
  }
}

// Dev token onboarding (quick demo alternative to OAuth)
app.post('/auth/dev-token', async (req, res) => {
  const { shop, access_token } = req.body;
  if (!shop || !access_token) return res.status(400).json({ error: 'shop and access_token required' });
  const webhookSecret = crypto.randomBytes(16).toString('hex');
  const encrypted = encrypt(access_token);
  const tenant = await prisma.tenant.upsert({
    where: { shopifyShop: shop },
    update: { accessToken: encrypted, webhookSecret },
    create: { shopifyShop: shop, accessToken: encrypted, webhookSecret }
  });
  const token = jwt.sign({ tenantId: tenant.id, shop }, process.env.JWT_SECRET || 'dev_jwt_secret', { expiresIn: '7d' });
  return res.json({ ok: true, tenantId: tenant.id, jwt: token });
});

// OAuth install flow
app.get('/auth/shopify/install', async (req, res) => {
  const shop = req.query.shop;
  if (!shop) return res.status(400).json({ error: 'shop required' });
  const scope = 'read_orders,read_customers,read_products,write_webhooks';
  const redirectUri = `${APP_URL}/auth/shopify/callback`;
  const authUrl = `https://${shop}/admin/oauth/authorize?client_id=${SHOPIFY_API_KEY}&scope=${scope}&redirect_uri=${redirectUri}`;
  return res.redirect(authUrl);
});

// OAuth callback (simple stub - requires real OAuth token fetch)
app.get('/auth/shopify/callback', async (req, res) => {
  const { code, shop } = req.query;
  if (!code || !shop) return res.status(400).json({ error: 'missing code or shop' });
  try {
    // In production, exchange code for token via Shopify OAuth endpoint
    // For demo, store a placeholder and generate JWT
    const webhookSecret = crypto.randomBytes(16).toString('hex');
    const demoToken = 'oauth_token_' + crypto.randomBytes(8).toString('hex');
    const encrypted = encrypt(demoToken);
    const tenant = await prisma.tenant.upsert({
      where: { shopifyShop: shop },
      update: { accessToken: encrypted, webhookSecret },
      create: { shopifyShop: shop, accessToken: encrypted, webhookSecret }
    });
    const token = jwt.sign({ tenantId: tenant.id, shop }, process.env.JWT_SECRET || 'dev_jwt_secret', { expiresIn: '7d' });
    return res.redirect(`/dashboard?jwt=${token}&tenantId=${tenant.id}`);
  } catch (err) {
    console.error('OAuth callback error', err);
    return res.status(500).json({ error: String(err) });
  }
});

// Webhook endpoint
app.post('/webhooks/shopify', async (req, res) => {
  const hmac = req.headers['x-shopify-hmac-sha256'];
  const topic = req.headers['x-shopify-topic'] || 'unknown';
  const shop = req.headers['x-shopify-shop-domain'];
  const raw = req.rawBody || JSON.stringify(req.body);

  if (!shop || !hmac) {
    return res.status(400).json({ ok: false, error: 'missing headers' });
  }

  const tenant = await prisma.tenant.findUnique({ where: { shopifyShop: shop } });
  if (!tenant) {
    return res.status(404).json({ ok: false, error: 'tenant not found' });
  }

  const secret = tenant.webhookSecret || '';
  const ok = verifyShopifyWebhook({ rawBody: raw, hmacHeader: hmac, shopifySecret: secret });
  if (!ok) {
    console.warn('Failed HMAC verification for', shop);
    return res.status(401).json({ ok: false, error: 'invalid hmac' });
  }

  // Respond quickly
  res.json({ ok: true });

  // Enqueue job for processing
  try {
    if (ingestionQueue) {
      await ingestionQueue.add({ tenantId: tenant.id, topic, payload: req.body }, { removeOnComplete: true, attempts: 3, backoff: 2000 });
    } else {
      console.log('Queue unavailable, processing webhook synchronously');
      // For demo without Redis: process directly
      await processWebhook(tenant.id, topic, req.body);
    }
  } catch (err) {
    console.error('Failed to process webhook', err);
  }
});

// Internal poll endpoint for scheduler
app.post('/internal/poll', async (req, res) => {
  const tenantId = req.query.tenant_id || req.body.tenant_id;
  if (!tenantId) return res.status(400).json({ error: 'tenant_id required' });
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) return res.status(404).json({ error: 'tenant not found' });

  // For demo: enqueue a single manual sync job for orders/customers/products
  const topics = ['customers/create', 'products/create', 'orders/create'];
  for (const topic of topics) {
    if (ingestionQueue) {
      await ingestionQueue.add({ tenantId: tenant.id, topic, payload: { demo_poll: true } }, { removeOnComplete: true });
    } else {
      await processWebhook(tenant.id, topic, { demo_poll: true });
    }
  }
  await prisma.tenant.update({ where: { id: tenantId }, data: { lastSyncedAt: new Date() } });
  return res.json({ ok: true, queued: topics.length });
});

// Metrics endpoint
app.get('/api/metrics/overview', authMiddleware, async (req, res) => {
  const tenantId = req.query.tenant_id || req.user?.tenantId;
  if (!tenantId) return res.status(400).json({ error: 'tenant_id required' });
  const totalCustomers = await prisma.customer.count({ where: { tenantId } });
  const totalOrders = await prisma.order.count({ where: { tenantId } });
  const totalRevenueAgg = await prisma.order.aggregate({ where: { tenantId }, _sum: { totalPrice: true } });
  const totalRevenue = totalRevenueAgg._sum.totalPrice || 0;
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { lastSyncedAt: true } });
  return res.json({ 
    total_customers: totalCustomers, 
    total_orders: totalOrders, 
    total_revenue: Number(totalRevenue),
    last_synced_at: tenant?.lastSyncedAt
  });
});

// Orders by date range (metrics)
app.get('/api/metrics/orders', authMiddleware, async (req, res) => {
  const tenantId = req.query.tenant_id || req.user?.tenantId;
  if (!tenantId) return res.status(400).json({ error: 'tenant_id required' });
  const start = req.query.start ? new Date(req.query.start) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const end = req.query.end ? new Date(req.query.end) : new Date();
  const orders = await prisma.order.findMany({ 
    where: { tenantId, createdAt: { gte: start, lte: end } },
    select: { id: true, totalPrice: true, createdAt: true }
  });
  const byDay = {};
  orders.forEach(o => {
    const day = o.createdAt?.toISOString().split('T')[0] || 'unknown';
    if (!byDay[day]) byDay[day] = { day, orders: 0, revenue: 0 };
    byDay[day].orders += 1;
    byDay[day].revenue += o.totalPrice || 0;
  });
  return res.json(Object.values(byDay).sort((a, b) => new Date(b.day) - new Date(a.day)));
});

// Top customers
app.get('/api/metrics/top-customers', authMiddleware, async (req, res) => {
  const tenantId = req.query.tenant_id || req.user?.tenantId;
  if (!tenantId) return res.status(400).json({ error: 'tenant_id required' });
  const customers = await prisma.customer.findMany({ where: { tenantId }, select: { id: true, email: true, firstName: true, lastName: true } });
  const ordersByCustomer = await prisma.order.findMany({ where: { tenantId }, select: { customerId: true, totalPrice: true } });
  const spentByCustomer = {};
  ordersByCustomer.forEach(o => {
    if (o.customerId) {
      if (!spentByCustomer[o.customerId]) spentByCustomer[o.customerId] = 0;
      spentByCustomer[o.customerId] += o.totalPrice || 0;
    }
  });
  const withSpent = customers.map(c => ({ ...c, total_spent: spentByCustomer[c.id] || 0 }));
  return res.json(withSpent.sort((a, b) => b.total_spent - a.total_spent).slice(0, 10));
});

// Customer detail
app.get('/api/customers/:customerId', authMiddleware, async (req, res) => {
  const tenantId = req.query.tenant_id || req.user?.tenantId;
  const customerId = BigInt(req.params.customerId);
  if (!tenantId) return res.status(400).json({ error: 'tenant_id required' });
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer || customer.tenantId !== tenantId) return res.status(404).json({ error: 'not found' });
  const orders = await prisma.order.findMany({ where: { customerId, tenantId } });
  return res.json({ ...customer, orders });
});

// Simple admin tenants list (protected)
app.get('/admin/tenants', authMiddleware, async (req, res) => {
  const list = await prisma.tenant.findMany({ select: { id: true, shopifyShop: true, lastSyncedAt: true, createdAt: true } });
  return res.json(list);
});

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
  // start worker in same process for demo convenience
  require('./worker');
});

module.exports = app;
