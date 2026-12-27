import { useState } from 'preact/hooks';
import { DEFAULT_SETTINGS, newGame } from '../../game/newGame';
import { hasSave, loadGame } from '../../game/save';
import { hasOldGames, OLDER_BUILD } from '../../keys';
import type { Difficulty, EpochLength, GameSettings, ProtonFate, VacuumSetting } from '../../game/types';
import { music } from '../../audio/music';
import { sfx } from '../../audio/sfx';
import { modal, playFilm, screen, settings } from '../store';
import { startTutorial } from '../hud/Tutorial';
import { startLoaded } from './Misc';
import { PREVIEW } from '../../channel';

const reducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

/**
 * The title painting, slowly alive: a short seamless loop over the still plate. The still stays
 * underneath, so with reduced motion, the low quality setting, or a browser that cannot play
 * the clip, the menu simply shows the painting.
 */
function MenuArt({ opacity }: { opacity?: number }) {
  const [failed, setFailed] = useState(false);
  const still = settings.value.quality === 'low' || reducedMotion();
  return (
    <div class="menu-art" style={{ backgroundImage: 'url(art/title.webp)', opacity }}>
      {!still && !failed && (
        <video class="menu-loop" poster="art/title.webp" autoplay muted loop playsInline preload="auto" aria-hidden="true">
          <source src="art/title-loop.webm" type="video/webm" />
          {/* an error on the last source means nothing could play: fall back to the still */}
          <source src="art/title-loop.mp4" type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
    </div>
  );
}

export function MainMenu() {
  const canContinue = hasSave(true) || hasSave();
  return (
    <div class="menu">
      <MenuArt />
      <div class="menu-side">
        <div>
          <div class="eyebrow" style={{ marginBottom: '10px' }}>A survival game at the end of time</div>
          <h1 class="title">Steli&shy;terate</h1>
        </div>
        <p class="title-sub">The stars are going out. Your world is dying with its sun. Keep your people alive until the last light, and past it.</p>
        <div class="menu-buttons">
          {canContinue && (
            <button
              class="btn primary"
              onClick={() => {
                const g = loadGame(true) ?? loadGame();
                if (g) {
                  sfx('click');
                  startLoaded(g);
                  music.setEra(g.era);
                }
              }}
            >
              Continue
            </button>
          )}
          <button class={`btn ${canContinue ? '' : 'primary'}`} onClick={() => { sfx('click'); screen.value = 'setup'; }}>
            New game
          </button>
          <button class="btn" onClick={() => { sfx('click'); modal.value = { kind: 'save' }; }}>
            Load / import
          </button>
          <button class="btn" onClick={() => { sfx('click'); modal.value = { kind: 'codex' }; }}>
            Codex
          </button>
          <button class="btn" onClick={() => { sfx('click'); modal.value = { kind: 'settings' }; }}>
            Settings
          </button>
        </div>
        {hasOldGames() && (
          <p class="menu-older">
            Your games from before the new version play on in the older build, as it was on 27 Oct.{' '}
            <a href={OLDER_BUILD} target="_blank" rel="noopener">
              Open the older build
            </a>
          </p>
        )}
        <div class="menu-foot">
          Four ages, from the last red dwarfs to the Dark Era beyond 10¹⁰⁰ years. The physics follows Adams &amp; Laughlin (1997), Dyson (1979) and Krauss &amp; Starkman (2000), with the speculative parts labelled as such in the Codex.
          <br />
          Sound starts after your first click.
        </div>
      </div>
    </div>
  );
}

function Seg<T extends string | number>({ value, options, onPick }: { value: T; options: { id: T; name: string; tip?: string }[]; onPick: (v: T) => void }) {
  return (
    <div class="seg">
      {options.map((o) => (
        <button key={String(o.id)} class={`btn small ${value === o.id ? 'primary' : ''}`} data-tip={o.tip} onClick={() => onPick(o.id)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function Setup() {
  const [st, setSt] = useState<GameSettings>({ ...DEFAULT_SETTINGS, seed: Math.floor(Math.random() * 1e9) });
  const set = (p: Partial<GameSettings>) => setSt({ ...st, ...p });
  const [guide, setGuide] = useState(true);
  const begin = () => {
    sfx('endturn');
    const g = newGame(st);
    if (guide) startTutorial(g);
    startLoaded(g);
    // the age's film (the Long Dusk's, or the Twilight Interregnum's), then its own words
    playFilm(g.settings.interregnum ? 'interregnum' : 'dusk', { kind: 'era_intro' });
  };
  return (
    <div class="menu">
      <MenuArt opacity={0.35} />
      <div class="menu-side" style={{ maxWidth: '560px' }}>
        <div>
          <div class="eyebrow">New game</div>
          <h1 class="title" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>{st.interregnum ? 'The Twilight Interregnum' : 'The Long Dusk'}</h1>
        </div>
        {PREVIEW && (
          <div class="field">
            <label>Begin</label>
            <Seg<number>
              value={st.interregnum ? 1 : 0}
              options={[
                { id: 0, name: 'At the Long Dusk', tip: '9 × 10¹³ years: the last red dwarfs near the end of their fuel, your world dying. The game as it has always begun.' },
                { id: 1, name: 'In the Twilight Interregnum', tip: '10¹² years, ninety trillion years earlier (a preview, played at this address only): a galaxy of old red dwarfs, gas and a few young bright stars. Your star is one of the heavier red dwarfs, and it will die within the age. About 114 turns at Standard, paced as the Long Dusk, then the Long Dusk and every age after it.' },
              ]}
              onPick={(v) => set({ interregnum: v === 1 ? true : undefined })}
            />
          </div>
        )}
        <div class="field">
          <label for="civ-name">Your people</label>
          <input id="civ-name" value={st.civName} maxLength={40} onInput={(e) => set({ civName: (e.target as HTMLInputElement).value })} />
        </div>
        <div class="field">
          <label for="home-name">{st.interregnum ? 'Your world' : 'Your dying world'}</label>
          <input id="home-name" value={st.homeName} maxLength={24} onInput={(e) => set({ homeName: (e.target as HTMLInputElement).value })} />
        </div>
        <div class="field">
          <label>Other survivors</label>
          <Seg value={st.survivors} options={[0, 1, 2, 3, 4].map((n) => ({ id: n, name: n === 0 ? 'None' : String(n), tip: n === 0 ? 'No other young civilizations. The Hunger, the Slow Ones and stranger things remain.' : `${n} other civilization${n > 1 ? 's' : ''} facing the same end.` }))} onPick={(v) => set({ survivors: v })} />
        </div>
        <div class="field">
          <label>Epoch length</label>
          <Seg<EpochLength>
            value={st.length}
            options={[
              { id: 'brief', name: 'Brief', tip: 'Time runs faster: fewer turns in each age.' },
              { id: 'standard', name: 'Standard', tip: 'About 250 turns in all.' },
              { id: 'vast', name: 'Vast', tip: 'More turns in every age.' },
            ]}
            onPick={(v) => set({ length: v })}
          />
        </div>
        <div class="field">
          <label>Difficulty</label>
          <Seg<Difficulty>
            value={st.difficulty}
            options={[
              { id: 'gentle', name: 'Gentle', tip: 'Fewer swarms, cheaper research and works.' },
              { id: 'standard', name: 'Standard', tip: 'Hard. Most civilizations do not make it.' },
              { id: 'harsh', name: 'Harsh', tip: 'More swarms, dearer research, crueller crossings.' },
            ]}
            onPick={(v) => set({ difficulty: v })}
          />
        </div>
        <div class="field">
          <label>What becomes of matter?</label>
          <Seg<ProtonFate>
            value={st.protonFate}
            options={[
              { id: 'unknown', name: 'Unknown', tip: 'Nobody knows yet, including you: protons decay (half the time), space slowly evaporates matter (a quarter), or it is stable (a quarter). Your scientists can find out, and the neutron stars will show it near η 30.' },
              { id: 'decays', name: 'Protons decay', tip: 'Matter dissolves around η 37–39. The Great Decay is a crossing of its own.' },
              { id: 'stable', name: 'Stable', tip: 'Matter endures, cold. The Degenerate Age ends early, near η 30, when the neutron stars cool below the black holes. Different endings open.' },
              { id: 'curvature', name: 'Curvature', tip: 'Space itself slowly turns matter into particles (Falcke, Wondrak & van Suijlekom, unconfirmed): neutron stars burst near η 68, dwarfs fade by η 85, worlds by η 90.' },
            ]}
            onPick={(v) => set({ protonFate: v })}
          />
        </div>
        <div class="field">
          <label>What of the vacuum?</label>
          <Seg<VacuumSetting>
            value={st.vacuum ?? 'stable'}
            options={[
              { id: 'stable', name: 'Stable', tip: 'Our vacuum is the lowest there is: nothing ends by it, and the Recurrence can come. The game as it has always been.' },
              { id: 'unknown', name: 'Unknown', tip: 'One of the other three, a third each, and nobody knows which, including you: the Vacuum Question (Black Hole Age) tells. If it can fall, it ends everything without warning: a defeat, unless a Great Work was finished first.' },
              { id: 'higgs', name: 'Metastable', tip: 'The Higgs field has a lower state, as the Standard Model’s measured masses say: a bubble of the true vacuum ends everything early in the Dark Era, most likely some 11 of its turns in at Standard, with no warning and no defence: a defeat. A race to finish a Great Work first, one of which exists only where the vacuum falls.' },
              { id: 'landscape', name: 'Landscape', tip: 'One of string theory’s many vacua, not the lowest: it falls to its final state late in the Dark Era, always before the Recurrence, with no warning and no defence (Linde 2007): a defeat. Only a Great Work wins, one of which exists only where the vacuum falls.' },
            ]}
            onPick={(v) => set({ vacuum: v === 'stable' ? undefined : v })}
          />
        </div>
        <div class="field">
          <label>Guide</label>
          <Seg<number>
            value={guide ? 1 : 0}
            options={[
              { id: 1, name: 'Guide me', tip: 'A short guide walks you through the first turns. Settings can start it again later.' },
              { id: 0, name: 'No guide', tip: 'Start without the guide. The Codex has the full manual.' },
            ]}
            onPick={(v) => setGuide(v === 1)}
          />
        </div>
        <div class="field">
          <label for="seed">Seed</label>
          <div class="row">
            <input id="seed" class="grow" inputMode="numeric" value={String(st.seed)} onInput={(e) => set({ seed: Math.abs(parseInt((e.target as HTMLInputElement).value, 10) || 0) })} />
            <button class="btn small" onClick={() => set({ seed: Math.floor(Math.random() * 1e9) })}>
              Random
            </button>
          </div>
        </div>
        <div class="row" style={{ gap: '8px' }}>
          <button class="btn ghost" onClick={() => (screen.value = 'menu')}>
            Back
          </button>
          <button class="btn primary grow" style={{ minHeight: '46px', fontFamily: 'var(--f-display)', fontWeight: 800, fontSize: '18px', letterSpacing: '0.14em', textTransform: 'uppercase' }} onClick={begin}>
            Begin
          </button>
        </div>
      </div>
    </div>
  );
}
