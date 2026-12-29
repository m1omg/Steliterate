// The galaxy ages by the years that pass, not by the turns they are lived in (29 Dec). Its
// evaporation (η 18.4 to 21) and the Great Decay (η 37.5 to 39) took a chance of their own each
// turn, so the pace chose the galaxy's fate: at the Tide 46 systems in a hundred were cast out of
// it, at Quick ×10 97, and at Slow ×10 none; and the worlds of a quick game dissolved the sooner.
// So with the new stars of the Degenerate Age: Quick ×10 used up every brown dwarf, and lost nine
// systems to supernovae where the Tide lost one.
import { EVAPORATES, evolveUniverse, goneMeanwhile } from '../../../src/game/physics';
import { MATTER_DISSOLVES, MATTER_END } from '../../../src/game/fate';
import { newGame } from '../../../src/game/newGame';
import { stepTime } from '../../../src/game/eras';
import { livedShare } from '../../../src/game/sim/flare';
import { check, done, near } from '../lib';

const PACES = [['Slow ×10', -1], ['Tide', 0], ['Quick ×10', 1]] as const;
/** The dice: the same everywhere, and none of the game's own. */
const dice = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Galaxies aged from η `from` to `to` in the game's own turns at this pace, stopping at `marks` as the turns do at the end of an age. */
function age(games: number, pace: number, from: number, to: number, fate: 'decays' | 'stable', marks: number[]) {
  const rand = dice(29 + pace);
  let all = 0, turns = 0;
  const at = marks.map(() => ({ cast: 0, heart: 0, dissolved: 0 }));
  for (let g = 0; g < games; g++) {
    const s = newGame({ seed: 5000 + g * 977, length: 'standard', survivors: 3, difficulty: 'standard', protonFate: fate });
    const mine = Object.values(s.systems).filter((x) => x.special !== 'core' && x.special !== 'home' && x.primary.kind !== 'black_hole');
    const ids = new Set(mine.map((x) => x.id));
    all += mine.length;
    Object.assign(s, { era: 'degenerate', years: 10 ** from, eta: from });
    const n = { cast: 0, heart: 0, dissolved: 0 };
    marks.concat(to).forEach((mark, i) => {
      while (s.eta < mark - 1e-9) {
        const years = Math.min(stepTime('degenerate', s.years, s.eta, pace, 'standard').years, 10 ** mark);
        for (const note of evolveUniverse(s, s.years, years, rand)) {
          if (!ids.has(note.systemId)) continue;
          if (note.kind === 'ejected') n.cast++;
          if (note.kind === 'swallowed') n.heart++;
          // (each once: where a settlement stands, the turn sees to it, and here nobody does)
          if (note.kind === 'dissolved' && ids.delete(note.systemId)) n.dissolved++;
        }
        s.years = years;
        s.eta = Math.log10(years);
        turns++;
      }
      if (i < marks.length) for (const k of ['cast', 'heart', 'dissolved'] as const) at[i][k] += n[k];
    });
  }
  return { all, turns: turns / games, at };
}
const pct = (n: number, of: number) => Math.round((1000 * n) / of) / 10;

// the chance itself: however a stretch is cut into turns, the same share is left at its end
const half = (eta: number) => Math.max(0, Math.min(1, (eta - 18) / 4));
let left = 1;
for (let i = 0; i < 8; i++) left *= 1 - goneMeanwhile(half, 18 + i / 4, 18 + (i + 1) / 4);
near('eight turns of a quarter decade leave what one of two decades does', left, 1 - goneMeanwhile(half, 18, 20));
near('nothing left before: all of it goes', goneMeanwhile(half, 22, 23), 1);
near('before its time: nothing', goneMeanwhile(half, 16, 18), 0);

// the galaxy evaporates: half of it leaves, by η 19.7 as by η 21, at any pace
const evap = PACES.map(([name, pace]) => ({ name, ...age(pace === 1 ? 6 : 12, pace, 18, EVAPORATES[1] + 0.3, 'stable', [19.7, EVAPORATES[1] + 0.3]) }));
for (const r of evap) {
  const [mid, end] = r.at.map((a) => ({ cast: pct(a.cast, r.all), heart: pct(a.heart, r.all) }));
  check(Math.abs(end.cast - 46) < 5 && Math.abs(end.heart - 4) < 2.5, `${r.name} (${r.turns.toFixed(0)} turns): ${end.cast} in a hundred systems cast out, ${end.heart} into the Heart`);
  check(Math.abs(mid.cast + mid.heart - 29.3) < 6, `  and by η 19.7, half-way, ${(mid.cast + mid.heart).toFixed(1)} gone in all`);
}

