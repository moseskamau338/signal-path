/* Course content: every stage, level, quiz question and drawing. */
import { s } from './svgstr.js';
import * as audio from './audio.js';

const INK = '#191e23', INK2 = '#4b4f48', RULE = '#cbc3ad', MIC = '#1c7a59', LINE = '#c27a00', SPK = '#1d5fc0', BAD = '#b3311c';
export const stages = [];

const beep = (f) => () => audio.beep(f, 1.1);
const bands = ['Bass, below 250 Hz', 'Mids, 250 Hz to 2 kHz', 'Upper mids, 2 to 6 kHz', 'Highs, above 6 kHz'];
const freqMap = [
  { prompt: 'Play the sound. Which band is it in?', sound: beep(90), options: bands, answer: 0, why: 'That was 90 Hz. Bass is where kick drums and bass guitars live. You feel it as much as hear it.' },
  { prompt: 'Play the sound. Which band is it in?', sound: beep(1000), options: bands, answer: 1, why: 'That was 1 kHz, right in the middle. Most of the body of a voice and of instruments sits in the mids.' },
  { prompt: 'Play the sound. Which band is it in?', sound: beep(3500), options: bands, answer: 2, why: 'That was 3.5 kHz. Our ears are most sensitive here, and it is where feedback most often squeals.' },
  { prompt: 'Play the sound. Which band is it in?', sound: beep(10000), options: bands, answer: 3, why: 'That was 10 kHz. Cymbals, the “s” in speech and the sense of “air” live up here.' },
  { prompt: 'A healthy young ear can hear roughly which range?', options: ['1 Hz to 1 kHz', '20 Hz to 20 kHz', '100 Hz to 100 kHz', '440 Hz to 4.4 kHz'], answer: 1, why: '20 Hz to 20 kHz is the range every piece of audio gear is designed around.' },
  { prompt: 'A cable picks up hum from the mains electricity. Where does that hum sit?', options: ['Around 50 or 60 Hz, in the bass', 'Around 1 kHz, in the mids', 'Around 5 kHz, in the upper mids', 'Above 15 kHz'], answer: 0, why: 'Mains power alternates at 50 Hz (60 Hz in the Americas), so mains hum is a low drone.' },
  { prompt: 'Speech that sounds muffled, where you cannot tell “s” from “f”, is missing which band?', options: bands, answer: 2, why: 'Consonants live in the upper mids. A little more 2 to 6 kHz makes speech clearer; too much makes it harsh.' },
  { prompt: 'A subwoofer is built to reproduce:', options: ['Only the lowest bass, below about 100 Hz', 'Voices', 'Everything, but louder', 'Only the highs'], answer: 0, why: 'Subs handle the very bottom so the other speakers do not have to.' },
];

stages.push({
  title: 'What sound is', blurb: 'Before any gear makes sense, you need three ideas: vibration, frequency and loudness.',
  levels: [
    { id: 'wave', title: 'Sound is moving air', xp: 30, terms: ['frequency', 'amplitude'], kind: 'WaveLab',
      takeaway: 'Every knob on every piece of sound gear changes one of two things: which frequencies get through, or how big they are.',
      brief: '<p>A speaker cone pushes air back and forth. Those pushes travel across the room as pressure waves and move your eardrum the same way. That is all sound is.</p><p>Two numbers describe a simple sound. <b>Frequency</b> is how many pushes per second, measured in hertz (Hz), and you hear it as pitch. <b>Amplitude</b> is how hard each push is, and you hear it as loudness.</p><div class="it"><b>In everyday terms:</b> think of ripples on a pond after you drop in a stone. How close together the ripples are is the frequency. How tall they are is the amplitude.</div>' },
    { id: 'bands', title: 'The frequency map', xp: 40, terms: ['hertz', 'subwoofer'], kind: 'Quiz', items: freqMap,
      takeaway: 'Engineers talk in bands all day: “too much low-mid”, “needs more highs”. You now know the map they are pointing at.',
      brief: '<p>Engineers split the range of hearing into bands, because each band does a different job and causes different problems. Learn to place a sound on this map by ear and you can fix most mix problems.</p><p>Bass is below 250 Hz. Mids run from 250 Hz to 2 kHz. Upper mids run from 2 to 6 kHz. Highs are everything above 6 kHz.</p>' },
    { id: 'db', title: 'Decibels', xp: 50, terms: ['decibel'], kind: 'DbLab',
      takeaway: 'Keep three numbers: +3 dB is double the power, +6 dB is double the voltage, +10 dB sounds twice as loud.',
      brief: '<p>Every meter and fader on sound gear is marked in <b>decibels (dB)</b>. A decibel is not an amount. It is a way of saying “how many times bigger or smaller”, squeezed onto a scale that matches how we hear.</p><p>Move the slider and watch what a change in dB does to amplifier power, to signal voltage, and to how loud it sounds.</p><div class="it"><b>In everyday terms:</b> it works like the scale used for earthquakes. Each step up is a multiplication, not an addition: a magnitude 6 quake is many times stronger than a 5, not slightly stronger. Decibels count loudness the same way.</div>' },
    { id: 'match', title: 'Match the tone by ear', xp: 60, project: true, terms: [], kind: 'ToneMatch',
      takeaway: 'Finding a frequency by ear is the skill behind stopping feedback: hear the squeal, name its frequency, turn that one down.',
      brief: '<p>Your ears are your main instrument. In this project you hear a mystery tone and tune your own tone until the two match. Close is good enough: within about a semitone counts.</p>' },
  ],
});
const lv = ['Mic level (a few thousandths of a volt)', 'Line level (about one volt)', 'Speaker level (tens of volts, real power)'];

const levels = [
  { prompt: 'The output of a vocal microphone', options: lv, answer: 0, why: 'A mic turns air movement into a tiny voltage. It needs a preamp before anything else can use it.' },
  { prompt: 'The main output of a mixer', options: lv, answer: 1, why: 'A mixer lifts everything to line level and sends line level out.' },
  { prompt: 'The output terminals of a power amplifier', options: lv, answer: 2, why: 'An amp’s whole job is to turn line level into enough power to move speaker cones.' },
  { prompt: 'The output of a crossover or an equaliser', options: lv, answer: 1, why: 'Processors sit between the mixer and the amp, and they work at line level in and out.' },
  { prompt: 'The input socket on a passive speaker (one with no power cable)', options: lv, answer: 2, why: 'A passive speaker has no amplifier inside, so it must be fed speaker level from an external amp.' },
  { prompt: 'The input socket on a powered speaker (one with a power cable)', options: lv, answer: 1, why: 'A powered speaker has its own amp built in, so you feed it line level straight from the mixer.' },
  { prompt: 'What does the GAIN knob at the top of a mixer channel do?', options: ['Raises a mic-level signal up to line level', 'Sets how loud the speakers are', 'Adds bass', 'Switches the channel on'], answer: 0, why: 'Gain controls the preamp: the first and biggest boost, from mic level to line level. Stage 4 is all about setting it well.' },
  { prompt: 'What happens if you plug an amplifier’s speaker output into a mixer input?', options: ['It works, just quietly', 'It can destroy the mixer input', 'Nothing at all', 'It sounds better'], answer: 1, why: 'Speaker level is thousands of times stronger than a mic input expects. This is the one mistake that breaks gear instantly.' },
];


