/* Gear catalogue and signal simulator. Gear is data: add an entry to GEAR and it works in every level and in the sandbox. */
import { s } from './svgstr.js';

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

export const GEAR = ({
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


export const artStr = (g) => art(g).flat(Infinity).join('');
export const glyphStr = (p) => glyph(p).flat(Infinity).join('');
export { CABLE, cableFor, simulate, evaluate, nameOf };
