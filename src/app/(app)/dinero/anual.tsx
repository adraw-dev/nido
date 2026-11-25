import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { annualSummary, changePct, transactionsCSV } from '@/features/finance/annual';
import { CategoryBars, MonthBars } from '@/features/finance/components/Charts';
import { useCategories, useTransactions } from '@/features/finance/hooks';
import { categoryIcon, scopeOf, type Scope } from '@/features/finance/types';
import { useCurrentHousehold, useLineLookup } from '@/features/household/hooks';
import { useRecords, useVehicles } from '@/features/vehicles/hooks';
import { visibleAmount } from '@/features/vehicles/stats';
import { Alert } from '@/lib/alert';
import { exportTextFile } from '@/lib/exportFile';
import { formatCOP } from '@/lib/money';
import { useToday } from '@/lib/useToday';
import { Button, Screen, SegmentedControl, SkeletonRows, Text, radius, space, touchTarget, useTheme } from '@/ui';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

/** Fase 9: el año completo, comparado con el anterior, y exportar los movimientos. */
export default function AnnualScreen() {
  const params = useLocalSearchParams<{ scope?: string; year?: string }>();
  const { colors } = useTheme();
  const today = useToday();
  const thisYear = Number(today.slice(0, 4));
  const { household } = useCurrentHousehold();
  const { nameOf } = useLineLookup(household.id);
  const [scope, setScope] = useState<Scope>(params.scope === 'personal' ? 'personal' : 'hogar');
  const [year, setYear] = useState(() => {
    const y = Number(params.year);
    return y > 1999 && y <= thisYear ? y : thisYear;
  });
  const [kind, setKind] = useState<'expense' | 'income'>('expense');
  const [month, setMonth] = useState(() => (year === thisYear ? Number(today.slice(5, 7)) - 1 : 11));
  const [exporting, setExporting] = useState(false);

  // El año y el anterior en una sola consulta (para comparar).
  const txs = useTransactions(household.id, `${year - 1}-01-01`, `${year}-12-31`);
  const categories = useCategories(household.id);
  const vehicles = useVehicles(household.id);
  const records = useRecords(household.id);

  const scoped = useMemo(() => (txs.data ?? []).filter((t) => scopeOf(t) === scope), [txs.data, scope]);
  const summary = useMemo(() => annualSummary(scoped, year), [scoped, year]);
  const current = year === thisYear ? Number(today.slice(5, 7)) - 1 : -1;
  const values = summary.months.map((m) => (kind === 'expense' ? m.expense : m.income));
  const sel = summary.months[month];

  // Gasto por vehículo del año frente al anterior (lo que la RLS deja ver).
  const garage = useMemo(() => {
    const list = vehicles.data ?? [];
    return list
      .map((v) => {
        const mine = (records.data ?? []).filter((r) => r.vehicle_id === v.id);
        const sum = (y: number) => mine.filter((r) => r.performed_on.startsWith(`${y}-`)).reduce((s, r) => s + visibleAmount(r), 0);
        return { vehicle: v, total: sum(year), prev: sum(year - 1) };
      })
      .filter((g) => g.total > 0 || g.prev > 0);
  }, [vehicles.data, records.data, year]);

  async function exportYear() {
    const rows = scoped.filter((t) => t.occurred_on.startsWith(`${year}-`));
    if (!rows.length) {
      Alert.alert('Nada para exportar', `No hay movimientos ${scope === 'hogar' ? 'del hogar' : 'personales'} en ${year}.`);
      return;
    }
    setExporting(true);
    try {
      const csv = transactionsCSV(rows, categories.byId, (id) => nameOf(id));
      await exportTextFile(`nido-${scope}-${year}.csv`, csv);
    } catch (e) {
      Alert.alert('No se pudo exportar', String((e as Error)?.message ?? e));
    } finally {
      setExporting(false);
    }
  }

  function changeYear(next: number) {
    setYear(next);
    setMonth(next === thisYear ? Number(today.slice(5, 7)) - 1 : 11);
  }

  return (
    <Screen scroll edges={['bottom']}>
      <SegmentedControl<Scope>
        value={scope}
        onChange={setScope}
        segments={[
          { value: 'hogar', label: 'Hogar' },
          { value: 'personal', label: 'Personal' },
        ]}
      />

      <View style={styles.yearNav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Año anterior" onPress={() => changeYear(year - 1)} style={styles.navButton}>
          <MaterialCommunityIcons name="chevron-left" size={26} color={colors.ink} />
        </Pressable>
        <Text variant="title" style={styles.yearLabel} accessibilityLiveRegion="polite">
          {year}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Año siguiente"
          accessibilityState={{ disabled: year >= thisYear }}
          disabled={year >= thisYear}
          onPress={() => changeYear(year + 1)}
          style={[styles.navButton, { opacity: year >= thisYear ? 0.3 : 1 }]}
        >
          <MaterialCommunityIcons name="chevron-right" size={26} color={colors.ink} />
        </Pressable>
      </View>

      {txs.isError ? (
        <View style={styles.block}>
          <Text tone="danger">No pudimos cargar los movimientos.</Text>
          <Button label="Reintentar" variant="tonal" onPress={() => txs.refetch()} />
        </View>
      ) : txs.isPending ? (
        <SkeletonRows count={6} />
      ) : (
        <>
          <View style={styles.grid}>
            <Figure label="Ingresos" value={summary.balance.income} prev={summary.prev.income} year={year} />
            <Figure label="Gastos" value={summary.balance.expense} prev={summary.prev.expense} year={year} lowerIsBetter />
            <Figure label="Ahorro" value={summary.balance.saving} prev={summary.prev.saving} year={year} />
            <Figure label="Libre" value={summary.balance.net} prev={summary.prev.net} year={year} />
          </View>

          <View style={[styles.note, { backgroundColor: colors.surfaceMuted }]}>
            <Text variant="caption" tone="muted">
              {[
                summary.savingsRate !== null ? `Se ahorró el ${Math.round(summary.savingsRate * 100)} % de lo que entró.` : null,
                summary.activeMonths ? `Gasto promedio: ${formatCOP(summary.avgExpense)} al mes.` : null,
                summary.topExpenseMonth !== null
                  ? `El mes de más gasto fue ${MONTHS[summary.topExpenseMonth].toLowerCase()} (${formatCOP(summary.months[summary.topExpenseMonth].expense)}).`
                  : null,
              ]
                .filter(Boolean)
                .join(' ') || `Sin movimientos en ${year}.`}
            </Text>
          </View>

          <View style={styles.section}>
            <Text variant="title">Mes a mes</Text>
            <SegmentedControl<'expense' | 'income'>
              value={kind}
              onChange={setKind}
              segments={[
                { value: 'expense', label: 'Gastos' },
                { value: 'income', label: 'Ingresos' },
              ]}
            />
            <MonthBars values={values} selected={month} current={current} onSelect={setMonth} />
            {sel ? (
              <View style={[styles.monthCard, { backgroundColor: colors.surface, borderColor: colors.rule }]}>
                <Text variant="bodyStrong">{MONTHS[month]}</Text>
                <View style={styles.monthRow}>
                  <MonthCell label="Ingresos" value={sel.income} />
                  <MonthCell label="Gastos" value={sel.expense} />
                  <MonthCell label="Ahorro" value={sel.saving} />
                  <MonthCell label="Libre" value={sel.net} />
                </View>
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <Text variant="title">En qué se fue el año</Text>
            {summary.categories.length ? (
              <>
                <CategoryBars
                  shares={summary.categories.slice(0, 8).map((c) => ({
                    categoryId: c.categoryId,
                    total: c.total,
                    count: 0,
                    share: summary.balance.expense ? c.total / summary.balance.expense : 0,
                  }))}
                  categories={categories.byId}
                  kind="expense"
                />
                {summary.prev.expense > 0 ? (
                  <Text variant="label" tone="muted" style={styles.subhead}>
                    Frente a {year - 1}
                  </Text>
                ) : null}
                {(summary.prev.expense > 0 ? summary.categories.slice(0, 8) : []).map((c) => {
                  const cat = c.categoryId ? categories.byId.get(c.categoryId) : undefined;
                  const up = c.change !== null && c.change > 0;
                  return (
                    <View key={c.categoryId ?? 'none'} style={styles.compareRow}>
                      <MaterialCommunityIcons name={categoryIcon(cat?.icon, 'expense')} size={18} color={colors.inkMuted} />
                      <Text style={styles.flex} numberOfLines={1}>
                        {cat?.name ?? 'Sin categoría'}
                      </Text>
                      <Text variant="caption" tone={up ? 'danger' : 'muted'} style={styles.tabular}>
                        {c.change === null ? 'nuevo' : c.change === 0 ? 'igual' : `${c.change > 0 ? '+' : ''}${c.change} %`}
                      </Text>
                    </View>
                  );
                })}
              </>
            ) : (
              <Text tone="muted">Sin gastos en {year}.</Text>
            )}
          </View>

          {garage.length ? (
            <View style={styles.section}>
              <Text variant="title">Garaje</Text>
              {garage.map((g) => {
                const ch = changePct(g.total, g.prev);
                return (
                  <View key={g.vehicle.id} style={styles.compareRow}>
                    <Text style={styles.flex} numberOfLines={1}>
                      {g.vehicle.nickname}
                    </Text>
                    <Text variant="figure" style={styles.small}>
                      {formatCOP(g.total)}
                    </Text>
                    <Text variant="caption" tone="muted" style={styles.tabular}>
                      {ch === null ? '' : `${ch > 0 ? '+' : ''}${ch} %`}
                    </Text>
                  </View>
                );
              })}
              <Text variant="caption" tone="subtle">
                Todo lo registrado en el garaje (también lo personal que puedes ver), frente a {year - 1}.
              </Text>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text variant="title">Exportar</Text>
            <Text variant="caption" tone="muted">
              Los movimientos {scope === 'hogar' ? 'del hogar' : 'personales'} de {year} en CSV, para abrir en Excel o Google Sheets.
            </Text>
            <Button label={`Exportar movimientos de ${year}`} variant="outline" onPress={exportYear} loading={exporting} />
          </View>
        </>
      )}
    </Screen>
  );
}

function Figure({ label, value, prev, year, lowerIsBetter }: { label: string; value: number; prev: number; year: number; lowerIsBetter?: boolean }) {
  const { colors } = useTheme();
  const ch = changePct(value, prev);
  const worse = ch !== null && (lowerIsBetter ? ch > 0 : ch < 0);
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${formatCOP(value)}${ch !== null ? `, ${ch} % frente a ${year - 1}` : ''}`}
      style={[styles.figure, { backgroundColor: colors.surface, borderColor: colors.rule }]}
    >
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="figure" numberOfLines={1} adjustsFontSizeToFit>
        {formatCOP(value)}
      </Text>
      <Text variant="caption" tone={worse ? 'danger' : 'subtle'}>
        {ch === null ? `Sin datos de ${year - 1}` : `${ch === 0 ? 'Igual' : `${ch > 0 ? '+' : ''}${ch} %`} vs ${year - 1}`}
      </Text>
    </View>
  );
}

function MonthCell({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.flex}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="figure" style={styles.small} numberOfLines={1} adjustsFontSizeToFit>
        {formatCOP(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  block: { gap: space.md },
  yearNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  navButton: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  yearLabel: { fontVariant: ['tabular-nums'] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  figure: { flexBasis: '45%', flexGrow: 1, borderWidth: 1, borderRadius: radius.md, padding: space.md, gap: 2 },
  note: { borderRadius: radius.md, padding: space.md },
  section: { gap: space.md, marginTop: space.sm },
  subhead: { marginTop: space.sm },
  monthCard: { borderWidth: 1, borderRadius: radius.md, padding: space.md, gap: space.sm },
  monthRow: { flexDirection: 'row', gap: space.sm },
  compareRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 40 },
  tabular: { fontVariant: ['tabular-nums'] },
  small: { fontSize: 15 },
});
