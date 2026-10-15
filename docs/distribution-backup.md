# Private source and distribution backup

The delivery destination is the existing **private** repository [umrzoq019/codex-FocusED](https://github.com/umrzoq019/codex-FocusED). Distribution assets belong in a draft release named `delivery-2026-10-15`, targeting the final explicitly selected 40-character source commit. This does not change repository visibility, publish social posts, or purchase hosting or distribution services.

## Verified desktop files

These exact files are retained locally. They are preview version **1.0.0-preview.1**, not newly rebuilt desktop packages for every later web commit. The apps open the existing FocusED platform.

| Package | Bytes | SHA-256 |
| --- | ---: | --- |
| Windows x64 portable EXE | 133,601,138 | `6032fff3ff38dff7fc64fc0ce2fd696f3c195a982973cca30d77919e627b5409` |
| macOS Apple Silicon app ZIP | 127,838,510 | `1ba38d74ae1e63c24c39cb13fd042c9966ae6aae8dab776a3edae397b5fe213b` |
| macOS Intel app ZIP | 131,430,197 | `4e265e8d58e8df29da74038d6c67faa2ae977ce5cbfa0878afaf2733a825b1d2` |

The Windows file is `desktop/dist/FocusED-1.0.0-preview.1-win-x64.exe`. The Mac files are the intact inner ZIPs under `desktop/dist/ci-artifacts/extracted-11953350504/` and `desktop/dist/ci-artifacts/extracted-11953021171/`. Their original bundle permissions and framework links are preserved by leaving those ZIPs intact.

The Mac CI build source is `b3918d06763459efa767e05ab9497cb9fba5f31a`, [workflow 38692874543](https://github.com/umrzoq019/codex-FocusED/actions/runs/38692874543). The local Windows portable passed its recorded checks, but its exact local build commit was not recorded. Its packaged `main.cjs` and `policy.cjs` hashes match that verified workflow source. The delivery manifest preserves this distinction instead of attributing an older binary to the newest source commit.

All desktop files are unsigned previews. macOS metadata, executable architecture, permissions, packaged source and archive hashes were verified; a Mac GUI runtime test and Apple notarization have not been established. Earlier CI artifacts have finite retention, so they are not a permanent backup by themselves. See [the original delivery audit](study-and-assessment-release.md) for the detailed evidence.

## Operator helper

The local operator-only helper is `.codex-temp/publish-focused-release.cjs`; credentials and local delivery outputs are ignored by Git. The helper includes the three pinned desktop files, a full tracked-source ZIP generated from the specified commit, a provenance manifest and SHA-256 checksums.

```powershell
node .codex-temp/publish-focused-release.cjs self-test
node .codex-temp/publish-focused-release.cjs plan --commit FULL_40_CHARACTER_SHA
node .codex-temp/publish-focused-release.cjs inspect --commit FULL_40_CHARACTER_SHA
```

`plan` only reads local files and writes ignored manifest/source-archive outputs. `inspect` additionally reads GitHub metadata, verifying the exact private repository ID, remote commit, existing tag/release target and any matching remote assets. Neither creates a release, tag or upload.

After the final source commit is selected, the authorized publication command is:

```powershell
node .codex-temp/publish-focused-release.cjs publish --commit FULL_40_CHARACTER_SHA --apply
```

This creates or resumes only the named **draft prerelease** in the private repository. Existing files are skipped only when GitHub reports an uploaded state and an identical size and SHA-256 digest. A missing digest or differing file fails closed; the helper does not replace or delete an existing release or asset. After an uncertain upload, inspect the remote state before retrying.

Every snapshot has a content-derived manifest/checksum filename. This permits a later verified Android or video addition without overwriting the evidence of an earlier delivery. Source archives include only committed files; environment files, signing keystores and known disposable-account files are rejected. The helper has no option for a different repository or a visibility change.

The native Windows credential manager supplies GitHub authentication in process memory. Large uploads use native curl, with the authorization header delivered through standard input rather than command arguments or a credential file. The upload host is constrained to `uploads.github.com`; credentials are not followed across redirects, written to logs, included in the manifest or sent to Vercel. Generated API response records contain asset metadata only.

## Android and promotional additions

Use `--include-android` only after `android/dist/artifact-verification.json` and both `FocusED-1.0.0-android.apk` and `FocusED-1.0.0-android.aab` exist. The helper verifies their exact hashes, package identity, public signing fingerprint and recorded APK/AAB signature checks. This flag does not imply a native-device smoke test or a Play Store release.

Use `--include-video` only after both actual MP4 masters and `marketing/video/dist/verification.json` exist. The helper requires the correct FocusED name and current website, 42 seconds, 1,260 decoded frames, fast-start exports and matching file hashes. It accepts only the two explicitly named video exports, not arbitrary local files.

```powershell
node .codex-temp/publish-focused-release.cjs inspect --commit FULL_40_CHARACTER_SHA --include-android --include-video
node .codex-temp/publish-focused-release.cjs publish --commit FULL_40_CHARACTER_SHA --include-android --include-video --apply
```

The source commit and asset list must be concrete and verified before running the mutation command. No release creation or binary upload is claimed by preparing this helper or document; actual delivery evidence belongs in [the current release audit](android-and-launch-release.md).

Preparation verification on 15 October 2026 passed the helper's fourteen guard checks, JavaScript syntax validation and an actual full-file hash comparison for all three desktop binaries. A read-only GitHub inspection against the earlier committed source `2c8698a004fa0f9d06bfabd526b9c000fdb96dd2` confirmed repository ID `1166734316` is private, that exact commit is present remotely, and no release with the intended tag existed. The deterministic source ZIP for that inspection was 1,707,387 bytes with SHA-256 `2cbee2ddac330bef175c249b20507e9e8eb06e1770296598c8cee63d92a41593`. This establishes operator access and preflight readiness, not selection of that earlier commit as the final new delivery.

GitHub's [release API](https://docs.github.com/en/rest/releases/releases) and [release-asset API](https://docs.github.com/en/rest/releases/assets) document the draft release and asset metadata used by these checks.
