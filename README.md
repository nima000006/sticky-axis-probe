# Sticky Axis Probe

A small React / TypeScript fixture for measuring a sticky header and pinned logical-start column separately in a nested table scroller. No network calls, accounts, or actual records. Open the standalone HTML in a browser to try it offline.

1. Choose inner overflow and table direction, then choose **Run probe**.
2. Compare requested movement (outer Y 160 CSS px, inner X 180 CSS px) to actual movement.
3. Inspect the header's signed distance from the outer top and the pinned column's signed distance from the inner logical start. Reset with the button or scroll the keyboard-focusable regions by hand.

Negative offsets mean the edge moved past its reference. Alignment without movement is not evidence that an edge stayed pinned. The horizontal scroll offset is reported as a magnitude. `overflow: hidden` may still permit scripted scrolling, while `clip` does not. These results belong to the fixture and selected browser, not a feature-detection API or a general compatibility claim.

## Build and test

```bash
npm ci
npm run dev         # interactive source
npm run build       # TypeScript and Vite
npm run preview     # generates single-file sticky-axis-probe.html
npx playwright install chromium firefox
npm test
```

The test opens the standalone file with network disabled at 320 CSS px. It checks overflow, inner/outer movement, LTR/RTL pinned edge, clipped inner movement, and keyboard reset with focus retained. Verified in desktop Chromium 158.0.8127.0 and Firefox 162.0: both measured header −76 px and column 0 px in auto after actual outer 160 px and inner 180 px motion; clip measured header 0 px and inner movement 0 px. No Safari, physical mobile, or assistive technology validation.
