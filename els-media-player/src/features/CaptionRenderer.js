export default class CaptionRenderer {

  constructor(player) {

    this.player = player
    this.media = player.media
    this.enabled = false
    /** Video only: captions overlay the frame (false = below video, the default). */
    this.captionsOver = false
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
    if (this.player.type === "video") {
      this.setCaptionsOver(this.media.dataset.captionsover === "true")
      this.attachCaptionVerticalDragVideo()
    }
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

  /** Video overlay captions: drag vertically inside the media wrapper (absolute bottom offset). */
  attachCaptionVerticalDragVideo() {
    const panel = this.captionPanel
    const wrapper = this.player.wrapper
    if (!panel || !wrapper) return

    let dragging = false
    let startClientY = 0
    let startBottomPx = 0
    let activePointerId = null
    let wasPlayingBeforeDrag = false

    const readBottomPx = () => {
      const raw = getComputedStyle(panel).bottom
      if (!raw || raw === "auto") return 0
      const n = parseFloat(raw)
      return Number.isFinite(n) ? n : 0
    }

    const setBottomPx = (px) => {
      const h = wrapper.clientHeight
      const ph = panel.offsetHeight || 32
      const maxBottom = Math.max(0, h - ph - 4)
      const clamped = Math.max(0, Math.min(maxBottom, px))
      panel.style.bottom = `${Math.round(clamped)}px`
    }

    const onPointerDown = (e) => {
      if (!this.enabled || !this.captionsOver) return
      if (e.button !== 0) return
      wasPlayingBeforeDrag = !this.media.paused
      if (wasPlayingBeforeDrag) {
        this.media.pause()
      }
      dragging = true
      activePointerId = e.pointerId
      startClientY = e.clientY
      startBottomPx = readBottomPx()
      panel.classList.add("els-captions-dragging")
      try {
        panel.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }

    const onPointerMove = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return
      e.preventDefault()
      const dy = startClientY - e.clientY
      setBottomPx(startBottomPx + dy)
    }

    const endDrag = (e) => {
      if (!dragging || e.pointerId !== activePointerId) return
      dragging = false
      activePointerId = null
      panel.classList.remove("els-captions-dragging")
      try {
        panel.releasePointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
      const shouldResume = wasPlayingBeforeDrag
      wasPlayingBeforeDrag = false
      if (shouldResume) {
        this.media.play().catch(() => {})
      }
    }

    panel.addEventListener("pointerdown", onPointerDown)
    panel.addEventListener("pointermove", onPointerMove, { passive: false })
    panel.addEventListener("pointerup", endDrag)
    panel.addEventListener("pointercancel", endDrag)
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
    if (this.player.type === "video" && this.captionPanel) {
      this.captionPanel.classList.remove("els-captions-dragging")
      this.captionPanel.style.bottom = ""
    }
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

  isCaptionsOver() {
    return this.captionsOver
  }

  setCaptionsOver(value) {
    const next = !!value
    this.captionsOver = next
    const container = this.player.container
    if (container && this.player.type === "video") {
      container.classList.toggle("els-captions-over", next)
    }
    if (!next && this.captionPanel) {
      this.captionPanel.style.bottom = ""
      this.captionPanel.classList.remove("els-captions-dragging")
    }
  }
}