/* Connector drawings */
const frame = (...k) => s('svg', { viewBox: '0 0 340 150', role: 'img' }, s('rect', { width: 340, height: 150, rx: 8, fill: '#f4f0e6', stroke: '#cbc3ad' }), k);
const st = { fill: '#fcfaf4', stroke: INK, 'stroke-width': 2 };
const jack = (rings, small) => () => { const w = small ? 60 : 110; return frame(
  s('rect', Object.assign({ x: 40, y: small ? 55 : 45, width: 120, height: small ? 40 : 60, rx: 8 }, st)),
  s('rect', Object.assign({ x: 160, y: small ? 68 : 63, width: w, height: small ? 14 : 24 }, st)),
  s('path', Object.assign({ d: small ? `M${160 + w} 68l16 3v8l-16 3z` : `M${160 + w} 63l26 6v12l-26 6z` }, st)),
  Array.from({ length: rings }, (_, i) => s('rect', { x: 160 + w - 14 - i * 20, y: small ? 68 : 63, width: 5, height: small ? 14 : 24, fill: INK }))); };
const xlr = (male) => () => frame(s('circle', Object.assign({ cx: 170, cy: 75, r: 56 }, st)), s('circle', { cx: 170, cy: 75, r: 44, fill: male ? '#e9e3d3' : INK }),
  [[148, 88], [192, 88], [170, 52]].map(([x, y]) => s('circle', { cx: x, cy: y, r: male ? 6 : 7, fill: male ? INK : '#fcfaf4' })), s('rect', { x: 162, y: 16, width: 16, height: 10, fill: INK }));
const speakon = () => frame(s('circle', { cx: 170, cy: 75, r: 56, fill: '#1d5fc0', stroke: INK, 'stroke-width': 2 }), s('circle', Object.assign({ cx: 170, cy: 75, r: 38 }, st)), s('circle', { cx: 170, cy: 75, r: 20, fill: INK }),
  s('rect', { x: 120, y: 68, width: 16, height: 14, fill: INK }), s('rect', { x: 204, y: 68, width: 16, height: 14, fill: INK }));
const rca = () => frame(s('rect', { x: 60, y: 50, width: 110, height: 50, rx: 10, fill: '#b3311c', stroke: INK, 'stroke-width': 2 }), s('rect', Object.assign({ x: 170, y: 56, width: 40, height: 38 }, st)), s('rect', { x: 210, y: 69, width: 34, height: 12, fill: INK }));
const names = ['XLR', 'Quarter-inch jack, two rings (TRS)', 'Quarter-inch jack, one ring (TS)', 'Speakon', 'RCA (phono)', '3.5 mm mini-jack'];
const pick = (...i) => i.map((n) => names[n]);

const connectors = [
  { prompt: 'What is this connector?', art: xlr(true), options: pick(0, 3, 4, 1), answer: 0, why: 'Three pins in a round shell: XLR, the standard for microphones and balanced line signals. It locks in place.' },
  { prompt: 'This XLR has pins. Is it an output or an input?', art: xlr(true), options: ['Output: signal comes out of pins', 'Input: signal goes into pins'], answer: 0, why: 'On equipment, pins point the way the signal flows. Pins are outputs, holes are inputs.' },
  { prompt: 'What is this connector?', art: jack(2), options: pick(2, 1, 5, 4), answer: 1, why: 'Two black rings split the plug into three contacts: tip, ring and sleeve. Three contacts means it can carry a balanced signal.' },
  { prompt: 'What is this connector?', art: jack(1), options: pick(1, 2, 0, 5), answer: 1, why: 'One ring, two contacts: tip and sleeve. It is unbalanced, used for guitars and short instrument runs.' },
  { prompt: 'What is this connector?', art: speakon, options: pick(0, 4, 3, 1), answer: 2, why: 'Speakon: a chunky twist-lock connector made only for speaker-level power. It cannot be plugged into a mic or line socket by mistake.' },
  { prompt: 'What is this connector?', art: rca, options: pick(4, 5, 2, 3), answer: 0, why: 'RCA is a home-audio connector, unbalanced. You meet it on DVD players, DJ gear and some mixer “tape” sockets.' },
  { prompt: 'What is this connector?', art: jack(2, true), options: pick(1, 5, 4, 0), answer: 1, why: 'The headphone plug on phones and laptops. Small and unbalanced, with left and right sharing one plug.' },
  { prompt: 'Why do amplifiers and speakers use Speakon instead of jack plugs?', options: ['It locks, handles high current, and cannot be confused with line-level sockets', 'It sounds better', 'It is cheaper', 'It carries stereo'], answer: 0, why: 'Speaker cables carry real power. A connector that locks and only fits speaker sockets prevents both accidents and damage.' },
];

const cab = ['XLR mic cable (balanced)', 'TRS jack cable (balanced)', 'TS instrument cable (unbalanced)', 'Speakon speaker cable', 'Mini-jack to two jacks (stereo breakout)', 'Do not connect these'];
const job = (prompt, answer, why) => ({ prompt, options: cab, answer, why });
const cables = [
  job('Vocal microphone to a mixer channel, 8 m', 0, 'Mic signals are tiny, so they always travel on balanced XLR.'),
  job('Mixer main output (XLR) to a power amp input, 15 m', 0, 'Line level over a long run: balanced XLR keeps the hum out.'),
  job('Power amp output to a passive speaker', 3, 'Speaker level needs thick wire and a locking Speakon.'),
  job('Phone headphone socket to two mixer channels', 4, 'A stereo breakout splits the phone’s left and right onto two jacks, one per channel.'),
  job('Electric guitar to a guitar amp, 3 m', 2, 'Guitars are unbalanced by design. Keep the cable short and it is fine.'),
  job('Power amp speaker output to a mixer channel, “to record the sound”', 5, 'Never. Speaker level into a mixer input destroys the input. Record from a mixer output instead.'),
  job('Mixer AUX output (jack socket) to a powered stage monitor, 10 m', 1, 'A jack-to-jack run at line level: use TRS so the 10 m stays balanced and quiet.'),
  job('First passive speaker’s LINK socket to a second passive speaker', 3, 'Linking speakers is still speaker level, so it is still Speakon.'),
  job('Crossover output to a power amp input, inside the same rack', 0, 'Rack processors use XLR in and out at line level.'),
  job('You have run out of speaker cable. Mic cable with adapters, from a 1,000 W amp to a speaker?', 5, 'Mic cable wire is hair-thin. Under amplifier power it heats up, wastes power and can melt. Only use proper speaker cable.'),
];

