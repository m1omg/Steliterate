import { CHARTER_BY_ID, CHARTERS } from '../data/charters';
import { SHIP_BY_ID, SHIPS, isWarship, type ShipDef } from '../data/ships';
import { formatYears } from '../eras';
import { DUSK_START, GAS_SCOOP_LY, nebulaNear } from '../interregnum';
import { STRUCTURE_BY_ID, STRUCTURES, dismantledKey, enabledAt, hasOnceEffect, inLeptonicForm, structureLabel, type StructureDef } from '../data/structures';
import { FORMS } from '../data/forms';
import { THREAD_DEFS } from '../data/threads';
import { WORK_BY_ID } from '../data/works';
import type { Colony, Focus, GameState, PactKind, SpareWork, TacticId, ThreadId } from '../types';
import { TACTIC_BY_ID } from '../data/tactics';
import { endPact, proposePact } from './pacts';
import { sanctuaryHeard } from './refuge';
import { declareWar, makePeace } from './war';
import { THREADS } from '../types';
import { MATTER_AS_ENERGY, capacity } from './economy';
import { positroniumComes, positroniumGone, positroniumHere } from './positronium';
import { ironAge } from './deeptime';
import { workDone, workRequirementMet } from './endings';
import { resolveEvent } from './events';
import { autoExplore, canSurvey, isWarFleet, newFleet, orderMove } from './fleets';
import { absorbSwarm, attackSwarm, drawSwarmTo, tameSwarm } from './hunger';
import { BEACON_COST, beaconOwner } from './beacons';
import { gesture, resolveMindSignal } from './minds';
import { computeMods } from './mods';
import { completeTech, techAvailable, techCost } from './research';
import { flashShelterFor, rubbleGame, siphonsRunning, sourceLight } from '../physics';
import { terraformBlocked } from './terraform';
import { turnStep } from './flare';
import { beamEnergy, devourSurvivor, raidSurvivor, requestAid, resolveSurvivorSignal, seizeSurvivor } from './survivors';
import { allColonies, capital, colonies, formOf, hasCharter, hasTech, leftBehind, log, ownColony, ownFleet, savableName, uid } from './util';
import { hungerAct } from './judge';
import { finishQueued } from './queue';
import { launchStrike } from './conflict';
import { ageReached, inAge, matterGone } from '../fate';

export type ActionResult = string | null; // error message or null on success

/** In ages without ordinary matter, construction is paid in energy instead. */
export function matterIsEnergy(state: GameState): boolean {
  return matterGone(state);
}

/** What structureCheck says of a structure this game has no use for (`rubble`, data/structures.ts): left out of the build list. */
const NOT_IN_THIS_GAME = 'Not in this game.';

