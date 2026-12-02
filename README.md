# Signal Path

A free, hands-on course in live sound engineering for complete beginners. Each level puts gear on the screen: you connect cables, change settings and hear the result.

## What is in this version

- **Stage 1, What sound is:** frequency, loudness, decibels, and a tone-matching ear project.
- **Stage 2, Signal as data:** mic, line and speaker level; balanced cables; connectors; a cable-choice project.
- **Stage 3, Signal flow:** the signal chain and three wiring projects (powered speakers, a passive system, and subs and tops with a crossover and two amps).
- **Sandbox:** an open bench with every piece of gear. Combine any number of mixers, processors, amps and speakers. The test reports what plays, what is silent, and the load on each amp channel.
- **Glossary** that unlocks as you learn, with IT analogies.
- Progress saved in the browser, with a downloadable save file.

Stages 4 to 8, fault-finding missions, ear training and certificates are listed in the app under "Still to come".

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

## Credits

Typeface: Barlow by Jeremy Tribby, SIL Open Font License (see `fonts/OFL-LICENSE.txt`).
