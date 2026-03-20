var ELSPlayer = (function(exports) {
  "use strict";
  class HlsAdapter {
    constructor(video) {
      this.video = video;
      this.hls = null;
    }
    load(url) {
      if (this.video.canPlayType("application/vnd.apple.mpegurl")) {
        this.video.src = url;
        this.video.load();
        return;
      }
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
  const Icons = {
    play: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="18.04" height="24" viewBox="0 0 18.04 24">
    <g id="Nor_Play">
        <path id="Nor_Play-2" data-name="Nor_Play"  d="M17.71,10.99c.48.62.4,1.74.05,2.3-.22.35-.59.71-1.11,1.09-3.78,2.72-7.83,5.63-12.16,8.73-.49.35-.82.56-.98.64C1.82,24.55,0,23.33,0,21.51.01,15.46.01,9.03,0,2.22,0,1.71.15,1.27.43.9,1.46-.43,2.72-.13,3.95.78c4.6,3.4,8.99,6.59,13.17,9.57.15.1.34.32.58.63"/>
    </g>
    </svg>`,
    pause: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="24" viewBox="0 0 24 24">
        <g id="Nor_Pause">
            <g id="Nor_Pause-2" data-name="Nor_Pause">
                <rect  x="0" y="0" width="6" height="24" rx="3" ry="3"/>
                <rect  x="12" y="0" width="6" height="24" rx="3" ry="3"/>
            </g>
        </g>
      </svg>`,
    ad: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="31.47" height="24" viewBox="0 0 31.47 24">
        <g id="Nor_AD">
        <g id="Nor_AD-2" data-name="Nor_AD">
            <polygon  points="9.86 6.38 9.86 6.38 9.86 6.38 9.86 6.38"/>
            <polygon  points="14.45 18 14.45 18 14.45 18 14.45 18"/>
            <polygon  points="15.95 17.82 15.95 17.82 15.95 17.82 15.95 17.82"/>
            <polygon  points="12.61 6.68 12.63 6.72 12.63 6.72 12.61 6.68"/>
            <polygon  points="6.24 18.15 6.24 18.15 6.24 18.15 6.24 18.15"/>
            <path  d="M16.19,16.54h0c-.09-.35-.16-.62-.21-.83-.06-.21-.09-.35-.13-.45h0s-.02-.06-.02-.06c-.08-.2-.4-.99-.96-2.37h0s-.07-.17-.16-.44c-.3-.81-.99-2.7-2.07-5.66h0c-.25-.66-.85-1.09-1.52-1.09-.47,0-.98.26-1.26.75-.13.23-.23.42-.3.6h0c-1.35,3.55-2.55,6.68-3.61,9.39h0c-.09.23-.14.46-.14.69,0,.4.16.79.44,1.09.16.18.39.26.6.26.16,0,.32-.04.46-.13h0c.37-.23.65-.58.81-1,.37-.98.66-1.7.86-2.19h4.15c.19.51.43,1.15.73,1.96h0c.16.41.3.71.59.95.19.14.42.25.68.25.34,0,.63-.2.82-.43.2-.24.3-.55.3-.85,0-.14-.02-.28-.05-.42ZM9.82,12.87l1.25-3.44,1.28,3.43h-2.53Z"/>
            <polygon  points="15.85 15.25 15.85 15.26 15.85 15.26 15.85 15.25"/>
            <path  d="M20.46,5.57h-1.74c-.97,0-1.76.79-1.76,1.76v9.32c0,.97.79,1.76,1.76,1.76h1.74c3.23,0,5.85-2.62,5.85-5.86v-1.13c0-3.24-2.62-5.86-5.85-5.86ZM22.4,15.49c-.23.16-.57.3-1.05.39-.66.13-1.29.19-1.89.19-.02,0-.04,0-.06,0v-8.06c.39.05.88.09,1.48.13,1.32.08,2.27.89,2.76,2.17.17.47.27,1.06.27,1.66,0,1.39-.52,2.85-1.51,3.53Z"/>
            <polygon  points=".19 20.37 .19 20.37 .19 20.37 .19 20.37"/>
            <polygon  points=".19 20.39 .19 20.37 .19 20.37 .19 20.39"/>
            <path  d="M31.47,17.37c0-.39,0-.78-.02-1.17h0c-.11-3.42-.08-6.51-.15-10.94-.02-1.17-.22-2.27-.77-3.19-.55-.92-1.46-1.62-2.74-1.94-.43-.11-.87-.13-1.29-.13-.31,0-.6.01-.85.03-1.21.06-2.42.09-3.63.09h-.09c-8.78-.01-14.17-.02-16.15-.02-.22,0-.4,0-.54,0-.95,0-1.49,0-1.71.03-.83.09-1.5.56-2.05.95-.42.31-.74.75-.97,1.21-.23.46-.38.94-.44,1.38C.03,4.09,0,4.69,0,5.48c0,.26,0,.55,0,.85H0c.04,2.3.06,5.06.06,8.25,0,.98,0,1.99,0,3.05v.17c0,1.12.04,1.96.12,2.56.12.89.5,1.66,1.07,2.25.56.59,1.3,1,2.14,1.21.47.12,1.05.16,1.79.16h.03c2.8,0,5.96-.01,9.51-.01s7.11,0,11.17.01h.04c1.25,0,2.34-.07,3.42-.71,1.22-.72,1.93-1.91,2.02-3.37h0c.06-.84.09-1.69.09-2.54ZM28.57,20.84c-.46.5-1.03.75-1.85.78-1.01.03-1.99.04-2.94.04-5.8,0-11.6,0-17.4,0h-.03c-.31,0-.62,0-.91,0-.8,0-1.47-.05-1.89-.28-.5-.27-.74-.56-.91-.95-.17-.39-.23-.9-.26-1.53-.03-.69-.1-1.42-.1-2.08h0c0-2.03,0-3.89,0-5.56,0-2.16,0-4.03,0-5.59,0-.73.04-1.46.24-2.02.21-.56.5-.94,1.11-1.17.04-.02.29-.06.65-.09.36-.02.86-.04,1.47-.04h.05c6.21,0,11.2.01,14.95.01.7,0,1.37,0,1.98,0,.9,0,1.89-.06,2.86-.06.49,0,.98.01,1.44.06.55.05.96.3,1.27.68.31.38.51.91.56,1.47.08.98.12,1.88.13,2.71,0,.63,0,1.2,0,1.74,0,.21,0,.42,0,.63,0,1.32,0,2.49.04,4.03.04,1.74.06,3.31.06,4.71,0,.29,0,.58,0,.85h0c-.01.73-.12,1.17-.53,1.64Z"/>
            <polygon  points=".08 3.66 .08 3.66 .08 3.66 .08 3.66"/>
        </g>
        </g>
    </svg>`,
    cc: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="31.31" height="24" viewBox="0 0 31.31 24">
    <g id="Nor_CC">
        <g id="Nor_CC-2" data-name="Nor_CC">
        <path  d="M15.07,8.16h0c-.88-1.61-2.62-2.4-4.36-2.43h-.13c-.96,0-1.84.21-2.6.64-.76.43-1.4,1.07-1.9,1.9-.55.89-.87,1.89-.95,2.96-.02.29-.04.58-.04.88,0,1.82.45,3.83,1.82,5.17.96.94,2.11,1.45,3.36,1.45.61,0,1.23-.1,1.88-.32,1.15-.38,2.08-1.1,2.73-2.11.21-.33.39-.69.39-1.12,0-.2-.05-.42-.16-.62-.11-.2-.27-.36-.47-.5-.16-.11-.35-.16-.52-.16-.26,0-.47.1-.63.22-.16.12-.29.25-.38.4h0c-.38.58-.76,1.05-1.18,1.36-.42.31-.86.48-1.47.49-.12,0-.26,0-.4-.02-.48-.06-.95-.34-1.36-.77-.4-.42-.72-.98-.89-1.47h0c-.22-.66-.33-1.3-.33-1.94,0-.68.12-1.34.37-2.01h0c.51-1.35,1.56-2.15,2.69-2.15.48,0,1,.14,1.53.48.33.19.68.76,1.08,1.26.12.15.26.28.42.38.16.1.35.16.55.16.27,0,.52-.12.71-.27l.02-.02-.02.02c.32-.25.48-.64.47-.98,0-.32-.1-.6-.24-.85Z"/>
        <polygon  points="13.15 9.73 13.15 9.73 13.15 9.73 13.15 9.73"/>
        <polygon  points="6.07 8.27 6.07 8.27 6.07 8.27 6.07 8.27"/>
        <polygon  points="25.58 7.71 25.6 7.74 25.6 7.74 25.58 7.71"/>
        <path  d="M20.41,8.13c.32-.1.64-.15.94-.15,1.01,0,1.89.54,2.47,1.56h0c.1.19.23.36.4.49.17.14.39.24.65.24.31,0,.6-.16.81-.39.25-.27.36-.61.35-.92,0-.48-.2-.88-.43-1.21h0c-.89-1.27-2.19-2.01-3.73-2.11-.16-.01-.32-.02-.47-.02-1.63,0-3.01.65-3.96,1.71-.96,1.05-1.51,2.49-1.58,4.07,0,.17-.01.34-.01.52,0,.97.12,1.95.45,2.85.33.9.87,1.74,1.68,2.4.95.77,2.19,1.15,3.43,1.15.88,0,1.77-.2,2.54-.63.77-.43,1.44-1.09,1.84-1.98h0c.12-.28.2-.55.2-.83,0-.24-.07-.49-.21-.7-.14-.21-.34-.36-.56-.46l-.06-.03h-.07s-.15-.04-.15-.04h-.07s-.07,0-.07,0c-.37.03-.7.26-.92.55-.39.52-.78.97-1.19,1.27-.41.3-.82.47-1.34.47-.2,0-.43-.03-.68-.09-.41-.1-.77-.29-1.09-.56-.98-.83-1.34-1.98-1.35-3.26,0-.37.03-.75.09-1.13.18-1.24,1-2.42,2.07-2.75Z"/>
        <polygon  points=".18 20.3 .18 20.3 .18 20.3 .18 20.3"/>
        <path  d="M31.3,8.93v-.16c0-.51,0-1.03,0-1.54,0-.75-.01-1.49-.09-2.18-.14-1.34-.71-2.59-1.6-3.52C28.72.6,27.48,0,26.03,0h-.14c-2.74.07-5.61.09-8.88.09-2.89,0-6.09-.01-9.77-.02-.4,0-.82,0-1.22,0-.62,0-1.21.01-1.74.1C2.69.43,1.42,1.29.61,2.66.14,3.45.02,4.24.02,5.11v.1s0,0,0,0c0,1.07.01,2.36.01,3.87C.03,11.36.02,14.15,0,17.44c0,.12,0,.23,0,.34,0,.63.01,1.15.04,1.56.03.42.06.71.14.96.68,2.19,2.89,3.65,5.13,3.69.91.01,1.82.02,2.74.02,1.71,0,3.44-.02,5.18-.06.76-.02,2.79-.03,6.07-.03,1.78,0,3.92,0,6.44,0h.01c1.58,0,2.97-.57,3.96-1.55.99-.98,1.57-2.37,1.57-3.95.02-5.62.03-8.75.03-9.4v-.1s0,0,0,0ZM28.95,5.66c.08.83.12,1.65.12,2.46h0c0,.59,0,1.2,0,1.82,0,2.18-.02,4.6-.07,7.26h0c0,.34-.03.77-.07,1.29-.07.84-.3,1.47-.68,1.95-.38.48-.92.82-1.68,1.04-.47.13-1.25.21-1.78.2h-.09c-2.68-.03-5.58-.05-8.7-.05s-6.57.02-10.2.05h-.05c-1.29,0-2.24-.46-3.02-1.43-.2-.25-.32-.54-.39-.9-.07-.36-.08-.8-.08-1.29v-.25c0-.59,0-1.57,0-2.96,0-2.1,0-5.12-.01-9.05h0s0-.04,0-.04c0-.36,0-.65.03-.87.02-.22.04-.38.06-.43h0c.14-.45.45-.9.84-1.25.39-.35.86-.6,1.3-.68.45-.09,1.04-.13,1.77-.13,2.25,0,7.42,0,15.53,0,.99,0,2.09-.05,3.09-.05.39,0,.78,0,1.13.03.91.06,1.57.42,2.06,1,.49.58.79,1.38.87,2.27l.5-.05-.5.05ZM25.91.5h0v-.1s0,.1,0,.1Z"/>
        </g>
    </g>
    </svg>`,
    dragger: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <g id="Nor_dragger">
        <path id="Nor_dragger-2" data-name="Nor_dragger"  d="M31.73,15.35l-5.12-5.12c-.58-.58-1.57-.17-1.57.65v4.31h-8.23V6.95h4.31c.82,0,1.23-.99.65-1.57L16.65.27c-.36-.36-.94-.36-1.3,0l-5.12,5.12c-.58.58-.17,1.57.65,1.57h4.31v8.23H6.95v-4.31c0-.82-.99-1.23-1.57-.65L.27,15.35c-.36.36-.36.94,0,1.3l5.12,5.12c.58.58,1.57.17,1.57-.65v-4.31h8.23v8.23h-4.31c-.82,0-1.23.99-.65,1.57l5.12,5.12c.36.36.94.36,1.3,0l5.12-5.12c.58-.58.17-1.57-.65-1.57h-4.31v-8.23h8.23v4.31c0,.82.99,1.23,1.57.65l5.12-5.12c.36-.36.36-.94,0-1.3Z"/>
    </g>
    </svg>`,
    forward1: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="18.59" viewBox="0 0 20 18.59">
    <g id="Nor_forward_icon">
        <g id="Nor_forward_icon-2" data-name="Nor_forward_icon">
        <path  d="M11.5.33l.02.02,8.15,8.15c.44.44.44,1.15,0,1.59l-8.17,8.17c-.44.44-1.15.44-1.59,0-.44-.44-.44-1.15,0-1.59l7.37-7.37L9.93,1.94l-.02-.02c-.44-.44-.44-1.15,0-1.59.44-.44,1.15-.44,1.59,0h0Z"/>
        <path  d="M1.92.33l.02.02,8.15,8.15c.44.44.44,1.15,0,1.59L1.92,18.26c-.44.44-1.15.44-1.59,0-.44-.44-.44-1.15,0-1.59l7.37-7.37L.35,1.94l-.02-.02c-.44-.44-.44-1.15,0-1.59s1.15-.44,1.59,0h0Z"/>
        </g>
    </g>
    </svg>`,
    forward2: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="54" height="19.35" viewBox="0 0 54 19.35">
    <g id="Nor_forward">
        <g id="Nor_forward-2" data-name="Nor_forward">
        <text  transform="translate(0 15.55)"><tspan x="6" y="-1">10s</tspan></text>
        <path  d="M45.44.72l.02.02,8.15,8.15c.44.44.44,1.15,0,1.59l-8.17,8.17c-.44.44-1.15.44-1.59,0-.44-.44-.44-1.15,0-1.59l7.37-7.37-7.35-7.35-.02-.02c-.44-.44-.44-1.15,0-1.59.44-.44,1.15-.44,1.59,0h0Z"/>
        <path  d="M35.86.72l.02.02,8.15,8.15c.44.44.44,1.15,0,1.59l-8.17,8.17c-.44.44-1.15.44-1.59,0-.44-.44-.44-1.15,0-1.59l7.37-7.37-7.35-7.35-.02-.02c-.44-.44-.44-1.15,0-1.59s1.15-.44,1.59,0h0Z"/>
        </g>
    </g>
    </svg>`,
    rewind1: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="18.59" viewBox="0 0 20 18.59">
    <g id="Nor_rewind_icon">
        <g id="Nor_rewind_icon-2" data-name="Nor_rewind_icon">
        <path  d="M8.5.33l-.02.02L.33,8.5c-.44.44-.44,1.15,0,1.59l8.17,8.17c.44.44,1.15.44,1.59,0,.44-.44.44-1.15,0-1.59l-7.37-7.37L10.07,1.94l.02-.02c.44-.44.44-1.15,0-1.59-.44-.44-1.15-.44-1.59,0h0Z"/>
        <path  d="M18.08.33l-.02.02-8.15,8.15c-.44.44-.44,1.15,0,1.59l8.17,8.17c.44.44,1.15.44,1.59,0,.44-.44.44-1.15,0-1.59l-7.37-7.37,7.35-7.35.02-.02c.44-.44.44-1.15,0-1.59s-1.15-.44-1.59,0h0Z"/>
        </g>
    </g>
    </svg>`,
    rewind2: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="54" height="19.35" viewBox="0 0 54 19.35">
    <g id="Act_rewind">
        <g id="Act_rewind-2" data-name="Act_rewind">
        <text  transform="translate(22.07 15.55)"><tspan x="0" y="-1">-10s</tspan></text>
        <path  d="M8.5.72l-.02.02L.33,8.89c-.44.44-.44,1.15,0,1.59l8.17,8.17c.44.44,1.15.44,1.59,0,.44-.44.44-1.15,0-1.59l-7.37-7.37,7.35-7.35.02-.02c.44-.44.44-1.15,0-1.59-.44-.44-1.15-.44-1.59,0h0Z"/>
        <path  d="M18.08.72l-.02.02-8.15,8.15c-.44.44-.44,1.15,0,1.59l8.17,8.17c.44.44,1.15.44,1.59,0,.44-.44.44-1.15,0-1.59l-7.37-7.37,7.35-7.35.02-.02c.44-.44.44-1.15,0-1.59s-1.15-.44-1.59,0h0Z"/>
        </g>
    </g>
    </svg>`,
    settings: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="22.29" height="24" viewBox="0 0 22.29 24">
    <g id="Nor_setting">
        <g id="Nor_setting-2" data-name="Nor_setting">
        <path  d="M12.06,0h-1.84c-.47-.01-.93.15-1.31.44-.38.28-.65.68-.79,1.13l-.04.19c-.09.43-.25.84-.5,1.2-.24.36-.56.68-.92.92l-.15.1c-.41.23-.86.37-1.33.41-.46.04-.93-.01-1.37-.16-.45-.15-.93-.15-1.39-.01-.45.15-.84.44-1.1.83l-.11.16-.92,1.59c-.25.44-.35.95-.26,1.44.08.5.34.96.72,1.29l.12.12c.62.6,1,1.43,1,2.36v.17c-.03.44-.14.86-.34,1.25-.2.39-.46.74-.79,1.04-.38.33-.64.79-.72,1.28-.09.5.01,1.01.26,1.45l.92,1.59.11.16c.27.39.65.68,1.11.83.45.14.93.14,1.37-.01l.16-.05c.43-.12.86-.15,1.3-.1.44.05.86.19,1.24.41l.15.09c.36.24.68.56.92.92.25.36.41.77.5,1.2.1.5.36.94.75,1.27.39.32.88.5,1.39.5h1.84c.5,0,.99-.19,1.39-.5.39-.33.65-.76.75-1.27.1-.46.28-.89.56-1.28.26-.38.62-.7,1.03-.93l.15-.09c.39-.2.82-.32,1.25-.35.44-.02.87.03,1.29.17l.19.05c.46.11.94.08,1.37-.11s.8-.51,1.04-.92l.93-1.6c.25-.44.34-.95.26-1.45-.09-.49-.34-.95-.72-1.28-.33-.29-.6-.64-.8-1.04-.19-.39-.31-.82-.33-1.25v-.17c0-.47.1-.94.29-1.36.19-.43.47-.81.83-1.11.38-.33.63-.79.72-1.29.08-.49-.01-1-.26-1.44l-.93-1.6c-.24-.4-.6-.73-1.04-.92-.43-.19-.92-.22-1.37-.11l-.19.05c-.41.14-.85.2-1.29.17-.44-.03-.86-.15-1.24-.35l-.16-.09c-.4-.23-.75-.55-1.03-.93-.27-.38-.46-.82-.56-1.28-.1-.5-.36-.95-.75-1.27C13.06.18,12.57-.01,12.06,0ZM10.22,2.18h1.84c.15.76.46,1.48.92,2.12.45.63,1.04,1.17,1.71,1.56.68.38,1.42.62,2.19.7.77.08,1.56-.02,2.3-.27l.92,1.6c-.59.5-1.06,1.13-1.39,1.84-.32.71-.48,1.48-.48,2.27s.16,1.55.49,2.26c.32.71.79,1.33,1.37,1.84l-.92,1.6c-.74-.26-1.53-.35-2.3-.27-.77.08-1.53.32-2.19.71-.68.38-1.27.92-1.71,1.55-.46.63-.76,1.35-.92,2.13h-1.84c-.15-.77-.46-1.49-.92-2.13-.45-.63-1.04-1.17-1.7-1.56-.68-.38-1.43-.62-2.2-.7s-1.56.01-2.3.27l-.92-1.6c.59-.51,1.06-1.15,1.39-1.85.32-.71.48-1.47.49-2.25,0-.79-.17-1.56-.49-2.27-.33-.71-.8-1.34-1.39-1.84l.92-1.6c.74.26,1.53.35,2.3.27.77-.08,1.53-.32,2.2-.7.67-.39,1.25-.93,1.7-1.56.46-.63.76-1.35.92-2.12ZM11.15,7.64c-1.16,0-2.27.46-3.09,1.28s-1.28,1.92-1.28,3.09.46,2.26,1.28,3.08c.82.82,1.93,1.29,3.09,1.29s2.27-.47,3.09-1.29,1.28-1.92,1.28-3.08-.46-2.27-1.28-3.09-1.93-1.28-3.09-1.28ZM11.15,9.82h.22c.53.07,1.04.32,1.4.71.36.4.57.93.57,1.47v.22c-.05.41-.22.82-.49,1.15-.26.33-.62.58-1.01.71-.4.13-.84.14-1.24.03-.4-.11-.77-.34-1.06-.64-.28-.32-.47-.71-.53-1.12-.07-.41-.01-.84.16-1.23.16-.38.45-.71.81-.94.35-.23.76-.35,1.19-.35"/>
        </g>
    </g>
    </svg>`,
    mute1: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="24.62" height="24" viewBox="0 0 24.62 24">
    <g id="Nor_mute_01">
        <g id="Nor_mute_01-2" data-name="Nor_mute_01">
        <path  d="M2.97,19.09h3.23c.26,0,.51.1.7.29l3.75,3.75c.59.59,1.36.88,2.09.87.77,0,1.5-.29,2.06-.81.56-.52.93-1.29.93-2.16V2.98c0-.87-.37-1.65-.93-2.17C14.24.29,13.5,0,12.74,0c-.73,0-1.5.28-2.09.87l-4.01,4.01c-.19.19-.44.29-.7.29h-2.96c-1.64,0-2.97,1.33-2.97,2.97v7.97c0,1.64,1.33,2.97,2.97,2.97"/>
        <path  d="M18.14,6.05c1.2.13,2.31.81,3.14,1.9.83,1.08,1.36,2.57,1.36,4.21,0,1.64-.53,3.12-1.36,4.2-.83,1.09-1.94,1.76-3.14,1.9-.54.06-.94.55-.87,1.09.06.54.55.94,1.09.87,1.81-.2,3.39-1.22,4.5-2.66,1.11-1.45,1.76-3.34,1.76-5.41,0-2.07-.66-3.97-1.76-5.42-1.1-1.45-2.69-2.46-4.5-2.66-.54-.06-1.03.33-1.09.87-.06.54.33,1.03.87,1.09h0Z"/>
        <path  d="M17.63,10.17c.66.54,1.02,1.23,1.02,1.99,0,.76-.36,1.45-1.01,1.98-.43.34-.5.96-.16,1.39.34.43.96.5,1.39.16,1.07-.84,1.76-2.12,1.76-3.53,0-1.42-.69-2.69-1.76-3.54-.43-.34-1.05-.28-1.39.15-.34.43-.28,1.05.15,1.39h0Z"/>
        </g>
    </g>
    </svg>`,
    mute2: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="20.63" height="24" viewBox="0 0 20.63 24">
    <g id="Nor_mute_02">
        <g id="Nor_mute_02-2" data-name="Nor_mute_02">
        <path  d="M2.97,19.09h3.23c.26,0,.51.1.7.29l3.75,3.75c.59.59,1.36.88,2.09.87.77,0,1.5-.29,2.06-.81.56-.52.93-1.29.93-2.16V2.98c0-.87-.37-1.65-.93-2.17C14.24.29,13.5,0,12.74,0c-.73,0-1.5.28-2.09.87l-4.01,4.01c-.19.19-.44.29-.7.29h-2.96c-1.64,0-2.97,1.33-2.97,2.97v7.97c0,1.64,1.33,2.97,2.97,2.97"/>
        <path  d="M17.63,10.17c.66.54,1.02,1.23,1.02,1.99,0,.76-.36,1.45-1.01,1.98-.43.34-.5.96-.16,1.39.34.43.96.5,1.39.16,1.07-.84,1.76-2.12,1.76-3.53,0-1.42-.69-2.69-1.76-3.54-.43-.34-1.05-.28-1.39.15-.34.43-.28,1.05.15,1.39h0Z"/>
        </g>
    </g>
    </svg>`,
    unmute: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="25.83" height="24" viewBox="0 0 25.83 24">
    <g id="Nor_unmute">
        <g id="Nor_unmute-2" data-name="Nor_unmute">
        <g>
            <path  d="M2.39,3.58l21.78,18.8c.42.36,1.05.31,1.41-.1.36-.42.31-1.05-.1-1.41L3.7,2.07c-.42-.36-1.05-.31-1.41.1-.36.42-.31,1.05.1,1.41"/>
            <g>
            <path  d="M15.72,10.45V2.98c0-.87-.37-1.65-.93-2.16C14.24.29,13.5,0,12.74,0c-.73,0-1.5.28-2.09.87l-2.79,2.79,7.86,6.79Z"/>
            <path  d="M6.4,5.04c-.14.08-.3.13-.47.13h-2.96c-1.64,0-2.97,1.33-2.97,2.97v7.97c0,1.64,1.33,2.97,2.97,2.97h3.23c.26,0,.51.1.7.29l3.75,3.75c.59.59,1.36.88,2.09.87.77,0,1.5-.29,2.06-.81.56-.52.93-1.29.93-2.16v-7.93L6.4,5.04Z"/>
            </g>
            <g>
            <path  d="M20.48,17.2c-.69.59-1.49.97-2.34,1.06-.54.06-.94.55-.87,1.09.06.54.55.94,1.09.87,1.39-.16,2.64-.79,3.64-1.72l-1.52-1.31Z"/>
            <path  d="M18.14,6.05c1.2.13,2.31.81,3.14,1.9.83,1.08,1.36,2.57,1.36,4.21,0,1.31-.34,2.5-.9,3.48l1.53,1.32c.85-1.35,1.35-3.02,1.35-4.8,0-2.07-.66-3.97-1.76-5.42-1.1-1.45-2.69-2.46-4.5-2.66-.54-.06-1.03.33-1.09.87s.33,1.03.87,1.09Z"/>
            </g>
            <g>
            <path  d="M18.65,12.16c0,.24-.05.48-.12.7l1.58,1.36c.34-.62.53-1.32.53-2.06,0-1.42-.69-2.69-1.76-3.54-.43-.34-1.05-.28-1.39.15-.34.43-.28,1.05.15,1.39.66.54,1.02,1.23,1.02,1.99Z"/>
            <path  d="M17.36,14.51c-.15.33-.13.73.11,1.03.32.4.89.48,1.31.2l-1.43-1.23Z"/>
            </g>
        </g>
        </g>
    </g>
    </svg>`,
    stop_reset: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="21.88" height="26" viewBox="0 0 21.88 26">
  <g id="Nor_stop_reset">
    <g id="Nor_stop_reset-2" data-name="Nor_stop_reset">
      <path class="cls-reset" d="M8.94,5.32c.65-.13,1.32-.2,2-.2,5.49,0,9.94,4.45,9.94,9.94s-4.45,9.94-9.94,9.94S1,20.55,1,15.06"/>
      <polyline class="cls-reset" points="11.8 9.24 7.67 5.12 11.8 1"/>
    </g>
  </g>
</svg>`,
    transcript: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="31.47" height="24" viewBox="0 0 31.47 24">
    <g id="Nor_transcript">
        <g id="Nor_transcript-2" data-name="Nor_transcript">
        <path  d="M24.75,6.17H6.71c-.58,0-1.05.47-1.05,1.05v.03c0,.58.47,1.05,1.05,1.05h18.04c.58,0,1.05-.47,1.05-1.05v-.03c0-.58-.47-1.05-1.05-1.05Z"/>
        <path  d="M24.76,10.93H6.72c-.58,0-1.05.47-1.05,1.05v.03c0,.58.47,1.05,1.05,1.05h18.04c.58,0,1.05-.47,1.05-1.05v-.03c0-.58-.47-1.05-1.05-1.05Z"/>
        <path  d="M24.76,15.69H6.72c-.58,0-1.05.47-1.05,1.05v.03c0,.58.47,1.05,1.05,1.05h18.04c.58,0,1.05-.47,1.05-1.05v-.03c0-.58-.47-1.05-1.05-1.05Z"/>
        <polygon  points="9.86 6.38 9.86 6.38 9.86 6.38 9.86 6.38"/>
        <polygon  points="14.45 18 14.45 18 14.45 18 14.45 18"/>
        <polygon  points="15.95 17.82 15.95 17.82 15.95 17.82 15.95 17.82"/>
        <polygon  points="12.61 6.68 12.63 6.72 12.63 6.72 12.61 6.68"/>
        <polygon  points="6.24 18.15 6.24 18.15 6.24 18.15 6.24 18.15"/>
        <polygon  points="15.85 15.25 15.85 15.26 15.85 15.26 15.85 15.25"/>
        <polygon  points=".19 20.37 .19 20.37 .19 20.37 .19 20.37"/>
        <polygon  points=".19 20.39 .19 20.37 .19 20.37 .19 20.39"/>
        <path  d="M31.47,17.37c0-.39,0-.78-.02-1.17h0c-.11-3.42-.08-6.51-.15-10.94-.02-1.17-.22-2.27-.77-3.19-.55-.92-1.46-1.62-2.74-1.94-.43-.11-.87-.13-1.29-.13-.31,0-.6.01-.85.03-1.21.06-2.42.09-3.63.09h-.09c-8.78-.01-14.17-.02-16.15-.02-.22,0-.4,0-.54,0-.95,0-1.49,0-1.71.03-.83.09-1.5.56-2.05.95-.42.31-.74.75-.97,1.21-.23.46-.38.94-.44,1.38C.03,4.09,0,4.69,0,5.48c0,.26,0,.55,0,.85H0c.04,2.3.06,5.06.06,8.25,0,.98,0,1.99,0,3.05v.17c0,1.12.04,1.96.12,2.56.12.89.5,1.66,1.07,2.25.56.59,1.3,1,2.14,1.21.47.12,1.05.16,1.79.16h.03c2.8,0,5.96-.01,9.51-.01s7.11,0,11.17.01h.04c1.25,0,2.34-.07,3.42-.71,1.22-.72,1.93-1.91,2.02-3.37h0c.06-.84.09-1.69.09-2.54ZM28.57,20.84c-.46.5-1.03.75-1.85.78-1.01.03-1.99.04-2.94.04-5.8,0-11.6,0-17.4,0h-.03c-.31,0-.62,0-.91,0-.8,0-1.47-.05-1.89-.28-.5-.27-.74-.56-.91-.95-.17-.39-.23-.9-.26-1.53-.03-.69-.1-1.42-.1-2.08h0c0-2.03,0-3.89,0-5.56,0-2.16,0-4.03,0-5.59,0-.73.04-1.46.24-2.02.21-.56.5-.94,1.11-1.17.04-.02.29-.06.65-.09.36-.02.86-.04,1.47-.04h.05c6.21,0,11.2.01,14.95.01.7,0,1.37,0,1.98,0,.9,0,1.89-.06,2.86-.06.49,0,.98.01,1.44.06.55.05.96.3,1.27.68.31.38.51.91.56,1.47.08.98.12,1.88.13,2.71,0,.63,0,1.2,0,1.74,0,.21,0,.42,0,.63,0,1.32,0,2.49.04,4.03.04,1.74.06,3.31.06,4.71,0,.29,0,.58,0,.85h0c-.01.73-.12,1.17-.53,1.64Z"/>
        <polygon  points=".08 3.66 .08 3.66 .08 3.66 .08 3.66"/>
        </g>
    </g>
    </svg>`,
    window_resize: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="32.34" height="32.34" viewBox="0 0 32.34 32.34">
    <g id="Nor_window_resize">
        <g id="Nor_window_resize-2" data-name="Nor_window_resize">
        <g class="cls-4">
            <g>
            <polygon class="cls-5" points="33.05 32.48 .37 32.48 32.87 .04 33.05 32.48"/>
            <polyline class="cls-3" points="49.74 9.2 8.67 50.27 10.08 51.68 51.15 10.61"/>
            <polyline class="cls-3" points="38.29 -3 -2.78 38.07 -1.36 39.48 39.71 -1.59"/>
            <polyline class="cls-3" points="44.22 2.29 3.15 43.36 4.57 44.78 45.64 3.71"/>
            <polyline  points="48.92 7.26 7.85 48.33 9.26 49.74 50.33 8.67"/>
            <polyline  points="37.17 -4.7 -3.9 36.37 -2.49 37.79 38.58 -3.28"/>
            <polyline  points="43.28 .41 2.21 41.48 3.63 42.9 44.7 1.83"/>
            </g>
        </g>
        </g>
    </g>
    </svg>`,
    fullscreen: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="23.9" height="23.9" viewBox="0 0 23.9 23.9">
    <g id="Nor_fullscreen">
        <g id="Nor_fullscreen-2" data-name="Nor_fullscreen">
        <path  d="M1.13,9.67c.62,0,1.12-.5,1.12-1.12,0-.88,0-1.81,0-2.81h0s0-.04,0-.04c0-.36,0-.65.03-.87.02-.22.04-.38.06-.43h0c.14-.45.45-.9.84-1.25.39-.35.86-.6,1.3-.68.45-.09,1.04-.13,1.77-.13.5,0,1.14,0,1.92,0,.64,0,1.18-.52,1.18-1.17h0C9.34.53,8.82,0,8.17,0c-.31,0-.63,0-.95,0C6.82,0,6.4,0,6,0c-.62,0-1.21.01-1.74.1C2.67.37,1.4,1.23.59,2.6.12,3.38,0,4.18,0,5.04v.1s0,0,0,0c0,.7,0,2.31.01,3.42,0,.62.5,1.12,1.12,1.12h0Z"/>
        <path  d="M1.13,14.23c.62,0,1.12.5,1.12,1.12,0,.88,0,1.81,0,2.81h0s0,.04,0,.04c0,.36,0,.65.03.87.02.22.04.38.06.43h0c.14.45.45.9.84,1.25.39.35.86.6,1.3.68.45.09,1.04.13,1.77.13.5,0,1.16,0,1.96,0,.62,0,1.13.5,1.13,1.12v.09c0,.62-.5,1.12-1.12,1.12-.33,0-.66,0-1,0-.4,0-.82,0-1.22,0-.62,0-1.21-.01-1.74-.1-1.59-.26-2.86-1.12-3.67-2.49C.12,20.52,0,19.72,0,18.86v-.1s0,0,0,0c0-.7,0-2.31.01-3.42,0-.62.5-1.12,1.12-1.12h0Z"/>
        <path  d="M22.76,9.67c-.62,0-1.12-.5-1.12-1.12,0-.88,0-1.81,0-2.81h0s0-.04,0-.04c0-.36,0-.65-.03-.87-.02-.22-.04-.38-.06-.43h0c-.14-.45-.45-.9-.84-1.25-.39-.35-.86-.6-1.3-.68-.45-.09-1.04-.13-1.77-.13-.5,0-1.16,0-1.96,0-.62,0-1.13-.5-1.13-1.12v-.09c0-.62.5-1.12,1.12-1.12.33,0,.66,0,1,0C17.08,0,17.5,0,17.9,0c.62,0,1.21.01,1.74.1,1.59.26,2.86,1.12,3.67,2.49.47.78.59,1.58.59,2.44v.1s0,0,0,0c0,.7,0,2.31-.01,3.42,0,.62-.5,1.12-1.12,1.12h0Z"/>
        <path  d="M22.76,14.23c-.62,0-1.12.5-1.12,1.12,0,.88,0,1.81,0,2.81h0s0,.04,0,.04c0,.36,0,.65-.03.87-.02.22-.04.38-.06.43h0c-.14.45-.45.9-.84,1.25-.39.35-.86.6-1.3.68-.45.09-1.04.13-1.77.13-.5,0-1.16,0-1.96,0-.62,0-1.13.5-1.13,1.12v.09c0,.62.5,1.12,1.12,1.12.33,0,.66,0,1,0,.4,0,.82,0,1.22,0,.62,0,1.21-.01,1.74-.1,1.59-.26,2.86-1.12,3.67-2.49.47-.78.59-1.58.59-2.44v-.1s0,0,0,0c0-.7,0-2.31-.01-3.42,0-.62-.5-1.12-1.12-1.12h0Z"/>
        </g>
    </g>
    </svg>`,
    fullscreen_exit: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="21.9" height="21.9" viewBox="0 0 21.9 21.9">
    <g id="Nor_fullscreen_exit">
        <g id="Nor_fullscreen_exit-2" data-name="Nor_fullscreen_exit">
        <path  d="M8.2,0c-.62,0-1.12.5-1.12,1.12,0,.88,0,1.81,0,2.81h0s0,.04,0,.04c0,.36,0,.65-.03.87-.02.22-.04.38-.06.43h0c-.14.45-.45.9-.84,1.25-.39.35-.86.6-1.3.68-.45.09-1.04.13-1.77.13-.5,0-1.14,0-1.92,0-.64,0-1.18.52-1.18,1.17h0c0,.64.52,1.17,1.16,1.17.31,0,.63,0,.95,0,.4,0,.82,0,1.22,0,.62,0,1.21-.01,1.74-.1,1.59-.26,2.86-1.12,3.67-2.49.47-.78.59-1.58.59-2.44v-.1s0,0,0,0c0-.7,0-2.31-.01-3.42,0-.62-.5-1.12-1.12-1.12h0Z"/>
        <path  d="M8.2,21.9c-.62,0-1.12-.5-1.12-1.12,0-.88,0-1.81,0-2.81h0s0-.04,0-.04c0-.36,0-.65-.03-.87-.02-.22-.04-.38-.06-.43h0c-.14-.45-.45-.9-.84-1.25-.39-.35-.86-.6-1.3-.68-.45-.09-1.04-.13-1.77-.13-.5,0-1.16,0-1.96,0-.62,0-1.13-.5-1.13-1.12v-.09c0-.62.5-1.12,1.12-1.12.33,0,.66,0,1,0,.4,0,.82,0,1.22,0,.62,0,1.21.01,1.74.1,1.59.26,2.86,1.12,3.67,2.49.47.78.59,1.58.59,2.44v.1s0,0,0,0c0,.7,0,2.31-.01,3.42,0,.62-.5,1.12-1.12,1.12h0Z"/>
        <path  d="M13.7,0c.62,0,1.12.5,1.12,1.12,0,.88,0,1.81,0,2.81h0s0,.04,0,.04c0,.36,0,.65.03.87.02.22.04.38.06.43h0c.14.45.45.9.84,1.25.39.35.86.6,1.3.68.45.09,1.04.13,1.77.13.5,0,1.16,0,1.96,0,.62,0,1.13.5,1.13,1.12v.09c0,.62-.5,1.12-1.12,1.12-.33,0-.66,0-1,0-.4,0-.82,0-1.22,0-.62,0-1.21-.01-1.74-.1-1.59-.26-2.86-1.12-3.67-2.49-.47-.78-.59-1.58-.59-2.44v-.1s0,0,0,0c0-.7,0-2.31.01-3.42C12.58.5,13.08,0,13.7,0h0Z"/>
        <path  d="M13.7,21.9c.62,0,1.12-.5,1.12-1.12,0-.88,0-1.81,0-2.81h0s0-.04,0-.04c0-.36,0-.65.03-.87.02-.22.04-.38.06-.43h0c.14-.45.45-.9.84-1.25.39-.35.86-.6,1.3-.68.45-.09,1.04-.13,1.77-.13.5,0,1.16,0,1.96,0,.62,0,1.13-.5,1.13-1.12v-.09c0-.62-.5-1.12-1.12-1.12-.33,0-.66,0-1,0-.4,0-.82,0-1.22,0-.62,0-1.21.01-1.74.1-1.59.26-2.86,1.12-3.67,2.49-.47.78-.59,1.58-.59,2.44v.1s0,0,0,0c0,.7,0,2.31.01,3.42,0,.62.5,1.12,1.12,1.12h0Z"/>
        </g>
    </g>
    </svg>`,
    right_arrow: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="9.5" height="17.5" viewBox="0 0 9.5 17.5">
      <g id="Nor_arrow">
        <path class="cls-1" d="M1.28,17.28l8-8c.14-.14.22-.33.22-.53s-.08-.39-.22-.53L1.28.22c-.29-.29-.77-.29-1.06,0-.29.29-.29.77,0,1.06l7.47,7.47L.22,16.22c-.29.29-.29.77,0,1.06.29.29.77.29,1.06,0h0Z"/>
      </g>
    </svg>`,
    left_arrow: `<svg class="els-icon arrow-left" xmlns="http://www.w3.org/2000/svg" width="9.5" height="17.5" viewBox="0 0 9.5 17.5">
    <g id="Nor_arrow">
      <path class="cls-1" d="M1.28,17.28l8-8c.14-.14.22-.33.22-.53s-.08-.39-.22-.53L1.28.22c-.29-.29-.77-.29-1.06,0-.29.29-.29.77,0,1.06l7.47,7.47L.22,16.22c-.29.29-.29.77,0,1.06.29.29.77.29,1.06,0h0Z"/>
    </g>
  </svg>`,
    panel_close: `<svg class="els-icon" xmlns="http://www.w3.org/2000/svg" width="17.5" height="17.5" viewBox="0 0 17.5 17.5">
      <g id="Act_close">
        <path id="Act_close-2" data-name="Act_close" class="cls-1" d="M17.28,16.22h0s-7.47-7.47-7.47-7.47l7.47-7.47c.29-.29.29-.77,0-1.06-.29-.29-.77-.29-1.06,0l-7.47,7.47L1.28.22c-.29-.29-.77-.29-1.06,0-.29.29-.29.77,0,1.06l7.47,7.47L.22,16.22c-.29.29-.29.77,0,1.06.29.29.77.29,1.06,0h0s7.47-7.47,7.47-7.47l7.47,7.47c.29.29.77.29,1.06,0,.29-.29.29-.77,0-1.06Z"/>
      </g>
    </svg>`,
    checkmark: `<svg class="els-icon els-check" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
      <path d="M2 8.5L6.5 13L14 3.5" stroke="currentColor" stroke-width="2" fill="none"/>
    </svg>`,
    videoFallback: `<svg viewBox="0 0 160 90" xmlns="http://www.w3.org/2000/svg">
      <rect width="160" height="90" fill="#000000"/>
      <circle cx="80" cy="45" r="8" fill="#4d4d4d"/>
      <polygon points="78,41 78,49 84,45" fill="#fff"/>
    </svg>`,
    audioFallback: `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M9 3v12a3 3 0 1 0 2 2.83V8l8-2v9a3 3 0 1 0 2 2.83V3l-12 3z" fill="rgba(0,0,0,0.8)"/>
    </svg>`
  };
  class ElsMediaPlayer {
    constructor(media) {
      if (!media) {
        throw new Error("ElsMediaPlayer requires a media element.");
      }
      this.streaming = null;
      this.media = media;
      this.type = media.tagName.toLowerCase();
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
      this.container = media.closest(".els-player") || media.parentElement;
      this.state = {
        playing: false,
        currentTime: 0,
        duration: 0,
        volume: media.volume
      };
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
    updatePanelsOpenState() {
      if (!this.container?.classList) return;
      const transcriptOpen = !!this.transcript?.isVisible?.();
      const ddOpen = !!this.audioDescription?.isTextEnabled?.();
      const open = transcriptOpen || ddOpen;
      this.container.classList.toggle("els-panels-open", open);
      this.container.classList.toggle("els-transcript-open", transcriptOpen);
      this.container.classList.toggle("els-dd-open", ddOpen);
      if (!this.isFullscreen()) {
        const parent = this.container.parentElement || this.container;
        const width = parent.getBoundingClientRect().width;
        const enableAt = 1e3;
        if (open && width >= enableAt) {
          this.container.classList.add("els-layout--side");
        } else {
          this.container.classList.remove("els-layout--side");
        }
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
      const posterMode = (this.media.getAttribute("data-poster") || "").toLowerCase();
      const shouldUseFallback = posterMode === "fallback" || posterMode === "default";
      if (!shouldUseFallback) return;
      if (this.wrapper.querySelector(".els-audio-fallback")) return;
      const svg = Icons.audioFallback;
      const fallback = document.createElement("div");
      fallback.className = "els-audio-fallback";
      fallback.setAttribute("aria-hidden", "true");
      fallback.innerHTML = svg;
      this.wrapper.insertBefore(fallback, this.media);
    }
    buildStructure() {
      if (this.container.querySelector(".els-video-component")) {
        this.viewVideo = this.container.querySelector(".els-video-component");
        return;
      }
      const layout = document.createElement("div");
      layout.className = "els-layout";
      const layoutMain = document.createElement("div");
      layoutMain.className = "els-layout-main";
      const layoutPanels = document.createElement("div");
      layoutPanels.className = "els-layout-panels";
      layout.appendChild(layoutMain);
      layout.appendChild(layoutPanels);
      this.media.parentNode.insertBefore(layout, this.media);
      this.layout = layout;
      this.layoutMain = layoutMain;
      this.layoutPanels = layoutPanels;
      const videoComponent = document.createElement("div");
      videoComponent.className = "els-video-component els-fade-panel";
      const wrapper = document.createElement("div");
      wrapper.className = "els-media-wrapper";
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
      const thumbComponent = document.createElement("div");
      thumbComponent.className = "els-thumb-component els-fade-panel els-hidden";
      this.container.appendChild(thumbComponent);
      this.thumbComponent = thumbComponent;
      this.buildHiddenUI();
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
        const svg = Icons.videoFallback;
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        img.setAttribute("aria-hidden", "true");
      }
    }
    toggleVideoView(hide) {
      if (this.type !== "video") return;
      if (this._videoViewTransitioning) return;
      this._videoViewTransitioning = true;
      if (hide) {
        this.pause();
      }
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
        videoEl.classList.remove("els-fade-out");
        thumbEl.classList.remove("els-fade-out");
        this.announce(hide ? "Video hidden" : "Video shown");
        this._videoViewTransitioning = false;
      };
      if (hide) {
        thumbEl.classList.remove("els-hidden");
        thumbEl.classList.add("els-fade-out");
        videoEl.classList.remove("els-hidden");
        requestAnimationFrame(() => {
          videoEl.classList.add("els-fade-out");
          thumbEl.classList.remove("els-fade-out");
        });
      } else {
        videoEl.classList.remove("els-hidden");
        videoEl.classList.add("els-fade-out");
        thumbEl.classList.remove("els-hidden");
        requestAnimationFrame(() => {
          thumbEl.classList.add("els-fade-out");
          videoEl.classList.remove("els-fade-out");
        });
      }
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
          console.warn("Play interrupted:", err?.name || err);
        });
      }
    }
    pause() {
      this.media.pause();
    }
    togglePlay() {
      if (this.media.paused) {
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
      let newTime = this.media.currentTime + seconds;
      if (newTime < 0) {
        newTime = 0;
      }
      if (newTime > this.media.duration) {
        newTime = this.media.duration;
      }
      this.media.currentTime = newTime;
    }
    toggleMute() {
      this.media.muted = !this.media.muted;
    }
    toggleLoop() {
      this.media.loop = !this.media.loop;
    }
    setPlaybackRate(rate) {
      this.media.playbackRate = rate;
    }
    toggleFullscreen() {
      if (this.type !== "video") return;
      const el = this.container;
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
  class ControlsManager {
    constructor(player) {
      this.player = player;
      this.media = player.media;
    }
    formatTimeForAria(seconds) {
      const total = Math.max(0, Math.floor(Number(seconds) || 0));
      const h = Math.floor(total / 3600);
      const m = Math.floor(total % 3600 / 60);
      const s = total % 60;
      if (h > 0) {
        return `${h} hour${h !== 1 ? "s" : ""} ${m} minute${m !== 1 ? "s" : ""} ${s} second${s !== 1 ? "s" : ""}`;
      }
      if (m > 0) {
        return `${m} minute${m !== 1 ? "s" : ""} ${s} second${s !== 1 ? "s" : ""}`;
      }
      return `${s} second${s !== 1 ? "s" : ""}`;
    }
    init() {
      this.media.controls = false;
      this.applyFallbackPoster();
      this.createControls();
      this.attachEvents();
    }
    applyFallbackPoster() {
      if (this.player.type !== "video") return;
      const posterMode = (this.media.getAttribute("data-poster") || "").toLowerCase();
      const shouldUseFallback = posterMode === "fallback" || posterMode === "default";
      if (!shouldUseFallback) return;
      if (this.media.getAttribute("poster")) return;
      const svg = Icons.videoFallback;
      const encoded = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      this.media.setAttribute("poster", encoded);
    }
    createControls() {
      const controls = document.createElement("div");
      controls.className = "els-controls";
      controls.setAttribute("role", "group");
      controls.setAttribute("aria-label", "Media controls");
      const isVideo = this.player.type === "video";
      controls.innerHTML = `
        <div class="els-row">
          <div class="els-progress-container els-ctrl-container">
            <div class="els-progress-bar" role="presentation">
              <div class="els-progress-buffered"></div>
              <div class="els-progress-played"></div>
              <input class="els-progress" type="range" min="0" max="100" value="0" aria-label="Seek video position"/>
            </div>
            <span class="els-time">0:00 / 0:00</span>
          </div>
        </div>
        <div class="els-row">
          <div class="section-left">
            <div class="group1">
              <button class="els-rewind els-btn-icon" aria-label="Rewind 10 seconds"></button>
              <button class="els-play els-btn-icon" aria-label="Play"></button>
              <button class="els-forward els-btn-icon" aria-label="Forward 10 seconds"></button>
            </div>
            <button class="els-reset els-btn-icon" aria-label="Reset"></button>
            <div class="els-volume-container els-ctrl-container">
              <button class="els-mute els-btn-icon" aria-label="Mute"></button>
              <input class="els-volume" type="range" 
                min="0" max="1" step="0.1"
                value="${this.media.volume}"
                aria-label="Volume"
                role="slider"
                aria-valuemin="0"
                aria-valuemax="1"
                aria-valuenow="${this.media.volume}"/>
            </div>
          </div>
          <div class="section-right">
            <button class="els-cc els-btn-icon" aria-label="Toggle captions"></button>
            <button class="els-ad els-btn-icon"></button>
            <button class="els-tr els-btn-icon"></button>
            <div class="els-settings-container els-ctrl-container">
              <button class="els-settings els-btn-icon" aria-label="Settings"></button>
              <div class="els-settings-panel" role="dialog" aria-modal="false" aria-label="Playback settings">
                <div class="els-settings-main">
                  <div class="els-setting-item dd">
                    <span>Detail Description</span>
                    <button class="els-dd els-btn-toggle" aria-pressed="false"></button>
                  </div>
                  ${isVideo ? `<div class="els-setting-item hv">
                          <span>Hide Video</span>
                          <button class="els-hide-video els-btn-toggle" aria-pressed="false"></button>
                        </div>` : ""}
                  <div class="els-setting-item vl">
                    <span>${isVideo ? "Video Loop" : "Audio Loop"}</span>
                    <button class="els-loop els-btn-toggle" aria-pressed="false"></button>
                  </div>
                  <div class="els-setting-item ps els-speed-menu">
                    <span>Playback Speed</span>
                    <button class="els-speed-display" aria-haspopup="true" aria-expanded="false"><span class="els-speed-value">Normal</span><span class="els-speed-icon"></span></button>
                  </div>
                </div>
                <div class="els-speed-panel">
                  <div class="els-speed-panel-header">
                    <button class="els-back-btn" aria-label="Back to settings"></button>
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
              </div>
            </div>
            ${isVideo ? `<button class="els-fullscreen els-btn-icon" aria-label="Enter fullscreen"></button>` : ""}
          </div>
        </div>
      `;
      const main = this.player.layoutMain;
      if (main) {
        main.appendChild(controls);
      } else {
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
      if (!this.media.querySelector('track[kind="captions"]')) {
        const ccBtn = controls.querySelector(".els-cc");
        if (ccBtn) ccBtn.classList.add("els-hidden");
      }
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
      const normalizeSvgMarkup = (markup) => {
        if (typeof markup !== "string") return markup;
        return markup.replace(/<svg\b(?![^>]*\bxmlns=)/i, '<svg xmlns="http://www.w3.org/2000/svg"');
      };
      const ensureSvgXmlns = (root) => {
        if (!root) return;
        const svgs = root.querySelectorAll("svg");
        svgs.forEach((svg) => {
          if (!svg.hasAttribute("xmlns")) {
            svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          }
        });
      };
      const setIcon = (selector, icon) => {
        const el = this.controls.querySelector(selector);
        if (el && Icons[icon]) {
          el.innerHTML = normalizeSvgMarkup(Icons[icon]);
          ensureSvgXmlns(el);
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
            ccBtn.classList.add("active");
          } else {
            ccBtn.classList.remove("active");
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
      if (playBtn) {
        playBtn.setAttribute("aria-label", this.media.paused ? "Play" : "Pause");
        playBtn.addEventListener("click", () => {
          this.player.togglePlay();
        });
        this.media.addEventListener("play", () => {
          playBtn.innerHTML = Icons.pause;
          playBtn.setAttribute("aria-label", "Pause");
        });
        this.media.addEventListener("pause", () => {
          playBtn.innerHTML = Icons.play;
          playBtn.setAttribute("aria-label", "Play");
        });
        progress.addEventListener("input", () => {
          const time = progress.value / 100 * this.media.duration;
          this.player.seek(time);
        });
        if (this.player.type === "video") {
          this.player.wrapper.addEventListener("click", () => {
            this.player.togglePlay();
          });
          this.player.wrapper.addEventListener("dblclick", (e) => {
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
        muteBtn.setAttribute("aria-label", this.media.muted ? "Unmute" : "Mute");
        muteBtn.addEventListener("click", () => {
          this.player.toggleMute();
          if (this.media.muted) {
            muteBtn.innerHTML = Icons.unmute;
            muteBtn.classList.add("unmute");
            muteBtn.setAttribute("aria-label", "Unmute");
          } else {
            muteBtn.innerHTML = Icons.mute1;
            muteBtn.classList.remove("unmute");
            muteBtn.setAttribute("aria-label", "Mute");
          }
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
      this.media.addEventListener("timeupdate", () => {
        if (!this.media.duration) return;
        const percent = this.media.currentTime / this.media.duration * 100;
        progress.value = percent;
        progress.setAttribute("aria-valuemin", "0");
        progress.setAttribute("aria-valuemax", "100");
        progress.setAttribute("aria-valuenow", String(Math.round(percent)));
        progress.setAttribute(
          "aria-valuetext",
          `${this.formatTimeForAria(this.media.currentTime)} of ${this.formatTimeForAria(this.media.duration)}`
        );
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
            bufferedEnd / this.media.duration * 100,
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
        progress.setAttribute(
          "aria-valuetext",
          `${this.formatTimeForAria(0)} of ${this.formatTimeForAria(this.media.duration)}`
        );
        updateBuffered();
      });
      if (volume) {
        volume.addEventListener("input", (e) => {
          const vol = parseFloat(volume.value);
          this.player.setVolume(vol);
          if (vol === 0) {
            this.media.muted = true;
          } else {
            this.media.muted = false;
          }
          const value = e.target.value;
          const percent = value * 100 + "%";
          const volumeEl = e.target;
          volumeEl.style.setProperty("--volume-percent", percent);
          volumeEl.setAttribute("aria-valuenow", value);
          volumeEl.setAttribute("aria-valuetext", `${Math.round(value * 100)} percent`);
        });
      }
      if (progress && progressBar) {
        progress.addEventListener("focus", () => {
          progressBar.classList.add("els-focus-visible");
        });
        progress.addEventListener("blur", () => {
          progressBar.classList.remove("els-focus-visible");
        });
      }
      if (settingsBtn) {
        const mainMenu = this.controls.querySelector(".els-settings-main");
        const speedPanel = this.controls.querySelector(".els-speed-panel");
        const ddToggle = this.controls.querySelector(".els-dd");
        const loopToggle = this.controls.querySelector(".els-loop");
        const speedMenu = this.controls.querySelector(".els-speed-display");
        const resetSettingsToMainMenu = () => {
          if (speedPanel) speedPanel.classList.remove("active");
          if (mainMenu) mainMenu.classList.remove("els-hidden");
        };
        const focusFirstSettingsControl = () => {
          const candidates = [ddToggle, loopToggle, speedMenu].filter(Boolean);
          const firstVisible = candidates.find(
            (el) => !el.classList.contains("els-hidden") && !el.closest(".els-hidden")
          );
          firstVisible?.focus();
        };
        settingsBtn.addEventListener("click", () => {
          const active = settingsPanel.classList.toggle("active");
          settingsBtn.setAttribute("aria-expanded", String(active));
          settingsPanel.setAttribute("aria-hidden", String(!active));
          if (active) {
            settingsBtn.classList.add("active");
            focusFirstSettingsControl();
          } else {
            settingsBtn.classList.remove("active");
            settingsBtn.focus();
          }
          if (!active) resetSettingsToMainMenu();
        });
        const speedOptions = this.controls.querySelectorAll(
          ".els-speed-options li.els-speed-option"
        );
        const speedLabel = this.controls.querySelector(".els-speed-value");
        speedLabel.textContent = this.media.playbackRate === 1 ? "Normal" : this.media.playbackRate + "x";
        const speedBackBtn = this.controls.querySelector(".els-back-btn");
        this.controls.querySelector(".els-speed-options");
        speedMenu.addEventListener("click", () => {
          mainMenu.classList.add("els-hidden");
          speedPanel.classList.add("active");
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
        });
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
              const prev = speedOptions[index - 1] || speedOptions[speedOptions.length - 1];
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
            settingsPanel.classList.remove("active");
            settingsBtn.classList.remove("active");
            settingsBtn.setAttribute("aria-expanded", "false");
            settingsPanel.setAttribute("aria-hidden", "true");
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
            fsBtn.innerHTML = Icons.fullscreen_exit;
            fsBtn.classList.add("fullscreen");
            fsBtn.setAttribute("aria-label", "Exit fullscreen");
            this.player.container.classList.add("els-fullscreen");
          } else {
            fsBtn.innerHTML = Icons.fullscreen;
            fsBtn.classList.remove("fullscreen");
            fsBtn.setAttribute("aria-label", "Enter fullscreen");
            this.player.container.classList.remove("els-fullscreen");
          }
          this.player.updatePanelsOpenState?.();
        });
      }
      if (hideBtn) {
        hideBtn.setAttribute("aria-label", "Hide video");
        hideBtn.setAttribute("aria-pressed", "false");
        hideBtn.addEventListener("click", () => {
          const layout = this.player.layout || this.player.layoutMain || this.player.videoComponent;
          const isHidden = !layout.classList.contains("els-hidden");
          loopBtn.classList.add("active");
          this.player.toggleVideoView(isHidden);
          hideBtn.setAttribute("aria-pressed", isHidden);
        });
      }
    }
  }
  class CaptionRenderer {
    constructor(player) {
      this.player = player;
      this.media = player.media;
      this.enabled = false;
    }
    init() {
      const trackElement = this.media.querySelector('track[kind="captions"]');
      if (!trackElement) return;
      this.trackElement = trackElement;
      this.track = trackElement.track;
      this.track.mode = "hidden";
      this.createCaptionContainer();
      this.attachEvents();
    }
    createCaptionContainer() {
      const captionPanel = document.createElement("div");
      captionPanel.className = "els-captions-panel";
      const captionText = document.createElement("span");
      captionText.className = "els-caption-text";
      captionPanel.appendChild(captionText);
      this.player.wrapper.appendChild(captionPanel);
      this.captionPanel = captionPanel;
      this.captionText = captionText;
    }
    attachEvents() {
      this.track.addEventListener("cuechange", () => {
        if (!this.enabled) return;
        this.renderActiveCue();
      });
    }
    renderActiveCue() {
      if (!this.captionText) return;
      const cues = this.track?.activeCues;
      if (cues && cues.length > 0) {
        this.captionText.textContent = cues[0].text;
      } else {
        this.captionText.textContent = "";
      }
    }
    enable() {
      this.enabled = true;
      this.track.mode = "hidden";
      this.captionPanel.classList.add("active");
      this.renderActiveCue();
    }
    disable() {
      this.enabled = false;
      this.captionText.textContent = "";
      this.captionPanel.classList.remove("active");
    }
    toggle() {
      if (this.enabled) {
        this.disable();
      } else {
        this.enable();
      }
    }
    isEnabled() {
      return this.enabled;
    }
  }
  class AudioDescriptionRenderer {
    constructor(player) {
      this.player = player;
      this.media = player.media;
      this.speechEnabled = false;
      this.textEnabled = false;
      this.synth = window.speechSynthesis;
      this._speechToken = 0;
      this._interruptRequested = false;
    }
    init() {
      const trackElement = this.media.querySelector('track[kind="descriptions"]');
      if (!trackElement) return;
      this.trackElement = trackElement;
      this.track = trackElement.track;
      if (!this.track) return;
      this.track.mode = "hidden";
      this.createDescriptionContainer();
      this.attachEvents();
    }
    getDdButton() {
      return this.player?.container?.querySelector(".els-controls .els-dd");
    }
    syncDdButtonState(enabled) {
      const ddBtn = this.getDdButton();
      if (!ddBtn) return;
      ddBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
      ddBtn.classList.toggle("active", enabled);
    }
    closeTextPanel() {
      this.textEnabled = false;
      if (this.descriptionBody) this.descriptionBody.textContent = "";
      if (this.descriptionPanel) this.descriptionPanel.classList.remove("active");
      this.syncDdButtonState(false);
      this.player?.updatePanelsOpenState?.();
    }
    openTextPanel() {
      this.textEnabled = true;
      if (this.descriptionPanel) this.descriptionPanel.classList.add("active");
      this.syncDdButtonState(true);
      this.player?.updatePanelsOpenState?.();
    }
    createDescriptionContainer() {
      const descriptionPanel = document.createElement("div");
      descriptionPanel.className = "els-description-panel";
      descriptionPanel.setAttribute("role", "region");
      descriptionPanel.setAttribute("aria-label", "Detailed description");
      const header = document.createElement("div");
      header.className = "els-panel-header";
      const title = document.createElement("span");
      title.className = "els-panel-title";
      title.textContent = "Detail Description";
      const closeBtn = document.createElement("button");
      closeBtn.className = "els-panel-close els-dd-close";
      closeBtn.setAttribute("aria-label", "Close detailed description");
      closeBtn.innerHTML = Icons.panel_close;
      header.appendChild(title);
      header.appendChild(closeBtn);
      const body = document.createElement("div");
      body.className = "els-panel-body";
      body.setAttribute("aria-live", "polite");
      body.setAttribute("aria-atomic", "true");
      descriptionPanel.appendChild(header);
      descriptionPanel.appendChild(body);
      const parent = this.player.layoutPanels || this.player.videoComponent || this.player.container;
      parent.appendChild(descriptionPanel);
      this.descriptionPanel = descriptionPanel;
      this.descriptionBody = body;
      closeBtn.addEventListener("click", () => {
        this.closeTextPanel();
        const ddBtn = this.getDdButton();
        if (ddBtn) {
          ddBtn.focus();
        }
      });
    }
    attachEvents() {
      this.track.addEventListener("cuechange", () => {
        const cues = this.track.activeCues;
        if (cues.length === 0) {
          if (this.textEnabled) {
            this.descriptionBody.textContent = "";
          }
          return;
        }
        const text = cues[0].text;
        if (this.textEnabled) {
          this.descriptionBody.textContent = text;
        }
        if (this.speechEnabled) {
          this.player?.setLoaderSuppressed?.(true);
          this.speak(text);
        }
      });
    }
    speak(text) {
      if (!text) return;
      this._interruptRequested = false;
      const token = ++this._speechToken;
      this.synth.cancel();
      this.player?.setLoaderSuppressed?.(true);
      if (!this.media.paused) {
        this.media.pause();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => {
        if (token !== this._speechToken) return;
        this.player?.setLoaderSuppressed?.(false);
        if (this.speechEnabled && this.media.paused && !this._interruptRequested) {
          this.media.play();
        }
      };
      utterance.onerror = () => {
        if (token !== this._speechToken) return;
        this.player?.setLoaderSuppressed?.(false);
      };
      this.synth.speak(utterance);
    }
    isSpeaking() {
      return !!this.synth?.speaking;
    }
    interruptSpeechForPlayback() {
      this._interruptRequested = true;
      this._speechToken += 1;
      this.synth.cancel();
      this.player?.setLoaderSuppressed?.(false);
    }
    // AD button
    toggleSpeech() {
      this.speechEnabled = !this.speechEnabled;
      if (!this.speechEnabled) {
        this._interruptRequested = true;
        this._speechToken += 1;
        this.synth.cancel();
        this.player?.setLoaderSuppressed?.(false);
      }
    }
    isSpeechEnabled() {
      return this.speechEnabled;
    }
    // DD button
    toggleText() {
      if (this.textEnabled) {
        this.closeTextPanel();
      } else {
        this.openTextPanel();
      }
    }
    isTextEnabled() {
      return this.textEnabled;
    }
  }
  class TranscriptRenderer {
    constructor(player) {
      this.player = player;
      this.media = player.media;
      this.visible = false;
      this.activeIndex = -1;
    }
    init() {
      this.createContainer();
      this.media.addEventListener("timeupdate", () => {
        this.highlightCurrent();
      });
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
      transcriptPanel.setAttribute("role", "region");
      transcriptPanel.setAttribute("aria-label", "Transcript");
      const header = document.createElement("div");
      header.className = "els-panel-header";
      const title = document.createElement("span");
      title.className = "els-panel-title";
      title.textContent = "Transcript";
      const closeBtn = document.createElement("button");
      closeBtn.className = "els-panel-close els-tr-close";
      closeBtn.setAttribute("aria-label", "Close transcript");
      closeBtn.innerHTML = Icons.panel_close;
      header.appendChild(title);
      header.appendChild(closeBtn);
      const bodyWrap = document.createElement("div");
      bodyWrap.className = "els-trans-body-wrapper";
      const body = document.createElement("div");
      body.className = "els-panel-body";
      bodyWrap.appendChild(body);
      transcriptPanel.appendChild(header);
      transcriptPanel.appendChild(bodyWrap);
      const parent = this.player.layoutPanels || this.player.videoComponent || this.player.container;
      parent.appendChild(transcriptPanel);
      this.transcriptPanel = transcriptPanel;
      this.transcriptBody = body;
      closeBtn.addEventListener("click", () => {
        this.visible = false;
        transcriptPanel.classList.remove("active");
        this.player?.updatePanelsOpenState?.();
        const trBtn = this.player.container.querySelector(".els-controls .els-tr");
        if (trBtn) {
          trBtn.setAttribute("aria-pressed", "false");
          trBtn.classList.remove("active");
          trBtn.focus();
        }
      });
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
        const match = line.match(/^(\d{2}:\d{2})\s+(.*)/);
        if (match) {
          entries.push({
            time: this.timeToSeconds(match[1]),
            text: match[2],
            seekable: true
          });
        } else {
          entries.push({
            time: null,
            text: line,
            seekable: false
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
      const captions = this.player.captions?.track?.cues;
      const descriptions = this.player.audioDescription?.track?.cues;
      if (captions) {
        for (const cue of captions) {
          entries.push({
            time: cue.startTime,
            text: cue.text,
            seekable: true
          });
        }
      }
      if (descriptions) {
        for (const cue of descriptions) {
          entries.push({
            time: cue.startTime,
            text: cue.text,
            seekable: true
          });
        }
      }
      entries.sort((a, b) => a.time - b.time);
      this.renderTranscript(entries);
      if (!this.player.media.readyState) {
        this.player.media.addEventListener("loadedmetadata", () => {
          this.generateTranscriptFromTracks();
        });
        return;
      }
    }
    renderTranscript(entries) {
      this.items = [];
      this.transcriptBody.innerHTML = "";
      entries.forEach((entry) => {
        const item = document.createElement("span");
        item.className = "els-transcript-item";
        item.textContent = entry.text;
        if (entry.seekable) {
          item.classList.add("seekable");
          item.setAttribute("role", "button");
          item.setAttribute("tabindex", "0");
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
          time: entry.time
        });
      });
      this.hasTimestamps = entries.some((e) => e.time !== null);
    }
    toggle() {
      this.visible = !this.visible;
      if (this.visible) {
        this.transcriptPanel.classList.add("active");
      } else {
        this.transcriptPanel.classList.remove("active");
      }
      this.player?.updatePanelsOpenState?.();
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
          });
        } else {
          item.element.classList.remove("active");
        }
      });
    }
  }
  class KeyboardManager {
    constructor(player) {
      this.player = player;
      this.media = player.media;
      this.handleKeyDown = this.handleKeyDown.bind(this);
    }
    init() {
      if (!this.player?.container) return;
      this.player.container.addEventListener("keydown", this.handleKeyDown);
      const el = this.player.container;
      if (!el.hasAttribute("tabindex")) {
        el.setAttribute("tabindex", "-1");
      }
      if (!el.hasAttribute("role")) {
        el.setAttribute("role", "region");
      }
      if (!el.getAttribute("aria-label")) {
        const title = this.media.getAttribute("data-title") || this.media.getAttribute("title");
        el.setAttribute("aria-label", title || "Media player");
      }
    }
    destroy() {
      if (!this.player?.container) return;
      this.player.container.removeEventListener("keydown", this.handleKeyDown);
    }
    handleKeyDown(event) {
      const { key, target } = event;
      const tag = target.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || target.isContentEditable) {
        return;
      }
      switch (key) {
        case " ":
        case "Spacebar":
        // older browsers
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
          if (this.player.type === "video") {
            event.preventDefault();
            this.player.toggleFullscreen();
          }
          break;
        case "c":
        case "C":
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
      }
    }
    handlePlayPauseToggle(event) {
      const target = event.target;
      const tag = target.tagName.toLowerCase();
      if (tag === "button" || tag === "a") return;
      event.preventDefault();
      this.player.togglePlay();
    }
    handleEscape(event) {
      let handled = false;
      const settingsPanel = this.player.container.querySelector(".els-settings-panel.active");
      const settingsBtn = this.player.container.querySelector(".els-settings");
      if (settingsPanel) {
        settingsPanel.classList.remove("active");
        if (settingsBtn) {
          settingsBtn.classList.remove("active");
          settingsBtn.setAttribute("aria-expanded", "false");
          settingsBtn.focus();
        }
        handled = true;
      }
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
  class ElsVideoPlayer extends ElsMediaPlayer {
    constructor(media) {
      super(media);
      const captionTrack = media.querySelector('track[kind="captions"]');
      const descTrack = media.querySelector('track[kind="descriptions"]');
      const embeddedTranscript = document.getElementById(media.id + "-transcript");
      const transcriptFile = media.dataset.transcript;
      this.captions = captionTrack ? new CaptionRenderer(this) : null;
      this.audioDescription = descTrack ? new AudioDescriptionRenderer(this) : null;
      this.transcript = embeddedTranscript || transcriptFile || captionTrack ? new TranscriptRenderer(this) : null;
      this.keyboard = new KeyboardManager(this);
      this.controls = new ControlsManager(this);
      this.features = [
        this.captions,
        this.audioDescription,
        this.transcript,
        this.keyboard,
        //always last in features.
        this.controls
      ].filter(Boolean);
    }
    init() {
      super.init();
      this.features.forEach((feature) => {
        feature.init();
      });
    }
  }
  class ElsAudioPlayer extends ElsMediaPlayer {
    constructor(media) {
      super(media);
      this.type = "audio";
      const captionTrack = this.media.querySelector('track[kind="captions"]');
      const embeddedTranscript = document.getElementById(this.media.id + "-transcript");
      const transcriptFile = this.media.dataset.transcript;
      this.captions = captionTrack ? new CaptionRenderer(this) : null;
      this.transcript = embeddedTranscript || transcriptFile || captionTrack ? new TranscriptRenderer(this) : null;
      this.keyboard = new KeyboardManager(this);
      this.controls = new ControlsManager(this);
      this.features = [
        this.captions,
        this.transcript,
        this.keyboard,
        this.controls
      ].filter(Boolean);
    }
    init() {
      super.init();
      this.features.forEach((feature) => {
        feature.init();
      });
    }
  }
  function initElsPlayers(root = document) {
    const mediaElements = root.querySelectorAll("video, audio");
    mediaElements.forEach((media) => {
      let player = null;
      const tag = media.tagName.toLowerCase();
      if (tag === "video") {
        player = new ElsVideoPlayer(media);
      } else if (tag === "audio") {
        player = new ElsAudioPlayer(media);
      }
      if (player) {
        player.init();
      }
    });
  }
  exports.ElsAudioPlayer = ElsAudioPlayer;
  exports.ElsVideoPlayer = ElsVideoPlayer;
  exports.initElsPlayers = initElsPlayers;
  Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
  return exports;
})({});
//# sourceMappingURL=els-media-player.js.map
