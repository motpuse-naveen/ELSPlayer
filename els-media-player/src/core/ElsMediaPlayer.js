import HlsAdapter from "../streaming/HlsAdapter";
import { Icons } from "../ui/icons";
import { normalizeTranscriptTrackMode } from "../config/transcriptTrackMode.js";

export default class ElsMediaPlayer {
  static _idCounter = 0;

  constructor(media) {
    if (!media) {
      throw new Error("ElsMediaPlayer requires a media element.");
    }
    this.streaming = null;
    this.media = media;
    this.type = media.tagName.toLowerCase();

    // Ensure every media element has a stable id for ARIA/linking hooks.
    // Needed for settings/transcript/dialog ids when source markup omits id.
    if (!this.media.id) {
      ElsMediaPlayer._idCounter += 1;
      this.media.id = `els-media-${ElsMediaPlayer._idCounter}`;
    }
    // Apply recommended attributes for remote streaming
    if (this.type === "video") {
      if (!this.media.preload) {
        this.media.preload = "metadata";
      }

      if (!this.media.hasAttribute("crossorigin")) {
        this.media.setAttribute("crossorigin", "anonymous");
      }

      if (!this.media.hasAttribute("playsinline")) {
        this.media.setAttribute("playsinline", "");
      }
    }

    // player container
    //this.container = media.closest(".els-player");
    this.container = media.closest(".els-player") || media.parentElement;

    this.state = {
      playing: false,
      currentTime: 0,
      duration: 0,
      volume: media.volume,
    };

    /**
     * Which cues populate the transcript when built from native text tracks:
     * "captions" (default), "descriptions", or "both".
     * Set via data-transcript-tracks on the media element or assign before init().
     */
    this.transcriptTrackMode = normalizeTranscriptTrackMode(
      media.dataset?.transcriptTracks
    );
  }

  init() {
    this.buildStructure();
    this.applyMediaTypeClass();
    this.applyAudioFallbackArtwork();
    this.attachEvents();
    this.attachViewportEvents();

    const source = this.detectSource();
    if (source) {
      this.loadSource(source.src, source.type);
    }

    this.attachLoadingEvents();
  }

  attachViewportEvents() {
    if (this._onViewportChange) return;

    // Keep transcript/DD-driven layout behavior in sync on resize/rotation.
    this._onViewportChange = () => {
      if (this._viewportTicking) return;
      this._viewportTicking = true;
      requestAnimationFrame(() => {
        this._viewportTicking = false;
        this.updatePanelsOpenState();
      });
    };

    window.addEventListener("resize", this._onViewportChange);
    window.addEventListener("orientationchange", this._onViewportChange);
  }