stages.push({
  title: 'Signal as data', blurb: 'The same sound travels through a system at three very different strengths. Knowing which is which keeps gear safe and quiet.',
  levels: [
    { id: 'levels', title: 'Three signal levels', xp: 40, terms: ['miclevel', 'linelevel', 'spklevel', 'preamp'], kind: 'Quiz', items: levels,
      takeaway: 'Throughout this course, green means mic level, amber means line level and blue means speaker level.',
      brief: '<p>A signal changes strength three times on its way from a singer to the audience.</p><p><b>Mic level</b> is what a microphone produces: a few thousandths of a volt. <b>Line level</b> is the working strength between boxes, around one volt. <b>Speaker level</b> is what an amplifier sends to a speaker: tens of volts with enough current to do physical work.</p><p>For each socket below, say which level it carries.</p><div class="it"><b>In everyday terms:</b> picture three sizes of water pipe: a drinking straw, a garden hose and a fire hose. Each is fine on its own. Connect the fire hose to the drinking straw and something bursts.</div>' },
    { id: 'balanced', title: 'Balanced and unbalanced', xp: 50, terms: ['balanced'], kind: 'Balanced',
      takeaway: 'Use balanced cables for every mic and for every line run longer than a few metres.',
      brief: '<p>Any cable is also an antenna. It picks up hum from power cables, lights and phones, and the longer it is, the more it collects.</p><p>A <b>balanced</b> cable carries the signal twice: once normally and once flipped upside down. Both wires pick up the same noise. At the far end the input flips the second wire back and adds them, so the signal doubles and the noise cancels itself out.</p><div class="it"><b>In everyday terms:</b> it is the trick behind noise-cancelling headphones. They capture the unwanted noise, flip it, and add it back so it cancels itself, leaving only what you wanted to hear.</div>' },
    { id: 'connectors', title: 'Know your connectors', xp: 40, terms: ['xlr', 'trs', 'speakon'], kind: 'Quiz', items: connectors,
      takeaway: 'You can now read the back of almost any piece of sound gear by the shape of its sockets.',
      brief: '<p>You can tell what a socket carries by its shape. Six connectors cover nearly everything you will meet on a stage.</p>' },
    { id: 'cables', title: 'Pick the right cable', xp: 70, project: true, terms: [], kind: 'Quiz', items: cables,
      takeaway: 'Two answers were “do not connect”. Knowing when to refuse a connection is part of the job.',
      brief: '<p>It is set-up day and ten connections need making. Choose the right cable for each, and say so when a connection should not be made at all.</p>' },
  ],
});
stages.push({
  title: 'Signal flow', blurb: 'Every system, from a school hall to a stadium, is the same chain of boxes. Learn the chain once and you can wire anything.',
  levels: [
    { id: 'chain', title: 'The chain', xp: 40, terms: ['signalflow', 'mixer', 'crossover', 'poweramp'], kind: 'Chain',
      takeaway: 'When there is no sound, a professional does not guess. They follow this chain from the source, one box at a time, until the signal stops.',
      brief: '<p>Sound gear is a pipeline. Signal comes out of one box and goes into the next, and each box does one job. The order is called <b>signal flow</b>, and it is the single most useful idea in live sound.</p><div class="it"><b>In everyday terms:</b> think of water running through the plumbing of a house: tank, pipe, heater, tap. Each part does one job and hands the water on. If nothing comes out of the tap, you follow the pipe back until you find where it stopped.</div>' },
    { id: 'rig1', title: 'Wire a small room', xp: 80, project: true, terms: ['powered', 'daisy'],
      takeaway: 'You could also have linked one speaker to the other through THRU. Both are right. THRU passes on a copy of whatever comes in.',
      brief: '<p>A meeting room needs one microphone and music from a laptop, played through two powered speakers. Powered speakers have the amplifier built in, so they take line level straight from the mixer.</p><p>Plug everything in, then power on and test. Filled sockets are outputs, hollow sockets are inputs. You can drag the boxes to tidy up.</p>',
      kind: 'Wire', rig: 'rig1' },
    { id: 'rig2', title: 'Wire a passive system', xp: 100, project: true, terms: ['passive', 'ohm'],
      takeaway: 'One 8 Ω speaker per channel is an easy load. Stage 6 covers what happens when you hang more speakers on one channel.',
      brief: '<p>This hall has passive speakers, which have no amplifier inside. The mixer’s line-level output must go through a power amp first, and only speaker cables run from the amp to the speakers.</p><p>Two sources this time: a wired mic and a wireless mic receiver. The audience needs to hear both from both speakers.</p>',
      kind: 'Wire', rig: 'rig2' },
    { id: 'rig3', title: 'Subs and tops', xp: 140, project: true, terms: ['bands2'],
      takeaway: 'This is a “bi-amped” system, the layout behind most mid-sized PA rigs. Add more amps and speakers and the pattern stays the same.',
      brief: '<p>Bigger systems split the work. Subwoofers handle the bass and “tops” handle everything else, each with its own amplifier. A <b>crossover</b> does the splitting: full-range signal goes in, and it comes out as separate LOW and HIGH outputs.</p><p>Wire the full rig. Each side (A and B) of the crossover takes one mixer output. LOW outputs feed the sub amp, HIGH outputs feed the top amp.</p>',
      kind: 'Wire', rig: 'rig3' },
  ],
});


