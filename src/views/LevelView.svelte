<script>
  import { save, persist, go } from '../lib/state.svelte.js';
  import { allLevels, unlocked, label, track } from '../lib/progress.js';
  import { glossary } from '../lib/glossary.js';
  import kinds from '../levels/index.js';
  import Icon from '../components/Icon.svelte';
  import Stars from '../components/Stars.svelte';
  import Finish from '../components/Finish.svelte';
  let { id } = $props();
  const level = allLevels.find((l) => l.id === id);
  const ok = level && unlocked(level);
  if (!ok) go('course');
  const st = level?.stage, Comp = level && kinds[level.kind];
  let result = $state.raw(null);
  function complete(stars) {
    if (result) return;
    const first = !save.done[id];
    if (first) save.xp += level.xp;
    save.done[id] = { stars: Math.max(stars, first ? 0 : save.done[id].stars) };
    const fresh = (level.terms || []).filter((t) => !save.terms.includes(t));
    save.terms.push(...fresh); persist();
    const list = track(level);
    result = { stars, first, fresh, next: list[list.indexOf(level) + 1] };
  }
</script>

{#if ok}
  <a class="crumb" href="#course"><Icon name="back" size={16} />{st.extra ? st.title : 'Stage ' + label(level).split('.')[0] + ': ' + st.title}</a>
  <h2>{label(level)} {level.title}</h2>
  <div class="brief">{@html level.brief}</div>
  <Comp {level} oncomplete={complete} />
  {#if result}
    <Finish title={st.extra ? 'Fault fixed' : level.project ? 'Project complete' : 'Level complete'}>
      <div class="row"><Stars n={result.stars} /><span>{result.first ? '+' + level.xp + ' XP' : 'Replayed, best score kept'}</span></div>
      {#if result.fresh.length}<p>Added to your glossary: {result.fresh.map((t) => glossary[t][0]).join(', ')}.</p>{/if}
      {#if level.takeaway}<p>{level.takeaway}</p>{/if}
      <div class="row">
        {#if result.next}<a class="btn primary" href="#level-{result.next.id}">Next: {result.next.title}<Icon name="arrow" /></a>
        {:else}<a class="btn primary" href="#certificates">See the certificates<Icon name="arrow" /></a>{/if}
        <a class="btn" href="#course">Back to the course</a>
      </div>
    </Finish>
  {/if}
{/if}
