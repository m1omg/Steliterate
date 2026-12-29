import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import { SHIP_BY_ID } from '../../game/data/ships';
import { EVENT_BY_ID, choiceHint, choiceOk, choiceShown } from '../../game/data/events';
import { DARK_ENDING, ENDURANCE_ENDING, VACUUM_EPILOGUE, WORKS } from '../../game/data/works';
import { ageIntro, ERA_BY_ID, formatEta, formatYears } from '../../game/eras';
import { answerEvent } from '../../game/sim/actions';
import { fleets, threadTotals, totalPops } from '../../game/sim/util';
import type { Body, EraId, GameState, PendingEvent } from '../../game/types';
import { THREADS } from '../../game/types';
import { THREAD_DEFS } from '../../game/data/threads';
import { music } from '../../audio/music';
import { sfx } from '../../audio/sfx';
import { n0 } from '../fmt';
import { bump, engine, hudPrefs, modal, rev, revealing, screen, selection, setHudPrefs, view } from '../store';
import { pivotToSystem } from './Lists';
import { Icon } from '../Icon';
import { ModalFrame } from './Frame';
import { fateOf } from '../../game/fate';
import { isVacuumEnding, outcomeKind, vacuumOf } from '../../game/vacuum';
import { useFocusOnOpen, useOpenAtTop, useWholeScroll } from '../a11y';

// Art plates live in art/<name>.webp. Until one exists the plate is a graded gradient. An event
// with a painting of its own (art/events/<plate>.webp) shows it over its era's, which stays
// underneath in case it fails to load.
const ART_TINT: Record<string, string> = {
  dusk: '#3a1a10',
  degenerate: '#141c2c',
  blackhole: '#1c1430',
  dark: '#0c0d10',
  flare: '#4a1c0c',
  ruins: '#241c16',
  hunger: '#2a0e0c',
  sleepers: '#10202a',
  survivor: '#1e1a14',
  slow: '#161a28',
};

export function Plate({ art, plate, height = 220 }: { art: string; plate?: string; height?: number }) {
  const tint = ART_TINT[art] ?? '#15141a';
  const own = plate ? `url(art/events/${plate}.webp), ` : '';
  return (
    <div
      class="event-art"
      style={{
        height: `${height}px`,
        backgroundImage: `${own}url(art/${art}.webp), radial-gradient(ellipse at 70% 40%, ${tint}, #050507 75%)`,
      }}
      aria-hidden="true"
    />
  );
}

/** Events about the homeworld and its star, which carry no place of their own. */
const AT_HOME = new Set(['dynamo_fails', 'first_night', 'comet']);

/** The star an event is about, if it is about one we can see. */
function eventSystem(s: GameState, p: PendingEvent): string | null {
  const d = p.data;
  const home = Object.values(s.bodies).find((b) => b.traits.includes('homeworld'));
  // the derelict ark was found by one of our probes: wherever a survey ship is
  const probe = fleets(s).find((f) => f.ships.some((x) => SHIP_BY_ID[x.cls]?.survey));
  const id =
    (typeof d.systemId === 'string' && d.systemId) ||
    (typeof d.bodyId === 'string' && s.bodies[d.bodyId]?.systemId) ||
    (typeof d.colonyId === 'string' && s.colonies[d.colonyId]?.systemId) ||
    (AT_HOME.has(p.defId) && (home?.systemId ?? s.civ.homeSystemId)) ||
    (p.defId === 'derelict_ark' && probe && (probe.at ?? probe.to ?? probe.from)) ||
    null;
  return id && s.systems[id] && !s.systems[id].gone && (s.civ.known[id] ?? 0) > 0 ? id : null;
}

/** Swing the view to the star an event is about (and select it). */
function showEventStar(s: GameState, id: string) {
  if (!s.systems[id] || s.systems[id].gone) return;
  selection.value = { kind: 'system', id };
  engine()?.select(id);
  pivotToSystem(id);
}

