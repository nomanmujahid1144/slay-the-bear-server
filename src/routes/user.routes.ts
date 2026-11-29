import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { updateProfileSchema, validateReferralCodeSchema, deleteAccountSchema } from '../validators/auth.validator';
import { upload } from '../middlewares/upload.middleware';

const router = Router();

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile
 * @access  Private (requires authentication)
 */
router.get('/profile', authenticate, UserController.getProfile);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private (requires authentication)
 */
router.put('/profile', authenticate, validate(updateProfileSchema), UserController.updateProfile);

router.put('/profile-picture', authenticate, upload.single('picture'), UserController.updateProfilePicture);
router.post('/generate-ref-code', authenticate, UserController.generateReferralCode);
router.get('/referrals', authenticate, UserController.getReferralStats);
router.post('/validate-referral-code', validate(validateReferralCodeSchema), UserController.validateReferralCode);

/**
 * @route   GET /api/users/subscription
 * @desc    Get user subscription
 * @access  Private (requires authentication)
 */
router.get('/subscription', authenticate, UserController.getSubscription);

/**
 * @route   GET /api/users/billing
 * @desc    Get user billing details (invoices)
 * @access  Private (requires authentication)
 */
router.get('/billing', authenticate, UserController.getBillingDetails);

/**
 * @route   GET /api/users/delete-account/info
 * @desc    Subscriptions affected by deleting the account (pre-check for the confirmation screen)
 * @access  Private (requires authentication)
 */
router.get('/delete-account/info', authenticate, UserController.getAccountDeletionInfo);

/**
 * @route   POST /api/users/delete-account
 * @desc    Permanently delete the account (password required)
 * @access  Private (requires authentication)
 */
router.post('/delete-account', authenticate, validate(deleteAccountSchema), UserController.deleteAccount);

export default router;