# Mahayuddh — Practice DSA With Your People

> One problem a day, timed and verified. Your squad sees who solved it, how fast, and how they thought about it.

[![CI Gate](https://github.com/prem22k/mahayuddh/actions/workflows/ci.yml/badge.svg)](https://github.com/prem22k/mahayuddh/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-mahayuddh.vercel.app-F5B83D)](https://mahayuddh.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_17-3DDC97)](https://supabase.com)

**Live demo:** [mahayuddh.vercel.app](https://mahayuddh.vercel.app) · **Landing:** [/welcome](https://mahayuddh.vercel.app/welcome)

Mahayuddh is the social practice layer around LeetCode — not a judge, not a roadmap. LeetCode owns judging; NeetCode-style sheets own curation; Mahayuddh owns the loop around actual practice:

**Learn → Battle → Prove → Explain → Challenge → Compare → Improve → Return**

Two rules run the whole product: **never gate on LeetCode** (everything works without a connected handle) and **never invent data** (durations, reasons, and standings shown are measured or the UI says so).

## The loop in 30 seconds

- **Home** — today's battle as a collector-grade Pass: problem, difficulty, pattern, why-this-one reasons, squad social line, one `Start battle` action.
- **Battle** — solve-dock timer, scratchpad, stuck ladder, submit. Verification comes from real LeetCode evidence; self-reported solves look different, always.
- **Proof** — verified solves become shareable Proof cards (1200×630 + 1080×1350) built for screenshots.
- **Squad** — shared streaks, goals, seasons, weekly frozen recaps, 1v1 challenge Passes, activity feed, leaderboard with real rank deltas.
- **Knowledge** — pattern hubs, 8-minute primers, approach write-ups with reveal-gated code, personal notebook + shared vault.

## Design

`DESIGN.md` owns every token and the logo: a textbook a student owns. Warm paper, Literata for headings and the wordmark, Source Sans 3 for UI, JetBrains Mono for code.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, React 19, TypeScript strict) |
| Styling | Tailwind CSS v4 + Lucide icons |
| Database & Auth | Supabase (PostgreSQL 17, RLS everywhere) |
| Data engine | LeetCode GraphQL (unofficial, optional, politely rate-limited) |
| AI hints | Ladder-capped assistant (OpenAI / Anthropic / Gemini via OpenAI-compatible wire) |
| Push | Web Push (VAPID) + in-app bell |
| State | React Context (`AuthProvider`, `SolvingProvider`) + localStorage persistence |
| Deploy | Vercel Tokyo region (Render free tier as cold spare) |

## Project map

| Doc | What it owns |
|---|---|
| `PRODUCT.md` | Users, loops, constraints, terminology |
| `VISION.md` | Full ideation record and build plan history |
| `DESIGN.md` | The entire visual system (v4, current) |
| `ARCHITECTURE_VERDICT.md` | Production-readiness review, holds, and residual risks |
| `STITCH_PROMPTS.md` | Screen-by-screen UI spec catalog |
| `docs/RUNBOOK.md` | Sync replay, secret rotation, unpause, failover |
| `docs/RESTORE.md` | Backup restore procedure (RPO 24h) |
| `MAHAYUDDH_EXECUTION_PLAN.md` | Original phased build plan |

## Route map

| Route | Surface |
|---|---|
| `/home` (and `/`) | Home — today's battle, squad, challenges, feed |
| `/practice`, `/practice/[slug]`, `.../compare` | Review queue, problem workspace, squad comparison |
| `/patterns`, `/patterns/[topic]`, `/primers` | Pattern hubs, primers index + reader |
| `/approach/[id]`, `/a/[id]` | Approach reader (your own and shared ones); `/a` links need sign-in |
| `/challenges`, `/c/[id]` | 1v1 challenges inbox and a link to one challenge; needs sign-in |
| `/squad`, `/squad/join/[code]`, `/squad/[id]/...` | Squad hub, invites, wall, recaps, seasons |
| `/feed`, `/leaderboard`, `/notebook` | Activity feed, standings with snapshots, notebook + vault |
| `/sheets/[slug]`, `/stuck`, `/settings` | Roadmaps, tiered peer help, settings |
| `/b/[id]`, `/profile`, `/u/[username]` | Shareable proof cards, your profile, and how others see it; links need sign-in (preview images are public) |
| `/welcome`, `/login`, `/offline` | Landing, auth (+password recovery), offline hub |

`/` → `/home`, `/suggestions` → `/challenges`, `/vault` → `/notebook?tab=vault`
are permanent redirects, so old links keep working.

## Database

Postgres 17, RLS on all ~45 tables, ~65 functions, ~25 triggers. The recurring shapes: own-row writes, three-level reads (private / squad / public), append-only event history, no client writes to analytics/rate-limits/notifications.

Two setup paths, **pick one**:

- **Fresh database** → run the snapshot, then every migration newer than it. Both are needed: no migration creates the first tables (`profiles`, `suggestions`, ...), and the snapshot stops at `20261105000001`. `SUPABASE_DB_URL` is the project's Postgres connection string.

  ```bash
  psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/schema.sql
  for f in supabase/migrations/*.sql; do
    [ "$(basename "$f" | cut -d_ -f1)" -gt 20261105000001 ] || continue
    psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -1 -f "$f" || break
  done
  # Record them all, so push-migrations.sh lists only what comes later.
  npx supabase migration repair --remote="$SUPABASE_DB_URL" --status applied $(ls supabase/migrations | cut -d_ -f1)
  ```
- **Existing project** → `npx supabase link`, then `bash scripts/push-migrations.sh --dry-run` to list what the project hasn't recorded and `bash scripts/push-migrations.sh` to apply it (each migration and its history row in one transaction). Plain `db push` skips everything here because `[db.migrations]` is disabled for the local stack, which is built from `schema.sql`. Never hand-edit an applied migration.

Then seed the catalog and roadmaps:

```bash
# With `npm run dev` running, and CRON_SECRET as in .env.local
curl -X POST http://localhost:3000/api/sync/catalog -H "Authorization: Bearer $CRON_SECRET"      # ~4k LeetCode problems
curl -X POST http://localhost:3000/api/sync/seed-sheets -H "Authorization: Bearer $CRON_SECRET"  # NeetCode 150, Blind 75, Striver SDE
```

Key tables: `profiles` (identity + synced stats) · `problems` (catalog, read-only to clients) · `user_problem_status` (current state) · `problem_events` (append-only history, never rewritten) · `battles` (sessions, one live timer per user) · `suggestions` (challenges) · `approaches` / `primers` / `notebook_notes` / `shared_resources` (knowledge, visibility-tiered) · `feed_events` (normalized pointers, never blobs) · `notifications` (no client INSERT).

## Security posture

20-point baseline, enforced in code and asserted in tests: fail-closed CSRF middleware, per-route body ceilings, in-memory + Postgres rate limits, constant-time secrets, bounded AI budgets with ladder ceilings checked three times (gate → output clamp → DB trigger), generic auth/recovery responses (no enumeration), global session revoke on password change, security headers as assertable data. Details in `ARCHITECTURE_VERDICT.md §5`; abuse suite in `tests/security/`.

## Getting started

```bash
git clone https://github.com/prem22k/mahayuddh.git
cd mahayuddh
npm install
```

Create `.env.local` (see `.env.example` for the full annotated template — 20 vars, most optional):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key  # server-only; bypasses RLS
CRON_SECRET=your-random-hex                      # protects background endpoints
LEETCODE_SESSION_SECRET=min-16-chars
NEXT_PUBLIC_SITE_URL=https://your-domain
# Optional: GEMINI_API_KEY (AI hints) · VAPID keys (push) · OPENAI/ANTHROPIC keys
```

```bash
npm run dev        # http://localhost:3000 → /home
```

### Verify your setup

```bash
npm run lint && npm run typecheck && npm run test:smoke && npm run test:security && npm run build
```

All five must pass — CI enforces them on every push to `main` and every PR:

| Command | What |
|---|---|
| `test:smoke` | 240 contract tests over the real modules (node:test, zero deps) |
| `test:security` | 84 abuse-case tests (enumeration, forgery, throttles, token handling) |
| `test:integration:*` | Live-DB suites (battles, feed, notebook, notify, AI gates…) — intentionally out of CI |
| `test:ai:provider` | AI wire-format + guardrail tests against mocks |

### Background jobs

In production, `.github/workflows/sync.yml` runs the LeetCode sync every 3h, the catalog weekly, and streak nudges daily; `contests.yml` updates the contest timetable every 3h; `backup.yml` dumps irreplaceable tables nightly; `probe.yml` health-checks prod every 5 min with Render failover. All need `APP_URL` + `CRON_SECRET` (+ `RENDER_API_KEY` for failover) as repo variables/secrets.

## Deploy

Vercel Hobby, Tokyo region (beside the DB). Push to `main` → CI gate → auto-deploy. Every deployment-specific value comes from the environment; nothing about the deployment is hard-coded. Required Vercel env: Supabase URL and publishable key, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `LEETCODE_SESSION_SECRET`, `NEXT_PUBLIC_SITE_URL`, and the operator facts the legal pages show (`NEXT_PUBLIC_OPERATOR_NAME`, `NEXT_PUBLIC_OPERATOR_HANDLE`, `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_JURISDICTION`). Push needs all three VAPID values; AI needs a provider key plus `AI_BASE_URL` and `AI_MODEL`; PostHog (browser and server errors with credentials scrubbed, and a copy of the usage events with a code in place of the account; page views and recordings with typed and written text hidden, see `lib/posthog/browser.ts`; no cookies) needs `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`. If you turn it off, take it out of `app/privacy/page.tsx` too. GitHub on the profile needs `GITHUB_TOKEN`, a token with no permissions; without it that part is left out. See `.env.example`. Supabase Auth dashboard must allowlist `<site>/auth/callback`. Render free tier holds a suspended, pre-verified spare (`render.yaml`).

Social sign-in (Google, GitHub, Apple, GitLab, LinkedIn, X): run `bash scripts/setup-social-login.sh`. It walks through each provider's console, then switches the providers on in Supabase and sets the Site URL and redirect URLs. `/login` shows a button for each provider Supabase reports as enabled (refreshed every 5 minutes). Apple's secret expires every 6 months; re-run the script to rotate it.

Email (Gmail SMTP, confirmation on, manual identity linking on): run `bash scripts/setup-email.sh`. Auth emails link to `/auth/confirm`, which verifies the one-time token on the server, so a confirmation or reset link works on any device.

## Contributing

Small modular commits, conventional style (`feat(scope): …`). Typecheck + security suite must stay green. Never invent data in UI; never weaken a security control to make a test pass.

## 📄 License

MIT — see [LICENSE](LICENSE). Built for developer squads who practice together.
