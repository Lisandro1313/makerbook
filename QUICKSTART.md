# Quick Start Guide - MakerBook

Esta guía te llevará desde cero hasta tener MakerBook funcionando en **menos de 15 minutos**.

## ✅ Prerrequisitos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js 18+** → [Descargar](https://nodejs.org/)
- **PostgreSQL 14+** → [Descargar](https://www.postgresql.org/download/)
- **Git** → [Descargar](https://git-scm.com/)

## 🚀 Instalación Rápida

### Opción 1: Script Automático (Recomendado)

#### Windows (PowerShell)

```powershell
git clone https://github.com/tu-org/makerbook.git
cd makerbook
.\setup.ps1
```

#### macOS / Linux

```bash
git clone https://github.com/tu-org/makerbook.git
cd makerbook
chmod +x setup.sh
./setup.sh
```

### Opción 2: Docker (Más Fácil)

```bash
git clone https://github.com/tu-org/makerbook.git
cd makerbook
docker-compose up
```

¡Listo! Accede a:

- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Opción 3: Manual

```bash
# 1. Clonar repositorio
git clone https://github.com/tu-org/makerbook.git
cd makerbook

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp packages/backend/.env.example packages/backend/.env
cp packages/editor-web/.env.example packages/editor-web/.env

# 4. Crear base de datos
createdb makerbook

# 5. Ejecutar migraciones
cd packages/backend
npm run migrate
cd ../..

# 6. Iniciar servicios (dos terminales)
# Terminal 1:
cd packages/backend
npm run dev

# Terminal 2:
cd packages/editor-web
npm run dev
```

## 📝 Configuración Mínima

Edita `packages/backend/.env`:

```env
# Base de datos (ajustar según tu instalación)
DATABASE_URL=postgresql://postgres:password@localhost:5432/makerbook

# JWT Secret (generar uno seguro)
JWT_SECRET=mi-secret-super-seguro-cambiar-en-produccion

# Puerto
PORT=3000
```

## ✨ Primer Uso

1. **Abre el navegador**: http://localhost:5173
2. **Registrate**: Crea una cuenta nueva
3. **Crea un libro**: Click en "Crear Nuevo Libro"
4. **Escribe tu historia**: Añade texto en la página
5. **Añade símbolos**: (Por ahora solo UI, necesitas subir assets 3D)
6. **Guarda**: Click en "Guardar"

## 🎯 Próximos Pasos

### Para desarrollo:

1. **Lee la guía completa**: `docs/development-guide.md`
2. **Revisa la arquitectura**: `docs/architecture.md`
3. **Explora el código**: Empieza por `packages/editor-web/src/App.tsx`

### Para probar AR:

1. **Instala Unity 2022.3 LTS**
2. **Abre**: `packages/viewer-unity`
3. **Configura Vuforia**: Añade tu license key
4. **Build para Android/iOS**

## 🐛 Troubleshooting

### "Cannot connect to database"

```bash
# Verificar que PostgreSQL está corriendo
# Windows:
services.msc # Buscar PostgreSQL

# macOS:
brew services list

# Linux:
sudo systemctl status postgresql
```

### "Port 3000 already in use"

```bash
# Cambiar puerto en packages/backend/.env
PORT=3001
```

### "npm install fails"

```bash
# Limpiar cache y reinstalar
rm -rf node_modules package-lock.json
npm install
```

### "Frontend no carga"

```bash
# Verificar que backend está corriendo en puerto 3000
curl http://localhost:3000/health
# Debería retornar: {"status":"ok","timestamp":"..."}
```

## 📚 Recursos

- **Documentación completa**: `/docs`
- **Issues en GitHub**: [Link al repo]
- **Slack comunidad**: [Link a Slack]
- **Email soporte**: dev@makerbook.app

## 🎉 ¡Todo listo!

Ahora tienes MakerBook corriendo localmente.

**Próximo paso recomendado**: Leer `docs/development-guide.md` para entender el flujo de desarrollo.

---

**¿Problemas?** Abre un issue en GitHub o contacta al equipo.
