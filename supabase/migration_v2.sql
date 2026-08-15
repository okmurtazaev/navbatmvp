-- Navbat MVP v2: 3 врача + отдельные очереди

alter table tickets add column if not exists doctor_id integer;
alter table tickets add column if not exists doctor_name text;
alter table tickets add column if not exists room text;

create table if not exists doctor_queue_state (
  doctor_id integer primary key,
  doctor_name text not null,
  room text not null,
  prefix text not null,
  current_ticket text,
  updated_at timestamptz not null default now()
);

insert into doctor_queue_state (doctor_id, doctor_name, room, prefix)
values
  (1, 'Терапевт', '1', 'A'),
  (2, 'Педиатр', '2', 'B'),
  (3, 'УЗИ', '3', 'C')
on conflict (doctor_id) do update
set doctor_name = excluded.doctor_name,
    room = excluded.room,
    prefix = excluded.prefix;

alter table doctor_queue_state enable row level security;

drop policy if exists "public read doctor state" on doctor_queue_state;
create policy "public read doctor state" on doctor_queue_state for select using (true);

drop policy if exists "public update doctor state" on doctor_queue_state;
create policy "public update doctor state" on doctor_queue_state for update using (true);

create or replace function take_ticket_v2(p_doctor_id integer)
returns text
language plpgsql
security definer
as $$
declare
  n integer;
  c text;
  pfx text;
  dname text;
  droom text;
begin
  select prefix, doctor_name, room into pfx, dname, droom
  from doctor_queue_state
  where doctor_id = p_doctor_id;

  if pfx is null then
    raise exception 'Doctor not found';
  end if;

  select coalesce(max(number), 0) + 1 into n
  from tickets
  where created_at::date = current_date
    and doctor_id = p_doctor_id;

  c := pfx || lpad(n::text, 3, '0');

  insert into tickets(number, code, status, doctor_id, doctor_name, room)
  values(n, c, 'waiting', p_doctor_id, dname, droom);

  return c;
end;
$$;

create or replace function call_next_v2(p_doctor_id integer)
returns text
language plpgsql
security definer
as $$
declare
  t tickets%rowtype;
begin
  select * into t
  from tickets
  where status = 'waiting'
    and doctor_id = p_doctor_id
  order by id
  limit 1
  for update skip locked;

  if t.id is null then
    return null;
  end if;

  update tickets
  set status = 'called', called_at = now()
  where id = t.id;

  update doctor_queue_state
  set current_ticket = t.code,
      updated_at = now()
  where doctor_id = p_doctor_id;

  return t.code;
end;
$$;

create or replace function repeat_call_v2(p_doctor_id integer)
returns void
language plpgsql
security definer
as $$
begin
  update doctor_queue_state
  set updated_at = now()
  where doctor_id = p_doctor_id;
end;
$$;

create or replace function reset_queue_v2()
returns void
language plpgsql
security definer
as $$
begin
  truncate table tickets restart identity;
  update doctor_queue_state
  set current_ticket = null, updated_at = now();
end;
$$;

grant execute on function take_ticket_v2(integer) to anon, authenticated;
grant execute on function call_next_v2(integer) to anon, authenticated;
grant execute on function repeat_call_v2(integer) to anon, authenticated;
grant execute on function reset_queue_v2() to anon, authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'doctor_queue_state'
  ) then
    alter publication supabase_realtime add table doctor_queue_state;
  end if;
end $$;
