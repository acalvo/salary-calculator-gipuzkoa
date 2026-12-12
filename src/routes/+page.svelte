<script lang="ts">
  import { onMount } from 'svelte';
  import { replaceState } from '$app/navigation';
  import EpsvPanel from '#lib/components/EpsvPanel.svelte';
  import NetSummary from '#lib/components/NetSummary.svelte';
  import SalaryForm from '#lib/components/SalaryForm.svelte';
  import ThemeToggle from '#lib/components/ThemeToggle.svelte';
  import { calculate } from '#lib/fiscal/engine.ts';
  import { availableYears, defaultYear, getFiscalYear, hasYear, latestYear } from '#lib/fiscal/registry.ts';

  const YEAR_PARAM = 'ejercicio';

  // Prerendered with the year of the build; the browser's date takes over on load
  let year = $state(defaultYear());
  let gross = $state<number | null>(0);
  let payments = $state<12 | 14>(14);
  let descendants = $state(0);
  let autoWithholding = $state(true);
  let manualWithholding = $state<number | null>(null);
  let epsvOwn = $state(0);

  const fiscal = $derived(getFiscalYear(year));
  const result = $derived(
    calculate(
      {
        grossAnnual: gross ?? 0,
        payments,
        descendants,
        withholdingOverride: autoWithholding ? null : (manualWithholding ?? 0),
        epsvOwn,
      },
      fiscal,
    ),
  );

  let mounted = false;

  onMount(() => {
    const requested = Number(new URLSearchParams(location.search).get(YEAR_PARAM));
    year = hasYear(requested) ? requested : defaultYear(new Date());
    mounted = true;
  });

  // ?ejercicio=YYYY lets people share or bookmark a past year
  $effect(() => {
    const selected = year;
    if (!mounted) return;
    const url = new URL(location.href);
    if (selected === defaultYear(new Date())) url.searchParams.delete(YEAR_PARAM);
    else url.searchParams.set(YEAR_PARAM, String(selected));
    if (url.href !== location.href) replaceState(url, {});
  });
</script>

<svelte:head>
  <title>Calculadora de sueldos de Gipuzkoa {year}</title>
  <meta
    name="description"
    content="Del sueldo bruto anual al neto mensual con la fiscalidad de Gipuzkoa, y cuánto IRPF te ahorras aportando a una EPSV."
  />
</svelte:head>

<main>
  <header>
    <h1>Calculadora de sueldos · Gipuzkoa</h1>
    <div class="controls">
      <label class="year">
        <span>Ejercicio</span>
        <select bind:value={year}>
          {#each availableYears as y (y)}
            <option value={y}>{y}</option>
          {/each}
        </select>
      </label>
      <ThemeToggle />
    </div>
  </header>

  {#if year < latestYear}
    <p class="notice">Estás usando las tablas de {year}. Las más recientes son las de {latestYear}.</p>
  {/if}

  <SalaryForm
    bind:gross
    bind:payments
    bind:descendants
    bind:autoWithholding
    bind:manualWithholding
    tablePercent={result.withholding.tablePercent}
  />

  <NetSummary {result} {payments} />

  <EpsvPanel bind:own={epsvOwn} {result} {fiscal} />

  <footer>
    <p>
      Los datos mostrados son una aproximación. Para un cálculo personalizado exacto, usa
      <a href="https://zergabidea.gipuzkoa.eus">Zergabidea</a>.
    </p>
  </footer>
</main>

<style>
  main {
    max-width: 960px;
    margin: 0 auto;
    padding: 40px 20px 64px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.5rem, 4vw, 1.875rem);
    letter-spacing: -0.02em;
  }

  .controls {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .year {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.875rem;
    color: var(--text-muted);
  }

  .year select {
    width: auto;
    font-size: 1rem;
    font-weight: 600;
    min-height: 44px;
    padding: 6px 12px;
    border-radius: 999px;
  }

  .notice {
    margin: 0;
    padding: 12px 16px;
    border-radius: 10px;
    background: var(--surface);
    border: 1px solid var(--border-strong);
    font-size: 0.875rem;
  }

  footer {
    font-size: 0.8125rem;
    color: var(--text-subtle);
    line-height: 1.5;
  }

  footer p {
    margin: 0;
  }
</style>
