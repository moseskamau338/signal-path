<script>
  /* A run of multiple-choice questions. In a level, wrong answers come back at the end.
     In an exam (onexam set), each question is asked once and the score is reported. */
  import Icon from './Icon.svelte';
  import { shuffle } from '../lib/progress.js';
  let { items, oncomplete, onexam } = $props();
  const total = items.length, uses = new Map();
  for (const it of items) uses.set(it.options, (uses.get(it.options) || 0) + 1);
  let queue = $state.raw(items.slice()), cleared = $state(0), misses = $state(0), picked = $state(-1), order = $state.raw([]), gone = $state(false), shownAt = $state(0);
  const it = $derived(queue[0]);
  const ans = $derived(it ? order.indexOf(it.answer) : -1);
  function deal() { const o = queue[0].options.map((_, i) => i); order = uses.get(queue[0].options) === 1 && o.length > 2 ? shuffle(o) : o; picked = -1; shownAt = cleared; }
  deal();
  function pick(i) {
    if (picked >= 0) return; picked = i;
    if (i === ans) cleared++; else { misses++; if (onexam) cleared++; }
  }
  function next() {
    const wrong = picked !== ans, cur = queue[0];
    queue = wrong && !onexam ? [...queue.slice(1), cur] : queue.slice(1);
    if (queue.length) return deal();
    gone = true;
    if (onexam) onexam(total - misses, total); else oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1);
  }
  const focus = (node) => node.focus();
</script>

{#if !gone && it}
  <div class="panel">
    <div class="q-count">Question {shownAt + 1} of {total}</div>
    <div class="q-bar"><i style="width:{(shownAt / total) * 100}%"></i></div>
    <h3>{it.prompt}</h3>
    {#if it.art}<div class="q-art">{@html it.art()}</div>{/if}
    {#if it.sound}<p style="margin-top:14px"><button class="btn small" type="button" onclick={it.sound}><Icon name="play" size={16} />Play the sound</button></p>{/if}
    <div class="opts">
      {#each order as oi, i (it.prompt + oi)}
        <button class="opt" class:right={picked >= 0 && i === ans} class:wrong={picked === i && i !== ans} type="button" disabled={picked >= 0} onclick={() => pick(i)}>{it.options[oi]}</button>
      {/each}
    </div>
    <div aria-live="polite">
      {#if picked >= 0}
        <div class="note {picked === ans ? 'ok' : 'bad'}">
          <p><b>{picked === ans ? 'Correct. ' : 'Not quite. '}</b>{it.why}{picked === ans || onexam ? '' : ' This one will come back at the end.'}</p>
        </div>
        <p style="margin-top:16px"><button class="btn primary" type="button" onclick={next} use:focus>{queue.length > 1 || (picked !== ans && !onexam) ? 'Next' : 'Finish'}<Icon name="arrow" /></button></p>
      {/if}
    </div>
  </div>
{/if}