export function structureCheck(state: GameState, c: Colony, d: StructureDef): string | null {
  if (d.rubble && !rubbleGame(state)) return NOT_IN_THIS_GAME;
  if (d.interregnumOnly && !state.settings.interregnum) return NOT_IN_THIS_GAME;
  if (d.tech && !hasTech(state, d.tech)) return 'Not yet researched.';
  if (!ageReached(state, d.era)) return 'Not in this age.';
  const b = state.bodies[c.bodyId];
  const sys = state.systems[c.systemId];
  const have = (c.structures[d.id] ?? 0) + c.queue.filter((q) => q.key === d.id).length;
  if (have >= d.max) return `At most ${d.max} here.`;
  // structures that live in orbit around the star can be built from anywhere in the system
  if (d.bodies && !d.bodies.includes(b.kind) && !d.bodies.includes('deep')) return `Must be built on ${d.bodies.join(' or ')}.`;
  if (d.notBodies && d.notBodies.includes(b.kind)) return 'Cannot be built here.';
  // a world flung loose from its star has drifted away from what is built around it
  if (leftBehind(state, c, d)) return 'Out of reach: this world has drifted loose from its star.';
  if (d.primaries && !d.primaries.includes(sys.primary.kind)) return 'Needs a different kind of star or remnant.';
  if (d.notAt?.includes(sys.primary.kind)) return sys.primary.kind === 'brown_dwarf' ? 'A brown dwarf’s light is too faint and too red for these: Infrared Shrouds gather it.' : 'Gathers nothing from this kind of star.';
  if (d.habitable && b.habitability < 0.3) return 'Only on a living world.';
  if (d.gasYield && !nebulaNear(state, sys)) return state.years >= DUSK_START ? 'The galaxy’s gas is spent: there is nothing left to scoop.' : `Needs gas within ${GAS_SCOOP_LY} light-years: a nebula, or the thin gas where a star will form.`;
  // who can live here (data/forms.ts): nothing that only houses Kin, or puts them to sleep, or uploads them
  const form = FORMS[formOf(c)];
  const onlyKin = (d.cap && Object.keys(d.cap).every((t) => !form.lives.includes(t as ThreadId))) || (d.cryoCap && !form.sleepers) || (d.enables === 'upload' && !form.lives.includes('kin'));
  if (onlyKin) return `Kin are made of matter: a ${form.name.toLowerCase()} settlement has no room for them.`;
  // and a leptonic settlement builds only what has a leptonic form (passage.ts); what is woven of fields, only it
  if (formOf(c) !== 'baryonic' && !inLeptonicForm(d)) return `Made of matter: a ${formOf(c)} settlement cannot build it.`;
  if (d.leptonicOnly && formOf(c) !== 'leptonic') return 'Woven of fields: only a leptonic settlement can build it.';
  // nets for the widest atoms (positronium.ts): of fields, once they have formed, and not after they decay
  if (d.energy?.mode === 'positronium') {
    if (formOf(c) === 'baryonic') return 'Strung of fields: only a settlement no longer made of matter can build it.';
    if (!positroniumComes(state)) return 'Matter is stable: no positronium will form.';
    if (positroniumGone(state)) return 'The positronium has decayed: too little of it is left to build for.';
    if (!positroniumHere(state)) return 'No positronium has formed yet: it pairs from η 85.';
  }
  // once everything has fused to iron (deeptime.ts) nothing is left to fuse
  if (d.energy?.mode === 'fusion' && ironAge(state)) return 'Everything has fused to iron: nothing is left to fuse.';
  if (d.terraform) {
    const why = terraformBlocked(state, b, c, d.terraform);
    if (why) return why;
  }
  if (d.id === 'relic_dig' && !(b.relic && b.relic.state !== 'hidden')) return 'Needs ruins.';
  if (d.id === 'relic_dig' && b.relic?.flowed) return 'Its ruins have flowed into smooth lumps.';
  if (d.id === 'disk_skimmer' && !(sys.primary.rekindle && sys.primary.rekindle > 0)) return 'Needs a world feeding its dead star.';
  if (d.id === 'flash_shelter' && flashShelterFor(b) !== 'flash_shelter') return 'Only on a tidally locked world, whose night side stays cold: a turning world melts all over, and needs a Shadow Shield.';
  // a collector of light needs light to collect: a cold dwarf, a quiet black hole or the dark has none
  if (d.energy?.mode === 'light') {
    if (b.rogue) return 'Nothing to gather: a rogue world has no sun.';
    if (sourceLight(state, sys, state.years, turnStep(state).turnLength).light <= 0) return 'Nothing to gather: its star gives no light.';
  }
  if (d.systemUnique) {
    for (const o of allColonies(state)) {
      // one left behind by a world flung loose works for no one: it does not count
      if (o.systemId !== c.systemId || leftBehind(state, o, d)) continue;
      if ((o.structures[d.id] ?? 0) > 0 || o.queue.some((q) => q.key === d.id)) return 'Only one per system.';
    }
  }
  if (matterIsEnergy(state) && d.matter > 0 && d.era !== 'blackhole' && d.era !== 'dark' && !d.decayProof && !d.cap && !d.reserveCap && !d.burstCap && !d.continuityMult) {
    if (d.energy && (d.energy.mode === 'fusion' || d.energy.mode === 'accretion')) return 'There is no matter left to burn.';
  }
  return null;
}

export function buildCost(state: GameState, d: StructureDef | ShipDef, isShip: boolean): { industry: number; matter: number; energy: number } {
  let industry = d.cost;
  let matter = d.matter;
  if (isShip && hasCharter(state, 'wardens_oath') && isWarship(d.id)) {
    industry *= 0.75;
    matter *= 0.75;
  }
  if (isShip && hasCharter(state, 'expansion_mandate')) industry *= 0.8;
  if (matterIsEnergy(state)) return { industry: Math.round(industry), matter: 0, energy: Math.round(matter * MATTER_AS_ENERGY) };
  return { industry: Math.round(industry), matter: Math.round(matter), energy: 0 };
}

export function buildableStructures(state: GameState, c: Colony): { def: StructureDef; error: string | null }[] {
  return STRUCTURES.filter((d) => !d.tech || hasTech(state, d.tech) || ageReached(state, d.era))
    .map((def) => ({ def, error: structureCheck(state, c, def) }))
    .filter((x) => x.error !== 'Not yet researched.' && x.error !== 'Not in this age.' && x.error !== NOT_IN_THIS_GAME);
}

/**
 * Why this settlement cannot build this ship, or null: the ships of matter at a Shipyard, by a
 * settlement of matter; the ships of fields (the Leptonic Wraith) at a Leptonic Shipyard, by a
 * leptonic one (31 Oct); a settlement written into a horizon or woven through the positronium
 * builds none.
 */
