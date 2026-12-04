# TasteMate — Database Design

## Engine

PostgreSQL via Supabase. UUIDs primary keys, `timestamptz` defaults, foreign keys with cascade where ownership-bound.

Migrations live in `supabase/migrations/`. Apply with Supabase CLI when a project exists; until then Mock Mode uses local persistence.

## Entity overview

### Identity & prefs

| Table | Purpose |
|-------|---------|
| `profiles` | User profile (`id` = `auth.users.id`) |
| `preferences` | Taste scales (−2…+2) per dimension |
| `dietary_restrictions` | Allergies / diets (hard constraints) |
| `companions` | Named companions + prefs JSON |
| `dining_groups` | Named groups of companions |

### Knowledge

| Table | Purpose |
|-------|---------|
| `countries` / `regions` | Geography |
| `foods` | Canonical dishes (~120 target: JP/CN/FR/KR × ~30) |
| `food_translations` | Localized names / descriptions |
| `ingredients` / `food_ingredients` | M2M |
| `cooking_methods` / `food_methods` | M2M |
| `food_similarities` | Related dishes |
| `taste_tags` | Flavor / texture tags on foods |

### Dining Session (Zero-Prompt unit of visit)

| Table | Purpose |
|-------|---------|
| `dining_sessions` | Restaurant visit: name/place, country, language, status (`active`/`ended`), timestamps |
| `dining_session_members` | Companions linked to this meal |
| `dining_session_scans` | Links `menu_scans` into a session (append photos) |
| `dining_session_messages` | Context-aware chat turns (RLS by session owner) |
| `dining_session_context` | JSON snapshot: focused food ids, compare set, order, UI hints |
| `menu_comparison_sessions` | 2+ foods compared within a dining session |

### Scan / recommend / order (extended, not duplicated)

| Table | Purpose |
|-------|---------|
| `menu_scans` | Upload metadata, locale, status; optional `dining_session_id` FK |
| `menu_scan_items` | Structured OCR lines + confidence |
| `recommendation_sessions` | Mode, group, results snapshot; FK to `dining_sessions` |
| `order_sessions` / `order_items` | Cart + phrases; FK to `dining_sessions` |

### UI pattern learning (separate from taste prefs)

| Table | Purpose |
|-------|---------|
| `user_ui_preferences` | Enabled flag, field priority, quick-action order, reset_at |
| `user_interaction_patterns` | Aggregated counts (photo opens, spice checks, compare uses, …) — no raw spam logs |

### Journal & learning (Phase 1 partial)

| Table | Purpose |
|-------|---------|
| `trips` / `visits` / `meals` / `meal_reviews` | Experience log |
| `learning_*` | Phase 3 stubs (tables reserved) |
| `ai_usage_logs` | Cost / rate observability |

## RLS principles

1. `profiles`: user can read/update own row only
2. Child tables (`preferences`, `companions`, `menu_scans`, `meals`, …): `user_id = auth.uid()`
3. Knowledge tables (`foods`, translations, ingredients): **public read**, write via service role / admin only
4. Storage buckets for menu/journal images: path prefix `user_id/…`

Example policy pattern:

```sql
create policy "own_rows" on public.menu_scans
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

## Indexes

- `menu_scans(user_id, created_at desc)`
- `menu_scan_items(scan_id)`
- `foods(country_code)`, `food_translations(food_id, locale)`
- `meals(user_id, created_at desc)`

## Seed strategy

- Phase 1 ships JSON/TS seed under `src/data/` with a solid **Japan** set and placeholder slots toward 120 foods
- SQL seed optional in later migrations once Supabase project is linked

## Mock Mode mapping

| Domain | Mock store |
|--------|------------|
| Profile / prefs / companions | `localStorage` key `tm:profile` |
| Journal | `tm:journal` |
| Active Dining Session (+ scans, order, messages, compare) | `tm:dining` |
| UI prefs / interaction patterns | `tm:ui-prefs`, `tm:ui-patterns` |
| Foods | in-repo seed modules |
