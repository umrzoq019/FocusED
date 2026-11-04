# IELTS visual and listening practices — release scope

## Existing Academic Writing Task 1 data unit

`focused-international-v1-unit-ielts-academic-writing-task-one-data` receives two original workshops and six separate answered question sets. The existing Writing course receives the matching two ordered lessons; no course, subject or syllabus unit is added. The reports contain 179 and 162 words. The lessons teach overview selection, percentages versus percentage points, grouping, trend reversals, unsupported causes, four separate assessment criteria and selected Band 5–8 distinctions paraphrased from the public descriptors. The original models and paragraph revisions have no claimed examiner score.

The bar chart uses two distributions that each sum to 100%; the line chart uses four annual visit totals. Both render native SVG from bounded declarative data, with visible exact-value tables. They require no remote images, paid renderer, raw SVG/HTML or provider request. Invalid chart data remains readable code in the existing lesson reader. Existing bits, flow and logic diagrams remain supported.

Content import: `node scripts/seed-ielts-visuals.mjs` previews 6 questions, 2 preparation materials and 2 course lectures. `--check-cloud` validates exact existing parents and reports missing rows without writes. `--apply` inserts missing IDs only, preserves administrator content, refuses moved parents/children and verifies preserved rows after import. Production application is a separate root-controlled release step.

## Existing Academic Listening evidence unit

`focused-international-v1-unit-ielts-academic-listening-listening-evidence` receives three original short recordings with six questions each: corrected visitor-booking notes, a campus map with six accessible positions, and a research lecture testing evidence and limitations. These are 18 objective questions, not three complete IELTS tests. Native questions, explanations and three corresponding workshops/ordered lessons use the existing published schema.

The Listening lab offers Study replay, transcript and evidence feedback, or an explicitly started once-only practice at normal speed followed by a two-minute answer-check period. During a timed attempt it hides replay/seek controls and the transcript; answers are locked after submission/expiry. The deadline derives from a wall clock, so a background tab does not pause the check period. Audio errors interrupt the attempt and retain its answers; they do not produce a result. An account change unmounts and stops the previous actor's memory-only attempt. Reload does not resume a once-only recording.

Raw scores are out of six and are not converted into IELTS bands. This is a study environment, not a secure proctored exam. Official IELTS Listening contains four parts/40 questions. No 40-mock-per-skill target or full computer-delivered test parity is claimed.

The lab lazily fetches only the six published `prep_questions` IDs for the selected recording, through the existing public native RLS client with abort handling. Actual administrator changes to question wording/options/accepted answers/explanations are parsed; missing/malformed records fail closed rather than silently overriding edits with source answers. Administrators should retain the readable `Answer: ...` header (alternatives separated by `|`), a blank line and the explanation. Choice prompts retain A/B/C lines. Static original audio/map/transcript assets are versioned in source; changes to spoken content require a new matching recording and review.

Integration: lazy-load `app/components/IeltsListeningPractice.js`, then render `<IeltsListeningPractice actor={accountActor}/>` inside only the existing listening-evidence preparation unit. Do not mount it for all IELTS units or on every page. Audio is metadata-preloaded for only the selected recording; it does not download all recordings into shared application state.

Content import: `node scripts/seed-ielts-listening.mjs` previews 18 questions, 3 materials and 3 course lectures. `--check-cloud` is read-only; `--apply` is the matching additive, exact-parent guarded importer. No existing lesson/question is replaced. Questions retain their readable original practice view in the existing native bank/admin editor.

## Audio production and licensing

Audio scripts are original. The isolated local renderer is the official Piper `2023.11.14-2` Windows release (22,477,236-byte archive), engine MIT license. The `en_GB-cori-medium` model is 63,531,379 bytes, with the voice repository's MIT metadata and a voice-specific card documenting public-domain LibriVox data and training from scratch. No Windows SAPI output, paid voice API, provider key, billing activation or application runtime dependency was used. Narration is labelled synthetic in the product. Public provenance/license notices are at `/audio/ielts-listening/credits.txt`.

`scripts/render-ielts-listening.mjs` is optional offline authoring tooling. It uses only the previously isolated renderer/model and cached FFmpeg, generates mono 22.05 kHz/80 kbps MP3s, fully decodes each generated file and records exact audio/transcript SHA-256 values and durations in the public manifest. Renderer/model binaries and intermediate WAVs stay in ignored `.codex-temp`; only the bounded MP3 outputs/manifest/credits belong in the web release. Rendering is not performed by the app, installation or build.

## Verification commands and primary references

- `node scripts/test-ielts-visuals.mjs`
- `node scripts/test-lesson-diagrams.mjs`
- `node scripts/test-ielts-listening.mjs`
- Root-controlled production browser playback, native-bank access, answer review, expiry, responsive and account-isolation checks follow deployment.

Official format/criteria: [IELTS Academic Writing](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-writing), [public descriptors, May 2023](https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf), [Listening format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening).

Audio sources: [official Piper release](https://github.com/rhasspy/piper/releases/tag/2023.11.14-2), [engine license](https://github.com/rhasspy/piper/blob/2023.11.14-2/LICENSE.md), [voice repository metadata](https://huggingface.co/rhasspy/piper-voices/blob/main/README.md), [voice-specific model card](https://huggingface.co/rhasspy/piper-voices/blob/main/en/en_GB/cori/medium/MODEL_CARD).

Supabase skill/changelog checked 22 October 2026. The relevant upcoming TLS-cipher deprecation does not require changing this pinned modern Node/Supabase client. Current [insert semantics](https://supabase.com/docs/reference/javascript/insert) and existing guarded-import conventions inform the additive path; no schema, auth, RLS or provider configuration is modified.
