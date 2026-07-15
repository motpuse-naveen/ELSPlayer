# ELS Media Player - Development Environment Setup

This document explains how to set up a local development environment for the ELS Media Player and contribute changes safely.

## Purpose

- Enable client technical teams to run, modify, and validate the player codebase.
- Standardize local setup and build workflows.
- Provide a repeatable path to generate distributable player assets for EPUB integration.

## Prerequisites

- OS: macOS, Linux, or Windows with terminal access
- Node.js and npm installed
- Git installed
- A modern browser (Chrome/Edge/Safari/Firefox)

### Recommended Node.js version

Vite 7.x expects Node.js `20.19+` (or `22.12+`).  
If using older Node versions (for example Node 18), build commands may still run but can show compatibility warnings.

## Project Location

Run all commands from:

`ELSPlayer/els-media-player`

## Initial Setup

1. Open terminal in project root.
2. Install dependencies:

```bash
npm install
```

## Run in Development Mode

Start local dev server:

```bash
npm run dev
```

Notes:

- Vite serves the player for iterative testing.
- Use this mode while changing JS/CSS and validating behavior in sample pages (`index.html`, `demo/index.html`).

## Build Commands

From project root:

- Production/minified build:

```bash
npm run build
```

- Debug/non-minified build:

```bash
npm run build:debug
```

- Build both:

```bash
npm run build:all
```

- Preview built output:

```bash
npm run preview
```

## Build Output

Generated under `dist/`:

- Production:
  - `els-media-player.min.js`
  - `els-media-player.min.css`
- Debug:
  - `els-media-player.js`
  - `els-media-player.css`
  - source map (`els-media-player.js.map`)

## Code Entry Points

- Library entry used for bundle build:
  - `src/els-player-entry.js`
- Local dev bootstrap:
  - `src/main.js`
- Core runtime:
  - `src/core/ElsMediaPlayer.js`
- Controls:
  - `src/controls/ControlsManager.js`
- Features:
  - `src/features/*`
- Styles:
  - `src/styles/ElsMediaPlayer.css`

## Typical Development Workflow

1. Start dev server (`npm run dev`).
2. Implement code changes in `src/`.
3. Verify behavior in local sample pages.
4. Run build (`npm run build:all`) to ensure distributables are up to date.
5. Test minified build output if change is release-bound.

## EPUB Integration Workflow (After Code Changes)

When changes are intended for EPUB runtime:

1. Build production assets:

```bash
npm run build
```

2. Copy generated files from `dist/` into EPUB asset location (for example `OEBPS/els-media/`).
3. Ensure XHTML references point to updated files:
   - `els-media-player.min.css`
   - `els-media-player.min.js`
4. Repackage and re-upload EPUB to target reader platform.

## Verification Checklist for Client Dev Team

- [ ] `npm install` completes without errors
- [ ] `npm run dev` launches and serves pages
- [ ] `npm run build` generates minified assets
- [ ] `npm run build:debug` generates debug assets + source map
- [ ] Updated assets are copied into EPUB package path
- [ ] Player initializes via `ELSPlayer.initElsPlayers();`

## Deployment / Build Setup

### Build profiles

- **Production** (`npm run build`)
  - `dist/els-media-player.min.js`
  - `dist/els-media-player.min.css`
  - Use for EPUB/client runtime delivery.
- **Debug** (`npm run build:debug`)
  - `dist/els-media-player.js`
  - `dist/els-media-player.css`
  - `dist/els-media-player.js.map`
  - Use for diagnostics/troubleshooting.
- **Combined** (`npm run build:all`)
  - Runs production then debug.

### Recommended release build procedure

1. Ensure local branch/code is finalized.
2. Run production build:

```bash
npm run build
```

3. Verify minified files exist in `dist/`.
4. Smoke-test at least one video and one audio case.
5. Copy minified assets to EPUB target path (for example `OEBPS/els-media/`).
6. Repackage EPUB and validate in target reader platform(s).

### EPUB asset deployment details

For each EPUB package:

1. Replace:
   - `els-media-player.min.js`
   - `els-media-player.min.css`
2. Confirm XHTML references:

```html
<link rel="stylesheet" href="../els-media/els-media-player.min.css" />
<script src="../els-media/els-media-player.min.js"></script>
<script>
  ELSPlayer.initElsPlayers();
</script>
```

3. Validate OPF/manifest entries if your packaging flow requires them.
4. Rebuild/rezip EPUB and publish/upload.

## Troubleshooting

- Build warning about Node version:
  - Upgrade Node to `20.19+` (or `22.12+`) for best compatibility.
  - If `nvm` is installed, switch to Node 22:

```bash
nvm use 22
```
- Player not initializing:
  - Confirm script include order and that `ELSPlayer.initElsPlayers();` is invoked.
- New behavior visible in dev but not in EPUB:
  - Confirm rebuilt files from `dist/` were copied into EPUB asset folder and EPUB was repackaged.
