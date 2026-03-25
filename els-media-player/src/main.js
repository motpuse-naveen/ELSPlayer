import ElsVideoPlayer from "./players/ElsVideoPlayer.js"
import ElsAudioPlayer from "./players/ElsAudioPlayer.js"

document.addEventListener("DOMContentLoaded", () => {

  const mediaElements = document.querySelectorAll(".els-player video, .els-player audio")

  mediaElements.forEach((media) => {

    let player

    if (media.tagName.toLowerCase() === "video") {
      player = new ElsVideoPlayer(media)
    } else if (media.tagName.toLowerCase() === "audio") {
      player = new ElsAudioPlayer(media)
    }

    if (player) {
      player.init()
    }

  })

})