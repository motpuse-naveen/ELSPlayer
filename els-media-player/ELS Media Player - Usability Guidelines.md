# ELS Media Player - EPUB Usability Guidelines

This document provides EPUB usage guidance for content authors and QA teams using the ELS Media Player.

## Goal

Provide predictable playback and accessibility behavior for video/audio in EPUB readers (for example, Bookshelf, Apple Books, and browser-based reading environments).

## Minimum Authoring Rules

- Wrap each media element inside `.els-player`.
- Ensure each media has a unique `id`.
- Add `<track kind="captions">` if captions/transcript should be available.
- Add `<track kind="descriptions">` if Audio Description / Detail Description should be available.
- Include player CSS and JS references in the XHTML page where media is rendered.
- Ensure referenced player assets are packaged in EPUB (for example under `OEBPS/els-media/`).
- Initialize with `ELSPlayer.initElsPlayers();` after scripts are loaded.

### Required wrapper pattern

```html
<div class="els-player">
  <video id="chapter-1-video" controls preload="metadata">
    <source src="../videos/sample.mp4" type="video/mp4" />
    <track kind="captions" src="../videos/sample_cc.vtt" srclang="en" label="English" />
    <track kind="descriptions" src="../videos/sample_ad.vtt" srclang="en" label="English" />
  </video>
</div>
```

### Required asset references in XHTML

```html
<link rel="stylesheet" href="../els-media/els-media-player.min.css" />
<script src="../els-media/els-media-player.min.js"></script>
<script>
  ELSPlayer.initElsPlayers();
</script>
```

### EPUB packaging reminder

- Include these files in the EPUB package and manifest:
  - `els-media-player.min.css`
  - `els-media-player.min.js`
- Keep relative paths in XHTML aligned with where files are packaged.

## Transcript Sources and Priority

Default transcript source:

1. Generated from available track cues (captions/descriptions depending on mode).

Alternate transcript source options:

2. `data-transcript` file on media element  
   Use this when you do not want transcript to come from caption/description VTT cues.

3. Embedded transcript block (`<script type="text/plain" id="<media-id>-transcript">`)  
   Use this for inline transcript text when you want transcript content kept directly on the page.

Recommendation for EPUB reliability:

- Use local packaged transcript/track files whenever possible.
- For remote tracks/files, validate CORS and reader access.


## Player Features (Current Scope)

The following list reflects the intended feature set for EPUB integrations, aligned to current player behavior.

| Feature | Description | Media Type |
|---|---|---|
| Audio Description | Enable or disable narration that describes visual content for visually impaired users. | Video only |
| Closed Captions | Display captions for spoken content. | Video and audio |
| Transcript | Provide a text-based transcript of video/audio content. | Video and audio |
| Detail Description | Show a WebVTT-based detailed text description panel. | Video only |
| Play / Pause | Start and pause media playback. | Video and audio |
| Stop / Reset | Stop playback and return to beginning. | Video and audio |
| Loop | Repeat media when it reaches end. | Video and audio |
| Show / Hide Video | Toggle video visibility and show poster/thumbnail view. | Video only |
| Progress / Seek | Visual timeline to track and navigate playback position. | Video and audio |
| Volume | Adjust volume and mute/unmute. | Video and audio |
| Fullscreen | Expand player to fullscreen view. | Video only |
| Playback Speed | Set playback speed (0.25x to 2x, including normal). | Video and audio |
| No Auto-Play by Default | Media does not auto-start by default (better accessibility and user control). | Video and audio |
| Streaming Video Support | HLS playback via native support or `hls.js` where available. | Video only |

## Feature Availability Rules (Current Player Behavior)

- **Closed Captions button**
  - Visible always.
  - Disabled when captions track is not available.
- **Transcript button**
  - Visible always.
  - Disabled when no transcript source exists.
- **Audio Description (AD) and Detail Description (DD)**
  - For audio players: hidden (not applicable).
  - For video players: visible; disabled if descriptions track is missing.

## Caption Position Behavior

