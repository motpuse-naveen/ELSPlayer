# ELS Media Player Guide

This document explains how to use the player, available configuration options, and build commands.

## What This Player Provides

- Custom video and audio controls
- Captions (`track[kind="captions"]`)
- Detail Description panel and speech support (`track[kind="descriptions"]`)
- Transcript panel (from embedded text, transcript file, or generated from cues)
- Fullscreen (video)
- Keyboard accessibility support
- Responsive layout:
  - default stacked layout for narrow widths
  - side panel layout when transcript/detail description is opened and width is sufficient

## Runtime Bundle Outputs

Build output files are generated in `dist/`:

- Production/minified:
  - `els-media-player.min.js`
  - `els-media-player.min.css`
- Debug/non-minified:
  - `els-media-player.js`
  - `els-media-player.css`
  - `els-media-player.js.map`

`public/` assets are not copied to `dist` (`copyPublicDir: false`).

## How To Include In HTML/EPUB

### Production (recommended)

```html
<link rel="stylesheet" href="els-media-player.min.css" />
<script src="els-media-player.min.js"></script>
<script>
  ELSPlayer.initElsPlayers();
</script>
```

### Debug build

```html
<link rel="stylesheet" href="els-media-player.css" />
<script src="els-media-player.js"></script>
<script>
  ELSPlayer.initElsPlayers();
</script>
```

If you play HLS (`.m3u8`) in non-native environments, also include `hls.min.js` before the player script.

## Supported Media Markup

Use a wrapper with `.els-player` and place `<video>` or `<audio>` inside.

```html
<div class="els-player">
  <video id="video1" controls>
    <source src="media/sample.mp4" type="video/mp4" />
    <track kind="captions" src="media/sample.vtt" srclang="en" label="English" />
    <track kind="descriptions" src="media/sample_desc.vtt" srclang="en" label="Audio Description" />
  </video>
</div>
```

For audio:

```html
<div class="els-player">
  <audio id="audio1" controls>
    <source src="media/sample.mp3" type="audio/mpeg" />
    <track kind="captions" src="media/sample.vtt" srclang="en" label="English" />
  </audio>
</div>
```

## Configuration Options

Player options are provided through HTML attributes and tracks.

### 1) `data-transcript`

Path/URL to transcript text file:

```html
<video id="video1" data-transcript="media/sample_trans.txt">...</video>
```

### 2) Embedded transcript by element ID

If media element has `id="video1"`, embed transcript with `id="video1-transcript"`:

```html
<script type="text/plain" id="video1-transcript">
00:00 Intro
00:05 First step
</script>
```

### 3) `data-poster`

Controls fallback poster handling:

- `data-poster="fallback"`: use internal fallback artwork when poster is missing
- `data-poster="default"`: same fallback behavior

Example:

```html
<video data-poster="fallback">...</video>
```

### 4) `data-title` or `title`

Used for accessibility naming and hidden view title text.

```html
<video data-title="Clinical Procedure Demo">...</video>
```

### 5) Caption track

```html
<track kind="captions" src="media/sample.vtt" srclang="en" label="English" />
```

### 6) Detail description track

```html
<track kind="descriptions" src="media/sample_desc.vtt" srclang="en" label="Audio Description" />
```

### 7) `data-transcript-tracks` — cue-based transcript content

When the transcript is **generated from cues** (no embedded block and no `data-transcript` file), this controls **which** `<track>` cues are merged:

| Value | Behavior |
|--------|----------|
| `captions` | **Default.** Caption cues only. |
| `descriptions` | Description cues only. |
| `both` | Captions and descriptions (previous default behavior). |

**HTML:**

```html
<video
  id="v1"
  data-transcript-tracks="captions"
  ...
></video>
```

Aliases accepted by the normalizer include `cc`, `subtitles`, `ad`, `audio-description`, `all`, `captions-and-descriptions`.

**JavaScript** (after `new ElsVideoPlayer(media)` / `new ElsAudioPlayer(media)`, **before** `init()`):

```js
const player = new ELSPlayer.ElsVideoPlayer(videoEl);
player.transcriptTrackMode = ELSPlayer.TRANSCRIPT_TRACK_BOTH;
// or: player.transcriptTrackMode = "descriptions";
player.init();
```

**ES module** imports (from the library entry that re-exports these symbols):

```js
import {
  ElsVideoPlayer,
  TRANSCRIPT_TRACK_CAPTIONS,
  TRANSCRIPT_TRACK_DESCRIPTIONS,
  TRANSCRIPT_TRACK_BOTH,
} from "./els-player-entry.js";
```

> Embedded transcript and `data-transcript` files are **not** affected by `transcriptTrackMode`; it only applies to auto-generated transcript from cues.

## Transcript Source Priority

Transcript panel uses this priority order:

1. Embedded transcript (`<script type="text/plain" id="<media-id>-transcript">`)
2. `data-transcript` file
3. Generated from caption/description cues according to `data-transcript-tracks` / `transcriptTrackMode` (**default: captions only**)

## Keyboard Shortcuts

When player container is focused:

- `Space` / `Enter`: play/pause
- `ArrowLeft` / `ArrowRight`: seek backward/forward
- `ArrowUp` / `ArrowDown`: volume up/down
- `M`: mute/unmute
- `F`: fullscreen (video)
- `C`: captions toggle
- `T`: transcript toggle
- `D`: detail description text toggle
- `Esc`: close open menus / exit fullscreen

## Build Commands

From project root (`els-media-player`):

- Development server:
  - `npm run dev`
- Production/minified build:
  - `npm run build`
- Debug/non-minified build:
  - `npm run build:debug`
- Build both:
  - `npm run build:all`
- Preview build:
  - `npm run preview`

## Vite Bundling Configuration Summary

Configured in `vite.config.js`:

- Library entry: `src/els-player-entry.js`
- Format: `iife`
- Global name: `ELSPlayer`
- File naming by mode:
  - production: `els-media-player.min.js`, `els-media-player.min.css`
  - debug: `els-media-player.js`, `els-media-player.css`
- Debug source maps enabled
- Public dir copy disabled

## Notes For EPUB Integration

- Fullscreen support varies by reader engine.
- HLS support depends on environment (`window.Hls` or native support).
- Speech synthesis (`window.speechSynthesis`) may be unavailable in some readers.
- If network/file restrictions exist, prefer embedded transcript text and local media packaging.
