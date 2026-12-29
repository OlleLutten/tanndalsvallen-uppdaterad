# Build the React/Vite application, then serve only the compiled site.
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev --legacy-peer-deps --no-audit --no-fund

COPY . .
# Only public frontend settings; if unset, Vite reads the tracked .env.
ARG VITE_SUPABASE_URL=""
ARG VITE_SUPABASE_PUBLISHABLE_KEY=""
RUN if [ -z "$VITE_SUPABASE_URL" ]; then unset VITE_SUPABASE_URL; fi \
    && if [ -z "$VITE_SUPABASE_PUBLISHABLE_KEY" ]; then unset VITE_SUPABASE_PUBLISHABLE_KEY; fi \
    && node scripts/check-public-config.mjs \
    && npm run build

FROM nginx:stable-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
# Git/Portainer checkouts can inherit a restrictive umask; Nginx runs workers
# as a non-root user. Normalize only the public, compiled document root.
RUN find /usr/share/nginx/html -type d -exec chmod 0755 {} + \
    && find /usr/share/nginx/html -type f -exec chmod 0644 {} +
EXPOSE 80
