-- DEEPAK.DEV database. Paste ALL of this into Supabase -> SQL Editor -> Run.

create table if not exists admins (email text primary key);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
  description text, overview text, problem text, features text, technologies text, process text,
  image_url text, screenshots text, github_url text, demo_url text, status text default 'In progress',
  published boolean default false, created_at timestamptz default now());
create table if not exists achievements (
  id uuid primary key default gen_random_uuid(), title text not null, organization text, date date,
  description text, file_url text, verify_url text, published boolean default false, created_at timestamptz default now());
create table if not exists skills (
  id uuid primary key default gen_random_uuid(), category text not null, name text not null,
  published boolean default false, created_at timestamptz default now());
create table if not exists education (
  id uuid primary key default gen_random_uuid(), title text not null, subtitle text, details text,
  sort_order int default 0, published boolean default false, created_at timestamptz default now());
create table if not exists ai_lab (
  id uuid primary key default gen_random_uuid(), title text not null, description text, image_url text, link_url text,
  published boolean default false, created_at timestamptz default now());
create table if not exists posts (
  id uuid primary key default gen_random_uuid(), title text not null, category text, body text, image_url text,
  published boolean default false, created_at timestamptz default now());
create table if not exists site_content (key text primary key, value text);
create table if not exists messages (
  id uuid primary key default gen_random_uuid(), name text not null check (char_length(name) < 100),
  email text not null check (char_length(email) < 200), message text not null check (char_length(message) < 3000),
  created_at timestamptz default now());

-- Is the logged-in user an administrator? (checked on the server)
create or replace function is_admin() returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

-- Row Level Security
do $$ declare t text; begin
  foreach t in array array['admins','projects','achievements','skills','education','ai_lab','posts','site_content','messages'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  foreach t in array array['projects','achievements','skills','education','ai_lab','posts'] loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (published = true or is_admin())', t);
    execute format('drop policy if exists "admin write" on %I', t);
    execute format('create policy "admin write" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop;
end $$;

drop policy if exists "public read" on site_content;
create policy "public read" on site_content for select using (true);
drop policy if exists "admin write" on site_content;
create policy "admin write" on site_content for all using (is_admin()) with check (is_admin());

drop policy if exists "anyone can send" on messages;
create policy "anyone can send" on messages for insert with check (true);
drop policy if exists "admin reads" on messages;
create policy "admin reads" on messages for select using (is_admin());
drop policy if exists "admin deletes" on messages;
create policy "admin deletes" on messages for delete using (is_admin());

drop policy if exists "admins list" on admins;
create policy "admins list" on admins for select using (is_admin());

-- File storage bucket (public read, admin-only upload/delete)
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict (id) do nothing;
drop policy if exists "media read" on storage.objects;
create policy "media read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin write" on storage.objects;
create policy "media admin write" on storage.objects for all using (bucket_id = 'media' and is_admin()) with check (bucket_id = 'media' and is_admin());

-- LAST STEP: replace with YOUR email (the same one you create in Authentication -> Users), then run it.
-- insert into admins (email) values ('your-email@example.com');
