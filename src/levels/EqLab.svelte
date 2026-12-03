<script>
  import * as audio from '../lib/audio.js';
  import { stopListening } from '../lib/listen.js';
  import Listen from '../components/Listen.svelte';
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad';
  let low = $state(0), mid = $state(0), high = $state(0), hpf = $state(false), i = $state(0), fb = $state(null), done = $state(false), misses = 0, nodes = null, cv;
  const near = (...v) => v.every((x) => Math.abs(x) <= 5);
  const sc = [
    ['The vocal sounds boomy and muddy, like singing into a barrel.', ['lowshelf', 220, 13], () => low <= -6 && near(mid, high), 'Too much low end. Cutting LOW cleared the mud.', 'Listen to the bottom of the sound. Which knob controls that?'],
    ['The sound is harsh and painful, like a cheap megaphone.', ['peaking', 3000, 13], () => mid <= -6 && near(low, high), 'A peak around 3 kHz, where ears are most sensitive. Cutting MID removed the harshness.', 'The problem is in the middle of the range, not at either end.'],
    ['Everything sounds muffled, as if a blanket is over the speakers.', ['highshelf', 3500, -13], () => high >= 6 && near(low, mid), 'The highs were missing. Boosting HIGH brought the clarity back.', 'What is missing: the bottom, the middle or the top?'],
    ['There is a deep rumble under everything, like a truck idling outside.', ['lowshelf', 75, 17], () => hpf && near(low, mid, high), 'Rumble sits below anything useful. The high-pass filter removes it without thinning the rest.', 'This is below the reach of the LOW knob. One switch is built for exactly this.'],
  ];
  function start() {
    if (!audio.ready()) return { stop() {} };
    const p = sc[i][1]; nodes = { hp: audio.filter('highpass', 15), low: audio.filter('lowshelf', 220, 0), mid: audio.filter('peaking', 3000, 0, 1), high: audio.filter('highshelf', 3500, 0) };
    const entry = audio.chain([audio.filter(p[0], p[1], p[2], 1), nodes.hp, nodes.low, nodes.mid, nodes.high, audio.gainNode(-9)]); apply();
    const lp = audio.loop(true, true, entry, true); return { stop() { lp.stop(); nodes = null; } };
  }
  function apply() { if (!nodes) return; nodes.low.gain.value = low; nodes.mid.gain.value = mid; nodes.high.gain.value = high; nodes.hp.frequency.value = hpf ? 130 : 15; }
  $effect(() => {
    apply(); if (!cv) return;
    const c = cv.getContext('2d'); c.clearRect(0, 0, 960, 200); c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 100); c.lineTo(960, 100); c.stroke();
    c.fillStyle = INK2; c.font = '500 13px Barlow, sans-serif';
    for (const [t, x] of [['100 Hz', 223], ['1 kHz', 543], ['10 kHz', 863]]) { c.fillText(t, x - 18, 192); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 176); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x <= 960; x += 4) {
      const f = Math.pow(10, 1.3 + (x / 960) * 3);
      let g = low / (1 + Math.pow(f / 220, 2)) + mid * Math.exp(-Math.pow(Math.log2(f / 3000), 2) / 1.4) + high / (1 + Math.pow(3500 / f, 2));
      if (hpf) g -= 30 / (1 + Math.pow(f / 90, 3));
      const y = 100 - g * 5; x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.stroke();
  });
  function check() {
    if (sc[i][2]()) {
      stopListening(); fb = { ok: true, head: 'Fixed. ', text: sc[i][3] };
      if (i + 1 >= sc.length) { done = true; return oncomplete(misses === 0 ? 3 : misses <= 3 ? 2 : 1); }
      i++; low = mid = high = 0; hpf = false;
    } else { misses++; fb = { ok: false, head: 'Not fixed yet. ', text: sc[i][4] + ' Change one control, and leave the others near zero.' }; }
  }
  const sign = (v) => (v > 0 ? '+' : '') + v + ' dB';
</script>

<div class="panel">
  <h3>Problem {i + 1} of {sc.length}: {sc[i][0]}</h3>
  <p style="margin:14px 0"><Listen label="Listen to the channel" {start} /></p>
  <canvas class="cv" width="960" height="200" bind:this={cv} aria-label="Your EQ curve"></canvas>
  <div class="row" style="margin-top:16px"><button class="btn" type="button" aria-pressed={hpf} onclick={() => (hpf = !hpf)}>High-pass filter</button></div>
  <div class="ctl"><label for="eqh">HIGH</label><input type="range" id="eqh" min="-15" max="15" bind:value={high} /><output>{sign(high)}</output></div>
  <div class="ctl"><label for="eqm">MID (3 kHz)</label><input type="range" id="eqm" min="-15" max="15" bind:value={mid} /><output>{sign(mid)}</output></div>
  <div class="ctl"><label for="eql">LOW</label><input type="range" id="eql" min="-15" max="15" bind:value={low} /><output>{sign(low)}</output></div>
  <p style="margin-top:18px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check my fix</button></p>
  <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
</div>
