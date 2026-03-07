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
  primaryKey,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import type { AdapterAccountType } from 'next-auth/adapters'

// ─── Users (Auth.js 어댑터 호환) ──────────────────────────────
export const users = pgTable('users', {
  id: text('id').notNull().primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified', { mode: 'date' }),
  image: text('image'),
  passwordHash: text('password_hash'),
  companyName: text('company_name'),
  plan: text('plan').notNull().default('free'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// ─── Auth.js 어댑터 테이블 ─────────────────────────────────────
export const accounts = pgTable(
  'accounts',
  {
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').$type<AdapterAccountType>().notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('provider_account_id').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ],
)

export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires', { mode: 'date' }).notNull(),
})

export const verificationTokens = pgTable(
  'verification_tokens',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: timestamp('expires', { mode: 'date' }).notNull(),
  },
  (verificationToken) => [
    primaryKey({
      columns: [verificationToken.identifier, verificationToken.token],
    }),
  ],
)

// ─── Suppliers ────────────────────────────────────────────────
export const suppliers = pgTable(
  'suppliers',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 255 }).notNull(),
    contactName: varchar('contact_name', { length: 100 }),
    email: varchar('email', { length: 255 }),
    phone: varchar('phone', { length: 50 }),
    memo: text('memo'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [unique().on(table.userId, table.name)],
)

export type Supplier = typeof suppliers.$inferSelect
export type NewSupplier = typeof suppliers.$inferInsert

// ─── Products ─────────────────────────────────────────────────
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id')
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
    // @MX:NOTE: Auth.js는 text ID를 사용하므로 uuid 대신 text로 통일 (SPEC-012)
    userId: text('user_id')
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
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  supplierId: uuid('supplier_id').references(() => suppliers.id, { onDelete: 'set null' }),
  status: varchar('status', { length: 50 }).notNull().default('draft'),
  totalAmount: decimal('total_amount', { precision: 10, scale: 2 }),
  sentAt: timestamp('sent_at'),
  sentToEmail: varchar('sent_to_email', { length: 255 }),
  note: text('note'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

// ─── Purchase Order Items ─────────────────────────────────────
export const purchaseOrderItems = pgTable('purchase_order_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  purchaseOrderId: uuid('purchase_order_id').notNull().references(() => purchaseOrders.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').references(() => products.id, { onDelete: 'set null' }),
  productName: varchar('product_name', { length: 255 }).notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 10, scale: 2 }),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

// ─── Purchase Order Orders (join table) ───────────────────────
export const purchaseOrderOrders = pgTable('purchase_order_orders', {
  purchaseOrderId: uuid('purchase_order_id').notNull().references(() => purchaseOrders.id, { onDelete: 'cascade' }),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
}, (table) => [
  primaryKey({ columns: [table.purchaseOrderId, table.orderId] }),
])

export type PurchaseOrder = typeof purchaseOrders.$inferSelect
export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect

// ─── CS Memos ─────────────────────────────────────────────────
// @MX:NOTE: 사용자가 주문에 추가하는 내부 CS 메모 (SPEC-009)
// @MX:SPEC: SPEC-009
export const csMemos = pgTable('cs_memos', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderId: uuid('order_id').references(() => orders.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  tags: text('tags').array().default([]),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type CsMemo = typeof csMemos.$inferSelect
export type NewCsMemo = typeof csMemos.$inferInsert

// ─── Notification Settings (알림 설정) ────────────────────────
// @MX:NOTE: 사용자별 알림 설정 (SPEC-010)
// @MX:SPEC: SPEC-010
export const notificationSettings = pgTable('notification_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  emailOnPurchaseOrderSent: boolean('email_on_purchase_order_sent').notNull().default(true),
  dailyReminderEnabled: boolean('daily_reminder_enabled').notNull().default(false),
  dailyReminderTime: varchar('daily_reminder_time', { length: 5 }).default('18:00'),
  kakaoChannelId: varchar('kakao_channel_id', { length: 100 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export type NotificationSetting = typeof notificationSettings.$inferSelect

// ─── Channel Reviews (채널 리뷰/CS 자동 수집) ────────────────────
// @MX:NOTE: 인더마켓 등 채널에서 자동 수집한 리뷰/CS 데이터 (내부 메모와 구분)
export const channelReviews = pgTable('channel_reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  // @MX:NOTE: Auth.js text ID 호환 (SPEC-012)
  userId: text('user_id')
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
    // @MX:NOTE: Auth.js text ID 호환 (SPEC-012)
    userId: text('user_id')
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

export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type ChannelProductMapping = typeof channelProductMappings.$inferSelect
export type NewChannelProductMapping = typeof channelProductMappings.$inferInsert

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

export const channelReviewsRelations = relations(channelReviews, ({ one }) => ({
  user: one(users, {
    fields: [channelReviews.userId],
    references: [users.id],
  }),
  order: one(orders, {
    fields: [channelReviews.orderId],
    references: [orders.id],
  }),
}))

export const csMemosRelations = relations(csMemos, ({ one }) => ({
  user: one(users, {
    fields: [csMemos.userId],
    references: [users.id],
  }),
  order: one(orders, {
    fields: [csMemos.orderId],
    references: [orders.id],
  }),
}))

export const ordersRelations = relations(orders, ({ many }) => ({
  csMemos: many(csMemos),
  orderItems: many(orderItems),
}))
