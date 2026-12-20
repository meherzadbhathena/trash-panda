<p align="center">
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site"><img src="./promo/cover.webp" width="100%" alt="Play Trash Panda 2. Bandit makes off with a burger while Nia, Ruby and Sunny glare at him."></a>
</p>

<h1 align="center">Six chefs. One hungry raccoon. 30 seconds.</h1>

<p align="center">
  <strong><a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site">Play now</a> · <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site/#map">Pick a chef</a> · <a href="./promo/chef-heists.mp4">Gameplay video (29 seconds)</a></strong>
</p>

Sunny’s back is turned. The watermelon is an easy $30, but the pineapple cooler on the far side is worth $210. You’re reaching past the tacos when she starts to turn. **How long can you hold your nerve?**

<p align="center">
  <a href="./promo/chef-heists.mp4"><img src="./promo/sneak-peek.webp" width="100%" alt="Six animated heists. Bandit reaches for a snack, steals it as each chef starts to turn, then whistles innocently. Open the full gameplay video."></a>
  <br>
  <a href="./promo/chef-heists.mp4">Full gameplay video · MP4 · 6.6 MB</a> &nbsp;·&nbsp; <a href="./promo/all-six-heists.webp">See all six game screens</a>
</p>

**Hold** to reach farther. **Release** on yellow to steal. **Freeze** on red. Play with a thumb, a mouse or the space bar.

Time that first steal in the pink zone and Sunny’s $210 cooler pays **$840**. Land three perfect steals to trigger five seconds of **Fever**. Keep holding and sweep the table.

## Who’s guarding dinner?

<p align="center">
  <a href="https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site/#map"><img src="./promo/meet-the-chefs.webp" width="88%" alt="Pick a chef on the heist map. Ruby at the barbecue, Sunny at the beach, Gia tossing pizza dough, Nia aboard the yacht, Rei serving dessert and Vesper at the casino."></a>
</p>

| Chef | Heist | What to watch for |
| --- | --- | --- |
| **Ruby** | Backyard BBQ | Her long warning gives you time to reach the lobster. |
| **Sunny** | Beach Party | When the dog distracts her, squeeze in another steal. |
| **Gia** | Pizza Restaurant | She turns fast. Take the slice while you can. |
| **Nia** | Luxury Yacht | She fakes you out. Wait for green before reaching again. |
| **Rei** | Five-Star Restaurant | Her warning is short. Be ready to let go. |
| **Vesper** | Casino Buffet | Her timing changes every round. The loot pays **5×**. |

[Open the heist map](https://trash-panda-picnic-heist.glitteringperiwinkle67.chatgpt.site/#map) to play an unlocked venue or try a locked one in **Practice**. Only regular runs earn coins and unlocks.

Survive 30 seconds and you have a choice. **Cash out** or risk the whole haul in **Double or Nothing**. Steal at least three snacks and survive a faster second round to double your first haul and keep the extras.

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

<p align="center">No install needed. Your progress saves in this browser.</p>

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

The model tests cover timing, scoring, food rotation, and 500 simulated sessions. The interaction tests use simulated browser APIs for inputs, all six chefs and their 18 poses, venue switching, save data, and poster sharing.

### Project layout

| Path | Purpose |
| --- | --- |
| `index.html`, `game.css`, `v2.css` | Game screen and responsive layout |
| `game.js` | Controls, animation, menus, and round results |
| `heist.js` | Timing, locations, snacks, and scoring |
| `journal.js` | Local saves, daily jobs, and upgrades |
| `sfx.js`, `wanted.js` | Sound effects and shareable posters |
| `art/` | Character sprites, food, scenery, icons, and fonts |
| `promo/` | README art, animated preview, game screens and gameplay video |

The bundled Nunito font is distributed under the [SIL Open Font License](art/OFL.txt).

</details>
