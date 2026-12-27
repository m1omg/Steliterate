// The films' export page (film.html, for tools/film-render.mjs): one film at a fixed size, every
// moment drawn exactly on request (`__film.frame(t)`), and its cue rendered offline as a WAV.
// Served by the Vite dev server only; the game's build never includes it.
import '../ui/styles.css';
import { renderCue, wavBase64 } from './cue';
import { FILMS, cueCut, type FilmId } from './films';
import { FilmPlayer } from './player';

const q = new URLSearchParams(location.search);
const id = (q.get('film') ?? 'dusk') as FilmId;
const w = Number(q.get('w') ?? 1920);
const h = Number(q.get('h') ?? 1080);
const host = document.getElementById('film')!;
host.style.width = `${w}px`;
host.style.height = `${h}px`;
const fate = q.get('fate') as 'decay' | 'stable' | 'curvature' | null;
const eta = q.get('eta');
// (the Long Dusk's cut for a game begun in the Twilight Interregnum: ?begun=interregnum, its first star's kelvin, a settlement still there)
const begun = q.get('begun') === 'interregnum' ? ('interregnum' as const) : undefined;
const homeK = q.get('homek');
// (the vacuum's endings, and The Other Side: ?vacuum=landscape for the landscape cut)
const vacuum = q.get('vacuum') === 'landscape' ? ('landscape' as const) : q.get('vacuum') === 'higgs' ? ('higgs' as const) : undefined;
host.style.setProperty('--film-accent', (FILMS[id] ?? FILMS.dusk).accent);
const player = new FilmPlayer(host, FILMS[id] ? id : 'dusk', { quality: 'high', args: { fate: fate ?? undefined, eta: eta ? Number(eta) : undefined, begun, homeK: homeK ? Number(homeK) : undefined, homeLit: q.get('homelit') === '1', vacuum }, width: w, height: h, pixelRatio: 1 });

(window as unknown as { __film: unknown }).__film = {
  length: player.length,
  frame: (t: number) => player.frame(t),
  cue: async () => wavBase64(await renderCue(player.id, player.length + 1.5, 48000, cueCut(player.id, { fate: fate ?? undefined, vacuum }))),
  ready: () => document.fonts.ready.then(() => true),
};
