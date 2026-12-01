import { db } from '../db';
import {
    educationLevels,
    educationModules,
    educationLessons,
    educationModuleQuizzes,
    educationLevelQuizzes,
    userEducationProgress,
    userModuleQuizAttempts,
    userLevelQuizAttempts,
    xpLedger,
    userBadges,
    userDailyChallenges,
    dailyChallengeQuestions,
    userDailyChallengeAttempts,
    DAILY_CHALLENGE_CONFIG,
    DAILY_ATTEMPT_STATUS,
    XP_REWARDS,
    XP_REASONS,
    BADGE_DEFINITIONS,
    type QuizQuestion,
} from '../db/schema/education';
import { users } from '../db/schema';
import { eq, and, desc, asc, sql, inArray, gte } from 'drizzle-orm';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';

// ============================================
// EDUCATION SERVICE
// All business logic for the educational portal
// Levels, Modules, Lessons, Quizzes, XP, Badges
// ============================================

export class EducationService {

    // ============================================
    // PRIVATE HELPERS
    // ============================================

    /**
     * Get or create user education progress record
     * Every user starts with Beginner unlocked
     */
    private static async getOrCreateProgress(userId: string) {
        const existing = await db
            .select()
            .from(userEducationProgress)
            .where(eq(userEducationProgress.userId, userId))
            .limit(1);

        if (existing.length > 0) {
            return existing[0];
        }

        // Create new progress record for first-time user
        const [newProgress] = await db
            .insert(userEducationProgress)
            .values({
                userId,
                currentLevelSlug: 'beginner',
                totalXp: 0,
                streak: 0,
                completedLessons: [],
                completedModules: [],
                unlockedLevels: ['beginner'],
            })
            .returning();

        logger.info(`Created education progress for user: ${userId}`);
        return newProgress;
    }

    /**
     * Server-side lock check — a level must be in the user's unlockedLevels
     * Used by every endpoint that reads or earns XP inside a level
     */
    private static async assertLevelUnlocked(userId: string, levelSlug: string) {
        const progress = await this.getOrCreateProgress(userId);
        const unlockedLevels = (progress.unlockedLevels as string[]) || ['beginner'];

        if (!unlockedLevels.includes(levelSlug)) {
            throw ApiError.forbidden('This level is locked. Complete the previous level quiz to unlock it.');
        }
    }

    /**
     * Same lock check, starting from a module id (modules, lessons and module quizzes)
     */
    private static async assertModuleUnlocked(userId: string, moduleId: string) {
        const rows = await db
            .select({ slug: educationLevels.slug })
            .from(educationModules)
            .innerJoin(educationLevels, eq(educationLevels.id, educationModules.levelId))
            .where(eq(educationModules.id, moduleId))
            .limit(1);

        if (rows.length === 0) {
            throw ApiError.notFound('Level not found');
        }

        await this.assertLevelUnlocked(userId, rows[0].slug);
    }

    /**
     * Work out where the user should continue learning
     * Rule: first unfinished module in the HIGHEST unlocked level — so a user who
     * tested out of a level (passed its level quiz) is sent to the next level.
     * Falls back to lower levels, then to "review" when everything is finished.
     * Module finished = every lesson in it is in completedLessons
     * (completedModules is never written, so it is not used here)
     */
    private static async getContinueLearning(
        unlockedLevels: string[],
        completedLessons: string[]
    ) {
        const levels = (await db
            .select()
            .from(educationLevels)
            .orderBy(educationLevels.order))
            .filter(l => l.isActive && unlockedLevels.includes(l.slug));

        // Highest unlocked level first
        const candidates = [...levels].reverse();

        let reviewTarget: { level: typeof levels[number]; module: any; lessons: any[] } | null = null;

        for (const level of candidates) {
            const modules = await db
                .select()
                .from(educationModules)
                .where(eq(educationModules.levelId, level.id))
                .orderBy(educationModules.order);

            for (const module of modules) {
                const lessons = await db
                    .select({
                        slug: educationLessons.slug,
                        title: educationLessons.title,
                        order: educationLessons.order,
                    })
                    .from(educationLessons)
                    .where(eq(educationLessons.moduleId, module.id))
                    .orderBy(educationLessons.order);

                if (lessons.length === 0) continue;

                const doneCount = lessons.filter(l => completedLessons.includes(l.slug)).length;
                const nextIndex = lessons.findIndex(l => !completedLessons.includes(l.slug));

                if (nextIndex !== -1) {
                    return {
                        mode: 'resume' as const,
                        levelSlug: level.slug,
                        levelTitle: level.title,
                        module: {
                            slug: module.slug,
                            title: module.title,
                            description: module.description,
                            xpReward: module.xpReward,
                            estimatedMinutes: module.estimatedMinutes,
                            totalLessons: lessons.length,
                            completedLessons: doneCount,
                        },
                        nextLessonSlug: lessons[nextIndex].slug,
                        nextLessonTitle: lessons[nextIndex].title,
                        nextLessonNumber: nextIndex + 1,
                    };
                }

                // Remember the first module of the highest level for review mode
                if (!reviewTarget) {
                    reviewTarget = { level, module, lessons };
                }
            }
        }

        if (reviewTarget) {
            const { level, module, lessons } = reviewTarget;
            return {
                mode: 'review' as const,
                levelSlug: level.slug,
                levelTitle: level.title,
                module: {
                    slug: module.slug,
                    title: module.title,
                    description: module.description,
                    xpReward: module.xpReward,
                    estimatedMinutes: module.estimatedMinutes,
                    totalLessons: lessons.length,
                    completedLessons: lessons.length,
                },
                nextLessonSlug: lessons[0].slug,
                nextLessonTitle: lessons[0].title,
                nextLessonNumber: 1,
            };
        }

        return null;
    }

    /**
     * Award XP to user and log to ledger
     * Updates totalXp in progress + inserts to xp_ledger
     */
    private static async awardXp(
        userId: string,
        amount: number,
        reason: string,
        referenceId?: string,
        description?: string
    ): Promise<void> {
        // Update total XP in progress table
        await db
            .update(userEducationProgress)
            .set({
                totalXp: sql`${userEducationProgress.totalXp} + ${amount}`,
                updatedAt: new Date(),
            })
            .where(eq(userEducationProgress.userId, userId));

        // Log to immutable XP ledger
        await db.insert(xpLedger).values({
            userId,
            amount,
            reason,
            referenceId: referenceId || null,
            description: description || null,
        });

        logger.info(`Awarded ${amount} XP to user: ${userId} for: ${reason}`);
    }

