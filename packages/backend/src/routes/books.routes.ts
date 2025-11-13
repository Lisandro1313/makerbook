import { Router } from 'express'
import { authenticate } from '../middleware/auth'
import * as booksController from '../controllers/books.controller'

const router = Router()

// All routes require authentication
router.use(authenticate)

/**
 * GET /api/books
 * Get all books for current user
 */
router.get('/', booksController.getAllBooks)

/**
 * GET /api/books/:id
 * Get specific book by ID
 */
router.get('/:id', booksController.getBookById)

/**
 * POST /api/books
 * Create new book
 */
router.post('/', booksController.createBook)

/**
 * PUT /api/books/:id
 * Update existing book
 */
router.put('/:id', booksController.updateBook)

/**
 * DELETE /api/books/:id
 * Delete book
 */
router.delete('/:id', booksController.deleteBook)

/**
 * GET /api/books/:id/export
 * Export book as PDF + JSON package
 */
router.get('/:id/export', booksController.exportBook)

export default router
