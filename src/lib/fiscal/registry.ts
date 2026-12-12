import type { FiscalYear } from './types';
import { validateFiscalYear } from './validate';

/**
 * Every `years/<year>.ts` file is picked up automatically: adding a year means
 * adding its file, nothing else. Files that are not a four-digit year (tests,
 * README) are ignored.
 */
const modules = import.meta.glob<FiscalYear>('./years/[0-9][0-9][0-9][0-9].ts', {
  eager: true,
  import: 'default',
});

export function buildRegistry(entries: Iterable<[string, FiscalYear]>): Map<number, FiscalYear> {
  const registry = new Map<number, FiscalYear>();
  for (const [file, data] of entries) {
    const expected = Number(file.match(/(\d{4})\.ts$/)?.[1]);
    if (data.year !== expected) {
      throw new Error(`${file} declara el ejercicio ${data.year}; el nombre del fichero y el año deben coincidir`);
    }
    const errors = validateFiscalYear(data);
    if (errors.length > 0) throw new Error(`Datos fiscales de ${data.year} no válidos:\n- ${errors.join('\n- ')}`);
    registry.set(data.year, data);
  }
  if (registry.size === 0) throw new Error('No hay ningún ejercicio en src/lib/fiscal/years');
  return registry;
}

const registry = buildRegistry(Object.entries(modules));

/** Available years, newest first. */
export const availableYears: number[] = [...registry.keys()].sort((a, b) => b - a);

export const latestYear: number = availableYears[0];

export function hasYear(year: number): boolean {
  return registry.has(year);
}

export function getFiscalYear(year: number): FiscalYear {
  const data = registry.get(year);
  if (!data) throw new Error(`No hay datos fiscales para ${year}`);
  return data;
}

/**
 * The year to open the app with: the current calendar year if its data exists.
 * Otherwise, the newest year that is not in the future, which covers January
 * before the new tables are added. If every year is in the future, the oldest one.
 */
export function defaultYear(today: Date = new Date(), years: number[] = availableYears): number {
  const current = today.getFullYear();
  if (years.includes(current)) return current;
  const past = years.filter((y) => y < current);
  return past.length > 0 ? Math.max(...past) : Math.min(...years);
}
