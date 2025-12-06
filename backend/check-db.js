require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  const tenant = await prisma.tenant.findFirst();
  console.log('Tenant Shop:', tenant.shopifyShop);
  console.log('Webhook Secret:', tenant.webhookSecret);
  console.log('Tenant ID:', tenant.id);
  await prisma.$disconnect();
}

main();
