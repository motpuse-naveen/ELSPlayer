import { Icons } from "../ui/icons";
export default class ControlsManager {
  constructor(player) {
    this.player = player;
    this.media = player.media;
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

    const posterMode = (this.media.getAttribute("data-poster") || "").toLowerCase();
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

    const isVideo = this.player.type === "video";

    controls.innerHTML = `
        <div class="els-row">
          <div class="els-progress-container els-ctrl-container">
            <div class="els-progress-bar">
              <div class="els-progress-buffered"></div>
              <div class="els-progress-played"></div>
              <input class="els-progress" type="range" min="0" max="100" value="0" aria-label="Seek">
            </div>
            <span class="els-time">0:00 / 0:00</span>
          </div>
        </div>
        <div class="els-row">
          <div class="section-left">
            <div class="group1">
              <button class="els-rewind els-btn-icon"></button>
              <button class="els-play els-btn-icon" aria-label="Play"></button>
              <button class="els-forward els-btn-icon"></button>
            </div>
            <button class="els-reset els-btn-icon" aria-label="Reset"></button>
            <div class="els-volume-container els-ctrl-container">
              <button class="els-mute els-btn-icon"></button>
              <input class="els-volume" type="range" 
                min="0" max="1" step="0.1"
                value="${this.media.volume}"
                aria-label="Volume">
            </div>
          </div>
          <div class="section-right">
            <button class="els-cc els-btn-icon" aria-label="Toggle captions"></button>
            <button class="els-ad els-btn-icon"></button>
            <button class="els-tr els-btn-icon"></button>
            <div class="els-settings-container els-ctrl-container">
              <button class="els-settings els-btn-icon" aria-label="Settings"></button>
              <div class="els-settings-panel">
                <div class="els-settings-main">
                  <div class="els-setting-item dd">
                    <span>Detail Description</span>
                    <button class="els-dd els-btn-toggle"></button>
                  </div>
                  ${
                    isVideo
                      ? `<div class="els-setting-item hv">
                          <span>Hide Video</span>
                          <button class="els-hide-video els-btn-toggle"></button>
                        </div>`
                      : ""
                  }
                  <div class="els-setting-item vl">
                    <span>${isVideo ? "Video Loop" : "Audio Loop"}</span>
                    <button class="els-loop els-btn-toggle"></button>
                  </div>
                  <div class="els-setting-item ps els-speed-menu">
                    <span>Playback Speed</span>
                    <button class="els-speed-display"><span class="els-speed-value">Normal</span><span class="els-speed-icon"></span></button>
                  </div>
                </div>
                <div class="els-speed-panel">
                  <div class="els-speed-panel-header">
                    <button class="els-back-btn"></button>
                    <span>Playback Speed</span>
                  </div>
                  <ul class="els-speed-options">
                    <li class="els-speed-option" data-speed="0.25">0.25</li>
                    <li class="els-speed-option" data-speed="0.5">0.50</li>
                    <li class="els-speed-option" data-speed="0.75">0.75</li>
                    <li class="els-speed-option active" data-speed="1">Normal</li>
                    <li class="els-speed-option" data-speed="1.25">1.25</li>
                    <li class="els-speed-option" data-speed="1.5">1.50</li>
                    <li class="els-speed-option" data-speed="1.75">1.75</li>
                    <li class="els-speed-option" data-speed="2">2.00</li>
                  </ul>
                </div>
              </div>
            </div>
            ${
              isVideo
                ? `<button class="els-fullscreen els-btn-icon" aria-label="Fullscreen"></button>`
                : ""
            }
          </div>
        </div>
      `;

    //this.player.container.appendChild(controls);
    const wrapper = this.player.container.querySelector(".els-media-wrapper");
    wrapper.after(controls);
    this.controls = controls;
    this.injectIcons();

    if (!this.media.querySelector('track[kind="captions"]')) {
      const ccBtn = controls.querySelector(".els-cc");
      if (ccBtn) ccBtn.classList.add("els-hidden");
    }
    // hide AD if descriptions not available
    const descTrack = this.media.querySelector('track[kind="descriptions"]');
    if (!descTrack) {
      const adBtn = controls.querySelector(".els-ad");
      if (adBtn) adBtn.classList.add("els-hidden");

      const ddItem = controls.querySelector(".els-setting-item.dd");
      if (ddItem) ddItem.classList.add("els-hidden");
    }

    if (!this.player.transcript) {
      const trBtn = controls.querySelector(".els-tr");
      if (trBtn) trBtn.classList.add("els-hidden");
    }
  }

