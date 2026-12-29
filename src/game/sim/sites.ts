import { STRUCTURES, aroundTheStar, structureLabel, type StructureDef } from '../data/structures';
import { formatYears } from '../eras';
import { bodyClimate, fallsInAt, boilingAway, gfeMatter, hawkingLight, insolation, lampsOver, sourceLight, sunGone, turnsToFreeze } from '../physics';
import type { Body, GameState, ThreadId } from '../types';
import { turnStep } from './flare';
import { naturalKinRoom } from './fleets';
import { habitabilityOf } from './terraform';
import { eraIndex, hasTech } from './util';
import { ageReached, calendarEra } from '../fate';
import { lateYield, lightGathered } from './economy';

// What a world is worth to each kind of mind, for choosing where to settle. Kin need livable
// ground; Echoes (and the Chorus) need power for their substrate; the Lattice needs matter to
// build and repair with; Coldminds need almost nothing, only a place that lasts. The numbers use
// the same rules as the economy, with the buildings we could put there today.

/** Could a settlement on this world build it now? (structureCheck's location rules, without a colony) */
function buildableAt(state: GameState, b: Body, d: StructureDef): boolean {
  if (d.tech && !hasTech(state, d.tech)) return false;
  if (!ageReached(state, d.era)) return false;
  const sys = state.systems[b.systemId];
  // orbital structures can be built from any world in the system
  if (d.bodies && !d.bodies.includes(b.kind) && !d.bodies.includes('deep')) return false;
  if (d.notBodies && d.notBodies.includes(b.kind)) return false;
  // a world flung loose from its star: nothing around the star is in reach, and it has no light
  if (b.rogue && (aroundTheStar(d) || d.energy?.mode === 'light')) return false;
  if (d.primaries && !d.primaries.includes(sys.primary.kind)) return false;
  if (d.notAt?.includes(sys.primary.kind)) return false;
  if (d.habitable && b.habitability < 0.3) return false;
  if (d.terraform) return false;
  if (d.id === 'disk_skimmer' && !(sys.primary.rekindle && sys.primary.rekindle > 0)) return false;
  return true;
}

/**
 * Energy a settlement here could collect in a turn at the Tide, part by part: its Hearth plus
 * every collector we can build. Surface Solar Arrays get the light where the world is (inverse
 * square of its orbit); orbital collectors catch it anywhere in the system. After the Dusk, with
 * the late ages' yield (LATE_YIELD, economy.ts), as the settlement would make it.
 */
export function powerParts(state: GameState, b: Body): { label: string; e: number }[] {
  if (b.dissolved) return [];
  const sys = state.systems[b.systemId];
  const p = sys.primary;
  const L = turnStep(state, 0).turnLength;
  const source = sourceLight(state, sys, state.years, isFinite(L) ? L : 0);
  const light = b.rogue ? 0 : source.light;
  // (what collectors make of it: our Halo Siphons and our restraint count, as in the economy)
  const gathered = b.rogue ? 0 : lightGathered(state, source);
  const hole = (p.kind === 'black_hole' || p.kind === 'smbh') && !b.rogue;
  const fed = Math.max(Math.min(1.5, light), b.coreHeat * 0.8, hole && eraIndex(calendarEra(state)) >= 1 ? 1 : 0);
  const late = lateYield(state);
  const parts = [{ label: fed < 0.25 ? 'Hearth: stored fuel and salvage' : 'Hearth', e: 2 * Math.max(0.25, fed) * late }];
  for (const d of STRUCTURES) {
    if (!d.energy || !buildableAt(state, b, d)) continue;
    const a = d.energy.amount * d.max;
    let e = 0;
    switch (d.energy.mode) {
      case 'light':
        e = a * gathered * (d.id === 'solar_array' ? insolation(state, b) : 1);
        break;
      case 'geo':
        e = a * b.coreHeat;
        break;
      case 'rekindle':
        e = a * (p.rekindle ?? 0);
        break;
      case 'spin':
        e = p.spin > 0 ? a : 0;
        break;
      case 'hawking':
        e = a * hawkingLight(p, state.years);
        break;
      default:
        break; // fuel burners and the late-age harvesters work the same anywhere
    }
    e *= late;
    if (e > 0.05) parts.push({ label: `${d.max > 1 ? `${d.max}× ` : ''}${structureLabel(d.id, sys).name}`, e });
  }
  return parts;
}

export function powerAt(state: GameState, b: Body): number {
  return powerParts(state, b).reduce((a, x) => a + x.e, 0);
}

/** Matter a settlement here could raise in a turn at the Tide: mines, skimmers and lifters. */
export function matterAt(state: GameState, b: Body): number {
  if (b.dissolved) return 0;
  let m = 0;
  for (const d of STRUCTURES) {
    if (!(d.matterYield || d.hydrogenYield || d.lift) || !buildableAt(state, b, d)) continue;
    m += ((d.matterYield ?? 0) * b.richness + (d.hydrogenYield ?? 0) * b.hydrogen + (d.lift ?? 0)) * d.max;
  }
  return m * gfeMatter(state.gfe) * lateYield(state);
}

