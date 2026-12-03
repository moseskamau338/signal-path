<script>
  import Icon from './Icon.svelte';
  let { n } = $props();
</script>

<span class="stars" role="img" aria-label="{n} of 3 stars">{#each [0, 1, 2] as i}<Icon name="star" size={15} off={i >= n} />{/each}</span>
