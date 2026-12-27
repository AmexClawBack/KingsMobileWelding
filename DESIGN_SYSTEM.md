# Design system

The supplied reference establishes the navy masthead, yellow action, left-aligned hero type, credential strip, full-bleed photography and featured trestle. The actual bridge and pile logo replaces the simplified mockup wordmark. The copy and map show US coverage from one Virginia headquarters.

| Element | Implementation |
| --- | --- |
| Color | #FFD60A yellow, #07121E navy, #0B1B2B ink, #405367 muted text, #EAF0F5 pale backgrounds and white. Use dark text on yellow. |
| Type | Locally hosted Teko Bold for condensed headings. Barlow Semi Condensed Medium and Bold for prose, navigation, buttons and labels. Latin WOFF2 and licenses ship in dist/assets. |
| Layout | 1440 px maximum inner width, fluid gutters, 42–82 px section spacing. The main split and grid collapse for narrow screens. |
| Actions | Square, high-contrast primary button with diagonal arrow. Secondary links use horizontal arrows. Keyboard focus uses blue and white outlines. |
| Photography | Genuine existing footage and existing project imagery. Keep the active connection and worker visible. Card photos are decorative when accompanied by their destination text. Keep meaningful images described and avoid implying that representative imagery is an awarded job. |
| Navigation | Details and summary share the primary markup at every width. A checkbox-driven small-screen menu remains usable with scripting disabled. Escape dismisses the current disclosure before the enclosing menu. |
| Motion | Restrained image zoom and arrow transitions. Reduced motion disables them and stops automatic video loading. |
| Breakpoints | Condensed masthead at 1100 px, menu at 960 px, portrait video and stacked layout through 700 px, compact typography below 380 px. The portrait media occupies the upper section to clear the headline. |

Styles are composed through `src/styles/global.css`. Use tokens.css for common values, navigation.css for shell and footer, home.css for homepage blocks, pages.css for content and forms, responsive.css for width and motion adjustments. Keep future styling outside content records. Use the browser artifacts in reports/after to review the effect of copy and media changes.
