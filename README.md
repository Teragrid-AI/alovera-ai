# Alovera — alovera.ai

Landing page for **Alovera** — the agentic AI admin for education businesses worldwide (learning centers, tuition, music & martial arts schools, nursing homes).

Stack: static HTML/CSS/JS served by `nginx:alpine` (Dokploy / Docker Swarm on the Hostinger VPS).

## Files

| File | Purpose |
|------|---------|
| `index.html` | Single-page landing: hero + sectors + problem + product + how-it-works + roadmap + pricing + FAQ + lead form |
| `css/styles.css` | Design tokens + all styles (aloe green on warm cream, Fraunces/Inter/JetBrains Mono) |
| `js/app.js` | Mobile nav, scroll reveal, FormSubmit AJAX lead form |
| `nginx-default.conf` | Clean URLs, caching, security headers |
| `Dockerfile` | `nginx:alpine` static image |

## Lead form

Posts to FormSubmit → `agentic@aiteragrid.com` (AJAX mode). First-ever submission requires a one-time activation click in the email sent to that inbox (FormSubmit behaviour).

## Deploy (VPS 187.127.111.17)

```bash
cd /root/sources/alovera
docker build -t teragrid-promotional-sites-alovera:latest .
# then update/create the Swarm service with Traefik labels for alovera.ai + www.alovera.ai
```

DNS: `alovera.ai` + `www.alovera.ai` A records → `187.127.111.17` (proxied via Cloudflare), SSL mode **Full (strict)**.

## Note

Pricing in `index.html` is a draft (USD $19/mo Starter). Confirm before launch.
