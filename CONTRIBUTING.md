# Contributing to MakerBook

¡Gracias por tu interés en contribuir a MakerBook! 🎉

## Código de Conducta

Este proyecto adhiere a un código de conducta. Al participar, esperas mantener este código. Por favor reporta comportamientos inaceptables a dev@makerbook.app

## ¿Cómo puedo contribuir?

### Reportar Bugs

Antes de crear un issue de bug:

- Verifica que no exista ya un issue similar
- Incluye pasos detallados para reproducir el bug
- Incluye capturas de pantalla si es posible
- Especifica tu entorno (OS, versión de Node, navegador, etc.)

**Template de Bug Report:**

```markdown
**Descripción del bug**
Una descripción clara y concisa del bug.

**Pasos para reproducir**

1. Ve a '...'
2. Click en '....'
3. Scroll hasta '....'
4. Ver error

**Comportamiento esperado**
Lo que esperabas que sucediera.

**Screenshots**
Si aplica, añade screenshots.

**Entorno**

- OS: [e.g. Windows 11, macOS 13]
- Navegador: [e.g. Chrome 120, Firefox 121]
- Node version: [e.g. 18.17.0]
```

### Sugerir Features

Antes de sugerir un feature:

- Verifica el roadmap del proyecto
- Busca si alguien ya lo sugirió
- Proporciona contexto de por qué es valioso

**Template de Feature Request:**

```markdown
**¿El feature resuelve un problema? Describe.**
Una descripción clara del problema. Ej: Siempre me frustra cuando [...]

**Describe la solución que te gustaría**
Una descripción clara de lo que quieres que suceda.

**Describe alternativas consideradas**
Otras soluciones o features que consideraste.

**Contexto adicional**
Cualquier otro contexto o screenshots sobre el feature.
```

### Pull Requests

#### Proceso

1. **Fork** el repositorio
2. **Clone** tu fork localmente
3. **Crea un branch** desde `develop`
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/mi-nueva-funcionalidad
   ```
4. **Haz tus cambios** siguiendo las convenciones del proyecto
5. **Escribe tests** para tu código
6. **Commit** tus cambios con mensajes descriptivos
7. **Push** a tu fork
8. **Abre un Pull Request** hacia `develop`

#### Checklist antes del PR

- [ ] El código compila sin errores
- [ ] Todos los tests pasan
- [ ] Añadiste tests para nuevo código
- [ ] Actualizaste la documentación si es necesario
- [ ] El código sigue las convenciones de estilo
- [ ] Commits siguen Conventional Commits
- [ ] No hay console.logs o debuggers olvidados

#### Convenciones de Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: añadir nueva funcionalidad
fix: corregir un bug
docs: cambios en documentación
style: formateo, no afecta lógica
refactor: refactorización de código
test: añadir o modificar tests
chore: tareas de mantenimiento
```

Ejemplos:

```bash
feat: add symbol library search
fix: resolve JWT expiration issue
docs: update API documentation
refactor: extract upload logic to service
test: add unit tests for auth controller
```

#### Descripción del PR

**Template:**

```markdown
## Descripción

Descripción breve de los cambios.

## Tipo de cambio

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## ¿Cómo se ha probado?

Describe los tests realizados.

## Checklist

- [ ] El código compila
- [ ] Tests pasan
- [ ] Documentación actualizada
- [ ] Self-review realizado
```

## Convenciones de Código

### TypeScript/JavaScript

- Usar TypeScript para todo código nuevo
- Preferir `const` sobre `let`, nunca `var`
- Usar arrow functions para callbacks
- Interfaces para objetos, Types para unions
- Evitar `any`, usar `unknown` si necesario

```typescript
// ✅ Bueno
const handleClick = (event: MouseEvent): void => {
  console.log("Clicked");
};

interface User {
  id: string;
  name: string;
}

// ❌ Malo
function handleClick(event: any) {
  console.log("Clicked");
}

var user: any = { id: "1", name: "John" };
```

