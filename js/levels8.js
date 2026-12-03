/* Stage 8: professional practice. Also the fault-finding missions and the later glossary terms. */
(function () {
  const { h } = SP;
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', SPK = '#1d5fc0', BAD = '#b3311c', MIC = '#1c7a59', LINE = '#c27a00';

  const digitalQuiz = SP.quiz([
    { prompt: 'What is the biggest practical advantage of a digital mixer?', options: ['Every setting can be saved and recalled as a “scene”', 'It is always louder', 'It needs no power', 'It has no faders'], answer: 0, why: 'A whole event’s set-up, every gain, EQ and fader, is stored in a file and recalled in a second.' },
    { prompt: 'A digital stage box connects to the mixer with one network cable. What does that cable replace?', options: ['A thick multicore of dozens of analogue mic lines', 'The power cable', 'The speakers', 'The wireless mics'], answer: 0, why: 'The stage box converts every mic to data on stage and sends all of them down one Cat5e or Cat6 cable.' },
    { prompt: 'Dante, AES67 and AVB are:', options: ['Ways of sending many audio channels as packets over an Ethernet network', 'Brands of microphone', 'Types of speaker cable', 'EQ presets'], answer: 0, why: 'The same kind of network cable and switches that carry the internet around an office now carry the audio.' },
    { prompt: 'A mixer runs at a sample rate of 48 kHz. What does that mean?', options: ['It measures the signal 48,000 times per second', 'It has 48 channels', 'It plays up to 48 kHz', 'It uses 48 volts'], answer: 0, why: 'Sampling at 48 kHz captures frequencies up to about half that, comfortably covering the 20 kHz limit of hearing.' },
    { prompt: 'A digital desk has 16 faders but 32 channels. How do you reach channel 20?', options: ['Switch fader layer: the same faders now show channels 17 to 32', 'You cannot', 'Plug in another mixer', 'Use the aux knob'], answer: 0, why: 'Layers (or fader banks) let a small surface control many channels. Always check which layer you are on before moving a fader.' },
    { prompt: 'What is a DCA (or VCA) group?', options: ['One fader that turns a chosen set of channels up and down together', 'A digital cable', 'A type of reverb', 'A power supply'], answer: 0, why: 'Put all the choir mics on one DCA and you can ride the whole choir with a single finger.' },
    { prompt: 'On a digital meter, 0 dBFS is:', options: ['The absolute ceiling. Anything above it clips harshly', 'The ideal level', 'Silence', 'Half volume'], answer: 0, why: 'Digital has a hard limit. Aim for peaks around −18 to −12 dBFS and you will never hit it.' },
    { prompt: 'What must you do before any event on a digital mixer?', options: ['Save the show file, and keep a copy on a USB stick', 'Update the firmware that morning', 'Reset to factory defaults', 'Nothing'], answer: 0, why: 'Back up, as you would the photos on your phone. And never update firmware on the day of an event.' },
  ]);

  function rfLab(root, api) {
    const lo = 520, hi = 560, tv = [[526, 534], [542, 550]], other = 538.2, f = [521, 521.2, 521.4, 521.6]; let misses = 0, raf = 0;
    const cv = h('canvas', { class: 'cv', width: 960, height: 210, role: 'img', 'aria-label': 'Radio spectrum from 520 to 560 megahertz' }), fb = h('div', { 'aria-live': 'polite' }), outs = [];
    const X = (m) => 30 + ((m - lo) / (hi - lo)) * 900;
    function problems() {
      const p = [];
      f.forEach((x, i) => {
        if (tv.some(([a, b]) => x > a - 0.3 && x < b + 0.3)) p.push('Mic ' + (i + 1) + ' is inside or right at the edge of a TV channel. It will be swamped.');
        if (Math.abs(x - other) < 0.5) p.push('Mic ' + (i + 1) + ' is within 0.5 MHz of the neighbouring venue’s mic.');
        for (let j = i + 1; j < 4; j++) if (Math.abs(x - f[j]) < 0.5) p.push('Mics ' + (i + 1) + ' and ' + (j + 1) + ' are only ' + Math.abs(x - f[j]).toFixed(1) + ' MHz apart. They need at least 0.5 MHz.');
      });
      return p;
    }
    function draw() {
      const c = cv.getContext('2d'); c.clearRect(0, 0, 960, 210); c.font = '500 13px Barlow, sans-serif';
      tv.forEach(([a, b]) => { c.fillStyle = '#f6ddd4'; c.fillRect(X(a), 30, X(b) - X(a), 130); c.strokeStyle = BAD; c.strokeRect(X(a), 30, X(b) - X(a), 130); c.fillStyle = BAD; c.fillText('TV transmitter', X(a) + 8, 50); });
      c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(30, 160); c.lineTo(930, 160); c.stroke(); c.fillStyle = INK2;
      for (let m = lo; m <= hi; m += 5) { c.fillText(m + ' MHz', X(m) - 24, 182); c.beginPath(); c.moveTo(X(m), 160); c.lineTo(X(m), 166); c.stroke(); }
      const carrier = (m, col, label) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(X(m), 160); c.lineTo(X(m), 78); c.stroke(); c.font = '700 14px Barlow, sans-serif'; c.fillText(label, X(m) - 5 * label.length / 2, 70); };
      carrier(other, INK2, 'Neighbour'); f.forEach((x, i) => carrier(x, [MIC, LINE, SPK, INK][i], String(i + 1)));
    }
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const p = problems(); fb.textContent = '';
      if (!p.length) { check.disabled = true; fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Clean plan. '), 'Four microphones in clear spectrum, spaced apart, away from the TV transmitters and the neighbour.'))); return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
      misses++; fb.append(h('div', { class: 'note bad' }, h('ul', {}, p.slice(0, 5).map((t) => h('li', {}, t)))));
    } }, 'Check my frequency plan');
    root.append(h('div', { class: 'panel' }, cv, f.map((x, i) => { outs[i] = h('output', {}, x.toFixed(1) + ' MHz'); return SP.ctl('Wireless mic ' + (i + 1), { id: 'rf' + i, min: lo, max: hi, step: 0.1, value: x, oninput: (e) => { f[i] = +e.target.value; outs[i].textContent = f[i].toFixed(1) + ' MHz'; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } }, outs[i]); }),
      h('p', { style: 'margin-top:18px' }, check), fb));
    draw();
  }

  function tuneLab(root, api) {
    const bands = [125, 250, 500, 1000, 2000, 4000, 8000], room = [7, 2, -1, 5, -4, 0, 6].sort(() => Math.random() - 0.5); let misses = 0;
    const cv = h('canvas', { class: 'cv', width: 960, height: 240, role: 'img', 'aria-label': 'Measured frequency response of the system' }), fb = h('div', { 'aria-live': 'polite' });
    const eq = SP.geq(bands, draw, 12);
    function draw() {
      const c = cv.getContext('2d'), X = (i) => 80 + i * 133, Y = (db) => 120 - db * 9; c.clearRect(0, 0, 960, 240);
      c.fillStyle = '#dcebe0'; c.fillRect(40, Y(2), 880, Y(-2) - Y(2)); c.strokeStyle = RULE; c.lineWidth = 1; c.font = '500 13px Barlow, sans-serif'; c.fillStyle = INK2;
      bands.forEach((b, i) => { c.beginPath(); c.moveTo(X(i), 14); c.lineTo(X(i), 214); c.stroke(); c.fillText(SP.fmtHz(b), X(i) - 20, 232); });
      c.fillText('Target: inside the green band', 46, 208);
      c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); const pts = bands.map((_, i) => [X(i), Y(room[i] + eq.v[i])]);
      c.moveTo(40, pts[0][1]); pts.forEach(([x, y], i) => { if (!i) return c.lineTo(x, y); const [px, py] = pts[i - 1]; c.bezierCurveTo(px + 60, py, x - 60, y, x, y); }); c.lineTo(920, pts[6][1]); c.stroke();
      pts.forEach(([x, y], i) => { c.fillStyle = Math.abs(room[i] + eq.v[i]) <= 2 ? MIC : BAD; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); });
    }
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const off = bands.filter((_, i) => Math.abs(room[i] + eq.v[i]) > 2); fb.textContent = '';
      if (!off.length) { check.disabled = true; fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Flat within 2 dB. '), 'The system now reproduces what the mixer sends it, without the room’s colour on top.'))); return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
      misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, 'Not flat yet. '), 'Still outside the target at ' + off.map(SP.fmtHz).join(', ') + '. Move each of those sliders the opposite way to the bump.')));
    } }, 'Check the response');
    root.append(h('div', { class: 'panel' }, cv, eq.el, h('p', { style: 'margin-top:18px' }, check), fb)); draw();
  }

  SP.stages.push({
    title: 'Professional practice', blurb: 'The tools and habits of working engineers: digital desks, wireless planning, system tuning, and a full festival patch.',
    levels: [
      { id: 'digital', title: 'Digital mixers and audio networks', xp: 50, terms: ['scene', 'dante', 'samplerate', 'dca'], mount: digitalQuiz,
        takeaway: 'Everything from stages 1 to 7 still applies on a digital desk. The signal flow is the same; only the cables became data.',
        brief: '<p>Modern mixers are computers with faders. The audio is converted to numbers at the input and stays digital until the output. Stage boxes connect over network cable, and whole shows are saved as files.</p><p>If you have ever saved a document or plugged into an office network, the ideas will feel familiar.</p>' },
      { id: 'rf', title: 'Plan wireless frequencies', xp: 80, terms: ['rf'], mount: rfLab,
        takeaway: 'Scan first, plan second, and write the plan down. Wireless problems during an event are almost always planning problems.',
        brief: '<p>Every wireless microphone is a small radio transmitter, and each needs its own clear frequency. Put two on the same frequency, or one on top of a TV transmitter, and you get dropouts and noise.</p><p>The four microphones below are bunched together. Move each to a clear frequency: outside the TV channels, and at least 0.5 MHz from every other transmitter.</p><div class="it"><b>In everyday terms:</b> it is like stations on the FM dial. Each one needs its own spot. Put two on the same frequency and you hear a garbled mix of both.</div>' },
      { id: 'tune', title: 'Tune the system', xp: 90, terms: ['tuning'], mount: tuneLab,
        takeaway: 'A flat system is a blank page: what you mix is what the audience hears.',
        brief: '<p>Every room boosts some frequencies and swallows others. Before the event, engineers play test noise through the system, measure what comes back with a microphone, and use the system equaliser to flatten the result.</p><p>The trace shows what was measured. Use the equaliser to bring every band inside the green target.</p>' },
      { id: 'capstone', title: 'Patch the festival stage', xp: 200, project: true, terms: [], mount: SP.wire(SP.rigs.capstone),
        takeaway: 'You have just patched a complete professional system: sources, front of house, system processing, bi-amped mains and monitors.',
        brief: '<p>The final project brings everything together. Four sources, a system equaliser, a crossover, two amplifiers, subs, tops, and two stage monitors.</p><p>The main mix goes through the equaliser, then the crossover, then the amps. The monitors take their own mix from AUX, with the second monitor linked from the first.</p>' },
    ],
  });

  /* ---- Fault-finding missions ---- */
  const patch = (rig, changes) => SP.cables(SP.rigs[rig].sol.map((l) => (l in changes ? changes[l] : l)));
  const mission = (rig, changes, par, limit) => (root, api) => {
    let unplugs = 0, probes = 0; const t0 = Date.now(), clock = h('p', { class: 'clock', role: 'timer' });
    const tick = () => { const sec = Math.floor((Date.now() - t0) / 1000); clock.textContent = 'Time ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' · Probes ' + probes + ' · Cables unplugged ' + unplugs; return sec; };
    const iv = setInterval(tick, 1000); SP.cleanup.push(() => clearInterval(iv)); tick(); root.append(clock);
    SP.wiring.mount(root, Object.assign({}, SP.rigs[rig], { hints: null, cables: patch(rig, changes),
      onUnplug(n) { unplugs += n; tick(); }, onProbe() { probes++; tick(); },
      onTest(r) { if (r.issues.length) return; clearInterval(iv); const sec = tick(); setTimeout(() => api.complete(unplugs <= par && sec <= limit ? 3 : unplugs <= par + 2 ? 2 : 1), 1800); } }));
  };
  const how = '<p>Press <b>Power on and test</b> to hear the symptom. Then switch on <b>Probe</b> and tap sockets along the signal path to find where the signal stops. A cable can be faulty even when it looks fine: unplug it and plug in a fresh one.</p>';
  SP.stages.push({
    extra: true, requires: 'rig3', title: 'Fault-finding missions', lockNote: 'Finish stage 3 to unlock them.',
    blurb: 'A system that was working has stopped. Trace the signal, find the fault, fix it with as few changes as you can.',
    levels: [
      { id: 'm1', title: 'The silent microphone', xp: 100, terms: ['probe'], mount: mission('rig1', { 'mic:out>mx:ch1': 'mic:out>mx:ch1!' }, 1, 120),
        takeaway: 'Music played, so the mixer and speakers were fine. That left only the mic and its cable. Halving the problem like this is the whole method.',
        brief: '<p>Ten minutes before a meeting, the music plays but the speech microphone is dead.</p>' + how },
      { id: 'm2', title: 'One side is dead', xp: 100, terms: [], mount: mission('rig2', { 'amp:outB>R:in': 'amp:outB>R:in!' }, 1, 150),
        takeaway: 'Signal reached the amp output and stopped before the speaker. Only one cable sits between those two points.',
        brief: '<p>The left speaker works. The right one is silent, and the hall is filling up.</p>' + how },
      { id: 'm3', title: 'Thin bass, muffled voices', xp: 120, terms: [], mount: mission('rig3', { 'xo:lowB>a1:inB': 'xo:highB>a1:inB', 'xo:highB>a2:inB': 'xo:lowB>a2:inB' }, 2, 180),
        takeaway: 'No cable was broken. Two were swapped. Probing showed the wrong part of the range arriving, which pointed straight at the crossover.',
        brief: '<p>Someone re-patched the rack overnight. Now one side of the system sounds wrong: weak bass and dull voices.</p>' + how },
      { id: 'm4', title: 'The amp keeps shutting down', xp: 150, terms: [], mount: mission('big', { 'amp:outD>t3:in': 't2:link>t3:in', 'xo:lowA>amp:inA': 'xo:lowA>amp:inA!' }, 2, 240),
        takeaway: 'Two unrelated faults at once. Fixing the first and testing again, instead of assuming one cause, is what found the second.',
        brief: '<p>Outdoor event, large system, one 4-channel amplifier. The amp’s protect light keeps tripping, and the bass sounds lopsided. There may be more than one fault.</p>' + how },
    ],
  });

  Object.assign(SP.glossary, {
    gainstructure: ['Gain structure', 'Setting the level at each stage of the chain so the signal stays well above the noise and safely below clipping.', 'Like exposure in a photo: not too dark, not too bright, at every step.'],
    clipping: ['Clipping', 'Distortion caused by a signal that is larger than the equipment can handle. The tops of the waves are cut off.', 'A glass filled past the brim. Whatever goes over the top is lost.'],
    headroom: ['Headroom', 'The gap between your normal working level and the point of clipping, kept free for sudden peaks.', 'The gap you leave at the top of a cup so it does not spill when you walk.'],
    unity: ['Unity', 'The fader or knob position that passes a signal through unchanged, marked 0 or U.', ''],
    pfl: ['PFL (solo)', 'A button that sends one channel to the meters and headphones, before its fader, so you can check it alone.', ''],
    hpf: ['High-pass filter', 'A switch that removes very low frequencies such as rumble and handling noise. Also called low cut.', ''],
    aux: ['Aux send', 'A second output from each channel used to build separate mixes for monitors or effects.', ''],
    phantom: ['Phantom power', '48 volts sent up a microphone cable by the mixer to power condenser microphones and active DI boxes.', 'Like a phone that charges through the same cable that carries its data.'],
    eq: ['EQ (equalisation)', 'Tone controls that boost or cut chosen bands of frequencies.', ''],
    monitor: ['Monitor', 'A speaker aimed at the performers so they can hear themselves, fed with its own mix.', ''],
    parallel: ['Parallel and series', 'Two ways of wiring several speakers to one amp channel. Parallel lowers the total impedance; series raises it.', ''],
    bridge: ['Bridge mode', 'Combining both channels of an amplifier into one more powerful channel. The minimum load doubles.', ''],
    continuous: ['Continuous power (RMS)', 'The power a speaker or amp can handle or deliver all day. The honest figure to plan with.', ''],
    feedback: ['Feedback', 'A howl caused by a microphone picking up its own sound from a speaker in a loop.', 'Like pointing a camera at its own screen: the picture feeds itself in an endless loop.'],
    cardioid: ['Cardioid', 'The usual pickup pattern for stage microphones: sensitive at the front, nearly deaf at the back.', ''],
    inverse: ['Inverse square law', 'Outdoors, sound level drops about 6 dB every time the distance from the speaker doubles.', ''],
    ringout: ['Ringing out', 'Deliberately finding the frequencies that feed back first and cutting them on an equaliser before the event.', ''],
    delay: ['Delay speaker', 'A speaker placed further back whose signal is delayed so it lines up with the sound arriving from the stage.', 'Thunder after lightning: sound takes time to arrive.'],
    poweron: ['Power sequence', 'Amplifiers are switched on last and off first, so power-up thumps never reach the speakers.', ''],
    scene: ['Scene', 'A saved snapshot of every setting on a digital mixer.', 'Like saving a document: reopen it and everything is where you left it.'],
    dante: ['Audio networking', 'Sending many audio channels as packets over Ethernet, using protocols such as Dante, AES67 or AVB.', 'The same kind of network that carries the internet around an office.'],
    samplerate: ['Sample rate', 'How many times per second a digital system measures the signal, usually 48,000.', ''],
    dca: ['DCA or VCA', 'A single fader that controls the level of a chosen group of channels.', ''],
    rf: ['Frequency coordination', 'Choosing a clear, well-spaced radio frequency for every wireless microphone.', 'Like stations on the FM dial: each needs its own spot.'],
    tuning: ['System tuning', 'Measuring how a system sounds in a room and correcting it with equalisation and delay.', ''],
    probe: ['Signal tracing', 'Checking for signal at each point along the chain to find where it stops. The core fault-finding method.', 'Like opening each tap along a pipe to find where the water stops.'],
  });
})();
