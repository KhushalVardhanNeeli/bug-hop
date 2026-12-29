# Bug Hop

[**Play online**](https://khushalvardhanneeli.github.io/bug-hop/)

A little glass lantern runs through an alpine forest in this game inspired by classic endless runners. Hold a jump to catch a firefly over a lava block, or slip under a low flyer for a close pass. Chain bonuses to light up the trail as dusk fades into night. Each retry gives your lantern a new look.

## Play locally

Run `python -m http.server 8000 --bind 127.0.0.1` from this folder and open [localhost](http://127.0.0.1:8000/).

| Action | Keyboard | Touch |
| --- | --- | --- |
| Start, jump or retry | Space or ↑ | Tap |
| Jump higher | Hold the key | Hold the screen |
| Duck | Hold ↓ | Swipe down or hold Duck |
| Pause or resume | P | Tap the pause or play icon |
| Toggle sound | M | Tap Sound on the full page |

A firefly adds 10 points and a close pass adds 5. Pick up another bonus within 3.5 seconds to double it. Keep the streak going for triple points. The little lantern post marks your best distance.

## How the portfolio opens the game

This repository serves [the full game](https://khushalvardhanneeli.github.io/bug-hop/) from `index.html`. The [portfolio](https://khushalvardhanneeli.github.io/) is a separate site on the same domain. Its Games section loads the canvas in an iframe only when you choose Play.

```html
<iframe title="Bug Hop" src="https://khushalvardhanneeli.github.io/bug-hop/?embed=1"
  style="width:100%;aspect-ratio:16/9;border:0"></iframe>
```

The embedded view hides the footer. Swipe down to duck. P pauses the game and Escape closes the portfolio dialog. On the full page, Escape pauses or resumes play.

## Development

Built with Codex using JavaScript, Canvas and Web Audio. The game draws its artwork and generates its sounds in code. Run `node --test` with Node 24 to check gameplay, input, storage and hosting.

See the [portfolio notes](docs/PORTFOLIO.md), [publishing guide](docs/DEPLOY.md), [MIT License](LICENSE) and [originality review](docs/LEGAL.md).
