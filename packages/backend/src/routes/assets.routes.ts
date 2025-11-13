import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import { upload } from '../middleware/upload'
import * as assetsController from '../controllers/assets.controller'

const router = Router()

// All routes require authentication
router.use(authenticate)

/**
 * GET /api/assets
 * Get all assets
 */
router.get('/', assetsController.getAllAssets)

/**
 * GET /api/assets/:id
 * Get specific asset by ID
 */
router.get('/:id', assetsController.getAssetById)

/**
 * POST /api/assets
 * Upload new asset
 */
router.post('/', upload.single('file'), assetsController.uploadAsset)

/**
 * DELETE /api/assets/:id
 * Delete asset
 */
router.delete('/:id', assetsController.deleteAsset)

export default router
