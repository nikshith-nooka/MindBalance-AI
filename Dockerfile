# Optional self-hosting: builds the app and serves dist/ with nginx as a non-root user on port 8080.
#   docker build -t mindbalance .                    (BASE_PATH=/ by default)
#   docker run --rm -p 8080:8080 mindbalance         -> http://localhost:8080/
# GitHub Pages does not need this (docs/deploy.md).

FROM node:22.24.0-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG BASE_PATH=/
RUN BASE_PATH=$BASE_PATH npm run build

# The nginx team publishes current builds on ghcr.io (Docker Hub's nginxinc copy lagged behind security fixes).
FROM ghcr.io/nginx/nginx-unprivileged:1.30.9-alpine-slim@sha256:2f4941bde3c236817a85477f838e0a327cca4f221a20d01bcd49d5b34153636f
# Alpine fixes released after the pinned image, then back to the image's non-root nginx user.
USER root
RUN apk upgrade --no-cache
USER 101
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
