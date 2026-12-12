import type { Bracket, FiscalYear, IrpfData, SocialSecurityData, WithholdingRow, WorkIncomeBonus } from './types';

/**
 * Pure calculation of net pay and of the IRPF saving from EPSV contributions.
 * It knows no figures: everything comes from the `FiscalYear` it receives.
 *
 * Simplifications, on purpose (the Hacienda Foral simulator covers the rest):
 * - All income is from work (rendimientos del trabajo) under the Régimen General.
 * - Individual filing, no other deductions apart from descendientes.
 * - EPSV: only the person's own contributions to individual plans.
 */

export interface SalaryInput {
  grossAnnual: number;
  payments: number;
  descendants: number;
  /** Withholding % typed by the user; `null` uses the official table. */
  withholdingOverride: number | null;
  epsvOwn: number;
}

export interface Slice {
  rate: number;
  amount: number;
}

export interface SalaryResult {
  year: number;
  grossAnnual: number;
  socialSecurity: { regular: number; solidarity: number; total: number };
  withholding: { tablePercent: number; percent: number; isManual: boolean; amount: number };
  netAnnual: number;
  netPerPayment: number;
  workIncome: {
    /** Rendimiento neto previo: gross pay minus Social Security. */
    previousNet: number;
    bonus: number;
    /** Rendimiento neto del trabajo, which is the base imponible general here. */
    net: number;
  };
  epsv: {
    /** Own contribution that reduces the base, after the limit. */
    own: number;
    baseBefore: number;
    baseAfter: number;
    quotaBefore: number;
    quotaAfter: number;
    saving: number;
    /**
     * The largest contribution that still saves anything: the legal limit, or
     * less if the base runs out or the cuota líquida reaches 0 € first.
     */
    usefulMax: number;
    marginalRateBefore: number;
    marginalRateAfter: number;
    /** The euros that stop being taxed, by tramo, from the highest down. */
    slices: Slice[];
  };
}

const clean = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function socialSecurityContributions(grossAnnual: number, ss: SocialSecurityData) {
  // Rounded to cents: 5101.2 * 12 is 61214.399999… in floating point
  const annualMax = Math.round(ss.maxMonthlyBase * 1200) / 100;
  const rates = ss.employeeRates;
  const rate = rates.commonContingencies + rates.unemployment + rates.vocationalTraining + rates.intergenerationalEquity;
  const regular = Math.min(grossAnnual, annualMax) * rate;
  const excess = Math.max(0, grossAnnual - annualMax);
  const solidarity = ss.solidarity.reduce((sum, tramo, i) => {
    const lo = tramo.from * annualMax;
    const hi = i + 1 < ss.solidarity.length ? ss.solidarity[i + 1].from * annualMax : Infinity;
    return sum + Math.max(0, Math.min(excess, hi) - lo) * tramo.rate;
  }, 0);
  return { regular, solidarity, total: regular + solidarity };
}

export function tableWithholdingPercent(grossAnnual: number, descendants: number, rows: WithholdingRow[]): number {
  const row = rows.find((r) => grossAnnual <= r.upTo) ?? rows[rows.length - 1];
  return row.byDescendants[Math.min(descendants, row.byDescendants.length - 1)];
}

export function workIncomeBonus(previousNet: number, bonus: WorkIncomeBonus): number {
  if (previousNet <= bonus.fullUpTo) return bonus.max;
  if (previousNet > bonus.minFrom) return bonus.min;
  return bonus.max - bonus.perEuro * (previousNet - bonus.fullUpTo);
}

/** Index of the tramo the last euro of `base` falls in. */
export function bracketIndex(base: number, scale: Bracket[]): number {
  let i = scale.length - 1;
  while (i > 0 && scale[i].from >= base) i--;
  return i;
}

/** Cuota íntegra: the progressive scale applied to `base`. */
export function scaleTax(base: number, scale: Bracket[]): number {
  let tax = 0;
  for (let i = 0; i < scale.length; i++) {
    const hi = i + 1 < scale.length ? scale[i + 1].from : Infinity;
    if (base <= scale[i].from) break;
    tax += (Math.min(base, hi) - scale[i].from) * scale[i].rate;
  }
  return tax;
}

