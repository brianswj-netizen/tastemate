# TasteMate

**Your Personal Food Companion** — AI food-travel companion PWA (mobile-first).

**Don't make me prompt. Just help me eat.** — Zero-Prompt UX: one scan opens a Dining Session and auto-surfaces names, fit scores, top picks, companion/adventure/avoid boards, then order. Chat is secondary.

Understand menus abroad, get personalized recommendations, order in the local language, and journal meals.

## Quick start

```bash
cd tastemate
npm install
cp .env.example .env.local   # optional — without keys, Mock Mode is used
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (defaults to Korean UI at `/ko`).

```bash
npm run build    # production build
npm run start    # serve production build
npm run test     # unit tests (Vitest)
npm run test:e2e # Playwright smoke (optional)
```

## Mock Mode vs Real providers

| Mode | When | Behavior |
|------|------|----------|
| **Mock Mode** (default) | Missing `OPENAI_API_KEY` and/or Supabase keys | Sample Japan izakaya menu analysis, localStorage demo persistence, no network AI calls |
| **Real AI** | `OPENAI_API_KEY` set + `AI_PROVIDER=openai` | Server-side Vision / translation via OpenAI (Phase 1 stubs ready; enable carefully — billed) |
| **Real Auth/DB** | `NEXT_PUBLIC_SUPABASE_URL` + anon key + service role | Supabase Auth + Postgres; otherwise demo profile/journal in browser storage |

Mock Mode is **explicit** in the UI (banner / My → Mode). Do not assume OCR or live AI works without keys.

## Environment variables

See [`.env.example`](./.env.example). Summary:

| Variable | Client? | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon key (RLS-protected) |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Migrations/admin — never expose |
| `OPENAI_API_KEY` | **server only** | Vision + text — never expose |
| `AI_PROVIDER` | server | `mock` (default) or `openai` |
| `NEXT_PUBLIC_APP_URL` | yes | Canonical app URL |

## App structure (tabs)

1. **Scan** — menu photo / sample analysis (home)
2. **Explore** — food knowledge
3. **Learn** — Phase 3 placeholder
4. **Journal** — meal photos + optional rating
5. **My** — preferences, companions, locale, mode

## Docs

- [PRD](./docs/PRD.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Database](./docs/DATABASE.md)
- [Development plan](./docs/DEVELOPMENT_PLAN.md)
- [Test plan](./docs/TEST_PLAN.md)

## Deploy / remote

Local git is initialized. **Do not** create a paid cloud resource, push to GitHub, or deploy without explicit user approval. A GitHub remote and deploy target must be provided by the user.

## License

Private / proprietary unless otherwise stated.
