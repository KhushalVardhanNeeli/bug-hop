# Phase 5 measurements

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
