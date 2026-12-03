<script>
  import { fmtHz } from '../lib/progress.js';
  import Geq from '../components/Geq.svelte';
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', MIC = '#1c7a59', BAD = '#b3311c';
  const bands = [125, 250, 500, 1000, 2000, 4000, 8000], room = [7, 2, -1, 5, -4, 0, 6].sort(() => Math.random() - 0.5);
  let values = $state(bands.map(() => 0)), off = $state.raw(null), done = $state(false), misses = 0, cv;
  $effect(() => {
    if (!cv) return; const c = cv.getContext('2d'), X = (i) => 80 + i * 133, Y = (db) => 120 - db * 9; c.clearRect(0, 0, 960, 240);
    c.fillStyle = '#dcebe0'; c.fillRect(40, Y(2), 880, Y(-2) - Y(2)); c.strokeStyle = RULE; c.lineWidth = 1; c.font = '500 13px Barlow, sans-serif'; c.fillStyle = INK2;
    bands.forEach((b, i) => { c.beginPath(); c.moveTo(X(i), 14); c.lineTo(X(i), 214); c.stroke(); c.fillText(fmtHz(b), X(i) - 20, 232); });
    c.fillText('Target: inside the green band', 46, 208);
    const pts = bands.map((_, i) => [X(i), Y(room[i] + values[i])]);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(40, pts[0][1]);
    pts.forEach(([x, y], i) => { if (!i) return c.lineTo(x, y); const [px, py] = pts[i - 1]; c.bezierCurveTo(px + 60, py, x - 60, y, x, y); }); c.lineTo(920, pts[6][1]); c.stroke();
    pts.forEach(([x, y], i) => { c.fillStyle = Math.abs(room[i] + values[i]) <= 2 ? MIC : BAD; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
  });
  function check() {
    const o = bands.filter((_, i) => Math.abs(room[i] + values[i]) > 2); off = o;
    if (!o.length) { done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
    misses++;
  }
</script>

<div class="panel">
  <canvas class="cv" width="960" height="240" bind:this={cv} aria-label="Measured frequency response of the system"></canvas>
  <Geq {bands} bind:values />
  <p style="margin-top:18px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check the response</button></p>
  <div aria-live="polite">
    {#if off && !off.length}<div class="note ok"><p><b>Flat within 2 dB.</b> The system now reproduces what the mixer sends it, without the room’s colour on top.</p></div>
    {:else if off}<div class="note bad"><p><b>Not flat yet.</b> Still outside the target at {off.map(fmtHz).join(', ')}. Move each of those sliders the opposite way to the bump.</p></div>{/if}
  </div>
</div>
