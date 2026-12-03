<script>
  /* The wiring bench: drag-to-connect cables, cable organisation, a signal probe and a system test.
     Used by wiring levels, missions, exams and the sandbox. */
  import { onDestroy } from 'svelte';
  import { GEAR, CABLE, cableFor, artStr, glyphStr, simulate, evaluate, nameOf } from '../lib/gear.js';
  import * as audio from '../lib/audio.js';
  import Icon from './Icon.svelte';

  let { cfg } = $props();
  const W = 1100, H = cfg.height || 600;
  const STYLES = [['curve', 'Curved'], ['straight', 'Straight'], ['square', 'Square']];

  let devs = $state(cfg.devices.map((d) => ({ ...d })));
  let cables = $state((cfg.cables || []).map((c) => JSON.parse(JSON.stringify(c))));
  let armed = $state(null), sel = $state(null), probe = $state(false), tmp = $state('');
  let live = $state.raw(null), report = $state.raw(null);
  let status = $state({ msg: 'Drag from one socket to another to plug in a cable (on a touch screen, tap one socket and then the other). Click a cable to select it, or drag any part of it to bend it.', cls: '' });
  let drag = null, loopH = null, hintI = 0, seq = cfg.devices.length, lastTap = {}, svg;

  const say = (msg, cls = '') => { status = { msg, cls }; };
  const dev = (id) => devs.find((d) => d.id === id);
  const port = (ref) => GEAR[dev(ref.dev).kind].ports.find((p) => p.id === ref.port);
  const pos = (ref) => { const d = dev(ref.dev), p = port(ref); return { x: d.x + p.x, y: d.y + p.y }; };
  const same = (a, b) => a && b && a.dev === b.dev && a.port === b.port;
  const busy = (ref) => cables.some((c) => same(c.from, ref) || same(c.to, ref));
  const sagOf = (a, b) => 36 + Math.hypot(a.x - b.x, a.y - b.y) * 0.16;
  const hang = (a, b) => { const sag = sagOf(a, b); return `M${a.x} ${a.y}C${a.x} ${a.y + sag} ${b.x} ${b.y + sag} ${b.x} ${b.y}`; };
  const snap = (cab, v) => (cab.style === 'straight' || cab.style === 'square' ? Math.round(v / 11) * 11 : Math.round(v));
  const describeCable = (cab) => nameOf(dev(cab.from.dev)) + ' ' + port(cab.from).label + ' to ' + nameOf(dev(cab.to.dev)) + ' ' + port(cab.to).label;

  /* A cable runs from its output socket, through any waypoints the user has placed, to its input socket.
     geom() returns the SVG path, one grab point per segment (where a new waypoint can be pulled out), and where a label sits. */
  function geom(cab) {
    const n = [pos(cab.from), ...(cab.pts || []), pos(cab.to)], st = cab.style || 'curve', mids = []; let d = `M${n[0].x} ${n[0].y}`;
    if (st === 'curve' && n.length === 2) { d = hang(n[0], n[1]); mids.push({ x: (n[0].x + n[1].x) / 2, y: (n[0].y + n[1].y) / 2 + 0.75 * sagOf(n[0], n[1]) }); }
    else for (let i = 0; i < n.length - 1; i++) {
      const a = n[i], b = n[i + 1];
      if (st === 'straight') { d += `L${b.x} ${b.y}`; mids.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
      else if (st === 'square') { const k = i % 2 === 0 ? { x: a.x, y: b.y } : { x: b.x, y: a.y }; d += `L${k.x} ${k.y}L${b.x} ${b.y}`; mids.push((k.x === a.x && k.y === a.y) || (k.x === b.x && k.y === b.y) ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : k); }
      else {
        const p0 = n[i - 1] || a, p3 = n[i + 2] || b, c1 = { x: a.x + (b.x - p0.x) / 6, y: a.y + (b.y - p0.y) / 6 }, c2 = { x: b.x - (p3.x - a.x) / 6, y: b.y - (p3.y - a.y) / 6 };
        d += `C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`; mids.push({ x: (a.x + 3 * c1.x + 3 * c2.x + b.x) / 8, y: (a.y + 3 * c1.y + 3 * c2.y + b.y) / 8 });
      }
    }
    return { d, mids, tag: mids[Math.floor((mids.length - 1) / 2)] };
  }
  /* Rigs saved by an earlier version stored one bend per cable as an offset. */
  for (const cab of cables) if (cab.bend) { const a = pos(cab.from), b = pos(cab.to); cab.pts = [{ x: Math.round((a.x + b.x) / 2 + cab.bend.x), y: Math.round((a.y + b.y) / 2 + cab.bend.y) }]; delete cab.bend; }

  const ordered = $derived(sel ? cables.filter((x) => x !== sel).concat(sel) : cables);
  const persist = () => cfg.onChange?.({ devices: $state.snapshot(devs), cables: $state.snapshot(cables) });
  function stopLoop() { if (loopH) { loopH.stop(); loopH = null; } }
  function changed() { live = null; stopLoop(); report = null; if (sel && !cables.includes(sel)) sel = null; persist(); }
  function unplug(cab) { const i = cables.indexOf(cab); if (i < 0) return; const what = describeCable(cab); cables.splice(i, 1); cfg.onUnplug?.(1); say('Unplugged ' + what + '.'); changed(); }
  function setStyle(list, k) { for (const x of list) { x.style = k; for (const q of x.pts || []) { q.x = snap(x, q.x); q.y = snap(x, q.y); } } persist(); }

  function connect(a, b) {
    const pa = port(a), pb = port(b);
    if (a.dev === b.dev) return say('Those two sockets are on the same box. A cable carries signal from one box to the next.', 'bad');
    if (pa.dir === pb.dir) return say(pa.dir === 'out' ? 'Those are both outputs. Signal leaves an output and enters an input, like water leaving one pipe and entering the next.' : 'Those are both inputs, so nothing is sending. Start from an output (filled socket).', 'bad');
    if (busy(a) || busy(b)) return say('One of those sockets already has a cable. Select that cable and choose Unplug first.', 'bad');
    const type = cableFor(pa, pb);
    if (!type) return say('No cable fits both of those. Speakon sockets carry amplifier power and only mate with other Speakons. That is deliberate: it stops speaker-level power reaching a mixer or mic input.', 'bad');
    const from = pa.dir === 'out' ? a : b, to = pa.dir === 'out' ? b : a;
    cables.push({ from, to, type });
    say('Connected ' + nameOf(dev(from.dev)) + ' ' + port(from).label + ' to ' + nameOf(dev(to.dev)) + ' ' + port(to).label + ' with a ' + CABLE[type] + '.', 'ok');
    changed();
  }

  const loc = (e) => { const m = svg.getScreenCTM().inverse(); return { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f }; };
  const refOf = (el) => ({ dev: el.dataset.dev, port: el.dataset.port });
  function down(e) {
    const t = e.target, pe = t.closest('.port'), we = t.closest('.wp');
    if (we && sel) {
      e.preventDefault(); const p = loc(e);
      if (we.dataset.seg != null) { const k = +we.dataset.seg; sel.pts = sel.pts || []; sel.pts.splice(k, 0, { x: snap(sel, p.x), y: snap(sel, p.y) }); drag = { pt: sel.pts[k], cab: sel, moved: true }; }
      else drag = { pt: sel.pts[+we.dataset.k], cab: sel, moved: false };
      svg.setPointerCapture(e.pointerId); return;
    }
    if (pe) {
      e.preventDefault(); const ref = refOf(pe);
      if (probe) return describe(ref);
      if (armed && !same(armed, ref)) { const a = armed; armed = null; connect(a, ref); return; }
      if (busy(ref)) { sel = cables.find((x) => same(x.from, ref) || same(x.to, ref)); return say('That socket is in use by the selected cable. Choose Unplug to free it.'); }
      drag = { cable: ref, moved: false, start: loc(e) }; svg.setPointerCapture(e.pointerId); return;
    }
    const ce = t.closest('.cable-hit'); if (ce) { e.preventDefault(); drag = { grab: cables[+ce.dataset.i], start: loc(e) }; svg.setPointerCapture(e.pointerId); return; }
    const xe = t.closest('.dev-x');
    if (xe) { const id = xe.dataset.id; for (let i = cables.length; i--;) if (cables[i].from.dev === id || cables[i].to.dev === id) cables.splice(i, 1); devs.splice(devs.findIndex((d) => d.id === id), 1); armed = null; changed(); return; }
    const de = t.closest('.dev');
    if (de) { const d = dev(de.dataset.id), p = loc(e); drag = { d, dx: p.x - d.x, dy: p.y - d.y }; svg.setPointerCapture(e.pointerId); return; }
    sel = null;
  }
  function move(e) {
    if (!drag) return; const p = loc(e);
    if (drag.grab) {
      if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 7) return;
      const cab = drag.grab, g = geom(cab); let k = 0, best = 1e9;
      g.mids.forEach((m, i) => { const dd = Math.hypot(m.x - drag.start.x, m.y - drag.start.y); if (dd < best) { best = dd; k = i; } });
      cab.pts = cab.pts || []; cab.pts.splice(k, 0, { x: p.x, y: p.y }); sel = cab; drag = { pt: cab.pts[k], cab, moved: true };
    }
    if (drag.pt) { drag.pt.x = snap(drag.cab, Math.max(8, Math.min(W - 8, p.x))); drag.pt.y = snap(drag.cab, Math.max(8, Math.min(H - 8, p.y))); drag.moved = true; return; }
    if (drag.cable) { if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 8) drag.moved = true; if (drag.moved) tmp = hang(pos(drag.cable), p); }
    else { const g = GEAR[drag.d.kind]; drag.d.x = Math.max(4, Math.min(W - g.w - 4, p.x - drag.dx)); drag.d.y = Math.max(4, Math.min(H - g.h - 24, p.y - drag.dy)); drag.movedDev = true; }
  }
  function end(e) {
    if (!drag) return; const dg = drag; drag = null; tmp = '';
    if (dg.grab) { sel = sel === dg.grab ? null : dg.grab; if (sel) say('Selected ' + describeCable(sel) + '. Drag it to add bends, or use the cable tools below the bench.'); return; }
    if (dg.pt) {
      const now = Date.now(), pts = dg.cab.pts || [];
      if (dg.moved) persist();
      else if (lastTap.pt === dg.pt && now - lastTap.t < 400) { pts.splice(pts.indexOf(dg.pt), 1); if (!pts.length) delete dg.cab.pts; persist(); say('Bend removed.'); }
      lastTap = { pt: dg.pt, t: dg.moved ? 0 : now }; return;
    }
    if (dg.cable) {
      const el = document.elementFromPoint(e.clientX, e.clientY), pe = el && el.closest && el.closest('.port'), ref = pe && refOf(pe);
      if (ref && !same(ref, dg.cable)) connect(dg.cable, ref);
      else if (!dg.moved) { armed = dg.cable; say('Socket selected. Now tap the socket you want to connect it to.'); }
    } else if (dg.movedDev) persist();
  }
  function key(e) {
    if (!sel || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Escape') sel = null; else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); unplug(sel); }
  }

  function describe(ref) {
    const ds = $state.snapshot(devs), out = simulate(ds, $state.snapshot(cables)), p = port(ref);
    const x = p.dir === 'out' ? out[ref.dev + ':' + ref.port] : ds.find((d) => d.id === ref.dev)._in[p.id];
    const where = nameOf(dev(ref.dev)) + ' ' + p.label;
    cfg.onProbe?.();
    if (!x) return say('Probe on ' + where + ': no signal here.', 'bad');
    const names = [...x.src].map((id) => nameOf(dev(id))).join(', ');
    say('Probe on ' + where + ': signal present from ' + names + ' (' + (x.weak ? 'far too weak, mic level into a line input' : x.band === 'low' ? 'bass only' : x.band === 'high' ? 'mids and highs only' : 'full range') + ').', 'ok');
  }
  function test() {
    stopLoop(); const r = evaluate($state.snapshot(devs), $state.snapshot(cables), cfg); live = r; report = r;
    const ok = !r.issues.length;
    say(ok ? 'System is live.' : 'Test finished. See the notes below the bench.', ok ? 'ok' : 'bad');
    if (r.playing.length) { loopH = audio.loop(r.low, r.high); const mine = loopH; setTimeout(() => { if (loopH === mine) { stopLoop(); live = null; } }, 5600); }
    cfg.onTest?.(r);
  }
  function unplugAll() { cfg.onUnplug?.(cables.length); cables.length = 0; armed = null; say('All cables removed.'); changed(); }
  function toggleProbe() { probe = !probe; armed = null; say(probe ? 'Probe is on. Tap any socket to see whether signal is present there. Tap Probe again to go back to cabling.' : 'Probe is off. Back to cabling.'); }
  function hint() { say('Hint: ' + cfg.hints[hintI % cfg.hints.length]); hintI++; cfg.onHint?.(); }
  function addGear(k) {
    const n = devs.filter((d) => d.kind === k).length, g = GEAR[k]; seq++;
    devs.push({ id: 'd' + seq + Date.now().toString(36), kind: k, name: n ? g.name.split(',')[0] + ' ' + (n + 1) : undefined, x: 30 + ((seq * 67) % (W - g.w - 60)), y: 24 + ((seq * 113) % (H - g.h - 70)) });
    changed();
  }
  onDestroy(stopLoop);
</script>

<svelte:document onkeydown={key} />

{#if cfg.sandbox}
  <div class="palette" role="group" aria-label="Add gear">
    {#each Object.keys(GEAR) as k}<button class="btn small" type="button" onclick={() => addGear(k)}>+ {GEAR[k].name}</button>{/each}
  </div>
{/if}

<div class="bench-wrap">
  <div class="bench-scroll">
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <svg bind:this={svg} class="bench" class:probing={probe} viewBox="0 0 {W} {H}" role="application" aria-label="Wiring bench. Drag from one socket to another to connect a cable."
      onpointerdown={down} onpointermove={move} onpointerup={end} onpointercancel={end}>
      <g>
        {#each devs as d (d.id)}
          {@const g = GEAR[d.kind]}
          <g class="dev" class:play={live?.playing.includes(d.id)} transform="translate({d.x} {d.y})" data-id={d.id}>
            <rect class="body" width={g.w} height={g.h} rx="7" />{@html artStr(g)}
            {#if cfg.sandbox}<g class="dev-x" transform="translate({g.w - 2} 2)" data-id={d.id} role="button" aria-label="Remove {nameOf(d)}"><circle r="10" /><path d="M-4 -4l8 8M4 -4l-8 8" /></g>{/if}
          </g>
        {/each}
      </g>
      <g>
        {#each ordered as cab}
          {@const g = geom(cab)}
          <path class="cable-hit" d={g.d} data-i={cables.indexOf(cab)}><title>{describeCable(cab)}. Click to select, drag to bend.</title></path>
          <path class="cable {port(cab.from).level}" class:on={cab === sel} class:dim={sel && cab !== sel} d={g.d} />
          {#if live && live.out[cab.from.dev + ':' + cab.from.port]}<path class="pulse" d={g.d} />{/if}
        {/each}
        {#each cables as cab}
          {#if cab.label}
            {@const g = geom(cab)}
            <g class="ctag" class:dim={sel && cab !== sel} transform="translate({g.tag.x} {g.tag.y - 17})"><rect x={-(cab.label.length * 3.6 + 7)} y="-9" width={cab.label.length * 7.2 + 14} height="18" rx="3" /><text y="4">{cab.label}</text></g>
          {/if}
        {/each}
      </g>
      <path class="cable tmp" d={tmp} />
      <g>
        {#each devs as d (d.id)}
          {@const g = GEAR[d.kind]}
          <text class="name" x={d.x + g.w / 2} y={d.y + g.h + 17}>{nameOf(d)}</text>
          {#each g.ports as p}
            {@const ref = { dev: d.id, port: p.id }}
            <g class="port {p.dir} {p.level}" class:armed={same(armed, ref)} class:sel={sel && (same(sel.from, ref) || same(sel.to, ref))} transform="translate({d.x + p.x} {d.y + p.y})" data-dev={d.id} data-port={p.id}>
              <title>{nameOf(d)} {p.label} ({p.dir === 'out' ? 'output' : 'input'})</title>
              <circle class="hit" r="17" /><circle class="sock" r="10" />{@html glyphStr(p)}<text class="plabel" y="-16">{p.label}</text>
            </g>
          {/each}
        {/each}
        {#if sel && !probe}
          {@const g = geom(sel)}
          {#each g.mids as m, k}<circle class="wp add" cx={m.x} cy={m.y} r="6" data-seg={k}><title>Drag to add a bend here</title></circle>{/each}
          {#each sel.pts || [] as q, k}<circle class="wp" cx={q.x} cy={q.y} r="7" data-k={k}><title>Drag to move this bend. Double-click to remove it.</title></circle>{/each}
        {/if}
      </g>
    </svg>
  </div>

  <div class="cable-tools">
    {#if sel}
      <span class="ct-name">{describeCable(sel)} · {CABLE[sel.type]}</span>
      <span class="seg" role="group" aria-label="Cable shape">
        {#each STYLES as [k, name]}<button class="btn small" type="button" aria-pressed={(sel.style || 'curve') === k} onclick={() => setStyle([sel], k)}>{name}</button>{/each}
      </span>
      <button class="btn small" type="button" disabled={!sel.pts?.length} onclick={() => { delete sel.pts; persist(); }}>Remove bends</button>
      <input type="text" class="ct-label" maxlength="14" placeholder="Label, e.g. VOX 1" aria-label="Cable label" value={sel.label ?? ''} oninput={(e) => { sel.label = e.currentTarget.value.trim() || undefined; persist(); }} />
      <button class="btn small danger" type="button" onclick={() => unplug(sel)}>Unplug</button>
      <button class="btn small" type="button" onclick={() => (sel = null)}>Done</button>
    {:else}
      <span class="ct-name">All cables</span>
      <span class="seg" role="group" aria-label="Cable shape">
        {#each STYLES as [k, name]}<button class="btn small" type="button" onclick={() => { setStyle(cables, k); say('All cables set to ' + name.toLowerCase() + '. Drag any cable to add a bend.'); }}>{name}</button>{/each}
      </span>
      <button class="btn small" type="button" onclick={() => { for (const x of cables) { delete x.pts; delete x.style; } persist(); say('All cables are hanging naturally again.'); }}>Remove all bends</button>
    {/if}
  </div>

  <div class="bench-bar">
    <button class="btn primary" type="button" onclick={test}><Icon name="play" />Power on and test</button>
    <button class="btn" type="button" onclick={unplugAll}>Unplug everything</button>
    <button class="btn" type="button" aria-pressed={probe} onclick={toggleProbe}>Probe</button>
    {#if cfg.hints}<button class="btn" type="button" onclick={hint}>Hint</button>{/if}
    <div class="status {status.cls}" aria-live="polite">{status.msg}</div>
  </div>
</div>
<p class="swipe">Swipe the bench sideways to see all the gear.</p>
<div class="keys">
  <span><i class="o"></i>Output</span><span><i class="i"></i>Input</span>
  <span><i class="lv-mic"></i>Mic level</span><span><i class="lv-line"></i>Line level</span><span><i class="lv-spk"></i>Speaker level</span>
</div>
<div aria-live="polite">
  {#if report}
    {@const ok = !report.issues.length}
    <div class="note {ok ? 'ok' : 'bad'}">
      <p><b>{ok ? 'Everything works. ' : report.playing.length ? 'Some sound, but there are problems. ' : 'No usable sound yet. '}</b>{ok ? 'Every speaker is receiving every source at the right level.' : 'Fix these and test again:'}</p>
      {#if !ok}<ul>{#each report.issues as i}<li>{i}</li>{/each}</ul>{/if}
      {#if report.loads.length}<p style="margin-top:10px">Amp loads: {report.loads.join('; ')}.</p>{/if}
    </div>
  {/if}
</div>
