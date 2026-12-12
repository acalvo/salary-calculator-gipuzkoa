<script lang="ts">
  import type { Bracket } from '#lib/fiscal/types.ts';
  import { bracketIndex } from '#lib/fiscal/engine.ts';
  import { amount, eur, rate, ratePoints } from '#lib/format.ts';

  let {
    scale,
    baseBefore,
    baseAfter,
    year,
  }: { scale: Bracket[]; baseBefore: number; baseAfter: number; year: number } = $props();

  const hasEpsv = $derived(baseAfter < baseBefore);

  /** Visible range: at least 120.000 €, widened so the base sits well inside it. */
  const domain = $derived(Math.min(240000, Math.max(120000, Math.ceil((baseBefore * 1.3) / 10000) * 10000)));
  const at = (v: number) => (Math.min(Math.max(v, 0), domain) / domain) * 100;
  /** Keeps a centred label inside the bar's width. */
  const clampLabel = (v: number) => Math.min(94, Math.max(6, v));

  const current = $derived(bracketIndex(baseBefore, scale));

  /** Number of --tramo-N colours defined in app.css. */
  const RAMP_STEPS = 8;

  const segments = $derived.by(() => {
    const visible = scale.filter((b) => b.from < domain);
    const last = Math.max(1, scale.length - 1);
    return visible.map((b, i) => {
      const to = Math.min(i + 1 < scale.length ? scale[i + 1].from : domain, domain);
      // The colour darkens with the tramo, whatever the number of tramos the year has
      const step = 1 + Math.round((i / last) * (RAMP_STEPS - 1));
      return {
        key: b.from,
        left: at(b.from),
        width: at(to) - at(b.from),
        rate: ratePoints(b.rate),
        tone: `var(--tramo-${step})`,
        ink: `var(--tramo-ink-${step})`,
        current: i === current,
      };
    });
  });

  const ticks = $derived(
    scale
      .slice(1)
      .filter((b) => b.from < domain * 0.97)
      .map((b) => ({ key: b.from, left: at(b.from), full: amount(b.from), short: `${Math.round(b.from / 1000)}k` })),
  );

  const summary = $derived(
    `Escala general de IRPF ${year}. Sin EPSV, tu base es de ${eur(baseBefore)}, en el tramo del ${rate(scale[current].rate)}.` +
      (hasEpsv
        ? ` Con EPSV baja a ${eur(baseAfter)}, en el tramo del ${rate(scale[bracketIndex(baseAfter, scale)].rate)}.`
        : ''),
  );
</script>

<figure class="chart" role="img" aria-label={summary}>
  <div class="marker-label top" style:left="{clampLabel(at(baseBefore))}%">
    <strong>{hasEpsv ? 'Sin EPSV' : 'Tu base'}</strong>
    <span class="num">{eur(baseBefore)}</span>
  </div>

  <div class="bar">
    {#each segments as s (s.key)}
      <div class="segment" class:current={s.current} style:left="{s.left}%" style:width="{s.width}%" style:background={s.tone} style:color={s.ink}>
        {#if s.width >= 5}<span class="num">{s.rate}<span class="unit">&nbsp;%</span></span>{/if}
      </div>
    {/each}
    {#if hasEpsv}
      <div class="slice" style:left="{at(baseAfter)}%" style:width="{at(baseBefore) - at(baseAfter)}%"></div>
    {/if}
  </div>

  <div class="line before" style:left="{at(baseBefore)}%"></div>
  {#if hasEpsv}
    <div class="line after" style:left="{at(baseAfter)}%"></div>
    <div class="marker-label bottom" style:left="{clampLabel(at(baseAfter))}%">
      <strong>Con EPSV</strong>
      <span class="num">{eur(baseAfter)}</span>
    </div>
  {/if}

  <div class="ticks">
    {#each ticks as t (t.key)}
      <span class="num" style:left="{t.left}%"><span class="full">{t.full}</span><span class="short">{t.short}</span></span>
    {/each}
  </div>
</figure>

<style>
  .chart {
    position: relative;
    height: 184px;
    margin: 8px 0 0;
  }

  .bar {
    position: absolute;
    top: 48px;
    left: 0;
    right: 0;
    height: 56px;
    border-radius: 8px;
    overflow: hidden;
  }

  .segment {
    position: absolute;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 2px solid var(--surface);
    font-size: 0.875rem;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
  }

  .segment:last-child {
    border-right: 0;
  }

  .segment.current {
    font-weight: 700;
  }

  .slice {
    position: absolute;
    top: 0;
    bottom: 0;
    background: var(--epsv-slice);
  }

  .line {
    position: absolute;
    width: 3px;
    margin-left: -1px;
  }

  .line.before {
    top: 42px;
    height: 68px;
    background: var(--text);
  }

  .line.after {
    top: 44px;
    height: 90px;
    background: var(--epsv);
  }

  .marker-label {
    position: absolute;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    white-space: nowrap;
    line-height: 1.3;
    font-size: 0.875rem;
  }

  .marker-label strong {
    font-size: 0.8125rem;
  }

  .marker-label.top {
    top: 0;
  }

  .marker-label.bottom {
    top: 136px;
    color: var(--epsv-strong);
  }

  .marker-label.bottom strong {
    color: var(--epsv);
  }

  .ticks {
    position: absolute;
    top: 112px;
    left: 0;
    right: 0;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .ticks > span {
    position: absolute;
    transform: translateX(-50%);
    white-space: nowrap;
  }

  .short {
    display: none;
  }

  @media (max-width: 560px) {
    .segment {
      font-size: 0.75rem;
    }

    .unit {
      display: none;
    }

    .full {
      display: none;
    }

    .short {
      display: inline;
    }
  }
</style>
