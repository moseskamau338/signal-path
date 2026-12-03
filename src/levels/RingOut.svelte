<script>
  import { onDestroy } from 'svelte';
  import * as audio from '../lib/audio.js';
  import { fmtHz } from '../lib/progress.js';
  import Geq from '../components/Geq.svelte';
  let { oncomplete } = $props();
  const bands = [125, 250, 500, 1000, 2000, 4000, 8000];
  let values = $state(bands.map(() => 0)), round = $state(0), ringing = $state(false), fb = $state(null), finished = $state(false);
  let target = null, tone = null, ramp = [], used = [], misses = 0;
  const stop = () => { ramp.forEach(clearTimeout); ramp = []; if (tone) tone.stop(); tone = null; };
  function raise() {
    do { target = Math.floor(Math.random() * bands.length); } while (used.includes(target)); used.push(target);
    values = bands.map(() => 0); ringing = true; tone = audio.tone(bands[target], -40);
    [-34, -28, -23, -19, -16].forEach((db, k) => ramp.push(setTimeout(() => tone && tone.set(bands[target], db), 500 * (k + 1))));
    fb = { cls: '', head: '', text: 'The system is starting to ring. Find the band and pull its slider down to −6 or lower.' };
  }
  function moved(i, val) {
    if (!ringing || val > -6) return;
    if (i !== target) { misses++; fb = { cls: 'bad', head: 'Still ringing. ', text: 'You cut ' + fmtHz(bands[i]) + ', which removed good sound and left the ring. Put that slider back to 0 and listen again: is the ring higher or lower than that?' }; return; }
    stop(); ringing = false; fb = { cls: 'ok', head: 'Ring removed. ', text: 'It was at ' + fmtHz(bands[target]) + '. With that band cut, the mic can go louder before anything rings.' };
    if (round + 1 >= 3) { finished = true; return oncomplete(misses === 0 ? 3 : misses <= 3 ? 2 : 1); }
    round++;
  }
  onDestroy(stop);
</script>

<div class="panel">
  <h3>Ring {round + 1} of 3</h3>
  <p style="margin:14px 0"><button class="btn primary" type="button" disabled={ringing || finished} onclick={raise}>Push the mic level up</button></p>
  <Geq {bands} bind:values oninput={moved} />
  <div aria-live="polite">{#if fb}<div class="note {fb.cls}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
</div>
