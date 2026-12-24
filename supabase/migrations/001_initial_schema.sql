-- ============================================================================
-- WANDERLUST / SPHERELUST GLOBAL TRAVEL PLATFORM
-- Authoritative Supabase PostgreSQL Schema, Security Functions, Triggers & RLS
-- ============================================================================

create extension if not exists "pgcrypto";

-- Dedicated non-exposed schema for privileged RLS helper functions
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum ('customer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.hotel_category as enum (
    'budget',
    '3-star',
    '4-star',
    '5-star',
    'luxury-resort'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.enquiry_status as enum (
    'new',
    'contacted',
    'pending',
    'confirmed',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.enquiry_type as enum (
    'enquire_now',
    'callback_request',
    'plan_my_trip',
    'contact'
  );
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (User profile & server-verified role linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text not null default '',
  country text not null default 'India',
  avatar_url text,
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- ----------------------------------------------------------------------------
-- 2. COUNTRIES
-- ----------------------------------------------------------------------------
create table if not exists public.countries (
  id text primary key,
  slug text not null unique,
  name text not null unique,
  region text not null,
  iso_code text not null,
  currency_code text not null,
  visa_info text not null default '',
  hero_image text not null default '',
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. DESTINATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.destinations (
  id text primary key default ('dest-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 10)),
  country_id text references public.countries(id) on delete set null,
  country_name text not null,
  slug text not null unique,
  name text not null,
  city text not null,
  tagline text not null default '',
  description text not null default '',
  region text not null,
  airport_code text not null default '',
  airport_name text not null default '',
  best_time text not null default '',
  ideal_duration text not null default '',
  starting_price_inr integer not null default 0 check (starting_price_inr >= 0),
  rating numeric(2,1) not null default 4.8 check (rating between 0 and 5),
  hero_image text not null default '',
  gallery_images text[] not null default '{}',
  attractions text[] not null default '{}',
  travel_styles text[] not null default '{}',
  highlights text[] not null default '{}',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_destinations_country on public.destinations(country_id);
create index if not exists idx_destinations_region on public.destinations(region);

-- ----------------------------------------------------------------------------
-- 4. HOTELS
-- ----------------------------------------------------------------------------
create table if not exists public.hotels (
  id text primary key default ('htl-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 10)),
  destination_id text not null references public.destinations(id) on delete cascade,
  slug text not null unique,
  name text not null,
  category public.hotel_category not null default '4-star',
  star_rating integer not null default 4 check (star_rating between 1 and 5),
  approx_price_inr integer not null default 0 check (approx_price_inr >= 0),
  is_sample_price boolean not null default true,
  full_address text not null default '',
  area text not null default '',
  distance_from_attractions text not null default '',
  amenities text[] not null default '{}',
  room_categories text[] not null default '{}',
  description text not null default '',
  image_url text not null default '',
  google_maps_url text not null default '',
  website_url text not null default '',
  booking_url text not null default '',
  is_verified boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hotels_destination on public.hotels(destination_id);
create index if not exists idx_hotels_category on public.hotels(category);
create index if not exists idx_hotels_star_rating on public.hotels(star_rating);

-- ----------------------------------------------------------------------------
-- 5. TOUR PACKAGES
-- ----------------------------------------------------------------------------
create table if not exists public.tour_packages (
  id text primary key default ('tour-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 10)),
  destination_id text not null references public.destinations(id) on delete cascade,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  duration_days integer not null check (duration_days > 0),
  duration_nights integer not null check (duration_nights >= 0),
  price_per_person_inr integer not null default 0 check (price_per_person_inr >= 0),
  travel_type text not null default 'Cultural',
  budget_tier text not null default 'Mid-Range',
  rating numeric(2,1) not null default 4.8 check (rating between 0 and 5),
  review_count integer not null default 0 check (review_count >= 0),
  cover_image text not null default '',
  highlights text[] not null default '{}',
  inclusions text[] not null default '{}',
  exclusions text[] not null default '{}',
  recommended_hotel_category public.hotel_category not null default '4-star',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tour_packages_destination on public.tour_packages(destination_id);
create index if not exists idx_tour_packages_travel_type on public.tour_packages(travel_type);

-- ----------------------------------------------------------------------------
-- 6. FLIGHTS
-- ----------------------------------------------------------------------------
create table if not exists public.flights (
  id text primary key default ('flt-' || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 10)),
  destination_id text not null references public.destinations(id) on delete cascade,
  airline_name text not null,
  airline_code text not null,
  departure_airport_code text not null,
  departure_city text not null,
  arrival_airport_code text not null,
  arrival_city text not null,
  estimated_return_inr integer not null default 0 check (estimated_return_inr >= 0),
  is_sample_estimate boolean not null default true,
  duration_text text not null,
  flight_type text not null check (flight_type in ('Direct', 'Connecting')),
  stops_summary text not null default 'Non-stop',
  travel_class text not null default 'Economy',
  booking_url text not null default '',
  google_flights_url text not null default '',
  skyscanner_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_flights_destination on public.flights(destination_id);

-- ----------------------------------------------------------------------------
-- 7. ENQUIRIES
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  enquiry_code text not null unique,
  user_id uuid references public.profiles(id) on delete set null,
  enquiry_type public.enquiry_type not null default 'enquire_now',
  status public.enquiry_status not null default 'new',

  -- Personal information
  full_name text not null check (length(trim(full_name)) >= 2),
  email text not null check (position('@' in email) > 1),
  phone text not null,
  country text not null default 'India',

  -- Travel information
  destination_id text references public.destinations(id) on delete set null,
  destination_name text not null,
  tour_package_id text references public.tour_packages(id) on delete set null,
  selected_package_title text,
  departure_city text not null,
  departure_date date,
  return_date date,
  adults integer not null default 2 check (adults >= 1),
  children integer not null default 0 check (children >= 0),
  hotel_preference text,
  flight_preference text,
  travel_budget text,

  -- Additional information
  special_requests text,
  dietary_preferences text,
  other_requirements text,

  -- Estimates & response
  estimated_cost_inr integer not null default 0 check (estimated_cost_inr >= 0),
  consultant_response text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_enquiries_user on public.enquiries(user_id);
create index if not exists idx_enquiries_status on public.enquiries(status);
create index if not exists idx_enquiries_destination on public.enquiries(destination_id);
create index if not exists idx_enquiries_package on public.enquiries(tour_package_id);
create index if not exists idx_enquiries_created on public.enquiries(created_at desc);

-- ----------------------------------------------------------------------------
-- 8. ENQUIRY NOTES
-- ----------------------------------------------------------------------------
create table if not exists public.enquiry_notes (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null default 'Admin',
  note text not null check (length(trim(note)) > 0),
  is_customer_visible boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_notes_enquiry on public.enquiry_notes(enquiry_id);
create index if not exists idx_enquiry_notes_author on public.enquiry_notes(author_id);

-- ----------------------------------------------------------------------------
-- 9. SAVED DESTINATIONS
-- ----------------------------------------------------------------------------
create table if not exists public.saved_destinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  destination_id text not null references public.destinations(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, destination_id)
);

create index if not exists idx_saved_destinations_user on public.saved_destinations(user_id);
create index if not exists idx_saved_destinations_dest on public.saved_destinations(destination_id);

-- ----------------------------------------------------------------------------
-- 10. SAVED TOURS
-- ----------------------------------------------------------------------------
create table if not exists public.saved_tours (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  tour_package_id text not null references public.tour_packages(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, tour_package_id)
);

create index if not exists idx_saved_tours_user on public.saved_tours(user_id);
create index if not exists idx_saved_tours_tour on public.saved_tours(tour_package_id);

-- ============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================================================

-- Updated timestamp helper (invoker, locked search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_destinations_updated_at on public.destinations;
create trigger trg_destinations_updated_at
  before update on public.destinations
  for each row execute function public.set_updated_at();

drop trigger if exists trg_hotels_updated_at on public.hotels;
create trigger trg_hotels_updated_at
  before update on public.hotels
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tour_packages_updated_at on public.tour_packages;
create trigger trg_tour_packages_updated_at
  before update on public.tour_packages
  for each row execute function public.set_updated_at();

drop trigger if exists trg_enquiries_updated_at on public.enquiries;
create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- Generate unique human-readable enquiry tracking code
create or replace function public.generate_enquiry_code()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.enquiry_code is null or length(trim(new.enquiry_code)) = 0 then
    new.enquiry_code := 'WL-' || to_char(now(), 'YYMMDD') || '-' ||
      upper(substring(encode(extensions.gen_random_bytes(3), 'hex') from 1 for 5));
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enquiries_code on public.enquiries;
create trigger trg_enquiries_code
  before insert on public.enquiries
  for each row execute function public.generate_enquiry_code();

-- Secure server-side admin check inside NON-EXPOSED private schema.
-- Reads public.profiles.role (never user_metadata!) so admin revocation is instant.
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles p
      where p.id = (select auth.uid())
        and p.role = 'admin'::public.user_role
    );
$$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated, service_role;

-- Prevent non-admin users from escalating their own role via UPDATE
create or replace function private.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if current_user not in ('postgres', 'supabase_admin')
       and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
       and not private.is_admin() then
      raise exception 'Only administrators can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

revoke all on function private.prevent_role_escalation() from public, anon, authenticated;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function private.prevent_role_escalation();

-- Sync new auth.users row into public.profiles with role strictly hardcoded to 'customer'
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone, country, avatar_url, role)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'country', ''), 'India'),
    new.raw_user_meta_data ->> 'avatar_url',
    'customer'::public.user_role
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = case
      when length(public.profiles.full_name) = 0 then excluded.full_name
      else public.profiles.full_name
    end,
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ============================================================================
-- EXPLICIT DATA API GRANTS
-- ============================================================================
grant select on public.countries, public.destinations, public.hotels, public.tour_packages, public.flights to anon, authenticated;
grant insert, update, delete on public.countries, public.destinations, public.hotels, public.tour_packages, public.flights to authenticated;

grant select on public.profiles to authenticated;
grant update (full_name, phone, country, avatar_url) on public.profiles to authenticated;

grant insert on public.enquiries to anon, authenticated;
grant select, update, delete on public.enquiries to authenticated;

grant select, insert, update, delete on public.enquiry_notes to authenticated;
grant select, insert, delete on public.saved_destinations, public.saved_tours to authenticated;

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) — ENABLED ON EVERY TABLE
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.countries enable row level security;
alter table public.destinations enable row level security;
alter table public.hotels enable row level security;
alter table public.tour_packages enable row level security;
alter table public.flights enable row level security;
alter table public.enquiries enable row level security;
alter table public.enquiry_notes enable row level security;
alter table public.saved_destinations enable row level security;
alter table public.saved_tours enable row level security;

-- PROFILES
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or private.is_admin());

create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or private.is_admin())
  with check ((select auth.uid()) = id or private.is_admin());

-- COUNTRIES (public read, admin write)
create policy "countries_public_read" on public.countries
  for select to anon, authenticated
  using (true);

create policy "countries_admin_insert" on public.countries
  for insert to authenticated
  with check (private.is_admin());

create policy "countries_admin_update" on public.countries
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "countries_admin_delete" on public.countries
  for delete to authenticated
  using (private.is_admin());

-- DESTINATIONS (public read, admin write)
create policy "destinations_public_read" on public.destinations
  for select to anon, authenticated
  using (true);

create policy "destinations_admin_insert" on public.destinations
  for insert to authenticated
  with check (private.is_admin());

create policy "destinations_admin_update" on public.destinations
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "destinations_admin_delete" on public.destinations
  for delete to authenticated
  using (private.is_admin());

-- HOTELS (public read, admin write)
create policy "hotels_public_read" on public.hotels
  for select to anon, authenticated
  using (true);

create policy "hotels_admin_insert" on public.hotels
  for insert to authenticated
  with check (private.is_admin());

create policy "hotels_admin_update" on public.hotels
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "hotels_admin_delete" on public.hotels
  for delete to authenticated
  using (private.is_admin());

-- TOUR PACKAGES (public read, admin write)
create policy "tour_packages_public_read" on public.tour_packages
  for select to anon, authenticated
  using (true);

create policy "tour_packages_admin_insert" on public.tour_packages
  for insert to authenticated
  with check (private.is_admin());

create policy "tour_packages_admin_update" on public.tour_packages
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "tour_packages_admin_delete" on public.tour_packages
  for delete to authenticated
  using (private.is_admin());

-- FLIGHTS (public read, admin write)
create policy "flights_public_read" on public.flights
  for select to anon, authenticated
  using (true);

create policy "flights_admin_insert" on public.flights
  for insert to authenticated
  with check (private.is_admin());

create policy "flights_admin_update" on public.flights
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "flights_admin_delete" on public.flights
  for delete to authenticated
  using (private.is_admin());

-- ENQUIRIES (anon can ONLY insert new enquiries with no user_id;
-- authenticated users can insert & read their own; admins manage all)
create policy "enquiries_anon_insert" on public.enquiries
  for insert to anon
  with check (status = 'new'::public.enquiry_status and user_id is null);

create policy "enquiries_auth_insert" on public.enquiries
  for insert to authenticated
  with check (
    status = 'new'::public.enquiry_status
    and (user_id is null or user_id = (select auth.uid()))
  );

create policy "enquiries_select_own_or_admin" on public.enquiries
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

create policy "enquiries_admin_update" on public.enquiries
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "enquiries_admin_delete" on public.enquiries
  for delete to authenticated
  using (private.is_admin());

-- ENQUIRY NOTES (admins manage all; customers read customer-visible notes on own enquiries)
create policy "enquiry_notes_select_own_or_admin" on public.enquiry_notes
  for select to authenticated
  using (
    private.is_admin()
    or (
      is_customer_visible = true
      and exists (
        select 1 from public.enquiries e
        where e.id = enquiry_notes.enquiry_id
          and e.user_id = (select auth.uid())
      )
    )
  );

create policy "enquiry_notes_admin_insert" on public.enquiry_notes
  for insert to authenticated
  with check (private.is_admin());

create policy "enquiry_notes_admin_update" on public.enquiry_notes
  for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create policy "enquiry_notes_admin_delete" on public.enquiry_notes
  for delete to authenticated
  using (private.is_admin());

-- SAVED DESTINATIONS (users manage own rows)
create policy "saved_destinations_select_own" on public.saved_destinations
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_destinations_insert_own" on public.saved_destinations
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_destinations_delete_own" on public.saved_destinations
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- SAVED TOURS (users manage own rows)
create policy "saved_tours_select_own" on public.saved_tours
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_tours_insert_own" on public.saved_tours
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_tours_delete_own" on public.saved_tours
  for delete to authenticated
  using ((select auth.uid()) = user_id);
