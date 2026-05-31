-- Kongyot Workspace Supabase preparation
-- LocalStorage remains the current fallback. Apply this schema only when cloud sync is ready.

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  owner_name text not null default 'Kongyot Loungon',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  name text not null,
  description text not null default '',
  color text not null default 'pink',
  icon text not null default 'folder',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  name text not null,
  type text not null default 'website',
  url text not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists feed_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null unique,
  category text not null,
  source_type text not null default 'rss',
  priority text not null default 'education',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists feed_items (
  id uuid primary key default gen_random_uuid(),
  source_id uuid references feed_sources(id) on delete set null,
  title text not null,
  summary text not null default '',
  image_url text,
  video_url text,
  source_url text not null unique,
  category text not null,
  content_type text not null default 'article',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists article_summaries (
  id uuid primary key default gen_random_uuid(),
  feed_item_id uuid references feed_items(id) on delete cascade,
  source_url text not null,
  ai_summary text not null default '',
  model text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
