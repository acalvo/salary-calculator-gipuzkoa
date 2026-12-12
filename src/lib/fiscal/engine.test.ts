import { describe, expect, it } from 'vitest';
import { baseForTax, calculate, descendantDeduction, scaleTax, slicesBetween, socialSecurityContributions, tableWithholdingPercent, type SalaryInput, workIncomeBonus } from './engine';
import year2026 from './years/2026';

const base: SalaryInput = {
  grossAnnual: 42000,
  payments: 14,
  descendants: 0,
  withholdingOverride: null,
  epsvOwn: 0,
};

describe('calculate (2026)', () => {
  it('net pay: gross minus Social Security minus the table withholding', () => {
    const r = calculate(base, year2026);
    expect(r.socialSecurity.total).toBeCloseTo(2730, 2);
    expect(r.withholding.percent).toBe(18);
    expect(r.netAnnual).toBeCloseTo(31710, 2);
    expect(r.netPerPayment).toBeCloseTo(2265, 2);
  });

  it('splits the same net pay into 12 or 14 payments', () => {
    const r12 = calculate({ ...base, payments: 12 }, year2026);
    const r14 = calculate(base, year2026);
    expect(r12.netAnnual).toBeCloseTo(r14.netAnnual, 6);
    expect(r12.netPerPayment).toBeCloseTo(r14.netAnnual / 12, 6);
  });

  it('a manual withholding replaces the table one, and only changes net pay', () => {
    const auto = calculate({ ...base, epsvOwn: 2000 }, year2026);
    const manual = calculate({ ...base, epsvOwn: 2000, withholdingOverride: 20 }, year2026);
    expect(manual.withholding).toMatchObject({ percent: 20, tablePercent: 18, isManual: true });
    expect(manual.netAnnual).toBeCloseTo(42000 - 2730 - 8400, 2);
    expect(manual.epsv.saving).toBeCloseTo(auto.epsv.saving, 6);
  });

  it('EPSV saving at the marginal rate, crossing a tramo', () => {
    const r = calculate({ ...base, epsvOwn: 2000 }, year2026);
    // 39.270 € net of SS, minus the 3.000 € bonificación
    expect(r.workIncome.net).toBeCloseTo(36270, 2);
    expect(r.epsv.baseAfter).toBeCloseTo(34270, 2);
    // 110 € at 35 % and 1.890 € at 28 %
    expect(r.epsv.saving).toBeCloseTo(110 * 0.35 + 1890 * 0.28, 2);
    expect(r.epsv.marginalRateBefore).toBe(0.35);
    expect(r.epsv.marginalRateAfter).toBe(0.28);
    expect(r.epsv.slices.map((s) => [s.rate, Math.round(s.amount)])).toEqual([
      [0.35, 110],
      [0.28, 1890],
    ]);
  });

  it('caps own contributions at the own limit', () => {
    const r = calculate({ ...base, epsvOwn: 9000 }, year2026);
    expect(r.epsv.own).toBe(5000);
  });

  it('never reduces the base below 0', () => {
    // 13.000 € gross: 12.155 € net of SS, minus 8.000 € bonificación = 4.155 € base
    const r = calculate({ ...base, grossAnnual: 13000, epsvOwn: 5000 }, year2026);
    expect(r.epsv.baseBefore).toBeCloseTo(4155, 2);
    expect(r.epsv.own).toBeCloseTo(4155, 2);
    expect(r.epsv.baseAfter).toBe(0);
  });

  it('the bonificación never makes the work income negative', () => {
    const r = calculate({ ...base, grossAnnual: 6000 }, year2026);
    expect(r.workIncome.bonus).toBeCloseTo(r.workIncome.previousNet, 6);
    expect(r.workIncome.net).toBe(0);
  });

  it('usefulMax: the legal limit, or less when the cuota reaches 0 € first', () => {
    expect(calculate({ ...base, grossAnnual: 42000 }, year2026).epsv.usefulMax).toBe(5000);
    expect(calculate({ ...base, grossAnnual: 15000 }, year2026).epsv.usefulMax).toBe(0);
    const r = calculate({ ...base, grossAnnual: 20000, descendants: 1 }, year2026);
    expect(r.epsv.usefulMax).toBeGreaterThan(0);
    expect(r.epsv.usefulMax).toBeLessThan(5000);
    const at = calculate({ ...base, grossAnnual: 20000, descendants: 1, epsvOwn: r.epsv.usefulMax }, year2026);
    expect(at.epsv.quotaAfter).toBeCloseTo(0, 6);
    expect(at.epsv.saving).toBeCloseTo(at.epsv.quotaBefore, 6);
  });

  it('baseForTax is the inverse of scaleTax', () => {
    for (const b of [0, 5000, 18080, 30000, 77450, 250000]) {
      expect(baseForTax(scaleTax(b, year2026.irpf.generalScale), year2026.irpf.generalScale)).toBeCloseTo(b, 6);
    }
  });

  it('no saving when the cuota is already 0', () => {
    const r = calculate({ ...base, grossAnnual: 9000, epsvOwn: 1000 }, year2026);
    expect(r.epsv.quotaBefore).toBe(0);
    expect(r.epsv.saving).toBe(0);
  });

  it('handles empty and invalid input', () => {
    const r = calculate({ ...base, grossAnnual: Number.NaN, descendants: -2, epsvOwn: -5 }, year2026);
    expect(r.netAnnual).toBe(0);
    expect(r.epsv.own).toBe(0);
  });

  it('descendants lower the withholding and the cuota', () => {
    const none = calculate({ ...base, grossAnnual: 50000 }, year2026);
    const two = calculate({ ...base, grossAnnual: 50000, descendants: 2 }, year2026);
    expect(two.withholding.percent).toBeLessThan(none.withholding.percent);
    expect(none.epsv.quotaBefore - two.epsv.quotaBefore).toBeCloseTo(682 + 844, 2);
  });
});

