# GitHub development and content preservation

The repository is `umrzoq019/codex-FocusED`. Work on a feature branch, commit coherent checkpoints, fetch `origin`, then integrate current `origin/main` before publishing. Review conflict resolutions against both versions; a reader rewrite or content import must not be replaced by an older workspace copy.

The Verify FocusED workflow runs locked installation, application syntax, the complete behavior/content test chain and an optimized build on every branch push, pull request and manual dispatch. Superseded checks on the same branch or pull request cancel automatically. A source manifest artifact retains course identifiers and content fingerprints for 14 days; it contains no credentials or learner records. The workflow has read-only repository permissions and uses public placeholder configuration; it neither needs production secrets nor mutates the live database.

Push the branch and open a pull request using the included template. Record a tested preview and inspect its checks before releasing. Existing desktop and Android release workflows keep their own triggers and signing requirements; ordinary verification does not publish installers or merge changes.

Git stores authored course sources, code and migration history. Supabase is the source of live course edits, member records, authentication accounts and uploaded files. A code push alone does not back up or restore those records. Content imports must use stable IDs, preview expected rows, insert missing rows only, and report existing rows as preserved. Never rerun destructive legacy seeds to recover an apparently empty lesson.

When content looks incomplete, distinguish a failed read, a filtered/hidden section, a missing attachment URL, and an actually absent record. Check the native record and rendering path before applying an import. The current reader starts with the full authored lesson visible; guided parts remain available as an explicit reading mode.
