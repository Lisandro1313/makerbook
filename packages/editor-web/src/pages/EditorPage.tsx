import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEditorStore } from '@/store/editorStore'
import { booksApi, assetsApi } from '@/services/api'
import { Asset } from '@/types'
import PageCanvas from '@/components/PageCanvas'
import SymbolLibrary from '@/components/SymbolLibrary'
import { Save, FileDown, Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

export default function EditorPage() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const [assets, setAssets] = useState<Asset[]>([])
  const [isExporting, setIsExporting] = useState(false)

  const {
    currentBook,
    currentPage,
    setCurrentBook,
    setCurrentPage,
    addPage,
    removePage,
    isSaving,
    setSaving,
    setLoading,
  } = useEditorStore()

  // Load book and assets on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        // Load assets
        const assetsResponse = await assetsApi.getAll(1, 100)
        setAssets(assetsResponse.items)

        // Load or create book
        if (bookId) {
          const book = await booksApi.getById(bookId)
          setCurrentBook(book)
        } else {
          // Create new book
          const newBook = await booksApi.create({
            titulo: 'Libro sin título',
            pages: [{ pageNumber: 1, html: '', symbols: [] }],
          })
          setCurrentBook(newBook)
          navigate(`/editor/${newBook.id}`, { replace: true })
        }
      } catch (error) {
        console.error('Error loading data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [bookId])

  const handleSave = async () => {
    if (!currentBook) return

    setSaving(true)
    try {
      await booksApi.update(currentBook.id, currentBook)
      // Show success toast
    } catch (error) {
      console.error('Error saving book:', error)
      // Show error toast
    } finally {
      setSaving(false)
    }
  }

  const handleExport = async () => {
    if (!currentBook) return

    setIsExporting(true)
    try {
      const blob = await booksApi.export(currentBook.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${currentBook.titulo}.zip`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error exporting book:', error)
    } finally {
      setIsExporting(false)
    }
  }

  if (!currentBook) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  const totalPages = currentBook.pages.length

  return (
    <div className="editor-page h-screen flex flex-col">
      {/* Toolbar */}
      <div className="toolbar h-14 px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-gray-900"
          >
            ← Volver
          </button>
          <input
            type="text"
            value={currentBook.titulo}
            onChange={(e) =>
              setCurrentBook({ ...currentBook, titulo: e.target.value })
            }
            className="text-xl font-semibold border-none outline-none focus:ring-2 focus:ring-primary-400 rounded px-2"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 disabled:opacity-50"
          >
            <Save size={18} />
            {isSaving ? 'Guardando...' : 'Guardar'}
          </button>

          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
          >
            <FileDown size={18} />
            Exportar
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar with symbol library */}
        <aside className="sidebar">
          <SymbolLibrary assets={assets} />
        </aside>

        {/* Canvas area */}
        <main className="flex-1 bg-gray-100 overflow-auto p-8">
          <PageCanvas />

          {/* Page navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              <ChevronLeft size={20} />
            </button>

            <span className="text-sm text-gray-600">
              Página {currentPage} de {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
            >
              <ChevronRight size={20} />
            </button>

            <button
              onClick={addPage}
              className="ml-4 flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded hover:bg-gray-50"
            >
              <Plus size={18} />
              Añadir página
            </button>

            {totalPages > 1 && (
              <button
                onClick={() => removePage(currentPage)}
                className="flex items-center gap-2 px-3 py-2 text-red-600 border border-red-300 rounded hover:bg-red-50"
              >
                <Trash2 size={18} />
                Eliminar página
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
