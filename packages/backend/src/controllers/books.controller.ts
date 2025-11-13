import { Response, NextFunction } from 'express'
import { query } from '../config/database'
import { AppError } from '../middleware/errorHandler'
import { AuthRequest } from '../middleware/auth'
import { v4 as uuidv4 } from 'uuid'

export const getAllBooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 20
    const offset = (page - 1) * pageSize

    const countResult = await query(
      'SELECT COUNT(*) FROM books WHERE autor_id = $1',
      [req.user!.userId]
    )
    const total = parseInt(countResult.rows[0].count)

    const result = await query(
      `SELECT b.*, 
              json_agg(
                json_build_object(
                  'pageNumber', p.page_number,
                  'html', p.html,
                  'symbols', p.symbols
                ) ORDER BY p.page_number
              ) as pages
       FROM books b
       LEFT JOIN pages p ON b.id = p.book_id
       WHERE b.autor_id = $1
       GROUP BY b.id
       ORDER BY b.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user!.userId, pageSize, offset]
    )

    res.json({
      success: true,
      data: {
        items: result.rows.map(formatBook),
        total,
        page,
        pageSize,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getBookById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    const result = await query(
      `SELECT b.*, 
              json_agg(
                json_build_object(
                  'pageNumber', p.page_number,
                  'html', p.html,
                  'symbols', p.symbols
                ) ORDER BY p.page_number
              ) as pages
       FROM books b
       LEFT JOIN pages p ON b.id = p.book_id
       WHERE b.id = $1 AND b.autor_id = $2
       GROUP BY b.id`,
      [id, req.user!.userId]
    )

    if (result.rows.length === 0) {
      throw new AppError('Libro no encontrado', 404)
    }

    res.json({
      success: true,
      data: formatBook(result.rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export const createBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { titulo, pages } = req.body
    const bookId = uuidv4()

    // Create book
    await query(
      `INSERT INTO books (id, titulo, autor_id, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW())`,
      [bookId, titulo || 'Libro sin título', req.user!.userId]
    )

    // Create pages
    if (pages && pages.length > 0) {
      for (const page of pages) {
        await query(
          `INSERT INTO pages (id, book_id, page_number, html, symbols)
           VALUES ($1, $2, $3, $4, $5)`,
          [uuidv4(), bookId, page.pageNumber, page.html || '', JSON.stringify(page.symbols || [])]
        )
      }
    } else {
      // Create default empty page
      await query(
        `INSERT INTO pages (id, book_id, page_number, html, symbols)
         VALUES ($1, $2, $3, $4, $5)`,
        [uuidv4(), bookId, 1, '', '[]']
      )
    }

    // Return created book
    const result = await query(
      `SELECT b.*, 
              json_agg(
                json_build_object(
                  'pageNumber', p.page_number,
                  'html', p.html,
                  'symbols', p.symbols
                ) ORDER BY p.page_number
              ) as pages
       FROM books b
       LEFT JOIN pages p ON b.id = p.book_id
       WHERE b.id = $1
       GROUP BY b.id`,
      [bookId]
    )

    res.status(201).json({
      success: true,
      data: formatBook(result.rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export const updateBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params
    const { titulo, pages } = req.body

    // Verify ownership
    const existingBook = await query(
      'SELECT id FROM books WHERE id = $1 AND autor_id = $2',
      [id, req.user!.userId]
    )

    if (existingBook.rows.length === 0) {
      throw new AppError('Libro no encontrado', 404)
    }

    // Update book
    await query(
      'UPDATE books SET titulo = $1, updated_at = NOW() WHERE id = $2',
      [titulo, id]
    )

    // Update pages
    if (pages) {
      // Delete existing pages
      await query('DELETE FROM pages WHERE book_id = $1', [id])

      // Insert updated pages
      for (const page of pages) {
        await query(
          `INSERT INTO pages (id, book_id, page_number, html, symbols)
           VALUES ($1, $2, $3, $4, $5)`,
          [uuidv4(), id, page.pageNumber, page.html || '', JSON.stringify(page.symbols || [])]
        )
      }
    }

    // Return updated book
    const result = await query(
      `SELECT b.*, 
              json_agg(
                json_build_object(
                  'pageNumber', p.page_number,
                  'html', p.html,
                  'symbols', p.symbols
                ) ORDER BY p.page_number
              ) as pages
       FROM books b
       LEFT JOIN pages p ON b.id = p.book_id
       WHERE b.id = $1
       GROUP BY b.id`,
      [id]
    )

    res.json({
      success: true,
      data: formatBook(result.rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export const deleteBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    const result = await query(
      'DELETE FROM books WHERE id = $1 AND autor_id = $2 RETURNING id',
      [id, req.user!.userId]
    )

    if (result.rows.length === 0) {
      throw new AppError('Libro no encontrado', 404)
    }

    res.json({
      success: true,
      message: 'Libro eliminado correctamente',
    })
  } catch (error) {
    next(error)
  }
}

export const exportBook = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params

    // TODO: Implement PDF + JSON export
    // For now, just return JSON
    const result = await query(
      `SELECT b.*, 
              json_agg(
                json_build_object(
                  'pageNumber', p.page_number,
                  'html', p.html,
                  'symbols', p.symbols
                ) ORDER BY p.page_number
              ) as pages
       FROM books b
       LEFT JOIN pages p ON b.id = p.book_id
       WHERE b.id = $1 AND b.autor_id = $2
       GROUP BY b.id`,
      [id, req.user!.userId]
    )

    if (result.rows.length === 0) {
      throw new AppError('Libro no encontrado', 404)
    }

    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Content-Disposition', `attachment; filename="${result.rows[0].titulo}.json"`)
    res.json(formatBook(result.rows[0]))
  } catch (error) {
    next(error)
  }
}

// Helper function to format book data
function formatBook(row: any) {
  return {
    id: row.id,
    titulo: row.titulo,
    autorId: row.autor_id,
    pages: row.pages || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
