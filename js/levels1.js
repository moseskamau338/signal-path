/* Stage 1: what sound is. */
(function () {
  const { h } = SP;
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', MIC = '#1c7a59', LINE = '#c27a00', SPK = '#1d5fc0';
  const fOf = (v) => 40 * Math.pow(300, v / 1000);          // slider 0..1000 -> 40 Hz..12 kHz
  const fmtHz = (f) => (f >= 1000 ? (f / 1000).toFixed(f >= 10000 ? 0 : 1) + ' kHz' : Math.round(f) + ' Hz');
  const slider = (label, attrs, out) => h('div', { class: 'ctl' }, h('label', { for: attrs.id }, label), h('input', Object.assign({ type: 'range' }, attrs)), out);

  function waveLab(root, api) {
    const st = { v: 420, db: -14, on: false }; let tone = null, raf;
    const cv = h('canvas', { class: 'cv', width: 960, height: 300, role: 'img', 'aria-label': 'Animation of a speaker cone pushing air and the resulting wave' });
    const fo = h('output', {}), lo = h('output', {});
    const tasks = SP.tasks([
      'Press <b>Play tone</b> and listen.',
      'Go low: bring the frequency under <b>100 Hz</b>.',
      'Go high: take it above <b>6 kHz</b>.',
      'Land on <b>440 Hz</b> (within 20 Hz). Musicians tune to this note.',
      'Turn the loudness down below <b>−30 dB</b>.',
    ], () => { stop(); api.complete(3); });
    function check() {
      const f = fOf(st.v); fo.textContent = fmtHz(f); lo.textContent = st.db + ' dB';
      if (tone) tone.set(f, st.db);
      if (!st.on) return;
      tasks.mark(0); if (f < 100) tasks.mark(1); if (f > 6000) tasks.mark(2); if (Math.abs(f - 440) <= 20) tasks.mark(3); if (st.db < -30) tasks.mark(4);
    }
    function stop() { if (tone) tone.stop(); tone = null; st.on = false; btn.textContent = ''; btn.append(SP.icon('play'), 'Play tone'); }
    const btn = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      if (st.on) return stop();
      st.on = true; tone = SP.audio.tone(fOf(st.v), st.db); btn.textContent = ''; btn.append(SP.icon('stop'), 'Stop'); check();
    } }, SP.icon('play'), 'Play tone');
    root.append(h('div', { class: 'panel' }, cv,
      slider('Frequency (pitch)', { id: 'wf', min: 0, max: 1000, value: st.v, oninput: (e) => { st.v = +e.target.value; check(); } }, fo),
      slider('Loudness', { id: 'wl', min: -40, max: 0, value: st.db, oninput: (e) => { st.db = +e.target.value; check(); } }, lo),
      h('div', { class: 'row', style: 'margin-top:16px' }, btn),
      h('div', { class: 'note' }, h('p', {}, 'On phone or laptop speakers the lowest notes almost vanish. That is your first lesson about speakers: a small cone cannot move enough air for bass, which is why subwoofers exist.')),
      tasks.el));
    check();
    const c = cv.getContext('2d');
    (function frame(ms) {
      const t = ms / 1000, f = fOf(st.v), L = 600 / Math.pow(f / 40, 0.6), a = Math.max(0.06, (st.db + 42) / 42) * (st.on ? 1 : 0.25), ph = (x) => 2 * Math.PI * (t * 1.4 - x / L);
      c.clearRect(0, 0, 960, 300);
      const cone = 58 + 8 * a * Math.sin(ph(0));
      c.fillStyle = INK; c.fillRect(12, 66, 16, 48); c.beginPath(); c.moveTo(28, 78); c.lineTo(cone, 34); c.lineTo(cone, 146); c.lineTo(28, 102); c.closePath(); c.fill();
      c.fillStyle = st.on ? SPK : INK2;
      for (let r = 0; r < 6; r++) for (let i = 0; i < 64; i++) { const x0 = 86 + i * 13.4; c.beginPath(); c.arc(x0 + Math.min(11, L * 0.16) * a * Math.sin(ph(x0)), 40 + r * 20, 2.4, 0, 7); c.fill(); }
      c.strokeStyle = RULE; c.lineWidth = 1; c.beginPath(); c.moveTo(60, 232); c.lineTo(946, 232); c.stroke();
      c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath();
      for (let x = 60; x <= 946; x += 2) { const y = 232 - 52 * a * Math.sin(ph(x)); x === 60 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      c.fillStyle = INK2; c.font = '500 13px Barlow, sans-serif'; c.fillText('Air particles bunch up and spread out', 76, 172); c.fillText('The same thing drawn as a wave', 76, 292);
      raf = requestAnimationFrame(frame);
    })(0);
    SP.cleanup.push(() => { cancelAnimationFrame(raf); if (tone) tone.stop(); });
  }

  function dbLab(root, api) {
    let db = 0, step = 0, misses = 0;
    const qs = [
      ['You swap a 500 W amp for a 1,000 W amp. Set the slider to how much louder the system can now go.', 3, 'Doubling the power only buys +3 dB. That is a small, just-noticeable step.'],
      ['The speakers now get four times the power they had. Set the change.', 6, 'Two doublings: +3 dB and +3 dB again makes +6 dB.'],
      ['The pastor wants it to sound twice as loud at the back. Set the change that needs.', 10, '“Twice as loud” to the ear is about +10 dB, which takes ten times the amplifier power. This is why you cannot fix a weak system by turning it up.'],
      ['Someone asks you to make it sound half as loud. Set the change.', -10, 'Half as loud is about −10 dB, a tenth of the power.'],
    ];
    const out = h('output', {}), q = h('h3', {}), fb = h('div', { 'aria-live': 'polite' });
    const cells = [h('b', {}), h('b', {}), h('b', {})];
    const sl = h('input', { type: 'range', id: 'dbs', min: -20, max: 20, value: 0, oninput: () => { db = +sl.value; show(); } });
    function show() {
      out.textContent = (db > 0 ? '+' : '') + db + ' dB';
      const p = Math.pow(10, db / 10), v = Math.pow(10, db / 20), l = Math.pow(2, db / 10), fx = (n) => '×' + (n >= 10 ? Math.round(n) : n.toFixed(n < 1 ? 2 : 1));
      cells[0].textContent = fx(p); cells[1].textContent = fx(v); cells[2].textContent = fx(l);
    }
    function ask() { q.textContent = 'Challenge ' + (step + 1) + ' of ' + qs.length + ': ' + qs[step][0]; }
    const lock = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const [, ans, why] = qs[step]; fb.textContent = '';
      if (db === ans) {
        fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Correct. '), why)));
        if (++step >= qs.length) { lock.disabled = true; return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
        ask();
      } else { misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, db < ans ? 'Too low. ' : 'Too high. '), 'Watch the three readouts as you move the slider, then lock in again.'))); }
    } }, 'Lock in my answer');
    root.append(h('div', { class: 'panel' },
      slider('Change in level', { id: 'dbs' }, out),
      h('div', { class: 'readout' },
        h('div', {}, cells[0], h('span', {}, 'amplifier power')), h('div', {}, cells[1], h('span', {}, 'signal voltage')), h('div', {}, cells[2], h('span', {}, 'how loud it sounds'))),
      h('div', { class: 'row' },
        h('button', { class: 'btn', type: 'button', onclick: () => SP.audio.beep(500, 0.9, -26) }, SP.icon('play'), 'Hear the starting level'),
        h('button', { class: 'btn', type: 'button', onclick: () => SP.audio.beep(500, 0.9, -26 + db) }, SP.icon('play'), 'Hear it with the change')),
      h('div', { style: 'margin-top:26px' }, q, h('p', { style: 'margin-top:14px' }, lock), fb)));
    root.querySelector('.ctl input').replaceWith(sl); show(); ask();
  }

  function toneMatch(root, api) {
    let round = 0, misses = 0, target, v = 500;
    const rounds = 3, fo = h('output', {}), title = h('h3', {}), fb = h('div', { 'aria-live': 'polite' });
    const sl = h('input', { type: 'range', id: 'tm', min: 0, max: 1000, value: v, oninput: () => { v = +sl.value; fo.textContent = fmtHz(fOf(v)); } });
    function next() { target = 150 * Math.pow(20, Math.random()); title.textContent = 'Round ' + (round + 1) + ' of ' + rounds + ': match the mystery tone'; fo.textContent = fmtHz(fOf(v)); }
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const ratio = fOf(v) / target; fb.textContent = '';
      if (Math.abs(Math.log2(ratio)) < 0.09) {
        fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Matched. '), 'The mystery tone was ' + fmtHz(target) + '.')));
        if (++round >= rounds) { check.disabled = true; return api.complete(misses <= 2 ? 3 : misses <= 6 ? 2 : 1); }
        next();
      } else { misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, ratio < 1 ? 'Your tone is too low. ' : 'Your tone is too high. '), 'Listen to both again and move the slider.'))); }
    } }, 'Check my match');
    root.append(h('div', { class: 'panel' }, title,
      h('div', { class: 'row', style: 'margin:16px 0' },
        h('button', { class: 'btn', type: 'button', onclick: () => SP.audio.beep(target, 1.1) }, SP.icon('ear'), 'Play mystery tone'),
        h('button', { class: 'btn', type: 'button', onclick: () => SP.audio.beep(fOf(v), 1.1) }, SP.icon('play'), 'Play my tone')),
      h('div', { class: 'ctl' }, h('label', { for: 'tm' }, 'My frequency'), sl, fo),
      h('p', { style: 'margin-top:16px' }, check), fb));
    next();
  }

  const beep = (f) => () => SP.audio.beep(f, 1.1);
  const bands = ['Bass, below 250 Hz', 'Mids, 250 Hz to 2 kHz', 'Upper mids, 2 to 6 kHz', 'Highs, above 6 kHz'];
  const freqMap = SP.quiz([
    { prompt: 'Play the sound. Which band is it in?', sound: beep(90), options: bands, answer: 0, why: 'That was 90 Hz. Bass is where kick drums and bass guitars live. You feel it as much as hear it.' },
    { prompt: 'Play the sound. Which band is it in?', sound: beep(1000), options: bands, answer: 1, why: 'That was 1 kHz, right in the middle. Most of the body of a voice and of instruments sits in the mids.' },
    { prompt: 'Play the sound. Which band is it in?', sound: beep(3500), options: bands, answer: 2, why: 'That was 3.5 kHz. Our ears are most sensitive here, and it is where feedback most often squeals.' },
    { prompt: 'Play the sound. Which band is it in?', sound: beep(10000), options: bands, answer: 3, why: 'That was 10 kHz. Cymbals, the “s” in speech and the sense of “air” live up here.' },
    { prompt: 'A healthy young ear can hear roughly which range?', options: ['1 Hz to 1 kHz', '20 Hz to 20 kHz', '100 Hz to 100 kHz', '440 Hz to 4.4 kHz'], answer: 1, why: '20 Hz to 20 kHz is the range every piece of audio gear is designed around.' },
    { prompt: 'A cable picks up hum from the mains electricity. Where does that hum sit?', options: ['Around 50 or 60 Hz, in the bass', 'Around 1 kHz, in the mids', 'Around 5 kHz, in the upper mids', 'Above 15 kHz'], answer: 0, why: 'Mains power alternates at 50 Hz (60 Hz in the Americas), so mains hum is a low drone.' },
    { prompt: 'Speech that sounds muffled, where you cannot tell “s” from “f”, is missing which band?', options: bands, answer: 2, why: 'Consonants live in the upper mids. A little more 2 to 6 kHz makes speech clearer; too much makes it harsh.' },
    { prompt: 'A subwoofer is built to reproduce:', options: ['Only the lowest bass, below about 100 Hz', 'Voices', 'Everything, but louder', 'Only the highs'], answer: 0, why: 'Subs handle the very bottom so the other speakers do not have to.' },
  ]);

  SP.stages.push({
    title: 'What sound is', blurb: 'Before any gear makes sense, you need three ideas: vibration, frequency and loudness.',
    levels: [
      { id: 'wave', title: 'Sound is moving air', xp: 30, terms: ['frequency', 'amplitude'], mount: waveLab,
        takeaway: 'Every knob on every piece of sound gear changes one of two things: which frequencies get through, or how big they are.',
        brief: '<p>A speaker cone pushes air back and forth. Those pushes travel across the room as pressure waves and move your eardrum the same way. That is all sound is.</p><p>Two numbers describe a simple sound. <b>Frequency</b> is how many pushes per second, measured in hertz (Hz), and you hear it as pitch. <b>Amplitude</b> is how hard each push is, and you hear it as loudness.</p><div class="it"><b>In everyday terms:</b> think of ripples on a pond after you drop in a stone. How close together the ripples are is the frequency. How tall they are is the amplitude.</div>' },
      { id: 'bands', title: 'The frequency map', xp: 40, terms: ['hertz', 'subwoofer'], mount: freqMap,
        takeaway: 'Engineers talk in bands all day: “too much low-mid”, “needs more highs”. You now know the map they are pointing at.',
        brief: '<p>Engineers split the range of hearing into bands, because each band does a different job and causes different problems. Learn to place a sound on this map by ear and you can fix most mix problems.</p><p>Bass is below 250 Hz. Mids run from 250 Hz to 2 kHz. Upper mids run from 2 to 6 kHz. Highs are everything above 6 kHz.</p>' },
      { id: 'db', title: 'Decibels', xp: 50, terms: ['decibel'], mount: dbLab,
        takeaway: 'Keep three numbers: +3 dB is double the power, +6 dB is double the voltage, +10 dB sounds twice as loud.',
        brief: '<p>Every meter and fader on sound gear is marked in <b>decibels (dB)</b>. A decibel is not an amount. It is a way of saying “how many times bigger or smaller”, squeezed onto a scale that matches how we hear.</p><p>Move the slider and watch what a change in dB does to amplifier power, to signal voltage, and to how loud it sounds.</p><div class="it"><b>In everyday terms:</b> it works like the scale used for earthquakes. Each step up is a multiplication, not an addition: a magnitude 6 quake is many times stronger than a 5, not slightly stronger. Decibels count loudness the same way.</div>' },
      { id: 'match', title: 'Match the tone by ear', xp: 60, project: true, terms: [], mount: toneMatch,
        takeaway: 'Finding a frequency by ear is the skill behind stopping feedback: hear the squeal, name its frequency, turn that one down.',
        brief: '<p>Your ears are your main instrument. In this project you hear a mystery tone and tune your own tone until the two match. Close is good enough: within about a semitone counts.</p>' },
    ],
  });
})();
