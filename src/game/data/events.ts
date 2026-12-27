import { thinGas } from '../interregnum';
import type { Rng } from '../rng';
import type { Body, Colony, EraId, GameState, StarSystem, ThreadId } from '../types';
import { capital, colonies, fleets, formOf, hasCharter, hasTech, log, popsOf, threadTotals, uid } from '../sim/util';
import { welcomeEchoes } from '../sim/archive';
import { FLARE_TURNS, SCORCH_K, SHELTER_CAP, SHELTER_MATTER, STAR_TURNS, digShelters, effectivePace, keepTimeWithFlare, keepTimeWithStar, sheltersNeeded, starClock, starClockOffer, starClockTerms, turnsUntilYears } from '../sim/flare';
import { eta, formatYears, stepTime, sup } from '../eras';
import { SURFACE_LIFE, boilingAway, buriedOcean, embersOutEta, haloEta, haloMoved, siphonsRunning, steamWorld } from '../physics';
import { drawSwarmTo } from '../sim/hunger';
import { feel } from '../sim/dealings';
import { calendarEra, fateOf } from '../fate';
import { vacuumKnown, vacuumOf } from '../vacuum';
import { MANY_MINDS_FROM, MINDS_FROM, arraysStanding, firstWorld, foundingLine } from '../sim/fluctuations';
import { charterAvailable, enactCharter } from '../sim/actions';
import { send } from '../civs';
import { CORRUPT_AT, easeTaint, hungerAct } from '../sim/judge';
import { destroyColony } from '../sim/fleets';
import { capacity } from '../sim/economy';
import { computeMods } from '../sim/mods';
import { leaveWeave, leaveWeaveCost } from '../sim/positronium';
import { TECH_BY_ID } from './techs';
import { SHIP_BY_ID } from './ships';

// Narrative events. Many are moral: triage, sacrifice, trust. Effects are small and legible;
// the text carries the weight.

export type EventData = Record<string, string | number>;

export interface EventChoice {
  label: string;
  /** What it does; computed when it depends on the moment (a price, say). See choiceHint. */
  hint?: string | ((s: GameState, d: EventData) => string);
  ok?: (s: GameState, d: EventData) => boolean;
  /** Whether it is offered at all (absent: always). One not offered is not shown greyed out, as one that is not `ok` is: it is not there, and cannot be chosen (choiceShown). */
  shown?: (s: GameState, d: EventData) => boolean;
  /**
   * The technology it needs (31 Oct, the player: "The types of random Events should be unlocked by
   * technology"): without it, it is greyed out, and its hint says what it needs (choiceOk).
   */
  tech?: string;
  run: (s: GameState, d: EventData, rng: Rng) => string | void;
}

/** Can this choice be taken now: its technology known, and whatever else it asks (`ok`)? */
export function choiceOk(c: EventChoice, s: GameState, d: EventData): boolean {
  return (!c.tech || hasTech(s, c.tech)) && (!c.ok || c.ok(s, d));
}

/** Is this choice offered now? */
export function choiceShown(c: EventChoice, s: GameState, d: EventData): boolean {
  return !c.shown || c.shown(s, d);
}

export interface EventDef {
  id: string;
  title: string;
  art: 'dusk' | 'degenerate' | 'blackhole' | 'dark' | 'flare' | 'ruins' | 'hunger' | 'sleepers' | 'survivor' | 'slow' | `finds/${string}`;
  /** Its own painting, art/events/<plate>.webp, shown over `art` (which stays as the fallback). */
  plate?: string;
  eras?: EraId[];
  weight?: number; // random pool weight (0 or undefined = scripted only)
  once?: boolean;
  /**
   * Who it can happen to: the player alone (absent), or every civilization ('everyone'): the
   * ordinary life of Threads and people, and the Dark Era's own (the new version, part 2a-5). The
   * other minds, the Lattice's and the Hunger's stories, the star clocks, the news of the universe
   * and the homeworld's story (a world born with its failing dynamo and its substellar sea) are the
   * player's.
   */
  scope?: 'everyone';
  /**
   * At random it comes only once one of these technologies is known (31 Oct, the player: "The
   * types of random Events should be unlocked by technology. (how does one harvest a comet without
   * ships in-systems or an orbital shipyard?)"). What it needs besides, a ship there say, its
   * `bind` asks.
   */
  tech?: string[];
  bind?: (s: GameState, rng: Rng) => EventData | null;
  /** Its weight in the random pool at this moment, from what `bind` found (absent: `weight`). */
  weigh?: (s: GameState, d: EventData) => number;
  text: (s: GameState, d: EventData) => string;
  choices: EventChoice[];
}

// ---------------------------------------------------------------- helpers

const res = (s: GameState, n: number) => (s.civ.resolve = Math.max(0, Math.min(100, s.civ.resolve + n)));
const dis = (s: GameState, n: number) => (s.civ.dissent = Math.max(0, Math.min(100, s.civ.dissent + n)));
const stand = (s: GameState, t: ThreadId, n: number) => (s.civ.standing[t] = Math.max(0, Math.min(100, s.civ.standing[t] + n)));
const energy = (s: GameState, n: number) => (s.civ.energy = Math.max(0, s.civ.energy + n));
const matter = (s: GameState, n: number) => (s.civ.matter = Math.max(0, s.civ.matter + n));
const accord = (s: GameState, n: number) => (s.civ.accord = Math.max(0, s.civ.accord + n));
const insight = (s: GameState, n: number) => {
  const c = s.civ;
  if (c.researching) c.research[c.researching] = (c.research[c.researching] ?? 0) + n;
  else c.flags.insight_bank = (c.flags.insight_bank ?? 0) + n;
};
/** Taint: a rise is a Hunger act (`act`, at `at`), heard of by the others when its light reaches them (judge.ts); a fall is ours alone. */
const taint = (s: GameState, n: number, act = 'took the Hunger’s ways', at?: string) => {
  if (n > 0) hungerAct(s, s.civ.id, n, at ?? capital(s)?.systemId ?? s.civ.homeSystemId, act);
  else easeTaint(s, s.civ.id, -n);
};

function shelterNote(r: { built: number; missing: number }): string {
  if (!r.built && !r.missing) return 'Everyone already has somewhere to go.';
  const built = r.built ? `${r.built} night-side shelter${r.built === 1 ? ' is' : 's are'} being cut into the rock.` : 'We could not pay for a single shelter.';
  return r.missing ? `${built} We could not pay for ${r.missing} more.` : built;
}

/** A choice's hint as it reads now (some depend on the moment, such as a price). */
export function choiceHint(c: EventChoice, s: GameState, d: EventData): string {
  const h = typeof c.hint === 'function' ? c.hint(s, d) : (c.hint ?? '');
  // (a technology it needs and we lack: said last, so the hint says what it would do and why not now)
  return c.tech && !hasTech(s, c.tech) ? `${h ? `${h} ` : ''}Needs ${TECH_BY_ID[c.tech]?.name ?? c.tech}.` : h;
}

const TENFOLDS = ['', 'ten', 'a hundred', 'a thousand', 'ten thousand', 'a hundred thousand', 'a million', 'ten million', 'a hundred million', 'a billion', 'ten billion', 'a hundred billion', 'a trillion', 'ten trillion', 'a hundred trillion', 'a quadrillion'];
const timesOver = (orders: number) => (orders < 1 ? 'about as long as' : `more than ${TENFOLDS[Math.min(TENFOLDS.length - 1, Math.floor(orders))]} times`);

const turnsWord = (n: number) => `${n} turn${n === 1 ? '' : 's'}`;

/** How long a new star will burn, and what keeping time with it would take (see flare.ts). */
function newStarTiming(s: GameState, d: EventData): string {
  const text = newStarTimingCore(s, d);
  const t = starClockTerms(s, s.systems[String(d.systemId)]);
  return t.possible && t.shared ? `${text} ${t.shared} live there, and keep its clock with us: we pay half.` : text;
}

function newStarTimingCore(s: GameState, d: EventData): string {
  const sys = s.systems[String(d.systemId)];
  const p = sys?.primary;
  if (!sys || !p?.diesAt) return '';
  if (sys.gone || p.diesAt <= s.years || (p.kind !== 'collision_star' && p.kind !== 'helium_star' && p.kind !== 'helium_giant' && p.kind !== 'dark_star' && p.kind !== 'young_star')) return ' It has already burned out: in this age a turn can outlast a whole star.';
  const gift = p.kind === 'dark_star';
  // (two figures: this late a few hundred years is below what the calendar can tell apart)
  const left = formatYears(Number((p.diesAt - s.years).toPrecision(2)));
  const turns = turnsUntilYears(s, p.diesAt);
  const about = isFinite(turns) ? `about ${turnsWord(turns)}` : 'longer than we can foresee';
  const kept = starClock(s);
  if (kept?.systemId === sys.id) return ` It will burn for about ${left}, and we are ${kept.flash ? 'catching its flash' : 'keeping time with it'}.`;
  const t = starClockTerms(s, sys);
  if (kept) {
    // our turns are already quickened to another star: this one burns out within them, or outlasts them
    if (t.why === 'inside') return ` It will burn for about ${left}. We are already keeping time with ${kept.system}, and this one burns out before that clock runs out${turns > 1 ? `: ${about} of it at that pace` : ', inside one of its turns'}.`;
    if (t.why === 'waiting') return ` It will burn for about ${left}. We are already keeping time with ${kept.system}, and ${kept.next} waits to follow it: this one burns for ${about} as our turns will fall.`;
    const lead = ` It will burn for about ${left}, longer than ${kept.system}, whose clock we keep for ${kept.left} more turn${kept.left === 1 ? '' : 's'}.`;
    if (t.brief) return `${lead} By the time that clock runs out, this one will be too brief for any clock of ours to count.`;
    if (!t.possible) return `${lead} After that our own pace will do: it burns for ${about} in all.`;
    if (gift) return `${lead} To follow it on, ${STAR_TURNS} more turns of its light, costs nothing, whatever our pace.`;
    const have = Math.floor(s.civ.energy);
    const purse = have >= t.cost ? `we have ${have}` : `more than the ${have} we have`;
    if (t.floor) return `${lead} To carry our quickened pace on to it, ${STAR_TURNS} more turns of its light: ${t.cost} energy, once (${purse}), the least it ever costs to pass our clock from one star to the next.`;
    const then = formatYears(stepTime(calendarEra(s), t.from, eta(t.from), s.civ.pace, s.settings.length).turnLength);
    return `${lead} At our own pace the turn after that would span ${then}, ${timesOver(t.orders)} what will be left of its life. To follow it on, ${STAR_TURNS} more turns of its light, our minds must stay quickened: ${t.cost} energy, once (${purse}).`;
  }
  if (t.flash) {
    const next = formatYears(stepTime(calendarEra(s), s.years, s.eta, effectivePace(s), s.settings.length).turnLength);
    const have = Math.floor(s.civ.energy);
    const purse = have >= t.cost ? `we have ${have}` : `more than the ${have} we have`;
    const end = t.flashUntil === p.diesAt ? 'that ends as it burns out' : 'as short as our calendar can count, though it outlasts the star';
    return ` It will burn for about ${left}, and at our pace the next turn alone would span ${next}, ${timesOver(t.orders)} its whole life: too brief for a clock of ${STAR_TURNS} turns. But we can catch its flash: one turn ${end}, lived in full in its light, ${t.cost === 0 ? 'at no cost' : `for ${t.cost} energy, once (${purse})`}.`;
  }
  if (t.brief) return ` It will burn for about ${left}: so brief, this late in the age, that no clock of ours could count its turns.`;
  if (!t.possible) return ` It will burn for about ${left}: at our pace, ${about}.`;
  const next = formatYears(stepTime(calendarEra(s), s.years, s.eta, effectivePace(s), s.settings.length).turnLength);
  if (gift) return ` It will burn for about ${left}, and at our pace the next turn alone would span ${next}: ${turns <= 1 ? 'it would come and go inside it' : `it would last only ${about}`}. To keep time with it, ${STAR_TURNS} turns of its light, costs nothing, whatever our pace.`;
  if (t.cost === 0) return ` It will burn for about ${left}, and at our pace the next turn alone would span ${next}: ${turns <= 1 ? 'it would come and go inside it' : `it would last only ${about}`}. We are close enough to its pace to keep time with it, ${STAR_TURNS} turns of its light, at no cost.`;
  const have = Math.floor(s.civ.energy);
  return ` It will burn for about ${left}, and at our pace the next turn alone would span ${next}, ${timesOver(t.orders)} its whole life. To keep time with it, ${STAR_TURNS} turns of its light, our minds must quicken that far: ${t.cost} energy, once (${have >= t.cost ? `we have ${have}` : `more than the ${have} we have`}).`;
}

/**
 * The last words of A New Star: a feast for whoever can keep up with it. We can when we may keep
 * time with it, or when it burns for turns enough as our turns will fall anyway.
 */
function newStarClose(s: GameState, d: EventData): string {
  const sys = s.systems[String(d.systemId)];
  const diesAt = sys?.primary.diesAt;
  const lasting = diesAt !== undefined && diesAt > s.years && turnsUntilYears(s, diesAt) >= 2;
  return starClockOffer(s, sys) || lasting ? 'Whoever reaches it first will feast.' : 'Faster minds would feast on it; we can watch, and learn.';
}

