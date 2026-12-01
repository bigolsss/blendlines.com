# Deploying BlendLines

BlendLines builds with Next.js `output: 'standalone'`, so it runs either on Vercel or on a small VPS behind nginx.

## Vercel

1. Import the repo in Vercel.
2. Add the env vars from [`.env.example`](../.env.example) (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, plus optional `GEMINI_API_KEY` / `RESEND_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`).
3. Run [`supabase/tasks_schema.sql`](../supabase/tasks_schema.sql) in your Supabase SQL Editor.
4. Add `https://<your-domain>/auth/callback` to Supabase Auth Redirect URLs.

## Linux VPS (PM2 + nginx)

First time setup:

```bash
git clone https://github.com/bigolsss/blendlines.com.git /var/www/blended-lines
cd /var/www/blended-lines
cp .env.example .env
chmod 600 .env
# edit .env with your keys

pnpm install --frozen-lockfile
pnpm build
set -a && source .env && set +a
pm2 start ecosystem.config.js
pm2 save
```

There's a sample nginx config in [`nginx.conf`](../nginx.conf) (swap in your domain and SSL paths).

For updates, run [`scripts/deploy.sh`](../scripts/deploy.sh):

```bash
cd /var/www/blended-lines && ./scripts/deploy.sh
```

It pulls `main`, installs with `--frozen-lockfile`, runs `pnpm build`, refreshes `.next/standalone/.next/static` and `public` (so nginx never serves stale bundles), reloads PM2 with `--update-env`, and clears the nginx cache.

### Memory settings

[`ecosystem.config.js`](../ecosystem.config.js) is tuned for a small VPS (`--max-old-space-size=150`, `max_memory_restart: "200M"`). Bump those if you have 1 GB+ RAM.

### Client reply email alerts (optional)

Set `SUPABASE_SERVICE_ROLE_KEY` in `.env` plus either:
- `RESEND_API_KEY` (and optionally `RESEND_FROM_EMAIL`), or
- `NOTIFY_SERVER_URL` + `NOTIFY_API_KEY` if you run your own email relay with a `POST /send` endpoint.

### Supabase free-tier keep-alive

If you're on Supabase's free tier, [`.github/workflows/keep-alive.yml`](../.github/workflows/keep-alive.yml) pings the database every 12 hours (`00:00` and `12:00` UTC) via `pnpm keep-alive`.

To enable it on a new or moved repo:

1. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in **GitHub → Settings → Secrets and variables → Actions** (or with `gh secret set`).
2. Test it with `gh workflow run keep-alive.yml` (or **Actions → Supabase Keep-Alive → Run workflow**).

Note that GitHub pauses scheduled workflows after 60 days of repo inactivity—see [`scripts/README.md`](../scripts/README.md) for re-enabling instructions, a VPS cron alternative, and troubleshooting.
