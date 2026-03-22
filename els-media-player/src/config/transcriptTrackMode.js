/**
 * Controls which native text tracks are merged into the auto-generated transcript
 * (when transcript comes from cues, not from data-transcript / embedded HTML).
 */

/** @typedef {'captions' | 'descriptions' | 'both'} TranscriptTrackMode */

export const TRANSCRIPT_TRACK_CAPTIONS = "captions";
export const TRANSCRIPT_TRACK_DESCRIPTIONS = "descriptions";
export const TRANSCRIPT_TRACK_BOTH = "both";

const VALID = new Set([
  TRANSCRIPT_TRACK_CAPTIONS,
  TRANSCRIPT_TRACK_DESCRIPTIONS,
  TRANSCRIPT_TRACK_BOTH,
]);

/**
 * Normalize user input to a transcript track mode. Unknown values → captions (default).
 * @param {string | null | undefined} value
 * @returns {TranscriptTrackMode}
 */
export function normalizeTranscriptTrackMode(value) {
  if (value == null || value === "") {
    return TRANSCRIPT_TRACK_CAPTIONS;
  }
  const v = String(value)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");

  if (
    v === "description" ||
    v === "descriptions" ||
    v === "ad" ||
    v === "audio-description"
  ) {
    return TRANSCRIPT_TRACK_DESCRIPTIONS;
  }
  if (
    v === "both" ||
    v === "all" ||
    v === "captions-and-descriptions" ||
    v === "captions+descriptions"
  ) {
    return TRANSCRIPT_TRACK_BOTH;
  }
  if (
    v === "caption" ||
    v === "captions" ||
    v === "subtitles" ||
    v === "cc"
  ) {
    return TRANSCRIPT_TRACK_CAPTIONS;
  }
  return TRANSCRIPT_TRACK_CAPTIONS;
}

/** @param {string} mode */
export function isValidTranscriptTrackMode(mode) {
  return VALID.has(mode);
}