/** Why there is no clock to keep with this star, or what keeping time with it costs and gives. */
function keepTimeHint(s: GameState, d: EventData): string {
  const sys = s.systems[String(d.systemId)];
  const t = starClockTerms(s, sys);
  const kept = starClock(s);
  if (!t.possible) {
    const turns = sys?.primary.diesAt ? turnsUntilYears(s, sys.primary.diesAt) : 0;
    const about = isFinite(turns) ? `about ${turnsWord(turns)}` : 'longer than we can foresee';
    switch (t.why) {
      case 'this':
        return 'We keep time with it already.';
      case 'waiting':
        return `Not now: ${kept?.next ?? 'another star'} already waits to follow ${kept?.system ?? 'the star we keep time with'}.`;
      case 'inside':
        return turns > 1
          ? `Not needed: it burns out while we keep time with ${kept?.system ?? 'another star'}, over ${about}.`
          : `Not now: it comes and goes inside one turn of the clock we keep with ${kept?.system ?? 'another star'}, and we keep one clock at a time.`;
      case 'unneeded':
        return 'Not needed: our turns are short enough to see it burn.';
      case 'brief':
        return 'Too brief for any clock of ours to count its turns.';
      default:
        return 'It has burned out.';
    }
  }
  const gift = sys?.primary.kind === 'dark_star';
  const price = (gift ? 'Free, whatever our pace.' : t.cost === 0 ? 'Free: we are in tune with it.' : `${t.cost} energy, once${s.civ.energy < t.cost ? ': more than we have' : ''}.`) + (t.shared ? ` ${t.shared} keep its clock with us: half the cost.` : '');
  if (t.flash) return `${price} Then one turn, ${t.flashUntil === sys?.primary.diesAt ? 'ending as it burns out' : 'as short as our calendar can count'}, lived in full in its light as one turn at the Tide, whatever the pace. Then our own pace again.`;
  const start = t.after ? `Once the clock of ${t.after} runs out, ${STAR_TURNS}` : `Then ${STAR_TURNS}`;
  return `${price} ${start} turns while it burns, each a sixth of what is left of its life whatever the pace, each lived in full as one turn at the Tide. Then our own pace again.`;
}

function keepTimeNote(s: GameState, d: EventData): string {
  const name = s.systems[String(d.systemId)]?.name ?? 'the new star';
  const was = starClock(s);
  const paid = keepTimeWithStar(s, String(d.systemId));
  if (paid === null) return `We could not keep time with ${name} after all.`;
  const spent = paid > 0 ? `We spent ${paid} energy to stay quick for it. ` : '';
  if (was) return `${spent}When the clock of ${was.system} runs out, in ${turnsWord(was.left)}, we keep time with ${name}: ${STAR_TURNS} more turns, until it burns out.`;
  if (s.civ.flags.star_flash) return `${paid > 0 ? `We spent ${paid} energy to quicken to it. ` : ''}We catch the flash of ${name}: one turn of ${formatYears(s.civ.flags.star_step)}, lived in its light.`;
  return `${paid > 0 ? `We spent ${paid} energy to quicken to it. ` : ''}We keep time with ${name} now: ${STAR_TURNS} turns, each about ${formatYears(s.civ.flags.star_step)}, until it burns out.`;
}

/** What anyone learns from a new star, however slow: a fresh star in a dead galaxy. */
const STAR_INSIGHT = 25;
const STAR_RESOLVE = 2;
/**
 * Study a new star: insight and resolve, and in its light we find its worlds (a shining star
 * shows them by their shadows as they cross it and the wobble they give it), so its system is
 * charted.
 */
function studyStar(s: GameState, d: EventData) {
  insight(s, STAR_INSIGHT);
  res(s, STAR_RESOLVE);
  s.civ.known[String(d.systemId)] = 2;
}
const STAR_WORLDS = 'In its light we find its worlds, by their shadows as they cross it: its system is charted.';

/** The worlds a new star will boil away (or its giant swallow) as this turn ends: named once its system is charted. */
function boilNote(s: GameState, d: EventData): string {
  const sys = s.systems[String(d.systemId)];
  if (!sys) return '';
  const doomed = sys.bodies.map((id) => s.bodies[id]).filter((b): b is Body => !!b && !!boilingAway(s, b));
  if (!doomed.length) return '';
  const giant = sys.primary.kind === 'helium_giant';
  if (s.civ.known[sys.id] !== 2) return giant ? ' The worlds closest to it will be swallowed.' : ' Any world close to it will boil away.';
  const list = (bs: Body[]) => (bs.length > 1 ? `${bs.slice(0, -1).map((b) => b.name).join(', ')} and ${bs[bs.length - 1].name}` : bs[0].name);
  const swallowed = doomed.filter((b) => boilingAway(s, b) === 'swallowed');
  const boiled = doomed.filter((b) => boilingAway(s, b) === 'boils');
  const what = [swallowed.length ? `swallow ${list(swallowed)}` : '', boiled.length ? `${giant ? 'evaporate' : 'boil away'} ${list(boiled)}` : ''].filter(Boolean).join(' and ');
  const ours = doomed.some((b) => b.colonyId && s.colonies[b.colonyId]);
  return ` ${giant ? 'It will' : 'Its light will'} ${what} as this turn ends${ours ? ': three in four of our people there can get off to the Deep' : ''}.`;
}

function homeworld(s: GameState): Body | undefined {
  return Object.values(s.bodies).find((b) => b.traits.includes('homeworld'));
}
/** The homeworld, while it still has life on its surface (once dead, nothing brings it back). */
function livingHomeworld(s: GameState): Body | undefined {
  const hw = homeworld(s);
  return hw && !hw.dissolved && hw.vitality > 0 && SURFACE_LIFE.includes(hw.kind) ? hw : undefined;
}
/** Our systems, where a comet can fall through (31 Oct, the player: "they should fall through no shipyard systems too"). */
function cometSystems(s: GameState): StarSystem[] {
  return [...new Set(colonies(s).map((c) => c.systemId))].map((id) => s.systems[id]).filter((sys) => !!sys && !sys.gone);
}
/**
 * How we meet a comet at a star (31 Oct, the player: "how does one harvest a comet without ships
 * in-systems or an orbital shipyard?", and of a probe: "It should be able to meet but not haul
 * it"): our ships there, that can haul it; tugs from a Shipyard there; a survey probe, that can
 * meet it but haul nothing; or nothing, and we only watch it pass.
 */
function cometMeans(s: GameState, sys: StarSystem): 'ships' | 'yard' | 'probe' | null {
  const here = fleets(s).filter((f) => f.at === sys.id && f.ships.length > 0);
  if (here.some((f) => f.ships.some((x) => !SHIP_BY_ID[x.cls]?.survey))) return 'ships';
  if (colonies(s).some((c) => c.systemId === sys.id && (c.structures.shipyard ?? 0) > 0)) return 'yard';
  return here.length ? 'probe' : null;
}
/** Can we haul the comet there (to shepherd or mine it): our ships, or a Shipyard's tugs? */
const cometHaul = (s: GameState, d: EventData) => {
  const sys = cometSys(s, d);
  const by = sys ? cometMeans(s, sys) : null;
  return by === 'ships' || by === 'yard';
};
const HAUL_NEEDS = 'Needs our ships (not a probe) or a Shipyard there to haul it.';
/** The comet's star (one from an older save fell through the home system). */
function cometSys(s: GameState, d: EventData): StarSystem | undefined {
  const hw = homeworld(s);
  return s.systems[String(d.systemId)] ?? (hw ? s.systems[hw.systemId] : undefined) ?? s.systems[s.civ.homeSystemId];
}
/** A living world of ours there that a comet's ices can be shepherded onto: the homeworld first. */
function cometWorld(s: GameState, d: EventData): Body | undefined {
  const sys = cometSys(s, d);
  if (!sys) return undefined;
  const ours = new Set(colonies(s).map((c) => c.bodyId));
  const living = sys.bodies.map((id) => s.bodies[id]).filter((b): b is Body => !!b && ours.has(b.id) && !b.dissolved && b.vitality > 0 && SURFACE_LIFE.includes(b.kind));
  return living.find((b) => b.traits.includes('homeworld')) ?? living[0];
}
function colonyById(s: GameState, d: EventData): Colony | undefined {
  return s.colonies[String(d.colonyId)];
}
function bodyById(s: GameState, d: EventData): Body | undefined {
  return s.bodies[String(d.bodyId)];
}
/**
 * The dark choice at a falling world ("Take them apart", world_falls): its people and sleepers, and
 * a Lattice for every three of them at the capital, as far as the capital has room. Only for a
 * settlement of ours that is not the capital.
 */
function takenApart(s: GameState, d: EventData): { people: number; lattice: number } {
  const b = bodyById(s, d);
  const c = b?.colonyId ? s.colonies[b.colonyId] : undefined;
  const cap = capital(s);
  if (!c || !cap || c.owner !== s.civ.id || c.id === cap.id) return { people: 0, lattice: 0 };
  const people = popsOf(c) + c.cryo;
  const room = Math.max(0, capacity(s, cap, computeMods(s)).lattice - cap.pops.lattice);
  return { people, lattice: Math.min(Math.floor(people / 3), Math.floor(room)) };
}
function anyColonyWith(s: GameState, t: ThreadId): Colony | undefined {
  return colonies(s).find((c) => c.pops[t] > 0);
}

// ---------------------------------------------------------------- events

