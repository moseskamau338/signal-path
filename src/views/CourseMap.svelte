<script>
  import { save } from '../lib/state.svelte.js';
  import { stages, mainStages, allLevels, unlocked, label } from '../lib/progress.js';
  import Icon from '../components/Icon.svelte';
  import Stars from '../components/Stars.svelte';
  const COLS = ['var(--mic)', 'var(--line)', 'var(--spk)'];
  const next = $derived(allLevels.find((l) => !l.stage.extra && !save.done[l.id]));
</script>

<section class="intro">
  <div>
    <h1>Learn live sound by plugging things in</h1>
    <p>No background needed. Each level puts gear in front of you: connect it, turn it up, and hear what you did. Start with what sound is and work up to running a full system.</p>
    <p style="margin-top:22px">
      <a class="btn primary" href={next ? '#level-' + next.id : '#sandbox'}><Icon name="play" />{next ? (save.xp ? 'Continue: ' : 'Start: ') + next.title : 'Open the sandbox'}</a>
    </p>
  </div>
  <div class="legend">
    <h3>Three colours to remember</h3>
    <ul>
      <li><i class="lv-mic"></i><span><b>Mic level.</b> Tiny signal straight from a microphone.</span></li>
      <li><i class="lv-line"></i><span><b>Line level.</b> Working signal between mixers, processors and amps.</span></li>
      <li><i class="lv-spk"></i><span><b>Speaker level.</b> High power from an amp to a speaker.</span></li>
    </ul>
  </div>
</section>

{#each stages as st}
  {@const mi = mainStages.indexOf(st)}
  {@const locked = st.extra && st.requires && !save.done[st.requires]}
  <section class="stage" style="--stagec:{COLS[(st.extra ? 2 : mi) % 3]}">
    <h2>{st.extra ? st.title : 'Stage ' + (mi + 1) + ': ' + st.title}</h2>
    <p>{st.blurb}{locked ? ' ' + st.lockNote : ''}</p>
    <ol class="path">
      {#each st.levels as l}
        {@const d = save.done[l.id]}
        {@const open = unlocked(l)}
        <li class:open>
          {#snippet inner()}
            <span class="sock">{#if d}<Icon name="check" size={22} />{:else if open}{label(l)}{:else}<Icon name="lock" size={20} />{/if}</span>
            <span class="ttl">{l.title}</span>
            <span class="meta">{#if d}<Stars n={d.stars} />{:else if open}{st.extra ? 'Mission' : l.project ? 'Project' : 'Lesson'} · {l.xp} XP{:else}Locked{/if}</span>
          {/snippet}
          {#if open}<a class="node {d ? 'done' : 'open'}" href="#level-{l.id}">{@render inner()}</a>
          {:else}<span class="node locked" aria-label="{l.title}, locked">{@render inner()}</span>{/if}
        </li>
      {/each}
    </ol>
  </section>
{/each}

<section class="next-up">
  <h2>Practise and prove it</h2>
  <dl>
    <dt><a href="#gym">Ear-training gym</a></dt><dd>Short drills you can repeat every day: name a frequency, judge a level change, spot the boosted band.</dd>
    <dt><a href="#certificates">Certificates</a></dt><dd>Four timed practical exams, from Volunteer to System Tech. Pass one and print your certificate.</dd>
    <dt><a href="#sandbox">Sandbox</a></dt><dd>Every piece of gear on an open bench. Build and test any rig you can think of.</dd>
  </dl>
</section>
