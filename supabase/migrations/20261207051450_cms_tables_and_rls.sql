-- Applied migration: 20261207051450_cms_tables_and_rls

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;
grant all on table public.admin_users to service_role;

create policy "Admins can read own admin record"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  contact jsonb not null check (jsonb_typeof(contact) = 'object'),
  hero jsonb not null check (jsonb_typeof(hero) = 'object'),
  about jsonb not null check (jsonb_typeof(about) = 'object'),
  cta_band jsonb not null check (jsonb_typeof(cta_band) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.works (
  id bigint generated always as identity primary key,
  item_key text not null unique,
  num text not null,
  type text not null,
  title text not null,
  src text not null,
  alt text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists works_sort_order_idx on public.works (sort_order, id);

create table if not exists public.services (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  eyebrow text not null,
  summary text not null,
  detail_title text not null,
  description text not null,
  cta_title text not null,
  scope jsonb not null default '[]'::jsonb check (jsonb_typeof(scope) = 'array'),
  timeline jsonb not null default '[]'::jsonb check (jsonb_typeof(timeline) = 'array'),
  image text not null,
  image_alt text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists services_sort_order_idx on public.services (sort_order, id);

create table if not exists public.price_categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  eyebrow text not null,
  summary text not null,
  description text not null,
  factors jsonb not null default '[]'::jsonb check (jsonb_typeof(factors) = 'array'),
  facts jsonb not null default '[]'::jsonb check (jsonb_typeof(facts) = 'array'),
  packages jsonb not null default '[]'::jsonb check (jsonb_typeof(packages) = 'array'),
  image text not null,
  image_alt text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists price_categories_sort_order_idx on public.price_categories (sort_order, id);

create table if not exists public.work_samples (
  id bigint generated always as identity primary key,
  slug text not null unique,
  label text not null,
  title text not null,
  description text not null,
  context text not null,
  details jsonb not null default '[]'::jsonb check (jsonb_typeof(details) = 'array'),
  facts jsonb not null default '[]'::jsonb check (jsonb_typeof(facts) = 'array'),
  gallery jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array'),
  src text not null,
  alt text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists work_samples_sort_order_idx on public.work_samples (sort_order, id);

create table if not exists public.social_gallery (
  id bigint generated always as identity primary key,
  shortcode text not null unique,
  image text not null,
  video text,
  alt text not null,
  caption text not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists social_gallery_sort_order_idx on public.social_gallery (sort_order, id);

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'site_settings',
    'works',
    'services',
    'price_categories',
    'work_samples',
    'social_gallery'
  ]
  loop
    execute format('alter table public.%I enable row level security', tbl);
    execute format('revoke all on table public.%I from public, anon, authenticated', tbl);
    execute format('grant select on table public.%I to anon, authenticated', tbl);
    execute format('grant insert, update, delete on table public.%I to authenticated', tbl);
    execute format('grant all on table public.%I to service_role', tbl);

    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (true)',
      tbl || '_public_read',
      tbl
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())))',
      tbl || '_admin_insert',
      tbl
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid()))) with check (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())))',
      tbl || '_admin_update',
      tbl
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (exists (select 1 from public.admin_users au where au.user_id = (select auth.uid())))',
      tbl || '_admin_delete',
      tbl
    );
  end loop;
end $$;

grant usage, select on sequence
  public.works_id_seq,
  public.services_id_seq,
  public.price_categories_id_seq,
  public.work_samples_id_seq,
  public.social_gallery_id_seq
to authenticated, service_role;
