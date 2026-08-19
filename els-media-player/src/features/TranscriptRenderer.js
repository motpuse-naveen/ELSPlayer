import { Icons } from "../ui/icons";
import { isControlDisabled, setToolbarToggleIcon } from "../ui/iconUtils.js";
import {
  normalizeTranscriptTrackMode,
  TRANSCRIPT_TRACK_BOTH,
  TRANSCRIPT_TRACK_CAPTIONS,
  TRANSCRIPT_TRACK_DESCRIPTIONS,
} from "../config/transcriptTrackMode.js";
export default class TranscriptRenderer {
  constructor(player) {
    this.player = player;
    this.media = player.media;
    this.visible = false;
    this.activeIndex = -1;
    this._trackRefreshBound = false;
  }

  init() {
    this.createContainer();

    // highlight listener must always exist
    this.media.addEventListener("timeupdate", () => {
      this.highlightCurrent();
    });
    // priority order
    const embedded = this.getEmbeddedTranscript();
    if (embedded) {
      this.renderProvidedTranscript(embedded);
      return;
    }

    const transcriptFile = this.media.dataset.transcript;
    if (transcriptFile) {
      this.loadTranscriptFile(transcriptFile);
      return;
    }

    this.generateTranscriptFromTracks();
  }

  createContainer() {
    
    const transcriptPanel = document.createElement("div");
    transcriptPanel.className = "els-transcript-panel";
    const panelId = `${this.media.id || "els-media"}-transcript-panel`;
    transcriptPanel.id = panelId;
    transcriptPanel.setAttribute("role", "region");
    transcriptPanel.setAttribute("aria-hidden", "true");
  
    // Header
    const header = document.createElement("div");
    header.className = "els-panel-header";
  
    const title = document.createElement("span");
    title.className = "els-panel-title";
    title.textContent = "Transcript";
    const titleId = `${this.media.id || "els-media"}-transcript-title`;
    title.id = titleId;
    transcriptPanel.setAttribute("aria-labelledby", titleId);
  
    const closeBtn = document.createElement("button");
    closeBtn.className = "els-panel-close els-tr-close";
    closeBtn.setAttribute("aria-label", "Close transcript");
    closeBtn.setAttribute("data-tooltip", "Close");
    closeBtn.innerHTML = Icons.panel_close;
  
    header.appendChild(title);
    header.appendChild(closeBtn);
  
    // Body (where transcript items go)
    const bodyWrap = document.createElement("div");
    bodyWrap.className = "els-trans-body-wrapper";
    const body = document.createElement("div");
    body.className = "els-panel-body";
    body.setAttribute("tabindex", "-1");
    body.setAttribute("aria-label", "Transcript");
  
    bodyWrap.appendChild(body);
    transcriptPanel.appendChild(header);
    transcriptPanel.appendChild(bodyWrap);

    const parent =
      this.player.layoutPanels || this.player.videoComponent || this.player.container;
    parent.appendChild(transcriptPanel);
  
    this.transcriptPanel = transcriptPanel;
    this.transcriptBody = body;
    this.closeBtn = closeBtn;

    closeBtn.addEventListener("click", () => {
      this.close({ focusTrigger: true });
    });

    transcriptPanel.addEventListener("keydown", (event) => {
      this.handlePanelKeyDown(event);
    });
  }

  getFocusableElements() {
    return [this.closeBtn, this.transcriptBody].filter(Boolean);
  }