/** Narrative events waiting for a decision. The first pending one is shown. */
/** The outcome of the last event choice, shown before the next event. */
export const eventResult = signal<{ title: string; text: string } | null>(null);

/** A discovery's report, opened again from its world. */
export const loreView = signal<{ defId: string; bodyId: string } | null>(null);

/** The survey reports of one world (its ruins and remarkable finds), with what we chose. */
export function worldFinds(s: GameState, b: Body): { defId: string; title: string; choice: string | null }[] {
  const ids: string[] = [];
  if (b.relic && b.relic.state !== 'hidden') ids.push(`relic_${b.relic.kind}`);
  for (const t of b.traits) if (EVENT_BY_ID[`anom_${t}`]) ids.push(`anom_${t}`);
  return ids
    .filter((id) => EVENT_BY_ID[id])
    .map((id) => {
      const def = EVENT_BY_ID[id];
      let choice = b.lore?.[id] ?? null;
      if (!choice && !s.civ.pending.some((p) => p.defId === id && p.data.bodyId === b.id)) {
        // older games did not keep it with the world: look for it in the Record
        const e = s.civ.log.find((l) => l.kind === 'event' && l.text.startsWith(`${def.title}: `));
        if (e) choice = e.text.slice(def.title.length + 2).replace(/\.$/, '');
      }
      return { defId: id, title: def.title, choice };
    });
}

