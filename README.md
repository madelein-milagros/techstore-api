# 🏪 TechStore - Sistema de Gestión de Inventario

Sistema web fullstack con autenticación segura, control de acceso basado en roles (RBAC) y control de acceso basado en atributos (ABAC), desarrollado.

---

## 📌 Descripción

TechStore es una aplicación web para gestionar el inventario de una cadena de tiendas tecnológicas. Implementa múltiples capas de seguridad:

- **Autenticación** con JWT + MFA (TOTP via Google Authenticator)
- **RBAC** — Control de acceso por roles (Administrador, Gerente, Empleado, Auditor)
- **ABAC** — Control de acceso por atributos (tienda, tipo de producto, etc.)
- **Logging** de acciones por usuario

---

## 🧱 Stack Tecnológico

### Backend
| Tecnología | Uso |
|---|---|
| Node.js + Express | Servidor REST API |
| PostgreSQL | Base de datos |
| JWT | Autenticación por tokens |
| bcrypt | Hash de contraseñas |
| speakeasy | Generación de códigos TOTP |
| qrcode | Generación de QR para MFA |
| Docker + Docker Compose | Contenedores |

### Frontend
| Tecnología | Uso |
|---|---|
| React + Vite | Interfaz de usuario |
| React Router | Navegación SPA |
| Axios | Peticiones HTTP |

---

## 🗂️ Estructura del Proyecto

```
techstore-api/
├── src/
│   ├── config/
│   │   ├── db.js              # Configuración PostgreSQL
│   │   └── init.sql           # Schema de base de datos
│   ├── controllers/
│   ├── middlewares/
│   │   ├── auth.middleware.js  # Verificación JWT
│   │   └── rbac.middleware.js  # Verificación de roles
│   ├── models/
│   ├── routes/
│   │   ├── auth.routes.js     # Registro, login, MFA
│   │   ├── roles.routes.js    # CRUD de roles
│   │   ├── users.routes.js    # CRUD de usuarios
│   │   └── products.routes.js # CRUD de productos con ABAC
│   ├── utils/
│   │   └── logger.js          # Logging de acciones
│   └── server.js
├── techstore-frontend/
│   └── src/
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── VerifyMFA.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Products.jsx
│       │   ├── Roles.jsx
│       │   └── Users.jsx
│       └── services/
│           └── api.js
├── Dockerfile
├── docker-compose.yml
└── .env
```

---

## ⚙️ Instalación y Configuración

### Prerrequisitos
- Docker Desktop instalado y corriendo
- Node.js v20+
- npm

### 1. Clonar el repositorio
```bash
git clone https://github.com/madelein-milagros/techstore-api.git
cd techstore-api
```

### 2. Configurar variables de entorno
Crea un archivo `.env` en la raíz:
```env
PORT=3000
DB_USER=admin
DB_PASSWORD=techstore2026
DB_NAME=techstore_db
DB_HOST=postgres
DB_PORT=5432
JWT_SECRET=supersecret_techstore_2026
```

### 3. Levantar el backend con Docker
```bash
docker-compose up --build
```

El backend estará disponible en `http://localhost:3000`

### 4. Levantar el frontend
```bash
cd techstore-frontend
npm install
npm run dev
```

El frontend estará disponible en `http://localhost:5173`

---

## 🗄️ Base de Datos

### Tablas principales

| Tabla | Descripción |
|---|---|
| `usuarios` | Usuarios del sistema con soporte MFA |
| `roles` | Roles disponibles (Admin, Gerente, Empleado, Auditor) |
| `usuario_roles` | Asignación de roles a usuarios |
| `productos` | Inventario con atributos de tienda y tipo |
| `audit_log` | Registro de acciones por usuario |

---

## 🔐 Endpoints de la API

### Autenticación (`/api/auth`)
| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/register` | Registrar nuevo usuario |
| POST | `/login` | Iniciar sesión → retorna token parcial o QR MFA |
| POST | `/verify-mfa` | Verificar código MFA → retorna token completo |

### Roles (`/api/roles`) — requiere JWT
| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/` | Todos los roles |
| POST | `/` | Solo Administrador |
| PUT | `/:id` | Solo Administrador |
| DELETE | `/:id` | Solo Administrador |

### Productos (`/api/products`) — requiere JWT
| Método | Endpoint | Acceso |
|---|---|---|
| GET | `/` | Todos (filtrado por tienda según rol) |
| POST | `/` | Admin, Gerente, Empleado (con restricciones) |
| PUT | `/:id` | Admin (todo), Gerente (su tienda), Empleado (solo stock) |
| DELETE | `/:id` | Admin (cualquiera), Gerente (no premium de su tienda) |

### Usuarios (`/api/users`) — requiere JWT de Administrador
| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/` | Listar usuarios |
| POST | `/:id/roles` | Asignar rol a usuario |
| PATCH | `/:id/desactivar` | Desactivar usuario |

---

## 👥 Perfiles de Usuario

| Rol | Productos | Roles | Usuarios |
|---|---|---|---|
| **Administrador** | CRUD completo en todas las tiendas | CRUD completo | Gestión completa |
| **Gerente** | CRUD en su tienda (no elimina premium) | Solo lectura | — |
| **Empleado** | Consulta + actualiza stock en su tienda | Solo lectura | — |
| **Auditor** | Solo lectura de todo | Solo lectura | — |

---

## ✅ Casos de Prueba

### Escenario 1 — Login con MFA
```
POST /api/auth/login
{ "email": "admin@techstore.com", "password": "Admin123!" }
→ Retorna QR (primera vez) o token parcial

POST /api/auth/verify-mfa
{ "token": "<partial_token>", "mfa_code": "123456" }
→ Retorna token JWT completo
```

### Escenario 2 — RBAC: Empleado intenta crear rol
```
POST /api/roles (con token de empleado)
→ 403 Forbidden: "No tienes permisos de Administrador"
```

### Escenario 3 — ABAC: Gerente actualiza producto de su tienda
```
PUT /api/products/1 (con token de gerente, tienda_lima)
{ "precio": 2800, ... }
→ 200 OK: Producto actualizado
```

### Escenario 4 — ABAC: Empleado intenta eliminar
```
DELETE /api/products/2 (con token de empleado)
→ 403 Forbidden: "Sin permisos para eliminar"
```

---

## 🎨 Paleta de Colores (Frontend)

| Variable | Color | Hex |
|---|---|---|
| `--polar-1` | Fondo claro | `#e9f2f9` |
| `--polar-2` | Azul suave | `#b9d1ea` |
| `--polar-3` | Azul medio | `#8cacc5` |
| `--polar-4` | Azul fuerte | `#547aa8` |
| `--polar-5` | Azul marino | `#2e3e5c` |

---

## 👩‍💻 Autora

**Milagros Ramos** 
