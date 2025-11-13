# MakerBook Setup Script
# Windows PowerShell version

Write-Host "🚀 MakerBook Setup Script" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Yellow
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node --version
    Write-Host "✅ Node.js $nodeVersion found" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check npm
Write-Host "Checking npm..." -ForegroundColor Yellow
if (Get-Command npm -ErrorAction SilentlyContinue) {
    $npmVersion = npm --version
    Write-Host "✅ npm $npmVersion found" -ForegroundColor Green
} else {
    Write-Host "❌ npm not found" -ForegroundColor Red
    exit 1
}

# Check PostgreSQL
Write-Host "Checking PostgreSQL..." -ForegroundColor Yellow
if (Get-Command psql -ErrorAction SilentlyContinue) {
    $pgVersion = psql --version
    Write-Host "✅ PostgreSQL found: $pgVersion" -ForegroundColor Green
} else {
    Write-Host "⚠️  PostgreSQL not found. You'll need to install it from https://www.postgresql.org/download/" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Cyan
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Setting up environment files..." -ForegroundColor Cyan

# Backend .env
$backendEnvPath = "packages\backend\.env"
if (!(Test-Path $backendEnvPath)) {
    Copy-Item "packages\backend\.env.example" $backendEnvPath
    Write-Host "✅ Created $backendEnvPath" -ForegroundColor Green
    Write-Host "⚠️  Remember to edit $backendEnvPath with your credentials!" -ForegroundColor Yellow
} else {
    Write-Host "⚠️  $backendEnvPath already exists, skipping" -ForegroundColor Yellow
}

# Frontend .env
$frontendEnvPath = "packages\editor-web\.env"
if (!(Test-Path $frontendEnvPath)) {
    Copy-Item "packages\editor-web\.env.example" $frontendEnvPath
    Write-Host "✅ Created $frontendEnvPath" -ForegroundColor Green
} else {
    Write-Host "⚠️  $frontendEnvPath already exists, skipping" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✨ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Edit packages\backend\.env with your database credentials" -ForegroundColor White
Write-Host "2. Create PostgreSQL database: createdb makerbook" -ForegroundColor White
Write-Host "3. Run migrations: cd packages\backend && npm run migrate" -ForegroundColor White
Write-Host "4. Start development servers:" -ForegroundColor White
Write-Host "   - Backend: cd packages\backend && npm run dev" -ForegroundColor White
Write-Host "   - Frontend: cd packages\editor-web && npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "📖 Read docs\development-guide.md for more details" -ForegroundColor Cyan
Write-Host ""
