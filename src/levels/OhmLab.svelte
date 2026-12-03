<script>
  let { oncomplete } = $props();
  const r1 = (n) => Math.round(n * 10) / 10;
  let sp = $state([8]), par = $state(true), step = $state(0), fb = $state(null), done = $state(false), misses = 0;
  const total = $derived(par ? 1 / sp.reduce((a, x) => a + 1 / x, 0) : sp.reduce((a, x) => a + x, 0));
  const n = $derived(sp.length), ok = $derived(total >= 3.99), power = $derived(n ? Math.min(1300, 4800 / total) : 0);
  const qs = [
    ['Connect two 8 Ω speakers in parallel. This is what the LINK socket on a speaker does.', () => par && sp.length === 2 && sp.every((x) => x === 8), 'Two 8 Ω speakers in parallel make 4 Ω. The amp works harder and delivers more total power, and it is still within its limit.'],
    ['Make a 16 Ω load using 8 Ω speakers.', () => r1(total) === 16, 'In series the ohms add up. Series wiring is rare in live sound, but you will meet it inside speaker cabinets.'],
    ['Build a load that this amplifier can NOT drive safely.', () => sp.length > 0 && total < 3.99, 'Below its minimum load an amp draws more current than it can supply. It overheats, shuts down, or fails. This is the most common way amplifiers die.'],
    ['Using only 4 Ω speakers, build a load the amp can drive safely.', () => sp.length > 0 && sp.every((x) => x === 4) && total >= 3.99, 'One 4 Ω speaker per channel, or two in series. Two 4 Ω speakers in parallel would be 2 Ω, which is too low.'],
  ];
  function lock() {
    if (qs[step][1]()) { fb = { ok: true, head: 'Correct. ', text: qs[step][2] }; if (step + 1 >= qs.length) { done = true; return oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); } step++; }
    else { misses++; fb = { ok: false, head: 'Not that. ', text: 'Watch the total load as you add speakers and switch between parallel and series.' }; }
  }
  const seriesPath = $derived('M130 70H180' + sp.map((_, i) => (i ? `M${180 + i * 90 - 26} 70H${180 + i * 90}` : '')).join('') + `M${180 + (n - 1) * 90 + 64} 70h20v60H110V100h20`);
</script>

<div class="panel">
  <svg viewBox="0 0 700 140" role="img" aria-label="{n} speakers wired in {par ? 'parallel' : 'series'}" style="width:100%;max-width:700px;height:auto" class="ohm">
    <rect x="10" y="50" width="120" height="70" rx="7" class="box" /><text x="70" y="90" text-anchor="middle" font-size="14" font-weight="600">AMP CHANNEL</text>
    {#if par && n}<path class="w" d="M130 70H{200 + (n - 1) * 90}" /><path class="w" d="M130 100H{224 + (n - 1) * 90}" />{:else if n}<path class="w" d={seriesPath} />{/if}
    {#each sp as o, i}
      {@const x = 180 + i * 90}{@const y = par ? 6 : 43}
      {#if par}<path class="w" d="M{x + 20} 70V30M{x + 44} 100V30" />{/if}
      <rect {x} {y} width="64" height="54" rx="6" class="box" /><circle cx={x + 32} cy={y + 22} r="14" class="cone" /><text x={x + 32} y={y + 49} text-anchor="middle" font-size="12" font-weight="600">{o} Ω</text>
    {/each}
  </svg>
  <div class="row" style="margin-top:12px">
    <button class="btn" type="button" aria-pressed={par} onclick={() => (par = true)}>Parallel</button>
    <button class="btn" type="button" aria-pressed={!par} onclick={() => (par = false)}>Series</button>
    <button class="btn" type="button" onclick={() => { if (sp.length < 5) sp.push(8); }}>+ 8 Ω speaker</button>
    <button class="btn" type="button" onclick={() => { if (sp.length < 5) sp.push(4); }}>+ 4 Ω speaker</button>
    <button class="btn" type="button" onclick={() => sp.pop()}>Remove one</button>
  </div>
  <div class="readout">
    <div><b>{n ? r1(total) + ' Ω' : 'No load'}</b><span>total load on the channel</span></div>
    <div><b>{n && ok ? Math.round(power / 10) * 10 + ' W' : 'n/a'}</b><span>power the amp can deliver</span></div>
    <div><b>{n && ok ? Math.round(power / n / 10) * 10 + ' W' : 'n/a'}</b><span>power per speaker</span></div>
  </div>
  <div class="note {ok ? 'ok' : 'bad'}" aria-live="polite"><p>{ok ? 'Within the amp’s limit (minimum 4 Ω per channel).' : 'Below the 4 Ω minimum. The amp goes into protection: no sound, and possibly damage.'}</p></div>
  <div style="margin-top:24px">
    <h3>Challenge {step + 1} of {qs.length}: {qs[step][0]}</h3>
    <p style="margin-top:14px"><button class="btn primary" type="button" disabled={done} onclick={lock}>Lock in</button></p>
    <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
  </div>
</div>

<style>
  .ohm .box { fill: var(--sheet); stroke: var(--ink); stroke-width: 1.6; }
  .ohm .cone { fill: var(--paper-2); stroke: var(--ink); }
  .ohm .w { fill: none; stroke: var(--spk); stroke-width: 3.5; stroke-linejoin: round; }
  .ohm text { fill: var(--ink); }
</style>
