FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev --legacy-peer-deps --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY --chown=node:node server/ ./server/
RUN mkdir -p /data && chown node:node /data && chmod 0700 /data
USER node
ENV DATA_DIR=/data PORT=3000
EXPOSE 3000
CMD ["node","server/server.mjs"]

FROM nginx:stable-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
RUN find /usr/share/nginx/html -type d -exec chmod 0755 {} + \
    && find /usr/share/nginx/html -type f -exec chmod 0644 {} +
EXPOSE 80
