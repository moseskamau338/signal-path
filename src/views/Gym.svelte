<script>
  /* Ear-training gym: three repeatable drills with personal bests. */
  import { onDestroy } from 'svelte';
  import { save, persist, remount } from '../lib/state.svelte.js';
  import { fmtHz } from '../lib/progress.js';
  import * as audio from '../lib/audio.js';
  import Icon from '../components/Icon.svelte';
  import Finish from '../components/Finish.svelte';
  let { id } = $props();
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const B7 = [125, 250, 500, 1000, 2000, 4000, 8000], B4 = [125, 500, 2000, 8000];
  let live = null; const stopLive = () => { if (live) { clearTimeout(live.t); live.stop(); live = null; } };
  const DRILLS = {
    freq: { title: 'Name that frequency', rounds: 10, blurb: 'A tone plays. Name its band. This is the skill behind finding feedback fast.',
      make() { const i = Math.floor(Math.random() * 7); return { play: () => audio.beep(B7[i], 1), options: B7.map(fmtHz), answer: i, reveal: 'It was ' + fmtHz(B7[i]) + '.' }; } },
    level: { title: 'Louder, quieter or the same?', rounds: 10, blurb: 'Two tones play one after the other. Judge the second against the first. A 3 dB step is subtle.',
      make() { const d = pick([-6, -3, 0, 3, 6]); return { play: () => { audio.beep(600, 0.6, -22); setTimeout(() => audio.beep(600, 0.6, -22 + d), 950); }, options: ['The second tone is quieter', 'They are the same', 'The second tone is louder'], answer: d < 0 ? 0 : d === 0 ? 1 : 2, reveal: d ? 'The second tone was ' + (d > 0 ? '+' : '') + d + ' dB.' : 'Both tones were the same level.' }; } },
    boost: { title: 'Which band is boosted?', rounds: 8, blurb: 'Music plays with one band pushed up by 12 dB. Say which. This is how you learn to hear what an EQ knob will do before you touch it.',
      make() { const i = Math.floor(Math.random() * 4); return { play: () => { stopLive(); if (!audio.ready()) return; const lp = audio.loop(true, true, audio.chain([audio.filter('peaking', B4[i], 13, 1.1), audio.gainNode(-12)]), true); live = { stop: lp.stop, t: setTimeout(stopLive, 4500) }; }, options: B4.map(fmtHz), answer: i, reveal: 'The boost was at ' + fmtHz(B4[i]) + '.' }; } },
  };
  const d = DRILLS[id];
  let n = $state(0), score = $state(0), picked = $state(-1), r = $state.raw(d ? d.make() : null), ended = $state.raw(null);
  function choose(i) { if (picked >= 0) return; stopLive(); picked = i; if (i === r.answer) score++; }
  function next() {
    if (n + 1 < d.rounds) { n++; picked = -1; r = d.make(); return; }
    const prev = save.gym[id]; save.gym[id] = Math.max(score, prev ?? 0); persist();
    ended = { best: save.gym[id], isBest: prev == null || score > prev };
  }
  const focus = (node) => node.focus();
  onDestroy(stopLive);
</script>

{#if !d}
  <h1>Ear-training gym</h1>
  <p style="margin:14px 0 8px;font-size:1.1rem;color:var(--ink-2)">Short drills to repeat as often as you like. Five minutes a day does more than an hour once a month. Headphones help.</p>
  <dl class="gloss">
    {#each Object.entries(DRILLS) as [k, dr]}
      <div>
        <dt>{dr.title}</dt><dd>{dr.blurb}</dd>
        <dd class="row" style="margin-top:12px"><a class="btn primary" href="#gym-{k}"><Icon name="play" />Start</a><span style="color:var(--ink-2)">{save.gym[k] != null ? 'Best: ' + save.gym[k] + ' of ' + dr.rounds : 'Not tried yet'}</span></dd>
      </div>
    {/each}
  </dl>
{:else}
  <a class="crumb" href="#gym"><Icon name="back" size={16} />Ear-training gym</a>
  <h2>{d.title}</h2>
  <p class="brief">{d.blurb}</p>
  {#if !ended}
    <div class="panel">
      <div class="q-count">Round {n + 1} of {d.rounds} · Score {score}</div>
      <div class="q-bar"><i style="width:{(n / d.rounds) * 100}%"></i></div>
      <p><button class="btn" type="button" onclick={r.play}><Icon name="ear" />Play</button></p>
      <div class="opts">
        {#each r.options as o, i (n + '-' + i)}<button class="opt" class:right={picked >= 0 && i === r.answer} class:wrong={picked === i && i !== r.answer} type="button" disabled={picked >= 0} onclick={() => choose(i)}>{o}</button>{/each}
      </div>
      <div aria-live="polite">
        {#if picked >= 0}
          <div class="note {picked === r.answer ? 'ok' : 'bad'}"><p><b>{picked === r.answer ? 'Correct. ' : 'Not this time. '}</b>{r.reveal}</p></div>
          <p style="margin-top:16px"><button class="btn primary" type="button" onclick={next} use:focus>{n + 1 < d.rounds ? 'Next' : 'See my score'}<Icon name="arrow" /></button></p>
        {/if}
      </div>
    </div>
  {:else}
    <Finish title="{score} of {d.rounds}">
      <p>{ended.isBest ? 'A new personal best.' : 'Your best is ' + ended.best + ' of ' + d.rounds + '.'}</p>
      <div class="row"><button class="btn primary" type="button" onclick={remount}>Go again</button><a class="btn" href="#gym">Back to the gym</a></div>
    </Finish>
  {/if}
{/if}
