import { describe, expect, it } from 'vitest';
import { scaleTax, tableWithholdingPercent, workIncomeBonus } from '../engine';
import year2026 from './2026';

/**
 * Checks this year's data against figures published in the official texts.
 * Copy it as `<year>.test.ts` along with the data, using that year's figures.
 */
describe('2026 data', () => {
  it('reproduces the cuota íntegra published at the start of each tramo', () => {
    const published: [number, number][] = [
      [18080, 4158.4],
      [36160, 9220.8],
      [54240, 15548.8],
      [77450, 24832.8],
      [107260, 38247.3],
      [142960, 54669.3],
      [208390, 85421.4],
    ];
    for (const [base, cuota] of published) {
      expect(scaleTax(base, year2026.irpf.generalScale)).toBeCloseTo(cuota, 2);
    }
  });

  it('bonificación de rendimientos del trabajo (art. 23.2, NF 1/2025)', () => {
    const bonus = year2026.irpf.workIncomeBonus;
    expect(workIncomeBonus(14800, bonus)).toBe(8000);
    expect(workIncomeBonus(20000, bonus)).toBeCloseTo(8000 - 0.6098 * 5200, 6);
    expect(workIncomeBonus(23000.01, bonus)).toBe(3000);
  });

  it('tabla de retenciones: sample cells from the published table', () => {
    const rows = year2026.irpf.withholding;
    // [gross, descendants, published %]
    const published: [number, number, number][] = [
      [20000, 0, 0],
      [20000.01, 0, 7],
      [42000, 0, 18],
      [42000, 6, 2],
      [56780, 2, 20],
      [98350, 4, 27],
      [236060.01, 5, 39],
      [300000, 9, 37],
    ];
    for (const [gross, descendants, percent] of published) {
      expect(tableWithholdingPercent(gross, descendants, rows)).toBe(percent);
    }
  });

  it('employee Social Security rate of 6,50 %', () => {
    const r = year2026.socialSecurity.employeeRates;
    expect(r.commonContingencies + r.unemployment + r.vocationalTraining + r.intergenerationalEquity).toBeCloseTo(0.065, 6);
  });
});
