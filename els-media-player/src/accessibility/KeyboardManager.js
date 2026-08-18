import { isControlDisabled, setToolbarToggleIcon } from "../ui/iconUtils.js";

export default class KeyboardManager {
  constructor(player) {
    this.player = player;
    this.media = player.media;
    this.handleKeyDown = this.handleKeyDown.bind(this);
  }

  init() {
    if (!this.player?.container) return;
    this.player.container.addEventListener("keydown", this.handleKeyDown);

    // Make the player region reachable before the inner controls.
    const el = this.player.container;
    if (!el.hasAttribute("tabindex")) {
      el.setAttribute("tabindex", "0");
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
    if (event.defaultPrevented) return;

    // Do not override typing in inputs or editable elements.
    if (this.isTextEntryTarget(target)) {
      return;
    }

    switch (key) {
      case " ":
      case "Spacebar": // older browsers
      case "Enter":
        this.handlePlayPauseToggle(event);
        break;
      case "Escape":
        this.handleEscape(event);
        break;
      default:
        this.handleShortcutCombination(event);
        break;
    }
  }

  isTextEntryTarget(target) {
    const tag = target?.tagName?.toLowerCase();
    const inputType = target?.type?.toLowerCase();
    return (
      (tag === "input" && inputType !== "range") ||
      tag === "textarea" ||
      tag === "select" ||
      target?.isContentEditable
    );
  }

  usesShortcutModifiers(event) {
    return event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey;
  }

  getShortcutCode(event) {
    if (event.code && /^Key[A-Z]$/.test(event.code)) {
      return event.code.slice(3).toLowerCase();
    }
    return event.key?.length === 1 ? event.key.toLowerCase() : "";
  }

  handleShortcutCombination(event) {
    if (!this.usesShortcutModifiers(event)) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.player.skip(-10);
      this.player.announce?.("Rewound 10 seconds");
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.player.skip(10);
      this.player.announce?.("Forwarded 10 seconds");
      return;
    }

    const shortcut = this.getShortcutCode(event);

    switch (shortcut) {
      case "p":
        event.preventDefault();
        this.player.togglePlay();
        break;
      case "m":
        event.preventDefault();
        this.activateControl(".els-mute");
        this.player.announce?.(this.media.muted ? "Muted" : "Unmuted");
        break;
      case "f":
        if (this.player.type === "video") {
          event.preventDefault();
          this.activateControl(".els-fullscreen");
        }
        break;
      case "c":
        if (this.player.captions) {
          event.preventDefault();
          this.activateControl(".els-cc");
          const on = this.player.captions.isEnabled();
          this.player.announce?.(
            on ? "Captions turned on" : "Captions turned off"
          );
        }
        break;
      case "t":
        if (this.player.transcript) {
          event.preventDefault();
          this.activateControl(".els-tr");
          const visible = this.player.transcript.isVisible();
          this.player.announce?.(
            visible ? "Transcript opened" : "Transcript closed"
          );
        }
        break;
      case "g":
        if (this.player.audioDescription) {
          event.preventDefault();
          this.activateControl(".els-dd");
          const on = this.player.audioDescription.isTextEnabled();
          this.player.announce?.(
            on ? "Detail description enabled" : "Detail description disabled"
          );
        }
        break;
      case "a":
        if (this.player.audioDescription) {
          event.preventDefault();
          this.activateControl(".els-ad");
          const on = this.player.audioDescription.isSpeechEnabled();
          this.player.announce?.(
            on ? "Audio description enabled" : "Audio description disabled"
          );
        }
        break;
      case "r":
        event.preventDefault();
        this.activateControl(".els-reset");
        this.player.announce?.("Playback reset");
        break;
      case "o":
        event.preventDefault();
        this.activateControl(".els-settings");
        this.player.announce?.("Settings");
        break;
      case "l":
        event.preventDefault();
        this.activateControl(".els-loop");
        this.player.announce?.(
          this.media.loop ? "Loop enabled" : "Loop disabled"
        );
        break;
      case "v":
        if (this.player.type === "video") {
          event.preventDefault();
          this.activateControl(".els-hide-video");
        }
        break;
      default:
        break;
    }
  }

  activateControl(selector) {
    const control = this.player.container.querySelector(selector);
    if (
      control &&
      !isControlDisabled(control) &&
      !control.classList.contains("els-hidden")
    ) {
      control.click();
      return true;
    }
    return false;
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

    if (this.player.transcript?.isVisible?.()) {
      this.player.transcript.close({ focusTrigger: true });
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    // Close settings panel if open
    const settingsPanel =
      this.player.container.querySelector(".els-settings-panel.active");
    const settingsBtn =
      this.player.container.querySelector(".els-settings");
    if (settingsPanel) {
      settingsPanel.classList.remove("active");
      if (settingsBtn) {
        settingsBtn.setAttribute("aria-expanded", "false");
        settingsPanel.setAttribute("aria-hidden", "true");
        setToolbarToggleIcon(settingsBtn, "settings", false);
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

