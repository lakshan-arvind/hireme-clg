-- HireMe schema: job seekers (role 'student') and employers (role 'company').
--
-- The FastAPI backend is the business-logic layer and talks to these tables with
-- the service-role key (which bypasses RLS). Row Level Security below protects
-- any direct access with a user's own Supabase session from the browser.
--
-- Each table promotes ownership / filter / sort fields to real, indexed columns
-- and keeps evolving document-style detail (parsed resumes, assessment reports,
-- interview transcripts ...) in a `data jsonb` column.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- helpers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- --------------------------------------------------------------- profiles
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        text not null check (role in ('student', 'company')),
  email       text not null unique,
  name        text not null default '',
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role of the signed-in user, for policies. SECURITY DEFINER avoids recursive RLS.
create or replace function public.user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = auth.uid()
$$;

-- A profile row for every new auth user (role comes from sign-up metadata).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'student');
begin
  insert into public.profiles (id, role, email, name)
  values (
    new.id,
    case when requested_role in ('student', 'company') then requested_role else 'student' end,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------- jobs
create table public.jobs (
  id                uuid primary key default gen_random_uuid(),
  company_id        uuid not null references public.profiles (id) on delete cascade,
  title             text not null,
  status            text not null default 'Active' check (status in ('Active', 'Closed', 'Draft')),
  opportunity_type  text not null default 'job',
  data              jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index jobs_company_idx on public.jobs (company_id);
create index jobs_status_created_idx on public.jobs (status, created_at desc);
create trigger jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------- applications
create table public.applications (
  id                    uuid primary key default gen_random_uuid(),
  student_id            uuid not null references public.profiles (id) on delete cascade,
  -- Postings with applications are closed, not deleted (enforced by the API too).
  opportunity_id        uuid not null references public.jobs (id) on delete restrict,
  company_id            uuid references public.profiles (id) on delete set null,
  stage                 text not null default 'Draft',
  submitted             boolean not null default false,
  eligible              boolean not null default false,
  assessment_completed  boolean not null default false,
  applied_at            timestamptz,
  data                  jsonb not null default '{}'::jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index applications_student_idx on public.applications (student_id, created_at desc);
create index applications_company_idx on public.applications (company_id, created_at desc);
create index applications_job_idx on public.applications (opportunity_id);
-- FR-APP-03: one submitted application per candidate per job.
create unique index applications_one_submitted_idx
  on public.applications (student_id, opportunity_id) where submitted;
create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------- notifications
create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  unread      boolean not null default true,
  category    text not null default 'System',
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- ------------------------------------------------- AI interview practice
create table public.mock_interviews (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'in_progress',
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index mock_interviews_user_idx on public.mock_interviews (user_id, created_at desc);
create trigger mock_interviews_updated_at before update on public.mock_interviews
  for each row execute function public.set_updated_at();

-- ------------------------------------------------ skill assessment journeys
create table public.skill_analysis_sessions (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'started',
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index skill_sessions_student_idx on public.skill_analysis_sessions (student_id, created_at desc);
create trigger skill_sessions_updated_at before update on public.skill_analysis_sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------- resumes
create table public.resumes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  storage_path  text not null unique,
  file_name     text not null,
  content_type  text not null default 'application/octet-stream',
  size_bytes    bigint not null default 0,
  parse_status  text not null default 'uploaded'
                check (parse_status in ('uploaded', 'parsed', 'rejected', 'failed')),
  data          jsonb not null default '{}'::jsonb,   -- { analysis, analyzed_at }
  uploaded_at   timestamptz not null default now()
);
create index resumes_user_idx on public.resumes (user_id, uploaded_at desc);

-- ================================================================ RLS
alter table public.profiles                enable row level security;
alter table public.jobs                    enable row level security;
alter table public.applications            enable row level security;
alter table public.notifications           enable row level security;
alter table public.mock_interviews         enable row level security;
alter table public.skill_analysis_sessions enable row level security;
alter table public.resumes                 enable row level security;

-- profiles: own row; employers are discoverable; an employer can read the
-- profiles of candidates who applied to its jobs.
create policy "profiles: read own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles: read employers" on public.profiles
  for select to authenticated using (role = 'company');
create policy "profiles: employer reads applicants" on public.profiles
  for select to authenticated using (
    exists (
      select 1 from public.applications a
      where a.student_id = profiles.id and a.company_id = auth.uid()
    )
  );
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
-- Users may edit their details but never their role or email.
revoke update on public.profiles from anon, authenticated;
grant update (name, data) on public.profiles to authenticated;

-- jobs: active postings are public; employers manage their own.
create policy "jobs: read active" on public.jobs
  for select to anon, authenticated using (status = 'Active');
create policy "jobs: employer reads own" on public.jobs
  for select to authenticated using (company_id = auth.uid());
create policy "jobs: employer inserts own" on public.jobs
  for insert to authenticated
  with check (company_id = auth.uid() and public.user_role() = 'company');
create policy "jobs: employer updates own" on public.jobs
  for update to authenticated
  using (company_id = auth.uid()) with check (company_id = auth.uid());

-- applications: the candidate and the owning employer may read. Writes go
-- through the API only, so candidates cannot alter scores or stages.
create policy "applications: candidate reads own" on public.applications
  for select to authenticated using (student_id = auth.uid());
create policy "applications: employer reads own jobs" on public.applications
  for select to authenticated using (company_id = auth.uid());

-- notifications: own only; may mark as read.
create policy "notifications: read own" on public.notifications
  for select to authenticated using (user_id = auth.uid());
create policy "notifications: mark own read" on public.notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke update on public.notifications from anon, authenticated;
grant update (unread) on public.notifications to authenticated;

-- interview practice, skill journeys, resumes: owner read-only.
create policy "mock_interviews: read own" on public.mock_interviews
  for select to authenticated using (user_id = auth.uid());
create policy "skill_sessions: read own" on public.skill_analysis_sessions
  for select to authenticated using (student_id = auth.uid());
create policy "resumes: read own" on public.resumes
  for select to authenticated using (user_id = auth.uid());

-- ======================================================= Storage bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

-- Files live under <user_id>/...; a user can only read their own folder.
-- Uploads go through the API (validation + parsing), which uses the service role.
create policy "resumes bucket: read own folder" on storage.objects
  for select to authenticated using (
    bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text
  );
