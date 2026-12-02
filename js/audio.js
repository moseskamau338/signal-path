/* Web Audio: tones, hum and a small test loop. Everything goes through one quiet master. */
(function () {
  let ctx, master;
  const g = (db) => Math.pow(10, db / 20);
  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.value = SP.store.data.sound ? 0.5 : 0;
    return ctx;
  }
  const silent = { set() {}, stop() {} };

  function tone(f, db, type) {
    const c = ac(); if (!c) return silent;
    const o = c.createOscillator(), a = c.createGain();
    o.type = type || 'sine'; o.frequency.value = f; a.gain.value = 0;
    a.gain.setTargetAtTime(g(db), c.currentTime, 0.02);
    o.connect(a); a.connect(master); o.start();
    let dead = false;
    return {
      set(f2, db2) { if (dead) return; o.frequency.setTargetAtTime(f2, c.currentTime, 0.02); a.gain.setTargetAtTime(g(db2), c.currentTime, 0.02); },
      stop() { if (dead) return; dead = true; a.gain.setTargetAtTime(0, c.currentTime, 0.03); o.stop(c.currentTime + 0.2); },
    };
  }
  function beep(f, dur, db) { const t = tone(f, db == null ? -14 : db); setTimeout(t.stop, (dur || 0.8) * 1000); return t; }

  /* Mains hum: a 50 Hz buzz with harmonics. */
  function hum(db) {
    const c = ac(); if (!c) return silent;
    const o = c.createOscillator(), lp = c.createBiquadFilter(), a = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = 50; lp.type = 'lowpass'; lp.frequency.value = 900; a.gain.value = g(db);
    o.connect(lp); lp.connect(a); a.connect(master); o.start();
    return { set(_, db2) { a.gain.setTargetAtTime(g(db2), c.currentTime, 0.02); }, stop() { a.gain.setTargetAtTime(0, c.currentTime, 0.03); o.stop(c.currentTime + 0.2); } };
  }

  /* Test loop: kick drum (bass) plus plucked chords (mids and highs).
     low / high say which parts of the range the wired system can reproduce. */
  function loop(low, high) {
    const c = ac(); if (!c) return silent;
    const bus = c.createGain(), lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), gl = c.createGain(), gh = c.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 170; hp.type = 'highpass'; hp.frequency.value = 190;
    gl.gain.value = low ? 1 : 0; gh.gain.value = high ? 0.8 : 0;
    bus.connect(lp); lp.connect(gl); gl.connect(master); bus.connect(hp); hp.connect(gh); gh.connect(master);
    const chords = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
    let step = 0;
    function hit() {
      const t = c.currentTime + 0.03;
      if (step % 2 === 0) {
        const o = c.createOscillator(), a = c.createGain();
        o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.14);
        a.gain.setValueAtTime(0.9, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        o.connect(a); a.connect(bus); o.start(t); o.stop(t + 0.35);
      }
      chords[(step >> 2) % 4].forEach((f, i) => {
        if (step % 2 === 1 || i === 0) {
          const o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.value = f * 2;
          a.gain.setValueAtTime(0.13, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o.connect(a); a.connect(bus); o.start(t); o.stop(t + 0.32);
        }
      });
      step++;
    }
    hit(); const iv = setInterval(hit, 280);
    return { set() {}, stop() { clearInterval(iv); setTimeout(() => { gl.disconnect(); gh.disconnect(); }, 400); } };
  }

  SP.audio = { tone, beep, hum, loop };
})();