- Default: captions appear **below** the video (no `els-captions-over` class).
- **Captions over video** (settings toggle on, or `data-captionsover="true"`): captions overlay the frame and can be dragged vertically (video only).
- During caption drag (over-video mode only):
  - If video was playing, player pauses.
  - On drag end, it resumes only if it was playing before drag.

## Markup Options (Supported Attributes)

- `data-title` or `title`: accessible media/player naming.
- `data-transcript`: transcript text file path.
- `data-transcript-tracks`: controls cue-based transcript source (`captions`, `descriptions`, `both`).
- `data-captionsover` (video only): `"true"` turns on over-video captions on load (adds `els-captions-over`). Omitted or any other value keeps captions below the video. The settings **Captions over video** toggle uses the same meaning (on = over, off = below).
- `data-poster`: fallback poster behavior.

## EPUB Reader-Specific Guidance

- Fullscreen behavior differs by reader engine.
- Speech synthesis support for AD may differ by platform/browser.
- HLS support depends on environment:
  - Native HLS availability, or
  - Presence of `window.Hls` when using `.m3u8`.
- If remote media/tracks are blocked intermittently, use packaged local assets in EPUB.

## Accessibility Guidelines

- Always provide meaningful labels (`label`, `srclang`) for text tracks.
- Keep transcript language aligned with media language.
- Ensure color contrast of captions against varied video backgrounds.
- Validate keyboard behavior:
  - play/pause
  - captions toggle
  - transcript toggle
  - escape/close behaviors in settings and panels

## Keyboard Shortcuts

Shortcut keys are scoped to the player. Letter shortcuts require `Alt + Shift` on Windows/Linux, or `Option + Shift` on macOS, plus the action key. Modified shortcuts work when focus is anywhere inside the player, except text entry fields.

- `Space` / `Enter`: Play or pause when focus is on the player region, not on a button or link.
- `Alt/Option + Shift + P`: Play or pause.
- `Alt/Option + Shift + Left Arrow`: Rewind 10 seconds.
- `Alt/Option + Shift + Right Arrow`: Forward 10 seconds.
- `Alt/Option + Shift + M`: Mute or unmute.
- `Alt/Option + Shift + C`: Toggle closed captions.
- `Alt/Option + Shift + T`: Show or hide transcript.
- `Alt/Option + Shift + G`: Toggle detail description text panel.
- `Alt/Option + Shift + A`: Toggle audio description speech.
- `Alt/Option + Shift + R`: Reset playback to the beginning.
- `Alt/Option + Shift + O`: Open or close settings.
- `Alt/Option + Shift + L`: Toggle loop.
- `Alt/Option + Shift + F`: Toggle fullscreen for video players.
- `Alt/Option + Shift + V`: Hide or show video for video players.
- `Escape`: Close settings/panels and exit fullscreen where applicable.

Control-specific keyboard behavior:

- Focused seek slider: `ArrowLeft`, `ArrowRight`, `Home`, and `End`.
- Focused playback speed menu: `ArrowUp`, `ArrowDown`, `Enter`, `Space`, and `Escape`.
- Focused transcript item: `Enter` or `Space` seeks to that transcript time.

## Authoring Checklist (Before Delivery)

- [ ] Every media element is inside `.els-player`.
- [ ] Every media element has unique `id`.
- [ ] Caption track exists where transcript is expected.
- [ ] AD track exists for AD/DD-required videos.
- [ ] Transcript opens with non-empty content in all targeted readers.
- [ ] CC/AD/DD button enable/disable states match available tracks.
- [ ] Settings panel opens/closes via click, focus change, and Escape.
- [ ] iPad/touch interactions verified (icon state, drag, taps).
- [ ] No console/network errors for media/track loading.

## QA Scenarios to Run Per EPUB Build

- Video with captions only (CC + Transcript from cues).
- Video with descriptions only (AD speech + DD panel).
- Video with both captions and descriptions.
- Audio with captions.
- Audio without captions.
- Remote source chapter and local packaged source chapter.

## Known Troubleshooting Patterns

