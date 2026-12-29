import { isPhone } from '../store';
import { uiFactor } from '../Tip';

// The HUD fitted to the window (29 Dec). It was laid out for a wide screen, and in a narrower one its
// parts ran under each other: beside a side panel a laptop lost the end of the resource bar, and on a
// tablet the view buttons lay over End Turn and the Record. On a PC layout (761 px and wider, not the
// magnifier mode) whatever has too little room gives way here, by measure; styles.css has the looks.
//
// - The resource bar ends where a side panel begins: at first tighter, then without the words beside
//   its icons, then with the other names small over their numbers (html.bar-1, .bar-2, .bar-3), and on
//   more than one row where even that is too wide.
// - The rail hangs where the bar would end beside a panel, open or not, so it never moves as one opens.
// - The view buttons stay between the Record and the turn box: off the middle if need be, and as small
//   tiles where there is no room for their names beside the icons (html.vs-tiles).
// - What shows over the map for a while keeps to it, clear of all that. It has two places: the whole of
//   the map, down to the highest of the three parts at the bottom, and the lane between the Record and
//   the turn box, down to the view buttons. The prompts take the first where it is high enough, the
//   messages the second where it is wide enough to read in (--ask-…, --msg-…); the guide and the banner
//   for a destination take the first. Where a prompt and the guide have no room side by side, the guide
//   waits (html.one-ask).
//
// The phone layouts have places of their own, and only need to know where the top bar ends.

/** A side panel's width, its margin and the gap beside it (styles.css, .drawer). */
const PANEL = 380 + 8 + 8;
const LEVELS = ['bar-1', 'bar-2', 'bar-3'];
/** A prompt's and a message's widths (styles.css), and the narrowest either can be read in. */
const ASK = 460;
const MESSAGE = 560;
const NARROW = 240;
/** A prompt's height with all it offers. */
const ASK_TALL = 300;
/** Where the guide ends: the narrowest window with room for a prompt in its middle beside it. */
const GUIDE = 150 + 340;
let last = '';

/** A measure for the stylesheet, on the page's root (null: none, and the rule's own default holds). */
function set(name: string, px: number | null) {
  const st = document.documentElement.style;
  if (px === null) st.removeProperty(name);
  else st.setProperty(name, `${Math.round(px * 10) / 10}px`);
}

/** Nothing gives way: the phones' and the magnifier mode's layouts, and no HUD at all. */
function unfit() {
  document.documentElement.classList.remove(...LEVELS, 'vs-tiles', 'one-ask');
  for (const name of ['--bar-room', '--rail-from', '--map-from', '--map-to', '--map-end', '--vs-room', '--vs-x', '--ask-x', '--ask-room', '--ask-end', '--msg-x', '--msg-room', '--msg-up']) set(name, null);
}

