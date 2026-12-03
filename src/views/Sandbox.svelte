<script>
  import { save, persist } from '../lib/state.svelte.js';
  import Bench from '../components/Bench.svelte';
  const saved = $state.snapshot(save.sandbox);
  const cfg = {
    sandbox: true, height: 680,
    devices: saved ? saved.devices : [{ id: 'm1', kind: 'mic', x: 40, y: 60 }, { id: 'mx', kind: 'mixer', x: 240, y: 40 }, { id: 'p1', kind: 'ptop', x: 720, y: 60 }],
    cables: saved ? saved.cables : [],
    onChange(st) { save.sandbox = st; persist(); },
  };
</script>

<h1>Sandbox</h1>
<p style="margin:14px 0 24px;font-size:1.1rem;color:var(--ink-2)">An empty stage and a full gear cupboard. Add as many mixers, amps and speakers as you like, wire them any way you want, then power on. The test tells you what works, what is silent, and the load on every amp channel. Your rig is saved in this browser.</p>
<Bench {cfg} />
