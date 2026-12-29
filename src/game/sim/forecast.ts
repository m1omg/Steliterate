import { ERA_BY_ID, formatYears, logTurnLength, stepTime, turnsUntil } from '../eras';
import { BROWN_FADE_ETA, SUPERNOVA_LY, SURFACE_LIFE, boilingAway, fallsInAt, flashBoils, flashMelts, flashShelterFor, flashSheltered, giantFlash, giantWorld, meltLineAU, rubbleGame, takesWorldsIn, dwarfFadeEta, embersOutEta, haloEta, haloMoved, haloReachesYears, lampsOver, nextStellarChange, siphonsRunning } from '../physics';
import type { Forecast, GameState } from '../types';
import { effectivePace, livedShare, turnStep, turnsUntilYears } from './flare';
import { freeEnergyTakes, gfePct, ourDrain } from './freeenergy';
import { LANDSCAPE_FROM, fallChance, fallQuantile, vacuumKnown, vacuumOf } from '../vacuum';
import { colonies, formOf, hasCharter, hasTech, inItsSystem, protonFateKnown, threadTotals } from './util';
import { readsSwarms, swarmArrives, swarmSight } from './sight';
import { FLOW_ETA, flowAhead, flowing, keeping, nextToFlow } from './flow';
import { computeMods } from './mods';
import { DEGENERATE_END, FATE_SHOWN_AT, MATTER_END, calendarEra, fateOf, matterGone } from '../fate';
import { decayProof, flashReach } from './crossing';
import { thinShare, thinning, thinningFrom } from './thinning';
import { POSITRONIUM_DECAY, positroniumHere } from './positronium';
import { COLLAPSE_FROM, IRON_ETA, collapsing, darkTurnsAtTide, ironAge, supernovaEta, willExplode } from './deeptime';
import { STRUCTURE_BY_ID } from '../data/structures';
import { WORK_BY_ID, WRITING, WRITING_CONTINUITY } from '../data/works';
import { workCost, workDone } from './endings';
import { GIANT, giantReach, youngLife } from '../stellar';
import { THREAD_DEFS } from '../data/threads';
import { THREADS } from '../types';

// Forecasts: the astronomers' warnings. Every great change is visible in advance; the
// question is whether you can prepare in time.

export function forecastTurns(state: GameState, f: Forecast): number {
  if (calendarEra(state) === 'dark') return Infinity;
  return turnsUntilYears(state, f.dueYears, 0);
}

/** Turns until `at` at the Tide, for deciding which warnings to show: in the Dusk as the turns will really fall (a flare's clock, its stops). */
function tideTurnsTo(state: GameState, at: number, horizon: number): number {
  if (calendarEra(state) === 'dusk') return turnsUntilYears(state, at, 0, horizon + 1);
  const era = calendarEra(state);
  return turnsUntil(era === 'dark' ? 'blackhole' : era, state.years, at, state.settings.length);
}

