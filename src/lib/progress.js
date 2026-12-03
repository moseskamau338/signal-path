/* Which levels exist, which are unlocked, and how they are numbered. */
import { stages } from './course.js';
import { save } from './state.svelte.js';

for (const st of stages) for (const l of st.levels) l.stage = st;
export { stages };
export const mainStages = stages.filter((st) => !st.extra);
export const allLevels = stages.flatMap((st) => st.levels);
const mainLevels = mainStages.flatMap((st) => st.levels);
export const track = (level) => (level.stage.extra ? level.stage.levels : mainLevels);

export function unlocked(level) {
  const st = level.stage;
  if (st.extra) { const i = st.levels.indexOf(level); return i === 0 ? !st.requires || !!save.done[st.requires] : !!save.done[st.levels[i - 1].id]; }
  const i = mainLevels.indexOf(level);
  return i <= 0 || !!save.done[mainLevels[i - 1].id];
}
export function label(level) {
  const st = level.stage, li = st.levels.indexOf(level) + 1;
  return st.extra ? 'M' + li : mainStages.indexOf(st) + 1 + '.' + li;
}
export const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const fmtHz = (f) => (f >= 1000 ? (f / 1000).toFixed(f >= 10000 || f % 1000 === 0 ? 0 : 1) + ' kHz' : Math.round(f) + ' Hz');
