// Database result types
export interface DBUser {
  id: string
  username: string
  email: string
  password: string
  role: 'author' | 'admin'
  created_at: string
  updated_at: string
}

export interface DBBook {
  id: number
  title: string
  description: string | null
  author_id: string
  cover_url: string | null
  status: 'draft' | 'published' | 'archived'
  created_at: string
  updated_at: string
}

export interface DBPage {
  id: number
  book_id: number
  page_number: number
  content: string
  symbols: string // JSON string
  created_at: string
  updated_at: string
}

export interface DBAsset {
  id: number
  name: string
  type: '3d' | '2d' | 'audio' | 'video'
  url: string
  thumbnail_url: string | null
  file_size: number
  metadata: string // JSON string
  uploaded_by: string
  created_at: string
}

export interface QueryResult<T = any> {
  rows: T[]
  rowCount?: number
}
