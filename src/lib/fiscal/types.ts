/**
 * Shape of the tax and Social Security data for one fiscal year (ejercicio).
 *
 * Every figure that changes from one year to the next lives in a single file
 * per year under `./years/` (for example `years/2026.ts`). The engine
 * (`engine.ts`) only reads these structures, so adding a year never touches
 * the calculation code. See `years/README.md` for the update checklist.
 *
 * Conventions:
 * - Amounts are in euros per year unless the name says otherwise.
 * - Rates are fractions (0.23 = 23 %), except in the withholding table, which
 *   copies the official table's whole percentages as they are published.
 */

/** One tramo of a progressive scale: from `from` € up to the next tramo, `rate` applies. */
export interface Bracket {
  from: number;
  rate: number;
}

/** One row of the Gipuzkoa table of retenciones on rendimientos del trabajo. */
export interface WithholdingRow {
  /** Annual gross pay up to which this row applies (inclusive). The last row uses `Infinity`. */
  upTo: number;
  /**
   * Withholding percentage by number of descendants: index 0 = no descendants,
   * index 1 = one, and so on. The last value also applies to any larger number.
   */
  byDescendants: number[];
}

/**
 * Bonificación de rendimientos del trabajo (art. 23.2 NF 3/2014 IRPF Gipuzkoa).
 * It depends on the difference between gross work income and deductible
 * expenses (here, Social Security contributions):
 * - up to `fullUpTo`: `max`;
 * - above `minFrom`: `min`;
 * - in between: `max - perEuro * (difference - fullUpTo)`, with the coefficient
 *   exactly as the Norma Foral publishes it.
 */
export interface WorkIncomeBonus {
  max: number;
  fullUpTo: number;
  perEuro: number;
  min: number;
  minFrom: number;
}

export interface SocialSecurityData {
  /** Employee's share of each contribution in the Régimen General, as fractions of the base. */
  employeeRates: {
    /** Contingencias comunes. */
    commonContingencies: number;
    /** Desempleo, permanent contract. */
    unemployment: number;
    /** Formación profesional. */
    vocationalTraining: number;
    /** Mecanismo de Equidad Intergeneracional (MEI). */
    intergenerationalEquity: number;
  };
  /** Base máxima de cotización, per month. The annual cap is 12 times this. */
  maxMonthlyBase: number;
  /**
   * Cotización adicional de solidaridad: employee's share on pay above the base
   * máxima. `from` is how far above the base máxima the tramo starts, as a
   * fraction of it (0 = right at the base máxima, 0.1 = 10 % above it…).
   * An empty list means the year has none.
   */
  solidarity: Bracket[];
}

export interface IrpfData {
  /** Escala general (base liquidable general). Must start at 0 and go up. */
  generalScale: Bracket[];
  /** Minoración general de cuota: amount every taxpayer subtracts from the cuota íntegra. */
  generalQuotaReduction: number;
  /**
   * Deducción por descendientes, one amount per child in order (1st, 2nd, 3rd…).
   * The last amount also applies to every further child.
   */
  descendantDeductions: number[];
  workIncomeBonus: WorkIncomeBonus;
  /** Tabla de retenciones, rows in increasing `upTo` order. */
  withholding: WithholdingRow[];
}

/** Reduction limit for contributions to individual EPSV plans. */
export interface EpsvData {
  /** Annual limit for aportaciones propias (the person's own contributions). */
  ownLimit: number;
}

export interface FiscalYear {
  /** The ejercicio the data applies to: income earned from 1 January to 31 December of this year. */
  year: number;
  /**
   * `verified` once every figure has been checked against the official texts
   * (BOG, BOE). While `provisional`, `pending` lists what is still unconfirmed.
   * It is a note for whoever maintains the data; the app doesn't show it.
   */
  review: {
    status: 'verified' | 'provisional';
    pending: string[];
  };
  socialSecurity: SocialSecurityData;
  irpf: IrpfData;
  epsv: EpsvData;
}
