<script>
  /* A certificate exam: questions asked once each, then a wiring practical, against the clock. */
  import { onDestroy } from 'svelte';
  import { save, persist, go, toast, remount } from '../lib/state.svelte.js';
  import { mainStages, shuffle } from '../lib/progress.js';
  import { rigs } from '../lib/rigs.js';
  import { TIERS, QN, PASS, certCode } from '../lib/tiers.js';
  import Icon from '../components/Icon.svelte';
  import Choice from '../components/Choice.svelte';
  import Bench from '../components/Bench.svelte';
  import Finish from '../components/Finish.svelte';
  let { id } = $props();
  const t = TIERS.find((x) => x.id === id), allowed = t && save.done[t.needs];
  if (!allowed) go('certificates');
  let phase = $state('intro'), name = $state(save.name), left = $state(0), right = $state(0), result = $state.raw(null);
  let pool = $state.raw([]), nameEl = $state();
  let end = 0, iv = null, tests = 0;
  function start() {
    if (!name.trim()) { nameEl.focus(); return toast('Enter the name to print on the certificate.'); }
    save.name = name.trim(); persist();
    pool = shuffle(mainStages.slice(0, t.upTo).flatMap((st) => st.levels).filter((l) => l.items).flatMap((l) => l.items)).slice(0, QN);
    end = Date.now() + t.mins * 60000; tick(); iv = setInterval(tick, 1000); phase = 'questions';
  }
  function tick() { left = Math.max(0, Math.round((end - Date.now()) / 1000)); if (!left) finish(false, 'Time ran out.'); }
  function questionsDone(r) { if (result) return; right = r; phase = 'practical'; }
  const cfg = t && { ...rigs[t.rig], hints: null, onTest(res) { tests++; if (!res.issues.length) setTimeout(() => finish(true), 1500); else if (tests >= 2) finish(false, 'The system still had faults after two tests.'); } };
  function finish(practical, why) {
    if (result) return; clearInterval(iv);
    const passed = practical && right >= PASS;
    if (passed) {
      const date = new Date().toISOString().slice(0, 10), first = !save.certs[t.id];
      save.certs[t.id] = { date, score: right, name: save.name, code: 'SP-' + t.id.slice(0, 3).toUpperCase() + '-' + certCode(save.name + '|' + t.id + '|' + date) };
      if (first) save.xp += 200; persist();
    }
    result = { passed, practical, why };
  }
  onDestroy(() => clearInterval(iv));
</script>

{#if allowed}
  <a class="crumb" href="#certificates"><Icon name="back" size={16} />Certificates</a>
  <h2>{t.name} exam</h2>
  {#if phase === 'intro'}
    <div class="panel">
      <p>Part 1 is {QN} questions drawn from {t.covers.toLowerCase()}. Each can be answered once. Part 2 is a wiring task with no hints and two test attempts.</p>
      <p>You have {t.mins} minutes for both parts. To pass you need {PASS} of {QN} and a working system.</p>
      <div class="field"><label for="exn">Name for the certificate</label><input type="text" id="exn" maxlength="40" placeholder="Name for the certificate" bind:value={name} bind:this={nameEl} /></div>
      <button class="btn primary" type="button" onclick={start}><Icon name="play" />Start the exam</button>
    </div>
  {:else}
    <p class="clock" role="timer">Time left {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
    {#if phase === 'questions'}
      <h3 style="margin:6px 0 16px">Part 1: questions</h3>
      <Choice items={pool} onexam={questionsDone} />
    {:else}
      <h3 style="margin:6px 0 10px">Part 2: practical</h3>
      <p class="brief">Wire this system so that every speaker works correctly. You scored {right} of {QN} in part 1.</p>
      <Bench {cfg} />
    {/if}
  {/if}
  {#if result}
    <Finish title={result.passed ? 'Passed: ' + t.name : 'Not passed this time'}>
      <p>Questions: {right} of {QN} (pass mark {PASS}). Practical: {result.practical ? 'working system.' : 'not completed.'}{result.why ? ' ' + result.why : ''}</p>
      {#if !result.passed}<p>{right < PASS ? 'Replay the lessons where you were unsure, then try again. The questions change each time.' : 'Your theory was strong enough. Practise the wiring in the sandbox and try again.'}</p>{/if}
      <div class="row">
        {#if result.passed}<a class="btn primary" href="#cert-{t.id}">View my certificate<Icon name="arrow" /></a>
        {:else}<button class="btn primary" type="button" onclick={remount}>Try again</button><a class="btn" href="#course">Back to the course</a>{/if}
      </div>
    </Finish>
  {/if}
{/if}
