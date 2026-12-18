-- AesthetIQ OS — Multi-Tenant Med Spa Revenue & Marketing SaaS Schema
-- Run this once in your Supabase SQL Editor (https://supabase.com/dashboard)

create extension if not exists "pgcrypto";

-- 1. Clinics (Multi-tenant workspace per Med Spa)
create table if not exists public.clinics (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  slug text unique not null,
  name text not null,
  website_url text,
  city text not null default 'Miami, FL',
  hours text not null default 'Mon–Sat 9am–7pm',
  consult_fee text not null default 'Complimentary ($50 deposit applied to treatment)',
  theme text not null default 'gold',
  google_rating numeric(2,1) default 4.9,
  review_count integer default 215,
  scraped_summary text,
  providers jsonb not null default '["Dr. Elena Cruz (MD)", "Maya Lin (NP-C)", "Sofia Patel (LE)"]'::jsonb,
  created_at timestamptz not null default now()
);

-- 2. Treatments (Per-clinic service menu & AI upsell pairings)
create table if not exists public.treatments (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  category text not null default 'Injectables',
  price_hint text not null,
  avg_ticket integer not null default 500,
  downtime text not null default 'Minimal',
  rebook_days integer not null default 90,
  upsell_pairing text,
  description text,
  created_at timestamptz not null default now()
);

-- 3. Campaigns (Meta/IG/TikTok/Google Ad & Bio-Link Attribution)
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  channel text not null default 'Instagram Ads',
  utm_campaign text not null,
  ad_spend numeric(10,2) not null default 0,
  clicks integer not null default 0,
  status text not null default 'Active',
  created_at timestamptz not null default now()
);

-- 4. Leads & Pipeline Opportunities (GoHighLevel-style CRM + Med Spa fields)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  name text not null,
  phone text not null,
  email text not null,
  treatment text not null,
  stage text not null default 'New Inquiry',
  channel text not null default 'IG Bio Link',
  utm_campaign text,
  assigned_provider text default 'Maya Lin (NP-C)',
  requested_slot text,
  first_visit boolean not null default true,
  est_value integer not null default 500,
  actual_value integer default 0,
  concern_notes text,
  photo_concern_url text,
  after_hours boolean not null default false,
  rebook_due_date date,
  created_at timestamptz not null default now()
);

-- 5. Unified Inbox Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  sender text not null check (sender in ('patient', 'ai', 'staff')),
  channel text not null default 'Web Widget',
  body text not null,
  created_at timestamptz not null default now()
);

-- 6. Automated Follow-up & Rebooking Logs
create table if not exists public.followups (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  step_type text not null,
  scheduled_for text not null,
  status text not null default 'Scheduled',
  message_preview text not null,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.clinics enable row level security;
alter table public.treatments enable row level security;
alter table public.campaigns enable row level security;
alter table public.leads enable row level security;
alter table public.messages enable row level security;
alter table public.followups enable row level security;

-- Owner policies (authenticated clinic owners manage their own clinic data)
create policy "Owners manage own clinics" on public.clinics
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "Public read clinics by slug" on public.clinics
  for select using (true);

create policy "Owners manage own treatments" on public.treatments
  for all using (
    exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_id = auth.uid())
  );

create policy "Public read treatments" on public.treatments
  for select using (true);

create policy "Owners manage own campaigns" on public.campaigns
  for all using (
    exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_id = auth.uid())
  );

create policy "Owners manage own leads" on public.leads
  for all using (
    exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_id = auth.uid())
  );

create policy "Public insert leads from bio-link or widget" on public.leads
  for insert with check (true);

create policy "Owners manage own messages" on public.messages
  for all using (
    exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_id = auth.uid())
  );

create policy "Public insert messages from widget" on public.messages
  for insert with check (true);

create policy "Owners manage own followups" on public.followups
  for all using (
    exists (select 1 from public.clinics c where c.id = clinic_id and c.owner_id = auth.uid())
  );
