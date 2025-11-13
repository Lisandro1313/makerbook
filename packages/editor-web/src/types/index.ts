// Symbol types used in the editor and AR viewer
export interface Symbol {
  id: string
  name: string
  icon: string // URL or icon identifier
  xPct: number // X position as percentage (0-1)
  yPct: number // Y position as percentage (0-1)
  width: number
  height: number
  assetId: string
  markerType: 'imageTarget' | 'qr' | 'hybrid'
}

// Page structure
export interface Page {
  pageNumber: number
  html: string
  symbols: Symbol[]
}

// Book structure
export interface Book {
  id: string
  titulo: string
  autorId: string
  pages: Page[]
  createdAt: string
  updatedAt?: string
}

// Asset types
export type AssetType = '3d' | '2d' | 'audio' | 'video'

export interface AssetMetadata {
  animation?: string[] // e.g., ['idle', 'play']
  scale?: number
  rotation?: { x: number; y: number; z: number }
  pivot?: { x: number; y: number; z: number }
  duration?: number // for audio/video
}

export interface Asset {
  id: string
  type: AssetType
  name: string
  fileUrl: string
  previewUrl?: string
  thumbnailUrl?: string
  metadata: AssetMetadata
  createdAt: string
  sizeBytes?: number
}

// User structure
export interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'creator' | 'viewer'
  avatar?: string
  createdAt: string
}

// Editor state
export interface EditorState {
  currentBook: Book | null
  currentPage: number
  selectedSymbol: Symbol | null
  isLoading: boolean
  isSaving: boolean
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
