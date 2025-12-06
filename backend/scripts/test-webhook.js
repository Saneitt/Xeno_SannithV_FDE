#!/usr/bin/env node

// Test webhook HMAC generation and curl example
const crypto = require('crypto');

const secret = process.env.WEBHOOK_SECRET || 'dev_webhook_secret_demo';
const payload = JSON.stringify({
  id: 123456789,
  email: 'test@example.com',
  first_name: 'John',
  last_name: 'Doe',
  created_at: '2025-12-06T10:00:00Z',
  updated_at: '2025-12-06T10:00:00Z'
});

const digest = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('base64');

console.log('=== Shopify Webhook Test ===');
console.log('\nWebhook Secret:', secret);
console.log('Payload:', payload);
console.log('Generated HMAC:', digest);
console.log('\nUse this curl command to test the webhook endpoint:\n');
console.log(`curl -X POST "http://localhost:4000/webhooks/shopify" \\`);
console.log(`  -H "Content-Type: application/json" \\`);
console.log(`  -H "X-Shopify-Hmac-Sha256: ${digest}" \\`);
console.log(`  -H "X-Shopify-Shop-Domain: test.myshopify.com" \\`);
console.log(`  -H "X-Shopify-Topic: customers/create" \\`);
console.log(`  -d '${payload}'`);
console.log('\n');
