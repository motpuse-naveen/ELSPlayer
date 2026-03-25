import "./styles/ElsMediaPlayer.css";
import ElsVideoPlayer from "./players/ElsVideoPlayer.js";
import ElsAudioPlayer from "./players/ElsAudioPlayer.js";

export {
  TRANSCRIPT_TRACK_BOTH,
  TRANSCRIPT_TRACK_CAPTIONS,
  TRANSCRIPT_TRACK_DESCRIPTIONS,
  normalizeTranscriptTrackMode,
} from "./config/transcriptTrackMode.js";

export { ElsVideoPlayer, ElsAudioPlayer };

export function initElsPlayers(root = document) {
  const mediaElements = root.querySelectorAll(".els-player video, .els-player audio");

  mediaElements.forEach((media) => {
    let player = null;
    const tag = media.tagName.toLowerCase();

    if (tag === "video") {
      player = new ElsVideoPlayer(media);
    } else if (tag === "audio") {
      player = new ElsAudioPlayer(media);
    }

    if (player) {
      player.init();
    }
  });
}
