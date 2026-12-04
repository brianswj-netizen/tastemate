-- TasteMate Phase 1 schema + RLS
-- Apply with Supabase CLI when a project exists. Mock Mode does not require this.

create extension if not exists "pgcrypto";

-- Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  ui_locale text default 'ko',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dimension text not null,
  value int check (value between -2 and 2),
  unique (user_id, dimension)
);

create table if not exists public.dietary_restrictions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  label text not null,
  ingredient_keys text[] not null default '{}'
);

create table if not exists public.companions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  relation text,
  preferences jsonb not null default '{}',
  restrictions jsonb not null default '[]'
);

-- Knowledge (public read)
create table if not exists public.foods (
  id text primary key,
  country_code text not null,
  region text,
  slug text not null,
  category text,
  spice_level int default 0,
  taste jsonb not null default '{}',
  ingredients text[] not null default '{}',
  cooking_methods text[] not null default '{}',
  allergen_possible text[] not null default '{}',
  filled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.food_translations (
  id uuid primary key default gen_random_uuid(),
  food_id text not null references public.foods (id) on delete cascade,
  locale text not null,
  name text not null,
  pronunciation text,
  description_brief text,
  description_detailed text,
  description_deep text,
  unique (food_id, locale)
);

-- Dining sessions (Zero-Prompt unit)
create table if not exists public.dining_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'ended')),
  restaurant_name text,
  location text,
  country_code text,
  menu_locale text,
  recommend_mode text default 'balanced',
  context jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dining_session_members (
  id uuid primary key default gen_random_uuid(),
  dining_session_id uuid not null references public.dining_sessions (id) on delete cascade,
  companion_id uuid references public.companions (id) on delete set null,
  display_name text
);

create table if not exists public.menu_scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dining_session_id uuid references public.dining_sessions (id) on delete set null,
  locale text,
  restaurant_hint text,
  mock boolean default false,
  notes text[] default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.dining_session_scans (
  dining_session_id uuid not null references public.dining_sessions (id) on delete cascade,
  menu_scan_id uuid not null references public.menu_scans (id) on delete cascade,
  primary key (dining_session_id, menu_scan_id)
);

create table if not exists public.menu_scan_items (
  id text primary key,
  menu_scan_id uuid not null references public.menu_scans (id) on delete cascade,
  food_id text references public.foods (id),
  original_name text not null,
  translated_name text not null,
  pronunciation text,
  price numeric,
  currency text,
  confidence real,
  tags text[] default '{}',
  allergen_hints text[] default '{}',
  unverified boolean default false,
  payload jsonb not null default '{}'
);

create table if not exists public.dining_session_messages (
  id uuid primary key default gen_random_uuid(),
  dining_session_id uuid not null references public.dining_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  focused_menu_item_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.dining_session_context (
  dining_session_id uuid primary key references public.dining_sessions (id) on delete cascade,
  focused_menu_item_id text,
  compare_item_ids text[] default '{}',
  order_item_ids text[] default '{}',
  ui_hints jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_comparison_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dining_session_id uuid references public.dining_sessions (id) on delete cascade,
  item_ids text[] not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.recommendation_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dining_session_id uuid references public.dining_sessions (id) on delete cascade,
  mode text not null default 'balanced',
  results jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists public.order_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dining_session_id uuid references public.dining_sessions (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_session_id uuid not null references public.order_sessions (id) on delete cascade,
  menu_item_id text,
  quantity int not null default 1,
  phrase_original text,
  phrase_translation text
);

create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  dining_session_id uuid references public.dining_sessions (id) on delete set null,
  food_name text not null,
  rating int check (rating between 1 and 5),
  note text,
  photo_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.user_ui_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  enabled boolean not null default true,
  field_priority text[] not null default '{}',
  quick_action_order text[] not null default '{}',
  reset_at timestamptz
);

create table if not exists public.user_interaction_patterns (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  photo_opens int not null default 0,
  ingredient_views int not null default 0,
  spice_checks int not null default 0,
  compare_uses int not null default 0,
  order_helper_opens int not null default 0,
  detail_opens int not null default 0,
  recommend_selects int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  provider text,
  operation text,
  tokens int,
  created_at timestamptz not null default now()
);

create index if not exists menu_scans_user_created_idx on public.menu_scans (user_id, created_at desc);
create index if not exists dining_sessions_user_status_idx on public.dining_sessions (user_id, status);
create index if not exists foods_country_idx on public.foods (country_code);

alter table public.profiles enable row level security;
alter table public.preferences enable row level security;
alter table public.dietary_restrictions enable row level security;
alter table public.companions enable row level security;
alter table public.dining_sessions enable row level security;
alter table public.dining_session_members enable row level security;
alter table public.menu_scans enable row level security;
alter table public.dining_session_scans enable row level security;
alter table public.menu_scan_items enable row level security;
alter table public.dining_session_messages enable row level security;
alter table public.dining_session_context enable row level security;
alter table public.menu_comparison_sessions enable row level security;
alter table public.recommendation_sessions enable row level security;
alter table public.order_sessions enable row level security;
alter table public.order_items enable row level security;
alter table public.meals enable row level security;
alter table public.user_ui_preferences enable row level security;
alter table public.user_interaction_patterns enable row level security;
alter table public.foods enable row level security;
alter table public.food_translations enable row level security;

create policy profiles_own on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy preferences_own on public.preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy dietary_own on public.dietary_restrictions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy companions_own on public.companions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy dining_own on public.dining_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy dining_members_own on public.dining_session_members for all using (
  exists (select 1 from public.dining_sessions d where d.id = dining_session_id and d.user_id = auth.uid())
);
create policy scans_own on public.menu_scans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy scan_items_own on public.menu_scan_items for all using (
  exists (select 1 from public.menu_scans s where s.id = menu_scan_id and s.user_id = auth.uid())
);
create policy messages_own on public.dining_session_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy context_own on public.dining_session_context for all using (
  exists (select 1 from public.dining_sessions d where d.id = dining_session_id and d.user_id = auth.uid())
);
create policy compare_own on public.menu_comparison_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy reco_own on public.recommendation_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy order_own on public.order_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy order_items_own on public.order_items for all using (
  exists (select 1 from public.order_sessions o where o.id = order_session_id and o.user_id = auth.uid())
);
create policy meals_own on public.meals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy ui_prefs_own on public.user_ui_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy ui_patterns_own on public.user_interaction_patterns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy foods_read on public.foods for select using (true);
create policy food_tr_read on public.food_translations for select using (true);
