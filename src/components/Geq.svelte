<script>
  /* A graphic equaliser: one vertical slider per band. */
  import { fmtHz } from '../lib/progress.js';
  let { bands, values = $bindable(), range = 12, oninput } = $props();
</script>

<div class="geq" role="group" aria-label="Graphic equaliser">
  {#each bands as f, i}
    <div class="fader">
      <input type="range" class="v" min={-range} max={range} aria-label={fmtHz(f)} value={values[i]} oninput={(e) => { values[i] = +e.currentTarget.value; oninput?.(i, values[i]); }} />
      <output>{values[i] > 0 ? '+' : ''}{values[i]}</output><b>{fmtHz(f)}</b>
    </div>
  {/each}
</div>
