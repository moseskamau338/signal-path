/* Stage 3: signal flow, with three wiring projects. Also the glossary and the list of stages to come. */
(function () {
  const { h } = SP;

  function chain(root, api) {
    const order = [
      ['Microphone', 'Turns sound into a tiny electrical signal.', 'mic'],
      ['Mixer', 'Boosts each mic to line level, blends them, and sets the overall volume.', 'line'],
      ['Equaliser', 'Shapes the tone of the whole system to suit the room.', 'line'],
      ['Crossover', 'Splits the signal into bass for the subs and everything else for the tops.', 'line'],
      ['Power amp', 'Turns line level into speaker level.', 'spk'],
      ['Speaker', 'Turns electrical power back into moving air.', null],
    ];
    let at = 0, misses = 0;
    const built = h('div', { class: 'chain', 'aria-live': 'polite' }, h('span', { class: 'empty' }, 'Your chain appears here.'));
    const fb = h('div', { 'aria-live': 'polite' });
    const shuffled = order.map((o, i) => i).sort((a, b) => ((a * 7 + 3) % 6) - ((b * 7 + 3) % 6));
    const tiles = h('div', { class: 'tiles' }, shuffled.map((i) => h('button', { class: 'btn', type: 'button', onclick: (e) => {
      const b = e.currentTarget; fb.textContent = '';
      if (i !== at) { misses++; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        fb.append(h('div', { class: 'note bad' }, h('p', {}, h('b', {}, 'Not yet. '), at === 0 ? 'Start where the sound starts.' : 'Think about what the ' + order[at - 1][0].toLowerCase() + ' hands on, and what needs to happen to it next.'))); return; }
      if (at === 0) built.textContent = '';
      else built.append(h('span', { class: 'wire ' + (order[at - 1][2] === 'line' ? '' : order[at - 1][2]) }));
      built.append(h('span', { class: 'link' }, order[i][0]));
      fb.append(h('div', { class: 'note ok' }, h('p', {}, h('b', {}, order[i][0] + '. '), order[i][1])));
      b.disabled = true; at++;
      if (at === order.length) api.complete(misses === 0 ? 3 : misses <= 2 ? 2 : 1);
    } }, order[i][0])));
    root.append(h('div', { class: 'panel' }, h('h3', {}, 'Click the boxes in the order the signal passes through them'), tiles, built, fb));
  }

  const wire = (cfg) => (root, api) => {
    let fails = 0, hints = 0;
    SP.wiring.mount(root, Object.assign({}, cfg, {
      onHint() { hints++; },
      onTest(r) { if (r.issues.length) fails++; else setTimeout(() => api.complete(fails + hints === 0 ? 3 : fails + hints <= 3 ? 2 : 1), 1800); },
    }));
  };

  SP.stages.push({
    title: 'Signal flow', blurb: 'Every system, from a school hall to a stadium, is the same chain of boxes. Learn the chain once and you can wire anything.',
    levels: [
      { id: 'chain', title: 'The chain', xp: 40, terms: ['signalflow', 'mixer', 'crossover', 'poweramp'], mount: chain,
        takeaway: 'When there is no sound, a professional does not guess. They follow this chain from the source, one box at a time, until the signal stops.',
        brief: '<p>Sound gear is a pipeline. Signal comes out of one box and goes into the next, and each box does one job. The order is called <b>signal flow</b>, and it is the single most useful idea in live sound.</p><div class="it"><b>In IT terms:</b> it is a Unix pipe. <code>mic | mixer | eq | crossover | amp | speaker</code>. Each stage reads from the one before and writes to the one after.</div>' },
      { id: 'rig1', title: 'Wire a small room', xp: 80, project: true, terms: ['powered', 'daisy'],
        takeaway: 'You could also have linked one speaker to the other through THRU. Both are right. THRU passes on a copy of whatever comes in.',
        brief: '<p>A meeting room needs one microphone and music from a laptop, played through two powered speakers. Powered speakers have the amplifier built in, so they take line level straight from the mixer.</p><p>Plug everything in, then power on and test. Filled sockets are outputs, hollow sockets are inputs. You can drag the boxes to tidy up.</p>',
        mount: wire({ height: 470, devices: [
          { id: 'mic', kind: 'mic', x: 40, y: 50, name: 'Speech mic' }, { id: 'lap', kind: 'laptop', x: 30, y: 220 }, { id: 'mx', kind: 'mixer', x: 270, y: 60 },
          { id: 'L', kind: 'ptop', x: 760, y: 60, name: 'Left speaker' }, { id: 'R', kind: 'ptop', x: 940, y: 60, name: 'Right speaker' }],
          hints: ['Start at the source. Mic OUT goes to any mixer channel.', 'The laptop has two outputs, left and right. Give each one its own mixer channel.', 'Mixer MAIN L feeds the left speaker IN, and MAIN R feeds the right speaker IN.'] }) },
      { id: 'rig2', title: 'Wire a passive system', xp: 100, project: true, terms: ['passive', 'ohm'],
        takeaway: 'One 8 Ω speaker per channel is an easy load. Stage 6 covers what happens when you hang more speakers on one channel.',
        brief: '<p>This hall has passive speakers, which have no amplifier inside. The mixer’s line-level output must go through a power amp first, and only speaker cables run from the amp to the speakers.</p><p>Two sources this time: a wired mic and a wireless mic receiver. The audience needs to hear both from both speakers.</p>',
        mount: wire({ height: 560, devices: [
          { id: 'mic', kind: 'mic', x: 40, y: 40, name: 'Pulpit mic' }, { id: 'wl', kind: 'wireless', x: 20, y: 170 }, { id: 'mx', kind: 'mixer', x: 250, y: 40 },
          { id: 'amp', kind: 'amp2', x: 700, y: 70 }, { id: 'L', kind: 'top', x: 690, y: 330, name: 'Left top' }, { id: 'R', kind: 'top', x: 900, y: 330, name: 'Right top' }],
          hints: ['Both mic sources go into mixer channels.', 'Mixer MAIN L goes to amp IN A, and MAIN R goes to amp IN B. These are line-level XLR cables.', 'Amp OUT A goes to the left top IN, and OUT B to the right top IN. These are Speakon cables.'] }) },
      { id: 'rig3', title: 'Subs and tops', xp: 140, project: true, terms: ['bands2'],
        takeaway: 'This is a “bi-amped” system, the layout behind most mid-sized PA rigs. Add more amps and speakers and the pattern stays the same.',
        brief: '<p>Bigger systems split the work. Subwoofers handle the bass and “tops” handle everything else, each with its own amplifier. A <b>crossover</b> does the splitting: full-range signal goes in, and it comes out as separate LOW and HIGH outputs.</p><p>Wire the full rig. Each side (A and B) of the crossover takes one mixer output. LOW outputs feed the sub amp, HIGH outputs feed the top amp.</p>',
        mount: wire({ height: 640, requireXover: true, devices: [
          { id: 'mic', kind: 'mic', x: 20, y: 40, name: 'Lead vocal' }, { id: 'lap', kind: 'laptop', x: 10, y: 170, name: 'Playback laptop' }, { id: 'mx', kind: 'mixer', x: 180, y: 30 },
          { id: 'xo', kind: 'xover', x: 690, y: 40 }, { id: 'a1', kind: 'amp2', x: 500, y: 250, name: 'Sub amp' }, { id: 'a2', kind: 'amp2', x: 820, y: 250, name: 'Top amp' },
          { id: 's1', kind: 'sub', x: 330, y: 440, name: 'Left sub' }, { id: 's2', kind: 'sub', x: 500, y: 440, name: 'Right sub' }, { id: 't1', kind: 'top', x: 760, y: 420, name: 'Left top' }, { id: 't2', kind: 'top', x: 930, y: 420, name: 'Right top' }],
          hints: ['Get the mic and both laptop outputs into the mixer first.', 'Mixer MAIN L goes to crossover IN A, and MAIN R to IN B.', 'LOW A and LOW B go to the two inputs of the sub amp. HIGH A and HIGH B go to the top amp.', 'Each amp output drives one speaker: sub amp to the subs, top amp to the tops.'] }) },
    ],
  });

  SP.upcoming = [
    ['Stage 4: Gain structure', 'Setting the level at every step of the chain so the system is neither hissy nor distorted. Meters, headroom and clipping, with a channel strip you set up by ear and by eye.'],
    ['Stage 5: The mixer', 'EQ, aux sends, monitors, effects and groups. Project: mix a full service or band from a line check to the last song.'],
    ['Stage 6: Amps and speakers', 'Ohms, watts, series and parallel wiring, bridging, and matching any amp to any set of speakers. Multi-amp rigs of every size.'],
    ['Stage 7: Rooms and outdoors', 'Feedback and how to ring it out, speaker placement, delay speakers, power and generators.'],
    ['Stage 8: Professional practice', 'Digital mixers, wireless frequency planning, system tuning and working from a stage plot.'],
    ['Fault-finding missions', 'A working system with one hidden fault. Trace it methodically against the clock.'],
    ['Ear-training gym', 'Name the frequency that is feeding back. Spot a 3 dB change. Short daily drills.'],
    ['Certificates', 'Four practical exams, from Volunteer to System Tech, each with a printable certificate.'],
  ];

  SP.glossary = {
    frequency: ['Frequency', 'How many times per second a sound wave repeats. Heard as pitch: low numbers are bass, high numbers are treble.', 'The clock rate of the signal.'],
    hertz: ['Hertz (Hz)', 'The unit of frequency. 1 Hz is one cycle per second; 1 kHz is a thousand.', 'Same unit as CPU clock speed.'],
    amplitude: ['Amplitude', 'The size of a wave. Heard as loudness, and seen as voltage once the sound is in a cable.', 'Signal strength.'],
    decibel: ['Decibel (dB)', 'A ratio on a logarithmic scale. +3 dB is twice the power, +10 dB sounds about twice as loud.', 'The same dB used for Wi-Fi and fibre link budgets.'],
    subwoofer: ['Subwoofer', 'A speaker built only for the lowest bass, roughly below 100 Hz.', ''],
    miclevel: ['Mic level', 'The very weak signal a microphone produces, a few millivolts. Needs a preamp.', ''],
    linelevel: ['Line level', 'The standard working signal between mixers, processors and amplifiers, around one volt.', 'The “logic level” of audio gear.'],
    spklevel: ['Speaker level', 'The high-power output of an amplifier. Only ever connected to a speaker.', 'Closer to a power rail than a data line.'],
    preamp: ['Preamp and gain', 'The first amplifier in a mixer channel. Its GAIN knob lifts mic level to line level.', ''],
    balanced: ['Balanced', 'A connection that sends the signal on two wires, one flipped, so noise picked up along the cable cancels at the far end.', 'Differential signalling, as in Ethernet twisted pair.'],
    xlr: ['XLR', 'A three-pin locking connector for microphones and balanced line signals. Pins are outputs, holes are inputs.', ''],
    trs: ['TRS and TS jack', 'Quarter-inch plugs. TRS has two rings and can carry a balanced signal; TS has one ring and is unbalanced.', ''],
    speakon: ['Speakon', 'A twist-locking connector used only for speaker-level power between amps and speakers.', ''],
    signalflow: ['Signal flow', 'The path a signal takes through a system, box by box. Following it is how you find faults.', 'A pipeline: each stage reads from the previous one.'],
    mixer: ['Mixer', 'Takes many inputs, sets the level and tone of each, and blends them into a few outputs. Also called a console or desk.', 'A router and load balancer for audio.'],
    crossover: ['Crossover', 'Splits a signal by frequency so that bass goes to subwoofers and the rest goes to the main speakers.', 'A filter that routes by frequency instead of by address.'],
    poweramp: ['Power amplifier', 'Turns a line-level signal into enough power to drive speakers.', ''],
    powered: ['Powered speaker', 'A speaker with its amplifier built in. Takes line level and needs mains power. Also called active.', ''],
    passive: ['Passive speaker', 'A speaker with no amplifier inside. It needs speaker level from an external power amp.', ''],
    daisy: ['Thru and link', 'A socket that passes a copy of the input on to the next speaker, so several can share one feed.', 'Daisy-chaining.'],
    ohm: ['Impedance (ohms, Ω)', 'How much a speaker resists the amplifier. Most are 8 Ω. Adding speakers to one amp channel lowers the total, and every amp has a minimum it can safely drive.', 'Like load on a power supply: more devices, more current drawn.'],
    bands2: ['Bi-amping', 'Using separate amplifiers for bass and for the rest of the range, fed by a crossover.', ''],
  };
})();
