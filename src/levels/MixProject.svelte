<script>
  import * as audio from '../lib/audio.js';
  import { stopListening } from '../lib/listen.js';
  import Listen from '../components/Listen.svelte';
  import Meter from '../components/Meter.svelte';
  let { oncomplete } = $props();
  const names = { vox: 'Lead vocal', keys: 'Keys', bass: 'Bass', kick: 'Kick drum' };
  let lv = $state({ kick: 2, bass: 8, keys: 6, vox: -18 }), live = $state.raw(null), problems = $state.raw(null), done = $state(false), misses = 0;
  const sum = $derived(10 * Math.log10(Object.values(lv).reduce((a, d) => a + Math.pow(10, d / 10), 0)) - 9);
  function check() {
    const p = [], others = Math.max(lv.kick, lv.bass, lv.keys);
    if (lv.vox < others + 2) p.push('The lead vocal is buried. It carries the words, so it should sit clearly on top of everything else.');
    else if (lv.vox > others + 12) p.push('The vocal is so far out front that the band has vanished. Bring the instruments up underneath it.');
    if (lv.keys > lv.vox - 2 && lv.vox >= others + 2) p.push('The keys are fighting the vocal. Tuck them a few dB underneath.');
    if (Math.abs(lv.kick - lv.bass) > 6) p.push('Kick and bass work as a pair. One is much louder than the other; bring them within a few dB.');
    if (sum > 0) p.push('The main meter is clipping. Pull all the faders down together rather than pushing the vocal up.'); else if (sum < -24) p.push('The whole mix is very low on the main meter. Bring everything up together.');
    problems = p;
    if (!p.length) { stopListening(); done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
    misses++;
  }
</script>

<div class="panel">
  <p><Listen label="Play the band" start={() => audio.band($state.snapshot(lv))} bind:live /></p>
  <div class="faders">
    {#each ['vox', 'keys', 'bass', 'kick'] as k}
      <div class="fader">
        <input type="range" class="v" aria-label="{names[k]} fader" min="-40" max="10" value={lv[k]} oninput={(e) => { lv[k] = +e.currentTarget.value; live?.set(k, lv[k]); }} />
        <output>{lv[k] > 0 ? '+' : ''}{lv[k]} dB</output><b>{names[k]}</b>
      </div>
    {/each}
  </div>
  <h3 style="margin-top:22px">Main meter</h3>
  <Meter level={sum} />
  <p style="margin-top:18px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check my mix</button></p>
  <div aria-live="polite">
    {#if problems && !problems.length}<div class="note ok"><p><b>That is a mix.</b> Vocal on top, rhythm section balanced, headroom on the main meter.</p></div>
    {:else if problems}<div class="note bad"><ul>{#each problems as t}<li>{t}</li>{/each}</ul></div>{/if}
  </div>
</div>
