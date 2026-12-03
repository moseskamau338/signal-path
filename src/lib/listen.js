/* Only one "Listen" button plays at a time. Each button registers an owner object; starting one stops the other. */
let cur = null;
export function stopListening() { if (cur) { cur.h.stop(); cur.owner.off(); cur = null; } }
export function toggleListening(owner, start) {
  const mine = cur && cur.owner === owner; stopListening(); if (mine) return null;
  cur = { owner, h: start() }; return cur.h;
}
export const isListening = () => !!cur;
