import { effect } from '@preact/signals';
import { render } from 'preact';
// exponents drawn as raised digits of the font around them (before anything renders)
import './ui/sup';
import { newGame } from './game/newGame';
import { orderFleet } from './game/sim/actions';
import { endTurn } from './game/sim/turn';
import { autoPlay } from './game/auto';
import { exportCode, importCode, loadGame, moveSlotsToDb, saveGame } from './game/save';
import type { GameState } from './game/types';
import { audio, installUnlock, setVolumes } from './audio/core';
import { music } from './audio/music';
import { sfx } from './audio/sfx';
import { Engine } from './render/engine';
import type { Pickable } from './render/galaxyView';
import { App } from './ui/App';
import { PLAIN_MAX_SCALE, act, applyUiScale, bump, cycleViewMode, following, hoverStar, engine, game, hudPrefs, isPhone, lvFolded, mapHover, modal, notify, phoneMore, playFilm, saveSettings, screen, selection, revealing, revealsOn, setEngine, setFilmOverride, setRevealOverride, setViewMode, settings, sheetHint, sheetSize, targeting, toggleOrbits, touchInput, view } from './ui/store';
import { bodyKindName, primaryName } from './ui/labels';
import { doEndTurn, lastTurn, setSlowSlices } from './ui/turnflow';
import { startLoaded } from './ui/screens/Misc';
import { sendPicked } from './ui/screens/Lists';
import { guardTranslation } from './ui/translateGuard';
import { applyLowVision, trackKeyboard } from './ui/a11y';
import { buildSelected, nextTodo } from './ui/hud/Hud';
import { eventResult, loreView } from './ui/screens/Story';
import { STORE } from './keys';
import './ui/styles.css';
import { colonies, ownColony } from './game/sim/util';
import { hashSeed } from './game/rng';
import { FILMS, type FilmArgs, type FilmId, type FilmQuality } from './film/films';
import { FilmPlayer, askPainter } from './film/player';
import { cueOscillators, renderCue } from './film/cue';
import type { PaintJob } from './film/paintWorker';

const stage = document.getElementById('stage')!;
/** The star system a pick stands for: the star itself, the one a fleet is parked at, or a swarm's (where it is, or where it is going). */
function starOf(p: Pickable): string | null {
  if (p.kind === 'system') return p.id.startsWith('body:') ? null : p.id;
  if (p.kind === 'fleet') return game.value?.fleets[p.id]?.at ?? null;
  if (p.kind === 'swarm') {
    const sw = game.value?.swarms[p.id];
    return sw?.systemId ?? sw?.to ?? null;
  }
  return null;
}

/** What the pointer is on, in a few words: a star and its kind (and whether surveyed or ours), a world, a fleet, a swarm. */
function hoverName(p: Pickable): string {
  const g = game.value;
  if (!g) return '';
  if (p.kind === 'system' && p.id.startsWith('body:')) {
    const b = g.bodies[p.id.slice(5)];
    // (another civilization's settlement goes by its world's name)
    return b ? `${(b.colonyId && ownColony(g, b.colonyId)?.name) || b.name} · ${bodyKindName(g, b)}` : '';
  }
  if (p.kind === 'system') {
    const sys = g.systems[p.id];
    if (!sys) return '';
    const ours = colonies(g).some((c) => c.systemId === sys.id);
    return `${sys.name} · ${primaryName(sys.primary)}${ours ? ' · ours' : g.civ.known[sys.id] === 2 ? '' : ' · not surveyed'}`;
  }
  if (p.kind === 'fleet') {
    const f = g.fleets[p.id];
    return f ? `${f.name} · ${f.at && g.systems[f.at] ? `at ${g.systems[f.at].name}` : 'under way'}` : '';
  }
  if (p.kind === 'swarm') return g.swarms[p.id]?.tamed ? 'Tamed swarm' : 'Hunger swarm';
  return '';
}

