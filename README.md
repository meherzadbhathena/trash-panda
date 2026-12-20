# Trash Panda 2

Steal a snack, dodge the chef, and decide whether to risk your haul in a second heist. Play on a touchscreen or with a mouse or keyboard.

[Play the live game](https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site)

## Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The game uses plain HTML, CSS, and JavaScript. It needs no build step, external assets, or API keys.

## Play

- Hold anywhere or hold **Space** to reach. Release when the plate you want lights up.
- Let go during the yellow warning for a combo. Time the pink zone for a perfect steal. Three perfect steals start five bonus seconds of Fever.
- Stay still on red. The chef ends your run if she catches you reaching.
- Survive 30 seconds and cash out, or risk your haul for double by surviving another round and collecting at least three more snacks.

Open **Map** to practice at locked locations. Practice runs skip rewards. Progress and preferences are stored in the current browser, separately for each site.

## Tests

Use Node.js 22 or newer. The tests use the built-in Node.js test runner and require no dependency installation.

```sh
node --test tests/model-check.cjs tests/interaction.cjs
```

The model tests cover timing, scoring, food rotation, and 500 simulated sessions. The interaction tests use simulated browser APIs for inputs, menus, save data, and poster sharing.

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html`, `game.css`, `v2.css` | Game screen and responsive layout |
| `game.js` | Controls, animation, menus, and round results |
| `heist.js` | Timing, locations, snacks, and scoring |
| `journal.js` | Local saves, daily jobs, and upgrades |
| `sfx.js`, `wanted.js` | Sound effects and shareable posters |
| `art/` | Character sprites, food, scenery, icons, and fonts |

The bundled Nunito font is distributed under the [SIL Open Font License](art/OFL.txt).
