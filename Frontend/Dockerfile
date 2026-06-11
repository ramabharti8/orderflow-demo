# Multi-stage build for React frontend

# ── Stage 1: Install dependencies ───────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app
COPY package.json ./
RUN npm install

# ── Stage 2: Development (hot reload) ────────────────────────────────
FROM base AS dev
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host"]

# ── Stage 3: Production build ─────────────────────────────────────────
FROM base AS build
ARG VITE_WS_BASE
ARG VITE_WS_OPTION_CHAIN
ENV VITE_WS_BASE=$VITE_WS_BASE
ENV VITE_WS_OPTION_CHAIN=$VITE_WS_OPTION_CHAIN
COPY . .
RUN npm run build

# ── Stage 4: Serve via Nginx ──────────────────────────────────────────
FROM nginx:alpine AS prod
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
