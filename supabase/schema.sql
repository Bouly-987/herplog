-- ============================================
-- HerpLog Database Schema for Supabase
-- ============================================
-- Run this in Supabase SQL Editor (supabase.com/dashboard)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- USERS PROFILE (extends Supabase auth.users)
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  role text default 'Keeper',
  location text,
  avatar_url text,
  feeding_reminders boolean default true,
  health_alerts boolean default true,
  maintenance_reminders boolean default true,
  shedding_alerts boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- REPTILES
-- ============================================
create table public.reptiles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  species text not null,
  morph text,
  sex text check (sex in ('Male', 'Female', 'Unknown')) default 'Unknown',
  date_hatched date,
  acquisition_date date,
  weight_grams numeric,
  length_cm numeric,
  source text,
  notes text,
  photo_url text,
  status text check (status in ('healthy', 'attention', 'critical')) default 'healthy',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================
-- ACTIVITIES (feeding, shedding, growth, cleaning)
-- ============================================
create table public.activities (
  id uuid default uuid_generate_v4() primary key,
  reptile_id uuid references public.reptiles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text check (type in ('feeding', 'shedding', 'growth', 'cleaning')) not null,
  title text,
  description text,
  weight_grams numeric,
  length_cm numeric,
  log_date date default current_date,
  log_time time default current_time,
  notes text,
  created_at timestamptz default now()
);

-- ============================================
-- HEALTH RECORDS
-- ============================================
create table public.health_records (
  id uuid default uuid_generate_v4() primary key,
  reptile_id uuid references public.reptiles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text check (type in ('vet_visit', 'observation', 'treatment')) not null,
  title text not null,
  description text,
  veterinarian text,
  status text check (status in ('clear', 'concern', 'critical')) default 'clear',
  record_date date default current_date,
  created_at timestamptz default now()
);

-- ============================================
-- SHED RECORDS (with photos)
-- ============================================
create table public.shed_records (
  id uuid default uuid_generate_v4() primary key,
  reptile_id uuid references public.reptiles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  quality text check (quality in ('complete', 'incomplete', 'stuck')) not null,
  notes text,
  photo_url text,
  shed_date date default current_date,
  created_at timestamptz default now()
);

-- ============================================
-- EQUIPMENT / MAINTENANCE
-- ============================================
create table public.equipment (
  id uuid default uuid_generate_v4() primary key,
  reptile_id uuid references public.reptiles(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  type text check (type in ('lighting', 'heating', 'misting', 'filter', 'other')) not null,
  install_date date,
  lifespan_days integer default 180,
  status text check (status in ('healthy', 'replace_soon', 'overdue')) default 'healthy',
  notes text,
  created_at timestamptz default now()
);

-- ============================================
-- REMINDERS
-- ============================================
create table public.reminders (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  reptile_id uuid references public.reptiles(id) on delete cascade,
  type text check (type in ('feeding', 'supplement', 'cleaning', 'vet', 'other')) not null,
  title text not null,
  description text,
  frequency text check (frequency in ('daily', 'weekly', 'biweekly', 'monthly', 'custom')),
  next_due date,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY (users can only see their own data)
-- ============================================
alter table public.profiles enable row level security;
alter table public.reptiles enable row level security;
alter table public.activities enable row level security;
alter table public.health_records enable row level security;
alter table public.shed_records enable row level security;
alter table public.equipment enable row level security;
alter table public.reminders enable row level security;

-- Profiles: users can read/update their own profile
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Reptiles: full CRUD on own reptiles
create policy "Users can view own reptiles" on public.reptiles for select using (auth.uid() = user_id);
create policy "Users can insert own reptiles" on public.reptiles for insert with check (auth.uid() = user_id);
create policy "Users can update own reptiles" on public.reptiles for update using (auth.uid() = user_id);
create policy "Users can delete own reptiles" on public.reptiles for delete using (auth.uid() = user_id);

-- Activities: full CRUD on own activities
create policy "Users can view own activities" on public.activities for select using (auth.uid() = user_id);
create policy "Users can insert own activities" on public.activities for insert with check (auth.uid() = user_id);
create policy "Users can update own activities" on public.activities for update using (auth.uid() = user_id);
create policy "Users can delete own activities" on public.activities for delete using (auth.uid() = user_id);

-- Health records
create policy "Users can view own health records" on public.health_records for select using (auth.uid() = user_id);
create policy "Users can insert own health records" on public.health_records for insert with check (auth.uid() = user_id);

-- Shed records
create policy "Users can view own shed records" on public.shed_records for select using (auth.uid() = user_id);
create policy "Users can insert own shed records" on public.shed_records for insert with check (auth.uid() = user_id);

-- Equipment
create policy "Users can view own equipment" on public.equipment for select using (auth.uid() = user_id);
create policy "Users can insert own equipment" on public.equipment for insert with check (auth.uid() = user_id);
create policy "Users can update own equipment" on public.equipment for update using (auth.uid() = user_id);
create policy "Users can delete own equipment" on public.equipment for delete using (auth.uid() = user_id);

-- Reminders
create policy "Users can view own reminders" on public.reminders for select using (auth.uid() = user_id);
create policy "Users can insert own reminders" on public.reminders for insert with check (auth.uid() = user_id);
create policy "Users can update own reminders" on public.reminders for update using (auth.uid() = user_id);
create policy "Users can delete own reminders" on public.reminders for delete using (auth.uid() = user_id);

-- ============================================
-- STORAGE BUCKET for photos
-- ============================================
insert into storage.buckets (id, name, public) values ('photos', 'photos', true);

create policy "Users can upload photos" on storage.objects for insert
  with check (bucket_id = 'photos' and auth.role() = 'authenticated');

create policy "Anyone can view photos" on storage.objects for select
  using (bucket_id = 'photos');

create policy "Users can delete own photos" on storage.objects for delete
  using (bucket_id = 'photos' and auth.uid()::text = (storage.foldername(name))[1]);
