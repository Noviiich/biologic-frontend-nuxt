FROM node:lts-alpine AS build-stage

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --no-frozen-lockfile

COPY . .
RUN pnpm build

FROM node:lts-alpine AS production-stage

WORKDIR /app

ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000
ENV PORT=3000

COPY --from=build-stage /app/.output ./

EXPOSE 3000

CMD ["node", "/app/server/index.mjs"]