    /**
     * Update user streak based on last active date
     * Called whenever a lesson is completed
     */
    private static async updateStreak(userId: string): Promise<number> {
        const progress = await db
            .select()
            .from(userEducationProgress)
            .where(eq(userEducationProgress.userId, userId))
            .limit(1);

        if (progress.length === 0) return 0;

        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        const lastActive = progress[0].lastActiveDate;

        let newStreak = progress[0].streak;

        if (!lastActive) {
            // First time — start streak at 1
            newStreak = 1;
        } else {
            const lastDate = new Date(lastActive);
            const todayDate = new Date(today);
            const diffDays = Math.floor(
                (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
            );

            if (diffDays === 0) {
                // Already active today — no change
            } else if (diffDays === 1) {
                // Consecutive day — increment streak
                newStreak = progress[0].streak + 1;
            } else {
                // Missed a day — reset streak
                newStreak = 1;
            }
        }

        await db
            .update(userEducationProgress)
            .set({
                streak: newStreak,
                lastActiveDate: today,
                updatedAt: new Date(),
            })
            .where(eq(userEducationProgress.userId, userId));

        return newStreak;
    }

    /**
     * Check and award badges based on current progress
     * Called after every XP award
     */
    private static async checkAndAwardBadges(userId: string): Promise<string[]> {
        const progress = await db
            .select()
            .from(userEducationProgress)
            .where(eq(userEducationProgress.userId, userId))
            .limit(1);

        if (progress.length === 0) return [];

        const p = progress[0];
        const completedLessons = (p.completedLessons as string[]) || [];
        const unlockedLevels = (p.unlockedLevels as string[]) || [];

        // Get all badges user already has
        const existingBadges = await db
            .select()
            .from(userBadges)
            .where(eq(userBadges.userId, userId));

        const existingSlugs = new Set(existingBadges.map(b => b.badgeSlug));
        const newBadges: string[] = [];

        // Check each badge definition
        for (const badge of BADGE_DEFINITIONS) {
            if (existingSlugs.has(badge.slug)) continue;

            let earned = false;

            if (badge.slug === 'first_lesson' && completedLessons.length >= 1) earned = true;
            if (badge.slug === '7_day_streak' && p.streak >= 7) earned = true;
            if (badge.slug === '30_day_streak' && p.streak >= 30) earned = true;
            if (badge.slug === 'beginner_complete' && unlockedLevels.includes('intermediate')) earned = true;
            if (badge.slug === 'intermediate_complete' && unlockedLevels.includes('advanced')) earned = true;
            if (badge.slug === 'xp_1000' && p.totalXp >= 1000) earned = true;
            if (badge.slug === 'xp_5000' && p.totalXp >= 5000) earned = true;

            if (earned) {
                await db.insert(userBadges).values({
                    userId,
                    badgeSlug: badge.slug,
                    badgeName: badge.name,
                    description: badge.description,
                });
                newBadges.push(badge.slug);
                logger.info(`Badge awarded: ${badge.slug} to user: ${userId}`);
            }
        }

        return newBadges;
    }

    // ============================================
    // LEVELS
    // ============================================

    /**
     * Get all 5 levels with unlock status for the user
     * GET /api/education/levels
     */
    static async getLevels(userId: string) {
        try {
            logger.info(`Getting education levels for user: ${userId}`);

            const progress = await this.getOrCreateProgress(userId);
            const unlockedLevels = (progress.unlockedLevels as string[]) || ['beginner'];

            const levels = await db
                .select()
                .from(educationLevels)
                .orderBy(educationLevels.order);

            const result = levels.map(level => ({
                id: level.id,
                slug: level.slug,
                title: level.title,
                description: level.description,
                order: level.order,
                xpRequired: level.xpRequired,
                isActive: level.isActive,
                isUnlocked: unlockedLevels.includes(level.slug),
                isCurrent: progress.currentLevelSlug === level.slug,
            }));

            logger.info(`Retrieved ${result.length} levels for user: ${userId}`);
            return result;
        } catch (error: any) {
            logger.error('Get levels error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // MODULES
    // ============================================

    /**
     * Get all modules in a level with completion status
     * GET /api/education/levels/:slug/modules
     */
    static async getModules(userId: string, levelSlug: string) {
        try {
            logger.info(`Getting modules for level: ${levelSlug}, user: ${userId}`);

            // Check level exists
            const level = await db
                .select()
                .from(educationLevels)
                .where(eq(educationLevels.slug, levelSlug))
                .limit(1);

            if (level.length === 0) {
                throw ApiError.notFound('Level not found');
            }

            // Check level is unlocked for user
            const progress = await this.getOrCreateProgress(userId);
            const unlockedLevels = (progress.unlockedLevels as string[]) || ['beginner'];

            if (!unlockedLevels.includes(levelSlug)) {
                throw ApiError.forbidden('This level is locked. Complete the previous level quiz to unlock it.');
            }

            const modules = await db
                .select()
                .from(educationModules)
                .where(eq(educationModules.levelId, level[0].id))
                .orderBy(educationModules.order);

            const completedModules = (progress.completedModules as string[]) || [];
            const completedLessons = (progress.completedLessons as string[]) || [];

            // Get lesson counts per module
            const result = await Promise.all(modules.map(async (module) => {
                const lessons = await db
                    .select({ slug: educationLessons.slug })
                    .from(educationLessons)
                    .where(eq(educationLessons.moduleId, module.id));

                const totalLessons = lessons.length;
                const completedCount = lessons.filter(l =>
                    completedLessons.includes(l.slug)
                ).length;

                const completionPercent = totalLessons > 0
                    ? Math.round((completedCount / totalLessons) * 100)
                    : 0;

                return {
                    id: module.id,
                    slug: module.slug,
                    title: module.title,
                    description: module.description,
                    order: module.order,
                    xpReward: module.xpReward,
                    estimatedMinutes: module.estimatedMinutes,
                    isCompleted: completedModules.includes(module.slug),
                    completionPercent,
                    totalLessons,
                    completedLessons: completedCount,
                };
            }));

            logger.info(`Retrieved ${result.length} modules for level: ${levelSlug}`);
            return result;
        } catch (error: any) {
            logger.error('Get modules error', { error: error.message, userId, levelSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // LESSONS
    // ============================================

    /**
     * Get all lessons in a module with completion status
     * GET /api/education/modules/:slug/lessons
     */
    static async getLessons(userId: string, moduleSlug: string) {
        try {
            logger.info(`Getting lessons for module: ${moduleSlug}, user: ${userId}`);

            const module = await db
                .select()
                .from(educationModules)
                .where(eq(educationModules.slug, moduleSlug))
                .limit(1);

            if (module.length === 0) {
                throw ApiError.notFound('Module not found');
            }

            await this.assertModuleUnlocked(userId, module[0].id);

            const progress = await this.getOrCreateProgress(userId);
            const completedLessons = (progress.completedLessons as string[]) || [];

            const lessons = await db
                .select()
                .from(educationLessons)
                .where(eq(educationLessons.moduleId, module[0].id))
                .orderBy(educationLessons.order);

            const result = lessons.map((lesson, index) => {
                const isCompleted = completedLessons.includes(lesson.slug);
                // First lesson always unlocked, others require previous to be complete
                const previousCompleted = index === 0
                    ? true
                    : completedLessons.includes(lessons[index - 1].slug);

                return {
                    id: lesson.id,
                    slug: lesson.slug,
                    title: lesson.title,
                    order: lesson.order,
                    xpReward: lesson.xpReward,
                    estimatedMinutes: lesson.estimatedMinutes,
                    isCompleted,
                    isUnlocked: isCompleted || previousCompleted,
                    status: isCompleted ? 'complete' : previousCompleted ? 'in_progress' : 'locked',
                };
            });

            logger.info(`Retrieved ${result.length} lessons for module: ${moduleSlug}`);
            return result;
        } catch (error: any) {
            logger.error('Get lessons error', { error: error.message, userId, moduleSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Get single lesson content
     * GET /api/education/lessons/:slug
     */
    static async getLesson(userId: string, lessonSlug: string, language: 'en' | 'es' = 'en') {
        try {
            logger.info(`Getting lesson: ${lessonSlug}, user: ${userId}, lang: ${language}`);

            const lesson = await db
                .select()
                .from(educationLessons)
                .where(eq(educationLessons.slug, lessonSlug))
                .limit(1);

            if (lesson.length === 0) {
                throw ApiError.notFound('Lesson not found');
            }

            const l = lesson[0];

            await this.assertModuleUnlocked(userId, l.moduleId);

            // Check sequential unlock — ensure previous lesson is complete
            const allModuleLessons = await db
                .select()
                .from(educationLessons)
                .where(eq(educationLessons.moduleId, l.moduleId))
                .orderBy(educationLessons.order);

            const lessonIndex = allModuleLessons.findIndex(ml => ml.slug === lessonSlug);
            const progress = await this.getOrCreateProgress(userId);
            const completedLessons = (progress.completedLessons as string[]) || [];

            // If not the first lesson, previous must be complete
            if (lessonIndex > 0) {
                const prevLesson = allModuleLessons[lessonIndex - 1];
                if (!completedLessons.includes(prevLesson.slug)) {
                    throw ApiError.forbidden('Complete the previous lesson first.');
                }
            }

            // Return bilingual content based on language param
            const content = language === 'es' && l.contentEs ? l.contentEs : l.content;
            const title = language === 'es' && l.titleEs ? l.titleEs : l.title;

            logger.info(`Lesson retrieved: ${lessonSlug}`);
            return {
                id: l.id,
                slug: l.slug,
                title,
                content,
                order: l.order,
                xpReward: l.xpReward,
                estimatedMinutes: l.estimatedMinutes,
                isCompleted: completedLessons.includes(lessonSlug),
                language,
            };
        } catch (error: any) {
            logger.error('Get lesson error', { error: error.message, userId, lessonSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Mark lesson as complete — awards XP, updates streak, checks badges
     * POST /api/education/lessons/:slug/complete
     */
    static async completeLesson(userId: string, lessonSlug: string) {
        try {
            logger.info(`Completing lesson: ${lessonSlug} for user: ${userId}`);

            const lesson = await db
                .select()
                .from(educationLessons)
                .where(eq(educationLessons.slug, lessonSlug))
                .limit(1);

            if (lesson.length === 0) {
                throw ApiError.notFound('Lesson not found');
            }

            await this.assertModuleUnlocked(userId, lesson[0].moduleId);

            const progress = await this.getOrCreateProgress(userId);
            const completedLessons = (progress.completedLessons as string[]) || [];

            // Idempotent — don't award XP twice
            if (completedLessons.includes(lessonSlug)) {
                return {
                    message: 'Lesson already completed',
                    xpAwarded: 0,
                    alreadyCompleted: true,
                };
            }

            // Add lesson to completed array
            const updatedCompletedLessons = [...completedLessons, lessonSlug];

            await db
                .update(userEducationProgress)
                .set({
                    completedLessons: updatedCompletedLessons,
                    updatedAt: new Date(),
                })
                .where(eq(userEducationProgress.userId, userId));

            // Award XP
            const xpAmount = lesson[0].xpReward || XP_REWARDS.LESSON_COMPLETE;
            await this.awardXp(
                userId,
                xpAmount,
                XP_REASONS.LESSON_COMPLETE,
                lessonSlug,
                `Completed lesson: ${lesson[0].title}`
            );

            // Update streak
            const newStreak = await this.updateStreak(userId);

            // Check and award badges
            const newBadges = await this.checkAndAwardBadges(userId);

            // Find next lesson in the same module
            const allModuleLessons = await db
                .select()
                .from(educationLessons)
                .where(eq(educationLessons.moduleId, lesson[0].moduleId))
                .orderBy(educationLessons.order);

            const currentIndex = allModuleLessons.findIndex(l => l.slug === lessonSlug);
            const nextLesson = allModuleLessons[currentIndex + 1] || null;

            logger.info(`Lesson completed: ${lessonSlug} for user: ${userId}, XP: ${xpAmount}`);

            return {
                message: 'Lesson completed successfully',
                xpAwarded: xpAmount,
                newStreak,
                newBadges,
                nextLesson: nextLesson ? {
                    slug: nextLesson.slug,
                    title: nextLesson.title,
                } : null,
                alreadyCompleted: false,
            };
        } catch (error: any) {
            logger.error('Complete lesson error', { error: error.message, userId, lessonSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // MODULE QUIZ
    // ============================================

    /**
     * Get module quiz — questions WITHOUT correct answers
     * GET /api/education/modules/:slug/quiz
     */
    static async getModuleQuiz(userId: string, moduleSlug: string) {
        try {
            logger.info(`Getting module quiz for: ${moduleSlug}, user: ${userId}`);

            const module = await db
                .select()
                .from(educationModules)
                .where(eq(educationModules.slug, moduleSlug))
                .limit(1);

            if (module.length === 0) {
                throw ApiError.notFound('Module not found');
            }

            await this.assertModuleUnlocked(userId, module[0].id);

            const quiz = await db
                .select()
                .from(educationModuleQuizzes)
                .where(eq(educationModuleQuizzes.moduleId, module[0].id))
                .limit(1);

            if (quiz.length === 0) {
                throw ApiError.notFound('Quiz not found for this module');
            }

            const q = quiz[0];
            const questions = (q.questions as QuizQuestion[]) || [];

            // Strip correctAnswer before sending to frontend
            const safeQuestions = questions.map(({ correctAnswer: _removed, ...rest }) => rest);

            logger.info(`Module quiz retrieved for: ${moduleSlug}`);
            return {
                id: q.id,
                title: q.title,
                questionCount: q.questionCount,
                passThreshold: q.passThreshold,
                xpReward: q.xpReward,
                questions: safeQuestions,
            };
        } catch (error: any) {
            logger.error('Get module quiz error', { error: error.message, userId, moduleSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Submit module quiz answers — grade and award XP
     * POST /api/education/modules/:slug/quiz/submit
     */
    static async submitModuleQuiz(
        userId: string,
        moduleSlug: string,
        answers: { questionId: string; selectedAnswer: string }[]
    ) {
        try {
            logger.info(`Submitting module quiz for: ${moduleSlug}, user: ${userId}`);

            const module = await db
                .select()
                .from(educationModules)
                .where(eq(educationModules.slug, moduleSlug))
                .limit(1);

            if (module.length === 0) {
                throw ApiError.notFound('Module not found');
            }

            await this.assertModuleUnlocked(userId, module[0].id);

            const quiz = await db
                .select()
                .from(educationModuleQuizzes)
                .where(eq(educationModuleQuizzes.moduleId, module[0].id))
                .limit(1);

            if (quiz.length === 0) {
                throw ApiError.notFound('Quiz not found for this module');
            }

            const q = quiz[0];
            const questions = (q.questions as QuizQuestion[]) || [];

            // Grade the quiz server-side
            let correctCount = 0;
            const gradedAnswers = answers.map(answer => {
                const question = questions.find(ques => ques.id === answer.questionId);
                const isCorrect = question?.correctAnswer === answer.selectedAnswer;
                if (isCorrect) correctCount++;
                return {
                    questionId: answer.questionId,
                    selectedAnswer: answer.selectedAnswer,
                    correctAnswer: question?.correctAnswer,
                    isCorrect,
                };
            });

            const totalCount = questions.length;
            const score = Math.round((correctCount / totalCount) * 100);
            const passed = score >= q.passThreshold;

            // Check if XP was already awarded for this quiz
            const existingAttempts = await db
                .select()
                .from(userModuleQuizAttempts)
                .where(
                    and(
                        eq(userModuleQuizAttempts.userId, userId),
                        eq(userModuleQuizAttempts.quizId, q.id),
                        eq(userModuleQuizAttempts.xpAwarded, true)
                    )
                )
                .limit(1);

            const xpAlreadyAwarded = existingAttempts.length > 0;
            let xpAwarded = 0;

            // Save attempt
            await db.insert(userModuleQuizAttempts).values({
                userId,
                quizId: q.id,
                score,
                correctCount,
                totalCount,
                passed,
                xpAwarded: passed && !xpAlreadyAwarded,
                submittedAnswers: answers,
            });

            // Award XP only on first pass
            if (passed && !xpAlreadyAwarded) {
                xpAwarded = q.xpReward;
                await this.awardXp(
                    userId,
                    xpAwarded,
                    XP_REASONS.MODULE_QUIZ_PASS,
                    q.id,
                    `Passed module quiz: ${q.title}`
                );

                // Check badges after XP award
                await this.checkAndAwardBadges(userId);
            }

            logger.info(`Module quiz submitted: ${moduleSlug}, score: ${score}%, passed: ${passed}`);

            return {
                score,
                correctCount,
                totalCount,
                passed,
                passThreshold: q.passThreshold,
                xpAwarded,
                gradedAnswers,
                message: passed
                    ? 'Congratulations! You passed the quiz.'
                    : `You scored ${score}%. You need ${q.passThreshold}% to pass. Try again!`,
            };
        } catch (error: any) {
            logger.error('Submit module quiz error', { error: error.message, userId, moduleSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // LEVEL QUIZ
    // ============================================

    /**
     * Get level final quiz — questions WITHOUT correct answers
     * GET /api/education/levels/:slug/quiz
     */
    static async getLevelQuiz(userId: string, levelSlug: string) {
        try {
            logger.info(`Getting level quiz for: ${levelSlug}, user: ${userId}`);

            const level = await db
                .select()
                .from(educationLevels)
                .where(eq(educationLevels.slug, levelSlug))
                .limit(1);

            if (level.length === 0) {
                throw ApiError.notFound('Level not found');
            }

            await this.assertLevelUnlocked(userId, levelSlug);

            const quiz = await db
                .select()
                .from(educationLevelQuizzes)
                .where(eq(educationLevelQuizzes.levelId, level[0].id))
                .limit(1);

            if (quiz.length === 0) {
                throw ApiError.notFound('Level quiz not found');
            }

            const q = quiz[0];
            const questions = (q.questions as QuizQuestion[]) || [];

            // Strip correctAnswer before sending to frontend
            const safeQuestions = questions.map(({ correctAnswer: _removed, ...rest }) => rest);

            logger.info(`Level quiz retrieved for: ${levelSlug}`);
            return {
                id: q.id,
                title: q.title,
                questionCount: q.questionCount,
                passThreshold: q.passThreshold,
                xpReward: q.xpReward,
                questions: safeQuestions,
            };
        } catch (error: any) {
            logger.error('Get level quiz error', { error: error.message, userId, levelSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Submit level final quiz — grade, award XP, unlock next level
     * POST /api/education/levels/:slug/quiz/submit
     */
    static async submitLevelQuiz(
        userId: string,
        levelSlug: string,
        answers: { questionId: string; selectedAnswer: string }[]
    ) {
        try {
            logger.info(`Submitting level quiz for: ${levelSlug}, user: ${userId}`);

            const level = await db
                .select()
                .from(educationLevels)
                .where(eq(educationLevels.slug, levelSlug))
                .limit(1);

            if (level.length === 0) {
                throw ApiError.notFound('Level not found');
            }

            await this.assertLevelUnlocked(userId, levelSlug);

            const quiz = await db
                .select()
                .from(educationLevelQuizzes)
                .where(eq(educationLevelQuizzes.levelId, level[0].id))
                .limit(1);

            if (quiz.length === 0) {
                throw ApiError.notFound('Level quiz not found');
            }

            const q = quiz[0];
            const questions = (q.questions as QuizQuestion[]) || [];

            // Grade the quiz server-side
            let correctCount = 0;
            const gradedAnswers = answers.map(answer => {
                const question = questions.find(ques => ques.id === answer.questionId);
                const isCorrect = question?.correctAnswer === answer.selectedAnswer;
                if (isCorrect) correctCount++;
                return {
                    questionId: answer.questionId,
                    selectedAnswer: answer.selectedAnswer,
                    correctAnswer: question?.correctAnswer,
                    isCorrect,
                };
            });

            const totalCount = questions.length;
            const score = Math.round((correctCount / totalCount) * 100);
            const passed = score >= q.passThreshold;

            // Check if XP was already awarded (first pass only)
            const existingPass = await db
                .select()
                .from(userLevelQuizAttempts)
                .where(
                    and(
                        eq(userLevelQuizAttempts.userId, userId),
                        eq(userLevelQuizAttempts.quizId, q.id),
                        eq(userLevelQuizAttempts.xpAwarded, true)
                    )
                )
                .limit(1);

            const xpAlreadyAwarded = existingPass.length > 0;
            let xpAwarded = 0;
            let nextLevelUnlocked = false;
            let nextLevelSlug: string | null = null;

            // Find next level to unlock
            if (passed) {
                const nextLevel = await db
                    .select()
                    .from(educationLevels)
                    .where(eq(educationLevels.order, level[0].order + 1))
                    .limit(1);

                if (nextLevel.length > 0 && nextLevel[0].isActive) {
                    nextLevelSlug = nextLevel[0].slug;

                    // Unlock next level if not already unlocked
                    const progress = await this.getOrCreateProgress(userId);
                    const unlockedLevels = (progress.unlockedLevels as string[]) || ['beginner'];

                    if (!unlockedLevels.includes(nextLevelSlug)) {
                        const updatedLevels = [...unlockedLevels, nextLevelSlug];
                        await db
                            .update(userEducationProgress)
                            .set({
                                unlockedLevels: updatedLevels,
                                currentLevelSlug: nextLevelSlug,
                                updatedAt: new Date(),
                            })
                            .where(eq(userEducationProgress.userId, userId));

                        nextLevelUnlocked = true;
                        logger.info(`Level unlocked: ${nextLevelSlug} for user: ${userId}`);
                    }
                }

                // Award XP only on first pass
                if (!xpAlreadyAwarded) {
                    xpAwarded = q.xpReward;
                    await this.awardXp(
                        userId,
                        xpAwarded,
                        XP_REASONS.LEVEL_QUIZ_PASS,
                        q.id,
                        `Passed level quiz: ${q.title}`
                    );

                    // Check badges after XP award
                    await this.checkAndAwardBadges(userId);
                }
            }

            // Save attempt
            await db.insert(userLevelQuizAttempts).values({
                userId,
                quizId: q.id,
                score,
                correctCount,
                totalCount,
                passed,
                xpAwarded: passed && !xpAlreadyAwarded,
                levelUnlocked: nextLevelUnlocked,
                submittedAnswers: answers,
            });

            logger.info(`Level quiz submitted: ${levelSlug}, score: ${score}%, passed: ${passed}`);

            return {
                score,
                correctCount,
                totalCount,
                passed,
                passThreshold: q.passThreshold,
                xpAwarded,
                nextLevelUnlocked,
                nextLevelSlug,
                gradedAnswers,
                message: passed
                    ? nextLevelUnlocked
                        ? `Congratulations! You passed and unlocked the ${nextLevelSlug} level!`
                        : 'Congratulations! You passed the quiz.'
                    : `You scored ${score}%. You need ${q.passThreshold}% to pass. Try again!`,
            };
        } catch (error: any) {
            logger.error('Submit level quiz error', { error: error.message, userId, levelSlug });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // PROGRESS & GAMIFICATION
    // ============================================

    /**
     * Get full user progress summary
     * GET /api/education/progress
     */
    static async getProgress(userId: string) {
        try {
            logger.info(`Getting education progress for user: ${userId}`);

            const progress = await this.getOrCreateProgress(userId);

            const completedLessons = (progress.completedLessons as string[]) || [];
            const completedModules = (progress.completedModules as string[]) || [];
            const unlockedLevels = (progress.unlockedLevels as string[]) || ['beginner'];

            // Get user badges
            const badges = await db
                .select()
                .from(userBadges)
                .where(eq(userBadges.userId, userId))
                .orderBy(desc(userBadges.earnedAt));

            const continueLearning = await this.getContinueLearning(unlockedLevels, completedLessons);

            logger.info(`Progress retrieved for user: ${userId}`);

            return {
                totalXp: progress.totalXp,
                currentLevelSlug: progress.currentLevelSlug,
                streak: progress.streak,
                lastActiveDate: progress.lastActiveDate,
                completedLessonsCount: completedLessons.length,
                completedModulesCount: completedModules.length,
                unlockedLevels,
                continueLearning,
                badges: badges.map(b => ({
                    slug: b.badgeSlug,
                    name: b.badgeName,
                    description: b.description,
                    earnedAt: b.earnedAt,
                })),
            };
        } catch (error: any) {
            logger.error('Get progress error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Get global leaderboard — top users by XP
     * GET /api/education/leaderboard
     */
    static async getLeaderboard(userId: string, limit: number = 10) {
        try {
            logger.info(`Getting leaderboard for user: ${userId}`);

            // Get top users by XP
            const topUsers = await db
                .select({
                    userId: userEducationProgress.userId,
                    totalXp: userEducationProgress.totalXp,
                    currentLevelSlug: userEducationProgress.currentLevelSlug,
                    firstName: users.firstName,
                    lastName: users.lastName,
                    picture: users.picture,
                })
                .from(userEducationProgress)
                .innerJoin(users, eq(users.id, userEducationProgress.userId))
                .orderBy(desc(userEducationProgress.totalXp))
                .limit(limit);

            // Find current user rank
            const allUsers = await db
                .select({ userId: userEducationProgress.userId })
                .from(userEducationProgress)
                .orderBy(desc(userEducationProgress.totalXp));

            const userRank = allUsers.findIndex(u => u.userId === userId) + 1;

            const result = topUsers.map((u, index) => ({
                rank: index + 1,
                userId: u.userId,
                firstName: u.firstName,
                lastName: u.lastName,
                picture: u.picture,
                totalXp: u.totalXp,
                currentLevelSlug: u.currentLevelSlug,
                isCurrentUser: u.userId === userId,
            }));

            logger.info(`Leaderboard retrieved, user rank: ${userRank}`);
            return {
                leaderboard: result,
                userRank,
            };
        } catch (error: any) {
            logger.error('Get leaderboard error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Get user badges
     * GET /api/education/badges
     */
    static async getBadges(userId: string) {
        try {
            logger.info(`Getting badges for user: ${userId}`);

            const earned = await db
                .select()
                .from(userBadges)
                .where(eq(userBadges.userId, userId))
                .orderBy(desc(userBadges.earnedAt));

            const earnedSlugs = new Set(earned.map(b => b.badgeSlug));

            // Return all badges with earned/locked status
            const allBadges = BADGE_DEFINITIONS.map(badge => ({
                slug: badge.slug,
                name: badge.name,
                description: badge.description,
                isEarned: earnedSlugs.has(badge.slug),
                earnedAt: earned.find(b => b.badgeSlug === badge.slug)?.earnedAt || null,
            }));

            logger.info(`Retrieved badges for user: ${userId}`);
            return allBadges;
        } catch (error: any) {
            logger.error('Get badges error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    // ============================================
    // DAILY CHALLENGE
    // 5 questions picked by the user's current level
    // 80% to pass — max 3 attempts per UTC day
    // XP: 150 (attempt 1) / 100 (attempt 2) / 50 (attempt 3) — only on a pass
    // ============================================

    /**
     * Get today's challenge row for the user — creates it if missing
     * Picks the earliest row so duplicates (double request) converge on one
     */
    private static async getOrCreateTodayChallenge(userId: string, today: string) {
        const findToday = () => db
            .select()
            .from(userDailyChallenges)
            .where(
                and(
                    eq(userDailyChallenges.userId, userId),
                    eq(userDailyChallenges.challengeDate, today)
                )
            )
            .orderBy(asc(userDailyChallenges.createdAt), asc(userDailyChallenges.id))
            .limit(1);

        const existing = await findToday();
        if (existing.length > 0) {
            return existing[0];
        }

        // Create today's challenge
        const challenges = [
            { title: 'Slay the Bear Daily Quiz', description: 'Answer 5 questions picked for your level. Score 80% to earn XP!' },
            { title: 'Daily Market Mind Challenge', description: 'Five questions to sharpen your investing knowledge. Beat the bear!' },
            { title: 'Your Daily Finance Workout', description: 'A quick 5-question workout matched to your learning level.' },
            { title: 'Five Questions, One Goal', description: 'Get 4 out of 5 right to complete today\'s challenge.' },
            { title: 'Sharpen Your Investing Skills', description: 'Test what you have learned with questions for your level.' },
            { title: 'Test Your Money Smarts', description: 'Quick-fire questions on the topics you are learning right now.' },
            { title: 'Beat the Bear Today', description: 'Pass today\'s quiz to keep your learning momentum going.' },
        ];

        // Pick a challenge based on day of year to rotate them
        const dayOfYear = Math.floor(
            (new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
        );
        const challenge = challenges[dayOfYear % challenges.length];

        await db
            .insert(userDailyChallenges)
            .values({
                userId,
                challengeDate: today,
                title: challenge.title,
                description: challenge.description,
                xpReward: DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[0],
                completed: false,
            });

        logger.info(`Daily challenge created for user: ${userId}`);

        // Re-read so a parallel request always resolves to the same row
        const created = await findToday();
        return created[0];
    }

    /**
     * Get today's daily challenge for user — with attempts info
     * GET /api/education/daily-challenge
     */
    static async getDailyChallenge(userId: string) {
        try {
            logger.info(`Getting daily challenge for user: ${userId}`);

            const today = new Date().toISOString().split('T')[0];
            const challenge = await this.getOrCreateTodayChallenge(userId, today);

            const attempts = await db
                .select()
                .from(userDailyChallengeAttempts)
                .where(eq(userDailyChallengeAttempts.challengeId, challenge.id))
                .orderBy(asc(userDailyChallengeAttempts.attemptNumber));

            const maxAttempts = DAILY_CHALLENGE_CONFIG.MAX_ATTEMPTS;
            const attemptsUsed = attempts.length;
            const attemptsRemaining = Math.max(0, maxAttempts - attemptsUsed);
            const inProgress = attempts.find(a => a.status === DAILY_ATTEMPT_STATUS.IN_PROGRESS);
            const xpEarned = attempts.reduce((sum, a) => sum + a.xpAwarded, 0);

            // XP for the attempt the user would play next (0 when nothing is left)
            let nextAttemptXp = 0;
            if (!challenge.completed) {
                if (inProgress) {
                    nextAttemptXp = DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[inProgress.attemptNumber - 1] ?? 0;
                } else if (attemptsUsed < maxAttempts) {
                    nextAttemptXp = DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[attemptsUsed] ?? 0;
                }
            }

            return {
                ...challenge,
                // xpReward = what the card should show: XP earned once passed, otherwise next attempt's XP
                xpReward: challenge.completed ? xpEarned : nextAttemptXp,
                maxAttempts,
                attemptsUsed,
                attemptsRemaining,
                nextAttemptXp,
                xpEarned,
                hasInProgressAttempt: !!inProgress,
                questionCount: DAILY_CHALLENGE_CONFIG.QUESTION_COUNT,
                passThreshold: DAILY_CHALLENGE_CONFIG.PASS_THRESHOLD,
            };
        } catch (error: any) {
            logger.error('Get daily challenge error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Pick the questions for a new attempt
     * Rules: user's level pool first (then lower levels if the pool is too small),
     * never repeat a question already used today, prefer questions not seen in
     * the last RECENT_DAYS days, then the ones seen longest ago
     */
    private static async pickDailyChallengeQuestions(
        userId: string,
        levelSlug: string,
        today: string,
        usedTodayIds: Set<string>
    ) {
        const levelOrder = ['beginner', 'intermediate', 'advanced', 'expert', 'master'];
        const levelIndex = Math.max(0, levelOrder.indexOf(levelSlug));
        // User's level first, then lower levels (closest first)
        const tiers = levelOrder.slice(0, levelIndex + 1).reverse();

        const bank = await db
            .select()
            .from(dailyChallengeQuestions)
            .where(
                and(
                    eq(dailyChallengeQuestions.isActive, true),
                    inArray(dailyChallengeQuestions.levelSlug, tiers)
                )
            );

        // When each question was last shown to this user (previous days only)
        const cutoff = new Date();
        cutoff.setUTCDate(cutoff.getUTCDate() - DAILY_CHALLENGE_CONFIG.RECENT_DAYS);
        const cutoffDate = cutoff.toISOString().split('T')[0];

        const recentAttempts = await db
            .select({
                challengeDate: userDailyChallengeAttempts.challengeDate,
                questionIds: userDailyChallengeAttempts.questionIds,
            })
            .from(userDailyChallengeAttempts)
            .where(
                and(
                    eq(userDailyChallengeAttempts.userId, userId),
                    gte(userDailyChallengeAttempts.challengeDate, cutoffDate)
                )
            );

        const lastSeen = new Map<string, string>();
        for (const attempt of recentAttempts) {
            for (const id of (attempt.questionIds as string[]) || []) {
                const prev = lastSeen.get(id);
                if (!prev || attempt.challengeDate > prev) {
                    lastSeen.set(id, attempt.challengeDate);
                }
            }
        }

        const shuffle = <T>(items: T[]): T[] => {
            const copy = [...items];
            for (let i = copy.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [copy[i], copy[j]] = [copy[j], copy[i]];
            }
            return copy;
        };

        const count = DAILY_CHALLENGE_CONFIG.QUESTION_COUNT;
        const picked: typeof bank = [];

        // Fill from each tier in order — never-seen first, then oldest-seen
        for (const tier of tiers) {
            if (picked.length >= count) break;

            const candidates = bank.filter(q => q.levelSlug === tier && !usedTodayIds.has(q.id));
            const unseen = shuffle(candidates.filter(q => !lastSeen.has(q.id)));
            const seen = shuffle(candidates.filter(q => lastSeen.has(q.id)))
                .sort((a, b) => lastSeen.get(a.id)!.localeCompare(lastSeen.get(b.id)!));

            for (const q of [...unseen, ...seen]) {
                if (picked.length >= count) break;
                picked.push(q);
            }
        }

        // Last resort: bank is too small — reuse questions from earlier attempts today
        if (picked.length < count) {
            const pickedIds = new Set(picked.map(q => q.id));
            const reuse = shuffle(bank.filter(q => !pickedIds.has(q.id)));
            for (const q of reuse) {
                if (picked.length >= count) break;
                picked.push(q);
            }
        }

        if (picked.length < count) {
            throw ApiError.internal('Not enough daily challenge questions available');
        }

        return shuffle(picked);
    }

    /**
     * Format an attempt's questions for the frontend — WITHOUT correct answers
     */
    private static async buildDailyAttemptResponse(
        attempt: typeof userDailyChallengeAttempts.$inferSelect,
        challenge: typeof userDailyChallenges.$inferSelect
    ) {
        const ids = (attempt.questionIds as string[]) || [];
        const rows = await db
            .select()
            .from(dailyChallengeQuestions)
            .where(inArray(dailyChallengeQuestions.id, ids));

        // Keep the order the attempt was created with
        const questions = ids
            .map(id => rows.find(r => r.id === id))
            .filter((q): q is typeof rows[number] => !!q)
            .map(q => ({
                id: q.id,
                question: q.question,
                options: q.options,
            }));

        return {
            attemptId: attempt.id,
            attemptNumber: attempt.attemptNumber,
            maxAttempts: DAILY_CHALLENGE_CONFIG.MAX_ATTEMPTS,
            xpIfPassed: DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[attempt.attemptNumber - 1] ?? 0,
            passThreshold: DAILY_CHALLENGE_CONFIG.PASS_THRESHOLD,
            levelSlug: attempt.levelSlug,
            title: challenge.title,
            description: challenge.description,
            totalQuestions: questions.length,
            questions,
        };
    }

    /**
     * Start (or resume) today's challenge attempt — questions WITHOUT correct answers
     * GET /api/education/daily-challenge/quiz
     */
    static async startDailyChallengeAttempt(userId: string) {
        try {
            logger.info(`Starting daily challenge attempt for user: ${userId}`);

            const today = new Date().toISOString().split('T')[0];
            const challenge = await this.getOrCreateTodayChallenge(userId, today);

            if (challenge.completed) {
                throw ApiError.conflict('You have already completed today\'s challenge. Come back tomorrow!');
            }

            const attempts = await db
                .select()
                .from(userDailyChallengeAttempts)
                .where(eq(userDailyChallengeAttempts.challengeId, challenge.id))
                .orderBy(asc(userDailyChallengeAttempts.attemptNumber));

            // Resume an unfinished attempt — same questions, no extra attempt used
            const inProgress = attempts.find(a => a.status === DAILY_ATTEMPT_STATUS.IN_PROGRESS);
            if (inProgress) {
                return await this.buildDailyAttemptResponse(inProgress, challenge);
            }

            if (attempts.length >= DAILY_CHALLENGE_CONFIG.MAX_ATTEMPTS) {
                throw ApiError.badRequest('No attempts left today. A new challenge starts at midnight UTC.');
            }

            const progress = await this.getOrCreateProgress(userId);
            const levelSlug = progress.currentLevelSlug || 'beginner';

            const usedTodayIds = new Set<string>();
            for (const a of attempts) {
                for (const id of (a.questionIds as string[]) || []) usedTodayIds.add(id);
            }

            const picked = await this.pickDailyChallengeQuestions(userId, levelSlug, today, usedTodayIds);

            let attempt: typeof userDailyChallengeAttempts.$inferSelect;
            try {
                const [created] = await db
                    .insert(userDailyChallengeAttempts)
                    .values({
                        userId,
                        challengeId: challenge.id,
                        challengeDate: today,
                        attemptNumber: attempts.length + 1,
                        levelSlug,
                        questionIds: picked.map(q => q.id),
                        status: DAILY_ATTEMPT_STATUS.IN_PROGRESS,
                        totalCount: picked.length,
                    })
                    .returning();
                attempt = created;
            } catch (insertError: any) {
                // Two requests started at the same time — the unique index stopped the second one
                const raced = await db
                    .select()
                    .from(userDailyChallengeAttempts)
                    .where(
                        and(
                            eq(userDailyChallengeAttempts.challengeId, challenge.id),
                            eq(userDailyChallengeAttempts.status, DAILY_ATTEMPT_STATUS.IN_PROGRESS)
                        )
                    )
                    .limit(1);
                if (raced.length === 0) throw insertError;
                attempt = raced[0];
            }

            logger.info(`Daily challenge attempt ${attempt.attemptNumber} started for user: ${userId}`);
            return await this.buildDailyAttemptResponse(attempt, challenge);
        } catch (error: any) {
            logger.error('Start daily challenge error', { error: error.message, userId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Submit a daily challenge attempt — graded server-side
     * POST /api/education/daily-challenge/submit
     */
    static async submitDailyChallenge(
        userId: string,
        attemptId: string,
        answers: { questionId: string; selectedAnswer: string }[]
    ) {
        try {
            logger.info(`Submitting daily challenge attempt: ${attemptId}, user: ${userId}`);

            if (typeof attemptId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(attemptId)) {
                throw ApiError.badRequest('A valid attemptId is required');
            }

            if (!Array.isArray(answers)) {
                throw ApiError.badRequest('Answers must be an array');
            }

            const today = new Date().toISOString().split('T')[0];

            const found = await db
                .select()
                .from(userDailyChallengeAttempts)
                .where(
                    and(
                        eq(userDailyChallengeAttempts.id, attemptId),
                        eq(userDailyChallengeAttempts.userId, userId)
                    )
                )
                .limit(1);

            if (found.length === 0) {
                throw ApiError.notFound('Attempt not found');
            }

            const attempt = found[0];

            if (attempt.status === DAILY_ATTEMPT_STATUS.SUBMITTED) {
                throw ApiError.conflict('This attempt was already submitted');
            }

            if (attempt.challengeDate !== today) {
                throw ApiError.badRequest('This challenge has expired. Start today\'s challenge instead.');
            }

            // Load the attempt's questions (with correct answers) in attempt order
            const ids = (attempt.questionIds as string[]) || [];
            const rows = await db
                .select()
                .from(dailyChallengeQuestions)
                .where(inArray(dailyChallengeQuestions.id, ids));
            const questions = ids
                .map(id => rows.find(r => r.id === id))
                .filter((q): q is typeof rows[number] => !!q);

            // Grade server-side — unanswered questions count as wrong
            let correctCount = 0;
            const gradedAnswers = questions.map(question => {
                const given = answers.find(a => a.questionId === question.id);
                const selectedAnswer = given?.selectedAnswer ? String(given.selectedAnswer).toUpperCase() : null;
                const isCorrect = selectedAnswer === question.correctAnswer;
                if (isCorrect) correctCount++;
                return {
                    questionId: question.id,
                    question: question.question,
                    options: question.options,
                    selectedAnswer,
                    correctAnswer: question.correctAnswer,
                    isCorrect,
                    explanation: question.explanation,
                };
            });

            const totalCount = questions.length;
            const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
            const passed = score >= DAILY_CHALLENGE_CONFIG.PASS_THRESHOLD;

            // Make sure the progress row exists before XP is added
            await this.getOrCreateProgress(userId);

            const tierXp = DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[attempt.attemptNumber - 1] ?? 0;
            let xpAwarded = 0;

            await db.transaction(async (tx) => {
                // Pass → mark the challenge complete (only if not already complete)
                if (passed) {
                    const completedRows = await tx
                        .update(userDailyChallenges)
                        .set({
                            completed: true,
                            completedAt: new Date(),
                            xpReward: tierXp,
                            updatedAt: new Date(),
                        })
                        .where(
                            and(
                                eq(userDailyChallenges.id, attempt.challengeId),
                                eq(userDailyChallenges.completed, false)
                            )
                        )
                        .returning({ id: userDailyChallenges.id });

                    xpAwarded = completedRows.length > 0 ? tierXp : 0;
                }

                // Close the attempt — only if still in progress (blocks double submit)
                const closed = await tx
                    .update(userDailyChallengeAttempts)
                    .set({
                        status: DAILY_ATTEMPT_STATUS.SUBMITTED,
                        score,
                        correctCount,
                        totalCount,
                        passed,
                        xpAwarded,
                        submittedAnswers: answers,
                        submittedAt: new Date(),
                        updatedAt: new Date(),
                    })
                    .where(
                        and(
                            eq(userDailyChallengeAttempts.id, attempt.id),
                            eq(userDailyChallengeAttempts.status, DAILY_ATTEMPT_STATUS.IN_PROGRESS)
                        )
                    )
                    .returning({ id: userDailyChallengeAttempts.id });

                if (closed.length === 0) {
                    // Another request submitted it first — roll everything back
                    throw ApiError.conflict('This attempt was already submitted');
                }

                // Award XP + log to the immutable ledger
                if (xpAwarded > 0) {
                    await tx
                        .update(userEducationProgress)
                        .set({
                            totalXp: sql`${userEducationProgress.totalXp} + ${xpAwarded}`,
                            updatedAt: new Date(),
                        })
                        .where(eq(userEducationProgress.userId, userId));

                    await tx.insert(xpLedger).values({
                        userId,
                        amount: xpAwarded,
                        reason: XP_REASONS.DAILY_CHALLENGE,
                        referenceId: attempt.challengeId,
                        description: `Passed daily challenge (attempt ${attempt.attemptNumber})`,
                    });
                }
            });

            // Check badges after XP award
            if (xpAwarded > 0) {
                await this.checkAndAwardBadges(userId);
            }

            const attemptsUsed = attempt.attemptNumber;
            const attemptsRemaining = passed
                ? 0
                : Math.max(0, DAILY_CHALLENGE_CONFIG.MAX_ATTEMPTS - attemptsUsed);
            const nextAttemptXp = attemptsRemaining > 0
                ? (DAILY_CHALLENGE_CONFIG.XP_BY_ATTEMPT[attemptsUsed] ?? 0)
                : 0;

            logger.info(`Daily challenge submitted: attempt ${attempt.attemptNumber}, score: ${score}%, passed: ${passed}, XP: ${xpAwarded}`);

            let message: string;
            if (passed) {
                message = `Challenge complete! You earned ${xpAwarded} XP.`;
            } else if (attemptsRemaining > 0) {
                message = `You scored ${score}%. You need ${DAILY_CHALLENGE_CONFIG.PASS_THRESHOLD}% to pass. You have ${attemptsRemaining} attempt${attemptsRemaining === 1 ? '' : 's'} left today.`;
            } else {
                message = `You scored ${score}%. No attempts left today — a new challenge starts at midnight UTC.`;
            }

            return {
                score,
                correctCount,
                totalCount,
                passed,
                passThreshold: DAILY_CHALLENGE_CONFIG.PASS_THRESHOLD,
                xpAwarded,
                attemptNumber: attempt.attemptNumber,
                attemptsUsed,
                attemptsRemaining,
                maxAttempts: DAILY_CHALLENGE_CONFIG.MAX_ATTEMPTS,
                nextAttemptXp,
                challengeCompleted: passed,
                gradedAnswers,
                message,
            };
        } catch (error: any) {
            logger.error('Submit daily challenge error', { error: error.message, userId, attemptId });
            throw error instanceof ApiError ? error : ApiError.internal(error.message);
        }
    }

    /**
     * Old "tap to complete" endpoint — closed. XP is now earned only by passing the quiz
     * POST /api/education/daily-challenge/complete
     */
    static async completeDailyChallenge(_userId: string): Promise<{ message: string }> {
        throw ApiError.badRequest('The daily challenge must be completed by passing the quiz.');
    }
}

export default EducationService;