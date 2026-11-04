# Checker verification plan · 29 October 2026

`scripts/verify-exam-checker.mjs` is an explicitly enabled native API check, not a routine test. It can make at most three grading requests to the configured provider through the app: one typed solution, one original synthetic pen-stroke PNG solution, and one completely blank PNG. A request may invoke extraction, marking and a correction; provider call counts are not observed directly. It creates one nonce-marked disposable student, changes no provider/billing configuration and never saves an exam or a real student's work.

The original two-mark paper solves `2x + 3 = 11`. Its two marking points are `2x = 8` and `x = 4`. The pen-stroke image is generated deterministically from original SVG paths and rendered as PNG; it is synthetic handwriting, not a real camera image or evidence that arbitrary handwriting is recognized accurately. The blank PNG contains no answer. These fixtures test a small algebra case, not full paper OCR, diagrams, handwriting styles, difficult scans, PDFs or official exam marking.

Before fixture creation the script verifies the exact expected Vercel deployment, target Supabase project and existing free checker allowance. Original profile, enrollment, credit and usage snapshots are hashed. Requests are recorded durably before sending and are never retried after uncertain transport. Successful grades must be provisional, total exactly two marks, include both evidence-backed criteria, debit exactly two credits and use one checker allowance. Blank work must return transcription review or an explicit HTTP 422 unreadable-evidence refusal with no invented marks or successful allowance and no credit debit. Provider outages and transport failures remain failed verification, rather than being counted as valid review responses.

Cleanup validates exact fixture identity, nonce, role and ownership before revoking its sessions and deleting its owned temporary records. Unexpected shared data or unresolved reservations retain the ledger for review. Original records are checked afterward; concurrent real edits are reported and never reversed.

Root must first review the checker source and deployment, then run in the main workspace:

```powershell
$env:FOCUSED_EXPECTED_DEPLOYMENT = 'dpl_EXACT_REVIEWED_ID'
$env:FOCUSED_RUN_CHECKER_AI_QA = 'yes'
node scripts/verify-exam-checker.mjs --run-app-ready https://focused-edu.vercel.app
```

For interrupted exact-fixture cleanup use `node scripts/verify-exam-checker.mjs --cleanup`; wait at least three minutes after an uncertain request before cleanup can release its reservation. Keep keys and fixture credentials out of chat. Reports and returned fixture-only grading responses are written under ignored `.codex-temp/`.

Offline fixture/approval checks use `node scripts/test-checker-fixtures.mjs`; they make no provider requests and create no cloud records. Actual native results must be recorded separately after root authorizes the run.
