import { Fragment } from 'preact';
import { FIELDS, TECH_BY_ID, TECHS, techDesc, type TechDef } from '../../game/data/techs';
import { WORKS, WRITING_CONTINUITY, type WorkDef } from '../../game/data/works';
import { ERAS } from '../../game/eras';
import { setResearch, startWork } from '../../game/sim/actions';
import { workCost, workDone, workRequirementMet } from '../../game/sim/endings';
import { project } from '../../game/sim/projection';
import { IDLE_STUDY, RESEARCH_DRAW, techAvailable, techCost, techVisible } from '../../game/sim/research';
import { hasTech, protonFateKnown } from '../../game/sim/util';
import type { GameState } from '../../game/types';
import { n0, n1, pct } from '../fmt';
import { Icon } from '../Icon';
import { act, game, notify, rev } from '../store';
import { sfx } from '../../audio/sfx';
import { ModalFrame } from './Frame';
import { ageReached, inAge } from '../../game/fate';
import { fallKnown, vacuumKnown } from '../../game/vacuum';

function techTip(s: GameState, t: TechDef): string {
  const req = t.requires.map((r) => TECH_BY_ID[r]?.name ?? r);
  return [
    t.name,
    techDesc(s, t),
    req.length ? `Requires: ${req.join(', ')}` : '',
    t.speculative ? 'Speculative physics: the science here is uncertain.' : '',
    t.taint ? `Hunger-derived knowledge: +${t.taint} Taint, and the others will hear of it.` : '',
    `Cost: ${techCost(s, t.id)} insight`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** A finished Work's button, and what it says: most end the game as soon as their condition holds; two wait (WorkDef.waits). */
function finished(w: WorkDef): { label: string; tip: string } {
  if (w.waits === 'heart') return { label: 'Complete: waits for the Heart', tip: 'Complete: nothing more to put in. The seed is written when the Heart evaporates, if the condition above still holds then.' };
  if (w.waits === 'wall') return { label: 'Complete: waits for the wall', tip: `Complete: nothing more to put in. It ends this when the vacuum falls: a victory if Continuity is still at least ${WRITING_CONTINUITY} then and Taint at most ${w.maxTaint}, a defeat if not.` };
  return { label: 'Complete', tip: 'Complete: nothing more to put in. It ends this as soon as the condition above holds.' };
}

export function ResearchModal({ s }: { s: GameState }) {
  void rev.value;
  const p = project(s);
  const cur = s.civ.researching ? TECH_BY_ID[s.civ.researching] : null;
  const curCost = cur ? techCost(s, cur.id) : 0;
  const curProg = cur ? s.civ.research[cur.id] ?? 0 : 0;
  const workShare = s.civ.work ? 0.5 : 0;
  const perTurn = p.insight * (1 - workShare);
  // already covered (stored insight): it finishes at the end of this turn, never "−3 turns"
  const turns = cur && perTurn > 0 ? Math.max(1, Math.ceil((curCost - curProg) / perTurn)) : Infinity;
  const pick = (t: TechDef) => {
    if (!techAvailable(s, t.id)) return;
    if (!act((g) => setResearch(g, t.id))) return;
    if (game.value?.civ.techs.includes(t.id)) {
      // stored insight already covered it: done on the spot, choose again
      sfx('good');
      notify(`${t.name}: worked out at once from stored insight.`, 'good');
    } else sfx('select');
  };
  return (
    <ModalFrame
      title="Research"
      eyebrow={`${n1(p.insight)} insight per turn${s.civ.work ? (cur ? ' · half goes to the Great Work' : ' · all of it goes to the Great Work') : ''} · the labs draw ${n1(p.insight * RESEARCH_DRAW)} energy while working`}
      icon="research"
    >
      <div class="research-top">
        {cur ? (
          <div class="grow">
            <div class="eyebrow">Researching</div>
            <div class="row">
              <strong style={{ fontSize: '16px' }}>{cur.name}</strong>
              <span class="mono faint">{n0(Math.min(curProg, curCost))} / {curCost}{curProg >= curCost ? ' · done this turn' : isFinite(turns) ? ` · ${turns} turn${turns > 1 ? 's' : ''}` : ''}</span>
            </div>
            <div class="bar neon" style={{ marginTop: '4px' }}><i style={{ width: pct(Math.min(1, curProg / curCost)) }} /></div>
            <div class="dim" style={{ fontSize: '13.5px', marginTop: '4px' }}>{cur.desc}</div>
            {/* (27 Dec: until then only the prompt as a project finished could pause) */}
            <button
              class="btn small ghost"
              style={{ marginTop: '6px' }}
              data-tip={
                s.civ.work
                  ? 'Study nothing for now: all our insight goes into the Great Work, not half of it. What was put into this project stays.'
                  : `Study nothing for now: saves about ${n1(p.insight * RESEARCH_DRAW)} energy a turn, but only ${Math.round(IDLE_STUDY * 100)}% of insight is kept for later. What was put into this project stays.`
              }
              onClick={() => act((g) => setResearch(g, null)) && sfx('click')}
            >
              Pause research
            </button>
          </div>
        ) : (
          <div class={s.civ.work ? 'grow dim' : 'grow warn'}>
            {s.civ.work
              ? 'Nothing is being studied: all our insight goes into the Great Work. Choose a project below, and each gets half.'
              : 'Research is paused: the labs draw no power, and half of each turn’s insight is kept for later. Choose a project below to resume.'}
            {s.civ.flags.insight_bank ? ` ${n0(s.civ.flags.insight_bank)} insight is waiting and goes into whatever you choose.` : ''}
          </div>
        )}
      </div>
      <div style={{ overflowX: 'auto' }}>
        <div class="techgrid">
          <div />
          {ERAS.map((e) => (
            // (the first column's projects are the Stelliferous Era's, the Twilight Interregnum's as much as the Long Dusk's: every game begins in it)
            <div key={e.id} class="eh" style={{ opacity: e.index === 0 || ageReached(s, e.id) ? 1 : 0.45 }}>
              {e.numeral} · {e.index === 0 ? 'The Stelliferous Age' : e.name}
            </div>
          ))}
          {FIELDS.map((f) => (
            <Fragment key={f.id}>
              <div class="fh" data-tip={f.blurb}>
                {f.name}
              </div>
              {ERAS.map((e) => (
                <div key={`${f.id}-${e.id}`} class="techcell">
                  {TECHS.filter((t) => t.field === f.id && t.era === e.id).map((t) => {
                    const visible = techVisible(s, t);
                    const done = hasTech(s, t.id);
                    const avail = techAvailable(s, t.id);
                    const active = s.civ.researching === t.id;
                    const prog = s.civ.research[t.id] ?? 0;
                    // a project for another fate of matter: a question mark until the Proton
                    // Question is answered, and then gone (it does not exist in this universe).
                    // The Vacuum Question where the vacuum was chosen is simply not there: no "???".
                    // What needs a vacuum that falls: a question mark until we know which we have
                    const hidden = t.needsFall ? vacuumKnown(s) : protonFateKnown(s) || (t.interregnumOnly && !s.settings.interregnum) || t.vacuumUnknown;
                    if (!visible && hidden) return null;
                    if (!visible)
                      return (
                        <div key={t.id} class="tech locked" data-tip={t.needsFall ? 'Depends on which vacuum we have. Research the Vacuum Question to find out.' : 'Depends on whether protons decay. Research the Proton Question to find out.'}>
                          <div class="nm">???</div>
                        </div>
                      );
                    return (
                      <button
                        key={t.id}
                        class={`tech ${done ? 'done' : ''} ${active ? 'active' : ''} ${!done && !avail ? 'locked' : ''} ${t.taint ? 'dark' : ''}`}
                        data-tip={techTip(s, t)}
                        onClick={() => pick(t)}
                        disabled={!avail && !active}
                      >
                        <div class="nm">
                          {done && <Icon name="check" cls="good" />} {t.name}
                        </div>
                        <div class="cs">
                          {done ? 'known' : `${techCost(s, t.id)}${prog > 0 ? ` · ${pct(Math.min(1, prog / techCost(s, t.id)))}` : ''}`}
                          {t.speculative ? ' · speculative' : ''}
                        </div>
                        {prog > 0 && !done && <div class="bar neon"><i style={{ width: pct(Math.min(1, prog / techCost(s, t.id))) }} /></div>}
                      </button>
                    );
                  })}
                </div>
              ))}
            </Fragment>
          ))}
        </div>
      </div>
      <div class="section">
        <h3>Great Works</h3>
        <p class="dim" style={{ fontSize: '13.5px', margin: '0 0 8px' }}>
          The projects that can end this in something other than silence. Once begun, half of all insight goes into the active Work, and all of it while nothing is being studied.
        </p>
        <div class="cards">
          {/* (the one that needs the vacuum to fall, only where we know it will: vacuum.ts) */}
          {WORKS.filter((w) => w.waits !== 'wall' || fallKnown(s)).map((w) => {
            const known = hasTech(s, w.tech);
            const cost = workCost(s, w.id);
            const prog = s.civ.works[w.id] ?? 0;
            const met = workRequirementMet(s, w.id);
            const active = s.civ.work === w.id;
            const inEra = inAge(s, w.eras);
            const tainted = s.civ.taint > w.maxTaint;
            // finished: nothing more goes in
            const complete = workDone(s, w.id);
            const fin = finished(w);
            // (at what goes into it now: half of all insight, or all of it while nothing is studied)
            const rate = p.insight * (cur ? 0.5 : 1);
            const left = active && !complete && rate > 0 ? Math.max(1, Math.ceil((cost - prog) / rate)) : 0;
            return (
              <div key={w.id} class={`card ${active ? 'enacted' : ''}`}>
                <div class="eyebrow">{w.path} · ending: {w.ending}</div>
                <h4>{w.name}</h4>
                <div class="dim" style={{ fontSize: '13.5px' }}>
                  {w.eras.map((e) => ERAS.find((x) => x.id === e)!.name).join(', ')} · needs {TECH_BY_ID[w.tech]?.name}
                </div>
                <div style={{ fontSize: '13.5px' }} class={met ? 'good' : 'warn'}>
                  {met ? <Icon name="check" /> : <Icon name="warning" />} {w.requirement}
                </div>
                {prog > 0 && (
                  <>
                    <div class="bar neon"><i style={{ width: pct(Math.min(1, prog / cost)) }} /></div>
                    <div class="mono faint" style={{ fontSize: '12.5px' }}>{complete ? `complete · ${cost} / ${cost}` : `${n0(prog)} / ${cost}${left ? ` · ${left} turn${left > 1 ? 's' : ''}` : ''}`}</div>
                  </>
                )}
                <button
                  class={`btn small ${active ? 'on' : ''}`}
                  disabled={!known || !inEra || tainted || active || complete}
                  data-tip={complete ? fin.tip : !known ? `Research ${TECH_BY_ID[w.tech]?.name} first.` : !inEra ? 'Not in this age.' : tainted ? 'What we have become cannot do this.' : prog > 0 ? 'Resume' : `Begin: ${w.energy} energy`}
                  onClick={() => act((g) => startWork(g, w.id)) && sfx('good')}
                >
                  {complete ? fin.label : active ? 'In progress' : prog > 0 ? 'Resume' : `Begin (${w.energy} energy)`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </ModalFrame>
  );
}