export function LoreModal({ s }: { s: GameState }) {
  void rev.value;
  const v = loreView.value;
  const head = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useFocusOnOpen(head, v ? `${v.defId}:${v.bodyId}` : null);
  const whole = useWholeScroll(box, '.event-art', '.modal-body');
  const def = v ? EVENT_BY_ID[v.defId] : null;
  const b = v ? s.bodies[v.bodyId] : null;
  if (!v || !def || !b) return null;
  let text = '';
  try {
    text = def.text(s, { bodyId: b.id, systemId: b.systemId });
  } catch {
    text = '…';
  }
  const find = worldFinds(s, b).find((f) => f.defId === v.defId);
  const pending = s.civ.pending.some((p) => p.defId === v.defId && p.data.bodyId === b.id);
  const close = () => (loreView.value = null);
  return (
    <div class="modal-wrap" onClick={(e) => e.target === e.currentTarget && close()}>
      <div ref={box} class={`modal panel narrow event${whole ? ' whole' : ''}`} role="dialog" aria-modal="true" aria-label={def.title}>
        <Plate art={def.art} plate={def.plate} />
        <div class="modal-body scroll" style={{ marginTop: '-60px', position: 'relative' }}>
          <div class="eyebrow">Survey report · {b.name}, {s.systems[b.systemId]?.name}</div>
          <h1 ref={head} tabIndex={-1} class="event-title">
            {def.title}
          </h1>
          <p class="event-text">{text}</p>
          <p class="dim" style={{ fontSize: '14.5px' }}>
            {find?.choice ? <>We chose: <span class="neon">{find.choice}</span>.</> : pending ? 'We have not decided yet.' : 'What we chose then is no longer in the Record.'}
          </p>
          <div class="row" style={{ justifyContent: 'flex-end', marginTop: '10px' }}>
            <button class="btn primary" onClick={close}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventModal({ s }: { s: GameState }) {
  void rev.value; // mutable game state: re-render on every change
  const result = eventResult.value;
  const top = s.civ.pending[0];
  // an event waits while a survey reveal flies through a system (24 Oct, the player: "the planet
  // exploration popup occurs while it's showing all the planets"): the flight's caption already
  // names what was found on each world, and the cards come after it, or once it is skipped
  // and while one is about to begin: an event about a system just charted lets its reveal play first
  // (1 Nov, the player: "make sure that the exploration occurs first and then the event slide"),
  // as does a system opened as the turn ends (Settings: Open charted systems)
  const sysTop = top && !result ? eventSystem(s, top) : null;
  const revealFirst = !!sysTop && !!s.systems[sysTop] && !s.systems[sysTop].gone && hudPrefs.value.eventPivot && view.value === 'system' && !!engine()?.revealWaiting(sysTop);
  const flying = !!revealing.value || !!engine()?.revealAhead || revealFirst;
  // each event takes focus on its title (never a choice: a stray Enter must not choose)
  const head = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useFocusOnOpen(head, flying ? 'reveal' : result ? 'result' : top?.uid);
  const whole = useWholeScroll(box, '.event-art', '.modal-body');
  // most choices go straight on to the next event, in the same dialog: each opens at its top
  useOpenAtTop(box, '.modal-body', [top?.uid]);
  // as an event about a star opens, the view swings there behind it (not during a flight, which
  // has the camera: once it is over the view is in that system already)
  useEffect(() => {
    if (!top || eventResult.value || !hudPrefs.value.eventPivot || revealing.peek() || (engine()?.revealAhead && !revealFirst)) return;
    const id = eventSystem(s, top);
    if (id) showEventStar(s, id);
  }, [top?.uid]);
  if (flying && !result) return null;
  if (result) {
    return (
      <ModalFrame title={result.title} narrow closable={false} foot={<button class="btn primary" onClick={() => (eventResult.value = null)}>Continue</button>}>
        <p class="event-text">{result.text}</p>
      </ModalFrame>
    );
  }
  const p = s.civ.pending[0];
  if (!p) return null;
  const def = EVENT_BY_ID[p.defId];
  if (!def) return null;
  let text = '';
  try {
    text = def.text(s, p.data);
  } catch {
    text = '…';
  }
  const sysId = eventSystem(s, p);
  const pivot = !!sysId && hudPrefs.value.eventPivot;
  return (
    <div class="modal-wrap">
      <div ref={box} class={`modal panel narrow event${whole ? ' whole' : ''}`} role="dialog" aria-modal="true" aria-label={def.title}>
        <Plate art={def.art} plate={def.plate} />
        <div class="modal-body scroll" style={{ marginTop: '-60px', position: 'relative' }}>
          <div class="eyebrow">{ERA_BY_ID[s.era].name} · turn {s.turn}</div>
          <h1 ref={head} tabIndex={-1} class="event-title">
            {def.title}
          </h1>
          <p class="event-text">{text}</p>
          <div class="col" style={{ gap: '6px', marginTop: '12px' }}>
            {def.choices.map((c, i) => {
              // (one not offered is not there at all: the dark choice at a falling world, say)
              if (!choiceShown(c, s, p.data)) return null;
              let ok = true;
              let hint = '';
              try {
                ok = choiceOk(c, s, p.data);
                hint = choiceHint(c, s, p.data);
              } catch {
                ok = false;
              }
              return (
                <button
                  key={i}
                  class="btn choice"
                  disabled={!ok}
                  onClick={() => {
                    const r = answerEvent(s, p.uid, i);
                    sfx('select');
                    bump();
                    if (r.text) eventResult.value = { title: def.title, text: r.text };
                    if (pivot && sysId) showEventStar(s, sysId);
                  }}
                >
                  <span>{c.label}</span>
                  {hint && <span class="h">{hint}</span>}
                </button>
              );
            })}
          </div>
          {sysId && (
            <label class="check-row">
              <input type="checkbox" checked={hudPrefs.value.eventPivot} onChange={(e) => setHudPrefs({ eventPivot: (e.target as HTMLInputElement).checked })} />
              <Icon name="focus" /> Show {s.systems[sysId].name} (now and after choosing)
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

/** An age's painting: the Twilight Interregnum has none of its own, and shows the Dusk's. */
const ageArt = (era: EraId) => (era === 'interregnum' ? 'dusk' : era);

export function EraIntro({ s }: { s: GameState }) {
  const era = ERA_BY_ID[s.era];
  // its title takes the focus, as every window's does
  const title = useRef<HTMLHeadingElement>(null);
  useFocusOnOpen(title, s.era);
  return (
    <div class="crossing" role="dialog" aria-modal="true" aria-label={era.name}>
      <div class="crossing-art" style={{ backgroundImage: `url(art/${ageArt(s.era)}.webp)` }} />
      <div class="crossing-body">
        <div class="from">{era.numeral} · {era.science}</div>
        <h1 ref={title} tabIndex={-1}>
          {era.name}
        </h1>
        <p class="intro">{ageIntro(s.era, fateOf(s), !!s.settings.interregnum)}</p>
        <p class="dim" style={{ fontSize: '14.5px', maxWidth: '60ch' }}>
          η {formatEta(s.eta, s.era)}: {formatYears(s.years, s.eta)} since the Big Bang. Keep your people alive through what is coming. Every turn covers more time than the last.
        </p>
        <button
          class="btn primary"
          style={{ minWidth: '220px', minHeight: '44px' }}
          onClick={() => {
            modal.value = null;
            music.setEra(s.era);
            sfx('click');
          }}
        >
          Begin
        </button>
      </div>
    </div>
  );
}

export function CrossingScreen({ s }: { s: GameState }) {
  const r = s.civ.crossing;
  const title = useRef<HTMLHeadingElement>(null);
  useFocusOnOpen(title, r?.title ?? r?.to);
  if (!r) return null;
  const to = ERA_BY_ID[r.to];
  const from = ERA_BY_ID[r.from];
  return (
    <div class="crossing" role="dialog" aria-modal="true" aria-label={to.name}>
      <div class="crossing-art" style={{ backgroundImage: `url(art/${r.to}.webp)` }} />
      <div class="crossing-body">
        <div class="from">{r.from === r.to ? from.name : `The end of ${from.name}${r.title ? ` · ${r.title}` : ''}`}</div>
        <h1 ref={title} tabIndex={-1}>
          {r.from === r.to && r.title ? r.title : to.name}
        </h1>
        <p class="intro">{r.intro ?? to.intro}</p>
        <div class="row wrap" style={{ gap: '18px', justifyContent: 'center' }}>
          <div>
            <div class="eyebrow">People</div>
            <div class={`mono ${r.popsAfter < r.popsBefore ? 'bad' : 'good'}`} style={{ fontSize: '20px' }}>
              {n0(r.popsBefore)} → {n0(r.popsAfter)}
            </div>
          </div>
          <div>
            <div class="eyebrow">Settlements</div>
            <div class={`mono ${r.coloniesAfter < r.coloniesBefore ? 'bad' : 'good'}`} style={{ fontSize: '20px' }}>
              {r.coloniesBefore} → {r.coloniesAfter}
            </div>
          </div>
        </div>
        <div class="lines panel" style={{ padding: '12px 16px', width: '100%' }}>
          {r.lines.map((l, i) => (
            <div key={i} class={l.kind === 'bad' ? 'bad' : l.kind === 'good' ? 'good' : 'dim'}>
              {l.text}
            </div>
          ))}
        </div>
        <button
          class="btn primary"
          style={{ minWidth: '220px', minHeight: '44px' }}
          onClick={() => {
            s.civ.crossing = null;
            modal.value = s.civ.outcome ? { kind: 'outcome' } : null;
            music.setEra(s.era);
            sfx('click');
            bump();
          }}
        >
          Go on
        </button>
      </div>
    </div>
  );
}

const DEFEAT_TEXT: Record<string, string> = {
  Silence: 'The last of you went quiet. The settlements cooled, the archives stopped answering, and the light of your worlds kept travelling outward for a while after there was no one left to send it.',
  'The Will Fails': 'You did not run out of energy. You ran out of reasons. One by one the Threads chose to stop, and the reserve sat full and unused in the dark.',
  'The Fade': 'Every cycle in the dark cost a little of who you were. At the end, the pattern was too thin to hold. Something still runs where you used to be, but it is not you.',
  Conquered: 'The last of your settlements fell in a war. Some of your people live on among those who took them, counted as theirs now. Whatever you meant to become in the dark, you will not become it.',
};

export function OutcomeScreen({ s }: { s: GameState }) {
  const o = s.civ.outcome;
  const title = useRef<HTMLHeadingElement>(null);
  useFocusOnOpen(title, o?.ending);
  if (!o) return null;
  // (a fallen vacuum is a defeat, also in a game finished while it still counted as Endurance: vacuum.ts)
  const kind = outcomeKind(o);
  const work = WORKS.find((w) => w.ending === o.ending);
  const epilogue = work ? (work.epilogueFor?.[vacuumOf(s)] ?? work.epilogue) : (VACUUM_EPILOGUE[o.ending] ?? (kind === 'dark' ? DARK_ENDING.epilogue : kind === 'endurance' ? ENDURANCE_ENDING.epilogue : DEFEAT_TEXT[o.ending] ?? ''));
  // the vacuum has fallen: no one remains, of us or of the others, whatever went through
  const fell = isVacuumEnding(o.ending) || work?.waits === 'wall';
  const totals = threadTotals(s);
  const people = totalPops(s);
  const fates = Object.values(s.survivors);
  // (as the films' cards say it; until 27 Dec a victory was "An ending" and a defeat "The end")
  const head = kind === 'victory' ? 'Victory' : kind === 'dark' ? 'The dark ending' : kind === 'endurance' ? 'Endurance' : 'Defeat';
  return (
    <div class="crossing" role="dialog" aria-modal="true" aria-label={o.ending}>
      <div class="crossing-art" style={{ backgroundImage: `url(art/${kind === 'dark' ? 'hunger' : ageArt(s.era)}.webp)` }} />
      <div class="crossing-body">
        <div class="from">{head} · turn {o.turn} · <span class="greek">η</span> {formatEta(o.eta, s.era)}</div>
        <h1 ref={title} tabIndex={-1} class={kind === 'defeat' || kind === 'dark' ? 'bad' : ''}>
          {o.ending}
        </h1>
        <p class="intro">{epilogue}</p>
        <div class="lines panel" style={{ padding: '12px 16px', width: '100%' }}>
          <div class="dim">
            You endured {formatYears(s.years, s.eta)} and {s.turn} turns. {fell ? `${people} of you were left as the vacuum fell` : `${people} of you remain`}
            {people > 0 ? `: ${THREADS.filter((t) => totals[t] > 0).map((t) => `${totals[t]} ${THREAD_DEFS[t].name}`).join(', ')}` : ''}.
          </div>
          {fates.map((f) => (
            <div key={f.id} class={f.fate === 'saved' || f.fate === 'absorbed' ? 'good' : f.fate === 'seized' || f.fate === 'devoured' || f.fate === 'destroyed' ? 'bad' : 'dim'}>
              {f.name}: {f.alive ? (fell ? 'there until the vacuum fell' : 'still out there') : f.fate === 'saved' ? 'saved' : f.fate === 'absorbed' ? 'lives on within you' : f.fate === 'seized' ? 'taken by force' : f.fate === 'devoured' ? 'devoured' : f.fate === 'transcended' ? 'went beyond' : f.fate === 'hungered' ? 'became the Hunger' : f.fate === 'destroyed' ? 'destroyed by you' : f.fate === 'conquered' ? 'conquered by another' : 'faded'}
            </div>
          ))}
        </div>
        <div class="row wrap" style={{ gap: '8px', justifyContent: 'center' }}>
          <button class="btn" onClick={() => (modal.value = null)}>
            Look around
          </button>
          <button
            class="btn primary"
            onClick={() => {
              modal.value = null;
              screen.value = 'menu';
              music.setMood('menu');
            }}
          >
            Main menu
          </button>
        </div>
      </div>
    </div>
  );
}
