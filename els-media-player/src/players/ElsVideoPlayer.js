import ElsMediaPlayer from "../core/ElsMediaPlayer.js"
import ControlsManager from "../controls/ControlsManager.js"
import CaptionRenderer from "../features/CaptionRenderer.js"
import AudioDescriptionRenderer from "../features/AudioDescriptionRenderer.js"
import TranscriptRenderer from "../features/TranscriptRenderer.js"

export default class ElsVideoPlayer extends ElsMediaPlayer {

  constructor(media) {

    super(media)
  
    const captionTrack = media.querySelector('track[kind="captions"]')
    const descTrack = media.querySelector('track[kind="descriptions"]')
    const embeddedTranscript = document.getElementById(media.id + "-transcript")

    const transcriptFile = media.dataset.transcript
    this.captions = captionTrack ? new CaptionRenderer(this) : null
    this.audioDescription = descTrack ? new AudioDescriptionRenderer(this) : null

    this.transcript = (embeddedTranscript || transcriptFile || captionTrack)? 
    new TranscriptRenderer(this): null    
    
    this.controls = new ControlsManager(this)
    //create a feature registry array. for feature initialization.
    //ControlsManager reads feature states, so always initialize features before controls.
    this.features = [
      this.captions,
      this.audioDescription,
      this.transcript,
      //always last in features.
      this.controls
    ].filter(Boolean)
  
  }

  init() {
    super.init()
    //player automatically initializes features.
    this.features.forEach(feature => {
      feature.init()
    })
  }
}