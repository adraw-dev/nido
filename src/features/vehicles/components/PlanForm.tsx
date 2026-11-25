import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { todayKey, type DateKey } from '@/lib/dates';
import { groupThousands, parseCOP } from '@/lib/money';
import { Button, Chip, DateField, Screen, Text, TextField, radius, space, useTheme } from '@/ui';

import { PLAN_PRESETS, type MaintenancePlan, type PlanInput } from '../maintenance';
import { RECORD_META, type RecordType, type Vehicle } from '../types';

type Mode = 'km' | 'meses' | 'ambos';

const MONTH_OPTIONS = [3, 6, 12, 24];
const DAYS_BEFORE = [7, 15, 30];
const KM_BEFORE = [100, 300, 500, 1000];

export type PlanFormProps = {
  vehicle: Vehicle;
  initial?: MaintenancePlan;
  defaultType?: RecordType;
  /** Tipos que el vehículo ya tiene programados (no se pueden repetir). */
  takenTypes: RecordType[];
  submitting: boolean;
  error?: string | null;
  onSubmit: (input: PlanInput) => void;
  footerExtra?: React.ReactNode;
};

const fmt = (n: number | null | undefined) => (n ? groupThousands(n) : '');

export function PlanForm({ vehicle, initial, defaultType, takenTypes, submitting, error, onSubmit, footerExtra }: PlanFormProps) {
  const { colors } = useTheme();
  const today = todayKey();
  const firstFree = PLAN_PRESETS.find((p) => !takenTypes.includes(p.type))?.type ?? 'preventivo';
  const startType = initial?.type ?? (defaultType && !takenTypes.includes(defaultType) ? defaultType : firstFree);
  const preset = (t: RecordType) => PLAN_PRESETS.find((p) => p.type === t);

  const [type, setType] = useState<RecordType>(startType);
  const startKm = initial ? initial.every_km : (preset(startType)?.everyKm(vehicle.kind) ?? null);
  const startMonths = initial ? initial.every_months : (preset(startType)?.everyMonths ?? null);
  const [mode, setMode] = useState<Mode>(startKm && startMonths ? 'ambos' : startMonths ? 'meses' : 'km');
  const [kmText, setKmText] = useState(fmt(startKm));
  const [months, setMonths] = useState<number>(startMonths ?? 12);
  const [daysBefore, setDaysBefore] = useState(initial?.notify_before_days ?? 15);
  const [kmBefore, setKmBefore] = useState(initial?.notify_before_km ?? 300);
  const [lastOn, setLastOn] = useState<DateKey | null>(initial?.last_done_on ?? null);
  const [lastKmText, setLastKmText] = useState(fmt(initial?.last_done_km));
  const [formError, setFormError] = useState<string | null>(null);

  const usesKm = mode !== 'meses';
  const usesMonths = mode !== 'km';

  function chooseType(t: RecordType) {
    setType(t);
    if (initial) return;
    const p = preset(t);
    if (!p) return;
    const km = p.everyKm(vehicle.kind);
    setMode(km && p.everyMonths ? 'ambos' : p.everyMonths ? 'meses' : 'km');
    setKmText(fmt(km));
    if (p.everyMonths) setMonths(p.everyMonths);
  }

  function submit() {
    const everyKm = usesKm ? parseCOP(kmText) : 0;
    if (usesKm && (everyKm < 100 || everyKm > 200000)) {
      setFormError('Escribe cada cuántos kilómetros (entre 100 y 200.000).');
      return;
    }
    setFormError(null);
    const lastKm = lastKmText.trim() ? parseCOP(lastKmText) : null;
    onSubmit({
      vehicleId: vehicle.id,
      type,
      everyKm: usesKm ? everyKm : null,
      everyMonths: usesMonths ? months : null,
      notifyBeforeKm: kmBefore,
      notifyBeforeDays: daysBefore,
      lastDoneOn: usesMonths ? lastOn : null,
      lastDoneKm: usesKm ? lastKm : null,
    });
  }

  // Tipos que tiene sentido programar: los de las plantillas y, si se edita, el actual.
  const choices = [...new Set([...PLAN_PRESETS.map((p) => p.type), ...(initial ? [initial.type] : [])])];

  return (
    <Screen
      scroll
      edges={['bottom']}
      footer={
        <>
          {formError || error ? <Text tone="danger">{formError ?? error}</Text> : null}
          <Button label="Guardar" onPress={submit} loading={submitting} />
          {footerExtra}
        </>
      }
    >
      <Text variant="title">{vehicle.nickname}</Text>

      {initial ? (
        <View style={styles.fixedType}>
          <MaterialCommunityIcons name={RECORD_META[type].icon} size={22} color={colors.inkMuted} />
          <Text variant="bodyStrong">{RECORD_META[type].label}</Text>
        </View>
      ) : (
        <View style={styles.types}>
          {choices.map((t) => {
            const selected = t === type;
            const taken = takenTypes.includes(t);
            return (
              <Pressable
                key={t}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, disabled: taken }}
                accessibilityLabel={taken ? `${RECORD_META[t].label}, ya programado` : RECORD_META[t].label}
                disabled={taken}
                onPress={() => chooseType(t)}
                style={[
                  styles.type,
                  {
                    borderColor: selected ? colors.ink : colors.rule,
                    backgroundColor: selected ? colors.ink : colors.surface,
                    opacity: taken ? 0.4 : 1,
                  },
                ]}
              >
                <MaterialCommunityIcons name={RECORD_META[t].icon} size={22} color={selected ? colors.bg : colors.inkMuted} />
                <Text variant="caption" color={selected ? colors.bg : colors.ink} numberOfLines={1}>
                  {RECORD_META[t].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      <View style={styles.field}>
        <Text variant="label" tone="muted">
          ¿Cada cuánto?
        </Text>
        <View style={styles.wrapRow}>
          <Chip label="Por kilómetros" selected={mode === 'km'} onPress={() => setMode('km')} />
          <Chip label="Por tiempo" selected={mode === 'meses'} onPress={() => setMode('meses')} />
          <Chip label="Lo que llegue primero" selected={mode === 'ambos'} onPress={() => setMode('ambos')} />
        </View>
      </View>

      {usesKm ? (
        <TextField
          label="Cada cuántos km"
          value={kmText}
          onChangeText={(t) => setKmText(parseCOP(t) ? groupThousands(parseCOP(t)) : '')}
          keyboardType="number-pad"
          maxLength={8}
          hint={`Actual: ${groupThousands(vehicle.odometer_km)} km.`}
        />
      ) : null}

      {usesMonths ? (
        <View style={styles.field}>
          <Text variant="label" tone="muted">
            Cada cuántos meses
          </Text>
          <View style={styles.wrapRow}>
            {MONTH_OPTIONS.map((m) => (
              <Chip key={m} label={m === 12 ? '1 año' : m === 24 ? '2 años' : `${m} meses`} selected={months === m} onPress={() => setMonths(m)} />
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.field}>
        <Text variant="label" tone="muted">
          Avisar antes
        </Text>
        {usesMonths ? (
          <View style={styles.wrapRow}>
            {DAYS_BEFORE.map((d) => (
              <Chip key={d} label={`${d} días`} selected={daysBefore === d} onPress={() => setDaysBefore(d)} />
            ))}
          </View>
        ) : null}
        {usesKm ? (
          <View style={styles.wrapRow}>
            {KM_BEFORE.map((k) => (
              <Chip key={k} label={`${groupThousands(k)} km`} selected={kmBefore === k} onPress={() => setKmBefore(k)} />
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.field}>
        <Text variant="label" tone="muted">
          ¿Cuándo fue el último? (opcional)
        </Text>
        <Text variant="caption" tone="muted">
          Si ya lo registraste en el historial, Nido cuenta desde ahí. Úsalo si fue antes de usar Nido (por ejemplo, la fecha del SOAT vigente).
        </Text>
        {usesMonths ? (
          <DateField label="Fecha" value={lastOn} onChange={setLastOn} maximumDate={today} clearable placeholder="Sin fecha" />
        ) : null}
        {usesKm ? (
          <TextField
            label="Kilometraje"
            value={lastKmText}
            onChangeText={(t) => setLastKmText(parseCOP(t) ? groupThousands(parseCOP(t)) : '')}
            keyboardType="number-pad"
            maxLength={11}
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: space.sm },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  fixedType: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  type: {
    width: '30%',
    flexGrow: 1,
    minHeight: 60,
    borderWidth: 1.5,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: space.xs,
  },
});
