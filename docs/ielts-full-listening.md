# Full IELTS Listening practice

`/mock-exams/listening-full` provides an original four-part paper with forty
questions and a complete 29 minute, 39.278 second recording. Its questions cover
note completion, multiple choice, plan labelling, table/summary completion and
sentence completion. The independent answer/evidence review is recorded in
[`ielts-listening-editorial-review.md`](ielts-listening-editorial-review.md).

## Runner behaviour

- Exam mode starts only after the complete recording metadata is verified and
  browser playback succeeds. Normal-speed playback has no pause, seek or replay
  controls. Interrupting playback, changing speed or refreshing while it plays
  invalidates the once-only attempt and retains responses for study or restart.
- The original wall-clock deadline is the verified recording duration plus two
  minutes. Buffering does not extend this deadline. Reaching the recording end
  begins the remaining checking allocation; the clock submits at its original
  deadline. A recovered checking phase keeps that deadline.
- Study mode exposes normal audio controls, part shortcuts, transcripts, accepted
  answers and literal evidence. Results are raw marks out of forty; this paper is
  not calibrated and makes no IELTS-band prediction.
- Responses, flags and private part notes use account-scoped session storage for
  at most 24 hours. They do not write account results or synchronize devices.
  Changed question banks invalidate old drafts. A restart asks before clearing.
- Four-part navigation, per-question status, adjustable text size, focus view,
  optional fullscreen and an accessible text description of the plan are included.

## Audio provenance

The MP3 and original scripts are already complete; development does not require
regenerating audio. Original text was synthesized locally with Piper
`en_GB-cori-medium` and `en_GB-alba-medium`, with 255 seconds of instructed reading
and checking pauses inside the recording. Full model, dataset and license
attribution is distributed at
[`public/audio/ielts-listening-full/credits.txt`](../public/audio/ielts-listening-full/credits.txt).

The manifest tracks all 88 spoken segments, source-text hashes, timings and voice
assignments. It records 4,708 spoken words. The final MP3 is mono, 22,050 Hz,
64 kbps, 14,234,478 bytes, and 1,779.278367 seconds long.

SHA-256:
`4d57d4d7c42f7433d05489176817bd9ae45df25b623b2fc7b3113643fdfc5e85`

## Verification

Run `node scripts/test-full-listening.mjs` for ten deterministic tests covering
the forty keys and literal evidence, MP3/source manifest integrity, metadata and
deadline enforcement, interruption and refresh behaviour, invalid drafts, and
study review. All ten pass. The final MP3 also passes a complete decode with
`ffmpeg -v error -i public/audio/ielts-listening-full/full-practice-1.mp3 -f null -`.

Browser release checks should cover study answer entry across all four parts,
raw-score review and transcripts, short exam playback followed by deliberate
interruption, restart and draft recovery, the mobile layout and keyboard
navigation. Advancing a test clock can verify deadline transitions; it does not
substitute for listening to the recording or constitute an exam attempt.
