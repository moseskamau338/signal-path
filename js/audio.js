/* Web Audio: tones, hum, noise, a test loop, a four-part band and effect chains.
   Everything goes through one quiet master. */
(function () {
  let ctx, master, noiseBuf;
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
  const silent = { set() {}, stop() {}, node: null };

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
  function click(at, db) {
    const c = ac(); if (!c) return; const t = c.currentTime + 0.05 + (at || 0) / 1000, o = c.createOscillator(), a = c.createGain();
    o.frequency.value = 1500; a.gain.setValueAtTime(g(db == null ? -8 : db), t); a.gain.exponentialRampToValueAtTime(0.0008, t + 0.03);
    o.connect(a); a.connect(master); o.start(t); o.stop(t + 0.04);
  }

  function hum(db) {
    const c = ac(); if (!c) return silent;
    const o = c.createOscillator(), lp = c.createBiquadFilter(), a = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = 50; lp.type = 'lowpass'; lp.frequency.value = 900; a.gain.value = g(db);
    o.connect(lp); lp.connect(a); a.connect(master); o.start();
    return { set(_, db2) { a.gain.setTargetAtTime(g(db2), c.currentTime, 0.02); }, stop() { a.gain.setTargetAtTime(0, c.currentTime, 0.03); o.stop(c.currentTime + 0.2); } };
  }

  function noiseSrc(c) {
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6 + (Math.random() * 2 - 1) * 0.25; } }
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s;
  }

  /* Test loop: kick drum (bass) plus plucked chords. dest defaults to the master.
     rich adds bright harmonics and a hi-hat so EQ changes are easy to hear. */
  function loop(low, high, dest, rich) {
    const c = ac(); if (!c) return silent;
    const bus = c.createGain(), lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), gl = c.createGain(), gh = c.createGain(), out = dest || master;
    lp.type = 'lowpass'; lp.frequency.value = 170; hp.type = 'highpass'; hp.frequency.value = 190;
    gl.gain.value = low ? 1 : 0; gh.gain.value = high ? 0.8 : 0;
    bus.connect(lp); lp.connect(gl); gl.connect(out); bus.connect(hp); hp.connect(gh); gh.connect(out);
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
          const o = c.createOscillator(), a = c.createGain(); o.type = rich ? 'sawtooth' : 'triangle'; o.frequency.value = f * 2;
          a.gain.setValueAtTime(rich ? 0.07 : 0.13, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
          o.connect(a); a.connect(bus); o.start(t); o.stop(t + 0.32);
        }
      });
      if (rich) { const n = noiseSrc(c), f = c.createBiquadFilter(), a = c.createGain(); f.type = 'highpass'; f.frequency.value = 6000; a.gain.setValueAtTime(0.05, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.06); n.connect(f); f.connect(a); a.connect(bus); n.start(t); n.stop(t + 0.08); }
      step++;
    }
    hit(); const iv = setInterval(hit, 280);
    return { set() {}, stop() { clearInterval(iv); setTimeout(() => { gl.disconnect(); gh.disconnect(); }, 400); } };
  }

  /* A chain of nodes ending at the master: source -> nodes... -> master. Returns the entry node. */
  function chain(nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); nodes[nodes.length - 1].connect(master); return nodes[0]; }
  function filter(type, freq, gain, q) { const c = ac(), f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (gain != null) f.gain.value = gain; if (q) f.Q.value = q; return f; }
  function gainNode(db) { const c = ac(), a = c.createGain(); a.gain.value = g(db); return a; }
  function noise(db, dest) { const c = ac(); if (!c) return silent; const s = noiseSrc(c), a = c.createGain(); a.gain.value = g(db); s.connect(a); a.connect(dest || master); s.start(); return { node: a, set(_, d) { a.gain.setTargetAtTime(g(d), c.currentTime, 0.03); }, stop() { try { s.stop(); } catch (e) { /* already stopped */ } a.disconnect(); } }; }

  /* Preamp demo: the loop at level L dB relative to clipping. Above 0 it distorts; far below, hiss shows through. */
  function preamp(L) {
    const c = ac(); if (!c) return silent;
    const pre = c.createGain(), sh = c.createWaveShaper(), sum = c.createGain(), mk = c.createGain();
    const curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = (i / 511.5) - 1; curve[i] = Math.max(-0.5, Math.min(0.5, x)); } sh.curve = curve;
    pre.connect(sh); sh.connect(sum); sum.connect(mk); mk.connect(master);
    const hiss = noise(-56, sum), lp = loop(true, true, pre);
    const set = (_, l) => { pre.gain.setTargetAtTime(g(l) * 0.5, c.currentTime, 0.03); mk.gain.setTargetAtTime(g(Math.max(-8, Math.min(40, -l))), c.currentTime, 0.03); };
    set(0, L);
    return { set, stop() { lp.stop(); hiss.stop(); setTimeout(() => mk.disconnect(), 300); } };
  }

  /* Four-part band with a fader per part, for mixing practice. */
  function band(levels) {
    const c = ac(); if (!c) return silent;
    const bus = c.createGain(); bus.gain.value = 0.35; bus.connect(master);
    const gs = {}; ['kick', 'bass', 'keys', 'vox'].forEach((k) => { gs[k] = c.createGain(); gs[k].gain.value = g(levels[k]); gs[k].connect(bus); });
    const roots = [131, 110, 87, 98], chords = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]], tune = [523, 0, 587, 659, 0, 587, 523, 0, 440, 0, 523, 587, 0, 523, 440, 392];
    let step = 0;
    const note = (dest, type, f, t, len, vol) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(a); a.connect(dest); o.start(t); o.stop(t + len + 0.02); return o; };
    function hit() {
      const t = c.currentTime + 0.03, bar = (step >> 3) % 4, s8 = step % 8;
      if (s8 % 4 === 0) { const o = note(gs.kick, 'sine', 170, t, 0.3, 0.9); o.frequency.exponentialRampToValueAtTime(50, t + 0.13); }
      if (s8 === 0 || s8 === 3 || s8 === 4 || s8 === 6) note(gs.bass, 'triangle', roots[bar], t, 0.26, 0.6);
      if (s8 === 2 || s8 === 6) chords[bar].forEach((f) => note(gs.keys, 'sawtooth', f, t, 0.35, 0.09));
      const m = tune[step % 16]; if (m) { const o = note(gs.vox, 'triangle', m, t, 0.42, 0.4); o.frequency.setValueAtTime(m * 1.008, t + 0.15); }
      step++;
    }
    hit(); const iv = setInterval(hit, 250);
    return { set(k, db) { gs[k].gain.setTargetAtTime(g(db), c.currentTime, 0.03); }, stop() { clearInterval(iv); setTimeout(() => bus.disconnect(), 400); } };
  }

  SP.audio = { tone, beep, click, hum, loop, noise, preamp, band, chain, filter, gainNode, ready: ac };
})();
