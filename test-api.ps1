# Test script PowerShell para MakerBook API
$API_URL = "http://localhost:3000/api"

Write-Host "`nIniciando tests de MakerBook API`n" -ForegroundColor Cyan

# 1. Registrar usuario
Write-Host "Registrando usuario..." -ForegroundColor Yellow
$registerBody = @{
    username = "testuser"
    email = "test@makerbook.com"
    password = "test1234"
} | ConvertTo-Json

$registerResponse = Invoke-RestMethod -Uri "$API_URL/auth/register" -Method Post -Body $registerBody -ContentType "application/json" -ErrorAction Stop
$token = $registerResponse.data.token
Write-Host "OK - Usuario registrado: $($registerResponse.data.user.email)" -ForegroundColor Green
Write-Host "Token: $($token.Substring(0, 20))...`n" -ForegroundColor Gray

# 2. Crear libro
Write-Host "Creando libro..." -ForegroundColor Yellow
$bookBody = @{
    title = "Mi Primer Libro AR"
    description = "Un cuento magico con dragones y castillos"
    pages = @(
        @{
            pageNumber = 1
            content = "Habia una vez un dragon que vivia en un castillo..."
            symbols = @(
                @{ assetId = 1; xPct = 30; yPct = 40; scale = 1.0; rotation = 0 }
                @{ assetId = 2; xPct = 70; yPct = 30; scale = 1.2; rotation = 45 }
            )
        }
        @{
            pageNumber = 2
            content = "El sol brillaba sobre las nubes magicas..."
            symbols = @(
                @{ assetId = 3; xPct = 50; yPct = 20; scale = 0.8; rotation = 0 }
                @{ assetId = 4; xPct = 40; yPct = 60; scale = 1.0; rotation = 0 }
            )
        }
    )
} | ConvertTo-Json -Depth 10

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

$bookResponse = Invoke-RestMethod -Uri "$API_URL/books" -Method Post -Body $bookBody -Headers $headers -ErrorAction Stop
$bookId = $bookResponse.data.id
Write-Host "OK - Libro creado con ID: $bookId" -ForegroundColor Green
Write-Host "Titulo: $($bookResponse.data.title)`n" -ForegroundColor Gray

# 3. Listar libros
Write-Host "Listando libros..." -ForegroundColor Yellow
$booksResponse = Invoke-RestMethod -Uri "$API_URL/books" -Method Get -Headers $headers -ErrorAction Stop
Write-Host "OK - Total de libros: $($booksResponse.data.total)" -ForegroundColor Green
foreach ($book in $booksResponse.data.items) {
    Write-Host "  - $($book.title) ($($book.status))" -ForegroundColor Gray
}

# 4. Obtener libro completo
Write-Host "`nObteniendo libro $bookId..." -ForegroundColor Yellow
$bookDetail = Invoke-RestMethod -Uri "$API_URL/books/$bookId" -Method Get -Headers $headers -ErrorAction Stop
Write-Host "OK - Libro: $($bookDetail.data.title)" -ForegroundColor Green
Write-Host "Paginas:" -ForegroundColor Gray
foreach ($page in $bookDetail.data.pages) {
    Write-Host "  Pagina $($page.pageNumber): $($page.content.Substring(0, 30))..." -ForegroundColor Gray
    Write-Host "    Simbolos: $($page.symbols.Count)" -ForegroundColor DarkGray
}

# 5. Exportar libro
Write-Host "`nExportando libro $bookId para Unity..." -ForegroundColor Yellow
$export = Invoke-RestMethod -Uri "$API_URL/books/$bookId/export" -Method Get -Headers $headers -ErrorAction Stop
Write-Host "OK - Libro exportado" -ForegroundColor Green
Write-Host "JSON exportado:" -ForegroundColor DarkGray
Write-Host ($export | ConvertTo-Json -Depth 10) -ForegroundColor DarkGray

Write-Host "`n===================================" -ForegroundColor Green
Write-Host "TODOS LOS TESTS PASARON!" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
