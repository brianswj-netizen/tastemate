# TasteMate — Development Plan

## Phase 1 — MVP (current)

**Goal:** Complete Understand → Choose → Order → Record on a Japan izakaya sample with Mock Mode.

| Workstream | Deliverable | Status target |
|------------|-------------|---------------|
| Docs | README, PRD, Architecture, DB, Plans | Done with scaffold |
| Design system | CSS variables, base UI, tab shell | Phase 1 |
| i18n | KO/EN messages + routing | Phase 1 |
| Dining Session | Create/append/restore/end; multi-scan dedupe | Phase 1 (priority) |
| Zero-Prompt board | Top picks, companion, adventure, avoid; progressive enrich | Phase 1 (priority) |
| Quick Actions / Compare | One-tap actions; 2+ compare | Phase 1 |
| Proactive UI prefs | Rule-based field priority; disable/reset | Phase 1 (basic) |
| Context chat | Secondary assist + disambiguation | Phase 1 stub/basic |
| Scan flow | Sample + upload UI, mock analysis | Phase 1 |
| Food detail | 3 depths | Phase 1 |
| Recommend | Personal + simple group scoring | Phase 1 |
| Order | Phrases + Web Speech TTS | Phase 1 |
| Journal | Photo + rating local | Phase 1 |
| Services | Mock/real provider split | Phase 1 |
| Supabase | Schema + RLS SQL; wire if keys | Phase 1 |
| Tests | Scoring unit + smoke | Phase 1 |
| Build | `npm run build` green | Phase 1 |

### Definition of Done (Phase 1)

- [x] Mobile tab navigation
- [x] Mock Mode explicit and usable without keys
- [x] Sample JP menu end-to-end
- [x] Recommendation unit tests
- [x] Docs in repo + Project store
- [x] Production build succeeds
- [ ] Real OpenAI Vision validated on live photos (needs user keys + approval)
- [ ] GitHub remote / deploy (needs user approval)

## Phase 2 — Depth

- Expand Food DB toward 120 filled entries (CN/FR/KR)
- Preference auto-learning from journal (with user override)
- Advanced group order sets + budget
- Trip / restaurant journaling
- Explore search & filters
- UI locales: JA, ZH-CN, FR

## Phase 3 — Learn & polish

- Quizzes, XP, badges, SRS
- Stats dashboards
- Bidirectional conversational helper
- Stronger offline caches
- More countries

## Engineering practices

1. Prefer Mock Mode defaults to avoid surprise billing
2. Zod-validate all AI JSON at service boundary
3. Keep UI components thin; logic in services
4. No secrets in client bundles
5. Feature flags / “Coming soon” for unfinished Phase 2/3 UI
6. Ask before creating paid cloud resources or deploying

## Suggested next implementation steps (after Phase 1)

1. User provides Supabase project + OpenAI key → switch `AI_PROVIDER=openai`, run migrations
2. Capture real menu photos for fixture expansion
3. Add GitHub remote and CI (lint/test/build)
4. Soft-launch PWA install prompts on staging
