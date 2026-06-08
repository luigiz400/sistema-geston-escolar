# Sistema de Gestión Escolar

Sistema web para la gestión de calificaciones escolares con roles de Maestro y Alumno.

## 🚀 URL del Proyecto Desplegado

- **Frontend:** https://sistema-geston-escolar.vercel.app
- **API Backend:** https://sistema-geston-escolar-production.up.railway.app

---

## 🔐 Credenciales de Prueba

### Rol Maestro
| Email | Contraseña |
|-------|-----------|
| ramiro@escuela.com | password123 |
| elena@escuela.com | password123 |

### Rol Alumno
| Email | Contraseña |
|-------|-----------|
| luis@alumno.com | password123 |
| ana@alumno.com | password123 |
| carlos@alumno.com | password123 |
| sofia@alumno.com | password123 |

---

## 🛠️ Instrucciones para correr el proyecto en local

### Requisitos previos
- Node.js v18+
- PostgreSQL instalado y corriendo
- Git

### 1. Clonar el repositorio
```bash
git clone https://github.com/luigiz400/sistema-geston-escolar.git
cd sistema-geston-escolar
```

### 2. Configurar el Backend
```bash
cd backend
npm install
cp .env.example .env
# Edita el archivo .env con tus credenciales de PostgreSQL
npm run dev
```

### 3. Configurar el Frontend
```bash
cd frontend
npm install
# Crea un archivo .env con:
# VITE_API_URL=http://localhost:3000/api
npm run dev
```

### 4. Inicializar la base de datos
Ejecuta las migraciones y el seed:
```bash
cd backend
node seeds/inicializar_datos.js
```

---

## 🔧 Variables de Entorno

### Backend (`backend/.env`)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sistema_escolar
DB_USER=postgres
DB_PASSWORD=tu_password
JWT_SECRET=una_clave_secreta_muy_segura
JWT_EXPIRES_IN=4h
PORT=3000

### Frontend (`frontend/.env`)
VITE_API_URL=http://localhost:3000/api

---

## 📁 Estructura del Proyecto
sistema-gestion-escolar/
├── backend/          # API Node.js / Express
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   └── config/
│   └── package.json
├── frontend/         # Aplicación React + Vite
│   ├── src/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── api/
│   │   └── routes/
│   └── package.json
└── README.md

---

## ⚙️ Decisiones Técnicas

- **Backend:** Node.js + Express con Sequelize ORM para PostgreSQL. Autenticación JWT stateless con roles maestro/alumno.
- **Frontend:** React + TypeScript + Vite + TailwindCSS. Axios con interceptores para adjuntar el token JWT automáticamente.
- **Autenticación:** JWT almacenado en localStorage con middleware de verificación de roles en el backend.
- **Calificaciones:** Se manejan por parcial (Parcial 1, Parcial 2, Final) de forma independiente por alumno y materia.
- **Despliegue:** Frontend en Vercel, Backend + PostgreSQL en Railway.