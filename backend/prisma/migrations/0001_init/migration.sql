-- CreateTable tenants
CREATE TABLE "Tenant" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "shopifyShop" TEXT NOT NULL UNIQUE,
  "accessToken" TEXT NOT NULL,
  "webhookSecret" TEXT,
  "lastSyncedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "config" JSONB
);

-- CreateTable customers
CREATE TABLE "Customer" (
  "id" BIGINT NOT NULL PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "email" TEXT,
  "firstName" TEXT,
  "lastName" TEXT,
  "createdAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3),
  "raw" JSONB,
  CONSTRAINT "Customer_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable products
CREATE TABLE "Product" (
  "id" BIGINT NOT NULL PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "title" TEXT,
  "handle" TEXT,
  "variants" JSONB,
  "createdAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3),
  "raw" JSONB,
  CONSTRAINT "Product_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable orders
CREATE TABLE "Order" (
  "id" BIGINT NOT NULL PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "customerId" BIGINT,
  "totalPrice" DOUBLE PRECISION,
  "currency" VARCHAR(10),
  "status" VARCHAR(50),
  "createdAt" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3),
  "lineItems" JSONB,
  "raw" JSONB,
  CONSTRAINT "Order_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable events
CREATE TABLE "Event" (
  "id" BIGSERIAL NOT NULL PRIMARY KEY,
  "tenantId" TEXT NOT NULL,
  "eventType" TEXT NOT NULL,
  "occurredAt" TIMESTAMP(3),
  "payload" JSONB,
  CONSTRAINT "Event_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "idx_customers_tenant_created" ON "Customer"("tenantId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_orders_tenant_created" ON "Order"("tenantId", "createdAt");

-- CreateIndex
CREATE INDEX "idx_products_tenant_updated" ON "Product"("tenantId", "updatedAt");
