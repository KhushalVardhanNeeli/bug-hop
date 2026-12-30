# Bug Hop

In Bug Hop, guide a glass lantern along a mountain trail from dusk to dawn. Catch fireflies and skim past hazards to build a bonus streak.

## How it was made

Codex built Bug Hop with vanilla JavaScript and HTML5 Canvas.\
Code draws every pixel, from the lantern’s glass beads to the mountains, and synthesizes each sound with Web Audio.

## Portfolio details

**Tags** — Game, Interactive, Pixel art, Canvas, JavaScript

- [Play online](https://khushalvardhanneeli.github.io/bug-hop/)
- [Canvas-only embed](https://khushalvardhanneeli.github.io/bug-hop/?embed=1)

Use the [README iframe](../README.md#embedding) in a responsive 16:9 container. Other proportions show the full game with centered letterboxing.

## Controls

Click or tap the canvas to start or retry and give it keyboard focus. With focus, Space or ↑ also starts a run. Enter also works for a retry. During play, tap, click, press Space or press ↑ to jump. Hold for a higher jump. Hold ↓ or swipe down to duck. M toggles sound. P or the on-screen pause icon pauses and resumes the run. Escape also toggles pause on the standalone page. In the embed, Escape is reserved for the portfolio. Keep the close handler on the same-origin frame document because keystrokes inside a frame do not bubble to its parent.

Press jump up to 100 ms before landing to spring back up. Hold a jump to catch a firefly for 10 points, or duck beneath a flyer for a 5-point close pass. Chain either within 3.5 seconds for double, then triple bonus points. Watch for the little lantern post at your previous best distance. Each run ends with your score, best, fireflies and near-misses.

Every obstacle can be jumped. The embed hides the footer, so include a standalone play link for touch players who want the Duck and Sound buttons.

## Palette

| Element | Hex | Use |
| --- | --- | --- |
| Sky | `#4996EF` | Top of the daytime gradient |
| Night sky | `#101638` | Top of the deep-night gradient |
| Lantern halo | `#FFF9AE` | Warm center of the light |
| Embers | `#FFAD4A` | Streak trail |
| Record post | `#FFCF63` | Gold highlight |
| Ground | `#302345` | Soil beneath the grass |
| Character | `#24D5C6` | Teal lantern glaze, one of five possible colors |
| Accent | `#FFE055` | Play arrow |
| Firefly and bonus text | `#CAFF52` | Lime glow and score pop-ups |
| Firefly core | `#FFFFD1` | Pale yellow light |
| Wing tips | `#EAFFFF` | Ice-blue highlights |
| Background | `#101328` | Letterbox and page background |
