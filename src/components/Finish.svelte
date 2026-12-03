<script>
  /* The dark panel shown when a level, drill or exam ends. */
  import { onMount } from 'svelte';
  let { title, children } = $props();
  let el;
  onMount(() => { el.focus({ preventScroll: true }); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
</script>

<section class="finish" tabindex="-1" bind:this={el}>
  <h2>{title}</h2>
  {@render children()}
</section>
