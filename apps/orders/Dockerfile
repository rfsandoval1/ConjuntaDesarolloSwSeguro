FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY shared ./shared
COPY apps/orders/ ./apps/orders/
ENV NODE_ENV=production
USER node
CMD ["node", "apps/orders/server.js"]
