# Local performance comparison

The baseline is the rebuilt production source at `5251ffa`. The compared pages used fresh Chrome sessions at 320, 390, 768, 1024 and 1440 pixels. Photo transfer totals include the rendered main-content photos when all lazy placements load. They exclude logos and video. KB figures are rounded decimal kilobytes.

| Page | Width | Photo transfer before | Photo transfer after | CLS before | CLS after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Blog index | 390 | 484 KB | 29 KB | 0 | 0.0001 |
| Blog index | 1440 | 496 KB | 83 KB | 0.0276 | 0.0003 |
| Project portfolio | 390 | 179 KB | 13 KB | 0 | 0.0029 |
| Project portfolio | 1440 | 232 KB | 38 KB | 0.0003 | 0.0003 |
| Steel Coupon Removal | 390 | 17 KB | 9 KB | 0.0151 | 0.0152 |
| Locks & Dams | 1440 | 54 KB | 34 KB | 0.0099 | 0.0103 |
| RTU Curb Welding | 1440 | 65 KB | 36 KB | 0.0003 | 0 |
| SAM.gov guide | 390 | 21 KB | 8 KB | 0.0001 | 0.0001 |

The blog index transferred 94% less photography at 390 pixels and 83% less at 1440 pixels. Home page main-content photo transfers matched the baseline. The client grid fit in all tested viewports with six, nine, 12 and 18 entries.

Lighthouse 13.9.1 ran on the home page. These are individual lab runs, and timing and scores can vary between runs.

| Viewport | Performance score before / after | LCP before / after | CLS before / after | Whole-page transfer before / after |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 100 / 100 | 419 / 420 ms | 0.0005 / 0.0005 | 3.27 / 3.60 MB |
| Mobile | 85 / 97 | 2,574 / 2,569 ms | 0 / 0.0001 | 2.50 / 2.49 MB |

Both runs scored 100 for accessibility, best practices and SEO. The desktop transfer increase includes the expanded client artwork. [Baseline browser measurements](before-metrics.json), [revised browser measurements](after-metrics.json), [desktop Lighthouse](lighthouse-after/desktop.json), [mobile Lighthouse](lighthouse-after/mobile.json).