  handlePanelKeyDown(event) {
    if (!this.visible) return;

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.close({ focusTrigger: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusables = this.getFocusableElements();
    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = document.activeElement;
    const onLast = active === last || last.contains(active);
    const onFirst = active === first;

    if (event.shiftKey) {
      if (onFirst || !this.transcriptPanel.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (onLast) {
      event.preventDefault();
      first.focus();
    }
  }

  close({ focusTrigger = false } = {}) {
    if (!this.visible && !this.transcriptPanel?.classList.contains("active")) {
      return;
    }
    this.visible = false;
    this.transcriptPanel?.classList.remove("active");
    this.transcriptPanel?.setAttribute("aria-hidden", "true");
    this.syncScrollableTabIndex();
    this.player?.updatePanelsOpenState?.();
    this.syncToolbarButton({ focus: focusTrigger });
  }

  getPanelId() {
    return (
      this.transcriptPanel?.id ||
      `${this.media.id || "els-media"}-transcript-panel`
    );
  }

  syncToolbarButton({ focus = false } = {}) {
    const trBtn = this.player?.container?.querySelector(".els-controls .els-tr");
    if (isControlDisabled(trBtn)) return;

    const on = this.visible;
    trBtn.removeAttribute("aria-pressed");
    trBtn.setAttribute("aria-label", "Transcript");
    trBtn.setAttribute("aria-expanded", String(on));
    trBtn.setAttribute("aria-controls", this.getPanelId());
    trBtn.setAttribute("data-tooltip", "Transcript");
    setToolbarToggleIcon(trBtn, "transcript", on);

    if (focus) {
      trBtn.focus();
    }
  }

  getEmbeddedTranscript() {
    const id = this.media.id + "-transcript";
    const el = document.getElementById(id);
    if (!el) return null;
    return el.textContent.trim();
  }

  loadTranscriptFile(url) {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url);
    xhr.onload = () => {
      const text = xhr.responseText;
      this.renderProvidedTranscript(text);
    };
    xhr.send();
  }

  parseTranscript(text) {
    const lines = text.split("\n");
    const entries = [];

    lines.forEach((line) => {
      line = line.trim();

      if (!line) return;

      // check if timestamp exists
      const match = line.match(/^(\d{2}:\d{2})\s+(.*)/);

      if (match) {
        entries.push({
          time: this.timeToSeconds(match[1]),
          text: match[2],
          seekable: true,
        });
      } else {
        // plain text line
        entries.push({
          time: null,
          text: line,
          seekable: false,
        });
      }
    });

    return entries;
  }

  timeToSeconds(time) {
    const parts = time.split(":");
    const minutes = parseInt(parts[0]);
    const seconds = parseInt(parts[1]);
    return minutes * 60 + seconds;
  }

  renderProvidedTranscript(text) {
    const entries = this.parseTranscript(text);
    this.renderTranscript(entries);
  }

  generateTranscriptFromTracks() {
    const entries = [];
    const mode = normalizeTranscriptTrackMode(this.player.transcriptTrackMode);
    const captions = this.player.captions?.track?.cues;
    const descriptions = this.player.audioDescription?.track?.cues;

    const useCaptions =
      mode === TRANSCRIPT_TRACK_CAPTIONS || mode === TRANSCRIPT_TRACK_BOTH;
    const useDescriptions =
      mode === TRANSCRIPT_TRACK_DESCRIPTIONS || mode === TRANSCRIPT_TRACK_BOTH;

    if (useCaptions && captions) {
      for (const cue of captions) {
        entries.push({
          time: cue.startTime,
          text: cue.text,
          seekable: true,
        });
      }
    }
    if (useDescriptions && descriptions) {
      for (const cue of descriptions) {
        entries.push({
          time: cue.startTime,
          text: cue.text,
          seekable: true,
        });
      }
    }
    entries.sort((a, b) => a.time - b.time);
    this.renderTranscript(entries);

    // In some WebViews/readers (including hosted EPUB platforms), VTT cues
    // become available asynchronously after init/metadata. Rebuild transcript
    // when tracks finish loading so panel is not left empty.
    if (!entries.length) {
      this.bindTrackRefreshEvents();
    }

    if (!this.player.media.readyState) {
      this.player.media.addEventListener("loadedmetadata", () => {
        this.generateTranscriptFromTracks();
      });

      return;
    }
  }

  bindTrackRefreshEvents() {
    if (this._trackRefreshBound) return;
    this._trackRefreshBound = true;

    const captionTrackEl = this.player.captions?.trackElement;
    const descriptionTrackEl = this.player.audioDescription?.trackElement;
    const captionTrack = this.player.captions?.track;
    const descriptionTrack = this.player.audioDescription?.track;

    const refresh = () => {
      this.generateTranscriptFromTracks();
    };

    captionTrackEl?.addEventListener("load", refresh);
    descriptionTrackEl?.addEventListener("load", refresh);
    captionTrack?.addEventListener?.("cuechange", refresh);
    descriptionTrack?.addEventListener?.("cuechange", refresh);
  }

  renderTranscript(entries) {
    this.items = []; // store transcript entries
    this.transcriptBody.innerHTML = "";

    entries.forEach((entry) => {
      const item = document.createElement("span");
      item.className = "els-transcript-item";
      item.textContent = entry.text;

      if (entry.seekable) {
        item.classList.add("seekable");
        //item.setAttribute("role", "button");
        //item.setAttribute("tabindex", "0");

        const seekToTime = () => {  
          if (typeof entry.time === "number") {
            this.media.currentTime = entry.time;
          }
        };

        item.addEventListener("click", seekToTime);
        item.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            seekToTime();
          }
        });
      }

      this.transcriptBody.appendChild(item);
      this.items.push({
        element: item,
        time: entry.time,
      });
    });

    this.hasTimestamps = entries.some((e) => e.time !== null);
  }

  refreshTranscriptOnDemand() {
    // If transcript is already populated, do not recompute.
    if (this.items?.length) return;

    const embedded = this.getEmbeddedTranscript();
    if (embedded) {
      this.renderProvidedTranscript(embedded);
      return;
    }

    const transcriptFile = this.media.dataset.transcript;
    if (transcriptFile) {
      this.loadTranscriptFile(transcriptFile);
      return;
    }

    this.generateTranscriptFromTracks();
  }

  syncScrollableTabIndex() {
    if (!this.transcriptBody) return;
    this.transcriptBody.setAttribute("tabindex", this.visible ? "0" : "-1");
  }

  toggle() {
    this.refreshTranscriptOnDemand();
    this.visible = !this.visible;

    if (this.visible) {
      this.transcriptPanel.classList.add("active");
      this.transcriptPanel.setAttribute("aria-hidden", "false");
      this.syncScrollableTabIndex();
      this.syncToolbarButton();
      // Show the panel column before focusing Close. In fullscreen the
      // transcript lives in .els-layout-panels, which is display:none until
      // els-panels-open is applied — focus would otherwise stay on Transcript.
      this.player?.updatePanelsOpenState?.();
      this.focusCloseButton();
    } else {
      this.close({ focusTrigger: true });
      return;
    }
  }

  focusCloseButton() {
    const btn = this.closeBtn;
    if (!btn) return;
    const tryFocus = () => {
      if (!this.visible) return;
      btn.focus();
    };
    tryFocus();
    if (document.activeElement === btn) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(tryFocus);
    });
  }

  isVisible() {
    return this.visible;
  }
  highlightCurrent() {
    if (!this.visible) return;
    if (!this.items) return;
    if (!this.hasTimestamps) return;

    const currentTime = this.media.currentTime;

    let newIndex = -1;

    for (let i = 0; i < this.items.length; i++) {
      const item = this.items[i];

      if (item.time === null) continue;

      if (currentTime >= item.time) {
        newIndex = i;
      }
    }

    if (newIndex === this.activeIndex) return;

    this.activeIndex = newIndex;

    this.items.forEach((item, index) => {
      if (index === newIndex) {
        item.element.classList.add("active");

        item.element.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
          })
      } else {
        item.element.classList.remove("active");
      }
    });
  }
}
