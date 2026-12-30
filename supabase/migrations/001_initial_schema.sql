-- Balaji Mall Wholesale Raisins — Initial Supabase Schema & RLS
-- Run this in Supabase SQL Editor (or via supabase db push).

create extension if not exists pgcrypto;

-- 1. Approved Admin Users (no public sign-up)
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default 'Admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Helper function to check active admin status in RLS policies
create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_users
    where id = auth.uid()
      and is_active = true
  );
$$;

-- 2. Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  product text not null,
  name text not null,
  phone text not null,
  boxes integer not null default 15 check (boxes >= 1 and boxes <= 100000),
  city text not null default 'Solapur',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Quoted', 'Confirmed', 'Dispatched', 'Lost')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_created_at on public.enquiries (created_at desc);
create index if not exists idx_enquiries_status on public.enquiries (status);

-- 3. Enquiry Rate Limits (for spam protection)
create table if not exists public.enquiry_rate_limits (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_rate_limits_fp_time on public.enquiry_rate_limits (fingerprint, created_at desc);

-- 4. Products
create table if not exists public.products (
  id text primary key,
  category text not null check (category in ('green-golden', 'brown-black', 'mix')),
  name jsonb not null,
  badge jsonb not null,
  is_highlighted_badge boolean not null default false,
  description jsonb not null,
  pack_spec jsonb not null,
  image_url text not null,
  image_alt text not null,
  origin text not null,
  shelf_life text not null,
  moisture text not null,
  pack_options text[] not null default '{}',
  grade_notes text not null,
  stock_status text not null default 'in_stock' check (stock_status in ('in_stock', 'low_stock', 'out_of_stock')),
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Gallery Items
create table if not exists public.gallery_items (
  id text primary key,
  label jsonb not null,
  detail jsonb not null,
  image_url text not null,
  image_alt text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 6. Reviews
create table if not exists public.reviews (
  id text primary key,
  name text not null,
  role text not null,
  quote text not null,
  is_approved boolean not null default true,
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Site Settings (contact, hero, about, founder)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Spam-protected public enquiry submission RPC
create or replace function public.submit_enquiry(
  p_product text,
  p_name text,
  p_phone text,
  p_boxes integer,
  p_city text,
  p_honeypot text default '',
  p_fingerprint text default 'anon'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_product text := trim(coalesce(p_product, ''));
  v_clean_name text := trim(coalesce(p_name, ''));
  v_clean_phone text := trim(coalesce(p_phone, ''));
  v_clean_city text := trim(coalesce(p_city, ''));
  v_clean_boxes integer := greatest(1, least(coalesce(p_boxes, 15), 100000));
  v_fp text := left(trim(coalesce(p_fingerprint, 'anon')), 120);
  v_recent_count integer;
  v_ref text;
  v_id uuid;
begin
  -- Honeypot check: silently pretend success without storing spam
  if length(trim(coalesce(p_honeypot, ''))) > 0 then
    return jsonb_build_object('ok', true, 'reference_code', 'BM-00000');
  end if;

  if length(v_clean_name) < 2 or length(v_clean_name) > 120 then
    raise exception 'Please enter a valid name or business name.';
  end if;

  if length(regexp_replace(v_clean_phone, '[^0-9]', '', 'g')) < 8 or length(v_clean_phone) > 25 then
    raise exception 'Please enter a valid phone or WhatsApp number.';
  end if;

  if length(v_clean_product) < 2 or length(v_clean_product) > 160 then
    v_clean_product := 'General Wholesale Inquiry';
  end if;

  if length(v_clean_city) = 0 then
    v_clean_city := 'Solapur';
  end if;

  -- Rate limit: max 5 submissions per 10 minutes per fingerprint
  delete from public.enquiry_rate_limits where created_at < now() - interval '1 hour';
  select count(*) into v_recent_count
  from public.enquiry_rate_limits
  where fingerprint = v_fp
    and created_at > now() - interval '10 minutes';

  if v_recent_count >= 5 then
    raise exception 'Too many enquiries submitted recently. Please wait a few minutes.';
  end if;

  insert into public.enquiry_rate_limits (fingerprint) values (v_fp);

  v_ref := 'BM-' || lpad(((extract(epoch from now())::bigint % 100000))::text, 5, '0');

  insert into public.enquiries (reference_code, product, name, phone, boxes, city, status)
  values (v_ref, v_clean_product, v_clean_name, v_clean_phone, v_clean_boxes, left(v_clean_city, 80), 'New')
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id, 'reference_code', v_ref);
end;
$$;

grant execute on function public.submit_enquiry(text, text, text, integer, text, text, text) to anon, authenticated;

-- Enable Row Level Security on EVERY table
alter table public.admin_users enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_rate_limits enable row level security;
alter table public.products enable row level security;
alter table public.gallery_items enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;

-- admin_users policies
create policy "Admins can view admin_users"
  on public.admin_users for select
  to authenticated
  using (public.is_active_admin() or id = auth.uid());

-- enquiries policies (NO anon select/update/delete)
create policy "Admins can select enquiries"
  on public.enquiries for select
  to authenticated
  using (public.is_active_admin());

create policy "Admins can insert enquiries"
  on public.enquiries for insert
  to authenticated
  with check (public.is_active_admin());

create policy "Admins can update enquiries"
  on public.enquiries for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "Admins can delete enquiries"
  on public.enquiries for delete
  to authenticated
  using (public.is_active_admin());

-- products policies
create policy "Public can view visible products"
  on public.products for select
  to anon, authenticated
  using (is_visible = true or public.is_active_admin());

create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- gallery_items policies
create policy "Public can view visible gallery"
  on public.gallery_items for select
  to anon, authenticated
  using (is_visible = true or public.is_active_admin());

create policy "Admins can manage gallery"
  on public.gallery_items for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- reviews policies
create policy "Public can view approved visible reviews"
  on public.reviews for select
  to anon, authenticated
  using ((is_approved = true and is_visible = true) or public.is_active_admin());

create policy "Admins can manage reviews"
  on public.reviews for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- site_settings policies
create policy "Public can view site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can manage site settings"
  on public.site_settings for all
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

-- Storage bucket: site-media
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Public can view site-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'site-media');

create policy "Admins can upload site-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'site-media' and public.is_active_admin());

create policy "Admins can update site-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'site-media' and public.is_active_admin())
  with check (bucket_id = 'site-media' and public.is_active_admin());

create policy "Admins can delete site-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'site-media' and public.is_active_admin());
