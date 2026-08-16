import { Icons } from "../ui/icons";
import {
  ensureSvgXmlns,
  normalizeSvgMarkup,
  setButtonIcon,
  setToolbarDisabledIcon,
  setToolbarToggleIcon,
} from "../ui/iconUtils.js";

/** Keep control visible but non-interactive when the feature is missing. */
function disableToolbarButton(btn, ariaLabel, pairName, tooltip) {
  if (!btn) return;
  btn.disabled = true;
  btn.removeAttribute("aria-pressed");
  btn.removeAttribute("aria-expanded");
  btn.removeAttribute("aria-controls");
  btn.classList.remove("active");
  btn.setAttribute("aria-label", ariaLabel);
  btn.setAttribute("data-tooltip", tooltip ?? ariaLabel);
  setToolbarDisabledIcon(btn, pairName);
}

const TooltipMessages = {
  adUnavailable:
    "Audio description not available. Videos without speech must include a descriptions track that describes the video content.",
  adRequiredNoCaptions:
    "Turn on audio description. Required for videos without speech or closed captions.",
};

export default class ControlsManager {
  constructor(player) {
    this.player = player;
    this.media = player.media;
  }

  formatTimeForAria(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) {
      return `${h} hour${h !== 1 ? "s" : ""} ${m} minute${
        m !== 1 ? "s" : ""
      } ${s} second${s !== 1 ? "s" : ""}`;
    }
    if (m > 0) {
      return `${m} minute${m !== 1 ? "s" : ""} ${s} second${
        s !== 1 ? "s" : ""
      }`;
    }
    return `${s} second${s !== 1 ? "s" : ""}`;
  }

  init() {
    // hide native controls
    this.media.controls = false;
    this.applyFallbackPoster();
    this.createControls();
    this.attachEvents();
  }

  applyFallbackPoster() {
    if (this.player.type !== "video") return;

    const posterMode = (
      this.media.getAttribute("data-poster") || ""
    ).toLowerCase();
    const shouldUseFallback =
      posterMode === "fallback" || posterMode === "default";

    if (!shouldUseFallback) return;

    // only apply fallback if poster is missing
    if (this.media.getAttribute("poster")) return;

    const svg = Icons.videoFallback;
    if (!svg) return;

    const encoded =
      "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

    this.media.setAttribute("poster", encoded);
  }

  createControls() {
    const controls = document.createElement("div");
    controls.className = "els-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Media controls");

    const isVideo = this.player.type === "video";

    const seekAriaLabel = isVideo
      ? "Video seek control"
      : "Audio seek control";

    controls.innerHTML = `
        <div class="els-row">
          <div class="els-progress-container els-ctrl-container">
            <div class="els-progress-bar" role="presentation">
              <div class="els-progress-buffered"></div>
              <div class="els-progress-played"></div>
              <div class="els-seek-tooltip" aria-hidden="true"></div>
              <input class="els-progress" type="range" min="0" max="100" value="0" role="slider" aria-label="${seekAriaLabel}"/>
            </div>
            <span class="els-time">
              <span class="els-time-current">0:00</span><span class="els-time-sep" aria-hidden="true"> / </span><span class="els-time-total">0:00</span>
            </span>
          </div>
        </div>
        <div class="els-row">
          <div class="section-left">
            <div class="group1">
              <button class="els-rewind els-btn-icon" aria-label="Rewind 10 seconds" aria-keyshortcuts="Alt+Shift+ArrowLeft" data-tooltip="Rewind 10 seconds"></button>
              <button class="els-play els-btn-icon" aria-label="Play" aria-keyshortcuts="Alt+Shift+P" data-tooltip="Play"></button>
              <button class="els-forward els-btn-icon" aria-label="Forward 10 seconds" aria-keyshortcuts="Alt+Shift+ArrowRight" data-tooltip="Forward 10 seconds"></button>
            </div>
            <button class="els-reset els-btn-icon" aria-label="Reset" aria-keyshortcuts="Alt+Shift+R" data-tooltip="Reset"></button>
            <div class="els-volume-container els-ctrl-container">
              <button class="els-mute els-btn-icon" aria-label="Mute" aria-pressed="false" aria-keyshortcuts="Alt+Shift+M" data-tooltip="Mute"></button>
              <div class="els-volume-tooltip-host" data-tooltip="Adjust volume">
              <input class="els-volume" type="range" 
                min="0" max="1" step="0.1"
                value="${this.media.volume}"
                aria-label="Adjust volume"
                role="slider"
                aria-valuemin="0"
                aria-valuemax="1"
                aria-valuenow="${this.media.volume}"/>
              </div>
            </div>
          </div>
          <div class="section-right">
            <button class="els-cc els-btn-icon" aria-label="Closed captions" aria-pressed="false" aria-keyshortcuts="Alt+Shift+C" data-tooltip="Turn on closed captions"></button>
            <button class="els-ad els-btn-icon" aria-label="Audio description" aria-pressed="false" aria-keyshortcuts="Alt+Shift+A" data-tooltip="Turn on audio description"></button>
            <button class="els-tr els-btn-icon" aria-label="Transcript" aria-expanded="false" aria-keyshortcuts="Alt+Shift+T" data-tooltip="Show transcript"></button>
            <div class="els-settings-container els-ctrl-container">
              <button class="els-settings els-btn-icon" aria-label="Settings" aria-keyshortcuts="Alt+Shift+O" data-tooltip="Settings"></button>
              <div class="els-settings-panel" role="region" aria-label="Playback settings">
                <div class="els-settings-main">
                  <div class="els-setting-item dd">
                    <span>Detail Description</span>
                    <button class="els-dd els-btn-toggle" aria-pressed="false" aria-label="Toggle detail description" aria-keyshortcuts="Alt+Shift+G"></button>
                  </div>
                  ${
                    isVideo
                      ? `<div class="els-setting-item hv">
                          <span>Hide Video</span>
                          <button class="els-hide-video els-btn-toggle" aria-pressed="false" aria-label="Hide video" aria-keyshortcuts="Alt+Shift+V"></button>
                        </div>`
                      : ""
                  }
                  ${
                    isVideo &&
                    this.player.captions
                      ? `<div class="els-setting-item cd">
                          <span>Captions over video</span>
                          <button type="button" class="els-captions-over els-btn-toggle" aria-pressed="false" aria-label="Show captions over video"></button>
                        </div>`
                      : ""
                  }
                  <div class="els-setting-item vl">
                    <span>${isVideo ? "Video Loop" : "Audio Loop"}</span>
                    <button class="els-loop els-btn-toggle" aria-pressed="false" aria-keyshortcuts="Alt+Shift+L" aria-label="${
                      isVideo ? "Toggle video loop" : "Toggle audio loop"
                    }"></button>
                  </div>
                  <div class="els-setting-item ps els-speed-menu">
                    <span>Playback Speed</span>
                    <button id="speed-trigger" class="els-speed-display" aria-haspopup="menu" aria-expanded="false" aria-controls="speed-menu" aria-label="Playback Speed" data-tooltip="Playback speed"><span class="els-speed-value">Normal</span><span class="els-speed-icon"></span></button>
                  </div>
                  <div class="els-setting-item els-shortcuts-menu">
                    <span>Keyboard Shortcuts</span>
                    <button class="els-shortcuts-display" aria-haspopup="dialog" aria-expanded="false" aria-label="View keyboard shortcuts">View</button>
                  </div>
                </div>
                <div id="speed-menu" class="els-speed-panel" role="menu" aria-labelledby="speed-trigger">
                  <div class="els-speed-panel-header">
                    <button class="els-back-btn" aria-label="Back to settings" data-tooltip="Back to settings"></button>
                    <span>Playback Speed</span>
                  </div>
                  <ul class="els-speed-options">
                    <li class="els-speed-option" data-speed="0.25" role="menuitemradio" aria-checked="false" tabindex="-1">0.25</li>
                    <li class="els-speed-option" data-speed="0.5" role="menuitemradio" aria-checked="false" tabindex="-1">0.50</li>
                    <li class="els-speed-option" data-speed="0.75" role="menuitemradio" aria-checked="false" tabindex="-1">0.75</li>
                    <li class="els-speed-option active" data-speed="1" role="menuitemradio" aria-checked="true" tabindex="0">Normal</li>
                    <li class="els-speed-option" data-speed="1.25" role="menuitemradio" aria-checked="false" tabindex="-1">1.25</li>
                    <li class="els-speed-option" data-speed="1.5" role="menuitemradio" aria-checked="false" tabindex="-1">1.50</li>
                    <li class="els-speed-option" data-speed="1.75" role="menuitemradio" aria-checked="false" tabindex="-1">1.75</li>
                    <li class="els-speed-option" data-speed="2" role="menuitemradio" aria-checked="false" tabindex="-1">2.00</li>
                  </ul>
                </div>
                <div class="els-shortcuts-panel" role="dialog" aria-modal="false" aria-label="Keyboard shortcuts" aria-hidden="true">
                  <div class="els-speed-panel-header">
                    <button class="els-shortcuts-back-btn" aria-label="Back to settings" data-tooltip="Back to settings"></button>
                    <span>Keyboard Shortcuts</span>
                  </div>
                  <div class="els-shortcuts-content">
                    <p class="els-shortcuts-note">Mac: Option + Shift + key. Windows/Linux: Alt + Shift + key.</p>
                    <dl class="els-shortcuts-list">
                      <dt>Space / Enter</dt><dd>Play or pause when focus is on the player region.</dd>
                      <dt>Option/Alt + Shift + P</dt><dd>Play or pause.</dd>
                      <dt>Option/Alt + Shift + Left Arrow</dt><dd>Rewind 10 seconds.</dd>
                      <dt>Option/Alt + Shift + Right Arrow</dt><dd>Forward 10 seconds.</dd>
                      <dt>Option/Alt + Shift + M</dt><dd>Mute or unmute.</dd>
                      <dt>Option/Alt + Shift + C</dt><dd>Toggle closed captions.</dd>
                      <dt>Option/Alt + Shift + T</dt><dd>Show or hide transcript.</dd>
                      <dt>Option/Alt + Shift + G</dt><dd>Toggle detail description text panel.</dd>
                      <dt>Option/Alt + Shift + A</dt><dd>Toggle audio description speech.</dd>
                      <dt>Option/Alt + Shift + R</dt><dd>Reset playback to the beginning.</dd>
                      <dt>Option/Alt + Shift + O</dt><dd>Open or close settings.</dd>
                      <dt>Option/Alt + Shift + L</dt><dd>Toggle loop.</dd>
                      <dt>Option/Alt + Shift + F</dt><dd>Toggle fullscreen for video players.</dd>
                      <dt>Option/Alt + Shift + V</dt><dd>Hide or show video for video players.</dd>
                      <dt>Escape</dt><dd>Close settings, panels, or exit fullscreen where applicable.</dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            ${
              isVideo
                ? `<button class="els-fullscreen els-btn-icon" aria-label="Fullscreen" aria-pressed="false" aria-keyshortcuts="Alt+Shift+F" data-tooltip="Enter fullscreen"></button>`
                : ""
            }
          </div>
        </div>
      `;

    // Prefer inserting controls into the main layout region (video left, panels right).
    const main = this.player.layoutMain;
    if (main) {
      main.appendChild(controls);
    } else {
      // Fallback for older structure
      const wrapper = this.player.container.querySelector(".els-media-wrapper");
      if (wrapper) wrapper.after(controls);
      else this.player.container.appendChild(controls);
    }
    this.controls = controls;
    this.injectIcons();

    const settingsBtn = controls.querySelector(".els-settings");
    const settingsPanel = controls.querySelector(".els-settings-panel");
    if (settingsBtn && settingsPanel) {
      const panelId = `${this.media.id || "els-media"}-settings-panel`;
      settingsPanel.id = panelId;
      settingsBtn.setAttribute("aria-controls", panelId);
      settingsBtn.setAttribute("aria-expanded", "false");
      settingsPanel.setAttribute("aria-hidden", "true");
    }

    // Ensure speed menu trigger/panel ids are unique per player instance.
    const speedTrigger = controls.querySelector("#speed-trigger");
    const speedMenuPanel = controls.querySelector("#speed-menu");
    if (speedTrigger && speedMenuPanel) {
      const baseId = this.media.id || "els-media";
      const speedTriggerId = `${baseId}-speed-trigger`;
      const speedMenuId = `${baseId}-speed-menu`;
      speedTrigger.id = speedTriggerId;
      speedTrigger.setAttribute("aria-controls", speedMenuId);
      speedMenuPanel.id = speedMenuId;
      speedMenuPanel.setAttribute("aria-labelledby", speedTriggerId);
    }

    const ccBtn = controls.querySelector(".els-cc");
    const adBtn = controls.querySelector(".els-ad");
    const trBtn = controls.querySelector(".els-tr");

    const captionsUnavailable = !this.media.querySelector('track[kind="captions"]');

    if (captionsUnavailable) {
      disableToolbarButton(
        ccBtn,
        "Closed captions",
        "cc",
        "Closed captions not available"
      );
    }

    const descTrack = this.media.querySelector('track[kind="descriptions"]');
    if (!descTrack) {
      if (this.player.type === "audio") {
        // Audio players: AD / Detail Description are not applicable, hide them.
        if (adBtn) adBtn.classList.add("els-hidden");

        const ddItem = controls.querySelector(".els-setting-item.dd");
        const ddToggle = controls.querySelector(".els-dd");
        if (ddItem) ddItem.classList.add("els-hidden");
        if (ddToggle) ddToggle.classList.add("els-hidden");
      } else {
        // Video players: keep controls visible, but disable them when unavailable.
        const adUnavailableTooltip = captionsUnavailable
          ? TooltipMessages.adUnavailable
          : undefined;
        disableToolbarButton(
          adBtn,
          "Audio description",
          "ad",
          captionsUnavailable
            ? TooltipMessages.adUnavailable
            : "Audio description not available"
        );

        const ddItem = controls.querySelector(".els-setting-item.dd");
        const ddToggle = controls.querySelector(".els-dd");
        if (ddItem) ddItem.classList.add("els-setting-unavailable");
        disableToolbarButton(
          ddToggle,
          "Detail description not available",
          undefined,
          adUnavailableTooltip
        );
      }
    }

    if (!this.player.transcript) {
      disableToolbarButton(
        trBtn,
        "Transcript",
        "transcript",
        "Transcript not available"
      );
    }
  }

  injectIcons() {
    const setIcon = (selector, icon) => {
      const el = this.controls.querySelector(selector);
      if (el) setButtonIcon(el, icon);
    };

    setIcon(".els-play", "play");
    setIcon(".els-rewind", "rewind2");
    setIcon(".els-forward", "forward2");
    setIcon(".els-reset", "stop_reset");
    setIcon(".els-mute", "mute1");
    setIcon(".els-cc", "cc");
    setIcon(".els-ad", "ad");
    setIcon(".els-tr", "transcript");
    setIcon(".els-settings", "settings");
    setIcon(".els-dd", "dd");
    setIcon(".els-hide-video", "hideVideo");
    setIcon(".els-captions-over", "dd");
    setIcon(".els-loop", "loop");
    setIcon(".els-fullscreen", "fullscreen");
    setIcon(".els-speed-icon", "right_arrow");
    setIcon(".els-back-btn", "left_arrow");
    setIcon(".els-shortcuts-back-btn", "left_arrow");
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  attachEvents() {
    const playBtn = this.controls.querySelector(".els-play");
    const progress = this.controls.querySelector(".els-progress");
    const progressBar = this.controls.querySelector(".els-progress-bar");
    const bufferedBar = this.controls.querySelector(".els-progress-buffered");
    const playedBar = this.controls.querySelector(".els-progress-played");

    const volume = this.controls.querySelector(".els-volume");
    const ccBtn = this.controls.querySelector(".els-cc");
    const adBtn = this.controls.querySelector(".els-ad");
    const ddBtn = this.controls.querySelector(".els-dd");
    const trBtn = this.controls.querySelector(".els-tr");
    const resetBtn = this.controls.querySelector(".els-reset");
    const rewindBtn = this.controls.querySelector(".els-rewind");
    const forwardBtn = this.controls.querySelector(".els-forward");
    const muteBtn = this.controls.querySelector(".els-mute");
    const loopBtn = this.controls.querySelector(".els-loop");
    const timeDisplay = this.controls.querySelector(".els-time");
    const timeCurrentEl = timeDisplay?.querySelector(".els-time-current");
    const timeTotalEl = timeDisplay?.querySelector(".els-time-total");

    const settingsBtn = this.controls.querySelector(".els-settings");
    const settingsPanel = this.controls.querySelector(".els-settings-panel");
    const fsBtn = this.controls.querySelector(".els-fullscreen");
    const hideBtn = this.controls.querySelector(".els-hide-video");
    const seekTooltip = this.controls.querySelector(".els-seek-tooltip");
    const progressContainer = this.controls.querySelector(
      ".els-progress-container"
    );

    if (ccBtn && this.player.captions) {
      const syncCcButton = () => {
        const on = this.player.captions.isEnabled();
        ccBtn.setAttribute("aria-label", "Closed captions");
        ccBtn.setAttribute("aria-pressed", String(on));
        ccBtn.setAttribute(
          "data-tooltip",
          on ? "Turn off closed captions" : "Turn on closed captions"
        );
        setToolbarToggleIcon(ccBtn, "cc", on);
      };
      syncCcButton();
      ccBtn.addEventListener("click", () => {
        this.player.captions.toggle();
        syncCcButton();
      });
    }

    if (adBtn && this.player.audioDescription) {
      const captionsUnavailable = !this.media.querySelector('track[kind="captions"]');
      const syncAdButton = () => {
        const on = this.player.audioDescription.isSpeechEnabled();
        const tooltip =
          !on && captionsUnavailable
            ? TooltipMessages.adRequiredNoCaptions
            : on
              ? "Turn off audio description"
              : "Turn on audio description";
        adBtn.setAttribute("aria-label", "Audio description");
        adBtn.setAttribute("aria-pressed", String(on));
        adBtn.setAttribute("data-tooltip", tooltip);
        setToolbarToggleIcon(adBtn, "ad", on);
      };
      syncAdButton();
      adBtn.addEventListener("click", () => {
        this.player.audioDescription.toggleSpeech();
        syncAdButton();
      });
    }

    if (ddBtn && this.player.audioDescription) {
      ddBtn.setAttribute("aria-label", "Toggle detail description");
      ddBtn.setAttribute(
        "aria-pressed",
        this.player.audioDescription.isTextEnabled()
      );
      ddBtn.addEventListener("click", () => {
        this.player.audioDescription.toggleText();
        const isDdEnabled = this.player.audioDescription.isTextEnabled();
        if (isDdEnabled) {
          ddBtn.classList.add("active");
        } else {
          ddBtn.classList.remove("active");
        }
        ddBtn.setAttribute("aria-pressed", isDdEnabled);
      });
    }

    const captionsOverBtn = this.controls.querySelector(".els-captions-over");
    if (
      captionsOverBtn &&
      this.player.captions &&
      this.player.type === "video"
    ) {
      const syncCaptionsOverToggle = () => {
        const overVideo = this.player.captions.isCaptionsOver();
        captionsOverBtn.setAttribute("aria-pressed", String(overVideo));
        captionsOverBtn.classList.toggle("active", overVideo);
        captionsOverBtn.setAttribute(
          "aria-label",
          overVideo ? "Show captions below video" : "Show captions over video"
        );
      };
      syncCaptionsOverToggle();
      captionsOverBtn.addEventListener("click", () => {
        this.player.captions.setCaptionsOver(!this.player.captions.isCaptionsOver());
        syncCaptionsOverToggle();
      });
    }

    if (trBtn && this.player.transcript) {
      const syncTrButton = () => {
        this.player.transcript.syncToolbarButton();
      };
      syncTrButton();
      trBtn.addEventListener("click", () => {
        this.player.transcript.toggle();
        syncTrButton();
      });
    }

    // play/pause
    if (playBtn) {
      playBtn.setAttribute("aria-label", this.media.paused ? "Play" : "Pause");
      playBtn.setAttribute(
        "data-tooltip",
        this.media.paused ? "Play" : "Pause"
      );
      playBtn.addEventListener("click", () => {
        this.player.togglePlay();
      });
      this.media.addEventListener("play", () => {
        //playBtn.textContent = "Pause";
        playBtn.innerHTML = normalizeSvgMarkup(Icons.pause);
        ensureSvgXmlns(playBtn);
        playBtn.setAttribute("aria-label", "Pause");
        playBtn.setAttribute("data-tooltip", "Pause");
        this.player.announce?.("Playing");
      });

      this.media.addEventListener("pause", () => {
        //playBtn.textContent = "Play";
        playBtn.innerHTML = normalizeSvgMarkup(Icons.play);
        ensureSvgXmlns(playBtn);
        playBtn.setAttribute("aria-label", "Play");
        playBtn.setAttribute("data-tooltip", "Play");
        this.player.announce?.("Paused");
      });
      // seek
      const getSeekMaxTime = () => {
        const duration = this.media.duration;
        if (duration && isFinite(duration) && duration > 0) return duration;
      
        const ranges = this.media.seekable;
        if (ranges && ranges.length > 0) {
          const end = ranges.end(ranges.length - 1);
          if (end && isFinite(end) && end > 0) return end;
        }
      
        return 0;
      };

      const safeSeek = (time) => {
        if (!isFinite(time)) return;
        this.player.seek(time);
      };

      const seekFromPercent = (percent) => {
        const maxTime = getSeekMaxTime();

        if (!maxTime || isNaN(maxTime) || maxTime <= 0) return;

        const num = Number(percent);
        if (isNaN(num)) return;

        const clamped = Math.max(0, Math.min(100, num));
        const time = (clamped / 100) * maxTime;

        if (!isNaN(time) && isFinite(time)) {
          safeSeek(time);
        }
      };

      progress.addEventListener("input", () => {
        seekFromPercent(progress.value);
      });

      progress.addEventListener("change", () => {
        seekFromPercent(progress.value);
      });

      progress.addEventListener("keydown", (event) => {
        const key = event.key;

        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
        if (event.altKey || event.shiftKey || event.ctrlKey || event.metaKey) {
          return;
        }

        const maxTime = getSeekMaxTime();
        if (!maxTime || isNaN(maxTime)) return;

        const current = Number(this.media.currentTime) || 0;
        let next = current;

        if (key === "ArrowLeft") next -= 5;
        if (key === "ArrowRight") next += 5;
        if (key === "Home") next = 0;
        if (key === "End") next = maxTime;

        next = Math.max(0, Math.min(maxTime, next));

        event.preventDefault();
        safeSeek(next);

        progress.value = String((next / maxTime) * 100);
      });

      // Explicit click/tap seek for WebViews with flaky range behavior.
      const seekAtClientX = (clientX) => {
        const rect = progressBar.getBoundingClientRect();
        if (!rect.width) return;
        const ratio = (clientX - rect.left) / rect.width;
        const clamped = Math.max(0, Math.min(1, ratio));
        const percent = clamped * 100;
        progress.value = String(percent);
        seekFromPercent(percent);
      };

      progressBar.addEventListener("mousedown", (event) => {
        seekAtClientX(event.clientX);
      });
      progressBar.addEventListener("touchstart", (event) => {
        const touch = event.touches?.[0];
        if (!touch) return;
        seekAtClientX(touch.clientX);
      });

      if (this.player.type === "video") {
        this.player.wrapper.addEventListener("click", (e) => {
          // Caption drag fires a synthetic click that bubbles; don't toggle play.
          if (e.target.closest(".els-captions-panel")) return;
          this.player.togglePlay();
        });

        this.player.wrapper.addEventListener("dblclick", (e) => {
          // ignore clicks on controls
          if (e.target.closest(".els-controls")) return;
          if (e.target.closest(".els-captions-panel")) return;
          this.player.toggleFullscreen();
        });
      }
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.player.reset();
      });
    }

    if (rewindBtn) {
      rewindBtn.addEventListener("click", () => {
        this.player.skip(-10);
      });
    }

    if (forwardBtn) {
      forwardBtn.addEventListener("click", () => {
        this.player.skip(10);
      });
    }

    const syncVolumeSliderFromMedia = () => {
      if (!volume) return;
      const v = this.media.volume;
      const rounded = Math.round(v * 10) / 10;
      const valueStr = String(rounded);
      volume.value = valueStr;
      volume.style.setProperty("--volume-percent", `${rounded * 100}%`);
      volume.setAttribute("aria-valuenow", valueStr);
      volume.setAttribute(
        "aria-valuetext",
        `${Math.round(rounded * 100)} percent`
      );
    };

    const syncMuteButtonUI = () => {
      if (!muteBtn) return;
      const muted = this.media.muted;
      muteBtn.innerHTML = normalizeSvgMarkup(muted ? Icons.unmute : Icons.mute1);
      ensureSvgXmlns(muteBtn);
      muteBtn.classList.toggle("unmute", muted);
      muteBtn.setAttribute("aria-label", "Mute");
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.setAttribute("data-tooltip", muted ? "Unmute" : "Mute");
    };

    this.media.addEventListener("volumechange", () => {
      syncMuteButtonUI();
      syncVolumeSliderFromMedia();
    });

    if (muteBtn) {
      syncMuteButtonUI();
      syncVolumeSliderFromMedia();
      muteBtn.addEventListener("click", () => {
        this.player.toggleMute();
        this.player.announce?.(this.media.muted ? "Muted" : "Unmuted");
      });
    }

    if (loopBtn) {
      loopBtn.addEventListener("click", () => {
        this.player.toggleLoop();
        if (this.media.loop) {
          loopBtn.classList.add("active");
          loopBtn.setAttribute("aria-pressed", "true");
        } else {
          loopBtn.classList.remove("active");
          loopBtn.setAttribute("aria-pressed", "false");
        }
      });
    }

    // progress update
    this.media.addEventListener("timeupdate", () => {
      if (!this.media.duration) return;
      const percent = (this.media.currentTime / this.media.duration) * 100;

      progress.value = percent;
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");
      progress.setAttribute("aria-valuenow", String(Math.round(percent)));
      progress.setAttribute(
        "aria-valuetext",
        `${this.formatTimeForAria(
          this.media.currentTime
        )} of ${this.formatTimeForAria(this.media.duration)}`
      );
      progress.setAttribute("aria-orientation", "horizontal");
      if (playedBar) {
        playedBar.style.width = percent + "%";
      }

      const current = this.formatTime(this.media.currentTime);
      const total = this.formatTime(this.media.duration);

      if (timeCurrentEl) timeCurrentEl.textContent = current;
      if (timeTotalEl) timeTotalEl.textContent = total;
    });

    const updateBuffered = () => {
      if (!this.media.duration || isNaN(this.media.duration)) return;
      if (this.media.buffered.length > 0) {
        const bufferedEnd = this.media.buffered.end(
          this.media.buffered.length - 1
        );

        const percent = Math.min(
          (bufferedEnd / this.media.duration) * 100,
          100
        );

        if (bufferedBar) {
          bufferedBar.style.width = percent + "%";
        }
      }
    };

    this.media.addEventListener("progress", updateBuffered);
    this.media.addEventListener("loadedmetadata", () => {
      const total = this.formatTime(this.media.duration);
      if (timeCurrentEl) timeCurrentEl.textContent = "0:00";
      if (timeTotalEl) timeTotalEl.textContent = total;
      progress.setAttribute(
        "aria-valuetext",
        `${this.formatTimeForAria(0)} of ${this.formatTimeForAria(
          this.media.duration
        )}`
      );
      updateBuffered();
    });

    // volume
    if (volume) {
      volume.addEventListener("input", (e) => {
        const vol = parseFloat(volume.value);
        this.player.setVolume(vol);
        if (vol === 0) {
          this.media.muted = true;
        } else {
          this.media.muted = false;
        }
        const value = e.target.value; // value is between 0 and 1
        const percent = value * 100 + "%";
        const volumeEl = e.target;
        volumeEl.style.setProperty("--volume-percent", percent);
        volumeEl.setAttribute("aria-valuenow", value);
        volumeEl.setAttribute(
          "aria-valuetext",
          `${Math.round(value * 100)} percent`
        );
      });
    }

    // Focus ring + hover / scrub timestamp tooltip on seek bar
    if (progress && progressBar) {
      const hideSeekTooltip = () => {
        seekTooltip?.classList.remove("els-seek-tooltip-visible");
      };

      const updateSeekTooltipFromSlider = () => {
        if (!seekTooltip) return;
        const dur = this.media.duration;
        const pct = Number(progress.value) / 100;
        const sec = dur && isFinite(dur) ? pct * dur : 0;
        seekTooltip.textContent = this.formatTime(sec);
        const percent = pct * 100;
        seekTooltip.style.left = `${percent}%`;
        seekTooltip.style.transform = "translateX(-50%)";
        seekTooltip.classList.add("els-seek-tooltip-visible");
      };

      progress.addEventListener("focus", () => {
        progressBar.classList.add("els-focus-visible");
        updateSeekTooltipFromSlider();
      });
      progress.addEventListener("blur", () => {
        progressBar.classList.remove("els-focus-visible");
        hideSeekTooltip();
      });

      if (seekTooltip) {
        const updateSeekTooltipAtClientX = (clientX) => {
          const rect = progressBar.getBoundingClientRect();
          if (rect.width <= 0) return;
          const ratio = (clientX - rect.left) / rect.width;
          const clamped = Math.min(1, Math.max(0, ratio));
          const dur = this.media.duration;
          const sec = dur && isFinite(dur) ? clamped * dur : 0;
          seekTooltip.textContent = this.formatTime(sec);
          seekTooltip.style.left = `${clamped * 100}%`;
          seekTooltip.classList.add("els-seek-tooltip-visible");
        };

        let seekScrubbing = false;

        progress.addEventListener("mousemove", (e) => {
          updateSeekTooltipAtClientX(e.clientX);
        });

        progress.addEventListener("mousedown", () => {
          seekScrubbing = true;
        });

        document.addEventListener("mouseup", () => {
          seekScrubbing = false;
          if (
            document.activeElement !== progress &&
            !progress.matches(":hover")
          ) {
            hideSeekTooltip();
          }
        });

        document.addEventListener("mousemove", (e) => {
          if (seekScrubbing) {
            updateSeekTooltipAtClientX(e.clientX);
          }
        });

        progressContainer?.addEventListener("mouseleave", () => {
          if (!seekScrubbing) {
            hideSeekTooltip();
          }
        });

        progress.addEventListener("input", () => {
          if (progress === document.activeElement) {
            updateSeekTooltipFromSlider();
          }
        });
      }
    }

    //Settings button
    if (settingsBtn) {
      const mainMenu = this.controls.querySelector(".els-settings-main");
      const speedPanel = this.controls.querySelector(".els-speed-panel");
      const settingsContainer = this.controls.querySelector(".els-settings-container");
      const ddToggle = this.controls.querySelector(".els-dd");
      const hideVideoToggle = this.controls.querySelector(".els-hide-video");
      const captionsOverToggle = this.controls.querySelector(".els-captions-over");
      const loopToggle = this.controls.querySelector(".els-loop");
      const speedMenu = this.controls.querySelector(".els-speed-display");
      const shortcutsMenu = this.controls.querySelector(".els-shortcuts-display");
      const shortcutsPanel = this.controls.querySelector(".els-shortcuts-panel");
      const shortcutsBackBtn = this.controls.querySelector(".els-shortcuts-back-btn");

      const syncSettingsButton = (active) => {
        settingsBtn.setAttribute("aria-expanded", String(active));
        settingsPanel.setAttribute("aria-hidden", String(!active));
        setToolbarToggleIcon(settingsBtn, "settings", active);
      };

      const closeSettingsPanel = ({ restoreFocus = false } = {}) => {
        if (!settingsPanel?.classList.contains("active")) return;
        settingsPanel.classList.remove("active");
        syncSettingsButton(false);
        resetSettingsToMainMenu();
        if (restoreFocus) settingsBtn.focus();
      };

      const resetSettingsToMainMenu = () => {
        if (speedPanel) speedPanel.classList.remove("active");
        if (shortcutsPanel) {
          shortcutsPanel.classList.remove("active");
          shortcutsPanel.setAttribute("aria-hidden", "true");
        }
        if (shortcutsMenu) shortcutsMenu.setAttribute("aria-expanded", "false");
        if (mainMenu) mainMenu.classList.remove("els-hidden");
      };

      const focusFirstSettingsControl = () => {
        const candidates = [
          ddToggle,
          hideVideoToggle,
          captionsOverToggle,
          loopToggle,
          speedMenu,
            shortcutsMenu,
        ].filter(Boolean);
        const firstVisible = candidates.find(
          (el) =>
            !el.disabled &&
            !el.classList.contains("els-hidden") &&
            !el.closest(".els-hidden")
        );
        firstVisible?.focus();
      };

      settingsBtn.addEventListener("click", () => {
        const active = settingsPanel.classList.toggle("active");
        syncSettingsButton(active);
        if (active) {
          focusFirstSettingsControl();
        } else {
          settingsBtn.focus();
        }
        if (!active) resetSettingsToMainMenu();
      });

      //Settings Panel option
      const speedOptions = this.controls.querySelectorAll(
        ".els-speed-options li.els-speed-option"
      );
      const speedLabel = this.controls.querySelector(".els-speed-value");
      const updateSpeedDisplayAriaLabel = () => {
        const rawValueText = speedLabel?.textContent?.trim() || "Normal";
        const numeric = Number.parseFloat(rawValueText);
        const valueText =
          Number.isFinite(numeric) && !rawValueText.toLowerCase().endsWith("x")
            ? `${rawValueText}x`
            : rawValueText;
        speedMenu.setAttribute(
          "aria-label",
          `Playback Speed, ${valueText} selected`
        );
      };
      // initialize label based on current playback rate
      speedLabel.textContent =
        this.media.playbackRate === 1
          ? "Normal"
          : this.media.playbackRate + "x";
      updateSpeedDisplayAriaLabel();

      const speedBackBtn = this.controls.querySelector(".els-back-btn");
      const speedOptionsContainer =
        this.controls.querySelector(".els-speed-options");

      speedMenu.addEventListener("click", () => {
        mainMenu.classList.add("els-hidden");
        speedPanel.classList.add("active");
        // focus the currently active speed option when panel opens
        const current = this.controls.querySelector(
          ".els-speed-options .els-speed-option.active"
        );
        if (current) {
          current.focus();
        }
      });

      speedBackBtn.addEventListener("click", () => {
        speedPanel.classList.remove("active");
        mainMenu.classList.remove("els-hidden");
        speedMenu.focus();
      });

      if (shortcutsMenu && shortcutsPanel) {
        shortcutsMenu.addEventListener("click", () => {
          mainMenu.classList.add("els-hidden");
          shortcutsPanel.classList.add("active");
          shortcutsPanel.setAttribute("aria-hidden", "false");
          shortcutsMenu.setAttribute("aria-expanded", "true");
          shortcutsBackBtn?.focus();
        });
      }

      if (shortcutsBackBtn && shortcutsPanel) {
        const closeShortcutsPanel = () => {
          shortcutsPanel.classList.remove("active");
          shortcutsPanel.setAttribute("aria-hidden", "true");
          shortcutsMenu?.setAttribute("aria-expanded", "false");
          mainMenu.classList.remove("els-hidden");
          shortcutsMenu?.focus();
        };

        shortcutsBackBtn.addEventListener("click", closeShortcutsPanel);
        shortcutsPanel.addEventListener("keydown", (event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          closeShortcutsPanel();
        });
      }

      const updateSpeedSelection = (newOption) => {
        const rate = parseFloat(newOption.dataset.speed);
        this.player.setPlaybackRate(rate);

        speedOptions.forEach((o) => {
          o.classList.remove("active");
          o.setAttribute("aria-checked", "false");
          o.setAttribute("tabindex", "-1");
        });

        newOption.classList.add("active");
        newOption.setAttribute("aria-checked", "true");
        newOption.setAttribute("tabindex", "0");

        speedLabel.textContent = newOption.textContent;
        updateSpeedDisplayAriaLabel();
      };

      speedOptions.forEach((option, index) => {
        if (parseFloat(option.dataset.speed) === this.media.playbackRate) {
          option.classList.add("active");
          option.setAttribute("aria-checked", "true");
          option.setAttribute("tabindex", "0");
        }

        option.addEventListener("click", () => {
          updateSpeedSelection(option);
          speedPanel.classList.remove("active");
          mainMenu.classList.remove("els-hidden");
          speedMenu.focus();
        });

        option.addEventListener("keydown", (event) => {
          const { key } = event;
          if (key === "ArrowDown") {
            event.preventDefault();
            const next = speedOptions[index + 1] || speedOptions[0];
            next.focus();
          } else if (key === "ArrowUp") {
            event.preventDefault();
            const prev =
              speedOptions[index - 1] || speedOptions[speedOptions.length - 1];
            prev.focus();
          } else if (key === "Enter" || key === " ") {
            event.preventDefault();
            updateSpeedSelection(option);
            speedPanel.classList.remove("active");
            mainMenu.classList.remove("els-hidden");
            speedMenu.focus();
          } else if (key === "Escape") {
            event.preventDefault();
            speedPanel.classList.remove("active");
            mainMenu.classList.remove("els-hidden");
            speedMenu.focus();
          }
        });
      });

      document.addEventListener("click", (e) => {
        if (!this.controls.contains(e.target)) {
          closeSettingsPanel();
        }
      });

      // Close when interacting with any control outside settings.
      this.controls.addEventListener("click", (e) => {
        if (!settingsPanel.classList.contains("active")) return;
        if (settingsContainer?.contains(e.target)) return;
        closeSettingsPanel();
      });

      // Close when keyboard focus moves to another control outside settings.
      this.controls.addEventListener("focusin", (e) => {
        if (!settingsPanel.classList.contains("active")) return;
        if (settingsContainer?.contains(e.target)) return;
        closeSettingsPanel();
      });

      settingsPanel.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    }

    if (fsBtn) {
      fsBtn.addEventListener("click", () => {
        this.player.toggleFullscreen();
      });

      document.addEventListener("fullscreenchange", () => {
        if (document.fullscreenElement === this.player.container) {
          fsBtn.innerHTML = normalizeSvgMarkup(Icons.fullscreen_exit);
          ensureSvgXmlns(fsBtn);
          fsBtn.classList.add("fullscreen");
          fsBtn.setAttribute("aria-label", "Fullscreen");
          fsBtn.setAttribute("aria-pressed", "true");
          fsBtn.setAttribute("data-tooltip", "Exit fullscreen");
          this.player.container.classList.add("els-fullscreen");
          this.player.announce?.("Entered fullscreen");
        } else {
          fsBtn.innerHTML = normalizeSvgMarkup(Icons.fullscreen);
          ensureSvgXmlns(fsBtn);
          fsBtn.classList.remove("fullscreen");
          fsBtn.setAttribute("aria-label", "Fullscreen");
          fsBtn.setAttribute("aria-pressed", "false");
          fsBtn.setAttribute("data-tooltip", "Enter fullscreen");
          this.player.container.classList.remove("els-fullscreen");
          this.player.announce?.("Exited fullscreen");
        }
        // Re-apply transcript/DD driven panel-layout logic after FS transitions.
        this.player.updatePanelsOpenState?.();
      });
    }

    if (hideBtn) {
      hideBtn.setAttribute("aria-label", "Hide video");
      hideBtn.setAttribute("aria-pressed", "false");

      hideBtn.addEventListener("click", async () => {
        const layout =
          this.player.layout ||
          this.player.layoutMain ||
          this.player.videoComponent;
        const isHidden = !layout.classList.contains("els-hidden");

        // Requirement: when hiding from fullscreen, exit fullscreen first.
        if (isHidden && this.player.isFullscreen?.()) {
          await new Promise((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              clearTimeout(timeoutId);
              resolve();
            };
            const onFsChange = () => {
              if (!this.player.isFullscreen?.()) {
                finish();
              }
            };
            const timeoutId = setTimeout(finish, 500);
            document.addEventListener("fullscreenchange", onFsChange, {
              once: true,
            });
            if (document.exitFullscreen) {
              document.exitFullscreen().catch(() => finish());
            } else {
              finish();
            }
          });
        }

        this.player.toggleVideoView(isHidden);
        hideBtn.setAttribute("aria-pressed", String(isHidden));
        if (isHidden) {
          hideBtn.classList.add("active");
        } else {
          hideBtn.classList.remove("active");
        }
      });
    }
  }
}
