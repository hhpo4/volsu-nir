FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY . .
ARG SOURCE_REVISION
ENV SOURCE_REVISION=${SOURCE_REVISION}
RUN npm run lint && npm run typecheck && npm run build && mkdir -p public

FROM node:24-bookworm-slim@sha256:dc26ae92c9fb15cf6b1d63e20f0944b2efe0f115b20e00be48fb23fceb061c54 AS runtime
WORKDIR /app
ARG SOURCE_REVISION
LABEL org.opencontainers.image.source="https://github.com/hhpo4/volsu-nir" \
      org.opencontainers.image.revision="${SOURCE_REVISION}"
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 \
    SOURCE_REVISION=${SOURCE_REVISION}
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=6 \
  CMD node -e 'fetch("http://127.0.0.1:3000/").then(r => process.exit(r.ok && r.headers.get("x-vitrina-revision") === process.env.SOURCE_REVISION ? 0 : 1)).catch(() => process.exit(1))'
CMD ["node", "server.js"]
