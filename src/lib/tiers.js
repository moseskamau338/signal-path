/* The four certificate exams. */
export const TIERS = [
  { id: 'volunteer', name: 'Volunteer', needs: 'rig3', upTo: 3, rig: 'rig2', mins: 12, covers: 'Stages 1 to 3', can: 'set up and connect a small sound system safely' },
  { id: 'operator', name: 'Operator', needs: 'mix', upTo: 5, rig: 'monitors', mins: 12, covers: 'Stages 1 to 5', can: 'set gain structure, run a mixer and provide monitor mixes' },
  { id: 'engineer', name: 'Engineer', needs: 'outdoor', upTo: 7, rig: 'big', mins: 15, covers: 'Stages 1 to 7', can: 'design, wire and run multi-amplifier systems indoors and outdoors' },
  { id: 'systech', name: 'System Tech', needs: 'capstone', upTo: 8, rig: 'capstone', mins: 18, covers: 'Stages 1 to 8', can: 'plan, patch, tune and troubleshoot a complete sound system' },
];
export const QN = 12, PASS = 10;
export const niceDate = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
export const certCode = (t) => { let x = 2166136261; for (const ch of t) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).toUpperCase().padStart(8, '0'); };
