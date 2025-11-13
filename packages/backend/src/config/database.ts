import Database from 'better-sqlite3'
import dotenv from 'dotenv'
import path from 'path'
import type { QueryResult } from '../types/database'

dotenv.config()

// SQLite database
const dbPath = path.join(process.cwd(), 'data', 'makerbook.db')
const db = new Database(dbPath)
db.pragma('journal_mode = WAL') // Write-Ahead Logging para mejor concurrencia

console.log('✅ Database connected successfully (SQLite):', dbPath)

// Compatibilidad con sintaxis de PostgreSQL
export const query = async <T = any>(text: string, params?: any[]): Promise<QueryResult<T>> => {
  const start = Date.now()
  
  // Convertir placeholders de PostgreSQL ($1, $2) a SQLite (?, ?)
  const sqliteQuery = text.replace(/\$\d+/g, '?')
  
  try {
    let res: QueryResult<T>
    if (sqliteQuery.trim().toUpperCase().startsWith('SELECT')) {
      res = { rows: db.prepare(sqliteQuery).all(...(params || [])) as T[] }
    } else if (sqliteQuery.trim().toUpperCase().startsWith('INSERT')) {
      const info = db.prepare(sqliteQuery).run(...(params || []))
      res = { rows: [{ id: info.lastInsertRowid } as T], rowCount: info.changes }
    } else {
      const info = db.prepare(sqliteQuery).run(...(params || []))
      res = { rowCount: info.changes, rows: [] }
    }
    
    const duration = Date.now() - start
    if (duration > 100) {
      console.warn(`⚠️  Slow query (${duration}ms): ${sqliteQuery}`)
    }
    
    return res
  } catch (error) {
    console.error('Database query error:', error)
    throw error
  }
}

export const getClient = () => db

export default db
