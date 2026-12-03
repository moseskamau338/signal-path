<script>
  import { onMount } from 'svelte';
  import * as audio from '../lib/audio.js';
  import Icon from '../components/Icon.svelte';
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', BAD = '#b3311c';
  const newD = () => 14 + Math.floor(Math.random() * 46);
  let round = $state(0), D = $state(newD()), ms = $state(0), fb = $state(null), done = $state(false), misses = 0, cv;
  const ideal = $derived((D / 343) * 1000);
  function check() {
    const err = ms - ideal;
    if (Math.abs(err) <= 4) {
      fb = { ok: true, head: 'Aligned. ', text: D + ' m at 343 m/s is ' + Math.round(ideal) + ' ms. Both arrivals now land together.' };
      if (round + 1 >= 3) { done = true; return oncomplete(misses <= 1 ? 3 : misses <= 4 ? 2 : 1); }
      round++; D = newD(); ms = 0;
    } else { misses++; fb = { ok: false, head: err < 0 ? 'Too little delay. ' : 'Too much delay. ', text: err < 0 ? 'The delay speaker fires before the main sound arrives, so listeners hear it first and then an echo from the stage.' : 'The delay speaker fires after the main sound has already passed.' }; }
  }
  onMount(() => {
    const c = cv.getContext('2d'), vs = 300, k = (343 * 12) / vs; let raf;
    (function frame(t0) {
      const t = (t0 / 1000) % 3.6, tx = 60 + D * 12, td = (ms / 1000) * k; c.clearRect(0, 0, 960, 220);
      c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 170); c.lineTo(960, 170); c.stroke();
      c.fillStyle = INK; c.fillRect(40, 90, 26, 80); c.fillRect(tx - 6, 60, 12, 110); c.fillRect(tx - 14, 60, 28, 30);
      c.font = '600 13px Barlow, sans-serif'; c.fillText('Main speakers', 20, 196); c.fillText('Delay speaker, ' + D + ' m', Math.min(tx - 40, 820), 196);
      const arc = (x, col) => { if (x > 950) return; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x - 70, 110, 70, -0.7, 0.7); c.stroke(); };
      arc(66 + vs * t, INK); if (t >= td) arc(tx + 14 + vs * (t - td), BAD);
      c.fillStyle = INK2; c.font = '400 13px Barlow, sans-serif'; c.fillText('Black: sound from the stage. Red: sound from the delay speaker. Line them up.', 20, 24);
      raf = requestAnimationFrame(frame);
    })(0);
    return () => cancelAnimationFrame(raf);
  });
</script>

<div class="panel">
  <h3>Set-up {round + 1} of 3: the delay speaker is {D} m from the main speakers</h3>
  <canvas class="cv" width="960" height="220" bind:this={cv} aria-label="Sound leaving the main speaker and the delay speaker"></canvas>
  <div class="ctl"><label for="dl">Delay time</label><input type="range" id="dl" min="0" max="200" bind:value={ms} /><output>{ms} ms</output></div>
  <div class="row" style="margin-top:16px">
    <button class="btn" type="button" onclick={() => { audio.click(0); audio.click(Math.abs(ms - ideal), -12); }}><Icon name="ear" />Hear it from the back</button>
    <button class="btn primary" type="button" disabled={done} onclick={check}>Check the alignment</button>
  </div>
  <div class="note"><p>Rule of thumb: about 2.9 ms of delay for every metre between the speakers.</p></div>
  <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
</div>
