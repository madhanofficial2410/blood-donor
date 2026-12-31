create table appointments (
  ref text primary key,
  user_id uuid not null default auth.uid(),
  data jsonb not null,
  created_at timestamptz not null default now()
);
create table appeals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  data jsonb not null check (coalesce(data->>'bloodType','') in ('O-','O+','A-','A+','B-','B+','AB-','AB+')),
  created_at timestamptz not null default now()
);
alter table appointments enable row level security;
alter table appeals enable row level security;

create policy "own appointments" on appointments for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "read appeals" on appeals for select to authenticated using (true);
create policy "add appeals" on appeals for insert to authenticated with check (user_id = auth.uid());
create policy "remove own appeals" on appeals for delete to authenticated using (user_id = auth.uid());
