/* Stage 4: gain structure. Stage 5: the mixer. */
(function () {
  const { h, s } = SP;
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', LINE = '#c27a00';
  let playing = null;
  const stopAudio = () => { if (playing) { playing.h.stop(); if (playing.off) playing.off(); playing = null; } };
  const listenBtn = (label, start) => {
    const b = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: () => {
      const mine = playing && playing.b === b; stopAudio(); if (mine) return;
      playing = { b, h: start(), off: () => b.setAttribute('aria-pressed', 'false') }; b.setAttribute('aria-pressed', 'true');
    } }, SP.icon('play'), label);
    return b;
  };

  /* A level meter in dB below clipping. */
  function meter() {
    const bar = h('i', {}), txt = h('output', {}), el = h('div', { class: 'meter-row' }, h('div', { class: 'meter', role: 'img', 'aria-label': 'Level meter' }, bar), txt);
    return { el, set(L, shown) { const v = Math.max(0, Math.min(1, (L + 48) / 60)); bar.style.width = v * 100 + '%'; bar.className = shown > 0 ? 'clip' : shown > -6 ? 'hot' : shown < -18 ? 'low' : ''; txt.textContent = shown > 0 ? 'CLIP' : Math.round(shown) + ' dB'; } };
  }
  function strip(label, note, srcDb, id, onChange) {
    let gain = 10; const m = meter(), out = h('output', {}, '10 dB'), L = () => srcDb + gain;
    const sl = h('input', { type: 'range', id, min: 0, max: 60, value: gain, oninput: () => { gain = +sl.value; out.textContent = gain + ' dB'; if (playing && playing.b === btn) playing.h.set(0, L()); if (onChange) onChange(L()); } });
    const btn = listenBtn('Listen', () => SP.audio.preamp(L()));
    const iv = setInterval(() => m.set(L() - Math.random() * 5, L()), 130); SP.cleanup.push(() => clearInterval(iv));
    const el = h('div', { class: 'strip' }, h('h3', {}, label), h('p', { style: 'color:var(--ink-2);margin:4px 0 0' }, note),
      h('div', { class: 'ctl' }, h('label', { for: id }, 'GAIN'), sl, out), m.el, h('p', { style: 'margin:12px 0 0' }, btn));
    return { el, L, btn };
  }
  const scale = () => h('p', { class: 'scale' }, 'Meter guide: green is healthy, amber is getting close, red is clipping. Aim for peaks between −18 and −6 dB.');

  function gainLab(root, api) {
    const tasks = SP.tasks([
      'Press <b>Listen</b>.',
      'Turn the gain up until the meter goes <b>red</b>. That crunchy sound is clipping.',
      'Turn the gain down until the level is below <b>−30 dB</b>. The system turns it back up later, and the hiss comes up with it.',
      'Settle with the level between <b>−18 and −6 dB</b>: clean and quiet.',
    ], () => { stopAudio(); api.complete(3); });
    const st = strip('Channel 1: a speaking voice', 'The microphone delivers this voice 40 dB below the level the mixer wants.', -40, 'g1', (L) => {
      if (!playing) return; tasks.mark(0);
      if (L > 0) tasks.mark(1); if (L < -30) tasks.mark(2); if (L >= -18 && L <= -6 && tasks.done[1] && tasks.done[2]) tasks.mark(3);
    });
    st.btn.addEventListener('click', () => tasks.mark(0));
    root.append(h('div', { class: 'panel' }, st.el, scale(), tasks.el));
    SP.cleanup.push(stopAudio);
  }

  function gainProject(root, api) {
    let misses = 0; const fb = h('div', { 'aria-live': 'polite' });
    const strips = [strip('Channel 1: quiet reader', 'A soft voice, far from the mic. Very weak signal.', -52, 'p1'), strip('Channel 2: loud singer', 'A powerful voice, close to the mic.', -30, 'p2'), strip('Channel 3: laptop', 'Already at line level. It needs almost no gain.', -8, 'p3')];
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const bad = strips.map((x, i) => [i + 1, x.L()]).filter(([, L]) => L < -18 || L > -6); fb.textContent = '';
      if (!bad.length) { stopAudio(); check.disabled = true; fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'All three are clean. '), 'Notice the gains are completely different, yet every channel now arrives at the same healthy level.'))); return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
      misses++; fb.append(h('div', { class: 'note bad' }, h('ul', {}, bad.map(([n, L]) => h('li', {}, 'Channel ' + n + (L > -6 ? (L > 0 ? ' is clipping. Turn its gain down.' : ' is too hot. Leave some headroom for loud moments.') : ' is too low. Bring its gain up.'))))));
    } }, 'Check my gains');
    root.append(h('div', { class: 'panel' }, h('div', { class: 'strips' }, strips.map((x) => x.el)), scale(), h('p', { style: 'margin-top:18px' }, check), fb));
    SP.cleanup.push(stopAudio);
  }

  const gainQuiz = SP.quiz([
    { prompt: 'You are setting up a new channel. Which control do you set first?', options: ['The GAIN knob, while watching the meter', 'The fader', 'The EQ', 'The master fader'], answer: 0, why: 'Gain comes first. Get a healthy level into the channel, then use the fader to place it in the mix.' },
    { prompt: 'A channel meter flashes red on loud words. What do you do?', options: ['Turn that channel’s gain down a little', 'Turn the fader down', 'Turn the master down', 'Nothing, red is good'], answer: 0, why: 'Clipping happens at the preamp. A fader further down the chain cannot un-distort it, so the gain must come down.' },
    { prompt: 'What is headroom?', options: ['The safety gap between your normal level and clipping', 'The space above the mixer', 'The loudest the speakers can go', 'A type of reverb'], answer: 0, why: 'Voices and drums have sudden peaks. Headroom is the margin you leave so those peaks do not clip.' },
    { prompt: 'The sound is hissy. The channel gain is nearly at zero while the fader and master are pushed to the top. What is wrong?', options: ['Gain is too low, so everything after it is amplifying noise', 'The cable is too long', 'The speakers are broken', 'The EQ is flat'], answer: 0, why: 'Raise the gain to a healthy meter reading and bring the fader and master back down. Same loudness, far less hiss.' },
    { prompt: 'A fader marked 0 or U (“unity”) means:', options: ['The signal passes through with no boost and no cut', 'The channel is off', 'Maximum volume', 'The channel is muted'], answer: 0, why: 'Unity is the fader’s neutral point. With gain set well, a normal mix has most faders sitting near unity.' },
    { prompt: 'What does the PFL (or SOLO) button on a channel do?', options: ['Sends just that channel to the meters and headphones so you can set its gain', 'Mutes the channel', 'Adds bass', 'Sends the channel to the monitors'], answer: 0, why: 'PFL means “pre-fader listen”. It lets you see and hear one channel’s raw level without changing what the audience hears.' },
    { prompt: 'A laptop plugged into a mic input distorts even with the gain at minimum. Best fix?', options: ['Use a line input, or press the PAD button', 'Turn the laptop up', 'Turn the fader down', 'Add more bass'], answer: 0, why: 'The laptop is already at line level, far too strong for a mic preamp. A line input or a pad reduces it before the preamp.' },
    { prompt: 'A bigger crowd arrives and the whole system needs to be louder. Where do you turn it up?', options: ['The main fader or the amplifiers, leaving the channel gains alone', 'Every channel’s gain', 'The EQ', 'The laptop volume'], answer: 0, why: 'Gains set the health of each signal. Overall loudness is a job for the end of the chain.' },
  ]);

  /* ---- Stage 5 ---- */
  const stripArt = (hi) => () => {
    const k = (y) => s('g', {}, s('circle', { cx: 50, cy: y + 12, r: 11, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 }), s('path', { d: `M50 ${y + 12}V${y + 2}`, stroke: INK, 'stroke-width': 1.6 }));
    const btn = (y) => s('rect', { x: 38, y, width: 24, height: 14, rx: 3, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 });
    const box = { in: [14, 28], gain: [44, 28], hpf: [76, 20], eq: [100, 90], aux: [194, 28], pan: [228, 28], mute: [260, 20], pfl: [286, 20], fader: [312, 100] }[hi];
    return s('svg', { viewBox: '0 0 100 420', role: 'img', style: 'max-width:120px', 'aria-label': 'A mixer channel strip with one control highlighted' },
      s('rect', { x: 20, y: 4, width: 60, height: 412, rx: 6, fill: '#fcfaf4', stroke: INK, 'stroke-width': 1.6 }),
      s('circle', { cx: 50, cy: 28, r: 11, fill: INK }), [[-4, 3], [4, 3], [0, -4]].map(([x, y]) => s('circle', { cx: 50 + x, cy: 28 + y, r: 1.8, fill: '#fff' })),
      k(46), btn(79), k(104), k(132), k(160), k(196), k(230), btn(263), btn(289),
      s('rect', { x: 47, y: 318, width: 6, height: 88, rx: 3, fill: 'none', stroke: INK, 'stroke-width': 1.4 }), s('rect', { x: 38, y: 346, width: 24, height: 14, rx: 3, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 }),
      s('rect', { x: 24, y: box[0], width: 52, height: box[1], rx: 5, fill: 'none', stroke: LINE, 'stroke-width': 4 }));
  };
  const what = 'What is the highlighted control? Signal enters at the top and flows down the strip.';
  const stripQuiz = SP.quiz([
    { prompt: what, art: stripArt('gain'), options: ['GAIN: sets the preamp level', 'PAN: left or right', 'The fader', 'AUX send'], answer: 0, why: 'Gain is always at the top, right after the input socket, because it is the first thing the signal meets.' },
    { prompt: what, art: stripArt('hpf'), options: ['MUTE', 'High-pass filter: removes rumble below about 100 Hz', 'Phantom power', 'PFL'], answer: 1, why: 'The high-pass filter (HPF, or “low cut”) lets highs pass and removes rumble, footsteps and handling noise. Switch it on for every vocal mic.' },
    { prompt: what, art: stripArt('eq'), options: ['Three AUX sends', 'The EQ section: HIGH, MID and LOW tone controls', 'Three gain stages', 'Effects'], answer: 1, why: 'EQ knobs boost or cut a band of frequencies. Straight up at 12 o’clock means no change.' },
    { prompt: what, art: stripArt('aux'), options: ['AUX send: a separate copy of this channel for monitors or effects', 'Master volume', 'Gain', 'Balance'], answer: 0, why: 'An aux send builds a second, independent mix, usually for the stage monitors, without touching the main mix.' },
    { prompt: what, art: stripArt('pan'), options: ['EQ', 'PAN: places the channel between the left and right speakers', 'Gain', 'HPF'], answer: 1, why: 'Leave vocals panned to the centre so everyone hears them, wherever they sit.' },
    { prompt: what, art: stripArt('mute'), options: ['MUTE: silences the channel without moving the fader', 'PAD', 'Record', 'Phantom power'], answer: 0, why: 'Mute any mic that is not in use. Fewer open mics means less noise and less feedback.' },
    { prompt: what, art: stripArt('fader'), options: ['Gain', 'The fader: how much of this channel goes into the main mix', 'Master output', 'Aux'], answer: 1, why: 'The fader is your performance control. Gain is set once; faders are ridden all through the event.' },
    { prompt: 'A singer says “I cannot hear myself”. Which control helps them without changing what the audience hears?', options: ['The channel fader', 'That channel’s AUX send to the monitor', 'The master fader', 'The gain'], answer: 1, why: 'Monitors are fed from aux sends, so each performer’s mix is independent of the main mix.' },
    { prompt: 'A condenser microphone gives no signal at all. Which switch is probably off?', options: ['Phantom power (+48 V)', 'PAN', 'HPF', 'PFL'], answer: 0, why: 'Condenser mics need power, sent up the mic cable by the mixer’s +48 V phantom power switch.' },
  ]);

  function eqLab(root, api) {
    const v = { low: 0, mid: 0, high: 0, hpf: false }; let i = 0, misses = 0, nodes = null;
    const sc = [
      ['The vocal sounds boomy and muddy, like singing into a barrel.', ['lowshelf', 220, 13], () => v.low <= -6 && Math.abs(v.mid) <= 5 && Math.abs(v.high) <= 5, 'Too much low end. Cutting LOW cleared the mud.', 'Listen to the bottom of the sound. Which knob controls that?'],
      ['The sound is harsh and painful, like a cheap megaphone.', ['peaking', 3000, 13], () => v.mid <= -6 && Math.abs(v.low) <= 5 && Math.abs(v.high) <= 5, 'A peak around 3 kHz, where ears are most sensitive. Cutting MID removed the harshness.', 'The problem is in the middle of the range, not at either end.'],
      ['Everything sounds muffled, as if a blanket is over the speakers.', ['highshelf', 3500, -13], () => v.high >= 6 && Math.abs(v.low) <= 5 && Math.abs(v.mid) <= 5, 'The highs were missing. Boosting HIGH brought the clarity back.', 'What is missing: the bottom, the middle or the top?'],
      ['There is a deep rumble under everything, like a truck idling outside.', ['lowshelf', 75, 17], () => v.hpf && Math.abs(v.low) <= 5 && Math.abs(v.mid) <= 5 && Math.abs(v.high) <= 5, 'Rumble sits below anything useful. The high-pass filter removes it without thinning the rest.', 'This is below the reach of the LOW knob. One switch is built for exactly this.'],
    ];
    const cv = h('canvas', { class: 'cv', width: 960, height: 200, role: 'img', 'aria-label': 'Your EQ curve' }), title = h('h3', {}), fb = h('div', { 'aria-live': 'polite' }), outs = {};
    function draw() {
      const c = cv.getContext('2d'); c.clearRect(0, 0, 960, 200); c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 100); c.lineTo(960, 100); c.stroke();
      c.fillStyle = INK2; c.font = '500 13px Barlow, sans-serif'; [['100 Hz', 223], ['1 kHz', 543], ['10 kHz', 863]].forEach(([t, x]) => { c.fillText(t, x - 18, 192); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 176); c.stroke(); });
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
      for (let x = 0; x <= 960; x += 4) {
        const lf = 1.3 + (x / 960) * 3, f = Math.pow(10, lf);
        let g = v.low / (1 + Math.pow(f / 220, 2)) + v.mid * Math.exp(-Math.pow(Math.log2(f / 3000), 2) / 1.4) + v.high / (1 + Math.pow(3500 / f, 2));
        if (v.hpf) g -= 30 / (1 + Math.pow(f / 90, 3));
        const y = 100 - g * 5; x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
    function apply() { draw(); if (!nodes) return; nodes.low.gain.value = v.low; nodes.mid.gain.value = v.mid; nodes.high.gain.value = v.high; nodes.hp.frequency.value = v.hpf ? 130 : 15; }
    function start() {
      const A = SP.audio; if (!A.ready()) return { stop() {} };
      const p = sc[i][1]; nodes = { hp: A.filter('highpass', 15), low: A.filter('lowshelf', 220, 0), mid: A.filter('peaking', 3000, 0, 1), high: A.filter('highshelf', 3500, 0) };
      const entry = A.chain([A.filter(p[0], p[1], p[2], 1), nodes.hp, nodes.low, nodes.mid, nodes.high, A.gainNode(-9)]); apply();
      const lp = A.loop(true, true, entry, true); return { stop() { lp.stop(); nodes = null; } };
    }
    const knob = (k, label) => { outs[k] = h('output', {}, '0 dB'); return SP.ctl(label, { id: 'eq' + k, min: -15, max: 15, value: 0, oninput: (e) => { v[k] = +e.target.value; outs[k].textContent = (v[k] > 0 ? '+' : '') + v[k] + ' dB'; apply(); } }, outs[k]); };
    const hpf = h('button', { class: 'btn', type: 'button', 'aria-pressed': 'false', onclick: () => { v.hpf = !v.hpf; hpf.setAttribute('aria-pressed', String(v.hpf)); apply(); } }, 'High-pass filter');
    function show() { title.textContent = 'Problem ' + (i + 1) + ' of ' + sc.length + ': ' + sc[i][0]; }
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      fb.textContent = '';
      if (sc[i][2]()) {
        stopAudio(); fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Fixed. '), sc[i][3])));
        if (++i >= sc.length) { check.disabled = true; return api.complete(misses === 0 ? 3 : misses <= 3 ? 2 : 1); }
        v.low = v.mid = v.high = 0; v.hpf = false; hpf.setAttribute('aria-pressed', 'false'); root.querySelectorAll('.ctl input').forEach((x) => (x.value = 0)); Object.values(outs).forEach((o) => (o.textContent = '0 dB')); show(); draw();
      } else { misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, 'Not fixed yet. '), sc[i][4] + ' Change one control, and leave the others near zero.'))); }
    } }, 'Check my fix');
    root.append(h('div', { class: 'panel' }, title, h('p', { style: 'margin:14px 0' }, listenBtn('Listen to the channel', start)), cv,
      h('div', { class: 'row', style: 'margin-top:16px' }, hpf), knob('high', 'HIGH'), knob('mid', 'MID (3 kHz)'), knob('low', 'LOW'), h('p', { style: 'margin-top:18px' }, check), fb));
    show(); draw(); SP.cleanup.push(stopAudio);
  }

  function mixProject(root, api) {
    const lv = { kick: 2, bass: 8, keys: 6, vox: -18 }, names = { vox: 'Lead vocal', keys: 'Keys', bass: 'Bass', kick: 'Kick drum' }; let misses = 0;
    const fb = h('div', { 'aria-live': 'polite' }), m = meter(), sum = () => 10 * Math.log10(Object.values(lv).reduce((a, d) => a + Math.pow(10, d / 10), 0)) - 9;
    const upd = () => m.set(sum(), sum());
    const col = (k) => { const o = h('output', {}, lv[k] + ' dB'); return h('div', { class: 'fader' }, h('input', { type: 'range', class: 'v', 'aria-label': names[k] + ' fader', min: -40, max: 10, value: lv[k], oninput: (e) => { lv[k] = +e.target.value; o.textContent = (lv[k] > 0 ? '+' : '') + lv[k] + ' dB'; if (playing) playing.h.set(k, lv[k]); upd(); } }), o, h('b', {}, names[k])); };
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const p = [], others = Math.max(lv.kick, lv.bass, lv.keys), S = sum();
      if (lv.vox < others + 2) p.push('The lead vocal is buried. It carries the words, so it should sit clearly on top of everything else.');
      else if (lv.vox > others + 12) p.push('The vocal is so far out front that the band has vanished. Bring the instruments up underneath it.');
      if (lv.keys > lv.vox - 2 && lv.vox >= others + 2) p.push('The keys are fighting the vocal. Tuck them a few dB underneath.');
      if (Math.abs(lv.kick - lv.bass) > 6) p.push('Kick and bass work as a pair. One is much louder than the other; bring them within a few dB.');
      if (S > 0) p.push('The main meter is clipping. Pull all the faders down together rather than pushing the vocal up.'); else if (S < -24) p.push('The whole mix is very low on the main meter. Bring everything up together.');
      fb.textContent = '';
      if (!p.length) { stopAudio(); check.disabled = true; fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'That is a mix. '), 'Vocal on top, rhythm section balanced, headroom on the main meter.'))); return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
      misses++; fb.append(h('div', { class: 'note bad' }, h('ul', {}, p.map((t) => h('li', {}, t)))));
    } }, 'Check my mix');
    root.append(h('div', { class: 'panel' }, h('p', {}, listenBtn('Play the band', () => SP.audio.band(lv))),
      h('div', { class: 'faders' }, ['vox', 'keys', 'bass', 'kick'].map(col)), h('h3', { style: 'margin-top:22px' }, 'Main meter'), m.el, h('p', { style: 'margin-top:18px' }, check), fb));
    upd(); SP.cleanup.push(stopAudio);
  }

  SP.stages.push({
    title: 'Gain structure', blurb: 'The most important skill on a mixer: getting the level right at every step, so the system is neither hissy nor distorted.',
    levels: [
      { id: 'gainlab', title: 'Too low, too high, just right', xp: 50, terms: ['gainstructure', 'clipping', 'headroom'], mount: gainLab,
        takeaway: 'That window, well above the noise and safely below clipping, is what engineers mean by good gain structure.',
        brief: '<p>Every box in the chain has a floor and a ceiling. The floor is its own background hiss. The ceiling is the most voltage it can handle before the tops of the waves get chopped off, which is called <b>clipping</b>.</p><p><b>Gain structure</b> means setting the level at each stage so the signal sits comfortably between the two. It starts at the GAIN knob, the very first control a microphone signal meets.</p><div class="it"><b>In everyday terms:</b> it is like taking a photo. Too dark, and the picture turns grainy when you brighten it later. Too bright, and the sky is a white blank that can never be recovered. A good exposure sits in between, and so does good gain.</div>' },
      { id: 'gainquiz', title: 'Gain, faders and meters', xp: 40, terms: ['unity', 'pfl'], mount: gainQuiz,
        takeaway: 'Set gain once with the meter, then mix with the faders. Most level problems come from doing it the other way round.',
        brief: '<p>A mixer channel has two level controls that beginners mix up. <b>GAIN</b> at the top sets how strong the signal is as it enters. The <b>fader</b> at the bottom sets how much of that signal goes into the mix. They do different jobs, in that order.</p>' },
      { id: 'gainproject', title: 'Line check: three channels', xp: 80, project: true, terms: [], mount: gainProject,
        takeaway: 'This routine, one channel at a time before the event starts, is called a line check.',
        brief: '<p>Three very different sources are plugged into your mixer. Set the gain on each so that all three arrive at a healthy level. Use Listen to hear each one.</p>' },
    ],
  });

  SP.stages.push({
    title: 'The mixer', blurb: 'Every channel strip has the same controls in the same order. Learn one strip and you can run a desk of any size.',
    levels: [
      { id: 'stripquiz', title: 'Anatomy of a channel strip', xp: 50, terms: ['hpf', 'aux', 'phantom'], mount: stripQuiz,
        takeaway: 'A 32-channel desk is this one strip repeated 32 times, plus a master section.',
        brief: '<p>A mixer looks intimidating because of the number of knobs. In fact it is one column, the <b>channel strip</b>, copied side by side. Signal enters at the top and flows down through each control in turn.</p>' },
      { id: 'eqlab', title: 'Fix it with EQ', xp: 80, terms: ['eq'], mount: eqLab,
        takeaway: 'Three of the four fixes were cuts or a filter. Experienced engineers cut what is wrong before they boost anything.',
        brief: '<p><b>EQ</b> (equalisation) is tone control: each knob turns one band of frequencies up or down. It is how you fix a sound that is boomy, harsh or dull.</p><p>Four channels have a problem. Listen, decide which band it lives in, and fix it with one control. On small speakers, use headphones if you can.</p>' },
      { id: 'monitors', title: 'Wire the monitors', xp: 90, project: true, terms: ['monitor'], mount: SP.wire(SP.rigs.monitors),
        takeaway: 'Audience speakers get the main mix; performers get aux mixes. Two separate mixes from one desk.',
        brief: '<p>Performers need to hear themselves, and the audience speakers point away from them. A <b>monitor</b> is a speaker on the stage floor aimed back at the performer, fed with its own mix from the mixer’s AUX output.</p><p>Wire the audience speakers from the main outputs and the singer’s monitor from AUX.</p>' },
      { id: 'mix', title: 'Balance a band', xp: 110, project: true, terms: [], mount: mixProject,
        takeaway: 'Mixing is mostly this: decide what matters most, put it on top, and keep everything else supporting it.',
        brief: '<p>Four parts are playing and the faders are in a mess. Build a balance where the words are clear, the instruments support the voice, and the main meter has headroom.</p>' },
    ],
  });
})();