/**
 * How long a place lasts, as the cosmic year it ends: a world falls into its dead star; at a black
 * hole, its Deep and the worlds still bound to it last until the hole evaporates (what is settled
 * there drifts on after it, with nothing there to draw on). Infinity for a rogue world, flung loose
 * with no star to fall into, and around a star that never takes its worlds in.
 */
export function lastsUntil(state: GameState, b: Body): number {
  if (b.dissolved) return 0;
  if (b.feeding) return b.feeding.start;
  if (b.rogue) return Infinity;
  const p = state.systems[b.systemId]?.primary;
  // (its world falls in first, in a game where a hole's and a brown dwarf's do: physics.ts)
  if (p && (p.kind === 'black_hole' || p.kind === 'smbh')) return Math.min(p.evaporateAt ?? Infinity, fallsInAt(state, b));
  return fallsInAt(state, b);
}

export interface SiteValue {
  score: number;
  label: string;
  tip: string;
}

/** How good a world is for settlers of one kind, with a short label and why. */
export function siteValue(state: GameState, b: Body, thread: ThreadId): SiteValue {
  const boil = boilingAway(state, b);
  if (boil) {
    return {
      score: -1,
      label: boil === 'swallowed' ? 'swallowed this turn' : 'boils away this turn',
      tip: boil === 'swallowed' ? 'Its star is swelling into a giant over it: the world is swallowed as this turn ends.' : 'Its new star is boiling it away: it is gone as this turn ends.',
    };
  }
  switch (thread) {
    case 'kin': {
      // as terraformed, for a world of ours (no one else's world is terraformed)
      const hab = habitabilityOf(state, b) * b.vitality;
      const room = b.kind === 'gas_giant' ? 0 : naturalKinRoom(b, state);
      const tip = 'Kin need livable ground: habitability × vitality, and room for Kin without building anything.';
      // a world whose star has died is losing its life, and its room with it: no place to count on
      const freezeIn = turnsToFreeze(state, b);
      const cooling = !isFinite(freezeIn) && calendarEra(state) === 'dusk' && sunGone(state, b) && !lampsOver(state, b);
      if (room > 0 && (isFinite(freezeIn) || cooling)) {
        return {
          score: hab,
          label: `${Math.round(hab * 100)}% · ${isFinite(freezeIn) ? `freezing, ${freezeIn} t` : 'cooling'}`,
          tip: `${tip}\n${isFinite(freezeIn) ? `It is freezing: its ${room} room for Kin goes with its life in about ${freezeIn} turn${freezeIn === 1 ? '' : 's'}` : `Its star is dead: as the last light fades it will freeze, and its ${room} room for Kin with it`}, unless Orbital Lamps keep it warm.`,
        };
      }
      return {
        score: room * 10 + hab,
        label: room > 0 ? `${Math.round(hab * 100)}% · ${room} room` : `${Math.round(hab * 100)}% · domes`,
        tip,
      };
    }
    case 'echoes':
    case 'chorus': {
      const parts = powerParts(state, b);
      const p = parts.reduce((a, x) => a + x.e, 0);
      const sys = state.systems[b.systemId];
      return {
        score: p,
        label: `≈${Math.round(p)} energy`,
        tip: `Minds on substrate need power, not air: about what a settlement here could collect each turn at the Tide, with its Hearth and every collector you can build now.\n${parts.map((x) => `${x.label}: ${x.e.toFixed(1)}`).join('\n')}\nSunlight here: ×${insolation(state, b).toFixed(2)} of ${sys.name}'s standard orbit (surface arrays only; orbital collectors catch the light anywhere). Core heat ${Math.round(b.coreHeat * 100)}% (geothermal).`,
      };
    }
    case 'lattice': {
      const m = matterAt(state, b);
      return {
        score: m + powerAt(state, b) * 0.1,
        label: `≈${Math.round(m)} matter`,
        tip: 'The Lattice builds and repairs with matter: about what its mines, skimmers and lifters could raise here each turn at the Tide.',
      };
    }
    case 'coldminds': {
      const until = lastsUntil(state, b);
      const left = until - state.years;
      const t = b.kind === 'gas_giant' || b.kind === 'ice_giant' ? 100 : bodyClimate(state, b).mean;
      const p = state.systems[b.systemId].primary;
      const hole = !b.rogue && (p.kind === 'black_hole' || p.kind === 'smbh') && isFinite(left);
      return {
        // what lasts longest first; among those, the colder
        score: (isFinite(left) ? Math.log10(Math.max(1, left)) : 400) - t / 10000,
        label: isFinite(left) ? `lasts ${formatYears(Math.max(0, left))}` : 'never falls in',
        tip: hole
          ? 'Coldminds need almost nothing from a place, only time: here, how long before its black hole evaporates. What is settled here drifts on after it, with nothing left here to draw on. Among equals, the colder first.'
          : 'Coldminds need almost nothing from a world, only time: how long before this one falls into its dead star (or, at a black hole, before the hole evaporates). Among equals, the colder first.',
      };
    }
  }
}
