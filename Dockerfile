# ---  build the image

FROM node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS build

WORKDIR /rlonrails

COPY package-lock.json package.json ./

RUN npm ci

COPY . .

RUN npm run build

# --- serve the built product

FROM node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33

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