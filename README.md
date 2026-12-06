# Nexo Admin

Panel de administración con **Spring Boot 3 (Java 21) + PostgreSQL** en el backend y **React (Vite)** en el frontend.
Incluye login con JWT, CRUD de usuarios, CRUD de perfiles con matriz de permisos, un reporte de ejemplo,
modal "Mi perfil" y alertas modales tipo SweetAlert.

## Cómo correrlo

```bash
# 1) Base de datos
docker compose up -d

# 2) Backend (http://localhost:8080)
cd backend
mvn spring-boot:run

# 3) Frontend (http://localhost:5173)
cd frontend
npm install
npm run dev
```

Primer ingreso: usuario `admin`, contraseña `Admin1234*` (se crea al arrancar; cámbiala con las variables
`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`). Variables útiles: `DB_URL`, `DB_USER`, `DB_PASSWORD`,
`JWT_SECRET` (Base64, mínimo 32 bytes), `CORS_ORIGINS`.

## Arquitectura del backend (hexagonal / por capas)

```
com.nexo.admin
├── domain          Reglas puras. Sin Spring ni JPA.
│   ├── model       User, Role, Permission, ModuleKey, Action
│   ├── port        UserRepository, RoleRepository, PasswordHasher, TokenProvider (interfaces)
│   └── exception   BusinessException, NotFound, Conflict, Unauthorized
├── application     Casos de uso: AuthService, UserService, RoleService, ReportService + DTOs
├── infrastructure  Adaptadores: JPA (entidades + mappers), JWT, BCrypt, SecurityConfig, DataSeeder
└── interfaces.rest Controladores, GlobalExceptionHandler
```

Cómo se aplica SOLID:

- **S**: cada servicio atiende un solo caso de uso; el mapeo entidad↔dominio vive aparte.
- **O**: un módulo o reporte nuevo se agrega con una entrada en `ModuleKey` y su controlador, sin tocar la seguridad.
- **L / I**: los puertos son interfaces pequeñas y cualquier adaptador puede reemplazarlos (ver `AuthServiceTest`, que usa mocks).
- **D**: la capa de aplicación depende de puertos del dominio, nunca de JPA, BCrypt ni jjwt.

## Permisos

Un permiso es `MÓDULO:ACCIÓN` (por ejemplo `USERS:CREATE`). Acciones: Crear, Listar, Editar, Eliminar.
Módulos actuales: Usuarios, Perfiles, Reportes (solo Listar).

- Cada endpoint se protege con `@PreAuthorize("hasAuthority('USERS:CREATE')")`.
- El filtro JWT lee los permisos **actuales** del usuario en base de datos, así que cambiar un perfil o desactivar
  a alguien aplica de inmediato, sin esperar a que expire el token.
- El frontend usa `can(módulo, acción)` para ocultar menús, botones y rutas, y arma la matriz desde `/api/catalog/permissions`.
- El perfil **Administrador** es de sistema: no se edita ni se elimina y recibe los módulos nuevos al arrancar.

### Agregar un reporte o CRUD nuevo

1. Agrega el módulo en `ModuleKey` (por ejemplo `INVOICES("Facturas", EnumSet.allOf(Action.class))`).
2. Crea el controlador con `@PreAuthorize("hasAuthority('INVOICES:LIST')")`.
3. En el frontend agrega la ruta con `<RequireModule module="INVOICES">` y el ítem en `GROUPS` de `AppLayout.jsx`.

## Endpoints

| Método | Ruta | Permiso |
|---|---|---|
| POST | `/api/auth/login` | público |
| GET | `/api/auth/me` | sesión |
| GET | `/api/catalog/permissions` | sesión |
| GET / POST | `/api/users` | `USERS:LIST` / `USERS:CREATE` |
| GET / PUT / DELETE | `/api/users/{id}` | `USERS:LIST` / `USERS:UPDATE` / `USERS:DELETE` |
| GET / POST | `/api/roles` | `ROLES:LIST` / `ROLES:CREATE` |
| GET | `/api/roles/options` | `ROLES:LIST`, `USERS:CREATE` o `USERS:UPDATE` |
| PUT / DELETE | `/api/roles/{id}` | `ROLES:UPDATE` / `ROLES:DELETE` |
| GET | `/api/reports/users-summary` | `REPORTS:LIST` |

## Antes de producción

- Cambia `JWT_SECRET` y la contraseña del administrador.
- `ddl-auto: update` es cómodo para desarrollar; en producción usa migraciones (Flyway o Liquibase).
- El token se guarda en `localStorage`. Es simple, pero si necesitas más protección frente a XSS, pásalo a una cookie `HttpOnly`.
- Agrega límite de intentos de login (por ejemplo Bucket4j) si el panel queda expuesto a internet.
