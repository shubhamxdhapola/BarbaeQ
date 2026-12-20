import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { uploadAvatar } from '../middlewares/upload.js';
import { rateLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();
const authLimiter = rateLimiter({ windowSeconds: 15 * 60, limit: 15, prefix: 'auth' });

router.post('/send-otp', authLimiter, authController.sendOtp);
router.post('/forgot-password/send-otp', authLimiter, authController.forgotPasswordSendOtp);
router.post('/reset-password', authLimiter, authController.resetPassword);
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/select-role', authController.selectRole);
router.post('/switch-role', authenticate, authController.switchRole);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.patch('/profile', authenticate, uploadAvatar, authController.updateProfile);
router.post('/avatar', authenticate, uploadAvatar, authController.updateProfile);
router.post('/change-password', authenticate, authController.updatePassword);
router.patch('/change-password', authenticate, authController.updatePassword);

export default router;
