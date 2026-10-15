# FocusED launch video

The export uses real FocusED product screens, deliberate close crops, large titles,
subtle camera movement and an original quiet electronic score. It is designed to
work with sound or muted. It contains no narrated speech, stock footage, cloned
voice, fabricated learner outcomes or paid media assets.

Brand: **FocusED**. End-card website: **https://focused-edu.vercel.app/**.

## Deliverables

Local generated outputs live in `dist/` and are excluded from source Git:

- `FocusED-launch-vertical-42s.mp4`: 1080 × 1920, 30 fps, H.264/AAC.
- `FocusED-launch-landscape-42s.mp4`: 1920 × 1080, 30 fps, H.264/AAC.
- `focused-original-score.wav`: original stereo music master.
- `contact-sheet-vertical.jpg` and `contact-sheet-landscape.jpg`: actual export frames.
- `render-report.json` and `verification.json`: export hashes and measured checks.

The exact URL stays on screen for the final seven-second scene. Original FocusED
practice is distinguished from publisher-hosted official paper links. No publisher
paper contents are copied into the video. The two authenticated screens use a
designated disposable demonstration account; no private documents or conversations
are displayed. The video does not advertise Android availability or offline study.

## Reproduce locally

Requires Python with Pillow, Node with Playwright, Microsoft Edge (or adapt the
capture channel to an installed Chromium), and FFmpeg with libx264/AAC support.
Fonts default to Windows Segoe UI, with a Linux DejaVu Sans fallback. Set
`FOCUSED_VIDEO_FONT` and `FOCUSED_VIDEO_FONT_BOLD` to use another installed typeface.
No remote image/video generation service is called and no API credits are used.

1. Set `FOCUSED_PLAYWRIGHT_RUNTIME` to the package.json of the runtime that provides
   Playwright, if it is not installed in the project.
2. Set `FOCUSED_VIDEO_DEMO_CREDENTIALS` to the local ignored JSON file containing
   the guarded disposable `student` demo credentials. Never add that file to Git.
3. Run `node marketing/video/scripts/capture.mjs`. Public screens require no login.
   The capture does not create classes, essays, marks, posts or exam records.
4. Run `python marketing/video/scripts/compose.py` to create cards and the original
   score. `scenes.json` records the complete 42-second timeline.
5. Set `FOCUSED_FFMPEG` to the local FFmpeg executable if it is not on PATH, then
   run `node marketing/video/scripts/render.mjs`.
6. Run `python marketing/video/scripts/verify.py`. Inspect both contact sheets and
   play the exports before publishing.

The music is synthesized directly from the included source code using simple sine
waves, an E-minor chord sequence and a short original pentatonic figure. It has no
external samples or imported recording. FocusED may reuse the generated score
with these promotional assets. Keep the source and render report with the masters.

Publish only through an authorized FocusED account. Suggested upload text and
current channel constraints are in `docs/launch/`. These files do not imply that
any external account or post has already been created.
