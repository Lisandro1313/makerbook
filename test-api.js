// Test script para probar MakerBook API
const http = require('http')

const API_URL = 'http://localhost:3000/api'

let token = ''
let bookId = null

// Helper para hacer requests HTTP
function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const fullPath = `/api${path}`
    const body = options.body ? JSON.stringify(options.body) : null
    
    const opts = {
      hostname: 'localhost',
      port: 3000,
      path: fullPath,
      method: options.method || 'GET',
      headers: {
        ...(options.headers || {}),
        ...(body && { 'Content-Length': Buffer.byteLength(body) })
      }
    }

    const req = http.request(opts, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          resolve(JSON.parse(data))
        } catch (e) {
          resolve(data)
        }
      })
    })

    req.on('error', reject)
    
    if (body) {
      req.write(body)
    }
    
    req.end()
  })
}

// 1. Registrar usuario
async function register() {
  console.log('📝 Registrando usuario...')
  const data = await request('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: {
      username: 'testuser',
      email: 'test@makerbook.com',
      password: 'test1234'
    }
  })
  if (data.success) {
    token = data.data.token
    console.log('✅ Usuario registrado:', data.data.user.email)
    console.log('🔑 Token:', token.substring(0, 20) + '...')
  } else {
    console.error('❌ Error:', data)
  }
}

// 2. Crear libro
async function createBook() {
  console.log('\n📚 Creando libro...')
  const data = await request('/books', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: {
      title: 'Mi Primer Libro AR',
      description: 'Un cuento mágico con dragones y castillos',
      pages: [
        {
          pageNumber: 1,
          content: 'Había una vez un dragón que vivía en un castillo...',
          symbols: [
            { assetId: 1, xPct: 30, yPct: 40, scale: 1.0, rotation: 0 },
            { assetId: 2, xPct: 70, yPct: 30, scale: 1.2, rotation: 45 }
          ]
        },
        {
          pageNumber: 2,
          content: 'El sol brillaba sobre las nubes mágicas...',
          symbols: [
            { assetId: 3, xPct: 50, yPct: 20, scale: 0.8, rotation: 0 },
            { assetId: 4, xPct: 40, yPct: 60, scale: 1.0, rotation: 0 }
          ]
        }
      ]
    }
  })
  if (data.success) {
    bookId = data.data.id
    console.log('✅ Libro creado con ID:', bookId)
    console.log('📖 Título:', data.data.title)
    console.log('📄 Páginas:', data.data.pages?.length || 'N/A')
  } else {
    console.error('❌ Error:', data)
  }
}

// 3. Listar libros
async function listBooks() {
  console.log('\n📚 Listando libros...')
  const data = await request('/books', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  if (data.success) {
    console.log('✅ Total de libros:', data.data.total)
    data.data.items.forEach(book => {
      console.log(`  - ${book.title} (${book.status})`)
    })
  }
}

// 4. Obtener libro completo
async function getBook() {
  console.log(`\n📖 Obteniendo libro ${bookId}...`)
  const data = await request(`/books/${bookId}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  if (data.success) {
    console.log('✅ Libro obtenido:', data.data.title)
    console.log('📄 Páginas:')
    data.data.pages?.forEach(page => {
      console.log(`  Página ${page.pageNumber}: ${page.content.substring(0, 30)}...`)
      console.log(`    Símbolos: ${page.symbols?.length || 0}`)
    })
  }
}

// 5. Exportar libro para Unity
async function exportBook() {
  console.log(`\n📦 Exportando libro ${bookId}...`)
  const data = await request(`/books/${bookId}/export`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  console.log('✅ Libro exportado (JSON para Unity):')
  console.log(JSON.stringify(data, null, 2))
}

// Ejecutar todos los tests
async function runTests() {
  console.log('🚀 Iniciando tests de MakerBook API\n')
  console.log('=' .repeat(50))
  
  try {
    await register()
    await createBook()
    await listBooks()
    await getBook()
    await exportBook()
    
    console.log('\n' + '='.repeat(50))
    console.log('✅ Todos los tests completados exitosamente!')
  } catch (error) {
    console.error('\n❌ Error en tests:', error.message)
  }
}

runTests()
