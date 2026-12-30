# Bug Hop performance

## Phase 5 measurements

The original comparison covers `819a4b4` through `1af2e2f`. The first two
one-minute samples are the timing reference. Warm heap growth from minute
one to five fell from 16,976 to 15,672 bytes. Run timing checks in isolation.
The overlapping control described below distorted the later samples.

## Before edits · 819a4b4

Windows, headless Chrome 159.0.8154.113 via Python Playwright, local subpath,
1440 × 900, gzip level 6, fresh contexts. No external game requests.
Navigation plus Resource Timing transferSize totals **20,828 B in 14 requests**
(includes Chrome's 300 B per response allowance). CDP 4× slowdown,
150 ms latency, 200,000 B/s down, 95,000 up. End of first title rAF
from navigation 1000.8 / 1033.9 / 998.6 ms. Earlier canvas restore probes
(993.7 / 972.3 / 1021.5 / 986.8) exclude the overlay and are not used.

Seed 123, Space to start, hold and buffer around 0.39 s before hazards.
After 1.5 s warmup, consecutive one-minute samples of rAF timestamps,
nearest-rank percentiles. PerformanceObserver longtask threshold 50 ms.
CDP forced collection only at sample boundaries. Used JS heap in bytes.

| Minute | CPU | median ms | p95 ms | >50 ms | heap |
|---|---|---:|---:|---:|---:|
| start | native | | | | 1821192 |
| 1 | native | 16.7 | 16.9 | 0 | 2058336 |
| 2 | 4× | 16.7 | 16.8 | 0 | 2066340 |
| 3 | native | 16.7 | 16.9 | 0 | 2068968 |
| 4 | native | 16.7 | 16.9 | 0 | 2082384 |
| 5 | native | 16.7 | 16.9 | 0 | 2075312 |

No observed long tasks during play. Exact longest below threshold unverified.
Five iframe opens with sound and removals after one warmup, post-GC
2,000,504 → 2,052,976 B. One host document, six nodes, 26 listeners throughout.
A separate instrumented 4× probe counted 119889 / 119805 fillRects and
362 / 362 gradients over 181 frames each (650.5 / 674.1 ms in callbacks).
That instrumentation also produced startup long tasks of 54 / 56 ms.

Standalone and iframe console at 390 × 844, blocked storage, touch enabled:
Chrome 159 and Firefox 159 silent. Firefox early-layout warning did not
reproduce in Playwright. Native phones and previous major versions unverified.

WebKit 27.2 baseline also silent using the existing Playwright cache.

## Experiment log

1. Flatten discovery in index.html and reduce transfer by placing palette
   in world.js and fixed clock/session helpers in game.js. Update main.js
   and test imports. Target fewer requests and faster full first frame.

   Keep. 14 → 12 requests, 20828 → 20061 B. Old 990.8 / 966.4 ms,
   new 633.7 / 652.2 / 646.8. Seven targeted tests pass.

2. Cache sprites in art.js and sky and halo gradients in world.js and
   player.js. Use opaque canvas in main.js, skip invisible stars and tint,
   replace glyph callbacks in ui.js. Target fewer rectangles, gradients
   and less callback time. Existing mountains, forest and trail already cached.

   Keep. 88214 / 88215 rectangles, 49 / 48 gradients, 507.7 / 540.3 ms
   over 181 frames. Both p95 16.8 ms, max 17.1 ms. 19964 B, title
   647.5 / 636.9 ms. One instrumented load logged 374 ms while other
   probes overlapped. No long tasks on either isolated title load.
   Two earlier probe errors were duplicate wrapper names and a lost
   first-frame signal in the harness. Both corrected before counting.

3. Pool blocks including their pickups, popup and motes (game, obstacles,
   particles). Compare unique identities over seeded play. Preserve random
   draws even if effects are culled. Check trace, startup and callback cost.

   Keep. Unique motes 6941 → 31, blocks 203 → 2, popup 82 → 1.
   Eight targeted tests pass. 19879 B, title 651.4 / 640.5 ms.
   Callback totals 407.5 / 453.6 ms, p95 16.8 / 16.9, max 17.2.
   A 360 ms instrumented startup outlier recurred outside play.

4. audio.js and main.js. Suspend on pause, close on teardown, cap voices
   and disconnect ended nodes. Measure context states and peak oscillators.

   Keep. Two 24-note bursts produced 24 → 8 oscillators each. Pause /
   resume / simulated pagehide went from running throughout to suspended /
   running / closed. 20039 B, 648.9 / 649.7 ms.

5. main.js, input.js, particles.js, world.js. Cancel callbacks on hide and
   pause, release observers and handlers on teardown. Replace early style
   polling with post-load observation. Shed distant trees and half the
   drawn particles after sustained slow frames. Target zero paused frames
   and fewer draws at 30 Hz. Keep existing 100 ms catch-up cap.

   Keep. Two simulated 34 ms runs, frame 70, old 12 scenery blits,
   new 5 (also skips offscreen copies). Each pause 18 → 0 callbacks
   in 300 ms. Six tests pass. 20347 B, 633.3 / 637.1 ms.

6. input.js and main.js. Replace the 110 ms wait with immediate pointer
   buffering. A prompt down-swipe from the ground claims that touch,
   cancelling its jump. Check press, cancellation and duck on touch.

   Keep. CDP touches sampled after 22 ms gave old y 0 / 0, new
   9.7 / 15.8. Both then ducked at y 0. Initial slow probe with
   uncached import missed the 110 ms window on both builds. 20250 B,
   653.6 / 631.7 ms. Swipe can show initial upward motion and sound.

7. index.html and main.js. Fit safe viewport, remove touch highlights and
   zoom gestures, theme color, first measurement in rAF after load and
   ResizeObserver thereafter. Target full width at 390 portrait and
   unchanged 16:9 after rotation, no early style reads in Firefox.

   Keep. Firefox twice reported 374.4 → 390 px portrait, 551.1 px
   landscape and 1382.4 px desktop. Embedded width 390 / 693.3 / 1440.
   Instrumented pre-load getComputedStyle calls in iframe 1 → 0 on both
   runs. No early-layout warning. Synthetic host alone logged quirks
   mode on both, corrected its missing doctype. 20631 B, 639.1 / 645.6 ms.

## Browser coverage and fallbacks

- HTML modulepreload is a hint. ES imports still load on their own.
  The page uses no third-party resources. The inline SVG favicon is data.
- Opaque 2D context falls back to standard 2D. Tile canvases use ordinary
  HTMLCanvasElement, with smoothing disabled on the display.
- CSS uses 100vh before 100dvh, standard padding when safe-area values
  are zero, and default CSS fit before the resize callback. WebKit-specific
  highlight and selection rules supplement standard touch-action and
  user-select. Unsupported theme metadata has no effect on gameplay.
- ResizeObserver falls back to window resize. IntersectionObserver adds
  offscreen detection to visibilitychange. Same-origin frames also observe
  ancestor attributes via MutationObserver. Cross-origin hosts cannot expose
  computed styles. CSS visibility changes made solely through stylesheet
  rules without a mutation or intersection event remain unverified.
- Pointer Events with capture, keyboard input, abortable event listeners,
  MutationObserver, requestAnimationFrame, matchMedia, BigInt and ES modules
  are part of the target browser floor. No legacy polyfills. Missing Web
  Audio leaves silent play. Storage failures keep the run in memory.
- Use node --test on Node 24. The golden replay hashes every simulation
  step and spawn, including the shared effects RNG. 30 of 30 tests passed.

## After · 1af2e2f game code

Same throttling, compression and seed. 12 requests and 20631 B, all
local. End of first title callback 639.1 / 645.6 / 642.6 ms. Median
1000.8 → 642.6 ms. These three title loads had no observed long tasks.
A separate 20 s per-version CDP trace of play (devtools.timeline,v8)
saw seven minor and one major GC before, four minor and zero major after.
Longest GC 1.192 → 0.975 ms. FireAnimationFrame p95 0.508 → 0.477 ms,
maximum 2.460 → 2.349 ms. This includes measurement callbacks.
Pooling removes repeated entity construction after demand peaks.
Exact score BigInts, strings, palette changes, Web Audio nodes and first-use
caches still allocate. Literal zero allocation was not achieved.

| Minute | CPU | median ms | p95 ms | >50 ms | heap |
|---|---|---:|---:|---:|---:|
| start | native | | | | 1842080 |
| 1 | native | 16.7 | 16.9 | 0 | 2136436 |
| 2 | 4× | 16.7 | 16.9 | 0 | 2127660 |
| 3 | native | 16.7 | 17.7 | 2 | 2140252 |
| 4 | native | 17.5 | 18.2 | 0 | 2135772 |
| 5 | native | 17.6 | 18.3 | 0 | 2152108 |

No reported long tasks during these windows. First two 60 s windows peaked
at 17.7 ms. During minute three an overlapping empty browser loop stalled
for 918.4 ms and the game for 904.9 ms. Later minutes are heap samples,
not isolated timing comparisons. Warm minute one to five grew 15672 B
versus 16976 B before. Cold to five grew 310028 B versus 254120 B.
The sampler retains timestamps, and V8 warms code and caches. These are
whole-page numbers. Zero cold heap growth is unverified.

### Iframe lifetime

With locator clicks and the mouse parked over a removed frame, Chrome
intermittently held another document after forced collections on both
versions. One new five-cycle sample ended at 3216592 B, another at
2250524 B with just the host. Heap snapshots found a retaining path
through Blink LocalFrame and EventHandler. Repeated with direct mouse
events, moving the pointer back over the host and clearing the CDP console.
17 opens and removals per build with sound, one document, seven nodes,
zero JS listeners after each. Old cycles 11–16 held 1042372 B, new
1051192 B, delta zero over five more closes. The first five after one
warmup grew 16372 B old and 16260 B new. No accumulating detached frames.

### Compatibility checks

Chrome 159, Firefox 159 and WebKit 27.2, each with reduced motion on
and off at 390×844, 844×390, 768×1024, 1024×768, 1440×900, 900×1440,
768×432, 1440×2560 and 390×220. All 54 standalone plus iframe pairs
passed with blocked storage, title paint, touch focus, pause, keyboard
ownership, parent scroll, letterboxing, CSS hide/restore, synthetic
visibilitychange and removal. No console errors or external requests.
Firefox emitted two early layout warnings at 1440×900 and 768×432
while Playwright waited for canvas visibility before the frame load.
A separate 20 opens per version per ordering (visibility-first vs
load-first) had no warnings in any group. Attribution remains uncertain.
Physical Android, iOS, Safari, branded Edge and previous majors unverified.

A targeted Firefox repeat waiting for frame load before locating the
canvas at both affected sizes and motion settings was silent. No claim
that unrelated hosts cannot force an early layout. Fixed-seed Chrome
title comparison at t=0 differed by at most one 8-bit level across
20272 channels from sky rasterization. No composition or copy changes.

### Timing repeat and limits

A later sequential control with no game measured 18.0 ms median, 18.5 ms
p95 and 106 ms maximum over 3600 intervals. The next isolated 60 s game
windows measured 17.6 / 18.3 / 19.1 ms native and 17.8 / 18.2 / 18.9 ms
at 4× (median / p95 / max). No long tasks during either minute. The
desktop 16.7 ms p95 target was missed even on the empty page. The 4×
20 ms target passed both times. The 0.1 ms difference between initial
4× samples falls within the variation of the empty and game probes.

This repeat's cold title was 1110 ms with a 498 ms task. Follow-up
alternating old/new loads measured 971.2 / 1352.1 / 997.9 ms old and
979.2 / 637.8 / 666.6 ms new. Longest tasks during these loads were
403 ms old and 381 ms new, with another 53 ms new. Median improved
in each batch. Single-load latency and collector timing are not bounded.
All seven changes improved their targeted measures and were retained.
No implementation was reverted. The observed misses above remain open.

## Discovery and device audit · 30 December 2026

### Before edits · bcc0442

Windows, local `/bug-hop/`, same Phase 5 gzip and transfer allowances, CDP
slow 4G settings, 1440 × 900 fresh contexts, seed 123 and Space. The
Playwright probe wraps the first game frame through the last overlay draw.
It holds jump and buffers it 0.39 s before hazards. It samples rAF intervals
with a reusable typed array after 1.5 s, records long tasks through
PerformanceObserver and collects heap only at the boundaries. Shorter
tasks are unverified. Close cycles move the mouse to the host and clear
the CDP console before collecting.

The initial Chromium headless shell (159.0.8154.6) transferred 20,840 B
in 12 requests. Title 1646 / 864.7 / 878 ms, peak startup task 296 ms.
Native median / p95 16.7 / 16.7 ms, peak 16.8 ms. At 4× the unmodified
game measured 16.7 / 50 ms, peak 66.7 ms, 37 intervals over 50 ms and a
65 ms task. Heap 1,538,676 B cold, 1,794,780 at one minute and 1,815,368
at five. Closes 11–16 held 766,728 B, one document and no JS listeners.
Use the installed Chrome 159.0.8154.113 from Phase 5 for the paired run.
Do not mix its results with the shell.

### Plan and acceptance checks

1. Group related module requests and preload hints in `index.html`, `src/`
   and the affected imports. Target fewer requests and lower transfer to
   cover the new content. Compare cold titles and the seeded trace.
2. Use existing footer space in `index.html` for the byline and hints.
   Check metadata, request destinations and fixed-seed screenshots against
   the original. Preserve every canvas rectangle and the complete embed.
3. Check the DOM controls, end-of-run feedback and UI labels. Use the
   collision transition for one announcement and at most one pulse. Check
   focus, rotation, retry, a tie, blocked storage, mute and reduced motion.
4. Repeat the Chrome run, compare paired title loads and run the full
   browser matrix after changes. Keep the test harness out of production.

### Chrome reference

20,840 B in 12 requests. Complete title 824.9 / 761.5 / 686.7 ms,
median 761.5 ms. Largest startup long task 131 ms. No observed long tasks
during play. Cold heap 1,818,780 B. Used heap after each minute follows.

| Minute | CPU | Median ms | p95 ms | Peak ms | Over 50 ms | Heap B |
|---|---|---:|---:|---:|---:|---:|
| 1 | Native | 16.7 | 16.8 | 18.1 | 0 | 2,077,580 |
| 2 | 4× | 16.7 | 16.9 | 50.0 | 0 | 2,067,264 |
| 3 | Native | 16.7 | 16.9 | 17.2 | 0 | 2,078,144 |
| 4 | Native | 16.7 | 16.9 | 17.9 | 0 | 2,072,512 |
| 5 | Native | 16.7 | 16.8 | 17.2 | 0 | 2,097,216 |

Warm growth 19,636 B. Closes 1–5 went from 820,568 to 836,792 B.
Closes 11–16 stayed at 855,548 B with one document, eight nodes and
no JS listeners. Chrome 159, Firefox 159 and WebKit 27.2 at 390 × 844
with blocked storage were silent standalone and framed. Firefox needed
a test process outside the Windows sandbox.

Group player and obstacle functions in `actors.js`, browser listeners
in `main.js` and event-driven audio and particles in `feedback.js`.
Update the preload list and imports only for moved functions. Check
for byte-identical function bodies and leave the replay assertions fixed.

### Request grouping

Kept. Three alternating old/new title loads took 685 / 764.4 / 766.4 ms
and 652.9 / 763.5 / 674.7 ms. Transfer dropped to 19,242 B and 9 requests.
The moved actor, audio, particle and simulation bodies matched the original
source after imports. All 32 tests and the mid-run rotation check passed.
The only replay edit was the import path for the particle functions.

### Standalone copy

The first footer layout used 19,656 B. All 60 canvas crops matched, but
the text wrapped across the lower edge at 390 × 220. Reject that layout.
Let the footer use free side margins on short screens in `index.html`
and hide the redundant touch hint where the buttons would crowd it.
Check the credit, buttons and unchanged stage again.

The short-screen fix used 19,725 B in 9 requests. Three alternating
original / updated cold title timings were 774.9 / 717.3 / 688.6 ms and
675.9 / 824.6 / 653.5 ms respectively. One updated startup task reached
170 ms. The second layout passed all 60 crop comparisons with no footer
overflow at 390 × 220. Check the same set after the control changes.

### Control checks and fallbacks

The Sound target was 42 px tall and is now 44 px. Pause remained at
least 44 × 44 px. Chrome CDP safe-area overrides left the canvas
rectangles unchanged. Insets in top, right, bottom, left order were
47/0/34/0 at 390 × 844, 0/47/21/47 at 844 × 390, 24/0/20/0 at
768 × 1024 and all zero at 1440 × 900. The run continued across
rotations. Keyboard focus was visible in both views. A real collision
in each view saved 67 points and 677 pixels and Enter restarted the run.

A DOM observer saw one nonempty update per collision over six runs
including ties. One 25 ms vibration call was recorded. Mute and reduced
motion each suppressed it, and throwing or missing APIs allowed retry.
Unsupported vibration is silent. The status region supplements the
visible score and uses ordinary clipped HTML. The existing focus style
uses `:focus-visible` on the target browser floor. No new resources.

Fixed-seed Chrome at a frozen first frame, touch and mouse, standalone
and embedded, produced 60 matching canvas rectangles and pixel crops.
The 30 full embed screenshots matched. Sizes were the nine Phase 5
pairs plus 320 × 568, 667 × 375, 1366 × 768, 1024 × 576, 500 × 320
and 360 × 800. Only the surrounding standalone page gained visible
copy. Physical haptics and actual screen reader speech remain unverified.

### Final browser checks

Chrome 159.0.8154.113, Firefox 159 and WebKit 27.2 each passed all
18 combinations of the nine Phase 5 sizes and the two motion settings,
both standalone and inside an iframe. There were no console errors,
warnings or outside requests. Checks covered blocked storage, focus,
parent scroll, Escape ownership, pause, CSS hiding, visibility changes,
announcement count, pulse suppression, retry and frame removal.

The first Firefox pass timed out on Enter after the harness hid and
restored the iframe. Inspecting focus and key delivery showed focus in
the host and no key event in the game. The repeat tapped inside again
when necessary. All 18 Firefox pairs then passed with the same game
code. Physical phones, branded Safari, Edge and previous majors remain
unverified.

### Rejected credit wrapper · 5fcc710

9 requests, 20,102 B. Five alternating cold loads shifted the median
from 753.2 to 721.5 ms. Largest startup task 195 → 128 ms. Native and
4× median / p95 stayed 16.7 / 16.8 and 16.7 / 16.9 ms. Peaks 17.6 and
49.9 ms. No play long tasks or frames above 50 ms. Heap after warmup
and each minute was 1,887,924 / 2,145,768 / 2,134,380 / 2,145,616 /
2,139,144 / 2,163,928 B. Closes 11–16 stayed at 857,348 B.

Despite smaller growth, the initial playing heap increased. Three fresh
sessions per build confirmed medians of 1,823,468 / 1,886,296 B. Heap
snapshots showed more browser function templates. In isolated HTML
probes, removing the schema or the link did not resolve this. Changing
the heading's containing div to a section measured 1,809,324 / 1,810,572 /
1,813,332 / 1,810,572 B after starting play, versus 1,880,788 /
1,883,788 B with the div. The browser's internal reason is unverified.

Replace just that wrapper in `index.html`. Target the initial playing
heap. Repeat the comparison with the same text, 60 screenshots and
the browser matrix. No adjustment to gameplay or drawing.

### Section and release measurements

The semantic section keeps all copy and the previous layout. All 34
Node tests passed. All 60 screenshot comparisons and the 54 browser
pairs passed again, with no browser warnings or errors. Three fresh
playing-heap checks with each version gave medians of 1,820,464 B
original and 1,818,904 B revised.

Chrome, 20,840 → **20,106 B**, 12 → **9 requests**. Three title loads
687.7 / 767.3 / 665.1 ms, median 687.7 ms versus 761.5 ms initially.
Five further alternating pairs measured 763.5 / 1031.7 / 931.4 / 724.4 /
794.6 ms original and 730.2 / 793 / 753.2 / 717.6 / 690.8 ms revised.
Paired medians 794.6 → 730.2 ms, longest startup task 220 → 91 ms.

| Minute | CPU | Median ms | p95 ms | Peak ms | Over 50 ms | Heap B |
|---|---|---:|---:|---:|---:|---:|
| Start | Native | | | | | 1,814,408 |
| 1 | Native | 16.7 | 16.9 | 17.6 | 0 | 2,075,400 |
| 2 | 4× | 16.7 | 49.8 | 166.6 | 79 | 2,075,864 |
| 3 | Native | 16.7 | 16.9 | 17.8 | 0 | 2,084,872 |
| 4 | Native | 16.7 | 16.9 | 17.6 | 0 | 2,091,240 |
| 5 | Native | 16.7 | 16.9 | 17.6 | 0 | 2,101,472 |

Longest play task 90 ms at 4×. This run missed both p95 targets and
the 50 ms ceiling. Warm heap growth 26,072 B versus 19,636 B initially.
Closes 1–5 grew 16,224 B in each build. Closes 11–16 stayed at 857,348 B
with one host document, eight nodes and zero listeners. The first pair
of five-minute measurements alone could not establish equal performance.

### Back-to-back repeat

Repeat in the same Chrome process, original first. Both native minutes
were 16.7 / 16.9 ms median / p95 with no intervals over 50 ms. Both
4× minutes stalled. Median 16.7 ms each, p95 50.0 → 49.8 ms, 104 → 74
intervals above 50 ms. Long tasks fell from 112 to 74 and their total
duration from 6,676 to 4,603 ms. The single longest task increased
from 100 to 113 ms and peak interval from 100.2 to 116.9 ms.

| JS heap B | Start | Minute 1 | Minute 2 | Minute 3 | Minute 4 | Minute 5 |
|---|---:|---:|---:|---:|---:|---:|
| Original | 1,823,184 | 2,078,192 | 2,080,648 | 2,088,380 | 2,095,880 | 2,099,200 |
| Revised | 1,819,380 | 2,079,636 | 2,089,244 | 2,088,664 | 2,095,728 | 2,080,772 |

The revised fifth minute included a 20,190 ms rAF gap without a reported
long task during a connection interruption. Three intervals exceeded
50 ms and p95 reached 17.6 ms. Treat that minute as interrupted. Neither
flat heap during play nor an improvement in its growth is established.
No accumulation was observed in the warmed iframe test.

### Reverse-order timing check

Run the same two timed minutes outside the sandbox, revised build first.
Windows reported 18% battery and the browser was now delivering roughly
30 fps. Compare within this pair. Do not average it with the 60 Hz runs.

| Build | CPU | Median ms | p95 ms | Peak ms | Over 50 ms | Longest task ≥50 ms |
|---|---|---:|---:|---:|---:|---:|
| Original | Native | 33.3 | 33.6 | 34.1 | 0 | None |
| Revised | Native | 33.3 | 33.6 | 34.5 | 0 | None |
| Original | 4× | 33.3 | 33.5 | 66.7 | 3 | 66 ms |
| Revised | 4× | 33.3 | 33.5 | 66.6 | 1 | 61 ms |

Keep the section. The fresh heap increase did not recur. The page
transfers 734 fewer bytes and uses three fewer requests. Both matched
timing comparisons showed equal or lower p95 and fewer intervals over
50 ms in the first two minutes. The peak increase did not repeat.
There is no consistent measured slowdown across the pairs. The absolute
frame targets remain open on this machine. The interrupted heap sample
and variation between sessions preclude a guarantee on memory growth.
