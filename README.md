# SIENEP Frontend

Aplicación web de **SIENEP** (*Seguimiento Integral de Estudiantes con Necesidades Educativas Personalizadas* — UTEC), construida con **Next.js (App Router)** y diseñada bajo un patrón **BFF (Backend for Frontend)** para integrarse con `sienep-backend` (Spring Boot).

---

## Stack tecnológico

| Capa | Tecnología / Versión | Detalle |
| --- | --- | --- |
| Framework | Next.js `16.4.6` | App Router, Turbopack, `cacheComponents`, `partialPrefetching` |
| UI & Compilador | React `19.3.0` + `babel-plugin-react-compiler` `1.0.0` | React Compiler habilitado en `next.config.ts` |
| Lenguaje | TypeScript `^5` | Modo `strict`, alias `@/* -> ./src/*` |
| Estilos | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) | Tokens de marca UTEC en `src/app/globals.css`, fuente `Poppins` vía `next/font/google` |
| Linting | ESLint `^9` + `eslint-config-next` `16.4.6` | Reglas `core-web-vitals` y `typescript` |

---

## Arquitectura

### 1. Patrón BFF (Backend for Frontend)
El cliente nunca se comunica directamente con la API de Spring Boot ni almacena el JWT en `localStorage` o `sessionStorage`. Toda la autenticación se canaliza a través de **Route Handlers** de Next.js (`/api/auth/*`) que actúan como proxy server-side hacia `sienep-backend`:

```text
Navegador (Client Components)
   │  fetch("/api/auth/*") + cookies HttpOnly
   ▼
Next.js Server (Route Handlers + Proxy + Server Components)
   │  HTTP server-to-server (BACKEND_API_URL)
   ▼
sienep-backend (Spring Boot REST API + JWT)
```

### 2. Gestión de sesión y cookies
- Al autenticarse correctamente contra el backend, `POST /api/auth/login` valida que el JWT recibido contenga `sub` y un `exp` no vencido, calcula el `maxAge` restante y emite dos cookies `HttpOnly`:
  - `sienep_token`: JWT firmado emitido por el backend.
  - `sienep_nombre`: nombre visible del usuario.
- Opciones de cookie (`src/lib/auth/session.ts`): `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `secure: process.env.NODE_ENV === "production"`.
- `POST /api/auth/logout` intenta revocar el token en el backend enviando `Authorization: Bearer <token>` y limpia las cookies locales independientemente de la respuesta del backend.

### 3. Protección de rutas y renderizado
- **Proxy / Middleware (`src/proxy.ts`):** intercepta `/panel/:path*` y `/login`. Redirige a `/login` si no hay sesión válida en `/panel/*`, y redirige a `/panel` si el usuario ya está autenticado e intenta ingresar a `/login`.
- **Verificación en Server Components + Partial Prerendering:** las páginas `/` y `/panel` envuelven la lectura dinámica de sesión (`getSession()`, que utiliza `cookies()` e `io()` de `next/cache`) dentro de límites `<Suspense>`, manteniendo compatibilidad con `cacheComponents` y prerenderizado parcial.

---

## Estructura del proyecto

```text
sienep-frontend/
├── public/
│   └── utec-logo.svg                 # Logotipo institucional UTEC
├── src/
│   ├── proxy.ts                      # Proxy de Next.js para redirecciones de auth
│   ├── app/
│   │   ├── globals.css               # Configuración Tailwind v4 y variables CSS UTEC
│   │   ├── layout.tsx                # Layout raíz, metadata y carga de Poppins
│   │   ├── page.tsx                  # Landing pública con CTA dinámico según sesión
│   │   ├── login/
│   │   │   └── page.tsx              # Página de inicio de sesión
│   │   ├── panel/
│   │   │   └── page.tsx              # Panel protegido con datos de sesión y roles
│   │   └── api/
│   │       └── auth/
│   │           ├── login/route.ts    # BFF POST /api/auth/login
│   │           ├── logout/route.ts   # BFF POST /api/auth/logout
│   │           └── session/route.ts  # BFF GET  /api/auth/session
│   ├── components/
│   │   ├── LoginForm.tsx             # Formulario cliente con manejo de fieldErrors
│   │   ├── LogoutButton.tsx          # Cierre de sesión cliente
│   │   ├── UtecHeader.tsx            # Encabezado institucional reutilizable
│   │   └── UtecFooter.tsx            # Pie de página institucional
│   └── lib/
│       └── auth/
│           ├── jwt.ts                # Decodificación Base64Url y control de expiración
│           └── session.ts            # Helpers server-side de cookies y BACKEND_API_URL
├── .env.example                      # Plantilla de variables de entorno
├── eslint.config.mjs                 # Configuración flat de ESLint
├── next.config.ts                    # Configuración de Next.js y Turbopack
├── package.json
└── tsconfig.json
```

---

## Rutas de la aplicación

| Ruta | Tipo | Descripción |
| --- | --- | --- |
| `/` | Partial Prerender | Portada de SIENEP; el botón principal dirige a `/login` o `/panel` según sesión. |
| `/login` | Estática | Formulario de autenticación (redirige a `/panel` si hay sesión activa). |
| `/panel` | Partial Prerender | Vista protegida del usuario autenticado (nombre, correo y roles). |
| `/api/auth/login` | Dynamic (`POST`) | Autentica contra el backend y establece cookies `HttpOnly`. |
| `/api/auth/logout` | Dynamic (`POST`) | Revoca el token en el backend y elimina cookies locales. |
| `/api/auth/session` | Dynamic (`GET`) | Devuelve `{ authenticated, user }` (`200` o `401`). |

---

## Contrato esperado con `sienep-backend`

| Endpoint backend | Método | Request | Response esperada |
| --- | --- | --- | --- |
| `/api/auth/v1/login` | `POST` | `{ "email": string, "password": string }` | `200`: `{ "token": string, "nombre": string }` · `4xx`: `{ "message"?: string, "fieldErrors"?: [{ "field": string, "message": string }] }` |
| `/api/auth/v1/logout` | `POST` | Header `Authorization: Bearer <jwt>` | `200` (revocación de `jti`) |

Claims JWT utilizados por el frontend: `sub` (email), `roles` (`string[]`), `exp` (epoch en segundos).

---

## Variables de entorno

Copiar `.env.example` a `.env.local` y ajustar según el entorno:

```bash
cp .env.example .env.local
```

| Variable | Requerida | Valor por defecto | Descripción |
| --- | --- | --- | --- |
| `BACKEND_API_URL` | No | `http://localhost:8080` | URL base del backend Spring Boot (solo accesible del lado del servidor). |

---

## Desarrollo local y scripts

Requisitos: **Node.js 20+** y **npm**.

```bash
# Instalar dependencias
npm install

# Levantar servidor de desarrollo (http://localhost:3000)
npm run dev

# Ejecutar linter (ESLint)
npm run lint

# Verificación de tipos TypeScript
npx tsc --noEmit

# Compilar para producción
npm run build

# Ejecutar build de producción
npm run start
```