/** The inverse of `scaleTax`: the base whose cuota íntegra is `tax`. */
export function baseForTax(tax: number, scale: Bracket[]): number {
  let acc = 0;
  for (let i = 0; i < scale.length; i++) {
    const hi = i + 1 < scale.length ? scale[i + 1].from : Infinity;
    const full = (hi - scale[i].from) * scale[i].rate;
    if (acc + full >= tax) return scale[i].from + (tax - acc) / scale[i].rate;
    acc += full;
  }
  return Infinity;
}

export function descendantDeduction(descendants: number, amounts: number[]): number {
  let total = 0;
  for (let i = 0; i < descendants; i++) total += amounts[Math.min(i, amounts.length - 1)];
  return total;
}

/** Cuota líquida: cuota íntegra minus the minoración and the deducción por descendientes, never below 0. */
export function liquidQuota(base: number, descendants: number, irpf: IrpfData): number {
  const deductions = irpf.generalQuotaReduction + descendantDeduction(descendants, irpf.descendantDeductions);
  return Math.max(0, scaleTax(base, irpf.generalScale) - deductions);
}

/** How the euros between `low` and `high` are spread over the tramos, highest first. */
export function slicesBetween(low: number, high: number, scale: Bracket[]): Slice[] {
  const slices: Slice[] = [];
  for (let i = scale.length - 1; i >= 0; i--) {
    const hi = Math.min(i + 1 < scale.length ? scale[i + 1].from : Infinity, high);
    const lo = Math.max(scale[i].from, low);
    if (hi > lo) slices.push({ rate: scale[i].rate, amount: hi - lo });
  }
  return slices;
}

export function calculate(input: SalaryInput, fy: FiscalYear): SalaryResult {
  const { irpf, epsv: limits } = fy;
  const gross = clean(input.grossAnnual);
  const payments = input.payments > 0 ? input.payments : 12;
  const descendants = Math.floor(clean(input.descendants));

  const ss = socialSecurityContributions(gross, fy.socialSecurity);

  const tablePercent = tableWithholdingPercent(gross, descendants, irpf.withholding);
  const isManual = input.withholdingOverride !== null && Number.isFinite(input.withholdingOverride);
  const percent = isManual ? Math.min(100, clean(input.withholdingOverride as number)) : tablePercent;
  const withholdingAmount = (gross * percent) / 100;

  const netAnnual = gross - ss.total - withholdingAmount;

  const previousNet = Math.max(0, gross - ss.total);
  const bonus = Math.min(previousNet, workIncomeBonus(previousNet, irpf.workIncomeBonus));
  const baseBefore = previousNet - bonus;

  // The reduction can't exceed the limit nor leave the base below 0
  const own = Math.min(clean(input.epsvOwn), limits.ownLimit, baseBefore);
  const baseAfter = baseBefore - own;

  const quotaBefore = liquidQuota(baseBefore, descendants, irpf);
  const quotaAfter = liquidQuota(baseAfter, descendants, irpf);
  const saving = quotaBefore - quotaAfter;
  // Below this base the cuota líquida is 0 €, so contributing more saves nothing
  const zeroQuotaBase = baseForTax(irpf.generalQuotaReduction + descendantDeduction(descendants, irpf.descendantDeductions), irpf.generalScale);
  const usefulMax = Math.max(0, Math.min(limits.ownLimit, baseBefore - zeroQuotaBase));

  const scale = irpf.generalScale;
  return {
    year: fy.year,
    grossAnnual: gross,
    socialSecurity: ss,
    withholding: { tablePercent, percent, isManual, amount: withholdingAmount },
    netAnnual,
    netPerPayment: netAnnual / payments,
    workIncome: { previousNet, bonus, net: baseBefore },
    epsv: {
      own,
      baseBefore,
      baseAfter,
      quotaBefore,
      quotaAfter,
      saving,
      usefulMax,
      marginalRateBefore: scale[bracketIndex(baseBefore, scale)].rate,
      marginalRateAfter: scale[bracketIndex(baseAfter, scale)].rate,
      slices: slicesBetween(baseAfter, baseBefore, scale),
    },
  };
}
