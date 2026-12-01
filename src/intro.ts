/** Intro level: voice clips with subtitles that explain the jam. */
export const INTRO_LINES: readonly string[] = [
  'Welcome to the UnitedXR Unofficial Game Jam.',
  "Here's the idea. This game is built by agents.",
  'If you have a cloud agent, connect it to this repository.',
  'Tell it to build something. A level, a mechanic, some art.',
  'It opens a pull request, and every pull request gets its own live preview link.',
  'Oded opens that link, tests it in his browser or headset, and if it works, he merges it.',
  'Then your idea is part of the game.',
  "Every level you see here started as somebody's prompt. Pick a level, or send in your own. Good luck.",
];

export const audioUrl = (name: string): string =>
  `${import.meta.env.BASE_URL}audio/${name}.mp3`;

const introClip = (i: number): string =>
  audioUrl(`intro-${String(i + 1).padStart(2, '0')}`);

/** Plays the lines in order. Falls back to a timer when audio cannot play. */
export class ClipPlayer {
  line = -1;
  playing = false;
  audioStarted = 0;
  private audio: HTMLAudioElement | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private token = 0;

  constructor(
    private onChange: (line: number, playing: boolean) => void,
    private lines: readonly string[] = INTRO_LINES,
    private clipFor: (i: number) => string = introClip,
  ) {}

  start(): void {
    this.go(0);
  }

  next(): void {
    this.go(this.line + 1);
  }

  stop(): void {
    this.token++;
    this.clear();
    this.playing = false;
    this.line = -1;
    this.onChange(this.line, this.playing);
  }

  private clear(): void {
    if (this.timer != null) clearTimeout(this.timer);
    this.timer = null;
    if (this.audio != null) {
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio = null;
    }
  }

  private go(i: number): void {
    this.token++;
    const token = this.token;
    this.clear();
    if (i >= this.lines.length) {
      this.playing = false;
      this.onChange(this.line, this.playing);
      return;
    }
    this.line = i;
    this.playing = true;
    this.onChange(this.line, this.playing);
    const advance = () => {
      if (token === this.token) this.go(i + 1);
    };
    const fallback = () => {
      if (token !== this.token || this.timer != null) return;
      const ms = Math.max(2500, this.lines[i].length * 70);
      this.timer = setTimeout(advance, ms);
    };
    try {
      const audio = new Audio(this.clipFor(i));
      this.audio = audio;
      audio.onended = advance;
      audio.onerror = fallback;
      audio.play().then(
        () => {
          if (token === this.token) this.audioStarted++;
        },
        fallback,
      );
    } catch {
      fallback();
    }
  }
}

export const IntroPlayer = ClipPlayer;
