# --- Etapa 1: Compilación TypeScript ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# --- Etapa 2: Imagen de producción ligera ---
FROM node:20-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/build ./build
COPY assets ./assets

# Carpetas temporales para Multer / PDFs
RUN mkdir -p uploads/temp uploads/documentos/participantes

EXPOSE 3006

CMD ["node", "build/index.js"]
