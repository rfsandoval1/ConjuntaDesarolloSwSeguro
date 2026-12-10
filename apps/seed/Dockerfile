FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY scripts/seed.js ./seed.js
USER node
CMD ["node", "seed.js"]
