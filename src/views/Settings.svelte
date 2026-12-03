<script>
  import { save, persist, replaceSave, toast } from '../lib/state.svelte.js';
  let file, armed = $state(false);
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(save, null, 1)], { type: 'application/json' })); a.download = 'signal-path-save.json';
    document.body.append(a); a.click(); a.remove();
  }
  async function load() {
    const f = file.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d || d.v !== 1 || typeof d.done !== 'object') throw 0; replaceSave(d); toast('Save file loaded.'); }
    catch (e) { toast('That file is not a Signal Path save. Nothing was changed.'); }
    file.value = '';
  }
  function reset() { if (!armed) { armed = true; return; } replaceSave(null); armed = false; toast('Progress erased.'); }
</script>

<h1>Save and settings</h1>
<div class="field"><label for="nm">Name shown on your progress</label><input type="text" id="nm" placeholder="Your name" maxlength="40" value={save.name} oninput={(e) => { save.name = e.currentTarget.value.trim(); persist(); }} /></div>
<section class="set">
  <h2>Your save file</h2>
  <p style="margin-top:10px">Progress is saved in this browser automatically. Download a save file to move to another device or keep a backup.</p>
  <div class="row">
    <button class="btn primary" type="button" onclick={download}>Download save file</button>
    <button class="btn" type="button" onclick={() => file.click()}>Load a save file</button>
    <input type="file" accept="application/json,.json" hidden bind:this={file} onchange={load} />
  </div>
</section>
<section class="set">
  <h2>Sound</h2>
  <p style="margin-top:10px">The course plays tones and test music. Keep your volume moderate, especially on headphones.</p>
  <button class="btn" type="button" aria-pressed={save.sound} onclick={() => { save.sound = !save.sound; persist(); }}>{save.sound ? 'Sound is on' : 'Sound is off'}</button>
</section>
<section class="set">
  <h2>Start over</h2>
  <p style="margin-top:10px">This removes all progress stored in this browser.</p>
  <button class="btn" type="button" onclick={reset}>{armed ? 'Click again to erase all progress' : 'Erase progress'}</button>
</section>
