# Lantern Leap design notes

- The existing repository was on main. Its agent.md identified itself as AGENTS.md, so I used that name and recorded the repository there.
- Keep the new GitHub repository private until the owner chooses to publish. Use the owner's authenticated GitHub CLI and account-linked no-reply address.
- Draw at 480 × 270 with nearest-neighbor scaling. Simulate at 120 Hz and limit catch-up after stalls to 100 ms.
- Use short oscillator sweeps for feedback. Omit optional music to keep the jump and landing cues clear.
- The initial prototype used an alpine setting, lava creatures and a scarfed runner. Four ear shapes, five palettes and two forehead markings give 40 mirrored looks. Retries exclude the previous combination.
- Allow taps to clear every hazard. Use stronger gravity after release, a 100 ms jump buffer, and a 320 ms retry delay. The minimum spawn interval of 1.1 seconds leaves recovery time after a full jump even at 300 pixels per second.
- Track whole points with BigInt and a small distance remainder. Only the display abbreviates records over 14 digits. Save on collision and retain the record in memory when storage fails.
- Keep tap anywhere on the canvas for jumping, with a separate touch button for ducking. Use a hand-coded pixel alphabet for the game and system monospace for control hints.

## Originality review

- Replace the first runner with a living lantern. Four handles, five glazes and two base patterns preserve 40 distinct looks. Keep the 12 × 13 grid, movement, hitbox and blink timing. The floating glass beads are decorative.

## Hosting preparation

- Serve the repository root directly with relative imports, an empty `.nojekyll` and an inline SVG lantern. The SVG namespace is an identifier and causes no network request.
- Add the game canvas to keyboard navigation and show focus. Retain gesture-triggered Web Audio. The browser under autoplay restrictions created no audio context on load or focus. After switching tabs, the first key or tap started the run and unlocked audio.
- Tested a temporary static copy at `/endless-runner/` in a desktop browser and touch emulation at 390 × 844 and 844 × 390. All 11 modules loaded under the prefix. Start, jump, duck, mute, collision and retry passed without console errors or failed requests.

## Portfolio embedding

- Use `?embed=1` for a canvas-only layout. Fit the 480 × 270 game inside the available width and height without cropping. Keep touch jumps across the entire canvas and offer a standalone link for the footer controls.
- Focus the canvas on the first jump or start input. Loading the frame leaves the portfolio in control of focus and creates no audio context.
- Pause on tab visibility changes and when the canvas goes offscreen. Also check CSS visibility for the same-origin portfolio because hiding a frame can leave its layout unchanged. Clear held input and discard elapsed hidden time on resume.
- Tested the README iframe under a local project path with a scrollable parent, including a real tab switch and portrait and landscape touch emulation. The game clock stayed fixed during the tab switch. There were no console errors.
