import { pgTable, uuid, varchar, text, jsonb, boolean, timestamp, index } from 'drizzle-orm/pg-core';

// ============================================
// DAILY CHALLENGE QUESTIONS TABLE
// Question bank for the Daily Challenge
// Questions are grouped by level — a user's current level decides the pool
// Seeded from education.seed.ts (upsert on questionKey — safe to re-run)
// ============================================

export const dailyChallengeQuestions = pgTable('daily_challenge_questions', {
    id: uuid('id').defaultRandom().primaryKey(),

    // Stable key used by the seed to upsert e.g. "beginner-001"
    questionKey: varchar('question_key', { length: 100 }).notNull().unique(),

    // Level this question belongs to e.g. "beginner", "intermediate"
    levelSlug: varchar('level_slug', { length: 100 }).notNull(),

    // The question text
    question: text('question').notNull(),

    // Answer options: [{ label: 'A', value: '...' }, ...]
    options: jsonb('options').notNull(),

    // Correct option label: 'A' | 'B' | 'C' | 'D'
    // Never sent to the frontend before the attempt is submitted
    correctAnswer: varchar('correct_answer', { length: 1 }).notNull(),

    // Explanation shown on the results screen
    explanation: text('explanation').notNull(),

    // Inactive questions are never picked
    isActive: boolean('is_active').notNull().default(true),

    // Timestamps
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    levelSlugIdx: index('daily_challenge_questions_level_slug_idx').on(table.levelSlug),
}));

// TypeScript types
export type DailyChallengeQuestion = typeof dailyChallengeQuestions.$inferSelect;
export type NewDailyChallengeQuestion = typeof dailyChallengeQuestions.$inferInsert;