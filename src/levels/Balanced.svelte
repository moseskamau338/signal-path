<script>
  import { onMount } from 'svelte';
  import * as audio from '../lib/audio.js';
  import { makeTasks } from '../lib/tasks.svelte.js';
  import Tasks from '../components/Tasks.svelte';
  import Icon from '../components/Icon.svelte';
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', MIC = '#1c7a59', LINE = '#c27a00', BAD = '#b3311c';
  let bal = $state(false), len = $state(30), wrong = $state([]), right = $state(false), tone = null, hum = null, cv;
  const tasks = makeTasks([
    'Set the cable to <b>30 m or longer</b>, choose <b>Unbalanced</b>, and listen.',
    'Switch to <b>Balanced</b> and listen again with the same length.',
    'Answer the question below.',
  ], () => { stopAll(); oncomplete(3); });
  function stopAll() { if (tone) tone.stop(); if (hum) hum.stop(); tone = hum = null; }
  function listen() {
    stopAll(); tone = audio.tone(440, -20); if (!bal) hum = audio.hum(-52 + len * 0.66);
    setTimeout(stopAll, 2600);
    if (len >= 30) { if (!bal) tasks.mark(0); else if (tasks.done[0]) tasks.mark(1); }
  }
  const options = ['A jack plug with one ring (TS)', 'An XLR, or a jack plug with two rings (TRS)', 'Any cable, if it is thick enough'];
  function answer(i) { if (i === 1) { right = true; tasks.mark(2); } else wrong = [...wrong, i]; }
  onMount(() => {
    const c = cv.getContext('2d'); let raf;
    (function frame(ms) {
      const t = ms / 1000; c.clearRect(0, 0, 960, 330);
      const sig = (x) => Math.sin((x - t * 120) / 26), nz = (x) => (len / 50) * (0.8 * Math.sin((x + t * 40) / 7) + 0.5 * Math.sin((x - t * 90) / 3.1));
      const trace = (y, fn, col, label) => {
        c.strokeStyle = '#cbc3ad'; c.lineWidth = 1; c.beginPath(); c.moveTo(250, y); c.lineTo(940, y); c.stroke();
        c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); for (let x = 250; x <= 940; x += 2) { const yy = y - 30 * fn(x); x === 250 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
        c.fillStyle = INK; c.font = '600 15px Barlow, sans-serif'; c.fillText(label[0], 16, y - 4); c.fillStyle = INK2; c.font = '400 13px Barlow, sans-serif'; c.fillText(label[1], 16, y + 14);
      };
      if (bal) {
        trace(58, (x) => sig(x) + nz(x), MIC, ['Wire 1: signal', 'plus the noise it picked up']);
        trace(165, (x) => -sig(x) + nz(x), LINE, ['Wire 2: signal flipped', 'plus the very same noise']);
        trace(272, sig, INK, ['Arrives: wire 1 minus wire 2', 'noise cancels, signal doubles']);
      } else {
        trace(58, sig, MIC, ['Signal sent', 'clean at the source']);
        trace(165, nz, BAD, ['Noise picked up', 'more cable, more noise']);
        trace(272, (x) => sig(x) + nz(x), INK, ['Arrives', 'signal and noise, stuck together']);
      }
      raf = requestAnimationFrame(frame);
    })(0);
    return () => { cancelAnimationFrame(raf); stopAll(); };
  });
</script>

<div class="panel">
  <canvas class="cv" width="960" height="330" bind:this={cv} aria-label="Signal and noise travelling along a cable"></canvas>
  <div class="row" style="margin-top:16px" role="group" aria-label="Cable type">
    <button class="btn" type="button" aria-pressed={!bal} onclick={() => (bal = false)}>Unbalanced</button>
    <button class="btn" type="button" aria-pressed={bal} onclick={() => (bal = true)}>Balanced</button>
  </div>
  <div class="ctl"><label for="bl">Cable length</label><input type="range" id="bl" min="1" max="50" bind:value={len} /><output>{len} m</output></div>
  <div class="row" style="margin-top:16px"><button class="btn primary" type="button" onclick={listen}><Icon name="play" />Listen to what arrives</button></div>
  <Tasks {tasks} />
  <h3 style="margin-top:26px">A balanced connection needs three contacts. Which connectors have three?</h3>
  <div class="opts">
    {#each options as o, i}<button class="opt" class:right={right && i === 1} class:wrong={wrong.includes(i)} type="button" disabled={wrong.includes(i)} onclick={() => answer(i)}>{o}</button>{/each}
  </div>
</div>
