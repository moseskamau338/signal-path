/* Stage 2: signal as data. Levels, balanced lines, connectors and cables. */
(function () {
  const { h, s } = SP;
  const INK = '#191e23', INK2 = '#4b4f48', MIC = '#1c7a59', LINE = '#c27a00', BAD = '#b3311c';
  const lv = ['Mic level (a few thousandths of a volt)', 'Line level (about one volt)', 'Speaker level (tens of volts, real power)'];

  const levels = SP.quiz([
    { prompt: 'The output of a vocal microphone', options: lv, answer: 0, why: 'A mic turns air movement into a tiny voltage. It needs a preamp before anything else can use it.' },
    { prompt: 'The main output of a mixer', options: lv, answer: 1, why: 'A mixer lifts everything to line level and sends line level out.' },
    { prompt: 'The output terminals of a power amplifier', options: lv, answer: 2, why: 'An amp’s whole job is to turn line level into enough power to move speaker cones.' },
    { prompt: 'The output of a crossover or an equaliser', options: lv, answer: 1, why: 'Processors sit between the mixer and the amp, and they work at line level in and out.' },
    { prompt: 'The input socket on a passive speaker (one with no power cable)', options: lv, answer: 2, why: 'A passive speaker has no amplifier inside, so it must be fed speaker level from an external amp.' },
    { prompt: 'The input socket on a powered speaker (one with a power cable)', options: lv, answer: 1, why: 'A powered speaker has its own amp built in, so you feed it line level straight from the mixer.' },
    { prompt: 'What does the GAIN knob at the top of a mixer channel do?', options: ['Raises a mic-level signal up to line level', 'Sets how loud the speakers are', 'Adds bass', 'Switches the channel on'], answer: 0, why: 'Gain controls the preamp: the first and biggest boost, from mic level to line level. Stage 4 is all about setting it well.' },
    { prompt: 'What happens if you plug an amplifier’s speaker output into a mixer input?', options: ['It works, just quietly', 'It can destroy the mixer input', 'Nothing at all', 'It sounds better'], answer: 1, why: 'Speaker level is thousands of times stronger than a mic input expects. This is the one mistake that breaks gear instantly.' },
  ]);

  function balanced(root, api) {
    const st = { bal: false, len: 30, heard: [false, false] }; let tone = null, hum = null, raf;
    const cv = h('canvas', { class: 'cv', width: 960, height: 330, role: 'img', 'aria-label': 'Signal and noise travelling along a cable' });
    const lo = h('output', {}, '30 m');
    const tasks = SP.tasks([
      'Set the cable to <b>30 m or longer</b>, choose <b>Unbalanced</b>, and listen.',
      'Switch to <b>Balanced</b> and listen again with the same length.',
      'Answer the question below.',
    ], () => { stopAll(); api.complete(3); });
    const noise = () => (st.bal ? 0 : st.len / 50);
    function stopAll() { if (tone) tone.stop(); if (hum) hum.stop(); tone = hum = null; }
    const listen = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      stopAll(); tone = SP.audio.tone(440, -20); if (!st.bal) hum = SP.audio.hum(-52 + st.len * 0.66);
      setTimeout(stopAll, 2600);
      if (st.len >= 30) { if (!st.bal) tasks.mark(0); else if (tasks.done[0]) tasks.mark(1); }
    } }, SP.icon('play'), 'Listen to what arrives');
    const mode = (bal, label) => h('button', { class: 'btn', type: 'button', 'aria-pressed': String(st.bal === bal), onclick: (e) => { st.bal = bal; e.target.parentNode.querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-pressed', String((i === 1) === bal)); b.classList.toggle('primary', (i === 1) === bal); }); } }, label);
    const opts = ['A jack plug with one ring (TS)', 'An XLR, or a jack plug with two rings (TRS)', 'Any cable, if it is thick enough'].map((t, i) => h('button', { class: 'opt', type: 'button', onclick: (e) => {
      if (i === 1) { e.target.classList.add('right'); tasks.mark(2); } else { e.target.classList.add('wrong'); e.target.disabled = true; }
    } }, t));
    const m1 = mode(false, 'Unbalanced'), m2 = mode(true, 'Balanced'); m1.classList.add('primary');
    root.append(h('div', { class: 'panel' }, cv,
      h('div', { class: 'row', style: 'margin-top:16px', role: 'group', 'aria-label': 'Cable type' }, m1, m2),
      h('div', { class: 'ctl' }, h('label', { for: 'bl' }, 'Cable length'), h('input', { type: 'range', id: 'bl', min: 1, max: 50, value: 30, oninput: (e) => { st.len = +e.target.value; lo.textContent = st.len + ' m'; } }), lo),
      h('div', { class: 'row', style: 'margin-top:16px' }, listen), tasks.el,
      h('h3', { style: 'margin-top:26px' }, 'A balanced connection needs three contacts. Which connectors have three?'), h('div', { class: 'opts' }, opts)));
    const c = cv.getContext('2d');
    (function frame(ms) {
      const t = ms / 1000, n = st.bal ? st.len / 50 : noise(); c.clearRect(0, 0, 960, 330);
      const sig = (x) => Math.sin((x - t * 120) / 26), nz = (x) => (st.len / 50) * (0.8 * Math.sin((x + t * 40) / 7) + 0.5 * Math.sin((x - t * 90) / 3.1));
      const trace = (y, fn, col, label) => {
        c.strokeStyle = '#cbc3ad'; c.lineWidth = 1; c.beginPath(); c.moveTo(250, y); c.lineTo(940, y); c.stroke();
        c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); for (let x = 250; x <= 940; x += 2) { const yy = y - 30 * fn(x); x === 250 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke();
        c.fillStyle = INK; c.font = '600 15px Barlow, sans-serif'; c.fillText(label[0], 16, y - 4); c.fillStyle = INK2; c.font = '400 13px Barlow, sans-serif'; c.fillText(label[1], 16, y + 14);
      };
      if (st.bal) {
        trace(58, (x) => sig(x) + nz(x), MIC, ['Wire 1: signal', 'plus the noise it picked up']);
        trace(165, (x) => -sig(x) + nz(x), LINE, ['Wire 2: signal flipped', 'plus the very same noise']);
        trace(272, (x) => sig(x), INK, ['Arrives: wire 1 minus wire 2', 'noise cancels, signal doubles']);
      } else {
        trace(58, sig, MIC, ['Signal sent', 'clean at the source']);
        trace(165, nz, BAD, ['Noise picked up', 'more cable, more noise']);
        trace(272, (x) => sig(x) + nz(x), INK, ['Arrives', 'signal and noise, stuck together']);
      }
      raf = requestAnimationFrame(frame);
    })(0);
    SP.cleanup.push(() => { cancelAnimationFrame(raf); stopAll(); });
  }

  /* Connector drawings */
  const frame = (...k) => s('svg', { viewBox: '0 0 340 150', role: 'img' }, s('rect', { width: 340, height: 150, rx: 8, fill: '#f4f0e6', stroke: '#cbc3ad' }), k);
  const st = { fill: '#fcfaf4', stroke: INK, 'stroke-width': 2 };
  const jack = (rings, small) => () => { const w = small ? 60 : 110; return frame(
    s('rect', Object.assign({ x: 40, y: small ? 55 : 45, width: 120, height: small ? 40 : 60, rx: 8 }, st)),
    s('rect', Object.assign({ x: 160, y: small ? 68 : 63, width: w, height: small ? 14 : 24 }, st)),
    s('path', Object.assign({ d: small ? `M${160 + w} 68l16 3v8l-16 3z` : `M${160 + w} 63l26 6v12l-26 6z` }, st)),
    Array.from({ length: rings }, (_, i) => s('rect', { x: 160 + w - 14 - i * 20, y: small ? 68 : 63, width: 5, height: small ? 14 : 24, fill: INK }))); };
  const xlr = (male) => () => frame(s('circle', Object.assign({ cx: 170, cy: 75, r: 56 }, st)), s('circle', { cx: 170, cy: 75, r: 44, fill: male ? '#e9e3d3' : INK }),
    [[148, 88], [192, 88], [170, 52]].map(([x, y]) => s('circle', { cx: x, cy: y, r: male ? 6 : 7, fill: male ? INK : '#fcfaf4' })), s('rect', { x: 162, y: 16, width: 16, height: 10, fill: INK }));
  const speakon = () => frame(s('circle', { cx: 170, cy: 75, r: 56, fill: '#1d5fc0', stroke: INK, 'stroke-width': 2 }), s('circle', Object.assign({ cx: 170, cy: 75, r: 38 }, st)), s('circle', { cx: 170, cy: 75, r: 20, fill: INK }),
    s('rect', { x: 120, y: 68, width: 16, height: 14, fill: INK }), s('rect', { x: 204, y: 68, width: 16, height: 14, fill: INK }));
  const rca = () => frame(s('rect', { x: 60, y: 50, width: 110, height: 50, rx: 10, fill: '#b3311c', stroke: INK, 'stroke-width': 2 }), s('rect', Object.assign({ x: 170, y: 56, width: 40, height: 38 }, st)), s('rect', { x: 210, y: 69, width: 34, height: 12, fill: INK }));
  const names = ['XLR', 'Quarter-inch jack, two rings (TRS)', 'Quarter-inch jack, one ring (TS)', 'Speakon', 'RCA (phono)', '3.5 mm mini-jack'];
  const pick = (...i) => i.map((n) => names[n]);

  const connectors = SP.quiz([
    { prompt: 'What is this connector?', art: xlr(true), options: pick(0, 3, 4, 1), answer: 0, why: 'Three pins in a round shell: XLR, the standard for microphones and balanced line signals. It locks in place.' },
    { prompt: 'This XLR has pins. Is it an output or an input?', art: xlr(true), options: ['Output: signal comes out of pins', 'Input: signal goes into pins'], answer: 0, why: 'On equipment, pins point the way the signal flows. Pins are outputs, holes are inputs.' },
    { prompt: 'What is this connector?', art: jack(2), options: pick(2, 1, 5, 4), answer: 1, why: 'Two black rings split the plug into three contacts: tip, ring and sleeve. Three contacts means it can carry a balanced signal.' },
    { prompt: 'What is this connector?', art: jack(1), options: pick(1, 2, 0, 5), answer: 1, why: 'One ring, two contacts: tip and sleeve. It is unbalanced, used for guitars and short instrument runs.' },
    { prompt: 'What is this connector?', art: speakon, options: pick(0, 4, 3, 1), answer: 2, why: 'Speakon: a chunky twist-lock connector made only for speaker-level power. It cannot be plugged into a mic or line socket by mistake.' },
    { prompt: 'What is this connector?', art: rca, options: pick(4, 5, 2, 3), answer: 0, why: 'RCA is a home-audio connector, unbalanced. You meet it on DVD players, DJ gear and some mixer “tape” sockets.' },
    { prompt: 'What is this connector?', art: jack(2, true), options: pick(1, 5, 4, 0), answer: 1, why: 'The headphone plug on phones and laptops. Small and unbalanced, with left and right sharing one plug.' },
    { prompt: 'Why do amplifiers and speakers use Speakon instead of jack plugs?', options: ['It locks, handles high current, and cannot be confused with line-level sockets', 'It sounds better', 'It is cheaper', 'It carries stereo'], answer: 0, why: 'Speaker cables carry real power. A connector that locks and only fits speaker sockets prevents both accidents and damage.' },
  ]);

  const cab = ['XLR mic cable (balanced)', 'TRS jack cable (balanced)', 'TS instrument cable (unbalanced)', 'Speakon speaker cable', 'Mini-jack to two jacks (stereo breakout)', 'Do not connect these'];
  const job = (prompt, answer, why) => ({ prompt, options: cab, answer, why });
  const cables = SP.quiz([
    job('Vocal microphone to a mixer channel, 8 m', 0, 'Mic signals are tiny, so they always travel on balanced XLR.'),
    job('Mixer main output (XLR) to a power amp input, 15 m', 0, 'Line level over a long run: balanced XLR keeps the hum out.'),
    job('Power amp output to a passive speaker', 3, 'Speaker level needs thick wire and a locking Speakon.'),
    job('Phone headphone socket to two mixer channels', 4, 'A stereo breakout splits the phone’s left and right onto two jacks, one per channel.'),
    job('Electric guitar to a guitar amp, 3 m', 2, 'Guitars are unbalanced by design. Keep the cable short and it is fine.'),
    job('Power amp speaker output to a mixer channel, “to record the sound”', 5, 'Never. Speaker level into a mixer input destroys the input. Record from a mixer output instead.'),
    job('Mixer AUX output (jack socket) to a powered stage monitor, 10 m', 1, 'A jack-to-jack run at line level: use TRS so the 10 m stays balanced and quiet.'),
    job('First passive speaker’s LINK socket to a second passive speaker', 3, 'Linking speakers is still speaker level, so it is still Speakon.'),
    job('Crossover output to a power amp input, inside the same rack', 0, 'Rack processors use XLR in and out at line level.'),
    job('You have run out of speaker cable. Mic cable with adapters, from a 1,000 W amp to a speaker?', 5, 'Mic cable wire is hair-thin. Under amplifier power it heats up, wastes power and can melt. Only use proper speaker cable.'),
  ]);

  SP.stages.push({
    title: 'Signal as data', blurb: 'The same sound travels through a system at three very different strengths. Knowing which is which keeps gear safe and quiet.',
    levels: [
      { id: 'levels', title: 'Three signal levels', xp: 40, terms: ['miclevel', 'linelevel', 'spklevel', 'preamp'], mount: levels,
        takeaway: 'Throughout this course, green means mic level, amber means line level and blue means speaker level.',
        brief: '<p>A signal changes strength three times on its way from a singer to the audience.</p><p><b>Mic level</b> is what a microphone produces: a few thousandths of a volt. <b>Line level</b> is the working strength between boxes, around one volt. <b>Speaker level</b> is what an amplifier sends to a speaker: tens of volts with enough current to do physical work.</p><p>For each socket below, say which level it carries.</p><div class="it"><b>In everyday terms:</b> picture three sizes of water pipe: a drinking straw, a garden hose and a fire hose. Each is fine on its own. Connect the fire hose to the drinking straw and something bursts.</div>' },
      { id: 'balanced', title: 'Balanced and unbalanced', xp: 50, terms: ['balanced'], mount: balanced,
        takeaway: 'Use balanced cables for every mic and for every line run longer than a few metres.',
        brief: '<p>Any cable is also an antenna. It picks up hum from power cables, lights and phones, and the longer it is, the more it collects.</p><p>A <b>balanced</b> cable carries the signal twice: once normally and once flipped upside down. Both wires pick up the same noise. At the far end the input flips the second wire back and adds them, so the signal doubles and the noise cancels itself out.</p><div class="it"><b>In everyday terms:</b> it is the trick behind noise-cancelling headphones. They capture the unwanted noise, flip it, and add it back so it cancels itself, leaving only what you wanted to hear.</div>' },
      { id: 'connectors', title: 'Know your connectors', xp: 40, terms: ['xlr', 'trs', 'speakon'], mount: connectors,
        takeaway: 'You can now read the back of almost any piece of sound gear by the shape of its sockets.',
        brief: '<p>You can tell what a socket carries by its shape. Six connectors cover nearly everything you will meet on a stage.</p>' },
      { id: 'cables', title: 'Pick the right cable', xp: 70, project: true, terms: [], mount: cables,
        takeaway: 'Two answers were “do not connect”. Knowing when to refuse a connection is part of the job.',
        brief: '<p>It is set-up day and ten connections need making. Choose the right cable for each, and say so when a connection should not be made at all.</p>' },
    ],
  });
})();
