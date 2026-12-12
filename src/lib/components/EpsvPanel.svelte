<script lang="ts">
  import type { SalaryResult } from '#lib/fiscal/engine.ts';
  import type { FiscalYear } from '#lib/fiscal/types.ts';
  import { eur, rate } from '#lib/format.ts';
  import BracketBar from './BracketBar.svelte';

  let {
    own = $bindable(),
    result,
    fiscal,
  }: {
    own: number;
    result: SalaryResult;
    fiscal: FiscalYear;
  } = $props();

  const e = $derived(result.epsv);
  const limits = $derived(fiscal.epsv);

  const caption = $derived.by(() => {
    const scale = fiscal.irpf.generalScale;
    if (e.own > 0) {
      const parts = e.slices.map((s) => `${eur(s.amount)} al ${rate(s.rate)}`);
      const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}` : parts[0];
      return `Dejas de tributar: ${list}.`;
    }
    if (e.baseBefore <= 0) return 'Introduce tu sueldo bruto para ver cuánto puedes ahorrar.';
    const max = e.usefulMax;
    if (max <= 0) return 'Tu cuota de IRPF ya es 0 €: aportar a una EPSV no la reduce.';
    // When the cuota runs out before the legal limit, say where saving stops
    const end = max < limits.ownLimit ? ' Más allá, tu cuota de IRPF ya sería 0 €.' : '';
    const i = scale.findLastIndex((b) => b.from < e.baseBefore);
    const room = e.baseBefore - scale[i].from;
    if (i <= 0 || room >= max) return `Cada euro que aportes, hasta ${eur(max)}, ahorra al ${rate(scale[i].rate)}.${end}`;
    return `Cada euro que aportes ahorra al ${rate(scale[i].rate)} en los primeros ${eur(room)}; a partir de ahí y hasta ${eur(max)}, al ${rate(scale[i - 1].rate)}.${end}`;
  });
</script>

<section class="card epsv" aria-labelledby="epsv-title">
  <h2 id="epsv-title">EPSV individual</h2>

  <div class="row">
    <div class="inputs">
      <label class="slider">
        <span class="slider-head"><span>Aportación anual</span><strong class="num">{eur(own)}</strong></span>
        <input type="range" min="0" max={limits.ownLimit} step="100" bind:value={own} style:--fill="{(own / limits.ownLimit) * 100}%" />
        <span class="slider-foot"><span>0 €</span><span>máx. deducible {eur(limits.ownLimit)}</span></span>
      </label>
    </div>

    <div class="figures">
      <div class="figure saving">
        <div class="figure-label">Hacienda te devuelve</div>
        <div class="figure-value num">{eur(e.saving)}</div>
      </div>
      <div class="figure">
        <div class="figure-label">Tipo marginal</div>
        <div class="figure-value num">
          {#if e.marginalRateAfter < e.marginalRateBefore}<span class="from">{rate(e.marginalRateBefore)}&nbsp;→</span>{/if}
          {rate(e.marginalRateAfter)}
        </div>
      </div>
    </div>
  </div>

  <div class="scale">
    <BracketBar scale={fiscal.irpf.generalScale} baseBefore={e.baseBefore} baseAfter={e.baseAfter} year={fiscal.year} />
    <p class="caption" aria-live="polite">{caption}</p>
  </div>
</section>

<style>
  .epsv {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 28px;
  }

  h2 {
    margin: 0;
    font-size: 1.375rem;
    letter-spacing: -0.01em;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 28px 40px;
  }

  .inputs {
    flex: 1 1 280px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  .slider {
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 0.875rem;
    font-weight: 500;
  }

  .slider-head,
  .slider-foot {
    display: flex;
    justify-content: space-between;
  }

  .slider-head strong {
    font-size: 1.125rem;
  }

  .slider-foot {
    font-size: 0.75rem;
    font-weight: 400;
    color: var(--text-subtle);
  }

  /* Custom slider: green filled part, neutral rest, light knob with a green ring */
  input[type='range'] {
    --fill: 0%;
    appearance: none;
    width: 100%;
    height: 32px;
    margin: 0;
    background: transparent;
    cursor: pointer;
  }

  input[type='range']::-webkit-slider-runnable-track {
    height: 6px;
    border-radius: 3px;
    background: linear-gradient(to right, var(--epsv) var(--fill), var(--range-track) var(--fill));
  }

  input[type='range']::-moz-range-track {
    height: 6px;
    border-radius: 3px;
    background: var(--range-track);
  }

  input[type='range']::-moz-range-progress {
    height: 6px;
    border-radius: 3px;
    background: var(--epsv);
  }

  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 24px;
    height: 24px;
    margin-top: -9px;
    border-radius: 50%;
    background: var(--range-thumb);
    border: 3px solid var(--epsv);
    box-shadow: 0 1px 5px var(--range-thumb-shadow);
    transition: transform 0.15s ease;
  }

  input[type='range']::-moz-range-thumb {
    box-sizing: border-box;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--range-thumb);
    border: 3px solid var(--epsv);
    box-shadow: 0 1px 5px var(--range-thumb-shadow);
    transition: transform 0.15s ease;
  }

  input[type='range']:hover::-webkit-slider-thumb,
  input[type='range']:active::-webkit-slider-thumb {
    transform: scale(1.12);
  }

  input[type='range']:hover::-moz-range-thumb,
  input[type='range']:active::-moz-range-thumb {
    transform: scale(1.12);
  }

  /* Focus ring on the knob instead of around the whole control */
  input[type='range']:focus-visible {
    outline: none;
  }

  input[type='range']:focus-visible::-webkit-slider-thumb {
    box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--primary);
  }

  input[type='range']:focus-visible::-moz-range-thumb {
    box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--primary);
  }

  @media (prefers-reduced-motion: reduce) {
    input[type='range']::-webkit-slider-thumb {
      transition: none;
    }

    input[type='range']::-moz-range-thumb {
      transition: none;
    }
  }

  .figures {
    flex: 1 1 300px;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    align-content: start;
  }

  .figure {
    background: var(--surface-muted);
    border-radius: 10px;
    padding: 16px;
  }

  .figure.saving {
    background: var(--epsv-soft);
    color: var(--epsv-strong);
  }

  .figure-label {
    font-size: 0.8125rem;
  }

  .figure-value {
    font-size: 1.875rem;
    font-weight: 700;
  }

  /* The rate before the contribution: smaller and lighter, the new one leads.
     In a narrow tile it moves to its own line above the new rate. */
  .from {
    white-space: nowrap;
    font-size: 1.125rem;
    font-weight: 500;
    color: var(--text-subtle);
  }

  .scale {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .caption {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.5;
  }
</style>
