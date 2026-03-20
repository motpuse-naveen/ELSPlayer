export default class CaptionRenderer {

  constructor(player) {

    this.player = player
    this.media = player.media
    this.enabled = false

  }

  init() {

    const trackElement =
      this.media.querySelector('track[kind="captions"]')

    if (!trackElement) return

    this.trackElement = trackElement
    this.track = trackElement.track

    this.track.mode = "hidden"

    this.createCaptionContainer()

    this.attachEvents()

  }

  createCaptionContainer() {
    const captionPanel = document.createElement("div")
    captionPanel.className = "els-captions-panel"
  
    const captionText = document.createElement("span")
    captionText.className = "els-caption-text"
  
    captionPanel.appendChild(captionText)
  
    this.player.wrapper.appendChild(captionPanel)
  
    this.captionPanel = captionPanel
    this.captionText = captionText
  }

  attachEvents() {
    this.track.addEventListener("cuechange", () => {
      if (!this.enabled) return
      this.renderActiveCue()
    })
  }

  renderActiveCue() {
    if (!this.captionText) return
    const cues = this.track?.activeCues
    if (cues && cues.length > 0) {
      this.captionText.textContent = cues[0].text
    } else {
      this.captionText.textContent = ""
    }
  }

  enable() {
    this.enabled = true
    this.track.mode = "hidden"
    this.captionPanel.classList.add('active')
    this.renderActiveCue()
  }

  disable() {
    this.enabled = false
    this.captionText.textContent = ""
    this.captionPanel.classList.remove('active')
  }

  toggle() {
    if (this.enabled) {
      this.disable()
    } else {
      this.enable()
    }
  }
  isEnabled() {
    return this.enabled
  }
}