// The vacuum, a hidden fate (7 Nov; vacuum.ts). The setting "What of the vacuum?":
// - absent (every game before) or Stable: the lowest there is, nothing ends by it, known;
// - Unknown: a third each of stable, the Higgs field's metastable vacuum and a landscape vacuum,
//   by a hash of the seed (no draw: every seed keeps its galaxy), told by the Vacuum Question;
// - the Higgs vacuum falls early in the Dark Era: Andreassen, Frost & Schwartz's lifetime (10¹⁶¹
//   years, 95%: 10⁶⁵ to 10¹³⁸³) as the wait for a bubble inside our horizon, 10⁶¹³ (10²²⁹ to 10⁵⁵⁰¹);
// - a landscape vacuum falls to its final state between λ 34 and 122, always before the Recurrence;
// - the chance the forecast gives rises every turn, at every length and pace, and is the
//   distribution's, never the hidden date's;
// - the fall ends the game for everyone ("The True Vacuum", "The Final State"), after a Work finished
//   that turn and before the Fade and the Recurrence: a defeat (27 Dec, the player: "vacuum bubble
//   endings should be defeat"; until then Endurance, and a game finished so is read as a defeat);
// - The Other Side (27 Dec, "make a new ending where one seeds the new vacuum with the pattern of
//   one civilization, preserving it in some form"): Reading the Wall and The Writing on the Wall only
//   where the vacuum is known to fall, and ours alone; the Work only in the Dark Era; finished, it
//   waits for the fall, and wins if Continuity is then at least 50 and Taint at most 29;
// - the False Vacuum event comes only while the vacuum is unknown; the Chronometer's marks follow
//   what is known.
import { deepMilestonesFor, stepTime } from '../../../src/game/eras';
import { EVENT_BY_ID } from '../../../src/game/data/events';
import { TECH_BY_ID } from '../../../src/game/data/techs';
import { DARK_ENDING, ENDURANCE_ENDING, VACUUM_EPILOGUE, WORK_BY_ID, WRITING, WRITING_CONTINUITY } from '../../../src/game/data/works';
import { newGame } from '../../../src/game/newGame';
import { Rng } from '../../../src/game/rng';
import { startWork } from '../../../src/game/sim/actions';
import { continuityLoss } from '../../../src/game/sim/continuity';
import { checkEndings, workCost, workDone, workRequirementMet } from '../../../src/game/sim/endings';
import { updateForecasts } from '../../../src/game/sim/forecast';
import { completeTech, techAvailable, techVisible } from '../../../src/game/sim/research';
import { endTurn } from '../../../src/game/sim/turn';
import { LANDSCAPE_FROM, LANDSCAPE_TO, VACUUM_ENDING, fallChance, fallKnown, fallQuantile, outcomeKind, vacuumFallsAt, vacuumKnown, vacuumOf, zOf } from '../../../src/game/vacuum';
import { hashSeed } from '../../../src/game/rng';
import type { EpochLength, GameState } from '../../../src/game/types';
import { darkGame } from '../darkgame';
import { check, done } from '../lib';

// ---------------------------------------------------------------- the setting
const plain = newGame({ seed: 1000, civsAsleep: true });
check(plain.settings.vacuum === undefined && vacuumOf(plain) === 'stable' && vacuumKnown(plain) && vacuumFallsAt(plain) === Infinity, 'absent, as in every game before: stable, known, never falling');
const galaxy = (g: GameState) => hashSeed(JSON.stringify({ s: g.systems, b: g.bodies, v: g.survivors }, (_k, v) => (v === Infinity ? '__inf' : v)));
check(['higgs', 'landscape', 'unknown'].every((v) => galaxy(newGame({ seed: 1000, civsAsleep: true, vacuum: v as 'higgs' })) === galaxy(plain)), 'the setting changes nothing in the galaxy (no draw is taken)');
const count = { stable: 0, higgs: 0, landscape: 0 };
for (let seed = 0; seed < 900; seed++) count[vacuumOf({ settings: { seed, vacuum: 'unknown' }, civ: { techs: [] } } as unknown as GameState)]++;
check(Object.values(count).every((n) => Math.abs(n - 300) < 45), `unknown: a third each over 900 seeds (${count.stable} stable, ${count.higgs} Higgs, ${count.landscape} landscape)`);

