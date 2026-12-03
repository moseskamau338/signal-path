<script>
  import { save, go, toast } from '../lib/state.svelte.js';
  import { TIERS, QN, niceDate } from '../lib/tiers.js';
  import Icon from '../components/Icon.svelte';
  let { id } = $props();
  const t = TIERS.find((x) => x.id === id), c = t && save.certs[id];
  if (!c) go('certificates');
  function print() { try { window.print(); } catch (e) { toast('Use your browser’s Print command to print or save as PDF.'); } }
</script>

{#if c}
  <a class="crumb noprint" href="#certificates"><Icon name="back" size={16} />Certificates</a>
  <article class="cert">
    <svg viewBox="0 0 44 24" width="88" height="48" aria-hidden="true"><path d="M2 12h6c3 0 3-9 6-9s3 18 6 18 3-13 6-13 3 4 6 4h10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
    <p class="cert-org">Signal Path live sound course</p>
    <p>This certifies that</p>
    <h1>{c.name}</h1>
    <p>has passed the timed theory and practical examination for</p>
    <h2>{t.name}</h2>
    <p>and has shown that they can {t.can}.</p>
    <dl class="cert-meta">
      <div><dt>Date</dt><dd>{niceDate(c.date)}</dd></div>
      <div><dt>Theory score</dt><dd>{c.score} of {QN}</dd></div>
      <div><dt>Certificate code</dt><dd>{c.code}</dd></div>
    </dl>
    <p class="cert-small">Signal Path is a free self-study course. This certificate records a passed course examination and is not an accredited qualification.</p>
  </article>
  <p class="row noprint" style="margin-top:20px"><button class="btn primary" type="button" onclick={print}>Print or save as PDF</button></p>
{/if}
