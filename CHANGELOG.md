# Changelog

All notable changes to `@lidprex/cli` will be documented here.

© 2026 Lidprex

---

## [2.3.0] - 2026-12-25

### Added
- Added LidPush v2.2.0 for Windows, macOS and Linux.
- The download list shows only the files for your computer, with a recommended one first.
- Files for other systems are under "Other systems".

---

## [2.2.0] - 2026-12-15

### Added
- **Interactive main menu** — running `lidprex` without arguments opens a unified menu for downloading projects, viewing changelogs, checking status, browsing docs, and checking updates.
- **Live `lidprex changelog [product]`** — fetches live release notes from the Lidprex API (`lidprexbackend.onrender.com/changelog-entries`) with strict per-product filtering, local CLI fallback, and GitHub Releases fallback.
- **Corporate dotted-line timeline UI** — renders release timelines with clean Markdown parsing, highlights, and interactive actions to open web changelog/release/docs links or switch product filters.
- **Custom GitHub version & tag lookup** — `lidprex init` lets you enter any GitHub tag/branch or browse live GitHub Releases via API.
- **Esc navigation & clean menus** — press `Esc` anywhere to go back one step, full-height lists without scrolling, and clean screen transitions in the interactive menu.

### Updated
- **LidPush** — added **v2.1.0** (Smart Discovery, SHA-256 & Security) and **v2.0.1** with all 4 Windows release assets (`-setup.exe`, `-setup.zip`, `_en-US.msi`, `_en-US.zip`) plus source archives.
- **RepoPrep** — added **v2.2.1** (Complete Rebuild, `RepoPrep.Setup.2.2.1.exe`) alongside v2.2.0 and v1.1.0.
- **Idea2Project** — added `v0.1.0-Demo` tagged release alongside `main`.
- **Service status** — `lidprex status` now also monitors **Lidprex API**, **LidPush**, **Oathkeeper**, and **Lidprex Labs**.

---

## [2.1.4] - 2026-09-22

### Added
- Added RepoPrep v2.2.1 release (`RepoPrep.Setup.2.2.1.exe`).

### Changed
- Removed version section from README.

---

## [2.1.2] - 2026-09-11

### Fixed
- Add `license: "GPL-3.0"` at package root so npmjs displays the license instead of "none"

---

## [2.1.1] - 2026-09-11

### Fixed
- Add `#!/usr/bin/env node` shebang to `index.js` so the CLI runs from the `lidprex` command on all platforms instead of opening in an editor

---

## [2.1.0] - 2026-09-11

### Added
- Multi-release support — projects can now offer multiple release versions, each with its own download variants (LidBridge v1/v2, RepoPrep v1/v2, LidPush v1/v2)
- Release-version selection step in the `init` flow before choosing a file variant
- `resolveExtractedDirectory` — smart folder detection after extraction, handles mismatched GitHub archive folder names
- Improved `unzip` fallback chain (bsdtar → Windows `Expand-Archive` → .NET `System.IO.Compression`)

### Changed
- LidBridge updated to **v2.0.0** (complete rewrite) and now marked **Live**
- RepoPrep repo renamed from `RepoPrep-Pro` to `RepoPrep` — all docs and download links updated
- LidPush v2.0.0 — rebuilt push engine with Windows Installer (.exe) and MSI packages
- `list` command now shows version labels per project
- `docs` command — updated project documentation links

### Fixed
- LidBridge docs link now points to `github.com/Lidprex/Lidbridge` (was broken `LidBridge#readme`)

---

## [2.0.0] - 2026-06-04

### Added
- Binary (.exe / .msi) download support for desktop applications (LidBridge, RepoPrep, LidPush)
- Multiple release variants per project — source code, stable releases, latest releases, binaries
- `lidprex docs [project]` — open project documentation in your default browser
- `lidprex update` — check npm registry for a newer CLI version
- `lidprex changelog` — view CLI version history in the terminal
- MGS-GenX preview entry with feature list, release info, and website link
- Back navigation in project variant selection ("Back to projects")
- `engines` field in package.json requiring Node.js >= 18

### Changed
- Version is now read dynamically from package.json instead of hardcoded
- `npm install` now uses `cwd` option instead of shell string concatenation (more secure)
- `list` command now shows available variants per project
- Redirect handling improved — supports 301, 302, 307, 308 with 10-redirect cap
- Color constants centralized at top of file for maintainability

### Projects added
- **LidPush** — Tauri + Rust + React smart GitHub sync tool

---

## [1.0.0] - 2026-06-01

### Added
- `lidprex init` — download any Lidprex project with interactive setup
- `lidprex list` — list all available open source projects with tech stack and status
- `lidprex status` — check live status and response time of all Lidprex services
- `lidprex -v` / `--version` — display installed CLI version
- `lidprex --help` — show help menu
- Support for Idea2Project, LidBridge, LeakShield, RepoPrep Pro, LidPush
- Auto redirect follow for GitHub zip downloads
- Progress bar during download
- Optional `npm install` after project extraction
- ASCII banner with colored output
