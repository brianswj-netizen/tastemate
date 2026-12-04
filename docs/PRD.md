# TasteMate — Product Requirements Document (Phase 1)

## Vision

TasteMate is an AI food-travel companion that helps travelers **understand** foreign menus, **choose** dishes that fit personal and group preferences, **order** in the local language, **experience** meals with confidence, and **learn** food culture over time.

**Slogan:** Your Personal Food Companion  
**Zero-Prompt slogan:** Don't make me prompt. Just help me eat.  
**Value chain:** Understand → Choose → Order → Experience & Learn  

Primary UX unit is a **Dining Session** (one restaurant visit). Chat is a *secondary* assist with auto-injected session context — never a chat-first product.

## Goals (Phase 1 MVP)

Ship a mobile-first PWA that completes the core restaurant flow without requiring paid APIs (Mock Mode), while remaining ready for Supabase + OpenAI when keys are present.

### In scope

- Bottom tabs: Scan (home), Explore, Learn (stub), Journal, My
- Skipable onboarding preference survey; demo use without login
- Menu scan: upload or sample Japan izakaya analysis
- Food detail with 3 depth levels (brief / detailed / deep dive)
- Personal + simple group recommendation scoring
- Order list, local-language phrases, Web Speech API TTS when available
- Journal: photo + optional rating (local persistence in Mock Mode)
- KO/EN UI via next-intl
- Design system (Warm Coral / Charcoal / Cream / Sage)
- Service-layer stubs with Mock vs real provider separation
- Seed food structure aimed at ~120 foods (JP sample filled solidly)
- Supabase schema/migrations + RLS design; auth when keys exist
- Unit tests for recommendation scoring; smoke path coverage
- Production build succeeds

### Out of scope / deferred

- Full live Vision OCR accuracy guarantees (requires real provider + tuning)
- Phase 2: advanced group sets, trip/restaurant history, more UI locales
- Phase 3: gamification, SRS, deep Learn content
- Apple Sign-In, paid hosting, production deploy without approval

## Personas & scenarios

| Persona | Need |
|---------|------|
| Korean traveler in Japan | Read izakaya menu, pick safe tasty options, order in Japanese |
| Group traveler | Balance spicy / cilantro / allergy constraints across companions |
| Foreign visitor in Korea | Understand hangul menus (Phase 2+ language packing) |

**Primary demo scenario:** Japan izakaya — photo/sample → structured menu → Korean explanations → recommendations → Japanese order phrases + TTS → journal entry.

## Functional requirements

### FR-1 Scan + Dining Session + Zero-Prompt
- Capture or upload menu image(s); provide sample menu for demo
- First scan **creates** a Dining Session; further photos **append** to the active session (dedupe items)
- Restore in-progress session after relaunch; user can end / start new meal
- Analyze via `MenuVisionService` (mock or real) with **progressive enrichment** (fast names/prices first; images, deep copy, refined scores async)
- **Zero-Prompt result board** (no user prompt required): top picks 3–5, companion-friendly, adventure picks, avoid/caution, per-card fit scores, ingredients, photos, warnings
- Quick Actions on food cards (one tap, no confirm hops)
- Menu compare for 2+ selected dishes
- Rule-based proactive UI priority from interaction patterns (`user_ui_preferences` / `user_interaction_patterns`) — separate from taste prefs; user can disable/reset
- Context-aware chat is secondary; never guess ambiguous “이거/둘 중”
- Never present guessed allergens as confirmed facts
- Shortened core flow: open → scan → auto recommend → select → order

### FR-2 Food detail
- Depth levels: `brief` | `detailed` | `deep`
- Fields: names, pronunciation, region, ingredients, taste, spice, allergy *possible*, Korean comparison, recommendation reason

### FR-3 Preferences & companions
- Preference scales −2…+2; unknown ≠ neutral
- Allergies / dietary restrictions stored separately
- Companions with relation + prefs; group scoring: allergy hard-fail > preference score

### FR-4 Recommendations
- Modes: Safe / Balanced (default) / Adventure
- Rule-based score + short explanation text
- Personal and simple group aggregates (avg, min, restrictions)

### FR-5 Order assistant
- Cart/order list from selected dishes
- Local phrases (JA sample): original / translation / pronunciation
- TTS play / repeat / rate / copy when Web Speech API exists

### FR-6 Journal
- Photo + optional 1–5 rating + free note
- Persist locally in Mock Mode; Supabase when configured

### FR-7 My / Auth
- Demo profile without login
- Email/Google auth wiring when Supabase keys present
- Explicit Mock Mode indicator

## Non-functional

- Mobile-first, touch targets ≥44px on primary actions
- API keys server-only
- Type-safe Zod boundaries on AI JSON
- RLS ownership on user data
- Cost awareness: mock default, cache-ready service layer

## Success metrics (qualitative Phase 1)

- User can complete sample izakaya flow without accounts or keys
- Recommendation unit tests pass
- `npm run build` succeeds
- Docs match implemented behavior (Mock vs real clearly stated)

## Risks

| Risk | Mitigation |
|------|------------|
| Vision hallucination | Confidence + “unverified” labels; mock fixtures for demo |
| Allergy liability | Soft warnings only; “confirm with restaurant” copy |
| API cost | Mock default; usage logging stubs |
| Offline restaurant Wi‑Fi | PWA basics + local demo persistence |
