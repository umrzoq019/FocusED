# Cloud migration export

Project: `ibizdudgcrimzqmhzpui`. Initial export on 2026-10-09; updated on 2026-10-13.

These files are the 26 migrations already applied to the connected project, ordered by their actual cloud versions. They are forward changes against the existing FocusED base schema, not a complete empty-project bootstrap. Do not blindly rerun them on the connected project; compare migration history before using the Supabase CLI to replay or restore.

[`final_cloud_routines.sql`](../final_cloud_routines.sql) contains the 37 final cloud function definitions and their actual EXECUTE grants. Apply it after the ordered history when replaying into a restored base schema. It includes verified function corrections made during testing with direct SQL, which do not add an applied migration history entry.

The export excludes runtime account/content/credential data. No account seeding payloads, provider credentials, API keys, passwords, or Auth token data were present in the exported history. The original twenty-entry export was classified as schema/grant/maintenance statements. The six newer SQL batches also include non-sensitive private-bucket provisioning and initial display order for fifteen stable curriculum units. No member records or credentials are included. Function bodies necessarily contain the code that reads or changes records at runtime, but contain no exported record values.

Content seeding and native Auth account migration are separate server scripts. Existing course/university/member records, six original Auth mappings, email delivery configuration, provider settings, and Storage objects are not copied by this export. The private applicant_records bucket is provisioned in its migration; the earlier private attachments bucket was configured through a separate service operation. Both have a 10 MB limit.

Verified cloud state: 43 public tables with RLS; 37 current routines; no client-callable public SECURITY DEFINER function; private attachments, essays, papers and mark schemes; secret settings hidden from browser reads; staff-only raw assessment/rubric data; student-approved parent links; private flashcard ratings; classroom-scoped scheduled sessions. Private account broadcasts contain only profile/event IDs, and subsequent profile/directory reads use the native authenticated client.

Remaining advisor: leaked-password protection is disabled in project Auth settings. Configure it using the [Supabase password-security guidance](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). This requires account configuration; no credentials or project settings were exported.

| Applied version | Migration | Exported statements | Omitted statements |
| --- | --- | ---: | ---: |
| 20261008015001 | focused_native_auth_and_row_security | 90 | 0 |
| 20261008015625 | focused_learning_workflows_and_auth_handoff | 42 | 0 |
| 20261008015954 | focused_storage_ownership | 5 | 0 |
| 20261008020246 | focused_protected_grades_and_secrets | 14 | 0 |
| 20261008020714 | focused_private_workflow_functions_and_public_settings | 14 | 0 |
| 20261008022935 | focused_server_feature_permissions_and_login_streak | 8 | 0 |
| 20261008023353 | focused_staff_assessments_saved_rubrics_and_realtime | 10 | 0 |
| 20261008023539 | focused_authoritative_course_limits_and_progress | 6 | 0 |
| 20261008083735 | secure_settings_paper_storage_and_course_progress | 24 | 0 |
| 20261008090811 | private_audience_scoped_attachments | 18 | 0 |
| 20261008090907 | community_post_metadata_and_attachment_author_binding | 9 | 0 |
| 20261008091829 | student_approved_parent_progress_consent | 19 | 0 |
| 20261008092421 | native_account_profile_realtime | 1 | 0 |
| 20261008092509 | platform_native_rls_realtime | 1 | 0 |
| 20261008092714 | private_profile_change_notifications | 4 | 0 |
| 20261008133853 | private_group_deletion_preserves_audience | 4 | 0 |
| 20261009042401 | registered_student_classroom_enrollment | 6 | 0 |
| 20261009042537 | private_learner_flashcard_progress | 8 | 0 |
| 20261009044456 | index_private_flashcard_progress_card | 1 | 0 |
| 20261012085202 | private_scheduled_classroom_sessions | 11 | 0 |
| 20261012153044 | approved_public_community_and_profile_tags | 1 SQL batch | 0 |
| 20261012153050 | private_applicant_workspace_and_verified_university_facts | 1 SQL batch | 0 |
| 20261012153252 | private_contact_inbox_and_atomic_submission | 1 SQL batch | 0 |
| 20261013062843 | public_workspace_read_and_approval_followup | 1 SQL batch | 0 |
| 20261013064841 | ordered_preparation_syllabuses | 1 SQL batch | 0 |
| 20261013070306 | learning_library_and_foreign_key_indexes | 1 SQL batch | 0 |

The `private_group_deletion_preserves_audience` migration changes the group/post foreign key from `ON DELETE SET NULL` to `ON DELETE CASCADE`. Explicitly deleting a community group removes its discussions and their comments; it can no longer detach private posts into the public feed. Classroom archiving keeps the mirrored group and its discussions in place.

The `private_scheduled_classroom_sessions` migration adds classroom-linked schedules and external meeting URLs. RLS limits reads to the classroom's enrolled students, its teacher and authorized administrators; only permitted staff can create, change or delete sessions. Session rows cascade when their classroom is deleted. Conferencing remains with the external provider; this table does not provision or host meetings.

QA cleanup: `node scripts/cleanup-qa-accounts.mjs --dry-run` verifies each tracked email/profile/Auth identity and reports owned record counts without writes. Running the same script without `--dry-run` removes only verified disposable accounts and their content/storage folders. It refuses untracked identities and QA groups containing another member's posts. Cascade-covered tables include consent links, notes, credits, enrollment, university journeys, mistake logs and study sessions. Preserve `.codex-temp/qa-accounts.json` until all browser and API checks are finished.

Final cleanup on 9 October 2026 removed the five disposable profiles/Auth accounts and their owned files. Independent before/after checks preserved all six original profile/Auth mappings and confirmed zero tracked QA identities and owned records across 21 inspected tables/relationships. The disposable credential file was removed; the remaining ignored cleanup manifest contains identity IDs only.

Validation performed during this change: cloud access/storage/course suite 64/64; parent consent 14/14; classroom permissions 9/9; private account realtime 6/6; transactional feature-disablement and zero-enrollment-limit checks passed with temporary settings restored after verification.

Registered classroom enrollment validates an active native Auth-linked student and the teacher's owned classroom, then creates roster and private community membership in one transaction. Invalid roles, placeholder identities, missing Auth accounts and unrelated group linkage are rejected; retries are idempotent. Native verification: `node scripts/verify-registered-class-enrollment.mjs` passed 15/15, including fixture cleanup.

The six latest entries were exported using their actual cloud versions. The API stores each as one SQL batch containing multiple statements. They include private applicant bucket provisioning and initial order values for fifteen stable SAT/IELTS units; no member records, credentials or stored objects are exported. See docs/ui-and-international-delivery.md for the new public groups, approval requests, profile tags, private admissions records and contact-inbox evidence.


