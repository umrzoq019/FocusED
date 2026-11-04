# Guarded native exam-creator verification

`scripts/verify-exam-creator.mjs` exercises the actual deployed generation endpoint, configured provider, native student authentication and database allowance accounting. It is an explicit release check, not part of `npm test`.

## Before running

- Root must declare the application ready and review the deployment ID. Do not run provider-backed QA concurrently with another fixture/browser check.
- Use one target for the real provider run, normally the final live deployment. Do not repeat the same two requests on local, staged and live merely to accumulate coverage.
- This creates one disposable student with a unique nonce. It does not sign in as, modify, or delete an existing user. The private ledger contains the disposable password and must remain ignored; never print it.
- The first three chapters are taken from the existing native Cambridge 9618 course mapping and ordered cloud outline. Their authored lessons must be available. No course material is changed.
- The configured free creator allowance must permit two requests. The verifier does not change provider keys/models, billing, credits of original users, plan settings or premium membership.

## Commands

Offline safety/syntax checks, with no fixture or provider requests:

```powershell
node --check scripts/verify-exam-creator.mjs
node scripts/verify-exam-creator.mjs
```

After the exact source is deployed and declared ready:

```powershell
$env:FOCUSED_EXPECTED_DEPLOYMENT = 'dpl_REVIEWED_DEPLOYMENT_ID'
node scripts/verify-exam-creator.mjs --run-app-ready https://focused-edu.vercel.app
```

The exact approved `https://edumark-…-focus-ed.vercel.app` staged origin can be used instead, also requiring its expected deployment ID. Deployment identity is checked before fixture creation and before each generation request. Protected staging can use an existing short-lived `VERCEL_OIDC_TOKEN`, loaded privately through the existing environment. The script supplies it only to the approved application origin and never prints/persists it. If protection refuses access, stop and use the established Vercel authentication workflow; do not disable protection or request a long-lived secret.

Local, when that is the deliberately selected single provider-backed target:

```powershell
node scripts/verify-exam-creator.mjs --run-app-ready http://127.0.0.1:3000
```

## Two-request bound and checks

The ledger records each attempt **before** sending it. Interrupted responses are never resent automatically. An existing ledger prevents another run.

1. Native course selection: three structured questions, the first three Cambridge 9618 chapters, **75 total marks**. Every question must have a valid selected chapter/lesson citation and exact supporting excerpt. Structured parts, answers, mark allocations and marking criteria must be complete and internally consistent.
2. Manual subject/topic selection: three structured questions on the same three explicitly named topics, **75 total marks**, without course IDs. The request does not say an ambiguous “first three chapters” without a course selection.

Both outputs must report a passed automated independent review and remain explicitly subject to teacher review. Each successful medium-difficulty response must produce exactly one successful creator-use row and debit exactly three AI credits once. An unsuccessful response must not leave a successful/reserved slot or change the actor’s credit row. No assessment is saved or assigned.

The limit is **two application generation requests**, not necessarily two model calls: the production endpoint can generate, independently review and perform one bounded correction. Provider invocation count is not directly observed and the report says so. Structural/citation checks and an automated reviewer are not a human guarantee of perfect subject alignment; root must inspect the generated papers and the browser’s actual setup/output flow.

## Cleanup and evidence

Results and generated paper artifacts are written under ignored `.codex-temp/exam-creator-production-*` (or `staged` / `local`). The report does not print access tokens, passwords or provider secrets. Original profiles are compared using hashes of the entire stored rows; existing enrolment, credit and usage records are also checked. A concurrent legitimate change is reported for review, never reversed.

Cleanup first verifies the exact student/Auth identity and nonce, original-account non-overlap, absence of unexpected relationships/owned records, and ownership of at most two creator-use rows. It then disables only the fixture, revokes its sessions globally, removes its precise usage/credit/profile/Auth/link records and verifies their absence. The ledger is removed only after original-record preservation is confirmed.

After interruption:

```powershell
node scripts/verify-exam-creator.mjs --cleanup
```

A still-reserved request younger than three minutes may be in flight, so cleanup refuses and retains the ledger. Wait until three minutes after that request began, then run **cleanup only**, never another generation attempt. Older exact fixture reservations can be cancelled using the existing service-only completion RPC before deletion. Unexpected identity/data changes retain the ledger for manual review; cleanup never deletes broadly.

## Agent handoff status

`node --check` and help/usage execution passed. The agent did **not** execute `--run-app-ready`, create a fixture, mutate database records or call the provider. Root owns the single live run after deployment and the actual browser verification.
