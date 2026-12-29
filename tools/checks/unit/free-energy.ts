// The galaxy's free energy in words (29 Dec): what its fall takes from what we gather, and what it
// leaves alone, as the HUD's tip and the forecast say it, against what a settlement's turn really
// brings in, source by source and age by age; and what our own lifters and overdriven Hearths spend
// of it, against what a turn takes. (Until then both said that every source and deposit yields
// less, and that the Hunger was the main reason it fell.)
import { newGame } from '../../../src/game/newGame';
import { copyState } from '../../../src/game/save';
import { calendarEra } from '../../../src/game/fate';
import { gfeDead, gfeMatter, gfeNew } from '../../../src/game/physics';
import { colonyTurn } from '../../../src/game/sim/economy';
import { turnStep } from '../../../src/game/sim/flare';
import { freeEnergyTakes, gfePct, ourDrain } from '../../../src/game/sim/freeenergy';
import { computeMods } from '../../../src/game/sim/mods';
import { project } from '../../../src/game/sim/projection';
import { endTurn } from '../../../src/game/sim/turn';
import { capital } from '../../../src/game/sim/util';
import type { GameState, Primary } from '../../../src/game/types';
import { check, done, loadSave, near } from '../lib';

const LOW = 0.8;

/** What each structure of the capital brings in at a star like `primary`, at the galaxy's free energy `gfe`: energy and matter by structure. */
function gathered(base: GameState, primary: Partial<Primary>, structures: Record<string, number>, gfe: number): Record<string, number> {
  const s = copyState(base);
  s.gfe = gfe;
  const c = capital(s)!;
  const sys = s.systems[c.systemId];
  sys.primary = { ...sys.primary, spin: 0, spinMax: 0, rekindle: 0, ...primary } as Primary;
  const b = s.bodies[c.bodyId];
  Object.assign(b, { rogue: false, coreHeat: 0.5, richness: 1, hydrogen: 1 });
  const step = turnStep(s);
  const out: Record<string, number> = {};
  for (const [id, n] of Object.entries(structures)) {
    c.structures = { [id]: n };
    const y = colonyTurn(s, c, { mods: computeMods(s), years: s.years, L: step.turnLength, logL: Math.log10(step.turnLength), paceFactor: 1 }, 1e9).y;
    c.structures = {};
    const none = colonyTurn(s, c, { mods: computeMods(s), years: s.years, L: step.turnLength, logL: Math.log10(step.turnLength), paceFactor: 1 }, 1e9).y;
    out[id] = y.energy - none.energy + (y.matter - none.matter);
  }
  return out;
}
/** How much is left of each, at 80% free energy, of what it brings in at 100%. */
function left(base: GameState, primary: Partial<Primary>, structures: Record<string, number>): Record<string, number> {
  const full = gathered(base, primary, structures, 1);
  const low = gathered(base, primary, structures, LOW);
  return Object.fromEntries(Object.keys(structures).map((k) => [k, full[k] > 0 ? low[k] / full[k] : NaN]));
}
const words = (s: GameState, gfe: number): string => freeEnergyTakes({ ...s, gfe } as GameState);
const cut = (share: number): string => `now ${Math.round((1 - share) * 100)}% less`;

// ---------------------------------------------------------------- the Dusk
const dusk = newGame({ seed: 1000, length: 'standard', survivors: 3, difficulty: 'standard' });
{
  const red = left(dusk, {}, { solar_array: 1, orbital_collector: 1, geothermal_tap: 1, fusion_plant: 1, mine: 1, hydrogen_skimmer: 1, stellar_lifter: 1 });
  for (const id of ['solar_array', 'orbital_collector', 'geothermal_tap', 'fusion_plant']) near(`in the Dusk, at 80% free energy, a red dwarf's settlement gathers as much as ever: ${id}`, red[id], 1);
  for (const id of ['mine', 'hydrogen_skimmer', 'stellar_lifter']) near(`but brings in less matter: ${id}`, red[id], gfeMatter(LOW));
  near('an old white dwarf’s glow is as it was', left(dusk, { kind: 'white_dwarf', formed: 1e10 }, { orbital_collector: 1 }).orbital_collector, 1);
  near('and a neutron star’s beams', left(dusk, { kind: 'neutron_star' }, { orbital_collector: 1 }).orbital_collector, 1);
  near('a black hole’s disk gives less', left(dusk, { kind: 'black_hole' }, { orbital_collector: 1 }).orbital_collector, gfeDead(LOW));
  const w = words(dusk, LOW);
  check(new RegExp(`mining, scooping and lifting bring in less matter for everyone \\(${cut(gfeMatter(LOW))}\\)`).test(w), `the words: matter, ${cut(gfeMatter(LOW))}`);
  check(new RegExp(`the disks of black holes give less light \\(${cut(gfeDead(LOW))}\\)`).test(w) && /The stars, the heat of worlds and fusion give as much as ever/.test(w), `the disks, ${cut(gfeDead(LOW))}; and that the rest is as ever`);
  check(!/now 0% less|now -/.test(words(dusk, 1)) && !/now/.test(words(dusk, 1)), 'at 100% no figure is given');
}

