# Sky Hop

A tiny scarfed creature runs through an alpine forest. Jump past two sizes of lava blocks and leap over low flyers or duck beneath them. The sky fades through sunset and night as you travel. Each retry gives you a new look.

## Play locally

From the project directory, run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/) in a modern browser. Stop the server with Ctrl+C. Any static server that serves JavaScript modules works. No build or package installation is needed.

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Start or retry | Space or ↑ | Tap or click the game |
| Jump | Space or ↑ | Tap or click the game |
| Jump higher | Hold the jump key | Hold the press |
| Duck | Hold ↓ | Hold Duck on touch screens |
| Toggle audio | M | Select the sound button |

Every obstacle can be jumped. Try a short tap just before a block, or press earlier and hold for a longer arc. Rotate a phone to landscape for a larger view.

## Scoring

Every ten world pixels earn one point. Sparks mark each hundred. Speed climbs from 160 toward 300 pixels per second. After a collision, wait about a third of a second and press again. Your best completed distance stays in this browser when local storage is available.

## How it works

The game uses native JavaScript modules, a 480 × 270 Canvas and a fixed 120 Hz simulation. Pixel grids, mirrored character halves, bitmap lettering and cached scenery strips supply the artwork. Web Audio oscillators generate the four sound cues. The game makes no requests to external services.

## Tests

With a recent Node.js version (tested on Node 24), run `node --test` from this directory. The suite covers all three screens, character symmetry, jump clearance, ducking, restart, large scores and an hour of simulated play.
