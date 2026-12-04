# TasteMate — Architecture

## Overview

```
┌─────────────────────────────────────────────┐
│  Next.js App Router (PWA, mobile-first UI)  │
│  next-intl (KO/EN) · Tailwind · shadcn/ui   │
└──────────────────┬──────────────────────────┘
                   │ Server Actions / Route Handlers
┌──────────────────▼──────────────────────────┐
│  Service layer (provider-agnostic)          │
│  MenuVision · FoodKnowledge · Recommend ·   │
│  GroupRecommend · OrderTranslation · Prefs  │
└─────────┬──────────────────────┬────────────┘
          │ MockProvider         │ OpenAIProvider (optional)
          ▼                      ▼
   fixtures / seed         OPENAI_API_KEY (server)
          │
┌─────────▼───────────────────────────────────┐
│  Persistence                                │
│  Mock: localStorage / in-memory             │
│  Real: Supabase Postgres + Auth + Storage  │
└─────────────────────────────────────────────┘
```

## Frontend

- **App Router** under `src/app/[locale]/…` for locale-prefixed routes
- **Client islands** for camera, TTS, cart, journal uploads
- **Bottom tab bar** shared layout for Scan / Explore / Learn / Journal / My
- **Design tokens** as CSS variables in `globals.css`

## Service layer

All AI and domain logic goes through typed services in `src/services/`:

| Service | Responsibility |
|---------|----------------|
| `MenuVisionService` | Image → structured menu JSON (Zod) |
| `FoodKnowledgeService` | Match menu items to Food DB |
| `RecommendationService` | Personal scoring + explanations |
| `GroupRecommendationService` | Aggregate companion scores |
| `OrderTranslationService` | Local order phrases |
| `PreferenceService` | Preference merge / learning stubs |

Each service selects provider via `AI_PROVIDER` / env presence:

- `mock` — deterministic fixtures (Japan izakaya sample)
- `openai` — server-only OpenAI calls (wired but gated)

## Zero-Prompt & Dining Session

**Philosophy:** Don't make me prompt. Just help me eat. AI is the engine; chat is secondary.

```
Scan photo → create/append DiningSession → fast MenuVision
        → paint Zero-Prompt board (names, prices, fit)
        → async enrich (images, deep text, refined scores, UI priority)
        → Quick Actions / Compare / Order (no extra confirms)
        → optional context-aware chat (session context injected)
```

### Dining Session
Owns restaurant visit state: scans, items, members, recommendations, order, messages, context. Restored on relaunch; end → optionally link Journal.

### Progressive enrichment
Stage A (fast): OCR/structure + basic translations + rule scores  
Stage B (async): food images, deep descriptions, group refinements, proactive card field ordering from `user_interaction_patterns`

### Proactive UI (rule-based)
`UiPreferenceService` adjusts which card fields / Quick Actions surface first. Separate from taste `preferences`. User may disable/reset.

## Data flow (scan → order)

1. User uploads image or chooses **Sample menu** (creates or appends Dining Session)
2. `MenuVisionService.analyze()` → Zod-validated items (deduped into session)
3. `FoodKnowledgeService.match()` enriches with DB / seed
4. `RecommendationService` / group scoring → Zero-Prompt top board
5. Quick Actions / compare / cart → `OrderTranslationService.phrases()`
6. Optional context chat; optional journal after session end

## Auth model

- **Demo:** anonymous local profile + preferences (no network)
- **Supabase Auth:** email / Google when URL + anon key set
- Session used for RLS-scoped reads/writes; Mock Mode ignores remote

## PWA

- `manifest.webmanifest` + icons
- Basic offline shell caching via service worker registration (best-effort)
- Critical path still works online-first for AI

## Security

- Secrets only in server env (`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`)
- Client uses anon key + RLS
- Never trust client for allergy “confirmed” claims
- AI outputs labeled by source: menu / DB / estimated / unverified

## Extensibility

- New countries: seed foods + translation packs
- New AI vendor: implement provider interface, switch env
- Phase 2/3 features gated as disabled UI or stubs under Learn / My
