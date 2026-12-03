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

  const wire = SP.wire;

  SP.stages.push({
    title: 'Signal flow', blurb: 'Every system, from a school hall to a stadium, is the same chain of boxes. Learn the chain once and you can wire anything.',
    levels: [
      { id: 'chain', title: 'The chain', xp: 40, terms: ['signalflow', 'mixer', 'crossover', 'poweramp'], mount: chain,
        takeaway: 'When there is no sound, a professional does not guess. They follow this chain from the source, one box at a time, until the signal stops.',
        brief: '<p>Sound gear is a pipeline. Signal comes out of one box and goes into the next, and each box does one job. The order is called <b>signal flow</b>, and it is the single most useful idea in live sound.</p><div class="it"><b>In everyday terms:</b> think of water running through the plumbing of a house: tank, pipe, heater, tap. Each part does one job and hands the water on. If nothing comes out of the tap, you follow the pipe back until you find where it stopped.</div>' },
      { id: 'rig1', title: 'Wire a small room', xp: 80, project: true, terms: ['powered', 'daisy'],
        takeaway: 'You could also have linked one speaker to the other through THRU. Both are right. THRU passes on a copy of whatever comes in.',
        brief: '<p>A meeting room needs one microphone and music from a laptop, played through two powered speakers. Powered speakers have the amplifier built in, so they take line level straight from the mixer.</p><p>Plug everything in, then power on and test. Filled sockets are outputs, hollow sockets are inputs. You can drag the boxes to tidy up.</p>',
        mount: wire(SP.rigs.rig1) },
      { id: 'rig2', title: 'Wire a passive system', xp: 100, project: true, terms: ['passive', 'ohm'],
        takeaway: 'One 8 Ω speaker per channel is an easy load. Stage 6 covers what happens when you hang more speakers on one channel.',
        brief: '<p>This hall has passive speakers, which have no amplifier inside. The mixer’s line-level output must go through a power amp first, and only speaker cables run from the amp to the speakers.</p><p>Two sources this time: a wired mic and a wireless mic receiver. The audience needs to hear both from both speakers.</p>',
        mount: wire(SP.rigs.rig2) },
      { id: 'rig3', title: 'Subs and tops', xp: 140, project: true, terms: ['bands2'],
        takeaway: 'This is a “bi-amped” system, the layout behind most mid-sized PA rigs. Add more amps and speakers and the pattern stays the same.',
        brief: '<p>Bigger systems split the work. Subwoofers handle the bass and “tops” handle everything else, each with its own amplifier. A <b>crossover</b> does the splitting: full-range signal goes in, and it comes out as separate LOW and HIGH outputs.</p><p>Wire the full rig. Each side (A and B) of the crossover takes one mixer output. LOW outputs feed the sub amp, HIGH outputs feed the top amp.</p>',
        mount: wire(SP.rigs.rig3) },
    ],
  });

  SP.glossary = {
    frequency: ['Frequency', 'How many times per second a sound wave repeats. Heard as pitch: low numbers are bass, high numbers are treble.', 'How quickly a swing goes back and forth.'],
    hertz: ['Hertz (Hz)', 'The unit of frequency. 1 Hz is one cycle per second; 1 kHz is a thousand.', 'A clock’s second hand ticks at 1 Hz: once every second.'],
    amplitude: ['Amplitude', 'The size of a wave. Heard as loudness, and seen as voltage once the sound is in a cable.', 'The height of a wave on the sea.'],
    decibel: ['Decibel (dB)', 'A ratio on a logarithmic scale. +3 dB is twice the power, +10 dB sounds about twice as loud.', 'Works like the earthquake scale: each step up multiplies, it does not add.'],
    subwoofer: ['Subwoofer', 'A speaker built only for the lowest bass, roughly below 100 Hz.', ''],
    miclevel: ['Mic level', 'The very weak signal a microphone produces, a few millivolts. Needs a preamp.', 'The drinking straw: a trickle that needs help.'],
    linelevel: ['Line level', 'The standard working signal between mixers, processors and amplifiers, around one volt.', 'The garden hose: the everyday working size.'],
    spklevel: ['Speaker level', 'The high-power output of an amplifier. Only ever connected to a speaker.', 'The fire hose. Only a speaker can take it.'],
    preamp: ['Preamp and gain', 'The first amplifier in a mixer channel. Its GAIN knob lifts mic level to line level.', ''],
    balanced: ['Balanced', 'A connection that sends the signal on two wires, one flipped, so noise picked up along the cable cancels at the far end.', 'The same trick as noise-cancelling headphones: capture the noise, flip it, and it cancels out.'],
    xlr: ['XLR', 'A three-pin locking connector for microphones and balanced line signals. Pins are outputs, holes are inputs.', ''],
    trs: ['TRS and TS jack', 'Quarter-inch plugs. TRS has two rings and can carry a balanced signal; TS has one ring and is unbalanced.', ''],
    speakon: ['Speakon', 'A twist-locking connector used only for speaker-level power between amps and speakers.', ''],
    signalflow: ['Signal flow', 'The path a signal takes through a system, box by box. Following it is how you find faults.', 'Like water through plumbing: follow the pipe to find where it stops.'],
    mixer: ['Mixer', 'Takes many inputs, sets the level and tone of each, and blends them into a few outputs. Also called a console or desk.', 'A kitchen: many ingredients measured out and combined into one dish.'],
    crossover: ['Crossover', 'Splits a signal by frequency so that bass goes to subwoofers and the rest goes to the main speakers.', 'A sieve that sorts sound by pitch: deep notes one way, everything else the other.'],
    poweramp: ['Power amplifier', 'Turns a line-level signal into enough power to drive speakers.', ''],
    powered: ['Powered speaker', 'A speaker with its amplifier built in. Takes line level and needs mains power. Also called active.', ''],
    passive: ['Passive speaker', 'A speaker with no amplifier inside. It needs speaker level from an external power amp.', ''],
    daisy: ['Thru and link', 'A socket that passes a copy of the input on to the next speaker, so several can share one feed.', 'Like plugging one extension lead into the next.'],
    ohm: ['Impedance (ohms, Ω)', 'How much a speaker resists the amplifier. Most are 8 Ω. Adding speakers to one amp channel lowers the total, and every amp has a minimum it can safely drive.', 'Like appliances on one socket: each one you add draws more current.'],
    bands2: ['Bi-amping', 'Using separate amplifiers for bass and for the rest of the range, fed by a crossover.', ''],
  };
})();
