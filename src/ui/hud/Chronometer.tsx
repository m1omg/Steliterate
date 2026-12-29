import { ERA_BY_ID, INTERREGNUM, INTERREGNUM_MILESTONES, deepMilestonesFor, erasOf, formatEta, formatYears, formatYearsShort, milestonesFor } from '../../game/eras';
import { DEGENERATE_END, fateKnown, fateOf } from '../../game/fate';
import { vacuumKnown, vacuumOf } from '../../game/vacuum';
import { embersOutEta, haloMoved, siphonsRunning } from '../../game/physics';
import type { EraId, GameState } from '../../game/types';
import { phoneMore, rev } from '../store';
import { Icon } from '../Icon';
import { sfx } from '../../audio/sfx';
import { uiFactor } from '../Tip';
import { useLayoutEffect, useRef } from 'preact/hooks';

// The whole remaining life of the universe on one instrument strip. Each age gets a segment;
// inside it, time is scaled so that the present moves visibly.

const SEG_DUSK: Record<EraId, [number, number]> = { interregnum: [0, 0], dusk: [0, 0.22], degenerate: [0.22, 0.5], blackhole: [0.5, 0.78], dark: [0.78, 1] };
/** A game begun in the Twilight Interregnum: its age first, the others a little narrower. */
const SEG_INTERREGNUM: Record<EraId, [number, number]> = { interregnum: [0, 0.16], dusk: [0.16, 0.32], degenerate: [0.32, 0.56], blackhole: [0.56, 0.79], dark: [0.79, 1] };

/** Position (0..1) of a moment on the ruler for the era-segmented scale (`interregnum`: a game begun in it). */
export function rulerPos(years: number, eta: number, interregnum = false): number {
  const SEG = interregnum ? SEG_INTERREGNUM : SEG_DUSK;
  if (interregnum && years < ERA_BY_ID.dusk.startYears) {
    const elapsed = Math.max(0, years - INTERREGNUM.startYears);
    const u = Math.log10(40 + elapsed) / Math.log10(ERA_BY_ID.dusk.startYears - INTERREGNUM.startYears);
    return SEG.interregnum[0] + (SEG.interregnum[1] - SEG.interregnum[0]) * clamp01((u - 0.12) / 0.88);
  }
  if (eta < 14.0001) {
    const elapsed = Math.max(0, years - ERA_BY_ID.dusk.startYears);
    const u = Math.log10(40 + elapsed) / Math.log10(1e13);
    return SEG.dusk[0] + (SEG.dusk[1] - SEG.dusk[0]) * clamp01((u - 0.12) / 0.88);
  }
  if (eta < 15) return SEG.dusk[1];
  if (eta < 40) return SEG.degenerate[0] + (SEG.degenerate[1] - SEG.degenerate[0]) * clamp01((eta - 15) / 25);
  if (eta < 100) return SEG.blackhole[0] + (SEG.blackhole[1] - SEG.blackhole[0]) * clamp01((eta - 40) / 60);
  const lam = Math.log10(eta);
  return SEG.dark[0] + (SEG.dark[1] - SEG.dark[0]) * clamp01((lam - 2) / 120);
}

