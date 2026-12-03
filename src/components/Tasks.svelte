<script>
  import Icon from './Icon.svelte';
  let { tasks } = $props();
</script>

<ul class="tasks" aria-label="Tasks">
  {#each tasks.labels as t, i}
    <li class:ok={tasks.done[i]}><span class="box"><Icon name="check" size={16} /></span><span>{@html t}</span></li>
  {/each}
</ul>