export function shipCheck(c: Colony, def: ShipDef): string | null {
  const form = formOf(c);
  if (def.leptonic) {
    if (form !== 'leptonic') return 'Woven of fields: only a leptonic settlement with a Leptonic Shipyard can build it.';
    if (!((c.structures.lepton_shipyard ?? 0) > 0)) return 'Needs a Leptonic Shipyard.';
    return null;
  }
  if (form !== 'baryonic') return `Made of matter: a ${form} settlement cannot build it${form === 'leptonic' ? ' (a Leptonic Shipyard builds Wraiths)' : ''}.`;
  if (!((c.structures.shipyard ?? 0) > 0)) return 'Needs a Shipyard.';
  if (def.crew && c.pops.kin < def.crew + 1) return `Needs at least ${def.crew + 1} Kin here.`;
  return null;
}

export function buildableShips(state: GameState, c: Colony): { def: ShipDef; error: string | null }[] {
  return SHIPS.filter((s) => !s.tech || hasTech(state, s.tech)).map((def) => ({ def, error: shipCheck(c, def) }));
}

export function queueBuild(state: GameState, colonyId: string, kind: 'structure' | 'ship', key: string): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  const def = kind === 'structure' ? STRUCTURE_BY_ID[key] : SHIP_BY_ID[key];
  if (!def) return 'Unknown blueprint.';
  if (kind === 'structure') {
    const err = structureCheck(state, c, def as StructureDef);
    if (err) return err;
  } else {
    const s = def as ShipDef;
    if (s.tech && !hasTech(state, s.tech)) return 'Not yet researched.';
    const err = shipCheck(c, s);
    if (err) return s.crew && /Kin here/.test(err) ? `Needs at least ${s.crew + 1} Kin here: ${s.crew} of them will go.` : err;
  }
  const cost = buildCost(state, def, kind === 'ship');
  // (with what we have, to a tenth: 29.6 is not 30)
  if (state.civ.matter < cost.matter) return `Needs ${cost.matter} matter; we have ${Math.floor(state.civ.matter * 10) / 10}.`;
  if (state.civ.energy < cost.energy) return `Needs ${cost.energy} energy; we have ${Math.floor(state.civ.energy * 10) / 10}.`;
  if (c.queue.length >= 6) return 'The queue is full.';
  state.civ.matter -= cost.matter;
  state.civ.energy -= cost.energy;
  c.queue.push({ uid: uid(state, 'q'), kind, key, progress: 0, cost: cost.industry, paid: { matter: cost.matter, energy: cost.energy } });
  return null;
}

/**
 * Taking a structure apart: what comes back (the matter it cost at today's price, or its energy
 * once matter is gone) and what the work costs in energy (a fifth of its industry cost, at least
 * 5). The work that built it is lost, so building and taking apart never pays.
 */
export function dismantleTerms(state: GameState, d: StructureDef): { matter: number; energy: number; cost: number } {
  const back = buildCost(state, d, false);
  return { matter: back.matter, energy: back.energy, cost: Math.max(5, Math.round(d.cost / 5)) };
}

/** Why one of these cannot be taken apart at this settlement now, or null if it can. */
export function dismantleCheck(state: GameState, c: Colony, id: string): string | null {
  const d = STRUCTURE_BY_ID[id];
  const n = c.structures[id] ?? 0;
  if (!d || n <= 0) return 'There is none here.';
  // whoever lives in it needs somewhere else to live
  const mods = computeMods(state);
  const now = capacity(state, c, mods);
  const after = capacity(state, { ...c, structures: { ...c.structures, [id]: n - 1 } }, mods);
  const homeless = THREADS.filter((t) => after[t] < now[t] && c.pops[t] > after[t]);
  if (homeless.length) return `It houses ${homeless.map((t) => THREAD_DEFS[t].name).join(' and ')} who would have nowhere else to live here.`;
  if (after.cryo < now.cryo && c.cryo > after.cryo) return 'Its sleepers would have nowhere else to sleep here.';
  if (id === 'shipyard' && n === 1 && c.queue.some((q) => q.kind === 'ship')) return 'The ships in the queue are built in it.';
  const t = dismantleTerms(state, d);
  if (state.civ.energy < t.cost) return `Taking it apart needs ${t.cost} energy.`;
  return null;
}

/** Take one structure apart at a settlement. */
export function dismantle(state: GameState, colonyId: string, id: string): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  const err = dismantleCheck(state, c, id);
  if (err) return err;
  const d = STRUCTURE_BY_ID[id];
  const t = dismantleTerms(state, d);
  c.structures[id]--;
  if (c.structures[id] <= 0) delete c.structures[id];
  state.civ.energy += t.energy - t.cost;
  state.civ.matter += t.matter;
  if (hasOnceEffect(d)) {
    const k = dismantledKey(c.id, id);
    state.civ.flags[k] = (state.civ.flags[k] ?? 0) + 1;
  }
  const back = t.matter ? `, ${t.matter} matter back` : t.energy ? `, ${t.energy} energy back` : '';
  log(state, `${c.name}: ${structureLabel(id, state.systems[c.systemId]).name} taken apart${back}, for ${t.cost} energy.`, 'info', c.systemId);
  return null;
}

