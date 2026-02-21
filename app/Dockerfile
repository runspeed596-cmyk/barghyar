# ===========================================
# Next.js Frontend - Standalone Dockerfile
# ===========================================
FROM docker.arvancloud.ir/node:18-alpine

WORKDIR /app

# Copy standalone build (much smaller than full node_modules)
COPY .next/standalone ./
COPY .next/static ./.next/static
COPY public ./public

# Run in production mode
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
ENV NODE_ENV=production

CMD ["node", "server.js"]
