import { STRUCTURE_BY_ID, type StructureDef } from '../data/structures';
import { szilardYield } from './szilard';
import { FORMS, HORIZON_PACE, HORIZON_UPKEEP, WEAVE_PACE, WEAVE_ROOM, WEAVE_UPKEEP, horizonRoom } from '../data/forms';
import { THREAD_DEFS } from '../data/threads';
import { frozenHard, gfeMatter, hawkingLight, insolation, siphonsRunning, sourceLight, tooColdForOpenAir, type SourceInfo } from '../physics';
import type { Colony, GameState, ThreadId, YieldBreakdown, YieldLine } from '../types';
import { THREADS } from '../types';
import { THAW_ROOM, scorched, thawed } from './flare';
import { habitabilityOf } from './terraform';
import { type Mods, strainFor, type Strain } from './mods';
import { clamp, colonies, eraIndex, formOf, leftBehind } from './util';
import { calendarEra, fateOf, matterGone } from '../fate';
import { FLOW_DORMANT, FLOW_WATCH, flowing, keeping } from './flow';
import { thinShare } from './thinning';
import { netYield } from './positronium';
import { ironAge } from './deeptime';
import { gasLeft, nebulaNear } from '../interregnum';

export interface TurnContext {
  years: number; // start of the coming turn
  L: number; // its length in years (Infinity in deep time)
  logL: number;
  paceFactor: number; // share of the Tide turn actually lived: 10^-pace, or what a clock's turn covers (livedShare)
  upkeepShare?: number; // what its machines, sleepers and fleets cost, in Tide turns (upkeepShare, flare.ts; else max(1, paceFactor))
  mods: Mods;
}

/** What a turn's machines, sleepers and fleets cost, in Tide turns (TurnContext.upkeepShare). */
export const upkeepOf = (ctx: TurnContext): number => ctx.upkeepShare ?? Math.max(1, ctx.paceFactor);

/**
 * What a turn a clock, a flare or the age's end cuts short costs in people's upkeep and the labs'
 * draw: the Tide turns it covers, as it pays (1 Nov, the player, keeping time with a flare: "No light
 * to draw on right now? what?", their 18 Kin costing 51 energy a turn while its 620 million years
 * gathered 0.4; asked, "People cost for the time too"). Their work stays a whole turn's: a flare's
 * six turns are six turns to build and prepare. Any other turn: 1, as before (a quick pace still
 * costs its people a whole turn each).
 */
export const clockShare = (ctx: TurnContext): number => Math.min(1, upkeepOf(ctx));

export type Capacity = Record<ThreadId, number> & { cryo: number };

/**
 * In the ages without ordinary matter, what was paid in matter is paid in energy, at this many
 * energy for each unit: construction (actions.ts), and the Lattice's repairs and its growth.
 */
export const MATTER_AS_ENERGY = 1.5;

/** What a settlement makes while the Passage rewrites it (passage.ts): its energy, matter, insight and accord. */
export const PASSAGE_OUTPUT = 0.7;

/**
 * After the Last Light every source gives this much more energy and matter (20 Oct, the player's
 * word: "Bring them back"). Until then the late ages' slow turns paid for more time than they
 * covered (Slow ×10 ten Tide turns' income for under three), and the game's late economy, and how
 * often it was won, leaned on that; the pace's ladder made them honest, so the late ages' yields
 * carry the difference instead, at every pace.
 */
export const LATE_YIELD = 1.125;

/** LATE_YIELD after the Dusk's calendar, 1 in it. */
export function lateYield(state: GameState): number {
  return calendarEra(state) === 'dusk' ? 1 : LATE_YIELD;
}

/** The Long Record's accord, at each settlement awake, a turn (its description: "+1 Accord per settlement"). */
export const LONG_RECORD_ACCORD = 1;

