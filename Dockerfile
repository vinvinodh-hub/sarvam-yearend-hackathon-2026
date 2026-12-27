FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY backend ./backend
COPY frontend ./frontend
COPY migrations ./migrations
COPY scripts ./scripts
USER node
ENV HOST=0.0.0.0 PORT=8080
EXPOSE 8080
CMD ["node","backend/server.mjs"]