/** Emergency shifts: finish the first project in a queue now (not at the turn's end), paying for the remaining work. */
export function rushCost(state: GameState, colonyId: string): { matter: number; energy: number } | null {
  const c = ownColony(state, colonyId);
  const q = c?.queue[0];
  if (!q) return null;
  const left = Math.max(0, q.cost - q.progress);
  if (matterIsEnergy(state)) return { matter: 0, energy: Math.ceil(left * 1.2) };
  return { matter: Math.ceil(left * 1.5), energy: Math.ceil(left * 0.3) };
}

export function rushBuild(state: GameState, colonyId: string): ActionResult {
  const c = ownColony(state, colonyId);
  const cost = rushCost(state, colonyId);
  if (!c || !cost) return 'Nothing to rush.';
  if (state.civ.matter < cost.matter || state.civ.energy < cost.energy) return `Rushing needs ${cost.matter ? `${cost.matter} matter and ` : ''}${cost.energy} energy.`;
  if (c.flags_rushed === state.turn) return 'Only one rush per settlement per turn.';
  state.civ.matter -= cost.matter;
  state.civ.energy -= cost.energy;
  // done at once, as the button says (24 Oct; it used to be left a breath short of done, and so
  // finished at the turn's end like any other, which made a rush of a project due this turn
  // pointless): it stands now, and this turn's industry goes on to the next in the queue
  const item = c.queue.shift()!;
  item.progress = item.cost;
  finishQueued(state, c, item);
  c.flags_rushed = state.turn;
  state.civ.dissent = Math.min(100, state.civ.dissent + 1.5);
  return null;
}

export function removeQueued(state: GameState, colonyId: string, qid: string): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  const i = c.queue.findIndex((q) => q.uid === qid);
  if (i < 0) return 'Not in the queue.';
  const q = c.queue[i];
  // everything paid up front comes back (the work already put in does not); an item queued
  // before this was recorded is refunded at today's price
  const def = q.kind === 'structure' ? STRUCTURE_BY_ID[q.key] : SHIP_BY_ID[q.key];
  const paid = q.paid ?? (def ? buildCost(state, def, q.kind === 'ship') : null);
  if (paid) {
    state.civ.matter += paid.matter;
    state.civ.energy += paid.energy;
  }
  c.queue.splice(i, 1);
  return null;
}

export function moveQueued(state: GameState, colonyId: string, qid: string, dir: -1 | 1): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  const i = c.queue.findIndex((q) => q.uid === qid);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= c.queue.length) return null;
  [c.queue[i], c.queue[j]] = [c.queue[j], c.queue[i]];
  return null;
}

export function setFocus(state: GameState, colonyId: string, focus: Focus): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  c.focus = focus;
  return null;
}

export function setSpare(state: GameState, colonyId: string, spare: SpareWork): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  c.spare = spare;
  return null;
}

export function toggleOverdrive(state: GameState, colonyId: string): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  if (!hasCharter(state, 'overdrive_protocols')) return 'Enact the Overdrive Protocols charter first.';
  c.overdrive = !c.overdrive;
  return null;
}

export function setResearch(state: GameState, techId: string | null): ActionResult {
  if (techId === null) {
    state.civ.researching = null;
    return null;
  }
  if (!techAvailable(state, techId)) return 'Not available.';
  state.civ.researching = techId;
  // insight carried over (overflow, finds, idle study) goes straight into the new project
  const bank = state.civ.flags.insight_bank ?? 0;
  if (bank > 0) {
    state.civ.research[techId] = (state.civ.research[techId] ?? 0) + bank;
    state.civ.flags.insight_bank = 0;
  }
  // already paid for: it is done now, and what is left stays stored for the next choice
  const cost = techCost(state, techId);
  if ((state.civ.research[techId] ?? 0) >= cost) {
    state.civ.flags.insight_bank = (state.civ.research[techId] ?? 0) - cost;
    completeTech(state, techId, 'stored');
  }
  return null;
}

export function setPace(state: GameState, pace: number): ActionResult {
  const m = computeMods(state);
  if (pace > m.paceMax || pace < m.paceMin) return 'That pace is beyond us for now.';
  state.civ.pace = pace;
  return null;
}

export function setDormant(state: GameState, dormant: boolean): ActionResult {
  state.civ.dormant = dormant;
  if (!dormant) state.civ.sleepTurns = 0;
  return null;
}

export function longSleep(state: GameState, turns: number): ActionResult {
  if (!hasTech(state, 'hibernation_protocols')) return 'Research Hibernation Protocols first.';
  state.civ.sleepTurns = Math.max(1, Math.min(20, Math.round(turns)));
  state.civ.dormant = true;
  return null;
}

