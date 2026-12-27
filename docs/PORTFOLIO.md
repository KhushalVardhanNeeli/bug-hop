# Lantern Leap

Leap over lava, catch glowing fireflies and skim past low flyers as a little glass lantern races through an alpine sunset.

## How it was made

Codex built Lantern Leap with vanilla JavaScript and HTML5 Canvas.\
Code draws every pixel, from the lantern’s glass beads to the mountains, and synthesizes each sound with Web Audio.

## Portfolio details

**Tags** — Game, Interactive, Pixel art, Canvas, JavaScript

- [Play online](https://khushalvardhanneeli.github.io/endless-runner/)
- [Canvas-only embed](https://khushalvardhanneeli.github.io/endless-runner/?embed=1)

Use the [README iframe](../README.md#embedding) in a responsive 16:9 container. Other proportions show the full game with centered letterboxing.

## Controls

Click or tap the canvas to start or retry and give it keyboard focus. With focus, Space or ↑ also starts a run. During play, tap, click, press Space or press ↑ to jump. Hold for a higher jump. Hold ↓ or swipe down to duck. M toggles sound. P or the on-screen pause icon pauses and resumes the run. Escape also toggles pause on the standalone page. In the portfolio, Escape closes the overlay.

Fireflies are worth 10 points. A close pass earns 5. Catch a firefly by holding a jump over a block, or duck beneath a flyer for a close pass.

Every obstacle can be jumped. The embed hides the footer, so include a standalone play link for touch players who want the Duck and Sound buttons.

## Palette

| Element | Hex | Use |
| --- | --- | --- |
| Sky | `#4996EF` | Top of the daytime gradient |
| Ground | `#302345` | Soil beneath the grass |
| Character | `#24D5C6` | Teal lantern glaze, one of five possible colors |
| Accent | `#FFE055` | Play arrow |
| Firefly and bonus text | `#CAFF52` | Lime glow and score pop-ups |
| Firefly core | `#FFFFD1` | Pale yellow light |
| Wing tips | `#EAFFFF` | Ice-blue highlights |
| Background | `#101328` | Letterbox and page background |
