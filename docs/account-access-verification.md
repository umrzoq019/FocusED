# Original account access — 15 October 2026

The reported original administrator was checked against the six-member preservation baseline. Its original profile ID, native Supabase Auth ID, email association, administrator role and permission settings are intact. The account is enabled and its native email is confirmed.

Using the credential supplied privately by the owner, native Supabase sign-in and the production username and email login endpoints all succeeded. The protected administrator configuration endpoint returned HTTP 200. A separate clean Edge browser completed the real username form, reached `/admin`, loaded “Manage your learning platform” and retained administrator access after a page refresh, with zero JavaScript runtime errors. Only the test sessions were revoked; the account password and permissions were not changed. The originally reported failure could not be reproduced against this production deployment; this is verification, not evidence of a password reset or a proven cause of that earlier failure.

All six original profiles retain their matching native Auth identity and email mapping. Other members’ passwords were not guessed, reset or migrated. Their successful password sign-in cannot be inferred merely from a valid identity mapping.

A separate concrete defect was corrected: the username/email lookup over-escaped PostgreSQL `ILIKE` patterns. Usernames containing underscores could fail exact lookup. The shared lookup now escapes underscore, percent and backslash once, retains case-insensitive matching and treats all identifier characters literally. Eight focused checks cover exact matching, case, trimming, email addresses and wildcard substitution. Generic failed-credential responses and existing rate limits remain in place.

No credential, access token or private provider key is recorded in this audit. Legacy accounts continue to use the existing password-recovery flow or authorized administrator account controls; authentication never falls back to old plaintext passwords.
