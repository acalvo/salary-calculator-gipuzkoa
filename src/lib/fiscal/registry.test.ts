import { describe, expect, it } from 'vitest';
import { availableYears, buildRegistry, defaultYear, getFiscalYear, latestYear } from './registry';
import type { FiscalYear } from './types';
import { validateFiscalYear } from './validate';
import year2026 from './years/2026';

const as = (year: number): FiscalYear => ({ ...year2026, year });

describe('registry', () => {
  it('every year file passes validation', () => {
    for (const year of availableYears) {
      expect(validateFiscalYear(getFiscalYear(year)), `ejercicio ${year}`).toEqual([]);
    }
  });

  it('lists years newest first', () => {
    expect(availableYears).toContain(2026);
    expect(latestYear).toBe(Math.max(...availableYears));
  });

  it('keeps past years selectable when newer ones are added', () => {
    const registry = buildRegistry([
      ['./years/2026.ts', as(2026)],
      ['./years/2027.ts', as(2027)],
      ['./years/2028.ts', as(2028)],
    ]);
    expect([...registry.keys()].sort()).toEqual([2026, 2027, 2028]);
    expect(registry.get(2026)?.year).toBe(2026);
  });

  it('rejects a file whose name and year differ', () => {
    expect(() => buildRegistry([['./years/2027.ts', as(2026)]])).toThrow(/2026/);
  });

  it('rejects malformed data', () => {
    const bad = { ...as(2027), irpf: { ...year2026.irpf, generalScale: [{ from: 0, rate: 23 }] } };
    expect(() => buildRegistry([['./years/2027.ts', bad]])).toThrow(/fracción/);
  });

  it('unknown years fail loudly', () => {
    expect(() => getFiscalYear(1999)).toThrow();
  });
});

describe('defaultYear', () => {
  const years = [2028, 2027, 2026];
  const on = (year: number) => new Date(year, 5, 1);

  it('uses the current year when its data exists', () => {
    expect(defaultYear(on(2027), years)).toBe(2027);
  });

  it('falls back to the newest past year while the new tables are missing', () => {
    expect(defaultYear(on(2029), years)).toBe(2028);
    expect(defaultYear(on(2027), [2026])).toBe(2026);
  });

  it('uses the oldest year when all are in the future', () => {
    expect(defaultYear(on(2025), years)).toBe(2026);
  });
});