const eng = new Engine(stage, {
  onPick(p, v, pointerType) {
    const t = targeting.value;
    // choosing a destination: a star, a fleet parked at one or a swarm means that star
    const dest = t && p ? starOf(p) : null;
    if (t && dest) {
      // a finger has no hover to show the trip first: the first tap shows it in the banner, a
      // second tap on the same star (or the banner's Send) sends
      if (pointerType && pointerType !== 'mouse' && hoverStar.value !== dest) {
        sfx('click');
        hoverStar.value = dest;
        return;
      }
      sendPicked(dest);
      return;
    }
    if (screen.value !== 'game') return;
    phoneMore.value = false;
    if (!p) {
      selection.value = null;
      eng.select(null);
      return;
    }
    // picked on the map: on a phone its sheet opens small, so the map stays in view (Drawer.tsx)
    if (isPhone()) sheetHint.mapKey = p.kind === 'system' ? (p.id.startsWith('body:') ? `body:${p.id.slice(5)}` : `system:${p.id}`) : `${p.kind}:${p.id}`;
    // on a touchscreen there is no double-click: tapping the selected star again looks inside
    const sel = selection.value;
    if (pointerType !== 'mouse' && p.kind === 'fleet' && sel?.kind === 'fleet' && sel.id === p.id) {
      sfx('select');
      eng.focusFleet(p.id);
      return;
    }
    if (v === 'galaxy' && pointerType !== 'mouse' && p.kind === 'system' && !p.id.startsWith('body:') && sel?.kind === 'system' && sel.id === p.id) {
      sfx('select');
      view.value = 'system';
      eng.showSystem(p.id);
      return;
    }
    sfx('select');
    if (p.kind === 'system') {
      if (p.id.startsWith('body:')) selection.value = { kind: 'body', id: p.id.slice(5) };
      else selection.value = { kind: 'system', id: p.id };
    } else selection.value = { kind: p.kind, id: p.id };
    // with a mouse a click only selects (double-click flies there); a tap flies at once
    eng.select(p.id, pointerType !== 'mouse');
    // on the galaxy map a picked star becomes the centre of the view (same zoom)
    if (v === 'galaxy' && p.kind === 'system' && !p.id.startsWith('body:')) eng.centreOn(p.id);
  },
  onHover(p, x, y) {
    // the magnifier mode names what is under the pointer, in large type beside it
    if (settings.value.lowVision) mapHover.value = p ? { text: hoverName(p), x, y } : null;
    if (!targeting.value) {
      if (hoverStar.value) hoverStar.value = null;
      return;
    }
    const id = p ? starOf(p) : null;
    if (hoverStar.value !== id) hoverStar.value = id;
  },
  onFollow(f) {
    following.value = f;
  },
  // turning, panning or zooming the map on a phone: the sheet steps down to small and the top
  // bar's details fold, so the map is there to look at
  onGesture() {
    if (!isPhone()) return;
    phoneMore.value = false;
    if (sheetSize.value > 0) sheetSize.value = 0;
  },
  onEnterSystem(id) {
    if (screen.value !== 'game') return;
    selection.value = { kind: 'system', id };
    eng.select(id);
    view.value = 'system';
    eng.showSystem(id);
  },
  onLeaveSystem() {
    if (screen.value !== 'game') return;
    view.value = 'galaxy';
    eng.showGalaxy();
  },
  // (the buttons follow what is shown, a system lost while we look into it too)
  onView(v) {
    view.value = v;
  },
  // the survey reveal: its caption follows it, and its sounds (a flight, a world charted, the way out)
  onReveal(r) {
    const was = revealing.value;
    revealing.value = r;
    if (r && r.phase !== was?.phase) {
      if (r.phase === 'fly' || r.phase === 'outro') sfx('whoosh');
      else if (r.phase === 'hold') sfx('scan');
    }
  },
  revealsOn: () => revealsOn(),
});
setEngine(eng);
eng.setQuality(settings.value.quality);
eng.orbitsPaused = hudPrefs.value.orbitsPaused;
eng.viewMode = hudPrefs.value.viewMode;
eng.start();
// the magnifier mode can be switched on from a link: …/?lowvision (and off with ?lowvision=0)
{
  const q = new URLSearchParams(location.search).get('lowvision');
  if (q !== null) {
    const on = q !== '0' && q !== 'off';
    if (on !== !!settings.value.lowVision) {
      saveSettings({ ...settings.value, lowVision: on, uiScale: on ? settings.value.uiScale : Math.min(settings.value.uiScale, PLAIN_MAX_SCALE) });
      if (on) setViewMode(1);
    }
  }
}
applyLowVision();
// a crosshair over the map while a destination is being chosen, and only somewhere else to pick
// (a finger's reach would otherwise take the fleet itself, sitting at its star)
effect(() => {
  const t = targeting.value;
  document.documentElement.classList.toggle('picking', !!t);
  const from = t ? game.peek()?.fleets[t.fleetId]?.at : null;
  eng.pickFilter = t
    ? (p) => {
        const d = starOf(p);
        return !!d && d !== from;
      }
    : null;
});
// what the screen was last touched with: a finger (the map banner says tap, not click)
window.addEventListener('pointerdown', (e) => (touchInput.value = e.pointerType !== 'mouse'), true);
window.addEventListener('resize', () => applyUiScale(settings.value.uiScale));

