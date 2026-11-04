# Qualification workspaces, enrolled recall and private communities

This is the source handoff for the 22 October release. Root applied the reviewed
cloud migration through the official Supabase connector. Runtime deployment and
native browser/API verification remain separate release steps.

## Focus boundaries

`useWorkspaceFocus(actorId)` is the shared, versioned, account-scoped preference
for the sidebar, course catalog and recall library. Qualification routes select
their qualification. `/classes` and `/classroom/*` select Classrooms; university
routes select University preparation. Same-window changes, cross-tab storage
changes and blocked storage are handled. Switching accounts hides the prior
preference until the new account's preference has loaded.

SAT, IELTS, AS/A level, AP and IGCSE course lists use explicit native
`course_prep_subjects` relationships and subject exam types. Unknown/unlinked
courses are not guessed into a qualification. Administrators manage these links
in the existing course/deck connection controls. The deliberate **All learning**
option remains an aggregate; Classrooms and University preparation contain no
course/flashcard catalog. Their sidebar sections do not offer course links.
Qualification workspaces hide classroom/university links; the focus selector is
the way to switch workspaces. Shared community, notices and messaging remain
available.

The course page now loads native course/subject relationships (it previously
did not request them). Both enrolled and available course lists, their counts
and selected-course views are restricted to the chosen focus. An inline selector
provides a way to recover from a saved non-course focus or an incompatible deep
link without using browser Back.

The learner flashcard library has no administrator bypass: a course must appear
in that account's actual `user_courses` rows and the active qualification.
Personal cards remain separate. Native RLS already enforces course enrollment
for ordinary browser roles; privileged content management stays in Admin.
`usePrepUnit(unitId, { includeFlashcards })` also supports skipping the private
card query entirely for unenrolled lesson readers and cancels/hides prior
results when that entitlement changes. PreparationWorkspace integration is
owned by root.

## Community privacy

Reviewed SQL: `supabase/single_public_invite_communities.sql`. Root applied it
through the official migration workflow; the server assigned version
`20261021235416_single_public_invite_communities`. The exact SQL is retained in
`supabase/migrations/20261021235416_single_public_invite_communities.sql`. Root
verified that the legacy public-group count is now zero. Native private/code
checks and the runtime release are still pending at this handoff.

The oldest approved `community_spaces` record remains the sole public
discussion, with its existing ID, name, description, creator, memberships and
history preserved. If a fresh installation has no approved group, the migration
adds `focused-public-community`. A partial unique index permits only one public
flag. New approved group requests default to private.

All other groups are absent from guest and nonmember discovery and message
reads, including guessed-ID API requests. A service-only atomic join routine
validates the active account and its community access, then joins the public
community or a private group by its random 32-character invitation code.
Public joining is immediate; new group creation still uses administrator
approval. Existing members retain their private groups and history.

Native policies separately protect public and member reads. Browser SELECT is
limited to safe `community_spaces` columns, so neither guests nor members can
read `join_code` directly. The checked API returns codes only to community
administrators or that group's owners/moderators. Managers can replace codes;
existing memberships and history survive replacement. The public community
cannot be archived through the administration API.

Legacy classroom/discussion groups are preserved. Previously public legacy
groups become private; only `is_private` and an absent invitation password are
changed. Other fields, existing members and posts are retained. The legacy RLS
public-read bypass is removed, and blank-code joining no longer works. Owners
can copy the protected invitation code through the checked API and share it
alongside the existing invitation link. The normal classroom join-code flow is
unchanged. No group or original message is deleted by the migration.

The community UI supplies public joining, a private-code dialog, invitation
display/replacement and accurate privacy labels. The administration view labels
private groups and shows their invitations only behind its existing management
permission. Older-message pagination rejects late responses after account
changes; leaving a private group returns to the public conversation.

## Verification

Source checks completed:

- `node scripts/test-focus-navigation.mjs`: 10 passed. Includes actual course
  page/catalog rendering, administrator learner enrollment boundaries and the
  real shared-focus hook across routes, accounts, storage events and blocked
  storage.
- `node scripts/test-community.mjs`: 24 passed. Includes actual API handler
  checks for guest/nonmember privacy, private membership visibility, manager-only
  codes, actor binding, validation, rotation and public-community archive denial.
- `node scripts/test-prep-unit-loading.mjs`: 11 passed, including no private-card
  request before enrollment and cancellation on permission loss.
- `node scripts/test-messaging-flashcards.mjs`: 7 passed.
- `node scripts/test-data-performance.mjs`: 13 passed.
- Syntax review: 236 JavaScript modules and 40 stylesheets passed at the time
  of the check. Other concurrent content components may increase those counts.

Native/deployed verification remains root's release step:

```
node scripts/verify-community-invitations.mjs --run http://127.0.0.1:3000
node scripts/verify-community-invitations.mjs --run https://focused-edu.vercel.app dpl_ACTUAL
```

The verifier creates one exact nonce-owned Auth/profile identity, private group
and marker message. It checks guest and authenticated-nonmember RLS and API
discovery, direct private message reads, forbidden invitation-column SELECT,
service-only RPC permissions, wrong/correct codes, member versus manager
projections, replacement-code behavior, retained history and public joining.
All original tracked rows are hashed before/after; original data is never
restored or rewritten. The cleanup preflights exact ownership and unexpected
relationships, revokes the fixture's sessions, removes only owned test data and
retains a recovery ledger on interruption or any preservation failure:

```
node scripts/verify-community-invitations.mjs --cleanup
```

Run native fixtures sequentially. Genuine concurrent changes to original user
activity can make the strict preservation digest fail; investigate and report
them without overwriting the user's live activity.
