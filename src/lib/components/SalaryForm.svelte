<script lang="ts">
  let {
    gross = $bindable(),
    payments = $bindable(),
    descendants = $bindable(),
    autoWithholding = $bindable(),
    manualWithholding = $bindable(),
    tablePercent,
  }: {
    gross: number | null;
    payments: 12 | 14;
    descendants: number;
    autoWithholding: boolean;
    manualWithholding: number | null;
    tablePercent: number;
  } = $props();

  const MAX_DESCENDANTS = 9;

  function toggleAuto(event: Event) {
    autoWithholding = (event.currentTarget as HTMLInputElement).checked;
    // Start the manual value from the table one, as the original calculator did
    if (!autoWithholding) manualWithholding = tablePercent;
  }
</script>

<section class="card form" aria-label="Tus datos">
  <label class="field gross">
    <span>Sueldo bruto anual (€)</span>
    <input class="num" type="number" inputmode="numeric" min="0" step="1000" bind:value={gross} />
  </label>

  <fieldset class="field payments">
    <legend>Pagas</legend>
    <div class="segmented">
      {#each [12, 14] as const as n (n)}
        <label class:selected={payments === n}>
          <input type="radio" name="payments" value={n} bind:group={payments} />
          {#if payments === n}
            <svg class="tick" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path d="M3 8.5l3.2 3.2L13 5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          {/if}
          {n} pagas
        </label>
      {/each}
    </div>
  </fieldset>

  <div class="field">
    <span id="descendants-label">Hijos a cargo</span>
    <div class="stepper" role="group" aria-labelledby="descendants-label">
      <button type="button" aria-label="Uno menos" disabled={descendants <= 0} onclick={() => descendants--}>−</button>
      <output class="num" aria-live="polite">{descendants}</output>
      <button type="button" aria-label="Uno más" disabled={descendants >= MAX_DESCENDANTS} onclick={() => descendants++}>+</button>
    </div>
  </div>

  <div class="field">
    <label for="withholding">Retención IRPF (%)</label>
    {#if autoWithholding}
      <input id="withholding" class="num" type="number" value={tablePercent} disabled />
    {:else}
      <input id="withholding" class="num" type="number" min="0" max="100" step="1" bind:value={manualWithholding} />
    {/if}
    <label class="check">
      <input type="checkbox" checked={autoWithholding} onchange={toggleAuto} />
      Según tablas de retención
    </label>
  </div>
</section>

<style>
  .form {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 24px;
    align-items: flex-start;
    padding: 20px 24px;
  }

  .field {
    flex: 1 1 150px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 0.875rem;
    font-weight: 500;
    margin: 0;
    padding: 0;
    border: 0;
    min-width: 0;
  }

  .gross,
  .payments {
    flex: 2 1 200px;
  }

  legend {
    padding: 0;
    margin-bottom: 6px;
  }

  .segmented {
    display: flex;
  }

  .segmented label {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 46px;
    border: 1px solid var(--border-strong);
    background: var(--surface);
    font-weight: 400;
    font-size: 1rem;
    cursor: pointer;
  }

  .segmented label:first-child {
    border-radius: 8px 0 0 8px;
  }

  .segmented label:last-child {
    border-radius: 0 8px 8px 0;
    border-left: 0;
  }

  .segmented label.selected {
    background: var(--primary);
    border-color: var(--primary);
    color: var(--primary-text);
  }

  .segmented label:focus-within {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  .tick {
    flex: none;
    color: var(--tick);
  }

  .segmented input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .stepper {
    display: flex;
    align-items: center;
    border: 1px solid var(--border-strong);
    border-radius: 8px;
    overflow: hidden;
    background: var(--surface);
  }

  .stepper button {
    width: 46px;
    min-height: 46px;
    border: 0;
    background: var(--surface-muted);
    color: var(--text);
    font-size: 1.25rem;
  }

  .stepper button:disabled {
    color: var(--text-subtle);
    cursor: default;
  }

  .stepper output {
    flex: 1;
    text-align: center;
    font-size: 1.125rem;
    font-weight: 400;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 24px;
    font-size: 0.8125rem;
    font-weight: 400;
    color: var(--text-muted);
    cursor: pointer;
  }

  .check input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--primary);
  }
</style>
