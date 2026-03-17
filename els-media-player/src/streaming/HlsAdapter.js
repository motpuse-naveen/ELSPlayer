export default class HlsAdapter {
  constructor(video) {
    this.video = video;
    this.hls = null;
  }

  load(url) {
    // Safari supports HLS natively
    if (this.video.canPlayType("application/vnd.apple.mpegurl")) {
      this.video.src = url;
      this.video.load();
      return;
    }

    // Use hls.js for other browsers
    if (window.Hls && Hls.isSupported()) {
      this.hls = new Hls();

      this.hls.loadSource(url);
      this.hls.attachMedia(this.video);

      this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
        console.log("HLS manifest loaded");
      });

      this.hls.on(Hls.Events.ERROR, (event, data) => {
        console.error("HLS Error:", data);

        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn("Network error – trying to recover");
              this.hls.startLoad();
              break;

            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn("Media error – trying to recover");
              this.hls.recoverMediaError();
              break;

            default:
              console.error("Fatal error – destroying HLS");
              this.hls.destroy();
              break;
          }
        }
      });
    } else {
      console.error("HLS not supported in this browser");
    }
  }

  destroy() {
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
  }
}
