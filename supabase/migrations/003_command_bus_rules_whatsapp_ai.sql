-- ============================================================================
-- ADBA EXPERIENCE OS — Migration 003
-- CQRS Command Bus · World Rule Engine · Experience Decisions & Feed
-- Recommendations · Asset Library · WhatsApp Intelligence · Knowledge Base
-- Lead Qualification & Human Handoff
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. COMMAND BUS (CQRS: Intentions vs Immutable Events)
-- ============================================================================
create table if not exists public.command_queue (
  id uuid primary key default gen_random_uuid(),
  command_type varchar(255) not null,
  aggregate_id varchar(255),
  payload jsonb not null default '{}'::jsonb,
  status varchar(50) not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  priority int not null default 100,
  retry_count int not null default 0,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

create index if not exists idx_command_queue_pending
  on public.command_queue (priority desc, created_at asc)
  where status = 'pending';

create table if not exists public.command_history (
  id uuid primary key default gen_random_uuid(),
  command_id uuid not null,
  command_type varchar(255) not null,
  aggregate_id varchar(255),
  payload jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  status varchar(50) not null,
  executed_at timestamptz not null default now()
);

-- ============================================================================
-- 2. EXPERIENCE DECISIONS, WORLD RULES & RULE ENGINE
-- ============================================================================
create table if not exists public.experience_decisions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid,
  decision_type varchar(255) not null,
  selected_value varchar(255) not null,
  score numeric(10,4) not null default 0,
  reason jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.world_rules (
  id uuid primary key default gen_random_uuid(),
  rule_name varchar(255) not null,
  rule_type varchar(100) not null,
  priority int not null default 100,
  active boolean not null default true,
  conditions jsonb not null default '{}'::jsonb,
  actions jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.rule_executions (
  id uuid primary key default gen_random_uuid(),
  rule_id uuid not null references public.world_rules(id) on delete cascade,
  session_id uuid,
  matched boolean not null default false,
  execution_time_ms int not null default 0,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. DISCOVERY UNLOCKS, RECOMMENDATIONS & EXPERIENCE FEED
-- ============================================================================
create table if not exists public.discovery_unlocks (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  discovery_id text not null,
  unlocked_at timestamptz not null default now()
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  score numeric(10,4) not null default 0,
  reason jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.experience_feed (
  id uuid primary key default gen_random_uuid(),
  feed_type varchar(100) not null,
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  priority int not null default 100,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz
);

-- ============================================================================
-- 4. ADVANCED SEO ENTITIES, SOCIAL QUEUE & ASSET COLLECTIONS
-- ============================================================================
create table if not exists public.seo_entities (
  id uuid primary key default gen_random_uuid(),
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  title varchar(255) not null,
  meta_description text,
  slug varchar(255) unique not null,
  keywords jsonb not null default '[]'::jsonb,
  schema_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.seo_generation_jobs (
  id uuid primary key default gen_random_uuid(),
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  status varchar(50) not null default 'pending',
  generated_at timestamptz
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  platform varchar(50) not null,
  account_name varchar(255) not null,
  active boolean not null default true
);

create table if not exists public.social_content_queue (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid,
  post_type varchar(100) not null,
  caption text not null,
  asset_ids jsonb not null default '[]'::jsonb,
  status varchar(50) not null default 'draft',
  scheduled_for timestamptz
);

create table if not exists public.social_publication_logs (
  id uuid primary key default gen_random_uuid(),
  queue_id uuid references public.social_content_queue(id) on delete set null,
  platform varchar(50) not null,
  success boolean not null default false,
  response jsonb not null default '{}'::jsonb,
  published_at timestamptz not null default now()
);

create table if not exists public.asset_collections (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  category varchar(100),
  active boolean not null default true
);

create table if not exists public.asset_tags (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid references public.assets(id) on delete cascade,
  tag varchar(255) not null
);

create index if not exists idx_asset_tags_tag on public.asset_tags (tag);

create table if not exists public.experience_health_metrics (
  id bigserial primary key,
  metric_name varchar(255) not null,
  metric_value numeric(18,4) not null,
  recorded_at timestamptz not null default now()
);

-- ============================================================================
-- 5. WHATSAPP INTELLIGENCE LAYER, KNOWLEDGE BASE & LEAD QUALIFICATION
-- ============================================================================
create table if not exists public.whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid,
  session_id uuid,
  phone_number varchar(50),
  current_agent varchar(100) not null default 'commerce',
  status varchar(50) not null default 'open',
  lead_score int not null default 0,
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.whatsapp_conversations(id) on delete cascade,
  sender varchar(50) not null check (sender in ('visitor', 'agent', 'human', 'system')),
  message text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.knowledge_base (
  id uuid primary key default gen_random_uuid(),
  category varchar(100) not null,
  question text not null,
  answer text not null,
  source_type varchar(100) not null default 'adba_official',
  active boolean not null default true
);

create table if not exists public.service_knowledge (
  id uuid primary key default gen_random_uuid(),
  hero_id varchar(100) not null,
  title varchar(255) not null,
  content text not null,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.lead_qualification (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.whatsapp_conversations(id) on delete cascade,
  intent varchar(100) not null,
  urgency varchar(100) not null default 'medium',
  budget_estimate numeric(12,2),
  lead_score int not null default 0,
  qualification_status varchar(100) not null default 'qualifying',
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_assignments (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null,
  assigned_user uuid,
  assigned_at timestamptz not null default now(),
  status varchar(50) not null default 'pending_handoff'
);
