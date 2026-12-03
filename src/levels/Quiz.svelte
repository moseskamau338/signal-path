<script>
  import Choice from '../components/Choice.svelte';
  let { level, oncomplete } = $props();
</script>

<Choice items={level.items} {oncomplete} />
