import { Router } from 'express'
import * as authController from '../controllers/auth.controller'

const router = Router()

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', authController.register)

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', authController.login)

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get('/me', authController.getCurrentUser)

export default router
