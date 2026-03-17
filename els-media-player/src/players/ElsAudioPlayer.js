import ElsMediaPlayer from "../core/ElsMediaPlayer.js"
import ControlsManager from "../controls/ControlsManager.js"
import CaptionRenderer from "../features/CaptionRenderer.js"
import TranscriptRenderer from "../features/TranscriptRenderer.js"

export default class ElsAudioPlayer extends ElsMediaPlayer {

  constructor(media) {

    super(media)

    this.type = "audio"

    const captionTrack = this.media.querySelector('track[kind="captions"]')

    const embeddedTranscript =
      document.getElementById(this.media.id + "-transcript")

    const transcriptFile = this.media.dataset.transcript

    // captions support
    this.captions = captionTrack
      ? new CaptionRenderer(this)
      : null

    // transcript support
    this.transcript =
      (embeddedTranscript || transcriptFile || captionTrack)
        ? new TranscriptRenderer(this)
        : null

    this.controls = new ControlsManager(this)

    this.features = [
      this.captions,
      this.transcript,
      this.controls
    ].filter(Boolean)

  }

  init() {
    super.init()

    this.features.forEach(feature => {
      feature.init()
    })
  }

}