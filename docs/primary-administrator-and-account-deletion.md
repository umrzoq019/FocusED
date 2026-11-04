# Primary administrator and permanent account removal

The native database migrations were applied on 28 October 2026: `20261028031601_primary_admin_account_deletion`, `20261028032008_admin_deletion_auth_existence_check` and `20261028032332_admin_deletion_shared_file_preflight`. The application must also be deployed before these controls are available through the live admin page.

The requested existing identity was rechecked through the linked native profile and Auth user: username `venerable`, profile email and Auth email both `umrzoqprimqulov48@gmail.com`, active administrator. The migration finds that exact verified identity using a join; it does not generate another user, change credentials, rewrite roles or replace permission JSON.

## Administrator authority

- `users.is_primary_admin` is a native boolean, assigned by the reviewed migration. A partial unique index allows one primary administrator. An active-admin/sign-in-link check and a BEFORE trigger protect the primary from demotion, disablement, profile deletion, Auth unlink and flag reassignment.
- Only the primary administrator can create/promote administrators, change another administrator's email, set a new password, alter administrator permissions, disable access or permanently delete an administrator.
- Permitted secondary administrators can continue managing student, teacher and parent accounts. Existing administrators retain their current platform-content permissions. Existing passwords cannot be viewed; the account editor can set a new password using Supabase Auth.
- Primary authority is evaluated from native rows, never username/email conventions or user-editable JWT metadata. Native RLS authorization, community/premium RPC checks, server permissions, classroom controls and client permission fingerprints honor the primary flag without rewriting stored permission JSON.
- Browser balance mutations are removed: `user_credits` retains SELECT access but INSERT/UPDATE/DELETE occur through the checked server account API or existing service-only debit RPC. This closes a legacy direct-REST bypass for administrator balances.

## Two distinct administrator actions

`Disable access` remains in the account editor. It preserves the account and learning data and can be reversed by an authorized administrator.

`Delete account permanently` requires typing both **DELETE** and the account's current exact username. It is an irreversible action. It is unavailable for the acting administrator's own account and for the primary administrator. Disabled users can still be permanently removed.

The permanent-removal sequence is:

1. A service-only native RPC rechecks the acting administrator and target and locks the account. If that user owns shared teaching assets in course/preparation/mark-scheme buckets, it rejects deletion before any restriction or sign-in removal. These assets require a separately reviewed ownership-transfer process; deletion is unavailable for those accounts until they are transferred. Otherwise it records a resumable deletion request and restricts the profile immediately. A database trigger prevents profile edits/restoration while deletion is in progress.
2. Private uploads are inventoried from native Storage ownership and exact owner-folder identities, then removed through the Storage API in bounded batches.
3. A second fail-closed inventory check prevents sign-in removal if shared assets are found during a pending request. Storage metadata is never modified directly by SQL. A Storage API update was verified not to transfer ownership, so no automatic transfer is claimed.
4. Supabase Auth is banned and **hard-deleted**, rather than soft-deleted. A lost deletion response is accepted only after native absence is confirmed. The restricted profile and native RLS checks reject any previously issued access token while cleanup is pending.
5. The final native transaction verifies that Auth and private owned storage are absent, then deletes the original profile and private records. It removes admissions workspaces/documents, AI history, saved exams, assessment submissions, notes, courses/progress, credits, private direct-message threads, recycled private content, personal flashcards, memberships, premium orders/history and access links. Pending promotional reservations are released; already consumed promotion slots remain consumed.
6. Owned classrooms, course administration and legacy/private community management transfer to the acting administrator. Other learners, their submissions and their replies are preserved. The removed person's public/group payloads and author snapshots are replaced with neutral removed-content placeholders; legacy university-post education level, institution, post type and application status are cleared as well. Reply IDs remain valid. This is not a cascade that deletes classmates' classrooms.

A failed cross-service step reports the actual partial state. The account remains restricted. Repeating the exact permanent-delete action resumes the tracked request; it does not pretend a partial deletion succeeded or silently reactivate an account after its files were removed. The service-only deletion audit retains the request, profile and Auth identifiers, the acting administrator's profile ID, state and timestamps, not email, username, password or private payloads. These identifiers may remain linkable, especially for older profile IDs, so this is a retained audit record rather than a promise of zero residual identifying information.

## Verification and deployment

Offline checks run successfully during implementation:

- `node scripts/test-admin-account-access.mjs` — 28 checked route cases.
- `node scripts/test-admin-account-controls.mjs` — 14 provider/access-component cases.
- `node scripts/test-account-lifecycle.mjs` — 20 existing self-service/Auth lifecycle cases.
- `node scripts/test-admin-permanent-deletion.mjs` — 17 primary-authority/purge cases, including partial failures, retries, file batching and shared-file refusal.
- Classroom role/session/workspace and data-performance regression checks passed; application syntax check passed.

On 28 October 2026, `node scripts/verify-admin-permanent-deletion.mjs --run` passed against real Auth, Storage and SQL. The verifier proved that shared-file ownership blocks deletion before restriction while preserving the account, file bytes and classmate; after removing the disposable shared file, it verified hard Auth/profile deletion, private file/data cleanup, shared classroom/member/reply preservation and primary authority over a disposable administrator. All four nonce-owned identities and tracked fixtures were cleaned; all original profile records remained unchanged. It called no AI provider and sent no email.

The native verifier stores its ownership ledger privately in `.codex-temp/admin-permanent-deletion-ledger.json` and safe results in `.codex-temp/admin-permanent-deletion-results.json`. On interruption, run `node scripts/verify-admin-permanent-deletion.mjs --cleanup`; cleanup refuses unknown identities or records. It recovers a lost Auth-create response using the fixture's exact unique nonce email. Do not run another account-writing QA fixture concurrently. This data/service verification does not replace staged and live HTTP/UI deployment checks.

Supabase references checked: [native user deletion](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser), [user management and retained access tokens](https://supabase.com/docs/guides/auth/managing-user-data), [Storage ownership](https://supabase.com/docs/guides/storage/security/ownership), [Storage API versus metadata operations](https://supabase.com/docs/guides/storage/schema/design), [copy/move ownership](https://supabase.com/docs/guides/storage/management/copy-move-objects).
