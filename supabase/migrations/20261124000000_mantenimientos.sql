-- =====================================================================
-- Nido · Fase 8: mantenimientos programados
--
-- Un plan dice cada cuánto toca un tipo de registro en un vehículo:
-- por kilómetros (aceite cada 3.000 km), por meses (SOAT cada 12) o por
-- lo que llegue primero (preventivo cada 10.000 km o 12 meses).
--
-- Nada derivable se guarda: la próxima fecha y el próximo kilometraje se
-- calculan en la app con el último vehicle_record de ese tipo. Si todavía
-- no hay registros, last_done_on / last_done_km sirven de punto de partida
-- (por ejemplo, la fecha en que se compró el SOAT vigente).
--
-- Visibilidad: hereda la del vehículo, igual que vehicle_records.
-- =====================================================================

create table public.maintenance_plans (
  id                 uuid primary key default gen_random_uuid(),
  vehicle_id         uuid not null references public.vehicles (id) on delete cascade,
  household_id       uuid not null references public.households (id) on delete cascade,
  type               public.vehicle_record_type not null,
  every_km           int check (every_km between 100 and 200000),
  every_months       smallint check (every_months between 1 and 120),
  notify_before_km   int not null default 300 check (notify_before_km between 0 and 20000),
  notify_before_days smallint not null default 15 check (notify_before_days between 0 and 120),
  last_done_on       date,
  last_done_km       int check (last_done_km >= 0),
  created_by         uuid not null default auth.uid() references public.profiles (id),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (vehicle_id, type),
  constraint maintenance_plans_has_interval check (every_km is not null or every_months is not null)
);
create index maintenance_plans_household_idx on public.maintenance_plans (household_id);

-- household_id sale del vehículo (misma función que vehicle_records).
create trigger maintenance_plans_sync before insert or update of vehicle_id on public.maintenance_plans
  for each row execute function public.vehicle_record_sync();
create trigger maintenance_plans_touch before update on public.maintenance_plans
  for each row execute function public.touch_updated_at();

alter table public.maintenance_plans enable row level security;

-- Visible y editable si el vehículo es visible (la subconsulta pasa por la RLS de vehicles).
create policy maintenance_plans_select on public.maintenance_plans for select to authenticated
  using (exists (select 1 from public.vehicles v where v.id = vehicle_id));
create policy maintenance_plans_insert on public.maintenance_plans for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and exists (select 1 from public.vehicles v where v.id = vehicle_id)
  );
create policy maintenance_plans_update on public.maintenance_plans for update to authenticated
  using (exists (select 1 from public.vehicles v where v.id = vehicle_id))
  with check (exists (select 1 from public.vehicles v where v.id = vehicle_id));
create policy maintenance_plans_delete on public.maintenance_plans for delete to authenticated
  using (exists (select 1 from public.vehicles v where v.id = vehicle_id));

revoke all on public.maintenance_plans from anon;

alter publication supabase_realtime add table public.maintenance_plans;