// ---------------------------------------------------------------- the dates
const z = (eta: number) => zOf(Math.log10(eta));
const halfTurn = 0.5 * Math.sqrt(0.0029);
const want: [number, number][] = [[0.025, 228.6], [0.5, 612.6], [0.975, 5500.6]];
for (const [u, eta] of want) {
  const got = Math.pow(10, fallQuantile('higgs', u));
  check(Math.abs(zOf(fallQuantile('higgs', u)) - z(eta)) <= halfTurn, `the Higgs vacuum's ${u * 100}% date near η ${eta} (${got.toFixed(0)}; within half a Tide turn)`);
}
check([0, 0.3, 0.7, 0.999].every((u) => fallQuantile('landscape', u) >= LANDSCAPE_FROM && fallQuantile('landscape', u) < LANDSCAPE_TO), 'a landscape vacuum falls between λ 34 and 122, always before the Recurrence');

// the chance per turn rises, at every length and pace (the Dark Era's paces: half, one or two Tide turns)
for (const length of ['brief', 'standard', 'vast'] as EpochLength[]) {
  for (const pace of [1, 0, -1]) {
    for (const v of ['higgs', 'landscape'] as const) {
      let y = 1e100;
      let e = 100;
      let last = -1;
      let rising = true;
      let n = 0;
      while (Math.log10(e) < 122 && n < 400) {
        const st = stepTime('dark', y, e, pace, length);
        const p = fallChance(v, Math.log10(e), Math.log10(st.eta));
        if (p + 1e-12 < last && last < 0.999) rising = false;
        last = p;
        y = st.years;
        e = st.eta;
        n++;
      }
      check(rising, `${v}, ${length}, pace ${pace}: the chance rises every turn (${n} turns)`);
    }
  }
}

// ---------------------------------------------------------------- the end
{
  const s = darkGame({ vacuum: 'higgs' });
  const at = vacuumFallsAt(s);
  let before = Math.log10(s.eta);
  let n = 0;
  while (!s.civ.outcome && n < 60) {
    before = Math.log10(s.eta);
    s.civ.pending.length = 0;
    s.civ.energy = Math.max(s.civ.energy, 4000);
    s.civ.continuity = 100;
    endTurn(s);
    n++;
  }
  const o = s.civ.outcome;
  check(o?.ending === VACUUM_ENDING.higgs && o.kind === 'defeat' && before < at && Math.log10(s.eta) >= at, `a Higgs game ends as the turn passes its date (λ ${at.toFixed(2)}): ${o?.kind} "${o?.ending}" in Dark turn ${n}, λ ${before.toFixed(2)} to ${Math.log10(s.eta).toFixed(2)}`);
  check(n >= 6 && n <= 18, `early in the Dark Era (turn ${n})`);
}
{
  // a Work finished the turn it falls stands; the fall comes before the Fade
  const s = darkGame({ vacuum: 'landscape' });
  s.eta = Math.pow(10, vacuumFallsAt(s) + 0.01);
  s.civ.works.hibernal_cascade = workCost(s, 'hibernal_cascade');
  check(checkEndings(s)?.kind === 'victory', `a Work finished as it falls stands (${s.civ.outcome?.ending})`);
  const t = darkGame({ vacuum: 'landscape' });
  t.eta = Math.pow(10, vacuumFallsAt(t) + 0.01);
  t.civ.continuity = 0;
  check(checkEndings(t)?.ending === VACUUM_ENDING.landscape, `before the Fade, as it falls in the turn (${t.civ.outcome?.ending})`);
  const u = darkGame({ vacuum: 'landscape' });
  u.eta = Math.pow(10, 122.5);
  check(checkEndings(u)?.ending === VACUUM_ENDING.landscape, 'and always before the Recurrence');
  const v = darkGame();
  v.eta = Math.pow(10, 122.5);
  check(checkEndings(v)?.ending === 'Recurrence', 'a stable vacuum: the Recurrence, as ever');
}

