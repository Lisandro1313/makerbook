import { create } from 'zustand'
import { Book, Symbol, Page } from '@/types'

interface EditorStore {
  // State
  currentBook: Book | null
  currentPage: number
  selectedSymbol: Symbol | null
  isLoading: boolean
  isSaving: boolean
  
  // Actions
  setCurrentBook: (book: Book | null) => void
  setCurrentPage: (pageNumber: number) => void
  setSelectedSymbol: (symbol: Symbol | null) => void
  addSymbol: (symbol: Symbol) => void
  updateSymbol: (symbolId: string, updates: Partial<Symbol>) => void
  removeSymbol: (symbolId: string) => void
  updatePageContent: (pageNumber: number, html: string) => void
  addPage: () => void
  removePage: (pageNumber: number) => void
  setLoading: (loading: boolean) => void
  setSaving: (saving: boolean) => void
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  // Initial state
  currentBook: null,
  currentPage: 1,
  selectedSymbol: null,
  isLoading: false,
  isSaving: false,

  // Actions
  setCurrentBook: (book) => set({ currentBook: book }),
  
  setCurrentPage: (pageNumber) => set({ currentPage: pageNumber }),
  
  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
  
  addSymbol: (symbol) => {
    const { currentBook, currentPage } = get()
    if (!currentBook) return

    const updatedPages = currentBook.pages.map((page) => {
      if (page.pageNumber === currentPage) {
        return { ...page, symbols: [...page.symbols, symbol] }
      }
      return page
    })

    set({
      currentBook: { ...currentBook, pages: updatedPages },
    })
  },

  updateSymbol: (symbolId, updates) => {
    const { currentBook, currentPage } = get()
    if (!currentBook) return

    const updatedPages = currentBook.pages.map((page) => {
      if (page.pageNumber === currentPage) {
        return {
          ...page,
          symbols: page.symbols.map((sym) =>
            sym.id === symbolId ? { ...sym, ...updates } : sym
          ),
        }
      }
      return page
    })

    set({
      currentBook: { ...currentBook, pages: updatedPages },
    })
  },

  removeSymbol: (symbolId) => {
    const { currentBook, currentPage } = get()
    if (!currentBook) return

    const updatedPages = currentBook.pages.map((page) => {
      if (page.pageNumber === currentPage) {
        return {
          ...page,
          symbols: page.symbols.filter((sym) => sym.id !== symbolId),
        }
      }
      return page
    })

    set({
      currentBook: { ...currentBook, pages: updatedPages },
      selectedSymbol: null,
    })
  },

  updatePageContent: (pageNumber, html) => {
    const { currentBook } = get()
    if (!currentBook) return

    const updatedPages = currentBook.pages.map((page) =>
      page.pageNumber === pageNumber ? { ...page, html } : page
    )

    set({
      currentBook: { ...currentBook, pages: updatedPages },
    })
  },

  addPage: () => {
    const { currentBook } = get()
    if (!currentBook) return

    const newPage: Page = {
      pageNumber: currentBook.pages.length + 1,
      html: '',
      symbols: [],
    }

    set({
      currentBook: {
        ...currentBook,
        pages: [...currentBook.pages, newPage],
      },
    })
  },

  removePage: (pageNumber) => {
    const { currentBook } = get()
    if (!currentBook || currentBook.pages.length <= 1) return

    const updatedPages = currentBook.pages
      .filter((page) => page.pageNumber !== pageNumber)
      .map((page, index) => ({ ...page, pageNumber: index + 1 }))

    set({
      currentBook: { ...currentBook, pages: updatedPages },
      currentPage: Math.min(get().currentPage, updatedPages.length),
    })
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setSaving: (saving) => set({ isSaving: saving }),
}))
