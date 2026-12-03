<script>
  /* A wiring project. Stars depend on failed tests and hints used. */
  import Bench from '../components/Bench.svelte';
  import { rigs } from '../lib/rigs.js';
  let { level, oncomplete } = $props();
  let fails = 0, hints = 0;
  const cfg = { ...rigs[level.rig], onHint() { hints++; }, onTest(r) { if (r.issues.length) fails++; else setTimeout(() => oncomplete(fails + hints === 0 ? 3 : fails + hints <= 3 ? 2 : 1), 1800); } };
</script>

<Bench {cfg} />