export function kinBaseCapacity(state: GameState, c: Colony, mods: Mods): number {
  const b = state.bodies[c.bodyId];
  if (!b || b.dissolved) return 0;
  // a flaring star: nowhere on the surface is livable, not even the night side; nor on a world
  // frozen hard (its star dead and cooled, or the Last Light), whatever life is left in it
  if (scorched(state, b) || frozenHard(state, b)) return 0;
  const base = Math.round(12 * habitabilityOf(state, b, c));
  const below = mods.flags.has('charter:abandon_the_surface');
  // too cold to live in the open (OPEN_AIR_K): only those gone below ground have room, unless the
  // world is warmed into a sea (a flaring star's thaw, below)
  const open = !tooColdForOpenAir(state, b);
  let vit = b.vitality;
  if (mods.flags.has('hardy')) vit = Math.pow(vit, 0.6);
  let cap = open ? Math.floor(base * vit) : 0;
  if (below) cap = Math.max(cap, Math.floor(base * 0.6));
  if (b.rogue || b.feeding) cap = Math.floor(cap * 0.3);
  // a frozen world melted into warm sea by a flaring star: room to live by the water, for now
  if (thawed(state, b) === 'warm') cap = Math.max(cap, THAW_ROOM);
  return cap;
}

export function capacity(state: GameState, c: Colony, mods: Mods): Capacity {
  const cap: Capacity = { kin: kinBaseCapacity(state, c, mods), echoes: 0, chorus: 0, lattice: 0, coldminds: 0, cryo: 0 };
  for (const [id, n] of Object.entries(c.structures)) {
    const d = STRUCTURE_BY_ID[id];
    if (!d || !n) continue;
    for (const t of THREADS) cap[t] += (d.cap?.[t] ?? 0) * n;
    cap.cryo += (d.cryoCap ?? 0) * n;
  }
  // what it is made of decides who can live there at all (a leptonic settlement has no room for Kin)
  const form = FORMS[formOf(c)];
  // (written into a hole's horizon, the room is the horizon's, by the hole's mass; woven through
  // the positronium, there is room to spare)
  const more = form.id === 'horizon' ? horizonRoom(state.systems[c.systemId].primary) : form.id === 'positronium' ? WEAVE_ROOM : 0;
  for (const t of THREADS) {
    if (!form.lives.includes(t)) cap[t] = 0;
    else cap[t] += more;
  }
  if (!form.sleepers) cap.cryo = 0;
  return cap;
}

export { reserveCapacity } from './storage';

/** Resolve and dissent scale what everyone manages to do. */
export function moraleMultiplier(state: GameState): number {
  const civ = state.civ;
  const r = 0.7 + 0.6 * (civ.resolve / 100);
  const d = 1 - Math.max(0, civ.dissent - 40) / 150;
  return clamp(r * d, 0.3, 1.3);
}

export interface ColonyTurn {
  y: YieldBreakdown;
  spinDraw: number; // spin energy drawn from the system's reservoir
  matterBurn: number; // matter fed to fusion / accretion
  strain: Record<ThreadId, Strain>;
  depletion: number; // matter extracted from the body's finite deposits
}

/** What a Hearth in overdrive gives, with all the settlement gathers beside it; what a turn at the Tide so wears it (0 to 1; it heals 0.02 a turn out of it); and the damage past which it may fail. */
export const OVERDRIVE_YIELD = 1.5;
export const OVERDRIVE_WEAR = 0.04;
export const OVERDRIVE_FAILS = 0.5;

/** What we leave the embers of the dark matter they burn, where we chose to take less of it (minds.ts): a quarter less for us. */
export const EMBER_RESTRAINT = 0.75;

/**
 * The light a collector gathers of a star's (`light`): the dark matter an ember burns counts twice
 * while our Halo Siphons run, and a quarter less where we take less from the embers. Both touch
 * only what the dark matter gives (`SourceInfo.dark`), never a world falling into the star, nor a
 * new star lit where an ember was (until 29 Dec the quarter less was taken of those too).
 */
export function lightGathered(state: GameState, light: SourceInfo): number {
  const dark = light.dark ?? 0;
  return light.light - dark + dark * (siphonsRunning(state) ? 2 : 1) * (state.civ.flags.ember_restraint ? EMBER_RESTRAINT : 1);
}

function focusMul(c: Colony, key: 'energy' | 'matter' | 'industry' | 'insight' | 'accord'): number {
  if (c.focus === 'balanced') return 1;
  if (c.focus === key) return key === 'accord' ? 1.4 : key === 'energy' || key === 'matter' ? 1.25 : 1.3;
  return 0.9;
}