// ---------------------------------------------------------------- a defeat, and how it was counted before
{
  const old = (ending: string) => outcomeKind({ kind: 'endurance', ending });
  check(old(VACUUM_ENDING.higgs) === 'defeat' && old(VACUUM_ENDING.landscape) === 'defeat' && old(ENDURANCE_ENDING.ending) === 'endurance' && outcomeKind({ kind: 'victory', ending: 'The Other Side' }) === 'victory' && outcomeKind({ kind: 'dark', ending: DARK_ENDING.ending }) === 'dark', 'a game finished while a fall was Endurance is read as a defeat, and no other ending changes');
  check(Object.values(VACUUM_ENDING).every((e) => (VACUUM_EPILOGUE[e] ?? '').length > 200 && !/You lasted/.test(VACUUM_EPILOGUE[e])), 'their last words no longer console');
}

// ---------------------------------------------------------------- The Other Side
const wall = TECH_BY_ID.reading_the_wall;
const work = WORK_BY_ID[WRITING];
{
  const stable = darkGame();
  const unknown = darkGame({ vacuum: 'unknown' });
  check(['higgs', 'landscape'].every((v) => techVisible(darkGame({ vacuum: v as 'higgs' }), wall) && techAvailable(darkGame({ vacuum: v as 'higgs' }), wall.id)), 'Reading the Wall where the vacuum was chosen to fall');
  check(!techVisible(stable, wall) && !fallKnown(stable) && !techVisible(unknown, wall) && !fallKnown(unknown), 'not where it is stable, nor before we know');
  // an unknown vacuum, told by the Vacuum Question: seeds holding each of the three
  const told: Record<string, boolean> = {};
  for (let seed = 1000; Object.keys(told).length < 3 && seed < 1030; seed++) {
    const g = newGame({ seed, civsAsleep: true, vacuum: 'unknown' });
    g.civ.techs.push('vacuum_question');
    told[vacuumOf(g)] = techVisible(g, wall);
  }
  check(told.stable === false && told.higgs === true && told.landscape === true, `an unknown vacuum: once told, only where it falls (${JSON.stringify(told)})`);
}
{
  // only in the Dark Era
  const b = darkGame({ vacuum: 'higgs' });
  b.era = 'blackhole';
  b.civ.techs.push(wall.id);
  check(startWork(b, WRITING) === 'Not in this age.', 'the Writing is not to be begun before the Dark Era');
  // begun, finished, and waiting; then the wall
  const s = darkGame({ vacuum: 'higgs' });
  check(startWork(s, WRITING) === 'Needs research.', 'nor without its research');
  s.civ.techs.push(wall.id);
  check(s.civ.energy < work.energy && startWork(s, WRITING) === `Beginning it needs ${work.energy} energy.`, 'nor without the energy');
  s.civ.energy = 4000;
  const e0 = s.civ.energy;
  check(startWork(s, WRITING) === null && s.civ.work === WRITING && e0 - s.civ.energy === work.energy, `begun, for ${work.energy} energy`);
  s.civ.works[WRITING] = workCost(s, WRITING) - 1;
  s.civ.flags.insight_bank = 0;
  s.civ.pending.length = 0;
  endTurn(s);
  check(workDone(s, WRITING) && !s.civ.work && !s.civ.outcome && workRequirementMet(s, WRITING), `finished, it does not end the game (Continuity ${s.civ.continuity.toFixed(1)}): it waits`);
  check(s.civ.log.some((l) => /The Writing on the Wall is finished/.test(l.text)), 'and the Record says so');
  let n = 0;
  while (!s.civ.outcome && n < 60) {
    s.civ.pending.length = 0;
    s.civ.energy = Math.max(s.civ.energy, 4000);
    s.civ.continuity = 80;
    endTurn(s);
    n++;
  }
  const o = s.civ.outcome;
  check(o?.kind === 'victory' && o.ending === 'The Other Side' && o.ending === work.ending && Math.log10(s.eta) >= vacuumFallsAt(s), `until the vacuum falls: ${o?.kind} "${o?.ending}", ${n} turns later`);
}
{
  /** The vacuum fallen, the Writing `done` as a share of its cost, at this Continuity and Taint. */
  const fall = (vacuum: 'higgs' | 'landscape', done: number, continuity: number, taint = 0) => {
    const s = darkGame({ vacuum });
    s.eta = Math.pow(10, vacuumFallsAt(s) + 0.01);
    s.civ.works[WRITING] = workCost(s, WRITING) * done;
    s.civ.continuity = continuity;
    s.civ.taint = taint;
    return checkEndings(s);
  };
  for (const v of ['higgs', 'landscape'] as const) {
    const at = fall(v, 1, WRITING_CONTINUITY);
    const under = fall(v, 1, WRITING_CONTINUITY - 0.1);
    check(at?.ending === 'The Other Side' && under?.kind === 'defeat' && under.ending === VACUUM_ENDING[v], `${v}: as it falls, Continuity ${WRITING_CONTINUITY} carries it (${at?.ending}), ${WRITING_CONTINUITY - 0.1} does not (${under?.ending})`);
    const part = fall(v, 0.99, 100);
    const none = fall(v, 0, 100);
    check(part?.kind === 'defeat' && none?.kind === 'defeat', `${v}: unfinished, or not begun: a defeat`);
    check(fall(v, 1, 90, work.maxTaint)?.kind === 'victory' && fall(v, 1, 90, work.maxTaint + 1)?.kind === 'defeat', `${v}: with Taint at ${work.maxTaint} it is still us, at ${work.maxTaint + 1} no longer`);
  }
  // a Work that ends the game as it is finished still comes first, and another civilization has no part in it
  const s = darkGame({ vacuum: 'higgs' });
  s.eta = Math.pow(10, vacuumFallsAt(s) + 0.01);
  s.civ.works[WRITING] = workCost(s, WRITING);
  s.civ.works.hibernal_cascade = workCost(s, 'hibernal_cascade');
  check(checkEndings(s)?.ending === 'The Long Thought', 'another Work finished as it falls comes first');
  const t = darkGame({ vacuum: 'higgs' });
  t.civ.continuity = 100;
  check(workRequirementMet(t, WRITING), 'ours: whole enough');
  t.player = 'someone else';
  check(!workRequirementMet(t, WRITING), 'and ours alone: not another civilization’s');
}
{
  // what the forecast says of it, step by step
  const said = (put: number, continuity: number, tech = true, taint = 0) => {
    const s = darkGame({ vacuum: 'higgs' });
    if (tech) s.civ.techs.push(wall.id);
    if (put) s.civ.works[WRITING] = workCost(s, WRITING) * put;
    s.civ.continuity = continuity;
    s.civ.taint = taint;
    updateForecasts(s);
    return s.civ.forecasts.find((x) => x.kind === 'vacuum')?.text ?? '';
  };
  check(/research Reading the Wall/.test(said(0, 100, false)) && /can be begun now/.test(said(0, 100)) && /is 40% written/.test(said(0.4, 100)), 'the forecast says how far it is: the research, begun, part done');
  check(/is finished, and waits/.test(said(1, 78)) && /78 now/.test(said(1, 78)) && /worn too thin/.test(said(1, 46)) && /no longer us/.test(said(1, 78, true, 40)), 'and once finished, whether we are whole enough for it to carry');
  check(continuityLoss(darkGame({ vacuum: 'higgs' }), false) > 0, '(and every turn in the dark costs some of it)');
}

