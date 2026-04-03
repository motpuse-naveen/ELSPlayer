import { Icons } from "../ui/icons"
export default class AudioDescriptionRenderer {

  constructor(player) {
    this.player = player
    this.media = player.media

    this.speechEnabled = false
    this.textEnabled = false

    this.synth = window.speechSynthesis
    this._speechToken = 0
    this._interruptRequested = false
  }

  init() {

    const trackElement = this.media.querySelector('track[kind="descriptions"]')

    if (!trackElement) return

    this.trackElement = trackElement
    this.track = trackElement.track

    if (!this.track) return

    // prevent browser default rendering
    this.track.mode = "hidden"

    this.createDescriptionContainer()
    this.attachEvents()
  }

  getDdButton() {
    return this.player?.container?.querySelector(".els-controls .els-dd")
  }

  getSettingsButton() {
    return this.player?.container?.querySelector(".els-controls .els-settings")
  }

  syncDdButtonState(enabled) {
    const ddBtn = this.getDdButton()
    if (!ddBtn) return
    ddBtn.setAttribute("aria-pressed", enabled ? "true" : "false")
    ddBtn.classList.toggle("active", enabled)
  }

  closeTextPanel() {
    this.textEnabled = false
    if (this.descriptionBody) this.descriptionBody.textContent = ""
    if (this.descriptionPanel) {
      this.descriptionPanel.classList.remove("active")
      this.descriptionPanel.setAttribute("aria-hidden", "true")
    }
    this.syncDdButtonState(false)
    this.player?.updatePanelsOpenState?.()
    const settingsBtn = this.getSettingsButton()
    if (settingsBtn) settingsBtn.focus()
  }

  openTextPanel() {
    this.textEnabled = true
    if (this.descriptionPanel) {
      this.descriptionPanel.classList.add("active")
      this.descriptionPanel.setAttribute("aria-hidden", "false")
    }
    // cuechange only fires when the active cue changes; if DD opens mid-cue
    // (e.g. while AD is speaking), show the current cue text immediately.
    this.syncDescriptionBodyFromActiveCue()
    this.syncDdButtonState(true)
    this.player?.updatePanelsOpenState?.()
    this.closeBtn?.focus()
  }

  /** Populate the detail-description panel from the current descriptions track cue (if any). */
  syncDescriptionBodyFromActiveCue() {
    if (!this.textEnabled || !this.descriptionBody || !this.track) return
    const cues = this.track.activeCues
    if (!cues || cues.length === 0) {
      this.descriptionBody.textContent = ""
      return
    }
    this.descriptionBody.textContent = cues[0].text
  }

  createDescriptionContainer() {

      const descriptionPanel = document.createElement("div")
      descriptionPanel.className = "els-description-panel"
      descriptionPanel.setAttribute("role", "region")
      //descriptionPanel.setAttribute("aria-modal", "false")
      descriptionPanel.setAttribute("aria-hidden", "true")
    
      // Header
      const header = document.createElement("div")
      header.className = "els-panel-header"
    
      const title = document.createElement("span")
      title.className = "els-panel-title"
      title.textContent = "Detail Description"
      const titleId = `${this.media.id || "els-media"}-detail-description-title`
      title.id = titleId
      //descriptionPanel.setAttribute("aria-labelledby", titleId)
      descriptionPanel.setAttribute("aria-label", title.textContent)
    
      const closeBtn = document.createElement("button")
      closeBtn.className = "els-panel-close els-dd-close"
      closeBtn.setAttribute("aria-label", "Close detailed description")
      closeBtn.setAttribute("data-tooltip", "Close")
      closeBtn.innerHTML = Icons.panel_close;
    
      header.appendChild(title)
      header.appendChild(closeBtn)
    
      // Body (where description text goes)
       // Body (where transcript items go)
      const bodyWrap = document.createElement("div");
      bodyWrap.className = "els-desc-body-wrapper";
      const body = document.createElement("div")
      body.className = "els-panel-body"
      body.setAttribute("aria-live", "polite")
      body.setAttribute("aria-atomic", "true")
    
      bodyWrap.appendChild(body);
      descriptionPanel.appendChild(header)
      descriptionPanel.appendChild(bodyWrap)

      const parent =
        this.player.layoutPanels || this.player.videoComponent || this.player.container
      parent.appendChild(descriptionPanel)
    
      this.descriptionPanel = descriptionPanel
      this.descriptionBody = body
      this.closeBtn = closeBtn

      // Close button behavior — keep toggle button state in sync and restore focus
      closeBtn.addEventListener("click", () => {
        this.closeTextPanel()
      })
    }
  
  attachEvents() {
      this.track.addEventListener("cuechange", () => {
        const cues = this.track.activeCues
        if (cues.length === 0) {
          if (this.textEnabled) {
            this.descriptionBody.textContent = ""
          }
          return
        }
  
        const text = cues[0].text
  
        // show description text
        if (this.textEnabled) {
          this.descriptionBody.textContent = text
        }
  
        // speak description
        if (this.speechEnabled) {
          // Suppress loader immediately to avoid pre-speech spinner flicker.
          this.player?.setLoaderSuppressed?.(true)
          this.speak(text)
        }
  
      })
  
  }

  speak(text) {
      if (!text) return
      this._interruptRequested = false
      const token = ++this._speechToken
      // cancel previous speech
      this.synth.cancel()
      this.player?.setLoaderSuppressed?.(true)
  
      // pause video
      if (!this.media.paused) {
        this.media.pause()
      }
  
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.onend = () => {
        if (token !== this._speechToken) return
        this.player?.setLoaderSuppressed?.(false)
        if (this.speechEnabled && this.media.paused && !this._interruptRequested) {
          this.media.play()
        }
      }
      utterance.onerror = () => {
        if (token !== this._speechToken) return
        this.player?.setLoaderSuppressed?.(false)
      }
      this.synth.speak(utterance)
    }

  isSpeaking() {
    return !!this.synth?.speaking
  }

  interruptSpeechForPlayback() {
    this._interruptRequested = true
    this._speechToken += 1
    this.synth.cancel()
    this.player?.setLoaderSuppressed?.(false)
  }
  
  // AD button
  toggleSpeech() {
      this.speechEnabled = !this.speechEnabled
      if (!this.speechEnabled) {
        this._interruptRequested = true
        this._speechToken += 1
        this.synth.cancel()
        this.player?.setLoaderSuppressed?.(false)
      }
    }
  
  isSpeechEnabled() {
      return this.speechEnabled
    }
  
  // DD button
  toggleText() {
    if (this.textEnabled) {
      this.closeTextPanel()
    } else {
      this.openTextPanel()
    }
  }

  isTextEnabled() {
      return this.textEnabled
    }
  
}