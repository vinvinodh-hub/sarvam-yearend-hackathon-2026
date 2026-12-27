FROM node:22-bookworm-slim AS app
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY backend ./backend
COPY frontend ./frontend
COPY migrations ./migrations
COPY scripts ./scripts
# Temporary private PostgreSQL restore drill for the approved pilot release.
COPY acceptance ./acceptance
RUN npm pkg set "scripts.db:migrate=node scripts/migrate.mjs && node acceptance/run.mjs register"
FROM postgres:17-bookworm
COPY --from=app /usr/local/ /usr/local/
COPY --from=app /app /app
WORKDIR /app
ENTRYPOINT []
USER postgres
ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
CMD ["node","backend/server.mjs"]
