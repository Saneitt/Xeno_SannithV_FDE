require('dotenv').config();
const Queue = require('bull');
const { prisma, decrypt } = require('./db');

const ingestionQueue = new Queue('ingestion', process.env.REDIS_URL || 'redis://127.0.0.1:6379');

async function processCustomer(tenantId, payload) {
  const id = payload.id;
  await prisma.customer.upsert({
    where: { id: BigInt(id) },
    update: {
      email: payload.email || null,
      firstName: payload.first_name || null,
      lastName: payload.last_name || null,
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      raw: JSON.stringify(payload)
    },
    create: {
      id: BigInt(id),
      tenantId: tenantId,
      email: payload.email || null,
      firstName: payload.first_name || null,
      lastName: payload.last_name || null,
      createdAt: payload.created_at ? new Date(payload.created_at) : new Date(),
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      raw: JSON.stringify(payload)
    }
  });
}

async function processProduct(tenantId, payload) {
  const id = payload.id;
  await prisma.product.upsert({
    where: { id: BigInt(id) },
    update: {
      title: payload.title || null,
      handle: payload.handle || null,
      variants: payload.variants ? JSON.stringify(payload.variants) : null,
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      raw: JSON.stringify(payload)
    },
    create: {
      id: BigInt(id),
      tenantId: tenantId,
      title: payload.title || null,
      handle: payload.handle || null,
      variants: payload.variants ? JSON.stringify(payload.variants) : null,
      createdAt: payload.created_at ? new Date(payload.created_at) : new Date(),
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      raw: JSON.stringify(payload)
    }
  });
}

async function processOrder(tenantId, payload) {
  const id = payload.id;
  await prisma.order.upsert({
    where: { id: BigInt(id) },
    update: {
      customerId: payload.customer ? BigInt(payload.customer.id) : null,
      totalPrice: payload.total_price ? Number(payload.total_price) : null,
      currency: payload.currency || payload.currency || null,
      status: payload.financial_status || null,
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      lineItems: payload.line_items ? JSON.stringify(payload.line_items) : null,
      raw: JSON.stringify(payload)
    },
    create: {
      id: BigInt(id),
      tenantId: tenantId,
      customerId: payload.customer ? BigInt(payload.customer.id) : null,
      totalPrice: payload.total_price ? Number(payload.total_price) : null,
      currency: payload.currency || null,
      status: payload.financial_status || null,
      createdAt: payload.created_at ? new Date(payload.created_at) : new Date(),
      updatedAt: payload.updated_at ? new Date(payload.updated_at) : new Date(),
      lineItems: payload.line_items ? JSON.stringify(payload.line_items) : null,
      raw: JSON.stringify(payload)
    }
  });
}

// Main webhook processor - can be called from Bull queue or synchronously
async function processWebhook(tenantId, topic, payload) {
  try {
    if (topic.startsWith('customers')) {
      await processCustomer(tenantId, payload);
    } else if (topic.startsWith('products')) {
      await processProduct(tenantId, payload);
    } else if (topic.startsWith('orders')) {
      await processOrder(tenantId, payload);
    }
    // record event
    await prisma.event.create({
      data: {
        tenantId: tenantId,
        eventType: topic,
        occurredAt: new Date(),
        payload: JSON.stringify(payload)
      }
    });
    return Promise.resolve();
  } catch (err) {
    console.error('Worker failed to process webhook', err);
    throw err;
  }
}

// Bull queue processor (if queue available)
if (ingestionQueue) {
  ingestionQueue.process(async (job) => {
    const { tenantId, topic, payload } = job.data;
    return processWebhook(tenantId, topic, payload);
  });
  console.log('Worker started, listening to ingestion queue');
}

module.exports = { processWebhook, processCustomer, processProduct, processOrder };
