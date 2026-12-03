<script>
  import { save } from '../lib/state.svelte.js';
  import { glossary } from '../lib/glossary.js';
  const keys = Object.keys(glossary).sort((a, b) => glossary[a][0].localeCompare(glossary[b][0]));
  const have = $derived(keys.filter((k) => save.terms.includes(k)).length);
</script>

<h1>Glossary</h1>
<p style="margin-top:14px;color:var(--ink-2)">{have} of {keys.length} terms unlocked. New terms appear as you meet them in the course.</p>
<dl class="gloss">
  {#each keys as k}
    {@const [t, d, pic] = glossary[k]}
    {@const got = save.terms.includes(k)}
    <div class:lockd={!got}>
      <dt>{got ? t : t + ' (locked)'}</dt>
      {#if got}<dd>{d}</dd>{#if pic}<dd class="it">In everyday terms: {pic}</dd>{/if}{/if}
    </div>
  {/each}
</dl>
