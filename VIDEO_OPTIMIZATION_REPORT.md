# Jobsite footage and delivery

The original files are preserved at `kmw-before-site-rebuild` under assets/video. The mobile reference requested a name without the tracked space and (1) suffix. The rebuilt file uses the expected name and the historical filename is an alias. FFprobe found H.264 and no audio stream in both original files. The original desktop export had blurred sides around most vertical scenes.

| Version | Dimensions | Duration | FPS | Average video bitrate | File bytes |
| --- | --- | ---: | ---: | ---: | ---: |
| Original desktop | 1280 × 600 | 36.30 s | 30 | 1,134,006 | 5,155,911 |
| Original portrait | 720 × 1280 | 36.00 s | 30 | 1,311,607 | 5,915,957 |
| Desktop | 1280 × 600 | 19.25 s | 24 | 1,151,529 | 2,777,109 |
| Mobile | 540 × 960 | 19.25 s | 24 | 798,692 | 1,928,043 |

## Edit

Before and after contact sheets are in `reports/before` and `reports/after`. The trestle view at about 6 seconds offered a clear view over the beam to a welder and the water. Only its central scene is retained from the landscape export. Subsequent shots use the higher-resolution portrait footage. Source starts include the elevated plate weld around 27 s, night expansion joint work near 3 s, tall steel at 12 s, a close arc near 24 s, the work area with a ladder near 18 s and fabrication near 30 s. Each shot is 66 frames at 24 fps. The first 12 frames of the opening shot finish the timeline so the next frame continues at the start of the file. Hard cuts separate jobsites. No fabricated visuals, soundtrack or artificial sparks.

Desktop uses the full working height in a right-aligned frame with a navy field for the headline. Mobile uses the portrait composition, a dedicated crop of the trestle view and a crop to remove the dark band in the night shot. Both use modest contrast and saturation adjustments, libx264, yuv420p, no audio and fast-start MP4. Desktop is approximately 46% smaller and portrait 67% smaller. The original’s compression and focus still limit detail at very wide sizes.

`src/scripts/video.js` selects one source on entry. A responsive, high-priority poster loads first and stays visible if playback cannot start. The button toggles playback. Visibility, reduced-motion and connection save-data signals are respected where supported. The browser test verified source choice, single-variant requests, playback, pause, scroll-away, return and reduced-motion behavior in Chrome. Engine layout tests include WebKit. Actual iPhone low-power mode and cellular data-saving behavior remain device checks.

Previews are `public/assets/video/kings-hero-desktop.mp4` and `public/assets/video/kings-hero-mobile.mp4`. To recut, extract only assets/video from the rollback tag into a private directory, then run `node scripts/video.mjs <directory>` with the directory containing the extracted assets folder. Inspect rendered shots and rebuild.
