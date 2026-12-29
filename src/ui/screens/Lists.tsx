import { thinGas } from '../../game/interregnum';
import { signal } from '@preact/signals';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { siteValue } from '../../game/sim/sites';
import { ANOMALIES } from '../../game/data/events';
import { bodyClimate, hawkingLight, sourceLight } from '../../game/physics';
import { LANCE_SPEED, LIVING_WORLD, isLance, isWarFleet, naturalKinRoom } from '../../game/sim/fleets';
import { habitabilityOf } from '../../game/sim/terraform';
import { NEEDS, SiteStrip, bestOf, starSites, worldSites, type Need, type Sites } from '../siteStrip';
import { YIELDS, yieldOf, yieldText, yieldTip, type YieldKey } from '../yields';
import { SHIP_BY_ID, fleetLook, isWarship, strength } from '../../game/data/ships';
import { tacticOf } from '../../game/data/tactics';
import { THREAD_DEFS } from '../../game/data/threads';
import { formatDistance, formatYears, formatYearsShort } from '../../game/eras';
import { computeMods } from '../../game/sim/mods';
import { TRIP_TIP, tripLabel } from '../trip';
import { orderFleet } from '../../game/sim/actions';
import { DWARF_COLD_AT } from '../../game/physics';
import { project } from '../../game/sim/projection';
import { starClock, turnStep, turnsUntilAll, turnsUntilYears } from '../../game/sim/flare';
import { colonies, distLy, fleets, formOf, governed, ownColony, popsOf, swarmSeenAt } from '../../game/sim/util';
import { nestSeenAt, swarmSight } from '../../game/sim/sight';
import { atWar } from '../../game/sim/war';
import { PROMISE_TURNS } from '../../game/sim/claims';
import { governorName, isIdle, setGovernor } from '../../game/sim/governor';
import { GOVERNOR_TIP, GovernorPicker } from '../Governor';
import { FORMS } from '../../game/data/forms';
import type { Body, Colony, Fleet, GameState, PrimaryKind, StarSystem, Survivor, ThreadId } from '../../game/types';
import { THREADS } from '../../game/types';
import { kelvin, mult, n1, signed, solarMass } from '../fmt';
import { Icon } from '../Icon';
import { PRIMARY_NAME, TRAIT_NAME, bodyKindName, isBeacon, primaryIcon, spareChoices, BEACON_TIP, NEST_TIP, SWARM_TIP, primaryName, starLife } from '../labels';
import { FormWorkChip } from '../FormWorkChip';
import { act, engine, game, hoverStar, modal, notify, openBuildFor, rev, selection, settings, targeting, view, type SystemsTab } from '../store';
import { sfx } from '../../audio/sfx';
import { ModalFrame } from './Frame';
import { pressable } from '../a11y';
import { calendarEra, inAge } from '../../game/fate';

const ANOMALY_IDS = new Set(ANOMALIES.map((a) => a.id));

export function goToFleet(s: GameState, f: Fleet) {
  sfx('select');
  modal.value = null;
  selection.value = { kind: 'fleet', id: f.id };
  const sysId = f.at ?? f.to ?? f.from;
  if (view.value === 'system' && f.at) {
    engine()?.showSystem(f.at);
  } else if (!f.at && view.value === 'galaxy') {
    // under way: ride along with it
    engine()?.focusFleet(f.id);
  } else if (sysId) {
    // close enough to see the neighbours it could go to next
    view.value = 'galaxy';
    engine()?.showGalaxy(sysId, f.at ? 45 : 110);
  }
  engine()?.select(f.id);
  void s;
}

/** Choose a fleet's next destination by clicking a star on the galaxy map. */
export function pickOnMap(f: Fleet) {
  sfx('click');
  modal.value = null;
  const probe = f.ships.some((x) => SHIP_BY_ID[x.cls]?.survey);
  targeting.value = { fleetId: f.id, order: probe ? 'survey' : 'move' };
  selection.value = { kind: 'fleet', id: f.id };
  engine()?.select(f.id);
  view.value = 'galaxy';
  // pull back far enough to see the stars around it
  if (f.at) engine()?.showGalaxy(f.at, 70);
}

/** Send the fleet being given a destination on the map to this star (the map click, or the banner's Send). */
export function sendPicked(dest: string): boolean {
  const t = targeting.value;
  if (!t) return false;
  targeting.value = null;
  hoverStar.value = null;
  const f = game.value?.fleets[t.fleetId];
  if (!act((g) => orderFleet(g, t.fleetId, dest, t.order))) return false;
  sfx('select');
  const g = game.value;
  if (g && f?.to) notify(`${f.name} sets out for ${g.systems[dest].name}: ${tripLabel(g, f.distance, computeMods(g), true)}.`, 'info');
  return true;
}

/** Swing the view round to a system: close up on the galaxy map, or (inside) into the system itself. */
export function pivotToSystem(id: string, inside = false) {
  sfx('select');
  modal.value = null;
  if (inside || view.value === 'system') {
    view.value = 'system';
    engine()?.showSystem(id);
  } else engine()?.focusGalaxyOn(id, 40);
}

export function goToColony(c: Colony) {
  sfx('select');
  modal.value = null;
  selection.value = { kind: 'body', id: c.bodyId };
  view.value = 'system';
  engine()?.showSystem(c.systemId, c.bodyId);
}

function shipSummary(f: Fleet): string {
  const n: Record<string, number> = {};
  for (const x of f.ships) n[x.cls] = (n[x.cls] ?? 0) + 1;
  return Object.entries(n)
    .map(([k, v]) => `${v > 1 ? `${v}× ` : ''}${SHIP_BY_ID[k]?.name ?? k}`)
    .join(', ');
}

