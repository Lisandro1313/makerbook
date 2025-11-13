import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, '../data/makerbook.db'));

// Schema adaptado de PostgreSQL a SQLite
const schema = `
-- Drop existing tables if they exist
DROP TABLE IF EXISTS assets;
DROP TABLE IF EXISTS pages;
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS users;

-- Users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'author' CHECK(role IN ('author', 'admin')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Books table
CREATE TABLE books (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  author_id TEXT NOT NULL,
  cover_url TEXT,
  status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'archived')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Pages table (con columna symbols como JSON)
CREATE TABLE pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id INTEGER NOT NULL,
  page_number INTEGER NOT NULL,
  content TEXT DEFAULT '',
  symbols TEXT DEFAULT '[]',  -- JSON array
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE,
  UNIQUE(book_id, page_number)
);

-- Assets table
CREATE TABLE assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('3d', '2d', 'audio', 'video')),
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  file_size INTEGER,
  metadata TEXT DEFAULT '{}',  -- JSON object
  uploaded_by TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_books_author ON books(author_id);
CREATE INDEX idx_books_status ON books(status);
CREATE INDEX idx_pages_book ON pages(book_id);
CREATE INDEX idx_assets_type ON assets(type);
CREATE INDEX idx_assets_uploader ON assets(uploaded_by);
`;

// Ejecutar schema
try {
    db.exec(schema);
    console.log('✅ Base de datos SQLite creada exitosamente en data/makerbook.db');
    console.log('📊 Tablas creadas: users, books, pages, assets');
} catch (error) {
    console.error('❌ Error creando schema:', error);
    process.exit(1);
}

db.close();
