import type { Bracket, FiscalYear } from './types';

function checkScale(errors: string[], name: string, scale: Bracket[], { mustStartAtZero }: { mustStartAtZero: boolean }) {
  if (scale.length === 0) {
    if (mustStartAtZero) errors.push(`${name}: la escala está vacía`);
    return;
  }
  if (mustStartAtZero && scale[0].from !== 0) errors.push(`${name}: el primer tramo debe empezar en 0`);
  scale.forEach((b, i) => {
    if (!(b.rate >= 0 && b.rate < 1)) errors.push(`${name}[${i}]: el tipo ${b.rate} debe ser una fracción entre 0 y 1`);
    if (i > 0 && b.from <= scale[i - 1].from) errors.push(`${name}[${i}]: los tramos deben ir en orden creciente`);
  });
}

/**
 * Sanity checks for a year's data: they catch typing mistakes (a rate written
 * as 23 instead of 0.23, rows out of order…), not wrong figures.
 * Returns the list of problems; empty means the data is usable.
 */
export function validateFiscalYear(y: FiscalYear): string[] {
  const errors: string[] = [];
  const { socialSecurity: ss, irpf, epsv } = y;

  if (!Number.isInteger(y.year) || y.year < 2000) errors.push(`year: ${y.year} no es un ejercicio válido`);
  if (y.review.status === 'provisional' && y.review.pending.length === 0) {
    errors.push('review: un ejercicio provisional debe listar qué queda por confirmar');
  }

  for (const [key, rate] of Object.entries(ss.employeeRates)) {
    if (!(rate >= 0 && rate < 0.2)) errors.push(`socialSecurity.employeeRates.${key}: ${rate} no parece una fracción`);
  }
  if (!(ss.maxMonthlyBase > 0)) errors.push('socialSecurity.maxMonthlyBase debe ser positivo');
  checkScale(errors, 'socialSecurity.solidarity', ss.solidarity, { mustStartAtZero: ss.solidarity.length > 0 });

  checkScale(errors, 'irpf.generalScale', irpf.generalScale, { mustStartAtZero: true });
  irpf.generalScale.forEach((b, i) => {
    if (i > 0 && b.rate < irpf.generalScale[i - 1].rate) errors.push(`irpf.generalScale[${i}]: el tipo no puede bajar`);
  });
  if (!(irpf.generalQuotaReduction >= 0)) errors.push('irpf.generalQuotaReduction no puede ser negativo');
  if (irpf.descendantDeductions.length === 0) errors.push('irpf.descendantDeductions: falta al menos un importe');

  const bonus = irpf.workIncomeBonus;
  if (!(bonus.fullUpTo < bonus.minFrom)) errors.push('irpf.workIncomeBonus: fullUpTo debe ser menor que minFrom');
  if (!(bonus.max >= bonus.min && bonus.min >= 0)) errors.push('irpf.workIncomeBonus: max debe ser ≥ min ≥ 0');
  if (!(bonus.perEuro > 0 && bonus.perEuro < 1)) errors.push('irpf.workIncomeBonus: perEuro debe ser un coeficiente entre 0 y 1');

  const rows = irpf.withholding;
  if (rows.length === 0 || rows[rows.length - 1].upTo !== Infinity) {
    errors.push('irpf.withholding: la última fila debe tener upTo: Infinity');
  }
  rows.forEach((row, i) => {
    if (i > 0 && row.upTo <= rows[i - 1].upTo) errors.push(`irpf.withholding[${i}]: las filas deben ir en orden creciente`);
    if (row.byDescendants.length === 0) errors.push(`irpf.withholding[${i}]: fila sin porcentajes`);
    row.byDescendants.forEach((p) => {
      if (!(p >= 0 && p <= 100)) errors.push(`irpf.withholding[${i}]: ${p} debe ser un porcentaje entero (0–100)`);
    });
  });

  if (!(epsv.ownLimit > 0)) errors.push('epsv.ownLimit debe ser positivo');

  return errors;
}
