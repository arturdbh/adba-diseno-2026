-- ============================================================================
-- ADBA EXPERIENCE OS v2.0 — Core Database Schema (Supabase / PostgreSQL)
-- Represents living experiences, visitor memory, dynamic assets, event store,
-- and Social Media Director campaigns (aligned with Zod Experience Schema).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. DOMAIN ENUMS
-- ----------------------------------------------------------------------------
create type theme_id_enum as enum (
  'black',
  'luxury',
  'creator',
  'industrial',
  'neon'
);

create type story_id_enum as enum (
  'entrepreneur',
  'cafeteria',
  'restaurant',
  'medical',
  'corporate',
  'retail'
);

create type hero_id_enum as enum (
  'branding',
  'web',
  'dtf_uv',
  'dtf_textil',
  'printing',
  'promotional'
);

create type discovery_tier_enum as enum (
  'common',
  'uncommon',
  'rare',
  'legendary'
);

create type conversion_state_enum as enum (
  'browser',
  'interested',
  'engaged',
  'buyer',
  'hot_lead'
);

create type traffic_source_enum as enum (
  'google',
  'instagram',
  'facebook',
  'tiktok',
  'direct'
);

create type device_type_enum as enum (
  'mobile',
  'tablet',
  'desktop'
);

create type campaign_objective_enum as enum (
  'awareness',
  'engagement',
  'traffic',
  'sales',
  'showcase',
  'branding'
);

create type campaign_status_enum as enum (
  'draft',
  'pending',
  'approved',
  'scheduled',
  'active',
  'paused',
  'completed'
);

create type social_platform_enum as enum (
  'facebook',
  'instagram'
);

create type social_post_status_enum as enum (
  'draft',
  'approved',
  'scheduled',
  'published'
);

