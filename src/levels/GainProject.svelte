<script>
  import { stopListening } from '../lib/listen.js';
  import Strip from '../components/Strip.svelte';
  let { oncomplete } = $props();
  const chans = [['Channel 1: quiet reader', 'A soft voice, far from the mic. Very weak signal.', -52], ['Channel 2: loud singer', 'A powerful voice, close to the mic.', -30], ['Channel 3: laptop', 'Already at line level. It needs almost no gain.', -8]];
  let levels = $state([0, 0, 0]), bad = $state.raw(null), done = $state(false), misses = 0;
  function check() {
    const b = levels.map((L, i) => [i + 1, L]).filter(([, L]) => L < -18 || L > -6);
    bad = b;
    if (!b.length) { stopListening(); done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
    misses++;
  }
</script>

<div class="panel">
  <div class="strips">{#each chans as [label, note, src], i}<Strip {label} {note} {src} id={'p' + i} bind:level={levels[i]} />{/each}</div>
  <p class="scale">Meter guide: green is healthy, amber is getting close, red is clipping. Aim for peaks between −18 and −6 dB.</p>
  <p style="margin-top:18px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check my gains</button></p>
  <div aria-live="polite">
    {#if bad && !bad.length}
      <div class="note ok"><p><b>All three are clean.</b> Notice the gains are completely different, yet every channel now arrives at the same healthy level.</p></div>
    {:else if bad}
      <div class="note bad"><ul>{#each bad as [n, L]}<li>Channel {n}{L > -6 ? (L > 0 ? ' is clipping. Turn its gain down.' : ' is too hot. Leave some headroom for loud moments.') : ' is too low. Bring its gain up.'}</li>{/each}</ul></div>
    {/if}
  </div>
</div>
