-- ============================================================================
-- ADBA EXPERIENCE OS — Unified 13-Domain SQL Architecture (adba_core)
-- Domains:
--   1. auth        2. experience   3. content     4. seo
--   5. portfolio   6. assets       7. campaigns   8. social
--   9. visitors   10. analytics   11. ai         12. events (Event Sourcing)
--  13. system (world_state, world_snapshots, online_visitors)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. AUTH
-- ============================================================================
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email varchar(255) unique not null,
  password_hash text not null,
  full_name varchar(255),
  role varchar(50) not null default 'admin',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. EXPERIENCE (Themes, Genomes, Heroes, Stories, Story Graph, Scenes, Dreams)
-- ============================================================================
create table if not exists public.visual_genomes_v2 (
  id uuid primary key default gen_random_uuid(),
  slug varchar(100) unique not null,
  name varchar(255) not null,
  colors jsonb not null default '[]'::jsonb,
  fonts jsonb not null default '["Space Grotesk", "Inter"]'::jsonb,
  lighting varchar(100) not null default 'studio',
  motion_style varchar(100) not null default 'cinematic',
  composition varchar(100) not null default 'immersive',
  signature_elements jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.heroes (
  id varchar(100) primary key,
  title varchar(255) not null,
  headline text not null,
  description text,
  category varchar(100),
  weight int not null default 100,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.story_nodes (
  id uuid primary key default gen_random_uuid(),
  story_id varchar(100) not null,
  hero_id varchar(100) references public.heroes(id) on delete set null,
  title varchar(255) not null,
  next_nodes jsonb not null default '[]'::jsonb,
  position_x int default 0,
  position_y int default 0,
  sort_order int not null default 0
);

create table if not exists public.scenes (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  scene_type varchar(100) not null,
  hero_id varchar(100) references public.heroes(id) on delete set null,
  theme_id varchar(50),
  rarity varchar(50) not null default 'common',
  sort_order int not null default 0,
  active boolean not null default true,
  configuration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.dream_scene_library (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  description text,
  rarity varchar(50) not null default 'rare',
  trigger_probability numeric(6,4) not null default 0.0500,
  scene_id uuid references public.scenes(id) on delete set null,
  active boolean not null default true,
  scene_definition jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 3. CONTENT OPERATING SYSTEM (Blocks, Variants, FAQs, Modals, Testimonials)
-- ============================================================================
create table if not exists public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  content_key varchar(255) unique not null,
  title varchar(255),
  block_type varchar(100) not null default 'text',
  content text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.content_variants (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references public.content_blocks(id) on delete cascade,
  variant_name varchar(255) not null,
  conditions jsonb not null default '{}'::jsonb,
  content text not null,
  weight int not null default 100,
  active boolean not null default true
);

create table if not exists public.faq_categories (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  slug varchar(255) unique not null
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.faq_categories(id) on delete set null,
  category_slug varchar(255),
  question text not null,
  answer text not null,
  seo_weight int not null default 100,
  active boolean not null default true
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name varchar(255) not null,
  service_type varchar(100),
  rating int check (rating between 1 and 5),
  testimonial text not null,
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  client_type varchar(100),
  challenge text,
  solution text,
  result text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.modals (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  body text not null,
  cta_text varchar(255),
  cta_url text,
  active boolean not null default false,
  priority int not null default 0
);

-- ============================================================================
-- 4. SEO INTELLIGENCE & PROGRAMMATIC LANDING FACTORY
-- ============================================================================
create table if not exists public.seo_clusters (
  id uuid primary key default gen_random_uuid(),
  cluster_name varchar(255) unique not null,
  intent varchar(100) not null,
  priority int not null default 100
);

create table if not exists public.seo_keywords (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references public.seo_clusters(id) on delete cascade,
  keyword_text varchar(255) not null,
  search_intent varchar(100) not null,
  active boolean not null default true
);

create table if not exists public.seo_pages (
  id uuid primary key default gen_random_uuid(),
  slug varchar(255) unique not null,
  title varchar(255) not null,
  meta_description text not null,
  h1 text not null,
  canonical_url text,
  keywords jsonb not null default '[]'::jsonb,
  schema_json jsonb not null default '{}'::jsonb,
  og_asset_id uuid,
  story_id varchar(100),
  hero_id varchar(100) references public.heroes(id) on delete set null,
  generated boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.seo_metrics (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.seo_pages(id) on delete cascade,
  impressions int not null default 0,
  clicks int not null default 0,
  leads int not null default 0,
  ctr numeric(10,4) default 0,
  avg_position numeric(10,2) default 0,
  conversion_rate numeric(10,4) default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.internal_link_rules (
  id uuid primary key default gen_random_uuid(),
  source_entity varchar(255) not null,
  target_entity varchar(255) not null,
  anchor_text varchar(255) not null,
  weight int not null default 100
);

-- ============================================================================
-- 5. ASSETS & GENERATED PROMPTS
-- ============================================================================
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(),
  asset_type varchar(100) not null,
  title varchar(255) not null,
  url text not null,
  theme_id varchar(50),
  hero_id varchar(100),
  story_id varchar(100),
  generated boolean not null default false,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.generated_prompts (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid references public.assets(id) on delete set null,
  request_id varchar(255) not null,
  prompt text not null,
  negative_prompt text,
  genome_id varchar(100),
  model varchar(255),
  generation_time_ms int,
  status varchar(50) not null default 'completed',
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 6. PROMOTIONS, MONTHLY OFFERS & SMART RULES (Cintillo / Bug / Modal)
-- ============================================================================
create table if not exists public.monthly_offers (
  id uuid primary key default gen_random_uuid(),
  title varchar(255) not null,
  subtitle text,
  description text,
  display_type varchar(50) not null default 'banner'
    check (display_type in ('banner', 'bug', 'modal', 'toast', 'hero', 'floating')),
  cta_text varchar(100),
  cta_url text,
  theme_id varchar(50),
  background_color varchar(20),
  text_color varchar(20),
  priority int not null default 100,
  active boolean not null default false,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);

create table if not exists public.smart_promotions (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid references public.monthly_offers(id) on delete cascade,
  title varchar(255) not null,
  rule_type varchar(100) not null,
  rule_value varchar(255) not null,
  conditions jsonb not null default '{}'::jsonb,
  actions jsonb not null default '{}'::jsonb,
  priority int not null default 50,
  active boolean not null default true
);

-- ============================================================================
-- 7. VISITOR INTELLIGENCE, JOURNEYS, LEADS & WHATSAPP TRACKING
-- ============================================================================
create table if not exists public.visitor_interest_scores (
  visitor_id uuid primary key,
  branding_score int not null default 0,
  web_score int not null default 0,
  dtf_uv_score int not null default 0,
  dtf_textil_score int not null default 0,
  printing_score int not null default 0,
  promotional_score int not null default 0,
  visitor_mood varchar(50) not null default 'curioso',
  updated_at timestamptz not null default now()
);

create table if not exists public.lead_scores (
  visitor_id uuid primary key,
  score int not null default 0,
  state varchar(50) not null default 'browser',
  updated_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid,
  full_name varchar(255) not null,
  phone varchar(255),
  email varchar(255),
  interest_type varchar(100),
  score int not null default 0,
  status varchar(100) not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.whatsapp_events (
  id bigserial primary key,
  visitor_id uuid,
  session_id uuid,
  hero_id varchar(100),
  campaign_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_journeys (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null,
  first_event_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  duration_seconds int not null default 0,
  conversions int not null default 0,
  journey_type varchar(100),
  exited_at_stage varchar(100)
);

create table if not exists public.visitor_checkpoints (
  id bigserial primary key,
  journey_id uuid not null references public.visitor_journeys(id) on delete cascade,
  checkpoint_type varchar(100) not null,
  score int not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.visitor_actions (
  id bigserial primary key,
  session_id uuid not null,
  event_type varchar(100) not null,
  target_type varchar(100),
  target_id varchar(255),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 8. ANALYTICS, LEARNING ENGINE & SOCIAL METRICS
-- ============================================================================
create table if not exists public.experience_metrics (
  id uuid primary key default gen_random_uuid(),
  theme_id varchar(50) not null,
  story_id varchar(100) not null,
  hero_id varchar(100) not null,
  sessions bigint not null default 0,
  avg_duration_seconds bigint not null default 0,
  whatsapp_clicks bigint not null default 0,
  leads_generated bigint not null default 0,
  conversions bigint not null default 0,
  engagement_rate numeric(10,4) default 0,
  conversion_rate numeric(10,4) default 0
);

create table if not exists public.experience_patterns (
  id uuid primary key default gen_random_uuid(),
  pattern_name varchar(255) not null,
  success_rate numeric(10,4) not null default 0,
  sessions int not null default 0,
  avg_duration int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hero_performance (
  hero_id varchar(100) primary key,
  views bigint not null default 0,
  engagements bigint not null default 0,
  whatsapp_clicks bigint not null default 0,
  leads bigint not null default 0,
  conversions bigint not null default 0,
  conversion_rate numeric(10,4) default 0
);

create table if not exists public.interaction_heatmap (
  id bigserial primary key,
  scene_id varchar(255) not null,
  component_id varchar(255) not null,
  interactions int not null default 0,
  engagement_seconds bigint not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.decision_results (
  id uuid primary key default gen_random_uuid(),
  decision_type varchar(100) not null,
  decision_value varchar(255) not null,
  impressions int not null default 0,
  engagement int not null default 0,
  conversions int not null default 0,
  score numeric(10,4) not null default 0
);

create table if not exists public.social_content_metrics (
  post_id uuid primary key,
  platform varchar(50) not null,
  impressions int not null default 0,
  clicks int not null default 0,
  interactions int not null default 0,
  leads_generated int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.service_rankings (
  service_id varchar(100) primary key,
  views bigint not null default 0,
  engagements bigint not null default 0,
  clicks bigint not null default 0,
  leads bigint not null default 0,
  conversions bigint not null default 0
);

-- ============================================================================
-- 9. AI AGENTS & MEMORY
-- ============================================================================
create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  type varchar(100) not null,
  enabled boolean not null default true,
  configuration jsonb not null default '{}'::jsonb
);

create table if not exists public.agent_memory (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.agents(id) on delete cascade,
  conversations jsonb not null default '[]'::jsonb,
  learned_patterns jsonb not null default '[]'::jsonb,
  success_score numeric(5,2) not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.prompt_history (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid references public.agents(id) on delete set null,
  prompt text not null,
  response_summary text,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 10. EVENT SOURCING CORE (Streams, Immutable Event Store, Snapshots, Projections)
-- ============================================================================
create table if not exists public.event_streams (
  stream_id varchar(255) primary key,
  aggregate_id varchar(255) not null,
  aggregate_type varchar(100) not null,
  current_version int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.event_store (
  id bigserial primary key,
  event_id uuid unique not null default gen_random_uuid(),
  stream_id varchar(255) not null references public.event_streams(stream_id) on delete cascade,
  aggregate_id varchar(255) not null,
  aggregate_type varchar(100) not null,
  event_type varchar(255) not null,
  event_version int not null,
  payload jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (aggregate_id, event_version)
);

create index if not exists idx_event_store_aggregate on public.event_store (aggregate_id, event_version);
create index if not exists idx_event_store_type_created on public.event_store (event_type, created_at desc);

create table if not exists public.snapshots (
  id uuid primary key default gen_random_uuid(),
  aggregate_id varchar(255) not null,
  version int not null,
  state jsonb not null,
  created_at timestamptz not null default now(),
  unique (aggregate_id, version)
);

create table if not exists public.projections (
  projection_id varchar(255) primary key,
  name varchar(255) not null,
  version int not null default 0,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.dead_letter_events (
  id bigserial primary key,
  event_id uuid not null,
  event_type varchar(255) not null,
  error_message text not null,
  payload jsonb not null default '{}'::jsonb,
  failed_at timestamptz not null default now()
);

-- ============================================================================
-- 11. SYSTEM WORLD STATE, SNAPSHOTS & ONLINE VISITORS
-- ============================================================================
create table if not exists public.experience_world_state (
  id int primary key default 1 check (id = 1),
  active_theme varchar(50) not null default 'creator',
  active_story varchar(100) not null default 'cafeteria',
  spotlight_hero varchar(100) not null default 'dtf_uv',
  active_campaign uuid,
  featured_project text,
  monthly_offer uuid references public.monthly_offers(id) on delete set null,
  active_dream_event varchar(255),
  season varchar(100) not null default 'normal',
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.world_snapshots (
  id bigserial primary key,
  world_state jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.online_visitors (
  session_id uuid primary key,
  visitor_id uuid,
  last_ping timestamptz not null default now()
);

create index if not exists idx_online_visitors_ping on public.online_visitors (last_ping desc);