const gainQuiz = [
  { prompt: 'You are setting up a new channel. Which control do you set first?', options: ['The GAIN knob, while watching the meter', 'The fader', 'The EQ', 'The master fader'], answer: 0, why: 'Gain comes first. Get a healthy level into the channel, then use the fader to place it in the mix.' },
  { prompt: 'A channel meter flashes red on loud words. What do you do?', options: ['Turn that channel’s gain down a little', 'Turn the fader down', 'Turn the master down', 'Nothing, red is good'], answer: 0, why: 'Clipping happens at the preamp. A fader further down the chain cannot un-distort it, so the gain must come down.' },
  { prompt: 'What is headroom?', options: ['The safety gap between your normal level and clipping', 'The space above the mixer', 'The loudest the speakers can go', 'A type of reverb'], answer: 0, why: 'Voices and drums have sudden peaks. Headroom is the margin you leave so those peaks do not clip.' },
  { prompt: 'The sound is hissy. The channel gain is nearly at zero while the fader and master are pushed to the top. What is wrong?', options: ['Gain is too low, so everything after it is amplifying noise', 'The cable is too long', 'The speakers are broken', 'The EQ is flat'], answer: 0, why: 'Raise the gain to a healthy meter reading and bring the fader and master back down. Same loudness, far less hiss.' },
  { prompt: 'A fader marked 0 or U (“unity”) means:', options: ['The signal passes through with no boost and no cut', 'The channel is off', 'Maximum volume', 'The channel is muted'], answer: 0, why: 'Unity is the fader’s neutral point. With gain set well, a normal mix has most faders sitting near unity.' },
  { prompt: 'What does the PFL (or SOLO) button on a channel do?', options: ['Sends just that channel to the meters and headphones so you can set its gain', 'Mutes the channel', 'Adds bass', 'Sends the channel to the monitors'], answer: 0, why: 'PFL means “pre-fader listen”. It lets you see and hear one channel’s raw level without changing what the audience hears.' },
  { prompt: 'A laptop plugged into a mic input distorts even with the gain at minimum. Best fix?', options: ['Use a line input, or press the PAD button', 'Turn the laptop up', 'Turn the fader down', 'Add more bass'], answer: 0, why: 'The laptop is already at line level, far too strong for a mic preamp. A line input or a pad reduces it before the preamp.' },
  { prompt: 'A bigger crowd arrives and the whole system needs to be louder. Where do you turn it up?', options: ['The main fader or the amplifiers, leaving the channel gains alone', 'Every channel’s gain', 'The EQ', 'The laptop volume'], answer: 0, why: 'Gains set the health of each signal. Overall loudness is a job for the end of the chain.' },
];

/* ---- Stage 5 ---- */
const stripArt = (hi) => () => {
  const k = (y) => s('g', {}, s('circle', { cx: 50, cy: y + 12, r: 11, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 }), s('path', { d: `M50 ${y + 12}V${y + 2}`, stroke: INK, 'stroke-width': 1.6 }));
  const btn = (y) => s('rect', { x: 38, y, width: 24, height: 14, rx: 3, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 });
  const box = { in: [14, 28], gain: [44, 28], hpf: [76, 20], eq: [100, 90], aux: [194, 28], pan: [228, 28], mute: [260, 20], pfl: [286, 20], fader: [312, 100] }[hi];
  return s('svg', { viewBox: '0 0 100 420', role: 'img', style: 'max-width:120px', 'aria-label': 'A mixer channel strip with one control highlighted' },
    s('rect', { x: 20, y: 4, width: 60, height: 412, rx: 6, fill: '#fcfaf4', stroke: INK, 'stroke-width': 1.6 }),
    s('circle', { cx: 50, cy: 28, r: 11, fill: INK }), [[-4, 3], [4, 3], [0, -4]].map(([x, y]) => s('circle', { cx: 50 + x, cy: 28 + y, r: 1.8, fill: '#fff' })),
    k(46), btn(79), k(104), k(132), k(160), k(196), k(230), btn(263), btn(289),
    s('rect', { x: 47, y: 318, width: 6, height: 88, rx: 3, fill: 'none', stroke: INK, 'stroke-width': 1.4 }), s('rect', { x: 38, y: 346, width: 24, height: 14, rx: 3, fill: '#e9e3d3', stroke: INK, 'stroke-width': 1.6 }),
    s('rect', { x: 24, y: box[0], width: 52, height: box[1], rx: 5, fill: 'none', stroke: LINE, 'stroke-width': 4 }));
};
const what = 'What is the highlighted control? Signal enters at the top and flows down the strip.';
const stripQuiz = [
  { prompt: what, art: stripArt('gain'), options: ['GAIN: sets the preamp level', 'PAN: left or right', 'The fader', 'AUX send'], answer: 0, why: 'Gain is always at the top, right after the input socket, because it is the first thing the signal meets.' },
  { prompt: what, art: stripArt('hpf'), options: ['MUTE', 'High-pass filter: removes rumble below about 100 Hz', 'Phantom power', 'PFL'], answer: 1, why: 'The high-pass filter (HPF, or “low cut”) lets highs pass and removes rumble, footsteps and handling noise. Switch it on for every vocal mic.' },
  { prompt: what, art: stripArt('eq'), options: ['Three AUX sends', 'The EQ section: HIGH, MID and LOW tone controls', 'Three gain stages', 'Effects'], answer: 1, why: 'EQ knobs boost or cut a band of frequencies. Straight up at 12 o’clock means no change.' },
  { prompt: what, art: stripArt('aux'), options: ['AUX send: a separate copy of this channel for monitors or effects', 'Master volume', 'Gain', 'Balance'], answer: 0, why: 'An aux send builds a second, independent mix, usually for the stage monitors, without touching the main mix.' },
  { prompt: what, art: stripArt('pan'), options: ['EQ', 'PAN: places the channel between the left and right speakers', 'Gain', 'HPF'], answer: 1, why: 'Leave vocals panned to the centre so everyone hears them, wherever they sit.' },
  { prompt: what, art: stripArt('mute'), options: ['MUTE: silences the channel without moving the fader', 'PAD', 'Record', 'Phantom power'], answer: 0, why: 'Mute any mic that is not in use. Fewer open mics means less noise and less feedback.' },
  { prompt: what, art: stripArt('fader'), options: ['Gain', 'The fader: how much of this channel goes into the main mix', 'Master output', 'Aux'], answer: 1, why: 'The fader is your performance control. Gain is set once; faders are ridden all through the event.' },
  { prompt: 'A singer says “I cannot hear myself”. Which control helps them without changing what the audience hears?', options: ['The channel fader', 'That channel’s AUX send to the monitor', 'The master fader', 'The gain'], answer: 1, why: 'Monitors are fed from aux sends, so each performer’s mix is independent of the main mix.' },
  { prompt: 'A condenser microphone gives no signal at all. Which switch is probably off?', options: ['Phantom power (+48 V)', 'PAN', 'HPF', 'PFL'], answer: 0, why: 'Condenser mics need power, sent up the mic cable by the mixer’s +48 V phantom power switch.' },
];


