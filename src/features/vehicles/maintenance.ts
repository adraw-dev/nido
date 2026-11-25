/**
 * Fase 8 · Mantenimientos programados. Lógica pura: a partir del plan, el
 * último registro de ese tipo y el kilometraje actual, calcula cuándo toca.
 * Nada de esto se guarda en la base.
 */
import { addMonths } from 'date-fns';

import { diffDays, fromKey, toKey, type DateKey } from '@/lib/dates';

import { OIL_INTERVAL_KM, RECORD_META, type RecordType, type Vehicle, type VehicleKind, type VehicleRecord } from './types';

export type MaintenancePlan = {
  id: string;
  vehicle_id: string;
  household_id: string;
  type: RecordType;
  every_km: number | null;
  every_months: number | null;
  notify_before_km: number;
  notify_before_days: number;
  last_done_on: DateKey | null;
  last_done_km: number | null;
  created_by: string;
  created_at: string;
};

export type PlanInput = {
  vehicleId: string;
  type: RecordType;
  everyKm: number | null;
  everyMonths: number | null;
  notifyBeforeKm: number;
  notifyBeforeDays: number;
  lastDoneOn: DateKey | null;
  lastDoneKm: number | null;
};

/** ok · pronto (dentro del margen de aviso) · vencido · sin-dato (falta desde cuándo contar). */
export type DueStatus = 'ok' | 'pronto' | 'vencido' | 'sin-dato';

export type PlanState = {
  plan: MaintenancePlan;
  label: string;
  /** Último registro de ese tipo, si existe. */
  lastRecord: VehicleRecord | null;
  lastOn: DateKey | null;
  lastKm: number | null;
  nextKm: number | null;
  nextOn: DateKey | null;
  /** Negativo = ya pasó. */
  kmLeft: number | null;
  daysLeft: number | null;
  status: DueStatus;
  /** Qué vence primero, para mostrar una sola frase. */
  by: 'km' | 'fecha' | null;
};

/** Plantillas sugeridas al crear un plan. */
export const PLAN_PRESETS: {
  type: RecordType;
  everyKm: (kind: VehicleKind) => number | null;
  everyMonths: number | null;
  hint: string;
}[] = [
  { type: 'aceite', everyKm: (k) => OIL_INTERVAL_KM[k], everyMonths: null, hint: 'Por kilómetros' },
  { type: 'soat', everyKm: () => null, everyMonths: 12, hint: 'Cada año' },
  { type: 'tecnomecanica', everyKm: () => null, everyMonths: 12, hint: 'Cada año' },
  { type: 'preventivo', everyKm: (k) => (k === 'moto' ? 6000 : 10000), everyMonths: 12, hint: 'Lo que llegue primero' },
  { type: 'llantas', everyKm: (k) => (k === 'moto' ? 15000 : 40000), everyMonths: null, hint: 'Por kilómetros' },
  { type: 'frenos', everyKm: (k) => (k === 'moto' ? 10000 : 30000), everyMonths: null, hint: 'Por kilómetros' },
  { type: 'bateria', everyKm: () => null, everyMonths: 24, hint: 'Cada dos años' },
];

/** Intervalo de aceite del vehículo: el de su plan, o el estimado por tipo. */
export function oilIntervalKm(vehicle: Vehicle, plans: MaintenancePlan[]): number {
  const plan = plans.find((p) => p.vehicle_id === vehicle.id && p.type === 'aceite' && p.every_km);
  return plan?.every_km ?? OIL_INTERVAL_KM[vehicle.kind];
}

