export default class KeyboardManager {
  constructor(player) {
    this.player = player;
    this.media = player.media;
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  init() {
    if (!this.player?.container) return;
    this.player.container.addEventListener("keydown", this.handleKeyDown);

    // Make container focusable if it is not already
    const el = this.player.container;
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "-1");
    }
    if (!el.hasAttribute("role")) {
      el.setAttribute("role", "region");
    }
    if (!el.getAttribute("aria-label")) {
      const title =
        this.media.getAttribute("data-title") || this.media.getAttribute("title");
      el.setAttribute("aria-label", title || "Media player");
    }
  }

  destroy() {
    if (!this.player?.container) return;
    this.player.container.removeEventListener("keydown", this.handleKeyDown);
  }

  handleKeyDown(event) {
    const { key, target } = event;

    // Do not override typing in inputs or editable elements
    const tag = target.tagName.toLowerCase();
    if (tag === "input" || tag === "textarea" || target.isContentEditable) {
      return;
    }

    switch (key) {
      case " ":
      case "Spacebar": // older browsers
      case "Enter":
        this.handlePlayPauseToggle(event);
        break;
      case "ArrowLeft":
        event.preventDefault();
        this.player.skip(-5);
        this.player.announce?.("Rewind 5 seconds");
        break;
      case "ArrowRight":
        event.preventDefault();
        this.player.skip(5);
        this.player.announce?.("Forward 5 seconds");
        break;
      case "ArrowUp":
        event.preventDefault();
        this.adjustVolume(0.1);
        break;
      case "ArrowDown":
        event.preventDefault();
        this.adjustVolume(-0.1);
        break;
      case "m":
      case "M":
        event.preventDefault();
        this.player.toggleMute();
        this.player.announce?.(
          this.media.muted ? "Muted" : "Unmuted"
        );
        break;
      case "f":
      case "F":
        // fullscreen only for video
        if (this.player.type === "video") {
          event.preventDefault();
          this.player.toggleFullscreen();
        }
        break;
      case "c":
      case "C":
        // captions
        if (this.player.captions) {
          event.preventDefault();
          this.player.captions.toggle();
          const on = this.player.captions.isEnabled();
          this.player.announce?.(
            on ? "Captions turned on" : "Captions turned off"
          );
        }
        break;
      case "t":
      case "T":
        if (this.player.transcript) {
          event.preventDefault();
          this.player.transcript.toggle();
          const visible = this.player.transcript.isVisible();
          this.player.announce?.(
            visible ? "Transcript opened" : "Transcript closed"
          );
        }
        break;
      case "d":
      case "D":
        if (this.player.audioDescription) {
          event.preventDefault();
          this.player.audioDescription.toggleText();
          const on = this.player.audioDescription.isTextEnabled();
          this.player.announce?.(
            on ? "Detail description enabled" : "Detail description disabled"
          );
        }
        break;
      case "Escape":
        this.handleEscape(event);
        break;
      default:
        break;
    }
  }

  handlePlayPauseToggle(event) {
    // Only treat Space/Enter as play/pause when not on a button or link,
    // because native buttons already handle those keys.
    const target = event.target;
    const tag = target.tagName.toLowerCase();
    if (tag === "button" || tag === "a") return;

    event.preventDefault();
    this.player.togglePlay();
  }

  handleEscape(event) {
    let handled = false;

    // Close settings panel if open
    const settingsPanel =
      this.player.container.querySelector(".els-settings-panel.active");
    const settingsBtn =
      this.player.container.querySelector(".els-settings");
    if (settingsPanel) {
      settingsPanel.classList.remove("active");
      if (settingsBtn) {
        settingsBtn.classList.remove("active");
        settingsBtn.setAttribute("aria-expanded", "false");
        settingsBtn.focus();
      }
      handled = true;
    }

    // Exit fullscreen if this player is fullscreen
    if (document.fullscreenElement === this.player.container) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      handled = true;
    }

    if (handled) {
      event.preventDefault();
    }
  }

  adjustVolume(delta) {
    let vol = this.media.volume + delta;
    vol = Math.min(1, Math.max(0, vol));
    this.player.setVolume(vol);
    if (vol === 0) {
      this.media.muted = true;
    } else {
      this.media.muted = false;
    }
    const percent = Math.round(vol * 100);
    this.player.announce?.(`Volume ${percent} percent`);
  }
}