stages.push({
  title: 'Gain structure', blurb: 'The most important skill on a mixer: getting the level right at every step, so the system is neither hissy nor distorted.',
  levels: [
    { id: 'gainlab', title: 'Too low, too high, just right', xp: 50, terms: ['gainstructure', 'clipping', 'headroom'], kind: 'GainLab',
      takeaway: 'That window, well above the noise and safely below clipping, is what engineers mean by good gain structure.',
      brief: '<p>Every box in the chain has a floor and a ceiling. The floor is its own background hiss. The ceiling is the most voltage it can handle before the tops of the waves get chopped off, which is called <b>clipping</b>.</p><p><b>Gain structure</b> means setting the level at each stage so the signal sits comfortably between the two. It starts at the GAIN knob, the very first control a microphone signal meets.</p><div class="it"><b>In everyday terms:</b> it is like taking a photo. Too dark, and the picture turns grainy when you brighten it later. Too bright, and the sky is a white blank that can never be recovered. A good exposure sits in between, and so does good gain.</div>' },
    { id: 'gainquiz', title: 'Gain, faders and meters', xp: 40, terms: ['unity', 'pfl'], kind: 'Quiz', items: gainQuiz,
      takeaway: 'Set gain once with the meter, then mix with the faders. Most level problems come from doing it the other way round.',
      brief: '<p>A mixer channel has two level controls that beginners mix up. <b>GAIN</b> at the top sets how strong the signal is as it enters. The <b>fader</b> at the bottom sets how much of that signal goes into the mix. They do different jobs, in that order.</p>' },
    { id: 'gainproject', title: 'Line check: three channels', xp: 80, project: true, terms: [], kind: 'GainProject',
      takeaway: 'This routine, one channel at a time before the event starts, is called a line check.',
      brief: '<p>Three very different sources are plugged into your mixer. Set the gain on each so that all three arrive at a healthy level. Use Listen to hear each one.</p>' },
  ],
});

stages.push({
  title: 'The mixer', blurb: 'Every channel strip has the same controls in the same order. Learn one strip and you can run a desk of any size.',
  levels: [
    { id: 'stripquiz', title: 'Anatomy of a channel strip', xp: 50, terms: ['hpf', 'aux', 'phantom'], kind: 'Quiz', items: stripQuiz,
      takeaway: 'A 32-channel desk is this one strip repeated 32 times, plus a master section.',
      brief: '<p>A mixer looks intimidating because of the number of knobs. In fact it is one column, the <b>channel strip</b>, copied side by side. Signal enters at the top and flows down through each control in turn.</p>' },
    { id: 'eqlab', title: 'Fix it with EQ', xp: 80, terms: ['eq'], kind: 'EqLab',
      takeaway: 'Three of the four fixes were cuts or a filter. Experienced engineers cut what is wrong before they boost anything.',
      brief: '<p><b>EQ</b> (equalisation) is tone control: each knob turns one band of frequencies up or down. It is how you fix a sound that is boomy, harsh or dull.</p><p>Four channels have a problem. Listen, decide which band it lives in, and fix it with one control. On small speakers, use headphones if you can.</p>' },
    { id: 'monitors', title: 'Wire the monitors', xp: 90, project: true, terms: ['monitor'], kind: 'Wire', rig: 'monitors',
      takeaway: 'Audience speakers get the main mix; performers get aux mixes. Two separate mixes from one desk.',
      brief: '<p>Performers need to hear themselves, and the audience speakers point away from them. A <b>monitor</b> is a speaker on the stage floor aimed back at the performer, fed with its own mix from the mixer’s AUX output.</p><p>Wire the audience speakers from the main outputs and the singer’s monitor from AUX.</p>' },
    { id: 'mix', title: 'Balance a band', xp: 110, project: true, terms: [], kind: 'MixProject',
      takeaway: 'Mixing is mostly this: decide what matters most, put it on top, and keep everything else supporting it.',
      brief: '<p>Four parts are playing and the faders are in a mess. Build a balance where the words are clear, the instruments support the voice, and the main meter has headroom.</p>' },
  ],
});
const powerQuiz = [
  { prompt: 'An amplifier is labelled “600 W at 8 Ω, 1,000 W at 4 Ω”. Why two figures?', options: ['A lower-impedance load draws more current, so the amp delivers more power into it', 'One is for music and one for speech', 'One is the left channel', 'It is a printing error'], answer: 0, why: 'Amp power always depends on the load. Never quote an amp’s watts without the ohms.' },
  { prompt: 'Your speakers are rated 500 W continuous at 8 Ω. Which amp is the best match?', options: ['100 W per channel at 8 Ω', 'About 500 to 750 W per channel at 8 Ω', '5,000 W per channel at 8 Ω', 'Any amp will do'], answer: 1, why: 'Aim for an amp at or a little above the speaker’s continuous rating at that impedance. It runs clean with headroom to spare.' },
  { prompt: 'A small amp is pushed hard into clipping to get more volume. What is most at risk?', options: ['The high-frequency drivers (tweeters)', 'The mixer', 'The cables', 'Nothing'], answer: 0, why: 'A clipping amp sends harsh, sustained energy that overheats tweeters. An amp that is too small and overdriven kills more speakers than one that is too big.' },
  { prompt: 'Four 8 Ω speakers and a 2-channel amp with a 4 Ω minimum. What is the safe way to connect them?', options: ['Two per channel, linked in parallel (4 Ω each)', 'All four on one channel (2 Ω)', 'All four in series on one channel (32 Ω)', 'It cannot be done'], answer: 0, why: 'Two 8 Ω speakers in parallel make 4 Ω, right at the limit and perfectly safe. Four on one channel would be 2 Ω.' },
  { prompt: 'What does BRIDGE mode on a 2-channel amp do?', options: ['Joins both channels into one much more powerful channel', 'Makes the amp stereo', 'Protects the speakers', 'Reduces hum'], answer: 0, why: 'Bridging combines the two channels to drive a single load, often a subwoofer. The minimum load doubles: an amp that is safe at 4 Ω per channel needs 8 Ω when bridged.' },
  { prompt: 'Why are speaker cables thick, when mic cables are thin?', options: ['They carry high current, and thin wire would waste power as heat', 'To look professional', 'To block radio interference', 'Thick wire carries more bass'], answer: 0, why: 'Speaker level means real current. For long runs use 2.5 mm² cable or thicker.' },
  { prompt: 'A speaker is labelled “8 Ω, 400 W continuous, 1,600 W peak”. Which figure do you plan with?', options: ['Continuous (also called RMS)', 'Peak', 'The average of the two', 'Neither'], answer: 0, why: 'Peak figures describe split-second bursts and look good in adverts. Continuous power is what the speaker survives all night.' },
  { prompt: 'The amp’s red “protect” light comes on and the sound cuts out during a loud song. What do you check first?', options: ['The load on each channel and whether the amp can breathe', 'The microphone', 'The laptop', 'The EQ'], answer: 0, why: 'Protection trips on too low an impedance, a shorted cable, or overheating. Check ohms, cables and airflow.' },
];


