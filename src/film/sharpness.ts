// How many pixels a film is drawn with, on a device that cannot keep up. Judged every half second by
// the middle gap between its frames: slower than about 22 frames a second, it comes down by 15 to
// 40% each way, the slower the more, to half a pixel a point at least.
//
// And back up (29 Dec): it only ever came down, so a slow first few seconds, its pictures still being
// painted on a small tablet, left the whole film at half its sharpness. Two seconds with time to spare
// bring it a step back up, as far as what the frames take now says the device could draw. A step that
// proves too much goes back down, waits eight seconds before the next, and after a second failure the
// film stays where it is, so the picture never pumps.

/** Frames further apart than this (ms) are too slow: fewer pixels. */
export const SLOW_GAP = 45;
/** Half-second judgements in a row with time to spare before a step up, and those a step up must hold. */
const CALM = 4;
/** Half seconds a step up that failed waits before the next. */
const WAIT = 16;

export class Sharpness {
  /** Device pixels per CSS pixel to draw at now. */
  at: number;
  /** The least it may come down to. */
  readonly least: number;
  private calm = 0;
  private wait = 0;
  private failed = 0;
  /** A step up on trial: what it was before, and the half seconds left to hold. */
  private climb: { from: number; left: number } | null = null;

  constructor(readonly full: number) {
    this.at = full;
    this.least = Math.min(full, 0.5);
  }

  /**
   * The resolution to draw at after a half second whose middle gap was `mid` ms. `beat`: the
   * shortest gap of the film so far, which is the display's own where it draws at thirty a second.
   */
  judge(mid: number, beat = 0): number {
    if (mid > SLOW_GAP) {
      this.calm = 0;
      if (this.climb) {
        this.at = this.climb.from;
        this.climb = null;
        this.failed++;
        this.wait = WAIT;
      } else this.at = Math.max(this.least, this.at * Math.min(0.85, Math.max(0.6, Math.sqrt(30 / mid))));
      return this.at;
    }
    if (this.climb && --this.climb.left <= 0) this.climb = null;
    if (this.at >= this.full || this.failed > 1) return this.at;
    if (this.wait > 0) {
      this.wait--;
      return this.at;
    }
    // time to spare: over thirty-five frames a second, or as many as the display shows
    this.calm = mid < 28 || (mid < 36 && mid <= beat * 1.1) ? this.calm + 1 : 0;
    if (this.calm < CALM) return this.at;
    this.calm = 0;
    this.climb = { from: this.at, left: CALM };
    // (what a frame takes goes with its pixels: up to where it would take 40 ms, if it takes all of this gap now)
    this.at = Math.min(this.full, this.at * Math.min(1.6, Math.max(1.15, Math.sqrt(40 / mid))));
    return this.at;
  }
}
