<p align="center">
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site"><img src="./promo/cover.webp" alt="Play Trash Panda 2 now. Bandit makes a getaway with the chef's cheeseburger." width="100%"></a>
</p>

<h1 align="center">How much can you steal in 30 seconds?</h1>

<p align="center">
  <strong><a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site">Play Trash Panda 2 in your browser</a></strong><br>
  Hold to reach. Release to steal. Freeze when the chef looks.
</p>

The watermelon is worth $30. The pineapple cooler is worth $210. You’re halfway across the table when the chef starts to turn. **Do you let go or reach a little farther?**

<p align="center">
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site"><img src="./promo/perfect-steal.webp" width="100%" alt="Animated Beach Party heist. Bandit reaches past the watermelon and taco, grabs the pineapple cooler for $840, then whistles innocently."></a>
</p>

Release in the pink zone for a **perfect steal**. Land three and you get five seconds of **Fever**. Keep holding and clear the table.

Survive the round and you get one more choice. **Cash out** now, or risk your haul in **Double or Nothing**. Dodge a faster chef for 30 more seconds and steal at least three snacks to double your first haul and keep the extras.

## Where’s dinner?

Start at the Backyard BBQ or open **Map** to try any of the six locations in practice. The yacht chef fakes you out. At the Casino Buffet, the chef turns without a pattern and the snacks are worth **5×**.

<p align="center">
  <img src="./art/yard.webp" width="32%" alt="Backyard BBQ under string lights" title="Backyard BBQ">
  <img src="./art/level1.webp" width="32%" alt="Beach Party at sunset" title="Beach Party">
  <img src="./art/level2.webp" width="32%" alt="Pizza Restaurant with a glowing brick oven" title="Pizza Restaurant">
  <br>
  <img src="./art/level3.webp" width="32%" alt="Luxury Yacht overlooking the marina" title="Luxury Yacht">
  <img src="./art/level4.webp" width="32%" alt="Five-Star Restaurant lit by chandeliers" title="Five-Star Restaurant">
  <img src="./art/level5.webp" width="32%" alt="Casino Buffet beneath neon lights" title="Casino Buffet">
</p>

## Pick your accomplice

<table>
  <tr>
    <td align="center" width="33%"><img src="./art/panda0.webp" alt="Bandit eyeing the next plate" width="130"><br><strong>Bandit</strong><br>Knows the grill schedule.</td>
    <td align="center" width="33%"><img src="./art/r1-2.webp" alt="Cinnamon whistling innocently" width="130"><br><strong>Cinnamon</strong><br>Has a very convincing alibi.</td>
    <td align="center" width="33%"><img src="./art/r2-3.webp" alt="Frost grinning after a snack" width="130"><br><strong>Frost</strong><br>Already ate the evidence.</td>
  </tr>
</table>

Spend your haul on disguises and turn a cardboard fort into a treetop palace. Find all **25 snacks** for your food book, including the elusive **$1,000 golden burger**.

<p align="center">
  <img src="./art/den0.webp" width="44%" alt="Your first hideout, a cardboard fort">
  <img src="./art/loot24.webp" width="9%" alt="Golden burger">
  <img src="./art/den3.webp" width="44%" alt="Your fully upgraded treetop palace">
</p>

## Caught red-pawed

Even a failed heist gets you a souvenir. Share your wanted poster and challenge a friend to beat your haul.

<p align="center">
  <img src="./promo/wanted.webp" width="72%" alt="Captain Crumbs, wanted for grand theft lobster. Haul $1,680. Sentenced to 30 days without garbage.">
</p>

<h3 align="center"><a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site">Can you beat Captain Crumbs’ $1,680 and get away clean?</a></h3>

<p align="center">Play with a thumb, a mouse, or the space bar. Progress saves in this browser.</p>

---

<details>
<summary><strong>For developers · Run locally, test the game, and explore the code</strong></summary>

### Run locally

From the repository root, start a static server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The game uses plain HTML, CSS, and JavaScript. It needs no build step, external assets, or API keys.

### Tests

Use Node.js 22 or newer. The tests use the built-in Node.js test runner and require no dependency installation.

```sh
node --test tests/model-check.cjs tests/interaction.cjs
```

The model tests cover timing, scoring, food rotation, and 500 simulated sessions. The interaction tests use simulated browser APIs for inputs, menus, save data, and poster sharing.

### Project layout

| Path | Purpose |
| --- | --- |
| `index.html`, `game.css`, `v2.css` | Game screen and responsive layout |
| `game.js` | Controls, animation, menus, and round results |
| `heist.js` | Timing, locations, snacks, and scoring |
| `journal.js` | Local saves, daily jobs, and upgrades |
| `sfx.js`, `wanted.js` | Sound effects and shareable posters |
| `art/` | Character sprites, food, scenery, icons, and fonts |

The bundled Nunito font is distributed under the [SIL Open Font License](art/OFL.txt).

</details>