export function charterAvailable(state: GameState, id: string): string | null {
  const d = CHARTER_BY_ID[id];
  if (!d) return 'Unknown charter.';
  if (hasCharter(state, id)) return 'Already enacted.';
  if (!hasTech(state, 'the_long_record')) return 'Research The Long Record to begin writing Charters.';
  if (!ageReached(state, d.era)) return 'Not in this age.';
  if (d.tech && !hasTech(state, d.tech)) return 'Needs research.';
  if (d.requiresCharter && !hasCharter(state, d.requiresCharter)) return `Requires ${CHARTER_BY_ID[d.requiresCharter]?.name}.`;
  if (d.excludes?.some((x) => hasCharter(state, x))) return 'Contradicts an existing charter.';
  if (state.civ.accord < d.cost) return `Needs ${d.cost} Accord.`;
  const assembly = hasTech(state, 'assembly_of_threads');
  const limit = assembly ? 9 : 5;
  if (state.civ.charters.filter((c) => !CHARTER_BY_ID[c]?.dark).length >= limit && !d.dark) {
    return assembly ? 'The book is full: nine laws, the most even the Assembly of Threads allows.' : 'The book is full: five laws, until the Assembly of Threads makes room for nine.';
  }
  return null;
}

export function enactCharter(state: GameState, id: string): ActionResult {
  const err = charterAvailable(state, id);
  if (err) return err;
  const d = CHARTER_BY_ID[id];
  const civ = state.civ;
  // a law written again after a repeal: what it does once was done the first time
  const again = civ.flags[`repealed_${id}`] !== undefined;
  civ.accord -= d.cost;
  civ.charters.push(id);
  for (const [t, v] of Object.entries(d.stances)) civ.standing[t as keyof typeof civ.standing] = Math.max(0, Math.min(100, civ.standing[t as keyof typeof civ.standing] + (v ?? 0)));
  if (d.resolve) civ.resolve = Math.max(0, Math.min(100, civ.resolve + d.resolve));
  if (d.dissent) civ.dissent = Math.max(0, Math.min(100, civ.dissent + d.dissent));
  // a dark charter is a Hunger act (judge.ts)
  if (d.taint) hungerAct(state, civ.id, d.taint, capital(state)?.systemId ?? civ.homeSystemId, `enacted ${d.name}`);
  if (!again && (id === 'consume_the_dead' || id === 'salvage_the_dead')) state.gfe = Math.max(0.05, state.gfe - 0.01);
  // stripping what is already dead and in reach pays at once
  if (!again && id === 'salvage_the_dead') civ.matter += 40;
  if (id === 'consume_the_dead') civ.matter += hasCharter(state, 'salvage_the_dead') ? 80 : 120;
  // an open door is heard of everywhere
  if (id === 'sanctuary') sanctuaryHeard(state, true);
  log(state, `Charter ${again ? 're-enacted' : 'enacted'}: ${d.name}.`, d.dark ? 'bad' : 'event');
  return null;
}

/** How much a repeal unsettles people: unmaking a law reopens the argument it settled. */
export const REPEAL_DISSENT = 3;

/** Why a charter cannot be repealed now, or null. The ways of the Hunger cannot be undone. */
export function repealAvailable(state: GameState, id: string): string | null {
  const d = CHARTER_BY_ID[id];
  if (!d) return 'Unknown charter.';
  if (!hasCharter(state, id)) return 'Not in force.';
  if (d.dark) return 'There is no undoing this.';
  if (state.civ.accord < d.cost) return `Repealing it needs ${d.cost} Accord.`;
  return null;
}

/**
 * Strike a law from the book. It takes as much agreement as writing it did; every Thread's
 * opinion of it is turned around (those it pleased lose that standing, those it hurt get theirs
 * back), and the argument it settled opens again. What it did once stays done: windfalls are
 * not repaid and will not come again, and what people went through is not undone.
 */
export function repealCharter(state: GameState, id: string): ActionResult {
  const err = repealAvailable(state, id);
  if (err) return err;
  const d = CHARTER_BY_ID[id];
  const civ = state.civ;
  civ.accord -= d.cost;
  civ.charters = civ.charters.filter((c) => c !== id);
  for (const [t, v] of Object.entries(d.stances)) civ.standing[t as keyof typeof civ.standing] = Math.max(0, Math.min(100, civ.standing[t as keyof typeof civ.standing] - (v ?? 0)));
  civ.dissent = Math.min(100, civ.dissent + REPEAL_DISSENT);
  civ.flags[`repealed_${id}`] = state.turn;
  // without the Protocols no Hearth may run past its rating
  if (id === 'overdrive_protocols') for (const c of colonies(state)) c.overdrive = false;
  if (id === 'sanctuary') sanctuaryHeard(state, false);
  log(state, `Charter repealed: ${d.name}.`, 'event');
  return null;
}

export type Conversion = 'upload' | 'merge' | 'cool' | 'freeze' | 'thaw';