describe('building blocks', () => {
  const scale = year2026.irpf.generalScale;

  it('scaleTax is continuous at every threshold', () => {
    for (const b of scale.slice(1)) {
      expect(scaleTax(b.from + 0.01, scale) - scaleTax(b.from, scale)).toBeCloseTo(0.01 * b.rate, 6);
    }
  });

  it('slicesBetween adds up to the gap', () => {
    const slices = slicesBetween(10000, 120000, scale);
    expect(slices.reduce((s, x) => s + x.amount, 0)).toBeCloseTo(110000, 6);
    expect(slices[0].rate).toBe(0.46);
  });

  it('workIncomeBonus: max, then the published coefficient, then min', () => {
    const bonus = { max: 1000, fullUpTo: 100, perEuro: 0.5, min: 200, minFrom: 1700 };
    expect(workIncomeBonus(100, bonus)).toBe(1000);
    expect(workIncomeBonus(600, bonus)).toBe(750);
    expect(workIncomeBonus(1700, bonus)).toBe(200);
    expect(workIncomeBonus(1700.01, bonus)).toBe(200);
  });

  it('descendantDeduction repeats the last amount', () => {
    expect(descendantDeduction(0, [682, 844])).toBe(0);
    expect(descendantDeduction(4, [682, 844])).toBe(682 + 844 * 3);
  });

  it('tableWithholdingPercent uses the last column for more descendants', () => {
    const rows = year2026.irpf.withholding;
    expect(tableWithholdingPercent(20000, 0, rows)).toBe(0);
    expect(tableWithholdingPercent(20000, 5, rows)).toBe(0);
    expect(tableWithholdingPercent(20500, 9, rows)).toBe(0);
    expect(tableWithholdingPercent(300000, 0, rows)).toBe(40);
  });

  it('solidarity contribution only above the base máxima', () => {
    const ss = year2026.socialSecurity;
    expect(socialSecurityContributions(61214.4, ss).solidarity).toBe(0);
    const high = socialSecurityContributions(100000, ss);
    expect(high.regular).toBeCloseTo(61214.4 * 0.065, 2);
    expect(high.solidarity).toBeCloseTo(6121.44 * 0.0019 + 24485.76 * 0.0021 + 8178.4 * 0.0024, 2);
  });
});