const layoutArt = () => {
  const panel = (x, label, spY) => [s('rect', { x, y: 10, width: 150, height: 130, rx: 6, fill: '#fcfaf4', stroke: RULE }), s('text', { x: x + 10, y: 28, 'font-size': 15, 'font-weight': 700 }, label),
    s('rect', { x: x + 25, y: 36, width: 100, height: 50, fill: '#e9e3d3', stroke: INK }), s('text', { x: x + 75, y: 50, 'text-anchor': 'middle', 'font-size': 10 }, 'STAGE'),
    s('circle', { cx: x + 75, cy: 66, r: 5, fill: MIC }), s('text', { x: x + 75, y: 81, 'text-anchor': 'middle', 'font-size': 9 }, 'mic'),
    [x + 14, x + 122].map((sx) => s('path', { d: `M${sx} ${spY}h14l-7 14z`, fill: SPK })), s('text', { x: x + 75, y: 132, 'text-anchor': 'middle', 'font-size': 10 }, 'AUDIENCE')];
  return s('svg', { viewBox: '0 0 340 150', role: 'img', 'aria-label': 'Two stage layouts seen from above. In A the speakers are in front of the microphone. In B they are behind it.' }, panel(10, 'A', 92), panel(180, 'B', 38));
};
const roomQuiz = [
  { prompt: 'What is feedback?', options: ['A loop: the mic hears the speaker, the speaker plays it louder, and it builds into a howl', 'A broken cable', 'Too much bass', 'The audience talking'], answer: 0, why: 'Mic into speaker into mic again. Once the loop gains more than it loses, one frequency runs away.' },
  { prompt: 'Seen from above, the blue triangles are speakers pointing at the audience. Which layout feeds back first?', art: layoutArt, options: ['A: speakers in front of the microphone', 'B: speakers behind the microphone'], answer: 1, why: 'In B the speakers fire straight into the front of the mic. Keep the main speakers in front of the microphones, pointing away from them.' },
  { prompt: 'A normal vocal mic (cardioid) picks up least from which direction?', options: ['Directly behind it', 'Directly in front', 'The sides', 'Above'], answer: 0, why: 'A cardioid mic is nearly deaf at the back. So a floor monitor goes in front of the singer, pointing at the back of the mic.' },
  { prompt: 'The quickest fix when a speaker’s mic keeps feeding back:', options: ['Get the mic closer to their mouth, then turn its gain down', 'Turn the mic up', 'Add bass', 'Use a longer cable'], answer: 0, why: 'A closer mic means much more voice for the same gain, so you can turn down and stay clear of feedback. Distance is the first fix; EQ comes after.' },
  { prompt: 'Outdoors, you walk from 10 m to 20 m away from a speaker. The level drops by about:', options: ['1 dB', '6 dB', '20 dB', 'Nothing'], answer: 1, why: 'Every doubling of distance costs about 6 dB outdoors. This is why the back of a large crowd needs extra speakers.' },
  { prompt: 'Why put main speakers on stands, above head height?', options: ['So the front rows do not soak up the sound before it reaches the back', 'To protect them from rain', 'To add bass', 'It makes no difference'], answer: 0, why: 'People absorb high frequencies. Lifting the speakers lets the sound travel over heads to the whole audience.' },
  { prompt: 'Sound travels at roughly:', options: ['343 metres per second, about 3 milliseconds per metre', '3 kilometres per second', 'The speed of light', '34 metres per second'], answer: 0, why: 'Slow enough that a speaker 30 m away is heard nearly a tenth of a second late. That is what delay speakers have to correct.' },
  { prompt: 'Eight microphones are open but only two are in use. Why mute the other six?', options: ['Every open mic adds noise and brings the system closer to feedback', 'To save electricity', 'To make them last longer', 'It does not matter'], answer: 0, why: 'Each doubling of open mics costs about 3 dB of level before feedback. Mute what is not in use.' },
];


const outdoorQuiz = [
  { prompt: 'Your amps, mixer and a projector draw about 2,000 W at full volume. Which generator do you bring?', options: ['1 kVA', '2 kVA', '3.5 kVA', '20 kVA'], answer: 2, why: 'Plan for the load to be about 60 to 70 percent of the generator’s rating. A generator running flat out sags in voltage, and a huge one wastes fuel.' },
  { prompt: 'Why choose an inverter generator, or add a voltage regulator?', options: ['It gives a steady, clean voltage, which amplifiers and mixers need', 'It is louder', 'It uses more fuel', 'It adds bass'], answer: 0, why: 'A cheap generator’s voltage swings as the load changes. Electronics crash, hum or fail on dirty power.' },
  { prompt: 'In what order do you switch the system ON?', options: ['Mixer and processors first, amplifiers last', 'Amplifiers first', 'Everything at once', 'Speakers first'], answer: 0, why: 'Equipment thumps as it powers up. If the amps are already on, that thump goes through the speakers at full power.' },
  { prompt: 'And in what order do you switch OFF?', options: ['Amplifiers first, then everything else', 'Mixer first', 'Unplug the generator', 'Any order'], answer: 0, why: 'The reverse of power-on. The rule to remember: amps are last on, first off.' },
  { prompt: 'Where does the generator go?', options: ['As far from the stage as the cable allows, behind the audience’s line of sight, exhaust blowing away', 'Under the stage', 'Next to the mixer', 'Beside the microphones'], answer: 0, why: 'Distance keeps its noise out of the microphones and its fumes away from people.' },
  { prompt: 'A 50 m extension reel is powering the amp rack while still mostly coiled. What is the risk?', options: ['The coiled cable overheats and can melt', 'Nothing', 'The sound gets quieter', 'It adds hum only'], answer: 0, why: 'A coiled cable under load cannot shed heat. Always unroll the reel fully, and use 2.5 mm² cable for amp racks.' },
  { prompt: 'The system hums. Someone suggests breaking the earth pin off the mixer’s plug. Do you?', options: ['Never. The earth is a safety connection. Fix the hum another way', 'Yes, it is a standard trick', 'Only outdoors', 'Only on the amps'], answer: 0, why: 'Removing the safety earth can make metal equipment and microphones live. Solve hum with balanced cables, one shared power source, or a DI box with a ground-lift switch.' },
  { prompt: 'Rain starts during an outdoor event and the equipment is getting wet. What comes first?', options: ['Turn the amps down, switch the power off, then cover the gear', 'Keep going and hope', 'Cover the speakers only', 'Turn it up so people can hear over the rain'], answer: 0, why: 'Mains power and water can kill. No event is worth an electric shock. Power down, then protect the equipment.' },
];

