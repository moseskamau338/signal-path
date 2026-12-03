<script>
  import { onMount } from 'svelte';
  import * as audio from '../lib/audio.js';
  import { fmtHz } from '../lib/progress.js';
  import { makeTasks } from '../lib/tasks.svelte.js';
  import Tasks from '../components/Tasks.svelte';
  import Icon from '../components/Icon.svelte';
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', SPK = '#1d5fc0';
  const fOf = (v) => 40 * Math.pow(300, v / 1000); // slider 0..1000 -> 40 Hz..12 kHz
  let v = $state(420), db = $state(-14), on = $state(false), tone = null, cv;
  const f = $derived(fOf(v));
  const tasks = makeTasks([
    'Press <b>Play tone</b> and listen.',
    'Go low: bring the frequency under <b>100 Hz</b>.',
    'Go high: take it above <b>6 kHz</b>.',
    'Land on <b>440 Hz</b> (within 20 Hz). Musicians tune to this note.',
    'Turn the loudness down below <b>−30 dB</b>.',
  ], () => { stop(); oncomplete(3); });
  function check() {
    if (tone) tone.set(f, db);
    if (!on) return;
    tasks.mark(0); if (f < 100) tasks.mark(1); if (f > 6000) tasks.mark(2); if (Math.abs(f - 440) <= 20) tasks.mark(3); if (db < -30) tasks.mark(4);
  }
  function stop() { if (tone) tone.stop(); tone = null; on = false; }
  function toggle() { if (on) return stop(); on = true; tone = audio.tone(f, db); check(); }
  onMount(() => {
    const c = cv.getContext('2d'); let raf;
    (function frame(ms) {
      const t = ms / 1000, L = 600 / Math.pow(f / 40, 0.6), a = Math.max(0.06, (db + 42) / 42) * (on ? 1 : 0.25), ph = (x) => 2 * Math.PI * (t * 1.4 - x / L);
      c.clearRect(0, 0, 960, 300);
      const cone = 58 + 8 * a * Math.sin(ph(0));
      c.fillStyle = INK; c.fillRect(12, 66, 16, 48); c.beginPath(); c.moveTo(28, 78); c.lineTo(cone, 34); c.lineTo(cone, 146); c.lineTo(28, 102); c.closePath(); c.fill();
      c.fillStyle = on ? SPK : INK2;
      for (let r = 0; r < 6; r++) for (let i = 0; i < 64; i++) { const x0 = 86 + i * 13.4; c.beginPath(); c.arc(x0 + Math.min(11, L * 0.16) * a * Math.sin(ph(x0)), 40 + r * 20, 2.4, 0, 7); c.fill(); }
      c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); c.moveTo(60, 232); c.lineTo(946, 232); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath();
      for (let x = 60; x <= 946; x += 2) { const y = 232 - 52 * a * Math.sin(ph(x)); x === 60 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      c.fillStyle = INK2; c.font = '500 13px Barlow, sans-serif'; c.fillText('Air particles bunch up and spread out', 86, 172); c.fillText('The same thing drawn as a wave', 86, 292);
      raf = requestAnimationFrame(frame);
    })(0);
    return () => { cancelAnimationFrame(raf); stop(); };
  });
</script>

<div class="panel">
  <canvas class="cv" width="960" height="300" bind:this={cv} aria-label="Animation of a speaker cone pushing air and the resulting wave"></canvas>
  <div class="ctl"><label for="wf">Frequency (pitch)</label><input type="range" id="wf" min="0" max="1000" value={v} oninput={(e) => { v = +e.currentTarget.value; check(); }} /><output>{fmtHz(f)}</output></div>
  <div class="ctl"><label for="wl">Loudness</label><input type="range" id="wl" min="-40" max="0" value={db} oninput={(e) => { db = +e.currentTarget.value; check(); }} /><output>{db} dB</output></div>
  <div class="row" style="margin-top:16px"><button class="btn primary" type="button" onclick={toggle}><Icon name={on ? 'stop' : 'play'} />{on ? 'Stop' : 'Play tone'}</button></div>
  <div class="note"><p>On phone or laptop speakers the lowest notes almost vanish. That is your first lesson about speakers: a small cone cannot move enough air for bass, which is why subwoofers exist.</p></div>
  <Tasks {tasks} />
</div>
