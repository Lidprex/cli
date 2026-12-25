# @lidprex/cli

> **The Lidprex command line interface — discover, download, and manage all Lidprex open source projects from your terminal.**

[![npm version](https://img.shields.io/npm/v/@lidprex/cli)](https://www.npmjs.com/package/@lidprex/cli)
[![license](https://img.shields.io/npm/l/@lidprex/cli)](./LICENSE.txt)
[![node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org)
[![maintained](https://img.shields.io/badge/maintained-yes-brightgreen.svg)](https://github.com/Lidprex/cli)

`lidprex` is an interactive CLI that lets you browse every Lidprex project, pick a release version (or any custom GitHub tag/branch), download **source code or prebuilt binaries**, inspect **live product changelogs**, and check **service health** — all from a single terminal.

---

## Installation

Requires **Node.js >= 18**.

```bash
npm install -g @lidprex/cli
```

Verify the install:

```bash
lidprex --version
# → 2.3.0
```

---

## Quick Start

Run `lidprex` with no arguments to open the interactive main menu, or jump straight into a project download:

```bash
lidprex
# or
lidprex init
```

Pick a project → choose a release version (or enter any GitHub tag) → choose a file (source or binary) → done.

---

## Commands

### `lidprex`
Opens the interactive main menu to download projects, view changelogs, list projects, check service status, open docs, or check for CLI updates.

### `lidprex init [project]`
Interactive downloader. Walks through project → release version (including custom GitHub tag/branch lookup and live GitHub Releases browsing) → file variant → save folder, and optionally runs `npm install` for source projects.

```bash
lidprex init
lidprex init lidpush
```

For LidPush 2.2.0 the CLI lists only the files for your computer, with the recommended one first. Choose **Other systems** to see the rest.

- **Esc navigation** — press `Esc` in any menu or picker to go back one step.
- At the folder prompt, type **`back`** to return to the previous step.

### `lidprex changelog [product]`
View live changelogs for all Lidprex products and the CLI in a dotted-line timeline, powered by the Lidprex API with GitHub Releases and local CLI fallbacks.

```bash
lidprex changelog
lidprex changelog lidpush
lidprex changelog lidprex-cli
```

Available filters: `all`, `lidprex-cli`, `lidpush`, `lidbridge`, `repoprep`, `oathkeeper`, `lidprex`, `idea2project`, `leakshield`.

### `lidprex list`
List every Lidprex project with tech stack, status, and all available release versions.

```bash
lidprex list
```

### `lidprex status`
Check the live status and response time of all Lidprex services (`Lidprex Main`, `Lidprex API`, `LidPush`, `LidBridge`, `RepoPrep`, `Idea2Project`, `LeakShield`, `Oathkeeper`, `Lidprex Labs`).

```bash
lidprex status
```

### `lidprex docs [project]`
Open a project's README in your browser. Without a project argument, lists every docs link.

```bash
lidprex docs lidpush
```

### `lidprex update`
Check npm for a newer CLI version and get upgrade instructions.

```bash
lidprex update
```

### `lidprex -v` / `lidprex --version` & `lidprex --help`
Print the installed version or show all available commands.

---

## Available Projects

| Project | Tech | Status | Release versions |
|---|---|---|---|
| **LidPush** | Tauri + Rust + React | ● Live | v2.2.0 (Windows, macOS, Linux), v2.1.0, v2.0.1, v2.0.0, v1.1.0 |
| **LidBridge** | TypeScript + Tauri | ● Live | v2.0.0, v1.0.0 (portable `.exe` / setup / `.msi` / source) |
| **RepoPrep** | Electron + React + Python | ○ Internal | v2.2.1, v2.2.0, v1.1.0 (`.exe` / source) |
| **Oathkeeper** | C++ + C# + Windows | ◐ Beta | v1.0.0-beta (setup `.exe` / `.msi` / source) |
| **Idea2Project** | Node.js + React + PostgreSQL | ● Live | `main`, `v0.1.0-Demo` (source) |
| **LeakShield** | TypeScript | ◐ Beta | `main` (source) |
| **MGS-GenX** | Closed Source | ✦ Coming Soon | Preview only |

---

## Project Structure

```
cli-main/
├── index.js                    # CLI entry point & Commander setup
├── package.json
├── src/
│   ├── commands/               # init, list, changelog, docs, status, update, menu
│   ├── data/                   # projects catalog & local CLI changelog
│   ├── services/               # Lidprex changelog API & GitHub API clients
│   ├── ui/                     # theme palette/banner & timeline renderer
│   └── utils/                  # network, archive extraction, browser launcher
├── CHANGELOG.md
└── README.md
```

---

## Development

```bash
git clone https://github.com/Lidprex/cli.git
cd cli
npm install
node index.js        # interactive main menu
node index.js list   # run a subcommand directly
```

---

## License

[GPL-3.0](./LICENSE.txt) — © 2026 Lidprex
