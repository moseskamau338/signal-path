/* Stage 6: amps and speakers. Stage 7: rooms and outdoors. */
(function () {
  const { h, s } = SP;
  const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', SPK = '#1d5fc0', BAD = '#b3311c', MIC = '#1c7a59';
  const r1 = (n) => Math.round(n * 10) / 10;

  /* A graphic equaliser: one vertical slider per band. */
  SP.geq = function (bands, onInput, range) {
    const v = bands.map(() => 0), outs = [], ins = [];
    const el = h('div', { class: 'geq', role: 'group', 'aria-label': 'Graphic equaliser' }, bands.map((f, i) => {
      outs[i] = h('output', {}, '0'); ins[i] = h('input', { type: 'range', class: 'v', min: -(range || 12), max: range || 12, value: 0, 'aria-label': SP.fmtHz(f), oninput: () => { v[i] = +ins[i].value; outs[i].textContent = (v[i] > 0 ? '+' : '') + v[i]; onInput(i, v[i]); } });
      return h('div', { class: 'fader' }, ins[i], outs[i], h('b', {}, SP.fmtHz(f)));
    }));
    return { el, v, reset() { v.fill(0); ins.forEach((x) => (x.value = 0)); outs.forEach((o) => (o.textContent = '0')); } };
  };

  function ohmLab(root, api) {
    let sp = [8], par = true, step = 0, misses = 0;
    const total = () => (par ? 1 / sp.reduce((a, x) => a + 1 / x, 0) : sp.reduce((a, x) => a + x, 0));
    const qs = [
      ['Connect two 8 Ω speakers in parallel. This is what the LINK socket on a speaker does.', () => par && sp.length === 2 && sp.every((x) => x === 8), 'Two 8 Ω speakers in parallel make 4 Ω. The amp works harder and delivers more total power, and it is still within its limit.'],
      ['Make a 16 Ω load using 8 Ω speakers.', () => r1(total()) === 16, 'In series the ohms add up. Series wiring is rare in live sound, but you will meet it inside speaker cabinets.'],
      ['Build a load that this amplifier can NOT drive safely.', () => sp.length > 0 && total() < 3.99, 'Below its minimum load an amp draws more current than it can supply. It overheats, shuts down, or fails. This is the most common way amplifiers die.'],
      ['Using only 4 Ω speakers, build a load the amp can drive safely.', () => sp.length && sp.every((x) => x === 4) && total() >= 3.99, 'One 4 Ω speaker per channel, or two in series. Two 4 Ω speakers in parallel would be 2 Ω, which is too low.'],
    ];
    const dia = h('div', {}), cells = [h('b', {}), h('b', {}), h('b', {})], q = h('h3', {}), fb = h('div', { 'aria-live': 'polite' }), status = h('div', { 'aria-live': 'polite' });
    function draw() {
      const n = sp.length, W = 700, kids = [s('rect', { x: 10, y: 50, width: 120, height: 70, rx: 7, fill: '#fcfaf4', stroke: INK, 'stroke-width': 1.6 }), s('text', { x: 70, y: 90, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 600 }, 'AMP CHANNEL')];
      const box = (x, y, o) => [s('rect', { x, y, width: 64, height: 54, rx: 6, fill: '#fcfaf4', stroke: INK, 'stroke-width': 1.6 }), s('circle', { cx: x + 32, cy: y + 22, r: 14, fill: '#e9e3d3', stroke: INK }), s('text', { x: x + 32, y: y + 49, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600 }, o + ' Ω')];
      const wire = (d) => s('path', { d, fill: 'none', stroke: SPK, 'stroke-width': 3.5, 'stroke-linejoin': 'round' });
      if (par) { kids.push(wire(`M130 70H${200 + (n - 1) * 90}`), wire(`M130 100H${224 + (n - 1) * 90}`)); sp.forEach((o, i) => { const x = 180 + i * 90; kids.push(wire(`M${x + 20} 70V30M${x + 44} 100V30`), ...box(x, 6, o)); }); kids.splice(2, 0); }
      else { let d = 'M130 70H180'; sp.forEach((o, i) => { const x = 180 + i * 90; if (i) d += `M${x - 26} 70H${x}`; kids.push(...box(x, 43, o)); }); d += `M${180 + (n - 1) * 90 + 64} 70h20v60H110V100h20`; kids.push(wire(d)); }
      dia.textContent = ''; dia.append(s('svg', { viewBox: `0 0 ${W} 140`, role: 'img', 'aria-label': n + ' speakers wired in ' + (par ? 'parallel' : 'series'), style: 'width:100%;max-width:700px;height:auto' }, kids));
      const t = total(), ok = t >= 3.99, p = n ? Math.min(1300, 4800 / t) : 0;
      cells[0].textContent = n ? r1(t) + ' Ω' : 'No load'; cells[1].textContent = n && ok ? Math.round(p / 10) * 10 + ' W' : 'n/a'; cells[2].textContent = n && ok ? Math.round(p / n / 10) * 10 + ' W' : 'n/a';
      status.textContent = ''; status.append(h('div', { class: 'note ' + (ok ? 'ok' : 'bad') }, h('p', {}, ok ? 'Within the amp’s limit (minimum 4 Ω per channel).' : 'Below the 4 Ω minimum. The amp goes into protection: no sound, and possibly damage.')));
    }
    const mode = (p, label) => h('button', { class: 'btn', type: 'button', 'aria-pressed': String(par === p), onclick: () => { par = p; root.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.mode === 'p') === par))); draw(); }, 'data-mode': p ? 'p' : 's' }, label);
    const add = (o) => h('button', { class: 'btn', type: 'button', onclick: () => { if (sp.length < 5) sp.push(o); draw(); } }, '+ ' + o + ' Ω speaker');
    const lock = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      fb.textContent = '';
      if (qs[step][1]()) { fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Correct. '), qs[step][2]))); if (++step >= qs.length) { lock.disabled = true; return api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); } ask(); }
      else { misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, 'Not that. '), 'Watch the total load as you add speakers and switch between parallel and series.'))); }
    } }, 'Lock in');
    const ask = () => (q.textContent = 'Challenge ' + (step + 1) + ' of ' + qs.length + ': ' + qs[step][0]);
    root.append(h('div', { class: 'panel' }, dia,
      h('div', { class: 'row', style: 'margin-top:12px' }, mode(true, 'Parallel'), mode(false, 'Series'), add(8), add(4), h('button', { class: 'btn', type: 'button', onclick: () => { sp.pop(); draw(); } }, 'Remove one')),
      h('div', { class: 'readout' }, h('div', {}, cells[0], h('span', {}, 'total load on the channel')), h('div', {}, cells[1], h('span', {}, 'power the amp can deliver')), h('div', {}, cells[2], h('span', {}, 'power per speaker'))),
      status, h('div', { style: 'margin-top:24px' }, q, h('p', { style: 'margin-top:14px' }, lock), fb)));
    draw(); ask();
  }

  const powerQuiz = SP.quiz([
    { prompt: 'An amplifier is labelled “600 W at 8 Ω, 1,000 W at 4 Ω”. Why two figures?', options: ['A lower-impedance load draws more current, so the amp delivers more power into it', 'One is for music and one for speech', 'One is the left channel', 'It is a printing error'], answer: 0, why: 'Amp power always depends on the load. Never quote an amp’s watts without the ohms.' },
    { prompt: 'Your speakers are rated 500 W continuous at 8 Ω. Which amp is the best match?', options: ['100 W per channel at 8 Ω', 'About 500 to 750 W per channel at 8 Ω', '5,000 W per channel at 8 Ω', 'Any amp will do'], answer: 1, why: 'Aim for an amp at or a little above the speaker’s continuous rating at that impedance. It runs clean with headroom to spare.' },
    { prompt: 'A small amp is pushed hard into clipping to get more volume. What is most at risk?', options: ['The high-frequency drivers (tweeters)', 'The mixer', 'The cables', 'Nothing'], answer: 0, why: 'A clipping amp sends harsh, sustained energy that overheats tweeters. An amp that is too small and overdriven kills more speakers than one that is too big.' },
    { prompt: 'Four 8 Ω speakers and a 2-channel amp with a 4 Ω minimum. What is the safe way to connect them?', options: ['Two per channel, linked in parallel (4 Ω each)', 'All four on one channel (2 Ω)', 'All four in series on one channel (32 Ω)', 'It cannot be done'], answer: 0, why: 'Two 8 Ω speakers in parallel make 4 Ω, right at the limit and perfectly safe. Four on one channel would be 2 Ω.' },
    { prompt: 'What does BRIDGE mode on a 2-channel amp do?', options: ['Joins both channels into one much more powerful channel', 'Makes the amp stereo', 'Protects the speakers', 'Reduces hum'], answer: 0, why: 'Bridging combines the two channels to drive a single load, often a subwoofer. The minimum load doubles: an amp that is safe at 4 Ω per channel needs 8 Ω when bridged.' },
    { prompt: 'Why are speaker cables thick, when mic cables are thin?', options: ['They carry high current, and thin wire would waste power as heat', 'To look professional', 'To block radio interference', 'Thick wire carries more bass'], answer: 0, why: 'Speaker level means real current. For long runs use 2.5 mm² cable or thicker.' },
    { prompt: 'A speaker is labelled “8 Ω, 400 W continuous, 1,600 W peak”. Which figure do you plan with?', options: ['Continuous (also called RMS)', 'Peak', 'The average of the two', 'Neither'], answer: 0, why: 'Peak figures describe split-second bursts and look good in adverts. Continuous power is what the speaker survives all night.' },
    { prompt: 'The amp’s red “protect” light comes on and the sound cuts out during a loud song. What do you check first?', options: ['The load on each channel and whether the amp can breathe', 'The microphone', 'The laptop', 'The EQ'], answer: 0, why: 'Protection trips on too low an impedance, a shorted cable, or overheating. Check ohms, cables and airflow.' },
  ]);

  /* ---- Stage 7 ---- */
  function ringOut(root, api) {
    const bands = [125, 250, 500, 1000, 2000, 4000, 8000]; let round = 0, misses = 0, target = null, tone = null, ramp = [], used = [];
    const fb = h('div', { 'aria-live': 'polite' }), title = h('h3', {});
    const stop = () => { ramp.forEach(clearTimeout); ramp = []; if (tone) tone.stop(); tone = null; };
    const eq = SP.geq(bands, (i, val) => {
      if (target == null || val > -6) return; fb.textContent = '';
      if (i !== target) { misses++; return fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, 'Still ringing. '), 'You cut ' + SP.fmtHz(bands[i]) + ', which removed good sound and left the ring. Put that slider back to 0 and listen again: is the ring higher or lower than that?'))); }
      stop(); fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Ring removed. '), 'It was at ' + SP.fmtHz(bands[target]) + '. With that band cut, the mic can go louder before anything rings.')));
      target = null; raise.disabled = false;
      if (++round >= 3) { raise.disabled = true; return api.complete(misses === 0 ? 3 : misses <= 3 ? 2 : 1); }
      show();
    });
    const show = () => (title.textContent = 'Ring ' + (round + 1) + ' of 3');
    const raise = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      do { target = Math.floor(Math.random() * bands.length); } while (used.includes(target)); used.push(target);
      eq.reset(); fb.textContent = ''; raise.disabled = true; tone = SP.audio.tone(bands[target], -40);
      [-34, -28, -23, -19, -16].forEach((db, k) => ramp.push(setTimeout(() => tone && tone.set(bands[target], db), 500 * (k + 1))));
      fb.append(h('div', { class: 'note' }, h('p', {}, 'The system is starting to ring. Find the band and pull its slider down to −6 or lower.')));
    } }, 'Push the mic level up');
    root.append(h('div', { class: 'panel' }, title, h('p', { style: 'margin:14px 0' }, raise), eq.el, fb));
    show(); SP.cleanup.push(stop);
  }

  const layoutArt = () => {
    const panel = (x, label, spY) => [s('rect', { x, y: 10, width: 150, height: 130, rx: 6, fill: '#fcfaf4', stroke: RULE }), s('text', { x: x + 10, y: 28, 'font-size': 15, 'font-weight': 700 }, label),
      s('rect', { x: x + 25, y: 36, width: 100, height: 50, fill: '#e9e3d3', stroke: INK }), s('text', { x: x + 75, y: 50, 'text-anchor': 'middle', 'font-size': 10 }, 'STAGE'),
      s('circle', { cx: x + 75, cy: 66, r: 5, fill: MIC }), s('text', { x: x + 75, y: 81, 'text-anchor': 'middle', 'font-size': 9 }, 'mic'),
      [x + 14, x + 122].map((sx) => s('path', { d: `M${sx} ${spY}h14l-7 14z`, fill: SPK })), s('text', { x: x + 75, y: 132, 'text-anchor': 'middle', 'font-size': 10 }, 'AUDIENCE')];
    return s('svg', { viewBox: '0 0 340 150', role: 'img', 'aria-label': 'Two stage layouts seen from above. In A the speakers are in front of the microphone. In B they are behind it.' }, panel(10, 'A', 92), panel(180, 'B', 38));
  };
  const roomQuiz = SP.quiz([
    { prompt: 'What is feedback?', options: ['A loop: the mic hears the speaker, the speaker plays it louder, and it builds into a howl', 'A broken cable', 'Too much bass', 'The audience talking'], answer: 0, why: 'Mic into speaker into mic again. Once the loop gains more than it loses, one frequency runs away.' },
    { prompt: 'Seen from above, the blue triangles are speakers pointing at the audience. Which layout feeds back first?', art: layoutArt, options: ['A: speakers in front of the microphone', 'B: speakers behind the microphone'], answer: 1, why: 'In B the speakers fire straight into the front of the mic. Keep the main speakers in front of the microphones, pointing away from them.' },
    { prompt: 'A normal vocal mic (cardioid) picks up least from which direction?', options: ['Directly behind it', 'Directly in front', 'The sides', 'Above'], answer: 0, why: 'A cardioid mic is nearly deaf at the back. So a floor monitor goes in front of the singer, pointing at the back of the mic.' },
    { prompt: 'The quickest fix when a speaker’s mic keeps feeding back:', options: ['Get the mic closer to their mouth, then turn its gain down', 'Turn the mic up', 'Add bass', 'Use a longer cable'], answer: 0, why: 'A closer mic means much more voice for the same gain, so you can turn down and stay clear of feedback. Distance is the first fix; EQ comes after.' },
    { prompt: 'Outdoors, you walk from 10 m to 20 m away from a speaker. The level drops by about:', options: ['1 dB', '6 dB', '20 dB', 'Nothing'], answer: 1, why: 'Every doubling of distance costs about 6 dB outdoors. This is why the back of a large crowd needs extra speakers.' },
    { prompt: 'Why put main speakers on stands, above head height?', options: ['So the front rows do not soak up the sound before it reaches the back', 'To protect them from rain', 'To add bass', 'It makes no difference'], answer: 0, why: 'People absorb high frequencies. Lifting the speakers lets the sound travel over heads to the whole audience.' },
    { prompt: 'Sound travels at roughly:', options: ['343 metres per second, about 3 milliseconds per metre', '3 kilometres per second', 'The speed of light', '34 metres per second'], answer: 0, why: 'Slow enough that a speaker 30 m away is heard nearly a tenth of a second late. That is what delay speakers have to correct.' },
    { prompt: 'Eight microphones are open but only two are in use. Why mute the other six?', options: ['Every open mic adds noise and brings the system closer to feedback', 'To save electricity', 'To make them last longer', 'It does not matter'], answer: 0, why: 'Each doubling of open mics costs about 3 dB of level before feedback. Mute what is not in use.' },
  ]);

  function delayLab(root, api) {
    let round = 0, misses = 0, D = 0, ms = 0, raf;
    const cv = h('canvas', { class: 'cv', width: 960, height: 220, role: 'img', 'aria-label': 'Sound leaving the main speaker and the delay speaker' }), out = h('output', {}, '0 ms'), title = h('h3', {}), fb = h('div', { 'aria-live': 'polite' });
    const ideal = () => (D / 343) * 1000;
    const sl = h('input', { type: 'range', id: 'dl', min: 0, max: 200, value: 0, oninput: () => { ms = +sl.value; out.textContent = ms + ' ms'; } });
    const next = () => { D = 14 + Math.floor(Math.random() * 46); ms = 0; sl.value = 0; out.textContent = '0 ms'; title.textContent = 'Set-up ' + (round + 1) + ' of 3: the delay speaker is ' + D + ' m from the main speakers'; };
    const check = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      const err = ms - ideal(); fb.textContent = '';
      if (Math.abs(err) <= 4) { fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, 'Aligned. '), D + ' m at 343 m/s is ' + Math.round(ideal()) + ' ms. Both arrivals now land together.'))); if (++round >= 3) { check.disabled = true; return api.complete(misses <= 1 ? 3 : misses <= 4 ? 2 : 1); } next(); }
      else { misses++; fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, err < 0 ? 'Too little delay. ' : 'Too much delay. '), err < 0 ? 'The delay speaker fires before the main sound arrives, so listeners hear it first and then an echo from the stage.' : 'The delay speaker fires after the main sound has already passed.'))); }
    } }, 'Check the alignment');
    root.append(h('div', { class: 'panel' }, title, cv, h('div', { class: 'ctl' }, h('label', { for: 'dl' }, 'Delay time'), sl, out),
      h('div', { class: 'row', style: 'margin-top:16px' }, h('button', { class: 'btn', type: 'button', onclick: () => { SP.audio.click(0); SP.audio.click(Math.abs(ms - ideal()), -12); } }, SP.icon('ear'), 'Hear it from the back'), check),
      h('div', { class: 'note' }, h('p', {}, 'Rule of thumb: about 2.9 ms of delay for every metre between the speakers.')), fb));
    next();
    const c = cv.getContext('2d'), vs = 300, k = (343 * 12) / vs;
    (function frame(t0) {
      const t = ((t0 / 1000) % 3.6), tx = 60 + D * 12, td = (ms / 1000) * k; c.clearRect(0, 0, 960, 220);
      c.strokeStyle = RULE; c.beginPath(); c.moveTo(0, 170); c.lineTo(960, 170); c.stroke();
      c.fillStyle = INK; c.fillRect(40, 90, 26, 80); c.fillRect(tx - 6, 60, 12, 110); c.fillRect(tx - 14, 60, 28, 30);
      c.font = '600 13px Barlow, sans-serif'; c.fillText('Main speakers', 20, 196); c.fillText('Delay speaker, ' + D + ' m', Math.min(tx - 40, 820), 196);
      const arc = (x, col) => { if (x > 950) return; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(x - 70, 110, 70, -0.7, 0.7); c.stroke(); };
      arc(66 + vs * t, INK); if (t >= td) arc(tx + 14 + vs * (t - td), BAD);
      c.fillStyle = INK2; c.font = '400 13px Barlow, sans-serif'; c.fillText('Black: sound from the stage. Red: sound from the delay speaker. Line them up.', 20, 24);
      raf = requestAnimationFrame(frame);
    })(0);
    SP.cleanup.push(() => cancelAnimationFrame(raf));
  }

  const outdoorQuiz = SP.quiz([
    { prompt: 'Your amps, mixer and a projector draw about 2,000 W at full volume. Which generator do you bring?', options: ['1 kVA', '2 kVA', '3.5 kVA', '20 kVA'], answer: 2, why: 'Plan for the load to be about 60 to 70 percent of the generator’s rating. A generator running flat out sags in voltage, and a huge one wastes fuel.' },
    { prompt: 'Why choose an inverter generator, or add a voltage regulator?', options: ['It gives a steady, clean voltage, which amplifiers and mixers need', 'It is louder', 'It uses more fuel', 'It adds bass'], answer: 0, why: 'A cheap generator’s voltage swings as the load changes. Electronics crash, hum or fail on dirty power.' },
    { prompt: 'In what order do you switch the system ON?', options: ['Mixer and processors first, amplifiers last', 'Amplifiers first', 'Everything at once', 'Speakers first'], answer: 0, why: 'Equipment thumps as it powers up. If the amps are already on, that thump goes through the speakers at full power.' },
    { prompt: 'And in what order do you switch OFF?', options: ['Amplifiers first, then everything else', 'Mixer first', 'Unplug the generator', 'Any order'], answer: 0, why: 'The reverse of power-on. The rule to remember: amps are last on, first off.' },
    { prompt: 'Where does the generator go?', options: ['As far from the stage as the cable allows, behind the audience’s line of sight, exhaust blowing away', 'Under the stage', 'Next to the mixer', 'Beside the microphones'], answer: 0, why: 'Distance keeps its noise out of the microphones and its fumes away from people.' },
    { prompt: 'A 50 m extension reel is powering the amp rack while still mostly coiled. What is the risk?', options: ['The coiled cable overheats and can melt', 'Nothing', 'The sound gets quieter', 'It adds hum only'], answer: 0, why: 'A coiled cable under load cannot shed heat. Always unroll the reel fully, and use 2.5 mm² cable for amp racks.' },
    { prompt: 'The system hums. Someone suggests breaking the earth pin off the mixer’s plug. Do you?', options: ['Never. The earth is a safety connection. Fix the hum another way', 'Yes, it is a standard trick', 'Only outdoors', 'Only on the amps'], answer: 0, why: 'Removing the safety earth can make metal equipment and microphones live. Solve hum with balanced cables, one shared power source, or a DI box with a ground-lift switch.' },
    { prompt: 'Rain starts during an outdoor event and the equipment is getting wet. What comes first?', options: ['Turn the amps down, switch the power off, then cover the gear', 'Keep going and hope', 'Cover the speakers only', 'Turn it up so people can hear over the rain'], answer: 0, why: 'Mains power and water can kill. No event is worth an electric shock. Power down, then protect the equipment.' },
  ]);

  SP.stages.push({
    title: 'Amps and speakers', blurb: 'Watts and ohms decide whether a system is loud, safe, or on fire. This stage makes the numbers simple.',
    levels: [
      { id: 'ohms', title: 'Ohms: how hard is the load?', xp: 60, terms: ['parallel'], mount: ohmLab,
        takeaway: 'Parallel halves the load, series doubles it, and every amp has a floor it must not go below.',
        brief: '<p>Every speaker has an <b>impedance</b>, measured in ohms (Ω). It tells the amplifier how hard it has to work: a lower number means more current drawn. Most speakers are 8 Ω, some are 4 Ω.</p><p>When several speakers share one amp channel, their impedances combine. Wired in <b>parallel</b>, the total goes down. Wired in <b>series</b>, it goes up. Every amplifier states a minimum load per channel, and going below it is how amps are destroyed.</p><div class="it"><b>In everyday terms:</b> it is like plugging appliances into one extension lead. Each kettle or iron you add draws more current from the same socket. Add one too many and the fuse blows.</div>' },
      { id: 'powerquiz', title: 'Matching amps to speakers', xp: 50, terms: ['bridge', 'continuous'], mount: powerQuiz,
        takeaway: 'Match on continuous watts at the actual impedance, give the amp a little headroom, and never run it into clipping.',
        brief: '<p>Choosing an amplifier for a set of speakers comes down to two questions. Can the amp safely drive that load in ohms? And is its power at that load a sensible match for what the speakers can take?</p>' },
      { id: 'tops4', title: 'Four tops, one amp', xp: 100, project: true, terms: [], mount: SP.wire(SP.rigs.tops4),
        takeaway: 'Check the amp loads line in the test result. Reading that figure before powering on should become a habit.',
        brief: '<p>A wide outdoor space needs four tops, but there is only one 2-channel amplifier, with a 4 Ω minimum per channel. Every top is 8 Ω.</p><p>Use the LINK sockets to share each amp channel between speakers without overloading it. The test shows the load on every channel.</p>' },
      { id: 'bigrig', title: 'One amp, six speakers', xp: 140, project: true, terms: [], mount: SP.wire(SP.rigs.big),
        takeaway: 'This layout, a 4-channel amp running two subs and four tops through a crossover, is one of the most common portable rigs anywhere.',
        brief: '<p>A 4-channel amplifier can run an entire system: two channels for subwoofers, two for tops. The crossover decides which channels get bass.</p><p>Wire two subs and four tops so that every speaker gets the right part of the range and no amp channel drops below 4 Ω.</p>' },
    ],
  });

  SP.stages.push({
    title: 'Rooms and outdoors', blurb: 'The same system behaves differently in every space. This stage covers feedback, placement, distance and power.',
    levels: [
      { id: 'roomquiz', title: 'Feedback and placement', xp: 50, terms: ['feedback', 'cardioid', 'inverse'], mount: roomQuiz,
        takeaway: 'Most feedback is solved before the event, by where you put the speakers and how close the mics are.',
        brief: '<p>That rising howl is the best-known sound in live audio, and almost all of it is preventable. Where the speakers and microphones stand matters more than any piece of equipment.</p>' },
      { id: 'ringout', title: 'Ring out the system', xp: 90, terms: ['ringout'], mount: ringOut,
        takeaway: 'Three narrow cuts, and the system can now run several dB louder before it feeds back.',
        brief: '<p>Before an event, engineers deliberately push the system until it starts to ring, find the frequency, and cut it on a graphic equaliser. This is called <b>ringing out</b>.</p><p>Push the mic level up, listen to the ring, and pull down the one band that matches it. Cutting the wrong band damages the sound and leaves the ring.</p>' },
      { id: 'delay', title: 'Time-align a delay speaker', xp: 90, terms: ['delay'], mount: delayLab,
        takeaway: 'Distance in metres times 2.9 gives the delay in milliseconds. Engineers often add a few extra so the sound still seems to come from the stage.',
        brief: '<p>For a deep crowd you add a second set of speakers part-way back. But electricity is instant and sound is slow, so those speakers play before the sound from the stage arrives. Listeners hear a confusing echo.</p><p>The fix is to <b>delay</b> the signal to the far speakers until the stage sound has caught up.</p><div class="it"><b>In everyday terms:</b> think of thunder and lightning. You see the flash at once, but the sound takes a few seconds to reach you. The far speakers get their signal instantly, like the flash, so you hold it back until the “thunder” from the stage arrives.</div>' },
      { id: 'outdoor', title: 'Plan an outdoor event', xp: 90, project: true, terms: ['poweron'], mount: outdoorQuiz,
        takeaway: 'Power and safety decisions are made before anyone plugs in a microphone.',
        brief: '<p>You are running sound for an open-air event with no mains power. Eight decisions stand between you and a safe, working system.</p>' },
    ],
  });
})();
