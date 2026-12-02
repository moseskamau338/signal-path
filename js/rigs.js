/* Rigs: every wiring layout used by levels, missions and exams, each with a known-good solution.
   A solution line reads "device:socket>device:socket". A trailing "!" marks a dead cable (missions only). */
(function () {
  const D = (id, kind, x, y, name) => ({ id, kind, x, y, name });
  SP.cables = (lines) => lines.map((l) => {
    const dead = l.slice(-1) === '!', [a, b] = l.replace('!', '').split('>').map((r) => { const [dev, port] = r.split(':'); return { dev, port }; });
    return { from: a, to: b, type: 'xlr', dead };
  });

  /* A wiring level: stars depend on failed tests and hints used. */
  SP.wire = (cfg) => (root, api) => {
    let fails = 0, hints = 0;
    SP.wiring.mount(root, Object.assign({}, cfg, {
      onHint() { hints++; },
      onTest(r) { if (r.issues.length) fails++; else setTimeout(() => api.complete(fails + hints === 0 ? 3 : fails + hints <= 3 ? 2 : 1), 1800); },
    }));
  };

  const R = SP.rigs;
  R.rig1 = { height: 470, devices: [D('mic', 'mic', 40, 50, 'Speech mic'), D('lap', 'laptop', 30, 220), D('mx', 'mixer', 270, 60), D('L', 'ptop', 760, 60, 'Left speaker'), D('R', 'ptop', 940, 60, 'Right speaker')],
    hints: ['Start at the source. Mic OUT goes to any mixer channel.', 'The laptop has two outputs, left and right. Give each one its own mixer channel.', 'Mixer MAIN L feeds the left speaker IN, and MAIN R feeds the right speaker IN.'],
    sol: ['mic:out>mx:ch1', 'lap:l>mx:ch2', 'lap:r>mx:ch3', 'mx:mainL>L:in', 'mx:mainR>R:in'] };
  R.rig2 = { height: 560, devices: [D('mic', 'mic', 40, 40, 'Pulpit mic'), D('wl', 'wireless', 20, 170), D('mx', 'mixer', 250, 40), D('amp', 'amp2', 700, 70), D('L', 'top', 690, 330, 'Left top'), D('R', 'top', 900, 330, 'Right top')],
    hints: ['Both mic sources go into mixer channels.', 'Mixer MAIN L goes to amp IN A, and MAIN R goes to amp IN B. These are line-level XLR cables.', 'Amp OUT A goes to the left top IN, and OUT B to the right top IN. These are Speakon cables.'],
    sol: ['mic:out>mx:ch1', 'wl:out>mx:ch2', 'mx:mainL>amp:inA', 'mx:mainR>amp:inB', 'amp:outA>L:in', 'amp:outB>R:in'] };
  R.rig3 = { height: 640, requireXover: true, devices: [D('mic', 'mic', 20, 40, 'Lead vocal'), D('lap', 'laptop', 10, 170, 'Playback laptop'), D('mx', 'mixer', 180, 30), D('xo', 'xover', 690, 40),
    D('a1', 'amp2', 500, 250, 'Sub amp'), D('a2', 'amp2', 820, 250, 'Top amp'), D('s1', 'sub', 330, 440, 'Left sub'), D('s2', 'sub', 500, 440, 'Right sub'), D('t1', 'top', 760, 420, 'Left top'), D('t2', 'top', 930, 420, 'Right top')],
    hints: ['Get the mic and both laptop outputs into the mixer first.', 'Mixer MAIN L goes to crossover IN A, and MAIN R to IN B.', 'LOW A and LOW B go to the two inputs of the sub amp. HIGH A and HIGH B go to the top amp.', 'Each amp output drives one speaker: sub amp to the subs, top amp to the tops.'],
    sol: ['mic:out>mx:ch1', 'lap:l>mx:ch2', 'lap:r>mx:ch3', 'mx:mainL>xo:inA', 'mx:mainR>xo:inB', 'xo:lowA>a1:inA', 'xo:lowB>a1:inB', 'xo:highA>a2:inA', 'xo:highB>a2:inB', 'a1:outA>s1:in', 'a1:outB>s2:in', 'a2:outA>t1:in', 'a2:outB>t2:in'] };
  const auxRule = (dev, name) => ({ dev, via: 'mx:aux', msg: name + ' is fed from the main mix. A monitor needs its own mix, so feed it from the mixer AUX output.' });
  const mainRule = (dev, name) => ({ dev, via: 'mx:aux', not: true, msg: name + ' is fed from AUX. The audience speakers should take the main mix from MAIN L and MAIN R.' });
  R.monitors = { height: 520, devices: [D('mic', 'mic', 40, 40, 'Singer'), D('lap', 'laptop', 30, 170, 'Keyboard'), D('mx', 'mixer', 260, 40), D('L', 'ptop', 740, 40, 'Left speaker'), D('R', 'ptop', 930, 40, 'Right speaker'), D('mon', 'monitor', 430, 350, 'Singer’s monitor')],
    rules: [auxRule('mon', 'The singer’s monitor'), mainRule('L', 'The left speaker'), mainRule('R', 'The right speaker')],
    hints: ['Wire the audience system first: sources into channels, MAIN L and MAIN R to the two speakers.', 'The monitor faces the singer. Feed it from the mixer AUX output with a jack cable.'],
    sol: ['mic:out>mx:ch1', 'lap:l>mx:ch2', 'lap:r>mx:ch3', 'mx:mainL>L:in', 'mx:mainR>R:in', 'mx:aux>mon:in'] };
  R.tops4 = { height: 560, devices: [D('mic', 'mic', 40, 40, 'Speech mic'), D('lap', 'laptop', 30, 170), D('mx', 'mixer', 250, 30), D('amp', 'amp2', 730, 70),
    D('t1', 'top', 530, 330, 'Left top 1'), D('t2', 'top', 670, 330, 'Left top 2'), D('t3', 'top', 810, 330, 'Right top 1'), D('t4', 'top', 950, 330, 'Right top 2')],
    hints: ['Four speakers, two amp channels: put two on each.', 'Amp OUT A goes to Left top 1 IN. Then Left top 1 LINK goes to Left top 2 IN. That pair is a 4 Ω load.', 'Do the same from OUT B for the right pair.'],
    sol: ['mic:out>mx:ch1', 'lap:l>mx:ch2', 'lap:r>mx:ch3', 'mx:mainL>amp:inA', 'mx:mainR>amp:inB', 'amp:outA>t1:in', 't1:link>t2:in', 'amp:outB>t3:in', 't3:link>t4:in'] };
  R.big = { height: 700, requireXover: true, devices: [D('mic', 'mic', 20, 30, 'Lead vocal'), D('wl', 'wireless', 6, 130), D('lap', 'laptop', 14, 230), D('mx', 'mixer', 180, 30), D('xo', 'xover', 700, 40), D('amp', 'amp4', 620, 220),
    D('s1', 'sub', 200, 480, 'Left sub'), D('s2', 'sub', 370, 480, 'Right sub'), D('t1', 'top', 550, 460, 'Left top 1'), D('t2', 'top', 685, 460, 'Left top 2'), D('t3', 'top', 820, 460, 'Right top 1'), D('t4', 'top', 955, 460, 'Right top 2')],
    hints: ['Sources into the mixer, then MAIN L and MAIN R into crossover IN A and IN B.', 'Use amp channels A and B for bass: LOW A to IN A, LOW B to IN B. Use C and D for the tops: HIGH A to IN C, HIGH B to IN D.', 'OUT A and OUT B drive one sub each.', 'OUT C drives Left top 1, linked on to Left top 2. OUT D does the same for the right pair.'],
    sol: ['mic:out>mx:ch1', 'wl:out>mx:ch2', 'lap:l>mx:ch3', 'lap:r>mx:ch4', 'mx:mainL>xo:inA', 'mx:mainR>xo:inB', 'xo:lowA>amp:inA', 'xo:lowB>amp:inB', 'xo:highA>amp:inC', 'xo:highB>amp:inD', 'amp:outA>s1:in', 'amp:outB>s2:in', 'amp:outC>t1:in', 't1:link>t2:in', 'amp:outD>t3:in', 't3:link>t4:in'] };
  const eqRule = (dev, name) => ({ dev, via: 'eq', msg: name + ' is not passing through the equaliser. The EQ sits between the mixer and the crossover so it can shape the whole system.' });
  R.capstone = { height: 740, requireXover: true, devices: [D('m1', 'mic', 20, 24, 'Lead vocal'), D('m2', 'mic', 20, 112, 'Backing vocal'), D('wl', 'wireless', 6, 200, 'Presenter wireless'), D('lap', 'laptop', 14, 290),
    D('mx', 'mixer', 190, 30), D('eq', 'eq', 600, 24), D('xo', 'xover', 600, 150), D('a1', 'amp2', 560, 290, 'Sub amp'), D('a2', 'amp2', 836, 290, 'Top amp'),
    D('mon1', 'monitor', 16, 430, 'Monitor 1'), D('mon2', 'monitor', 16, 566, 'Monitor 2'), D('s1', 'sub', 250, 540, 'Left sub'), D('s2', 'sub', 420, 540, 'Right sub'), D('t1', 'top', 760, 500, 'Left top'), D('t2', 'top', 930, 500, 'Right top')],
    rules: [eqRule('s1', 'The left sub'), eqRule('t1', 'The left top'), eqRule('s2', 'The right sub'), eqRule('t2', 'The right top'), auxRule('mon1', 'Monitor 1'), auxRule('mon2', 'Monitor 2'), mainRule('t1', 'The left top'), mainRule('t2', 'The right top')],
    hints: ['Four sources, five mixer channels (the laptop needs two).', 'Main chain: mixer MAIN L and R, into the EQ, out of the EQ into the crossover.', 'Crossover LOW outputs to the sub amp, HIGH outputs to the top amp, then each amp output to one speaker.', 'Monitors: mixer AUX to Monitor 1 IN, then Monitor 1 THRU to Monitor 2 IN.'],
    sol: ['m1:out>mx:ch1', 'm2:out>mx:ch2', 'wl:out>mx:ch3', 'lap:l>mx:ch4', 'lap:r>mx:ch5', 'mx:mainL>eq:inA', 'mx:mainR>eq:inB', 'eq:outA>xo:inA', 'eq:outB>xo:inB', 'xo:lowA>a1:inA', 'xo:lowB>a1:inB', 'xo:highA>a2:inA', 'xo:highB>a2:inB', 'a1:outA>s1:in', 'a1:outB>s2:in', 'a2:outA>t1:in', 'a2:outB>t2:in', 'mx:aux>mon1:in', 'mon1:link>mon2:in'] };
})();
