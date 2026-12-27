import { DARK_ENDING, ENDURANCE_ENDING, WORK_BY_ID, WORKS, WRITING, WRITING_CONTINUITY } from '../data/works';
import type { GameState, Outcome } from '../types';
import { colonies, protonFateKnown, threadTotals, totalPops } from './util';
import { calendarEra, fateOf } from '../fate';
import { VACUUM_ENDING, fallKnown, vacuumFallen, vacuumOf } from '../vacuum';

export function workRequirementMet(state: GameState, id: string): boolean {
  const civ = state.civ;
  const t = threadTotals(state);
  const all = t.kin + t.echoes + t.chorus + t.lattice + t.coldminds;
  const def = WORK_BY_ID[id];
  if (!def) return false;
  if (civ.taint > def.maxTaint) return false;
  switch (id) {
    case 'hibernal_cascade':
      return t.echoes + t.coldminds >= 6;
    case 'confluence':
      return all > 0 && t.chorus >= all / 2 && (['kin', 'echoes', 'chorus', 'coldminds'] as const).every((k) => t[k] === 0 || civ.standing[k] >= 55);
    case 'archive_of_everything':
      return all > 0 && t.lattice >= all / 2;
    case 'aeon_seed': {
      // (the Slow Ones and the Unlit are the player's alone: so is this Work)
      const heart = Object.values(state.systems).find((s) => s.special === 'core');
      return civ.id === state.player && !!heart && colonies(state).some((c) => c.systemId === heart.id) && (state.minds.slow.stage >= 4 || !!civ.flags.unlit_gift);
    }
    case 'garden_of_embers': {
      let kin = 0;
      for (const c of colonies(state)) kin += c.pops.kin + c.cryo;
      return fateOf(state) === 'stable' && protonFateKnown(state) && kin >= 6;
    }
    case WRITING:
      // (what we are, written down: ours alone, and only as whole as we still are)
      return civ.id === state.player && fallKnown(state) && civ.continuity >= WRITING_CONTINUITY;
    default:
      return false;
  }
}

export function workCost(state: GameState, id: string): number {
  const def = WORK_BY_ID[id];
  const d = state.settings.difficulty === 'gentle' ? 0.8 : state.settings.difficulty === 'harsh' ? 1.2 : 1;
  return Math.round(def.cost * d);
}

/** Is every part of it done (whether or not its condition holds)? */
export function workDone(state: GameState, id: string): boolean {
  return (state.civ.works[id] ?? 0) >= workCost(state, id);
}

function end(state: GameState, kind: Outcome['kind'], ending: string): Outcome {
  state.civ.outcome = { kind, ending, turn: state.turn, eta: state.eta };
  return state.civ.outcome;
}

/**
 * Check for any ending. `atLastHorizon` is set while crossing into the Dark Era, a check before
 * the turn's own at its end: despair is counted only in that one, so once a turn.
 */
export function checkEndings(state: GameState, atLastHorizon = false): Outcome | null {
  if (state.civ.outcome) return state.civ.outcome;
  const civ = state.civ;
  if (civ.taint >= 100) return end(state, 'dark', DARK_ENDING.ending);
  // the last of our settlements taken or destroyed in a war (conflict.ts): a defeat of its own
  if (civ.flags.conquered !== undefined && !colonies(state).length) return end(state, 'defeat', 'Conquered');
  if (totalPops(state) <= 0) return end(state, 'defeat', 'Silence');
  if (civ.resolve <= 0) {
    if (!atLastHorizon) civ.flags.despair = (civ.flags.despair ?? 0) + 1;
    if ((civ.flags.despair ?? 0) >= 6) return end(state, 'defeat', 'The Will Fails');
  } else if (!atLastHorizon) civ.flags.despair = 0;
  // a Great Work finished this turn was finished before the turn's end took the last of Continuity
  // (it is announced as it completes): it stands, ahead of The Fade
  const stands = (id: string) => workDone(state, id) && workRequirementMet(state, id);
  if (atLastHorizon && stands('aeon_seed')) return end(state, 'victory', WORK_BY_ID.aeon_seed.ending);
  // (two of them, finished, wait: the Aeon Seed for the Heart, above; the Writing for the wall, below)
  for (const w of WORKS) if (!w.waits && stands(w.id)) return end(state, 'victory', w.ending);
  // the vacuum falls (vacuum.ts): without warning and with no defence, for everyone at once. A Work
  // finished this turn stands (above); the fall comes before the turn's end can take the last of
  // Continuity, and always before the Recurrence. A defeat, unless what we wrote for its wall to
  // pass through is finished and we are whole enough for it to carry
  const v = vacuumOf(state);
  if (v !== 'stable' && vacuumFallen(state)) return stands(WRITING) ? end(state, 'victory', WORK_BY_ID[WRITING].ending) : end(state, 'defeat', VACUUM_ENDING[v]);
  if (calendarEra(state) === 'dark' && civ.continuity <= 0) return end(state, 'defeat', 'The Fade');
  if (calendarEra(state) === 'dark' && Math.log10(state.eta) >= 122) return end(state, 'endurance', ENDURANCE_ENDING.ending);
  return null;
}
