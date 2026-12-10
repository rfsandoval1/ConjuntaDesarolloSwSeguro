FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY scripts/seed.js ./scripts/seed.js
COPY scripts/seeds/ ./scripts/seeds/
USER node
CMD ["node", "scripts/seed.js"]
