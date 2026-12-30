# Split SAT Math bank sync

Split (`umrzoq019/Split-by-FocusED`) serves its own SAT Math bank from the shared Supabase project `ibizdudgcrimzqmhzpui` and ships a 230-question offline fallback. FocusED SAT Math modules 2–11 are the source of truth for the 220 original questions imported as `fed-*` rows in Split.

Two Split artifacts are generated from FocusED content and must stay in sync:

- `supabase/split_focused_sat_math_import.sql` — idempotent upsert of the 220 `fed-*` rows, plus deactivation of 25 exact-duplicate legacy rows (keeping the lowest id in each group). It is the SQL applied to live Supabase.
- `public/data/focused_sat_math_bank.json` — Split's offline fallback bank: the 10 legacy starter questions followed by the 220 generated `fed-*` rows, sorted by id.

## Source files in FocusED

- `scripts/build-split-sat-math.mjs` — validates FocusED modules 2–11 and generates the SQL and fallback rows. `--check` compares generated output with the Splits checkout byte for byte; `--live` compares it with live Supabase.
- `content/sat-math-split-skills.mjs` — FocusED question id → Split subtopic label. FocusED's modules do not carry Split's subtopic labels, so this is the explicit source of truth for `skill`. Add an entry for every new FocusED SAT Math question; the builder fails on a missing or stale entry.
- `scripts/test-split-sat-math-sync.mjs` — local tests for source validation, SQL generation, fallback merging, live-drift rules, and the sibling Split checkout when present.

Imported rows keep the `Medium` difficulty label because FocusED's modules do not assign difficulty; do not guess difficulty per question just to fill the tier filters.

## Commands

Run from the FocusED repository root:

```bash
node scripts/build-split-sat-math.mjs                         # preview: counts and subtopic mapping
node scripts/build-split-sat-math.mjs --apply                 # write ../split artifacts
node scripts/build-split-sat-math.mjs --apply --split-dir ../split
node scripts/build-split-sat-math.mjs --check                 # fail if committed Split files are stale
node scripts/build-split-sat-math.mjs --check --split-dir .split-sync
node scripts/build-split-sat-math.mjs --live                  # compare live Split rows (read-only)
```

For `--live`, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `SPLIT_SUPABASE_URL` / `SPLIT_SUPABASE_ANON_KEY`). It uses only the public browser key; no service-role key is needed and no writes are made.

`--live` verifies every expected row's domain, skill, difficulty, type, stem, choices, answer, explanation, tips and active flag; ignores CRLF-vs-LF newline differences in stems from the original SQL editor import; checks the 25 legacy duplicate ids remain inactive; rejects unexpected `fed-*` rows; and reports two active rows that share a normalized stem.

## When FocusED SAT Math changes

1. Edit the FocusED SAT Math module in `content/` (modules 2–11) and add or update its Split skill label in `content/sat-math-split-skills.mjs`.
2. Run the preview and review the row/subtopic counts.
3. Run `node scripts/build-split-sat-math.mjs --apply` to regenerate the two Split files.
4. If a new question exactly duplicates an active Split legacy row, add that legacy row id to `DEACTIVATED_DUPLICATES` in the builder (or deactivate it separately) so the import hides it instead of leaving two active copies.
5. Run the focused tests and `--check`, commit both repositories and push them. The Verify FocusED workflow checks out the public Split repository and runs `--check`; drift fails CI.
6. After the SQL is applied to Supabase (or after the existing SQL was already applied unchanged), run `--live` to confirm the live bank matches. Applying the SQL is a separate database step, not part of `--apply`; the SQL is idempotent and safe to rerun.

The current snapshot has 220 FocusED SAT Math questions (122 multiple-choice, 98 numeric), all active as `fed-*` rows, and 25 deactivated legacy duplicates. Split's remaining legacy questions and FocusED's Reading and Writing bank are outside this Math-only sync.
