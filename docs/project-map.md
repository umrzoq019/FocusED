# FocusED project map

## Source and product assets

| Location | Purpose |
| --- | --- |
| `app/` | Next.js routes, components, contexts, server APIs and domain helpers |
| `content/` | Original teaching/practice content, curated university sources and reviewed updates |
| `public/` | Website assets, local fonts, install icons and offline fallback |
| `supabase/migrations/` | Versioned database schema, grants, RLS and server-side controls |
| `scripts/` | Content compilers, guarded import/QA tools and focused regression tests |
| `scripts/releases/` | Reusable runtime packaging, verified source bootstrap and GitHub CI inspection |
| `android/` | Android wrapper, platform tests and native icon sources |
| `desktop/` | Desktop wrapper, platform tests and installer configuration |
| `marketing/` | Original launch resources, video source and production tools |
| `docs/` | Development priorities, source provenance, setup and dated delivery evidence |

Next.js route and public-asset locations are kept stable. The current task queue is [development-priorities.md](development-priorities.md). Recent verified delivery is recorded in [university-current-data.md](university-current-data.md) and [brand-refresh.md](brand-refresh.md). The [cleanup and disk inventory](project-cleanup.md) records the exact removal scope and protected exclusions; the [Examable study reference](examable-study-reference.md) records the latest public workflow research.

## Generated and local material

`.next/` and `node_modules/` support the current local preview and future builds. Native `dist/`, release outputs and final marketing videos are deliverables; retain the usable version until a verified replacement exists.

`.codex-temp/` is ignored local working material, including source downloads, QA evidence and generated deployment payloads. Its current university sources and import receipts are needed to reproduce the guarded expansion. QA ledgers are recovery records and must only be removed by the corresponding verified fixture cleanup. `.codex-backup/` contains recovery material; age alone does not establish that it is safe to delete.

Secrets belong in local environment files or provider secret settings. Git metadata, original data, administrator edits, signing identities and user documents are not temporary build artifacts. Disk-scan inventories remain local because they can include private path metadata.

## Routine verification

```text
npm run check
npm test
npm run build
npm start
```

Native verification scripts describe their guarded opt-in flags in their help output. Production university QA also requires `FOCUSED_EXPECTED_DEPLOYMENT` and refuses a different deployment before creating a fixture. Keep one browser QA run active at a time on this machine.

## Release tools

These tools run from the repository root:

```text
node scripts/releases/prepare-runtime.cjs
node scripts/releases/prepare-signed-source.cjs
node scripts/releases/github-release-ci.cjs runs <full-commit-sha>
node scripts/releases/github-release-ci.cjs jobs <run-id>
```

The runtime packager requires committed application inputs and records every runtime file's SHA-256. The verified bootstrap checks archive paths and file hashes before installing dependencies. The signed-source helper obtains a short-lived, repository-scoped source URL through inherited managed network authentication or the local Git credential helper; credentials remain in memory and generated private payloads stay ignored. In a Node 24 managed environment with an inherited HTTPS proxy, run it with `NODE_USE_ENV_PROXY=1` so native fetch uses that proxy. Never print or commit private payloads. Prepare a fresh scoped payload only when the intended Vercel team/project connection is working. Existing deployment/project/domain identifiers remain unchanged.

The tools were previously loose ignored helper files. Their canonical source now lives in `scripts/releases/` so housekeeping can remove reproducible packaging outputs without losing the release procedure.