/** In the Dark Era the ruler becomes a deep-time ruler on log10(eta). */
function deepPos(eta: number): number {
  if (eta < 100) return 0.04 * clamp01((eta - 13.9) / 86);
  return 0.06 + 0.94 * clamp01((Math.log10(eta) - 2) / 120);
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

const SEV_COLOR: Record<string, string> = { info: 'var(--ink-dim)', warn: 'var(--warn)', danger: 'var(--bad)', boon: 'var(--boon)' };

export function Chronometer({ s, nextYears }: { s: GameState; nextYears: number }) {
  void rev.value;
  const era = ERA_BY_ID[s.era];
  const deep = s.era === 'dark';
  const inter = !!s.settings.interregnum;
  const SEG = inter ? SEG_INTERREGNUM : SEG_DUSK;
  const now = deep ? deepPos(s.eta) : rulerPos(s.years, s.eta, inter);
  const pins = s.civ.forecasts
    .filter((f) => isFinite(f.dueYears))
    .map((f) => ({ f, x: deep ? deepPos(Math.log10(Math.max(1, f.dueYears))) : rulerPos(f.dueYears, Math.log10(Math.max(1, f.dueYears)), inter) }))
    .filter((p) => p.x > now - 0.001);
  // the fate of matter decides where the Degenerate Age ends: until it is known, the timeline
  // shows the stretch it might end in, and every date that depends on it, as questions
  const fate = fateKnown(s) ? fateOf(s) : null;
  const main = milestonesFor(fate, haloMoved(s) ? { at: embersOutEta(s), running: siphonsRunning(s) } : undefined);
  const milestones = deep ? deepMilestonesFor(fate, vacuumKnown(s) ? vacuumOf(s) : null).map((m) => ({ ...m, x: deepPos(Math.pow(10, m.at)) })) : (inter ? [...INTERREGNUM_MILESTONES, ...main] : main).map((m) => ({ ...m, x: rulerPos(Math.pow(10, m.at), m.at, inter) }));
  const at = (e: number) => rulerPos(Math.pow(10, e), e, inter);
  const split = at(fate ? DEGENERATE_END[fate] : DEGENERATE_END.stable);
  const unsure: [number, number] | null = fate ? null : [at(DEGENERATE_END.stable), at(DEGENERATE_END.curvature)];
  const band: Record<EraId, [number, number]> = { interregnum: SEG.interregnum, dusk: SEG.dusk, degenerate: [SEG.degenerate[0], split], blackhole: [unsure ? unsure[1] : split, SEG.blackhole[1]], dark: SEG.dark };
  const turnSpan = isFinite(s.turnLength) ? formatYears(s.turnLength) : formatYears(Infinity, s.eta);
  const age = s.era === 'dusk' || s.era === 'interregnum' ? `${formatYears(s.years)} since the Big Bang` : formatYears(s.years, s.eta);
  const short = (y: number) => (isFinite(y) ? formatYearsShort(y) : 'deep time');
  const more = phoneMore.value;
  // (where it ends, for the resources under it on a phone: Hud.tsx sets it too, on any resize)
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const r = root.current?.getBoundingClientRect();
    if (r && r.height > 0) document.documentElement.style.setProperty('--chrono-end', `${Math.round(r.bottom / uiFactor())}px`);
  });
  const fc = s.civ.forecasts.length;
  return (
    <div ref={root} class={`chrono panel scan${more ? ' more' : ''}`}>
      {/* phones: the turn and its span on a line of their own; a tap opens the timeline, the forecasts and the Record */}
      <button
        class="chrono-line"
        aria-expanded={more}
        aria-label={`Turn ${s.turn}: this turn spanned ${turnSpan}, the next ${isFinite(nextYears) ? formatYears(nextYears) : 'deep time'}. ${more ? 'Hide' : 'Show'} the timeline, the forecasts and the Record.`}
        onClick={() => {
          sfx('click');
          phoneMore.value = !more;
        }}
      >
        <span class="cl-turn">Turn {s.turn}</span>
        <span class="cl-span">
          <span>this turn {short(s.turnLength)}</span> · <span>next {short(nextYears)}</span>
        </span>
        {fc > 0 && (
          <span class="cl-fc">
            <Icon name="warning" /> {fc}
          </span>
        )}
        <Icon name={more ? 'minus' : 'plus'} />
      </button>
      <div class="chrono-era">
        <div class="num">
          {era.numeral} · {era.science.toUpperCase()}
        </div>
        <div class="name">{era.name}</div>
        <div class="sci">Turn {s.turn} · {s.era === 'dusk' ? `${formatYearsShort(s.years - era.startYears)} into the Dusk` : s.era === 'interregnum' ? `${formatYearsShort(s.years - era.startYears)} into the Interregnum` : `turn ${s.eraTurn + 1} of this age`}</div>
      </div>
      <div class="ruler" aria-label="Chronometer: the remaining life of the universe">
        <svg viewBox="0 0 1000 46" preserveAspectRatio="none">
          {!deep &&
            erasOf(inter).map((e) => {
              const [a, b] = band[e.id];
              const cur = e.id === s.era;
              return (
                <g key={e.id}>
                  <rect x={a * 1000} y={18} width={Math.max(0, (b - a) * 1000 - 3)} height={10} fill={cur ? 'var(--accent)' : 'rgba(233,223,207,0.08)'} opacity={cur ? 0.28 : 1} />
                  <rect x={a * 1000} y={18} width={Math.max(0, (Math.min(now, b) - a)) * 1000} height={10} fill="var(--accent)" opacity={e.index < ERA_BY_ID[s.era].index ? 0.12 : cur ? 0.55 : 0} />
                </g>
              );
            })}
          {!deep && unsure && (
            <g>
              <defs>
                <pattern id="chrono-unsure" width="6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                  <rect width="3" height="10" fill="rgba(233,223,207,0.16)" />
                </pattern>
              </defs>
              <rect x={unsure[0] * 1000} y={18} width={(unsure[1] - unsure[0]) * 1000 - 3} height={10} fill="url(#chrono-unsure)" />
              <rect x={unsure[0] * 1000} y={18} width={Math.max(0, (Math.min(now, unsure[1]) - unsure[0])) * 1000} height={10} fill="var(--accent)" opacity={s.era === 'degenerate' ? 0.4 : 0.12} />
            </g>
          )}
          {deep && (
            <g>
              <rect x={0} y={18} width={55} height={10} fill="rgba(233,223,207,0.1)" />
              <rect x={60} y={18} width={940} height={10} fill="var(--accent)" opacity={0.18} />
              <rect x={60} y={18} width={Math.max(0, now * 1000 - 60)} height={10} fill="var(--accent)" opacity={0.5} />
            </g>
          )}
          {milestones.map((m, i) => (
            <line key={i} x1={m.x * 1000} x2={m.x * 1000} y1={12} y2={34} stroke="rgba(233,223,207,0.35)" stroke-width={1} vector-effect="non-scaling-stroke" />
          ))}
          {pins.map((p) => (
            <path key={p.f.uid} d={`M ${p.x * 1000} 36 l 4 8 h -8 z`} fill={SEV_COLOR[p.f.severity]} />
          ))}
          {/* (from under the ages' names, which it struck through) */}
          <line x1={now * 1000} x2={now * 1000} y1={13} y2={42} stroke="var(--neon)" stroke-width={2} vector-effect="non-scaling-stroke" />
        </svg>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {!deep &&
            erasOf(inter).map((e) => (
              <div key={e.id} class="eyebrow era-tag" style={{ left: `${band[e.id][0] * 100}%`, width: `${(band[e.id][1] - band[e.id][0]) * 100}%`, color: e.id === s.era ? 'var(--accent-soft)' : undefined }}>
                <span>{e.numeral}</span> <span>{e.science.replace(' Era', '')}</span>
              </div>
            ))}
          {!deep && unsure && (
            <div
              class="eyebrow era-tag"
              data-tip="Where the Degenerate Age ends depends on what becomes of matter, which no one knows yet: near η 30 if it is stable, η 39 if protons decay, η 68 if space itself slowly unmakes it. The Proton Question would tell us; the neutron stars will, near η 30."
              style={{ left: `${unsure[0] * 100}%`, width: `${(unsure[1] - unsure[0]) * 100}%`, pointerEvents: 'auto', cursor: 'help' }}
            >
              <span>II → III ?</span>
            </div>
          )}
          {deep && (
            <div class="eyebrow era-tag" style={{ left: '0', width: '100%' }}>
              <span>
                I–III · deep time: log₁₀ <span class="greek">η</span> →
              </span>
            </div>
          )}
        </div>
        <div style={{ position: 'absolute', inset: 0 }}>
          {milestones.map((m, i) => (
            <div key={i} data-tip={`${m.label}\n${m.detail}`} style={{ position: 'absolute', left: `calc(${m.x * 100}% - 5px)`, top: '10px', width: '10px', height: '26px', cursor: 'help' }} />
          ))}
          {pins.map((p) => (
            <div key={p.f.uid} data-tip={`${p.f.title}\n${p.f.text}`} style={{ position: 'absolute', left: `calc(${p.x * 100}% - 6px)`, top: '34px', width: '12px', height: '12px', cursor: 'help' }} />
          ))}
        </div>
      </div>
      <div class="chrono-time">
        <div class="eta phos" data-tip="η, the cosmological decade: log₁₀ of the universe’s age in years.">
          η {formatEta(s.eta, s.era)}
        </div>
        <div class="age">{age}</div>
        <div class="span">this turn spanned {turnSpan}</div>
      </div>
    </div>
  );
}