export function FleetsModal({ s }: { s: GameState }) {
  void rev.value;
  const mods = computeMods(s);
  const ours = fleets(s).sort((a, b) => Number(!!a.at) - Number(!!b.at) || a.name.localeCompare(b.name));
  return (
    <ModalFrame title="Fleets" eyebrow={`${ours.length} fleet${ours.length === 1 ? '' : 's'}`} icon="fleet" narrow>
      {ours.length === 0 && <p class="dim">No ships. Build probes and settlers at a settlement with a Shipyard.</p>}
      <div class="list">
        {ours.map((f) => {
          const moving = !f.at && f.to;
          const left = moving ? f.distance - f.traveled : 0;
          const settler = f.ships.some((x) => SHIP_BY_ID[x.cls]?.settles);
          return (
            <div key={f.id} class="list-item fleet-row" {...pressable(() => goToFleet(s, f))}>
              <img class={`fleet-thumb${moving ? ' moving' : ''}`} src={`art/ships/${fleetLook(f.ships.map((x) => x.cls))}.png`} alt="" />
              <span class="grow">
                {f.name}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {shipSummary(f)}
                  {tacticOf(f).id !== 'line' ? ` · ${tacticOf(f).name.toLowerCase()}` : ''}
                </div>
              </span>
              <span class="mono" style={{ fontSize: '12.5px', textAlign: 'right' }}>
                {moving ? (
                  <>
                    → {s.systems[f.to!]?.name}
                    <div class="faint">
                      {formatDistance(left)} · {tripLabel(s, left, isLance(f) ? { ...mods, speed: Math.max(mods.speed, LANCE_SPEED) } : mods)}{f.order === 'colonize' ? ' · to settle' : f.order === 'strike' ? ' · to strike' : f.auto === 'explore' ? ' · exploring' : f.order === 'survey' ? ' · to survey' : ''}
                    </div>
                  </>
                ) : (
                  <>
                    {s.systems[f.at!]?.name}
                    <div class={f.auto === 'explore' ? 'neon' : settler && f.order === 'idle' ? 'neon' : f.order === 'fortify' ? 'good' : 'faint'}>{f.auto === 'explore' ? 'exploring (waiting for energy)' : f.order === 'fortify' ? 'fortified' : f.order === 'hold' ? 'holding' : settler ? 'ready to settle' : 'idle'}</div>
                  </>
                )}
              </span>
              {f.at && (
                <button
                  class="btn ghost small"
                  aria-label={`Look inside ${s.systems[f.at]?.name}`}
                  data-tip={`Look inside ${s.systems[f.at]?.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    selection.value = { kind: 'fleet', id: f.id };
                    pivotToSystem(f.at!, true);
                  }}
                >
                  <Icon name="system" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </ModalFrame>
  );
}

/**
 * Open the Systems window to choose where a stationed ship goes: a warship's list is the swarms and
 * other civilizations on our map; then collision stars first while any burn; in the magnifier mode
 * a probe's list is the stars not yet surveyed; in the Black Hole Age, the black holes.
 */
export function sendFromSystems(s: GameState, f: Fleet) {
  sfx('click');
  if (isWarFleet(f) && foeStars(s).length) {
    modal.value = { kind: 'settlements', tab: 'foes', send: f.id };
    return;
  }
  const burning = calendarEra(s) === 'degenerate' && Object.values(s.systems).some((x) => isBeacon(s, x));
  const afar = !!settings.value.lowVision && f.ships.some((x) => SHIP_BY_ID[x.cls]?.survey) && Object.values(s.systems).some((x) => s.civ.known[x.id] === 1 && !x.gone);
  const holes = inAge(s, ['blackhole']) && holesOnMap(s).length > 0;
  modal.value = { kind: 'settlements', tab: burning ? 'beacons' : afar ? 'afar' : holes ? 'holes' : 'worlds', send: f.id };
}

/** In the Systems window opened from a ship: send it to this star (the fleet's panel then shows the order). */
function SendButton({ s, f, sys }: { s: GameState; f: Fleet; sys: StarSystem }) {
  if (f.at === sys.id)
    return (
      <span class="chip" style={{ marginLeft: '6px' }}>
        {f.name} is here
      </span>
    );
  const from = s.systems[f.at!];
  const trip = tripLabel(s, distLy(from, sys), computeMods(s));
  return (
    <button
      class="btn small primary send-here"
      style={{ padding: '1px 6px', marginLeft: '6px', whiteSpace: 'nowrap' }}
      data-tip={`Send ${f.name} to ${sys.name}.\n${TRIP_TIP}`}
      onClick={(e) => {
        e.stopPropagation();
        if (act((g) => orderFleet(g, f.id, sys.id, 'move'))) goToFleet(s, s.fleets[f.id] ?? f);
      }}
    >
      Send · {trip}
    </button>
  );
}

/**
 * How Our settlements is sorted: by a yield, most or least first, or as founded (null). Kept
 * while the game runs (26 Oct, the player: "make player systems sortable by the economic aspect the
 * player clicks on, like in civilization").
 */
const yieldSort = signal<{ key: YieldKey; dir: -1 | 1 } | null>(null);

/** A yield's icon in the head of Our settlements: most first, then least first, then as founded. */
function sortBy(key: YieldKey) {
  sfx('click');
  const now = yieldSort.value;
  yieldSort.value = now?.key !== key ? { key, dir: -1 } : now.dir < 0 ? { key, dir: 1 } : null;
}

/**
 * The settlements marked in Our settlements to be given a governor (31 Oct, the player: "Please add
 * a governor-setter into the Systems menu"), kept while the game is open, as the system panel's.
 */
const govMarks = signal<string[]>([]);

/**
 * The Systems window: our settlements, every surveyed world, and in the Degenerate Age the
 * collision stars. The open tab lives in the modal itself, so S and W open (and close) the right one.
 * Opened from a ship (`send`), every star in it can be its destination.
 */
export function SystemsModal({ s, tab, send }: { s: GameState; tab?: SystemsTab; send?: string }) {
  void rev.value;
  const degenerate = calendarEra(s) === 'degenerate';
  const lv = !!settings.value.lowVision;
  const foes = foeStars(s).length;
  const which = (tab === 'beacons' && !degenerate) || (tab === 'afar' && !lv) || (tab === 'holes' && !holesOnMap(s).length) || (tab === 'foes' && !foes) ? undefined : tab;
  const f = send ? s.fleets[send] : undefined;
  const sending = f?.at ? f : undefined;
  const show = (t?: SystemsTab) => (modal.value = { kind: 'settlements', tab: t, send: sending?.id });
  // the window's tabs share its scroller: the W key, pressed from far down one list, opens the
  // surveyed worlds at their top (a tab clicked is in view already, and nothing moves)
  const tabRow = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const row = tabRow.current;
    const body = row?.closest('.modal-body');
    if (row && body && row.getBoundingClientRect().top < body.getBoundingClientRect().top) body.scrollTop = 0;
  }, [which]);
  const surveyedCount = Object.values(s.bodies).filter((b) => s.civ.known[b.systemId] === 2 && !b.dissolved && b.kind !== 'deep').length;
  const burning = degenerate ? newStarsOnMap(s).filter((x) => newStarLit(s, x)).length : 0;
  const holes = holesOnMap(s).length;
  const starCount = starsOnMap(s).length;
  const tabs = (
    <div ref={tabRow} class="row wrap" style={{ gap: '4px', marginBottom: '8px' }}>
      <button class={`btn small ${!which ? 'primary' : ''}`} onClick={() => show()}>Our settlements</button>
      <button class={`btn small ${which === 'worlds' ? 'primary' : ''}`} onClick={() => show('worlds')}>Surveyed worlds <span class="mono faint">{surveyedCount}</span></button>
      {degenerate && (
        <button class={`btn small ${which === 'beacons' ? 'primary' : ''}`} onClick={() => show('beacons')} data-tip={`${BEACON_TIP} Every one on our map, and the helium stars of merging white dwarfs, how long each will burn, and those that lit and went out within the last turn.`}>
          ✦ Collision stars <span class={`mono ${burning ? 'boon' : 'faint'}`}>{burning}</span>
        </button>
      )}
      <button class={`btn small ${which === 'stars' ? 'primary' : ''}`} onClick={() => show('stars')} data-tip="Every star on our map of one kind, black holes too, the nearest first: pick the kind.">
        Star types <span class="mono faint">{starCount}</span>
      </button>
      {holes > 0 && (
        <button class={`btn small ${which === 'holes' ? 'primary' : ''}`} onClick={() => show('holes')} data-tip="Every black hole on our map, the longest-lasting first: how long each has before it evaporates.">
          ● Black holes <span class="mono faint">{holes}</span>
        </button>
      )}
      {foes > 0 && (
        <button class={`btn small ${which === 'foes' ? 'primary' : ''}`} onClick={() => show('foes')} data-tip="Every swarm and other civilization on our map, the nearest first, under the stars where a civilization asked us for help: where warships can fight.">
          Swarms and civilizations <span class="mono faint">{foes}</span>
        </button>
      )}
      {lv && (
        <button class={`btn small ${which === 'afar' ? 'primary' : ''}`} onClick={() => show('afar')} data-tip="Every star on our map not yet surveyed, nearest first: to look at, or to send a ship to, without finding it on the map.">
          Seen from afar <span class="mono faint">{Object.values(s.systems).filter((x) => s.civ.known[x.id] === 1 && !x.gone).length}</span>
        </button>
      )}
      {sending && (
        <div class="row" style={{ gap: '6px', width: '100%', marginTop: '4px', fontSize: '13.5px' }}>
          <span class="grow neon">Where should {sending.name} go? Send it to any star on these lists.</span>
          <button class="btn small ghost" onClick={() => (modal.value = { kind: 'settlements', tab: which })} data-tip="Keep the window open without choosing a destination">
            Just browse
          </button>
        </div>
      )}
    </div>
  );
  if (which === 'worlds')
    return (
      <ModalFrame title="Systems" eyebrow="Surveyed worlds: every world a probe has charted" icon="planet" narrow>
        {tabs}
        <WorldsList s={s} send={sending} />
      </ModalFrame>
    );
  if (which === 'foes')
    return (
      <ModalFrame title="Systems" eyebrow="Swarms and civilizations: the nearest first" icon="attack" narrow>
        {tabs}
        <FoesList s={s} send={sending} />
      </ModalFrame>
    );
  if (which === 'stars')
    return (
      <ModalFrame title="Systems" eyebrow="Star types: every star on our map of one kind" icon="system" narrow>
        {tabs}
        <StarsList s={s} send={sending} />
      </ModalFrame>
    );
  if (which === 'afar')
    return (
      <ModalFrame title="Systems" eyebrow="Seen from afar: stars on our map not yet surveyed" icon="system" narrow>
        {tabs}
        <AfarList s={s} send={sending} />
      </ModalFrame>
    );
  if (which === 'holes')
    return (
      <ModalFrame title="Systems" eyebrow={`Black holes: ${holes} on our map, the longest-lasting first`} icon="black_hole" narrow>
        {tabs}
        <HolesList s={s} send={sending} />
      </ModalFrame>
    );
  if (which === 'beacons')
    return (
      <ModalFrame title="Systems" eyebrow={`Collision stars: ${burning ? `${burning} burning on our map` : 'none burning on our map'}`} icon="red_dwarf" narrow>
        {tabs}
        <BeaconsList s={s} send={sending} />
      </ModalFrame>
    );
  const p = project(s);
  const L = turnStep(s).turnLength;
  const bySystem = new Map<string, Colony[]>();
  for (const c of colonies(s)) {
    const list = bySystem.get(c.systemId) ?? [];
    list.push(c);
    bySystem.set(c.systemId, list);
  }
  const total = colonies(s).reduce((a, c) => a + popsOf(c) + c.cryo, 0);
  // sorted by a yield: each system by its settlements' total, and its settlements by their own
  // (ties as founded: the sort is stable)
  const sort = yieldSort.value;
  const valueOf = (c: Colony) => {
    const y = p.perColony[c.id]?.y;
    return sort && y ? yieldOf(y, sort.key) : 0;
  };
  const sumOf = (cs: Colony[]) => cs.reduce((a, c) => a + valueOf(c), 0);
  const groups = [...bySystem.entries()].map(([sid, cs]) => [sid, sort ? [...cs].sort((a, b) => (valueOf(a) - valueOf(b)) * sort.dir) : cs] as const);
  if (sort) groups.sort((a, b) => (sumOf(a[1]) - sumOf(b[1])) * sort.dir);
  const sortName = sort ? YIELDS.find((x) => x.key === sort.key)!.name : '';
  // the marks, and the governor they are given (a whole system's by the box at its name)
  const ourIds = colonies(s).map((c) => c.id);
  const marked = govMarks.value.filter((id) => ourIds.includes(id));
  const setMarked = (ids: string[]) => (govMarks.value = ids);
  const markAll = (ids: string[], on: boolean) => setMarked(on ? [...marked.filter((x) => !ids.includes(x)), ...ids] : marked.filter((x) => !ids.includes(x)));
  const markedGov = marked.map((id) => s.colonies[id]?.governor ?? null);
  const govValue = markedGov.every((g) => g === markedGov[0]) ? markedGov[0] : 'mixed';
  return (
    <ModalFrame title="Systems" eyebrow={`Our settlements: ${colonies(s).length} in ${bySystem.size} system${bySystem.size === 1 ? '' : 's'} · ${total} people`} icon="colony" narrow>
      {tabs}
      {bySystem.size > 0 && (
        <div class="governor-bar settlements-governor">
          <div class="row" style={{ gap: '6px', fontSize: '12.5px' }}>
            <span class="grow faint" data-tip={GOVERNOR_TIP}>
              {marked.length ? `${marked.length} marked: give ${marked.length > 1 ? 'them' : 'it'} a governor` : 'Mark settlements to give them a governor: one by one, or a whole system by the box at its name'}
            </span>
            {ourIds.length > 1 && (
              <button class="btn ghost small mark-all" onClick={() => setMarked(marked.length === ourIds.length ? [] : ourIds)}>
                {marked.length === ourIds.length ? 'Unmark all' : 'Mark all'}
              </button>
            )}
          </div>
          {marked.length > 0 && (
            <GovernorPicker
              value={govValue}
              label="Governor of the marked settlements"
              onPick={(k) => {
                if (act((g) => setGovernor(g, marked, k))) sfx('click');
                setMarked([]);
              }}
            />
          )}
        </div>
      )}
      {bySystem.size > 0 && (
        <div class="yield-heads">
          <span class="grow faint">Each turn{sort ? ` · by ${sortName.toLowerCase()}, ${sort.dir < 0 ? 'most' : 'least'} first` : ''}</span>
          <span class="yield-cells">
            {YIELDS.map(({ key, name, what }) => {
              const on = sort?.key === key;
              return (
                <button
                  key={key}
                  class={`yield-sort${on ? ' on' : ''}`}
                  aria-label={`Sort by ${name}`}
                  aria-pressed={on}
                  data-tip={`${name}: ${what}.\nSort by ${name.toLowerCase()}: most first; click again for least first, a third time for the order they were founded.`}
                  onClick={() => sortBy(key)}
                >
                  <Icon name={key} />
                  {on && <span class="mono">{sort!.dir < 0 ? '▼' : '▲'}</span>}
                </button>
              );
            })}
          </span>
        </div>
      )}
      {groups.map(([sid, cs]) => {
        const sys = s.systems[sid];
        const sum = sort ? sumOf(cs) : 0;
        return (
          <div key={sid} class="section" style={{ marginTop: '6px' }}>
            <h3 class="row" style={{ gap: '4px' }}>
              <label class="world-mark" data-tip={`Mark every settlement of ours at ${sys.name} to give them a governor`}>
                <input type="checkbox" checked={cs.every((c) => marked.includes(c.id))} aria-label={`Mark every settlement at ${sys.name}`} onChange={(e) => markAll(cs.map((c) => c.id), (e.target as HTMLInputElement).checked)} />
              </label>
              <span class="grow">
                {sys.name} <span class="faint" style={{ letterSpacing: 0, textTransform: 'none', fontFamily: 'var(--f-ui)', fontWeight: 400 }}>{primaryName(sys.primary)}</span>
                <StateChip s={s} sys={sys} L={L} style={{ textTransform: 'none', fontFamily: 'var(--f-ui)', fontWeight: 400 }} />
              </span>
              {sort && (
                <span class="mono sys-sum" style={{ letterSpacing: 0, fontSize: '13px' }} data-tip={`${sortName} each turn from our settlements at ${sys.name}`}>
                  <Icon name={sort.key} /> {sort.key === 'industry' || sort.key === 'insight' ? n1(sum) : signed(sum)}
                </span>
              )}
              {sending && <SendButton s={s} f={sending} sys={sys} />}
            </h3>
            <div class="list">
              {cs.map((c) => {
                const y = p.perColony[c.id]?.y;
                const b = s.bodies[c.bodyId];
                return (
                  <div
                    key={c.id}
                    class="list-item settlement-row"
                    {...pressable(() => {
                      // an idle settlement opens where it can be given something to do
                      if (isIdle(s, c)) openBuildFor.value = c.id;
                      goToColony(c);
                    })}
                  >
                    <label class="world-mark" data-tip={`Mark ${c.name} to give it a governor`} onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()}>
                      <input type="checkbox" checked={marked.includes(c.id)} aria-label={`Mark ${c.name}`} onChange={(e) => markAll([c.id], (e.target as HTMLInputElement).checked)} />
                    </label>
                    <span class="grow">
                      {c.name}
                      {s.civ.capitalId === c.id && <span class="chip neon" style={{ marginLeft: '6px' }}>capital</span>}
                      {/* what it is made of, where not matter (27 Oct, the player: "should show which settlements are leptonic pls") */}
                      {formOf(c) !== 'baryonic' && (
                        <span class="chip form-chip" style={{ marginLeft: '6px' }} data-tip={FORMS[formOf(c)].desc}>
                          {FORMS[formOf(c)].name.toLowerCase()}
                        </span>
                      )}
                      <FormWorkChip c={c} industry={y?.industry ?? 0} />
                      {c.starving > 0 && <span class="chip danger" style={{ marginLeft: '6px' }}>starving</span>}
                      <div class="faint" style={{ fontSize: '12.5px' }}>
                        {bodyKindName(s, b)} ·{' '}
                        {c.queue.length ? (
                          `building ${c.queue.length}${c.governor ? ` · governor: ${governorName(c.governor)}` : ''}`
                        ) : governed(s, c) ? (
                          `governor: ${governorName(c.governor!)}, waiting to pay`
                        ) : c.spare ? (
                          `working: ${spareChoices(s).find((x) => x.id === c.spare)?.name.toLowerCase()}${c.governor ? ` (governor: no ${governorName(c.governor).toLowerCase()} worth building)` : ''}`
                        ) : (
                          <span class="warn">{c.governor ? `idle: no ${governorName(c.governor).toLowerCase()} worth building` : 'idle'}</span>
                        )}
                      </div>
                    </span>
                    <span class="row" style={{ gap: '6px', fontSize: '13.5px' }}>
                      {THREADS.filter((t) => c.pops[t] > 0).map((t) => (
                        <span key={t} class="row" style={{ gap: '2px' }} data-tip={THREAD_DEFS[t].name}>
                          <Icon name={t} />
                          <span class="mono">{c.pops[t]}</span>
                        </span>
                      ))}
                      {c.cryo > 0 && (
                        <span class="row" style={{ gap: '2px' }} data-tip="In Cold Sleep">
                          <Icon name="cryo" />
                          <span class="mono">{c.cryo}</span>
                        </span>
                      )}
                    </span>
                    {y && (
                      <span class="yield-cells">
                        {YIELDS.map(({ key }) => {
                          const v = yieldOf(y, key);
                          const tone = v < -0.049 ? 'bad' : Math.abs(v) <= 0.049 ? 'faint' : key === 'energy' ? 'good' : '';
                          return (
                            <span key={key} class={`mono ${tone}`} data-tip={yieldTip(y, key)}>
                              <Icon name={key} /> {yieldText(y, key)}
                            </span>
                          );
                        })}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </ModalFrame>
  );
}

export function goToBody(b: Body) {
  sfx('select');
  modal.value = null;
  selection.value = { kind: 'body', id: b.id };
  view.value = 'system';
  engine()?.showSystem(b.systemId, b.id);
}

/** Select a star and centre the view on it (the system panel lists its worlds). */
/**
 * The magnifier mode: every star on our map not yet surveyed, nearest first (to the ship being sent,
 * or to the capital), to look at or send a ship to without finding it on the map.
 */
function AfarList({ s, send }: { s: GameState; send?: Fleet }) {
  const cap = s.civ.capitalId ? s.colonies[s.civ.capitalId] : null;
  const from = s.systems[send?.at ?? cap?.systemId ?? s.civ.homeSystemId];
  const rows = Object.values(s.systems)
    .filter((x) => s.civ.known[x.id] === 1 && !x.gone)
    .map((sys) => ({ sys, ly: distLy(from, sys) }))
    .sort((a, b) => a.ly - b.ly);
  if (!rows.length) return <p class="dim">Every star on our map is surveyed.</p>;
  const L = turnStep(s).turnLength;
  return (
    <div class="list">
      {rows.map(({ sys, ly }) => (
        <div key={sys.id} class="list-item world-row" {...pressable(() => goToSystem(sys.id))}>
          <Icon name={primaryIcon(sys.primary.kind)} />
          <span class="grow">
            {sys.name} <span class="faint">{primaryName(sys.primary)}</span>
            <StateChip s={s} sys={sys} L={L} />
            {isBeacon(s, sys) && <span class="chip boon" style={{ marginLeft: '6px' }} data-tip={BEACON_TIP}>collision star</span>}
            {swarmSeenAt(s, sys.id) && <span class="chip danger" style={{ marginLeft: '6px' }} data-tip={SWARM_TIP}>swarm</span>}
            {nestSeenAt(s, sys.id) && <span class="chip" style={{ marginLeft: '6px' }} data-tip={NEST_TIP}>nest asleep</span>}
            <div class="faint" style={{ fontSize: '12.5px' }}>
              {formatDistance(ly)} from {from.name}
            </div>
          </span>
          {send && <SendButton s={s} f={send} sys={sys} />}
        </div>
      ))}
    </div>
  );
}

/** A star where a civilization at peace with us asked for warships against a swarm: its plea still unanswered, or help we promised and have not yet brought (`left`: turns to keep our word). */
interface Plea {
  sys: StarSystem;
  sv: Survivor;
  left?: number;
}

/** Every star where a civilization asked us for warships against a swarm, unanswered or promised. */
export function pleaStars(s: GameState): Plea[] {
  const out = new Map<string, Plea>();
  for (const sig of s.civ.signals) {
    if (sig.kind !== 'swarm_plea' || sig.arrivedTurn === null || sig.resolved) continue;
    const sv = s.survivors[sig.from];
    const sys = s.systems[String(sig.data.systemId)];
    if (sv?.alive && !atWar(sv) && sys && !sys.gone) out.set(sys.id, { sys, sv });
  }
  for (const sv of Object.values(s.survivors)) {
    const p = sv.promised;
    const sys = p ? s.systems[p.systemId] : undefined;
    if (p && !p.kept && sv.alive && sys && !sys.gone) out.set(sys.id, { sys, sv, left: Math.max(1, PROMISE_TURNS - (s.turn - p.turn)) });
  }
  return [...out.values()];
}

/** Every star on our map with a swarm we can see, awake or asleep, or a civilization we know, and every star where one asked for help. */
export function foeStars(s: GameState): StarSystem[] {
  const seen = swarmSight(s);
  const asked = new Set(pleaStars(s).map((x) => x.sys.id));
  return Object.values(s.systems).filter(
    (x) =>
      !x.gone &&
      (asked.has(x.id) ||
        (!!s.civ.known[x.id] &&
          (Object.values(s.swarms).some((w) => w.systemId === x.id && !w.tamed && seen(w)) || Object.values(s.survivors).some((v) => v.alive && v.contact && v.systems.includes(x.id))))),
  );
}

/**
 * The swarms and other civilizations on our map, the nearest first, with what a warship sent from
 * the list would hit them with; first the stars where a civilization asked us for help.
 */
function FoesList({ s, send }: { s: GameState; send?: Fleet }) {
  const cap = s.civ.capitalId ? s.colonies[s.civ.capitalId] : null;
  const from = s.systems[send?.at ?? cap?.systemId ?? s.civ.homeSystemId];
  const seen = swarmSight(s);
  const pleas = new Map(pleaStars(s).map((x) => [x.sys.id, x]));
  const rows = foeStars(s)
    .map((sys) => ({ sys, ly: distLy(from, sys) }))
    .sort((a, b) => a.ly - b.ly);
  const asked = rows.filter((r) => pleas.has(r.sys.id));
  const chipGap = { marginLeft: '6px' };
  const sum = (against: 'swarms' | 'ships' | 'settlements') => (send ? send.ships.reduce((a, x) => a + (isWarship(x.cls) ? strength(x.cls, against) : 0), 0) : 0);
  const row = ({ sys, ly }: { sys: StarSystem; ly: number }) => {
    const sw = Object.values(s.swarms).find((w) => w.systemId === sys.id && !w.tamed && seen(w));
    const plea = pleas.get(sys.id);
    const v = plea?.sv ?? Object.values(s.survivors).find((x) => x.alive && x.contact && x.systems.includes(sys.id));
    return (
      <div key={sys.id} class="list-item world-row" {...pressable(() => goToSystem(sys.id))}>
        <Icon name={primaryIcon(sys.primary.kind)} />
        <span class="grow">
          {sys.name}
          {plea && (
            <span class="chip neon" style={chipGap} data-tip={`${plea.sv.name} asked us for warships against a swarm here.${plea.left ? ` We promised: if ours fight it within ${plea.left} more turn${plea.left === 1 ? '' : 's'} they will remember it, and if none come, that too.` : ' Answer them in Signals.'}`}>
              {plea.left ? `help promised · ${plea.left} turn${plea.left === 1 ? '' : 's'} left` : 'asks for help'}
            </span>
          )}
          {sw && (
            <span class={`chip ${sw.awake ? 'danger' : ''}`} style={chipGap} data-tip={sw.awake ? SWARM_TIP : NEST_TIP}>
              {sw.awake ? 'swarm' : 'nest asleep'}, size {n1(sw.size)}
            </span>
          )}
          {v && (
            <span class="chip" style={{ ...chipGap, color: v.color, borderColor: v.color }}>
              {v.name}
            </span>
          )}
          {v && atWar(v) && <span class="chip danger" style={chipGap}>at war</span>}
          <div class="faint" style={{ fontSize: '12.5px' }}>
            {formatDistance(ly)} from {from.name}
            {v?.homeSystemId === sys.id ? ' · their first star' : ''}
          </div>
        </span>
        {send && <SendButton s={s} f={send} sys={sys} />}
      </div>
    );
  };
  return (
    <>
      {send && isWarFleet(send) && (
        <p class="dim" style={{ fontSize: '13.5px', margin: '0 0 6px' }}>
          {send.name}: attack {n1(sum('swarms'))} against swarms, {n1(sum('ships'))} against other civilizations’ ships, {n1(sum('settlements'))} against their settlements.
        </p>
      )}
      {asked.length > 0 && (
        <div class="section">
          <h3>Asked for help</h3>
          <div class="list">{asked.map(row)}</div>
        </div>
      )}
      {rows.length > asked.length && (
        <div class="section">
          {asked.length > 0 && <h3>Swarms and civilizations</h3>}
          <div class="list">{rows.filter((r) => !pleas.has(r.sys.id)).map(row)}</div>
        </div>
      )}
    </>
  );
}

/** Every star on our map, seen from afar or surveyed. */
function starsOnMap(s: GameState): StarSystem[] {
  return Object.values(s.systems).filter((x) => !x.gone && (s.civ.known[x.id] ?? 0) > 0);
}

/**
 * A star's state in a word, from what its light says (`sourceLight`'s label, the physics in one
 * place), with the label for its tip: a white dwarf still cooling, nearly cold, an ember warmed by
 * dark matter, cold, or rekindled by a world falling in; a brown dwarf's last heat; a new star
 * burning or out (26 Oct, the player: "systems view should show if white dwarf is cold, still
 * cooling, or an ember etc."). Null where its kind says all there is (a red dwarf on the main
 * sequence, the starless).
 */
function starState(s: GameState, sys: StarSystem, L: number): { word: string; label: string; tone: string } | null {
  const src = sourceLight(s, sys, s.years, isFinite(L) ? L : 0);
  const label = src.label;
  const k = sys.primary.kind;
  const say = (word: string, tone = '') => ({ word, label, tone });
  if (/rekindled|raining onto it/.test(label)) return say('rekindled', 'good');
  if (k === 'nebula') return thinGas(sys.primary) ? say('thin gas') : say('forming', 'good');
  if (k === 'collision_star' || k === 'helium_star' || k === 'helium_giant' || k === 'dark_star' || k === 'young_star') {
    const dies = sys.primary.diesAt ?? Infinity;
    return dies <= s.years ? say('out') : isFinite(L) && dies <= s.years + L ? say('goes out this turn', 'warn') : say('burning', 'good');
  }
  if (/^Ember, dimming/.test(label)) return say('ember, dimming', 'warn');
  if (/^Ember, fading/.test(label)) return say('ember, fading', 'warn');
  if (/^Ember/.test(label)) return say('ember', 'good');
  if (/newly collapsed|still glowing as it cools|cooling since it formed/.test(label)) return say('cooling');
  if (/last of the heat/.test(label)) return say('last heat');
  if (/warmed by dark matter/.test(label)) return say('warmed by dark matter');
  if (/nearly cold/.test(label)) return say('nearly cold');
  if (/cold/i.test(label)) return say('cold');
  if (/spinning down/.test(label)) return say('spinning down');
  if (/last bright flare/.test(label)) return say('last flare', 'good');
  if (/disk/.test(label)) return say(/faint|dimming/.test(label) ? 'faint disk' : 'disk shines', /faint|dimming/.test(label) ? '' : 'good');
  if (/quiet/.test(label)) return say('quiet');
  return null;
}

/**
 * A star's state as a chip, its light's label on the tip, wherever the window names a star's kind
 * (27 Oct, the player, on Our settlements: "still no ember/cooling description etc or where is
 * it?"); nothing where its kind says all there is.
 */
function StateChip({ s, sys, L, style }: { s: GameState; sys: StarSystem; L: number; style?: Record<string, string | number> }) {
  const state = starState(s, sys, L);
  return state ? (
    <span class={`chip ${state.tone}`} style={{ marginLeft: '6px', ...style }} data-tip={state.label}>
      {state.word}
    </span>
  ) : null;
}

/** The kind of star the Star types tab shows, kept while the window is closed and opened again. */
const starKind = signal<PrimaryKind | null>(null);
/** What the Star types tab is sorted by: the nearest first, or a measure, the best first. */
const starSort = signal<'near' | Need>('near');

/**
 * Every star on our map of one kind, the kinds on the map as buttons above (26 Oct, the player:
 * "add options to systems menu to select different star types + black holes"); each surveyed
 * one's Livable, Power, Matter and Lasting, at its best world, and sorted by any of them, the
 * unsurveyed last (the player: "make it shows matter/energy/lifetime etc when sorting by star type").
 */
function StarsList({ s, send }: { s: GameState; send?: Fleet }) {
  const cap = s.civ.capitalId ? s.colonies[s.civ.capitalId] : null;
  const from = s.systems[send?.at ?? cap?.systemId ?? s.civ.homeSystemId];
  const onMap = starsOnMap(s);
  const kinds = TYPE_ORDER.filter((k) => onMap.some((x) => x.primary.kind === k));
  const kind = starKind.value && kinds.includes(starKind.value) ? starKind.value : kinds.includes(from.primary.kind) ? from.primary.kind : kinds[0];
  const ours = new Set(colonies(s).map((c) => c.systemId));
  const by = starSort.value;
  const rows = onMap
    .filter((x) => x.primary.kind === kind)
    .map((sys) => ({ sys, ly: distLy(from, sys), sites: s.civ.known[sys.id] === 2 ? starSites(s, sys) : null }))
    .sort((a, b) => (by === 'near' ? 0 : (b.sites?.[by]?.v.score ?? -1e9) - (a.sites?.[by]?.v.score ?? -1e9)) || a.ly - b.ly);
  const best = bestOf(rows.flatMap((r) => (r.sites ? [r.sites] : [])));
  const worldsOf = (sys: StarSystem) => sys.bodies.filter((id) => s.bodies[id] && !s.bodies[id].dissolved && s.bodies[id].kind !== 'deep').length;
  const chipGap = { marginLeft: '6px' };
  const L = turnStep(s).turnLength;
  return (
    <>
      <div class="row wrap" style={{ gap: '3px', marginBottom: '6px' }}>
        {kinds.map((k) => (
          <button key={k} class={`btn small ghost ${k === kind ? 'on' : ''}`} onClick={() => { sfx('click'); starKind.value = k; }}>
            {PRIMARY_NAME[k]} <span class="mono faint">{onMap.filter((x) => x.primary.kind === k).length}</span>
          </button>
        ))}
      </div>
      <div class="row wrap" style={{ gap: '3px', marginBottom: '6px' }}>
        <span class="faint" style={{ fontSize: '12.5px', alignSelf: 'center' }}>Sort:</span>
        <button class={`btn small ghost ${by === 'near' ? 'on' : ''}`} data-tip="The nearest first" onClick={() => { sfx('click'); starSort.value = 'near'; }}>
          Nearest
        </button>
        {NEEDS.map((n) => (
          <button key={n.need} class={`btn small ghost ${by === n.need ? 'on' : ''}`} data-tip={`${n.what}: the best first, at each star’s best world; the unsurveyed last`} onClick={() => { sfx('click'); starSort.value = n.need; }}>
            <Icon name={n.icon} /> {n.name}
          </button>
        ))}
      </div>
      <div class="list">
        {rows.map(({ sys, ly, sites }) => {
          const known = s.civ.known[sys.id] ?? 0;
          const worlds = worldsOf(sys);
          return (
            <div key={sys.id} class="list-item world-row" style={{ flexWrap: 'wrap' }} {...pressable(() => goToSystem(sys.id))}>
              <Icon name={primaryIcon(sys.primary.kind)} />
              <span class="grow">
                {sys.name}
                <StateChip s={s} sys={sys} L={L} />
                {ours.has(sys.id) && <span class="chip neon" style={chipGap}>settled</span>}
                {known < 2 && <span class="chip warn" style={chipGap}>not surveyed</span>}
                {isBeacon(s, sys) && <span class="chip boon" style={chipGap} data-tip={BEACON_TIP}>collision star</span>}
                {swarmSeenAt(s, sys.id) && <span class="chip danger" style={chipGap} data-tip={SWARM_TIP}>swarm</span>}
                {nestSeenAt(s, sys.id) && <span class="chip" style={chipGap} data-tip={NEST_TIP}>nest asleep</span>}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {known === 2 ? (worlds ? `${worlds} world${worlds === 1 ? '' : 's'}` : 'only its Deep') : 'worlds not charted'} · {formatDistance(ly)} from {from.name}
                  {(() => {
                    // its lifetime (1 Nov, the player: "the stars should show their lifetime")
                    const life = starLife(s, sys);
                    return life ? ` · ${life.next} in ${formatYearsShort(life.at - s.years)}` : '';
                  })()}
                </div>
              </span>
              {send && <SendButton s={s} f={send} sys={sys} />}
              {sites && <SiteStrip s={s} sites={sites} best={best} active={by === 'near' ? null : by} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

export function goToSystem(id: string) {
  selection.value = { kind: 'system', id };
  engine()?.select(id);
  pivotToSystem(id);
}

type WorldSort = 'hab' | 'near' | 'room' | 'name' | 'type' | 'echoes' | 'lattice' | 'coldminds';
/** The kinds of star in the order the Type sort lists them: the holes, the dead stars, the living, the starless. */
// (the Twilight Interregnum's young stars and nebulae too: until 1 Nov the Star types tab had no button for them)
const TYPE_ORDER: PrimaryKind[] = ['smbh', 'black_hole', 'neutron_star', 'white_dwarf', 'black_dwarf', 'brown_dwarf', 'red_dwarf', 'blue_dwarf', 'young_star', 'nebula', 'collision_star', 'helium_star', 'helium_giant', 'dark_star', 'rogue', 'void'];
const typeRank = (sys: StarSystem) => {
  const i = TYPE_ORDER.indexOf(sys.primary.kind);
  return i < 0 ? TYPE_ORDER.length : i;
};
/** Sorts that rank by what one kind of mind needs (see sites.ts). */
const MIND_SORT: Partial<Record<WorldSort, ThreadId>> = { echoes: 'echoes', lattice: 'lattice', coldminds: 'coldminds' };

/** Every charted world, best places to live first: what a settler would find there. */
function WorldsList({ s, send }: { s: GameState; send?: Fleet }) {
  void rev.value;
  const [sort, setSort] = useState<WorldSort>('hab');
  const [open, setOpen] = useState(true);
  const [findsOnly, setFindsOnly] = useState(false);
  const [bySystem, setBySystem] = useState(false);
  const cap = colonies(s).find((c) => c.id === s.civ.capitalId);
  const home = s.systems[cap?.systemId ?? s.civ.homeSystemId];
  const rows = Object.values(s.bodies)
    .filter((b) => s.civ.known[b.systemId] === 2 && !b.dissolved && b.kind !== 'deep' && (!open || !b.colonyId))
    .map((b) => {
      const sys = s.systems[b.systemId];
      const c = b.kind === 'gas_giant' || b.kind === 'ice_giant' ? null : bodyClimate(s, b);
      const mind = MIND_SORT[sort];
      return { b, sys, hab: habitabilityOf(s, b) * b.vitality, room: b.kind === 'gas_giant' ? 0 : naturalKinRoom(b, s), c, ly: distLy(home, sys), finds: b.traits.filter((t) => TRAIT_NAME[t] && ANOMALY_IDS.has(t)), v: mind ? siteValue(s, b, mind) : null, sites: bySystem ? {} : worldSites(s, b) };
    })
    .filter((r) => !findsOnly || r.finds.length > 0)
    .sort((x, y) => (sort === 'type' ? typeRank(x.sys) - typeRank(y.sys) : Number(isBeacon(s, y.sys)) - Number(isBeacon(s, x.sys)) || (x.v && y.v ? y.v.score - x.v.score : sort === 'hab' ? y.hab - x.hab : sort === 'room' ? y.room - x.room : sort === 'near' ? x.ly - y.ly : x.b.name.localeCompare(y.b.name))) || x.ly - y.ly);
  // the same worlds, one line per star: its best world, its total room, what was found there
  type StarRow = { sys: StarSystem; ly: number; worlds: number; best: (typeof rows)[number] | null; room: number; living: number; settled: boolean; finds: string[]; sites: Sites };
  const withWorlds = [...new Set(rows.map((r) => r.sys.id))].map((id): StarRow => {
    const rs = rows.filter((r) => r.sys.id === id);
    const best = rs.reduce((a, r) => ((r.v && a.v ? r.v.score > a.v.score : r.hab > a.hab) ? r : a), rs[0]);
    return {
      sys: rs[0].sys,
      ly: rs[0].ly,
      worlds: rs.length,
      best,
      room: rs.reduce((a, r) => a + r.room, 0),
      living: rs.filter((r) => r.hab >= LIVING_WORLD).length,
      settled: rs.some((r) => !!r.b.colonyId && !!ownColony(s, r.b.colonyId)),
      finds: [...new Set(rs.flatMap((r) => r.finds))],
      sites: bySystem ? starSites(s, rs[0].sys) : {},
    };
  });
  // and the surveyed stars with no worlds, only their Deep (most black holes, the Heart)
  const listed = new Set(withWorlds.map((x) => x.sys.id));
  const worldless = (x: StarSystem) => !x.bodies.some((id) => !!s.bodies[id] && !s.bodies[id].dissolved && s.bodies[id].kind !== 'deep');
  const deepOnly = bySystem && !findsOnly
    ? Object.values(s.systems)
        .filter((x) => s.civ.known[x.id] === 2 && !x.gone && !listed.has(x.id) && worldless(x) && (!open || !x.bodies.some((id) => s.bodies[id]?.colonyId)))
        .map((x): StarRow => ({ sys: x, ly: distLy(home, x), worlds: 0, best: null, room: 0, living: 0, settled: x.bodies.some((id) => !!s.bodies[id]?.colonyId && !!ownColony(s, s.bodies[id].colonyId!)), finds: [], sites: starSites(s, x) }))
    : [];
  const mindOf = MIND_SORT[sort];
  const score = (x: StarRow) => x.best?.v?.score ?? (mindOf ? (x.sites[mindOf as Need]?.v.score ?? -1e9) : -1e9);
  const systems = [...withWorlds, ...deepOnly].sort(
    (x, y) =>
      (sort === 'type'
        ? typeRank(x.sys) - typeRank(y.sys)
        : Number(isBeacon(s, y.sys)) - Number(isBeacon(s, x.sys)) ||
          (mindOf ? score(y) - score(x) : sort === 'hab' ? (y.best?.hab ?? -1) - (x.best?.hab ?? -1) : sort === 'room' ? y.room - x.room : sort === 'near' ? x.ly - y.ly : x.sys.name.localeCompare(y.sys.name))) || x.ly - y.ly,
  );
  // the measure the list is sorted by, marked in every row's strip (the distance when nearest first)
  const marked: Need | null = sort === 'hab' || sort === 'room' ? 'kin' : (MIND_SORT[sort] as Need | undefined) ?? null;
  const best = bestOf(bySystem ? systems.map((x) => x.sites) : rows.map((r) => r.sites));
  const dist = (ly: number) => <span class={`mark${sort === 'near' ? ' sorted' : ''}`}>{formatDistance(ly)}</span>;
  const L = turnStep(s).turnLength;
  const sorts: [WorldSort, string, string][] = [
    ['hab', 'Habitable', 'Best for Kin: habitability × vitality'],
    ['room', 'Room', 'Most room for Kin without domes'],
    ['echoes', 'Power', 'Best for Echoes and the Chorus: the energy a settlement there could collect each turn at the Tide'],
    ['lattice', 'Matter', 'Best for the Lattice: the matter its mines, skimmers and lifters could raise each turn at the Tide'],
    ['coldminds', 'Lasting', 'Best for Coldminds: the worlds that will last longest before falling into their dead stars, or their black holes evaporate'],
    ['type', 'Type', 'By the kind of star: black holes, neutron stars, white and brown dwarfs, then the rest, nearest first within each'],
    ['near', 'Nearest', 'Nearest to the capital'],
    ['name', 'Name', 'Alphabetical'],
  ];
  return (
    <>
      <div class="row wrap" style={{ gap: '4px', marginBottom: '6px' }}>
        <div class="seg" role="group" aria-label="Show">
          <button class={`btn small ${!bySystem ? 'primary' : ''}`} onClick={() => setBySystem(false)} data-tip="Every charted world on its own line">
            Planets
          </button>
          <button class={`btn small ${bySystem ? 'primary' : ''}`} onClick={() => setBySystem(true)} data-tip="One line per star: its best world, total room and discoveries">
            Systems
          </button>
        </div>
        {sorts.map(([k, label, tip]) => (
          <button key={k} class={`btn small ghost ${sort === k ? 'on' : ''}`} onClick={() => setSort(k)} data-tip={tip}>
            {label}
          </button>
        ))}
        <span class="grow" />
        <button class={`btn small ghost ${findsOnly ? 'on' : ''}`} onClick={() => setFindsOnly(!findsOnly)} data-tip="Only worlds where a survey turned up something remarkable">
          With discoveries
        </button>
        <button class={`btn small ghost ${open ? 'on' : ''}`} onClick={() => setOpen(!open)} data-tip="Hide the worlds we have already settled">
          Unsettled only
        </button>
      </div>
      {(bySystem ? systems.length : rows.length) === 0 && <p class="dim">{findsOnly ? 'No discoveries among these worlds yet. Surveys turn one up now and then.' : 'No worlds charted yet. Send a ship to survey a star.'}</p>}
      {bySystem ? (
        <div class="list">
          {systems.map(({ sys, ly, worlds, best: top, room, living, settled, finds, sites }) => (
            <div key={sys.id} class="list-item world-row" style={{ flexWrap: 'wrap' }} {...pressable(() => goToSystem(sys.id))}>
              <span class="grow">
                {sys.name} <span class="faint">{primaryName(sys.primary)}</span>
                <StateChip s={s} sys={sys} L={L} />
                {isBeacon(s, sys) && <span class="chip boon" style={{ marginLeft: '6px' }} data-tip={BEACON_TIP}>collision star</span>}
                {settled && <span class="chip neon" style={{ marginLeft: '6px' }}>settled</span>}
                {finds.map((t) => (
                  <span key={t} class="chip" style={{ marginLeft: '6px' }} data-tip={TRAIT_NAME[t][1]}>{TRAIT_NAME[t][0]}</span>
                ))}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {top ? (
                    <>
                      {worlds} world{worlds === 1 ? '' : 's'}
                      {living ? ` · ${living} living` : ''} · best: {top.b.name} · <span data-tip="Room for Kin across all its worlds, without domes or warrens">{room > 0 ? `${room} Kin room in all` : 'domes only'}</span>
                    </>
                  ) : (
                    <span data-tip="No worlds left, or none to begin with: only the habitats of its Deep">no worlds, only its Deep</span>
                  )}{' '}
                  · {dist(ly)}
                </div>
              </span>
              {send && <SendButton s={s} f={send} sys={sys} />}
              <SiteStrip s={s} sites={sites} best={best} active={marked} />
            </div>
          ))}
        </div>
      ) : (
        <div class="list">
          {rows.map(({ b, sys, c, ly, finds, sites }) => (
            <div key={b.id} class="list-item world-row" style={{ flexWrap: 'wrap' }} {...pressable(() => goToBody(b))}>
              <span class="grow">
                {b.name} <span class="faint">{bodyKindName(s, b)}</span>
                {isBeacon(s, sys) && <span class="chip boon" style={{ marginLeft: '6px' }} data-tip={BEACON_TIP}>collision star</span>}
                {b.colonyId && ownColony(s, b.colonyId) && <span class="chip neon" style={{ marginLeft: '6px' }}>settled</span>}
                {finds.map((t) => (
                  <span key={t} class="chip" style={{ marginLeft: '6px' }} data-tip={TRAIT_NAME[t][1]}>{TRAIT_NAME[t][0]}</span>
                ))}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {sys.name}
                  {sort === 'type' ? ` (${primaryName(sys.primary)})` : ''} · {dist(ly)}
                  {c ? ` · ${c.day !== undefined && kelvin(c.night!) !== kelvin(c.day) ? `${kelvin(c.night!)} to ${kelvin(c.day)}` : kelvin(c.mean)}` : ''}
                  {b.water !== undefined && b.kind !== 'gas_giant' ? ` · ${Math.round(b.water * 100)}% water` : ''}
                </div>
              </span>
              {send && <SendButton s={s} f={send} sys={sys} />}
              <SiteStrip s={s} sites={sites} best={best} active={marked} one />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** The black holes on our map (seen from afar or surveyed), not yet evaporated. */
function holesOnMap(s: GameState): StarSystem[] {
  return Object.values(s.systems).filter((x) => (x.primary.kind === 'black_hole' || x.primary.kind === 'smbh') && !x.gone && (s.civ.known[x.id] ?? 0) > 0);
}

/**
 * The Black Hole Age's black holes on our map, the longest-lasting first (12 Oct, the player: "an
 * option to see black holes by their lifetime ... handy during the late black hole era"): how long
 * each has before it evaporates, in years and in turns at this pace, its mass, what a Hawking
 * Collector gathers there, its spin, and who is there. In this age they are the last sources, and
 * they go one by one, the lightest first.
 */
function HolesList({ s, send }: { s: GameState; send?: Fleet }) {
  void rev.value;
  const cap = colonies(s).find((c) => c.id === s.civ.capitalId);
  const home = s.systems[cap?.systemId ?? s.civ.homeSystemId];
  const ours = new Set(colonies(s).map((c) => c.systemId));
  const rows = holesOnMap(s)
    .map((sys) => ({ sys, at: sys.primary.evaporateAt ?? Infinity, ly: distLy(home, sys) }))
    .sort((a, b) => b.at - a.at || a.ly - b.ly);
  const turns = turnsUntilAll(s, rows.map((r) => r.at));
  const worldsOf = (sys: StarSystem) => sys.bodies.filter((id) => s.bodies[id] && !s.bodies[id].dissolved && s.bodies[id].kind !== 'deep').length;
  const others = (sys: StarSystem) => (s.civ.known[sys.id] === 2 ? Object.values(s.survivors).find((v) => v.alive && v.systems.includes(sys.id)) : undefined);
  const chipGap = { marginLeft: '6px' };
  return (
    <>
      <p class="dim" style={{ fontSize: '13.5px', margin: '0 0 6px' }}>
        {inAge(s, ['blackhole']) ? 'The last sources. ' : ''}Each black hole lasts until its Hawking radiation has carried off all its mass: about 2×10⁶⁷ years for one of a Sun, a thousand times longer for ten, so they go the lightest first, each in a last burst. What is settled at one drifts on after it, with nothing left there to draw on.
      </p>
      <div class="list">
        {rows.map(({ sys, at, ly }, i) => {
          const p = sys.primary;
          const known = s.civ.known[sys.id] ?? 0;
          const worlds = worldsOf(sys);
          const v = others(sys);
          const n = turns[i];
          const hawking = hawkingLight(p, s.years);
          const province = s.provinces.find((x) => x.id === sys.provinceId)?.name ?? '';
          return (
            <div key={sys.id} class="list-item world-row" {...pressable(() => goToSystem(sys.id))}>
              <span class="grow">
                {sys.name} {province !== sys.name && <span class="faint">{province}</span>}
                {ours.has(sys.id) && <span class="chip neon" style={chipGap}>settled</span>}
                {known < 2 && <span class="chip warn" style={chipGap}>not surveyed</span>}
                {swarmSeenAt(s, sys.id) && <span class="chip danger" style={chipGap} data-tip={SWARM_TIP}>swarm</span>}
                {nestSeenAt(s, sys.id) && <span class="chip" style={chipGap} data-tip={NEST_TIP}>nest asleep</span>}
                {v && (
                  <span class="chip" style={{ ...chipGap, color: v.color, borderColor: v.color }} data-tip={v.contact ? `${v.name} live there` : 'Someone lives there'}>
                    {v.contact ? v.name : 'someone lives there'}
                  </span>
                )}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {solarMass(p.mass)} M☉ · {known === 2 ? (worlds ? `${worlds} world${worlds === 1 ? '' : 's'}` : 'only its Deep') : 'worlds not charted'} · {formatDistance(ly)}
                  {p.spinMax > 0 ? <span data-tip="What is left of its spin, which Penrose Harvesters draw on and Horizon Vaults store energy in. It does not come back."> · spin {Math.round((p.spin / p.spinMax) * 100)}%</span> : ''}
                  {hawking > 0 ? <span data-tip="What a Hawking Collector gathers here this turn compared with its rating: a hole glows brighter as it shrinks."> · Hawking ×{mult(hawking)}</span> : ''}
                </div>
              </span>
              <span class="mono" style={{ fontSize: '13.5px', textAlign: 'right', minWidth: '84px' }}>
                <span class={n <= 1 ? 'warn' : 'good'} data-tip={`It evaporates in ${formatYears(at - s.years)}.`}>{formatYearsShort(at - s.years)}</span>
                <div
                  class={n <= 1 ? 'warn' : 'faint'}
                  style={{ fontSize: '12.5px' }}
                  data-tip={n <= 1 ? 'At this pace it evaporates during this turn.' : isFinite(n) ? `At this pace it lasts ${n} turns, counting this one, and evaporates during the last of them.` : 'At this pace it lasts longer than we can foresee.'}
                >
                  {n <= 1 ? 'goes this turn' : isFinite(n) ? `${n} turns left` : 'many turns left'}
                </div>
              </span>
              {send && <SendButton s={s} f={send} sys={sys} />}
            </div>
          );
        })}
      </div>
    </>
  );
}

/**
 * The Degenerate Age's collision stars on our map, the longest-burning first: how long each has
 * left at this pace, what its light is worth, and who is there. Turns in this age can outlast a
 * collision star's whole life, so many light and go out within one; those keep the name until the
 * turn ends and are listed apart, without light.
 */
/** The new stars of the Degenerate Age: collision stars (brown dwarfs merging), helium stars and helium giants (white dwarfs merging). */
const NEW_STARS = new Set<PrimaryKind>(['collision_star', 'helium_star', 'helium_giant']);

/** Every new star on our map, alight or gone out within the last turn (it settles into a dwarf as the turn ends). */
function newStarsOnMap(s: GameState): StarSystem[] {
  return Object.values(s.systems).filter((x) => NEW_STARS.has(x.primary.kind) && !x.gone && (s.civ.known[x.id] ?? 0) > 0);
}

/** A new star still alight (a collision star alight is a beacon: isBeacon). */
function newStarLit(s: GameState, sys: StarSystem): boolean {
  return calendarEra(s) === 'degenerate' && (sys.primary.diesAt ?? 0) > s.years;
}

/**
 * The Collision stars tab: every new star on our map, the collision stars and (26 Oct, the player:
 * "collision stars should show in the list even if theyre one turn helium burnouts") the helium
 * stars and giants of merging white dwarfs, alight or gone out within the last turn.
 */
function BeaconsList({ s, send }: { s: GameState; send?: Fleet }) {
  void rev.value;
  const cap = colonies(s).find((c) => c.id === s.civ.capitalId);
  const home = s.systems[cap?.systemId ?? s.civ.homeSystemId];
  const ours = new Set(colonies(s).map((c) => c.systemId));
  const L = turnStep(s).turnLength;
  const stars = newStarsOnMap(s);
  const kindOf = (sys: StarSystem) => (sys.primary.kind === 'collision_star' ? null : <span class="faint"> · {primaryName(sys.primary)}</span>);
  const burning = stars
    .filter((x) => newStarLit(s, x))
    .map((sys) => {
      const dies = sys.primary.diesAt ?? s.years;
      return { sys, left: dies - s.years, turns: turnsUntilYears(s, dies), light: sourceLight(s, sys, s.years, isFinite(L) ? L : 0).light, ly: distLy(home, sys) };
    })
    .sort((a, b) => b.left - a.left || a.ly - b.ly);
  const out = stars
    .filter((x) => !newStarLit(s, x))
    .map((sys) => ({ sys, life: (sys.primary.diesAt ?? 0) - (sys.primary.bornAt ?? Infinity), ly: distLy(home, sys) }))
    .sort((a, b) => a.ly - b.ly);
  const kept = starClock(s);
  const worldsOf = (sys: StarSystem) => sys.bodies.filter((id) => s.bodies[id] && !s.bodies[id].dissolved && s.bodies[id].kind !== 'deep').length;
  const others = (sys: StarSystem) => (s.civ.known[sys.id] === 2 ? Object.values(s.survivors).find((v) => v.alive && v.systems.includes(sys.id)) : undefined);
  const chipGap = { marginLeft: '6px' };
  return (
    <>
      {burning.length === 0 ? (
        <p class="dim">
          {s.eta >= 21
            ? 'No collision star is burning on our map, and no more will light: the galaxy has evaporated, and brown dwarfs no longer meet.'
            : 'No collision star is burning on our map. Now and then two brown dwarfs, each too small to burn hydrogen, collide and merge into a body heavy enough to burn it: a small red star that shines for one to ten trillion years. While one burns it heads every list of destinations, and its name shows on the galaxy map with a ✦.'}
        </p>
      ) : (
        <p class="dim" style={{ fontSize: '13.5px', margin: '0 0 6px' }}>
          Small red stars lit by colliding brown dwarfs, and helium stars lit by merging white dwarfs: in this age nothing else nearby shines like them, and none lasts. The longest-burning first.
        </p>
      )}
      <div class="list">
        {burning.map(({ sys, left, turns, light, ly }) => {
          const known = s.civ.known[sys.id] ?? 0;
          const worlds = worldsOf(sys);
          const v = others(sys);
          return (
            <div key={sys.id} class="list-item world-row" {...pressable(() => goToSystem(sys.id))}>
              <span class="grow">
                <span class="boon">✦</span> {sys.name} <span class="faint">{s.provinces.find((p) => p.id === sys.provinceId)?.name ?? ''}</span>
                {kindOf(sys)}
                {kept?.systemId === sys.id && (
                  <span class="chip neon" style={chipGap} data-tip={`We are keeping time with it: turn ${kept.turn} of ${kept.of}, each a sixth of what was left of its life, whatever the pace.`}>
                    keeping time
                  </span>
                )}
                {kept?.nextId === sys.id && (
                  <span class="chip neon" style={chipGap} data-tip={`When the clock of ${kept.system} runs out, in ${kept.left} turn${kept.left === 1 ? '' : 's'}, we keep time with this one: six turns.`}>
                    next
                  </span>
                )}
                {ours.has(sys.id) && <span class="chip neon" style={chipGap}>settled</span>}
                {known < 2 && <span class="chip warn" style={chipGap}>not surveyed</span>}
                {swarmSeenAt(s, sys.id) && <span class="chip danger" style={chipGap} data-tip={SWARM_TIP}>swarm</span>}
                {nestSeenAt(s, sys.id) && <span class="chip" style={chipGap} data-tip={NEST_TIP}>nest asleep</span>}
                {v && (
                  <span class="chip" style={{ ...chipGap, color: v.color, borderColor: v.color }} data-tip={v.contact ? `${v.name} live there` : 'Someone lives there'}>
                    {v.contact ? v.name : 'someone lives there'}
                  </span>
                )}
                <div class="faint" style={{ fontSize: '12.5px' }}>
                  {known === 2 ? `${worlds} world${worlds === 1 ? '' : 's'}` : 'worlds not charted'} · {formatDistance(ly)} · {formatYears(left)} of light left
                </div>
              </span>
              <span class="mono" style={{ fontSize: '13.5px', textAlign: 'right', minWidth: '84px' }}>
                <span class="good" data-tip="How much a light collector here gathers this turn compared with its rating.">×{light < 1 ? light.toFixed(2) : n1(light)} light</span>
                <div
                  class={turns <= 1 ? 'warn' : 'faint'}
                  style={{ fontSize: '12.5px' }}
                  data-tip={`${
                    turns <= 1
                      ? 'At this pace it goes out during this turn, so collectors catch its light for only part of it.'
                      : isFinite(turns)
                        ? `At this pace it gives light for ${turns} turns, counting this one, and goes out during the last of them.`
                        : 'At this pace it burns for longer than we can foresee.'
                  } ${formatYears(left)} of light left.`}
                >
                  {turns <= 1 ? 'goes out this turn' : isFinite(turns) ? `${turns} turns left` : 'many turns left'}
                </div>
              </span>
              {send && <SendButton s={s} f={send} sys={sys} />}
            </div>
          );
        })}
      </div>
      {out.length > 0 && (
        <div class="section" style={{ marginTop: '10px' }}>
          <h3>
            Already out <span class="faint" style={{ letterSpacing: 0, textTransform: 'none', fontFamily: 'var(--f-ui)', fontWeight: 400 }}>· lit and went out within the last turn</span>
          </h3>
          <p class="dim" style={{ fontSize: '13.5px', margin: '0 0 6px' }}>
            The last turn spanned {formatYears(s.turnLength)}, longer than {out.length === 1 ? 'this star' : 'these stars'} burned. Their light is gone; at the end of this turn each settles into {s.years >= DWARF_COLD_AT ? 'a black dwarf: this late in the age a turn outlasts its cooling' : 'a white dwarf'}.
          </p>
          <div class="list">
            {out.map(({ sys, life, ly }) => (
              <div key={sys.id} class="list-item world-row" {...pressable(() => goToSystem(sys.id))}>
                <span class="grow faint">
                  {sys.name} <span>{s.provinces.find((p) => p.id === sys.provinceId)?.name ?? ''}</span>
                  {kindOf(sys)}
                  <div style={{ fontSize: '12.5px' }}>
                    {life > 0 ? `burned for ${formatYears(life)} · ` : ''}{formatDistance(ly)}
                  </div>
                </span>
                <span class="mono faint" style={{ fontSize: '12.5px' }}>out</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
