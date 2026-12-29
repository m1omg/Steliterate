// How many pixels a film is drawn with (src/film/sharpness.ts). On a device that cannot keep up it
// comes down, and until 29 Dec it never came back: a slow first few seconds, its pictures still
// being painted, left the whole film at half its sharpness. Now two seconds with time to spare bring
// it a step back up; a step that proves too much goes back down and is tried once more at most, so
// the picture never pumps. The same whatever the display's refresh rate.
import { Sharpness } from '../../../src/film/sharpness';
import { check, done } from '../lib';

/**
 * A film of `secs` seconds on a device whose frame takes `cost(t, pixels)` ms, on a display of `hz`:
 * every half second judged by its frames' gap, as player.ts does it. What it drew with, by half second.
 */
function film(full: number, hz: number, secs: number, cost: (t: number, px: number) => number): number[] {
  const s = new Sharpness(full);
  const beat = 1000 / hz;
  let least = Infinity;
  const drawn: number[] = [];
  for (let t = 0; t < secs; t += 0.5) {
    const gap = Math.max(1, Math.ceil(cost(t, s.at * s.at) / beat - 1e-9)) * beat;
    least = Math.min(least, gap);
    drawn.push(s.judge(gap, least));
  }
  return drawn;
}
/** How often it went up, and down. */
const turns = (d: number[], full: number) => {
  let up = 0;
  let down = 0;
  [full, ...d].forEach((x, i, a) => i && (x > a[i - 1] ? up++ : x < a[i - 1] && down++));
  return { up, down };
};
const show = (d: number[]) => [...new Set(d.map((x) => x.toFixed(2)))].join(' → ');

// a device quick enough, its first four seconds busy (a frame six times as slow while the pictures are painted)
for (const hz of [30, 60, 90, 120, 144]) {
  const d = film(1, hz, 40, (t, px) => 12 * px * (t < 4 ? 6 : 1) + (t < 4 ? 40 : 0));
  const back = d.findIndex((x, i) => i > 8 && x === 1) / 2;
  check(Math.min(...d.slice(0, 8)) < 0.7 && d.at(-1) === 1 && back > 4 && back < 16, `${hz} Hz: a slow first four seconds, then drawn at full again from ${back} s (${show(d)})`);
}
// on a sharp screen (two pixels a point) too
{
  const d = film(2, 60, 60, (t, px) => 4 * px * (t < 4 ? 6 : 1) + (t < 4 ? 40 : 0));
  check(d.at(-1) === 2, `two pixels a point: back to both (${show(d)})`);
}
// a device that can never draw it whole: it comes down, tries twice at most, and stays
for (const hz of [60, 120]) {
  const d = film(1, hz, 120, (_t, px) => 62 * px);
  const { up, down } = turns(d, 1);
  const slow = d.filter((_x, i) => 62 * (i ? d[i - 1] : 1) ** 2 > 45).length;
  check(up <= 2 && down <= 4 && d.at(-1)! < 1 && 62 * d.at(-1)! ** 2 <= 45, `${hz} Hz: one that cannot draw it whole settles where it can (${show(d)}; ${up} up, ${down} down in two minutes)`);
  check(slow <= 4, `and is slow for ${slow / 2} s of them in all`);
}
// a very slow one: down to half a pixel a point, and there it stays
{
  const d = film(1, 60, 60, (_t, px) => 40 + 160 * px);
  check(d.at(-1) === 0.5 && turns(d, 1).up === 0, `a very slow one stays at the least (${show(d)})`);
}
// one that keeps up is never touched, nor one that draws at thirty a second by choice
{
  const fast = film(1.25, 60, 60, () => 14);
  const thirty = film(1.25, 30, 60, () => 14);
  check([...fast, ...thirty].every((x) => x === 1.25), 'one that keeps up is never touched, at 60 or 30 frames a second');
}
// a heavy stretch in the middle: down for it, and up again after
{
  const d = film(1, 60, 80, (t, px) => (t > 20 && t < 30 ? 70 : 14) * px);
  check(Math.min(...d.slice(42, 58)) < 0.9 && d.at(-1) === 1, `a heavy scene: fewer pixels for it, and all of them again after (${show(d)})`);
}

done('FILM SHARPNESS');