export function convert(state: GameState, colonyId: string, kind: Conversion): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  const civ = state.civ;
  const mods = computeMods(state);
  const cap = capacity(state, c, mods);
  switch (kind) {
    case 'upload':
      if (!(c.structures.upload_clinic ?? 0)) return 'Needs an Upload Clinic.';
      if (c.pops.kin < 1) return 'No Kin here.';
      if (c.pops.echoes >= cap.echoes) return 'No free substrate.';
      if (civ.energy < 6) return 'Needs 6 energy.';
      civ.energy -= 6;
      c.pops.kin--;
      c.pops.echoes++;
      if (hasCharter(state, 'sanctity_of_flesh')) civ.accord = Math.max(0, civ.accord - 4);
      else if (!hasCharter(state, 'upload_at_death')) civ.standing.kin = Math.max(0, civ.standing.kin - 0.7);
      return null;
    case 'merge':
      if (!enabledAt(c.structures, 'merge')) return 'Needs a Confluence Node, or a Leptonic Confluence.';
      if (c.pops.echoes < 2) return 'Needs two Echoes.';
      if (c.pops.chorus >= cap.chorus) return 'The Chorus here is full.';
      if (civ.energy < 8) return 'Needs 8 energy.';
      if (hasCharter(state, 'merge_consent') && (civ.flags.merge_turn ?? -1) === state.turn) return 'Under Merge Consent, only one merge per turn.';
      civ.energy -= 8;
      c.pops.echoes -= 2;
      c.pops.chorus++;
      civ.flags.merge_turn = state.turn;
      if (!hasCharter(state, 'merge_consent')) civ.standing.echoes = Math.max(0, civ.standing.echoes - 1);
      if (hasCharter(state, 'sanctity_of_flesh')) civ.accord = Math.max(0, civ.accord - 4);
      return null;
    case 'cool':
      if (!(c.structures.cold_vault ?? 0) && !(c.structures.lepton_substrate ?? 0) && !(c.structures.bastion ?? 0)) return 'Needs a Cold Vault.';
      if (c.pops.echoes < 1) return 'Needs an Echo.';
      if (c.pops.coldminds >= cap.coldminds) return 'No room in the vaults.';
      // cooling a mind is how a starving civilization saves itself: it costs nothing but the self it was
      c.pops.echoes--;
      c.pops.coldminds++;
      return null;
    case 'freeze':
      if (c.pops.kin < 1) return 'No Kin here.';
      if (c.cryo >= cap.cryo) return 'No free cryo berths.';
      c.pops.kin--;
      c.cryo++;
      return null;
    case 'thaw':
      if (c.cryo < 1) return 'No one is sleeping here.';
      if (c.pops.kin >= cap.kin) return 'No room for them awake.';
      c.cryo--;
      c.pops.kin++;
      return null;
  }
  return null;
}

export function orderFleet(state: GameState, fleetId: string, systemId: string, order: 'move' | 'colonize' | 'survey' | 'tame' = 'move', bodyId?: string): ActionResult {
  const err = orderMove(state, fleetId, systemId, order, bodyId);
  // an order by hand ends standing orders
  if (!err && state.fleets[fleetId]) state.fleets[fleetId].auto = undefined;
  return err;
}

/** Set a survey ship exploring by itself (it sets out at once if it can), or call it off. */
export function setAutoExplore(state: GameState, fleetId: string, on: boolean): ActionResult {
  const f = ownFleet(state, fleetId);
  if (!f) return 'No such fleet.';
  if (on && !canSurvey(f)) return 'Only survey ships can explore by themselves.';
  f.auto = on ? 'explore' : undefined;
  if (on) {
    if (f.at) f.order = 'idle';
    autoExplore(state, computeMods(state));
    if (f.at && !f.to && f.auto) log(state, `${f.name} will explore as soon as the reserve allows.`, 'info', f.at);
  }
  return null;
}

export function disbandFleet(state: GameState, fleetId: string): ActionResult {
  const f = ownFleet(state, fleetId);
  if (!f) return 'No such fleet.';
  if (!f.at) return 'Wait until it arrives.';
  state.civ.matter += f.ships.reduce((a, s) => a + (SHIP_BY_ID[s.cls]?.matter ?? 0) * 0.4, 0);
  delete state.fleets[fleetId];
  return null;
}

/**
 * Light a decoy beacon where a fleet is stationed, away from our people. It burns while we feed it
 * (beacons.ts), and the nearest awake swarm within reach turns toward it at once.
 */
export function placeBeacon(state: GameState, fleetId: string): ActionResult {
  if (!hasTech(state, 'hunger_lures')) return 'Research Decoy Beacons first.';
  const f = ownFleet(state, fleetId);
  if (!f || !f.at) return 'The fleet must be stationed.';
  const sys = state.systems[f.at];
  if (sys.beacon) return 'A beacon already burns here.';
  if (colonies(state).some((c) => c.systemId === sys.id)) return 'Place beacons in empty systems, away from our people.';
  if (state.civ.energy < BEACON_COST) return `A beacon needs ${BEACON_COST} energy.`;
  state.civ.energy -= BEACON_COST;
  sys.beacon = true;
  sys.beaconBy = state.civ.id;
  const from = drawSwarmTo(state, sys.id);
  log(state, `A decoy beacon burns at ${sys.name}. ${from ? `The swarm at ${from.name} has turned toward it.` : 'No swarm is near enough to notice it yet.'}`, from ? 'good' : 'info', sys.id);
  return null;
}

