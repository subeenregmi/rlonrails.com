# ---  build the image

FROM node:24-alpine AS build

WORKDIR /rlonrails

COPY package-lock.json package.json ./

RUN npm ci

COPY . .

RUN npm run build

# --- serve the built product

FROM node:24-alpine

WORKDIR /rlonrails

COPY package-lock.json package.json ./

RUN npm ci --omit=dev

COPY --from=build /rlonrails/.next ./.next
COPY --from=build /rlonrails/public ./public
COPY --from=build /rlonrails/next.config.ts ./

RUN adduser -D -u 1234 worker
USER worker

EXPOSE 3000

CMD ["npm", "run", "start"]