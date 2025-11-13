# Guía de Desarrollo - MakerBook

Esta guía te ayudará a configurar tu entorno de desarrollo y comenzar a contribuir al proyecto MakerBook.

## Prerrequisitos

### Software requerido

- **Node.js** 18+ y npm 9+
- **PostgreSQL** 14+
- **Git**
- **Unity** 2022.3 LTS (para desarrollo del viewer)
- **VS Code** (recomendado) u otro editor

### Cuentas necesarias

- Cuenta AWS (para S3 storage)
- Cuenta Vuforia Developer (para AR)
- Cuenta GitHub (para contribuir)

## Setup Inicial

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-org/makerbook.git
cd makerbook
```

### 2. Instalar dependencias raíz

```bash
npm install
```

Esto instalará las dependencias de todos los workspaces (mono-repo).

### 3. Configurar Base de Datos

```bash
# Crear base de datos
createdb makerbook

# O con psql
psql -U postgres
CREATE DATABASE makerbook;
\q
```

### 4. Configurar variables de entorno

#### Backend (.env)

```bash
cd packages/backend
cp .env.example .env
```

Edita `packages/backend/.env`:

```bash
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/makerbook
DB_HOST=localhost
DB_PORT=5432
DB_NAME=makerbook
DB_USER=postgres
DB_PASSWORD=tu-password-aqui

# JWT
JWT_SECRET=genera-un-secret-aleatorio-seguro-aqui
JWT_EXPIRES_IN=7d

# AWS S3 (opcional para desarrollo, usa storage local)
AWS_ACCESS_KEY_ID=tu-access-key
AWS_SECRET_ACCESS_KEY=tu-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=makerbook-dev-assets

# Server
PORT=3000
NODE_ENV=development
```

#### Frontend (.env)

```bash
cd packages/editor-web
cp .env.example .env
```

Edita `packages/editor-web/.env`:

```bash
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=MakerBook Editor
VITE_UPLOAD_MAX_SIZE=10485760
```

### 5. Ejecutar migraciones

```bash
cd packages/backend
npm run migrate
```

Esto creará todas las tablas necesarias en PostgreSQL.

### 6. (Opcional) Seed data

Para poblar la base de datos con datos de prueba:

```bash
cd packages/backend
npm run seed
```

## Ejecutar en Desarrollo

### Opción 1: Todo simultáneamente

Desde la raíz del proyecto:

```bash
npx concurrently "npm run dev:editor" "npm run dev:backend"
```

### Opción 2: Por separado

**Terminal 1 - Backend:**

```bash
cd packages/backend
npm run dev
```

Backend disponible en http://localhost:3000

**Terminal 2 - Frontend:**

```bash
cd packages/editor-web
npm run dev
```

Frontend disponible en http://localhost:5173

### Verificar que funciona

1. Abre http://localhost:5173
2. Regístrate con un nuevo usuario
3. Crea un libro de prueba
4. Arrastra un símbolo (aunque aún no tengas assets, debería funcionar la UI)

## Estructura de Branches

```
main              → Producción (protegido)
develop           → Desarrollo activo
feature/xxx       → Nueva funcionalidad
bugfix/xxx        → Corrección de bugs
hotfix/xxx        → Fixes urgentes en producción
```

### Workflow de desarrollo

1. **Crear branch desde develop:**

```bash
git checkout develop
git pull origin develop
git checkout -b feature/nueva-funcionalidad
```

2. **Hacer cambios y commits:**

```bash
git add .
git commit -m "feat: descripción clara del cambio"
```

3. **Push y Pull Request:**

```bash
git push origin feature/nueva-funcionalidad
```

Luego crea PR en GitHub hacia `develop`.

## Convenciones de Código

### Commits (Conventional Commits)

```
feat: Nueva funcionalidad
fix: Corrección de bug
docs: Cambios en documentación
style: Formato, sin cambios de lógica
refactor: Refactorización de código
test: Añadir o modificar tests
chore: Tareas de mantenimiento
```

Ejemplos:

```bash
git commit -m "feat: add drag and drop for symbols"
git commit -m "fix: resolve authentication token expiration"
git commit -m "docs: update API documentation"
```

### TypeScript

- Usar tipos explícitos siempre que sea posible
- Interfaces para objetos complejos
- Types para unions y primitivos
- Evitar `any`, usar `unknown` si es necesario

```typescript
// ✅ Bueno
interface User {
  id: string
  email: string
}

