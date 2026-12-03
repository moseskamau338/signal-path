<script>
  import * as audio from '../lib/audio.js';
  import { fmtHz } from '../lib/progress.js';
  import Icon from '../components/Icon.svelte';
  let { oncomplete } = $props();
  const rounds = 3, fOf = (v) => 40 * Math.pow(300, v / 1000), pickTarget = () => 150 * Math.pow(20, Math.random());
  let round = $state(0), v = $state(500), fb = $state(null), done = $state(false), misses = 0, target = pickTarget();
  function check() {
    const ratio = fOf(v) / target;
    if (Math.abs(Math.log2(ratio)) < 0.09) {
      fb = { ok: true, head: 'Matched. ', text: 'The mystery tone was ' + fmtHz(target) + '.' };
      if (round + 1 >= rounds) { done = true; return oncomplete(misses <= 2 ? 3 : misses <= 6 ? 2 : 1); }
      round++; target = pickTarget();
    } else { misses++; fb = { ok: false, head: ratio < 1 ? 'Your tone is too low. ' : 'Your tone is too high. ', text: 'Listen to both again and move the slider.' }; }
  }
</script>

<div class="panel">
  <h3>Round {round + 1} of {rounds}: match the mystery tone</h3>
  <div class="row" style="margin:16px 0">
    <button class="btn" type="button" onclick={() => audio.beep(target, 1.1)}><Icon name="ear" />Play mystery tone</button>
    <button class="btn" type="button" onclick={() => audio.beep(fOf(v), 1.1)}><Icon name="play" />Play my tone</button>
  </div>
  <div class="ctl"><label for="tm">My frequency</label><input type="range" id="tm" min="0" max="1000" bind:value={v} /><output>{fmtHz(fOf(v))}</output></div>
  <p style="margin-top:16px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check my match</button></p>
  <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
</div>