// Sound: allowed only after the first gesture.
installUnlock();
// the save slots kept in localStorage before 1 Nov, moved into IndexedDB (each read back before its old copy goes)
void moveSlotsToDb();
setVolumes(settings.value.music, settings.value.sfx);
music.setPlaylist(settings.value.playlist, settings.value.overture);
music.start();

// Behind the menu, the Coalescence of a preview world turns slowly.
let preview: GameState | null = null;
effect(() => {
  const sc = screen.value;
  if (sc === 'game') {
    eng.showLabels = true;
    eng.rig.autoYaw = 0;
    return;
  }
  eng.showLabels = false;
  eng.rig.autoYaw = 0.025;
  if (view.value === 'system') {
    view.value = 'galaxy';
    eng.showGalaxy();
  }
  if (!preview) preview = newGame({ seed: 7 });
  eng.setState(preview);
  const core = Object.values(preview.systems).find((x) => x.special === 'core');
  if (core) eng.focusGalaxyOn(core.id, 1500, true);
});

// a page translated by the browser stays live (translateGuard.ts)
guardTranslation(document.getElementById('ui')!);
trackKeyboard();
render(<App />, document.getElementById('ui')!);

// When the page is republished while open, carry the game across.
interface Hot {
  snapshot?: (fn: () => unknown) => void;
  ready?: (fn: (data: unknown) => void) => void;
  data?: unknown;
}
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot;
hot?.snapshot?.(() => (game.value && screen.value === 'game' ? { save: exportCode(game.value) } : {}));
const boot = (data: unknown) => {
  const code = (data as { save?: string } | null)?.save;
  if (!code) return;
  const g = importCode(code);
  if (g) startLoaded(g);
};
if (hot?.ready) hot.ready(boot);
else boot(hot?.data ?? null);

// The GPU context: phones take it away in the background. Usually it comes back by itself;
// if it will not, save, reload the page, and pick the game up again where it was.
const RESUME = `${STORE}resume`;
// (a phone does this at every switch to another app and back: said only when it takes a while)
let lostNote = 0;
let lostSaid = false;
eng.onContextChange = (st) => {
  if (st === 'lost') {
    window.clearTimeout(lostNote);
    lostSaid = false;
    lostNote = window.setTimeout(() => {
      if (!eng.contextLost || document.visibilityState !== 'visible') return;
      lostSaid = true;
      notify('The browser paused the graphics. Restoring…');
    }, 2000);
  } else if (st === 'restored') {
    window.clearTimeout(lostNote);
    if (lostSaid) notify('Graphics restored.', 'good');
    lostSaid = false;
  } else if (screen.value === 'game' && game.value) {
    let ok = saveGame(game.value, true);
    try {
      sessionStorage.setItem(RESUME, '1');
    } catch {
      ok = false;
    }
    if (ok) location.reload();
    else notify('The graphics could not be restored. Make a save code (Save), then reload the page.', 'bad');
  } else location.reload();
};
try {
  if (sessionStorage.getItem(RESUME)) {
    sessionStorage.removeItem(RESUME);
    const g = loadGame(true);
    if (g && screen.value !== 'game') startLoaded(g);
  }
} catch {
  // no session storage: start at the menu as usual
}