stages.push({
  title: 'Amps and speakers', blurb: 'Watts and ohms decide whether a system is loud, safe, or on fire. This stage makes the numbers simple.',
  levels: [
    { id: 'ohms', title: 'Ohms: how hard is the load?', xp: 60, terms: ['parallel'], kind: 'OhmLab',
      takeaway: 'Parallel halves the load, series doubles it, and every amp has a floor it must not go below.',
      brief: '<p>Every speaker has an <b>impedance</b>, measured in ohms (Ω). It tells the amplifier how hard it has to work: a lower number means more current drawn. Most speakers are 8 Ω, some are 4 Ω.</p><p>When several speakers share one amp channel, their impedances combine. Wired in <b>parallel</b>, the total goes down. Wired in <b>series</b>, it goes up. Every amplifier states a minimum load per channel, and going below it is how amps are destroyed.</p><div class="it"><b>In everyday terms:</b> it is like plugging appliances into one extension lead. Each kettle or iron you add draws more current from the same socket. Add one too many and the fuse blows.</div>' },
    { id: 'powerquiz', title: 'Matching amps to speakers', xp: 50, terms: ['bridge', 'continuous'], kind: 'Quiz', items: powerQuiz,
      takeaway: 'Match on continuous watts at the actual impedance, give the amp a little headroom, and never run it into clipping.',
      brief: '<p>Choosing an amplifier for a set of speakers comes down to two questions. Can the amp safely drive that load in ohms? And is its power at that load a sensible match for what the speakers can take?</p>' },
    { id: 'tops4', title: 'Four tops, one amp', xp: 100, project: true, terms: [], kind: 'Wire', rig: 'tops4',
      takeaway: 'Check the amp loads line in the test result. Reading that figure before powering on should become a habit.',
      brief: '<p>A wide outdoor space needs four tops, but there is only one 2-channel amplifier, with a 4 Ω minimum per channel. Every top is 8 Ω.</p><p>Use the LINK sockets to share each amp channel between speakers without overloading it. The test shows the load on every channel.</p>' },
    { id: 'bigrig', title: 'One amp, six speakers', xp: 140, project: true, terms: [], kind: 'Wire', rig: 'big',
      takeaway: 'This layout, a 4-channel amp running two subs and four tops through a crossover, is one of the most common portable rigs anywhere.',
      brief: '<p>A 4-channel amplifier can run an entire system: two channels for subwoofers, two for tops. The crossover decides which channels get bass.</p><p>Wire two subs and four tops so that every speaker gets the right part of the range and no amp channel drops below 4 Ω.</p>' },
  ],
});

stages.push({
  title: 'Rooms and outdoors', blurb: 'The same system behaves differently in every space. This stage covers feedback, placement, distance and power.',
  levels: [
    { id: 'roomquiz', title: 'Feedback and placement', xp: 50, terms: ['feedback', 'cardioid', 'inverse'], kind: 'Quiz', items: roomQuiz,
      takeaway: 'Most feedback is solved before the event, by where you put the speakers and how close the mics are.',
      brief: '<p>That rising howl is the best-known sound in live audio, and almost all of it is preventable. Where the speakers and microphones stand matters more than any piece of equipment.</p>' },
    { id: 'ringout', title: 'Ring out the system', xp: 90, terms: ['ringout'], kind: 'RingOut',
      takeaway: 'Three narrow cuts, and the system can now run several dB louder before it feeds back.',
      brief: '<p>Before an event, engineers deliberately push the system until it starts to ring, find the frequency, and cut it on a graphic equaliser. This is called <b>ringing out</b>.</p><p>Push the mic level up, listen to the ring, and pull down the one band that matches it. Cutting the wrong band damages the sound and leaves the ring.</p>' },
    { id: 'delay', title: 'Time-align a delay speaker', xp: 90, terms: ['delay'], kind: 'DelayLab',
      takeaway: 'Distance in metres times 2.9 gives the delay in milliseconds. Engineers often add a few extra so the sound still seems to come from the stage.',
      brief: '<p>For a deep crowd you add a second set of speakers part-way back. But electricity is instant and sound is slow, so those speakers play before the sound from the stage arrives. Listeners hear a confusing echo.</p><p>The fix is to <b>delay</b> the signal to the far speakers until the stage sound has caught up.</p><div class="it"><b>In everyday terms:</b> think of thunder and lightning. You see the flash at once, but the sound takes a few seconds to reach you. The far speakers get their signal instantly, like the flash, so you hold it back until the “thunder” from the stage arrives.</div>' },
    { id: 'outdoor', title: 'Plan an outdoor event', xp: 90, project: true, terms: ['poweron'], kind: 'Quiz', items: outdoorQuiz,
      takeaway: 'Power and safety decisions are made before anyone plugs in a microphone.',
      brief: '<p>You are running sound for an open-air event with no mains power. Eight decisions stand between you and a safe, working system.</p>' },
  ],
});
const digitalQuiz = [
  { prompt: 'What is the biggest practical advantage of a digital mixer?', options: ['Every setting can be saved and recalled as a “scene”', 'It is always louder', 'It needs no power', 'It has no faders'], answer: 0, why: 'A whole event’s set-up, every gain, EQ and fader, is stored in a file and recalled in a second.' },
  { prompt: 'A digital stage box connects to the mixer with one network cable. What does that cable replace?', options: ['A thick multicore of dozens of analogue mic lines', 'The power cable', 'The speakers', 'The wireless mics'], answer: 0, why: 'The stage box converts every mic to data on stage and sends all of them down one Cat5e or Cat6 cable.' },
  { prompt: 'Dante, AES67 and AVB are:', options: ['Ways of sending many audio channels as packets over an Ethernet network', 'Brands of microphone', 'Types of speaker cable', 'EQ presets'], answer: 0, why: 'The same kind of network cable and switches that carry the internet around an office now carry the audio.' },
  { prompt: 'A mixer runs at a sample rate of 48 kHz. What does that mean?', options: ['It measures the signal 48,000 times per second', 'It has 48 channels', 'It plays up to 48 kHz', 'It uses 48 volts'], answer: 0, why: 'Sampling at 48 kHz captures frequencies up to about half that, comfortably covering the 20 kHz limit of hearing.' },
  { prompt: 'A digital desk has 16 faders but 32 channels. How do you reach channel 20?', options: ['Switch fader layer: the same faders now show channels 17 to 32', 'You cannot', 'Plug in another mixer', 'Use the aux knob'], answer: 0, why: 'Layers (or fader banks) let a small surface control many channels. Always check which layer you are on before moving a fader.' },
  { prompt: 'What is a DCA (or VCA) group?', options: ['One fader that turns a chosen set of channels up and down together', 'A digital cable', 'A type of reverb', 'A power supply'], answer: 0, why: 'Put all the choir mics on one DCA and you can ride the whole choir with a single finger.' },
  { prompt: 'On a digital meter, 0 dBFS is:', options: ['The absolute ceiling. Anything above it clips harshly', 'The ideal level', 'Silence', 'Half volume'], answer: 0, why: 'Digital has a hard limit. Aim for peaks around −18 to −12 dBFS and you will never hit it.' },
  { prompt: 'What must you do before any event on a digital mixer?', options: ['Save the show file, and keep a copy on a USB stick', 'Update the firmware that morning', 'Reset to factory defaults', 'Nothing'], answer: 0, why: 'Back up, as you would the photos on your phone. And never update firmware on the day of an event.' },
];


