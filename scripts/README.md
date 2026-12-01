# Supabase Keep-Alive Setup

[`keep-alive.js`](./keep-alive.js) pings your Supabase project periodically so free-tier databases aren't paused due to inactivity.

## Setup Options

### Option 1: GitHub Actions (Recommended — Free)

The workflow is already included at [`.github/workflows/keep-alive.yml`](../.github/workflows/keep-alive.yml) and runs every 12 hours (`00:00` and `12:00` UTC).

1. **Add your Supabase credentials as GitHub Actions secrets:**
   - **GitHub UI:** Go to **Settings → Secrets and variables → Actions → New repository secret** and add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **Or via GitHub CLI (`gh`):**
     ```bash
     gh secret set NEXT_PUBLIC_SUPABASE_URL
     gh secret set NEXT_PUBLIC_SUPABASE_ANON_KEY
     ```
     (You can also pipe values straight from `.env.local` without printing them to your terminal.)

2. **Trigger and verify a test run:**
   - **GitHub UI:** Go to **Actions → Supabase Keep-Alive → Run workflow**
   - **Or via `gh`:**
     ```bash
     gh workflow run keep-alive.yml
     gh run list --workflow=keep-alive.yml --limit 5
     ```

> **Note (60-day inactivity rule):** GitHub automatically disables scheduled (`cron`) workflows after 60 days without commits. If the repo goes quiet that long, re-enable it under **Actions → Supabase Keep-Alive → Enable workflow** (or run `gh workflow enable keep-alive.yml`), or use a VPS cron job below.

### Option 2: Cron Job (VPS or Local Linux/macOS)

On a Linux VPS deployed per [`docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) (which uses `.env`):

```bash
crontab -e

# Run at 00:00 and 12:00 daily
0 */12 * * * cd /var/www/blended-lines && set -a && . ./.env && set +a && pnpm keep-alive >> /var/log/supabase-keep-alive.log 2>&1
```

Locally (uses `.env.local` automatically):

```bash
0 */12 * * * cd /path/to/blendlines && pnpm keep-alive >> ~/supabase-keep-alive.log 2>&1
```

### Option 3: Manual Run

```bash
pnpm keep-alive
```

## How It Works

1. Calls `supabase.auth.getSession()` as a quick health check.
2. Runs `SELECT id FROM tasks LIMIT 1` to generate minimal Postgres activity.

`Tasks count in sample: 0` is normal when Row Level Security (RLS) restricts anonymous reads—the query still reaches Postgres and keeps the database active.

## Troubleshooting

### Missing Supabase environment variables

- **Local:** Ensure `.env.local` sets `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **GitHub Actions:** Run `gh secret list` to confirm both secrets exist on the repository.
- **VPS cron:** Source `.env` before running `pnpm keep-alive` (the script only auto-loads `.env.local`).

### Database query failed

- Verify your Supabase project isn't paused in the [Supabase dashboard](https://supabase.com/dashboard).
- Confirm the `tasks` table exists and both credentials are valid.

### Scheduled workflow stopped running

- GitHub pauses scheduled workflows after 60 days of repository inactivity. Re-enable it with `gh workflow enable keep-alive.yml` or from the Actions tab.
