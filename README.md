# Portal SSTMA — Arquitectura Modular + Backend SharePoint

Este proyecto contiene la refactorización completa del **Portal SSTMA (Capacitación, Inducción y Control Documental)** dividido en dos aplicaciones independientes y listas para producción:

1. **`frontend/`**: Aplicación web modular (ES Modules + Vite) con modo híbrido:
   - **Modo API + SharePoint**: Se conecta al backend Node.js cuando se configura `VITE_API_URL`.
   - **Modo Demo / GitHub Pages**: Funciona de forma autónoma en el navegador si no hay backend conectado, ideal para pruebas rápidas en GitHub Pages.
2. **`backend/`**: API REST en Node.js + Express + Prisma (PostgreSQL) con integración nativa a **Microsoft SharePoint Online** vía Microsoft Graph API para almacenar los certificados **FM-SGSST-07** (con hash SHA-256 e IP) y los **20 Requisitos Básicos 2026**.

---

## Mejoras implementadas

- **Arquitectura Modular**: Separación limpia en `styles/`, `data/`, `store/`, `services/`, `components/`, `views/` y `utils/`.
- **Seguridad Frontend y Backend**:
  - Eliminación de manejadores `onclick` globales y sanitización contra XSS (`escapeHTML`).
  - Calificación de exámenes en el servidor (`examService.js`) sin exponer respuestas al cliente.
  - Autenticación mediante JWT y contraseñas encriptadas con `bcrypt`.
- **Validez Legal (Ley 29783 / SUNAFIL)**:
  - Cálculo de huella digital **SHA-256** por cada PDF firmado, registro de IP real y almacenamiento inmutable en SharePoint.
- **UX/UI Mejorada**:
  - Reemplazo de `prompt()` y `confirm()` por **modales accesibles con validación** (`Modal.js`).
  - **Selector de tema Claro / Oscuro** en la barra superior.
  - **Buscadores y filtros en tiempo real** en las tablas de cuadrilla, usuarios y registros.
  - Firma digital táctil/mouse aislada en `SignaturePad.js`.

---

## Guía rápida de ejecución

### 1. Ejecutar el Frontend localmente (o desplegar en GitHub Pages)
```bash
cd frontend
npm install
npm run dev
```
Para publicar en **GitHub Pages**, sube la carpeta `frontend` (o el repositorio) a GitHub y activa **Settings > Pages > Source: GitHub Actions**. El archivo `.github/workflows/deploy.yml` compilará y publicará el portal automáticamente.

### 2. Ejecutar el Backend con SharePoint
```bash
cd backend
npm install
cp .env.example .env
# Completa DATABASE_URL, JWT_SECRET y las credenciales de Azure AD / SharePoint en .env
npx prisma migrate dev --name init
npm run dev
```
