<script>
  import { save, nav, ui, rank } from './lib/state.svelte.js';
  import CourseMap from './views/CourseMap.svelte';
  import LevelView from './views/LevelView.svelte';
  import Sandbox from './views/Sandbox.svelte';
  import Glossary from './views/Glossary.svelte';
  import Settings from './views/Settings.svelte';
  import Gym from './views/Gym.svelte';
  import Certificates from './views/Certificates.svelte';
  import Exam from './views/Exam.svelte';
  import Certificate from './views/Certificate.svelte';

  /* Plain-hash routes: #course, #level-<id>, #sandbox, #gym[-<drill>], #certificates, #exam-<tier>, #cert-<tier>, #glossary, #save. */
  const route = $derived.by(() => {
    const p = nav.hash;
    if (p.startsWith('level-')) return { view: LevelView, id: p.slice(6), tab: 'course' };
    if (p === 'sandbox') return { view: Sandbox, tab: 'sandbox' };
    if (p === 'glossary') return { view: Glossary, tab: 'glossary' };
    if (p === 'save') return { view: Settings, tab: 'save' };
    if (p === 'gym' || p.startsWith('gym-')) return { view: Gym, id: p.slice(4), tab: 'gym' };
    if (p === 'certificates') return { view: Certificates, tab: 'certificates' };
    if (p.startsWith('exam-')) return { view: Exam, id: p.slice(5), tab: 'certificates' };
    if (p.startsWith('cert-')) return { view: Certificate, id: p.slice(5), tab: 'certificates' };
    return { view: CourseMap, tab: 'course' };
  });
  const tabs = [['course', 'Course'], ['sandbox', 'Sandbox'], ['gym', 'Gym'], ['certificates', 'Certificates'], ['glossary', 'Glossary'], ['save', 'Save']];
</script>

<a class="skip" href="#app">Skip to content</a>
<header class="top">
  <a class="brand" href="#course" aria-label="Signal Path home">
    <svg viewBox="0 0 44 24" width="44" height="24" aria-hidden="true"><path d="M2 12h6c3 0 3-9 6-9s3 18 6 18 3-13 6-13 3 4 6 4h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
    <span>Signal Path</span>
  </a>
  <nav aria-label="Main">
    {#each tabs as [k, name]}<a href="#{k}" aria-current={route.tab === k ? 'page' : undefined}>{name}</a>{/each}
  </nav>
  <div class="rank"><b>{save.name ? save.name + ' · ' : ''}{rank()}</b>{save.xp} XP</div>
</header>
<main id="app" tabindex="-1">
  {#key nav.hash + '|' + nav.tick}
    <route.view id={route.id} />
  {/key}
</main>
{#if ui.toast}<div class="toast" role="status" aria-live="polite">{ui.toast}</div>{/if}