-- ----------------------------------------------------------------------------
-- 2. VISUAL GENOMES, THEMES & STORIES (Permanent Identity + Living Variations)
-- ----------------------------------------------------------------------------
create table if not exists public.visual_genomes (
  id text primary key,
  name text not null,
  colors jsonb not null default '[]'::jsonb,
  fonts jsonb not null default '["Space Grotesk", "Inter"]'::jsonb,
  lighting text not null check (lighting in ('studio', 'soft', 'neon')),
  motion_style text not null check (motion_style in ('elegant', 'cinematic', 'energetic')),
  composition text not null check (composition in ('minimal', 'editorial', 'immersive')),
  signature_elements jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.themes (
  id theme_id_enum primary key,
  name text not null,
  genome_id text not null references public.visual_genomes(id) on delete restrict,
  colors jsonb not null default '[]'::jsonb,
  background_style text not null,
  particle_style text not null default 'none',
  activation_rules jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stories (
  id story_id_enum primary key,
  title text not null,
  description text not null,
  hero_sequence hero_id_enum[] not null default '{}',
  preferred_themes theme_id_enum[] not null default '{}',
  story_graph jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. VISITORS, PERSISTENT MEMORY & EXPERIENCE SESSIONS
-- ----------------------------------------------------------------------------
create table if not exists public.visitors (
  id uuid primary key default gen_random_uuid(),
  first_visit_at timestamptz not null default now(),
  last_visit_at timestamptz not null default now(),
  total_sessions integer not null default 1 check (total_sessions >= 0),
  source traffic_source_enum not null default 'direct',
  device device_type_enum not null default 'desktop',
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_memory (
  visitor_id uuid primary key references public.visitors(id) on delete cascade,
  themes_seen theme_id_enum[] not null default '{}',
  stories_seen story_id_enum[] not null default '{}',
  heroes_seen hero_id_enum[] not null default '{}',
  projects_seen text[] not null default '{}',
  discoveries_unlocked text[] not null default '{}',
  rare_events_seen text[] not null default '{}',
  conversion_history conversion_state_enum[] not null default '{browser}',
  behavior_profile jsonb not null default '{
    "webInterest": 0,
    "brandingInterest": 0,
    "dtfUvInterest": 0,
    "dtfTextilInterest": 0,
    "printingInterest": 0,
    "promotionalInterest": 0,
    "primaryIntent": "dtf_uv",
    "engagementScore": 0,
    "conversionScore": 0
  }'::jsonb,
  last_theme theme_id_enum,
  last_story story_id_enum,
  last_hero hero_id_enum,
  updated_at timestamptz not null default now()
);

create table if not exists public.experience_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null references public.visitors(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  theme_id theme_id_enum not null references public.themes(id),
  story_id story_id_enum not null references public.stories(id),
  hero_id hero_id_enum not null,
  spotlight_hero hero_id_enum not null,
  rarity_tier discovery_tier_enum not null default 'common',
  conversion_state conversion_state_enum not null default 'browser',
  discoveries text[] not null default '{}',
  active_agents text[] not null default '{}',
  generated_asset_ids uuid[] not null default '{}',
  viewed_project_ids text[] not null default '{}',
  session_context jsonb not null default '{}'::jsonb
);

create index idx_experience_sessions_visitor on public.experience_sessions (visitor_id, started_at desc);
create index idx_experience_sessions_conversion on public.experience_sessions (conversion_state, started_at desc);

-- ----------------------------------------------------------------------------
-- 4. DYNAMIC ASSETS & PORTFOLIO CURATION
-- ----------------------------------------------------------------------------
create table if not exists public.generated_assets (
  id uuid primary key default gen_random_uuid(),
  cache_key text unique,
  category text not null,
  url text not null,
  generated boolean not null default false,
  generated_at timestamptz,
  theme_id theme_id_enum not null references public.themes(id),
  story_id story_id_enum references public.stories(id),
  hero_id hero_id_enum,
  genome_id text references public.visual_genomes(id),
  prompt_metadata jsonb,
  tags text[] not null default '{}' check (coalesce(array_length(tags, 1), 0) <= 25),
  created_at timestamptz not null default now()
);

create index idx_generated_assets_lookup on public.generated_assets (theme_id, hero_id, story_id);
create index idx_generated_assets_tags on public.generated_assets using gin (tags);

create table if not exists public.portfolio_projects (
  id text primary key,
  title text not null,
  client_name text not null,
  category hero_id_enum not null,
  story_affinity story_id_enum references public.stories(id),
  cover_asset_id uuid references public.generated_assets(id),
  gallery_asset_ids uuid[] not null default '{}',
  featured boolean not null default false,
  discovery_weight integer not null default 50 check (discovery_weight between 0 and 100),
  impact_metric text,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. DISCOVERIES & LIVE EVENTS (Temporadas / Rarezas / Dream Engine)
-- ----------------------------------------------------------------------------
create table if not exists public.discoveries (
  id text primary key,
  title text not null,
  description text not null,
  tier discovery_tier_enum not null default 'common',
  unlock_condition text not null,
  reward_type text not null check (reward_type in ('portfolio', 'animation', 'scene', 'experience')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id text primary key,
  title text not null,
  event_kind text not null check (event_kind in ('live_season', 'rare_dream')),
  start_date timestamptz,
  end_date timestamptz,
  spotlight_hero hero_id_enum,
  active_theme theme_id_enum references public.themes(id),
  probability numeric(4, 3) check (probability is null or (probability >= 0 and probability <= 1)),
  special_asset_ids uuid[] not null default '{}',
  effects jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. CAMPAIGNS & SOCIAL MEDIA DIRECTOR (Approval Queue + Publishing)
-- ----------------------------------------------------------------------------
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  campaign_scope text not null default 'social' check (campaign_scope in ('social', 'experience', 'omnichannel')),
  objective campaign_objective_enum not null,
  spotlight_hero hero_id_enum not null,
  theme_id theme_id_enum not null references public.themes(id),
  story_id story_id_enum not null references public.stories(id),
  status campaign_status_enum not null default 'draft',
  priority integer not null default 50 check (priority between 1 and 100),
  force_spotlight boolean not null default false,
  force_discovery boolean not null default false,
  force_rare_events boolean not null default false,
  start_date timestamptz not null,
  end_date timestamptz not null,
  budget numeric(12, 2) check (budget is null or budget >= 0),
  campaign_assets jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_campaigns_status_dates on public.campaigns (status, start_date, end_date);

create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  platform social_platform_enum not null,
  format text not null check (format in ('reel', 'post', 'carousel', 'story')),
  status social_post_status_enum not null default 'draft',
  caption text not null check (char_length(caption) >= 10),
  asset_ids uuid[] not null default '{}',
  approved_by uuid,
  approved_at timestamptz,
  scheduled_at timestamptz,
  published_at timestamptz,
  external_post_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_social_posts_queue on public.social_posts (status, scheduled_at asc);

-- ----------------------------------------------------------------------------
-- 7. EVENT BUS STORE & OUTBOX QUEUE (Decoupled Motor Communication)
-- ----------------------------------------------------------------------------
create table if not exists public.domain_events (
  event_id uuid primary key default gen_random_uuid(),
  event_type text not null,
  correlation_id text not null,
  session_id uuid references public.experience_sessions(id) on delete set null,
  visitor_id uuid references public.visitors(id) on delete set null,
  source text not null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create index idx_domain_events_type_time on public.domain_events (event_type, created_at desc);
create index idx_domain_events_correlation on public.domain_events (correlation_id);
create index idx_domain_events_unprocessed on public.domain_events (created_at asc) where processed_at is null;

-- ----------------------------------------------------------------------------
-- 8. AUTOMATIC updated_at TRIGGER
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_visual_genomes_updated before update on public.visual_genomes
  for each row execute function public.set_updated_at();
create trigger trg_themes_updated before update on public.themes
  for each row execute function public.set_updated_at();
create trigger trg_stories_updated before update on public.stories
  for each row execute function public.set_updated_at();
create trigger trg_visitor_memory_updated before update on public.visitor_memory
  for each row execute function public.set_updated_at();
create trigger trg_campaigns_updated before update on public.campaigns
  for each row execute function public.set_updated_at();
create trigger trg_social_posts_updated before update on public.social_posts
  for each row execute function public.set_updated_at();