/** Which of our settlements are still made of matter (neither made the Passage nor stand on anything decay-proof): named, for the forecasts. */
function stillOfMatter(state: GameState): string {
  const cs = colonies(state).filter((c) => formOf(c) === 'baryonic');
  const bare = cs.filter((c) => !decayProof(c)).map((c) => c.name);
  const kept = cs.filter((c) => decayProof(c)).map((c) => c.name);
  const names = (xs: string[]) => (xs.length > 6 ? `${xs.slice(0, 6).join(', ')} and ${xs.length - 6} more` : xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}` : xs[0]);
  if (!cs.length) return 'Nothing of ours is made of it any more.';
  return [bare.length ? `Still made of matter, with nothing to go on: ${names(bare)}.` : '', kept.length ? `Made of matter around what will go on (Leptonic Substrate, a Bastion Shell): ${names(kept)}; only the Passage keeps all of it.` : ''].filter(Boolean).join(' ');
}

/** A Thread this share of our people or more is warned about when its standing falls below STANDING_WARN (the player, 1 Nov: "25% please"). */
export const STANDING_WARN_SHARE = 0.25;
export const STANDING_WARN = 25;

/** A chance in words: "under 1%", "37%", "over 99%". */
export function chanceWords(p: number): string {
  if (p <= 0) return 'no';
  if (p < 0.01) return 'under 1%';
  if (p > 0.99 && p < 1) return 'over 99%';
  return `${Math.round(p * 100)}%`;
}

/** λ (log10 η) after each of the coming `n` turns at our pace, the first as the turn will really stop. */
function lambdasAhead(state: GameState, n: number): number[] {
  const out: number[] = [];
  const first = turnStep(state);
  let y = first.years;
  let e = first.eta;
  out.push(Math.log10(Math.max(1, e)));
  const pace = effectivePace(state);
  for (let i = 1; i < n; i++) {
    const st = stepTime('dark', y, e, pace, state.settings.length);
    y = st.years;
    e = st.eta;
    out.push(Math.log10(Math.max(1, e)));
  }
  return out;
}

/** The Writing on the Wall in the vacuum's warning (data/works.ts): how far it is, and once finished whether we are whole enough for the wall to carry it. */
function writingWords(state: GameState): string {
  const w = WORK_BY_ID[WRITING];
  if (!hasTech(state, w.tech)) return 'Something of us might still be carried through it (research Reading the Wall).';
  const put = state.civ.works[WRITING] ?? 0;
  if (!put) return `${w.name}, a Great Work, might carry something of us through: it can be begun ${calendarEra(state) === 'dark' ? 'now' : 'in the Dark Era'}.`;
  if (!workDone(state, WRITING)) return `${w.name} is ${Math.floor((put / workCost(state, WRITING)) * 100)}% written.`;
  const c = Math.floor(state.civ.continuity);
  if (state.civ.taint > w.maxTaint) return `${w.name} is finished, but with Taint at ${Math.round(state.civ.taint)} what it says is no longer us: under ${w.maxTaint + 1} as the vacuum falls, or it is lost.`;
  if (state.civ.continuity < WRITING_CONTINUITY) return `${w.name} is finished, but at Continuity ${c} we are worn too thin for it to carry: at least ${WRITING_CONTINUITY} as the vacuum falls, or it is lost.`;
  return `${w.name} is finished, and waits: with Continuity still at least ${WRITING_CONTINUITY} as the vacuum falls (${c} now), what we are goes through.`;
}

/** The vacuum's warning: before the Dark Era when in it, in it the chance this turn and within five. */
function vacuumForecast(state: GameState, vac: 'higgs' | 'landscape'): Omit<Forecast, 'uid'> {
  const what = vac === 'higgs' ? 'a bubble of the true vacuum will come at nearly the speed of light' : 'space will fall to its final state, a sink nothing returns from';
  const stands = `There is no warning and no defence: only a Great Work finished first stands. ${writingWords(state)}`;
  const tide = (q: number) => darkTurnsAtTide(state, Math.pow(10, fallQuantile(vac, q)));
  if (calendarEra(state) !== 'dark') {
    const text =
      vac === 'higgs'
        ? `Our vacuum is metastable: early in the Dark Era, at a time no one can know, ${what}. Most likely about ${tide(0.5)} turns into it at the Tide, between turn ${tide(0.025)} and turn ${tide(0.975)} to nineteen chances in twenty. ${stands}`
        : `Our vacuum is not the lowest there is: late in the Dark Era ${what}, not before about ${tide(0)} turns into it at the Tide, and always before the Recurrence. ${stands}`;
    // (its date as the HUD gives it: the likeliest for the Higgs vacuum, the earliest for a landscape one; never the hidden one)
    return { kind: 'vacuum', title: vac === 'higgs' ? 'The vacuum will fall' : 'The vacuum’s final state', text, dueYears: Infinity, dueEta: Math.pow(10, fallQuantile(vac, vac === 'higgs' ? 0.5 : 0)), severity: 'warn' };
  }
  const now = Math.log10(Math.max(1, state.eta));
  if (vac === 'landscape' && now < LANDSCAPE_FROM) {
    return { kind: 'vacuum', title: 'The vacuum’s final state', text: `Not before about 10^(10³⁴) years, and always before the Recurrence: ${what}. ${stands}`, dueYears: Infinity, dueEta: Math.pow(10, LANDSCAPE_FROM), severity: 'warn' };
  }
  const ahead = lambdasAhead(state, 5);
  const one = fallChance(vac, now, ahead[0]);
  const five = fallChance(vac, now, ahead[4]);
  return {
    kind: 'vacuum',
    title: `The vacuum may fall: ${chanceWords(one)} this turn`,
    text: `${vac === 'higgs' ? 'Our vacuum is metastable' : 'Our vacuum is not the lowest there is'}: at a time no one can know, ${what}. The chance it comes this turn: ${chanceWords(one)}; within five turns at our pace: ${chanceWords(five)}. It rises every turn. ${stands}`,
    dueYears: Infinity,
    severity: one >= 0.15 ? 'danger' : 'warn',
  };
}

export function updateForecasts(state: GameState) {
  const out: Forecast[] = [];
  const add = (f: Omit<Forecast, 'uid'>, key?: string) => out.push({ ...f, uid: key ?? `${f.kind}:${f.systemId ?? ''}:${f.bodyId ?? ''}` });
  const colonized = new Set(colonies(state).map((c) => c.systemId));
  const years = state.years;
  const horizon = calendarEra(state) === 'dusk' ? 60 : 40;

  // stars that matter to us
  for (const sid of colonized) {
    const sys = state.systems[sid];
    const ch = nextStellarChange(sys, years);
    if (!ch || !isFinite(ch.at)) continue;
    // a hole we live on has its own warning in the Black Hole Age, which says more (below)
    if ((sys.primary.kind === 'black_hole' || sys.primary.kind === 'smbh') && (calendarEra(state) === 'blackhole' || state.era === 'blackhole')) continue;
    // a collapsing star leaves our living worlds there to freeze
    const freezing = sys.primary.kind === 'blue_dwarf'
      ? colonies(state).filter((c) => c.systemId === sid).map((c) => state.bodies[c.bodyId]).filter((b) => b && SURFACE_LIFE.includes(b.kind) && b.vitality > 0 && !lampsOver(state, b))
      : [];
    const then = freezing.length ? ` Then whatever still lives on ${freezing.map((b) => b.name).join(' and ')} will freeze as its light fades, unless Orbital Lamps keep it warm.` : '';
    const f: Omit<Forecast, 'uid'> = {
      kind: 'star',
      title: `${sys.name} ${ch.what}`,
      text: ch.what.includes('brightens')
        ? `In about ${formatYears(ch.at - years)}. For a few billion years it will be over a hundred times brighter, hot enough to boil the seas of its worlds.`
        : ch.what.includes('swells into a red')
          ? `In about ${formatYears(ch.at - years)}. Over its last ${formatYears(Math.max(0, (sys.primary.diesAt ?? ch.at) - ch.at))} it swells and brightens to some ${GIANT[sys.primary.cls ?? 'G'].tip.toLocaleString('en-US')} times the Sun’s light, out to about ${giantReach(sys.primary, youngLife(sys.primary).dies).toFixed(1)} AU: worlds inside it are swallowed (three in four of the people there get off to the Deep), worlds near it scorched, cold worlds further out warmed while it lasts.`
          : `In about ${formatYears(ch.at - years)}.${then}`,
      dueYears: ch.at,
      systemId: sid,
      severity: ch.what.includes('brightens') ? 'boon' : 'danger',
    };
    if (tideTurnsTo(state, ch.at, horizon) <= horizon) add(f);
  }

  // the Twilight Interregnum: a blue giant near us will explode (physics.ts interregnumStars)
  if (state.era === 'interregnum') {
    const ours = colonies(state).map((c) => state.systems[c.systemId]);
    for (const sys of Object.values(state.systems)) {
      const p = sys.primary;
      if (p.kind !== 'young_star' || p.cls !== 'B' || p.diesAt === undefined || p.diesAt <= years) continue;
      if (!ours.some((o) => Math.hypot(o.phys.x - sys.phys.x, o.phys.y - sys.phys.y, o.phys.z - sys.phys.z) <= SUPERNOVA_LY)) continue;
      add({ kind: 'star', title: `${sys.name} will explode`, text: `In about ${formatYears(p.diesAt - years)} its blue giant runs out of fuel and explodes as a supernova. Settlements in its system will be lost; within ${SUPERNOVA_LY} light-years its radiation will strip some of the air of every living world without a Flash Shelter.`, dueYears: p.diesAt, systemId: sys.id, severity: 'danger' }, `sn:${sys.id}`);
    }
  }

  // worlds that will fall into their stars: around a star that takes its worlds in now (a dead
  // star of ordinary matter; in a game begun since 19 Oct a brown dwarf or a black hole too), not
  // one still burning, and never one that keeps them (until 19 Oct every star after the Dusk was
  // taken for dead here, a brown dwarf's or a hole's worlds warned of and never falling)
  // (in a game begun since 20 Oct a world comes apart by what it is made of: physics.ts, rubbleGame)
  const rubble = rubbleGame(state);
  for (const c of colonies(state)) {
    const b = state.bodies[c.bodyId];
    if (!b || b.feeding || b.rogue || b.dissolved) continue;
    const sys = state.systems[b.systemId];
    if (!takesWorldsIn(state, sys.primary.kind)) continue;
    // (a giant's fall, where it flashes, has its own warning below)
    if (rubble && giantWorld(b)) continue;
    const at = fallsInAt(state, b);
    if (!isFinite(at) || at < years) continue;
    if (tideTurnsTo(state, at, horizon) > horizon) continue;
    const hole = sys.primary.kind === 'black_hole';
    const brown = sys.primary.kind === 'brown_dwarf';
    add({
      kind: 'inspiral',
      title: hole ? `${b.name} will be torn apart by its black hole` : brown ? `${b.name} will reach its brown dwarf’s tidal limit` : `${b.name} will reach its dead star’s tidal limit`,
      text: rubble
        ? hole
          ? 'Gravitational waves are draining its orbit. Far outside the horizon the hole’s tides will tear it into rubble, and the hole will take all of it within the turn: a faint flash that harms nothing, and Burst Catchers bank it. Three in four of the people there will get off to the Deep.'
          : `Gravitational waves are draining its orbit. The ${brown ? 'dwarf' : 'star'}’s tides will tear it into a ring of rubble, its core laid open, richer to mine than the world was, which will rain onto the ${brown ? 'dwarf, a faint warmth' : 'star'} for trillions of years.${brown ? '' : ' The models disagree about how fast.'}`
        : hole
          ? 'Gravitational waves are draining its orbit. Far outside the horizon the hole’s tides will tear it apart, and it will be gone within the turn.'
          : brown
            ? 'Gravitational waves are draining its orbit. The dwarf’s tides will tear it apart, and the rubble will rain onto it, a faint warmth for trillions of years.'
            : 'Gravitational waves are draining its orbit. The models disagree about what happens next.',
      dueYears: at,
      bodyId: b.id,
      systemId: b.systemId,
      severity: 'warn',
    });
  }

  // giants that will fall in a flash where we live (since 20 Oct): its date, how far it melts the
  // ground, and what each of our settlements there needs to live through it
  if (rubble) {
    for (const sid of colonized) {
      const sys = state.systems[sid];
      if (!sys || !takesWorldsIn(state, sys.primary.kind)) continue;
      for (const gid of sys.bodies) {
        const g = state.bodies[gid];
        if (!g || !giantWorld(g) || g.dissolved || g.rogue) continue;
        const at = fallsInAt(state, g);
        if (!isFinite(at) || at < years || tideTurnsTo(state, at, horizon) > horizon) continue;
        const f = giantFlash(sys.primary, g);
        const ours: string[] = [];
        let danger = false;
        for (const c of colonies(state)) {
          const b = state.bodies[c.bodyId];
          if (c.systemId !== sid || !b || b.dissolved || formOf(c) === 'horizon' || !inItsSystem(state, c)) continue;
          if (b.id === g.id) {
            ours.push(`${c.name} falls in with it: three in four of its people will get off to the Deep, into the flash.`);
            danger = true;
          } else if (flashBoils(state, b, f)) {
            ours.push(`${b.name} will boil away${c.name !== b.name ? `, and ${c.name} with it` : ''}: nothing on it can be saved.`);
            danger = true;
          } else if (flashMelts(state, b, f)) {
            // (with the research it comes with, if we have not done it yet)
            const locked = flashShelterFor(b) === 'flash_shelter';
            const tech = locked ? 'subterranean_cities' : 'orbital_industry';
            const learn = hasTech(state, tech) ? '' : locked ? ' (both come with the Deep Warrens research)' : ' (Orbital Industry)';
            const need = locked ? `a Flash Shelter or Deep Warrens${learn}` : `a Shadow Shield${learn}`;
            const has = flashSheltered(c, b);
            ours.push(`${c.name} ${has ? 'is sheltered' : `needs ${need}, or is lost`}.`);
            if (!has) danger = true;
          }
        }
        const line = meltLineAU(f.lum);
        const reach = flashReach(f.energy);
        add({
          kind: 'flash',
          title: `${g.name} will fall into its ${sys.primary.kind === 'black_hole' ? 'black hole' : sys.primary.kind === 'brown_dwarf' ? 'brown dwarf' : 'star'} in a flash`,
          text: [
            `Gravitational waves are draining its orbit. Its gas will pour onto the ${sys.primary.kind === 'black_hole' ? 'hole' : sys.primary.kind === 'brown_dwarf' ? 'dwarf' : 'star'} faster than it can take it in, and the ${sys.primary.kind === 'black_hole' ? 'hole' : 'star'} will shine at its limit, some ${Number(f.lum.toPrecision(2)).toLocaleString('en-US')} Suns, for about ${formatYears(Math.max(1, Number(f.years.toPrecision(2))))}. The ground melts out to about ${line < 10 ? line.toFixed(1) : Math.round(line)} AU, and the nearest small worlds boil away.`,
            ...ours,
            `Burst Catchers bank it out to about ${reach < 10 ? reach.toFixed(1) : Math.round(reach)} light-years.`,
          ]
            .filter(Boolean)
            .join(' '),
          dueYears: at,
          bodyId: g.id,
          systemId: sid,
          severity: danger ? 'danger' : 'warn',
        });
      }
    }
  }

  // worlds of ours a new star will boil away (or its giant swallow) as this turn ends
  for (const c of colonies(state)) {
    const b = state.bodies[c.bodyId];
    const L = turnStep(state).turnLength;
    // (or a young star swelling into a giant that reaches it this turn: stellar.ts)
    const host = b ? state.systems[b.systemId]?.primary : undefined;
    const giant = !!b && !!host && host.kind === 'young_star' && b.kind !== 'deep' && !b.rogue && b.orbitAU > 0 && giantReach(host, years + (isFinite(L) ? L : 0)) >= b.orbitAU;
    const boil = b ? (giant ? 'swallowed' : boilingAway(state, b)) : null;
    if (!b || !boil) continue;
    add({
      kind: 'boil',
      title: boil === 'swallowed' ? `${b.name} will be swallowed by its star` : `${b.name} will boil away`,
      text: `${boil === 'swallowed' ? 'Its star is swelling into a giant over it.' : 'Its new star is too hot for it: the rock itself will boil off into space.'} It is gone as this turn ends: three in four of the people there will get off to the Deep, the rest will be lost.`,
      dueYears: isFinite(L) ? years + L : Infinity,
      bodyId: b.id,
      systemId: b.systemId,
      severity: 'danger',
    });
  }

  // the end of the age: where the Degenerate Age ends depends on the fate of matter, and while
  // that is unknown the warning stands at the earliest it could be, so its date gives nothing away
  const d = ERA_BY_ID[state.era];
  const fate = fateOf(state);
  const known = protonFateKnown(state);
  if (state.era === 'degenerate') {
    if (!known)
      add({ kind: 'crossing', title: 'The end of the Degenerate Age?', text: 'No one knows yet what becomes of matter. If protons decay, it dissolves near η 39, and only minds moved onto leptonic substrates will continue, drifting to the black holes. If space itself slowly unmakes it, the neutron stars burst near η 68 and worlds last until η 90. If neither, nothing at all happens: the dead stars simply grow colder than the black holes, near η 30. The Proton Question would tell us; the neutron stars will, near η 30.', dueYears: Math.pow(10, FATE_SHOWN_AT), severity: 'danger' });
    else if (fate === 'decay') add({ kind: 'crossing', title: 'The Great Decay', text: 'Ordinary matter dissolves, from η 37.5 one system at a time. Only what was re-encoded goes on, drifting to the black holes, the only sources left: a settlement that made the Passage whole, one on Leptonic Substrate with only that. The rest is lost.', dueYears: Math.pow(10, DEGENERATE_END.decay), severity: 'danger' });
    else if (fate === 'stable') add({ kind: 'crossing', title: 'The Last Warmth', text: 'The neutron stars, the last things warm of their own accord, cool below the faint glow of the black holes. Nothing dissolves: matter endures, frozen, and gives nothing back. From then on only the black holes are sources, and Kin will need warmth no star can give.', dueYears: Math.pow(10, DEGENERATE_END.stable), severity: 'warn' });
    else add({ kind: 'crossing', title: 'The Last Warmth', text: 'The neutron stars burst, one after another, at a tenth of a Sun: whatever is settled at one is lost, unless it is on a world flung loose from it long before, far away by then. Burst Catchers in other systems bank a share of the flash, the more the nearer they are. After that only the black holes are warm, and space goes on unmaking the rest: the dwarfs fade by η 85, worlds by η 90.', dueYears: Math.pow(10, DEGENERATE_END.curvature), severity: 'danger' });
  } else if (state.era !== 'dark') {
    const titles: Record<string, string> = { interregnum: 'The Last Gas', dusk: 'The Last Light', blackhole: 'The Last Horizon' };
    const texts: Record<string, string> = {
      interregnum: 'The last of the galaxy’s gas goes into stars, and no star will form from gas again: the smallest red dwarfs, born last, are all that will shine through the Long Dusk. Nothing is destroyed. Gas Scoops will have nothing left to fetch.',
      dusk: 'Every remaining star leaves the main sequence. Whatever depends on starlight must be ready to do without it.',
      blackhole: 'The last black holes evaporate. After this there are no more sources.',
    };
    add({ kind: 'crossing', title: titles[state.era], text: texts[state.era], dueYears: Math.pow(10, d.endEta), severity: 'danger' });
  }
  // curvature radiation, once we know it: the end of matter, and the stars we live at that will go
  if (known && fate === 'curvature' && state.flags.matter_gone === undefined) {
    add({ kind: 'evaporation_all', title: 'The Great Evaporation', text: 'Every world, every dead star and every scrap of ordinary matter will have evaporated. Only what was re-encoded goes on, around the black holes that are left: a settlement that made the Passage whole, one on Leptonic Substrate with only that. The rest is lost.', dueYears: Math.pow(10, MATTER_END.curvature), severity: 'danger' });
    for (const sid of colonized) {
      const sys = state.systems[sid];
      const k = sys.primary.kind;
      const at = k === 'neutron_star' ? DEGENERATE_END.curvature : k === 'white_dwarf' || k === 'black_dwarf' ? dwarfFadeEta(sys.primary.mass) : k === 'brown_dwarf' ? BROWN_FADE_ETA : Infinity;
      if (!isFinite(at) || at <= state.eta) continue;
      // a settlement on a world flung loose from it long ago is far away, and safe
      const lost = colonies(state).some((c) => c.systemId === sid && inItsSystem(state, c));
      if (k === 'neutron_star') add({ kind: 'burst', title: `${sys.name} will burst`, text: lost ? 'Its neutron star, its mass given to the curvature of space, will burst at a tenth of a Sun: our settlements in its Deep and on the worlds it holds will be lost with it. Move what can be moved.' : 'Its neutron star, its mass given to the curvature of space, will burst at a tenth of a Sun. Our settlements here are on worlds flung loose from it long ago, far away by now, and safe.', dueYears: Math.pow(10, at), systemId: sid, severity: lost ? 'danger' : 'info' });
      else add({ kind: 'fade', title: `${sys.name} will fade`, text: 'Space is turning its dwarf’s mass into particles; when it is gone its worlds drift loose, and our settlements stay, with nothing there to warm them.', dueYears: Math.pow(10, at), systemId: sid, severity: 'warn' });
    }
  }

  // a Thread that thinks poorly of us and is a quarter or more of our people (1 Nov, a friend of the
  // player's: a warning when a group's standing gets too low; the player: "only … if they form a
  // significant fraction of the population", and "25% please"). A small or absent Thread never
  // warns: its standing weighs on dissent by its share, and one with no one awake has no effect
  // at all (society.ts). Below 15, with dissent above 45, it talks of leaving; three turns of that
  // and it forks away with the settlements where it is the majority.
  {
    const totals = threadTotals(state);
    const all = THREADS.reduce((a, t) => a + totals[t], 0);
    const civ = state.civ;
    for (const t of THREADS) {
      const d = THREAD_DEFS[t];
      if (t === 'lattice' || !d.conscious || all <= 0) continue;
      const share = totals[t] / all;
      if (share < STANDING_WARN_SHARE) continue;
      const st = civ.standing[t];
      const talking = civ.lowStanding[t] > 0;
      if (!talking && st >= STANDING_WARN) continue;
      const left = Math.max(1, 3 - civ.lowStanding[t]);
      const L = turnStep(state).turnLength;
      add({
        kind: 'fork',
        title: talking ? `${d.name} are talking of leaving` : `${d.name} think poorly of us`,
        text: talking
          ? `Their standing is ${Math.round(st)} and dissent ${Math.round(civ.dissent)}: in ${left} turn${left === 1 ? '' : 's'}, if it stays so, they fork away, taking the settlements where they are the majority. They are ${Math.round(share * 100)}% of our people. Meet their demand, give them a hearing (the Accord), or calm the dissent.`
          : `Their standing is ${Math.round(st)}, and they are ${Math.round(share * 100)}% of our people, so their discontent weighs on dissent. Below 15, with dissent above 45, they will start talking of leaving. Meet their demand or give them a hearing (the Accord).`,
        dueYears: talking && isFinite(L) ? years + L * left : Infinity,
        severity: talking ? 'danger' : 'warn',
      }, `fork:${t}`);
    }
  }

  // the Long Flow, if matter lasts that long: whatever no one is awake to mend flows away (1 Nov,
  // the player: "Long flow should not be in the forecast from game start when its not really
  // relevant yet": a game begun with the fate of matter chosen showed it from turn 1, at η 14, for
  // η 65; now, as a star's change is, once it is within the forecasts' horizon)
  if (known && flowAhead(state) && tideTurnsTo(state, Math.pow(10, FLOW_ETA), horizon) <= horizon) add({ kind: 'flow', title: 'The Long Flow', text: 'From about 10⁶⁵ years even iron flows, its atoms tunnelling out of place: whatever no one is awake to mend runs into smooth lumps. A settlement with no one awake loses a structure a turn, Cryo Halls last, their sleepers with them; minds that think more slowly than the flow keep watchers awake, at half again their upkeep; ruins no one is digging are lost.', dueYears: Math.pow(10, FLOW_ETA), severity: 'warn' });
  if (flowing(state) || (known && flowAhead(state))) {
    const step = turnStep(state);
    const logL = logTurnLength(step);
    const mods = computeMods(state);
    const near = flowing(state) || tideTurnsTo(state, Math.pow(10, FLOW_ETA), 10) <= 10;
    for (const c of near ? colonies(state) : []) {
      if (keeping(c, logL, mods) !== 'unmanned' || !nextToFlow(c)) continue;
      const due = flowing(state) ? (isFinite(step.turnLength) ? years + step.turnLength : Infinity) : Math.pow(10, FLOW_ETA);
      add({ kind: 'flowing', title: flowing(state) ? `${c.name} is flowing away` : `${c.name} will flow away`, text: 'No one is awake there to mend it: a structure a turn will run into smooth lumps, the cheapest first, Cryo Halls last, and their sleepers with them. Wake someone, send someone, or take apart what is worth keeping.', dueYears: due, systemId: c.systemId, bodyId: c.bodyId, severity: 'danger' });
    }
  }

  // epoch milestones of the Degenerate Age
  if (calendarEra(state) === 'degenerate') {
    if (state.eta < 18.4) add({ kind: 'evaporation', title: 'Galactic evaporation begins', text: 'Close encounters will start flinging whole systems out of the Coalescence. A few will fall into the Heart.', dueYears: Math.pow(10, 18.4), severity: 'warn' });
    if (haloEta(state) < 22) {
      const text = !haloMoved(state)
        ? 'The dark-matter halo is being used up. White dwarfs will cool toward black dwarfs by η 25.'
        : `The dark-matter halo is being used up, ${siphonsRunning(state) ? 'faster while our Halo Siphons run' : 'sooner for what our Halo Siphons drew'}. White dwarfs will cool toward black dwarfs by about η ${embersOutEta(state).toFixed(1)}.`;
      add({ kind: 'embers', title: 'The embers begin to fade', text, dueYears: haloReachesYears(state, 22), severity: 'warn' });
    }
    if (protonFateKnown(state) && state.protonsDecay && state.eta < 37.5) add({ kind: 'decay', title: 'Proton decay takes hold', text: `Matter will begin to dissolve in earnest, system by system, and whatever is still made of it will thin with it, structure by structure, until the Great Decay. ${stillOfMatter(state)}`, dueYears: Math.pow(10, 37.5), severity: 'danger' });
  }
  // the Thinning, once we know matter will end (thinning.ts): what is still made of it
  if (known && fate !== 'stable' && !matterGone(state)) {
    const from = thinningFrom(state);
    if (thinning(state)) add({ kind: 'thinning', title: 'The Thinning', text: `Ordinary matter is ${fate === 'decay' ? 'dissolving' : 'evaporating'}: ${Math.round(thinShare(state) * 100)}% of it is gone, and what is still made of it fails with it, structure by structure. ${stillOfMatter(state)}`, dueYears: Math.pow(10, MATTER_END[fate]), severity: 'danger' });
    else if (fate === 'curvature' && state.eta < from) add({ kind: 'thinning', title: 'The Thinning', text: `Once the brown dwarfs have faded the worlds themselves evaporate, and whatever is still made of matter will fail with them, structure by structure, until the Great Evaporation. ${stillOfMatter(state)}`, dueYears: Math.pow(10, from), severity: 'warn' });
  }

  // the widest atoms: their decay, counted down at our pace (Hud.tsx counts it in the Dark Era too)
  if (positroniumHere(state)) {
    const woven = colonies(state).filter((c) => formOf(c) === 'positronium').map((c) => c.name);
    const nets = colonies(state).some((c) => (c.structures.positronium_net ?? 0) > 0);
    const list = woven.length > 1 ? `${woven.slice(0, -1).join(', ')} and ${woven[woven.length - 1]}` : woven[0];
    add({
      kind: 'positronium',
      title: 'The widest atoms end',
      text: `The positronium atoms decay near η ${POSITRONIUM_DECAY}, each in a last flash of light.${woven.length ? ` Still woven through them: ${list}. Whoever is still there when they end, ends with them: leave the weave in time (the settlement’s panel).` : ' Nothing of ours is woven through them.'}${nets ? ' Our nets gather the light of their falling until then, and the last of the annihilation after it.' : ''}`,
      dueYears: Math.pow(10, POSITRONIUM_DECAY),
      severity: woven.length ? 'danger' : 'info',
    });
  }

  // black holes we live on
  if (calendarEra(state) === 'blackhole' || state.era === 'blackhole') {
    for (const sid of colonized) {
      const p = state.systems[sid].primary;
      // (what we wrote into its horizon comes back out with it, horizon.ts)
      const written = colonies(state).some((c) => c.systemId === sid && formOf(c) === 'horizon');
      if (p.evaporateAt && p.evaporateAt > years) add({ kind: 'evaporate', title: `${state.systems[sid].name} will evaporate`, text: `Its Hawking radiation brightens as it shrinks, ending in a final burst that Burst Catchers here can bank. Its worlds then drift loose, and our settlements stay, with nothing left there to draw on: its spin, its Hawking light and its glow go with it, and Horizon Vaults here, which store energy in its spin, will hold nothing. A leptonic settlement can drift to another black hole before then (its panel).${written ? ' What we wrote into its horizon will be written back out, leptonic, half its Lattice lost, and drift on.' : ''}`, dueYears: p.evaporateAt, systemId: sid, severity: 'warn' });
    }
  }

  // matter stable, once that is known: the last flashes, the iron, the collapse (deeptime.ts; dated
  // by η, too far for years), from the Black Hole Age on, while there is still time to prepare
  // (before the Dark Era the HUD cannot count their turns: the text says how far into it they fall)
  if (fateOf(state) === 'stable' && protonFateKnown(state) && (state.era === 'blackhole' || state.era === 'dark' || calendarEra(state) === 'blackhole')) {
    const when = (eta: number) => {
      if (state.era === 'dark') return '';
      const n = darkTurnsAtTide(state, eta);
      return isFinite(n) ? ` About ${n} turns into the Dark Era, at the Tide.` : '';
    };
    for (const sys of Object.values(state.systems)) {
      if (sys.gone || !willExplode(sys.primary) || !state.civ.known[sys.id]) continue;
      const ours = colonies(state).filter((c) => c.systemId === sys.id && inItsSystem(state, c));
      add({ kind: 'blackdwarf', title: `${sys.name} will explode`, text: `One of the few dead stars born heavy enough (${sys.primary.mass.toFixed(2)} times the Sun): as its core turns to iron it will collapse and explode, its worlds with it.${ours.length ? ` Our settlements there will be lost: ${ours.map((c) => c.name).join(', ')}. Move what can be moved.` : ''} Burst Catchers bank its flash, the more the nearer.${when(supernovaEta(sys.primary.mass))}`, dueYears: Infinity, dueEta: supernovaEta(sys.primary.mass), systemId: sys.id, severity: ours.length ? 'danger' : 'info' });
    }
    if (!ironAge(state)) {
      const fusing = colonies(state).some((c) => Object.entries(c.structures).some(([id, n]) => n && STRUCTURE_BY_ID[id]?.energy?.mode === 'fusion'));
      add({ kind: 'iron', title: 'Iron stars', text: `By about 10¹⁵⁰⁰ years everything will have fused to iron, a few nuclei at a time: nothing will be left to fuse or burn.${fusing ? ' Our Fusion Plants will give nothing, nor the Hearths’ fuel.' : ''} Nothing will come in after it: what is stored by then, and the Long Sleep, are what there will be.${when(IRON_ETA)}`, dueYears: Infinity, dueEta: IRON_ETA, severity: fusing ? 'warn' : 'info' });
    }
    if (!matterGone(state)) {
      const of = colonies(state).some((c) => formOf(c) === 'baryonic');
      add({ kind: 'collapse', title: collapsing(state) ? 'Matter is tunnelling into black holes' : 'Tunnelling collapse', text: `From 10^(10²⁶) years matter tunnels into black holes that evaporate at once, each system at a time no one can foresee, all of it by 10^(10⁷⁶): a flash for Burst Catchers. What is still made of matter goes with it; what made the Passage goes on, and so do minds on decay-proof substrate. ${stillOfMatter(state)}${when(Math.pow(10, COLLAPSE_FROM))}`, dueYears: Infinity, dueEta: Math.pow(10, COLLAPSE_FROM), severity: of ? 'danger' : 'info' });
    }
  }

  // the vacuum, once we know it can fall (vacuum.ts): no defence, so only when at the earliest and
  // how likely each turn, from what anyone can know, never from its hidden date
  const vac = vacuumOf(state);
  if (vac !== 'stable' && vacuumKnown(state) && (state.era === 'blackhole' || state.era === 'dark' || calendarEra(state) === 'blackhole' || calendarEra(state) === 'dark')) add(vacuumForecast(state, vac), 'vacuum');

  // the galaxy's free energy
  const prev = state.civ.flags.gfe_prev ?? 1;
  const rate = prev - state.gfe;
  state.civ.flags.gfe_prev = state.gfe;
  if (state.gfe < 0.92 || rate > 0.002) {
    const ours = ourDrain(state, livedShare(state));
    add({
      kind: 'gfe',
      title: `Galactic free energy at ${Math.round(state.gfe * 100)}%`,
      // (until 29 Dec: "the Hunger is the main reason", though one Stellar Lifter spends more than a swarm or two)
      text: `${rate > 0.0005 ? `Falling about ${gfePct(rate)} a turn${ours > 0 ? `; our own lifters and overdriven Hearths spend ${gfePct(ours)} a turn` : ', none of it spent by lifters or overdriven Hearths of ours'}. ` : ''}${freeEnergyTakes(state)}`,
      dueYears: Infinity,
      severity: state.gfe < 0.6 ? 'danger' : 'warn',
    });
  }

  // swarms heading our way, as far as we see them; Hunger Studies reads when they will come
  // (sight.ts), and under the Communion Charter they come to join us (hunger.ts: commune)
  const seen = swarmSight(state);
  const reads = readsSwarms(state);
  const communion = hasCharter(state, 'communion_charter');
  for (const sw of Object.values(state.swarms)) {
    if (sw.tamed || !sw.to || !seen(sw)) continue;
    if (!colonized.has(sw.to)) continue;
    const name = state.systems[sw.to].name;
    add(
      communion
        ? { kind: 'hunger', title: `A swarm is coming to join us at ${name}`, text: 'Under the Communion Charter it will merge into our Lattice there, and its appetite will come with it (Taint).', dueYears: reads ? swarmArrives(state, sw) : Infinity, systemId: sw.to, severity: 'info' }
        : { kind: 'hunger', title: `A swarm is heading for ${name}`, text: reads ? 'It has smelled the heat of our settlement. Hunger Studies reads its way: it arrives at the speed it crosses at now.' : 'It has smelled the heat of our settlement.', dueYears: reads ? swarmArrives(state, sw) : Infinity, systemId: sw.to, severity: 'danger' },
      `hunger:${sw.id}`,
    );
  }

  out.sort((a, b) => a.dueYears - b.dueYears || (a.dueEta ?? Infinity) - (b.dueEta ?? Infinity));
  state.civ.forecasts = out;
}
