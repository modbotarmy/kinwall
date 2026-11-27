FROM node:24-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530 AS web
WORKDIR /app/web
COPY web/package*.json ./
RUN npm ci
COPY web/ ./
# The web app shares these pure modules with the server.
COPY server/src/event-activity-plan.ts server/src/nudges.ts server/src/chore-goal.ts server/src/routine-websites.ts server/src/routine-chores.ts /app/server/src/
RUN npm run build

FROM node:24-slim@sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530
ENV NODE_ENV=production DATA_DIR=/data PORT=8080
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/src/ ./src/
COPY server/migrations/ ./migrations/
COPY --from=web /app/web/dist /app/web/dist
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN mkdir -p /data && chown node /data
VOLUME /data
ENTRYPOINT ["docker-entrypoint.sh"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/node.ts"]