// the Great Decay: the systems left follow the share of matter left
const decay = PACES.map(([name, pace]) => ({ name, ...age(pace === 1 ? 6 : 12, pace, 37, MATTER_END.decay, 'decays', [38, 38.5, MATTER_END.decay]) }));
for (const r of decay) {
  const [a, b, end] = r.at.map((x) => pct(x.dissolved, r.all));
  const due = (eta: number) => (100 * (eta - MATTER_DISSOLVES)) / (MATTER_END.decay - MATTER_DISSOLVES);
  check(Math.abs(a - due(38)) < 6 && Math.abs(b - due(38.5)) < 6 && end > 99.9, `${r.name} (${r.turns.toFixed(0)} turns): ${a}% of the systems dissolved by η 38, ${b}% by η 38.5, ${end}% by η 39`);
}

// new stars: brown dwarfs collide and white dwarfs merge as often over the same years at any pace
// (a slow turn lights one of each at most), and one merger in ten takes its system with it
const lit = PACES.map(([name, pace]) => {
  const rand = dice(71 + pace);
  const games = 16;
  const n = { turns: 0, collision: 0, merger: 0, supernova: 0, brown: 0, most: 0 };
  for (let g = 0; g < games; g++) {
    const s = newGame({ seed: 5000 + g * 977, length: 'standard', survivors: 3, difficulty: 'standard', protonFate: 'stable' });
    Object.assign(s, { era: 'degenerate', years: 1e15, eta: 15 });
    while (s.eta < 25) {
      const step = stepTime('degenerate', s.years, s.eta, pace, 'standard');
      const notes = evolveUniverse(s, s.years, step.years, rand, livedShare(s, pace, step)).map((x) => x.kind);
      const count = (k: string) => notes.filter((x) => x === k).length;
      n.collision += count('collision');
      n.merger += count('merger');
      n.supernova += count('supernova');
      n.most = Math.max(n.most, count('collision'), count('merger') + count('supernova'));
      s.years = step.years;
      s.eta = Math.log10(step.years);
      n.turns++;
    }
    n.brown += Object.values(s.systems).filter((x) => x.primary.kind === 'brown_dwarf' && !x.gone).length;
  }
  const per = (x: number) => Math.round((10 * x) / games) / 10;
  return { name, turns: n.turns / games, collision: per(n.collision), merger: per(n.merger), supernova: per(n.supernova), brown: per(n.brown), most: n.most };
});
const [slow, tide, quick] = lit;
for (const r of [tide, quick])
  check(Math.abs(r.collision - 10) < 2 && Math.abs(r.merger + r.supernova - 9.5) < 2, `${r.name} (${r.turns.toFixed(0)} turns): ${r.collision} collision stars and ${r.merger} merger stars a game, ${r.brown} brown dwarfs left`);
check(Math.abs(quick.brown - tide.brown) < 3, 'a quick game leaves as many brown dwarfs as the Tide');
check(slow.collision > 1 && slow.merger > 0.5 && lit.every((r) => r.most === 1), `${slow.name} (${slow.turns.toFixed(0)} turns): ${slow.collision} and ${slow.merger}, one of each a turn at most`);
check(lit.every((r) => r.supernova > 0.3 && r.supernova < 1.8), `supernovae: ${lit.map((r) => `${r.name} ${r.supernova}`).join(', ')} a game`);
// a turn kept with a new star is lived in full, but it is short: hardly another lights in it
{
  const rand = dice(5);
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const s = newGame({ seed: 1000, length: 'standard', survivors: 3, difficulty: 'standard', protonFate: 'stable' });
    Object.assign(s, { era: 'degenerate', years: 1e17, eta: 17 });
    n += evolveUniverse(s, 1e17, 1e17 + 4e11, rand, 1).filter((x) => x.kind === 'collision').length;
  }
  check(n > 15 && n < 65, `a turn of 400 billion years kept with a star lights another in ${n} of 400 (one in ten)`);
}
done('BY THE YEARS');
