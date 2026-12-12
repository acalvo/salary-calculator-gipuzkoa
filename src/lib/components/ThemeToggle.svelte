<script lang="ts">
  import { onMount } from 'svelte';
  import { applyTheme, currentTheme, storedTheme } from '#lib/theme.ts';

  // Only drives aria-checked: the knob's position comes from CSS, so the
  // prerendered page already shows the right side before the script runs
  let dark = $state(false);

  onMount(() => {
    dark = currentTheme() === 'dark';
    const media = matchMedia('(prefers-color-scheme: dark)');
    // While the user hasn't chosen, follow the system if it changes
    const follow = (e: MediaQueryListEvent) => {
      if (!storedTheme()) dark = e.matches;
    };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  });

  function toggle() {
    dark = !dark;
    applyTheme(dark ? 'dark' : 'light');
  }
</script>

<button type="button" class="toggle" role="switch" aria-checked={dark} aria-label="Modo oscuro" title="Cambiar entre modo claro y oscuro" onclick={toggle}>
  <span class="track">
    <span class="knob"></span>
    <svg class="icon sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
    <svg class="icon moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  </span>
</button>

<style>
  .toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    border-radius: 999px;
  }

  .track {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 64px;
    height: 34px;
    padding: 0 8px;
    border-radius: 999px;
    background: var(--toggle-track);
    border: 1px solid var(--border-strong);
  }

  .knob {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--toggle-knob);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
    transition: transform 0.2s ease;
  }

  .icon {
    position: relative;
    width: 16px;
    height: 16px;
    fill: none;
    stroke: var(--toggle-off);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .sun {
    stroke: var(--toggle-on);
  }

  /* Dark mode, chosen or from the system: knob behind the moon */
  :global(:root[data-theme='dark']) .knob {
    transform: translateX(30px);
  }

  :global(:root[data-theme='dark']) .sun {
    stroke: var(--toggle-off);
  }

  :global(:root[data-theme='dark']) .moon {
    stroke: var(--toggle-on);
  }

  @media (prefers-color-scheme: dark) {
    :global(:root:not([data-theme='light'])) .knob {
      transform: translateX(30px);
    }

    :global(:root:not([data-theme='light'])) .sun {
      stroke: var(--toggle-off);
    }

    :global(:root:not([data-theme='light'])) .moon {
      stroke: var(--toggle-on);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .knob {
      transition: none;
    }
  }
</style>
