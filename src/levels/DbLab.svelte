<script>
  import * as audio from '../lib/audio.js';
  import Icon from '../components/Icon.svelte';
  let { oncomplete } = $props();
  const qs = [
    ['You swap a 500 W amp for a 1,000 W amp. Set the slider to how much louder the system can now go.', 3, 'Doubling the power only buys +3 dB. That is a small, just-noticeable step.'],
    ['The speakers now get four times the power they had. Set the change.', 6, 'Two doublings: +3 dB and +3 dB again makes +6 dB.'],
    ['The pastor wants it to sound twice as loud at the back. Set the change that needs.', 10, '“Twice as loud” to the ear is about +10 dB, which takes ten times the amplifier power. This is why you cannot fix a weak system by turning it up.'],
    ['Someone asks you to make it sound half as loud. Set the change.', -10, 'Half as loud is about −10 dB, a tenth of the power.'],
  ];
  let db = $state(0), step = $state(0), misses = 0, fb = $state(null), done = $state(false);
  const fx = (n) => '×' + (n >= 10 ? Math.round(n) : n.toFixed(n < 1 ? 2 : 1));
  function lock() {
    const [, ans, why] = qs[step];
    if (db === ans) { fb = { ok: true, head: 'Correct. ', text: why }; if (step + 1 >= qs.length) { done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); } step++; }
    else { misses++; fb = { ok: false, head: db < ans ? 'Too low. ' : 'Too high. ', text: 'Watch the three readouts as you move the slider, then lock in again.' }; }
  }
</script>

<div class="panel">
  <div class="ctl"><label for="dbs">Change in level</label><input type="range" id="dbs" min="-20" max="20" bind:value={db} /><output>{db > 0 ? '+' : ''}{db} dB</output></div>
  <div class="readout">
    <div><b>{fx(Math.pow(10, db / 10))}</b><span>amplifier power</span></div>
    <div><b>{fx(Math.pow(10, db / 20))}</b><span>signal voltage</span></div>
    <div><b>{fx(Math.pow(2, db / 10))}</b><span>how loud it sounds</span></div>
  </div>
  <div class="row">
    <button class="btn" type="button" onclick={() => audio.beep(500, 0.9, -26)}><Icon name="play" />Hear the starting level</button>
    <button class="btn" type="button" onclick={() => audio.beep(500, 0.9, -26 + db)}><Icon name="play" />Hear it with the change</button>
  </div>
  <div style="margin-top:26px">
    <h3>Challenge {step + 1} of {qs.length}: {qs[step][0]}</h3>
    <p style="margin-top:14px"><button class="btn primary" type="button" disabled={done} onclick={lock}>Lock in my answer</button></p>
    <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
  </div>
</div>
