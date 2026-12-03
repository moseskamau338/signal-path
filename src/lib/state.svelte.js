/* Shared reactive state: save data (browser storage), the current route, and toasts. */
const KEY = 'signalpath.save.v1';
const blank = () => ({ v: 1, name: '', xp: 0, done: {}, terms: [], sound: true, sandbox: null, gym: {}, certs: {} });
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v === 1) return Object.assign(blank(), d); } catch (e) { /* storage unavailable: play without saving */ }
  return blank();
}
export const save = $state(load());
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }
export function replaceSave(d) { for (const k of Object.keys(save)) delete save[k]; Object.assign(save, blank(), d || {}); persist(); }

const RANKS = [[0, 'Newcomer'], [120, 'Cable runner'], [320, 'Stagehand'], [700, 'Trainee operator'], [1200, 'Operator'], [1900, 'Engineer'], [2700, 'System tech']];
export function rank() { let r = RANKS[0][1]; for (const [xp, n] of RANKS) if (save.xp >= xp) r = n; return r; }

/* Routing uses plain hashes: #course, #level-<id>, #sandbox, #gym, #certificates, #glossary, #save. */
export const nav = $state({ hash: location.hash.slice(1), tick: 0 });
window.addEventListener('hashchange', () => { nav.hash = location.hash.slice(1); window.scrollTo(0, 0); });
export const go = (hash) => { location.hash = '#' + hash; };
export const remount = () => { nav.tick++; };

export const ui = $state({ toast: '' });
let toastT;
export function toast(msg) { ui.toast = msg; clearTimeout(toastT); toastT = setTimeout(() => (ui.toast = ''), 4500); }
