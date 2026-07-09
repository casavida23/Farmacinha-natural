create table if not exists public.quiz_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_id text not null unique,
  visitor_id text not null,
  session_id text not null,
  event_name text not null,
  step_index integer,
  step_type text,
  step_title text,
  answer_index integer,
  answer_text text,
  page_url text,
  page_path text,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  utm_id text,
  click_id text,
  first_url text,
  landing_path text,
  device_type text,
  viewport_width integer,
  viewport_height integer,
  user_agent text,
  event_data jsonb not null default '{}'::jsonb
);

create index if not exists quiz_events_created_at_idx on public.quiz_events (created_at desc);
create index if not exists quiz_events_session_idx on public.quiz_events (session_id);
create index if not exists quiz_events_visitor_idx on public.quiz_events (visitor_id);
create index if not exists quiz_events_event_name_idx on public.quiz_events (event_name);
create index if not exists quiz_events_step_idx on public.quiz_events (step_index);
create index if not exists quiz_events_utm_idx on public.quiz_events (utm_source, utm_campaign);

alter table public.quiz_events enable row level security;

drop policy if exists "No public read" on public.quiz_events;
drop policy if exists "No public write" on public.quiz_events;

create policy "No public read"
on public.quiz_events
for select
using (false);

create policy "No public write"
on public.quiz_events
for insert
with check (false);
