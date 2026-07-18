# MatchPilot AI

A private **dating assistant** — it helps you improve your profile and write
better replies. You provide your own content (a message you received, your own
photos, notes about a match) and MatchPilot gives you suggestions you read,
edit, and send yourself.

## What it does

- **Dashboard** — your stats and pipeline at a glance.
- **Match CRM** — manually track people you're talking to and move them through
  stages (New Match → Active Chat → Date Suggested → Date Planned → …).
- **Conversation Assistant** — paste a message, pick a tone, get 3 reply options
  (best / safer / bolder) plus *why it works* — copy or optionally save them.

Planned: Profile Optimizer, Bio Generator, Photo Review, Opener Generator, Date
Planner, Settings, Billing.

## What it deliberately does NOT do

MatchPilot is **not** a dating-platform bot. It does not — and will not — log
into Tinder/Bumble/Hinge, swipe, auto-message, scrape profiles, spoof location,
use proxies, or evade bot detection. Every input is provided manually by you.
See [`../docs/source-repo-audit.md`](../docs/source-repo-audit.md) for the full
history (this project was rebuilt clean-room from a fork of an old automation
tool, carrying none of its behavior forward).

## Tech stack

React + Vite + TypeScript + Tailwind, Supabase (Auth / Postgres / Storage /
Edge Functions), an OpenAI-compatible provider (OpenAI **or** OpenRouter) called
**only** server-side, and a Stripe-ready billing shell.

## Quick start (zero backend — demo mode)

```bash
cd matchpilot
npm install
npm run dev
```

With no `.env`, the app runs in **demo mode**: you're auto-signed-in, data is
stored in your browser's localStorage, and the Conversation Assistant uses a
deterministic mock so you can click through the whole slice with no keys.

## Connecting real Supabase + AI

1. Create a Supabase project. Run the SQL in
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)
   (SQL editor or `supabase db push`). This creates every table **with RLS
   enabled** (each row scoped to `auth.uid() = user_id`) and a private `photos`
   bucket.
2. Copy `.env.example` to `.env` and set:
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (public, safe in the client)
   - `VITE_USE_MOCK_AI=false`
3. Deploy the Edge Function and set its secrets (server-side only):
   ```bash
   supabase functions deploy generate-ai-response
   supabase secrets set AI_PROVIDER=openai AI_MODEL=gpt-4o-mini OPENAI_API_KEY=sk-...
   ```

## Local development

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run typecheck` | Type-check only |
| `npm run preview` | Preview the production build |

## Security notes

- **No secret keys in the frontend.** Only `VITE_`-prefixed public values are
  bundled. The AI provider key and Stripe secret live as Edge Function secrets.
- **RLS everywhere.** Every user-owned table enforces `auth.uid() = user_id`.
- **Server-side AI only.** The browser calls the `generate-ai-response` Edge
  Function; the provider is never called directly from the client.
- **Two-layer safety.** A safety pre-check refuses automation/scraping/
  impersonation/minor/coercion requests (client *and* server), and all pasted
  content is delimited as untrusted *data* in the prompt to resist injection.
- **Save-on-purpose.** Conversation text is not persisted unless you click
  *Save to match*. Usage logging records counts, not your message text.

## Project layout

```
matchpilot/
├── src/
│   ├── components/   layout, ui primitives, matches, ai
│   ├── pages/        Dashboard, MatchCRM, MatchDetail, ConversationAssistant, …
│   ├── hooks/        useAuth, useMatches
│   ├── lib/          supabase, db, ai, mockAi, safety, validators
│   ├── constants/    matchStages, tones
│   └── types/
└── supabase/
    ├── migrations/   0001_init.sql  (schema + RLS + storage)
    └── functions/    generate-ai-response  (server-side AI)
```
