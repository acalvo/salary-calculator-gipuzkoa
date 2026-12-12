import type { FiscalYear } from '../types';

/**
 * Ejercicio 2026 · Gipuzkoa.
 *
 * To add another year, copy this file as `<year>.ts`, update every figure and
 * follow the checklist in `README.md` in this folder.
 */
const year2026: FiscalYear = {
  year: 2026,

  review: {
    status: 'verified',
    pending: [],
  },

  socialSecurity: {
    // Orden PJC/297/2026 (BOE 31-03-2026): arts. 4.a, 33.2 and 16
    employeeRates: {
      commonContingencies: 0.047,
      unemployment: 0.0155,
      vocationalTraining: 0.001,
      intergenerationalEquity: 0.0015,
    },
    // Base máxima, MEI and solidarity: art. 3 of Real Decreto-ley 3/2026 (BOE 04-02-2026)
    maxMonthlyBase: 5101.2,
    // Employee's share of the 1,15 %, 1,25 % and 1,46 % total rates
    solidarity: [
      { from: 0, rate: 0.0019 },
      { from: 0.1, rate: 0.0021 },
      { from: 0.5, rate: 0.0024 },
    ],
  },

  irpf: {
    // Escala, minoración and descendientes: NF 6/2025 de Presupuestos de Gipuzkoa para 2026
    generalScale: [
      { from: 0, rate: 0.23 },
      { from: 18080, rate: 0.28 },
      { from: 36160, rate: 0.35 },
      { from: 54240, rate: 0.4 },
      { from: 77450, rate: 0.45 },
      { from: 107260, rate: 0.46 },
      { from: 142960, rate: 0.47 },
      { from: 208390, rate: 0.49 },
    ],
    generalQuotaReduction: 1615,
    descendantDeductions: [682, 844, 1421, 1680, 2195],
    // Art. 23.2 as worded by NF 1/2025 (BOG 15-05-2025), in force since 2025
    workIncomeBonus: { max: 8000, fullUpTo: 14800, perEuro: 0.6098, min: 3000, minFrom: 23000 },
    // Tabla de retenciones de rendimientos del trabajo 2026, as published by the
    // Hacienda Foral de Gipuzkoa. Columns: 0, 1, 2, 3, 4, 5 and "Más" descendants.
    withholding: [
      { upTo: 20000, byDescendants: [0] },
      { upTo: 20510, byDescendants: [7, 5, 3, 0] },
      { upTo: 21300, byDescendants: [8, 6, 4, 1, 0] },
      { upTo: 22150, byDescendants: [9, 7, 5, 2, 0] },
      { upTo: 23220, byDescendants: [10, 9, 7, 4, 0] },
      { upTo: 24050, byDescendants: [11, 10, 8, 5, 1, 0] },
      { upTo: 25410, byDescendants: [12, 11, 9, 6, 3, 0] },
      { upTo: 27440, byDescendants: [13, 12, 10, 7, 4, 0] },
      { upTo: 29790, byDescendants: [14, 13, 11, 9, 6, 2, 0] },
      { upTo: 32610, byDescendants: [15, 14, 13, 10, 8, 4, 0] },
      { upTo: 36350, byDescendants: [16, 15, 14, 12, 9, 6, 0] },
      { upTo: 40670, byDescendants: [17, 16, 15, 13, 11, 8, 0] },
      { upTo: 44560, byDescendants: [18, 17, 16, 15, 13, 10, 2] },
      { upTo: 48060, byDescendants: [19, 18, 17, 16, 14, 12, 4] },
      { upTo: 52020, byDescendants: [20, 19, 18, 17, 15, 13, 7] },
      { upTo: 56780, byDescendants: [21, 20, 20, 18, 17, 15, 9] },
      { upTo: 61820, byDescendants: [22, 21, 21, 20, 18, 16, 11] },
      { upTo: 65710, byDescendants: [23, 22, 22, 21, 19, 18, 12] },
      { upTo: 70080, byDescendants: [24, 23, 23, 22, 21, 19, 14] },
      { upTo: 75020, byDescendants: [25, 25, 24, 23, 22, 20, 16] },
      { upTo: 80730, byDescendants: [26, 26, 25, 24, 23, 22, 17] },
      { upTo: 86770, byDescendants: [27, 27, 26, 25, 24, 23, 19] },
      { upTo: 92190, byDescendants: [28, 28, 27, 26, 25, 24, 21] },
      { upTo: 98350, byDescendants: [29, 29, 28, 27, 27, 25, 22] },
      { upTo: 105380, byDescendants: [30, 30, 29, 29, 28, 27, 23] },
      { upTo: 113180, byDescendants: [31, 31, 30, 30, 29, 28, 25] },
      { upTo: 122030, byDescendants: [32, 32, 31, 31, 30, 29, 26] },
      { upTo: 132200, byDescendants: [33, 33, 32, 32, 31, 30, 28] },
      { upTo: 144140, byDescendants: [34, 34, 33, 33, 32, 32, 29] },
      { upTo: 157300, byDescendants: [35, 35, 34, 34, 33, 33, 31] },
      { upTo: 172280, byDescendants: [36, 36, 36, 35, 35, 34, 32] },
      { upTo: 190410, byDescendants: [37, 37, 37, 36, 36, 35, 33] },
      { upTo: 212820, byDescendants: [38, 38, 38, 37, 37, 36, 35] },
      { upTo: 236060, byDescendants: [39, 39, 39, 38, 38, 37, 36] },
      { upTo: Infinity, byDescendants: [40, 40, 40, 39, 39, 39, 37] },
    ],
  },

  epsv: {
    ownLimit: 5000,
  },
};

export default year2026;
