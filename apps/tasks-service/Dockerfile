FROM node:20.19 AS builder
WORKDIR /app
RUN npm install -g pnpm
COPY . .
RUN pnpm exec turbo prune --scope=tasks-service --docker

FROM node:20.19 AS installer
WORKDIR /app

COPY .gitignore .gitignore
COPY --from=builder /app/out/json/ .
COPY --from=builder /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN npm install -g pnpm && pnpm install

COPY --from=builder /app/out/full/ .
COPY turbo.json turbo.json
RUN pnpm exec turbo run build --filter=tasks-service...

FROM node:20.19 AS runner
WORKDIR /app

COPY --from=installer /app .

RUN npm install -g pnpm

WORKDIR /app/apps/tasks-service

CMD [ "pnpm", "start" ]