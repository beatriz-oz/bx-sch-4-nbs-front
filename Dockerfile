# The site image: builds both languages (/en and /pt-PT) and serves them with Caddy.
# Caddy's configuration (HTTPS, the /v1 proxy, the language at "/") is the Caddyfile of the
# deploy, in the back end repository (deploy/Caddyfile), mounted when the container starts.

# 1. Build (Node is only needed here, not in the final image).
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Who is legally responsible for the site, shown on the legal pages: from the server's deploy/.env
# (compose build args), never in this public repository. Empty: the pages show only the brand.
ARG LEGAL_CONTROLLER_NAME=""
ARG LEGAL_NIF=""
# JSON.stringify: a name with quotes or accents stays a valid string in the code.
RUN npx ng build \
  --define "LEGAL_CONTROLLER_NAME=$(node -p 'JSON.stringify(process.env.LEGAL_CONTROLLER_NAME || "")')" \
  --define "LEGAL_NIF=$(node -p 'JSON.stringify(process.env.LEGAL_NIF || "")')"

# 2. Serve: only the built files.
FROM caddy:2-alpine
COPY --from=build /app/dist/bx-sch-4-nbs-front/browser /srv
# The open-source licenses of what reaches the browser (written by "ng build"), next to each language:
# the Licenses page links to "licenses.txt".
COPY --from=build /app/dist/bx-sch-4-nbs-front/3rdpartylicenses.txt /srv/pt-PT/licenses.txt
COPY --from=build /app/dist/bx-sch-4-nbs-front/3rdpartylicenses.txt /srv/en/licenses.txt