- Transcript button opens but panel is empty:
  - Check transcript source priority and track loading.
  - Verify that bundled player script in EPUB is latest.
- AD button shows but no speech:
  - Verify descriptions track exists and speech synthesis is supported in reader.
- Controls missing unexpectedly:
  - Confirm media is inside `.els-player`.

## Applied Examples (`StreamingVideo.xhtml`)

Applied from:

- `/Users/naveenmotpuse/Documents/Projects/Elsevier/git/Golden_ePub_ENHANCED_Accessibility/Golden_ePub_ENHANCED_v2024.e2/OEBPS/xhtml/StreamingVideo.xhtml`

### A) Remote HLS video with CC + AD/DD (`els-player-video1`)

```html
<div class="els-player">
  <video id="els-player-video1" controls preload="metadata" crossorigin="anonymous">
    <source
      src="https://static.us.elsevierhealth.com/cox_1_9780443285547/9780443285547_0009.m3u8"
      type="application/vnd.apple.mpegurl"
    />
    <track
      kind="captions"
      label="Closed Caption"
      srclang="en"
      default="default"
      src="https://static.us.elsevierhealth.com/cox_1_9780443285547/9780443285547_0009.vtt"
    />
    <track
      kind="descriptions"
      src="https://static.us.elsevierhealth.com/cox_1_9780443285547/9780443285547_0009-ad.vtt"
      srclang="en"
      label="English"
    />
  </video>
</div>
```

Use this pattern when both captions and AD/DD are required for streaming media.

### B) Remote HLS video with CC + Transcript from cues (`els-player-video2`)

```html
<div class="els-player">
  <video id="els-player-video2" controls preload="metadata" crossorigin="anonymous">
    <source
      src="https://static.us.elsevierhealth.com/knechtle_9_9780443113291/9780443113291_0005.m3u8"
      type="application/vnd.apple.mpegurl"
    />
    <track
      kind="captions"
      label="Closed Caption"
      srclang="en"
      src="https://static.us.elsevierhealth.com/knechtle_9_9780443113291/9780443113291_0005.vtt"
    />
  </video>
</div>
```

### C) Local MP4 video with CC (`els-player-video3`)

```html
<div class="els-player">
  <video id="els-player-video3" controls preload="metadata">
    <source src="../videos/mmc06-01-9780128203484.mp4" type="video/mp4" />
    <track
      kind="captions"
      src="../videos/mmc06-01-9780128203484_cc.vtt"
      srclang="en"
      label="English"
      default="default"
    />
  </video>
</div>
```

### D) Local MP4 video with descriptions (`els-player-video4`)

```html
<div class="els-player">
  <video id="els-player-video4" controls preload="metadata">
    <source src="../videos/mmc25-02-9780128203484.mp4" type="video/mp4" />
    <track
      kind="descriptions"
      src="../videos/mmc25-02-9780128203484_ad.vtt"
      srclang="en"
      label="English"
      default="default"
    />
  </video>
</div>
```

### E) Local audio with CC (`els-player-audio1`) and without CC (`els-player-audio2`)

```html
<div class="els-player">
  <audio id="els-player-audio1" controls>
    <source src="../videos/Audio-mmc3-cc.mp3" type="audio/mpeg" />
    <track
      default="default"
      kind="captions"
      src="../videos/Audio-mmc3-cc.vtt"
      srclang="en"
      label="English"
    />
  </audio>
</div>

<div class="els-player">
  <audio id="els-player-audio2" controls>
    <source src="../videos/audio-02-9780128023198.mp3" type="audio/mpeg" />
  </audio>
</div>
```

Expected behavior:

- Audio with captions: CC + Transcript available.
- Audio without captions: CC/TR controls visible but unavailable.
- AD/DD controls hidden for audio.

## Script Include Order (EPUB XHTML)

```html
<script src="../widgets/common_assets/scripts/hlsjs/hls.min.js"></script>
<script src="../els-media/els-media-player.min.js"></script>
<script>
  ELSPlayer.initElsPlayers();
</script>
```

Use this order when HLS streams are present.
