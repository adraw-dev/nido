/** Formatos colombianos, como en src/lib/money.ts de la app. */
const nf = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

export const cop = (v) => `$ ${nf.format(Math.round(v))}`;
export const km = (v) => `${nf.format(Math.round(v))} km`;
export const int = (v) => nf.format(Math.round(v));
