<script>
  /* A level meter in dB below clipping. It flickers a little, like a real one. */
  import { onMount } from 'svelte';
  let { level } = $props();
  let shown = $state(level);
  onMount(() => { const iv = setInterval(() => (shown = level - Math.random() * 5), 130); return () => clearInterval(iv); });
  const cls = $derived(level > 0 ? 'clip' : level > -6 ? 'hot' : level < -18 ? 'low' : '');
</script>

<div class="meter-row">
  <div class="meter" role="img" aria-label="Level meter"><i class={cls} style="width:{Math.max(0, Math.min(1, (shown + 48) / 60)) * 100}%"></i></div>
  <output>{level > 0 ? 'CLIP' : Math.round(level) + ' dB'}</output>
</div>
