# Deploying BlendLines

BlendLines builds with Next.js `output: 'standalone'`, so it runs either on Vercel or on a small VPS behind nginx.

## Vercel

1. Import the repo in Vercel.
2. Add the env vars from [`.env.example`](../.env.example) (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, plus optional `GEMINI_API_KEY` / `RESEND_API_KEY` / `SUPABASE_SERVICE_ROLE_KEY`).
3. Run [`supabase/tasks_schema.sql`](../supabase/tasks_schema.sql) in your Supabase SQL Editor.
4. Add `https://<your-domain>/auth/callback` to Supabase Auth Redirect URLs.

## Linux VPS (systemd + nginx)

First time setup:

```bash
git clone https://github.com/bigolsss/blendlines.com.git /var/www/blended-lines
cd /var/www/blended-lines
cp .env.example .env
chmod 600 .env
# edit .env with your keys

pnpm install --frozen-lockfile
pnpm build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
mv .next/standalone live
```

Then create `/etc/systemd/system/blendlines.service` and run `sudo systemctl enable --now blendlines`:

```ini
[Unit]
Description=BlendLines
After=network-online.target
Wants=network-online.target

[Service]
User=www-data
WorkingDirectory=/var/www/blended-lines/live
EnvironmentFile=-/var/www/blended-lines/.env
Environment=NODE_ENV=production PORT=3007 HOSTNAME=127.0.0.1
ExecStart=/usr/bin/node --max-old-space-size=192 server.js
Restart=always
MemoryMax=256M

[Install]
WantedBy=multi-user.target
```

There's a sample nginx config in [`nginx.conf`](../nginx.conf) (swap in your domain and SSL paths).

On ponky, update with [`scripts/deploy.sh`](../scripts/deploy.sh). It pulls `main`, builds while the current site stays up, swaps the new build into `live/`, checks that pages and assets load, and restores the previous build if they do not.

### Memory settings

The unit above is tuned for a small VPS (`--max-old-space-size=192`, `MemoryMax=256M`). Raise both if you have RAM to spare.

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
