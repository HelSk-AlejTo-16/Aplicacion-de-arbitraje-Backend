# BioProde Backend (API REST - Local & Railway / Cloud)

Backend unificado en **Node.js + Express + TypeScript + MongoDB + Firebase Storage**, listo para ejecutarse **tanto en desarrollo local como en Railway, Render o Docker** desde el mismo repositorio (sin proyectos separados).

---

## Ejecución Local

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea `.env` a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Coloca `firebase-credentials.json` en la raíz **o** configura `FIREBASE_SERVICE_ACCOUNT_JSON` en `.env`.
4. Inicia el servidor en modo desarrollo (recarga automática con `ts-node` + `nodemon`):
   ```bash
   npm run dev
   ```
   O compila y ejecuta en modo producción local:
   ```bash
   npm run build
   npm start
   ```
5. Verifica salud del servidor en: `http://localhost:3006/health`

---

## Despliegue Directo en Railway (mismo repositorio)

El repositorio incluye `railway.json` y `Dockerfile` listos para despliegue automático:
- **Build Command:** `npm run build` (`tsc`, compilación única sin modo watch)
- **Start Command:** `npm start` (`node build/index.js`)
- **Healthcheck Path:** `/health`
- **Host / Puerto:** `0.0.0.0` y `process.env.PORT` asignado automáticamente por Railway

### Variables de entorno requeridas en Railway (`Variables`)

| Variable | Descripción |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas o plugin MongoDB de Railway (también acepta `MONGO_URI`) |
| `JWT_SECRET` | Clave secreta fuerte para firma de tokens JWT |
| `FIREBASE_STORAGE_BUCKET` | `bioprode-7de8a.firebasestorage.app` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Contenido JSON de la cuenta de servicio de Firebase (en una sola línea o Base64). *Alternativa: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY`.* |
| `RESEND_API_KEY` | API key de Resend para envío de correos (recomendado en Railway donde SMTP suele bloquearse) |
| `EMAIL_FROM` | Remitente opcional (por defecto `Bioprode <soporte@bioprode.org>`) |
| `CORS_ORIGIN` | `*` (por defecto) o lista de orígenes permitidos separados por coma |