/** Lays the HUD's parts out for the window as it is. Costs next to nothing while nothing has changed. */
export function fitHud(force = false) {
  const root = document.documentElement;
  const q = (sel: string) => document.querySelector<HTMLElement>(sel);
  const bar = q('.resources');
  if (!bar) return;
  const [rail, stack, box, views, panel] = ['.rail', '.bottom-left', '.turnbox', '.viewswitch', '.drawer'].map(q);
  const f = uiFactor();
  const pc = !isPhone() && !root.classList.contains('lv');
  const now = [window.innerWidth, window.innerHeight, f, pc, !!panel, bar.textContent, rail?.textContent, stack?.textContent, box?.textContent, views?.textContent].join('|');
  if (!force && now === last) return;
  last = now;
  if (!pc || !rail || !stack || !box || !views) {
    unfit();
    root.classList.toggle('one-ask', isPhone());
    if (rail) rail.style.maxHeight = '';
    return topEnds();
  }

  // (all in the interface's own pixels)
  const own = window.innerWidth / f;
  const rect = (e: Element) => {
    const r = e.getBoundingClientRect();
    return { top: r.top / f, right: r.right / f, bottom: r.bottom / f, left: r.left / f, width: r.width / f, height: r.height / f };
  };

  // ---- the resource bar, and where the rail hangs
  const level = (n: number) => LEVELS.forEach((c, i) => root.classList.toggle(c, i < n));
  /** How far the bar has to give way to fit into `room` in one row, and its parts then. */
  const fit = (room: number) => {
    let n = 0;
    level(0);
    const parts = () => [...bar.children].map(rect);
    let ps = parts();
    const wide = () => ps.reduce((w, p) => w + p.width, 2); // (with the bar's edges)
    while (wide() > room && n < LEVELS.length) {
      level(++n);
      ps = parts();
    }
    return { n, ps };
  };
  const beside = own - 8 - PANEL;
  const by = fit(beside);
  let rows = 1;
  let x = 2;
  for (const p of by.ps) {
    if (x > 2 && x + p.width > beside) {
      rows++;
      x = 2;
    }
    x += p.width;
  }
  const tall = Math.max(...by.ps.map((p) => p.height));
  // (with no panel open the bar has the window's whole width)
  level(panel || by.n === 0 ? by.n : fit(own - 16).n);
  set('--bar-room', panel ? beside : own - 16);
  set('--rail-from', rect(bar).top + rows * tall + 5);
  topEnds();

  // ---- the rail stops above the forecasts and scrolls, so that its last buttons (Save, Menu) are not under them
  rail.style.maxHeight = `${Math.max(80, Math.floor(rect(stack).top - rect(rail).top - 8))}px`;

  // ---- the view buttons, between the Record and the turn box
  root.classList.remove('vs-tiles');
  set('--vs-room', null);
  const from = Math.max(8, ...[...stack.children].map((e) => rect(e).right)) + 8;
  const to = rect(box).left - 8;
  let w = rect(views).width;
  const tiles = w > to - from;
  root.classList.toggle('vs-tiles', tiles);
  set('--vs-room', to - from);
  if (tiles) w = rect(views).width;
  set('--vs-x', Math.min(Math.max(own / 2, from + w / 2), to - w / 2));

  // ---- the two places over the map, for what shows there for a while
  const map = { from: rect(rail).right + 8, to: (panel ? rect(panel).left : own) - 8, end: Math.min(rect(stack).top, rect(box).top, rect(views).top) - 8 };
  const lane = { from: Math.max(map.from, from), to: Math.min(map.to, to), end: rect(views).top - 8 };
  const room = (p: typeof map) => p.to - p.from;
  /** The middle of a part this wide in that place: the window's own middle where it can be. */
  const middle = (p: typeof map, width: number) => {
    const half = Math.min(width, room(p)) / 2;
    return Math.min(Math.max(own / 2, p.from + half), p.to - half);
  };
  set('--map-from', map.from);
  set('--map-to', map.to);
  set('--map-end', map.end);
  root.classList.toggle('one-ask', middle(map, ASK) - ASK / 2 < GUIDE);
  const ask = map.end - rect(bar).bottom - 8 >= ASK_TALL || room(lane) < NARROW ? map : lane;
  set('--ask-x', middle(ask, ASK));
  set('--ask-room', room(ask));
  set('--ask-end', ask.end);
  const msg = room(lane) >= NARROW ? lane : map;
  set('--msg-x', middle(msg, MESSAGE));
  set('--msg-room', room(msg));
  set('--msg-up', window.innerHeight / f - msg.end);
}

/** Where the top bar and the resources end: what hangs from them (styles.css: --chrono-end, --hud-end). */
export function topEnds() {
  const f = uiFactor();
  for (const [name, sel] of [['--chrono-end', '.chrono'], ['--hud-end', '.resources']]) {
    // (read again after the first is set: on a phone the resources hang from the top bar)
    const r = document.querySelector(sel)?.getBoundingClientRect();
    if (r && r.height > 0) document.documentElement.style.setProperty(name, `${Math.round(r.bottom / f)}px`);
  }
}

let due = false;
/** Fits the HUD once the redraw at hand is done (one change redraws several parts), before the next frame. */
export function fitSoon() {
  if (due) return;
  due = true;
  queueMicrotask(() => {
    due = false;
    fitHud();
  });
}

/** Keeps it fitted as the window, the fonts or a part's own size change (Hud.tsx). */
export function watchFit(): () => void {
  const refit = () => fitHud(true);
  let raf = 0;
  const watch =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          topEnds(); // (a phone's turn line opens and closes with nothing else redrawn)
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(refit);
        })
      : null;
  for (const sel of ['.chrono', '.resources', '.bottom-left', '.turnbox']) {
    const el = document.querySelector(sel);
    if (el) watch?.observe(el);
  }
  window.addEventListener('resize', refit);
  document.fonts?.addEventListener?.('loadingdone', refit);
  refit();
  return () => {
    watch?.disconnect();
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', refit);
    document.fonts?.removeEventListener?.('loadingdone', refit);
    unfit();
  };
}