  /**
   * Use stacked transcript/DD outside fullscreen for Apple Books (narrow split column in EPUB).
   * Detection order:
   * 1) EPUB: navigator.epubReadingSystem.name (Apple implements this in Books; works when UA matches Safari).
   * 2) Optional markup: data-els-host="books" for non-EPUB WebViews or tests.
   * 3) UA: Books/iBooks tokens, then WebKit in-app heuristics (Version/ omitted, etc.).
   */
  isAppleBooks() {
    const fromMarkup = (
      this.container?.dataset?.elsHost ??
      this.media?.dataset?.elsHost ??
      ""
    )
      .toLowerCase()
      .trim();
    if (fromMarkup === "books" || fromMarkup === "apple-books") return true;

    try {
      const rs =
        typeof navigator !== "undefined" ? navigator.epubReadingSystem : null;
      const rsName =
        rs && typeof rs.name === "string" ? rs.name.toLowerCase() : "";
      if (
        rsName &&
        (/ibooks|apple\s*books|applebooks/i.test(rsName) ||
          rsName === "com.apple.ibooks")
      ) {
        return true;
      }
    } catch {
      /* ignore */
    }

    const ua = navigator.userAgent || "";
    if (/Books/i.test(ua) || /iBooks/i.test(ua)) return true;

    if (!/AppleWebKit/i.test(ua)) return false;
    if (/CriOS|FxiOS|EdgiOS|OPT\/|OPR\//i.test(ua)) return false;

    // iPhone / iPod / classic iPad UA, or iOS-style Mobile/… token, or iPadOS “desktop” Safari.
    const touchMac =
      typeof navigator !== "undefined" &&
      /Macintosh/i.test(ua) &&
      navigator.maxTouchPoints > 1;
    const isAppleTouchUa =
      /iPhone|iPod|iPad/i.test(ua) ||
      /Mobile[\/\s]/i.test(ua) ||
      touchMac;
    if (!isAppleTouchUa) return false;

    // Stock Mobile Safari almost always includes "Version/"; many in-app WKWebViews omit it.
    if (!/Version\//i.test(ua)) return true;
    // Older / alternate webviews: Version present but no Safari token.
    return !/Safari/i.test(ua);
  }

  updatePanelsOpenState() {
    //debugger;
    if (!this.container?.classList) return;
    const transcriptOpen = !!this.transcript?.isVisible?.();
    const ddOpen = !!this.audioDescription?.isTextEnabled?.();
    const open = transcriptOpen || ddOpen;
    this.container.classList.toggle("els-panels-open", open);
    this.container.classList.toggle("els-transcript-open", transcriptOpen);
    this.container.classList.toggle("els-dd-open", ddOpen);

    // Decide side vs stacked layout.
    // In fullscreen: use side layout whenever transcript/DD is open.
    // Outside fullscreen: need enough horizontal room. Default .els-player is 740px
    // until els-layout--side applies (then it can grow to max-width 1140px), so
    // using only container width never reaches enableAt in Chrome — use parent /
    // viewport for non-Books. In Apple Books, use container only so a wide
    // ancestor does not force side layout in a narrow split column.
    const inFullscreen = this.isFullscreen();
    const inAppleBooks = this.isAppleBooks();
    const containerWidth = this.container.getBoundingClientRect().width;
    const parentEl = this.container.parentElement || this.container;
    const parentWidth = parentEl.getBoundingClientRect().width;
    const viewportW =
      typeof window !== "undefined" ? window.innerWidth : parentWidth;
    const availableWidth = Math.min(parentWidth, viewportW);
    const widthForSide = inAppleBooks
      ? containerWidth
      : Math.max(containerWidth, availableWidth);
    const enableAt = 1000;
    const shouldUseSide =
      open && (inFullscreen || (!inAppleBooks && widthForSide >= enableAt));
    this.container.classList.toggle("els-layout--side", shouldUseSide);

    // Prevent side panels from stretching the player height.
    // In side/fullscreen layouts, cap panel column height to a stable
    // "player visible area" = media height + controls height.
    const panelsEl = this.layoutPanels;
    if (!panelsEl) return;

    const sideLike =
      this.container.classList.contains("els-layout--side") || inFullscreen;

    if (open && sideLike) {
      let mediaHeight = 0;
      if(this.type === "video"){
      const mediaAreaEl = this.media || this.wrapper;
      mediaHeight = mediaAreaEl?.getBoundingClientRect?.().height || 0;
      }
      else{
        mediaHeight = 102;
      }
      const controlsHeight =
        this.container
          ?.querySelector(".els-controls")
          ?.getBoundingClientRect?.().height || 0;
      if (mediaHeight <= 0) {
        mediaHeight = this.layoutMain?.getBoundingClientRect?.().height || 0;
      }
      const cap = mediaHeight + controlsHeight;
      if (cap > 0) {
        panelsEl.style.maxHeight = `${Math.round(cap)}px`;
      }
    } else {
      panelsEl.style.maxHeight = "";
    }
  }

  applyMediaTypeClass() {
    if (!this.container || !this.container.classList) return;

    this.container.classList.remove("els-video", "els-audio");

    if (this.type === "video") {
      this.container.classList.add("els-video");
    } else if (this.type === "audio") {
      this.container.classList.add("els-audio");
    }
  }

  applyAudioFallbackArtwork() {
    if (this.type !== "audio") return;
    if (!this.wrapper) return;

    const posterMode = (
      this.media.getAttribute("data-poster") || ""
    ).toLowerCase();
    const shouldUseFallback =
      posterMode === "fallback" || posterMode === "default" || posterMode === "";
    if (!shouldUseFallback) return;

    // Don't duplicate if init() is called more than once
    if (this.wrapper.querySelector(".els-audio-fallback")) return;

    const svg = Icons.audioFallback;
    if (!svg) return;

    const fallback = document.createElement("div");
    fallback.className = "els-audio-fallback";
    fallback.setAttribute("aria-hidden", "true");
    fallback.innerHTML = svg;

    // Insert above <audio> to behave like a poster area
    this.wrapper.insertBefore(fallback, this.media);
  }

  buildStructure() {
    // prevent double wrapping
    /*if (this.container.querySelector(".els-media-wrapper")) {
      this.wrapper = this.container.querySelector(".els-media-wrapper");
      return;
    }*/
    if (this.container.querySelector(".els-video-component")) {
      this.viewVideo = this.container.querySelector(".els-video-component");
      return;
    }

    // Layout wrapper (main + panels)
    const layout = document.createElement("div");
    layout.className = "els-layout";

    const layoutMain = document.createElement("div");
    layoutMain.className = "els-layout-main";

    const layoutPanels = document.createElement("div");
    layoutPanels.className = "els-layout-panels";

    layout.appendChild(layoutMain);
    layout.appendChild(layoutPanels);

    // Insert layout as early as possible near the media element
    // so existing markup order remains intuitive.
    this.media.parentNode.insertBefore(layout, this.media);

    this.layout = layout;
    this.layoutMain = layoutMain;
    this.layoutPanels = layoutPanels;

    // create video view
    const videoComponent = document.createElement("div");
    videoComponent.className = "els-video-component els-fade-panel";

    const wrapper = document.createElement("div");
    wrapper.className = "els-media-wrapper";

    // move media into wrapper
    layoutMain.appendChild(videoComponent);
    videoComponent.appendChild(wrapper);
    wrapper.appendChild(this.media);

    this.videoComponent = videoComponent;
    this.wrapper = wrapper;

    const spinner = document.createElement("div");
    spinner.className = "els-loading-spinner";
    spinner.innerHTML = `
      <div class="els-spinner"></div>
    `;

    wrapper.appendChild(spinner);

    this.spinner = spinner;

    const announcer = document.createElement("div");
    announcer.className = "els-sr-announcer";
    announcer.setAttribute("aria-live", "polite");
    announcer.setAttribute("aria-atomic", "true");

    this.container.appendChild(announcer);
    this.announcer = announcer;

    // create hidden view
    const thumbComponent = document.createElement("div");
    thumbComponent.className = "els-thumb-component els-fade-panel els-hidden";

    this.container.appendChild(thumbComponent);
    this.thumbComponent = thumbComponent;

    this.buildHiddenUI(); // 👈 create UI inside it
  }

  buildHiddenUI() {
    const el = this.thumbComponent;

    el.innerHTML = `
      <div class="els-hidden-thumb">
        <img class="els-hidden-thumb-img" alt=""/>
      </div>
      <div class="els-hidden-title"></div>
      <div class="els-hidden-button">
          <button class="els-show-video">Show Video</button>
      </div>
    `;

    const title = this.media.getAttribute("data-title") || "Video Caption";

    el.querySelector(".els-hidden-title").textContent = title;

    el.querySelector(".els-show-video").addEventListener("click", () => {
      this.toggleVideoView(false);
    });

    this.setHiddenThumbnail();
  }

  setHiddenThumbnail() {
    const img = this.thumbComponent.querySelector(".els-hidden-thumb-img");
    const poster = this.media.getAttribute("poster");

    if (poster) {
      img.src = poster;
      img.removeAttribute("aria-hidden");
    } else {
      // fallback SVG
      const svg = Icons.videoFallback;
      img.src =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      img.setAttribute("aria-hidden", "true");
    }
  }

  toggleVideoView(hide) {
    if (this.type !== "video") return;

    // Prevent overlapping transitions (double-clicks, rapid toggles)
    if (this._videoViewTransitioning) return;
    this._videoViewTransitioning = true;
  
    if (hide) {
      this.pause(); // keep position
    }

    // Hide/show the entire layout region (video + controls + panels) when available.
    // "Hide Video" means hide everything related to the player UI.
    const videoEl = this.layout || this.layoutMain || this.videoComponent;
    const thumbEl = this.thumbComponent;
    const fadeOutEl = hide ? videoEl : thumbEl;

    const focusShowButton = () => {
      const btn = thumbEl?.querySelector(".els-show-video");
      if (btn) btn.focus();
    };

    const focusSettingsButton = () => {
      const settingsBtn = this.container?.querySelector(
        ".els-controls .els-settings"
      );
      if (settingsBtn) settingsBtn.focus();
    };

    const finish = () => {
      if (hide) {
        this.container?.classList.add("els-video-hidden-state");
        videoEl.classList.add("els-hidden");
        thumbEl.classList.remove("els-hidden");
        focusShowButton();
      } else {
        this.container?.classList.remove("els-video-hidden-state");
        thumbEl.classList.add("els-hidden");
        videoEl.classList.remove("els-hidden");
        focusSettingsButton();
        this.updatePanelsOpenState();
      }

      // Keep settings "Hide Video" toggle state in sync regardless of which
      // control triggered the transition (settings button vs hidden-view button).
      const hideBtn = this.container?.querySelector(".els-controls .els-hide-video");
      if (hideBtn) {
        hideBtn.classList.toggle("active", hide);
        hideBtn.setAttribute("aria-pressed", String(hide));
      }

      videoEl.classList.remove("els-fade-out");
      thumbEl.classList.remove("els-fade-out");

      this.announce(hide ? "Video hidden" : "Video shown");
      this._videoViewTransitioning = false;
    };

    // Prepare: ensure both elements participate in transition
    if (hide) {
      thumbEl.classList.remove("els-hidden");
      thumbEl.classList.add("els-fade-out"); // start hidden, then fade in
      videoEl.classList.remove("els-hidden");

      requestAnimationFrame(() => {
        // fade video out, fade thumb in
        videoEl.classList.add("els-fade-out");
        thumbEl.classList.remove("els-fade-out");
      });
    } else {
      videoEl.classList.remove("els-hidden");
      videoEl.classList.add("els-fade-out"); // start hidden, then fade in
      thumbEl.classList.remove("els-hidden");

      requestAnimationFrame(() => {
        // fade thumb out, fade video in
        thumbEl.classList.add("els-fade-out");
        videoEl.classList.remove("els-fade-out");
      });
    }

    // If reduced motion or transition doesn't fire, complete via timeout.
    const transitionMs = 220;
    let done = false;
    const completeOnce = () => {
      if (done) return;
      done = true;
      clearTimeout(timeoutId);
      finish();
    };

    const onFadeOutEnd = (e) => {
      if (e.propertyName !== "opacity") return;
      if (e.target !== fadeOutEl) return;
      completeOnce();
    };

    const timeoutId = setTimeout(() => {
      completeOnce();
    }, transitionMs + 120);

    fadeOutEl.addEventListener("transitionend", onFadeOutEnd, { once: true });
  }

  attachEvents() {
    this.media.addEventListener("play", () => {
      this.state.playing = true;
    });

    this.media.addEventListener("pause", () => {
      this.state.playing = false;
    });

    this.media.addEventListener("timeupdate", () => {
      this.state.currentTime = this.media.currentTime;
    });

    this.media.addEventListener("loadedmetadata", () => {
      this.state.duration = this.media.duration;
    });

    this.media.addEventListener("error", () => {
      const error = this.media.error;
      if (!error) return;
      console.error("Media error:", error.code);
    });
  }

  attachLoadingEvents() {
    const showSpinner = () => {
      if (this._suppressLoader) return;
      if (this.media.paused) return;
      if (this.spinner) {
        this.spinner.classList.add("active");
      }
    };

    const hideSpinner = () => {
      if (this.spinner) {
        this.spinner.classList.remove("active");
      }
    };

    this.media.addEventListener("waiting", showSpinner);
    //this.media.addEventListener("stalled", showSpinner);
    //this.media.addEventListener("seeking", showSpinner);

    this.media.addEventListener("playing", hideSpinner);
    this.media.addEventListener("pause", hideSpinner);
    this.media.addEventListener("canplay", hideSpinner);
    this.media.addEventListener("seeked", hideSpinner);
  }

  setLoaderSuppressed(suppressed) {
    this._suppressLoader = !!suppressed;
    if (suppressed && this.spinner) {
      this.spinner.classList.remove("active");
    }
  }

  showError(message) {
    let errorBox = this.wrapper.querySelector(".els-error");

    if (!errorBox) {
      errorBox = document.createElement("div");
      errorBox.className = "els-error";
      this.wrapper.appendChild(errorBox);
    }

    errorBox.textContent = message;
  }

  play() {
    const playPromise = this.media.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (err?.name === "NotSupportedError") {
          this.showError("This media source is not supported.");
          return;
        }
        // Swallow play promise rejections from browser policy/state races.
        console.warn("Play interrupted:", err?.name || err);
      });
    }
  }
  pause() {
    this.media.pause();
  }
  togglePlay() {
    // Guard against duplicate touch/click event sequences in some WebViews
    // (can trigger immediate play->pause on a single tap).
    const now = Date.now();
    if (this._lastTogglePlayAt && now - this._lastTogglePlayAt < 220) {
      return;
    }
    this._lastTogglePlayAt = now;

    if (this.media.paused) {
      // If AD speech is currently speaking, user-initiated play should
      // interrupt speech first to avoid overlapping audio streams.
      const ad = this.audioDescription;
      if (ad?.isSpeechEnabled?.() && ad?.isSpeaking?.()) {
        ad.interruptSpeechForPlayback?.();
      }
      this.play();
    } else {
      this.pause();
    }
  }

  reset() {
    if (this.media.currentTime === 0) return;
    this.media.pause();
    this.media.currentTime = 0;
  }

  seek(time) {
    this.media.currentTime = time;
  }

  setVolume(volume) {
    this.media.volume = volume;
    this.state.volume = volume;
  }

  skip(seconds) {
    const current = Number(this.media.currentTime) || 0;
    let newTime = current + seconds;
    if (newTime < 0) {
      newTime = 0;
    }
    const duration = this.media.duration;
    let maxTime = duration && isFinite(duration) && duration > 0 ? duration : 0;
    const ranges = this.media.seekable;
    if ((!maxTime || !isFinite(maxTime)) && ranges && ranges.length > 0) {
      const end = ranges.end(ranges.length - 1);
      if (end && isFinite(end) && end > 0) {
        maxTime = end;
      }
    }
    if (maxTime && newTime > maxTime) {
      newTime = maxTime;
    }
    this.media.currentTime = newTime;
  }

  toggleMute() {
    const wasMuted = this.media.muted;
    this.media.muted = !this.media.muted;
    // If unmuting while volume is still 0, restore audible level (matches slider-at-zero UX).
    if (!this.media.muted && wasMuted) {
      const v = this.media.volume;
      if (v === 0 || v < 0.0001) {
        this.setVolume(0.2);
      }
    }
  }
  toggleLoop() {
    this.media.loop = !this.media.loop;
  }
  setPlaybackRate(rate) {
    this.media.playbackRate = rate;
  }

  toggleFullscreen() {
    if (this.type !== "video") return;

    const el = this.container; //".Els-Player"

    if (!document.fullscreenElement) {
      if (el.requestFullscreen) {
        el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
    }
  }

  isFullscreen() {
    return document.fullscreenElement === this.container;
  }

  loadSource(url, type = "video/mp4") {
    this.media.pause();

    const isHLS = url.endsWith(".m3u8") || type === "application/x-mpegURL";

    if (isHLS) {
      if (!this.streaming) {
        this.streaming = new HlsAdapter(this.media);
      }
      this.streaming.load(url);
    } else {
      if (this.streaming) {
        this.streaming.destroy();
        this.streaming = null;
      }
      this.media.src = url;
      this.media.load();
    }
  }

  detectSource() {
    const source = this.media.querySelector("source");

    if (!source) return null;

    const src = source.getAttribute("src");
    const type = source.getAttribute("type");

    // remove native source to prevent double loading
    source.remove();

    return { src, type };
  }

  announce(message) {
    if (!this.announcer) return;

    this.announcer.textContent = "";

    setTimeout(() => {
      this.announcer.textContent = message;
    }, 30);
  }
}