// ---------------------------------------------------------------- the Degenerate Age
const deg = loadSave('9eea773-seed1000-turn119-merger.json.gz'); // η 17.65, the capital at a halo ember
{
  check(calendarEra(deg) === 'degenerate', 'the Degenerate Age');
  const l = (p: Partial<Primary>, id: string) => left(deg, p, { [id]: 1 })[id];
  near('an ember gives less', l({ kind: 'white_dwarf', halo: true }, 'ember_collector'), gfeDead(LOW));
  near('a brown dwarf gives less', l({ kind: 'brown_dwarf', mass: 0.05, formed: 1e10 }, 'infrared_shroud'), gfeDead(LOW));
  near('a black hole’s disk gives less', l({ kind: 'black_hole' }, 'orbital_collector'), gfeDead(LOW));
  near('a pulsar beams less, by the matter’s share', l({ kind: 'neutron_star' }, 'orbital_collector'), gfeMatter(LOW));
  near('a new star shines a little fainter', l({ kind: 'collision_star', bornAt: deg.years, diesAt: deg.years * 10 }, 'orbital_collector'), gfeNew(LOW));
  near('the heat of a world is as it was', l({}, 'geothermal_tap'), 1);
  near('and fusion', l({}, 'fusion_plant'), 1);
  near('and a black hole’s spin', l({ kind: 'black_hole', spin: 1000, spinMax: 1000 }, 'penrose_harvester'), 1);
  near('mines bring in less', l({}, 'mine'), gfeMatter(LOW));
  const w = words(deg, LOW);
  check(new RegExp(`bring in less matter for everyone, and pulsars beam less \\(${cut(gfeMatter(LOW))}\\); embers, brown dwarfs and the disks of black holes give less light \\(${cut(gfeDead(LOW))}\\)`).test(w), `the words: ${w}`);
  check(/New stars light less often, and shine a little fainter/.test(w) && /The heat of worlds, fusion and a black hole’s spin give as much as ever/.test(w), 'new stars, and what is as ever');
}

// ---------------------------------------------------------------- after matter, and the Dark Era
{
  const gone = copyState(deg);
  Object.assign(gone, { fate: 'decay', protonsDecay: true, years: 1e41, eta: 41, era: 'blackhole' });
  check(/^Nothing left to gather depends on it any more: a black hole’s spin and its Hawking light give as much as ever\.$/.test(words(gone, LOW)), `once matter is gone: “${words(gone, LOW)}”`);
  Object.assign(gone, { era: 'dark' });
  check(words(gone, LOW) === 'Nothing left to gather depends on it any more.', 'nor of holes in the Dark Era, where none are left');
}

// ---------------------------------------------------------------- what we spend of it ourselves
{
  const spend = (lifters: number, overdrive: boolean) => {
    const s = copyState(dusk);
    const c = capital(s)!;
    s.gfe = 0.9;
    s.civ.flags.gfe_prev = 0.9;
    if (lifters) c.structures.stellar_lifter = lifters;
    if (overdrive) c.overdrive = true;
    const said = ourDrain(s, project(s).ctx.paceFactor);
    s.civ.pending.length = 0;
    endTurn(s);
    return { said, fell: 0.9 - s.gfe, text: s.civ.forecasts.find((f) => f.kind === 'gfe')?.text ?? '' };
  };
  const none = spend(0, false);
  const both = spend(1, true);
  check(none.said === 0 && !/of ours spend|our own/.test(none.text), `nothing of ours: nothing said to be ours (“${none.text.slice(0, 60)}…”)`);
  near('a Stellar Lifter and an overdriven Hearth spend in a turn what is said', both.fell - none.fell, both.said, 1e-6);
  check(both.said > 0.001 && both.text.includes(`our own lifters and overdriven Hearths spend ${gfePct(both.said)} a turn`), `and the forecast says so: “${both.text.slice(0, 120)}…”`);
  check(!/Every source|main reason/.test(both.text) && both.text.includes('The stars, the heat of worlds and fusion give as much as ever'), 'with what its fall takes, and no more than that');
}

// ---------------------------------------------------------------- overdrive, by the time it runs
{
  // over the same time a Hearth in overdrive wears and spends the same, in however many turns: at
  // Quick ×10 it wore ten times as fast for the energy it gave, and at Slow ×10 a tenth
  const run = (pace: number, turns: number, overdrive: boolean) => {
    const s = copyState(dusk);
    const c = capital(s)!;
    s.civ.charters.push('overdrive_protocols');
    c.overdrive = overdrive;
    s.civ.pace = pace;
    const at = s.gfe;
    let share = 0;
    for (let i = 0; i < turns; i++) {
      s.civ.pending.length = 0;
      share += project(s).ctx.paceFactor;
      endTurn(s);
    }
    return { damage: capital(s)!.damage, gfe: at - s.gfe, share, years: s.years - dusk.years };
  };
  const tide = run(0, 2, true);
  const quick = run(1, 20, true);
  const slow = run(-1, 1, true);
  near('two turns at the Tide wear an overdriven Hearth by 0.04 each', tide.damage, 0.08, 1e-6);
  near('twenty at Quick ×10, the same time, by as much', quick.damage / quick.share, tide.damage / tide.share, 1e-6);
  near('and one at Slow ×10, which covers ten, by ten turns’ wear', slow.damage / slow.share, tide.damage / tide.share, 1e-6);
  check(Math.abs(quick.share - 2) < 1e-6 && Math.abs(slow.share - 10) < 1e-6 && Math.abs(quick.years / tide.years - 1) < 0.01, `(${quick.share.toFixed(2)} and ${slow.share.toFixed(0)} Tide turns)`);
  near('the free energy it spends goes the same way', (quick.gfe - run(1, 20, false).gfe) / 2, (tide.gfe - run(0, 2, false).gfe) / 2, 1e-3);
}
done('FREE ENERGY');
