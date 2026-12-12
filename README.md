# salary-calculator-gipuzkoa

Net salary calculator that uses the applicable tax rates of Gipuzkoa, with a
simulation of the IRPF saving from contributing to an EPSV (Basque pension plan).
Deployed on <https://www.albertocalvo.com/sueldo/>.

## What it does

- From gross annual pay to net pay per month, in 12 or 14 payments: Social
  Security plus the IRPF withholding. The withholding comes from the official
  table by default, or can be typed in by hand.
- EPSV: how much the contribution saves in the annual tax return, and where your
  base sits in the tramos of the general scale, with and without the contribution.
- Selectable ejercicio: every year with data stays available.
- Light and dark mode. It follows the system until you pick one with the
  sun/moon switch; the choice is saved in the browser. Colours are defined once
  in `src/app.css`, with `light-dark()` giving each one's two variants.

It is a quick estimate, on purpose: work income only and individual filing.
For an exact calculation there is Zergabidea, from the Hacienda Foral de Gipuzkoa.

## Getting started

Node.js 22.17 or newer (`.nvmrc` pins 24). Run `npm i`, then:

* `npm run dev` to serve it in development mode with hot reload.
* `npm test` to run the tests (Vitest).
* `npm run check` to type-check the TypeScript and Svelte code.
* `npm run build` to compile the static site into `./build`. Set
  `BASE_PATH=/sueldo` to serve it from a subfolder, as production does.

## Deployment

Every push to `main` runs `.github/workflows/ci.yaml`: type check, tests, a
build with `BASE_PATH=/sueldo`, and an SFTP upload of `build/` to the `sueldo`
folder of the server with `lftp mirror -eR`, which also deletes remote files the
build no longer has. Pull requests run the same checks without deploying.

The upload needs three repository secrets: `FTP_HOST`, `FTP_USERNAME` and
`FTP_PASSWORD`.

## Structure

```
src/lib/fiscal/
  years/2026.ts    every figure of the 2026 ejercicio (one file per year)
  years/README.md  how to add 2027 and later years
  types.ts         shape of a year's data
  registry.ts      finds the year files and picks the default year
  validate.ts      sanity checks run on every year file
  engine.ts        pure calculation, no figures
src/lib/components/ form, result, EPSV panel and tramo bar
src/routes/+page.svelte
```

The tax engine is plain TypeScript with no UI dependencies, tested with Vitest.
The UI is Svelte 5, prerendered to static HTML with `@sveltejs/adapter-static`.

## Updating to a new year

See [`src/lib/fiscal/years/README.md`](src/lib/fiscal/years/README.md).

This project replaces
[gipuzkoan-net-salary-calc](https://github.com/acalvo/gipuzkoan-net-salary-calc),
rewritten from scratch.

PRs are welcome, of course!
