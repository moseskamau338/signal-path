<script>
  /* A fault-finding mission: a pre-wired rig with hidden faults, a clock, and counts of probes and unplugs. */
  import { onMount } from 'svelte';
  import Bench from '../components/Bench.svelte';
  import { rigs, parseCables } from '../lib/rigs.js';
  let { level, oncomplete } = $props();
  const [rig, changes, par, limit] = level.args, t0 = Date.now();
  let unplugs = $state(0), probes = $state(0), sec = $state(0), stopped = false;
  onMount(() => { const iv = setInterval(() => { if (!stopped) sec = Math.floor((Date.now() - t0) / 1000); }, 1000); return () => clearInterval(iv); });
  const cfg = { ...rigs[rig], hints: null, cables: parseCables(rigs[rig].sol.map((l) => (l in changes ? changes[l] : l))),
    onUnplug(n) { unplugs += n; }, onProbe() { probes++; },
    onTest(r) { if (r.issues.length) return; stopped = true; sec = Math.floor((Date.now() - t0) / 1000); setTimeout(() => oncomplete(unplugs <= par && sec <= limit ? 3 : unplugs <= par + 2 ? 2 : 1), 1800); } };
</script>

<p class="clock" role="timer">Time {Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')} · Probes {probes} · Cables unplugged {unplugs}</p>
<Bench {cfg} />
