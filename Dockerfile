FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY shared ./shared
ARG APP
COPY apps/${APP}/ ./apps/${APP}/
ENV NODE_ENV=production
USER node
CMD ["node", "apps/${APP}/server.js"]
