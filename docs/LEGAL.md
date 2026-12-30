# Bug Hop originality and release review

Reviewed again on 27 December 2026. This is a good-faith source and visual review. It cannot establish legal clearance or rule out similarities to works outside the repository. It provides no legal advice.

## Source map after the 30 December 2026 update

The review below records the earlier file names and counts. The player
and obstacles now share `src/actors.js`. Sound and particles share
`src/feedback.js`. Browser input lives in `src/main.js`. The artwork and
sound routines are unchanged. The page now identifies the game and its
author in metadata, structured data and a portfolio link. These URLs
cause no external requests during load or play.

## File inventory

The release scan covered all 27 files outside Git's internal directory. The entry page, 12 JavaScript modules, five Node test files, seven Markdown files and MIT license are UTF-8 text. The hosting marker `.nojekyll` is empty. No images, sprite sheets, audio files, fonts, archives or other binary assets were found.

## Runtime references

Checked the HTML links, scripts, CSS and all application modules. The only script entry is `./src/main.js`. Its import graph stays in `src`. The favicon is an inline data URI. There are no remote scripts, styles, fonts, media, URL imports, CDNs, analytics or outbound API calls. The only URL in the game source is the SVG namespace in the inline favicon. It is not a resource request. Documentation links are separate from the game. The comparison to another branded runner was removed from the project brief.

## Lettering

The in-game title, prompts and scores use the project's 5 × 7 glyph table in `src/ui.js`, introduced in `2f0044a`. Each row is a five-bit mask. The renderer draws rectangles, outlines and a gradient. No imported font, extraction tool or evidence of copied commercial or game lettering was found. The new title uses the existing alphabet. The comma and plus sign were drawn as new row masks. Simple pixel letters can coincide across designs. The HTML controls request the browser's generic monospace family and distribute no font.

## Artwork

The original runner could combine a yellow body, pointed ears and red cheeks. The new design in `src/art.js` and `src/player.js` replaces the animal silhouette with a walking lantern. It has a handle, luminous windows and a flared base. Two loose glass beads replace the scarf. No variant has animal ears, red cheeks or a yellow body. Reviewed all 40 variants together in the browser.

Reviewed both lava blocks and the winged hazard in `src/art.js` and `src/obstacles.js`. Their silhouettes, eyes and wing motion are built from short grids and rectangles. The sky, clouds, peaks, trees, trail and stars in `src/world.js` use geometry, gradients and seeded variation. The new firefly uses a hand-drawn wing grid, a pale center and overlapping translucent rectangles. No identifiable franchise artwork or external source art was apparent in these elements.

## Name

The [Bug Hop name check](DECISIONS.md#bug-hop-name-check) found an existing puzzle game with the same title. This review does not establish exclusive rights or trademark availability. Before commercial use, check the [USPTO trademark database](https://www.uspto.gov/trademarks/search) and relevant app stores for similar titles.

## Sound

Reviewed the event triggers and every sound in `src/audio.js`. Jump, landing and collision use pitch sweeps. A milestone plays two short tones. Collecting a firefly triggers a quiet rising sine sweep. All five effects use Web Audio oscillators and gain envelopes. There are no samples, recordings, backing tracks or music loops. Review of the oscillator frequencies, timing and event triggers found no recognizable song melody.

## License and dependencies

**Third-party code** — none found. The application uses browser APIs, and tests use built-in Node modules. There are no bundled libraries or external asset packs.

The [MIT License](../LICENSE) uses the 2026 review year and the configured Git name, KhushalVardhanNeeli. See the [standard MIT text](https://opensource.org/license/mit). Retain the copyright and permission notices when redistributing copies or substantial portions of the software.

## Pre-publish history scan

On 26 December 2026, the full history through `1afdabe` contained 23 commits and 78 distinct file blobs. The checkout was complete. The only remote branch was `main`, with no tags. The review covered all reachable revisions, including deleted or superseded contents, paths, commit messages, authors and committers.

- Searched for provider token formats, API keys, credentials in URLs, private key headers, long token-like strings, email addresses, phone numbers, IP addresses and machine-local file paths.
- No apparent secrets, personal contact addresses or private filesystem paths were found. The single Git identity exposes the owner's GitHub username and account-linked no-reply email in commit metadata. The license also identifies the owner.
- Reviewed flagged matches. They included the repository name, Git attribution instructions, the scenery generator's numeric constant and the loopback address in the local play instructions.

Publishing the repository exposes earlier revisions, including the previous character design, as well as the current files. A pattern scan can miss sensitive information. Review any later changes before switching visibility.

The follow-up scan through `328758e` included all seven hosting steps (26 commits and 82 file blobs in total). The additional matches were documentation URLs, the project identifier and descriptions of the scan itself. No new sensitive data was identified.
