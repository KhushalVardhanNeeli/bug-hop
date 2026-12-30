# Bug Hop design notes

Name history — Sky Hop → Lantern Leap → Bug Hop.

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
- Tested a temporary static copy under the project subpath in a desktop browser and touch emulation at 390 × 844 and 844 × 390. All 11 modules loaded under the prefix. Start, jump, duck, mute, collision and retry passed without console errors or failed requests.

## Portfolio embedding

- Use `?embed=1` for a canvas-only layout. Fit the 480 × 270 game inside the available width and height without cropping. Keep touch jumps across the entire canvas and offer a standalone link for the footer controls.
- Focus the canvas on the first jump or start input. Loading the frame leaves the portfolio in control of focus and creates no audio context.
- Pause on tab visibility changes and when the canvas goes offscreen. Also check CSS visibility for the same-origin portfolio because hiding a frame can leave its layout unchanged. Clear held input and discard elapsed hidden time on resume.
- Tested the README iframe under a local project path with a scrollable parent, including a real tab switch and portrait and landscape touch emulation. The game clock stayed fixed during the tab switch. There were no console errors.

## Opening and bonuses

- Wait 1.7 seconds before spawning the first low block. It reaches the player after about 4.2 seconds. Cap the opening at the starting speed for five seconds and space the first low blocks 2.2 seconds apart.
- Put the first firefly over the second block and then one every four to seven obstacles. Its center sits 90 pixels above the trail, inside the lantern's reach during a full jump. Award 10 points for collecting it or 5 for clearing a hazard by at most five pixels. Limit each obstacle to one award.
- An early downward movement of 16 screen pixels selects a duck. A quick tap jumps on release. Holding for 110 ms starts a longer jump. The swipe lasts at least 550 ms so lifting a finger does not immediately stand the lantern up.
- Keep manual pause independent of visibility. Stop the clock and silence audio while paused. The host portfolio can still close its dialog with Escape.
- Remember mute with local storage. Honor reduced motion by disabling impact shake and milestone flashes, keeping bonus labels still and limiting particle bursts.

## Movement and progression

- Queue a jump for 100 ms (12 simulation steps), consuming it on contact even on the last step. A touch in the last 100 ms of descent queues immediately so the usual 110 ms swipe check cannot delay it. The floor is continuous. There are no platform edges or gaps where coyote time would apply.
- Anchor squash and stretch at the feet and round the change to whole pixels. Jump and landing kick up four small dust puffs. Reduced motion removes the deformation, dust, embers and post burst. It retains the steady light, bonus feedback and record sound.
- A firefly or close pass starts a 3.5-second window of active play. This covers the 2.2-second opening gap with room to spare. Each qualifying bonus renews the timer and pays x1, then x2, then x3 at most. A pause freezes the timer. Expiry restores x1 without changing earned points. Distance always pays one point per ten pixels.
- Show the multiplier only at x2 and x3. Raise the bonus sweep frequencies by 18% and 36% respectively. The extra glow reaches full strength in up to 250 ms and fades in up to two thirds of a second. Use larger bitmap labels for the streak and summary on touch displays.

### Sky cycle

Use the counting score so a large bonus rolls into view gradually. Ease each channel with smoothstep between these stops, then wrap at 1,200 points. Tint cached cloud, mountain and forest strips together. Keep the trail and hazards separate. Give hazards a warm rim at night and brighten the lantern halo and firefly sparks as darkness rises.

| Score | Phase | Zenith | Middle | Horizon | Scenery tint | Darkness |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Day | `#4996EF` | `#96E4FF` | `#FFF7BB` | None | 0% |
| 200 | Dusk | `#8056CD` | `#FF9389` | `#FFDA86` | `#FF805A` at 24% | 14% |
| 400 | Twilight | `#403783` | `#9966B9` | `#FFAB8E` | `#442474` at 40% | 62% |
| 600 | Deep night | `#101638` | `#353B82` | `#9374AE` | `#131547` at 62% | 100% |
| 800 | Predawn | `#38387F` | `#886ABA` | `#FFADC2` | `#442665` at 40% | 62% |
| 1,000 | Dawn | `#665FC3` | `#FFAB9C` | `#FFF2B9` | `#FFAB92` at 19% | 14% |

