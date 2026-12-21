# Running Trash Panda 6

## Local game

From the repository root, serve the `game/` directory with Python 3 and open [localhost on port 8000](http://127.0.0.1:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory game
```

The browser game needs no package installation. Progress stays in the browser for that origin. Without an online score service, Endless keeps a local best. To play by opening one file directly, use the offline release.

## Tests and builds

Run these commands from the repository root with Node.js 22.13 or newer. The test suite uses built-in Node modules, including SQLite for leaderboard tests. It simulates time, input and rendering calls. Check layout, audio and gestures in a real browser as well.

```sh
npm test
npm run build
```

The build refreshes `game/sw.js`, stages the playable files in `dist/client/`, and prepares the optional leaderboard in `dist/server/`. After changing game code or assets, run the build and commit the updated `game/sw.js`. Host the client directory at the root of an HTTPS origin for installation and offline caching. Keep `game/art/OFL.txt` with the Nunito font.

To generate the downloadable edition, install the locked parser dependency (Acorn 8.16.0) and run the offline packager.

```sh
npm ci
npm run offline
```

The output is `Trash-Panda-6.html`. The command compares embedded assets with their source bytes and runs simulated heists against the bundled game. The bundle blocks network requests and uses local scores.

## Gameplay source

The game files below live in [game/](game/). Build scripts are in [tools/scripts/](tools/scripts/), with tests in [tools/tests/](tools/tests/).

| Files | What to change |
| --- | --- |
| `bite-run.js` | Dish tiers, chef behavior, timers, tilt penalties and escape rules |
| `bite.js`, `bite.css`, `stack.js` | One More Bite controls, scene and animated tray |
| `heist.js`, `endless.js`, `ranks.js` | Heist logic, ranked waves and optional score posting |
| `arena.js`, `city.js`, `atlas.js`, `sprint.js` | Chef duels, city progression, map and chase |
| `journal.js`, `rewards.js`, `festival.js`, `crew.js` | Saves, achievements, seasonal rewards and sidekicks |

## Optional Endless leaderboard

Only Endless supports online scores. Deploy the client and server from the same build. The build derives `dist/server/replay.mjs` from the exact browser rules. The server replays submitted gestures with a server-issued seed and retains the best verified run per signed-in player.

1. Apply `server/migrations/0001_endless.sql` once to an empty D1 database.
2. Route `/api/ranks` on the game origin to `dist/server/worker.mjs` with its sibling modules. Bind the database as `DB`. Serve the static client on the other game paths.
3. Connect a trusted session provider for ranked submissions. The example Worker accepts an optional service binding named `AUTH`. Its private `GET /viewer` endpoint receives the session cookie and returns a JSON object with a stable, opaque string `playerId` for a verified session. For anonymous sessions, return 401. The service binding handles the example address internally.
4. Supply the sign-in flow at `/signin-with-chatgpt` or change the sign-in link in `game/ranks.js` to match your provider. Rebuild after editing it.

If your host already validates sessions, call the exported `ranks(request, db, viewerId)` adapter with the trusted user ID or `null`. Without a verified player, the board is read-only. Public rows contain game nicknames, scores, waves and a flag identifying the viewer's row. A deployment needs its own database and authentication configuration.

## Trailer and artwork

The [trailer](https://trash-panda-6-one-more-bite.glitteringperiwinkle67.chatgpt.site/promo/trailer) replays the game’s own inputs and scoring rules. Its layout was recreated on Canvas with touch indicators and an original soundtrack. The full video, player, cover and animated previews live in `promo/`. Serve the repository root to preview `/promo/trailer.html` and its relative links. Keep the trailer outside the game’s offline cache so a new player can start without fetching the video.
