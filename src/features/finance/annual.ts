/**
 * Fase 9 · Resumen del año y exportación. Funciones puras sobre los
 * movimientos que ya llegaron filtrados por la RLS.
 */
import { balanceOf, byCategory, byMonth, type Balance } from './summary';
import type { Category, Transaction } from './types';

export type MonthRow = { month: number; income: number; expense: number; saving: number; net: number };

export type CategoryCompare = {
  categoryId: string | null;
  total: number;
  prevTotal: number;
  /** % de cambio frente al año anterior; null si el año anterior fue 0. */
  change: number | null;
};

export type AnnualSummary = {
  year: number;
  balance: Balance;
  prev: Balance;
  months: MonthRow[];
  /** Meses con algún movimiento (para promedios). */
  activeMonths: number;
  avgExpense: number;
  /** Parte de los ingresos que se ahorró (0..1); null sin ingresos. */
  savingsRate: number | null;
  /** Mes (0..11) con más gasto; null si no hubo gastos. */
  topExpenseMonth: number | null;
  categories: CategoryCompare[];
};

/** % de cambio redondeado; null si no hay base para comparar. */
export function changePct(current: number, previous: number): number | null {
  if (!previous) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function annualSummary(txs: Transaction[], year: number): AnnualSummary {
  const cur = txs.filter((t) => t.occurred_on.startsWith(`${year}-`));
  const prevTx = txs.filter((t) => t.occurred_on.startsWith(`${year - 1}-`));
  const income = byMonth(cur, year, 'income');
  const expense = byMonth(cur, year, 'expense');
  const saving = byMonth(cur, year, 'saving');
  const months = income.map((_, i) => ({
    month: i,
    income: income[i],
    expense: expense[i],
    saving: saving[i],
    net: income[i] - expense[i] - saving[i],
  }));
  const activeMonths = months.filter((m) => m.income || m.expense || m.saving).length;
  const balance = balanceOf(cur);

  let topExpenseMonth: number | null = null;
  for (const m of months) {
    if (m.expense > 0 && (topExpenseMonth === null || m.expense > months[topExpenseMonth].expense)) topExpenseMonth = m.month;
  }

  const prevByCat = new Map(byCategory(prevTx, 'expense').map((c) => [c.categoryId, c.total] as const));
  const categories = byCategory(cur, 'expense').map((c) => {
    const prevTotal = prevByCat.get(c.categoryId) ?? 0;
    return { categoryId: c.categoryId, total: c.total, prevTotal, change: changePct(c.total, prevTotal) };
  });

  return {
    year,
    balance,
    prev: balanceOf(prevTx),
    months,
    activeMonths,
    avgExpense: activeMonths ? balance.expense / activeMonths : 0,
    savingsRate: balance.income ? balance.saving / balance.income : null,
    topExpenseMonth,
    categories,
  };
}

const KIND_LABEL = { income: 'Ingreso', expense: 'Gasto', saving: 'Ahorro' } as const;

/** Un campo de CSV: entre comillas si trae separador, comillas o saltos de línea. */
function cell(value: string | number): string {
  const s = String(value);
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Movimientos en CSV para abrir en Excel o Google Sheets. Separador `;` y
 * BOM de UTF-8: así Excel en español lo abre con columnas y tildes bien.
 */
export function transactionsCSV(
  txs: Transaction[],
  categories: Map<string, Category>,
  nameOf: (userId: string) => string,
): string {
  const header = ['Fecha', 'Tipo', 'Categoría', 'Descripción', 'Valor', 'Ámbito', 'Registró'];
  const rows = [...txs]
    .sort((a, b) => (a.occurred_on === b.occurred_on ? a.created_at.localeCompare(b.created_at) : a.occurred_on.localeCompare(b.occurred_on)))
    .map((t) => [
      t.occurred_on,
      KIND_LABEL[t.kind],
      (t.category_id && categories.get(t.category_id)?.name) || 'Sin categoría',
      t.description ?? '',
      Math.round(Number(t.amount)),
      t.visibility === 'shared' ? 'Hogar' : 'Personal',
      nameOf(t.owner_id),
    ]);
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(';')).join('\r\n') + '\r\n';
}
