import { pgTable, uuid, integer, boolean, timestamp, date, varchar, jsonb, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from '../user.schema';
import { userDailyChallenges } from './user-daily-challenge.schema';

// ============================================
// USER DAILY CHALLENGE ATTEMPTS TABLE
// One row per attempt (max 3 per user per day)
// The 5 questions are fixed when the attempt starts (questionIds)
// XP is awarded only on a passing attempt: 150 / 100 / 50
// ============================================

// Daily challenge rules — use these everywhere instead of raw numbers
export const DAILY_CHALLENGE_CONFIG = {
    MAX_ATTEMPTS:     3,
    QUESTION_COUNT:   5,
    PASS_THRESHOLD:   80,
    // XP by attempt number (index 0 = attempt 1)
    XP_BY_ATTEMPT:    [150, 100, 50],
    // Questions seen in the last N days are avoided when picking new ones
    RECENT_DAYS:      14,
} as const;

export const DAILY_ATTEMPT_STATUS = {
    IN_PROGRESS: 'in_progress',
    SUBMITTED:   'submitted',
} as const;

export const userDailyChallengeAttempts = pgTable('user_daily_challenge_attempts', {
    id: uuid('id').defaultRandom().primaryKey(),

    // Link to user
    userId: uuid('user_id')
        .notNull()
        .references(() => users.id, { onDelete: 'cascade' }),

    // Link to today's daily challenge row
    challengeId: uuid('challenge_id')
        .notNull()
        .references(() => userDailyChallenges.id, { onDelete: 'cascade' }),

    // UTC calendar date of the challenge e.g. "2026-11-29"
    challengeDate: date('challenge_date').notNull(),

    // 1, 2 or 3
    attemptNumber: integer('attempt_number').notNull(),

    // Level the questions were picked from
    levelSlug: varchar('level_slug', { length: 100 }).notNull(),

    // Ordered list of question IDs for this attempt
    questionIds: jsonb('question_ids').notNull(),

    // 'in_progress' | 'submitted'
    status: varchar('status', { length: 20 }).notNull().default('in_progress'),

    // Score as percentage (0-100)
    score: integer('score').notNull().default(0),

    // Number of correct answers
    correctCount: integer('correct_count').notNull().default(0),

    // Total number of questions in the attempt
    totalCount: integer('total_count').notNull().default(5),

    // Whether this attempt met the pass threshold
    passed: boolean('passed').notNull().default(false),

    // XP awarded for this attempt (0 if failed)
    xpAwarded: integer('xp_awarded').notNull().default(0),

    // User submitted answers stored for audit purposes
    submittedAnswers: jsonb('submitted_answers'),

    // When the attempt was submitted
    submittedAt: timestamp('submitted_at'),

    // Timestamps
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
    // One attempt number per challenge — blocks double-start race conditions
    challengeAttemptUnique: uniqueIndex('user_daily_challenge_attempts_challenge_attempt_idx')
        .on(table.challengeId, table.attemptNumber),
    userDateIdx: index('user_daily_challenge_attempts_user_date_idx')
        .on(table.userId, table.challengeDate),
}));

// Relations
export const userDailyChallengeAttemptsRelations = relations(userDailyChallengeAttempts, ({ one }) => ({
    user: one(users, {
        fields: [userDailyChallengeAttempts.userId],
        references: [users.id],
    }),
    challenge: one(userDailyChallenges, {
        fields: [userDailyChallengeAttempts.challengeId],
        references: [userDailyChallenges.id],
    }),
}));

// TypeScript types
export type UserDailyChallengeAttempt = typeof userDailyChallengeAttempts.$inferSelect;
export type NewUserDailyChallengeAttempt = typeof userDailyChallengeAttempts.$inferInsert;