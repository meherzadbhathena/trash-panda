# Trash Panda 2

<p align="center">
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site"><img src="./art/logo.webp" width="39%" align="middle" alt="Play Trash Panda 2"></a>
  &nbsp;&nbsp;
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site"><img src="./art/mascot.webp" width="31%" align="middle" alt="Bandit pops out of a trash can with a stolen cheeseburger"></a>
</p>

<p align="center"><strong><a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site">Play Trash Panda 2</a></strong></p>

Steal a snack, dodge the chef, and decide whether to risk your haul in a second heist. Play on a touchscreen or with a mouse or keyboard.

## Heist locations

<p align="center">
  <img src="./art/yard.webp" width="32%" alt="Backyard BBQ under string lights" title="Backyard BBQ">
  <img src="./art/level1.webp" width="32%" alt="Beach Party at sunset" title="Beach Party">
  <img src="./art/level2.webp" width="32%" alt="Pizza Restaurant with a glowing brick oven" title="Pizza Restaurant">
  <br>
  <img src="./art/level3.webp" width="32%" alt="Luxury Yacht overlooking the marina" title="Luxury Yacht">
  <img src="./art/level4.webp" width="32%" alt="Five-Star Restaurant lit by chandeliers" title="Five-Star Restaurant">
  <img src="./art/level5.webp" width="32%" alt="Casino Buffet beneath neon lights" title="Casino Buffet">
</p>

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
