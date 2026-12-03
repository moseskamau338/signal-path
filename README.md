# Signal Path

A free, hands-on course in live sound engineering for complete beginners. Each level puts gear on the screen: you connect cables, change settings and hear the result.

## What is in it

Eight stages, 31 levels, each ending in a hands-on project:

1. **What sound is:** frequency, loudness, decibels, matching tones by ear.
2. **Signal as data:** mic, line and speaker level; balanced cables; connectors.
3. **Signal flow:** the chain, then wiring powered, passive and bi-amped systems.
4. **Gain structure:** clipping, hiss and headroom, with a line check across three channels.
5. **The mixer:** channel strip anatomy, fixing problems with EQ, monitors, balancing a band.
6. **Amps and speakers:** ohms, series and parallel, power matching, multi-speaker rigs.
7. **Rooms and outdoors:** feedback, ringing out, delay speakers, generators and safety.
8. **Professional practice:** digital desks and audio networks, wireless planning, system tuning, a full festival patch.

Also included:

- **Fault-finding missions:** four working systems with hidden faults, traced with a signal probe.
- **Ear-training gym:** three repeatable drills with personal bests.
- **Certificates:** four timed exams (Volunteer, Operator, Engineer, System Tech) with printable certificates. These are course records, not accredited qualifications.
- **Sandbox:** an open bench with every piece of gear, a probe, and a load report for every amp channel.
- **Cable organisation** on every bench: select a cable to trace it, drag it to add as many bends as you like, choose curved, straight or square runs, and add a tape label.
- **Glossary** that unlocks as you learn, with everyday analogies.
- Progress saved in the browser, with a downloadable save file.

## Run it

Built with Svelte 5 and Vite. You need Node 20 or newer.

    npm install
    npm run dev

Then open the address Vite prints (usually http://localhost:5173).

Other commands:

- `npm run build` writes the finished site to `dist/`.
- `npm run preview` serves that build locally.
- `npm run check` verifies that every rig's reference wiring still produces a working system.

## Publish on GitHub Pages

The workflow in `.github/workflows/deploy.yml` builds and deploys the site on every push to `main`.

One-time set-up: in the repository, open Settings, then Pages, and under "Build and deployment" set **Source** to **GitHub Actions**.

The site is then live at `https://<your-username>.github.io/<repo-name>/`. Asset paths are relative, so it works under any address.

## How the code is organised

- `src/App.svelte`: the shell, navigation and routing (plain hashes such as `#level-wave`).
- `src/views/`: one component per screen (course map, level, sandbox, gym, certificates, glossary, save).
- `src/levels/`: one component per kind of level. `index.js` maps a level's `kind` to its component.
- `src/components/`: shared pieces. `Bench.svelte` is the wiring bench used by projects, missions, exams and the sandbox.
- `src/lib/course.js`: all course content: stages, levels, quiz questions, drawings.
- `src/lib/gear.js`: the gear catalogue and the signal simulator. Plain JavaScript, no Svelte.
- `src/lib/rigs.js`: every wiring layout, each with a known-good solution.
- `src/lib/state.svelte.js`: save data (browser storage), route and toasts.

## Adding gear

Gear is data. Add an entry to `GEAR` in `src/lib/gear.js` (size, sockets, and a `route` function saying how inputs reach outputs) and it appears in the sandbox and can be used in any level.

## Credits

Typeface: Barlow by Jeremy Tribby, SIL Open Font License (see `src/assets/fonts/OFL-LICENSE.txt`).