  injectIcons() {
    const setIcon = (selector, icon) => {
      const el = this.controls.querySelector(selector);
      if (el && Icons[icon]) {
        el.innerHTML = Icons[icon];
      }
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
    setIcon(".els-loop", "loop");
    setIcon(".els-fullscreen", "fullscreen");
    setIcon(".els-speed-icon", "right_arrow");
    setIcon(".els-back-btn", "left_arrow");
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  attachEvents() {
    const playBtn = this.controls.querySelector(".els-play");
    const progress = this.controls.querySelector(".els-progress");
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

    const settingsBtn = this.controls.querySelector(".els-settings");
    const settingsPanel = this.controls.querySelector(".els-settings-panel");
    const fsBtn = this.controls.querySelector(".els-fullscreen");
    const hideBtn = this.controls.querySelector(".els-hide-video");

    if (ccBtn && this.player.captions) {
      ccBtn.setAttribute("aria-label", "Toggle closed captions");
      ccBtn.setAttribute("aria-pressed", this.player.captions.isEnabled());
      ccBtn.addEventListener("click", () => {
        this.player.captions.toggle();
        const isCcEnabled = this.player.captions.isEnabled();
        if (isCcEnabled) {
          ccBtn.classList.add("active"); // highlight CC button
        } else {
          ccBtn.classList.remove("active"); // remove highlight
        }
        ccBtn.setAttribute("aria-pressed", isCcEnabled);
      });
    }

    if (adBtn && this.player.audioDescription) {
      adBtn.setAttribute("aria-label", "Toggle audio description speech");
      adBtn.setAttribute(
        "aria-pressed",
        this.player.audioDescription.isSpeechEnabled()
      );
      adBtn.addEventListener("click", () => {
        this.player.audioDescription.toggleSpeech();
        const isAdEnabled = this.player.audioDescription.isSpeechEnabled();
        if (isAdEnabled) {
          adBtn.classList.add("active");
        } else {
          adBtn.classList.remove("active");
        }
        adBtn.setAttribute("aria-pressed", isAdEnabled);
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

    if (trBtn && this.player.transcript) {
      trBtn.setAttribute("aria-label", "Toggle transcript");
      trBtn.setAttribute("aria-pressed", this.player.transcript.isVisible());
      trBtn.addEventListener("click", () => {
        this.player.transcript.toggle();
        const isTrEnabled = this.player.transcript.isVisible();
        if (isTrEnabled) {
          trBtn.classList.add("active");
        } else {
          trBtn.classList.remove("active");
        }
        trBtn.setAttribute("aria-pressed", isTrEnabled);
      });
    }

    // play/pause
    if (playBtn) {
      playBtn.addEventListener("click", () => {
        this.player.togglePlay();
      });
      this.media.addEventListener("play", () => {
        //playBtn.textContent = "Pause";
        playBtn.innerHTML = Icons.pause;
      });

      this.media.addEventListener("pause", () => {
        //playBtn.textContent = "Play";
        playBtn.innerHTML = Icons.play;
      });
      // seek
      progress.addEventListener("input", () => {
        const time = (progress.value / 100) * this.media.duration;
        this.player.seek(time);
      });

      if (this.player.type === "video") {
        this.player.wrapper.addEventListener("click", () => {
          this.player.togglePlay();
        });

        this.player.wrapper.addEventListener("dblclick", (e) => {
          // ignore clicks on controls
          if (e.target.closest(".els-controls")) return;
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

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        this.player.toggleMute();
        if (this.media.muted) {
          //muteBtn.textContent = "Unmute";
          muteBtn.innerHTML = Icons.unmute;
          muteBtn.classList.add("unmute");
        } else {
          //muteBtn.textContent = "Mute";
          muteBtn.innerHTML = Icons.mute1;
          muteBtn.classList.remove("unmute");
        }
      });
    }

    if (loopBtn) {
      loopBtn.addEventListener("click", () => {
        this.player.toggleLoop();
        if (this.media.loop) {
          loopBtn.classList.add("active");
          //loopBtn.textContent = "Loop On";
        } else {
          loopBtn.classList.remove("active");
          //loopBtn.textContent = "Loop";
        }
      });
    }

    // progress update
    this.media.addEventListener("timeupdate", () => {
      if (!this.media.duration) return;
      const percent = (this.media.currentTime / this.media.duration) * 100;

      progress.value = percent;
      if (playedBar) {
        playedBar.style.width = percent + "%";
      }

      const current = this.formatTime(this.media.currentTime);
      const total = this.formatTime(this.media.duration);

      timeDisplay.textContent = `${current} / ${total}`;
    });

    const updateBuffered = () => {
      if (!this.media.duration) return;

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
      timeDisplay.textContent = `0:00 / ${total}`;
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
        e.target.style.setProperty("--volume-percent", percent);
      });
    }

    //Settings button
    if (settingsBtn) {
      const mainMenu = this.controls.querySelector(".els-settings-main");
      const speedPanel = this.controls.querySelector(".els-speed-panel");

      const resetSettingsToMainMenu = () => {
        if (speedPanel) speedPanel.classList.remove("active");
        if (mainMenu) mainMenu.classList.remove("els-hidden");
      };

      settingsBtn.addEventListener("click", () => {
        const active = settingsPanel.classList.toggle("active");
        settingsBtn.setAttribute("aria-expanded", active);
        if (active) {
          settingsBtn.classList.add("active");
        } else {
          settingsBtn.classList.remove("active");
        }
        if (!active) resetSettingsToMainMenu();
      });

      //Settings Panel option
      const speedOptions = this.controls.querySelectorAll(
        ".els-speed-options li.els-speed-option"
      );
      const speedLabel = this.controls.querySelector(".els-speed-value");
      // initialize label based on current playback rate
      speedLabel.textContent =
        this.media.playbackRate === 1
          ? "Normal"
          : this.media.playbackRate + "x";

      const speedMenu = this.controls.querySelector(".els-speed-display");
      const speedBackBtn = this.controls.querySelector(".els-back-btn");
      const speedOptionsContainer =
        this.controls.querySelector(".els-speed-options");

      speedMenu.addEventListener("click", () => {
        mainMenu.classList.add("els-hidden");
        speedPanel.classList.add("active");
      });

      speedBackBtn.addEventListener("click", () => {
        speedPanel.classList.remove("active");
        mainMenu.classList.remove("els-hidden");
      });

      speedOptions.forEach((option) => {
        if (parseFloat(option.dataset.speed) === this.media.playbackRate) {
          option.classList.add("active");
        }
        option.addEventListener("click", () => {
          const rate = parseFloat(option.dataset.speed);
          this.player.setPlaybackRate(rate);

          speedOptions.forEach((o) => o.classList.remove("active"));
          option.classList.add("active");

          speedLabel.textContent = option.textContent;

          speedPanel.classList.remove("active");
          mainMenu.classList.remove("els-hidden");
        });
      });

      document.addEventListener("click", (e) => {
        if (!this.controls.contains(e.target)) {
          settingsPanel.classList.remove("active");
          settingsBtn.classList.remove("active");
          settingsBtn.setAttribute("aria-expanded", "false");
          resetSettingsToMainMenu();
        }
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
          //fsBtn.textContent = "Exit FS";
          fsBtn.innerHTML = Icons.fullscreen_exit;
          fsBtn.classList.add("fullscreen");
          this.player.container.classList.add("els-fullscreen");
        } else {
          //fsBtn.textContent = "⛶";
          fsBtn.innerHTML = Icons.fullscreen;
          fsBtn.classList.remove("fullscreen");
          this.player.container.classList.remove("els-fullscreen");
        }
      });
    }

    if (hideBtn) {
      hideBtn.setAttribute("aria-label", "Hide video");
      hideBtn.setAttribute("aria-pressed", "false");
    
      hideBtn.addEventListener("click", () => {
        const isHidden = !this.player.videoComponent.classList.contains("els-hidden");
        loopBtn.classList.add("active");
        this.player.toggleVideoView(isHidden);    
        hideBtn.setAttribute("aria-pressed", isHidden);
      });
    }
  }
}
