/* Wiring bench: a generic gear catalogue, drag-to-connect cables, and a signal simulator.
   Gear is data. Add an entry to GEAR and it works in every level and in the sandbox. */
(function () {
  const { h, s } = SP;
  const P = (id, label, dir, conn, level, x, y) => ({ id, label, dir, conn, level, x, y });
  const merge = (list) => {
    list = list.filter(Boolean); if (!list.length) return null;
    const src = new Set(); list.forEach((x) => x.src.forEach((v) => src.add(v)));
    const via = new Set(); list.forEach((x) => (x.via || []).forEach((v) => via.add(v)));
    return { src, band: list.every((x) => x.band === list[0].band) ? list[0].band : 'full', weak: list.every((x) => x.weak), via };
  };
  const filt = (x, band) => (!x || (x.band !== 'full' && x.band !== band) ? null : { src: x.src, band, weak: x.weak, via: x.via });
  const source = (d, _, g) => Object.fromEntries(g.ports.map((p) => [p.id, { src: new Set([d.id]), band: 'full', weak: false }]));
  const thru = (pairs) => (d, ins) => Object.fromEntries(pairs.map(([a, b]) => [b, ins[a]]));
  const letters = ['A', 'B', 'C', 'D'];

  const GEAR = (SP.gear = {
    mic: { name: 'Vocal mic', group: 'Sources', w: 104, h: 62, art: 'mic', source: true, route: source, ports: [P('out', 'OUT', 'out', 'xlr', 'mic', 80, 36)] },
    wireless: { name: 'Wireless receiver', group: 'Sources', w: 150, h: 62, art: 'rack', source: true, route: source, ports: [P('out', 'OUT', 'out', 'xlr', 'mic', 122, 38)] },
    laptop: { name: 'Laptop', group: 'Sources', w: 130, h: 84, art: 'laptop', source: true, route: source, ports: [P('l', 'L', 'out', 'trs', 'line', 46, 62), P('r', 'R', 'out', 'trs', 'line', 86, 62)] },
    mixer: {
      name: 'Mixer, 6 channel', group: 'Mixing', w: 340, h: 176, art: 'mixer',
      ports: [0, 1, 2, 3, 4, 5].map((i) => P('ch' + (i + 1), 'CH ' + (i + 1), 'in', 'combo', 'any', 30 + i * 38, 38))
        .concat([P('mainL', 'MAIN L', 'out', 'xlr', 'line', 272, 38), P('mainR', 'MAIN R', 'out', 'xlr', 'line', 312, 38), P('aux', 'AUX', 'out', 'trs', 'line', 292, 104)]),
      route(d, ins) { const m = merge(Object.values(ins)); const o = m && { src: m.src, band: m.band, weak: false, via: m.via }; return { mainL: o, mainR: o, aux: o }; },
    },
    eq: {
      name: 'Graphic equaliser', group: 'Processing', w: 240, h: 78, art: 'rack', route: thru([['inA', 'outA'], ['inB', 'outB']]),
      ports: [P('inA', 'IN A', 'in', 'xlr', 'line', 30, 44), P('outA', 'OUT A', 'out', 'xlr', 'line', 76, 44), P('inB', 'IN B', 'in', 'xlr', 'line', 164, 44), P('outB', 'OUT B', 'out', 'xlr', 'line', 210, 44)],
    },
    xover: {
      name: 'Crossover, stereo 2-way', group: 'Processing', w: 330, h: 84, art: 'rack',
      ports: [P('inA', 'IN A', 'in', 'xlr', 'line', 30, 46), P('lowA', 'LOW A', 'out', 'xlr', 'line', 80, 46), P('highA', 'HIGH A', 'out', 'xlr', 'line', 124, 46),
        P('inB', 'IN B', 'in', 'xlr', 'line', 206, 46), P('lowB', 'LOW B', 'out', 'xlr', 'line', 256, 46), P('highB', 'HIGH B', 'out', 'xlr', 'line', 300, 46)],
      route: (d, ins) => ({ lowA: filt(ins.inA, 'low'), highA: filt(ins.inA, 'high'), lowB: filt(ins.inB, 'low'), highB: filt(ins.inB, 'high') }),
    },
    amp2: {
      name: 'Power amp, 2 channel', group: 'Amplifiers', w: 250, h: 88, art: 'amp', amp: true, minOhm: 4, route: thru([['inA', 'outA'], ['inB', 'outB']]),
      ports: [P('inA', 'IN A', 'in', 'xlr', 'line', 32, 48), P('inB', 'IN B', 'in', 'xlr', 'line', 72, 48), P('outA', 'OUT A', 'out', 'speakon', 'spk', 172, 48), P('outB', 'OUT B', 'out', 'speakon', 'spk', 216, 48)],
    },
    amp4: {
      name: 'Power amp, 4 channel', group: 'Amplifiers', w: 380, h: 88, art: 'amp', amp: true, minOhm: 4, route: thru(letters.map((l) => ['in' + l, 'out' + l])),
      ports: letters.map((l, i) => P('in' + l, 'IN ' + l, 'in', 'xlr', 'line', 30 + i * 38, 48)).concat(letters.map((l, i) => P('out' + l, 'OUT ' + l, 'out', 'speakon', 'spk', 216 + i * 44, 48))),
    },
    top: { name: 'Passive top, 8 Ω', group: 'Speakers', w: 110, h: 168, art: 'top', speaker: 'top', ohm: 8, route: thru([['in', 'link']]), ports: [P('in', 'IN', 'in', 'speakon', 'spk', 34, 144), P('link', 'LINK', 'out', 'speakon', 'spk', 78, 144)] },
    sub: { name: 'Passive sub, 8 Ω', group: 'Speakers', w: 140, h: 146, art: 'sub', speaker: 'sub', ohm: 8, route: thru([['in', 'link']]), ports: [P('in', 'IN', 'in', 'speakon', 'spk', 44, 122), P('link', 'LINK', 'out', 'speakon', 'spk', 98, 122)] },
    ptop: { name: 'Powered speaker', group: 'Speakers', w: 110, h: 168, art: 'top', speaker: 'full', route: thru([['in', 'link']]), ports: [P('in', 'IN', 'in', 'xlr', 'line', 34, 144), P('link', 'THRU', 'out', 'xlr', 'line', 78, 144)] },
    psub: { name: 'Powered sub', group: 'Speakers', w: 140, h: 146, art: 'sub', speaker: 'sub', route: thru([['in', 'link']]), ports: [P('in', 'IN', 'in', 'xlr', 'line', 44, 122), P('link', 'THRU', 'out', 'xlr', 'line', 98, 122)] },
    monitor: { name: 'Powered monitor', group: 'Speakers', w: 150, h: 84, art: 'wedge', speaker: 'full', route: thru([['in', 'link']]), ports: [P('in', 'IN', 'in', 'combo', 'line', 44, 58), P('link', 'THRU', 'out', 'xlr', 'line', 108, 58)] },
  });

  const CABLE = { xlr: 'XLR cable', trs: 'jack (TRS) cable', xlrtrs: 'XLR-to-jack cable', speakon: 'Speakon speaker cable' };
  function cableFor(a, b) {
    const A = a.conn, B = b.conn;
    if (A === 'speakon' || B === 'speakon') return A === B ? 'speakon' : null;
    if (A === 'combo') return B === 'trs' ? 'trs' : 'xlr';
    if (B === 'combo') return A === 'trs' ? 'trs' : 'xlr';
    return A === B ? A : 'xlrtrs';
  }

  /* Line-art for each kind of box, drawn like a service-manual diagram. */
  function art(g) {
    const a = [], line = (x1, y1, x2, y2) => s('path', { class: 'art', d: `M${x1} ${y1}L${x2} ${y2}` });
    const knob = (x, y, r) => s('g', {}, s('circle', { class: 'art fill', cx: x, cy: y, r: r || 5 }), line(x, y, x, y - (r || 5)));
    if (g.art === 'mic') a.push(s('circle', { class: 'art fill', cx: 22, cy: 22, r: 13 }), s('path', { class: 'art', d: 'M11 22h22M22 9v26M13 13l18 18M31 13L13 31' }), s('path', { class: 'art fill', d: 'M30 32l22 16-7 7-20-18z' }));
    if (g.art === 'laptop') a.push(s('rect', { class: 'art fill', x: 30, y: 6, width: 70, height: 26, rx: 3 }), line(20, 36, 110, 36));
    if (g.art === 'rack' || g.art === 'amp') {
      a.push(line(12, 8, 12, g.h - 8), line(g.w - 12, 8, g.w - 12, g.h - 8));
      [18, g.h - 18].forEach((y) => a.push(s('circle', { class: 'art', cx: 6, cy: y, r: 2 }), s('circle', { class: 'art', cx: g.w - 6, cy: y, r: 2 })));
      if (g.art === 'amp') for (let i = 0; i < 5; i++) a.push(line(g.w / 2 - 22 + i * 7, 70, g.w / 2 - 22 + i * 7, 80));
      else if (g.h >= 78) for (let x = 28; x < g.w - 24; x += 22) a.push(knob(x, g.h - 13, 4));
      else a.push(s('rect', { class: 'art', x: 26, y: 22, width: 62, height: 22, rx: 3 }), line(34, 38, 34, 30), line(42, 38, 42, 27), line(50, 38, 50, 33));
    }
    if (g.art === 'mixer') for (let i = 0; i < 6; i++) { const x = 30 + i * 38; a.push(knob(x, 74), knob(x, 94), s('rect', { class: 'art', x: x - 3, y: 110, width: 6, height: 52, rx: 3 }), s('rect', { class: 'art fill', x: x - 8, y: 128 + (i % 3) * 6, width: 16, height: 9, rx: 2 })); }
    if (g.art === 'mixer') a.push(s('rect', { class: 'art', x: 262, y: 124, width: 60, height: 38, rx: 3 }), line(272, 152, 272, 136), line(282, 152, 282, 130), line(292, 152, 292, 140), line(302, 152, 302, 133), line(312, 152, 312, 144));
    if (g.art === 'top') a.push(s('rect', { class: 'art fill', x: 28, y: 12, width: 54, height: 26, rx: 4 }), s('circle', { class: 'cone', cx: 55, cy: 82, r: 34 }), s('circle', { class: 'art', cx: 55, cy: 82, r: 12 }));
    if (g.art === 'sub') a.push(s('circle', { class: 'cone', cx: 70, cy: 56, r: 44 }), s('circle', { class: 'art', cx: 70, cy: 56, r: 16 }));
    if (g.art === 'wedge') a.push(s('circle', { class: 'cone', cx: 76, cy: 24, r: 17 }), s('circle', { class: 'art', cx: 76, cy: 24, r: 6 }));
    return a;
  }
  function glyph(p) {
    if (p.conn === 'xlr') return [[-4, 3], [4, 3], [0, -4]].map(([x, y]) => s('circle', { class: 'pin', cx: x, cy: y, r: 1.8 }));
    if (p.conn === 'trs') return [s('circle', { class: 'pin', r: 4 })];
    if (p.conn === 'combo') return [s('circle', { class: 'pin', r: 2.6 }), ...[[-6, 0], [6, 0], [0, -6]].map(([x, y]) => s('circle', { class: 'pin', cx: x, cy: y, r: 1.4 }))];
    return [s('path', { class: 'pin', d: 'M-6.5 -2h3v4h-3zM3.5 -2h3v4h-3z' }), s('circle', { cx: 0, cy: 0, r: 2.6, class: 'pin' })];
  }

  /* ---- Simulation ---- */
  function simulate(devs, cables) {
    const out = {}; const byId = Object.fromEntries(devs.map((d) => [d.id, d]));
    const port = (ref) => GEAR[byId[ref.dev].kind].ports.find((p) => p.id === ref.port);
    for (let pass = 0; pass < 10; pass++) {
      for (const d of devs) {
        const g = GEAR[d.kind], ins = {};
        for (const p of g.ports) {
          if (p.dir !== 'in') continue;
          const c = cables.find((c) => c.to.dev === d.id && c.to.port === p.id);
          let x = c && !c.dead ? out[c.from.dev + ':' + c.from.port] : null;
          if (x && port(c.from).level === 'mic' && p.level === 'line') x = Object.assign({}, x, { weak: true });
          ins[p.id] = x || null;
        }
        d._in = ins;
        const o = g.route(d, ins, g) || {};
        for (const k in o) out[d.id + ':' + k] = o[k] && Object.assign({}, o[k], { via: new Set([...(o[k].via || []), d.id, d.id + ':' + k]) });
      }
    }
    return out;
  }
  const nameOf = (d) => d.name || GEAR[d.kind].name;

  function evaluate(devs, cables, opts) {
    const out = simulate(devs, cables), issues = [], playing = [], loads = [];
    const sources = devs.filter((d) => GEAR[d.kind].source), speakers = devs.filter((d) => GEAR[d.kind].speaker);
    if (!sources.length) issues.push('There is nothing to listen to. Add a microphone or a laptop.');
    if (!speakers.length) issues.push('There are no speakers, so nobody will hear anything.');
    let low = false, high = false;
    for (const d of speakers) {
      const g = GEAR[d.kind], x = d._in.in, nm = nameOf(d);
      if (!x) { issues.push(nm + ' is silent. No signal reaches its input.'); continue; }
      if (x.weak) { issues.push(nm + ' is fed straight from a microphone. Mic level is about a thousand times too weak for a line input, so run the mic through a mixer channel first.'); continue; }
      if (g.speaker === 'sub') {
        if (x.band === 'high') { issues.push(nm + ' is getting the HIGH output of the crossover. A sub can only reproduce bass, so it will sit there almost silent. Feed it from LOW.'); continue; }
        if (x.band === 'full' && opts.requireXover) { issues.push(nm + ' is getting the full range. Feed it from a crossover LOW output so it only receives bass.'); continue; }
        low = true;
      } else {
        if (x.band === 'low') { issues.push(nm + ' is getting the LOW output of the crossover, so voices will sound like they are under a blanket. Feed it from HIGH.'); continue; }
        if (x.band === 'full' && opts.requireXover && g.speaker === 'top') { issues.push(nm + ' is getting the full range, including deep bass it cannot handle at volume. Feed it from a crossover HIGH output.'); continue; }
        high = true; if (x.band === 'full') low = true;
      }
      const miss = sources.filter((sd) => !x.src.has(sd.id));
      if (miss.length) issues.push(nm + ' is working, but it cannot hear: ' + miss.map(nameOf).join(', ') + '.');
      playing.push(d.id);
    }
    for (const r of opts.rules || []) { const d = devs.find((x) => x.id === r.dev), x = d && d._in.in; if (!x) continue; const has = x.via.has(r.via); if (r.not ? has : !has) issues.push(r.msg); }
    for (const d of devs) {
      const g = GEAR[d.kind]; if (!g.amp) continue;
      for (const p of g.ports) {
        if (p.dir !== 'out') continue;
        let ref = { dev: d.id, port: p.id }, inv = 0, n = 0, guard = 0;
        while (guard++ < 20) {
          const c = cables.find((c) => c.from.dev === ref.dev && c.from.port === ref.port); if (!c) break;
          const sp = devs.find((x) => x.id === c.to.dev); inv += 1 / (GEAR[sp.kind].ohm || 8); n++; ref = { dev: sp.id, port: 'link' };
        }
        if (!n) continue;
        const ohm = 1 / inv; loads.push(nameOf(d) + ' ' + p.label + ': ' + n + (n > 1 ? ' speakers' : ' speaker') + ', ' + (Math.round(ohm * 10) / 10) + ' Ω');
        if (ohm < g.minOhm - 0.01) issues.push(nameOf(d) + ' ' + p.label + ' is driving ' + n + ' speakers, a load of ' + (Math.round(ohm * 10) / 10) + ' Ω. That is below its ' + g.minOhm + ' Ω minimum, so the amp will overheat and shut down or fail. Spread the speakers across more channels.');
      }
    }
    return { out, issues, playing, loads, low, high };
  }

  /* ---- Bench UI ---- */
  SP.wiring = { mount(root, cfg) {
    const devs = cfg.devices.map((d) => Object.assign({}, d)), cables = (cfg.cables || []).map((c) => JSON.parse(JSON.stringify(c)));
    const tools = h('div', { class: 'cable-tools' });
    let armed = null, drag = null, live = null, loopH = null, hintI = 0, seq = devs.length, probe = false, lastTap = {}, sel = null;
    const W = 1100, H = cfg.height || 600;
    const gDev = s('g'), gCab = s('g'), gPort = s('g'), tmp = s('path', { class: 'cable tmp' });
    const svg = s('svg', { class: 'bench', viewBox: `0 0 ${W} ${H}`, role: 'application', 'aria-label': 'Wiring bench. Drag from one socket to another to connect a cable.' }, gDev, gCab, tmp, gPort);
    const status = h('div', { class: 'status', 'aria-live': 'polite' }, 'Drag from one socket to another to plug in a cable (on a touch screen, tap one socket and then the other). Click a cable to select it, or drag any part of it to bend it.');
    const report = h('div', { 'aria-live': 'polite' });
    const say = (msg, cls) => { status.textContent = msg; status.className = 'status ' + (cls || ''); };
    const dev = (id) => devs.find((d) => d.id === id);
    const port = (ref) => GEAR[dev(ref.dev).kind].ports.find((p) => p.id === ref.port);
    const pos = (ref) => { const d = dev(ref.dev), p = port(ref); return { x: d.x + p.x, y: d.y + p.y }; };
    const busy = (ref) => cables.some((c) => (c.from.dev === ref.dev && c.from.port === ref.port) || (c.to.dev === ref.dev && c.to.port === ref.port));
    const same = (a, b) => a && b && a.dev === b.dev && a.port === b.port;
    const sagOf = (a, b) => 36 + Math.hypot(a.x - b.x, a.y - b.y) * 0.16;
    const hang = (a, b) => { const sag = sagOf(a, b); return `M${a.x} ${a.y}C${a.x} ${a.y + sag} ${b.x} ${b.y + sag} ${b.x} ${b.y}`; };
    const STYLES = [['curve', 'Curved'], ['straight', 'Straight'], ['square', 'Square']];
    const snap = (cab, v) => (cab.style === 'straight' || cab.style === 'square' ? Math.round(v / 11) * 11 : Math.round(v));
    /* A cable runs from its output socket, through any waypoints the user has placed, to its input socket.
       geom() returns the SVG path, one grab point per segment (where a new waypoint can be pulled out), and where a label sits. */
    function geom(cab) {
      const n = [pos(cab.from), ...(cab.pts || []), pos(cab.to)], st = cab.style || 'curve', mids = []; let d = `M${n[0].x} ${n[0].y}`;
      if (st === 'curve' && n.length === 2) { d = hang(n[0], n[1]); mids.push({ x: (n[0].x + n[1].x) / 2, y: (n[0].y + n[1].y) / 2 + 0.75 * sagOf(n[0], n[1]) }); }
      else for (let i = 0; i < n.length - 1; i++) {
        const a = n[i], b = n[i + 1];
        if (st === 'straight') { d += `L${b.x} ${b.y}`; mids.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
        else if (st === 'square') { const k = i % 2 === 0 ? { x: a.x, y: b.y } : { x: b.x, y: a.y }; d += `L${k.x} ${k.y}L${b.x} ${b.y}`; mids.push(k.x === a.x && k.y === a.y || k.x === b.x && k.y === b.y ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : k); }
        else { const p0 = n[i - 1] || a, p3 = n[i + 2] || b, c1 = { x: a.x + (b.x - p0.x) / 6, y: a.y + (b.y - p0.y) / 6 }, c2 = { x: b.x - (p3.x - a.x) / 6, y: b.y - (p3.y - a.y) / 6 };
          d += `C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${b.x} ${b.y}`; mids.push({ x: (a.x + 3 * c1.x + 3 * c2.x + b.x) / 8, y: (a.y + 3 * c1.y + 3 * c2.y + b.y) / 8 }); }
      }
      return { d, mids, tag: mids[Math.floor((mids.length - 1) / 2)] };
    }
    for (const cab of cables) if (cab.bend) { const a = pos(cab.from), b = pos(cab.to); cab.pts = [{ x: Math.round((a.x + b.x) / 2 + cab.bend.x), y: Math.round((a.y + b.y) / 2 + cab.bend.y) }]; delete cab.bend; }
    const describeCable = (cab) => nameOf(dev(cab.from.dev)) + ' ' + port(cab.from).label + ' to ' + nameOf(dev(cab.to.dev)) + ' ' + port(cab.to).label;
    const persist = () => { if (cfg.onChange) cfg.onChange({ devices: devs.map(({ _in, ...d }) => d), cables }); };
    const changed = () => { live = null; stopLoop(); report.textContent = ''; if (sel && !cables.includes(sel)) select(null); persist(); };
    function unplug(cab) { const i = cables.indexOf(cab); if (i < 0) return; cables.splice(i, 1); if (cfg.onUnplug) cfg.onUnplug(1); say('Unplugged ' + describeCable(cab) + '.'); changed(); draw(); }
    function select(cab) { sel = cab; drawTools(); }
    function drawTools() {
      tools.textContent = '';
      const seg = (cur, set) => h('span', { class: 'seg', role: 'group', 'aria-label': 'Cable shape' }, STYLES.map(([k, label]) => h('button', { class: 'btn small', type: 'button', 'aria-pressed': String(cur === k), onclick: () => set(k) }, label)));
      if (!sel) {
        tools.append(h('span', { class: 'ct-name' }, 'All cables'), seg(null, (k) => { cables.forEach((x) => { x.style = k; if (k !== 'curve' && x.pts) x.pts.forEach((q) => { q.x = snap(x, q.x); q.y = snap(x, q.y); }); }); persist(); draw(); say('All cables set to ' + k + '. Drag any cable to add a bend.'); }),
          h('button', { class: 'btn small', type: 'button', onclick: () => { cables.forEach((x) => { delete x.pts; delete x.style; }); persist(); draw(); say('All cables are hanging naturally again.'); } }, 'Remove all bends'));
        return;
      }
      const cab = sel, lab = h('input', { type: 'text', class: 'ct-label', maxlength: 14, placeholder: 'Label, e.g. VOX 1', 'aria-label': 'Cable label', value: cab.label || '', oninput: () => { cab.label = lab.value.trim() || undefined; persist(); draw(); } });
      tools.append(h('span', { class: 'ct-name' }, describeCable(cab) + ' · ' + CABLE[cab.type]),
        seg(cab.style || 'curve', (k) => { cab.style = k; (cab.pts || []).forEach((q) => { q.x = snap(cab, q.x); q.y = snap(cab, q.y); }); persist(); draw(); drawTools(); }),
        h('button', { class: 'btn small', type: 'button', disabled: !(cab.pts && cab.pts.length), onclick: () => { delete cab.pts; persist(); draw(); drawTools(); } }, 'Remove bends'), lab,
        h('button', { class: 'btn small danger', type: 'button', onclick: () => unplug(cab) }, 'Unplug'),
        h('button', { class: 'btn small', type: 'button', onclick: () => { select(null); draw(); } }, 'Done'));
    }
    const onKey = (e) => {
      if (!sel || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !document.body.contains(svg)) return;
      if (e.key === 'Escape') { select(null); draw(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); unplug(sel); }
    };
    document.addEventListener('keydown', onKey); SP.cleanup.push(() => document.removeEventListener('keydown', onKey));
    function stopLoop() { if (loopH) { loopH.stop(); loopH = null; } }
    SP.cleanup.push(stopLoop);

    function draw() {
      gDev.textContent = ''; gCab.textContent = ''; gPort.textContent = '';
      for (const d of devs) {
        const g = GEAR[d.kind];
        gDev.append(s('g', { class: 'dev' + (live && live.playing.includes(d.id) ? ' play' : ''), transform: `translate(${d.x} ${d.y})`, 'data-id': d.id },
          s('rect', { class: 'body', width: g.w, height: g.h, rx: 7 }), art(g),
          cfg.sandbox ? s('g', { class: 'dev-x', transform: `translate(${g.w - 2} 2)`, 'data-id': d.id, role: 'button', 'aria-label': 'Remove ' + nameOf(d) }, s('circle', { r: 10 }), s('path', { d: 'M-4 -4l8 8M4 -4l-8 8' })) : null));
        gPort.append(s('text', { class: 'name', x: d.x + g.w / 2, y: d.y + g.h + 17 }, nameOf(d)));
        for (const p of g.ports) {
          const ref = { dev: d.id, port: p.id };
          gPort.append(s('g', { class: `port ${p.dir} ${p.level}${same(armed, ref) ? ' armed' : ''}${sel && (same(sel.from, ref) || same(sel.to, ref)) ? ' sel' : ''}`, transform: `translate(${d.x + p.x} ${d.y + p.y})`, 'data-dev': d.id, 'data-port': p.id },
            s('title', {}, nameOf(d) + ' ' + p.label + (p.dir === 'out' ? ' (output)' : ' (input)')),
            s('circle', { class: 'hit', r: 17 }), s('circle', { class: 'sock', r: 10 }), glyph(p), s('text', { class: 'plabel', y: -16 }, p.label)));
        }
      }
      const tags = [];
      for (const cab of sel ? cables.filter((x) => x !== sel).concat(sel) : cables) {
        const g = geom(cab), lv = port(cab.from).level, on = cab === sel, i = cables.indexOf(cab);
        gCab.append(s('path', { class: 'cable-hit', d: g.d, 'data-i': i }, s('title', {}, describeCable(cab) + '. Click to select, drag to bend.')), s('path', { class: 'cable ' + lv + (on ? ' on' : sel ? ' dim' : ''), d: g.d }));
        if (live && live.out[cab.from.dev + ':' + cab.from.port]) gCab.append(s('path', { class: 'pulse', d: g.d }));
        if (cab.label) tags.push(s('g', { class: 'ctag' + (sel && !on ? ' dim' : ''), transform: `translate(${g.tag.x} ${g.tag.y - 17})` }, s('rect', { x: -(cab.label.length * 3.6 + 7), y: -9, width: cab.label.length * 7.2 + 14, height: 18, rx: 3 }), s('text', { y: 4 }, cab.label)));
        if (on && !probe) {
          g.mids.forEach((m, k) => gPort.append(s('circle', { class: 'wp add', cx: m.x, cy: m.y, r: 6, 'data-seg': k }, s('title', {}, 'Drag to add a bend here'))));
          (cab.pts || []).forEach((q, k) => gPort.append(s('circle', { class: 'wp', cx: q.x, cy: q.y, r: 7, 'data-k': k }, s('title', {}, 'Drag to move this bend. Double-click to remove it.'))));
        }
      }
      gCab.append(...tags);
    }

    function connect(a, b) {
      const pa = port(a), pb = port(b);
      if (a.dev === b.dev) return say('Those two sockets are on the same box. A cable carries signal from one box to the next.', 'bad');
      if (pa.dir === pb.dir) return say(pa.dir === 'out' ? 'Those are both outputs. Signal leaves an output and enters an input, like piping one program into the next.' : 'Those are both inputs, so nothing is sending. Start from an output (filled socket).', 'bad');
      if (busy(a) || busy(b)) return say('One of those sockets already has a cable. Select that cable and choose Unplug first.', 'bad');
      const type = cableFor(pa, pb);
      if (!type) return say('No cable fits both of those. Speakon sockets carry amplifier power and only mate with other Speakons. That is deliberate: it stops speaker-level power reaching a mixer or mic input.', 'bad');
      const from = pa.dir === 'out' ? a : b, to = pa.dir === 'out' ? b : a;
      cables.push({ from, to, type });
      say('Connected ' + nameOf(dev(from.dev)) + ' ' + port(from).label + ' to ' + nameOf(dev(to.dev)) + ' ' + port(to).label + ' with a ' + CABLE[type] + '.', 'ok');
      changed();
    }

    const loc = (e) => { const m = svg.getScreenCTM().inverse(); return { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f }; };
    svg.addEventListener('pointerdown', (e) => {
      const t = e.target, pe = t.closest('.port'), we = t.closest('.wp');
      if (we && sel) {
        e.preventDefault(); const p = loc(e); let k;
        if (we.dataset.seg != null) { k = +we.dataset.seg; sel.pts = sel.pts || []; sel.pts.splice(k, 0, { x: snap(sel, p.x), y: snap(sel, p.y) }); drag = { pt: sel.pts[k], cab: sel, moved: true }; draw(); }
        else { k = +we.dataset.k; drag = { pt: sel.pts[k], cab: sel, moved: false }; }
        svg.setPointerCapture(e.pointerId); return;
      }
      if (pe) {
        e.preventDefault(); const ref = { dev: pe.dataset.dev, port: pe.dataset.port };
        if (probe) return describe(ref);
        if (armed && !same(armed, ref)) { const a = armed; armed = null; connect(a, ref); draw(); return; }
        if (busy(ref)) { const cab = cables.find((x) => same(x.from, ref) || same(x.to, ref)); select(cab); draw(); return say('That socket is in use by the selected cable. Choose Unplug to free it.'); }
        drag = { cable: ref, moved: false, start: loc(e) }; svg.setPointerCapture(e.pointerId); return;
      }
      const ce = t.closest('.cable-hit'); if (ce) { e.preventDefault(); drag = { grab: cables[+ce.dataset.i], start: loc(e) }; svg.setPointerCapture(e.pointerId); return; }
      const xe = t.closest('.dev-x');
      if (xe) { const id = xe.dataset.id; for (let i = cables.length; i--;) if (cables[i].from.dev === id || cables[i].to.dev === id) cables.splice(i, 1); devs.splice(devs.indexOf(dev(id)), 1); armed = null; changed(); draw(); return; }
      const de = t.closest('.dev');
      if (de) { const d = dev(de.dataset.id), p = loc(e); drag = { d, dx: p.x - d.x, dy: p.y - d.y }; svg.setPointerCapture(e.pointerId); return; }
      if (sel) { select(null); draw(); }
    });
    svg.addEventListener('pointermove', (e) => {
      if (!drag) return; const p = loc(e);
      if (drag.grab) {
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) < 7) return;
        const cab = drag.grab, g = geom(cab); let k = 0, best = 1e9; g.mids.forEach((m, i) => { const dd = Math.hypot(m.x - drag.start.x, m.y - drag.start.y); if (dd < best) { best = dd; k = i; } });
        cab.pts = cab.pts || []; cab.pts.splice(k, 0, { x: p.x, y: p.y }); if (sel !== cab) select(cab); drag = { pt: cab.pts[k], cab, moved: true };
      }
      if (drag.pt) { drag.pt.x = snap(drag.cab, Math.max(8, Math.min(W - 8, p.x))); drag.pt.y = snap(drag.cab, Math.max(8, Math.min(H - 8, p.y))); drag.moved = true; draw(); return; }
      if (drag.cable) { if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 8) drag.moved = true; if (drag.moved) tmp.setAttribute('d', hang(pos(drag.cable), p)); }
      else { const g = GEAR[drag.d.kind]; drag.d.x = Math.max(4, Math.min(W - g.w - 4, p.x - drag.dx)); drag.d.y = Math.max(4, Math.min(H - g.h - 24, p.y - drag.dy)); drag.movedDev = true; draw(); }
    });
    const end = (e) => {
      if (!drag) return; const dg = drag; drag = null; tmp.removeAttribute('d');
      if (dg.grab) { select(sel === dg.grab ? null : dg.grab); if (sel) say('Selected ' + describeCable(sel) + '. Drag it to add bends, or use the cable tools below the bench.'); draw(); return; }
      if (dg.pt) {
        const now = Date.now(), pts = dg.cab.pts || [];
        if (dg.moved) { persist(); drawTools(); }
        else if (lastTap.pt === dg.pt && now - lastTap.t < 400) { pts.splice(pts.indexOf(dg.pt), 1); if (!pts.length) delete dg.cab.pts; persist(); drawTools(); say('Bend removed.'); }
        lastTap = { pt: dg.pt, t: dg.moved ? 0 : now }; draw(); return;
      }
      if (dg.cable) {
        const el = document.elementFromPoint(e.clientX, e.clientY), pe = el && el.closest && el.closest('.port');
        const ref = pe && { dev: pe.dataset.dev, port: pe.dataset.port };
        if (ref && !same(ref, dg.cable)) connect(dg.cable, ref);
        else if (!dg.moved) { armed = dg.cable; say('Socket selected. Now tap the socket you want to connect it to.'); }
      } else if (dg.movedDev) persist();
      draw();
    };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);


    function describe(ref) {
      const out = simulate(devs, cables), p = port(ref), x = p.dir === 'out' ? out[ref.dev + ':' + ref.port] : dev(ref.dev)._in[p.id];
      const where = nameOf(dev(ref.dev)) + ' ' + p.label;
      if (cfg.onProbe) cfg.onProbe();
      if (!x) return say('Probe on ' + where + ': no signal here.', 'bad');
      const names = [...x.src].map((id) => nameOf(dev(id))).join(', ');
      say('Probe on ' + where + ': signal present from ' + names + ' (' + (x.weak ? 'far too weak, mic level into a line input' : x.band === 'low' ? 'bass only' : x.band === 'high' ? 'mids and highs only' : 'full range') + ').', 'ok');
    }
    function test() {
      stopLoop(); const r = evaluate(devs, cables, cfg); live = r; draw();
      const ok = !r.issues.length;
      report.textContent = '';
      report.append(h('div', { class: 'note ' + (ok ? 'ok' : 'bad') },
        h('p', {}, h('b', {}, ok ? 'Everything works. ' : r.playing.length ? 'Some sound, but there are problems. ' : 'No usable sound yet. '), ok ? 'Every speaker is receiving every source at the right level.' : 'Fix these and test again:'),
        ok ? null : h('ul', {}, r.issues.map((i) => h('li', {}, i))),
        r.loads.length ? h('p', { style: 'margin-top:10px' }, 'Amp loads: ' + r.loads.join('; ') + '.') : null));
      say(ok ? 'System is live.' : 'Test finished. See the notes below the bench.', ok ? 'ok' : 'bad');
      if (r.playing.length) { loopH = SP.audio.loop(r.low, r.high); const mine = loopH; setTimeout(() => { if (loopH === mine) { stopLoop(); live = null; draw(); } }, 5600); }
      if (cfg.onTest) cfg.onTest(r);
    }

    const bar = h('div', { class: 'bench-bar' },
      h('button', { class: 'btn primary', type: 'button', onclick: test }, SP.icon('play'), 'Power on and test'),
      h('button', { class: 'btn', type: 'button', onclick: () => { if (cfg.onUnplug) cfg.onUnplug(cables.length); cables.length = 0; armed = null; say('All cables removed.'); changed(); draw(); } }, 'Unplug everything'),
      h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: (e) => { probe = !probe; armed = null; e.currentTarget.setAttribute('aria-pressed', String(probe)); e.currentTarget.classList.toggle('on', probe); svg.classList.toggle('probing', probe); say(probe ? 'Probe is on. Tap any socket to see whether signal is present there. Tap Probe again to go back to cabling.' : 'Probe is off. Back to cabling.'); draw(); } }, 'Probe'),
      cfg.hints ? h('button', { class: 'btn', type: 'button', onclick: () => { say('Hint: ' + cfg.hints[hintI % cfg.hints.length]); hintI++; if (cfg.onHint) cfg.onHint(); } }, 'Hint') : null,
      status);
    if (cfg.sandbox) {
      const groups = {}; for (const k in GEAR) (groups[GEAR[k].group] = groups[GEAR[k].group] || []).push(k);
      root.append(h('div', { class: 'palette', role: 'group', 'aria-label': 'Add gear' }, Object.values(groups).flat().map((k) => h('button', { class: 'btn small', type: 'button', onclick: () => {
        const n = devs.filter((d) => d.kind === k).length, g = GEAR[k];
        devs.push({ id: 'd' + (++seq) + Date.now().toString(36), kind: k, name: n ? g.name.split(',')[0] + ' ' + (n + 1) : undefined, x: 30 + ((seq * 67) % (W - g.w - 60)), y: 24 + ((seq * 113) % (H - g.h - 70)) });
        changed(); draw();
      } }, '+ ' + GEAR[k].name))));
    }
    root.append(h('div', { class: 'bench-wrap' }, h('div', { class: 'bench-scroll' }, svg), tools, bar),
      h('p', { class: 'swipe' }, 'Swipe the bench sideways to see all the gear.'),
      h('div', { class: 'keys' },
        h('span', {}, h('i', { class: 'o' }), 'Output'), h('span', {}, h('i', { class: 'i' }), 'Input'),
        h('span', {}, h('i', { class: 'lv-mic' }), 'Mic level'), h('span', {}, h('i', { class: 'lv-line' }), 'Line level'), h('span', {}, h('i', { class: 'lv-spk' }), 'Speaker level')),
      report);
    draw(); drawTools();
    return { test };
  }, check: (cfg) => evaluate(cfg.devices.map((d) => Object.assign({}, d)), cfg.cables || [], cfg).issues };

  SP.viewSandbox = function (root) {
    const saved = SP.store.data.sandbox;
    root.append(h('h1', {}, 'Sandbox'),
      h('p', { style: 'margin:14px 0 24px;font-size:1.1rem;color:var(--ink-2)' }, 'An empty stage and a full gear cupboard. Add as many mixers, amps and speakers as you like, wire them any way you want, then power on. The test tells you what works, what is silent, and the load on every amp channel. Your rig is saved in this browser.'));
    SP.wiring.mount(root, {
      sandbox: true, height: 680,
      devices: saved ? saved.devices : [{ id: 'm1', kind: 'mic', x: 40, y: 60 }, { id: 'mx', kind: 'mixer', x: 240, y: 40 }, { id: 'p1', kind: 'ptop', x: 720, y: 60 }],
      cables: saved ? saved.cables : [],
      onChange(st) { SP.store.data.sandbox = st; SP.store.save(); },
    });
  };
})();
