<script>
  let { oncomplete } = $props();
  const order = [
    ['Microphone', 'Turns sound into a tiny electrical signal.', 'mic'],
    ['Mixer', 'Boosts each mic to line level, blends them, and sets the overall volume.', ''],
    ['Equaliser', 'Shapes the tone of the whole system to suit the room.', ''],
    ['Crossover', 'Splits the signal into bass for the subs and everything else for the tops.', ''],
    ['Power amp', 'Turns line level into speaker level.', 'spk'],
    ['Speaker', 'Turns electrical power back into moving air.', ''],
  ];
  const shuffled = order.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 6) - ((b * 7 + 3) % 6));
  let at = $state(0), fb = $state(null), shake = $state(-1), misses = 0;
  function pick(i) {
    if (i !== at) { misses++; shake = -1; requestAnimationFrame(() => (shake = i)); fb = { ok: false, head: 'Not yet. ', text: at === 0 ? 'Start where the sound starts.' : 'Think about what the ' + order[at - 1][0].toLowerCase() + ' hands on, and what needs to happen to it next.' }; return; }
    fb = { ok: true, head: order[i][0] + '. ', text: order[i][1] }; at++;
    if (at === order.length) oncomplete(misses === 0 ? 3 : misses <= 2 ? 2 : 1);
  }
</script>

<div class="panel">
  <h3>Click the boxes in the order the signal passes through them</h3>
  <div class="tiles">
    {#each shuffled as i}<button class="btn" class:shake={shake === i} type="button" disabled={i < at} onclick={() => pick(i)}>{order[i][0]}</button>{/each}
  </div>
  <div class="chain" aria-live="polite">
    {#if at === 0}<span class="empty">Your chain appears here.</span>{/if}
    {#each order.slice(0, at) as o, i}{#if i}<span class="wire {order[i - 1][2]}"></span>{/if}<span class="link">{o[0]}</span>{/each}
  </div>
  <div aria-live="polite">{#if fb}<div class="note {fb.ok ? 'ok' : 'bad'}"><p><b>{fb.head}</b>{fb.text}</p></div>{/if}</div>
</div>