### Records and embedding

- Store a strictly higher completed score and its whole-pixel distance together as decimal strings in one local storage entry. Track distance independently of bonus points and the 48,000-pixel scenery wrap. Preserve older score-only saves until beaten. No distance can be inferred reliably for them. Blocked storage leaves the record in memory for retries.
- Fix the marker at the previous record distance when a run starts. Passing it alive triggers a single chime and burst. The marker has no collision box and awards no points. The end screen counts pickups and close passes once per obstacle regardless of multiplier.
- In standalone mode Escape toggles pause. With `?embed=1`, ignore Escape entirely, including when paused. Leave focus, default behavior and propagation alone. The same-origin portfolio listens inside the frame to close its overlay. No cross-window messages are needed. P and the on-screen button still toggle pause in both modes. Hidden frames stay silent and frozen.

## Phase 5 · phone fit and performance

Keep the 480 × 270 camera in both orientations. Portrait fills the safe width
and letterboxes vertically. A taller camera would add scenery without making
the hazards larger at that width. Neither the 422 px approach nor the clock
changes. In standalone mode snap to integer scale within 4% of fitting.
Embedded mode uses every available pixel inside the host.

A ground touch launches immediately. A downward move of 16 CSS px in the
first 110 ms converts that press to a duck on the next step. The first
jump frames and sound can precede the swipe. Airborne swipes never ground
the player early. Keep the final-descent jump buffer.

Reduce only drawn detail below roughly 45 fps over two seconds. Simulate
all particles so visual quality never changes the shared random sequence.
Keep scenery strips, cache sprites on first use and refresh the one-column
sky texture only when the displayed score changes. This bounds memory
without retaining 1200 score-dependent sky textures.

## Bug Hop name check

The owner authorised the final rename from Lantern Leap to Bug Hop and
from `endless-runner` to `bug-hop`. Release `82a6c39` passed 32 tests and
36 local browser configurations. Pages served `main` at the root. The old
`/endless-runner/` path returned 404 after the move.

On 29 December 2026 a search found [devGrainne’s Bug Hop](https://devgrainne.itch.io/bug-hop),
a puzzle game. The [developer’s announcement](https://www.reddit.com/r/playmygame/comments/1sk9ejs/)
also lists iOS and Android releases. The owner chose Bug Hop for this
runner. This search does not establish trademark availability.

Changing the Pages path keeps the same origin. Use `bug-hop.best` and
`bug-hop.muted` first. If either is missing, read its previous key once,
copy the value when storage permits and leave the original intact.

## Discovery and device audit

Use the existing 44 px footer below the standalone canvas. It already
reserves room for controls, even at 844 × 390 where only 11 px remain
above the game. Keep the heading and linked credit together and allow
more room in portrait if available. Keep all page copy outside the stage
and hidden with the footer in the portfolio. Preserve the canvas artwork,
480 × 270 camera, integer fitting and safe-area calculations.

The baseline already shows the best, waits 320 ms after impact, accepts
Space and draws a touch retry prompt. Rotation preserved the running clock.
The pause target measured at least 44 px, the sound target 42 px. The low
block has two short peaks, the taller one has horns and the flyer has wings
and a gap underneath. Their silhouettes work without colour.

On tall portrait screens the footer's credit sits in the free space
above the canvas. At short heights the footer can extend into the side
margins within the safe width. This accommodates the 390 × 220 check
without moving the camera. The linked author name opens the portfolio.
Metadata and the link do not load any external resource.

Use the existing save event to mark a strictly higher score, even if
storage is blocked. A tie keeps the old distance. Enter feeds the same
retry buffer as Space only at game over. Native button and link activation
takes priority. The result is written once on collision, then cleared on
the next run so repeated scores can be announced again. Request a single
25 ms pulse when sound is on and reduced motion is off. No substitute
effect is needed if the device declines.

Keep the pause target within the top edge of the stage by clamping its
centre to at least 22 px. At 390 px wide the original 44 px target
extended 4.45 px above the stage. The icon stays where it was drawn.
Use an inset focus ring so a full-width canvas shows keyboard focus.
