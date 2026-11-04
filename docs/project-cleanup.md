# Project cleanup and disk inventory

Completed on 2026-10-21. Cleanup removed 17 obsolete generated source-review directories from `.codex-temp/`: **4,610 files and 289,778,398 logical bytes (276.4 MiB)**. Wrapper recovery evidence totaling 1,220,519 bytes was retained outside those directories. No files outside the project were deleted or moved.

## Project layout

| Location | Purpose | Retention |
| --- | --- | --- |
| `app/`, `public/` | Application code and public assets | Keep |
| `content/`, `unis.csv`, seed and schema files | Source data and import inputs | Keep original data |
| `scripts/`, `.github/` | Checks, maintenance and delivery automation | Keep |
| `supabase/` | Database migrations and related configuration | Keep |
| `android/`, `desktop/` | Native source, tests and release artifacts | Keep source and delivery APK/AAB/EXE files |
| `marketing/` | Promotional assets and videos | Keep |
| `docs/` | Setup, operating and verification documentation | Keep |
| `.next/`, `node_modules/` | Current build and installed dependencies | Keep while used by local preview and development |
| `.codex-backup/` | Original source and admin recovery material | Keep |
| `.codex-temp/` | Local QA evidence, pinned source inputs, tools and temporary work | Review individually; excluded from Git |

The native source-review directory, `.env` files, active QA ledgers, current QA evidence, logo preview, current university ZIP/dictionary/plans/import receipts, source data, backups, dependencies and delivery assets were preserved. Tracked application files were not changed by the removal operation.

## Removal evidence

The removed directories comprised 12 `final-runtime-review-*` trees and five `vercel-source-review-*` / `vercel-source-reject-review-*` trees. The exact paths and byte counts remain in the local audit receipt.

Before removal, the audit compared canonical file hashes with reachable Git blobs. Every source file in the 17 selected trees was recoverable from Git. Each tree also contained three generated wrappers: `focused-bootstrap.cjs`, `focused-source-release.json` and `focused-web-source.tar.gz`. Their recovery evidence was retained. The separate `final-native-source-review-vqCFLG` tree was preserved, including its `.env.example`.

- Verification Git commit: `10af09710574bbab57cdf4de35b892732c016417`.
- SHA-256 of the retained per-file Git proof: `44c6531c289ba20a7c84569472d6ff17a306b26b7d41c4bf71a3e7c0bde0f31f`.
- Removal receipt reports all 17 targets removed, zero actions outside the workspace and unchanged tracked state.

The Git proof establishes canonical contents, including Git text normalization. Logical bytes describe file lengths; they are not a measurement of physical disk space recovered.

## Fixed-volume inventory

Both fixed volumes were inventoried using file metadata. The C: scan resumed from a private saved queue after its process stopped; it continued with the saved totals and finished with no pending directories. The aggregate reports retain no personal or system filenames.

| Volume | Metadata entries visited | Pending directories | Reparse points skipped | Named protected/cache directories skipped | Enumeration errors |
| --- | ---: | ---: | ---: | ---: | ---: |
| C: | 423,370 | 0 | 42 | 98 | 17 |
| L: | 30,979 | 0 | 1 | 77 | 0 |

The 17 C: enumeration failures are recorded under PowerShell exception wrapper code `5377`; their unreadable areas are omitted. These are completed inventories of the accessible scope with the stated exclusions, rather than inventories of every protected byte on the machine.

Excluded directories included `AppData`, browser installations/profile locations, password/credential stores, active Codex and other tool caches, dependency directories, recycle bins, recovery areas and system-volume metadata. No junctions or other reparse points were followed. No file contents outside the project were read, and installed applications, personal files and Windows data were retained.

The final C: aggregate covered 68,451,645,569 logical bytes. Its largest groups were Windows (32.32 GB), Program Files (13.44 GB), root system files (7.53 GB), Program Files (x86) (4.51 GB), Users (4.51 GB), ProgramData (3.79 GB) and Python312 (2.35 GB). These size groups are not deletion recommendations. Hard links may contribute their logical length more than once.

The L: aggregate covered 3,736,951,832 logical bytes before the project cleanup and omitted the listed caches and dependencies. Other applications and directories on L: were preserved. A later free-space snapshot recorded C: at 135,629,582,336 bytes free and L: at 15,254,896,640 bytes free; unrelated activity can change these values.

## Retained local audit records

The following records remain under `.codex-temp/cleanup-audit/` and are not committed to Git:

- `cleanup-receipt.json`: applied removal, exact paths, counts and tracked-state result.
- `review-cleanup-candidates.json`: reviewed targets and generated-wrapper classification.
- `review-recovery-manifest.json`: per-file path, byte length and reachable Git blob proof.
- `review-wrapper-recovery/`: retained generated-wrapper recovery evidence.
- `disk-C-final-aggregate.json` and `disk-L-aggregate.json`: authoritative completed scope reports.
- `private-checkpoints/`: private directory queues and totals; never publish their contents.

Earlier time-capped samples and the original draft plan remain as historical diagnostics. They are not final coverage reports and must not be combined with the completed aggregates. Existing helper reports were retained unchanged.
