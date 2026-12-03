<script>
  let { oncomplete } = $props();
  const INK = '#191e23', INK2 = '#4b4f48', BAD = '#b3311c', COLS = ['#1c7a59', '#c27a00', '#1d5fc0', INK];
  const lo = 520, hi = 560, tv = [[526, 534], [542, 550]], other = 538.2;
  let f = $state([521, 521.2, 521.4, 521.6]), problems = $state.raw(null), done = $state(false), misses = 0, cv;
  const X = (m) => 30 + ((m - lo) / (hi - lo)) * 900;
  function findProblems() {
    const p = [];
    f.forEach((x, i) => {
      if (tv.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) p.push('Mic ' + (i + 1) + ' is inside or right at the edge of a TV channel. It will be swamped.');
      if (Math.abs(x - other) < 0.5) p.push('Mic ' + (i + 1) + ' is within 0.5 MHz of the neighbouring venue’s mic.');
      for (let j = i + 1; j < 4; j++) if (Math.abs(x - f[j]) < 0.5) p.push('Mics ' + (i + 1) + ' and ' + (j + 1) + ' are only ' + Math.abs(x - f[j]).toFixed(1) + ' MHz apart. They need at least 0.5 MHz.');
    });
    return p;
  }
  $effect(() => {
    if (!cv) return; const c = cv.getContext('2d'); c.clearRect(0, 0, 960, 210); c.font = '500 13px Barlow, sans-serif';
    for (const [a, b] of tv) { c.fillStyle = '#f6ddd4'; c.fillRect(X(a), 30, X(b) - X(a), 130); c.strokeStyle = BAD; c.lineWidth = 1; c.strokeRect(X(a), 30, X(b) - X(a), 130); c.fillStyle = BAD; c.fillText('TV transmitter', X(a) + 8, 50); }
    c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(30, 160); c.lineTo(930, 160); c.stroke(); c.fillStyle = INK2;
    for (let m = lo; m <= hi; m += 5) { c.font = '500 13px Barlow, sans-serif'; c.fillText(m + ' MHz', X(m) - 24, 182); c.beginPath(); c.moveTo(X(m), 160); c.lineTo(X(m), 166); c.stroke(); }
    const carrier = (m, col, label) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(X(m), 160); c.lineTo(X(m), 78); c.stroke(); c.font = '700 14px Barlow, sans-serif'; c.fillText(label, X(m) - (5 * label.length) / 2, 70); };
    carrier(other, INK2, 'Neighbour'); f.forEach((x, i) => carrier(x, COLS[i], String(i + 1)));
  });
  function check() {
    const p = findProblems(); problems = p;
    if (!p.length) { done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
    misses++;
  }
</script>

<div class="panel">
  <canvas class="cv" width="960" height="210" bind:this={cv} aria-label="Radio spectrum from 520 to 560 megahertz"></canvas>
  {#each f as x, i}
    <div class="ctl"><label for={'rf' + i}>Wireless mic {i + 1}</label><input type="range" id={'rf' + i} min={lo} max={hi} step="0.1" bind:value={f[i]} /><output>{x.toFixed(1)} MHz</output></div>
  {/each}
  <p style="margin-top:18px"><button class="btn primary" type="button" disabled={done} onclick={check}>Check my frequency plan</button></p>
  <div aria-live="polite">
    {#if problems && !problems.length}<div class="note ok"><p><b>Clean plan.</b> Four microphones in clear spectrum, spaced apart, away from the TV transmitters and the neighbour.</p></div>
    {:else if problems}<div class="note bad"><ul>{#each problems.slice(0, 5) as t}<li>{t}</li>{/each}</ul></div>{/if}
  </div>
</div>
