FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY shared ./shared
COPY apps/products/ ./apps/products/
ENV NODE_ENV=production
USER node
CMD ["node", "apps/products/server.js"]
