# Video

Omics-OS videos are made in Remotion. A video uses the same palette, type, radii and motion as the products, so a
frame of a video looks like a frame of the product. The visual base is light: a white canvas with Ink text and red for
the one thing that matters in a scene.

## Colours

Keep the values in one `brand/tokens.ts` in the video project and take every colour from it. The values come from
[`tokens/tokens.json`](../tokens/tokens.json); copy them when `DESIGN.md` changes.

| Token in the video | Value | Name in `DESIGN.md` |
|---|---|---|
| `bg` | `#FFFFFF` | White, the canvas |
| `fg` | `#121212` | Ink, text |
| `primary` | `#CC2C18` | Brand red |
| `primaryDark` | `#B32615` | red-600, pressed state and small red text |
| `muted` | `#F2F2F2` | Mist, quiet surfaces and chips |
| `border` | `#E0E0E0` | Line, hairlines and card borders |
| `mutedText` | `#636363` | Grey, secondary text and captions |
| `frameDark` | `#0B0B0B` | Night, the dark device frame |

Product footage inside the dark frame uses the dark set: Surface `#151515`, Raised `#1F1F1F`, Border `#2E2E2E`, Muted
`#A6A6A6`, Text `#F5F5F5`, and `#EE6853` for red text. Charts and data in a video follow [figures.md](figures.md).

No blue, slate or blue-grey anywhere, including the device frame and screen-recording backgrounds. Run
`node scripts/check-palette.mjs` on the video project's `src/` before a render.

## Type

- Manrope for everything a viewer reads. JetBrains Mono only for what the viewer types or installs: code, commands,
  package names, paths, identifiers, versions. Load both from the files in
  [`assets/fonts/`](../assets/fonts/) with `@remotion/fonts` and `staticFile`, never from a web font service.
- Headings weight 550, labels 500, body 400. Labels are sentence case with normal tracking: no letter-spaced or
  all-caps captions.
- On-screen text is never smaller than 28px in a 1920 × 1080 frame.

## Shapes

Use the radii from `DESIGN.md`: 6px for code and panels, 8px for buttons and chips, 10px for cards, 12px for dialogs,
16px for chat bubbles. No pills, glows, gradients or glass.

## Motion

Remotion counts in frames. At 30 frames per second:

| Use | Duration | Frames at 30 fps | Easing |
|---|---|---|---|
| Press | 150ms | 5 | `Easing.bezier(0.23, 1, 0.32, 1)` |
| Icon swap, chevron | 200ms | 6 | `Easing.bezier(0.2, 0, 0, 1)` |
| Collapse and expand | 200ms | 6 | `Easing.bezier(0.32, 0.72, 0, 1)` |
| Fold | 300ms | 9 | `Easing.out(Easing.ease)` |
| Rise: 8px and fade | 600ms | 18 | `Easing.ease` |
| Code lines appearing | 400ms, 30ms stagger | 12, 1 apart | `Easing.ease` |

A scene changes one thing at a time. Hold a finished state long enough to read it: at least 2 seconds for a line of
text. Never more than three flashes in any one second.

## Content

- Show the real product running, recorded from a real session, never a mock-up. Captions and on-screen text follow
  [voice.md](voice.md).
- Every spoken line has a caption.
- The logo follows [logo.md](logo.md): red on white, white on the dark frame.
