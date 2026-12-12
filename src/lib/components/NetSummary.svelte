<script lang="ts">
  import type { SalaryResult } from '#lib/fiscal/engine.ts';
  import { eur, eurCents, pct } from '#lib/format.ts';

  let { result, payments }: { result: SalaryResult; payments: number } = $props();

  const parts = $derived.by(() => {
    const gross = result.grossAnnual;
    return [
      { label: 'Neto', className: 'net', value: result.netAnnual },
      { label: 'IRPF retenido', className: 'irpf', value: result.withholding.amount },
      { label: 'Seguridad Social', className: 'ss', value: result.socialSecurity.total },
    ].map((p) => ({ ...p, share: gross > 0 ? Math.max(0, p.value / gross) * 100 : 0 }));
  });
</script>

<section class="card hero" aria-label="Resultado">
  <div class="top">
    <div class="main">
      <div class="label">Neto mensual en nómina</div>
      <div class="value num" aria-live="polite">{eurCents(result.netPerPayment)}</div>
      <div class="hint">en {payments} pagas</div>
    </div>
    <dl class="side">
      <div>
        <dt>Neto anual</dt>
        <dd class="num">{eur(result.netAnnual)}</dd>
      </div>
      <div>
        <dt>Retención IRPF{result.withholding.isManual ? ' (manual)' : ''}</dt>
        <dd class="num">{pct(result.withholding.percent)}</dd>
      </div>
    </dl>
  </div>

  {#if result.grossAnnual > 0}
    <div class="bar" aria-hidden="true">
      {#each parts as p (p.label)}
        <span class={p.className} style:width="{p.share}%"></span>
      {/each}
    </div>
    <ul class="legend">
      {#each parts as p (p.label)}
        <li><span class="swatch {p.className}"></span>{p.label} <strong class="num">{eur(p.value)}</strong></li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .hero {
    border-radius: var(--radius);
    padding: 28px;
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    gap: 20px 40px;
    align-items: flex-end;
  }

  .main {
    flex: 1 1 260px;
  }

  .label,
  .hint,
  dt {
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  .value {
    font-size: clamp(2.5rem, 8vw, 3.75rem);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.05;
  }

  .side {
    display: flex;
    gap: 32px;
    margin: 0;
  }

  dd {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .bar {
    display: flex;
    gap: 2px;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 20px;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 0.8125rem;
    color: var(--text-muted);
  }

  .legend li {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .legend strong {
    color: var(--text);
  }

  .swatch {
    width: 10px;
    height: 10px;
    border-radius: 2px;
  }

  .net {
    background: var(--split-net);
  }

  .irpf {
    background: var(--split-irpf);
  }

  .ss {
    background: var(--split-ss);
  }
</style>