// ❌ Malo
const user: any = { ... }
```

### React

- Componentes funcionales con hooks
- Props tipadas con TypeScript
- Usar destructuring en props
- Custom hooks para lógica reutilizable

```typescript
// ✅ Bueno
interface ButtonProps {
  label: string;
  onClick: () => void;
}

export function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}
```

### CSS / TailwindCSS

- Preferir Tailwind classes sobre CSS custom
- Usar `clsx` para clases condicionales
- Componentes compartidos en `components/`

```typescript
import clsx from 'clsx'

<div className={clsx(
  'base-class',
  isActive && 'active-class',
  { 'conditional': someCondition }
)}>
```

## Testing

### Backend

```bash
cd packages/backend
npm test

# Con coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Frontend

```bash
cd packages/editor-web
npm test
```

### Escribir tests

**Backend (Jest):**

```typescript
describe("AuthController", () => {
  it("should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ username: "test", email: "test@test.com", password: "123456" });

    expect(response.status).toBe(201);
    expect(response.body.data.user).toBeDefined();
  });
});
```

**Frontend (Vitest):**

```typescript
import { render, screen } from "@testing-library/react";
import Button from "./Button";

test("renders button with label", () => {
  render(<Button label="Click me" onClick={() => {}} />);
  expect(screen.getByText("Click me")).toBeInTheDocument();
});
```

## Debugging

### VS Code Launch Configurations

Crea `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Backend",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "cwd": "${workspaceFolder}/packages/backend",
      "console": "integratedTerminal"
    },
    {
      "name": "Debug Frontend",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:5173",
      "webRoot": "${workspaceFolder}/packages/editor-web/src"
    }
  ]
}
```

### Logs

**Backend:**

```typescript
console.log("Debug info:", data);
console.error("Error occurred:", error);
```

**Frontend:**

```typescript
console.log("Component mounted:", props);
// En producción, usar analytics o Sentry
```

**Unity:**

```csharp
Debug.Log("AR initialized");
Debug.LogError("Failed to load model");
Debug.LogWarning("Low tracking quality");
```

## Desarrollo Unity

### Abrir proyecto

1. Abrir Unity Hub
2. Add project: `makerbook/packages/viewer-unity`
3. Abrir con Unity 2022.3 LTS

### Configurar Vuforia

1. Window > Vuforia Configuration
2. Add License Key (obtener en https://developer.vuforia.com/)
3. Importar Image Targets database

### Testing en Editor

1. Imprimir imágenes de test
2. Play scene en Unity
3. Mostrar imagen a la webcam
4. Verificar detección y spawn de modelos

### Build para móvil

**Android:**

```
File > Build Settings > Android
Player Settings:
  - API Level 24+
  - IL2CPP
  - ARM64
Build!
```

**iOS:**

```
File > Build Settings > iOS
Player Settings:
  - iOS 12.0+
  - Camera permission description
Build!
Open in Xcode
```

## Troubleshooting Común

### "Cannot connect to database"

- Verificar que PostgreSQL está corriendo: `pg_isready`
- Verificar credenciales en `.env`
- Verificar que la base de datos existe: `psql -l`

### "Port 3000 already in use"

```bash
# Encontrar y matar proceso
lsof -ti:3000 | xargs kill -9

# O cambiar puerto en .env
PORT=3001
```

### "JWT token invalid"

- Verificar que JWT_SECRET está configurado
- Token puede haber expirado, hacer login nuevamente
- Verificar formato: `Authorization: Bearer {token}`

### "Vuforia not initialized"

- Verificar license key en Unity
- Verificar permisos de cámara en dispositivo
- Reinstalar Vuforia package

### "Model not loading in Unity"

- Verificar URL del asset
- Verificar formato GLB (no GLTF JSON)
- Verificar logs en Unity Console
- Verificar conexión a internet

## Recursos Adicionales

- [Documentación completa](../docs/)
- [API Reference](./api-reference.md)
- [Arquitectura](./architecture.md)
- [Contributing Guidelines](../CONTRIBUTING.md)
- Slack: #makerbook-dev
- Email: dev@makerbook.app

## Siguientes Pasos

1. ✅ Setup completo
2. 📖 Leer [architecture.md](./architecture.md)
3. 🎯 Elegir issue en GitHub
4. 💻 Crear feature branch
5. 🚀 Hacer PR

¡Happy coding! 🎉
