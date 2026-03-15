-- Enable UUID extension
create extension if not exists "pgcrypto";

-- Brand table
create table brand (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'My Brand',
  website_url text,
  primary_color text default '#000000',
  secondary_color text default '#ffffff',
  accent_color text default '#0000ff',
  primary_font text default 'Inter',
  secondary_font text,
  brand_voice text,
  messaging_pillars text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Insert default brand row (single-org pattern)
insert into brand (name) values ('My Brand');

-- Brand assets
create table brand_assets (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('logo', 'font', 'headshot', 'reference_post')),
  name text not null,
  storage_path text not null,
  public_url text not null,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Campaigns
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brief text not null,
  platform text not null check (platform in ('instagram', 'facebook', 'linkedin', 'twitter')),
  aspect_ratio text not null check (aspect_ratio in ('1:1', '4:5', '16:9', '9:16')),
  status text default 'draft' check (status in ('draft', 'active', 'archived')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Creatives
create table creatives (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns(id) on delete cascade,
  headline text,
  body_copy text,
  cta text,
  imagen_prompt text not null,
  storage_path text,
  public_url text,
  status text default 'generating' check (status in ('generating', 'ready', 'failed')),
  generation_params jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS policies
alter table brand enable row level security;
alter table brand_assets enable row level security;
alter table campaigns enable row level security;
alter table creatives enable row level security;

create policy "auth users only" on brand for all using (auth.role() = 'authenticated');
create policy "auth users only" on brand_assets for all using (auth.role() = 'authenticated');
create policy "auth users only" on campaigns for all using (auth.role() = 'authenticated');
create policy "auth users only" on creatives for all using (auth.role() = 'authenticated');

-- Storage buckets (run separately in Supabase dashboard or via CLI)
-- insert into storage.buckets (id, name, public) values ('brand-assets', 'brand-assets', false);
-- insert into storage.buckets (id, name, public) values ('generated-creatives', 'generated-creatives', false);
