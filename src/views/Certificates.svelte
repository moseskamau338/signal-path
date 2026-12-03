<script>
  import { save } from '../lib/state.svelte.js';
  import { TIERS, QN, niceDate } from '../lib/tiers.js';
  import Icon from '../components/Icon.svelte';
</script>

<h1>Certificates</h1>
<p style="margin:14px 0 8px;font-size:1.1rem;color:var(--ink-2)">Four practical exams. Each has {QN} questions with no second tries, then a wiring task with no hints, all against the clock. Signal Path is a free self-study course, so these are not accredited qualifications. They are an honest record that you passed a real test.</p>
<dl class="gloss">
  {#each TIERS as t}
    {@const c = save.certs[t.id]}
    <div>
      <dt>{t.name}</dt>
      <dd>Covers {t.covers.toLowerCase()}. Shows you can {t.can}. {t.mins} minutes.</dd>
      <dd class="row" style="margin-top:12px">
        {#if c}<a class="btn primary" href="#cert-{t.id}">View certificate</a><span style="color:var(--ink-2)">Passed {niceDate(c.date)}, {c.score} of {QN}</span>
        {:else if save.done[t.needs]}<a class="btn primary" href="#exam-{t.id}">Take the exam</a>
        {:else}<span style="color:var(--ink-2)"><Icon name="lock" size={16} /> Finish {t.covers.toLowerCase()} to unlock.</span>{/if}
      </dd>
    </div>
  {/each}
</dl>
