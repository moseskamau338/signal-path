<script>
  /* One mixer channel for the gain lessons: a GAIN control, a meter, and a Listen button. */
  import * as audio from '../lib/audio.js';
  import Meter from './Meter.svelte';
  import Listen from './Listen.svelte';
  let { label, note, src, id, level = $bindable(), onchange } = $props();
  let gain = $state(10), live = $state.raw(null);
  $effect(() => { level = src + gain; });
  function input() { const L = src + gain; if (live) live.set(0, L); onchange?.(L, !!live); }
</script>

<div class="strip">
  <h3>{label}</h3>
  <p style="color:var(--ink-2);margin:4px 0 0">{note}</p>
  <div class="ctl"><label for={id}>GAIN</label><input type="range" {id} min="0" max="60" value={gain} oninput={(e) => { gain = +e.currentTarget.value; input(); }} /><output>{gain} dB</output></div>
  <Meter level={src + gain} />
  <p style="margin:12px 0 0"><Listen label="Listen" start={() => audio.preamp(src + gain)} bind:live onstart={() => onchange?.(src + gain, true)} /></p>
</div>
