# Fiscal data by year

Each ejercicio has one file, named after the year: `2026.ts`, `2027.ts`…
It holds every figure that changes from year to year: the IRPF scale and tables,
Social Security contributions and EPSV limits. The calculation (`../engine.ts`)
contains no figures, so a new year never touches it.

The app picks up every `<year>.ts` in this folder by itself:

- The **Ejercicio** selector lists every year, newest first. Past years stay
  available after newer ones are added.
- The app opens on the current calendar year if its data exists. Otherwise it
  uses the newest past year, which covers January before the new tables are in.
- `?ejercicio=2026` in the URL opens a specific year, so a past year can be shared.

## Adding a year (example: 2027)

1. Copy `2026.ts` to `2027.ts` and set `year: 2027`. The file name and `year`
   must match: the build fails otherwise.
2. Set `review.status: 'provisional'` and list in `review.pending` whatever is
   still unconfirmed. It is a note for whoever maintains the data; the app
   doesn't show it.
3. Update each block from its official source:

   | Field | Where it is published |
   | --- | --- |
   | `irpf.generalScale`, `generalQuotaReduction`, `descendantDeductions` | Norma Foral de Presupuestos de Gipuzkoa or the IRPF Norma Foral (BOG). Rates as fractions: `0.23`, not `23` |
   | `irpf.workIncomeBonus` | Art. 23 of NF 3/2014 del IRPF de Gipuzkoa |
   | `irpf.withholding` | Decreto Foral with the tabla de retenciones (BOG). Whole percentages, as published |
   | `socialSecurity` | Orden de cotización of the year (BOE): employee rates, base máxima, cotización de solidaridad |
   | `epsv` | "Régimen de las aportaciones a EPSV" for the year (Gobierno Vasco / Diputación) |

4. Copy `2026.test.ts` to `2027.test.ts` and replace the expected values with
   the cuota íntegra published at the start of each tramo. This catches a
   mistyped tramo.
5. Run `npm test`. `validateFiscalYear` checks every year file for typing
   mistakes: rates written as percentages, tramos out of order, a missing
   `Infinity` row, and so on.
6. Once every figure is checked, set `status: 'verified'` and empty `pending`.

Don't change the file of a past year to get a new year's figures: each file
should keep giving the results of its own ejercicio.