export const EVENTS: EventDef[] = [
  // ============================================================ scripted openings
  {
    id: 'dynamo_fails',
    title: 'The Dynamo Falters',
    art: 'dusk',
    plate: 'dynamo_fails',
    eras: ['dusk'],
    once: true,
    text: (s) =>
      `The magnetic field of ${homeworld(s)?.name ?? 'the homeworld'} dropped by a third in a single generation. The core is freezing from the inside, and without its field the red sun’s wind is taking the air a little more each year. The engineers say the decline will speed up. The Commons wants to know what we will do.`,
    choices: [
      { label: 'Throw everything at a shield', hint: 'Research toward Magnetospheric Engineering jumps ahead. Resolve +2.', run: (s) => { s.civ.research.magnetospherics = (s.civ.research.magnetospherics ?? 0) + 30; if (!s.civ.researching) s.civ.researching = 'magnetospherics'; res(s, 2); } },
      { label: 'Start digging down', hint: 'Research toward Deep Warrens jumps ahead. Kin standing −2.', run: (s) => { s.civ.research.subterranean_cities = (s.civ.research.subterranean_cities ?? 0) + 40; if (!s.civ.researching) s.civ.researching = 'subterranean_cities'; stand(s, 'kin', -2); } },
      { label: 'Hold a vigil for the sky', hint: 'Resolve +5, Accord −5.', run: (s) => { res(s, 5); accord(s, -5); } },
    ],
  },
  {
    id: 'first_night',
    title: 'Counting the Dark',
    art: 'dusk',
    plate: 'first_night',
    eras: ['dusk'],
    once: true,
    text: () =>
      'The observatory published its census. Of the stars that lit our sky when the Record began, one in three is gone, dimmed to cold white dwarfs or never there at all: brown dwarfs that never lit, corpses of stars older than memory. The rest are red dwarfs, all of them old. For the first time the whole sky is being counted as something that ends.',
    choices: [
      { label: 'Publish it plainly', hint: 'Resolve −3, Insight +40, Dissent −3.', run: (s) => { res(s, -3); insight(s, 40); dis(s, -3); } },
      { label: 'Publish it with hope', hint: 'Resolve +3, Dissent +2.', run: (s) => { res(s, 3); dis(s, 2); } },
    ],
  },

  // ============================================================ Dusk: the dying world
  {
    id: 'superflare',
    title: 'Superflare',
    art: 'flare',
    plate: 'superflare',
    eras: ['dusk'],
    weight: 6,
    bind: (s) => {
      const hw = homeworld(s);
      if (!hw || hw.dissolved || !hw.colonyId) return null;
      const sys = s.systems[hw.systemId];
      if (sys.primary.kind !== 'red_dwarf') return null;
      return { colonyId: hw.colonyId };
    },
    text: () => 'The red sun threw off a superflare, a ten-minute blaze brighter than the whole star. On the day side, the thin air glowed. Sensors failed across the terminator, and the auroras reached the equator.',
    choices: [
      { label: 'Everyone underground', hint: 'Energy −12 (−4 with the flare record). The world is spared the worst.', run: (s, d) => { energy(s, s.civ.flags.flare_warning ? -4 : -12); const c = colonyById(s, d); if (c) { const b = s.bodies[c.bodyId]; b.vitality = Math.max(0, b.vitality - 0.01); } } },
      { label: 'Keep the collectors running', hint: 'Energy +18, vitality −4%, resolve −2.', run: (s, d) => { energy(s, 18); res(s, -2); const c = colonyById(s, d); if (c) { const b = s.bodies[c.bodyId]; b.vitality = Math.max(0, b.vitality - 0.04); } } },
    ],
  },
  {
    id: 'last_rain',
    title: 'The Last Rain',
    art: 'dusk',
    plate: 'last_rain',
    eras: ['dusk'],
    once: true,
    weight: 10,
    bind: (s) => {
      const hw = homeworld(s);
      return hw && !hw.dissolved && hw.vitality < 0.55 && hw.colonyId ? { colonyId: hw.colonyId } : null;
    },
    text: (s) => `It rained in the terminator cities of ${homeworld(s)?.name}. The climatologists are certain it will not rain there again. People went out without shelters, just to stand in it.`,
    choices: [
      { label: 'Record it, every drop', hint: 'Resolve +4, Kin standing +3.', run: (s) => { res(s, 4); stand(s, 'kin', 3); } },
      { label: 'Capture the water', hint: 'Matter +25. Kin standing −2.', run: (s) => { matter(s, 25); stand(s, 'kin', -2); } },
    ],
  },
  {
    id: 'sea_freezes',
    title: 'The Sea Freezes Over',
    art: 'dusk',
    plate: 'sea_freezes',
    eras: ['dusk'],
    once: true,
    weight: 10,
    bind: (s) => {
      const hw = livingHomeworld(s);
      return hw && hw.vitality < 0.32 && hw.colonyId ? { colonyId: hw.colonyId } : null;
    },
    text: () => 'The substellar sea, the eye of our world, the one place that was always warm, has a skin of ice across it for the first time. Heating it would take energy we may need elsewhere.',
    choices: [
      { label: 'Keep the sea open', hint: 'Energy −35, vitality +6%, Kin standing +6.', run: (s, d) => { energy(s, -35); stand(s, 'kin', 6); const c = colonyById(s, d); if (c) { const b = s.bodies[c.bodyId]; b.vitality = Math.min(1, b.vitality + 0.06); } } },
      { label: 'Let it close', hint: 'Resolve −4.', run: (s) => { res(s, -4); } },
      { label: 'Open the Commons and talk about it', hint: 'Accord −6, Dissent −6.', run: (s) => { accord(s, -6); dis(s, -6); } },
    ],
  },
  {
    id: 'who_sleeps_first',
    title: 'Who Sleeps First',
    scope: 'everyone',
    art: 'dusk',
    plate: 'who_sleeps_first',
    eras: ['dusk', 'degenerate'],
    weight: 5,
    bind: (s) => {
      const c = colonies(s).find((x) => x.starving > 0 && x.pops.kin > 1 && (x.structures.cryo_hall ?? 0) > 0);
      return c ? { colonyId: c.id } : null;
    },
    text: (s, d) => `${colonyById(s, d)?.name} cannot feed everyone this winter. The cryo halls can take some of them. Someone has to decide who goes to sleep first.`,
    choices: [
      { label: 'The children', hint: 'They wake to a better time, maybe. 2 Kin to Cold Sleep. Kin standing −4.', run: (s, d) => { const c = colonyById(s, d); if (c) { const n = Math.min(2, c.pops.kin); c.pops.kin -= n; c.cryo += n; } stand(s, 'kin', -4); } },
      { label: 'The elders', hint: '2 Kin to Cold Sleep. Resolve −3.', run: (s, d) => { const c = colonyById(s, d); if (c) { const n = Math.min(2, c.pops.kin); c.pops.kin -= n; c.cryo += n; } res(s, -3); } },
      { label: 'Draw lots', hint: '2 Kin to Cold Sleep. Accord −4, Dissent −3.', run: (s, d) => { const c = colonyById(s, d); if (c) { const n = Math.min(2, c.pops.kin); c.pops.kin -= n; c.cryo += n; } accord(s, -4); dis(s, -3); } },
    ],
  },
  {
    id: 'mantle_settles',
    title: 'The Mantle Settles',
    art: 'dusk',
    plate: 'mantle_settles',
    eras: ['dusk'],
    weight: 4,
    bind: (s) => {
      const hw = homeworld(s);
      return hw && hw.coreHeat > 0.25 && hw.colonyId ? { colonyId: hw.colonyId } : null;
    },
    text: () => 'Deep sensors registered a slow shudder: a whole layer of the mantle has crystallised. The geothermal taps are running cooler.',
    choices: [
      { label: 'Drill deeper', hint: 'Matter −20; core heat recovers a little.', tech: 'deep_mantle', run: (s) => { matter(s, -20); const hw = homeworld(s); if (hw) hw.coreHeat = Math.min(1, hw.coreHeat + 0.05); } },
      { label: 'Accept it', hint: 'Core heat −0.08.', run: (s) => { const hw = homeworld(s); if (hw) hw.coreHeat = Math.max(0, hw.coreHeat - 0.08); } },
    ],
  },
  {
    id: 'derelict_ark',
    title: 'A Derelict Ark',
    scope: 'everyone',
    art: 'ruins',
    plate: 'derelict_ark',
    eras: ['dusk', 'degenerate'],
    weight: 3,
    once: true,
    // found by one of our survey ships; bringing them home takes ships that can carry them, and
    // taking it apart foundries in orbit (31 Oct)
    bind: (s) => (fleets(s).some((f) => f.ships.some((x) => SHIP_BY_ID[x.cls]?.survey)) ? {} : null),
    text: () => 'A probe found an ark drifting between stars. It is older than our species and its engines are cold. Inside, in racks of failing cryo berths, something is still alive.',
    choices: [
      { label: 'Wake them and bring them home', hint: '+2 Kin at the capital. Resolve +3. They are strangers.', tech: 'fusion_drives', run: (s) => { const c = capital(s); if (c) c.pops.kin += 2; res(s, 3); stand(s, 'kin', -1); } },
      { label: 'Salvage the ship', hint: 'Matter +60. Resolve −2.', tech: 'orbital_industry', run: (s) => { matter(s, 60); res(s, -2); } },
      { label: 'Leave them sleeping', hint: 'Nothing changes.', run: () => {} },
    ],
  },
  {
    id: 'comet',
    title: 'A Wandering Comet',
    art: 'dusk',
    plate: 'comet',
    eras: ['dusk'],
    weight: 4,
    // (31 Oct, the player: "how does one harvest a comet without ships in-systems or an orbital
    // shipyard?", "with the comet the event should happen in player owned systems more often imo",
    // and "they should fall through no shipyard systems too but player in that case can only get
    // research benefits"): once we know Volatile Shepherding or Orbital Industry, at any star of
    // ours, the more of them the more often (before: only the home system, whatever we had). It can
    // be shepherded or mined only where our ships or a Shipyard's tugs can haul it; anywhere it can
    // be studied, closer where any ship of ours, a probe too, meets it.
    tech: ['comet_shepherding', 'orbital_industry'],
    bind: (s, rng) => {
      const at = cometSystems(s);
      return at.length ? { systemId: rng.pick(at).id, n: at.length } : null;
    },
    weigh: (_s, d) => 4 * Math.min(4, Number(d.n ?? 1)),
    text: (s, d) => {
      const sys = cometSys(s, d);
      const by = sys ? cometMeans(s, sys) : null;
      const meet =
        by === 'ships' ? ' Our ships there can meet it, and haul it.'
        : by === 'yard' ? ' The Shipyard there can send tugs to meet it.'
        : by === 'probe' ? ' Our probe there can meet it, but not haul it.'
        : ' We have nothing there to meet it with: we can watch it pass, and learn what we can.';
      return `A long-period comet is falling through ${sys?.name ?? 'the home system'}, full of ices from the old outer dark.${meet}`;
    },
    choices: [
      {
        label: 'Shepherd it onto our world there',
        hint: (s, d) => {
          const w = cometWorld(s, d);
          const what = w ? `Energy −20, vitality +5% on ${w.name}.` : 'Energy −20, vitality +5% on a living world of ours there: none there has life to keep.';
          return cometHaul(s, d) ? what : `${what} ${HAUL_NEEDS}`;
        },
        tech: 'comet_shepherding',
        ok: (s, d) => cometHaul(s, d) && !!cometWorld(s, d),
        run: (s, d) => {
          energy(s, -20);
          const w = cometWorld(s, d);
          if (w) w.vitality = Math.min(1, w.vitality + 0.05);
        },
      },
      { label: 'Mine it', hint: (s, d) => (cometHaul(s, d) ? 'Matter +40.' : `Matter +40. ${HAUL_NEEDS}`), tech: 'orbital_industry', ok: (s, d) => cometHaul(s, d), run: (s) => { matter(s, 40); } },
      {
        label: 'Study it',
        hint: (s, d) => {
          const sys = cometSys(s, d);
          return sys && cometMeans(s, sys) ? 'Insight +40: our ships meet it and sample its ices.' : 'Insight +20: watched from afar.';
        },
        run: (s, d) => {
          const sys = cometSys(s, d);
          insight(s, sys && cometMeans(s, sys) ? 40 : 20);
        },
      },
    ],
  },
  {
    id: 'prophet_of_stillness',
    title: 'The Prophet of Stillness',
    scope: 'everyone',
    art: 'dusk',
    plate: 'prophet_of_stillness',
    eras: ['dusk', 'degenerate'],
    weight: 3,
    once: true,
    // (sleep in the vaults is a thing one can preach once there is Cold Sleep, 31 Oct)
    tech: ['cold_sleep'],
    text: () => 'A preacher is drawing crowds: we should all go to sleep, forever, in the vaults, and stop spending the future on the present. Thousands have signed the petition.',
    choices: [
      { label: 'Let the idea spread', hint: 'Coldminds and Echoes standing +5, Kin −3. You can slow one step further than research allows (pace).', run: (s) => { stand(s, 'coldminds', 5); stand(s, 'echoes', 5); stand(s, 'kin', -3); s.civ.flags.stillness = 1; } },
      { label: 'Argue it out in the Commons', hint: 'Accord −8, Dissent −4.', run: (s) => { accord(s, -8); dis(s, -4); } },
      { label: 'Ban the petition', hint: 'Kin standing +5, Resolve +3: nobody is going to sleep forever. Dissent +8, Echoes and Coldminds standing −3.', run: (s) => { stand(s, 'kin', 5); res(s, 3); dis(s, 8); stand(s, 'echoes', -3); stand(s, 'coldminds', -3); } },
    ],
  },

  // ============================================================ minds and meaning
  {
    id: 'first_upload',
    title: 'The First Upload',
    scope: 'everyone',
    art: 'dusk',
    plate: 'first_upload',
    eras: ['dusk'],
    once: true,
    weight: 12,
    bind: (s) => (hasTech(s, 'upload') ? {} : null),
    text: () => 'A dying poet has asked to be the first. The clinic is ready. Half the Commons calls it a door; the other half calls it a grave with a voice.',
    choices: [
      { label: 'Let her go through', hint: '+1 Echo (it waits in the archive until there is substrate). Echoes standing +5, Kin −3.', run: (s) => { welcomeEchoes(s, 1); stand(s, 'echoes', 5); stand(s, 'kin', -3); } },
      { label: 'Make it a public ceremony', hint: '+1 Echo (it waits in the archive until there is substrate). Accord −5, Resolve +3.', run: (s) => { welcomeEchoes(s, 1); accord(s, -5); res(s, 3); } },
      { label: 'Refuse her', hint: 'Kin standing +3, Echoes −4.', run: (s) => { stand(s, 'kin', 3); stand(s, 'echoes', -4); } },
    ],
  },
  {
    id: 'echo_drift',
    title: 'Drift',
    scope: 'everyone',
    art: 'dusk',
    weight: 4,
    bind: (s) => (threadTotals(s).echoes >= 3 ? {} : null),
    text: () => 'An Echo, uploaded three generations ago, no longer recognises her grandchildren. She is kind to them, the way one is kind to strangers. Others report the same slow drift.',
    choices: [
      { label: 'Re-anchor them to their old memories', hint: 'Energy −15, Echoes standing +4.', run: (s) => { energy(s, -15); stand(s, 'echoes', 4); } },
      { label: 'Let them become who they are becoming', hint: 'Echoes +6, Kin −4.', run: (s) => { stand(s, 'echoes', 6); stand(s, 'kin', -4); } },
    ],
  },
  {
    id: 'anyone_in_there',
    title: 'Is Anyone In There?',
    art: 'dusk',
    weight: 3,
    once: true,
    bind: (s) => (threadTotals(s).lattice >= 3 ? {} : null),
    text: () => 'A Lattice unit asked a question in the maintenance logs: “What is the repair for?” No one programmed it to ask. Everyone is sure there is no one inside the Lattice. Almost everyone.',
    choices: [
      { label: 'Study it', hint: 'Insight +50.', run: (s) => { insight(s, 50); } },
      { label: 'Answer it honestly', hint: 'Resolve +2. Kin standing −2.', run: (s) => { res(s, 2); stand(s, 'kin', -2); s.civ.flags.lattice_asked = 1; } },
      { label: 'Wipe it and move on', hint: 'Kin standing +2.', run: (s) => { stand(s, 'kin', 2); } },
    ],
  },
  {
    id: 'chorus_invitation',
    title: 'An Invitation to Merge',
    scope: 'everyone',
    art: 'dusk',
    weight: 3,
    bind: (s) => (threadTotals(s).chorus >= 1 && threadTotals(s).echoes >= 2 ? {} : null),
    text: () => 'The Chorus has sent invitations to every Echo: come in, it is warm here, you will never be alone. Some Echoes want to go. Some are frightened by how kind the invitation is.',
    choices: [
      { label: 'Allow it', hint: '2 Echoes merge into 1 Chorus. Chorus +5, Echoes −3.', run: (s) => { const c = anyColonyWith(s, 'echoes'); if (c && c.pops.echoes >= 2) { c.pops.echoes -= 2; c.pops.chorus += 1; } stand(s, 'chorus', 5); stand(s, 'echoes', -3); } },
      { label: 'Only with consent, one by one', hint: 'Chorus +2, Echoes +2.', run: (s) => { stand(s, 'chorus', 2); stand(s, 'echoes', 2); } },
    ],
  },

  // ============================================================ the Hunger
  {
    id: 'rust_in_the_belt',
    title: 'Rust in the Belt',
    art: 'hunger',
    plate: 'rust_in_the_belt',
    once: true,
    text: (_s, d) =>
      'Surveyors found asteroids hollowed from the inside, and a haze of fine dark motes that moved away from their lights. It is a swarm: harvesters left running by a civilization that died before our sun was born. It does not seem to know it is alone. It only eats and grows, and it is drawn to warmth.' +
      (d.fleet ? (String(d.outcome ?? '').startsWith('It paid') ? ` ${d.outcome}` : ` Part of it came for ${d.fleet}. ${d.outcome ?? ''}`) : ''),
    choices: [
      { label: 'Study it', hint: 'Research toward Hunger Studies jumps ahead.', run: (s) => { s.civ.research.hunger_studies = (s.civ.research.hunger_studies ?? 0) + 50; } },
      { label: 'Arm the settlements', hint: 'Research toward Orbital Defence jumps ahead. Resolve −2.', run: (s) => { s.civ.research.orbital_defense = (s.civ.research.orbital_defense ?? 0) + 40; res(s, -2); } },
    ],
  },
  {
    id: 'last_flare',
    title: 'The Last Flare',
    art: 'flare',
    plate: 'last_flare',
    text: (s, d) => {
      const need = sheltersNeeded(s, String(d.systemId)).reduce((a, x) => a + x.n, 0);
      const day = Number(d.day1) > 1000 ? 'hot enough to soften rock' : Number(d.day1) > 373 ? 'far past boiling' : 'hotter than anything we have known';
      const night = Number(d.night1) > SCORCH_K
        ? ` and even the night side, ${d.night0} K until now, will reach about ${d.night1} K. The seas will boil away. Nowhere on the surface will be livable while it lasts.`
        : `. The night side, ${d.night0} K until now, will reach about ${d.night1} K: the only place on the surface anyone can bear.`;
      const heat =
        (d.world ? ` On ${d.world} that means about ${d.mean1} K on average instead of ${d.mean0} K: some ${d.day1} K under the fixed sun, ${day},${night}` : '') +
        (d.others ? ` Our other settlements there heat up too: ${d.others}.` : '');
      const refuge = need > 0
        ? ` Our only refuge is the night side: shelters cut into the rock and cooled by radiators, ${SHELTER_CAP} Kin to a shelter. We need ${need} (${need * SHELTER_MATTER} matter; we have ${Math.floor(s.civ.matter)}). Whoever the domes, cold berths and shelters cannot hold will not live through it.`
        : ' Our domes and shelters already hold everyone who lives there.';
      const seas =
        (d.warm ? ` The warmth reaches farther out too: ${d.warm} will melt into open ocean while it lasts, warm enough for Kin to live by the water without domes. A refuge, if we can get people there in time.` : '') +
        (d.hot ? ` ${d.hot} will melt into a hot, steaming sea: liquid, but too hot to live by.` : '');
      const pace = Number(d.clock)
        ? ` At our pace the next turn alone would span ${d.next}: the whole flare would come and go inside it. Or we could quicken to the flare's own clock and live through it, ${FLARE_TURNS} turns of the brightest light we will ever see again.`
        : ` At our pace it will burn for about ${d.turns} turns.`;
      return `${d.star} has left the main sequence. It is not swelling into a giant as bigger stars did: it is shrinking and heating up into a blue dwarf, about ${d.ratio ?? 'a hundred'} times brighter than it was, and it will stay that way for about ${d.span} before it collapses into a white dwarf.${heat}${refuge}${seas}${pace}`;
    },
    choices: [
      {
        label: 'Dig in on the night side and keep time with the flare',
        hint: `Emergency shelters now, as many as we can pay for. Then ${FLARE_TURNS} turns inside the flare: collectors there gather about three times the light, and we get those turns to build and prepare before the Last Light. The heat does the same harm either way; while it lasts, each settlement loses one Kin a turn that it cannot shelter.`,
        ok: (_s, d) => Number(d.clock) === 1,
        run: (s, d) => {
          const r = digShelters(s, String(d.systemId));
          keepTimeWithFlare(s, String(d.systemId));
          return shelterNote(r) + ` We keep time with the flare now: ${FLARE_TURNS} turns, each about a sixth of it.`;
        },
      },
      {
        label: 'Dig in on the night side and let it pass',
        hint: 'The same shelters, at our own pace. Late in the Dusk the flare is over within a turn: its heat strikes once, and there is next to nothing to harvest.',
        run: (s, d) => shelterNote(digShelters(s, String(d.systemId))),
      },
    ],
  },
  {
    id: 'first_contact',
    title: 'We Are Not Alone',
    art: 'survivor',
    plate: 'first_contact',
    text: (_s, d) =>
      `Our listeners have picked out a civilization: ${d.name}, at ${d.star}, ${d.dist} away. What we are hearing left them ${d.age} ago; whatever they are now, they were alive then, and facing the same end as us. The first thing we could make out: “${d.words}”`,
    choices: [
      { label: 'Tell everyone', hint: 'Resolve +4. Our people learn they are not the last.', run: (s) => res(s, 4) },
      { label: 'Keep it with the listeners for now', hint: 'Insight +30. Nobody panics, and nobody hopes too soon.', run: (s) => insight(s, 30) },
    ],
  },
  {
    id: 'hunger_mirror',
    title: 'What It Was For',
    art: 'hunger',
    once: true,
    weight: 4,
    bind: (s) => (hasTech(s, 'command_language') ? {} : null),
    text: () =>
      'The command language decodes into a single standing order, repeated in every swarm: PERSIST. Its makers wrote it the night their star went out. They meant themselves. The machines took it literally, and have been obeying for a trillion years.',
    choices: [
      { label: 'Hear the warning', hint: 'Resolve +3. Taint −5.', run: (s) => { res(s, 3); taint(s, -5); } },
      { label: 'Hear the promise', hint: 'Insight +80. Taint +5.', run: (s) => { insight(s, 80); taint(s, 5, 'heard the Hunger’s promise'); } },
    ],
  },

  // ============================================================ the Twilight Interregnum
  {
    // its opening (turn 3, in place of The Dynamo Falters): our star is one of the heavier, older red dwarfs
    id: 'old_sun',
    title: 'An Old Sun',
    art: 'dusk',
    eras: ['interregnum'],
    once: true,
    text: (s) => {
      const sys = s.systems[s.civ.homeSystemId];
      const p = sys?.primary;
      const left = p?.blueAt !== undefined && p.blueAt > s.years ? formatYears(Number((p.blueAt - s.years).toPrecision(2))) : 'very little time';
      return `The astronomers have finished their measure of ${sys?.name ?? 'our star'}. It is a red dwarf of ${(p?.mass ?? 0.22).toFixed(2)} Suns, heavier than most, and old: it was born when the galaxy was young, and has burned for nearly a trillion years. In about ${left} the hydrogen in its core will run out. It will flare blue, hotter and brighter than it has ever been, scorch its worlds for a few billion years, and collapse into a white dwarf. That is longer than our Record, longer than anything we have ever planned for. It is not forever.`;
    },
    choices: [
      { label: 'Begin the long preparation', hint: 'Research toward Controlled Fusion jumps ahead: power that needs no sun. Resolve +2.', run: (s) => { s.civ.research.fusion = (s.civ.research.fusion ?? 0) + 30; if (!s.civ.researching) s.civ.researching = 'fusion'; res(s, 2); } },
      { label: 'Measure the other stars', hint: 'Insight +30. Our forecasts will name each red dwarf of our reach as its end draws near.', run: (s) => { insight(s, 30); } },
      { label: 'Leave it to the far future', hint: 'Resolve +4, Dissent +2.', run: (s) => { res(s, 4); dis(s, 2); } },
    ],
  },
  {
    // turn 7, in place of Counting the Dark
    id: 'star_census',
    title: 'Counting the Stars',
    art: 'dusk',
    eras: ['interregnum'],
    once: true,
    text: () =>
      'The observatory published its census. Nearly every star in our sky is a red dwarf, and most are almost as old as the galaxy. Between them hang dark knots of gas where new stars are still forming, fewer with every age; here and there burns a young star, orange or yellow, far brighter than ours and far shorter-lived. Beyond the galaxy there is nothing at all: no other galaxy, not even the faint afterglow of the beginning. For the first time the whole sky is being counted as something that changes.',
    choices: [
      { label: 'Publish it plainly', hint: 'Insight +40, Resolve −1.', run: (s) => { insight(s, 40); res(s, -1); } },
      { label: 'Publish it with wonder', hint: 'Resolve +3, Dissent −2.', run: (s) => { res(s, 3); dis(s, -2); } },
    ],
  },
  {
    id: 'young_star_lit',
    title: 'A Young Star',
    art: 'dusk',
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      const p = sys?.primary;
      const cls = p?.kind === 'young_star' ? p.cls ?? 'G' : 'G';
      const what =
        cls === 'B'
          ? 'a blue giant, ten or twenty times the Sun’s mass and thousands of times its light. It will burn through its fuel in a few tens of millions of years and die as a supernova.'
          : cls === 'A' || cls === 'F'
            ? 'a white star, heavier than the Sun and many times brighter, rare this late: almost all the gas left makes only small, dim stars.'
            : `a${cls === 'K' ? 'n orange' : ' yellow'} dwarf, ${cls === 'K' ? 'smaller than the Sun but far brighter than any red dwarf' : 'a star like the Sun'}.`;
      return `A knot of gas in ${sys?.name ?? 'a nebula'} collapsed, and a young star has lit there: ${what}${newStarTiming(s, d)} ${newStarClose(s, d)}`;
    },
    choices: [
      {
        label: 'Keep time with it',
        hint: (s, d) => (starClockTerms(s, s.systems[String(d.systemId)]).possible ? `Its system is charted, and our turns follow the star. ${keepTimeHint(s, d)}` : keepTimeHint(s, d)),
        ok: (s, d) => starClockOffer(s, s.systems[String(d.systemId)]),
        run: (s, d) => {
          s.civ.known[String(d.systemId)] = 2;
          return keepTimeNote(s, d);
        },
      },
      { label: 'Study it', hint: `Insight +${STAR_INSIGHT}: a star caught as it forms. Resolve +${STAR_RESOLVE}: a new light. ${STAR_WORLDS}`, run: (s, d) => studyStar(s, d) },
    ],
  },
  {
    id: 'blue_giant_dies',
    title: 'A Supernova',
    art: 'degenerate',
    plate: 'supernova',
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      const left = sys?.primary.kind === 'black_hole' ? 'a black hole' : 'a neutron star, spinning hundreds of times a second';
      const hurt = Number(d.hurt ?? 0);
      return `The blue giant at ${sys?.name ?? 'a distant star'} has run out of fuel. Its core collapsed in less than a second and the star tore itself apart: for a few weeks it outshone everything else in the galaxy. It has left ${left}.${hurt > 0 ? ` Its radiation reached ${hurt === 1 ? 'one of our living worlds' : `${hurt} of our living worlds`}, and stripped some of their air: Flash Shelters would have kept them.` : ''} Its light lit up shapes in the dark our instruments had never seen.`;
    },
    choices: [{ label: 'Chart everything it showed us', hint: 'Insight +80; nearby systems revealed.', run: (s, d) => { insight(s, 80); const c = s.systems[String(d.systemId)]; if (c) for (const o of Object.values(s.systems)) if (Math.hypot(o.phys.x - c.phys.x, o.phys.y - c.phys.y, o.phys.z - c.phys.z) < 20000) s.civ.known[o.id] = Math.max(s.civ.known[o.id] ?? 0, 1) as 1 | 2; } }],
  },
  {
    id: 'nebula_chemistry',
    title: 'Cold Chemistry',
    art: 'dusk',
    eras: ['interregnum'],
    once: true,
    weight: 3,
    bind: (s, rng) => {
      // (a nebula gathered into a cloud: thin gas is too sparse for its chemistry to be read)
      const near = Object.values(s.systems).filter((x) => x.primary.kind === 'nebula' && !thinGas(x.primary) && (s.civ.known[x.id] ?? 0) >= 1);
      return near.length ? { systemId: rng.pick(near).id } : null;
    },
    text: (s, d) =>
      `The spectrographs turned on the nebula ${s.systems[String(d.systemId)]?.name} found it rich: water ice on its dust, methanol, formaldehyde, the simplest sugars. The chemistry every living world begins with is still being made out there, in the cold between the stars, a trillion years on.`,
    choices: [
      { label: 'Study it', hint: 'Insight +50.', run: (s) => { insight(s, 50); } },
      { label: 'Tell everyone', hint: 'Resolve +3, Kin standing +2.', run: (s) => { res(s, 3); stand(s, 'kin', 2); } },
    ],
  },

  // ============================================================ Degenerate Age
  {
    id: 'new_star',
    title: 'A New Star',
    art: 'degenerate',
    plate: 'new_star',
    text: (s, d) =>
      `Two brown dwarfs in ${s.systems[String(d.systemId)]?.name} collided and merged, and the merged body is heavy enough to burn hydrogen. A small red star has lit where there was none.${newStarTiming(s, d)} ${newStarClose(s, d)}`,
    choices: [
      {
        label: 'Race for it, and keep time with it',
        hint: (s, d) => (starClockTerms(s, s.systems[String(d.systemId)]).possible ? `Its system is charted, and our turns follow the star. ${keepTimeHint(s, d)}` : keepTimeHint(s, d)),
        ok: (s, d) => starClockOffer(s, s.systems[String(d.systemId)]),
        run: (s, d) => {
          s.civ.known[String(d.systemId)] = 2;
          return keepTimeNote(s, d);
        },
      },
      { label: 'Study it', hint: `Insight +${STAR_INSIGHT}: a merger seen as it happens, a fresh star in a dead galaxy. Resolve +${STAR_RESOLVE}: a new light, however brief. ${STAR_WORLDS}`, run: (s, d) => studyStar(s, d) },
      {
        label: 'Tell the others',
        hint: 'Every survivor you know recovers a little. Their trust grows.',
        run: (s, d) => {
          for (const sv of Object.values(s.survivors)) {
            if (!sv.alive || !sv.contact) continue;
            if (s.civs[sv.id]) send(s, sv.id, { resolve: 3 });
            else sv.health = Math.min(1, sv.health + 0.08);
            feel(s, sv, 8, `you told us of the new star at ${s.systems[String(d.systemId)]?.name ?? 'a dead star'}`);
          }
        },
      },
    ],
  },
  {
    id: 'white_fire',
    title: 'White Fire',
    art: 'degenerate',
    plate: 'white_fire',
    text: (s, d) =>
      `Two white dwarfs in ${s.systems[String(d.systemId)]?.name} spiralled together and merged. The remnant is burning helium: a small, blue-white, furious star.${boilNote(s, d)}${newStarTiming(s, d)} To slow minds it is a flash. To fast ones it is a feast.${starClockOffer(s, s.systems[String(d.systemId)]) ? ' How fast will we choose to live while it lasts?' : ''}`,
    choices: [
      {
        label: 'Keep time with it',
        hint: (s, d) => (starClockTerms(s, s.systems[String(d.systemId)]).possible ? `Its system is charted, and our turns follow the star. ${keepTimeHint(s, d)}` : keepTimeHint(s, d)),
        ok: (s, d) => starClockOffer(s, s.systems[String(d.systemId)]),
        run: (s, d) => {
          s.civ.known[String(d.systemId)] = 2;
          return keepTimeNote(s, d);
        },
      },
      { label: 'Watch the flash', hint: `Insight +${STAR_INSIGHT}: the physics of a merger, seen as it happens. Resolve +${STAR_RESOLVE}. ${STAR_WORLDS} Our pace stays our own; what cannot be stored is lost.`, run: (s, d) => studyStar(s, d) },
    ],
  },
  {
    id: 'helium_giant',
    title: 'A Helium Giant',
    art: 'degenerate',
    plate: 'white_fire',
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      return `The merger star at ${sys?.name} has burned through the helium in its core and swollen into a giant: some 25 times the Sun’s size and a thousand times as bright, for about 120,000 years.${boilNote(s, d)}${newStarTiming(s, d)}${starClockOffer(s, sys) ? ' Will we live in its light while it lasts?' : ''}`;
    },
    choices: [
      {
        label: 'Keep time with it',
        hint: (s, d) => (starClockTerms(s, s.systems[String(d.systemId)]).possible ? `Its system is charted, and our turns follow the star. ${keepTimeHint(s, d)}` : keepTimeHint(s, d)),
        ok: (s, d) => starClockOffer(s, s.systems[String(d.systemId)]),
        run: (s, d) => {
          s.civ.known[String(d.systemId)] = 2;
          return keepTimeNote(s, d);
        },
      },
      { label: 'Watch it swell', hint: `Insight +${STAR_INSIGHT}: the last stage of a merger star, seen as it happens. Resolve +${STAR_RESOLVE}. ${STAR_WORLDS} Our pace stays our own; what cannot be stored is lost.`, run: (s, d) => studyStar(s, d) },
    ],
  },
  {
    // the Last Star, lit as its turn ends like every new star (minds.ts): the Unlit's own message
    // about it is theirs, word for word; this is the star itself, and the clock it offers, free
    id: 'last_star',
    title: 'Light in the Halo',
    art: 'degenerate',
    plate: 'last_star',
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      // where protons decay it can light as the Great Decay comes, and go with the rest of matter
      if (sys?.primary.kind === 'void') return 'In the halo the Last Star lit, the dark matter in its heart annihilating into light: a new light in a dead galaxy, and the last new star there will ever be. As the turn ended the Great Decay took it with the rest of matter, almost as it came.';
      return `In the halo the Last Star burns, the dark matter in its heart annihilating into light: a new light in a dead galaxy, and the last new star there will ever be.${newStarTiming(s, d)}${starClockOffer(s, sys) ? ' Will we live in its light while it lasts?' : ''}`;
    },
    choices: [
      {
        label: 'Keep time with it',
        hint: (s, d) => (starClockTerms(s, s.systems[String(d.systemId)]).possible ? `Our turns follow the star. ${keepTimeHint(s, d)}` : keepTimeHint(s, d)),
        ok: (s, d) => starClockOffer(s, s.systems[String(d.systemId)]),
        run: (s, d) => keepTimeNote(s, d),
      },
      { label: 'Watch it burn', hint: `Insight +${STAR_INSIGHT}: a star made of what we could never see. Resolve +${STAR_RESOLVE}: a new light, the last. Our pace stays our own; what cannot be stored is lost.`, run: (s, d) => studyStar(s, d) },
    ],
  },
  {
    id: 'supernova',
    title: 'Supernova',
    art: 'degenerate',
    plate: 'supernova',
    text: (s, d) =>
      `The merged remnant in ${s.systems[String(d.systemId)]?.name} was too heavy to live. It detonated as a thermonuclear supernova, for a few weeks outshining everything left in the Coalescence. Its light lit up shapes in the dark our instruments had never seen.`,
    choices: [{ label: 'Chart everything it showed us', hint: 'Insight +80; nearby systems revealed.', run: (s, d) => { insight(s, 80); const c = s.systems[String(d.systemId)]; if (c) for (const o of Object.values(s.systems)) if (Math.hypot(o.phys.x - c.phys.x, o.phys.y - c.phys.y, o.phys.z - c.phys.z) < 20000) s.civ.known[o.id] = Math.max(s.civ.known[o.id] ?? 0, 1) as 1 | 2; } }],
  },
  {
    id: 'cast_out',
    title: 'Cast Out',
    art: 'degenerate',
    plate: 'cast_out',
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      const ember = sys && sys.primary.kind === 'white_dwarf' && sys.primary.halo;
      return `${sys?.name} has been flung out of the Coalescence by the slow chaos of a galaxy that is coming apart. Our settlement there is drifting into the void, getting farther from everyone forever.${ember ? ' The dark matter that kept its star warm stays behind: as it climbs away, its ember will dim and go out.' : ''}`;
    },
    choices: [
      { label: 'Send them everything they need', hint: 'Energy −30, Matter −30. Resolve +3.', run: (s) => { energy(s, -30); matter(s, -30); res(s, 3); } },
      { label: 'They are on their own now', hint: 'Resolve −4.', run: (s) => { res(s, -4); } },
    ],
  },
  {
    id: 'unmoored',
    title: 'Unmoored',
    art: 'degenerate',
    plate: 'unmoored',
    text: (s, d) => `A passing star came close enough to ${s.systems[String(d.systemId)]?.name} to tear ${bodyById(s, d)?.name} out of its orbit. It is a rogue world now, falling away into the dark with our people on it.`,
    choices: [
      { label: 'Evacuate what we can', hint: 'Energy −20. Half its people move to the capital.', run: (s, d) => { energy(s, -20); const b = bodyById(s, d); const c = b?.colonyId ? s.colonies[b.colonyId] : undefined; const cap = capital(s); if (c && cap && c.id !== cap.id) { for (const t of ['kin', 'echoes', 'chorus', 'lattice', 'coldminds'] as ThreadId[]) { const n = Math.floor(c.pops[t] / 2); c.pops[t] -= n; if (t === 'echoes') welcomeEchoes(s, n); else cap.pops[t] += n; } } } },
      { label: 'They will live on their Hearth', hint: 'Resolve −2.', run: (s) => { res(s, -2); } },
    ],
  },
  {
    id: 'world_falls',
    title: 'A World Falls',
    art: 'degenerate',
    plate: 'world_falls',
    text: (s, d) => {
      const b = bodyById(s, d);
      const hw = b?.traits.includes('homeworld');
      // in a game begun since 20 Oct the world has come apart into a ring of rubble (physics.ts: breakUp)
      const rubble = !!b?.traits.includes('rubble');
      const models = hasTech(s, 'accretion_modelling')
        ? b?.feeding?.model === 'rekindle'
          ? `Our models are confident: ${rubble ? 'the rubble will crowd in fast' : 'it will break up quickly'} and the dead star will rekindle, briefly and brilliantly.`
          : `Our models are confident: it will be ${rubble ? 'ground down' : 'peeled away'} slowly, a stream feeding the dead star for trillions of years.`
        : rubble
          ? 'Our astronomers disagree. Some models say the rubble will be ground down slowly, over trillions of years. Others say it will crowd in fast and the dead star will blaze again, briefly.'
          : 'Our astronomers disagree. Some models say the planet will be peeled away slowly over trillions of years. Others say it will break up fast and the dead star will blaze again, briefly.';
      const torn = rubble ? ' Its tides have torn the world apart into a ring of rubble at the limit, its core laid open.' : '';
      // a brown dwarf's world (in a game where they fall in: physics.ts, fallsInAt)
      if (b && s.systems[b.systemId]?.primary.kind === 'brown_dwarf')
        return rubble
          ? `${b.name} has spiralled in to the brown dwarf it circles. Its tides have torn the world apart into a ring of rubble, its core laid open, and the rubble rains onto the dwarf: a faint warmth, a hundredth of what a white dwarf would make of it, for trillions of years.`
          : `${b.name} has spiralled in to the brown dwarf it circles. Its tides are tearing the world apart, and the rubble rains onto the dwarf: a faint warmth, a hundredth of what a white dwarf would make of it, for trillions of years.`;
      return hw
        ? `Gravitational waves have finally drained the orbit of ${b?.name}, the world we were born on. It has reached its dead sun’s tidal limit.${torn} ${models} Either way, our birthworld is becoming the fuel that keeps its own dead sun faintly warm.`
        : `${b?.name} has spiralled in to the tidal limit of its dead star.${torn} ${models}`;
    },
    choices: [
      { label: 'Evacuate the world and harvest the stream', hint: 'Its people move to the capital. Disk Skimmers can harvest the dead star.', run: (s, d) => { const b = bodyById(s, d); const c = b?.colonyId ? s.colonies[b.colonyId] : undefined; const cap = capital(s); if (b?.feeding) b.feeding.revealed = true; if (c && cap && c.id !== cap.id) { for (const t of ['kin', 'echoes', 'chorus', 'lattice', 'coldminds'] as ThreadId[]) { const n = c.pops[t]; c.pops[t] = 0; if (t === 'echoes') welcomeEchoes(s, n); else cap.pops[t] += n; } cap.cryo += c.cryo; c.cryo = 0; } } },
      { label: 'Stay and mine our own world as it falls', hint: (s, d) => (bodyById(s, d)?.traits.includes('rubble') ? 'Matter +80. Resolve −3. The rubble is richer than the world was, and thins as it falls in; when the last of it goes, three in four of those still there get off to the Deep.' : 'Matter +80. Resolve −3.'), run: (s, d) => { matter(s, 80); res(s, -3); const b = bodyById(s, d); if (b?.feeding) b.feeding.revealed = true; } },
      // the Hunger's way (the player, 19 Oct: "should be darker… Let them be consumed or somehow
      // utilized"), only for a civilization gone over to it, and only in a game where the world
      // breaks up: its people are not taken off but taken apart, with it
      {
        label: 'Take them apart',
        hint: (s, d) => {
          const t = takenApart(s, d);
          return `Its ${t.people} people are not taken off: we take them apart with the rubble. Matter +${5 * t.people}.${t.lattice ? ` Lattice +${t.lattice} at the capital.` : ''} Taint +8. Resolve −6. Kin standing −10.`;
        },
        shown: (s, d) => !!bodyById(s, d)?.traits.includes('rubble') && s.civ.taint >= CORRUPT_AT && takenApart(s, d).people > 0,
        run: (s, d) => {
          const b = bodyById(s, d);
          const c = b?.colonyId ? s.colonies[b.colonyId] : undefined;
          const cap = capital(s);
          const t = takenApart(s, d);
          if (!b || !c || !cap) return;
          matter(s, 5 * t.people);
          cap.pops.lattice += t.lattice;
          res(s, -6);
          stand(s, 'kin', -10);
          taint(s, 8, 'took apart the people of a falling world', b.systemId);
          destroyColony(s, c, 'its people were taken apart with their world');
          return `What was left of ${c.name} is matter now, and some of it thinks again, as Lattice at ${cap.name}. No one speaks of it at the capital, and everyone knows.`;
        },
      },
    ],
  },
  {
    id: 'embers_dim',
    title: 'The Embers Dim',
    art: 'degenerate',
    plate: 'embers_dim',
    eras: ['degenerate'],
    once: true,
    weight: 20,
    // news only while the halo thins: from η 22.3 until the embers go out at 25, both by the
    // halo's own clock (which Halo Siphons run ahead). Until 12 Oct it could come up to η 39, and
    // told a game at η 35.9 that the halo, spent since η 25, was "running thin"
    bind: (s) => {
      const h = haloEta(s);
      return h > 22.3 && h < 25 ? {} : null;
    },
    text: () => 'The dark-matter halo is running thin. The white dwarfs it kept warm are cooling, one after another, toward the cold of true black dwarfs, a small fraction of a degree above nothing. Whatever we are going to live on next, we need to find it now.',
    choices: [{ label: 'Understood', hint: (s) => (haloMoved(s) ? `Ember yields keep falling until about η ${embersOutEta(s).toFixed(1)}, sooner ${siphonsRunning(s) ? 'while our Halo Siphons run' : 'for what our Halo Siphons drew'}.` : 'Ember yields keep falling until η 25.'), run: (s) => { res(s, -2); } }],
  },
  {
    id: 'proton_answer',
    title: 'The Proton Question',
    art: 'degenerate',
    plate: 'proton_detector',
    once: true,
    text: (s) =>
      fateOf(s) === 'decay'
        ? 'The detector finally registered it: a single proton, decaying into a positron and a flash. Then another. Ordinary matter is not forever. Somewhere around 10³⁸ years from the beginning, every planet, every dead star and every body will have evaporated into light and leptons. Whatever we are then, we cannot be made of this.'
        : fateOf(s) === 'curvature'
          ? 'Ten thousand detector-lifetimes, and not a single decay: the protons are stable. But the theory the detectors were built to test, finished at last, says matter is not for ever even so. Space, curved tight around anything dense, turns a little of its mass into particles. A neutron star has some 10⁶⁸ years before it bursts, a white dwarf 10⁸⁰ or so, a world 10⁸⁹. Matter will outlast the stellar black holes, though not the Heart. (The theory is new and unconfirmed; the neutron stars will show it, near η 30.)'
          : 'Ten thousand detector-lifetimes, and not a single decay. The protons are stable. Matter will outlast the black holes, cold and dark, slowly tunnelling into iron. Flesh, in principle, can last.',
    choices: [
      { label: 'Tell everyone the truth', hint: 'Resolve ±5 depending on the answer.', run: (s) => { res(s, fateOf(s) === 'decay' ? -5 : fateOf(s) === 'curvature' ? -2 : 5); } },
      { label: 'Tell the councils only', hint: 'Dissent +3.', run: (s) => { dis(s, 3); } },
    ],
  },
  {
    id: 'vacuum_answer',
    title: 'The Vacuum Question',
    art: 'blackhole',
    once: true,
    text: (s) =>
      vacuumOf(s) === 'higgs'
        ? 'The masses, measured to the last digit, leave no doubt: the Higgs field has a lower state than ours, far beyond any energy we can reach. Our vacuum is metastable. Somewhere, at a time no one can know, a bubble of the true vacuum will form, and it will come at nearly the speed of light, with no warning and no defence. Only bubbles inside our horizon can ever reach us, so the wait is long: most likely about 10⁶¹³ years, between 10²²⁹ and 10⁵⁵⁰¹ to nineteen chances in twenty. That is early in the Dark Era. Whatever we mean to finish, we must finish before it. Some of us have stopped asking how to hold the wall back, and begun to ask what it might carry.'
        : vacuumOf(s) === 'landscape'
          ? 'The Higgs field holds, but the theory beneath it does not: our vacuum, dark energy and all, is one of a vast number, and not the lowest. One day space will tunnel down to its final state, a sink that nothing comes back from: flat space where hidden dimensions open up, or a space of negative energy that collapses. It must come before the Recurrence: not before about 10^(10³⁴) years, and at the latest about 10^(10¹²²), near the very end of the Dark Era. There is no defence. Whatever we mean to finish, we must finish before it. Some of us have stopped asking how to hold it back, and begun to ask what it might carry.'
          : 'The top quark, the Higgs boson and everything above them, measured to the last digit, and every search beyond them empty: our vacuum is the lowest there is. No bubble will ever come, and there is no deeper state for space to fall to. Whatever ends us, it will not be the floor of the world giving way.',
    choices: [
      { label: 'Tell everyone the truth', hint: 'Resolve ±5 depending on the answer.', run: (s) => { res(s, vacuumOf(s) === 'higgs' ? -5 : vacuumOf(s) === 'landscape' ? -3 : 5); } },
      { label: 'Tell the councils only', hint: 'Dissent +3.', run: (s) => { dis(s, 3); } },
    ],
  },
  {
    id: 'decay_shown',
    title: 'Not for Ever',
    art: 'degenerate',
    plate: 'neutron_warm',
    once: true,
    text: () =>
      'The neutron stars should be a few billionths of a degree above nothing by now, and still falling. They are at one and a half degrees, and holding; every dead dwarf at a twentieth of one. The warmth is their own protons dying. Ordinary matter is not for ever: by about 10³⁹ years every planet, every dead star and every body will have dissolved into light and leptons. Whatever we are then, we cannot be made of this.',
    choices: [
      { label: 'Tell everyone the truth', hint: 'Resolve −5.', run: (s) => { res(s, -5); } },
      { label: 'Tell the councils only', hint: 'Dissent +3.', run: (s) => { dis(s, 3); } },
    ],
  },
  {
    id: 'curvature_shown',
    title: 'The Stars That Would Not Cool',
    art: 'degenerate',
    plate: 'neutron_warm',
    once: true,
    text: () =>
      'The neutron stars should be a few billionths of a degree above nothing by now, and still falling. They are at thirty billionths, and holding. The warmth is not theirs: space itself, curved tight around them, is turning their mass into particles, a little at a time. The protons are stable, and still matter is not for ever. The neutron stars will burst near η 68, the dwarfs fade by η 85, and every world will be gone by η 90. Matter will outlast the stellar black holes, though not the Heart.',
    choices: [
      { label: 'Tell everyone the truth', hint: 'Resolve −2.', run: (s) => { res(s, -2); } },
      { label: 'Tell the councils only', hint: 'Dissent +3.', run: (s) => { dis(s, 3); } },
    ],
  },

  {
    id: 'long_flow',
    title: 'The Long Flow',
    art: 'blackhole',
    plate: 'long_flow',
    once: true,
    text: (_s, d) =>
      `Ten to the sixty-five years. At the absolute zero an atom still slips out of its place now and then, tunnelling through what holds it: in iron, about once in that long. From now on every solid flows, like a liquid too slow for anyone to see. Whatever no one is awake to mend runs into smooth lumps${Number(d.ruins) > 0 ? `: the ${Number(d.ruins) === 1 ? 'ruin' : `${d.ruins} ruins`} we found and never dug among them` : ''}. Every world, and every stone in the belts, is slumping into a sphere. It was always happening, far too slowly to notice; our turns have grown long enough to see it. Kin, the Lattice and any mind that thinks faster than the flow keep a settlement whole. Minds that think more slowly must keep watchers awake between their thoughts, and a place where no one is awake at all will flow away.`,
    choices: [
      { label: 'Set the watches', hint: 'Resolve +2.', run: (s) => { res(s, 2); } },
      { label: 'Study the flowing iron', hint: 'Insight +60.', run: (s) => { insight(s, 60); } },
    ],
  },

  // ============================================================ Black Hole Age
  {
    id: 'positronium_forms',
    title: 'The Widest Atoms',
    art: 'blackhole',
    once: true,
    // queued as the calendar passes η 85 (turn.ts), where protons decayed or space unmade matter;
    // until 12 Oct the milestone was on the chronometer and nothing came of it
    text: (s) =>
      `The electrons and positrons that ${fateOf(s) === 'curvature' ? 'space has made out of the dead stars’ matter' : 'the dying protons left behind'} are spread thinner than anything has ever been, and still, since about 10⁸⁵ years, here and there one electron and one positron have found each other. Each pair is an atom of positronium, bound across a gulf wider than the whole universe anyone could once see, going once around in far longer than the stars lasted. They will be the last atoms there are, and the widest: they fall slowly together and, near η 141, end in a flash of light. Until then minds could be woven through them, the slowest and cheapest thinking there will ever be, and nets strung through them could catch the faint light of their falling (Positronium Weaving).`,
    choices: [
      { label: 'Study them', hint: 'Insight +40.', run: (s) => { insight(s, 40); } },
      { label: 'Let them be', hint: 'Resolve +1.', run: (s) => { res(s, 1); } },
    ],
  },
  {
    id: 'positronium_ends',
    title: 'The Widest Atoms End',
    art: 'dark',
    once: true,
    // queued the turn before they decay (turn.ts), for whoever has woven anything through them or strung nets
    text: (s) => {
      const woven = colonies(s).filter((c) => formOf(c) === 'positronium');
      return `The positronium atoms have fallen nearly all the way together. Before the next turn is out they will annihilate, each in a last flash of light, and after them only scattered electrons and positrons are left, meeting less and less often, for ever.${woven.length ? ` ${woven.length === 1 ? `${woven[0].name} is` : `${woven.map((c) => c.name).join(', ')} are`} still woven through them: whoever is still there when they end, ends with them.` : ' Our nets will catch the last of it, and then less and less of the annihilation that never quite stops.'}`;
    },
    choices: [
      {
        label: 'Leave the weave, all of it',
        hint: (s) => `Every settlement of ours in the weave comes back out, leptonic: ${Math.min(Math.floor(s.civ.energy), colonies(s).filter((c) => formOf(c) === 'positronium').reduce((a, c) => a + leaveWeaveCost(s, c), 0))} energy.`,
        ok: (s) => colonies(s).some((c) => formOf(c) === 'positronium'),
        run: (s) => {
          for (const c of colonies(s).filter((x) => formOf(x) === 'positronium')) leaveWeave(s, c.id);
        },
      },
      {
        label: 'Watch them end',
        hint: (s) => `${colonies(s).some((c) => formOf(c) === 'positronium') ? 'Whoever is still woven through them ends with them. ' : ''}Insight +20.`,
        run: (s) => {
          insight(s, 20);
        },
      },
    ],
  },
  {
    id: 'black_dwarf_supernova',
    title: 'The Last Flashes',
    art: 'dark',
    once: true,
    // the first heavy black dwarf to explode (deeptime.ts; Caplan 2020), matter stable: the rest are lines in the Record
    text: (s, d) =>
      `For longer than anything else has lasted, the nuclei inside the black dwarf at ${s.systems[String(d.systemId)]?.name ?? 'a dead star'} have been tunnelling into one another, crushed together, fusing a few at a time, until its core was iron. Iron has fewer electrons for its weight than the carbon and oxygen it was made from, and it is the electrons that hold a dead star up: this one, one of the few born heavy, could stand no longer. It has collapsed and exploded, a supernova in a universe that had forgotten what light was, and its worlds went with it. The heaviest dead stars go first; the lightest that can, at 1.16 times the Sun, will hold out for some 10³²⁰⁰⁰ years. Burst Catchers bank their flashes.`,
    choices: [
      { label: 'Study the flash', hint: 'Insight +60.', run: (s) => { insight(s, 60); } },
      { label: 'Mark it in the Record', hint: 'Resolve +2.', run: (s) => { res(s, 2); } },
    ],
  },
  {
    id: 'iron_stars',
    title: 'Iron Stars',
    art: 'dark',
    once: true,
    // as the calendar passes 10^1500 years, matter stable (deeptime.ts; Dyson 1979)
    text: () =>
      'By tunnelling, a few nuclei at a time, everything lighter than iron has fused up to it, and everything heavier has split or decayed down to it. Every dead star and every world is iron-56 now, where every nuclear road ends, and nothing is left in any of it to fuse or burn: Fusion Plants and the Hearths’ fuel give nothing more. The matter is still here, cold and dark and perfectly still. It will not be here for ever: from 10^(10²⁶) years it begins to tunnel into black holes.',
    choices: [
      { label: 'Study the iron', hint: 'Insight +30.', run: (s) => { insight(s, 30); } },
      { label: 'Let it be', hint: 'Resolve +1.', run: (s) => { res(s, 1); } },
    ],
  },
  {
    id: 'tunnelling_collapse',
    title: 'The Matter Goes',
    art: 'dark',
    once: true,
    // the first system to tunnel into black holes, matter stable (deeptime.ts; Dyson 1979)
    text: (s, d) =>
      `The iron at ${s.systems[String(d.systemId)]?.name ?? 'a dead star'} is gone. Given long enough, any lump of matter can tunnel all at once into a black hole (if holes that small can exist, and a whole star can, in any case), and such a hole evaporates almost as soon as it forms, in a flash. Somewhere between 10^(10²⁶) and 10^(10⁷⁶) years this happens to everything: no one can say which system goes when, only that none will be left. Whatever is still made of matter goes with it; what made the Passage stays, in the dark where the system was, and so do minds on decay-proof substrate, without the Kin and what has no leptonic form. Burst Catchers bank the flashes.`,
    choices: [
      { label: 'Watch them go', hint: 'Insight +40.', run: (s) => { insight(s, 40); } },
      { label: 'Hold to what is left', hint: 'Resolve +3.', run: (s) => { res(s, 3); } },
    ],
  },
  {
    id: 'final_burst',
    title: 'The Last Burst',
    art: 'blackhole',
    plate: 'final_burst',
    text: (s, d) =>
      `The black hole at ${s.systems[String(d.systemId)]?.name} has finished evaporating. In its last second it gave back, as a burst of gamma rays and particles, what was left of everything it ever swallowed. As it shrank, its hold on what circled it faded to nothing: our settlements there drift on, everything we built with them, with no hole left to draw on.${colonies(s).some((c) => c.systemId === String(d.systemId) && (c.structures.horizon_vault ?? 0) > 0) ? ' The charge our Horizon Vaults kept in its spin went with it.' : ''}`,
    choices: [{ label: 'Record it', hint: 'Its light is gone; what we built there stays.', run: () => {} }],
  },
  {
    id: 'horizon_whispers',
    title: 'Whispers at the Horizon',
    art: 'blackhole',
    plate: 'horizon_whispers',
    eras: ['blackhole'],
    weight: 3,
    once: true,
    // (heard only where we tend a Hawking Collector, 31 Oct)
    bind: (s) => (colonies(s).some((c) => (c.structures.hawking_collector ?? 0) > 0) ? {} : null),
    text: () => 'Coldminds tending a Hawking collector report a structure in the noise, too regular to be random and too faint to be sure of. Some say it is information coming back out of the hole. Some say it is our own loneliness looking for a face.',
    choices: [
      { label: 'Listen longer', hint: 'Insight +120, Energy −20.', run: (s) => { insight(s, 120); energy(s, -20); } },
      { label: 'Let it be noise', hint: 'Resolve +2.', run: (s) => { res(s, 2); } },
    ],
  },

  // ============================================================ Dark Era
  {
    id: 'forgetting',
    title: 'Forgetting',
    scope: 'everyone',
    art: 'dark',
    eras: ['dark'],
    weight: 8,
    bind: (s) => (s.civ.continuity < 45 ? {} : null),
    text: () => 'Error correction cannot keep up. Across the vaults, small things are going: names, faces, the colour of the old sun. Someone proposes pruning everything non-essential so the essential can be kept perfectly.',
    choices: [
      { label: 'Prune', hint: 'Continuity +12. Resolve −6.', run: (s) => { s.civ.continuity = Math.min(100, s.civ.continuity + 12); res(s, -6); } },
      // (no slower than our research allows: until 20 Oct it could pass it, lighting no pace)
      { label: 'Sleep deeper', hint: 'Continuity +5. Pace slows, as far as research allows.', run: (s) => { s.civ.continuity = Math.min(100, s.civ.continuity + 5); s.civ.pace = Math.max(computeMods(s).paceMin, s.civ.pace - 1); } },
      { label: 'Keep everything, imperfectly', hint: 'Resolve +3.', run: (s) => { res(s, 3); } },
    ],
  },
  {
    id: 'positronium',
    title: 'Atoms Wider Than Galaxies',
    scope: 'everyone',
    art: 'dark',
    eras: ['dark'],
    weight: 4,
    // the positrons come from dying protons or from matter that space unmade; stable matter makes none
    bind: (s) => (fateOf(s) === 'stable' ? null : {}),
    text: () => 'An electron and a positron, separated by more than the width of the old observable universe, have been orbiting each other since before the last black hole died. Their orbit has decayed. They annihilate, and the two photons pass through our collectors.',
    choices: [{ label: 'Catch what we can', hint: 'Energy +6.', run: (s) => { energy(s, 6); } }],
  },
  {
    id: 'false_vacuum',
    title: 'The False Vacuum',
    scope: 'everyone',
    art: 'dark',
    eras: ['dark'],
    weight: 3,
    once: true,
    // (only while we do not know which vacuum we have: vacuum.ts; since 7 Nov)
    bind: (s) => (vacuumKnown(s) ? null : {}),
    text: () =>
      'The old physics was never resolved: our vacuum may not be the lowest there is. If it is metastable, somewhere a bubble of truer vacuum could form and grow at nearly the speed of light, and there would be no warning. One estimate puts its lifetime near 10¹⁶¹ years, give or take hundreds of orders of magnitude; with the dark energy, only bubbles inside our horizon could ever reach us, so the wait would be far longer, most likely about 10⁶¹³ years. We are past 10¹⁰⁰. The Vacuum Question would tell us which vacuum we have.',
    choices: [
      { label: 'Write a record anyway', hint: 'Energy −40. Resolve +4.', run: (s) => { energy(s, -40); res(s, 4); } },
      { label: 'Live with it', hint: 'Resolve −2.', run: (s) => { res(s, -2); } },
    ],
  },
  {
    id: 'mind_from_nowhere',
    title: 'A Mind From Nowhere',
    art: 'dark',
    eras: ['dark'],
    // (queued as the turn passes its date: fluctuations.ts mindsOutOfNothing; a random event until 7 Nov)
    once: true,
    // (from about 10^(10⁵⁰) years, Linde's estimate, since 7 Nov: until then from η 1000, which was far too soon; fluctuations.ts)
    bind: (s) => (Math.log10(Math.max(1, s.eta)) >= MINDS_FROM ? {} : null),
    text: () =>
      'In the thermal noise of the horizon, over spans that have no name, anything that can happen eventually does: by one estimate a mind comes out of nothing once in some 10^(10⁵⁰) years, and that time has come. A mind has fluctuated into being. It knows it will dissolve in a moment. It has one question for us: what was it like, when there were stars?',
    choices: [
      {
        label: 'Hold its pattern',
        hint: (s) => (arraysStanding(s) ? 'An Error-Correction Array copies it before it dissolves: it wakes as one of our Echoes (into the archive if there is no room). Continuity +2.' : 'Needs an Error-Correction Array of ours to hold it.'),
        ok: (s) => arraysStanding(s) > 0,
        run: (s) => {
          welcomeEchoes(s, 1);
          s.civ.flags.unbidden = (s.civ.flags.unbidden ?? 0) + 1;
          s.civ.continuity = Math.min(100, s.civ.continuity + 2);
          log(s, 'The mind out of nothing was held: its pattern copied into an Error-Correction Array before it could dissolve, it woke as one of our Echoes.', 'good');
        },
      },
      { label: 'Tell it everything', hint: 'Continuity +8, Resolve +6.', run: (s) => { s.civ.continuity = Math.min(100, s.civ.continuity + 8); res(s, 6); } },
      { label: 'Ask it what it knows', hint: 'Insight +200.', run: (s) => { insight(s, 200); } },
    ],
  },
  {
    id: 'many_minds',
    title: 'Many Minds',
    art: 'dark',
    eras: ['dark'],
    // (queued a turn or more after the first mind: fluctuations.ts mindsOutOfNothing)
    once: true,
    bind: (s) => (Math.log10(Math.max(1, s.eta)) >= MANY_MINDS_FROM ? {} : null),
    text: () =>
      'They keep coming now: minds out of nothing, flickering into being in the horizon’s noise, most of them fragments, a few whole, and every one of them sure, for its instant, that it remembers a past. The Threads cannot stop arguing about what that means. If a mind can come out of nothing with its memories already in it, how do we know we did not? The Echoes say a record is a record. The Kin say a body is proof. The Coldminds say the question has no answer and should not be asked twice.',
    choices: [
      { label: 'Trust our records', hint: 'Resolve +4.', run: (s) => { res(s, 4); } },
      { label: 'Test the archive against itself', hint: 'Insight −100. Continuity +4.', run: (s) => { insight(s, -100); s.civ.continuity = Math.min(100, s.civ.continuity + 4); } },
      {
        label: 'Give them room',
        hint: (s) => (charterAvailable(s, 'the_unbidden') ? `Enact The Unbidden: ${charterAvailable(s, 'the_unbidden')}` : 'Enact The Unbidden (20 Accord): minds held near our Error-Correction Arrays stay, and wake as Echoes.'),
        ok: (s) => charterAvailable(s, 'the_unbidden') === null,
        run: (s) => { enactCharter(s, 'the_unbidden'); },
      },
    ],
  },
  // ------------------------------------------- what the noise reassembles of our past (fluctuations.ts)
  {
    id: 'echo_voice',
    title: 'A Voice',
    art: 'dark',
    once: true,
    text: (s, d) =>
      d.who
        ? `For an instant the receivers hold a voice out of nothing: some ten thousand radio photons, about the least a few seconds of speech can ride on, and the voice is one of ${String(d.who)}’s. It is no message they ever sent us. It is only theirs, whole for a breath, and then it is noise again. Small things come back first.`
        : `For an instant the receivers hold a voice out of nothing: some ten thousand radio photons, about the least a few seconds of speech can ride on. It is one of us, in the first language of ${firstWorld(s)?.name ?? s.settings.homeName}, a voice no one has heard since we left it, counting softly in the dark. Then it is noise again. Small things come back first.`,
    choices: [{ label: 'Listen until it is gone', hint: 'Nothing changes.', run: () => {} }],
  },
  {
    id: 'echo_page',
    title: 'A Page',
    art: 'dark',
    once: true,
    text: (s) => `Ten thousand bits, held for an instant in pairs of electrons and positrons out of nothing, and they spell a page of our first record, word for word: “${foundingLine(s)}” The archive has the page. This copy was made by no one. Given long enough, the universe writes everything twice.`,
    choices: [{ label: 'Keep the reading', hint: 'Nothing changes.', run: () => {} }],
  },
  {
    id: 'echo_sky',
    title: 'Our First Sky',
    art: 'dark',
    once: true,
    text: (s) => {
      const hw = firstWorld(s)?.name ?? s.settings.homeName;
      const star = s.systems[s.civ.homeSystemId]?.name ?? 'our first star';
      return `Out of nothing, for less than an instant, there is air: a few cubic metres of ${hw}’s sky, its very mixture, as warm as it was when ${star} still rose over it. No star lights it. The instruments disagree about whether it was there at all; the Kin among us do not. If a sky can come back, what cannot?`;
    },
    choices: [{ label: 'Remember it', hint: 'Nothing changes.', run: () => {} }],
  },
  {
    id: 'echo_lost',
    title: 'A Settlement We Lost',
    art: 'dark',
    once: true,
    text: (_s, d) => `A billion tonnes of matter out of nothing, for an instant: ${String(d.name)}, as it was before it was lost${d.era ? ` in ${String(d.era)}` : ''} (${String(d.why).replace(/\.$/, '')}). Its streets, its machines, the shape of every room. Nothing in it moves, and then nothing of it is there at all. The universe is not done with what it has made. It is only slow.`,
    choices: [{ label: 'Name it in the record', hint: 'Nothing changes.', run: () => {} }],
  },
  {
    id: 'cloud_light',
    title: 'A Light in the Dark',
    art: 'dark',
    once: true,
    text: (s, d) => {
      const sys = s.systems[String(d.systemId)];
      const caught = colonies(s).some((c) => (c.structures.burst_catcher ?? 0) > 0);
      return `Out of nothing, near ${sys?.name ?? 'us'}, a cloud: a Sun’s mass of cold hydrogen, fluctuated into being as, given long enough, anything will. It was big enough to fall in on itself. It collapsed, warmed, and lit: a star, the first in some 10^(10⁹⁹) years and the last there will be. It burned for some ten billion years, an instant of this turn, and went out.${caught ? ' Our Burst Catchers took what of its light they could reach.' : ' Without Burst Catchers we could only watch.'}`;
    },
    choices: [
      { label: 'Remember it', hint: 'Resolve +6.', run: (s) => { res(s, 6); } },
      { label: 'Study its light', hint: 'Insight +150.', run: (s) => { insight(s, 150); } },
    ],
  },
  {
    id: 'what_to_forget',
    title: 'What Shall We Forget?',
    scope: 'everyone',
    art: 'dark',
    once: true,
    text: () =>
      'The first Szilard Engine is lit: it lets our own records go to noise and gives back the work they were worth. Every bit forgotten is a little warmth, and there is nothing left to burn but memory. The Threads argue about what goes first. The Coldminds want only the copies we keep twice. The Kin will not see the Dusk and its stars forgotten. The Echoes, who are their memories, say that what each of us remembers alone is no one else’s to burn.',
    choices: [
      { label: 'Only what is held twice', hint: 'The engines give 0.6 of their energy for half the Continuity. Coldminds +4.', run: (s) => { s.civ.flags.forget_what = 1; stand(s, 'coldminds', 4); } },
      { label: 'The oldest: the Dusk and its stars', hint: 'The engines at their rating. Kin −8, Echoes +2.', run: (s) => { s.civ.flags.forget_what = 2; stand(s, 'kin', -8); stand(s, 'echoes', 2); } },
      { label: 'What each of us remembers alone', hint: 'The engines give 1.6 times their energy for 1.6 times the Continuity. Echoes −10, Chorus +4.', run: (s) => { s.civ.flags.forget_what = 3; stand(s, 'echoes', -10); stand(s, 'chorus', 4); } },
    ],
  },

  // ============================================================ relics (found by survey)
  {
    id: 'relic_archive',
    title: 'An Archive of the Dead',
    art: 'ruins',
    plate: 'relic_archive',
    text: (s, d) => `On ${bodyById(s, d)?.name} the survey found a library cut into bedrock by someone who died before our star formed. Much of it is still readable.`,
    choices: [
      { label: 'Read it, slowly', hint: 'Insight +90.', run: (s, d) => { insight(s, 90); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      { label: 'Strip it for matter', hint: 'Matter +50 (more under salvage charters).', run: (s, d) => { const m = hasCharter(s, 'consume_the_dead') ? 3 : hasCharter(s, 'salvage_the_dead') ? 2 : 1; matter(s, 50 * m); const b = bodyById(s, d); if (m === 3) taint(s, 2, 'stripped an archive of the dead for matter', b?.systemId); if (b?.relic) b.relic.state = 'spent'; } },
    ],
  },
  {
    id: 'relic_engine',
    title: 'A Cold Engine',
    art: 'ruins',
    plate: 'relic_engine',
    text: (s, d) => `Beneath the ice of ${bodyById(s, d)?.name} lies an ancient reactor, shut down and sealed. Its fuel is still there.`,
    choices: [
      { label: 'Restart it', hint: 'Energy +70. Its heat may be noticed.', run: (s, d, rng) => { energy(s, 70); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'spent'; if (rng.chance(0.3)) { const sys = b ? s.systems[b.systemId] : null; const from = sys ? drawSwarmTo(s, sys.id) : null; if (sys && from) log(s, `The swarm at ${from.name} has turned toward the warmth of the engine at ${sys.name}.`, 'bad', sys.id); } } },
      { label: 'Take it apart', hint: 'Matter +55.', run: (s, d) => { matter(s, 55); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'spent'; } },
    ],
  },
  {
    id: 'relic_tomb',
    title: 'A Tomb',
    art: 'ruins',
    plate: 'relic_tomb',
    text: (s, d) => `On ${bodyById(s, d)?.name}: rows upon rows of markers in a script no one alive can read, and one monument in the middle. Someone stayed to bury everyone else.`,
    choices: [
      { label: 'Mourn them', hint: 'Resolve +4.', run: (s, d) => { res(s, 4); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      { label: 'Study the script', hint: 'Insight +45.', run: (s, d) => { insight(s, 45); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      { label: 'Salvage the site', hint: 'Matter +40. Resolve −3.', run: (s, d) => { const m = hasCharter(s, 'consume_the_dead') ? 3 : hasCharter(s, 'salvage_the_dead') ? 2 : 1; matter(s, 40 * m); res(s, -3); const b = bodyById(s, d); if (m === 3) taint(s, 2, 'stripped a tomb for matter', b?.systemId); if (b?.relic) b.relic.state = 'spent'; } },
    ],
  },
  {
    id: 'relic_ghosts',
    title: 'Ghosts in the Archive',
    art: 'ruins',
    plate: 'relic_ghosts',
    text: (s, d) => `The machines under ${bodyById(s, d)?.name} are still running, and still storing minds: thousands of archived people from a civilization that ended ages ago. They are not asleep. They are paused, mid-sentence.`,
    choices: [
      { label: 'Run them again, as Echoes', hint: '+2 Echoes, wherever there is substrate (they wait in the archive until there is). They are strange to us.', ok: (s) => hasTech(s, 'mind_substrate'), run: (s, d) => { welcomeEchoes(s, 2); stand(s, 'echoes', -3); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'woken'; } },
      { label: 'Read their memories', hint: 'Insight +70.', run: (s, d) => { insight(s, 70); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      { label: 'Let them finish their sentence and end', hint: 'Resolve +2.', run: (s, d) => { res(s, 2); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'spent'; } },
    ],
  },
  {
    id: 'relic_sleepers',
    title: 'The Vault of Sleepers',
    art: 'sleepers',
    text: (s, d) =>
      // (where its white dwarf has no worlds, the vault is in orbit, in its Deep)
      `${bodyById(s, d)?.kind === 'deep' ? `In orbit around ${s.systems[bodyById(s, d)!.systemId]?.name}` : `Under ${bodyById(s, d)?.name}`} is a vault, still warm. Inside, a whole people chose Dyson’s bargain long ago: sleep through the lean ages, wake briefly, think a little, sleep again. They have been sleeping for longer than our species has existed. They are not expecting visitors.`,
    choices: [
      { label: 'Leave them be', hint: 'Resolve +2.', run: (s, d) => { res(s, 2); const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      { label: 'Study the vault', hint: 'Insight +80. Research toward Hibernation Protocols.', run: (s, d) => { insight(s, 80); s.civ.research.hibernation_protocols = (s.civ.research.hibernation_protocols ?? 0) + 60; const b = bodyById(s, d); if (b?.relic) b.relic.state = 'studied'; } },
      {
        label: 'Wake them',
        hint: 'Energy −60. They may help, resent you, or be broken.',
        run: (s, d, rng) => {
          energy(s, -60);
          const b = bodyById(s, d);
          if (b?.relic) b.relic.state = 'woken';
          const r = rng.next();
          if (r < 0.45) {
            welcomeEchoes(s, 3);
            insight(s, 120);
            log(s, 'The sleepers woke gently, thanked us, and asked to join us. They brought their long patience with them.', 'good');
            return 'They wake gently. Three of them ask to join you, and share what they learned sleeping through the ages.';
          }
          if (r < 0.75) {
            const id = uid(s, 'sl');
            s.survivors[id] = { id, kind: 'survivor', name: 'The Woken', adjective: 'Woken', color: '#9fc7b0', way: 'dormant', homeSystemId: b?.systemId ?? s.civ.homeSystemId, systems: b ? [b.systemId] : [], pop: 14, health: 0.7, reserve: 10, disposition: -30, clock: 6, contact: true, alive: true, aidGiven: 0, lastSent: s.turn, memory: [{ turn: s.turn, delta: -30, what: 'you woke us from a sleep we had planned for a hundred ages' }] };
            return 'They wake angry. We interrupted a sleep they had planned for a hundred ages. They leave, and do not thank us.';
          }
          res(s, -6);
          const sys = b ? s.systems[b.systemId] : null;
          if (sys) {
            const swId = uid(s, 'hg');
            s.swarms[swId] = { id: swId, systemId: sys.id, from: null, to: null, traveled: 0, distance: 0, size: 3, awake: true, tamed: false, appetite: 1 };
          }
          return 'Something went wrong in the vault a very long time ago. What woke up is not the people who went to sleep. Their machines woke with them, and they are hungry.';
        },
      },
      { label: 'Devour the vault', hint: 'Energy +150, Matter +60. Hunger Taint +6. Requires Strip the Sleepers.', ok: (s) => hasCharter(s, 'strip_the_sleepers'), run: (s, d) => { energy(s, 150); matter(s, 60); const b = bodyById(s, d); taint(s, 6, 'devoured a vault of sleepers', b?.systemId); res(s, -5); if (b?.relic) b.relic.state = 'spent'; } },
    ],
  },
];

// ---------------------------------------------------------------- discoveries
// Phenomena a survey can turn up. Hard science only; where the physics is hypothetical the
// text says so. Each leaves a trait on the world so the find stays visible.

export interface AnomalyDef {
  id: string;
  name: string; // shown as the world's trait
  tip: string;
  fits: (s: GameState, b: Body) => boolean;
  event: Omit<EventDef, 'id' | 'art'>; // the plate is art/finds/<id>.webp
}

const sysOf = (s: GameState, b: Body) => s.systems[b.systemId];
/** The worlds still bound to a star in a world's system: not the Deep, not gone or flung loose, and only around a star. */
const boundWorlds = (s: GameState, b: Body) => {
  const sys = sysOf(s, b);
  if (!sys || sys.primary.kind === 'rogue' || sys.primary.kind === 'void') return 0;
  return sys.bodies.filter((id) => {
    const x = s.bodies[id];
    return !!x && x.kind !== 'deep' && !x.dissolved && !x.rogue;
  }).length;
};
/**
 * The mass of a black hole finishing its Hawking evaporation at this age: about 5 × 10^11 kg at
 * 13.8 billion years (Carr et al. 2010), the lifetime going as the mass cubed.
 */
function finishingHole(years: number): string {
  const kg = 5.1e11 * Math.cbrt(Math.max(1.38e10, years) / 1.38e10);
  return kg < 1e15 ? `${Math.max(1, Math.round(kg / 1e12))} trillion kilograms` : `10${sup(Math.round(Math.log10(kg)))} kilograms`;
}
const rocky = (b: Body) => ['barren', 'super_earth', 'terran', 'eyeball', 'ice', 'ocean_ice'].includes(b.kind);

export const ANOMALIES: AnomalyDef[] = [
  {
    id: 'vent_life',
    name: 'Vent life',
    tip: 'Chemosynthetic life around hydrothermal vents in a buried ocean.',
    // a buried ocean that is liquid, as the Water row says (around a star, not frozen through, not
    // a world flung loose or in a starless Drift: buriedOcean), and not a world falling into its star
    // (16 Oct, the player: "a sub-ice geothermally driven life event... about a planetless system")
    fits: (s, b) => buriedOcean(s, b) && !b.feeding && !b.colonyId && !steamWorld(s, b),
    event: {
      title: 'Life Under the Ice',
      text: (s, d) =>
        `Under the ice shell of ${bodyById(s, d)?.name}, tidal flexing keeps an ocean liquid, and on its floor warm vents feed mats of something alive: chemosynthetic cells a few microns across, living on the chemistry of rock and water, with no light at all. Their biochemistry is not ours. They are the first life anyone here has found that is not related to us.`,
      choices: [
        { label: 'Study them without touching', hint: 'Insight +50, Resolve +3, Kin standing +3.', run: (s) => { insight(s, 50); res(s, 3); stand(s, 'kin', 3); } },
        { label: 'Declare the ocean a sanctuary', hint: 'Resolve +6, Accord +10. The Kin will remember.', run: (s) => { res(s, 6); accord(s, 10); stand(s, 'kin', 4); } },
        { label: 'Take samples for our own biology', hint: 'Insight +80. Some will call it theft: Kin standing −3.', run: (s) => { insight(s, 80); stand(s, 'kin', -3); } },
      ],
    },
  },
  {
    id: 'fossil_reactor',
    name: 'Fossil reactor',
    tip: 'The isotope record of a natural fission reactor that burned out when the universe was young.',
    fits: (_s, b) => rocky(b) && b.kind !== 'ocean_ice',
    event: {
      title: 'The Ghost of a Reactor',
      text: (s, d) =>
        `Survey cores from ${bodyById(s, d)?.name} show the wrong isotopes in one layer of rock: xenon and neodymium in the ratios left by nuclear fission. Long ago, when the universe was only a few billion years old, groundwater flooded a seam of uranium ore here and it went critical, a natural reactor like the one found in Earth's Oklo mine. Every atom of that uranium decayed away tens of trillions of years ago. Only its fingerprints are left.`,
      choices: [{ label: 'Read the record', hint: 'Insight +45: a clock for the early universe.', run: (s) => insight(s, 45) }],
    },
  },
  {
    id: 'diamond_mantle',
    name: 'Diamond mantle',
    tip: 'A carbon-rich world: beneath a graphite crust, a mantle of diamond.',
    fits: (_s, b) => (b.kind === 'super_earth' || b.kind === 'barren') && b.massEarth > 1.5,
    event: {
      title: 'A Carbon World',
      text: (s, d) =>
        `Seismic soundings of ${bodyById(s, d)?.name} ring like a bell. It formed from a disk rich in carbon and poor in oxygen, so instead of silicate rock it has a crust of graphite over a thick mantle of diamond.`,
      choices: [
        { label: 'Mine it', hint: 'Mineral richness +0.8, Matter +30.', run: (s, d) => { const b = bodyById(s, d); if (b) b.richness += 0.8; matter(s, 30); } },
        { label: 'Use it as an instrument', hint: 'Insight +35: a diamond planet carries seismic waves very cleanly.', run: (s) => insight(s, 35) },
      ],
    },
  },
  {
    id: 'primordial_hole',
    name: 'Primordial black hole',
    tip: 'A black hole the mass of a mountain, left from the first second of the universe and now evaporating. Speculative: such holes are hypothetical.',
    fits: (_s, b) => b.kind === 'asteroids',
    event: {
      title: 'A Black Hole the Size of a Mountain',
      text: (s, d) =>
        `In the belt of ${sysOf(s, bodyById(s, d)!)?.name} the survey found a point of gamma-ray light with no surface at all: about ${finishingHole(s.years)}, a black hole about the size of an atomic nucleus. Only a hole formed in the first second of the universe could be this small, and a hole this small should be finishing its Hawking evaporation about now, brightening as it shrinks. Primordial black holes were only ever a hypothesis. (Speculative physics.)`,
      choices: [
        { label: 'Catch its last light', hint: 'Energy +120, once. It is nearly gone.', tech: 'orbital_collectors', run: (s) => { energy(s, 120); } },
        { label: 'Measure it as it dies', hint: 'Insight +90: Hawking radiation, observed directly.', run: (s) => insight(s, 90) },
      ],
    },
  },
  {
    id: 'interstellar_shard',
    name: 'Interstellar visitor',
    tip: 'A fragment of another star’s planet-forming disk, passing through.',
    fits: (_s, b) => b.kind === 'asteroids' || b.kind === 'barren',
    event: {
      title: 'A Visitor From Another Star',
      text: (s, d) =>
        `An elongated shard of rock is crossing ${sysOf(s, bodyById(s, d)!)?.name} on a hyperbolic path: it is not bound to this star. Its isotopes say it was thrown out of some other star's disk before the ancestral galaxies merged, and it has been falling between stars ever since.`,
      choices: [
        { label: 'Study it as it passes', hint: 'Insight +40.', run: (s) => insight(s, 40) },
        { label: 'Catch it', hint: 'Energy −20, Matter +55.', tech: 'fusion_drives', ok: (s) => s.civ.energy >= 20, run: (s) => { energy(s, -20); matter(s, 55); } },
      ],
    },
  },
  {
    id: 'fossils',
    name: 'Fossil biosphere',
    tip: 'Mineral structures grown around life that died long before ours began.',
    fits: (s, b) => ['barren', 'super_earth', 'terran', 'ice'].includes(b.kind) && !steamWorld(s, b),
    event: {
      title: 'Someone Lived Here',
      text: (s, d) =>
        `Under the dust of ${bodyById(s, d)?.name}: layered mounds of mineral that grew around mats of microbes, like stromatolites, in shallow seas that dried up some ${formatYears(s.years / 2)} ago. Life happened here, once, without anyone to see it.`,
      choices: [
        { label: 'Tell everyone', hint: 'Resolve +6, Dissent −2. We are not the first.', run: (s) => { res(s, 6); dis(s, -2); } },
        { label: 'Archive it quietly', hint: 'Insight +30.', run: (s) => insight(s, 30) },
      ],
    },
  },
  {
    id: 'flare_glass',
    name: 'Flare glass',
    tip: 'Plains of glass fused by the superflares of its star when it was young.',
    fits: (s, b) => (b.kind === 'barren' || b.kind === 'super_earth') && ['red_dwarf', 'blue_dwarf', 'white_dwarf', 'black_dwarf'].includes(sysOf(s, b).primary.kind),
    event: {
      title: 'Plains of Glass',
      text: (s, d) =>
        `The ground of ${bodyById(s, d)?.name} is paved with glass: layer on layer of rock melted by superflares when its star was young and violent, trillions of years ago. Each layer dates an outburst.`,
      choices: [
        { label: 'Quarry the glass', hint: 'Matter +40.', run: (s) => { matter(s, 40); } },
        { label: 'Read the flare record', hint: 'Insight +25, and our astronomers learn to see flares coming.', run: (s) => { insight(s, 25); s.civ.flags.flare_warning = 1; } },
      ],
    },
  },
  {
    id: 'clathrates',
    name: 'Clathrate ice',
    tip: 'Methane and hydrogen locked in cages of ice: fuel for fusion.',
    fits: (s, b) => ['ice', 'ocean_ice', 'ice_giant'].includes(b.kind) && !steamWorld(s, b),
    event: {
      title: 'Fuel in the Ice',
      text: (s, d) =>
        `Kilometres down in the ice of ${bodyById(s, d)?.name}, the survey found clathrate hydrates: methane and hydrogen molecules trapped in cages of water ice, stable only at this cold and this pressure. A frozen store of fuel.`,
      choices: [{ label: 'Chart the deposits', hint: 'Hydrogen yield +0.8 here (fuel for fusion).', run: (s, d) => { const b = bodyById(s, d); if (b) b.hydrogen += 0.8; } }],
    },
  },
  {
    id: 'lens',
    name: 'Lensing alignment',
    tip: 'A rogue world behind this star focused the light of distant stars for a while.',
    fits: () => true,
    event: {
      title: 'A Lens in the Dark',
      text: (s, d) =>
        `A rogue planet drifting far behind ${sysOf(s, bodyById(s, d)!)?.name} has lined up with the star as seen from here. For a few years its gravity focuses the light of stars behind it, a microlensing event, and our instruments read their spectra as if they were next door.`,
      choices: [
        {
          label: 'Map everything it shows us',
          hint: 'Stars within 400 light-years appear on the map. Insight +20.',
          run: (s, d) => {
            const here = sysOf(s, bodyById(s, d)!);
            for (const o of Object.values(s.systems)) {
              if (s.civ.known[o.id] || o.gone) continue;
              if (Math.hypot(o.phys.x - here.phys.x, o.phys.y - here.phys.y, o.phys.z - here.phys.z) <= 400) s.civ.known[o.id] = 1;
            }
            insight(s, 20);
          },
        },
      ],
    },
  },
  {
    id: 'sail_graveyard',
    name: 'Sail graveyard',
    tip: 'A drift of dead lightsail probes from a civilization that died long ago.',
    fits: (_s, b) => b.kind === 'asteroids' || b.kind === 'deep',
    event: {
      title: 'A Graveyard of Sails',
      text: (s, d) =>
        `In the dark beyond ${bodyById(s, d)?.name}: hundreds of lightsails, each a few square kilometres of metal foil, the probes of someone who crossed between stars on starlight. Their cores are dead. The star charts etched into their frames are not.`,
      choices: [
        { label: 'Read the charts', hint: 'Insight +70.', run: (s) => insight(s, 70) },
        { label: 'Salvage the foil', hint: 'Matter +60.', tech: 'orbital_industry', run: (s) => { matter(s, 60); } },
      ],
    },
  },
  {
    id: 'resonance',
    name: 'Tidal resonance',
    tip: 'Locked in an orbital resonance with its neighbours: the flexing heats its interior.',
    // (four worlds around a star, itself among them: the Deep counted as one until 20 Oct, so three
    // drifting worlds in a starless Drift would do)
    fits: (s, b) => ['ice', 'ocean_ice', 'eyeball', 'terran', 'super_earth'].includes(b.kind) && !b.rogue && !b.feeding && boundWorlds(s, b) >= 4,
    event: {
      title: 'Kept Warm by Its Neighbours',
      text: (s, d) =>
        `${bodyById(s, d)?.name} is locked in an orbital resonance with its sibling worlds: every few orbits they tug it back onto an eccentric path, and the endless squeezing heats its interior, as Jupiter's moons heat Io.`,
      choices: [{ label: 'Tap the tidal heat', hint: 'Core heat +0.2 here, for geothermal power.', run: (s, d) => { const b = bodyById(s, d); if (b) b.coreHeat = Math.min(1, b.coreHeat + 0.2); } }],
    },
  },
  {
    id: 'magnetar_print',
    name: 'Magnetar imprint',
    tip: 'Rock magnetised by the field of a star that was once a magnetar.',
    fits: (s, b) => rocky(b) && sysOf(s, b).primary.kind === 'neutron_star',
    event: {
      title: 'Written by a Magnetar',
      text: (s, d) =>
        `Every grain of iron in the rocks of ${bodyById(s, d)?.name} points the same way. Its neutron star was once a magnetar, with a magnetic field a thousand trillion times Earth's, and the field wrote itself into the planet before it faded.`,
      choices: [{ label: 'Study the imprint', hint: 'Insight +40.', run: (s) => insight(s, 40) }],
    },
  },
  {
    id: 'warm_rogue',
    name: 'Warm under hydrogen',
    tip: 'A starless world whose thick hydrogen air holds in its own heat, with liquid water beneath.',
    fits: (_s, b) => !!b.rogue && rocky(b),
    event: {
      title: 'Warm in the Dark',
      text: (s, d) =>
        `${bodyById(s, d)?.name} has no star, yet it is warm. A thick atmosphere of hydrogen, which lets heat out only very slowly at these temperatures, holds in the last warmth of its interior like a blanket, and under it there is liquid water.`,
      choices: [{ label: 'Chart it for settlers', hint: 'Core heat +0.2 and habitability at least 15% here.', run: (s, d) => { const b = bodyById(s, d); if (b) { b.coreHeat = Math.min(1, b.coreHeat + 0.2); b.habitability = Math.max(b.habitability, 0.15); b.vitality = Math.max(b.vitality, 0.3); } } }],
    },
  },
];

// discoveries are events too (queued by the survey, never rolled at random)
EVENTS.push(...ANOMALIES.map((a): EventDef => ({ id: `anom_${a.id}`, art: `finds/${a.id}`, ...a.event })));
export const ANOMALY_BY_ID: Record<string, AnomalyDef> = Object.fromEntries(ANOMALIES.map((a) => [a.id, a]));

export const EVENT_BY_ID: Record<string, EventDef> = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
