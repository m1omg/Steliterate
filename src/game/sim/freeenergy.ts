// The galaxy's free energy in words: what its fall takes from what everyone gathers, and what we
// spend of it ourselves (the HUD's tip and the forecast). The shares are the rules' own (gfeMatter,
// gfeDead and gfeNew in physics.ts), so the words cannot say more than the rules do: until 29 Dec
// every text said that every source and deposit yields less, which is true of matter and of dead
// stars, not of the stars still burning, a world's heat, fusion or a black hole's spin.

import { STRUCTURE_BY_ID } from '../data/structures';
import { calendarEra, matterGone } from '../fate';
import { gfeDead, gfeMatter } from '../physics';
import type { GameState } from '../types';
import { colonies, leftBehind } from './util';

/** What one overdriven Hearth spends of it a turn at the Tide. */
export const OVERDRIVE_GFE = 0.0002;

/** What our own Stellar Lifters and overdriven Hearths spend of it in a turn that covers `paceFactor` turns at the Tide (turn.ts). */
export function ourDrain(state: GameState, paceFactor: number): number {
  let spent = 0;
  for (const c of colonies(state)) {
    if (c.overdrive) spent += OVERDRIVE_GFE * paceFactor;
    for (const [id, n] of Object.entries(c.structures)) {
      const d = STRUCTURE_BY_ID[id];
      // (a lifter left behind by a world flung loose lifts nothing, and drains nothing)
      if (d?.gfeDrain && n && !leftBehind(state, c, d)) spent += d.gfeDrain * n * paceFactor;
    }
  }
  return spent;
}

/** A share of the free energy as a figure to two places: "0.15%". */
export const gfePct = (x: number): string => (x > 0 && x < 0.00005 ? 'under 0.01%' : `${(x * 100).toFixed(2)}%`);

/** " (now 8% less)", or nothing while it takes nothing that would show. */
function less(share: number): string {
  const k = Math.round((1 - share) * 100);
  return k > 0 ? ` (now ${k}% less)` : '';
}

/** What its fall takes, in the age we are in, from what everyone gathers, and what it leaves alone. */
export function freeEnergyTakes(state: GameState): string {
  const era = calendarEra(state);
  if (matterGone(state)) return `Nothing left to gather depends on it any more${era === 'dark' ? '' : ': a black hole’s spin and its Hawking light give as much as ever'}.`;
  const matter = less(gfeMatter(state.gfe));
  const dead = less(gfeDead(state.gfe));
  const mines = 'As it falls, mining, scooping and lifting bring in less matter for everyone';
  if (era === 'dusk') return `${mines}${matter}, and the disks of black holes give less light${dead}. The stars, the heat of worlds and fusion give as much as ever. After the Last Light it counts for more: the light of the dead stars falls with it too.`;
  // (a pulsar's beams go by the matter's share: physics.ts)
  if (era === 'degenerate') return `${mines}, and pulsars beam less${matter}; embers, brown dwarfs and the disks of black holes give less light${dead}. New stars light less often, and shine a little fainter. The heat of worlds, fusion and a black hole’s spin give as much as ever.`;
  if (era === 'blackhole') return `${mines}${matter}, and the Heart’s disk gives less light${dead}. A black hole’s spin and its Hawking light give as much as ever.`;
  return `${mines}${matter}. Nothing else we can still gather depends on it.`;
}