stages.push({
  title: 'Professional practice', blurb: 'The tools and habits of working engineers: digital desks, wireless planning, system tuning, and a full festival patch.',
  levels: [
    { id: 'digital', title: 'Digital mixers and audio networks', xp: 50, terms: ['scene', 'dante', 'samplerate', 'dca'], kind: 'Quiz', items: digitalQuiz,
      takeaway: 'Everything from stages 1 to 7 still applies on a digital desk. The signal flow is the same; only the cables became data.',
      brief: '<p>Modern mixers are computers with faders. The audio is converted to numbers at the input and stays digital until the output. Stage boxes connect over network cable, and whole shows are saved as files.</p><p>If you have ever saved a document or plugged into an office network, the ideas will feel familiar.</p>' },
    { id: 'rf', title: 'Plan wireless frequencies', xp: 80, terms: ['rf'], kind: 'RfLab',
      takeaway: 'Scan first, plan second, and write the plan down. Wireless problems during an event are almost always planning problems.',
      brief: '<p>Every wireless microphone is a small radio transmitter, and each needs its own clear frequency. Put two on the same frequency, or one on top of a TV transmitter, and you get dropouts and noise.</p><p>The four microphones below are bunched together. Move each to a clear frequency: outside the TV channels, and at least 0.5 MHz from every other transmitter.</p><div class="it"><b>In everyday terms:</b> it is like stations on the FM dial. Each one needs its own spot. Put two on the same frequency and you hear a garbled mix of both.</div>' },
    { id: 'tune', title: 'Tune the system', xp: 90, terms: ['tuning'], kind: 'TuneLab',
      takeaway: 'A flat system is a blank page: what you mix is what the audience hears.',
      brief: '<p>Every room boosts some frequencies and swallows others. Before the event, engineers play test noise through the system, measure what comes back with a microphone, and use the system equaliser to flatten the result.</p><p>The trace shows what was measured. Use the equaliser to bring every band inside the green target.</p>' },
    { id: 'capstone', title: 'Patch the festival stage', xp: 200, project: true, terms: [], kind: 'Wire', rig: 'capstone',
      takeaway: 'You have just patched a complete professional system: sources, front of house, system processing, bi-amped mains and monitors.',
      brief: '<p>The final project brings everything together. Four sources, a system equaliser, a crossover, two amplifiers, subs, tops, and two stage monitors.</p><p>The main mix goes through the equaliser, then the crossover, then the amps. The monitors take their own mix from AUX, with the second monitor linked from the first.</p>' },
  ],
});


const how = '<p>Press <b>Power on and test</b> to hear the symptom. Then switch on <b>Probe</b> and tap sockets along the signal path to find where the signal stops. A cable can be faulty even when it looks fine: unplug it and plug in a fresh one.</p>';
stages.push({
  extra: true, requires: 'rig3', title: 'Fault-finding missions', lockNote: 'Finish stage 3 to unlock them.',
  blurb: 'A system that was working has stopped. Trace the signal, find the fault, fix it with as few changes as you can.',
  levels: [
    { id: 'm1', title: 'The silent microphone', xp: 100, terms: ['probe'], kind: 'Mission', args: ['rig1', { 'mic:out>mx:ch1': 'mic:out>mx:ch1!' }, 1, 120],
      takeaway: 'Music played, so the mixer and speakers were fine. That left only the mic and its cable. Halving the problem like this is the whole method.',
      brief: '<p>Ten minutes before a meeting, the music plays but the speech microphone is dead.</p>' + how },
    { id: 'm2', title: 'One side is dead', xp: 100, terms: [], kind: 'Mission', args: ['rig2', { 'amp:outB>R:in': 'amp:outB>R:in!' }, 1, 150],
      takeaway: 'Signal reached the amp output and stopped before the speaker. Only one cable sits between those two points.',
      brief: '<p>The left speaker works. The right one is silent, and the hall is filling up.</p>' + how },
    { id: 'm3', title: 'Thin bass, muffled voices', xp: 120, terms: [], kind: 'Mission', args: ['rig3', { 'xo:lowB>a1:inB': 'xo:highB>a1:inB', 'xo:highB>a2:inB': 'xo:lowB>a2:inB' }, 2, 180],
      takeaway: 'No cable was broken. Two were swapped. Probing showed the wrong part of the range arriving, which pointed straight at the crossover.',
      brief: '<p>Someone re-patched the rack overnight. Now one side of the system sounds wrong: weak bass and dull voices.</p>' + how },
    { id: 'm4', title: 'The amp keeps shutting down', xp: 150, terms: [], kind: 'Mission', args: ['big', { 'amp:outD>t3:in': 't2:link>t3:in', 'xo:lowA>amp:inA': 'xo:lowA>amp:inA!' }, 2, 240],
      takeaway: 'Two unrelated faults at once. Fixing the first and testing again, instead of assuming one cause, is what found the second.',
      brief: '<p>Outdoor event, large system, one 4-channel amplifier. The amp’s protect light keeps tripping, and the bass sounds lopsided. There may be more than one fault.</p>' + how },
  ],
});