// Keys: Enter ends the turn; letters open the main screens; H goes home.
const SCREEN_KEYS: Record<string, 'research' | 'settlements' | 'fleets' | 'threads' | 'charters' | 'signals' | 'log' | 'codex'> = {
  r: 'research',
  s: 'settlements',
  f: 'fleets',
  t: 'threads',
  c: 'charters',
  g: 'signals',
  l: 'log',
  k: 'codex',
};
window.addEventListener('keydown', (e) => {
  if (screen.value !== 'game' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  const key = e.key.toLowerCase();
  const open = modal.value?.kind;
  const target = SCREEN_KEYS[key];
  // Screens swap into each other; story dialogs (events, crossings) are never skipped this way.
  if (target && (!open || Object.values(SCREEN_KEYS).includes(open as never) || open === 'save' || open === 'settings')) {
    e.preventDefault();
    sfx('click');
    modal.value = open === target ? null : { kind: target };
    return;
  }
  // W: the list of every surveyed world (a tab of the Systems window)
  if (key === 'w' && (!open || Object.values(SCREEN_KEYS).includes(open as never) || open === 'save' || open === 'settings')) {
    e.preventDefault();
    sfx('click');
    const m = modal.value;
    modal.value = m?.kind === 'settlements' && m.tab === 'worlds' ? null : { kind: 'settlements', tab: 'worlds' };
    return;
  }
  if (open) return;
  // an event (or what came of it) is answered with its own buttons; the survey report closes with Escape
  const g = game.value;
  const story = !!g && (g.civ.pending.length > 0 || !!eventResult.value);
  // the magnifier mode: N what needs attention next, B the selected settlement's Build tab, M the column folded away
  if (settings.value.lowVision && !story && g && (key === 'n' || key === 'b' || key === 'm')) {
    e.preventDefault();
    sfx('click');
    if (key === 'n') nextTodo(g);
    else if (key === 'b') buildSelected(g);
    else lvFolded.value = !lvFolded.value;
    return;
  }
  if (key === 'p') {
    e.preventDefault();
    toggleOrbits();
    return;
  }
  if (key === 'v') {
    e.preventDefault();
    sfx('click');
    cycleViewMode();
    return;
  }
  if (key === 'h') {
    const s = game.value;
    if (!s) return;
    sfx('select');
    const cap = s.civ.capitalId ? s.colonies[s.civ.capitalId] : null;
    const id = cap?.systemId ?? s.civ.homeSystemId;
    if (view.value === 'system') eng.showSystem(id);
    else eng.focusGalaxyOn(id, 150);
    selection.value = { kind: 'system', id };
    eng.select(id);
    return;
  }
  if (e.key === 'Escape') {
    if (story) return;
    if (loreView.value) {
      loreView.value = null;
      return;
    }
    // whatever has focus (it used to do nothing while a button had it)
    targeting.value = null;
    hoverStar.value = null;
    selection.value = null;
    eng.select(null);
    return;
  }
  // a control in focus (a button, a row) answers Enter itself
  if (e.key === 'Enter' && !story && !loreView.value && !(e.target as Element | null)?.closest?.('button, a[href], [role="button"], summary')) doEndTurn();
});

// Debug and test hooks (used by the automated playtests).
declare global {
  interface Window {
    __stel: unknown;
  }
}
window.__stel = {
  newGame(opts: Record<string, unknown> = {}) {
    game.value = newGame(opts);
    if (opts.tutorial) game.value.civ.flags.tut = 0;
    screen.value = 'game';
    modal.value = null;
    bump();
    const s = game.value!;
    engine()?.focusGalaxyOn(s.civ.homeSystemId, 150, true);
  },
  // `keep` leaves events waiting for the autoplayer to answer next turn, as the balance harness does
  endTurns(n: number, auto = true, keep = false) {
    const s = game.value;
    if (!s) return;
    for (let i = 0; i < n && !s.civ.outcome; i++) {
      if (auto) autoPlay(s, 'competent');
      endTurn(s);
      s.civ.crossing = null;
      if (!keep) s.civ.pending.length = 0;
    }
    bump();
  },
  /** The last turn's time as End Turn played it (turnflow.ts, playTurn). */
  lastTurn() {
    return lastTurn;
  },
  /** One turn's worth of the autoplayer's choices (events answered too), without ending the turn. */
  autoPlay() {
    const s = game.value;
    if (s && !s.civ.outcome) autoPlay(s, 'competent');
    bump();
  },
  orderFleet(fleetId: string, systemId: string, order: 'move' | 'survey' | 'colonize' = 'survey') {
    return act((g) => orderFleet(g, fleetId, systemId, order));
  },
  select(kind: 'fleet' | 'system' | 'body', id: string) {
    selection.value = { kind, id } as never;
  },
  refresh: () => bump(),
  /** A message as the game shows them (the checks: how long it stays). */
  notify: (text: string, kind: 'info' | 'bad' | 'good' = 'info') => notify(text, kind),
  state: () => game.value,
  engine: () => engine(),
  /** The films on or off for this page (null: as the settings say), for the checks. */
  films: (on: boolean | null) => setFilmOverride(on),
  /** The survey reveals on or off for this page (null: as the settings say), for the checks. */
  reveals: (on: boolean | null) => setRevealOverride(on),
  /** Every slice of End Turn's turn made to take at least this long (ms), as on a slow phone (turn-slices). */
  slowSlices: (ms: number) => setSlowSlices(ms),
  /** The films, by id, with their names. */
  filmList: () => Object.fromEntries(Object.values(FILMS).map((f) => [f.id, f.name])),
  /** A film's frames at these times, drawn one after another on one canvas (a hash of each), for the checks: a moment draws the same picture whatever was drawn before it. `timed`: each one's drawing time (ms) instead; `args`: what the film is told of the game (a cut of it). */
  filmFrames(id: FilmId, times: number[], w = 480, h = 270, quality: FilmQuality = 'high', timed = false, args?: FilmArgs) {
    const p = new FilmPlayer(document.createElement('div'), id, { quality, args, width: w, height: h, pixelRatio: 1 });
    const c = p.canvas.getContext('2d')!;
    const out = times.map((t) => {
      const a = performance.now();
      p.frame(t);
      // timed: how long the moment took to draw (a pixel read back, so the drawing is done)
      if (timed) return c.getImageData(0, 0, 1, 1) && performance.now() - a;
      return hashSeed(p.canvas.toDataURL());
    });
    p.dispose();
    return out;
  },
  /** The same frames with the film's pictures painted in the painter thread (15 Oct), once it has sent them all, and how many it sent: the same pictures as painted on the page. */
  async filmFramesApart(id: FilmId, times: number[], w = 480, h = 270, quality: FilmQuality = 'high') {
    const p = new FilmPlayer(document.createElement('div'), id, { quality, width: w, height: h, pixelRatio: 1, painter: true });
    await p.painted;
    const frames = times.map((t) => {
      p.frame(t);
      return hashSeed(p.canvas.toDataURL());
    });
    p.dispose();
    return { sent: p.sent, frames };
  },
  /** How much a film's frame changes between two moments, with these args: the mean difference of its pixels' channels (0..255), for the checks (the grain held still). */
  filmChange(id: FilmId, t1: number, t2: number, args: FilmArgs = {}, w = 480, h = 270) {
    const p = new FilmPlayer(document.createElement('div'), id, { quality: 'high', args, width: w, height: h, pixelRatio: 1 });
    const c = p.canvas.getContext('2d')!;
    p.frame(t1);
    const a = c.getImageData(0, 0, w, h).data;
    p.frame(t2);
    const b = c.getImageData(0, 0, w, h).data;
    p.dispose();
    let sum = 0;
    for (let i = 0; i < a.length; i += 4) sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return sum / (a.length / 4) / 3;
  },
  /** The words standing over a film at a moment (its title, narration and labels showing), told these args, for the checks. */
  filmWords: (id: FilmId, t: number, args: FilmArgs = {}) =>
    FILMS[id]
      .setup(480, 270, 'low', args, false)
      .text(t)
      .filter((x) => x.opacity > 0.05)
      .map((x) => x.text)
      .join(' | '),
  /** The painter thread's first answer to a job (askPainter), for the checks. */
  askPainter: (job: PaintJob) => askPainter(job),
  /** The last frames played: [film time (s), the page's time (ms)] (FilmPlayer.times). */
  filmTimes: () => FilmPlayer.times.map((x) => [...x]),
  /** The last trial of where a film's vignette and grain go (FilmPlayer.overlayTrial). */
  filmOverlays: () => FilmPlayer.overlayTrial,
  /** Play a film as the game does (with films on), then back to the game. */
  playFilm: (id: FilmId, args?: FilmArgs) => playFilm(id, null, args),
  /** The music player (its layer: the synth bus, and the recording playing), for the checks. */
  music: () => music,
  /** The sound's graph (the films' check: the music's gain under a film). */
  audio: () => audio(),
  /** How many oscillators a film's music makes in all, at the quality the settings ask for (the films' check counts them as they come). */
  cueOscillators: (id: FilmId, fate?: string) => cueOscillators(id, fate, settings.value.quality),
  /** A film's music rendered offline, measured: its peak and its loudness (RMS), in dBFS, and its length (s). */
  async cueLevels(id: FilmId, fate?: string) {
    const secs = (FILMS[id].beats * 60) / FILMS[id].bpm + 1.5;
    const b = await renderCue(id, secs, 24000, fate);
    let sum = 0;
    let peak = 0;
    for (let c = 0; c < b.numberOfChannels; c++)
      for (const x of b.getChannelData(c)) {
        sum += x * x;
        peak = Math.max(peak, Math.abs(x));
      }
    return { peak: 20 * Math.log10(peak || 1e-9), rms: 20 * Math.log10(Math.sqrt(sum / (b.length * b.numberOfChannels)) || 1e-9), secs: b.length / 24000 };
  },
  /** Set the music's and the sounds' volumes, 0..1, as the settings' sliders do (for this page only). */
  setVolumes: (m: number, s: number) => setVolumes(m, s),
  /** Play one of the interface's sounds. */
  sfx: (name: Parameters<typeof sfx>[0]) => sfx(name),
};
