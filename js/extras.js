/* Ear-training gym, certificate exams and printable certificates. */
(function () {
  const { h, s } = SP;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /* ---- Gym ---- */
  const B7 = [125, 250, 500, 1000, 2000, 4000, 8000], B4 = [125, 500, 2000, 8000];
  let live = null; const stopLive = () => { if (live) { clearTimeout(live.t); live.stop(); live = null; } };
  const DRILLS = {
    freq: { title: 'Name that frequency', rounds: 10, blurb: 'A tone plays. Name its band. This is the skill behind finding feedback fast.',
      make() { const i = Math.floor(Math.random() * 7); return { play: () => SP.audio.beep(B7[i], 1), options: B7.map(SP.fmtHz), answer: i, reveal: 'It was ' + SP.fmtHz(B7[i]) + '.' }; } },
    level: { title: 'Louder, quieter or the same?', rounds: 10, blurb: 'Two tones play one after the other. Judge the second against the first. A 3 dB step is subtle.',
      make() { const d = pick([-6, -3, 0, 3, 6]); return { play: () => { SP.audio.beep(600, 0.6, -22); setTimeout(() => SP.audio.beep(600, 0.6, -22 + d), 950); }, options: ['The second tone is quieter', 'They are the same', 'The second tone is louder'], answer: d < 0 ? 0 : d === 0 ? 1 : 2, reveal: d ? 'The second tone was ' + (d > 0 ? '+' : '') + d + ' dB.' : 'Both tones were the same level.' }; } },
    boost: { title: 'Which band is boosted?', rounds: 8, blurb: 'Music plays with one band pushed up by 12 dB. Say which. This is how you learn to hear what an EQ knob will do before you touch it.',
      make() { const i = Math.floor(Math.random() * 4); return { play: () => { stopLive(); const A = SP.audio; if (!A.ready()) return; const lp = A.loop(true, true, A.chain([A.filter('peaking', B4[i], 13, 1.1), A.gainNode(-12)]), true); live = { stop: lp.stop, t: setTimeout(stopLive, 4500) }; }, options: B4.map(SP.fmtHz), answer: i, reveal: 'The boost was at ' + SP.fmtHz(B4[i]) + '.' }; } },
  };
  SP.viewGym = function (root, id) {
    const gym = SP.store.data.gym, d = DRILLS[id];
    SP.cleanup.push(stopLive);
    if (!d) {
      root.append(h('h1', {}, 'Ear-training gym'), h('p', { style: 'margin:14px 0 8px;font-size:1.1rem;color:var(--ink-2)' }, 'Short drills to repeat as often as you like. Five minutes a day does more than an hour once a month. Headphones help.'),
        h('dl', { class: 'gloss' }, Object.keys(DRILLS).map((k) => h('div', {}, h('dt', {}, DRILLS[k].title), h('dd', {}, DRILLS[k].blurb),
          h('dd', { class: 'row', style: 'margin-top:12px' }, h('a', { class: 'btn primary', href: '#gym-' + k }, SP.icon('play'), 'Start'), h('span', { style: 'color:var(--ink-2)' }, gym[k] != null ? 'Best: ' + gym[k] + ' of ' + DRILLS[k].rounds : 'Not tried yet'))))));
      return;
    }
    let n = 0, score = 0; const box = h('div', { class: 'panel' });
    root.append(h('a', { class: 'crumb', href: '#gym' }, SP.icon('back', 16), 'Ear-training gym'), h('h2', {}, d.title), h('p', { class: 'brief' }, d.blurb), box);
    function round() {
      const r = d.make(), fb = h('div', { 'aria-live': 'polite' }); box.textContent = '';
      const opts = r.options.map((o, i) => h('button', { class: 'opt', type: 'button', onclick: () => {
        stopLive(); const right = i === r.answer; if (right) score++; opts.forEach((b) => (b.disabled = true)); opts[i].classList.add(right ? 'right' : 'wrong'); opts[r.answer].classList.add('right'); n++;
        const go = h('button', { class: 'btn primary', type: 'button', onclick: () => (n < d.rounds ? round() : end()) }, n < d.rounds ? 'Next' : 'See my score', SP.icon('arrow'));
        fb.append(h('div', { class: 'note ' + (right ? 'ok' : 'bad') }, h('p', {}, h('b', {}, right ? 'Correct. ' : 'Not this time. '), r.reveal)), h('p', { style: 'margin-top:16px' }, go)); go.focus();
      } }, o));
      box.append(h('div', { class: 'q-count' }, 'Round ' + (n + 1) + ' of ' + d.rounds + ' · Score ' + score), h('div', { class: 'q-bar' }, h('i', { style: 'width:' + (n / d.rounds) * 100 + '%' })),
        h('p', {}, h('button', { class: 'btn', type: 'button', onclick: r.play }, SP.icon('ear'), 'Play')), h('div', { class: 'opts' }, opts), fb);
    }
    function end() {
      const best = Math.max(score, gym[id] || 0), isBest = score > (gym[id] || -1); gym[id] = best; SP.store.save(); box.remove();
      SP.finish(root, { title: score + ' of ' + d.rounds, body: [h('p', {}, isBest ? 'A new personal best.' : 'Your best is ' + best + ' of ' + d.rounds + '.')],
        actions: [h('button', { class: 'btn primary', type: 'button', onclick: SP.route }, 'Go again'), h('a', { class: 'btn', href: '#gym' }, 'Back to the gym')] });
    }
    round();
  };

  /* ---- Certificates ---- */
  const TIERS = [
    { id: 'volunteer', name: 'Volunteer', needs: 'rig3', upTo: 3, rig: 'rig2', mins: 12, covers: 'Stages 1 to 3', can: 'set up and connect a small sound system safely' },
    { id: 'operator', name: 'Operator', needs: 'mix', upTo: 5, rig: 'monitors', mins: 12, covers: 'Stages 1 to 5', can: 'set gain structure, run a mixer and provide monitor mixes' },
    { id: 'engineer', name: 'Engineer', needs: 'outdoor', upTo: 7, rig: 'big', mins: 15, covers: 'Stages 1 to 7', can: 'design, wire and run multi-amplifier systems indoors and outdoors' },
    { id: 'systech', name: 'System Tech', needs: 'capstone', upTo: 8, rig: 'capstone', mins: 18, covers: 'Stages 1 to 8', can: 'plan, patch, tune and troubleshoot a complete sound system' },
  ];
  const QN = 12, PASS = 10;
  const code = (t) => { let x = 2166136261; for (const ch of t) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).toUpperCase().padStart(8, '0'); };
  const niceDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

  SP.viewCerts = function (root) {
    const d = SP.store.data;
    root.append(h('h1', {}, 'Certificates'),
      h('p', { style: 'margin:14px 0 8px;font-size:1.1rem;color:var(--ink-2)' }, 'Four practical exams. Each has ' + QN + ' questions with no second tries, then a wiring task with no hints, all against the clock. Signal Path is a free self-study course, so these are not accredited qualifications. They are an honest record that you passed a real test.'),
      h('dl', { class: 'gloss' }, TIERS.map((t) => {
        const c = d.certs[t.id], open = !!d.done[t.needs];
        return h('div', {}, h('dt', {}, t.name), h('dd', {}, 'Covers ' + t.covers.toLowerCase() + '. Shows you can ' + t.can + '. ' + t.mins + ' minutes.'),
          h('dd', { class: 'row', style: 'margin-top:12px' }, c ? [h('a', { class: 'btn primary', href: '#cert-' + t.id }, 'View certificate'), h('span', { style: 'color:var(--ink-2)' }, 'Passed ' + niceDate(c.date) + ', ' + c.score + ' of ' + QN)]
            : open ? h('a', { class: 'btn primary', href: '#exam-' + t.id }, 'Take the exam') : h('span', { style: 'color:var(--ink-2)' }, [SP.icon('lock', 16), ' Finish ' + t.covers.toLowerCase() + ' to unlock.'])));
      })));
  };

  SP.viewExam = function (root, id) {
    const t = TIERS.find((x) => x.id === id), d = SP.store.data;
    if (!t || !d.done[t.needs]) { location.hash = '#certificates'; return; }
    const area = h('div', {}), clock = h('p', { class: 'clock', role: 'timer' });
    root.append(h('a', { class: 'crumb', href: '#certificates' }, SP.icon('back', 16), 'Certificates'), h('h2', {}, t.name + ' exam'), area);
    const name = h('input', { type: 'text', id: 'exn', value: d.name, maxlength: 40, placeholder: 'Name for the certificate' });
    const begin = h('button', { class: 'btn primary', type: 'button', onclick: () => {
      if (!name.value.trim()) { name.focus(); return SP.toast('Enter the name to print on the certificate.'); }
      d.name = name.value.trim(); SP.store.save(); run();
    } }, SP.icon('play'), 'Start the exam');
    area.append(h('div', { class: 'panel' }, h('p', {}, 'Part 1 is ' + QN + ' questions drawn from ' + t.covers.toLowerCase() + '. Each can be answered once. Part 2 is a wiring task with no hints and two test attempts.'),
      h('p', {}, 'You have ' + t.mins + ' minutes for both parts. To pass you need ' + PASS + ' of ' + QN + ' and a working system.'),
      h('div', { class: 'field' }, h('label', { for: 'exn' }, 'Name for the certificate'), name), begin));

    function run() {
      const end = Date.now() + t.mins * 60000; let over = false, right = 0, tests = 0;
      const main = SP.stages.filter((st) => !st.extra).slice(0, t.upTo);
      const pool = SP.shuffle(main.flatMap((st) => st.levels).filter((l) => l.mount.items).flatMap((l) => l.mount.items)).slice(0, QN);
      const tick = () => { const left = Math.max(0, Math.round((end - Date.now()) / 1000)); clock.textContent = 'Time left ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); if (!left) finish(false, 'Time ran out.'); };
      const iv = setInterval(tick, 1000); SP.cleanup.push(() => clearInterval(iv));
      area.textContent = ''; area.append(clock, h('h3', { style: 'margin:6px 0 16px' }, 'Part 1: questions')); tick();
      SP.choice(area, null, pool, (r) => {
        if (over) return; right = r; area.textContent = '';
        area.append(clock, h('h3', { style: 'margin:6px 0 10px' }, 'Part 2: practical'), h('p', { class: 'brief' }, 'Wire this system so that every speaker works correctly. You scored ' + right + ' of ' + QN + ' in part 1.'));
        SP.wiring.mount(area, Object.assign({}, SP.rigs[t.rig], { hints: null, onTest(res) { tests++; if (!res.issues.length) setTimeout(() => finish(true), 1500); else if (tests >= 2) finish(false, 'The system still had faults after two tests.'); } }));
      });
      function finish(practical, why) {
        if (over) return; over = true; clearInterval(iv);
        const passed = practical && right >= PASS;
        if (passed) {
          const date = new Date().toISOString().slice(0, 10), first = !d.certs[t.id];
          d.certs[t.id] = { date, score: right, name: d.name, code: 'SP-' + t.id.slice(0, 3).toUpperCase() + '-' + code(d.name + '|' + t.id + '|' + date) };
          if (first) d.xp += 200; SP.store.save();
        }
        SP.finish(root, { title: passed ? 'Passed: ' + t.name : 'Not passed this time',
          body: [h('p', {}, 'Questions: ' + right + ' of ' + QN + ' (pass mark ' + PASS + '). Practical: ' + (practical ? 'working system.' : 'not completed.') + (why ? ' ' + why : '')),
            passed ? null : h('p', {}, right < PASS ? 'Replay the lessons where you were unsure, then try again. The questions change each time.' : 'Your theory was strong enough. Practise the wiring in the sandbox and try again.')],
          actions: passed ? [h('a', { class: 'btn primary', href: '#cert-' + t.id }, 'View my certificate', SP.icon('arrow'))] : [h('button', { class: 'btn primary', type: 'button', onclick: SP.route }, 'Try again'), h('a', { class: 'btn', href: '#course' }, 'Back to the course')] });
      }
    }
  };

  SP.viewCert = function (root, id) {
    const t = TIERS.find((x) => x.id === id), c = t && SP.store.data.certs[id];
    if (!c) { location.hash = '#certificates'; return; }
    root.append(h('a', { class: 'crumb noprint', href: '#certificates' }, SP.icon('back', 16), 'Certificates'),
      h('article', { class: 'cert' },
        s('svg', { viewBox: '0 0 44 24', width: 88, height: 48, 'aria-hidden': 'true' }, s('path', { d: 'M2 12h6c3 0 3-9 6-9s3 18 6 18 3-13 6-13 3 4 6 4h10', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round' })),
        h('p', { class: 'cert-org' }, 'Signal Path live sound course'),
        h('p', {}, 'This certifies that'), h('h1', {}, c.name),
        h('p', {}, 'has passed the timed theory and practical examination for'), h('h2', {}, t.name),
        h('p', {}, 'and has shown that they can ' + t.can + '.'),
        h('dl', { class: 'cert-meta' }, h('div', {}, h('dt', {}, 'Date'), h('dd', {}, niceDate(c.date))), h('div', {}, h('dt', {}, 'Theory score'), h('dd', {}, c.score + ' of ' + QN)), h('div', {}, h('dt', {}, 'Certificate code'), h('dd', {}, c.code))),
        h('p', { class: 'cert-small' }, 'Signal Path is a free self-study course. This certificate records a passed course examination and is not an accredited qualification.')),
      h('p', { class: 'row noprint', style: 'margin-top:20px' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { try { window.print(); } catch (e) { SP.toast('Use your browser’s Print command to print or save as PDF.'); } } }, 'Print or save as PDF')));
  };
})();
