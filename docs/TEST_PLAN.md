# TasteMate — Test Plan

## Strategy

| Layer | Tool | Focus |
|-------|------|-------|
| Unit | Vitest | Recommendation scoring, Zod schemas, preference merge |
| Component (light) | Testing Library (optional) | Critical interactive widgets |
| Smoke / E2E | Playwright | Sample scan → recommend → order happy path |
| Manual | Device / browser | Camera permissions, TTS voices, PWA install |

## Unit cases (Phase 1)

### Recommendation scoring

- Allergy hard-fail → score 0 / excluded regardless of taste match
- High preference alignment → higher score than mismatch
- Safe mode penalizes spice / raw / adventure tags more than Adventure mode
- Group score uses min companion score when restriction risk present
- Unknown preference dimension does not count as neutral zero bias incorrectly

### Menu vision mock

- Sample JP fixture returns Zod-valid items
- Missing price → `null`, not invented number
- Confidence present on each item

### Order phrases

- JA phrases include original + KO/EN translation fields for sample dishes

## Zero-Prompt / Dining Session scenarios

1. One restaurant: upload/sample 3 menu photos; session retains earlier items
2. After third photo, first-scan info still present (dedupe, not wipe)
3. Select a dish → Quick Action “이게 뭐야?” answers for that dish (no chat required)
4. Select two dishes → compare / “둘 중” only when compare set is clear; else ask to pick
5. Companions + group recommendations on Zero-Prompt board
6. Order list + local-language special request
7. Relaunch app → active Dining Session restored
8. Start new meal → previous session ended
9. Interaction patterns shift card field order on next session (when enabled)
10. Uncertain allergens never labeled “safe”

## Smoke path (Playwright)

1. Open `/ko` → land on Scan (or onboarding once)
2. Skip onboarding if shown
3. Tap “Sample menu (Japan izakaya)” → Dining Session created
4. See Zero-Prompt board (top picks) + menu cards with fit scores
5. Quick Action or open food detail; switch depth tabs
6. Add item to order; open Order assistant
7. See Japanese phrase; copy button works
8. Reload page → session still active
9. Journal: add note/rating (photo optional in CI)

CI may skip camera and real TTS assertions.

## Manual checklist

- [ ] iOS Safari / Android Chrome layout (bottom tabs not obscured)
- [ ] TTS in JA when voice installed
- [ ] Mock banner visible without keys
- [ ] With Supabase keys: sign-in creates profile row
- [ ] `npm run build` locally

## Non-goals (Phase 1)

- Full OCR accuracy benchmarks
- Load / cost soak tests against OpenAI
- Visual regression suite

## Commands

```bash
npm run test
npm run test:e2e
npm run build
```
