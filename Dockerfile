# ---  build the image

FROM node:24.24.0-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build

WORKDIR /rlonrails

COPY package-lock.json package.json ./

RUN npm ci

COPY . .

RUN npm run build

# --- serve the built product

FROM node:24.24.0-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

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