### React

- Componentes funcionales con hooks
- Props destructuring
- Tipado explícito de props
- Custom hooks para lógica compartida

```typescript
// ✅ Bueno
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

export function Button({ label, onClick, variant = "primary" }: ButtonProps) {
  return (
    <button onClick={onClick} className={`btn-${variant}`}>
      {label}
    </button>
  );
}
```

### CSS/Styling

- Preferir TailwindCSS
- Usar `clsx` para clases condicionales
- Componentes reutilizables para estilos complejos

### Naming Conventions

- **Archivos**: `PascalCase.tsx` para componentes, `camelCase.ts` para utils
- **Componentes React**: `PascalCase`
- **Funciones**: `camelCase`
- **Variables**: `camelCase`
- **Constantes**: `UPPER_SNAKE_CASE`
- **Interfaces**: `PascalCase` con prefijo `I` opcional
- **Types**: `PascalCase`

```typescript
const API_BASE_URL = "https://api.makerbook.app";

interface UserProfile {
  id: string;
  username: string;
}

function fetchUserProfile(userId: string): Promise<UserProfile> {
  // ...
}
```

## Estructura de Archivos

Al añadir nuevos archivos, sigue esta estructura:

**Frontend:**

```
src/
├── components/       # Componentes reutilizables
│   ├── Button.tsx
│   └── Button.test.tsx
├── pages/           # Páginas/rutas
├── hooks/           # Custom hooks
├── services/        # API calls
├── store/           # State management
├── types/           # TypeScript types
└── utils/           # Utilidades
```

**Backend:**

```
src/
├── controllers/     # Lógica de negocio
├── middleware/      # Middleware de Express
├── routes/          # Definición de rutas
├── services/        # Lógica de servicios
├── models/          # Modelos de datos
└── utils/           # Utilidades
```

## Testing

### Escribir Tests

- Tests unitarios para funciones puras
- Tests de integración para APIs
- Tests de componentes para React

**Ejemplo Backend:**

```typescript
describe("AuthController", () => {
  it("should register a new user", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ username: "test", email: "test@test.com", password: "pass123" });

    expect(response.status).toBe(201);
    expect(response.body.data.user.email).toBe("test@test.com");
  });
});
```

**Ejemplo Frontend:**

```typescript
import { render, screen, fireEvent } from "@testing-library/react";
import Button from "./Button";

test("calls onClick when clicked", () => {
  const handleClick = jest.fn();
  render(<Button label="Click me" onClick={handleClick} />);

  fireEvent.click(screen.getByText("Click me"));
  expect(handleClick).toHaveBeenCalledTimes(1);
});
```

### Ejecutar Tests

```bash
# Backend
cd packages/backend
npm test

# Frontend
cd packages/editor-web
npm test
```

## Documentación

Al añadir features, actualiza:

- README.md del package correspondiente
- Documentación en `/docs` si aplica
- JSDoc/TSDoc en el código
- Ejemplos de uso si es API pública

## Revisión de Código

Todos los PRs requieren:

- ✅ Aprobación de al menos 1 maintainer
- ✅ Tests pasando (CI/CD)
- ✅ No merge conflicts
- ✅ Descripción clara del cambio

## Releases

Los maintainers manejan releases siguiendo [Semantic Versioning](https://semver.org/):

- **MAJOR** (1.0.0): Cambios breaking
- **MINOR** (0.1.0): Nuevos features, backwards compatible
- **PATCH** (0.0.1): Bug fixes

## Preguntas

Si tienes preguntas sobre contribuciones:

- Abre un issue con la etiqueta `question`
- Únete a nuestro Slack: [enlace]
- Email: dev@makerbook.app

## Reconocimientos

Todos los contribuidores son reconocidos en:

- README.md principal
- Release notes
- Contributors page

¡Gracias por contribuir a MakerBook! 🚀📚✨