/** Everything a settlement produces and consumes in the coming turn. Does not mutate state. */
export function colonyTurn(state: GameState, c: Colony, ctx: TurnContext, matterAvailable: number): ColonyTurn {
  const civ = state.civ;
  const body = state.bodies[c.bodyId];
  const sys = state.systems[c.systemId];
  const lines: YieldLine[] = [];
  const dormant = civ.dormant;
  const flags = ctx.mods.flags;
  const morale = moraleMultiplier(state);
  const wake = civ.wakeBonus > 0 ? 1.3 : 1;
  const blackout = flags.has('charter:blackout') ? 0.9 : 1;
  const out = dormant ? 0 : morale * wake * blackout;
  const taintBoost = 1 + civ.taint / 200;
  const overdrive = c.overdrive ? OVERDRIVE_YIELD : 1;
  const pf = ctx.paceFactor;
  // (after the Last Light every source gives more: LATE_YIELD)
  const late = lateYield(state);
  // (the share of ordinary matter gone at the turn's start, in the Thinning)
  const thin = thinShare(state, Math.log10(Math.max(1, ctx.years)));

  let energy = 0;
  let energyUpkeep = 0;
  let matter = 0;
  let matterUpkeep = 0;
  let industry = 0;
  let insight = 0;
  let accord = 0;
  let spinDraw = 0;
  let matterBurn = 0;
  let depletion = 0;

  const light = sourceLight(state, sys, ctx.years, isFinite(ctx.L) ? ctx.L : 0);
  const gathered = lightGathered(state, light);
  // under a dark sky (a star with no light left to give, or a world adrift from its star) cold
  // computing is cheaper: erasing a bit costs kT ln 2, and nothing is colder than the dark, so
  // Coldminds and Cold Vaults keep for half (a world flung loose paid in full until 29 Dec)
  const darkSky = !!body.rogue || light.light <= 0;

  // ---- populations
  const strain = {} as Record<ThreadId, Strain>;
  // after the Long Flow even a sleeping civilization must wake its watchers to mend (unless someone is always awake)
  const flowNow = flowing(state);
  const upkeepScale = dormant ? (flags.has('charter:the_long_watch') ? 0.05 : flowNow ? FLOW_DORMANT : 0.1) : 1;
  // minds that all think slower than the flow keep watchers awake between their thoughts
  const watch = flowNow && keeping(c, ctx.logL, ctx.mods, Math.log10(ctx.paceFactor)) === 'watched' ? FLOW_WATCH : 1;
  // machines and sleepers run for the whole of a slowed turn; only minds can slow themselves down
  // (a turn a clock, a flare or the age's end cuts short costs for the time it covers: upkeepShare)
  const slowTime = upkeepOf(ctx);
  // (and its people's upkeep, for a turn a clock cuts short: clockShare)
  const peopleTime = clockShare(ctx);
  // after matter, what the Lattice mended with matter it mends with energy
  const noMatter = matterGone(state);
  // written into a hole's horizon, minds live in its time: a tenth of their upkeep, a quarter of
  // their pace, and no tempo strain (horizon.ts); woven through the positronium, a fiftieth and a
  // tenth (positronium.ts)
  const inHorizon = formOf(c) === 'horizon';
  const inWeave = formOf(c) === 'positronium';
  const slowed = inHorizon || inWeave;
  const paceMul = inHorizon ? HORIZON_PACE : inWeave ? WEAVE_PACE : 1;
  const upMul = inHorizon ? HORIZON_UPKEEP : inWeave ? WEAVE_UPKEEP : 1;
  for (const t of THREADS) {
    const n = c.pops[t];
    const s = slowed ? { clock: ctx.logL, m: 0, outMul: 1, upkeepMul: 1 } : strainFor(t, ctx.logL, ctx.mods, Math.log10(ctx.paceFactor));
    strain[t] = s;
    if (n <= 0) continue;
    const d = THREAD_DEFS[t];
    let o = s.outMul * out * paceMul;
    if (t === 'lattice' && flags.has('charter:lattice_compact')) o *= 1.15;
    const ind = n * d.industry * o;
    const ins = n * d.insight * o;
    const acc = n * d.accord * o;
    let eUp = n * d.energyUpkeep * s.upkeepMul * ctx.mods.upkeep[t] * upkeepScale * watch * (t === 'coldminds' && darkSky ? 0.5 : 1) * upMul * peopleTime;
    let mUp = n * d.matterUpkeep * upkeepScale * upMul * peopleTime;
    const mended = noMatter && mUp > 0;
    if (mended) {
      eUp += mUp * MATTER_AS_ENERGY;
      mUp = 0;
    }
    industry += ind;
    insight += ins;
    accord += acc;
    energyUpkeep += eUp;
    matterUpkeep += mUp;
    lines.push({ label: `${n} ${n === 1 ? d.one : d.name}${Math.abs(s.m) > 0.05 ? ` (strain ${s.m > 0 ? '+' : ''}${s.m.toFixed(1)})` : ''}${t === 'coldminds' && darkSky ? ' (dark sky: half upkeep)' : ''}${watch > 1 ? ' (watchers against the flow: half again)' : ''}${mended ? ' (repairs in energy: no matter is left)' : ''}${inHorizon ? ' (in the horizon: a tenth of the upkeep, a quarter of the pace)' : ''}${inWeave ? ' (in the weave: a fiftieth of the upkeep, a tenth of the pace)' : ''}`, industry: ind, insight: ins, accord: acc, energy: -eUp, matter: -mUp });
  }
  if (c.cryo > 0) {
    const cu = c.cryo * 0.08 * (flags.has('charter:cold_sleep_lottery') ? 0.5 : 1) * slowTime;
    energyUpkeep += cu;
    lines.push({ label: `${c.cryo} Kin in Cold Sleep`, energy: -cu });
  }

  // ---- structures
  // housing costs upkeep only for the share of it that is lived in
  const capAll = capacity(state, c, ctx.mods);
  const occupancy = (d: StructureDef): number => {
    let have = 0;
    let room = 0;
    for (const t of THREADS) {
      const k = d.cap?.[t] ?? 0;
      if (!k) continue;
      room += capAll[t];
      have += Math.min(c.pops[t], capAll[t]);
    }
    if (d.cryoCap) {
      room += capAll.cryo;
      have += Math.min(c.cryo, capAll.cryo);
    }
    return room > 0 ? Math.max(0.1, have / room) : 1;
  };
  const gfeShare = gfeMatter(state.gfe);
  let spinLeft = sys.primary.spin;
  for (const [id, n] of Object.entries(c.structures)) {
    const d: StructureDef | undefined = STRUCTURE_BY_ID[id];
    if (!d || !n) continue;
    // built around a star this world has drifted loose from: out of reach, it gives us nothing
    const away = leftBehind(state, c, d);
    let e = 0;
    if (d.energy && !away) {
      const a = d.energy.amount * n;
      switch (d.energy.mode) {
        case 'light':
          // (an ordinary collector built at a brown dwarf before it was known to gather nothing there)
          e = d.notAt?.includes(sys.primary.kind) ? 0 : a * gathered * (body.rogue ? 0 : 1);
          // arrays on the surface get the light where the world is (inverse square); orbital collectors do not care
          if (d.id === 'solar_array') e *= insolation(state, body);
          break;
        case 'geo':
          e = a * body.coreHeat;
          break;
        case 'rekindle':
          e = a * (sys.primary.rekindle ?? 0);
          break;
        case 'fusion':
        case 'accretion': {
          // once everything has fused to iron (matter stable, η 1500) nothing is left to fuse
          if (d.energy.mode === 'fusion' && ironAge(state)) break;
          const want = (d.energy.input ?? 1) * n * pf;
          const got = Math.min(want, Math.max(0, matterAvailable - matterBurn));
          matterBurn += got;
          e = (want > 0 ? got / want : 0) * a;
          break;
        }
        case 'spin': {
          const draw = Math.min(a * pf, Math.max(0, spinLeft));
          spinLeft -= draw;
          spinDraw += draw;
          e = pf > 0 ? draw / pf : 0;
          break;
        }
        case 'hawking':
          e = a * hawkingLight(sys.primary, ctx.years);
          break;
        case 'decay': {
          const eta = Math.log10(Math.max(1, ctx.years));
          e = state.protonsDecay && calendarEra(state) === 'degenerate' && eta > 30 ? a * clamp((eta - 30) / 6, 0.2, 1) : 0;
          break;
        }
        case 'curvature': {
          // the glow of a neutron star's mass turning to particles, worth gathering once all else is colder
          const eta = Math.log10(Math.max(1, ctx.years));
          e = fateOf(state) === 'curvature' && sys.primary.kind === 'neutron_star' && eta > 30 ? a * clamp((eta - 30) / 6, 0.2, 1) : 0;
          break;
        }
        case 'siphon':
          e = calendarEra(state) === 'dark' ? a : 0;
          break;
        case 'szilard':
          // memories let go to noise: by what is left to burn, and what we chose to forget (szilard.ts)
          e = a * szilardYield(state);
          break;
        case 'positronium':
          // its share of the window's trickle, or of the dole after it: the same in all whatever
          // the pace, so not scaled by the turn's length below
          e = pf > 0 ? (a * netYield(state, ctx.years, ctx.L)) / pf : 0;
          break;
      }
      e *= pf * late * overdrive * focusMul(c, 'energy') * taintBoost;
    }
    let mt = 0;
    if (d.matterYield) mt += d.matterYield * n * body.richness * gfeShare;
    if (d.hydrogenYield) mt += d.hydrogenYield * n * body.hydrogen * gfeShare;
    // the Twilight Interregnum's Gas Scoop: the galaxy's gas, while a nebula is within reach
    if (d.gasYield) mt += d.gasYield * n * gasLeft(ctx.years) * (nebulaNear(state, state.systems[c.systemId]) ? 1 : 0) * gfeShare;
    if (d.lift && !away) mt += d.lift * n * gfeShare;
    if (mt) {
      // only its own focus touches matter: the others leave it as it was; in the Thinning there
      // is that much less of it to bring in (thinning.ts)
      mt *= pf * late * taintBoost * (flags.has('hunger_engines') ? 1.4 : 1) * (c.focus === 'matter' ? focusMul(c, 'matter') : 1) * (1 - thin);
      depletion += (d.matterYield || d.hydrogenYield ? mt : 0);
      if (!matterGone(state)) matter += mt;
    }
    const ind = (d.industry ?? 0) * n * out;
    // a Relic Excavation has nothing to work once its ruin has flowed into smooth lumps
    const ins = d.id === 'relic_dig' && body.relic?.flowed ? 0 : (d.insight ?? 0) * n * out;
    const acc = (d.accord ?? 0) * n * out;
    const up = (d.upkeep ?? 0) * n * upkeepScale * slowTime * (d.cap || d.cryoCap ? occupancy(d) : 1) * (id === 'cold_vault' && darkSky ? 0.5 : 1);
    energy += e;
    industry += ind;
    insight += ins;
    accord += acc;
    energyUpkeep += up;
    // a collector with nothing to collect says so, rather than vanishing from the list
    const iron = d.energy?.mode === 'fusion' && ironAge(state);
    const idle = away || iron || (!!d.energy && e <= 0 && d.energy.mode !== 'fusion' && d.energy.mode !== 'accretion');
    // a Search Foundry or Protocol Registry with no Lattice here to run it says so too
    const unrun = !!d.search && !(c.pops.lattice > 0);
    if (e || mt || ind || ins || acc || up || idle) lines.push({ label: `${n > 1 ? `${n}× ` : ''}${d.name}${away ? ': out of reach, its world drifted loose from the star' : iron ? ': nothing left to fuse, all of it iron' : idle ? ': nothing to gather' : unrun ? ': no Lattice here to run it' : ''}`, energy: e - up, matter: mt, industry: ind, insight: ins, accord: acc, ...(idle ? { idle: d.id } : {}) });
  }
  if (matterBurn > 0) lines.push({ label: 'Fuel burned', matter: -matterBurn });

  // ---- the Hearth: every settlement's own power core, fed by whatever is local
  if (!body.dissolved) {
    // at a black hole the Hearth draws on its spin and the thin gas still falling in (not from a world flung loose from it)
    const hole = (sys.primary.kind === 'black_hole' || sys.primary.kind === 'smbh') && !body.rogue;
    const fed = Math.max(Math.min(1.5, body.rogue ? 0 : light.light), body.coreHeat * 0.8, hole && eraIndex(calendarEra(state)) >= 1 ? 1 : 0);
    // where nothing local is left to draw on, it burns what was stored and salvaged, a little
    // (once all of it is iron there is no fuel left in it to burn, nor anything to salvage)
    const iron = ironAge(state);
    const local = iron ? fed : Math.max(0.25, fed);
    const hearth = 2 * local * (1 - c.damage) * pf * late * overdrive * focusMul(c, 'energy') * taintBoost;
    energy += hearth;
    lines.push({ label: `Hearth${c.overdrive ? ' (overdriven)' : ''}${fed < 0.25 ? (iron ? ': nothing left to burn, all of it iron' : ': stored fuel and salvage') : ''}`, energy: hearth });
  }

  industry *= ctx.mods.industryMult * focusMul(c, 'industry');
  insight *= ctx.mods.insightMult * focusMul(c, 'insight');
  accord *= focusMul(c, 'accord');
  // The Long Record: an honest account kept at every settlement, +1 accord each, as it says
  if (flags.has('charters') && !dormant) {
    accord += LONG_RECORD_ACCORD;
    lines.push({ label: 'The Long Record', accord: LONG_RECORD_ACCORD });
  }
  // the Lattice's search and registry turn industry into insight and accord, where the Lattice is here to run them
  if (c.pops.lattice > 0) {
    for (const [id, n] of Object.entries(c.structures)) {
      const d = STRUCTURE_BY_ID[id];
      if (!d?.search || !n) continue;
      const take = Math.min(industry, d.search.draw * n * out);
      if (!(take > 0)) continue;
      industry -= take;
      const made = take * d.search.rate * (d.search.into === 'insight' ? ctx.mods.insightMult : 1);
      if (d.search.into === 'insight') insight += made;
      else accord += made;
      lines.push({ label: `${n > 1 ? `${n}× ` : ''}${d.name}: industry into ${d.search.into}`, industry: -take, ...(d.search.into === 'insight' ? { insight: made } : { accord: made }) });
    }
  }

  // the Passage, or the writing into a horizon: while the settlement is being rewritten it makes
  // less (its industry goes into the rewriting)
  if (c.queue[0]?.kind === 'passage' || c.queue[0]?.kind === 'horizon' || c.queue[0]?.kind === 'weave') {
    const cut = 1 - PASSAGE_OUTPUT;
    lines.push({ label: c.queue[0].kind === 'passage' ? 'The Passage: being rewritten' : c.queue[0].kind === 'horizon' ? 'Writing into the horizon: being rewritten' : 'Weaving through the positronium: being rewritten', energy: -energy * cut, matter: -matter * cut, insight: -insight * cut, accord: -accord * cut });
    energy *= PASSAGE_OUTPUT;
    matter *= PASSAGE_OUTPUT;
    insight *= PASSAGE_OUTPUT;
    accord *= PASSAGE_OUTPUT;
  }

  const y: YieldBreakdown = {
    energy,
    energyUpkeep,
    matter,
    matterUpkeep: matterUpkeep + matterBurn,
    industry,
    insight,
    accord,
    lines,
  };
  return { y, spinDraw, matterBurn, strain, depletion };
}

/** Civilization-wide Lattice resentment (the other Threads dislike being outnumbered by machines). */
export function latticeAlienation(state: GameState, mods: Mods): number {
  if (mods.flags.has('charter:lattice_compact')) return 0;
  let lattice = 0;
  let conscious = 0;
  for (const c of colonies(state)) {
    lattice += c.pops.lattice;
    conscious += c.pops.kin + c.pops.echoes + c.pops.chorus + c.pops.coldminds;
  }
  if (lattice + conscious === 0) return 0;
  return 0.125 * lattice * Math.min(1, conscious / Math.max(1, lattice + conscious) * 2);
}
