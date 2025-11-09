
FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS base


WORKDIR /app


ENV NODE_ENV=development


RUN apt-get update -y \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*


COPY package*.json ./
RUN npm ci --ignore-scripts


COPY prisma ./prisma
COPY tsconfig.json ./
COPY src ./src


RUN npx prisma generate

EXPOSE 4000


CMD ["npm", "run", "dev"]
