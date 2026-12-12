/**
 * Bộ tổng hợp âm thanh Hộp Nhạc Giáng Sinh (Web Audio API)
 * Giai điệu: Silent Night (Đêm Thánh Vô Cùng) phối âm chuông đồng thau & hộp dây cót.
 * Không sử dụng bất kỳ file MP3 ngoài nào.
 */

interface NoteStep {
  freq: number;
  harmony?: number;
  beats: number;
}

// Tần số nốt nhạc hộp nhạc (quãng cao trong trẻo C5 - G6)
const N = {
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  F6: 1396.91,
  G6: 1567.98,
};

// Giai điệu Đêm Thánh Vô Cùng (nhịp 3/4 êm dịu)
const MELODY: NoteStep[] = [
  { freq: N.G5, harmony: N.C5, beats: 1.5 },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, harmony: N.E5, beats: 1 },
  { freq: N.E5, harmony: N.C5, beats: 3 },

  { freq: N.G5, harmony: N.C5, beats: 1.5 },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, harmony: N.E5, beats: 1 },
  { freq: N.E5, harmony: N.C5, beats: 3 },

  { freq: N.D6, harmony: N.G5, beats: 2 },
  { freq: N.D6, beats: 1 },
  { freq: N.B5, harmony: N.G5, beats: 3 },

  { freq: N.C6, harmony: N.E5, beats: 2 },
  { freq: N.C6, beats: 1 },
  { freq: N.G5, harmony: N.C5, beats: 3 },

  { freq: N.A5, harmony: N.F5, beats: 2 },
  { freq: N.A5, beats: 1 },
  { freq: N.C6, harmony: N.F5, beats: 1.5 },
  { freq: N.B5, beats: 0.5 },
  { freq: N.A5, beats: 1 },

  { freq: N.G5, harmony: N.E5, beats: 1.5 },
  { freq: N.A5, beats: 0.5 },
  { freq: N.G5, beats: 1 },
  { freq: N.E5, harmony: N.C5, beats: 3 },

  { freq: N.D6, harmony: N.G5, beats: 2 },
  { freq: N.D6, beats: 1 },
  { freq: N.F6, harmony: N.B5, beats: 1.5 },
  { freq: N.D6, beats: 0.5 },
  { freq: N.B5, beats: 1 },

  { freq: N.C6, harmony: N.E5, beats: 3 },
  { freq: N.E6, harmony: N.C5, beats: 3 },

  { freq: N.C6, harmony: N.G5, beats: 1.5 },
  { freq: N.G5, beats: 0.5 },
  { freq: N.E5, beats: 1 },
  { freq: N.G5, harmony: N.D5, beats: 1.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.D5, beats: 1 },

  { freq: N.C5, harmony: N.G5, beats: 4.5 },
];

class ChristmasMusicBox {
  private ctx: AudioContext | null = null;
  private timerId: number | null = null;
  private playing = false;
  private stepIndex = 0;
  private nextNoteTime = 0;
  private readonly beatSeconds = 0.52;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private pluckTine(ctx: AudioContext, freq: number, startTime: number, gainPeak: number) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.008);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.85);
    masterGain.connect(ctx.destination);

    // Âm cơ bản của thanh răng hộp nhạc
    const mainOsc = ctx.createOscillator();
    mainOsc.type = "sine";
    mainOsc.frequency.setValueAtTime(freq, startTime);
    mainOsc.connect(masterGain);
    mainOsc.start(startTime);
    mainOsc.stop(startTime + 1.9);

    // Âm bồi kim loại nhẹ ở đầu tiếng gảy
    const chimeGain = ctx.createGain();
    chimeGain.gain.setValueAtTime(0.0001, startTime);
    chimeGain.gain.linearRampToValueAtTime(gainPeak * 0.28, startTime + 0.004);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.16);
    chimeGain.connect(ctx.destination);

    const overtoneOsc = ctx.createOscillator();
    overtoneOsc.type = "triangle";
    overtoneOsc.frequency.setValueAtTime(freq * 3, startTime);
    overtoneOsc.connect(chimeGain);
    overtoneOsc.start(startTime);
    overtoneOsc.stop(startTime + 0.18);
  }

  private scheduleLoop = () => {
    if (!this.playing || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
      const step = MELODY[this.stepIndex];
      this.pluckTine(this.ctx, step.freq, this.nextNoteTime, 0.14);
      if (step.harmony) {
        this.pluckTine(this.ctx, step.harmony, this.nextNoteTime + 0.02, 0.075);
      }
      this.nextNoteTime += step.beats * this.beatSeconds;
      this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    }

    this.timerId = window.setTimeout(this.scheduleLoop, 90);
  };

  public start(): boolean {
    try {
      const ctx = this.ensureContext();
      if (this.playing) return true;
      this.playing = true;
      this.stepIndex = 0;
      this.nextNoteTime = ctx.currentTime + 0.05;
      this.scheduleLoop();
      return true;
    } catch {
      this.playing = false;
      return false;
    }
  }

  public stop(): void {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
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
