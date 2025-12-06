const crypto = require('crypto');
const { verifyShopifyWebhook } = require('../src/webhook');

describe('Webhook verification', () => {
  test('should verify valid HMAC', () => {
    const secret = 'test_secret';
    const payload = '{"id":123,"email":"test@example.com"}';
    const digest = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('base64');
    const result = verifyShopifyWebhook({
      rawBody: payload,
      hmacHeader: digest,
      shopifySecret: secret
    });
    expect(result).toBe(true);
  });

  test('should reject invalid HMAC', () => {
    const secret = 'test_secret';
    const payload = '{"id":123,"email":"test@example.com"}';
    const result = verifyShopifyWebhook({
      rawBody: payload,
      hmacHeader: 'invalid_hmac',
      shopifySecret: secret
    });
    expect(result).toBe(false);
  });

  test('should reject tampered payload', () => {
    const secret = 'test_secret';
    const payload = '{"id":123,"email":"test@example.com"}';
    const digest = crypto.createHmac('sha256', secret).update(payload, 'utf8').digest('base64');
    const result = verifyShopifyWebhook({
      rawBody: '{"id":999,"email":"hacker@example.com"}',
      hmacHeader: digest,
      shopifySecret: secret
    });
    expect(result).toBe(false);
  });
});
