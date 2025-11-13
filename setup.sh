#!/bin/bash
# MakerBook Setup Script
# Unix/Linux/macOS version

set -e

echo "🚀 MakerBook Setup Script"
echo "========================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check Node.js
echo -e "${YELLOW}Checking Node.js...${NC}"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo -e "${GREEN}✅ Node.js $NODE_VERSION found${NC}"
else
    echo -e "${RED}❌ Node.js not found. Please install Node.js 18+ from https://nodejs.org${NC}"
    exit 1
fi

# Check npm
echo -e "${YELLOW}Checking npm...${NC}"
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo -e "${GREEN}✅ npm $NPM_VERSION found${NC}"
else
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi

# Check PostgreSQL
echo -e "${YELLOW}Checking PostgreSQL...${NC}"
if command -v psql &> /dev/null; then
    PG_VERSION=$(psql --version)
    echo -e "${GREEN}✅ PostgreSQL found: $PG_VERSION${NC}"
else
    echo -e "${YELLOW}⚠️  PostgreSQL not found. You'll need to install it:${NC}"
    echo -e "${YELLOW}   macOS: brew install postgresql${NC}"
    echo -e "${YELLOW}   Ubuntu: sudo apt-get install postgresql${NC}"
fi

echo ""
echo -e "${CYAN}Installing dependencies...${NC}"
npm install

echo ""
echo -e "${CYAN}Setting up environment files...${NC}"

# Backend .env
BACKEND_ENV="packages/backend/.env"
if [ ! -f "$BACKEND_ENV" ]; then
    cp packages/backend/.env.example "$BACKEND_ENV"
    echo -e "${GREEN}✅ Created $BACKEND_ENV${NC}"
    echo -e "${YELLOW}⚠️  Remember to edit $BACKEND_ENV with your credentials!${NC}"
else
    echo -e "${YELLOW}⚠️  $BACKEND_ENV already exists, skipping${NC}"
fi

# Frontend .env
FRONTEND_ENV="packages/editor-web/.env"
if [ ! -f "$FRONTEND_ENV" ]; then
    cp packages/editor-web/.env.example "$FRONTEND_ENV"
    echo -e "${GREEN}✅ Created $FRONTEND_ENV${NC}"
else
    echo -e "${YELLOW}⚠️  $FRONTEND_ENV already exists, skipping${NC}"
fi

echo ""
echo -e "${GREEN}✨ Setup complete!${NC}"
echo ""
echo -e "${CYAN}Next steps:${NC}"
echo -e "${NC}1. Edit packages/backend/.env with your database credentials${NC}"
echo -e "${NC}2. Create PostgreSQL database: createdb makerbook${NC}"
echo -e "${NC}3. Run migrations: cd packages/backend && npm run migrate${NC}"
echo -e "${NC}4. Start development servers:${NC}"
echo -e "${NC}   - Backend: cd packages/backend && npm run dev${NC}"
echo -e "${NC}   - Frontend: cd packages/editor-web && npm run dev${NC}"
echo ""
echo -e "${CYAN}📖 Read docs/development-guide.md for more details${NC}"
echo ""
