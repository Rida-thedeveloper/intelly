-- Run this in the Supabase SQL Editor before enabling the waitlist endpoint.
create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text not null,
  created_at timestamptz not null default now(),
  constraint waitlist_name_length check (name is null or char_length(name) <= 100),
  constraint waitlist_email_length check (char_length(email) <= 254)
);

create unique index if not exists waitlist_email_unique
  on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

-- The website writes through its server using the service-role key. Browser roles
-- receive no direct table access, and no public read policy is created.
revoke all on table public.waitlist from anon, authenticated;
grant all on table public.waitlist to service_role;
