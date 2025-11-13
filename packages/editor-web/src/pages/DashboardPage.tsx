import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { booksApi } from '@/services/api'
import { Book } from '@/types'
import { Plus, Book as BookIcon, Calendar } from 'lucide-react'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [books, setBooks] = useState<Book[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadBooks = async () => {
      try {
        const response = await booksApi.getAll()
        setBooks(response.items)
      } catch (error) {
        console.error('Error loading books:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadBooks()
  }, [])

  const handleCreateBook = async () => {
    try {
      const newBook = await booksApi.create({
        titulo: 'Libro sin título',
        pages: [{ pageNumber: 1, html: '', symbols: [] }],
      })
      navigate(`/editor/${newBook.id}`)
    } catch (error) {
      console.error('Error creating book:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">MakerBook Editor</h1>
          <p className="text-gray-600 mt-1">Crea historias interactivas con Realidad Aumentada</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold">Mis Libros</h2>
          <button
            onClick={handleCreateBook}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            <Plus size={20} />
            Crear Nuevo Libro
          </button>
        </div>

        {books.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-lg border-2 border-dashed border-gray-300">
            <BookIcon size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tienes libros aún
            </h3>
            <p className="text-gray-600 mb-6">
              Crea tu primer libro interactivo con Realidad Aumentada
            </p>
            <button
              onClick={handleCreateBook}
              className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Crear mi primer libro
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
              <div
                key={book.id}
                onClick={() => navigate(`/editor/${book.id}`)}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <BookIcon size={32} className="text-primary-600" />
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {book.pages.length} páginas
                  </span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                  {book.titulo}
                </h3>
                
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar size={14} />
                  {new Date(book.createdAt).toLocaleDateString('es-ES')}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
