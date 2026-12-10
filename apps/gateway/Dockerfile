FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY shared ./shared
COPY apps/gateway/ ./apps/gateway/
ENV NODE_ENV=production
USER node
CMD ["node", "apps/gateway/server.js"]
