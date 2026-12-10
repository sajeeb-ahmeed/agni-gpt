# AGNI GPT — Coolify Deploy (sajib.bro.al)

Static ChatGPT-style chat site for the Hermes agent. Exported from the Muse artifact "AGNI GPT" (slug hermes-chat).

## Files
- `hermes-chat.html` — the full site (single self-contained HTML file). Copy it next to this Dockerfile before building.
- `Dockerfile` — nginx:alpine serving the HTML on port 80.

## Deploy steps (Coolify)
1. Copy `hermes-chat.html` into this folder (same folder as the Dockerfile).
2. In Coolify, create a new resource in the Hermes project (or a new project "AGNI"):
   - Type: Dockerfile-based Application (or Docker Compose — see below).
   - Source: upload these two files, or push them to a Git repo and connect it.
   - Build: Dockerfile in this folder.
   - Port: 80.
3. In the resource's Domains page, add domain: `sajib.bro.al` (HTTP → HTTPS redirect ON).
4. Deploy. Coolify issues a Let's Encrypt certificate automatically.
5. DNS: add an A record — host `sajib.bro.al` (or `@` if it is the apex) → `200.97.179.110`, TTL 14400.
6. Open https://sajib.bro.al — the chat should load. In Settings, the API base URL defaults to https://hermesagent.harrington.com.co; the user enters his own Hermes API key in the browser (never hardcoded).

## Notes
- No redirect is needed: the site serves directly on sajib.bro.al.
- The chat calls the Hermes gateway API from the visitor's browser, so the Hermes API must be reachable from the internet (it already is, via hermesagent.harrington.com.co) and the API key is entered by the user in Settings (stored only in their browser's localStorage).
- If the browser blocks the API call (CORS), the Hermes gateway needs to allow origin https://sajib.bro.al — check and fix on the gateway side.
