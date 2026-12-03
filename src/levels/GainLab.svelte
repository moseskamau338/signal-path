<script>
  import { makeTasks } from '../lib/tasks.svelte.js';
  import { stopListening } from '../lib/listen.js';
  import Tasks from '../components/Tasks.svelte';
  import Strip from '../components/Strip.svelte';
  let { oncomplete } = $props();
  const tasks = makeTasks([
    'Press <b>Listen</b>.',
    'Turn the gain up until the meter goes <b>red</b>. That crunchy sound is clipping.',
    'Turn the gain down until the level is below <b>−30 dB</b>. The system turns it back up later, and the hiss comes up with it.',
    'Settle with the level between <b>−18 and −6 dB</b>: clean and quiet.',
  ], () => { stopListening(); oncomplete(3); });
  function change(L, playing) {
    if (!playing) return; tasks.mark(0);
    if (L > 0) tasks.mark(1); if (L < -30) tasks.mark(2); if (L >= -18 && L <= -6 && tasks.done[1] && tasks.done[2]) tasks.mark(3);
  }
</script>

<div class="panel">
  <Strip label="Channel 1: a speaking voice" note="The microphone delivers this voice 40 dB below the level the mixer wants." src={-40} id="g1" onchange={change} />
  <p class="scale">Meter guide: green is healthy, amber is getting close, red is clipping. Aim for peaks between −18 and −6 dB.</p>
  <Tasks {tasks} />
</div>
