/* Signal Path core: helpers, save data, router, shared level widgets. */
(function () {
  const SP = (window.SP = { stages: [], glossary: {}, cleanup: [], upcoming: [] });
  const NS = 'http://www.w3.org/2000/svg';
  function mk(create) {
    return function (tag, attrs, ...kids) {
      const e = create(tag);
      for (const k in attrs || {}) {
        const v = attrs[k];
        if (v === false || v == null) continue;
        if (k === 'html') e.innerHTML = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
      for (const c of kids.flat(Infinity)) {
        if (c == null || c === false) continue;
        e.append(c.nodeType ? c : document.createTextNode(String(c)));
      }
      return e;
    };
  }
  const h = (SP.h = mk((t) => document.createElement(t)));
  const s = (SP.s = mk((t) => document.createElementNS(NS, t)));

  const ICONS = {
    play: ['M7 4.5v15l12.5-7.5z', true], stop: ['M6 6h12v12H6z', true],
    check: ['M4.5 12.5l5 5L19.5 7'], x: ['M6 6l12 12M18 6L6 18'],
    arrow: ['M5 12h14M13 6l6 6-6 6'], back: ['M19 12H5M11 6l-6 6 6 6'],
    lock: ['M7 11V8a5 5 0 0110 0v3M5.5 11h13v9h-13z'],
    star: ['M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.4l-5.8 3.2 1.3-6.5L2.7 9.6l6.5-.8z', true],
    ear: ['M7 10a5 5 0 1110 0c0 3-3 3.5-3 6.5a3 3 0 01-6 0M10 10a2 2 0 114 0'],
  };
  SP.icon = function (name, size) {
    const [d, fill] = ICONS[name];
    return s('svg', { viewBox: '0 0 24 24', width: size || 18, height: size || 18, 'aria-hidden': 'true' },
      s('path', { d, fill: fill ? 'currentColor' : 'none', stroke: fill ? 'none' : 'currentColor', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  };
  SP.stars = function (n) {
    const w = h('span', { class: 'stars', role: 'img', 'aria-label': n + ' of 3 stars' });
    for (let i = 0; i < 3; i++) { const st = SP.icon('star', 15); if (i >= n) st.setAttribute('class', 'off'); w.append(st); }
    return w;
  };

  /* ---- Save data (browser storage, with export and import) ---- */
  const KEY = 'signalpath.save.v1';
  const blank = () => ({ v: 1, name: '', xp: 0, done: {}, terms: [], sound: true, sandbox: null });
  let mem = blank();
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) mem = Object.assign(blank(), d); } catch (e) { /* storage unavailable: play without saving */ }
  SP.store = {
    get data() { return mem; },
    save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ } },
    replace(d) { mem = Object.assign(blank(), d); this.save(); },
    reset() { mem = blank(); this.save(); },
  };

  const RANKS = [[0, 'Newcomer'], [120, 'Cable runner'], [320, 'Stagehand'], [600, 'Trainee operator'], [1000, 'Operator']];
  SP.rank = function () { let r = RANKS[0][1]; for (const [xp, n] of RANKS) if (mem.xp >= xp) r = n; return r; };

  let toastT;
  SP.toast = function (msg) {
    const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 4500);
  };

  SP.levels = () => SP.stages.flatMap((st) => st.levels.map((l) => Object.assign(l, { stage: st })));
  SP.unlocked = function (level) {
    const all = SP.levels(); const i = all.indexOf(level);
    return i <= 0 || !!mem.done[all[i - 1].id];
  };

  /* ---- Task checklist ---- */
  SP.tasks = function (labels, onAll) {
    const done = labels.map(() => false);
    const items = labels.map((t) => h('li', {}, h('span', { class: 'box' }, SP.icon('check', 16)), h('span', { html: t })));
    const el = h('ul', { class: 'tasks', 'aria-label': 'Tasks' }, items);
    return { el, done, mark(i) { if (done[i]) return; done[i] = true; items[i].classList.add('ok'); if (done.every(Boolean)) onAll(); } };
  };

  /* ---- Multiple-choice run: wrong answers come back at the end ---- */
  SP.choice = function (root, api, items) {
    const queue = items.slice(); const total = items.length; let misses = 0, cleared = 0;
    const box = h('div', { class: 'panel' }); root.append(box);
    function show() {
      const it = queue[0]; box.textContent = '';
      const fb = h('div', { 'aria-live': 'polite' });
      const opts = it.options.map((o, i) => h('button', { class: 'opt', type: 'button', onclick: () => pick(i) }, o));
      box.append(...[
        h('div', { class: 'q-count' }, 'Question ' + (cleared + 1) + ' of ' + total),
        h('div', { class: 'q-bar' }, h('i', { style: 'width:' + (cleared / total) * 100 + '%' })),
        h('h3', {}, it.prompt),
        it.art ? h('div', { class: 'q-art' }, it.art()) : null,
        it.sound ? h('p', { style: 'margin-top:14px' }, h('button', { class: 'btn small', type: 'button', onclick: it.sound }, SP.icon('play', 16), 'Play the sound')) : null,
        h('div', { class: 'opts' }, opts), fb].filter(Boolean));
      function pick(i) {
        const right = i === it.answer;
        opts.forEach((b) => (b.disabled = true));
        opts[i].classList.add(right ? 'right' : 'wrong');
        if (right) cleared++; else { misses++; opts[it.answer].classList.add('right'); queue.push(it); }
        queue.shift();
        const more = queue.length > 0;
        const go = h('button', { class: 'btn primary', type: 'button', onclick: () => (more ? show() : finish()) }, more ? 'Next' : 'Finish', SP.icon('arrow'));
        fb.append(h('div', { class: 'note ' + (right ? 'ok' : 'bad') },
          h('p', {}, h('b', {}, right ? 'Correct. ' : 'Not quite. '), it.why, right ? '' : ' This one will come back at the end.')),
          h('p', { style: 'margin-top:16px' }, go));
        go.focus();
      }
    }
    function finish() { box.remove(); api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1); }
    show();
  };

  /* ---- Views ---- */
  const app = () => document.getElementById('app');
  function setNav(name) {
    document.querySelectorAll('.top nav a').forEach((a) => (a.dataset.nav === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const r = document.getElementById('rank'); r.textContent = '';
    r.append(h('b', {}, (mem.name ? mem.name + ' · ' : '') + SP.rank()), mem.xp + ' XP');
  }

  function viewMap() {
    setNav('course');
    const root = app();
    const all = SP.levels(); const next = all.find((l) => !mem.done[l.id]);
    root.append(h('section', { class: 'intro' },
      h('div', {},
        h('h1', {}, 'Learn live sound by plugging things in'),
        h('p', {}, 'No background needed. Each level puts gear in front of you: connect it, turn it up, and hear what you did. Start with what sound is and work up to running a full system.'),
        h('p', { style: 'margin-top:22px' }, h('a', { class: 'btn primary', href: next ? '#/level/' + next.id : '#/sandbox' }, SP.icon('play'), next ? (mem.xp ? 'Continue: ' : 'Start: ') + next.title : 'Open the sandbox'))),
      h('div', { class: 'legend' },
        h('h3', {}, 'Three colours to remember'),
        h('ul', {},
          h('li', {}, h('i', { class: 'lv-mic' }), h('span', {}, h('b', {}, 'Mic level. '), 'Tiny signal straight from a microphone.')),
          h('li', {}, h('i', { class: 'lv-line' }), h('span', {}, h('b', {}, 'Line level. '), 'Working signal between mixers, processors and amps.')),
          h('li', {}, h('i', { class: 'lv-spk' }), h('span', {}, h('b', {}, 'Speaker level. '), 'High power from an amp to a speaker.'))))));
    SP.stages.forEach((st, si) => {
      const col = ['var(--mic)', 'var(--line)', 'var(--spk)'][si % 3];
      root.append(h('section', { class: 'stage', style: '--stagec:' + col },
        h('h2', {}, 'Stage ' + (si + 1) + ': ' + st.title), h('p', {}, st.blurb),
        h('ol', { class: 'path' }, st.levels.map((l, li) => {
          const d = mem.done[l.id], open = SP.unlocked(l);
          const inner = [h('span', { class: 'sock' }, d ? SP.icon('check', 22) : open ? (si + 1) + '.' + (li + 1) : SP.icon('lock', 20)),
            h('span', { class: 'ttl' }, l.title),
            h('span', { class: 'meta' }, d ? SP.stars(d.stars) : open ? (l.project ? 'Project' : 'Lesson') + ' · ' + l.xp + ' XP' : 'Locked')];
          return h('li', { class: open ? 'open' : '' }, open
            ? h('a', { class: 'node ' + (d ? 'done' : 'open'), href: '#/level/' + l.id }, inner)
            : h('span', { class: 'node locked', 'aria-label': l.title + ', locked' }, inner));
        }))));
    });
    root.append(h('section', { class: 'next-up' },
      h('h2', {}, 'Still to come'),
      h('p', { style: 'color:var(--ink-2);margin-top:8px' }, 'These stages are being built. Your progress carries over.'),
      h('dl', {}, SP.upcoming.flatMap(([t, d]) => [h('dt', {}, t), h('dd', {}, d)]))));
  }

  function viewLevel(id) {
    setNav('course');
    const all = SP.levels(); const level = all.find((l) => l.id === id);
    if (!level || !SP.unlocked(level)) { location.hash = '#/'; return; }
    const si = SP.stages.indexOf(level.stage), li = level.stage.levels.indexOf(level);
    const root = app();
    const area = h('div', {});
    root.append(h('a', { class: 'crumb', href: '#/' }, SP.icon('back', 16), 'Stage ' + (si + 1) + ': ' + level.stage.title),
      h('h2', {}, (si + 1) + '.' + (li + 1) + ' ' + level.title),
      h('div', { class: 'brief', html: level.brief }), area);
    let finished = false;
    level.mount(area, {
      complete(stars) {
        if (finished) return; finished = true;
        const first = !mem.done[id];
        if (first) mem.xp += level.xp;
        mem.done[id] = { stars: Math.max(stars, first ? 0 : mem.done[id].stars) };
        const fresh = (level.terms || []).filter((t) => !mem.terms.includes(t));
        mem.terms.push(...fresh); SP.store.save(); setNav('course');
        const nx = all[all.indexOf(level) + 1];
        const panel = h('section', { class: 'finish', tabindex: '-1' },
          h('h2', {}, level.project ? 'Project complete' : 'Level complete'),
          h('div', { class: 'row' }, SP.stars(stars), h('span', {}, first ? '+' + level.xp + ' XP' : 'Replayed, best score kept')),
          fresh.length ? h('p', {}, 'Added to your glossary: ' + fresh.map((t) => SP.glossary[t][0]).join(', ') + '.') : null,
          level.takeaway ? h('p', {}, level.takeaway) : null,
          h('div', { class: 'row' },
            nx ? h('a', { class: 'btn primary', href: '#/level/' + nx.id }, 'Next: ' + nx.title, SP.icon('arrow')) : h('a', { class: 'btn primary', href: '#/sandbox' }, 'Try the sandbox', SP.icon('arrow')),
            h('a', { class: 'btn', href: '#/' }, 'Back to the course')));
        root.append(panel); panel.focus({ preventScroll: true }); panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
    });
  }

  function viewGlossary() {
    setNav('glossary');
    const keys = Object.keys(SP.glossary).sort((a, b) => SP.glossary[a][0].localeCompare(SP.glossary[b][0]));
    const have = keys.filter((k) => mem.terms.includes(k)).length;
    app().append(h('h1', {}, 'Glossary'),
      h('p', { style: 'margin-top:14px;color:var(--ink-2)' }, have + ' of ' + keys.length + ' terms unlocked. New terms appear as you meet them in the course.'),
      h('dl', { class: 'gloss' }, keys.map((k) => {
        const [t, d, it] = SP.glossary[k]; const got = mem.terms.includes(k);
        return h('div', { class: got ? '' : 'lockd' }, h('dt', {}, got ? t : t + ' (locked)'),
          got ? [h('dd', {}, d), it ? h('dd', { class: 'it' }, 'In IT terms: ' + it) : null] : null);
      })));
  }

  function viewSettings() {
    setNav('settings');
    const name = h('input', { type: 'text', id: 'nm', value: mem.name, placeholder: 'Your name', maxlength: 40, oninput: () => { mem.name = name.value.trim(); SP.store.save(); setNav('settings'); } });
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: () => {
      const f = file.files[0]; if (!f) return;
      f.text().then((t) => { const d = JSON.parse(t); if (!d || d.v !== 1 || typeof d.done !== 'object') throw 0; SP.store.replace(d); SP.toast('Save file loaded.'); route(); })
        .catch(() => SP.toast('That file is not a Signal Path save. Nothing was changed.'));
    } });
    const snd = h('button', { class: 'btn', type: 'button', 'aria-pressed': String(mem.sound), onclick: () => { mem.sound = !mem.sound; SP.store.save(); route(); } }, mem.sound ? 'Sound is on' : 'Sound is off');
    let armed = false;
    const reset = h('button', { class: 'btn', type: 'button', onclick: () => {
      if (!armed) { armed = true; reset.textContent = 'Click again to erase all progress'; return; }
      SP.store.reset(); SP.toast('Progress erased.'); route();
    } }, 'Erase progress');
    app().append(h('h1', {}, 'Save and settings'),
      h('div', { class: 'field' }, h('label', { for: 'nm' }, 'Name shown on your progress'), name),
      h('section', { class: 'set' }, h('h2', {}, 'Your save file'),
        h('p', { style: 'margin-top:10px' }, 'Progress is saved in this browser automatically. Download a save file to move to another device or keep a backup.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => {
            const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(mem, null, 1)], { type: 'application/json' })), download: 'signal-path-save.json' });
            document.body.append(a); a.click(); a.remove();
          } }, 'Download save file'),
          h('button', { class: 'btn', type: 'button', onclick: () => file.click() }, 'Load a save file'), file)),
      h('section', { class: 'set' }, h('h2', {}, 'Sound'),
        h('p', { style: 'margin-top:10px' }, 'The course plays tones and test music. Keep your volume moderate, especially on headphones.'), snd),
      h('section', { class: 'set' }, h('h2', {}, 'Start over'), h('p', { style: 'margin-top:10px' }, 'This removes all progress stored in this browser.'), reset));
  }

  function route() {
    SP.cleanup.splice(0).forEach((f) => { try { f(); } catch (e) { /* ignore */ } });
    const root = app(); root.textContent = '';
    const p = location.hash.replace(/^#\/?/, '').split('/');
    if (p[0] === 'level') viewLevel(p[1]);
    else if (p[0] === 'sandbox') { setNav('sandbox'); SP.viewSandbox(root); }
    else if (p[0] === 'glossary') viewGlossary();
    else if (p[0] === 'settings') viewSettings();
    else viewMap();
    window.scrollTo(0, 0);
  }
  SP.start = function () { window.addEventListener('hashchange', route); route(); };
})();
