# Actual video verification — 15 October 2026

Both finished MP4s were decoded from beginning to end without decoder errors.
Each has exactly **1,260 frames**, **42.00 seconds**, **30 fps**, H.264 High video
with yuv420p pixels, and AAC stereo sound at 48,000 Hz. The MP4 `moov` atom precedes
`mdat`, so a web player can begin without first downloading the complete file.

| Master | Dimensions | Exact bytes | SHA-256 |
| --- | --- | ---: | --- |
| `FocusED-launch-vertical-42s.mp4` | 1080 × 1920 | 2,634,585 | `b7b66c255e971d8ed33948d5686ad6c1ab2a2d2ef1e9e7c80f8b02ea818ab203` |
| `FocusED-launch-landscape-42s.mp4` | 1920 × 1080 | 2,515,412 | `eb12713d0a72767b8076498e2c4ba10775fd2c6ce912f6b0b92e39b1ee1ad8e5` |

Both soundtracks measure **−19.0 LUFS integrated** and **−6.3 dBFS true peak**.
There is no digital clipping. Silence detection at −50 dB for spans of at least
0.25 seconds found **no silent intervals**. The sound is the included original
synthesized score; the current masters contain no speech or imported samples.

Contact sheets were extracted from the actual encoded masters at 2, 8, 13, 17.5,
21.5, 25.5, 29.5, 33 and 38.5 seconds. Both contact sheets and both full-resolution
end-card posters were visually inspected. The images show the actual lesson,
worked example, guest self-check, publisher-link labels, paper builder and loaded
admissions roadmap. No loading placeholder, secret, email, private document,
conversation, real learner result or testimonial appears in the final crops.

The final seven-second composition displays the exact brand **FocusED** and URL
**https://focused-edu.vercel.app/**. The poster selected for the owned launch page
is `dist/poster-landscape.jpg`, extracted from the held end card at 38.5 seconds.
The equivalent portrait poster is `dist/poster-vertical.jpg`.

Machine-readable measurements are in ignored `dist/verification.json` and export
hashes in `dist/render-report.json`. `scripts/verify.py` reproduces the full decode,
contact sheets, posters, fast-start and audio checks. `--audio-only` rechecks sound
against the SHA-256 of an already fully verified export. All source scripts passed
their JavaScript/Python syntax checks. No paid service or API credits were used.

These checks establish the exported files and the inspected frames; they do not
claim a public post, a particular social-media reach or review on every device.