/** Stop feeding a beacon: it goes dark at once. */
export function putOutBeacon(state: GameState, systemId: string): ActionResult {
  const sys = state.systems[systemId];
  if (!sys?.beacon) return 'No beacon burns there.';
  if (beaconOwner(state, sys) !== state.civ.id) return 'That beacon is not ours to put out.';
  delete sys.beacon;
  delete sys.beaconBy;
  log(state, `We let the beacon at ${sys.name} go dark.`, 'info', sys.id);
  return null;
}

/** Send every warship of ours at this fleet's star against its swarm (once a turn). */
export function attack(state: GameState, fleetId: string): string | { ok: boolean; text: string } {
  return attackSwarm(state, fleetId);
}

export function tame(state: GameState, swarmId: string): ActionResult {
  if (!hasTech(state, 'command_language')) return 'Research the Command Language first.';
  return tameSwarm(state, swarmId);
}

export function absorb(state: GameState, swarmId: string, colonyId: string): ActionResult {
  return absorbSwarm(state, swarmId, colonyId);
}

export function answerSignal(state: GameState, sigUid: string, choice: string): ActionResult {
  const s = state.civ.signals.find((x) => x.uid === sigUid);
  if (!s) return 'No such message.';
  if (s.from === 'slow' || s.from === 'dark') return resolveMindSignal(state, sigUid, choice);
  return resolveSurvivorSignal(state, sigUid, choice);
}

export function makeGesture(state: GameState, answer: 'continue' | 'mirror' | 'resonance' | 'silence'): ActionResult {
  return gesture(state, answer);
}

/**
 * Shut the Halo Siphons for good (researched, they cannot be unlearnt): from the next turn ember
 * light no longer doubles and the halo falls at its own pace again, and the Unlit no longer hold
 * them against us. What they drew from the halo stays drawn. They cannot be started again.
 */
export function shutHaloSiphons(state: GameState): ActionResult {
  const civ = state.civ;
  if (!civ.techs.includes('halo_siphons')) return 'We have no Halo Siphons to shut.';
  if (!siphonsRunning(state)) return 'The Halo Siphons are already shut.';
  civ.flags.siphons_shut = state.turn;
  log(state, 'We shut the Halo Siphons for good. The dark matter falls into the embers at its own pace again.', 'event');
  return null;
}

/** Storm their star (a civilization of its own: the settlement of theirs we hold the longest siege on, else the one the war is fought at), taking it, or with `raze` destroying it. */
export function seize(state: GameState, survivorId: string, raze = false): ActionResult {
  return seizeSurvivor(state, survivorId, raze);
}

/** Storm one settlement of a civilization at war with us, its siege held long enough by our warships there: taking it, or with `raze` destroying it. */
export function storm(state: GameState, colonyId: string, raze = false): ActionResult {
  const c = state.colonies[colonyId];
  if (!c || c.owner === state.civ.id || !state.survivors[c.owner]) return 'There is no settlement of theirs to storm.';
  return seizeSurvivor(state, c.owner, raze, colonyId);
}

/** How a fleet of ours fights (the combat system, 20 Oct), in every fight it is in until told otherwise. */
export function setTactic(state: GameState, fleetId: string, tactic: TacticId): ActionResult {
  const f = ownFleet(state, fleetId);
  if (!f) return 'No such fleet.';
  if (!TACTIC_BY_ID[tactic]) return 'No such tactic.';
  if (!f.ships.some((s) => isWarship(s.cls))) return 'Only warships fight by a tactic.';
  if (tactic === 'line') delete f.tactic;
  else f.tactic = tactic;
  return null;
}

/** Strike one of the enemy's settlements with a Kinetic Lance from this fleet. */
export function strike(state: GameState, fleetId: string, colonyId: string): ActionResult {
  return launchStrike(state, fleetId, colonyId);
}

/** Raid the civilization whose star this warship is parked at. Returns an error, or what happened. */
export function raid(state: GameState, fleetId: string): string | { ok: boolean; text: string } {
  return raidSurvivor(state, fleetId);
}

/** Ask a civilization for energy; the answer comes back after the light-speed round trip. */
export function askForAid(state: GameState, survivorId: string): ActionResult {
  return requestAid(state, survivorId);
}

export function devour(state: GameState, survivorId: string): ActionResult {
  return devourSurvivor(state, survivorId);
}

/** Propose a pact; its answer comes back at the speed of light. */
export function proposeAPact(state: GameState, survivorId: string, kind: PactKind): ActionResult {
  return proposePact(state, survivorId, kind);
}

