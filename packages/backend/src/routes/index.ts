import { Router } from 'express'
import authRoutes from './auth.routes'
import booksRoutes from './books.routes'
import assetsRoutes from './assets.routes'

const router = Router()

router.use('/auth', authRoutes)
router.use('/books', booksRoutes)
router.use('/assets', assetsRoutes)

export default router