// ---------------------------------------------------------------- what we know of it
{
  const s = darkGame({ vacuum: 'unknown' });
  const q = TECH_BY_ID.vacuum_question;
  check(!vacuumKnown(s) && techVisible(s, q), 'unknown: not known, and the Vacuum Question there to research');
  check(!techVisible(darkGame(), q) && !techVisible(darkGame({ vacuum: 'higgs' }), q), 'chosen: nothing to find out');
  const fv = EVENT_BY_ID.false_vacuum;
  check(!!fv.bind?.(s, new Rng(1)) && !fv.bind?.(darkGame(), new Rng(1)), 'the False Vacuum event only while it is unknown');
  completeTech(s, 'vacuum_question');
  check(vacuumKnown(s) && s.civ.pending.some((p) => p.defId === 'vacuum_answer'), 'the Vacuum Question tells (its answer comes)');
  const higgs = darkGame({ vacuum: 'higgs' });
  updateForecasts(higgs);
  const f = higgs.civ.forecasts.find((x) => x.kind === 'vacuum');
  check(!!f && /this turn/.test(f.title) && /no warning and no defence/.test(f.text), `a known Higgs vacuum: the forecast gives its chance ("${f?.title}")`);
  const st = darkGame();
  updateForecasts(st);
  const un = darkGame({ vacuum: 'unknown' });
  updateForecasts(un);
  check(!st.civ.forecasts.some((x) => x.kind === 'vacuum') && !un.civ.forecasts.some((x) => x.kind === 'vacuum'), 'none where it is stable, or not known');
  // before the Dark Era: a date for the HUD (not "now"), the likeliest for the Higgs vacuum, the earliest for a landscape one
  for (const [v, at] of [['higgs', Math.log10(fallQuantile('higgs', 0.5))], ['landscape', Math.log10(LANDSCAPE_FROM)]] as const) {
    const b = darkGame({ vacuum: v });
    b.era = 'blackhole';
    b.eta = 0;
    b.years = 1e80;
    updateForecasts(b);
    const g = b.civ.forecasts.find((x) => x.kind === 'vacuum');
    check(!!g && g.dueEta !== undefined && Math.abs(Math.log10(Math.log10(g.dueEta)) - at) < 1e-9 && /turns into it at the Tide/.test(g.text), `in the Black Hole Age, the ${v} vacuum's forecast gives a date (η 10^${Math.log10(g?.dueEta ?? 1).toFixed(1)}): "${g?.text.slice(0, 60)}…"`);
  }
}
{
  const labels = (v: 'stable' | 'higgs' | 'landscape' | null) => deepMilestonesFor(null, v).map((m) => m.label);
  const unknown = deepMilestonesFor(null, null);
  check(labels(null).includes('Vacuum decay?') && labels(null).includes('The final state?') && /If the vacuum lasts/.test(unknown.find((m) => m.label === 'Recurrence')?.detail ?? ''), 'the Chronometer, not knowing: the Higgs decay, the final state, the Recurrence if the vacuum lasts');
  check(Math.abs((unknown.find((m) => m.label === 'Vacuum decay?')?.at ?? 0) - Math.log10(613)) < 1e-9, 'the Higgs decay where a bubble can reach us, near 10⁶¹³ years (not 10¹⁶¹)');
  check(!labels('stable').some((l) => /vacuum|final state/i.test(l)) && labels('stable').includes('Recurrence'), 'stable: the Recurrence alone');
  check(labels('higgs').includes('The true vacuum (most likely)') && !labels('higgs').includes('Recurrence'), 'the Higgs vacuum: its fall, and no Recurrence');
  check(labels('landscape').includes('The final state (earliest)') && !labels('landscape').includes('Recurrence'), 'a landscape vacuum: its final state, and no Recurrence');
}

done('VACUUM');
