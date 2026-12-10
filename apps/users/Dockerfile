FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY shared ./shared
COPY apps/users/ ./apps/users/
ENV NODE_ENV=production
USER node
CMD ["node", "apps/users/server.js"]
