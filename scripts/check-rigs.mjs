// Verifies that every rig's reference wiring produces a fault-free system.
// Run with: npm run check
import { evaluate } from '../src/lib/gear.js';
import { rigs, parseCables } from '../src/lib/rigs.js';

let failing = 0;
for (const [name, rig] of Object.entries(rigs)) {
  const issues = evaluate(rig.devices.map((d) => ({ ...d })), parseCables(rig.sol), rig).issues;
  if (issues.length) { failing++; console.error(name + ':', issues); }
}
console.log(Object.keys(rigs).length + ' rigs checked, ' + failing + ' failing');
process.exit(failing ? 1 : 0);
