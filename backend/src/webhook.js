const crypto = require('crypto');

function verifyShopifyWebhook({rawBody, hmacHeader, shopifySecret}) {
  const digest = crypto.createHmac('sha256', shopifySecret)
                       .update(rawBody, 'utf8')
                       .digest('base64');
  try {
    return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(hmacHeader));
  } catch (e) {
    return false;
  }
}

module.exports = { verifyShopifyWebhook };
