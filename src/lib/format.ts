const currency = (digits: number) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    useGrouping: 'always',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

const eur0 = currency(0);
const eur2 = currency(2);
const plain = new Intl.NumberFormat('es-ES', { useGrouping: 'always', maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

export const eur = (v: number) => eur0.format(v);
export const eurCents = (v: number) => eur2.format(v);
export const amount = (v: number) => plain.format(v);
/** 0.35 → "35" */
export const ratePoints = (fraction: number) => percent.format(fraction * 100);
/** 0.35 → "35 %" */
/** The no-break space keeps the figure and % on one line. */
export const rate = (fraction: number) => `${ratePoints(fraction)}\u00a0%`;
/** 16 → "16 %" */
export const pct = (whole: number) => `${percent.format(whole)}\u00a0%`;
