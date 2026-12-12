/**
 * Bộ phát nhạc cho Hộp Nhạc Cầu Tuyết
 * Phát trực tiếp bài "Christmas is Coming - Written Duc, Beat Jake Angel"
 * từ YouTube (ID: BMaO6VjiMfs) qua YouTube IFrame Player API chính thức,
 * kèm fallback Web Audio API dự phòng nếu mạng chặn YouTube.
 */

const YOUTUBE_VIDEO_ID = "BMaO6VjiMfs";

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string | HTMLElement,
    options: {
      height?: string | number;
      width?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayer }) => void;
        onStateChange?: (event: { data: number; target: YTPlayer }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayer;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// Giai điệu dự phòng nếu mạng không kết nối được YouTube
const FALLBACK_NOTES = [
  { freq: 659.25, beats: 1 },
  { freq: 783.99, beats: 1 },
  { freq: 880.0, beats: 1.5 },
  { freq: 783.99, beats: 0.5 },
  { freq: 659.25, beats: 2 },
  { freq: 587.33, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 523.25, beats: 2.5 },
];

class ChristmasMusicBox {
  private playing = false;
  private ytPlayer: YTPlayer | null = null;
  private ytReady = false;
  private ytFailed = false;
  private initStarted = false;

  // Fallback Web Audio API state
  private audioCtx: AudioContext | null = null;
  private fallbackTimer: number | null = null;
  private stepIndex = 0;
  private nextNoteTime = 0;

  /**
   * Khởi tạo sẵn trình phát YouTube ẩn kích thước 1x1px để khi người dùng bấm
   * "Bật nhạc hộp" trên iOS / Android, lệnh playVideo() chạy đồng bộ ngay trong cử chỉ chạm.
   */
  public preload(): void {
    if (typeof window === "undefined" || this.initStarted || this.ytFailed) {
      return;
    }
    this.initStarted = true;

    let host = document.getElementById("snowglobe-yt-music-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "snowglobe-yt-music-host";
      // Giữ kích thước 1x1px trong viewport (không dùng display:none để trình duyệt di động không chặn phát tiếng)
      host.setAttribute("aria-hidden", "true");
      host.style.cssText =
        "position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.01;pointer-events:none;overflow:hidden;z-index:-1;";
      const playerTarget = document.createElement("div");
      playerTarget.id = "snowglobe-yt-player";
      host.appendChild(playerTarget);
      document.body.appendChild(host);
    }

    const mountPlayer = () => {
      if (!window.YT || !window.YT.Player) return;
      try {
        this.ytPlayer = new window.YT.Player("snowglobe-yt-player", {
          width: 1,
          height: 1,
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
          },
          events: {
            onReady: (event) => {
              this.ytReady = true;
              event.target.unMute();
              event.target.setVolume(85);
              if (this.playing) {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              // 0 === YT.PlayerState.ENDED -> tự động lặp lại bài hát mượt mà
              if (event.data === 0 && this.playing) {
                event.target.seekTo(0, true);
                event.target.playVideo();
              }
            },
            onError: () => {
              this.ytFailed = true;
              this.ytReady = false;
              if (this.playing) {
                this.startFallbackSynth();
              }
            },
          },
        });
      } catch {
        this.ytFailed = true;
      }
    };

    if (window.YT && window.YT.Player) {
      mountPlayer();
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevCallback === "function") {
        prevCallback();
      }
      mountPlayer();
    };

    if (!document.getElementById("youtube-iframe-api-script")) {
      const tag = document.createElement("script");
      tag.id = "youtube-iframe-api-script";
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => {
        this.ytFailed = true;
        if (this.playing) {
          this.startFallbackSynth();
        }
      };
      document.head.appendChild(tag);
    }
  }

  private startFallbackSynth(): void {
    try {
      if (!this.audioCtx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === "suspended") {
        void this.audioCtx.resume();
      }
      this.stepIndex = 0;
      this.nextNoteTime = this.audioCtx.currentTime + 0.05;
      this.scheduleFallback();
    } catch {
      // Bỏ qua nếu thiết bị tắt hoàn toàn AudioContext
    }
  }

  private scheduleFallback = (): void => {
    if (!this.playing || !this.ytFailed || !this.audioCtx) return;
    while (this.nextNoteTime < this.audioCtx.currentTime + 0.25) {
      const step = FALLBACK_NOTES[this.stepIndex];
      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, this.nextNoteTime);
      gain.gain.linearRampToValueAtTime(0.12, this.nextNoteTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.nextNoteTime + 1.5);
      gain.connect(this.audioCtx.destination);

      const osc = this.audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(step.freq, this.nextNoteTime);
      osc.connect(gain);
      osc.start(this.nextNoteTime);
      osc.stop(this.nextNoteTime + 1.55);

      this.nextNoteTime += step.beats * 0.48;
      this.stepIndex = (this.stepIndex + 1) % FALLBACK_NOTES.length;
    }
    this.fallbackTimer = window.setTimeout(this.scheduleFallback, 100);
  };

  public start(): boolean {
    if (typeof window === "undefined") return false;
    this.playing = true;

    if (this.ytFailed) {
      this.startFallbackSynth();
      return true;
    }

    this.preload();
    if (this.ytReady && this.ytPlayer) {
      try {
        this.ytPlayer.unMute();
        this.ytPlayer.setVolume(85);
        this.ytPlayer.playVideo();
      } catch {
        this.ytFailed = true;
        this.startFallbackSynth();
      }
    }
    return true;
  }

  public stop(): void {
    this.playing = false;
    if (this.fallbackTimer !== null) {
      window.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.ytReady && this.ytPlayer) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // Bỏ qua lỗi tạm dừng khi iframe đã dỡ
      }
    }
  }

  public toggle(): boolean {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start();
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

let singleton: ChristmasMusicBox | null = null;

export function getMusicBox(): ChristmasMusicBox {
  if (!singleton) {
    singleton = new ChristmasMusicBox();
  }
  return singleton;
}