export function planState(plan: MaintenancePlan, vehicle: Vehicle, records: VehicleRecord[], today: DateKey): PlanState {
  // El registro más reciente de ese tipo (records puede venir de todo el hogar).
  const mine = records
    .filter((r) => r.vehicle_id === plan.vehicle_id && r.type === plan.type)
    .sort((a, b) => (a.performed_on === b.performed_on ? b.created_at.localeCompare(a.created_at) : b.performed_on.localeCompare(a.performed_on)));
  const lastRecord = mine[0] ?? null;

  // Punto de partida: el último registro, o lo que se anotó al crear el plan si es más reciente.
  let lastOn = lastRecord?.performed_on ?? null;
  if (plan.last_done_on && (!lastOn || plan.last_done_on > lastOn)) lastOn = plan.last_done_on;
  // Kilometraje: el mayor conocido de ese tipo (un registro sin km no reinicia la cuenta).
  const kms = mine.map((r) => r.odometer_km).filter((k): k is number => k !== null);
  if (plan.last_done_km !== null) kms.push(plan.last_done_km);
  const lastKm = kms.length ? Math.max(...kms) : null;

  const nextKm = plan.every_km && lastKm !== null ? lastKm + plan.every_km : null;
  const nextOn = plan.every_months && lastOn ? toKey(addMonths(fromKey(lastOn), plan.every_months)) : null;
  const kmLeft = nextKm !== null ? nextKm - vehicle.odometer_km : null;
  const daysLeft = nextOn ? diffDays(nextOn, today) : null;

  let status: DueStatus = 'sin-dato';
  if (kmLeft !== null || daysLeft !== null) {
    const overdue = (kmLeft !== null && kmLeft <= 0) || (daysLeft !== null && daysLeft < 0);
    const soon =
      (kmLeft !== null && kmLeft <= plan.notify_before_km) || (daysLeft !== null && daysLeft <= plan.notify_before_days);
    status = overdue ? 'vencido' : soon ? 'pronto' : 'ok';
  }

  // Qué vence primero: se compara en proporción del margen de aviso.
  let by: PlanState['by'] = null;
  if (kmLeft !== null && daysLeft !== null) {
    const kmRatio = kmLeft / Math.max(plan.notify_before_km, 1);
    const dayRatio = daysLeft / Math.max(plan.notify_before_days, 1);
    by = kmRatio <= dayRatio ? 'km' : 'fecha';
  } else if (kmLeft !== null) by = 'km';
  else if (daysLeft !== null) by = 'fecha';

  return {
    plan,
    label: RECORD_META[plan.type].label,
    lastRecord,
    lastOn,
    lastKm,
    nextKm,
    nextOn,
    kmLeft,
    daysLeft,
    status,
    by,
  };
}

const STATUS_ORDER: Record<DueStatus, number> = { vencido: 0, pronto: 1, ok: 2, 'sin-dato': 3 };

/** Estados de los planes de un vehículo, lo más urgente primero. */
export function vehiclePlans(vehicle: Vehicle, plans: MaintenancePlan[], records: VehicleRecord[], today: DateKey): PlanState[] {
  return plans
    .filter((p) => p.vehicle_id === vehicle.id)
    .map((p) => planState(p, vehicle, records, today))
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || urgency(a) - urgency(b));
}

function urgency(s: PlanState): number {
  // Días equivalentes: 1 día ≈ 30 km (uso típico); solo sirve para ordenar.
  const fromKm = s.kmLeft !== null ? s.kmLeft / 30 : Infinity;
  const fromDays = s.daysLeft ?? Infinity;
  return Math.min(fromKm, fromDays);
}

/** Lo que toca pronto o ya venció, de todos los vehículos (para Hoy y los avisos). */
export function dueMaintenance(
  vehicles: Vehicle[],
  plans: MaintenancePlan[],
  records: VehicleRecord[],
  today: DateKey,
): (PlanState & { vehicle: Vehicle })[] {
  return vehicles.flatMap((v) =>
    vehiclePlans(v, plans, records, today)
      .filter((s) => s.status === 'vencido' || s.status === 'pronto')
      .map((s) => ({ ...s, vehicle: v })),
  );
}

/** "Faltan 250 km", "Vence en 12 días", "Venció hace 3 días", "Pasado por 400 km". */
export function dueText(s: PlanState, formatKm: (km: number) => string): string {
  if (s.status === 'sin-dato') {
    return s.plan.every_km ? 'Registra uno con kilometraje para empezar a contar' : 'Registra uno para empezar a contar';
  }
  if (s.by === 'km' && s.kmLeft !== null) {
    return s.kmLeft <= 0 ? `Pasado por ${formatKm(-s.kmLeft)}` : `Faltan ${formatKm(s.kmLeft)}`;
  }
  if (s.daysLeft !== null) {
    const d = s.daysLeft;
    if (d < 0) return d === -1 ? 'Venció ayer' : `Venció hace ${-d} días`;
    if (d === 0) return 'Vence hoy';
    if (d === 1) return 'Vence mañana';
    return `Vence en ${d} días`;
  }
  return '';
}

/** "Cada 3.000 km", "Cada 12 meses", "Cada 10.000 km o 12 meses". */
export function intervalText(plan: Pick<MaintenancePlan, 'every_km' | 'every_months'>, formatKm: (km: number) => string): string {
  const parts: string[] = [];
  if (plan.every_km) parts.push(formatKm(plan.every_km));
  if (plan.every_months) parts.push(plan.every_months === 1 ? '1 mes' : `${plan.every_months} meses`);
  return parts.length ? `Cada ${parts.join(' o ')}` : '';
}
