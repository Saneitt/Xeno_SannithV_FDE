require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { encrypt } = require('../src/db');

const prisma = new PrismaClient();

async function main() {
  const shop = process.env.DEV_SHOP || 'example.myshopify.com';
  const token = process.env.DEV_TOKEN || 'dev_token_please_replace';
  const webhookSecret = 'dev_webhook_secret_' + Math.random().toString(36).slice(2,8);
  const tenant = await prisma.tenant.upsert({
    where: { shopifyShop: shop },
    update: { accessToken: encrypt(token), webhookSecret },
    create: { shopifyShop: shop, accessToken: encrypt(token), webhookSecret }
  });
  console.log('Created/updated tenant', tenant.id);

  // Create sample customer
  await prisma.customer.upsert({
    where: { id: BigInt(1001) },
    update: { email: 'alice@example.com', firstName: 'Alice', lastName: 'Demo', raw: JSON.stringify({}) },
    create: { id: BigInt(1001), tenantId: tenant.id, email: 'alice@example.com', firstName: 'Alice', lastName: 'Demo', createdAt: new Date(), updatedAt: new Date(), raw: JSON.stringify({}) }
  });

  console.log('Seed complete');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => process.exit(0));
