import "./styles/ElsMediaPlayer.css";
import ElsVideoPlayer from "./players/ElsVideoPlayer.js";
import ElsAudioPlayer from "./players/ElsAudioPlayer.js";

export { ElsVideoPlayer, ElsAudioPlayer };

export function initElsPlayers(root = document) {
  const mediaElements = root.querySelectorAll("video, audio");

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
