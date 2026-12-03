<script>
  /* A play/stop toggle. Starting one stops any other that is playing. `live` is the running audio handle, or null. */
  import { onDestroy } from 'svelte';
  import Icon from './Icon.svelte';
  import { toggleListening, stopListening } from '../lib/listen.js';
  let { label, start, live = $bindable(null), onstart } = $props();
  let on = $state(false);
  const me = { off() { on = false; live = null; } };
  function click() { live = toggleListening(me, start); on = !!live; if (on) onstart?.(); }
  onDestroy(() => { if (on) stopListening(); });
</script>

<button class="btn" type="button" aria-pressed={on} onclick={click}><Icon name={on ? 'stop' : 'play'} />{label}</button>
