# BlendLines

A lightweight Kanban task board for freelancers, solo devs, and anyone juggling client work alongside life admin. Built with Next.js, Tailwind, and Supabase.

Live at [blendlines.com](https://blendlines.com) (opens straight into a live interactive board, no account required)

![BlendLines board preview](./public/og-image.jpg)

## Why I built this

Every task app I tried was either way too heavy (nested workspaces, sprint velocities, 40 settings screens) or way too dumb (a flat list that grows to 90 unchecked items).

BlendLines is one 4-column board (`To Do`, `In Progress`, `Review`, `Done`) with color-coded project tags. You can see your whole week at once, or click one filter pill to isolate a single client.

## What's in it

- **4-stage board** with drag-and-drop on desktop and a sticky column switcher + 1-tap Move menu on mobile
- **Project / client tags** with custom names, colors, and a per-project progress bar when you filter down to one tag
- **Read-only client update links (`/c/<token>`)** showing only cards marked *Client Visible*, with optional feedback/approval requests and a weekly text summary generator
- **Client reply email alerts** via Resend or a local notification relay
- **Subtasks + optional AI breakdown** (Gemini) when a brief is vague
- **Quick search (`⌘K`)**, Due Soon / Overdue filtering, milestones, Google Drive links, and undo toasts on delete/archive
- **Guest preview + Google sign-in** so you can poke around immediately and transfer your edits to your account if you decide to keep it

## Running it locally

You'll need Node 22+, `pnpm`, and a Supabase project.

```bash
git clone https://github.com/bigolsss/blendlines.com.git
cd blendlines.com
pnpm install
cp .env.example .env.local
```

Fill in `.env.local` with your Supabase keys:

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (required)
- `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` locally)
- `SUPABASE_SERVICE_ROLE_KEY` (only needed if you want client reply email notifications)
- `GEMINI_API_KEY` (optional, enables AI subtask breakdown; falls back to starter steps without it)
- `RESEND_API_KEY` or `NOTIFY_SERVER_URL` + `NOTIFY_API_KEY` (optional, for client reply emails)

### Database setup

Run [`supabase/tasks_schema.sql`](./supabase/tasks_schema.sql) in the Supabase SQL Editor, or push the migrations with the Supabase CLI:

```bash
supabase link --project-ref <your-ref>
supabase db push
```

For Google sign-in, enable Google under **Supabase → Authentication → Providers** and add `http://localhost:3000/auth/callback` (and your production callback URL) to the redirect URLs.

Then start the dev server:

```bash
pnpm dev
```

## Scripts

```bash
pnpm dev          # local dev server
pnpm test         # vitest unit tests
pnpm lint         # eslint
pnpm build        # production standalone build
pnpm start        # run production build
pnpm keep-alive   # ping supabase so free-tier projects don't pause
```

## Self-hosting

BlendLines uses Next.js `output: 'standalone'`. Works out of the box on Vercel, or on a small Linux VPS with systemd + nginx. Notes for both are in [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

## Contributing / Bugs

PRs and bug reports are welcome. Keep things simple, check both mobile (~375px) and dark mode before opening a PR, and run `pnpm test && pnpm lint && pnpm build`.

If you spot a security issue, message me privately on X ([@otterolie](https://x.com/otterolie)) or open a private security advisory on GitHub instead of a public issue.

## License

MIT — [otterolie](https://x.com/otterolie)