/** Break a pact: everyone will hear of it. */
export function breakPact(state: GameState, survivorId: string, kind: PactKind): ActionResult {
  return endPact(state, survivorId, kind);
}

export function goToWar(state: GameState, survivorId: string): ActionResult {
  return declareWar(state, survivorId);
}

export function peace(state: GameState, survivorId: string): ActionResult {
  return makePeace(state, survivorId);
}

/** Beam energy to another civilization: it reaches them, and helps, when the light does. */
export function sendAid(state: GameState, survivorId: string, energy: number): ActionResult {
  const sv = state.survivors[survivorId];
  if (!sv || !sv.alive) return 'They are gone.';
  if (!sv.contact) return 'We have not made contact.';
  if (state.civ.energy < energy) return 'Not enough energy.';
  state.civ.energy -= energy;
  const ly = beamEnergy(state, sv, energy);
  log(state, `We beamed ${energy} energy toward ${sv.name}. It reaches them ${ly > 0 ? `in ${formatYears(ly)}` : 'at once'}.`, 'good', sv.homeSystemId);
  return null;
}

export function startWork(state: GameState, workId: string): ActionResult {
  const w = WORK_BY_ID[workId];
  if (!w) return 'Unknown Great Work.';
  if (!hasTech(state, w.tech)) return 'Needs research.';
  if (!inAge(state, w.eras)) return 'Not in this age.';
  if (state.civ.taint > w.maxTaint) return 'What we have become cannot do this.';
  if (state.civ.work === workId) return null;
  // finished: nothing more to put in (it ends the game once its condition holds; the Aeon Seed, when
  // the Heart evaporates; the Writing on the Wall, when the vacuum falls)
  if (workDone(state, workId)) return 'It is complete: nothing more to put in.';
  if ((state.civ.works[workId] ?? 0) === 0) {
    if (state.civ.energy < w.energy) return `Beginning it needs ${w.energy} energy.`;
    state.civ.energy -= w.energy;
    state.civ.works[workId] = 1;
  }
  state.civ.work = workId;
  if (!workRequirementMet(state, workId)) log(state, `${w.name} begun. ${w.waits === 'wall' ? 'As we are now, it would not hold' : 'It cannot be finished until'}: ${w.requirement}`, 'info');
  else log(state, `${w.name} begun.`, 'era');
  return null;
}

export function answerEvent(state: GameState, eventUid: string, choice: number) {
  return resolveEvent(state, eventUid, choice);
}

export function renameColony(state: GameState, colonyId: string, name: string): ActionResult {
  const c = ownColony(state, colonyId);
  if (!c) return 'No such settlement.';
  c.name = savableName(name.slice(0, 32)) || c.name;
  return null;
}

export const ALL_CHARTERS = CHARTERS;

/**
 * Give a stationed fleet a standing order. fortify: warships dig in and defend this system
 * (they count double against swarms, and turn raiders away from the capital). hold: park on
 * purpose, so the game stops asking. idle: back to waiting for orders.
 */
export function standFleet(state: GameState, fleetId: string, order: 'fortify' | 'hold' | 'idle'): ActionResult {
  const f = ownFleet(state, fleetId);
  if (!f || !f.at) return 'Only a fleet that has arrived can do that.';
  if (order === 'fortify' && !isWarFleet(f)) return 'Only warships can fortify.';
  f.order = order;
  f.auto = undefined;
  if (order === 'fortify') log(state, `${f.name} has fortified ${state.systems[f.at]?.name ?? 'its station'}.`, 'info', f.at);
  return null;
}

/**
 * Fortify one warship of a fleet stationed here, not the whole fleet (31 Oct, the player: "selecting
 * (1) ship to fortify, currently fortifies ALL ships in system. perhaps separate buttons for singular
 * versus total fortification"): the warship in the best repair leaves the fleet as a fleet of its
 * own, keeps its tactic, and digs in; the rest wait for orders. (Ships built at a star join an idle
 * fleet of their class there, queue.ts, so several builds make one fleet.)
 */
export function fortifyOne(state: GameState, fleetId: string): ActionResult {
  const f = ownFleet(state, fleetId);
  if (!f || !f.at) return 'Only a fleet that has arrived can do that.';
  if (!isWarFleet(f)) return 'Only warships can fortify.';
  if (f.ships.length < 2) return standFleet(state, fleetId, 'fortify');
  const health = (x: { cls: string; hp: number }) => x.hp / (SHIP_BY_ID[x.cls]?.hp ?? 5);
  const i = f.ships.reduce((best, x, j) => (isWarship(x.cls) && (best < 0 || health(x) > health(f.ships[best])) ? j : best), -1);
  const [ship] = f.ships.splice(i, 1);
  const one = newFleet(state, f.at, [ship.cls]);
  one.ships = [ship];
  if (f.tactic) one.tactic = f.tactic;
  return standFleet(state, one.id, 'fortify');
}
