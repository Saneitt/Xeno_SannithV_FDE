const crypto = require('crypto');
const http = require('http');

// Demo webhook secret (matches what seed.js creates)
const webhookSecret = 'dev_webhook_secret_' + 'demo';

const payload = JSON.stringify({
  id: 123456789,
  email: "test@example.com",
  first_name: "John",
  last_name: "Doe",
  created_at: "2025-12-06T10:00:00Z",
  updated_at: "2025-12-06T10:00:00Z"
});

// Generate HMAC signature
const hmac = crypto
  .createHmac('sha256', webhookSecret)
  .update(payload, 'utf8')
  .digest('base64');

console.log('=== Testing Webhook Ingestion ===');
console.log('Sending webhook to http://localhost:4000/webhooks/shopify');
console.log('Topic: customers/create');
console.log('Shop: example.myshopify.com');
console.log('HMAC:', hmac);
console.log('Payload:', payload);

const options = {
  hostname: 'localhost',
  port: 4000,
  path: '/webhooks/shopify',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Hmac-Sha256': hmac,
    'X-Shopify-Shop-Domain': 'example.myshopify.com',
    'X-Shopify-Topic': 'customers/create',
    'Content-Length': Buffer.byteLength(payload)
  }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    console.log('\n✅ Response Status:', res.statusCode);
    console.log('Response:', data);
  });
});

req.on('error', (e) => {
  console.error('❌ Error:', e.message);
});

req.write(payload);
req.end();
