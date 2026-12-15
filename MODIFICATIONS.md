# Noncommercial Customization

This repository customizes Cockpit Tools for personal and noncommercial sharing.

- Original project: https://github.com/jlcodes99/cockpit-tools
- Original author: jlcodes99
- License: https://creativecommons.org/licenses/by-nc-sa/4.0/
- Modified source: https://github.com/gucang0/tools-ldxp-source
- Update releases: https://github.com/gucang0/tools/releases

## Changes

- The top promotion defaults to off in the app, the settings page and the native configuration. Older profiles start with the switch off. The next normal settings save records initialization so future updates respect the user's choice.
- Signed application updates use the noncommercial build's release repository.
- Windows x64 and macOS Universal packages are built by a guarded workflow. macOS arm64 and Intel compilation runs in parallel before the Universal merge.

No commercial use is authorized by this repository.

## Automation maintenance

- Thin macOS builds invoke the official native dependency hook before Universal staging; packaging uses the official Tauri wrapper on both platforms, including the bundled CLI. Upstream hook and Universal merge regression tests run before compilation. Dependency caches are saved even if later packaging fails.
- Candidates start from the exact official release tree; only allowlisted changes are applied.
- Before signing, the release checks the updater endpoints and public key in both Windows installer payloads and each architecture of the packaged macOS app.
- Release-note URLs use scoped, exact-once literal replacements, independent of nearby release highlights or formatting. All other upstream content and trailing whitespace are preserved.
- Missing, duplicated or overlapping targets fail closed and require maintenance. Runtime patches still require a clean application; unsafe fuzzy application and old-file copying are not used.
- The detector runs candidate/sync regression tests before preparing or dispatching a release. Full build, signature, manifest and publication gates remain required.
- Go setup and legacy sidecar package checks follow the validated Tauri configuration and source files. Native-only releases do not require the removed sidecar; inconsistent or unknown binary layouts fail before building.
- Official, source and release repositories are declared centrally in the customization policy. Deterministic upstream or build-shape failures create one deduplicated maintenance Issue per version, phase and source commit; no failed run can bypass release gates.
- The official release detector runs hourly. The previous sequential workflows are preserved under `automation-backups/2026-11-18/`.
