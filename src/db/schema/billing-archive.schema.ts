import { pgTable, uuid, varchar, timestamp, decimal } from 'drizzle-orm/pg-core';

// ============================================
// BILLING RECORDS ARCHIVE
// Kept after an account is deleted — accounting and compliance only
// Deliberately has NO user link, name or email: just the payment facts
// Rows are copied in from subscription_entries / iap_transactions right
// before the user is deleted (see UserService.deleteAccount)
// ============================================

export const billingRecordsArchive = pgTable('billing_records_archive', {
  id: uuid('id').defaultRandom().primaryKey(),

  // 'stripe' or 'iap'
  source: varchar('source', { length: 10 }).notNull(),

  // Stripe invoice id, or the Apple/Google transaction id — unique so a record is never copied twice
  externalId: varchar('external_id', { length: 255 }).notNull().unique(),

  // Plan name (Stripe) or product id (Apple/Google)
  plan: varchar('plan', { length: 255 }),

  // 'monthly' | 'yearly' (Stripe only)
  period: varchar('period', { length: 20 }),

  // Amount charged — null for Apple/Google (their payout reports hold the amount)
  amount: decimal('amount', { precision: 10, scale: 2 }),
  currency: varchar('currency', { length: 10 }).notNull().default('usd'),

  status: varchar('status', { length: 30 }),

  // Billing period the payment covered
  periodStart: timestamp('period_start'),
  periodEnd: timestamp('period_end'),

  // When the payment was originally made
  paidAt: timestamp('paid_at').notNull(),

  // When this copy was made (= account deletion time)
  archivedAt: timestamp('archived_at').defaultNow().notNull(),
});

export type BillingRecordArchive = typeof billingRecordsArchive.$inferSelect;
export type NewBillingRecordArchive = typeof billingRecordsArchive.$inferInsert;