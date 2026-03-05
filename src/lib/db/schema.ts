import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  decimal,
  jsonb,
  unique,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// ─── Users ────────────────────────────────────────────────────
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  passwordHash: text('password_hash'),
  plan: varchar('plan', { length: 50 }).default('free').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ─── Suppliers ────────────────────────────────────────────────
export const suppliers = pgTable('suppliers', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  contactName: varchar('contact_name', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  memo: text('memo'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ─── Products ─────────────────────────────────────────────────
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  supplierId: uuid('supplier_id').references(() => suppliers.id),
  sku: varchar('sku', { length: 100 }).notNull(),
  name: varchar('name', { length: 500 }).notNull(),
  barcode: varchar('barcode', { length: 100 }),
  costPrice: decimal('cost_price', { precision: 10, scale: 2 }),
  sellPrice: decimal('sell_price', { precision: 10, scale: 2 }),
  stock: integer('stock').default(0),
  unit: varchar('unit', { length: 50 }).default('개'),
  memo: text('memo'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ─── Channel Product Mappings ─────────────────────────────────
export const channelProductMappings = pgTable(
  'channel_product_mappings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    productId: uuid('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    channel: varchar('channel', { length: 50 }).notNull(),
    channelProductId: varchar('channel_product_id', { length: 255 }).notNull(),
    channelProductCode: varchar('channel_product_code', { length: 255 }),
    channelProductName: varchar('channel_product_name', { length: 500 }),
    channelSellPrice: decimal('channel_sell_price', {
      precision: 10,
      scale: 2,
    }),
    channelStock: integer('channel_stock'),
    lastSyncedAt: timestamp('last_synced_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [unique().on(t.channel, t.channelProductId)],
)

// ─── Orders ───────────────────────────────────────────────────
export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    channel: varchar('channel', { length: 50 }).notNull(),
    channelOrderId: varchar('channel_order_id', { length: 255 }).notNull(),
    status: varchar('status', { length: 50 }).default('pending').notNull(),
    orderedAt: timestamp('ordered_at').notNull(),
    buyerName: varchar('buyer_name', { length: 255 }),
    buyerPhone: varchar('buyer_phone', { length: 50 }),
    receiverName: varchar('receiver_name', { length: 255 }),
    receiverPhone: varchar('receiver_phone', { length: 50 }),
    receiverAddress: text('receiver_address'),
    deliveryMemo: text('delivery_memo'),
    totalAmount: decimal('total_amount', { precision: 10, scale: 2 }),
    rawData: jsonb('raw_data'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [unique().on(t.userId, t.channel, t.channelOrderId)],
)

// ─── Order Items ──────────────────────────────────────────────
export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id')
    .references(() => orders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: uuid('product_id').references(() => products.id),
  channelProductId: varchar('channel_product_id', { length: 255 }),
  channelProductName: varchar('channel_product_name', { length: 500 }),
  sku: varchar('sku', { length: 100 }),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// ─── Purchase Orders ──────────────────────────────────────────
export const purchaseOrders = pgTable('purchase_orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  supplierId: uuid('supplier_id')
    .references(() => suppliers.id)
    .notNull(),
  status: varchar('status', { length: 50 }).default('draft').notNull(),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }),
  sentAt: timestamp('sent_at'),
  memo: text('memo'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ─── Purchase Order Items ─────────────────────────────────────
export const purchaseOrderItems = pgTable('purchase_order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  purchaseOrderId: uuid('purchase_order_id')
    .references(() => purchaseOrders.id, { onDelete: 'cascade' })
    .notNull(),
  productId: uuid('product_id')
    .references(() => products.id)
    .notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  totalPrice: decimal('total_price', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// ─── CS Memos ─────────────────────────────────────────────────
export const csMemos = pgTable('cs_memos', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  orderId: uuid('order_id').references(() => orders.id),
  channel: varchar('channel', { length: 50 }),
  channelItemId: varchar('channel_item_id', { length: 255 }),
  type: varchar('type', { length: 50 }).notNull(),
  title: varchar('title', { length: 500 }),
  content: text('content'),
  authorName: varchar('author_name', { length: 255 }),
  rating: integer('rating'),
  isReplied: boolean('is_replied').default(false),
  repliedAt: timestamp('replied_at'),
  tags: jsonb('tags').$type<string[]>(),
  rawData: jsonb('raw_data'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// ─── Channel Integrations ─────────────────────────────────────
export const channelIntegrations = pgTable(
  'channel_integrations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    channel: varchar('channel', { length: 50 }).notNull(),
    credentialsEncrypted: text('credentials_encrypted'),
    syncIntervalMinutes: integer('sync_interval_minutes').default(30),
    autoSyncEnabled: boolean('auto_sync_enabled').default(false),
    lastSyncedAt: timestamp('last_synced_at'),
    lastSyncStatus: varchar('last_sync_status', { length: 50 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [unique().on(t.userId, t.channel)],
)

// ─── Sync Logs ────────────────────────────────────────────────
export const syncLogs = pgTable('sync_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  integrationId: uuid('integration_id')
    .references(() => channelIntegrations.id, { onDelete: 'cascade' })
    .notNull(),
  syncType: varchar('sync_type', { length: 50 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(),
  itemsSynced: integer('items_synced').default(0),
  itemsSkipped: integer('items_skipped').default(0),
  errorMessage: text('error_message'),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
})

// ─── Relations ────────────────────────────────────────────────
export const usersRelations = relations(users, ({ many }) => ({
  suppliers: many(suppliers),
  products: many(products),
  orders: many(orders),
  purchaseOrders: many(purchaseOrders),
  csMemos: many(csMemos),
  channelIntegrations: many(channelIntegrations),
}))

export const channelIntegrationsRelations = relations(
  channelIntegrations,
  ({ one, many }) => ({
    user: one(users, {
      fields: [channelIntegrations.userId],
      references: [users.id],
    }),
    syncLogs: many(syncLogs),
  }),
)

export const syncLogsRelations = relations(syncLogs, ({ one }) => ({
  integration: one(channelIntegrations, {
    fields: [syncLogs.integrationId],
    references: [channelIntegrations.id],
  }),
}))
