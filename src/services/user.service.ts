import { db } from '../db';
import { users, subscriptions, subscriptionEntries, iapTransactions, billingRecordsArchive } from '../db/schema';
import { eq, desc } from 'drizzle-orm';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';
import { Plan } from '../constants/enums';
import type { UserResponse } from '../types';
import type { Location } from '../types/user/location.types';
import { stripe } from './stripe.service';
import { PasswordUtil } from '../utils/password';
import { RevocationService } from '../utils/redis';
import { deleteUserFolderFromSupabase } from '../utils/fileUpload';
import { EmailService } from './email.service';

export class UserService {
  /**
   * Get User Profile
   * Converts: /api/users/profile
   */
  static async getUserProfile(userId: string): Promise<UserResponse> {
    try {
      logger.info(`Getting profile for user: ${userId}`);

      const existingUser = await db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
          phone: users.phone,
          location: users.location,
          picture: users.picture,
          isVerified: users.isVerified,
          plan: users.plan,
          referralCode: users.referralCode,
          referralCount: users.referralCount,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existingUser.length === 0) {
        throw ApiError.notFound('User does not exist');
      }

      const user = existingUser[0];

      logger.info(`Profile retrieved for: ${user.email}`);

      return {
        ...user,
        plan: user.plan as Plan,
      };
    } catch (error: any) {
      logger.error('Get profile error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Update User Profile
   * Converts: /api/users/update-user
   */
  static async updateUserProfile(
    userId: string,
    firstName?: string,
    lastName?: string,
    phone?: string,
    location?: Location
  ): Promise<{ message: string }> {
    try {
      logger.info(`Updating profile for user: ${userId}`);

      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existingUser.length === 0) {
        throw ApiError.notFound('User not found');
      }

      const updateData: any = { updatedAt: new Date() };
      if (firstName !== undefined) updateData.firstName = firstName;
      if (lastName !== undefined) updateData.lastName = lastName;
      if (phone !== undefined) updateData.phone = phone;
      if (location !== undefined) updateData.location = location;

      await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, userId));

      logger.info(`Profile updated for user: ${userId}`);

      return {
        message: 'Profile updated successfully',
      };
    } catch (error: any) {
      logger.error('Update profile error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  static async updateProfilePicture(
    userId: string,
    pictureUrl: string
  ): Promise<{ message: string; picture: string }> {
    try {
      logger.info(`Updating profile picture for user: ${userId}`);

      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existingUser.length === 0) {
        throw ApiError.notFound('User not found');
      }

      await db
        .update(users)
        .set({
          picture: pictureUrl,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      logger.info(`Profile picture updated for user: ${userId}`);

      return {
        message: 'Profile picture updated successfully',
        picture: pictureUrl,
      };
    } catch (error: any) {
      logger.error('Update profile picture error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
     * Get User's Latest Subscription
     * Includes pending downgrade info from Stripe metadata
     */
  static async getUserSubscription(userId: string): Promise<any> {
    try {
      logger.info(`Getting subscription for user: ${userId}`);

      const userSubscription = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      if (userSubscription.length === 0) {
        throw ApiError.notFound('No subscription found');
      }

      const subscription = userSubscription[0];

      // ── Check Stripe for pending downgrade metadata ───────────────────
      let pendingDowngrade = null;
      let cancelAtPeriodEnd = false;

      try {
        const user = await db
          .select()
          .from(users)
          .where(eq(users.id, userId))
          .limit(1);

        if (user.length > 0 && user[0].customerId) {
          const stripeSubscriptions = await stripe.subscriptions.list({
            customer: user[0].customerId,
            status: 'active',
            limit: 1,
          });

          if (stripeSubscriptions.data.length > 0) {
            const stripeSub = stripeSubscriptions.data[0];
            if (stripeSub.metadata?.pending_downgrade === 'true') {
              pendingDowngrade = {
                plan: stripeSub.metadata.pending_plan,
                period: stripeSub.metadata.pending_period,
                effectiveDate: subscription.endDate,
              };
            }
            cancelAtPeriodEnd = (stripeSub as any).cancel_at_period_end === true;
          }
        }
      } catch (stripeError: any) {
        // Don't fail the whole request if Stripe check fails
        logger.warn('Could not fetch Stripe metadata for pending downgrade', {
          userId,
          error: stripeError.message,
        });
      }

      logger.info(`Subscription found for user: ${userId}`);

      return {
        ...subscription,
        pendingDowngrade,
        cancelAtPeriodEnd,
      };
    } catch (error: any) {
      logger.error('Get subscription error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Get User's Billing Details (Invoice History)
   * Converts: /api/users/get-user-billing-detail
   */
  static async getUserBillingDetails(userId: string): Promise<any[]> {
    try {
      logger.info(`Getting billing details for user: ${userId}`);

      // First get user's subscription
      const userSubscription = await db
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      if (userSubscription.length === 0) {
        logger.info(`No subscription found for user: ${userId}`);
        return [];
      }

      const subscription = userSubscription[0];

      // Get all subscription entries (invoices) for this subscription
      const invoices = await db
        .select()
        .from(subscriptionEntries)
        .where(eq(subscriptionEntries.subscriptionId, subscription.id))
        .orderBy(desc(subscriptionEntries.createdAt)); // Most recent first

      logger.info(`Retrieved ${invoices.length} invoices for user: ${userId}`);

      return invoices;
    } catch (error: any) {
      logger.error('Get billing details error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Get User by ID (Internal use - includes all fields)
   */
  static async getUserById(userId: string) {
    try {
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existingUser.length === 0) {
        throw ApiError.notFound('User not found');
      }

      return existingUser[0];
    } catch (error: any) {
      logger.error('Get user by ID error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Get User by Email (Internal use)
   */
  static async getUserByEmail(email: string) {
    try {
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingUser.length === 0) {
        return null;
      }

      return existingUser[0];
    } catch (error: any) {
      logger.error('Get user by email error', { error: error.message, email });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Update User Plan (Used by Stripe webhooks)
   */
  static async updateUserPlan(userId: string, plan: Plan): Promise<void> {
    try {
      logger.info(`Updating plan for user ${userId} to ${plan}`);

      await db
        .update(users)
        .set({
          plan,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      logger.info(`Plan updated successfully for user: ${userId}`);
    } catch (error: any) {
      logger.error('Update user plan error', { error: error.message, userId, plan });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Update User Stripe Customer ID
   */
  static async updateCustomerId(userId: string, customerId: string): Promise<void> {
    try {
      logger.info(`Updating Stripe customer ID for user: ${userId}`);

      await db
        .update(users)
        .set({
          customerId,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      logger.info(`Customer ID updated for user: ${userId}`);
    } catch (error: any) {
      logger.error('Update customer ID error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  // ── Account deletion ─────────────────────────────────────────────────────

  /**
   * Stripe subscriptions that are still live for a customer
   * (anything that is not already canceled / expired).
   */
  private static async getLiveStripeSubscriptions(customerId: string) {
    const list = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 100,
    });

    return list.data.filter(
      (sub) => sub.status !== 'canceled' && sub.status !== 'incomplete_expired'
    );
  }

  /**
   * The user's currently active Apple / Google subscription, if any.
   * These can only be cancelled by the user in the App Store / Play Store.
   */
  private static async getActiveIapTransaction(userId: string) {
    const rows = await db
      .select()
      .from(iapTransactions)
      .where(eq(iapTransactions.userId, userId));

    const now = new Date();

    return (
      rows.find((row) => {
        const status = row.status as string;
        if (status === 'grace_period') return true;
        if (status !== 'active') return false;
        return !row.expiryDate || new Date(row.expiryDate) > now;
      }) ?? null
    );
  }

  /**
   * Account Deletion — pre-check
   * Lets the client show the right warning before asking the user to confirm.
   */
  static async getAccountDeletionInfo(userId: string): Promise<{
    hasStripeSubscription: boolean;
    hasIapSubscription: boolean;
    iapPlatform: string | null;
    planEndDate: Date | null;
  }> {
    try {
      logger.info(`Getting account deletion info for user: ${userId}`);

      const user = await this.getUserById(userId);

      let hasStripeSubscription = false;
      if (user.customerId) {
        try {
          const liveSubs = await this.getLiveStripeSubscriptions(user.customerId);
          hasStripeSubscription = liveSubs.length > 0;
        } catch (stripeError: any) {
          // Don't block the pre-check — deletion itself re-checks Stripe
          logger.warn('Could not check Stripe subscriptions for deletion info', {
            userId,
            error: stripeError.message,
          });
        }
      }

      const activeIap = await this.getActiveIapTransaction(userId);

      const localSubscription = await db
        .select({ endDate: subscriptions.endDate })
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      return {
        hasStripeSubscription,
        hasIapSubscription: !!activeIap,
        iapPlatform: activeIap ? (activeIap.platform as string) : null,
        planEndDate: localSubscription[0]?.endDate ?? null,
      };
    } catch (error: any) {
      logger.error('Get account deletion info error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }

  /**
   * Delete Account (permanent)
   *
   * Order matters:
   *  1. verify password
   *  2. cancel Stripe subscriptions immediately — if this fails we stop, so a
   *     user is never left deleted-but-still-billed
   *  3. copy payment facts into billing_records_archive (no personal data), then
   *     delete the user row — every linked table is removed by ON DELETE CASCADE
   *  4. best-effort cleanup (sessions, profile pictures) — never fails the request
   */
  static async deleteAccount(
    userId: string,
    password: string
  ): Promise<{
    message: string;
    stripeSubscriptionCancelled: boolean;
    hasActiveIapSubscription: boolean;
    iapPlatform: string | null;
  }> {
    try {
      logger.info(`Account deletion requested for user: ${userId}`);

      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

      if (existingUser.length === 0) {
        throw ApiError.notFound('User not found');
      }

      const user = existingUser[0];

      // 1. Verify password (400, not 401 — a 401 would make the web client
      //    try a token refresh and redirect to login)
      const validPassword = await PasswordUtil.compare(password, user.password);
      if (!validPassword) {
        throw ApiError.badRequest('Incorrect password. Please try again.');
      }

      // Apple / Google subscriptions can't be cancelled from our side
      const activeIap = await this.getActiveIapTransaction(userId);

      // 2. Cancel Stripe subscriptions immediately (no refund, no final invoice)
      let stripeSubscriptionCancelled = false;
      if (user.customerId) {
        let liveSubs;
        try {
          liveSubs = await this.getLiveStripeSubscriptions(user.customerId);
        } catch (stripeError: any) {
          logger.error('Account deletion: could not list Stripe subscriptions', {
            userId,
            error: stripeError.message,
          });
          throw ApiError.internal(
            'We could not verify your subscription status. Your account was not deleted. Please try again.'
          );
        }

        for (const sub of liveSubs) {
          try {
            await stripe.subscriptions.cancel(sub.id);
            stripeSubscriptionCancelled = true;
          } catch (stripeError: any) {
            // Already gone on Stripe's side — nothing to cancel
            if (stripeError?.code === 'resource_missing') continue;

            logger.error('Account deletion: Stripe cancel failed', {
              userId,
              subscriptionId: sub.id,
              error: stripeError.message,
            });
            throw ApiError.internal(
              'We could not cancel your subscription. Your account was not deleted. Please try again.'
            );
          }
        }
      }

      // 3. Delete the user — cascades to subscriptions, billing entries, IAP
      //    transactions, referrals, calculator history, Tradier connection and
      //    all education data (progress, XP, badges, quiz + daily challenge attempts)
      await db.transaction(async (tx) => {
        // Keep only what accounting / compliance needs: copy payment facts (no name,
        // email or user link) into billing_records_archive before the cascade removes them
        const stripeRows = await tx
          .select({
            externalId: subscriptionEntries.invoiceId,
            plan: subscriptions.plan,
            period: subscriptions.period,
            amount: subscriptionEntries.amount,
            status: subscriptionEntries.status,
            periodStart: subscriptionEntries.startDate,
            periodEnd: subscriptionEntries.endDate,
            paidAt: subscriptionEntries.createdAt,
          })
          .from(subscriptionEntries)
          .innerJoin(subscriptions, eq(subscriptionEntries.subscriptionId, subscriptions.id))
          .where(eq(subscriptions.userId, userId));

        const iapRows = await tx
          .select()
          .from(iapTransactions)
          .where(eq(iapTransactions.userId, userId));

        const archiveRows = [
          ...stripeRows.map((r) => ({ ...r, source: 'stripe' })),
          ...iapRows.map((r) => ({
            source: 'iap',
            externalId: r.transactionId,
            plan: r.productId,
            period: null,
            amount: null,
            status: r.status,
            periodStart: r.purchaseDate,
            periodEnd: r.expiryDate,
            paidAt: r.purchaseDate,
          })),
        ];

        if (archiveRows.length > 0) {
          await tx
            .insert(billingRecordsArchive)
            .values(archiveRows)
            .onConflictDoNothing({ target: billingRecordsArchive.externalId });
        }

        // referred_by is a plain uuid column (not a foreign key) — clear it on
        // users this account referred so nothing points at a deleted id
        await tx.update(users).set({ referredBy: null }).where(eq(users.referredBy, userId));
        await tx.delete(users).where(eq(users.id, userId));
      });

      // 4. Cleanup — best effort, the account is already gone
      await RevocationService.revokeAllForUser(userId);

      try {
        await deleteUserFolderFromSupabase(userId);
      } catch (cleanupError: any) {
        logger.warn('Account deletion: profile picture cleanup failed', {
          userId,
          error: cleanupError.message,
        });
      }

      const iapPlatform = activeIap ? (activeIap.platform as string) : (user.iapPlatform ?? null);

      // Confirmation email — best effort, the account is already deleted
      try {
        await EmailService.sendAccountDeletedEmail(user.email, userId, user.firstName, {
          stripeSubscriptionCancelled,
          hasActiveIapSubscription: !!activeIap,
          iapPlatform,
        });
      } catch (emailError: any) {
        logger.warn('Account deletion: confirmation email failed', {
          userId,
          error: emailError.message,
        });
      }

      logger.info(`Account permanently deleted: ${userId}`);

      return {
        message: 'Your account has been permanently deleted.',
        stripeSubscriptionCancelled,
        hasActiveIapSubscription: !!activeIap,
        iapPlatform,
      };
    } catch (error: any) {
      logger.error('Delete account error', { error: error.message, userId });
      throw error instanceof ApiError ? error : ApiError.internal(error.message);
    }
  }
}