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

It is a static site with no build step. Serve the folder with any web server:

    python3 -m http.server 8000

Then open http://localhost:8000.

## Publish on GitHub Pages

1. Push this folder to a public GitHub repository.
2. In the repository, open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Adding gear

Gear is data. Add an entry to `GEAR` in `js/wiring.js` (size, sockets, and a `route` function saying how inputs reach outputs) and it appears in the sandbox and can be used in any level.

Rigs for levels, missions and exams live in `js/rigs.js`, each with a known-good solution that the test suite can check with `SP.wiring.check`.

## Credits

Typeface: Barlow by Jeremy Tribby, SIL Open Font License (see `fonts/OFL-LICENSE.txt`).
