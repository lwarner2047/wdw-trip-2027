# Source for the WDW Trip '27 app

The site itself is the `index.html` (plus the `hero-*.webp` paintings and `icon.png`) in the top folder of this repo. Everything in this folder is the editable source that builds it.

- `src/page.html`: the page and its styles (artwork placeholders like `{{S}}` are filled in by the build)
- `src/main.js`: the app
- `src/plan.js`: the trip schedule (Eastern times) and the fun facts
- `src/games.js`: the Disney daily games (Trivia, Groups, Mini, Timeline)
- `src/puzzles.js`: every day's puzzles, starting Dec 25, 2026
- `art/`: character masks, park art and the grain texture
- `hero/`: the header paintings

To rebuild: in this folder run `npm install`, then `sh build.sh` (needs Node and Python with Pillow). It writes `dist/index.html`; copy that and `dist/hero-*.webp` to the top folder of the repo.

Data lives in Firebase (Firestore) at `families/{family}/people/{person}`. The family key is never stored in this repo: it comes from the private link.
